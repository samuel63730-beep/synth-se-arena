/* BIOME 6 — L'ARCHIPEL GLACÉ (10 ZONES Z0..Z9 — v79y Grand Arc, Étape 10/10)
   Z0 Débarcadère en croissant (40×40) | Z1 Hameau Boréal port abrité (40×40) | Z2 Icebergs (40×40) | Z3 Crevasses (40×40)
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

  /* Points de passage partagés (13 liaisons bidirectionnelles strictes — Grand Arc Z0..Z9) */
  const Z0_E_TO_Z2 = { x: 38, y: 16 }, Z0_N_TO_Z4 = { x: 14, y: 6 };
  const Z1_W_TO_Z2 = { x: 1, y: 20 },  Z1_N_TO_Z5 = { x: 20, y: 2 }, Z1_CHALET = { x: 12, y: 12 };
  const Z2_W_TO_Z0 = { x: 1, y: 28 },  Z2_E_TO_Z1 = { x: 38, y: 26 }, Z2_N_TO_Z3 = { x: 13, y: 1 };
  const Z3_S_TO_Z2 = { x: 19, y: 38 }, Z3_W_TO_Z4 = { x: 1, y: 20 }, Z3_E_TO_Z5 = { x: 38, y: 18 }, Z3_N_TO_Z7 = { x: 20, y: 2 };
  const Z4_S_TO_Z0 = { x: 26, y: 33 }, Z4_E_TO_Z3 = { x: 34, y: 18 }, Z4_N_TO_Z7 = { x: 18, y: 1 };
  const Z5_S_TO_Z1 = { x: 10, y: 36 }, Z5_W_TO_Z3 = { x: 1, y: 20 }, Z5_N_TO_Z6 = { x: 14, y: 1 };
  const Z6_S_TO_Z5 = { x: 30, y: 36 }, Z6_W_TO_Z7 = { x: 1, y: 18 };
  const Z7_S_TO_Z3 = { x: 14, y: 36 }, Z7_W_TO_Z4 = { x: 1, y: 19 }, Z7_E_TO_Z6 = { x: 36, y: 19 }, Z7_N_TO_Z9 = { x: 19, y: 1 };
  const Z8_EXIT = { x: 10, y: 20 }, Z9_S_TO_Z7 = { x: 15, y: 30 };

  const COORDS = {
    Z0_E_TO_Z2, Z0_N_TO_Z4,
    Z1_W_TO_Z2, Z1_N_TO_Z5, Z1_CHALET,
    Z2_W_TO_Z0, Z2_E_TO_Z1, Z2_N_TO_Z3,
    Z3_S_TO_Z2, Z3_W_TO_Z4, Z3_E_TO_Z5, Z3_N_TO_Z7,
    Z4_S_TO_Z0, Z4_E_TO_Z3, Z4_N_TO_Z7,
    Z5_S_TO_Z1, Z5_W_TO_Z3, Z5_N_TO_Z6,
    Z6_S_TO_Z5, Z6_W_TO_Z7,
    Z7_S_TO_Z3, Z7_W_TO_Z4, Z7_E_TO_Z6, Z7_N_TO_Z9,
    Z8_EXIT, Z9_S_TO_Z7
  };

  const GLACIER_AREAS = [
    { id: "glacier_debarcadere", name: "Débarcadère de Givre", role: "overworld", kind: "piste", icon: "❄️", hasBoss: false, isAnnex: false,
      sub: "Presqu'île en croissant face au fjord : ponton Ouest, bivouac des sapins, îlot-écueil, grotte marine au Nord et pont Est",
      hint: "Suivez l'arc côtier vers l'Est (Icebergs) ou cherchez la grotte marine cachée au Nord." },
    { id: "glacier_village", name: "Hameau Boréal", role: "overworld", kind: "village", icon: "🏘️", hasBoss: false, isAnnex: false,
      sub: "Port abrité à l'Est de la banquise : pont du port, quai des pêcheurs, digue de l'anse, Grand Chalet du Refuge, fontaine gelée, marché boréal et montée vers la Pinède",
      hint: "Explorez le port et le Refuge (NO), reposez-vous près de la fontaine gelée ou montez au Nord (Pinède)." },
    { id: "glacier_banquise", name: "Dérive des Icebergs", role: "overworld", kind: "banquise", icon: "🧊", hasBoss: false, isAnnex: false,
      sub: "Archipel d'îlots de glace éclatés en diagonale, ponts naturels, camp de pêche boréal au Nord-Est et liaisons vers le Hameau et les Crevasses",
      hint: "Suivez l'archipel vers l'Est (Hameau Boréal), faites halte au camp de pêche (NE) ou remontez au Nord (Crevasses)." },
    { id: "glacier_crevasses", name: "Crevasses Givrées", role: "overworld", kind: "faille", icon: "🏔️", hasBoss: false, isAnnex: false,
      sub: "Paliers de falaises de glace, failles abyssales, ponts suspendus et arches de givre, Relais des Alpinistes et Îlot du Givre reliant les Icebergs (S), la Caverne (O), la Pinède (E) et le Bastion (N)",
      hint: "Franchissez les ponts au-dessus des failles vers l'Îlot du Givre, ou longez les flancs vers la Caverne (O), la Pinède (E) et le Bastion (N)." },
    { id: "glacier_caverne", name: "Caverne des Cristaux", role: "annex", kind: "grotte", icon: "💎", hasBoss: false, isAnnex: true,
      sub: "Grotte marine souterraine lumineuse : galerie de la marée, lagon des géodes, nef du Grand Monolithe de Cristal, cascades souterraines et liaisons vers le Débarcadère (S), les Crevasses (E) et le Bastion (N)",
      hint: "Explorez le lagon des géodes à l'Ouest, traversez la Nef des Cristaux ou remontez au Nord vers le Bastion de Givre." },
    { id: "glacier_foret", name: "Pinède du Blizzard", role: "overworld", kind: "foret", icon: "🌲", hasBoss: false, isAnnex: false,
      sub: "Forêt dense de sapins enneigés, grand lac gelé traversé par un pont de rondins, Abri du Blizzard chaleureux et Clairière du Grand Sapin entre le Hameau (S), les Crevasses (O) et la Corniche (N)",
      hint: "Traversez le pont du Grand Lac Gelé vers l'Abri du Blizzard (SE) et la Clairière du Grand Sapin (NE), ou suivez les sentiers vers les Crevasses (O) et la Corniche (N)." },
    { id: "glacier_corniche", name: "Corniche des Aurores", role: "overworld", kind: "crete", icon: "🌌", hasBoss: false, isAnnex: false,
      sub: "Crête panoramique en trois paliers sous les aurores boréales : pavillon et foyer du Bivouac, Grand Belvédère sur le Gouffre Boréal et liaisons claires vers la Pinède (SE) et le Bastion (O)",
      hint: "Grimpez les paliers vers le Grand Belvédère des Aurores, réchauffez-vous au Bivouac puis filez à l'Ouest vers le Bastion de Givre." },
    { id: "glacier_citadelle", name: "Bastion de Givre", role: "overworld", kind: "forteresse", icon: "🏰", hasBoss: false, isAnnex: false,
      sub: "Forteresse monumentale cernée de douves gelées : quatre ponts fortifiés, tours d'angle et remparts crénelés, Cour d'Honneur à la Rosace Polaire, halte de la garde et Grand Portail vers le Pic du Gardien Polaire",
      hint: "Franchissez l'un des quatre ponts sur les douves gelées, reposez-vous à la halte Sud-Est si besoin, puis traversez la Cour d'Honneur vers le Grand Portail Nord." },
    { id: "glacier_chalet", name: "Refuge Boréal", role: "annex", kind: "interieur", icon: "🔥", hasBoss: false, isAnnex: true,
      sub: "Intérieur chaleureux du Grand Chalet : grande cheminée, cuisine et garde-manger, table de banquet, cabinet des cartes polaires, dortoir et trois habitants du Refuge",
      hint: "Rencontrez Freya, Torvald et Halvar avant de regagner le parvis du Hameau Boréal au Sud." },
    { id: "glacier_sanctuaire", name: "Pic du Gardien Polaire", role: "boss", kind: "sanctuaire", icon: "👑", hasBoss: true, isAnnex: false,
      sub: "Arène circulaire grandiose suspendue au-dessus de l'abîme boréal, ceinte de pics glacés et du Monolithe Couronne sous les aurores, avec chaussée sacrée à tapis royal et grand autel runique de snow_hare",
      hint: "Franchissez le Portail Sud et la Chaussée Sacrée jusqu'au grand autel runique pour défier le Gardien Polaire." }
  ];

  const SUBZONES = [
    [ { id: "ponton_arrivee", name: "Ponton du Fjord", icon: "⚓", lvOffset: 0, bounds: { x0: 4, y0: 27, x1: 15, y1: 38 } },
      { id: "anse_bivouac", name: "Anse du Bivouac", icon: "⛺", lvOffset: 0, bounds: { x0: 2, y0: 12, x1: 16, y1: 27 } },
      { id: "grotte_marine", name: "Grotte Marine", icon: "💎", lvOffset: 1, bounds: { x0: 9, y0: 4, x1: 23, y1: 14 } },
      { id: "ecueil_fjord", name: "Écueil du Fjord", icon: "⛩️", lvOffset: 0, bounds: { x0: 16, y0: 24, x1: 35, y1: 36 } },
      { id: "cap_icebergs", name: "Cap des Icebergs", icon: "🧊", lvOffset: 0, bounds: { x0: 23, y0: 6, x1: 39, y1: 24 } } ],
    [ { id: "parvis_chalet", name: "Parvis du Refuge", icon: "🏠", lvOffset: 1, bounds: { x0: 4, y0: 4, x1: 17, y1: 15 } },
      { id: "montee_pinede", name: "Montée de la Pinède", icon: "🌲", lvOffset: 1, bounds: { x0: 17, y0: 1, x1: 26, y1: 14 } },
      { id: "port_boreal", name: "Port Boréal", icon: "⚓", lvOffset: 1, bounds: { x0: 1, y0: 15, x1: 18, y1: 31 } },
      { id: "digue_anse", name: "Digue de l'Anse", icon: "🌉", lvOffset: 1, bounds: { x0: 12, y0: 29, x1: 36, y1: 38 } },
      { id: "place_fontaine", name: "Place de la Fontaine", icon: "⛲", lvOffset: 1, bounds: { x0: 18, y0: 6, x1: 36, y1: 31 } } ],
    [ { id: "iceberg_ouest", name: "Banquise d'Accostage", icon: "🧊", lvOffset: 1, bounds: { x0: 1, y0: 21, x1: 14, y1: 38 } },
      { id: "banquise_nord", name: "Dérive des Crevasses", icon: "❄️", lvOffset: 2, bounds: { x0: 1, y0: 1, x1: 22, y1: 20 } },
      { id: "camp_peche", name: "Camp de Pêche Boréal", icon: "🎣", lvOffset: 1, bounds: { x0: 23, y0: 1, x1: 38, y1: 20 } },
      { id: "cap_hameau", name: "Archipel du Hameau", icon: "🌉", lvOffset: 1, bounds: { x0: 15, y0: 21, x1: 38, y1: 38 } } ],
    [ { id: "palier_sud_crevasse", name: "Rebord Sud", icon: "⛺", lvOffset: 2, bounds: { x0: 1, y0: 28, x1: 38, y1: 38 } },
      { id: "balcon_caverne", name: "Balcon de la Caverne", icon: "💎", lvOffset: 2, bounds: { x0: 1, y0: 15, x1: 12, y1: 26 } },
      { id: "crete_pinede", name: "Crête de la Pinède", icon: "🌲", lvOffset: 2, bounds: { x0: 28, y0: 14, x1: 38, y1: 26 } },
      { id: "ilot_givre", name: "Îlot du Givre", icon: "⚔️", lvOffset: 3, bounds: { x0: 13, y0: 15, x1: 27, y1: 26 } },
      { id: "palier_nord_crevasse", name: "Terrasse des Failles", icon: "🏔️", lvOffset: 3, bounds: { x0: 1, y0: 1, x1: 38, y1: 14 } } ],
    [ { id: "galerie_maree", name: "Galerie de la Marée", icon: "🌊", lvOffset: 1, bounds: { x0: 17, y0: 24, x1: 34, y1: 34 } },
      { id: "bassin_geodes", name: "Bassin des Géodes", icon: "🔮", lvOffset: 2, bounds: { x0: 2, y0: 15, x1: 15, y1: 33 } },
      { id: "cheminee_bastion", name: "Voûte du Bastion", icon: "🌌", lvOffset: 3, bounds: { x0: 6, y0: 1, x1: 28, y1: 11 } },
      { id: "nef_cristaux", name: "Nef des Cristaux Bleus", icon: "💎", lvOffset: 2, bounds: { x0: 12, y0: 11, x1: 34, y1: 24 } } ],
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
    [ { id: "parvis_pic", name: "Chaussée Sacrée", icon: "❄️", lvOffset: 4, bounds: { x0: 11, y0: 21, x1: 19, y1: 30 } },
      { id: "couronne_givre", name: "Couronne de Givre", icon: "🌌", lvOffset: 4, bounds: { x0: 6, y0: 6, x1: 24, y1: 21 } },
      { id: "arene_gardien", name: "Autel du Gardien", icon: "👑", lvOffset: 5, bounds: { x0: 11, y0: 9, x1: 19, y1: 17 } } ]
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
    const lm = opts.landmarks || {};
    const DECOR_KEYS = ["trees","pines","bushes","stalls","pillars","boulders","rocks","crystals","lanterns","braziers","signs","fences","props","cornicheProps","bastionProps","pinedeProps","crevasseProps","caverneProps","peakProps"];
    for (const dk of DECOR_KEYS) {
      const arr = lm[dk];
      if (!Array.isArray(arr)) continue;
      for (const it of arr) {
        if (it && Number.isFinite(it.x) && Number.isFinite(it.y) && g[it.y] && g[it.y][it.x] === T_GRASS) g[it.y][it.x] = T_FLOOR;
      }
    }
    if (idx !== 8) {
      const SOLID_KEYS = ["trees","pines","bushes","boulders","rocks","iceBlocks","spikes","crystals","minerals","lanterns","braziers","signs","fences","guardrails","logs","crates","barrels","stalls","banners","pillars","props","crevasseProps","caverneProps","pinedeProps","cornicheProps","bastionProps","peakProps"];
      const WALK_PROPS = new Set(["crevasse_crack","tide_pool","submerged_crystal","frozen_reed","flower"]);
      const prot = new Set([startX + "," + startY]);
      for (const p of passages) prot.add(p.x + "," + p.y);
      for (const c of chestSpots) prot.add(c.x + "," + c.y);
      for (const po of poiSpots) prot.add(po.x + "," + po.y);
      if (opts.campSpot) prot.add(opts.campSpot.x + "," + opts.campSpot.y);
      if (opts.fountainSpot) prot.add(opts.fountainSpot.x + "," + opts.fountainSpot.y);
      if (opts.minibossSpot) prot.add(opts.minibossSpot.x + "," + opts.minibossSpot.y);
      if (opts.guardianChestSpot) prot.add(opts.guardianChestSpot.x + "," + opts.guardianChestSpot.y);
      if (opts.hasBoss && opts.bossX >= 0) prot.add(opts.bossX + "," + opts.bossY);
      const floorMap = Object.create(null);
      lm.solidDecorFloor = floorMap;
      const mark = it => {
        if (!it || !Number.isFinite(it.x) || !Number.isFinite(it.y) || (it.kind && WALK_PROPS.has(it.kind)) || !inB(g, it.x, it.y, 1)) return;
        const k = it.x + "," + it.y;
        if (prot.has(k)) return;
        const cur = g[it.y][it.x];
        if (cur === T_WALL || cur === T_HAZARD || cur === T_BRIDGE || cur === T_PASSAGE || cur === T_CAMP || cur === T_FOUNTAIN || cur === T_ALTAR) return;
        floorMap[k] = cur;
        g[it.y][it.x] = T_WALL;
      };
      for (const dk of SOLID_KEYS) {
        const arr = lm[dk];
        if (Array.isArray(arr)) for (let i = 0; i < arr.length; i++) mark(arr[i]);
      }
      if (lm.well) mark(lm.well);
    }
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

  /* === Z0 — DÉBARCADÈRE DE GIVRE (40×40 — Presqu'île en croissant face au fjord) === */
  function buildZ0() {
    const g = createGrid(SIZES[0], T_HAZARD), prot = [];
    // Presqu'île en croissant (rivage Ouest, hauts du cap Nord, cap des Icebergs Est)
    fillRect(g, 5, 10, 11, 15, T_FLOOR);
    fillRect(g, 5, 13, 17, 29, T_FLOOR);
    fillEllipse(g, 11, 22, 7.2, 8.2, T_FLOOR);
    fillRect(g, 9, 6, 29, 17, T_FLOOR);
    fillEllipse(g, 22, 11, 7.4, 5.2, T_FLOOR);
    fillRect(g, 25, 11, 38, 22, T_FLOOR);
    fillEllipse(g, 31, 16, 6.8, 5.4, T_FLOOR);
    fillRect(g, 29, 6, 34, 12, T_FLOOR);
    // Bras de mer glacée (fjord intérieur) séparant le rivage Ouest du cap Est
    fillRect(g, 19, 13, 24, 26, T_HAZARD);
    fillEllipse(g, 21.8, 22.0, 3.8, 4.6, T_HAZARD);
    // Îlot-écueil du Sud-Est & îlot-relais pour la boucle côtière basse
    fillEllipse(g, 28, 30, 4.4, 3.3, T_FLOOR);
    fillEllipse(g, 18, 29, 2.5, 2.2, T_FLOOR);
    // Baie Sud-Ouest & anse du ponton d'arrivée
    fillRect(g, 1, 31, 14, 38, T_HAZARD);
    fillRect(g, 7, 29, 11, 31, T_FLOOR);
    fillRect(g, 7, 31, 11, 36, T_PATH);
    // Massifs de falaise glacée asymétriques (Nord, Ouest, contrefort NO, éperon NE)
    fillRect(g, 0, 0, 39, 5, T_WALL);
    fillRect(g, 0, 6, 4, 25, T_WALL);
    fillRect(g, 5, 6, 9, 9, T_WALL);
    fillRect(g, 35, 6, 39, 10, T_WALL);
    // Congères de rencontre (4 zones organiques)
    fillEllipse(g, 7, 17, 2.0, 1.8, T_GRASS);
    fillEllipse(g, 19, 10, 2.6, 1.8, T_GRASS);
    fillEllipse(g, 32, 12, 2.3, 1.8, T_GRASS);
    fillEllipse(g, 33, 20, 2.2, 1.7, T_GRASS);
    // Réseau de sentiers en grand arc (0 croix symétrique)
    drawPath(g, [[9, 34], [9, 28], [11, 24], [13, 18], [18, 16], [25, 16], [31, 16], [38, 16]], 3, T_PATH, true);
    drawPath(g, [[14, 18], [14, 6]], 3, T_PATH, true);
    drawPath(g, [[9, 28], [8, 22]], 2, T_PATH, true);
    drawPath(g, [[11, 29], [20, 29]], 2, T_PATH, true);
    drawPath(g, [[24, 29], [29, 29]], 2, T_PATH, true);
    drawPath(g, [[31, 16], [31, 9]], 2, T_PATH, true);
    protectRect(prot, 11, 0, 17, 6);
    protectRect(prot, 6, 30, 12, 37);
    protectRect(prot, 35, 13, 39, 19);
    protectRect(prot, 5, 6, 9, 9);
    protectRect(prot, 35, 6, 39, 10);
    cleanCliffContours(g, prot);
    sealBorder(g);
    // Garantir la propreté du ponton, de la baie, des 2 ponts utiles et de la Grotte Marine
    fillRect(g, 12, 0, 16, 5, T_WALL);
    fillRect(g, 7, 31, 11, 36, T_PATH);
    fillRect(g, 6, 31, 6, 37, T_HAZARD);
    fillRect(g, 12, 31, 12, 37, T_HAZARD);
    fillRect(g, 6, 37, 12, 38, T_HAZARD);
    fillRect(g, 13, 30, 16, 30, T_HAZARD);
    fillRect(g, 19, 14, 24, 14, T_HAZARD); fillRect(g, 19, 18, 24, 18, T_HAZARD);
    fillRect(g, 19, 15, 24, 17, T_BRIDGE);
    fillRect(g, 18, 15, 18, 17, T_PATH); fillRect(g, 25, 15, 25, 17, T_PATH);
    fillRect(g, 21, 28, 23, 28, T_HAZARD); fillRect(g, 21, 31, 23, 31, T_HAZARD);
    fillRect(g, 21, 29, 23, 30, T_BRIDGE);
    fillRect(g, 20, 29, 20, 30, T_PATH); fillRect(g, 24, 29, 24, 30, T_PATH);
    fillRect(g, 29, 23, 30, 27, T_HAZARD);
    g[27][28] = T_FLOOR;

    const passages = [];
    ensurePassage(g, passages, { id: "g_z0_to_z4", axis: "x", x: Z0_N_TO_Z4.x, y: Z0_N_TO_Z4.y, approachDy: 1, target: 4, dir: "next", kind: "cave_entry", label: "💎 Caverne des Cristaux", destX: Z4_S_TO_Z0.x, destY: Z4_S_TO_Z0.y - 2, destDir: "up" });
    ensurePassage(g, passages, { id: "g_z0_to_z2", axis: "y", x: Z0_E_TO_Z2.x, y: Z0_E_TO_Z2.y, approachDx: -1, target: 2, dir: "next", kind: "bridge", label: "🧊 Dérive des Icebergs", destX: Z2_W_TO_Z0.x + 2, destY: Z2_W_TO_Z0.y, destDir: "right" });
    const chests = [], pois = [];
    placeChest(chests, 6, 13); placeChest(chests, 31, 8); placeChest(chests, 29, 31);
    placePoi(pois, 12, 26, "stele"); placePoi(pois, 27, 29, "shrine");

    return makeResult(0, g, 9, 34, {
      campSpot: { x: 8, y: 22 }, chestSpots: chests, poiSpots: pois,
      passages, patrolCount: 3, levelShift: 0, sectorProgress: 0.06, allowForgeShard: false,
      landmarks: {
        cliffHeights: [
          { x0: 0, y0: 0, x1: 24, y1: 5, h: 3 }, { x0: 25, y0: 0, x1: 39, y1: 5, h: 3 },
          { x0: 0, y0: 6, x1: 4, y1: 25, h: 2 }, { x0: 5, y0: 6, x1: 9, y1: 9, h: 2 },
          { x0: 35, y0: 6, x1: 39, y1: 10, h: 2 }
        ],
        dock: { x0: 7, y0: 31, x1: 11, y1: 36, dir: "S" },
        caveEntries: [{ x: 14, y: 6, dir: "N", style: "ice" }],
        bridges: [
          { x0: 19, y0: 15, x1: 24, y1: 17, orient: "h", style: "wood" },
          { x0: 21, y0: 29, x1: 23, y1: 30, orient: "h", style: "wood" }
        ],
        trees: [
          { x: 7, y: 13, kind: "pine_snow" }, { x: 9, y: 12, kind: "pine_snow" }, { x: 20, y: 8, kind: "pine_snow" },
          { x: 11, y: 14, kind: "pine_snow" }, { x: 8, y: 19, kind: "pine_snow" }, { x: 7, y: 26, kind: "pine_snow" },
          { x: 15, y: 20, kind: "pine_snow" }, { x: 26, y: 10, kind: "pine_snow" }, { x: 28, y: 12, kind: "pine_snow" },
          { x: 33, y: 13, kind: "pine_snow" }, { x: 27, y: 19, kind: "pine_snow" }, { x: 26, y: 31, kind: "pine_snow" }
        ],
        crystals: [
          { x: 11, y: 7 }, { x: 17, y: 7 }, { x: 11, y: 10 }, { x: 17, y: 10 }
        ],
        boulders: [
          { x: 16, y: 11, kind: "ice_rock_a" }, { x: 27, y: 13, kind: "ice_rock_b" },
          { x: 33, y: 8, kind: "ice_rock_a" }, { x: 14, y: 24, kind: "ice_rock_b" }
        ],
        lanterns: [
          { x: 7, y: 31 }, { x: 11, y: 31 }, { x: 12, y: 20 }, { x: 17, y: 14 },
          { x: 25, y: 14 }, { x: 36, y: 14 }, { x: 26, y: 28 }
        ],
        fences: [
          { x: 6, y: 21 }, { x: 7, y: 21 }, { x: 8, y: 21 }
        ],
        props: [
          { x: 7, y: 22, kind: "stall" }, { x: 9, y: 23, kind: "firewood" },
          { x: 7, y: 24, kind: "crate_snow" }, { x: 8, y: 31, kind: "rope_post" },
          { x: 10, y: 31, kind: "rope_post" }, { x: 11, y: 34, kind: "barrel_ice" }
        ],
        signs: [{ x: 12, y: 29, text: "E : Dérive des Icebergs · N : Grotte Marine" }]
      }
    });
  }

  /* === Z1 — HAMEAU BORÉAL (40×40 — Port abrité en amphithéâtre) === */
  function buildZ1() {
    const N = SIZES[1], g = createGrid(N, T_HAZARD), prot = [];
    const fillGrass = (cx, cy, rx, ry) => {
      for (let y = Math.max(1, Math.floor(cy - ry)); y <= Math.min(N - 2, Math.ceil(cy + ry)); y++)
        for (let x = Math.max(1, Math.floor(cx - rx)); x <= Math.min(N - 2, Math.ceil(cx + rx)); x++)
          if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.0 && g[y][x] === T_FLOOR) g[y][x] = T_GRASS;
    };

    // 1. Terres du village en amphithéâtre autour de l'Anse Boréale
    fillRect(g, 5, 5, 17, 17, T_FLOOR);
    fillEllipse(g, 11, 14, 6.2, 4.8, T_FLOOR);
    fillRect(g, 18, 2, 22, 16, T_FLOOR);
    fillEllipse(g, 20, 11, 5.0, 4.2, T_FLOOR);
    fillRect(g, 10, 15, 35, 26, T_FLOOR);
    fillEllipse(g, 24, 20, 11.5, 7.2, T_FLOOR);
    fillRect(g, 23, 6, 35, 16, T_FLOOR);
    fillEllipse(g, 30, 13, 6.0, 5.0, T_FLOOR);
    fillRect(g, 19, 26, 23, 28, T_FLOOR);
    fillRect(g, 29, 25, 35, 35, T_FLOOR);
    fillEllipse(g, 32, 31, 3.8, 4.4, T_FLOOR);
    // Cap d'accostage Ouest (arrivée depuis Z2)
    fillRect(g, 1, 18, 5, 22, T_FLOOR);
    fillEllipse(g, 3.5, 20, 2.5, 2.6, T_FLOOR);
    // Îlot de la Digue Sud (brise-lames du port)
    fillRect(g, 14, 33, 24, 36, T_FLOOR);
    fillEllipse(g, 19, 34.5, 5.4, 2.1, T_FLOOR);

    // 2. Anse Boréale, chenaux propres & source/mare gelée NE
    fillRect(g, 1, 12, 5, 17, T_HAZARD);
    fillRect(g, 6, 16, 8, 28, T_HAZARD);
    fillRect(g, 1, 23, 11, 38, T_HAZARD);
    fillRect(g, 11, 27, 19, 32, T_HAZARD);
    fillRect(g, 1, 31, 13, 38, T_HAZARD);
    fillRect(g, 22, 29, 28, 32, T_HAZARD);
    fillRect(g, 25, 27, 28, 38, T_HAZARD);
    fillRect(g, 1, 37, 35, 38, T_HAZARD);
    fillEllipse(g, 31.8, 10.5, 2.6, 1.9, T_HAZARD);

    // 3. Falaises enneigées asymétriques & empreinte du Grand Chalet (y=4..11 obligatoirement T_WALL)
    fillRect(g, 0, 0, 17, 4, T_WALL);
    fillRect(g, 0, 5, 4, 11, T_WALL);
    fillRect(g, 23, 0, 39, 5, T_WALL);
    fillRect(g, 36, 6, 39, 39, T_WALL);
    fillRect(g, 9, 4, 15, 11, T_WALL);

    // 4. Congères de rencontre (3 zones organiques en bordure)
    fillGrass(26, 9, 2.1, 1.5);
    fillGrass(32, 22, 1.9, 1.8);
    fillGrass(32, 30, 1.8, 1.6);

    // 5. Parvis, place de la Fontaine décentrée & sentiers organiques (0 croix symétrique)
    fillRect(g, 9, 12, 15, 15, T_PATH);
    fillEllipse(g, 23, 20, 3.5, 2.5, T_PATH);
    fillRect(g, 21, 18, 25, 22, T_PATH);
    drawPath(g, [[1, 20], [5, 20]], 3, T_PATH, false);
    drawPath(g, [[9, 20], [11, 20], [12, 16], [12, 13]], 2, T_PATH, false);
    drawPath(g, [[9, 20], [14, 21], [20, 20], [23, 20]], 3, T_PATH, false);
    drawPath(g, [[15, 14], [19, 12], [20, 9]], 2, T_PATH, false);
    drawPath(g, [[23, 18], [21, 14], [20, 9]], 2, T_PATH, false);
    drawPath(g, [[20, 10], [20, 2]], 3, T_PATH, false);
    drawPath(g, [[11, 20], [13, 25], [20, 26], [21, 28]], 2, T_PATH, false);
    drawPath(g, [[20, 33], [16, 34]], 2, T_PATH, false);
    drawPath(g, [[20, 33], [24, 33]], 2, T_PATH, false);
    drawPath(g, [[29, 33], [31, 29], [30, 23], [26, 20]], 2, T_PATH, false);
    drawPath(g, [[26, 19], [28, 15], [28, 12]], 2, T_PATH, false);

    protectRect(prot, 9, 4, 15, 15);
    protectRect(prot, 18, 1, 22, 6);
    protectRect(prot, 1, 17, 6, 23);
    protectRect(prot, 0, 0, 17, 4);
    protectRect(prot, 0, 5, 4, 11);
    protectRect(prot, 23, 0, 39, 5);
    protectRect(prot, 36, 6, 39, 39);
    protectRect(prot, 12, 27, 14, 30);
    protectRect(prot, 19, 28, 22, 33);
    protectRect(prot, 24, 32, 29, 35);
    cleanCliffContours(g, prot);
    sealBorder(g);

    // Re-sécurisation après lissage : chalet, parvis, montée Pinède, ponton & 2 ponts utiles
    fillRect(g, 9, 4, 15, 11, T_WALL);
    fillRect(g, 9, 12, 15, 15, T_PATH);
    fillRect(g, 18, 2, 22, 4, T_FLOOR);
    fillRect(g, 18, 0, 18, 4, T_WALL);
    fillRect(g, 22, 0, 22, 4, T_WALL);
    drawPath(g, [[20, 6], [20, 2]], 3, T_PATH, false);
    // Ponton des pêcheurs (bordé d'eau nette à l'O, S, E)
    fillRect(g, 12, 27, 14, 30, T_PATH);
    fillRect(g, 11, 27, 11, 31, T_HAZARD);
    fillRect(g, 15, 27, 15, 31, T_HAZARD);
    fillRect(g, 11, 31, 15, 31, T_HAZARD);
    // 2 ponts orthogonaux en bois avec flancs d'eau propres (le pont Est redondant est retiré)
    fillRect(g, 6, 18, 8, 18, T_HAZARD); fillRect(g, 6, 22, 8, 22, T_HAZARD);
    fillRect(g, 6, 19, 8, 21, T_BRIDGE);
    fillRect(g, 19, 29, 19, 32, T_HAZARD); fillRect(g, 22, 29, 22, 32, T_HAZARD);
    fillRect(g, 20, 29, 21, 32, T_BRIDGE);
    fillRect(g, 25, 32, 28, 35, T_HAZARD);
    fillRect(g, 24, 33, 24, 34, T_FLOOR); fillRect(g, 29, 33, 29, 34, T_FLOOR);
    // Dégager les accès immédiats aux ponts sur terre
    fillRect(g, 5, 19, 5, 21, T_PATH); fillRect(g, 9, 19, 9, 21, T_PATH);
    fillRect(g, 20, 28, 21, 28, T_PATH); fillRect(g, 20, 33, 21, 33, T_PATH);

    const passages = [];
    ensurePassage(g, passages, { id: "g_z1_to_z2", axis: "y", x: Z1_W_TO_Z2.x, y: Z1_W_TO_Z2.y, approachDx: 1, target: 2, dir: "prev", kind: "bridge", label: "🧊 Dérive des Icebergs", destX: Z2_E_TO_Z1.x - 2, destY: Z2_E_TO_Z1.y, destDir: "left" });
    ensurePassage(g, passages, { id: "g_z1_to_z5", axis: "x", x: Z1_N_TO_Z5.x, y: Z1_N_TO_Z5.y, approachDy: 1, target: 5, dir: "next", kind: "stair_up", label: "🌲 Pinède du Blizzard", destX: Z5_S_TO_Z1.x, destY: Z5_S_TO_Z1.y - 2, destDir: "up" });
    for (let i = 0; i < 3; i++) {
      g[12][11 + i] = T_PASSAGE;
      passages.push({ id: "g_z1_to_z8_" + i, x: 11 + i, y: 12, targetSectorIndex: 8, direction: "next", kind: "door_in", label: "🔥 Refuge Boréal", destX: Z8_EXIT.x, destY: Z8_EXIT.y - 2, destDir: "up" });
    }
    const chests = [], pois = [], fences = [];
    placeChest(chests, 6, 10); placeChest(chests, 34, 14); placeChest(chests, 16, 35);
    placePoi(pois, 17, 15, "shrine"); placePoi(pois, 22, 34, "stele");
    for (let fx = 16; fx <= 18; fx++) fences.push({ x: fx, y: 26 });
    fences.push({ x: 23, y: 27 }, { x: 24, y: 27 }, { x: 30, y: 13 }, { x: 31, y: 13 });

    return makeResult(1, g, 4, 20, {
      fountainSpot: { x: 23, y: 20 }, chestSpots: chests, poiSpots: pois,
      passages, patrolCount: 2, levelShift: 1, sectorProgress: 0.16, allowForgeShard: false,
      landmarks: {
        cliffHeights: [
          { x0: 0, y0: 0, x1: 17, y1: 4, h: 3 }, { x0: 0, y0: 5, x1: 4, y1: 11, h: 3 },
          { x0: 23, y0: 0, x1: 39, y1: 5, h: 3 }, { x0: 36, y0: 6, x1: 39, y1: 19, h: 3 },
          { x0: 36, y0: 20, x1: 39, y1: 39, h: 2 }
        ],
        chaletBuilding: { x0: 9, y0: 5, x1: 15, y1: 11, doorX0: 11, doorX1: 13, doorY: 12, parvisX0: 9, parvisY0: 12, parvisX1: 15, parvisY1: 15 },
        fountain: { x: 23, y: 20, style: "frozen" },
        dock: { x0: 12, y0: 27, x1: 14, y1: 30, dir: "S" },
        stairs: [{ x0: 19, y0: 5, x1: 21, y1: 7, style: "snow" }],
        bridges: [
          { x0: 6, y0: 19, x1: 8, y1: 21, orient: "h", style: "wood" },
          { x0: 20, y0: 29, x1: 21, y1: 32, orient: "v", style: "wood" }
        ],
        stalls: [{ x: 26, y: 16 }, { x: 28, y: 16 }],
        well: { x: 29, y: 22 },
        icebergs: [
          { x: 3, y: 14, kind: "berg_sm" }, { x: 3, y: 26, kind: "berg_md" },
          { x: 6, y: 34, kind: "berg_lg" }, { x: 2, y: 33, kind: "berg_sm" },
          { x: 10, y: 35, kind: "berg_md" }
        ],
        trees: [
          { x: 6, y: 8, kind: "pine_snow" }, { x: 7, y: 8, kind: "pine_snow" }, { x: 6, y: 14, kind: "pine_snow" },
          { x: 7, y: 12, kind: "pine_snow" }, { x: 17, y: 7, kind: "pine_snow" }, { x: 24, y: 8, kind: "pine_snow" },
          { x: 28, y: 8, kind: "pine_snow" }, { x: 33, y: 8, kind: "pine_snow" }, { x: 33, y: 13, kind: "pine_snow" },
          { x: 31, y: 15, kind: "pine_snow" }, { x: 32, y: 20, kind: "pine_snow" }, { x: 33, y: 24, kind: "pine_snow" },
          { x: 33, y: 26, kind: "pine_snow" }, { x: 33, y: 29, kind: "pine_snow" }, { x: 33, y: 34, kind: "pine_snow" },
          { x: 10, y: 17, kind: "pine_snow" }, { x: 16, y: 24, kind: "pine_snow" }
        ],
        bushes: [
          { x: 8, y: 14 }, { x: 16, y: 11 }, { x: 25, y: 11 }, { x: 32, y: 16 }, { x: 23, y: 25 }
        ],
        snowFlowers: [
          { x: 17, y: 12 }, { x: 25, y: 14 }, { x: 27, y: 24 }, { x: 31, y: 18 }, { x: 19, y: 35 }
        ],
        crystals: [{ x: 30, y: 8 }, { x: 34, y: 8 }],
        boulders: [
          { x: 5, y: 8, kind: "ice_rock_a" }, { x: 26, y: 12, kind: "ice_rock_b" },
          { x: 32, y: 27, kind: "ice_rock_a" }, { x: 18, y: 34, kind: "ice_rock_b" }
        ],
        lanterns: [
          { x: 4, y: 21 }, { x: 10, y: 14 }, { x: 14, y: 14 }, { x: 21, y: 18 }, { x: 25, y: 18 },
          { x: 21, y: 22 }, { x: 25, y: 22 }, { x: 18, y: 7 }, { x: 22, y: 7 }, { x: 12, y: 27 },
          { x: 14, y: 27 }, { x: 19, y: 26 }, { x: 22, y: 28 }, { x: 24, y: 35 }
        ],
        fences,
        props: [
          { x: 9, y: 13, kind: "firewood" }, { x: 15, y: 13, kind: "crate_snow" },
          { x: 27, y: 17, kind: "barrel_ice" }, { x: 12, y: 30, kind: "rope_post" },
          { x: 14, y: 30, kind: "rope_post" }, { x: 14, y: 28, kind: "barrel_ice" },
          { x: 20, y: 35, kind: "banner_ice" },
          { x: 31, y: 24, kind: "stump" }
        ],
        signs: [
          { x: 4, y: 18, text: "Hameau Boréal — Refuge (NO) · Pinède (N)" },
          { x: 22, y: 10, text: "N : Montée vers la Pinède du Blizzard" }
        ]
      }
    });
  }

  /* === Z2 — DÉRIVE DES ICEBERGS (40×40 — Archipel éclaté en diagonale) === */
  function buildZ2() {
    const N = SIZES[2], g = createGrid(N, T_HAZARD);
    const fillGrass = (cx, cy, rx, ry) => {
      for (let y = Math.max(1, Math.floor(cy - ry)); y <= Math.min(N - 2, Math.ceil(cy + ry)); y++)
        for (let x = Math.max(1, Math.floor(cx - rx)); x <= Math.min(N - 2, Math.ceil(cx + rx)); x++)
          if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.0 && g[y][x] === T_FLOOR) g[y][x] = T_GRASS;
    };
    const paintLandLine = (x0, y0, x1, y1, w) => {
      const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
      const r0 = -Math.floor((w - 1) / 2), r1 = r0 + w - 1;
      for (let i = 0; i <= steps; i++) {
        const f = i / steps, cx = Math.round(x0 + (x1 - x0) * f), cy = Math.round(y0 + (y1 - y0) * f);
        for (let dy = r0; dy <= r1; dy++) for (let dx = r0; dx <= r1; dx++) {
          const nx = cx + dx, ny = cy + dy;
          if (inB(g, nx, ny, 1) && (g[ny][nx] === T_FLOOR || g[ny][nx] === T_GRASS)) g[ny][nx] = T_PATH;
        }
      }
    };
    const paintLandPath = (pts, w = 2) => {
      for (let i = 0; i < pts.length - 1; i++) paintLandLine(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w);
    };
    const addBridge = (bridges, x0, y0, x1, y1, orient, style) => {
      fillRect(g, x0, y0, x1, y1, T_BRIDGE);
      bridges.push({ x0, y0, x1, y1, orient, style });
      if (orient === "h") {
        for (let y = y0; y <= y1; y++) {
          if (inB(g, x0 - 1, y, 1) && (g[y][x0 - 1] === T_FLOOR || g[y][x0 - 1] === T_GRASS)) g[y][x0 - 1] = T_PATH;
          if (inB(g, x1 + 1, y, 1) && (g[y][x1 + 1] === T_FLOOR || g[y][x1 + 1] === T_GRASS)) g[y][x1 + 1] = T_PATH;
        }
      } else {
        for (let x = x0; x <= x1; x++) {
          if (inB(g, x, y0 - 1, 1) && (g[y0 - 1][x] === T_FLOOR || g[y0 - 1][x] === T_GRASS)) g[y0 - 1][x] = T_PATH;
          if (inB(g, x, y1 + 1, 1) && (g[y1 + 1][x] === T_FLOOR || g[y1 + 1][x] === T_GRASS)) g[y1 + 1][x] = T_PATH;
        }
      }
    };

    // 1. Îlot 1 — Banquise d'Accostage (SO, moyen allongé)
    fillRect(g, 1, 26, 9, 30, T_FLOOR);
    fillEllipse(g, 6.5, 28.5, 4.6, 4.2, T_FLOOR);
    fillEllipse(g, 8.5, 31.8, 2.8, 2.0, T_FLOOR);
    fillRect(g, 10, 28, 11, 29, T_FLOOR);
    fillRect(g, 7, 25, 8, 25, T_FLOOR);

    // 2. Îlot 2 — Éclat de la Dérive (Sud-Centre, petit îlot-relais)
    fillEllipse(g, 17.5, 29.5, 2.8, 3.2, T_FLOOR);
    fillEllipse(g, 18.8, 31.2, 1.8, 1.8, T_FLOOR);
    fillRect(g, 15, 28, 15, 29, T_FLOOR);
    fillRect(g, 20, 29, 20, 30, T_FLOOR);
    fillRect(g, 17, 27, 18, 27, T_FLOOR);

    // 3. Îlot 3 — Banc de Givre Ouest (Ouest-Centre, îlot compact)
    fillEllipse(g, 8.2, 17.2, 4.2, 3.1, T_FLOOR);
    fillEllipse(g, 6.2, 15.2, 2.4, 2.0, T_FLOOR);
    fillEllipse(g, 9.8, 15.8, 2.2, 2.1, T_FLOOR);
    fillRect(g, 10, 14, 11, 14, T_FLOOR);
    fillRect(g, 12, 18, 12, 19, T_FLOOR);
    fillRect(g, 7, 20, 8, 20, T_FLOOR);

    // 4. Îlot 4 — Crête Diagonale (Centre, épine étroite SO -> NE)
    fillEllipse(g, 17.2, 19.6, 2.9, 2.5, T_FLOOR);
    fillEllipse(g, 19.8, 17.6, 3.2, 2.5, T_FLOOR);
    fillEllipse(g, 22.0, 15.0, 2.5, 2.2, T_FLOOR);
    fillRect(g, 15, 18, 15, 19, T_FLOOR);
    fillRect(g, 17, 22, 18, 22, T_FLOOR);
    fillRect(g, 24, 14, 24, 15, T_FLOOR);

    // 5. Îlot 5 — Banquise du Nord (NO, passage Z3 + terrasse coffre Ouest)
    fillRect(g, 11, 1, 15, 7, T_FLOOR);
    fillEllipse(g, 13.5, 6.2, 5.0, 3.2, T_FLOOR);
    fillEllipse(g, 8.2, 5.5, 2.8, 2.2, T_FLOOR);
    fillRect(g, 10, 8, 11, 9, T_FLOOR);
    fillRect(g, 18, 5, 18, 6, T_FLOOR);

    // 7. Îlot 7 — Camp de Pêche Boréal (Grand iceberg décalé au NE-Est)
    fillEllipse(g, 32.2, 15.0, 4.9, 4.2, T_FLOOR);
    fillEllipse(g, 30.0, 16.5, 2.6, 2.4, T_FLOOR);
    fillEllipse(g, 34.5, 13.5, 2.6, 2.2, T_FLOOR);
    fillRect(g, 28, 14, 28, 15, T_FLOOR);
    fillRect(g, 30, 11, 31, 11, T_FLOOR);
    fillRect(g, 32, 19, 33, 19, T_FLOOR);

    // 8. Îlot 8 — Éperon Boréal (Haut NE, îlot d'exploration + coffre)
    fillEllipse(g, 27.5, 5.4, 4.8, 2.5, T_FLOOR);
    fillEllipse(g, 31.8, 5.2, 2.6, 2.3, T_FLOOR);
    fillRect(g, 23, 5, 23, 6, T_FLOOR);
    fillRect(g, 30, 7, 31, 7, T_FLOOR);

    // 6. Îlot 6 — Cap du Hameau (SE, passage Z1)
    fillRect(g, 32, 24, 38, 28, T_FLOOR);
    fillEllipse(g, 32.0, 26.8, 5.2, 4.1, T_FLOOR);
    fillEllipse(g, 27.5, 29.2, 3.0, 2.3, T_FLOOR);
    fillRect(g, 25, 29, 25, 30, T_FLOOR);
    fillRect(g, 32, 23, 33, 23, T_FLOOR);
    fillRect(g, 27, 31, 28, 31, T_FLOOR);

    // 9. Îlot 9 — Récif de Glace Sud (Petit éclat au Sud pour coffre bonus)
    fillEllipse(g, 27.0, 35.6, 3.2, 1.9, T_FLOOR);
    fillRect(g, 27, 34, 28, 34, T_FLOOR);

    // Dégager les chenaux d'eau autour des 11 ponts pour garantir des flancs nets
    fillRect(g, 12, 27, 14, 30, T_HAZARD);
    fillRect(g, 6, 21, 9, 24, T_HAZARD);
    fillRect(g, 16, 23, 19, 26, T_HAZARD);
    fillRect(g, 21, 28, 24, 31, T_HAZARD);
    fillRect(g, 9, 10, 12, 13, T_HAZARD);
    fillRect(g, 13, 17, 14, 20, T_HAZARD);
    fillRect(g, 25, 13, 27, 16, T_HAZARD);
    fillRect(g, 19, 4, 22, 7, T_HAZARD);
    fillRect(g, 29, 8, 32, 10, T_HAZARD);
    fillRect(g, 31, 20, 34, 22, T_HAZARD);
    fillRect(g, 26, 32, 29, 33, T_HAZARD);

    // 4 grands icebergs de dérive remplacent les anciens blocs carrés (cf. landmarks.icebergs)

    // 5 congères de rencontre en bordure d'îlots (uniquement sur T_FLOOR)
    fillGrass(6, 31, 1.9, 1.3);
    fillGrass(6, 16, 1.8, 1.4);
    fillGrass(19, 18, 1.9, 1.4);
    fillGrass(26, 5, 2.1, 1.2);
    fillGrass(30, 25, 1.9, 1.4);

    // 10 ponts orthogonaux utiles (6 glace naturelle + 4 bois ; le petit pont 2x2 redondant [13..14,18..19] est retiré)
    const bridges = [];
    addBridge(bridges, 12, 28, 14, 29, "h", "ice_stone");
    addBridge(bridges, 7, 21, 8, 24, "v", "wood");
    addBridge(bridges, 17, 23, 18, 26, "v", "ice_stone");
    addBridge(bridges, 21, 29, 24, 30, "h", "wood");
    addBridge(bridges, 10, 10, 11, 13, "v", "ice_stone");
    addBridge(bridges, 25, 14, 27, 15, "h", "wood");
    addBridge(bridges, 19, 5, 22, 6, "h", "ice_stone");
    addBridge(bridges, 30, 8, 31, 10, "v", "ice_stone");
    addBridge(bridges, 32, 20, 33, 22, "v", "wood");
    addBridge(bridges, 27, 32, 28, 33, "v", "ice_stone");

    // Sentiers intra-îlots uniquement sur la terre (0 escalier diagonal sur l'eau)
    paintLandPath([[1, 28], [8, 28], [11, 28]], 2);
    paintLandPath([[8, 28], [8, 25]], 2);
    paintLandPath([[15, 29], [18, 29], [20, 29]], 2);
    paintLandPath([[18, 29], [18, 27]], 2);
    paintLandPath([[8, 20], [8, 18], [11, 18]], 2);
    paintLandPath([[10, 18], [10, 14]], 2);
    paintLandPath([[16, 18], [18, 18], [21, 15], [24, 15]], 2);
    paintLandPath([[18, 22], [18, 18]], 2);
    paintLandPath([[13, 1], [13, 6], [18, 6]], 2);
    paintLandPath([[11, 9], [13, 6]], 2);
    paintLandPath([[13, 6], [8, 5]], 2);
    paintLandPath([[28, 15], [32, 15], [32, 19]], 2);
    paintLandPath([[31, 11], [31, 15]], 2);
    paintLandPath([[23, 5], [31, 5], [31, 7]], 2);
    paintLandPath([[25, 29], [31, 26], [38, 26]], 2);
    paintLandPath([[32, 23], [32, 26]], 2);
    paintLandPath([[28, 29], [28, 31]], 2);
    paintLandPath([[27, 34], [27, 35]], 2);

    sealBorder(g);

    const passages = [];
    ensurePassage(g, passages, { id: "g_z2_to_z0", axis: "y", x: Z2_W_TO_Z0.x, y: Z2_W_TO_Z0.y, approachDx: 1, target: 0, dir: "prev", kind: "bridge", label: "❄️ Débarcadère de Givre", destX: Z0_E_TO_Z2.x - 2, destY: Z0_E_TO_Z2.y, destDir: "left" });
    ensurePassage(g, passages, { id: "g_z2_to_z1", axis: "y", x: Z2_E_TO_Z1.x, y: Z2_E_TO_Z1.y, approachDx: -1, target: 1, dir: "next", kind: "bridge", label: "🏘️ Hameau Boréal", destX: Z1_W_TO_Z2.x + 2, destY: Z1_W_TO_Z2.y, destDir: "right" });
    ensurePassage(g, passages, { id: "g_z2_to_z3", axis: "x", x: Z2_N_TO_Z3.x, y: Z2_N_TO_Z3.y, approachDy: 1, target: 3, dir: "next", kind: "bridge", label: "🏔️ Crevasses Givrées", destX: Z3_S_TO_Z2.x, destY: Z3_S_TO_Z2.y - 2, destDir: "up" });
    const chests = [], pois = [];
    placeChest(chests, 7, 5); placeChest(chests, 33, 5); placeChest(chests, 26, 35);
    placePoi(pois, 18, 31, "stele"); placePoi(pois, 35, 15, "shrine");

    return makeResult(2, g, 4, 28, {
      campSpot: { x: 32, y: 15 }, chestSpots: chests, poiSpots: pois,
      passages, patrolCount: 3, levelShift: 1, sectorProgress: 0.28, allowForgeShard: false,
      landmarks: {
        cliffHeights: [],
        bridges,
        icebergs: [
          { x: 4, y: 4, kind: "berg_lg" }, { x: 14, y: 36, kind: "berg_lg" },
          { x: 37, y: 12, kind: "berg_lg" }, { x: 35, y: 31, kind: "berg_lg" },
          { x: 3, y: 10, kind: "berg_lg" }, { x: 3, y: 21, kind: "berg_sm" },
          { x: 12, y: 23, kind: "berg_md" }, { x: 5, y: 36, kind: "berg_lg" },
          { x: 20, y: 36, kind: "berg_sm" }, { x: 35, y: 36, kind: "berg_md" },
          { x: 37, y: 6, kind: "berg_sm" }, { x: 24, y: 10, kind: "berg_md" },
          { x: 17, y: 12, kind: "berg_sm" }, { x: 24, y: 24, kind: "berg_lg" },
          { x: 37, y: 20, kind: "berg_sm" }, { x: 19, y: 2, kind: "berg_sm" }
        ],
        crystals: [
          { x: 16, y: 31 }, { x: 10, y: 4 }, { x: 31, y: 4 },
          { x: 28, y: 36 }, { x: 21, y: 15 }, { x: 34, y: 24 }
        ],
        boulders: [
          { x: 5, y: 15, kind: "ice_rock_b" }, { x: 17, y: 21, kind: "ice_rock_a" },
          { x: 25, y: 4, kind: "ice_rock_b" }, { x: 33, y: 28, kind: "ice_rock_a" },
          { x: 29, y: 35, kind: "ice_rock_b" }
        ],
        lanterns: [
          { x: 4, y: 27 }, { x: 10, y: 27 }, { x: 11, y: 4 },
          { x: 29, y: 15 }, { x: 33, y: 14 }, { x: 31, y: 18 }, { x: 35, y: 25 }
        ],
        fences: [
          { x: 32, y: 12 }, { x: 33, y: 12 }, { x: 34, y: 12 }
        ],
        props: [
          { x: 30, y: 13, kind: "stall" },
          { x: 33, y: 17, kind: "crate_snow" }, { x: 31, y: 17, kind: "barrel_ice" },
          { x: 29, y: 13, kind: "crate_snow" }, { x: 31, y: 13, kind: "firewood" }
        ],
        signs: [{ x: 9, y: 27, text: "E : Hameau · NE : Camp de Pêche · N : Crevasses" }]
      }
    });
  }

  /* === Z3 — CREVASSES GIVRÉES (40×40 — Paliers, failles abyssales, 8 ponts & Îlot du Givre) === */
  function buildZ3() {
    const N = SIZES[3], g = createGrid(N, T_WALL), prot = [], bridges = [];
    const addBridge = (x0, y0, x1, y1, orient, style) => {
      fillRect(g, x0, y0, x1, y1, T_BRIDGE);
      bridges.push({ x0, y0, x1, y1, orient, style });
    };
    const paintLandPath = (pts, w = 2) => {
      for (let i = 0; i < pts.length - 1; i++) {
        const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
        const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
        const r0 = -Math.floor((w - 1) / 2), r1 = r0 + w - 1;
        for (let k = 0; k <= steps; k++) {
          const f = k / steps, cx = Math.round(x0 + (x1 - x0) * f), cy = Math.round(y0 + (y1 - y0) * f);
          for (let dy = r0; dy <= r1; dy++) for (let dx = r0; dx <= r1; dx++) {
            const nx = cx + dx, ny = cy + dy;
            if (inB(g, nx, ny, 1) && (g[ny][nx] === T_FLOOR || g[ny][nx] === T_GRASS)) g[ny][nx] = T_PATH;
          }
        }
      }
    };
    const fillGrass = (cx, cy, rx, ry) => {
      for (let y = Math.max(1, Math.floor(cy - ry)); y <= Math.min(N - 2, Math.ceil(cy + ry)); y++)
        for (let x = Math.max(1, Math.floor(cx - rx)); x <= Math.min(N - 2, Math.ceil(cx + rx)); x++)
          if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.0 && g[y][x] === T_FLOOR) g[y][x] = T_GRASS;
    };

    // 1. Paliers terrestres & terrasses (falaises laissées en T_WALL)
    fillRect(g, 18, 33, 20, 38, T_FLOOR); // Gorge Sud (accès Z2)
    fillRect(g, 3, 29, 36, 34, T_FLOOR);  // Palier 1 : Rebord Sud & Relais des Alpinistes
    fillRect(g, 1, 17, 10, 23, T_FLOOR);  // Balcon de la Caverne (Ouest, accès Z4)
    fillRect(g, 30, 15, 38, 23, T_FLOOR); // Crête de la Pinède (Est, accès Z5)
    fillRect(g, 3, 7, 36, 11, T_FLOOR);   // Palier 2 : Terrasse des Failles
    fillRect(g, 19, 5, 21, 6, T_FLOOR);   // Grand Escalier de Glace
    fillRect(g, 12, 2, 28, 4, T_FLOOR);   // Palier 3 : Terrasse Sommitale (accès Z7)

    // 2. Réseau de failles abyssales (T_HAZARD, largeur ≥ 3 partout)
    fillRect(g, 5, 24, 14, 28, T_HAZARD);  // Ouest-Sud
    fillRect(g, 11, 25, 29, 28, T_HAZARD); // Centre-Sud
    fillRect(g, 26, 24, 36, 28, T_HAZARD); // Est-Sud
    fillRect(g, 11, 12, 14, 28, T_HAZARD); // Ouest-Centre
    fillRect(g, 26, 12, 29, 28, T_HAZARD); // Est-Centre
    fillRect(g, 5, 12, 14, 16, T_HAZARD);  // Ouest-Nord
    fillRect(g, 11, 12, 29, 15, T_HAZARD); // Centre-Nord
    fillRect(g, 26, 12, 36, 14, T_HAZARD); // Est-Nord

    // Îlot du Givre central (bastion octogonal suspendu au-dessus des failles)
    fillRect(g, 15, 16, 25, 24, T_FLOOR);
    [[15, 16], [16, 16], [15, 17], [25, 16], [24, 16], [25, 17],
     [15, 24], [16, 24], [15, 23], [25, 24], [24, 24], [25, 23]].forEach(([x, y]) => { g[y][x] = T_HAZARD; });

    // Morsures organiques de faille (3 cases de large, loin des ponts)
    fillRect(g, 12, 29, 14, 29, T_HAZARD);
    fillRect(g, 24, 29, 26, 29, T_HAZARD);
    fillRect(g, 13, 11, 15, 11, T_HAZARD);
    fillRect(g, 26, 11, 28, 11, T_HAZARD);

    // 3. Huit ponts orthogonaux propres (6 passerelles suspendues + 2 arches de glace)
    addBridge(7, 24, 8, 28, "v", "rope_bridge");
    addBridge(18, 25, 20, 28, "v", "rope_bridge");
    addBridge(33, 24, 34, 28, "v", "rope_bridge");
    addBridge(11, 19, 14, 21, "h", "ice_arch");
    addBridge(26, 18, 29, 20, "h", "ice_arch");
    addBridge(7, 12, 8, 16, "v", "rope_bridge");
    addBridge(19, 12, 21, 15, "v", "rope_bridge");
    addBridge(33, 12, 34, 14, "v", "rope_bridge");

    // 4. Congères (T_GRASS uniquement sur T_FLOOR)
    fillGrass(10, 32, 2.2, 1.5);
    fillGrass(28, 32, 2.4, 1.5);
    fillGrass(5, 18, 1.6, 1.3);
    fillGrass(34, 21, 2.0, 1.4);
    fillGrass(10, 9, 2.2, 1.4);
    fillGrass(29, 9, 2.2, 1.4);
    g[31][9] = T_FLOOR; g[31][8] = T_FLOOR;

    // 5. Sentiers sur terre uniquement (0 débordement sur les failles)
    paintLandPath([[19, 38], [19, 29]], 3);
    paintLandPath([[7, 29], [7, 32], [19, 32], [33, 32], [33, 29]], 2);
    paintLandPath([[1, 20], [10, 20]], 3);
    paintLandPath([[7, 17], [7, 23]], 2);
    paintLandPath([[19, 24], [19, 20], [20, 20], [20, 16]], 3);
    paintLandPath([[15, 20], [25, 19]], 2);
    fillRect(g, 18, 18, 22, 22, T_PATH);
    g[18][23] = T_PATH; g[19][23] = T_PATH; // accès propre au Coffre Gardé
    paintLandPath([[30, 19], [38, 18]], 3);
    paintLandPath([[33, 15], [33, 23]], 2);
    paintLandPath([[7, 11], [7, 9], [33, 9], [33, 11]], 2);
    paintLandPath([[20, 11], [20, 2]], 3);
    paintLandPath([[14, 3], [26, 3]], 2);

    // 6. Protection des falaises multi-paliers & lissage
    protectRect(prot, 1, 34, 38, 39);
    protectRect(prot, 0, 12, 5, 28);
    protectRect(prot, 36, 12, 39, 28);
    protectRect(prot, 0, 1, 39, 7);
    cleanCliffContours(g, prot);
    sealBorder(g);

    // Garantir thinHaz === 0 et thinWall === 0
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      if (g[y][x] === T_HAZARD) {
        const nH = g[y - 1][x] === T_HAZARD || g[y - 1][x] === T_BRIDGE;
        const sH = g[y + 1][x] === T_HAZARD || g[y + 1][x] === T_BRIDGE;
        const wH = g[y][x - 1] === T_HAZARD || g[y][x - 1] === T_BRIDGE;
        const eH = g[y][x + 1] === T_HAZARD || g[y][x + 1] === T_BRIDGE;
        if ((!nH && !sH) || (!wH && !eH)) g[y][x] = T_FLOOR;
      } else if (g[y][x] === T_WALL) {
        const nW = g[y - 1][x] === T_WALL, sW = g[y + 1][x] === T_WALL;
        const wW = g[y][x - 1] === T_WALL, eW = g[y][x + 1] === T_WALL;
        if ((!nW && !sW) || (!wW && !eW)) g[y][x] = T_FLOOR;
      }
    }

    const passages = [];
    ensurePassage(g, passages, { id: "g_z3_to_z2", axis: "x", x: Z3_S_TO_Z2.x, y: Z3_S_TO_Z2.y, approachDy: -1, target: 2, dir: "prev", kind: "bridge", label: "🧊 Dérive des Icebergs", destX: Z2_N_TO_Z3.x, destY: Z2_N_TO_Z3.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "g_z3_to_z4", axis: "y", x: Z3_W_TO_Z4.x, y: Z3_W_TO_Z4.y, approachDx: 1, target: 4, dir: "next", kind: "cave_entry", label: "💎 Caverne des Cristaux", destX: Z4_E_TO_Z3.x - 2, destY: Z4_E_TO_Z3.y, destDir: "left" });
    ensurePassage(g, passages, { id: "g_z3_to_z5", axis: "y", x: Z3_E_TO_Z5.x, y: Z3_E_TO_Z5.y, approachDx: -1, target: 5, dir: "next", kind: "path", label: "🌲 Pinède du Blizzard", destX: Z5_W_TO_Z3.x + 2, destY: Z5_W_TO_Z3.y, destDir: "right" });
    ensurePassage(g, passages, { id: "g_z3_to_z7", axis: "x", x: Z3_N_TO_Z7.x, y: Z3_N_TO_Z7.y, approachDy: 1, target: 7, dir: "next", kind: "stair_up", label: "🏰 Bastion de Givre", destX: Z7_S_TO_Z3.x, destY: Z7_S_TO_Z3.y - 2, destDir: "up" });

    const chests = [], pois = [];
    placeChest(chests, 5, 33); placeChest(chests, 5, 8); placeChest(chests, 35, 8, { rare: true });
    placePoi(pois, 14, 31, "stele"); placePoi(pois, 25, 9, "shrine");

    return makeResult(3, g, 19, 35, {
      minibossSpot: { x: 20, y: 20 }, guardianChestSpot: { x: 23, y: 18 },
      chestSpots: chests, poiSpots: pois, passages, patrolCount: 4, levelShift: 2, sectorProgress: 0.40, allowForgeShard: false,
      landmarks: {
        cliffHeights: [
          { x0: 0, y0: 35, x1: 17, y1: 39, h: 2 }, { x0: 21, y0: 35, x1: 39, y1: 39, h: 2 },
          { x0: 0, y0: 12, x1: 4, y1: 16, h: 3 }, { x0: 0, y0: 24, x1: 4, y1: 28, h: 3 },
          { x0: 37, y0: 12, x1: 39, y1: 14, h: 3 }, { x0: 37, y0: 24, x1: 39, y1: 28, h: 3 },
          { x0: 0, y0: 0, x1: 11, y1: 6, h: 4 }, { x0: 29, y0: 0, x1: 39, y1: 6, h: 4 },
          { x0: 12, y0: 5, x1: 18, y1: 6, h: 4 }, { x0: 22, y0: 5, x1: 28, y1: 6, h: 4 },
          { x0: 12, y0: 0, x1: 28, y1: 1, h: 4 }
        ],
        caveEntries: [{ x: 1, y: 20, dir: "W", style: "ice" }],
        stairs: [{ x0: 18, y0: 33, x1: 20, y1: 35, style: "snow" }, { x0: 19, y0: 5, x1: 21, y1: 6, style: "ice" }],
        bridges,
        arenaCenter: { x: 20, y: 20, chestX: 23, chestY: 18 },
        trees: [
          { x: 4, y: 31, kind: "pine_snow" }, { x: 35, y: 31, kind: "tree_ice" },
          { x: 31, y: 16, kind: "pine_snow" }, { x: 36, y: 16, kind: "pine_snow" },
          { x: 36, y: 22, kind: "tree_ice" }, { x: 31, y: 22, kind: "pine_snow" }
        ],
        crystals: [
          { x: 3, y: 23 }, { x: 2, y: 18, color: "slate" }, { x: 16, y: 22 }, { x: 24, y: 22 },
          { x: 13, y: 3, color: "gold" }, { x: 27, y: 3 }, { x: 35, y: 10 }, { x: 4, y: 10, color: "slate" }
        ],
        boulders: [
          { x: 16, y: 33, kind: "ice_rock_b" }, { x: 24, y: 33, kind: "ice_rock_a" },
          { x: 16, y: 8, kind: "ice_rock_a" }, { x: 24, y: 8, kind: "ice_rock_b" },
          { x: 31, y: 31, kind: "ice_rock_b" }, { x: 9, y: 22, kind: "ice_rock_a" }
        ],
        lanterns: [
          { x: 6, y: 29 }, { x: 9, y: 29 }, { x: 17, y: 29 }, { x: 21, y: 29 }, { x: 32, y: 29 }, { x: 35, y: 29 },
          { x: 6, y: 11 }, { x: 9, y: 11 }, { x: 18, y: 11 }, { x: 22, y: 11 }, { x: 32, y: 11 }, { x: 35, y: 11 },
          { x: 4, y: 19 }, { x: 4, y: 21 }, { x: 18, y: 3 }, { x: 22, y: 3 }
        ],
        braziers: [
          { x: 17, y: 17 }, { x: 23, y: 17 }, { x: 17, y: 23 }, { x: 23, y: 23 },
          { x: 18, y: 8 }, { x: 22, y: 8 }
        ],
        fences: [
          { x: 10, y: 29 }, { x: 11, y: 29 }, { x: 27, y: 29 }, { x: 28, y: 29 },
          { x: 29, y: 29 }, { x: 30, y: 29 }, { x: 10, y: 11 }, { x: 11, y: 11 },
          { x: 23, y: 11 }, { x: 24, y: 11 }, { x: 15, y: 4 }, { x: 16, y: 4 },
          { x: 24, y: 4 }, { x: 25, y: 4 }
        ],
        props: [
          { x: 9, y: 31, kind: "stall" }, { x: 8, y: 33, kind: "firewood" },
          { x: 10, y: 33, kind: "crate_snow" }, { x: 11, y: 33, kind: "barrel_ice" },
          { x: 34, y: 30, kind: "crate_snow" }
        ],
        signs: [{ x: 22, y: 33, text: "O : Caverne · E : Pinède · N : Bastion" }],
        crevasseProps: [
          { x: 16, y: 19, kind: "ice_monolith" }, { x: 24, y: 19, kind: "ice_monolith" },
          { x: 17, y: 4, kind: "ice_monolith" }, { x: 23, y: 4, kind: "ice_monolith" },
          { x: 6, y: 30, kind: "rope_anchor" }, { x: 17, y: 30, kind: "rope_anchor" },
          { x: 32, y: 30, kind: "rope_anchor" }, { x: 6, y: 17, kind: "rope_anchor" },
          { x: 18, y: 16, kind: "rope_anchor" }, { x: 32, y: 15, kind: "rope_anchor" },
          { x: 10, y: 18, kind: "rope_anchor" }, { x: 30, y: 17, kind: "rope_anchor" },
          { x: 12, y: 33, kind: "sled_snow" },
          { x: 6, y: 23, kind: "icicle_spire" }, { x: 37, y: 23, kind: "icicle_spire" },
          { x: 16, y: 11, kind: "icicle_spire" }, { x: 29, y: 11, kind: "icicle_spire" },
          { x: 14, y: 32, kind: "crevasse_crack" }, { x: 22, y: 31, kind: "crevasse_crack" },
          { x: 19, y: 10, kind: "crevasse_crack" }, { x: 21, y: 9, kind: "crevasse_crack" },
          { x: 8, y: 21, kind: "crevasse_crack" }, { x: 31, y: 20, kind: "crevasse_crack" }
        ]
      }
    });
  }

  /* === Z4 — CAVERNE DES CRISTAUX (36×36, grotte marine souterraine lumineuse) === */
  function buildZ4() {
    const N = SIZES[4], g = createGrid(N, T_WALL), prot = [];
    const fillGrass = (cx, cy, rx, ry) => {
      for (let y = Math.max(1, Math.floor(cy - ry)); y <= Math.min(N - 2, Math.ceil(cy + ry)); y++)
        for (let x = Math.max(1, Math.floor(cx - rx)); x <= Math.min(N - 2, Math.ceil(cx + rx)); x++)
          if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.0 && g[y][x] === T_FLOOR) g[y][x] = T_GRASS;
    };

    // 1. Grand bassin marin souterrain organique (lagon Ouest, bras Nord & bras Est)
    fillEllipse(g, 10.5, 22.8, 7.6, 8.8, T_HAZARD);
    fillEllipse(g, 16.5, 26.8, 5.8, 3.8, T_HAZARD);
    fillEllipse(g, 18.5, 11.4, 8.6, 2.8, T_HAZARD);
    fillEllipse(g, 27.2, 17.8, 3.0, 6.6, T_HAZARD);
    fillEllipse(g, 26.8, 22.8, 3.6, 3.2, T_HAZARD);
    fillEllipse(g, 23.0, 24.4, 3.0, 2.8, T_HAZARD);

    // 2. Chambres & îlots organiques
    // Galerie de la Marée (Sud / SE, arrivée Z0)
    fillEllipse(g, 26.0, 30.2, 6.0, 4.2, T_FLOOR);
    fillRect(g, 24, 30, 28, 33, T_FLOOR);
    fillEllipse(g, 30.5, 27.5, 3.2, 2.8, T_FLOOR);
    // Îlot des Géodes (SO) & éperon cristallin
    fillEllipse(g, 7.5, 26.2, 4.0, 3.8, T_FLOOR);
    fillEllipse(g, 6.8, 21.2, 2.8, 2.4, T_FLOOR);
    // Nef des Cristaux Bleus (îlot central cathédrale)
    fillEllipse(g, 19.2, 17.2, 6.4, 5.2, T_FLOOR);
    fillRect(g, 14, 14, 24, 20, T_FLOOR);
    // Galerie des Crevasses (Est, sortie Z3)
    fillEllipse(g, 31.2, 18.0, 3.4, 3.4, T_FLOOR);
    fillRect(g, 29, 16, 34, 20, T_FLOOR);
    // Voûte du Bastion (Nord, sortie Z7) & balcon cristallin NO
    fillEllipse(g, 18.2, 6.4, 7.2, 3.2, T_FLOOR);
    fillRect(g, 16, 1, 20, 7, T_FLOOR);
    fillEllipse(g, 9.6, 7.0, 3.2, 2.4, T_FLOOR);

    // 3. Cascades souterraines jumelles (Nord) & Grand Monolithe de Cristal central (2×2)
    fillRect(g, 12, 1, 14, 2, T_WALL);
    fillRect(g, 13, 3, 14, 4, T_HAZARD);
    fillRect(g, 22, 1, 24, 2, T_WALL);
    fillRect(g, 22, 3, 23, 4, T_HAZARD);
    fillRect(g, 19, 16, 20, 17, T_WALL);

    // 4. Mousses cristallines lumineuses (T_GRASS uniquement sur T_FLOOR)
    fillGrass(8, 25, 1.9, 1.4);
    fillGrass(10, 6, 1.8, 1.3);
    fillGrass(15, 21, 1.8, 1.3);
    fillGrass(23, 13, 1.7, 1.2);
    fillGrass(29, 26, 1.7, 1.2);

    // 5. Réseau de chemins & 4 ponts orthogonaux propres (boucles sans pont cassé au Sud)
    drawPath(g, [[26, 33], [26, 29], [20, 29], [20, 20]], 2, T_PATH, true);
    drawPath(g, [[26, 33], [26, 29]], 3, T_PATH, true);
    drawPath(g, [[16, 19], [23, 19]], 2, T_PATH, true);
    drawPath(g, [[16, 14], [23, 14]], 2, T_PATH, true);
    drawPath(g, [[16, 19], [16, 14]], 2, T_PATH, true);
    drawPath(g, [[23, 19], [23, 14]], 2, T_PATH, true);
    drawPath(g, [[18, 14], [18, 1]], 3, T_PATH, true);
    drawPath(g, [[23, 18], [34, 18]], 3, T_PATH, true);
    drawPath(g, [[15, 20], [7, 20], [7, 26]], 2, T_PATH, true);
    drawPath(g, [[26, 29], [30, 28]], 2, T_PATH, true);
    drawPath(g, [[16, 7], [9, 7]], 2, T_PATH, true);

    protectRect(prot, 16, 1, 20, 5);
    protectRect(prot, 30, 16, 35, 20);
    protectRect(prot, 24, 30, 28, 35);
    protectRect(prot, 19, 16, 20, 17);
    protectRect(prot, 12, 1, 14, 4);
    protectRect(prot, 22, 1, 24, 4);
    cleanCliffContours(g, prot);
    sealBorder(g);
    // Re-verrouiller les cascades jumelles, le monolithe et la grande sortie Sud (2 rangées de mur y=34..35)
    fillRect(g, 12, 1, 14, 2, T_WALL);
    fillRect(g, 13, 3, 14, 4, T_HAZARD);
    fillRect(g, 22, 1, 24, 2, T_WALL);
    fillRect(g, 22, 3, 23, 4, T_HAZARD);
    fillRect(g, 19, 16, 20, 17, T_WALL);
    fillRect(g, 24, 34, 28, 35, T_WALL);
    fillRect(g, 25, 30, 27, 33, T_PATH);
    // Nettoyer toute tuile T_BRIDGE résiduelle puis estampiller les 4 ponts rectangulaires exacts
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (g[y][x] === T_BRIDGE) g[y][x] = T_HAZARD;
    fillRect(g, 16, 10, 16, 12, T_HAZARD); fillRect(g, 20, 10, 20, 12, T_HAZARD);
    fillRect(g, 17, 10, 19, 12, T_BRIDGE);
    fillRect(g, 17, 9, 19, 9, T_PATH); fillRect(g, 17, 13, 19, 13, T_PATH);
    fillRect(g, 26, 16, 27, 16, T_HAZARD); fillRect(g, 26, 20, 27, 20, T_HAZARD);
    fillRect(g, 26, 17, 27, 19, T_BRIDGE);
    fillRect(g, 25, 17, 25, 19, T_PATH); fillRect(g, 28, 17, 28, 19, T_PATH);
    // Pont Ouest avec berges solides 4 cases de haut aux deux extrémités
    fillRect(g, 7, 19, 9, 22, T_FLOOR); fillRect(g, 7, 20, 9, 21, T_PATH);
    fillRect(g, 14, 19, 15, 22, T_FLOOR); fillRect(g, 14, 20, 14, 21, T_PATH);
    fillRect(g, 10, 19, 13, 19, T_HAZARD); fillRect(g, 10, 22, 13, 22, T_HAZARD);
    fillRect(g, 10, 20, 13, 21, T_BRIDGE);
    // Pont Sud avec berges solides aux deux extrémités
    fillRect(g, 18, 22, 21, 22, T_FLOOR); fillRect(g, 19, 22, 20, 22, T_PATH);
    fillRect(g, 18, 29, 21, 29, T_FLOOR); fillRect(g, 19, 29, 20, 29, T_PATH);
    fillRect(g, 18, 23, 18, 28, T_HAZARD); fillRect(g, 21, 23, 21, 28, T_HAZARD);
    fillRect(g, 19, 23, 20, 28, T_BRIDGE);
    // Élargir le mince filet d'eau Ouest (2 cases) et restaurer proprement la rive/falaise Sud-Ouest sans trou isolé
    fillRect(g, 3, 19, 4, 24, T_HAZARD);
    fillRect(g, 8, 29, 17, 29, T_HAZARD);
    fillRect(g, 14, 29, 17, 30, T_HAZARD);
    fillRect(g, 5, 30, 13, 31, T_WALL);
    fillRect(g, 14, 31, 17, 31, T_WALL);
    // Garantir aucune case d'eau isolée (thinHaz = 0)
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      if (g[y][x] === T_HAZARD) {
        const nH = g[y - 1][x] === T_HAZARD || g[y - 1][x] === T_BRIDGE;
        const sH = g[y + 1][x] === T_HAZARD || g[y + 1][x] === T_BRIDGE;
        const wH = g[y][x - 1] === T_HAZARD || g[y][x - 1] === T_BRIDGE;
        const eH = g[y][x + 1] === T_HAZARD || g[y][x + 1] === T_BRIDGE;
        if ((!nH && !sH) && (!wH && !eH)) g[y][x] = T_FLOOR;
      }
    }

    const passages = [];
    ensurePassage(g, passages, { id: "g_z4_to_z0", axis: "x", x: Z4_S_TO_Z0.x, y: Z4_S_TO_Z0.y, approachDy: -1, target: 0, dir: "prev", kind: "cave_exit", label: "❄️ Débarcadère de Givre", destX: Z0_N_TO_Z4.x, destY: Z0_N_TO_Z4.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "g_z4_to_z3", axis: "y", x: Z4_E_TO_Z3.x, y: Z4_E_TO_Z3.y, approachDx: -1, target: 3, dir: "next", kind: "cave_exit", label: "🏔️ Crevasses Givrées", destX: Z3_W_TO_Z4.x + 2, destY: Z3_W_TO_Z4.y, destDir: "right" });
    ensurePassage(g, passages, { id: "g_z4_to_z7", axis: "x", x: Z4_N_TO_Z7.x, y: Z4_N_TO_Z7.y, approachDy: 1, target: 7, dir: "next", kind: "cave_exit", label: "🏰 Bastion de Givre", destX: Z7_W_TO_Z4.x + 2, destY: Z7_W_TO_Z4.y, destDir: "right" });
    const chests = [], pois = [];
    placeChest(chests, 31, 28); placeChest(chests, 6, 27, { rare: true }); placeChest(chests, 8, 7);
    placePoi(pois, 16, 15, "stele"); placePoi(pois, 23, 15, "shrine");

    return makeResult(4, g, 26, 31, {
      chestSpots: chests, poiSpots: pois, passages, patrolCount: 4, levelShift: 2, sectorProgress: 0.48, allowForgeShard: false,
      landmarks: {
        crystalHeart: { x0: 19, y0: 16, x1: 20, y1: 17 },
        waterfalls: [
          { x0: 13, x1: 14, wallY: 2, poolY0: 3, poolY1: 4 },
          { x0: 22, x1: 23, wallY: 2, poolY0: 3, poolY1: 4 }
        ],
        cliffHeights: [
          { x0: 0, y0: 0, x1: 35, y1: 4, h: 3 },
          { x0: 0, y0: 30, x1: 23, y1: 35, h: 2 },
          { x0: 29, y0: 30, x1: 35, y1: 35, h: 2 }
        ],
        caveEntries: [
          { x: 26, y: 33, dir: "S", style: "marine" },
          { x: 34, y: 18, dir: "E", style: "ice" },
          { x: 18, y: 1, dir: "N", style: "aurora" }
        ],
        bridges: [
          { x0: 17, y0: 10, x1: 19, y1: 12, orient: "v", style: "crystal" },
          { x0: 26, y0: 17, x1: 27, y1: 19, orient: "h", style: "mine" },
          { x0: 10, y0: 20, x1: 13, y1: 21, orient: "h", style: "mine" },
          { x0: 19, y0: 23, x1: 20, y1: 28, orient: "v", style: "mine" }
        ],
        crystals: [
          { x: 14, y: 15 }, { x: 24, y: 20 },
          { x: 18, y: 21 }, { x: 15, y: 5 }, { x: 21, y: 5, color: "gold" },
          { x: 29, y: 20 }, { x: 32, y: 20, color: "slate" }, { x: 30, y: 25 },
          { x: 23, y: 32 }, { x: 29, y: 31, color: "slate" }, { x: 5, y: 23 },
          { x: 10, y: 24, color: "gold" }, { x: 12, y: 8, color: "slate" }
        ],
        pillars: [
          { x: 17, y: 15, kind: "ice_pillar" }, { x: 22, y: 15, kind: "ice_pillar" },
          { x: 17, y: 18, kind: "ice_pillar" }, { x: 22, y: 18, kind: "ice_pillar" },
          { x: 15, y: 7, kind: "ice_pillar" }, { x: 21, y: 7, kind: "ice_pillar" }
        ],
        lanterns: [
          { x: 24, y: 33 }, { x: 28, y: 33 }, { x: 24, y: 28 }, { x: 30, y: 17 },
          { x: 30, y: 20 }, { x: 16, y: 13 }, { x: 20, y: 13 }, { x: 16, y: 3 },
          { x: 20, y: 3 }, { x: 14, y: 19 }, { x: 6, y: 25 }, { x: 13, y: 6 }
        ],
        signs: [{ x: 24, y: 31, text: "N : Bastion · E : Crevasses · O : Bassin des Géodes" }],
        props: [
          { x: 28, y: 31, kind: "crate_snow" },
          { x: 29, y: 30, kind: "barrel_ice" },
          { x: 28, y: 29, kind: "firewood" }
        ],
        caverneProps: [
          { x: 5, y: 26, kind: "geode_giant" },
          { x: 8, y: 6, kind: "geode_giant" },
          { x: 32, y: 17, kind: "geode_giant" },
          { x: 14, y: 17, kind: "tide_pool" },
          { x: 16, y: 21, kind: "tide_pool" },
          { x: 30, y: 27, kind: "tide_pool" },
          { x: 23, y: 7, kind: "tide_pool" },
          { x: 22, y: 20, kind: "stalagmite_ice" },
          { x: 5, y: 21, kind: "stalagmite_ice" },
          { x: 29, y: 32, kind: "stalagmite_ice" },
          { x: 9, y: 17, kind: "submerged_crystal" },
          { x: 13, y: 24, kind: "submerged_crystal" },
          { x: 14, y: 11, kind: "submerged_crystal" },
          { x: 24, y: 11, kind: "submerged_crystal" },
          { x: 27, y: 23, kind: "submerged_crystal" }
        ]
      }
    });
  }

  /* === STUBS MARCHABLES Z5..Z9 (remplacés par biome_glacier_ext.js) === */
  function buildZ5() {
    const N = SIZES[5], g = createGrid(N, T_WALL), passages = [];
    fillRect(g, 2, 2, N - 3, N - 3, T_FLOOR); fillEllipse(g, 19, 19, 4.5, 3.8, T_HAZARD);
    drawPath(g, [[10, 36], [10, 20], [1, 20]], 3, T_PATH, true);
    drawPath(g, [[10, 20], [14, 1]], 3, T_PATH, true);
    sealBorder(g);
    ensurePassage(g, passages, { id: "g_z5_to_z1", axis: "x", x: Z5_S_TO_Z1.x, y: Z5_S_TO_Z1.y, approachDy: -1, target: 1, dir: "prev", kind: "stair_down", label: "🏘️ Hameau Boréal", destX: Z1_N_TO_Z5.x, destY: Z1_N_TO_Z5.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "g_z5_to_z3", axis: "y", x: Z5_W_TO_Z3.x, y: Z5_W_TO_Z3.y, approachDx: 1, target: 3, dir: "prev", kind: "path", label: "🏔️ Crevasses Givrées", destX: Z3_E_TO_Z5.x - 2, destY: Z3_E_TO_Z5.y, destDir: "left" });
    ensurePassage(g, passages, { id: "g_z5_to_z6", axis: "x", x: Z5_N_TO_Z6.x, y: Z5_N_TO_Z6.y, approachDy: 1, target: 6, dir: "next", kind: "path", label: "🌌 Corniche des Aurores", destX: Z6_S_TO_Z5.x, destY: Z6_S_TO_Z5.y - 2, destDir: "up" });
    return makeResult(5, g, 10, 33, { campSpot: { x: 24, y: 27 }, chestSpots: [{ x: 6, y: 8 }, { x: 32, y: 28 }], poiSpots: [{ x: 20, y: 12, type: "stele" }], passages, patrolCount: 3, levelShift: 3, sectorProgress: 0.58, landmarks: { stub: true } });
  }
  function buildZ6() {
    const N = SIZES[6], g = createGrid(N, T_WALL), passages = [];
    fillRect(g, 2, 2, N - 3, N - 3, T_FLOOR);
    drawPath(g, [[30, 36], [30, 22], [1, 18]], 3, T_PATH, true);
    sealBorder(g);
    ensurePassage(g, passages, { id: "g_z6_to_z5", axis: "x", x: Z6_S_TO_Z5.x, y: Z6_S_TO_Z5.y, approachDy: -1, target: 5, dir: "prev", kind: "path", label: "🌲 Pinède du Blizzard", destX: Z5_N_TO_Z6.x, destY: Z5_N_TO_Z6.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "g_z6_to_z7", axis: "y", x: Z6_W_TO_Z7.x, y: Z6_W_TO_Z7.y, approachDx: 1, target: 7, dir: "next", kind: "stair_up", label: "🏰 Bastion de Givre", destX: Z7_E_TO_Z6.x - 2, destY: Z7_E_TO_Z6.y, destDir: "left" });
    return makeResult(6, g, 30, 32, { campSpot: { x: 14, y: 24 }, chestSpots: [{ x: 6, y: 12 }, { x: 32, y: 12 }], poiSpots: [{ x: 24, y: 14, type: "shrine" }], passages, patrolCount: 3, levelShift: 4, sectorProgress: 0.72, allowForgeShard: true, landmarks: { stub: true } });
  }
  function buildZ7() {
    const N = SIZES[7], g = createGrid(N, T_WALL), passages = [];
    fillRect(g, 2, 2, N - 3, N - 3, T_FLOOR); fillRect(g, 8, 8, 29, 29, T_HAZARD); fillRect(g, 11, 11, 26, 26, T_FLOOR);
    drawPath(g, [[14, 36], [14, 24], [19, 24], [19, 1]], 3, T_PATH, true);
    drawPath(g, [[1, 19], [6, 19], [6, 32], [14, 32]], 2, T_PATH, true);
    drawPath(g, [[36, 19], [31, 19], [31, 32], [19, 32]], 2, T_PATH, true);
    sealBorder(g);
    ensurePassage(g, passages, { id: "g_z7_to_z3", axis: "x", x: Z7_S_TO_Z3.x, y: Z7_S_TO_Z3.y, approachDy: -1, target: 3, dir: "prev", kind: "stair_down", label: "🏔️ Crevasses Givrées", destX: Z3_N_TO_Z7.x, destY: Z3_N_TO_Z7.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "g_z7_to_z4", axis: "y", x: Z7_W_TO_Z4.x, y: Z7_W_TO_Z4.y, approachDx: 1, target: 4, dir: "prev", kind: "cave_entry", label: "💎 Caverne des Cristaux", destX: Z4_N_TO_Z7.x, destY: Z4_N_TO_Z7.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "g_z7_to_z6", axis: "y", x: Z7_E_TO_Z6.x, y: Z7_E_TO_Z6.y, approachDx: -1, target: 6, dir: "prev", kind: "stair_down", label: "🌌 Corniche des Aurores", destX: Z6_W_TO_Z7.x + 2, destY: Z6_W_TO_Z7.y, destDir: "right" });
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
