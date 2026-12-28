/* BIOME 6 — L'ARCHIPEL GLACÉ (10 ZONES Z0..Z9 — v76a Phase A1)
   Z0 Débarcadère (40×40) | Z1 Hameau Boréal (40×40) | Z2 Icebergs (40×40) | Z3 Crevasses (40×40)
   Z4 Caverne des Cristaux (36×36) | Z5 Pinède (38×38) | Z6 Corniche (38×38)
   Z7 Bastion (38×38) | Z8 Refuge Boréal (22×22) | Z9 Pic du Gardien Polaire (32×32, Boss snow_hare) */
window._WE = window._WE || {};
window._WE.CONNECTED_BIOMES = window._WE.CONNECTED_BIOMES || {};

(() => {
  "use strict";
  const {
    T_FLOOR, T_PATH, T_WALL, T_GRASS, T_HAZARD, T_BRIDGE, T_CAMP, T_ALTAR, T_FOUNTAIN, T_PASSAGE,
    findPath, pruneIsolatedWalkablePockets
  } = window._WE;

  const SIZES = [40, 40, 40, 40, 36, 38, 38, 38, 22, 32];

  /* Points de passage partagés (16 liaisons bidirectionnelles Z0..Z9) */
  const Z0_N_TO_Z1 = { x: 20, y: 2 },  Z0_E_TO_Z2 = { x: 38, y: 20 };
  const Z1_S_TO_Z0 = { x: 20, y: 38 }, Z1_CHALET  = { x: 12, y: 12 }, Z1_E_TO_Z2 = { x: 38, y: 20 }, Z1_N_TO_Z3 = { x: 20, y: 2 }, Z1_W_TO_Z4 = { x: 1, y: 20 };
  const Z2_WS_TO_Z0 = { x: 1, y: 28 }, Z2_WN_TO_Z1 = { x: 1, y: 14 }, Z2_N_TO_Z3 = { x: 13, y: 1 }, Z2_NE_TO_Z5 = { x: 29, y: 1 };
  const Z3_S_TO_Z1 = { x: 19, y: 38 }, Z3_SE_TO_Z2 = { x: 32, y: 38 }, Z3_W_TO_Z4 = { x: 1, y: 20 }, Z3_E_TO_Z5 = { x: 38, y: 18 }, Z3_N_TO_Z6 = { x: 20, y: 2 };
  const Z4_SE_TO_Z1 = { x: 26, y: 34 }, Z4_E_TO_Z3 = { x: 34, y: 18 }, Z4_N_TO_Z6 = { x: 18, y: 1 };
  const Z5_SW_TO_Z2 = { x: 10, y: 36 }, Z5_W_TO_Z3 = { x: 1, y: 20 }, Z5_N_TO_Z6 = { x: 14, y: 1 }, Z5_NE_TO_Z7 = { x: 28, y: 1 };
  const Z6_SW_TO_Z4 = { x: 8, y: 36 }, Z6_S_TO_Z3 = { x: 19, y: 36 }, Z6_SE_TO_Z5 = { x: 30, y: 36 }, Z6_N_TO_Z7 = { x: 19, y: 1 };
  const Z7_S_TO_Z6 = { x: 14, y: 36 }, Z7_SE_TO_Z5 = { x: 28, y: 36 }, Z7_N_TO_Z9 = { x: 19, y: 1 };
  const Z8_EXIT = { x: 10, y: 20 }, Z9_S_TO_Z7 = { x: 15, y: 30 };

  const COORDS = {
    Z0_N_TO_Z1, Z0_E_TO_Z2,
    Z1_S_TO_Z0, Z1_CHALET, Z1_E_TO_Z2, Z1_N_TO_Z3, Z1_W_TO_Z4,
    Z2_WS_TO_Z0, Z2_WN_TO_Z1, Z2_N_TO_Z3, Z2_NE_TO_Z5,
    Z3_S_TO_Z1, Z3_SE_TO_Z2, Z3_W_TO_Z4, Z3_E_TO_Z5, Z3_N_TO_Z6,
    Z4_SE_TO_Z1, Z4_E_TO_Z3, Z4_N_TO_Z6,
    Z5_SW_TO_Z2, Z5_W_TO_Z3, Z5_N_TO_Z6, Z5_NE_TO_Z7,
    Z6_SW_TO_Z4, Z6_S_TO_Z3, Z6_SE_TO_Z5, Z6_N_TO_Z7,
    Z7_S_TO_Z6, Z7_SE_TO_Z5, Z7_N_TO_Z9,
    Z8_EXIT, Z9_S_TO_Z7
  };

  const GLACIER_AREAS = [
    { id: "glacier_debarcadere", name: "Débarcadère de Givre", role: "overworld", kind: "piste", icon: "❄️", hasBoss: false, isAnnex: false,
      sub: "Ponton d'arrivée, bivouac du fjord, sapins enneigés et ponts bois vers le Hameau et la Banquise",
      hint: "Suivez la route enneigée vers le Nord (Hameau Boréal) ou le pont Est (Banquise)." },
    { id: "glacier_village", name: "Hameau Boréal", role: "overworld", kind: "village", icon: "🏘️", hasBoss: false, isAnnex: false,
      sub: "Grand Chalet du Refuge, fontaine gelée, lanternes chaleureuses et accès à la Caverne des Cristaux",
      hint: "Visitez le Refuge (NO), reposez-vous près de la fontaine ou explorez la grotte à l'Ouest." },
    { id: "glacier_banquise", name: "Dérive des Icebergs", role: "overworld", kind: "banquise", icon: "🧊", hasBoss: false, isAnnex: false,
      sub: "Banquises dérivantes reliées par des ponts de bois et camp de pêche boréal au centre",
      hint: "Traversez les icebergs vers les Crevasses (N) ou la Pinède du Blizzard (NE)." },
    { id: "glacier_crevasses", name: "Crevasses Givrées", role: "overworld", kind: "faille", icon: "🏔️", hasBoss: false, isAnnex: false,
      sub: "Paliers de falaises de glace, escaliers taillés, ponts au-dessus des failles et îlot gardé",
      hint: "Franchissez la crevasse centrale pour rejoindre la Corniche (N), la Caverne (O) ou la Pinède (E)." },
    { id: "glacier_caverne", name: "Caverne des Cristaux", role: "annex", kind: "grotte", icon: "💎", hasBoss: false, isAnnex: true,
      sub: "Raccourci souterrain illuminé de cristaux bleus reliant le Hameau (SE), les Crevasses (E) et la Corniche (N)",
      hint: "Suivez les cristaux luminescents pour émerger directement sous la Corniche des Aurores." },
    { id: "glacier_foret", name: "Pinède du Blizzard", role: "overworld", kind: "foret", icon: "🌲", hasBoss: false, isAnnex: false,
      sub: "Conifères denses chargés de neige, lac gelé central et abri des trappeurs sous la rafale",
      hint: "Progressez vers la Corniche (N) ou tentez l'approche Est du Bastion de Givre (NE)." },
    { id: "glacier_corniche", name: "Corniche des Aurores", role: "overworld", kind: "crete", icon: "🌌", hasBoss: false, isAnnex: false,
      sub: "Crête haute balayée par les aurores boréales et dernier bivouac avant le Bastion",
      hint: "Reposez-vous au bivouac des Aurores puis montez vers le Bastion de Givre (N)." },
    { id: "glacier_citadelle", name: "Bastion de Givre", role: "overworld", kind: "forteresse", icon: "🏰", hasBoss: false, isAnnex: false,
      sub: "Remparts de glace éternelle, douves gelées et grand portail Nord gardant l'accès au sommet",
      hint: "Franchissez les douves gelées et le portail Nord pour affronter le Gardien Polaire." },
    { id: "glacier_chalet", name: "Refuge Boréal", role: "annex", kind: "interieur", icon: "🔥", hasBoss: false, isAnnex: true,
      sub: "Intérieur chaleureux en rondins : grande cheminée, cartes polaires et deux guides du Hameau",
      hint: "Échangez avec les habitants du Refuge avant de ressortir sur le parvis au Sud." },
    { id: "glacier_sanctuaire", name: "Pic du Gardien Polaire", role: "boss", kind: "sanctuaire", icon: "👑", hasBoss: true, isAnnex: false,
      sub: "Arène circulaire ceinte de pics de glace où veille le Gardien Polaire Snow_Hare",
      hint: "Avancez vers l'autel givré et défiez le Seigneur de l'Archipel Glacé." }
  ];

  const SUBZONES = [
    [ { id: "ponton_arrivee", name: "Ponton du Fjord", icon: "⚓", lvOffset: 0, bounds: { x0: 11, y0: 30, x1: 29, y1: 38 } },
      { id: "bivouac_sud", name: "Bivouac des Sapins", icon: "⛺", lvOffset: 0, bounds: { x0: 4, y0: 18, x1: 20, y1: 32 } },
      { id: "pont_banquise", name: "Passe de la Banquise", icon: "🧊", lvOffset: 0, bounds: { x0: 21, y0: 10, x1: 38, y1: 28 } },
      { id: "montee_hameau", name: "Sentier du Hameau", icon: "❄️", lvOffset: 1, bounds: { x0: 10, y0: 1, x1: 30, y1: 12 } } ],
    [ { id: "parvis_chalet", name: "Parvis du Refuge", icon: "🏠", lvOffset: 1, bounds: { x0: 4, y0: 4, x1: 18, y1: 17 } },
      { id: "place_fontaine", name: "Fontaine Gelée", icon: "⛲", lvOffset: 1, bounds: { x0: 14, y0: 14, x1: 26, y1: 27 } },
      { id: "entree_cristaux", name: "Bouche des Cristaux", icon: "💎", lvOffset: 1, bounds: { x0: 1, y0: 14, x1: 12, y1: 27 } },
      { id: "bassin_hameau", name: "Bassin Boréal", icon: "🌉", lvOffset: 1, bounds: { x0: 6, y0: 28, x1: 34, y1: 38 } } ],
    [ { id: "iceberg_ouest", name: "Banquise d'Accostage", icon: "🧊", lvOffset: 1, bounds: { x0: 1, y0: 10, x1: 14, y1: 35 } },
      { id: "camp_peche", name: "Camp de Pêche", icon: "🎣", lvOffset: 1, bounds: { x0: 13, y0: 14, x1: 28, y1: 28 } },
      { id: "banquise_nord", name: "Dérive Nord", icon: "❄️", lvOffset: 2, bounds: { x0: 6, y0: 1, x1: 36, y1: 13 } } ],
    [ { id: "palier_sud_crevasse", name: "Rebord Sud", icon: "🏔️", lvOffset: 2, bounds: { x0: 2, y0: 26, x1: 38, y1: 38 } },
      { id: "ilot_givre", name: "Îlot du Givre", icon: "⚔️", lvOffset: 2, bounds: { x0: 13, y0: 15, x1: 27, y1: 26 } },
      { id: "palier_nord_crevasse", name: "Terrasse des Failles", icon: "❄️", lvOffset: 3, bounds: { x0: 2, y0: 1, x1: 38, y1: 14 } } ],
    [ { id: "galerie_sud_caverne", name: "Galerie du Hameau", icon: "🕳️", lvOffset: 1, bounds: { x0: 18, y0: 22, x1: 34, y1: 34 } },
      { id: "salle_cristaux", name: "Salle des Cristaux Bleus", icon: "💎", lvOffset: 2, bounds: { x0: 6, y0: 10, x1: 29, y1: 24 } },
      { id: "cheminee_aurores", name: "Sortie des Aurores", icon: "🌌", lvOffset: 2, bounds: { x0: 10, y0: 1, x1: 26, y1: 10 } } ],
    [ { id: "lisiere_pinede", name: "Lisière Enneigée", icon: "🌲", lvOffset: 2, bounds: { x0: 2, y0: 22, x1: 36, y1: 36 } },
      { id: "lac_gele", name: "Lac Gelé", icon: "🧊", lvOffset: 3, bounds: { x0: 10, y0: 10, x1: 28, y1: 24 } },
      { id: "abri_blizzard", name: "Abri du Blizzard", icon: "⛺", lvOffset: 3, bounds: { x0: 10, y0: 1, x1: 34, y1: 12 } } ],
    [ { id: "approche_corniche", name: "Bivouac des Aurores", icon: "⛺", lvOffset: 3, bounds: { x0: 4, y0: 22, x1: 34, y1: 36 } },
      { id: "crete_aurores", name: "Crête Boréale", icon: "🌌", lvOffset: 4, bounds: { x0: 4, y0: 1, x1: 34, y1: 18 } } ],
    [ { id: "douves_bastion", name: "Douves Gelées", icon: "🧊", lvOffset: 4, bounds: { x0: 2, y0: 20, x1: 36, y1: 36 } },
      { id: "cour_bastion", name: "Cour du Bastion", icon: "🏰", lvOffset: 4, bounds: { x0: 8, y0: 8, x1: 30, y1: 24 } },
      { id: "portail_pic", name: "Portail du Pic", icon: "👑", lvOffset: 4, bounds: { x0: 10, y0: 1, x1: 28, y1: 8 } } ],
    [ { id: "salle_cheminee", name: "Salle de la Cheminée", icon: "🔥", lvOffset: 1, bounds: { x0: 2, y0: 2, x1: 12, y1: 19 } },
      { id: "dortoir_refuge", name: "Quartiers du Refuge", icon: "🛏️", lvOffset: 1, bounds: { x0: 13, y0: 2, x1: 19, y1: 19 } } ],
    [ { id: "chaussee_polaire", name: "Chaussée Polaire", icon: "❄️", lvOffset: 4, bounds: { x0: 11, y0: 20, x1: 20, y1: 30 } },
      { id: "arene_gardien", name: "Autel du Gardien", icon: "👑", lvOffset: 5, bounds: { x0: 6, y0: 5, x1: 25, y1: 21 } } ]
  ];

  /* --- UTILITAIRES PARTAGÉS --- */
  const createGrid = (n, fill) => Array.from({ length: n }, () => new Array(n).fill(fill));
  const inB = (g, x, y, m = 1) => x >= m && y >= m && x < g.length - m && y < g.length - m;
  const setT = (g, x, y, t) => { if (inB(g, x, y, 0)) g[y][x] = t; };
  function fillRect(g, x0, y0, x1, y1, t) {
    const n = g.length;
    for (let y = Math.max(0, Math.min(y0, y1)); y <= Math.min(n - 1, Math.max(y0, y1)); y++)
      for (let x = Math.max(0, Math.min(x0, x1)); x <= Math.min(n - 1, Math.max(x0, x1)); x++) g[y][x] = t;
  }
  function fillEllipse(g, cx, cy, rx, ry, t) {
    const n = g.length;
    for (let y = Math.max(1, Math.floor(cy - ry)); y <= Math.min(n - 2, Math.ceil(cy + ry)); y++)
      for (let x = Math.max(1, Math.floor(cx - rx)); x <= Math.min(n - 2, Math.ceil(cx + rx)); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.0) g[y][x] = t;
  }
  const drawCircle = (g, cx, cy, r, t) => fillEllipse(g, cx, cy, r, r, t);
  function drawThickLine(g, x0, y0, x1, y1, w, t, overHaz) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    const r0 = -Math.floor((w - 1) / 2), r1 = r0 + w - 1;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps, cx = Math.round(x0 + (x1 - x0) * f), cy = Math.round(y0 + (y1 - y0) * f);
      for (let dy = r0; dy <= r1; dy++) for (let dx = r0; dx <= r1; dx++) {
        const nx = cx + dx, ny = cy + dy;
        if (!inB(g, nx, ny, 1)) continue;
        if (overHaz && g[ny][nx] === T_HAZARD) g[ny][nx] = T_BRIDGE;
        else if (g[ny][nx] !== T_PASSAGE && g[ny][nx] !== T_BRIDGE && g[ny][nx] !== T_FOUNTAIN) g[ny][nx] = t;
      }
    }
  }
  const drawPath = (g, pts, w = 2, t = T_PATH, overHaz = true) => {
    for (let i = 0; i < pts.length - 1; i++) drawThickLine(g, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w, t, overHaz);
  };
  const sealBorder = g => {
    const n = g.length;
    for (let i = 0; i < n; i++) g[0][i] = g[n - 1][i] = g[i][0] = g[i][n - 1] = T_WALL;
  };
  const protectRect = (arr, x0, y0, x1, y1) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) arr.push({ x, y });
  };
  function cleanCliffContours(g, prot) {
    const n = g.length, isProt = (x, y) => prot && prot.some(p => p.x === x && p.y === y);
    for (let pass = 0; pass < 3; pass++) {
      const toF = [], toW = [];
      for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) {
        if (isProt(x, y)) continue;
        const nW = g[y - 1][x] === T_WALL, sW = g[y + 1][x] === T_WALL, wW = g[y][x - 1] === T_WALL, eW = g[y][x + 1] === T_WALL;
        const cnt = (nW ? 1 : 0) + (sW ? 1 : 0) + (wW ? 1 : 0) + (eW ? 1 : 0);
        if (g[y][x] === T_WALL && (cnt <= 1 || (!wW && !eW) || (!nW && !sW))) toF.push([x, y]);
        else if (g[y][x] === T_FLOOR && cnt >= 3) toW.push([x, y]);
      }
      if (!toF.length && !toW.length) break;
      for (const [x, y] of toF) g[y][x] = T_FLOOR;
      for (const [x, y] of toW) g[y][x] = T_WALL;
    }
  }
  function cleanHazardSpecks(g) {
    const n = g.length;
    for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) {
      if (g[y][x] === T_HAZARD && g[y - 1][x] !== T_HAZARD && g[y + 1][x] !== T_HAZARD && g[y][x - 1] !== T_HAZARD && g[y][x + 1] !== T_HAZARD)
        g[y][x] = T_FLOOR;
    }
  }
  function ensurePassage(g, list, opts) {
    const w = opts.width || 3, off0 = -Math.floor((w - 1) / 2), axis = opts.axis || "x";
    const ax = opts.approachDx || 0, ay = opts.approachDy || 0;
    for (let i = 0; i < w; i++) {
      const px = axis === "x" ? opts.x + off0 + i : opts.x, py = axis === "y" ? opts.y + off0 + i : opts.y;
      if (!inB(g, px, py, 0)) continue;
      g[py][px] = T_PASSAGE;
      list.push({
        id: opts.id + "_" + i, x: px, y: py, targetSectorIndex: opts.target, direction: opts.dir || "next",
        kind: opts.kind || "path", label: opts.label, destX: opts.destX, destY: opts.destY, destDir: opts.destDir || "down"
      });
      for (let d = 1; d <= 2; d++) {
        const tx = px + ax * d, ty = py + ay * d;
        if (inB(g, tx, ty, 1) && g[ty][tx] !== T_PASSAGE) g[ty][tx] = T_PATH;
      }
    }
  }
  const placeChest = (arr, x, y, ex) => arr.push(ex ? Object.assign({ x, y }, ex) : { x, y });
  const placePoi = (arr, x, y, type, ex) => arr.push(ex ? Object.assign({ x, y, type }, ex) : { x, y, type });
  function ensureReachable(g, sx, sy, tx, ty) {
    if (!inB(g, tx, ty, 1)) return;
    if (g[ty][tx] === T_WALL || g[ty][tx] === T_HAZARD) g[ty][tx] = T_FLOOR;
    if (sx === tx && sy === ty) return;
    const p = findPath(g, sx, sy, tx, ty);
    if (p && p.length > 0) return;
    drawThickLine(g, sx, sy, tx, ty, 2, T_PATH, true);
  }
  function makeResult(idx, g, startX, startY, opts) {
    const a = GLACIER_AREAS[idx], chestSpots = opts.chestSpots || [], poiSpots = opts.poiSpots || [], passages = opts.passages || [];
    const targets = [...passages.map(p => ({ x: p.x, y: p.y })), ...chestSpots, ...poiSpots];
    if (opts.hasBoss && opts.bossX >= 0) targets.push({ x: opts.bossX, y: opts.bossY });
    if (opts.minibossSpot) targets.push(opts.minibossSpot);
    if (opts.guardianChestSpot) targets.push(opts.guardianChestSpot);
    if (opts.campSpot) { g[opts.campSpot.y][opts.campSpot.x] = T_CAMP; targets.push(opts.campSpot); }
    if (opts.fountainSpot) { g[opts.fountainSpot.y][opts.fountainSpot.x] = T_FOUNTAIN; targets.push(opts.fountainSpot); }
    for (const pt of targets) ensureReachable(g, startX, startY, pt.x, pt.y);
    const restoreSpecials = () => {
      for (const p of passages) g[p.y][p.x] = T_PASSAGE;
      if (opts.campSpot) g[opts.campSpot.y][opts.campSpot.x] = T_CAMP;
      if (opts.fountainSpot) g[opts.fountainSpot.y][opts.fountainSpot.x] = T_FOUNTAIN;
      if (opts.hasBoss && opts.bossX >= 0) g[opts.bossY][opts.bossX] = T_ALTAR;
    };
    restoreSpecials();
    pruneIsolatedWalkablePockets(g, startX, startY);
    restoreSpecials();
    cleanHazardSpecks(g);
    return {
      mapSize: g.length, grid: g, startX, startY,
      bossX: opts.hasBoss ? opts.bossX : -1, bossY: opts.hasBoss ? opts.bossY : -1,
      hasBoss: Boolean(opts.hasBoss), hasMiniboss: Boolean(opts.minibossSpot),
      minibossSpot: opts.minibossSpot || null, guardianChestSpot: opts.guardianChestSpot || null,
      chestSpots, poiSpots, passages,
      sectorMeta: {
        sectorIndex: idx, sectorCount: GLACIER_AREAS.length, id: a.id, name: a.name,
        role: a.role, kind: a.kind, icon: a.icon, hasBoss: a.hasBoss, isConnectedBiome: true, isAnnex: a.isAnnex
      },
      isConnectedBiome: true, isAnnex: a.isAnnex, areaId: a.id, themeHint: a.id, subzones: SUBZONES[idx],
      patrolCount: opts.patrolCount !== undefined ? opts.patrolCount : 3, chestCount: chestSpots.length,
      levelShift: opts.levelShift || 0, sectorProgress: opts.sectorProgress || 0,
      allowForgeShard: Boolean(opts.allowForgeShard), landmarks: opts.landmarks || {}
    };
  }

  /* === Z0 — DÉBARCADÈRE DE GIVRE (40×40) === */
  function buildZ0() {
    const g = createGrid(SIZES[0], T_WALL), prot = [];
    fillRect(g, 15, 2, 25, 6, T_FLOOR);  fillRect(g, 7, 6, 35, 15, T_FLOOR);
    fillRect(g, 4, 13, 38, 28, T_FLOOR); fillRect(g, 7, 27, 33, 35, T_FLOOR); fillRect(g, 16, 33, 24, 37, T_FLOOR);
    // Eaux glacées du fjord Sud & chenaux
    fillRect(g, 4, 31, 15, 37, T_HAZARD); fillRect(g, 25, 31, 36, 37, T_HAZARD);
    fillEllipse(g, 29, 24, 4.2, 3.0, T_HAZARD); fillEllipse(g, 10, 17, 3.8, 2.8, T_HAZARD);
    fillRect(g, 6, 21, 13, 24, T_HAZARD); fillRect(g, 27, 14, 35, 17, T_HAZARD);
    // Éperons glacés asymétriques
    fillRect(g, 11, 8, 14, 11, T_WALL); fillRect(g, 26, 7, 29, 10, T_WALL); fillRect(g, 32, 27, 37, 31, T_WALL);
    // Congères de rencontre
    fillEllipse(g, 8, 26, 2.6, 2.0, T_GRASS); fillEllipse(g, 24, 11, 3.0, 2.0, T_GRASS);
    fillEllipse(g, 33, 22, 2.5, 2.0, T_GRASS); fillEllipse(g, 16, 17, 2.4, 1.8, T_GRASS);
    drawPath(g, [[20, 36], [20, 29], [20, 18], [20, 2]], 3, T_PATH, true);
    drawPath(g, [[20, 20], [38, 20]], 3, T_PATH, true);
    drawPath(g, [[20, 29], [14, 29], [14, 25], [14, 13], [20, 13]], 2, T_PATH, true);
    drawPath(g, [[28, 20], [28, 12], [20, 12]], 2, T_PATH, true);
    fillRect(g, 19, 4, 21, 6, T_PATH);
    protectRect(prot, 15, 1, 25, 6); protectRect(prot, 35, 17, 39, 23); protectRect(prot, 16, 33, 24, 37);
    cleanCliffContours(g, prot); sealBorder(g);

    const passages = [];
    ensurePassage(g, passages, { id: "g_z0_to_z1", axis: "x", x: Z0_N_TO_Z1.x, y: Z0_N_TO_Z1.y, approachDy: 1, target: 1, dir: "next", kind: "stair_up", label: "🏘️ Hameau Boréal", destX: Z1_S_TO_Z0.x, destY: Z1_S_TO_Z0.y - 2, destDir: "up" });
    ensurePassage(g, passages, { id: "g_z0_to_z2", axis: "y", x: Z0_E_TO_Z2.x, y: Z0_E_TO_Z2.y, approachDx: -1, target: 2, dir: "next", kind: "bridge", label: "🧊 Dérive des Icebergs", destX: Z2_WS_TO_Z0.x + 2, destY: Z2_WS_TO_Z0.y, destDir: "right" });
    const chests = [], pois = [];
    placeChest(chests, 6, 15); placeChest(chests, 34, 11); placeChest(chests, 25, 29);
    placePoi(pois, 17, 29, "stele"); placePoi(pois, 30, 13, "shrine");

    return makeResult(0, g, 20, 34, {
      campSpot: { x: 14, y: 28 }, chestSpots: chests, poiSpots: pois,
      passages, patrolCount: 3, levelShift: 0, sectorProgress: 0.06, allowForgeShard: false,
      landmarks: {
        cliffHeights: [
          { x0: 0, y0: 0, x1: 14, y1: 6, h: 3 }, { x0: 26, y0: 0, x1: 39, y1: 6, h: 3 },
          { x0: 11, y0: 8, x1: 14, y1: 11, h: 2 }, { x0: 26, y0: 7, x1: 29, y1: 10, h: 2 },
          { x0: 0, y0: 7, x1: 6, y1: 30, h: 2 }, { x0: 32, y0: 27, x1: 39, y1: 39, h: 2 }
        ],
        dock: { x0: 18, y0: 34, x1: 22, y1: 37, dir: "S" },
        bridges: [{ x0: 19, y0: 21, x1: 21, y1: 24, orient: "v" }, { x0: 33, y0: 19, x1: 37, y1: 21, orient: "h" }],
        stairs: [{ x0: 19, y0: 4, x1: 21, y1: 6, style: "snow" }],
        trees: [
          { x: 9, y: 9, kind: "pine_snow" }, { x: 7, y: 12, kind: "pine_snow" }, { x: 16, y: 7, kind: "pine_snow" },
          { x: 24, y: 7, kind: "pine_snow" }, { x: 32, y: 9, kind: "pine_snow" }, { x: 34, y: 12, kind: "pine_snow" },
          { x: 8, y: 28, kind: "pine_snow" }, { x: 11, y: 29, kind: "pine_snow" }, { x: 28, y: 29, kind: "pine_snow" }, { x: 30, y: 28, kind: "pine_snow" }
        ],
        boulders: [{ x: 15, y: 22, kind: "ice_rock_a" }, { x: 25, y: 25, kind: "ice_rock_b" }, { x: 33, y: 18, kind: "ice_rock_a" }],
        lanterns: [{ x: 18, y: 33 }, { x: 22, y: 33 }, { x: 18, y: 6 }, { x: 22, y: 6 }, { x: 12, y: 27 }, { x: 36, y: 18 }],
        fences: [{ x: 12, y: 26 }, { x: 13, y: 26 }, { x: 15, y: 26 }, { x: 16, y: 26 }, { x: 12, y: 29 }, { x: 13, y: 29 }],
        props: [{ x: 13, y: 28, kind: "crate_snow" }, { x: 15, y: 29, kind: "firewood" }, { x: 17, y: 34, kind: "rope_post" }, { x: 23, y: 34, kind: "rope_post" }],
        signs: [{ x: 22, y: 31, text: "N : Hameau Boréal · E : Banquise" }]
      }
    });
  }

  /* === Z1 — HAMEAU BORÉAL (40×40) === */
  function buildZ1() {
    const g = createGrid(SIZES[1], T_WALL), prot = [];
    fillRect(g, 16, 2, 24, 6, T_FLOOR); fillRect(g, 5, 5, 34, 15, T_FLOOR); fillRect(g, 4, 14, 38, 28, T_FLOOR);
    fillRect(g, 1, 17, 6, 23, T_FLOOR); fillRect(g, 6, 28, 34, 34, T_FLOOR); fillRect(g, 16, 33, 24, 38, T_FLOOR);
    // Grand Chalet 7×7 (x=9..15, y=5..11) + parvis (y=12..15)
    fillRect(g, 9, 5, 15, 11, T_WALL); fillRect(g, 9, 12, 15, 15, T_PATH);
    // Bassin gelé Sud & mare Nord-Est
    fillRect(g, 7, 29, 32, 32, T_HAZARD); fillEllipse(g, 30, 10, 3.2, 2.4, T_HAZARD);
    // Éperons encadrant la bouche de grotte Ouest (y=19..21)
    fillRect(g, 1, 14, 4, 17, T_WALL); fillRect(g, 1, 23, 4, 26, T_WALL);
    fillEllipse(g, 30, 25, 2.6, 2.0, T_GRASS); fillEllipse(g, 8, 25, 2.4, 2.0, T_GRASS); fillEllipse(g, 25, 9, 2.4, 2.0, T_GRASS);
    drawPath(g, [[20, 38], [20, 20], [20, 2]], 3, T_PATH, true);
    drawPath(g, [[1, 20], [20, 20], [38, 20]], 3, T_PATH, true);
    drawPath(g, [[12, 13], [12, 20]], 3, T_PATH, true);
    fillRect(g, 18, 18, 22, 22, T_PATH);
    drawPath(g, [[20, 14], [27, 14], [32, 20]], 2, T_PATH, true);
    protectRect(prot, 9, 5, 15, 15); protectRect(prot, 16, 1, 24, 6); protectRect(prot, 1, 14, 6, 26);
    protectRect(prot, 35, 17, 39, 23); protectRect(prot, 16, 33, 24, 39);
    cleanCliffContours(g, prot); sealBorder(g);

    const passages = [];
    ensurePassage(g, passages, { id: "g_z1_to_z0", axis: "x", x: Z1_S_TO_Z0.x, y: Z1_S_TO_Z0.y, approachDy: -1, target: 0, dir: "prev", kind: "stair_down", label: "❄️ Débarcadère de Givre", destX: Z0_N_TO_Z1.x, destY: Z0_N_TO_Z1.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "g_z1_to_z3", axis: "x", x: Z1_N_TO_Z3.x, y: Z1_N_TO_Z3.y, approachDy: 1, target: 3, dir: "next", kind: "stair_up", label: "🏔️ Crevasses Givrées", destX: Z3_S_TO_Z1.x, destY: Z3_S_TO_Z1.y - 2, destDir: "up" });
    ensurePassage(g, passages, { id: "g_z1_to_z2", axis: "y", x: Z1_E_TO_Z2.x, y: Z1_E_TO_Z2.y, approachDx: -1, target: 2, dir: "next", kind: "bridge", label: "🧊 Dérive des Icebergs", destX: Z2_WN_TO_Z1.x + 2, destY: Z2_WN_TO_Z1.y, destDir: "right" });
    ensurePassage(g, passages, { id: "g_z1_to_z4", axis: "y", x: Z1_W_TO_Z4.x, y: Z1_W_TO_Z4.y, approachDx: 1, target: 4, dir: "next", kind: "cave_entry", label: "💎 Caverne des Cristaux", destX: Z4_SE_TO_Z1.x, destY: Z4_SE_TO_Z1.y - 2, destDir: "up" });
    for (let i = 0; i < 3; i++) {
      g[12][11 + i] = T_PASSAGE;
      passages.push({ id: "g_z1_to_z8_" + i, x: 11 + i, y: 12, targetSectorIndex: 8, direction: "next", kind: "door_in", label: "🔥 Refuge Boréal", destX: Z8_EXIT.x, destY: Z8_EXIT.y - 2, destDir: "up" });
    }
    const chests = [], pois = [], fences = [];
    placeChest(chests, 6, 12); placeChest(chests, 33, 14); placeChest(chests, 30, 34);
    placePoi(pois, 16, 15, "shrine"); placePoi(pois, 24, 15, "stele");
    for (let fx = 7; fx <= 17; fx++) fences.push({ x: fx, y: 28 });
    for (let fx = 23; fx <= 32; fx++) fences.push({ x: fx, y: 28 });

    return makeResult(1, g, 20, 35, {
      fountainSpot: { x: 20, y: 20 }, chestSpots: chests, poiSpots: pois,
      passages, patrolCount: 2, levelShift: 1, sectorProgress: 0.16, allowForgeShard: false,
      landmarks: {
        cliffHeights: [
          { x0: 0, y0: 0, x1: 15, y1: 4, h: 3 }, { x0: 25, y0: 0, x1: 39, y1: 4, h: 3 },
          { x0: 1, y0: 14, x1: 4, y1: 17, h: 2 }, { x0: 1, y0: 23, x1: 4, y1: 26, h: 2 },
          { x0: 0, y0: 28, x1: 6, y1: 39, h: 2 }, { x0: 33, y0: 28, x1: 39, y1: 39, h: 2 }
        ],
        chaletBuilding: { x0: 9, y0: 5, x1: 15, y1: 11, doorX0: 11, doorX1: 13, doorY: 12, parvisX0: 9, parvisY0: 12, parvisX1: 15, parvisY1: 15 },
        fountain: { x: 20, y: 20, style: "frozen" },
        caveEntries: [{ x: 1, y: 20, dir: "W", style: "ice" }],
        stairs: [{ x0: 19, y0: 4, x1: 21, y1: 5, style: "snow" }],
        bridges: [{ x0: 19, y0: 29, x1: 21, y1: 32, orient: "v" }],
        trees: [
          { x: 6, y: 7, kind: "pine_snow" }, { x: 25, y: 6, kind: "pine_snow" }, { x: 33, y: 8, kind: "pine_snow" },
          { x: 7, y: 16, kind: "pine_snow" }, { x: 33, y: 24, kind: "pine_snow" }, { x: 10, y: 34, kind: "pine_snow" }, { x: 27, y: 34, kind: "pine_snow" }
        ],
        crystals: [{ x: 5, y: 18 }, { x: 5, y: 22 }],
        lanterns: [
          { x: 10, y: 14 }, { x: 14, y: 14 }, { x: 18, y: 18 }, { x: 22, y: 18 }, { x: 18, y: 22 },
          { x: 22, y: 22 }, { x: 18, y: 28 }, { x: 22, y: 28 }, { x: 6, y: 19 }, { x: 35, y: 18 }
        ],
        fences,
        props: [{ x: 9, y: 13, kind: "firewood" }, { x: 15, y: 13, kind: "crate_snow" }, { x: 27, y: 21, kind: "snowman" }, { x: 31, y: 17, kind: "barrel_ice" }],
        npcSpots: [
          { id: "guide_glacier", name: "Éclaireuse Astrid", role: "guide", x: 16, y: 14, dir: "right" },
          { id: "pecheur_hameau", name: "Vieux Pêcheur Bjorn", role: "fisher", x: 23, y: 22, dir: "down" }
        ],
        signs: [{ x: 23, y: 33, text: "O : Caverne · N : Crevasses · E : Banquise" }]
      }
    });
  }

  /* === Z2 — DÉRIVE DES ICEBERGS (40×40) === */
  function buildZ2() {
    const g = createGrid(SIZES[2], T_HAZARD);
    fillEllipse(g, 7, 28, 6.2, 5.2, T_FLOOR); fillEllipse(g, 7, 14, 6.0, 5.0, T_FLOOR);
    fillEllipse(g, 20, 21, 7.2, 6.2, T_FLOOR); fillEllipse(g, 13, 6, 6.2, 5.0, T_FLOOR);
    fillEllipse(g, 30, 7, 6.5, 5.2, T_FLOOR); fillEllipse(g, 32, 27, 5.2, 4.5, T_FLOOR);
    fillRect(g, 1, 26, 8, 30, T_FLOOR); fillRect(g, 1, 12, 8, 16, T_FLOOR);
    fillRect(g, 11, 1, 15, 7, T_FLOOR); fillRect(g, 27, 1, 31, 7, T_FLOOR);
    fillRect(g, 31, 29, 34, 31, T_WALL); fillRect(g, 4, 3, 6, 5, T_WALL); fillRect(g, 35, 13, 37, 16, T_WALL);
    fillEllipse(g, 8, 29, 2.2, 1.8, T_GRASS); fillEllipse(g, 22, 24, 2.5, 2.0, T_GRASS);
    fillEllipse(g, 32, 25, 2.4, 1.8, T_GRASS); fillEllipse(g, 30, 8, 2.5, 1.8, T_GRASS);
    drawPath(g, [[1, 28], [10, 28], [18, 22]], 3, T_PATH, true);
    drawPath(g, [[1, 14], [10, 14], [18, 19]], 3, T_PATH, true);
    drawPath(g, [[13, 1], [13, 12], [18, 18]], 3, T_PATH, true);
    drawPath(g, [[29, 1], [29, 10], [23, 19]], 3, T_PATH, true);
    drawPath(g, [[24, 22], [31, 26]], 2, T_PATH, true);
    drawPath(g, [[15, 6], [28, 6]], 2, T_PATH, true);
    sealBorder(g);

    const passages = [];
    ensurePassage(g, passages, { id: "g_z2_to_z0", axis: "y", x: Z2_WS_TO_Z0.x, y: Z2_WS_TO_Z0.y, approachDx: 1, target: 0, dir: "prev", kind: "bridge", label: "❄️ Débarcadère de Givre", destX: Z0_E_TO_Z2.x - 2, destY: Z0_E_TO_Z2.y, destDir: "left" });
    ensurePassage(g, passages, { id: "g_z2_to_z1", axis: "y", x: Z2_WN_TO_Z1.x, y: Z2_WN_TO_Z1.y, approachDx: 1, target: 1, dir: "prev", kind: "bridge", label: "🏘️ Hameau Boréal", destX: Z1_E_TO_Z2.x - 2, destY: Z1_E_TO_Z2.y, destDir: "left" });
    ensurePassage(g, passages, { id: "g_z2_to_z3", axis: "x", x: Z2_N_TO_Z3.x, y: Z2_N_TO_Z3.y, approachDy: 1, target: 3, dir: "next", kind: "bridge", label: "🏔️ Crevasses Givrées", destX: Z3_SE_TO_Z2.x, destY: Z3_SE_TO_Z2.y - 2, destDir: "up" });
    ensurePassage(g, passages, { id: "g_z2_to_z5", axis: "x", x: Z2_NE_TO_Z5.x, y: Z2_NE_TO_Z5.y, approachDy: 1, target: 5, dir: "next", kind: "path", label: "🌲 Pinède du Blizzard", destX: Z5_SW_TO_Z2.x, destY: Z5_SW_TO_Z2.y - 2, destDir: "up" });
    const chests = [], pois = [];
    placeChest(chests, 33, 24); placeChest(chests, 33, 6); placeChest(chests, 9, 5);
    placePoi(pois, 17, 22, "stele"); placePoi(pois, 24, 18, "shrine");

    return makeResult(2, g, 4, 28, {
      campSpot: { x: 20, y: 20 }, chestSpots: chests, poiSpots: pois,
      passages, patrolCount: 3, levelShift: 1, sectorProgress: 0.28, allowForgeShard: false,
      landmarks: {
        cliffHeights: [{ x0: 31, y0: 29, x1: 34, y1: 31, h: 2 }, { x0: 4, y0: 3, x1: 6, y1: 5, h: 2 }, { x0: 35, y0: 13, x1: 37, y1: 16, h: 2 }],
        fishingCamp: { x: 20, y: 21, iglooX: 18, iglooY: 18, holeX: 22, holeY: 22 },
        igloos: [{ x: 18, y: 18 }],
        icebergs: [
          { x: 5, y: 22, kind: "berg_sm" }, { x: 18, y: 33, kind: "berg_lg" }, { x: 26, y: 34, kind: "berg_sm" },
          { x: 35, y: 20, kind: "berg_md" }, { x: 21, y: 10, kind: "berg_sm" }
        ],
        crystals: [{ x: 29, y: 26 }, { x: 11, y: 8 }, { x: 32, y: 4 }],
        lanterns: [{ x: 18, y: 20 }, { x: 22, y: 20 }, { x: 11, y: 4 }, { x: 27, y: 4 }, { x: 4, y: 26 }, { x: 4, y: 12 }],
        props: [{ x: 21, y: 21, kind: "fishing_rod" }, { x: 19, y: 22, kind: "barrel_ice" }, { x: 17, y: 19, kind: "crate_snow" }],
        signs: [{ x: 16, y: 20, text: "N : Crevasses · NE : Pinède" }]
      }
    });
  }

  /* === Z3 — CREVASSES GIVRÉES (40×40) === */
  function buildZ3() {
    const N = SIZES[3], g = createGrid(N, T_WALL), prot = [];
    fillRect(g, 5, 2, 35, 38, T_FLOOR); fillRect(g, 3, 9, 37, 32, T_FLOOR); fillRect(g, 1, 16, 38, 25, T_FLOOR);
    let prevCy = null;
    for (let x = 3; x < N - 3; x++) {
      const cy = Math.round(20 + Math.sin((x - 4) * 0.16) * 4);
      const y0 = prevCy === null ? cy - 2 : Math.min(cy, prevCy) - 2;
      const y1 = prevCy === null ? cy + 2 : Math.max(cy, prevCy) + 2;
      for (let y = y0; y <= y1; y++) if (inB(g, x, y, 2)) g[y][x] = T_HAZARD;
      prevCy = cy;
    }
    fillEllipse(g, 20, 20, 5.2, 4.4, T_FLOOR); fillRect(g, 17, 17, 23, 23, T_FLOOR);
    fillRect(g, 11, 1, 15, 5, T_WALL); fillRect(g, 25, 1, 29, 5, T_WALL);
    fillRect(g, 1, 12, 5, 15, T_WALL); fillRect(g, 1, 25, 5, 28, T_WALL); fillRect(g, 24, 34, 28, 38, T_WALL);
    fillEllipse(g, 9, 31, 3.0, 2.2, T_GRASS); fillEllipse(g, 31, 29, 2.8, 2.2, T_GRASS); fillEllipse(g, 20, 9, 3.2, 2.2, T_GRASS);
    drawPath(g, [[19, 38], [19, 20], [20, 2]], 3, T_PATH, true);
    drawPath(g, [[32, 38], [32, 28], [32, 18], [38, 18]], 3, T_PATH, true);
    drawPath(g, [[1, 20], [10, 20], [20, 20]], 3, T_PATH, true);
    drawPath(g, [[20, 20], [32, 18]], 2, T_PATH, true);
    drawPath(g, [[19, 11], [10, 11], [10, 20]], 2, T_PATH, true);
    drawPath(g, [[20, 11], [32, 11], [32, 18]], 2, T_PATH, true);
    protectRect(prot, 16, 1, 24, 5); protectRect(prot, 15, 34, 23, 39);
    protectRect(prot, 29, 34, 35, 39); protectRect(prot, 1, 16, 6, 24); protectRect(prot, 34, 15, 39, 22);
    cleanCliffContours(g, prot); sealBorder(g);

    const passages = [];
    ensurePassage(g, passages, { id: "g_z3_to_z1", axis: "x", x: Z3_S_TO_Z1.x, y: Z3_S_TO_Z1.y, approachDy: -1, target: 1, dir: "prev", kind: "stair_down", label: "🏘️ Hameau Boréal", destX: Z1_N_TO_Z3.x, destY: Z1_N_TO_Z3.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "g_z3_to_z2", axis: "x", x: Z3_SE_TO_Z2.x, y: Z3_SE_TO_Z2.y, approachDy: -1, target: 2, dir: "prev", kind: "bridge", label: "🧊 Dérive des Icebergs", destX: Z2_N_TO_Z3.x, destY: Z2_N_TO_Z3.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "g_z3_to_z4", axis: "y", x: Z3_W_TO_Z4.x, y: Z3_W_TO_Z4.y, approachDx: 1, target: 4, dir: "next", kind: "cave_entry", label: "💎 Caverne des Cristaux", destX: Z4_E_TO_Z3.x - 2, destY: Z4_E_TO_Z3.y, destDir: "left" });
    ensurePassage(g, passages, { id: "g_z3_to_z5", axis: "y", x: Z3_E_TO_Z5.x, y: Z3_E_TO_Z5.y, approachDx: -1, target: 5, dir: "next", kind: "path", label: "🌲 Pinède du Blizzard", destX: Z5_W_TO_Z3.x + 2, destY: Z5_W_TO_Z3.y, destDir: "right" });
    ensurePassage(g, passages, { id: "g_z3_to_z6", axis: "x", x: Z3_N_TO_Z6.x, y: Z3_N_TO_Z6.y, approachDy: 1, target: 6, dir: "next", kind: "stair_up", label: "🌌 Corniche des Aurores", destX: Z6_S_TO_Z3.x, destY: Z6_S_TO_Z3.y - 2, destDir: "up" });
    const chests = [], pois = [];
    placeChest(chests, 6, 33); placeChest(chests, 34, 8); placeChest(chests, 7, 9);
    placePoi(pois, 15, 32, "stele"); placePoi(pois, 25, 11, "shrine");

    return makeResult(3, g, 19, 35, {
      minibossSpot: { x: 20, y: 20 }, guardianChestSpot: { x: 22, y: 18 },
      chestSpots: chests, poiSpots: pois, passages, patrolCount: 4, levelShift: 2, sectorProgress: 0.40, allowForgeShard: false,
      landmarks: {
        cliffHeights: [
          { x0: 0, y0: 0, x1: 15, y1: 5, h: 4 }, { x0: 25, y0: 0, x1: 39, y1: 5, h: 4 },
          { x0: 1, y0: 12, x1: 5, y1: 15, h: 3 }, { x0: 1, y0: 25, x1: 5, y1: 28, h: 3 }, { x0: 24, y0: 34, x1: 28, y1: 39, h: 2 }
        ],
        caveEntries: [{ x: 1, y: 20, dir: "W", style: "ice" }],
        stairs: [{ x0: 19, y0: 4, x1: 21, y1: 6, style: "ice" }, { x0: 18, y0: 33, x1: 20, y1: 35, style: "snow" }],
        bridges: [{ x0: 18, y0: 24, x1: 20, y1: 27, orient: "v" }, { x0: 19, y0: 13, x1: 21, y1: 16, orient: "v" }, { x0: 31, y0: 17, x1: 33, y1: 22, orient: "v" }],
        crystals: [{ x: 6, y: 17 }, { x: 6, y: 23 }, { x: 18, y: 18 }, { x: 22, y: 22 }, { x: 35, y: 10 }, { x: 7, y: 11 }],
        boulders: [{ x: 14, y: 34, kind: "ice_rock_b" }, { x: 27, y: 31, kind: "ice_rock_a" }, { x: 29, y: 7, kind: "ice_rock_b" }],
        lanterns: [{ x: 17, y: 17 }, { x: 23, y: 17 }, { x: 17, y: 23 }, { x: 23, y: 23 }, { x: 18, y: 5 }, { x: 22, y: 5 }, { x: 4, y: 18 }],
        signs: [{ x: 22, y: 34, text: "O : Caverne · E : Pinède · N : Corniche" }]
      }
    });
  }

  /* === Z4 — CAVERNE DES CRISTAUX BLEUS (36×36, annexe souterraine) === */
  function buildZ4() {
    const g = createGrid(SIZES[4], T_WALL), prot = [];
    fillRect(g, 7, 12, 29, 23, T_FLOOR); fillRect(g, 11, 6, 25, 13, T_FLOOR); fillRect(g, 16, 1, 20, 7, T_FLOOR);
    fillRect(g, 28, 16, 34, 20, T_FLOOR); fillRect(g, 18, 22, 30, 30, T_FLOOR);
    fillRect(g, 24, 29, 28, 34, T_FLOOR); fillRect(g, 4, 18, 12, 28, T_FLOOR);
    fillRect(g, 11, 14, 15, 18, T_HAZARD); fillRect(g, 8, 23, 13, 27, T_HAZARD);
    fillRect(g, 20, 12, 22, 13, T_WALL); fillRect(g, 20, 21, 22, 22, T_WALL);
    fillEllipse(g, 26, 25, 2.5, 2.0, T_GRASS); fillEllipse(g, 17, 10, 2.2, 1.8, T_GRASS);
    drawPath(g, [[26, 34], [26, 26], [18, 18], [18, 1]], 3, T_PATH, true);
    drawPath(g, [[18, 18], [34, 18]], 3, T_PATH, true);
    drawPath(g, [[18, 19], [10, 19], [6, 22], [6, 26]], 2, T_PATH, true);
    protectRect(prot, 16, 1, 20, 7); protectRect(prot, 29, 16, 35, 20); protectRect(prot, 24, 29, 28, 35);
    cleanCliffContours(g, prot); sealBorder(g);

    const passages = [];
    ensurePassage(g, passages, { id: "g_z4_to_z1", axis: "x", x: Z4_SE_TO_Z1.x, y: Z4_SE_TO_Z1.y, approachDy: -1, target: 1, dir: "prev", kind: "cave_exit", label: "🏘️ Hameau Boréal", destX: Z1_W_TO_Z4.x + 2, destY: Z1_W_TO_Z4.y, destDir: "right" });
    ensurePassage(g, passages, { id: "g_z4_to_z3", axis: "y", x: Z4_E_TO_Z3.x, y: Z4_E_TO_Z3.y, approachDx: -1, target: 3, dir: "next", kind: "cave_exit", label: "🏔️ Crevasses Givrées", destX: Z3_W_TO_Z4.x + 2, destY: Z3_W_TO_Z4.y, destDir: "right" });
    ensurePassage(g, passages, { id: "g_z4_to_z6", axis: "x", x: Z4_N_TO_Z6.x, y: Z4_N_TO_Z6.y, approachDy: 1, target: 6, dir: "next", kind: "cave_exit", label: "🌌 Corniche des Aurores", destX: Z6_SW_TO_Z4.x, destY: Z6_SW_TO_Z4.y - 2, destDir: "up" });
    const chests = [], pois = [];
    placeChest(chests, 5, 26); placeChest(chests, 28, 27); placeChest(chests, 13, 8);
    placePoi(pois, 18, 16, "stele"); placePoi(pois, 24, 16, "shrine");

    return makeResult(4, g, 26, 31, {
      chestSpots: chests, poiSpots: pois, passages, patrolCount: 3, levelShift: 2, sectorProgress: 0.48, allowForgeShard: false,
      landmarks: {
        cliffHeights: [
          { x0: 0, y0: 0, x1: 35, y1: 5, h: 3 }, { x0: 0, y0: 29, x1: 35, y1: 35, h: 2 },
          { x0: 20, y0: 12, x1: 22, y1: 13, h: 2 }, { x0: 20, y0: 21, x1: 22, y1: 22, h: 2 }
        ],
        caveEntries: [{ x: 26, y: 34, dir: "S", style: "ice" }, { x: 34, y: 18, dir: "E", style: "ice" }, { x: 18, y: 1, dir: "N", style: "ice" }],
        crystals: [
          { x: 9, y: 13 }, { x: 16, y: 13 }, { x: 25, y: 13 }, { x: 6, y: 20 }, { x: 15, y: 26 },
          { x: 28, y: 23 }, { x: 14, y: 9 }, { x: 22, y: 8 }, { x: 24, y: 30 }
        ],
        pillars: [{ x: 16, y: 19, kind: "ice_pillar" }, { x: 23, y: 19, kind: "ice_pillar" }, { x: 16, y: 7, kind: "ice_pillar" }, { x: 20, y: 7, kind: "ice_pillar" }],
        lanterns: [{ x: 16, y: 15 }, { x: 25, y: 17 }, { x: 24, y: 27 }, { x: 17, y: 4 }],
        props: [{ x: 19, y: 20, kind: "crystal_cluster" }, { x: 27, y: 22, kind: "ice_rock_a" }]
      }
    });
  }

  /* === STUBS MARCHABLES Z5..Z9 (remplacés par biome_glacier_ext.js en v76b) === */
  function buildZ5() {
    const N = SIZES[5], g = createGrid(N, T_WALL), passages = [];
    fillRect(g, 2, 2, N - 3, N - 3, T_FLOOR); fillEllipse(g, 19, 19, 4.5, 3.8, T_HAZARD);
    drawPath(g, [[10, 36], [10, 20], [1, 20]], 3, T_PATH, true);
    drawPath(g, [[10, 20], [14, 1]], 3, T_PATH, true);
    drawPath(g, [[14, 12], [28, 12], [28, 1]], 3, T_PATH, true);
    sealBorder(g);
    ensurePassage(g, passages, { id: "g_z5_to_z2", axis: "x", x: Z5_SW_TO_Z2.x, y: Z5_SW_TO_Z2.y, approachDy: -1, target: 2, dir: "prev", kind: "path", label: "🧊 Dérive des Icebergs", destX: Z2_NE_TO_Z5.x, destY: Z2_NE_TO_Z5.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "g_z5_to_z3", axis: "y", x: Z5_W_TO_Z3.x, y: Z5_W_TO_Z3.y, approachDx: 1, target: 3, dir: "prev", kind: "path", label: "🏔️ Crevasses Givrées", destX: Z3_E_TO_Z5.x - 2, destY: Z3_E_TO_Z5.y, destDir: "left" });
    ensurePassage(g, passages, { id: "g_z5_to_z6", axis: "x", x: Z5_N_TO_Z6.x, y: Z5_N_TO_Z6.y, approachDy: 1, target: 6, dir: "next", kind: "path", label: "🌌 Corniche des Aurores", destX: Z6_SE_TO_Z5.x, destY: Z6_SE_TO_Z5.y - 2, destDir: "up" });
    ensurePassage(g, passages, { id: "g_z5_to_z7", axis: "x", x: Z5_NE_TO_Z7.x, y: Z5_NE_TO_Z7.y, approachDy: 1, target: 7, dir: "next", kind: "path", label: "🏰 Bastion de Givre", destX: Z7_SE_TO_Z5.x, destY: Z7_SE_TO_Z5.y - 2, destDir: "up" });
    return makeResult(5, g, 10, 33, { campSpot: { x: 24, y: 27 }, chestSpots: [{ x: 6, y: 8 }, { x: 32, y: 28 }], poiSpots: [{ x: 20, y: 12, type: "stele" }], passages, patrolCount: 3, levelShift: 3, sectorProgress: 0.58, landmarks: { stub: true } });
  }
  function buildZ6() {
    const N = SIZES[6], g = createGrid(N, T_WALL), passages = [];
    fillRect(g, 2, 2, N - 3, N - 3, T_FLOOR);
    drawPath(g, [[8, 36], [8, 22], [19, 22], [19, 1]], 3, T_PATH, true);
    drawPath(g, [[19, 36], [19, 22]], 3, T_PATH, true);
    drawPath(g, [[30, 36], [30, 22], [19, 22]], 3, T_PATH, true);
    sealBorder(g);
    ensurePassage(g, passages, { id: "g_z6_to_z4", axis: "x", x: Z6_SW_TO_Z4.x, y: Z6_SW_TO_Z4.y, approachDy: -1, target: 4, dir: "prev", kind: "cave_entry", label: "💎 Caverne des Cristaux", destX: Z4_N_TO_Z6.x, destY: Z4_N_TO_Z6.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "g_z6_to_z3", axis: "x", x: Z6_S_TO_Z3.x, y: Z6_S_TO_Z3.y, approachDy: -1, target: 3, dir: "prev", kind: "stair_down", label: "🏔️ Crevasses Givrées", destX: Z3_N_TO_Z6.x, destY: Z3_N_TO_Z6.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "g_z6_to_z5", axis: "x", x: Z6_SE_TO_Z5.x, y: Z6_SE_TO_Z5.y, approachDy: -1, target: 5, dir: "prev", kind: "path", label: "🌲 Pinède du Blizzard", destX: Z5_N_TO_Z6.x, destY: Z5_N_TO_Z6.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "g_z6_to_z7", axis: "x", x: Z6_N_TO_Z7.x, y: Z6_N_TO_Z7.y, approachDy: 1, target: 7, dir: "next", kind: "path", label: "🏰 Bastion de Givre", destX: Z7_S_TO_Z6.x, destY: Z7_S_TO_Z6.y - 2, destDir: "up" });
    return makeResult(6, g, 19, 32, { campSpot: { x: 14, y: 24 }, chestSpots: [{ x: 6, y: 12 }, { x: 32, y: 12 }], poiSpots: [{ x: 24, y: 14, type: "shrine" }], passages, patrolCount: 3, levelShift: 4, sectorProgress: 0.72, allowForgeShard: true, landmarks: { stub: true } });
  }
  function buildZ7() {
    const N = SIZES[7], g = createGrid(N, T_WALL), passages = [];
    fillRect(g, 2, 2, N - 3, N - 3, T_FLOOR); fillRect(g, 8, 8, 29, 29, T_HAZARD); fillRect(g, 11, 11, 26, 26, T_FLOOR);
    drawPath(g, [[14, 36], [14, 24], [19, 24], [19, 1]], 3, T_PATH, true);
    drawPath(g, [[28, 36], [28, 28], [19, 28]], 3, T_PATH, true);
    sealBorder(g);
    ensurePassage(g, passages, { id: "g_z7_to_z6", axis: "x", x: Z7_S_TO_Z6.x, y: Z7_S_TO_Z6.y, approachDy: -1, target: 6, dir: "prev", kind: "path", label: "🌌 Corniche des Aurores", destX: Z6_N_TO_Z7.x, destY: Z6_N_TO_Z7.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "g_z7_to_z5", axis: "x", x: Z7_SE_TO_Z5.x, y: Z7_SE_TO_Z5.y, approachDy: -1, target: 5, dir: "prev", kind: "path", label: "🌲 Pinède du Blizzard", destX: Z5_NE_TO_Z7.x, destY: Z5_NE_TO_Z7.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "g_z7_to_z9", axis: "x", x: Z7_N_TO_Z9.x, y: Z7_N_TO_Z9.y, approachDy: 1, target: 9, dir: "next", kind: "boss_gate", label: "👑 Pic du Gardien Polaire", destX: Z9_S_TO_Z7.x, destY: Z9_S_TO_Z7.y - 2, destDir: "up" });
    return makeResult(7, g, 14, 33, { chestSpots: [{ x: 14, y: 14 }, { x: 24, y: 14 }], poiSpots: [{ x: 19, y: 19, type: "shrine" }], passages, patrolCount: 3, levelShift: 4, sectorProgress: 0.86, allowForgeShard: true, landmarks: { stub: true } });
  }
  function buildZ8() {
    const g = createGrid(SIZES[8], T_WALL), passages = [];
    fillRect(g, 2, 3, 19, 19, T_FLOOR); fillRect(g, 9, 6, 11, 19, T_PATH); sealBorder(g);
    ensurePassage(g, passages, { id: "g_z8_to_z1", axis: "x", x: Z8_EXIT.x, y: Z8_EXIT.y, approachDy: -1, width: 2, target: 1, dir: "prev", kind: "door_exit", label: "🏘️ Hameau Boréal", destX: Z1_CHALET.x, destY: Z1_CHALET.y + 2, destDir: "down" });
    return makeResult(8, g, 10, 17, {
      chestSpots: [{ x: 4, y: 6 }, { x: 17, y: 6 }], poiSpots: [{ x: 10, y: 8, type: "shrine" }],
      passages, patrolCount: 0, levelShift: 1, sectorProgress: 0.22,
      landmarks: { stub: true, room: { x0: 2, y0: 3, x1: 19, y1: 19 },
        npcSpots: [{ id: "gardienne_refuge", name: "Hôtesse Astrid", role: "keeper", x: 7, y: 9, dir: "down" },
                   { id: "cartographe_glacier", name: "Cartographe Soren", role: "scholar", x: 15, y: 11, dir: "left" }] }
    });
  }
  function buildZ9() {
    const N = SIZES[9], g = createGrid(N, T_WALL), passages = [];
    fillRect(g, 2, 2, N - 3, N - 3, T_HAZARD); fillEllipse(g, 15.5, 14, 9.5, 9.0, T_FLOOR);
    fillRect(g, 13, 21, 18, 30, T_PATH); fillEllipse(g, 15.5, 13.5, 4.0, 3.8, T_PATH); sealBorder(g);
    ensurePassage(g, passages, { id: "g_z9_to_z7", axis: "x", x: Z9_S_TO_Z7.x, y: Z9_S_TO_Z7.y, approachDy: -1, target: 7, dir: "prev", kind: "boss_gate", label: "🏰 Bastion de Givre", destX: Z7_N_TO_Z9.x, destY: Z7_N_TO_Z9.y + 2, destDir: "down" });
    return makeResult(9, g, 15, 27, { hasBoss: true, bossX: 15, bossY: 13, chestSpots: [{ x: 8, y: 13 }, { x: 23, y: 13 }], poiSpots: [{ x: 11, y: 18, type: "stele" }], passages, patrolCount: 0, levelShift: 5, sectorProgress: 1.0, allowForgeShard: true, landmarks: { stub: true, altarSpot: { x: 15, y: 13 } } });
  }

  const BUILDERS = [buildZ0, buildZ1, buildZ2, buildZ3, buildZ4, buildZ5, buildZ6, buildZ7, buildZ8, buildZ9];
  const findSubzoneAt = (areaIndex, x, y) => {
    const list = SUBZONES[areaIndex | 0] || SUBZONES[0];
    return list.find(sz => x >= sz.bounds.x0 && x <= sz.bounds.x1 && y >= sz.bounds.y0 && y <= sz.bounds.y1) || list[list.length - 1] || null;
  };
  const buildArea = areaIndex => (BUILDERS[areaIndex | 0] || BUILDERS[0])();

  window._WE._glacierBuildHelpers = Object.assign({
    BUILDERS, SUBZONES, SIZES, GLACIER_AREAS,
    createGrid, inB, setT, fillRect, drawCircle, fillEllipse,
    drawThickLine, drawPath, sealBorder, cleanCliffContours, cleanHazardSpecks,
    protectRect, ensurePassage, placeChest, placePoi, ensureReachable, makeResult
  }, COORDS);

  window._WE.CONNECTED_BIOMES.glacier = Object.assign({
    zoneId: "glacier", areas: GLACIER_AREAS, buildArea, findSubzoneAt
  }, COORDS);
})();
