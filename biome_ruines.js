/* BIOME 7 — RUINES OUBLIÉES (11 ZONES Z0..Z10 — v80k Grand Arc 11/11 Cité Solaire)
   Z0 Portique Solaire (40×40) | Z1 Cour des Automates (40×40) | Z2 Aqueduc Solaire (40×40)
   Z3 Cloître de Jade (40×40) | Z4 Cryptes Englouties (36×36) | Z5 Remparts d'Ivoire (38×38)
   Z6 Galerie des Engrenages (38×38) | Z7 Parvis de la Citadelle (38×38) | Z8 Antichambre du Souverain (36×36)
   Z9 Salle des Archives & Horlogerie (22×22) | Z10 Salle du Souverain Déchu (32×32, Boss steel_brute) */
window._WE = window._WE || {};
window._WE.CONNECTED_BIOMES = window._WE.CONNECTED_BIOMES || {};

(() => {
  "use strict";
  const {
    T_FLOOR, T_PATH, T_WALL, T_GRASS, T_HAZARD, T_BRIDGE, T_CAMP, T_ALTAR, T_FOUNTAIN, T_PASSAGE,
    findPath, pruneIsolatedWalkablePockets
  } = window._WE;

  const SIZES = [40, 40, 40, 40, 36, 38, 38, 38, 36, 22, 32];

  /* Points de passage partagés (17 liaisons strictement bidirectionnelles Z0..Z10) */
  const Z0_N_TO_Z1  = { x: 20, y: 2 },  Z0_E_TO_Z2  = { x: 38, y: 20 };
  const Z1_S_TO_Z0  = { x: 20, y: 38 }, Z1_ARCHIVES = { x: 12, y: 12 }, Z1_E_TO_Z2  = { x: 38, y: 20 }, Z1_N_TO_Z3  = { x: 20, y: 2 },  Z1_W_TO_Z4  = { x: 1, y: 20 };
  const Z2_WS_TO_Z0 = { x: 1, y: 28 },  Z2_WN_TO_Z1 = { x: 1, y: 14 },  Z2_N_TO_Z3  = { x: 13, y: 1 },  Z2_NE_TO_Z5 = { x: 29, y: 1 };
  const Z3_S_TO_Z1  = { x: 19, y: 38 }, Z3_SE_TO_Z2 = { x: 32, y: 38 }, Z3_W_TO_Z4  = { x: 1, y: 20 },  Z3_E_TO_Z5  = { x: 38, y: 18 }, Z3_N_TO_Z6  = { x: 20, y: 2 };
  const Z4_E_TO_Z1  = { x: 34, y: 24 }, Z4_NE_TO_Z3 = { x: 34, y: 10 }, Z4_N_TO_Z6  = { x: 18, y: 1 };
  const Z5_SW_TO_Z2 = { x: 11, y: 36 }, Z5_W_TO_Z3  = { x: 1, y: 20 },  Z5_N_TO_Z7  = { x: 20, y: 1 };
  const Z6_SW_TO_Z4 = { x: 9, y: 36 },  Z6_S_TO_Z3  = { x: 22, y: 36 }, Z6_E_TO_Z7  = { x: 36, y: 19 }, Z6_N_TO_Z8  = { x: 19, y: 1 };
  const Z7_S_TO_Z5  = { x: 20, y: 36 }, Z7_W_TO_Z6  = { x: 1, y: 19 },  Z7_N_TO_Z8  = { x: 19, y: 1 };
  const Z8_SW_TO_Z6 = { x: 10, y: 34 }, Z8_S_TO_Z7  = { x: 24, y: 34 }, Z8_N_TO_Z10 = { x: 18, y: 1 };
  const Z9_EXIT     = { x: 10, y: 20 }, Z10_S_TO_Z8 = { x: 15, y: 30 };

  const COORDS = {
    Z0_N_TO_Z1, Z0_E_TO_Z2,
    Z1_S_TO_Z0, Z1_ARCHIVES, Z1_E_TO_Z2, Z1_N_TO_Z3, Z1_W_TO_Z4,
    Z2_WS_TO_Z0, Z2_WN_TO_Z1, Z2_N_TO_Z3, Z2_NE_TO_Z5,
    Z3_S_TO_Z1, Z3_SE_TO_Z2, Z3_W_TO_Z4, Z3_E_TO_Z5, Z3_N_TO_Z6,
    Z4_E_TO_Z1, Z4_NE_TO_Z3, Z4_N_TO_Z6,
    Z5_SW_TO_Z2, Z5_W_TO_Z3, Z5_N_TO_Z7,
    Z6_SW_TO_Z4, Z6_S_TO_Z3, Z6_E_TO_Z7, Z6_N_TO_Z8,
    Z7_S_TO_Z5, Z7_W_TO_Z6, Z7_N_TO_Z8,
    Z8_SW_TO_Z6, Z8_S_TO_Z7, Z8_N_TO_Z10,
    Z9_EXIT, Z10_S_TO_Z8
  };

  const RUINES_AREAS = [
    { id: "ruines_portique", name: "Portique Solaire", role: "overworld", kind: "portique", icon: "🏛️", hasBoss: false, isAnnex: false,
      sub: "Arche monumentale d'ivoire et de bronze, canaux turquoise, place du Cadran Solaire et bosquet d'émeraude",
      hint: "Franchissez le Portique Solaire vers la Cour des Automates (N) ou l'Aqueduc Solaire (E)." },
    { id: "ruines_cour", name: "Cour des Automates", role: "overworld", kind: "cour", icon: "⚙️", hasBoss: false, isAnnex: false,
      sub: "Pavillon doré des Archives, Place des Automates en calcaire ivoire, bassin turquoise, atelier d'horlogerie et accès aux Cryptes",
      hint: "Explorez les Archives (NO), parlez au Veilleur Kael ou poursuivez vers le Cloître (N), l'Aqueduc (E) ou les Cryptes (O)." },
    { id: "ruines_aqueduc", name: "Aqueduc Solaire", role: "overworld", kind: "aqueduc", icon: "🌉", hasBoss: false, isAnnex: false,
      sub: "Arches monumentales en calcaire ivoire, bassins turquoise, roues à aubes en laiton, Château d'Eau solaire et bivouac de l'Écluse",
      hint: "Franchissez les ponts de l'Aqueduc vers le Cloître de Jade (N) ou les Remparts d'Ivoire (NE), ou revenez vers le Portique (SO) et la Cour (NO)." },
    { id: "ruines_cloitre", name: "Cloître de Jade", role: "overworld", kind: "cloitre", icon: "🌿", hasBoss: false, isAnnex: false,
      sub: "Galeries d'arcades en calcaire ivoire, bassins miroirs turquoise, pergolas émeraude, Pavillon des Sages et Sanctuaire du Gardien",
      hint: "Explorez le Cloître de Jade et son îlot central, ou poursuivez vers les Cryptes (O), les Remparts d'Ivoire (E) et la Galerie des Engrenages (N)." },
    { id: "ruines_cryptes", name: "Cryptes Englouties", role: "annex", kind: "crypte", icon: "🗝️", hasBoss: false, isAnnex: true,
      sub: "Citernes souterraines turquoise, voûtes en calcaire ivoire, Chapelle du Reliquaire, Écluse et Rotonde solaire reliant Cour (E), Cloître (NE) et Galerie (N)",
      hint: "Suivez les braseros dorés et les puits de lumière à travers les citernes pour rejoindre la Galerie des Engrenages (N), le Cloître (NE) ou la Cour (E)." },
    { id: "ruines_remparts", name: "Remparts d'Ivoire", role: "overworld", kind: "remparts", icon: "🏛️", hasBoss: false, isAnnex: false,
      sub: "Murailles crénelées en calcaire ivoire, bastions à coupoles dorées, douves turquoise, arches fortifiées et Esplanade des Guetteurs",
      hint: "Parcourez les courtines d'ivoire et les bastions vers le Parvis de la Citadelle (N), ou redescendez vers le Cloître de Jade (O) et l'Aqueduc Solaire (SO)." },
    { id: "ruines_engrenages", name: "Galerie des Engrenages", role: "annex", kind: "mecanique", icon: "🔩", hasBoss: false, isAnnex: true,
      sub: "Galerie monumentale d'ivoire et de laiton, bassins de turbines turquoise, Pavillon du Balancier, Tour des Transmissions et Grand Mécanisme Solaire",
      hint: "Franchissez les ponts des turbines vers le Parvis de la Citadelle (E) ou l'Antichambre (N), ou redescendez vers le Cloître de Jade (S) et les Cryptes (SO)." },
    { id: "ruines_bastion", name: "Parvis de la Citadelle", role: "overworld", kind: "bastion", icon: "🏰", hasBoss: false, isAnnex: false,
      sub: "Parvis monumental en calcaire ivoire, bassins miroirs turquoise, Tours de la Citadelle à coupoles dorées, Rosace Impériale et bivouac avancé",
      hint: "Reposez-vous au bivouac du Parvis, explorez les terrasses puis franchissez le Grand Portail Nord vers l'Antichambre du Souverain." },
    { id: "ruines_antichambre", name: "Antichambre du Souverain", role: "overworld", kind: "nef", icon: "👑", hasBoss: false, isAnnex: false,
      sub: "Grande nef solaire en calcaire ivoire ceinte de douves turquoise, chapelles-reliquaires, sceau du Souverain, quatre gardiens et Portail aux coupoles dorées",
      hint: "Traversez la Grande Nef Solaire et ses chapelles-reliquaires puis franchissez le Grand Portail Nord vers le Souverain Déchu." },
    { id: "ruines_archives", name: "Salle des Archives & Horlogerie", role: "annex", kind: "interieur", icon: "📜", hasBoss: false, isAnnex: true,
      sub: "Bibliothèque de calcaire ivoire et bois chaud, astrolabe solaire et atelier d'horlogerie où veillent Solène et Orin",
      hint: "Consultez l'Archiviste Solène et le Mécanicien Orin avant de ressortir au Sud vers la Cour des Automates." },
    { id: "ruines_trone", name: "Salle du Souverain Déchu", role: "boss", kind: "sanctuaire", icon: "⚔️", hasBoss: true, isAnnex: false,
      sub: "Sanctuaire circulaire en calcaire ivoire ceint de douves turquoise, tours à coupoles dorées, grand sceau astrolabe et Trône du Souverain Déchu",
      hint: "Franchissez le Pont Sacré jusqu'au grand sceau solaire et défiez le Souverain Déchu des Ruines." }
  ];

  const SUBZONES = [
    [ { id: "portique_solaire", name: "Portique Solaire", icon: "🏛️", lvOffset: 0, bounds: { x0: 13, y0: 29, x1: 27, y1: 38 } },
      { id: "bivouac_veilleurs", name: "Bivouac des Veilleurs", icon: "⛺", lvOffset: 0, bounds: { x0: 4, y0: 24, x1: 16, y1: 34 } },
      { id: "cadran_solaire", name: "Place du Cadran", icon: "☀️", lvOffset: 0, bounds: { x0: 14, y0: 14, x1: 26, y1: 24 } },
      { id: "bosquet_emeraude", name: "Bosquet d'Émeraude", icon: "🌿", lvOffset: 0, bounds: { x0: 4, y0: 7, x1: 16, y1: 23 } },
      { id: "seuil_aqueduc", name: "Seuil de l'Aqueduc", icon: "🌉", lvOffset: 0, bounds: { x0: 25, y0: 8, x1: 38, y1: 26 } },
      { id: "escalier_cour", name: "Escalier de la Cour", icon: "⚙️", lvOffset: 1, bounds: { x0: 14, y0: 1, x1: 26, y1: 13 } } ],
    [ { id: "douves_solaires", name: "Douves Turquoise", icon: "🌉", lvOffset: 1, bounds: { x0: 6, y0: 28, x1: 34, y1: 38 } },
      { id: "bassin_automates", name: "Place des Automates", icon: "⛲", lvOffset: 1, bounds: { x0: 14, y0: 14, x1: 26, y1: 27 } },
      { id: "parvis_archives", name: "Parvis des Archives", icon: "📜", lvOffset: 1, bounds: { x0: 5, y0: 4, x1: 18, y1: 16 } },
      { id: "atelier_rouages", name: "Atelier des Rouages", icon: "⚙️", lvOffset: 1, bounds: { x0: 24, y0: 6, x1: 36, y1: 18 } },
      { id: "seuil_cryptes", name: "Descente des Cryptes", icon: "🗝️", lvOffset: 1, bounds: { x0: 1, y0: 14, x1: 13, y1: 27 } },
      { id: "escalier_cloitre", name: "Escalier du Cloître", icon: "🌿", lvOffset: 1, bounds: { x0: 14, y0: 1, x1: 26, y1: 13 } } ],
    [ { id: "culee_portique", name: "Culée du Portique", icon: "🏛️", lvOffset: 1, bounds: { x0: 1, y0: 24, x1: 13, y1: 36 } },
      { id: "seuil_automates", name: "Pont des Automates", icon: "⚙️", lvOffset: 1, bounds: { x0: 1, y0: 10, x1: 13, y1: 23 } },
      { id: "bivouac_ecluse", name: "Bivouac de l'Écluse", icon: "⛺", lvOffset: 1, bounds: { x0: 14, y0: 13, x1: 28, y1: 30 } },
      { id: "arches_cloitre", name: "Arches du Cloître", icon: "🌿", lvOffset: 2, bounds: { x0: 6, y0: 1, x1: 21, y1: 12 } },
      { id: "parvis_remparts", name: "Escalier d'Ivoire", icon: "🌉", lvOffset: 2, bounds: { x0: 22, y0: 1, x1: 38, y1: 13 } },
      { id: "chateau_eaux", name: "Terrasse des Eaux", icon: "💧", lvOffset: 2, bounds: { x0: 29, y0: 14, x1: 38, y1: 35 } } ],
    [ { id: "parvis_cloitre", name: "Galerie du Sud", icon: "🌿", lvOffset: 2, bounds: { x0: 4, y0: 27, x1: 27, y1: 38 } },
      { id: "terrasse_aqueduc", name: "Seuil de l'Aqueduc", icon: "🌉", lvOffset: 2, bounds: { x0: 28, y0: 24, x1: 38, y1: 38 } },
      { id: "descente_cryptes", name: "Portail des Cryptes", icon: "🗝️", lvOffset: 2, bounds: { x0: 1, y0: 14, x1: 11, y1: 26 } },
      { id: "ilot_jade", name: "Îlot du Gardien", icon: "⚔️", lvOffset: 2, bounds: { x0: 13, y0: 14, x1: 27, y1: 26 } },
      { id: "jardins_jade", name: "Jardins Suspendus", icon: "🌸", lvOffset: 3, bounds: { x0: 4, y0: 6, x1: 36, y1: 14 } },
      { id: "arcades_hautes", name: "Arcades Hautes", icon: "🏛️", lvOffset: 3, bounds: { x0: 14, y0: 1, x1: 26, y1: 7 } } ],
    [ { id: "caveau_sud", name: "Caveau de la Cour", icon: "🗝️", lvOffset: 2, bounds: { x0: 20, y0: 21, x1: 34, y1: 33 } },
      { id: "bassin_souterrain", name: "Rotonde des Citernes", icon: "💧", lvOffset: 2, bounds: { x0: 3, y0: 10, x1: 34, y1: 23 } },
      { id: "chapelle_reliquaire", name: "Parvis des Reliquaires", icon: "🏛️", lvOffset: 2, bounds: { x0: 3, y0: 4, x1: 15, y1: 11 } },
      { id: "sortie_engrenages", name: "Puits des Rouages", icon: "⚙️", lvOffset: 3, bounds: { x0: 15, y0: 1, x1: 34, y1: 11 } } ],
    [ { id: "parvis_aqueduc", name: "Porte de l'Aqueduc", icon: "🏛️", lvOffset: 2, bounds: { x0: 3, y0: 26, x1: 35, y1: 36 } },
      { id: "courtine_ivoire", name: "Courtine d'Ivoire", icon: "⚔️", lvOffset: 3, bounds: { x0: 1, y0: 14, x1: 35, y1: 25 } },
      { id: "chemin_ronde", name: "Chemin de Ronde", icon: "☀️", lvOffset: 3, bounds: { x0: 4, y0: 1, x1: 34, y1: 13 } } ],
    [ { id: "vestibule_mecanique", name: "Vestibule de Laiton", icon: "🔩", lvOffset: 3, bounds: { x0: 4, y0: 25, x1: 33, y1: 36 } },
      { id: "salle_rouages", name: "Chambre des Rouages", icon: "⚙️", lvOffset: 3, bounds: { x0: 4, y0: 11, x1: 36, y1: 24 } },
      { id: "couloir_arbres", name: "Halle des Transmissions", icon: "☀️", lvOffset: 4, bounds: { x0: 11, y0: 1, x1: 27, y1: 10 } } ],
    [ { id: "bivouac_citadelle", name: "Terrasse du Bivouac", icon: "⛺", lvOffset: 4, bounds: { x0: 4, y0: 24, x1: 34, y1: 36 } },
      { id: "esplanade_citadelle", name: "Esplanade du Soleil", icon: "☀️", lvOffset: 4, bounds: { x0: 1, y0: 12, x1: 34, y1: 23 } },
      { id: "porte_citadelle", name: "Porte de la Citadelle", icon: "🏰", lvOffset: 4, bounds: { x0: 4, y0: 1, x1: 34, y1: 11 } } ],
    [ { id: "seuil_nef", name: "Terrasse de Garde", icon: "🏛️", lvOffset: 4, bounds: { x0: 5, y0: 25, x1: 30, y1: 34 } },
      { id: "nef_souverain", name: "Grande Nef Solaire", icon: "☀️", lvOffset: 5, bounds: { x0: 3, y0: 9, x1: 33, y1: 24 } },
      { id: "portail_souverain", name: "Portail du Souverain", icon: "👑", lvOffset: 5, bounds: { x0: 11, y0: 1, x1: 25, y1: 8 } } ],
    [ { id: "salle_manuscrits", name: "Rayonnages Anciens", icon: "📜", lvOffset: 1, bounds: { x0: 2, y0: 2, x1: 11, y1: 19 } },
      { id: "atelier_orin", name: "Atelier d'Horlogerie", icon: "⚙️", lvOffset: 1, bounds: { x0: 12, y0: 2, x1: 19, y1: 19 } } ],
    [ { id: "allee_trone", name: "Parvis & Pont Sacré", icon: "🌉", lvOffset: 5, bounds: { x0: 10, y0: 22, x1: 20, y1: 30 } },
      { id: "estrade_souverain", name: "Arène du Souverain", icon: "⚔️", lvOffset: 5, bounds: { x0: 5, y0: 9, x1: 25, y1: 21 } },
      { id: "trone_solaire", name: "Trône Solaire Déchu", icon: "👑", lvOffset: 5, bounds: { x0: 10, y0: 2, x1: 20, y1: 8 } } ]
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
    for (let pass = 0; pass < 4; pass++) {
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
    for (let pass = 0; pass < 4; pass++) {
      const toF = [];
      for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) {
        if (g[y][x] !== T_HAZARD) continue;
        const nH = g[y - 1][x] === T_HAZARD, sH = g[y + 1][x] === T_HAZARD, wH = g[y][x - 1] === T_HAZARD, eH = g[y][x + 1] === T_HAZARD;
        const cnt = (nH ? 1 : 0) + (sH ? 1 : 0) + (wH ? 1 : 0) + (eH ? 1 : 0);
        if (cnt <= 1 || (!wH && !eH) || (!nH && !sH)) toF.push([x, y]);
      }
      if (!toF.length) break;
      for (const [x, y] of toF) g[y][x] = T_FLOOR;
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
    const a = RUINES_AREAS[idx], chestSpots = opts.chestSpots || [], poiSpots = opts.poiSpots || [], passages = opts.passages || [];
    const targets = [...passages.map(p => ({ x: p.x, y: p.y })), ...chestSpots, ...poiSpots];
    if (opts.landmarks && opts.landmarks.npcSpots && !opts.solidNpcs) for (const npc of opts.landmarks.npcSpots) targets.push({ x: npc.x, y: npc.y });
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
    if (idx !== 9) {
      const SOLID_DECOR_KEYS = [
        "pillars", "brokenColumns", "statues", "braziers", "torches", "lanterns",
        "banners", "fences", "trees", "signs", "props",
        "jadeUrns", "sarcophagi", "signalBeacons", "citadelObelisks",
        "sovereignGuards", "sovereignObelisks", "throneGuards", "throneObelisks"
      ];
      const prot = new Set([startX + "," + startY]);
      for (const p of passages) prot.add(p.x + "," + p.y);
      for (const c of chestSpots) prot.add(c.x + "," + c.y);
      for (const po of poiSpots) prot.add(po.x + "," + po.y);
      if (opts.campSpot) prot.add(opts.campSpot.x + "," + opts.campSpot.y);
      if (opts.minibossSpot) prot.add(opts.minibossSpot.x + "," + opts.minibossSpot.y);
      if (opts.guardianChestSpot) prot.add(opts.guardianChestSpot.x + "," + opts.guardianChestSpot.y);
      if (opts.hasBoss && opts.bossX >= 0) prot.add(opts.bossX + "," + opts.bossY);
      const lm = opts.landmarks || {};
      const H = g.length, W = g[0].length, solidMap = new Uint8Array(H * W);
      g._solidMap = solidMap;
      const mark = (it, allowFountain) => {
        if (!it || !Number.isFinite(it.x) || !Number.isFinite(it.y)) return;
        const x = Math.round(it.x), y = Math.round(it.y);
        if (!inB(g, x, y, 1) || prot.has(x + "," + y)) return;
        const cur = g[y][x];
        if (cur === T_WALL || cur === T_HAZARD || cur === T_PASSAGE || cur === T_CAMP || cur === T_ALTAR || (!allowFountain && cur === T_BRIDGE)) return;
        if (cur === T_GRASS) g[y][x] = T_FLOOR;
        solidMap[y * W + x] = 1;
      };
      for (const k of SOLID_DECOR_KEYS) {
        const arr = lm[k];
        if (Array.isArray(arr)) for (let i = 0; i < arr.length; i++) mark(arr[i], false);
      }
      if (lm.fountain) mark(lm.fountain, true);
    }
    return {
      mapSize: g.length, grid: g, startX, startY,
      bossX: opts.hasBoss ? opts.bossX : -1, bossY: opts.hasBoss ? opts.bossY : -1,
      hasBoss: Boolean(opts.hasBoss), hasMiniboss: Boolean(opts.minibossSpot),
      minibossSpot: opts.minibossSpot || null, guardianChestSpot: opts.guardianChestSpot || null,
      chestSpots, poiSpots, passages,
      sectorMeta: {
        sectorIndex: idx, sectorCount: RUINES_AREAS.length, id: a.id, name: a.name,
        role: a.role, kind: a.kind, icon: a.icon, hasBoss: a.hasBoss, isConnectedBiome: true, isAnnex: a.isAnnex
      },
      isConnectedBiome: true, isAnnex: a.isAnnex, areaId: a.id, themeHint: a.id, subzones: SUBZONES[idx],
      patrolCount: opts.patrolCount !== undefined ? opts.patrolCount : 3, chestCount: chestSpots.length,
      levelShift: opts.levelShift || 0, sectorProgress: opts.sectorProgress || 0,
      allowForgeShard: Boolean(opts.allowForgeShard), landmarks: opts.landmarks || {}
    };
  }

  /* === Z0 — PORTIQUE SOLAIRE (40×40 — Grand Arc 1/11 Cité Solaire) === */
  function buildZ0() {
    const g = createGrid(SIZES[0], T_WALL), prot = [];
    // Espaces praticables : parvis Sud, terrasse bivouac/jardins, esplanade centrale, terrasse haute, seuil Nord
    fillRect(g, 15, 2, 25, 6, T_FLOOR);
    fillRect(g, 5, 7, 35, 14, T_FLOOR);
    fillRect(g, 5, 13, 38, 26, T_FLOOR);
    fillRect(g, 5, 26, 31, 36, T_FLOOR);
    fillRect(g, 15, 33, 25, 37, T_FLOOR);
    // Canaux turquoise & bassins miroirs (≥ 3 tuiles d'épaisseur)
    fillRect(g, 6, 31, 13, 35, T_HAZARD); fillRect(g, 27, 31, 31, 35, T_HAZARD);
    fillRect(g, 6, 23, 35, 25, T_HAZARD);
    fillRect(g, 6, 12, 9, 14, T_HAZARD);  fillRect(g, 33, 14, 35, 25, T_HAZARD);
    // Reliefs & bastions en calcaire ivoire (≥ 2×2)
    fillRect(g, 0, 0, 14, 6, T_WALL);   fillRect(g, 26, 0, 39, 6, T_WALL);
    fillRect(g, 11, 7, 13, 9, T_WALL);  fillRect(g, 27, 7, 29, 9, T_WALL);
    fillRect(g, 0, 7, 4, 39, T_WALL);   fillRect(g, 32, 27, 39, 39, T_WALL);
    fillRect(g, 36, 7, 39, 17, T_WALL); fillRect(g, 36, 23, 39, 39, T_WALL);
    // Piliers monumentaux du Grand Portique Solaire (ouverture centrale x=18..22)
    fillRect(g, 16, 30, 17, 32, T_WALL); fillRect(g, 23, 30, 24, 32, T_WALL);
    // Massifs d'herbe émeraude de rencontre
    fillEllipse(g, 8, 18, 2.3, 1.9, T_GRASS);  fillEllipse(g, 13, 12, 2.3, 1.7, T_GRASS);
    fillEllipse(g, 27, 13, 2.4, 1.8, T_GRASS); fillEllipse(g, 26, 28, 2.1, 1.5, T_GRASS);
    g[12][15] = T_FLOOR;
    // Chaussées cérémonielles, Place du Cadran Solaire & ponts de calcaire/laiton
    drawPath(g, [[20, 36], [20, 2]], 3, T_PATH, true);
    drawPath(g, [[23, 20], [38, 20]], 3, T_PATH, true);
    drawPath(g, [[19, 28], [10, 28], [10, 10], [20, 10]], 2, T_PATH, true);
    drawPath(g, [[29, 28], [29, 12], [20, 12]], 2, T_PATH, true);
    fillRect(g, 17, 17, 23, 21, T_PATH);
    fillRect(g, 19, 4, 21, 7, T_PATH);
    // Protection des contours architecturaux avant lissage
    protectRect(prot, 15, 1, 25, 6);   protectRect(prot, 35, 17, 39, 23);
    protectRect(prot, 15, 33, 25, 37); protectRect(prot, 16, 30, 17, 32);
    protectRect(prot, 23, 30, 24, 32); protectRect(prot, 11, 7, 13, 9);
    protectRect(prot, 27, 7, 29, 9);
    cleanCliffContours(g, prot); sealBorder(g);

    const passages = [];
    ensurePassage(g, passages, { id: "r_z0_to_z1", axis: "x", x: Z0_N_TO_Z1.x, y: Z0_N_TO_Z1.y, approachDy: 1, target: 1, dir: "next", kind: "stair_up", label: "⚙️ Cour des Automates", destX: Z1_S_TO_Z0.x, destY: Z1_S_TO_Z0.y - 2, destDir: "up" });
    ensurePassage(g, passages, { id: "r_z0_to_z2", axis: "y", x: Z0_E_TO_Z2.x, y: Z0_E_TO_Z2.y, approachDx: -1, target: 2, dir: "next", kind: "bridge", label: "🌉 Aqueduc Solaire", destX: Z2_WS_TO_Z0.x + 2, destY: Z2_WS_TO_Z0.y, destDir: "right" });
    const chests = [], pois = [];
    placeChest(chests, 7, 9); placeChest(chests, 33, 8); placeChest(chests, 29, 28);
    placePoi(pois, 14, 28, "stele"); placePoi(pois, 30, 15, "shrine");

    return makeResult(0, g, 20, 35, {
      campSpot: { x: 11, y: 27 }, chestSpots: chests, poiSpots: pois,
      passages, patrolCount: 3, levelShift: 0, sectorProgress: 0.05, allowForgeShard: false,
      landmarks: {
        cliffHeights: [
          { x0: 0, y0: 0, x1: 14, y1: 6, h: 3 }, { x0: 26, y0: 0, x1: 39, y1: 6, h: 3 },
          { x0: 11, y0: 7, x1: 13, y1: 9, h: 2 }, { x0: 27, y0: 7, x1: 29, y1: 9, h: 2 },
          { x0: 0, y0: 7, x1: 4, y1: 39, h: 2 }, { x0: 32, y0: 27, x1: 39, y1: 39, h: 2 }
        ],
        portico: {
          x0: 16, y0: 30, x1: 24, y1: 32, dir: "S",
          leftPier: { x0: 16, y0: 30, x1: 17, y1: 32 },
          rightPier: { x0: 23, y0: 30, x1: 24, y1: 32 }
        },
        sundial: { x: 20, y: 19, r: 2.6 },
        bridges: [
          { x0: 19, y0: 23, x1: 21, y1: 25, orient: "v" },
          { x0: 10, y0: 23, x1: 11, y1: 25, orient: "v" },
          { x0: 29, y0: 23, x1: 30, y1: 25, orient: "v" },
          { x0: 33, y0: 19, x1: 35, y1: 21, orient: "h" }
        ],
        stairs: [{ x0: 19, y0: 5, x1: 21, y1: 7, style: "ivory" }],
        submergedGears: [{ x: 34, y: 16, r: 1.05 }, { x: 33, y: 24, r: 1.05 }],
        pillars: [
          { x: 16, y: 16 }, { x: 24, y: 16 }, { x: 16, y: 22 }, { x: 24, y: 22 },
          { x: 17, y: 7 },  { x: 23, y: 7 },  { x: 32, y: 18 }, { x: 32, y: 22 }
        ],
        brokenColumns: [{ x: 8, y: 10 }, { x: 25, y: 10 }, { x: 14, y: 21 }, { x: 26, y: 21 }],
        statues: [{ x: 17, y: 15, kind: "solar_automaton" }, { x: 23, y: 15, kind: "solar_automaton" }],
        braziers: [
          { x: 18, y: 34 }, { x: 22, y: 34 }, { x: 18, y: 29 }, { x: 22, y: 29 },
          { x: 18, y: 6 },  { x: 22, y: 6 }
        ],
        lanterns: [
          { x: 9, y: 26 }, { x: 13, y: 26 }, { x: 36, y: 18 }, { x: 36, y: 22 },
          { x: 18, y: 22 }, { x: 22, y: 22 }
        ],
        banners: [
          { x: 15, y: 33, color: "sun" }, { x: 25, y: 33, color: "sun" },
          { x: 16, y: 8, color: "emerald" }, { x: 24, y: 8, color: "emerald" }
        ],
        trees: [
          { x: 6, y: 8 }, { x: 10, y: 8 }, { x: 6, y: 16 }, { x: 13, y: 15 },
          { x: 31, y: 8 }, { x: 34, y: 12 }, { x: 24, y: 27 }, { x: 15, y: 26 }
        ],
        props: [
          { x: 12, y: 26, kind: "crate_ruin" }, { x: 13, y: 28, kind: "bench" },
          { x: 25, y: 26, kind: "gear_heap" },  { x: 33, y: 10, kind: "fountain" },
          { x: 15, y: 12, kind: "monolith" },   { x: 26, y: 18, kind: "bench" }
        ],
        signs: [{ x: 22, y: 28, text: "N : Cour des Automates · E : Aqueduc Solaire" }]
      }
    });
  }

  /* === Z1 — COUR DES AUTOMATES (40×40 — Grand Arc 2/11 Cité Solaire) === */
  function buildZ1() {
    const g = createGrid(SIZES[1], T_WALL), prot = [];
    // Espaces praticables : escalier Nord, terrasse haute, grande cour, couloirs O/E, berge Sud
    fillRect(g, 16, 2, 24, 6, T_FLOOR);
    fillRect(g, 5, 5, 35, 15, T_FLOOR);
    fillRect(g, 5, 14, 35, 28, T_FLOOR);
    fillRect(g, 1, 18, 6, 22, T_FLOOR);
    fillRect(g, 35, 18, 38, 22, T_FLOOR);
    fillRect(g, 6, 33, 34, 35, T_FLOOR);
    fillRect(g, 15, 33, 25, 38, T_FLOOR);
    // Pavillon des Archives 7×7 (x=9..15, y=5..11) + parvis dallé (y=12..15)
    fillRect(g, 9, 5, 15, 11, T_WALL);
    fillRect(g, 9, 12, 15, 15, T_PATH);
    // Éperons encadrant la Descente des Cryptes Ouest (y=19..21)
    fillRect(g, 1, 14, 4, 17, T_WALL);
    fillRect(g, 1, 23, 4, 26, T_WALL);
    // Douves turquoise du Sud & Bassin miroir Nord-Est (≥ 4 tuiles, aucun filet fin)
    fillRect(g, 6, 29, 34, 32, T_HAZARD);
    fillRect(g, 28, 7, 34, 12, T_HAZARD);
    // Massifs d'herbe émeraude de rencontre (lits propres arrondis, zéro croix)
    fillRect(g, 23, 8, 26, 9, T_GRASS);
    fillRect(g, 7, 24, 10, 25, T_GRASS);
    fillRect(g, 29, 24, 32, 26, T_GRASS);
    fillRect(g, 9, 34, 12, 34, T_GRASS);
    g[26][28] = T_FLOOR;
    // Chaussées cérémonielles, Place des Automates & Grand Pont Central
    drawPath(g, [[20, 38], [20, 2]], 3, T_PATH, true);
    drawPath(g, [[1, 20], [38, 20]], 3, T_PATH, true);
    drawPath(g, [[12, 13], [12, 20]], 3, T_PATH, true);
    fillRect(g, 17, 17, 23, 23, T_PATH);
    drawPath(g, [[20, 14], [27, 14], [32, 17], [32, 20]], 2, T_PATH, true);
    drawPath(g, [[20, 34], [31, 34]], 2, T_PATH, false);
    // Protection des contours architecturaux avant lissage
    protectRect(prot, 9, 5, 15, 15);
    protectRect(prot, 15, 1, 25, 6);
    protectRect(prot, 1, 14, 6, 26);
    protectRect(prot, 35, 17, 39, 23);
    protectRect(prot, 15, 33, 25, 39);
    cleanCliffContours(g, prot); sealBorder(g);
    g[14][16] = T_WALL; // Veilleur Kael solide (Y-sorté)

    const passages = [];
    ensurePassage(g, passages, { id: "r_z1_to_z0", axis: "x", x: Z1_S_TO_Z0.x, y: Z1_S_TO_Z0.y, approachDy: -1, target: 0, dir: "prev", kind: "stair_down", label: "🏛️ Portique Solaire", destX: Z0_N_TO_Z1.x, destY: Z0_N_TO_Z1.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "r_z1_to_z3", axis: "x", x: Z1_N_TO_Z3.x, y: Z1_N_TO_Z3.y, approachDy: 1, target: 3, dir: "next", kind: "stair_up", label: "🌿 Cloître de Jade", destX: Z3_S_TO_Z1.x, destY: Z3_S_TO_Z1.y - 2, destDir: "up" });
    ensurePassage(g, passages, { id: "r_z1_to_z2", axis: "y", x: Z1_E_TO_Z2.x, y: Z1_E_TO_Z2.y, approachDx: -1, target: 2, dir: "next", kind: "bridge", label: "🌉 Aqueduc Solaire", destX: Z2_WN_TO_Z1.x + 2, destY: Z2_WN_TO_Z1.y, destDir: "right" });
    ensurePassage(g, passages, { id: "r_z1_to_z4", axis: "y", x: Z1_W_TO_Z4.x, y: Z1_W_TO_Z4.y, approachDx: 1, target: 4, dir: "next", kind: "crypt_entry", label: "🗝️ Cryptes Englouties", destX: Z4_E_TO_Z1.x - 2, destY: Z4_E_TO_Z1.y, destDir: "left" });
    for (let i = 0; i < 3; i++) {
      g[12][11 + i] = T_PASSAGE;
      passages.push({ id: "r_z1_to_z9_" + i, x: 11 + i, y: 12, targetSectorIndex: 9, direction: "next", kind: "door_in", label: "📜 Archives & Horlogerie", destX: Z9_EXIT.x, destY: Z9_EXIT.y - 2, destDir: "up" });
    }
    const chests = [], pois = [], fences = [];
    placeChest(chests, 6, 11); placeChest(chests, 34, 14); placeChest(chests, 31, 34);
    placePoi(pois, 15, 16, "shrine"); placePoi(pois, 25, 15, "stele");
    for (let fx = 7; fx <= 17; fx++) fences.push({ x: fx, y: 28 });
    for (let fx = 23; fx <= 33; fx++) fences.push({ x: fx, y: 28 });

    return makeResult(1, g, 20, 35, {
      fountainSpot: { x: 20, y: 20 }, chestSpots: chests, poiSpots: pois,
      passages, patrolCount: 2, levelShift: 1, sectorProgress: 0.14, allowForgeShard: false, solidNpcs: true,
      landmarks: {
        cliffHeights: [
          { x0: 0, y0: 0, x1: 15, y1: 4, h: 3 }, { x0: 25, y0: 0, x1: 39, y1: 4, h: 3 },
          { x0: 1, y0: 14, x1: 4, y1: 17, h: 2 }, { x0: 1, y0: 23, x1: 4, y1: 26, h: 2 },
          { x0: 0, y0: 28, x1: 5, y1: 39, h: 2 }, { x0: 35, y0: 28, x1: 39, y1: 39, h: 2 }
        ],
        archivesBuilding: { x0: 9, y0: 5, x1: 15, y1: 11, doorX0: 11, doorX1: 13, doorY: 12, parvisX0: 9, parvisY0: 12, parvisX1: 15, parvisY1: 15 },
        automatonPlaza: { x: 20, y: 20, r: 3.5 },
        fountain: { x: 20, y: 20, style: "solar_automaton" },
        cryptEntries: [{ x: 1, y: 20, dir: "W", style: "solar_crypt" }],
        stairs: [{ x0: 19, y0: 4, x1: 21, y1: 6, style: "ivory" }],
        bridges: [{ x0: 19, y0: 29, x1: 21, y1: 32, orient: "v" }],
        submergedGears: [{ x: 12, y: 30.5, r: 1.35 }, { x: 28, y: 30.5, r: 1.35 }, { x: 31, y: 9.5, r: 1.55 }],
        gears: [{ x: 14.5, y: 22.5, r: 1.1 }, { x: 25.5, y: 22.5, r: 1.1 }, { x: 27, y: 16, r: 0.95 }],
        statues: [
          { x: 16, y: 16, kind: "solar_automaton" }, { x: 24, y: 16, kind: "solar_automaton" },
          { x: 16, y: 24, kind: "solar_automaton" }, { x: 24, y: 24, kind: "solar_automaton" }
        ],
        pillars: [
          { x: 8, y: 12 }, { x: 16, y: 12 }, { x: 17, y: 7 }, { x: 23, y: 7 },
          { x: 6, y: 18 }, { x: 6, y: 22 }, { x: 35, y: 18 }, { x: 35, y: 22 },
          { x: 18, y: 28 }, { x: 22, y: 28 }
        ],
        brokenColumns: [{ x: 26, y: 7 }, { x: 33, y: 23 }, { x: 8, y: 35 }, { x: 27, y: 35 }],
        braziers: [
          { x: 10, y: 14 }, { x: 14, y: 14 }, { x: 18, y: 18 }, { x: 22, y: 18 },
          { x: 18, y: 22 }, { x: 22, y: 22 }, { x: 18, y: 6 }, { x: 22, y: 6 }
        ],
        lanterns: [
          { x: 7, y: 19 }, { x: 7, y: 21 }, { x: 36, y: 18 }, { x: 36, y: 22 },
          { x: 18, y: 34 }, { x: 22, y: 34 }
        ],
        banners: [
          { x: 17, y: 5, color: "emerald" }, { x: 23, y: 5, color: "emerald" },
          { x: 34, y: 18, color: "sun" }, { x: 34, y: 22, color: "sun" },
          { x: 16, y: 36, color: "sun" }, { x: 24, y: 36, color: "sun" }
        ],
        trees: [
          { x: 6, y: 6 }, { x: 7, y: 9 }, { x: 22, y: 8 }, { x: 26, y: 11 },
          { x: 6, y: 27 }, { x: 12, y: 26 }, { x: 28, y: 26 }, { x: 33, y: 26 },
          { x: 7, y: 34 }, { x: 14, y: 34 }, { x: 25, y: 33 }, { x: 33, y: 34 }
        ],
        fences,
        props: [
          { x: 9, y: 13, kind: "tablet_stack" }, { x: 15, y: 13, kind: "crate_ruin" },
          { x: 29, y: 14, kind: "clock_bench" }, { x: 31, y: 14, kind: "clock_anvil" },
          { x: 28, y: 16, kind: "clock_coil" }, { x: 30, y: 17, kind: "gear_heap" },
          { x: 26, y: 18, kind: "bench" }, { x: 14, y: 17, kind: "bench" }
        ],
        npcSpots: [
          { id: "veilleur_kael", name: "Veilleur Kael", role: "guide", x: 16, y: 14, dir: "right" }
        ],
        signs: [{ x: 23, y: 33, text: "NO : Archives · O : Cryptes · N : Cloître · E : Aqueduc" }]
      }
    });
  }

  /* === Z2 — AQUEDUC SOLAIRE (40×40 — Grand Arc 4/11 Cité Solaire) === */
  function buildZ2() {
    const g = createGrid(SIZES[2], T_HAZARD);
    // 6 îles en calcaire ivoire séparées par des canaux turquoise (≥ 3 tuiles)
    fillRect(g, 1, 25, 10, 35, T_FLOOR);   // Île 1 : Culée du Portique (SO)
    fillRect(g, 1, 10, 10, 19, T_FLOOR);   // Île 2 : Pont des Automates (NO)
    fillRect(g, 15, 13, 26, 29, T_FLOOR);  // Île 3 : Esplanade & Bivouac de l'Écluse
    fillRect(g, 8, 1, 18, 9, T_FLOOR);     // Île 4 : Arches du Cloître (N)
    fillRect(g, 23, 1, 35, 9, T_FLOOR);    // Île 5 : Escalier d'Ivoire (NE)
    fillRect(g, 30, 19, 38, 32, T_FLOOR);  // Île 6 : Terrasse des Eaux & Château d'Eau (E)
    // Massifs d'herbe émeraude de rencontre
    fillEllipse(g, 6, 32, 2.2, 1.6, T_GRASS);
    fillEllipse(g, 6, 17, 2.1, 1.4, T_GRASS);
    fillEllipse(g, 24, 17, 2.1, 1.5, T_GRASS);
    fillEllipse(g, 33, 21, 2.2, 1.6, T_GRASS);
    fillEllipse(g, 32, 7, 2.0, 1.4, T_GRASS);
    g[16][7] = T_FLOOR; g[17][4] = T_FLOOR; g[17][22] = T_FLOOR; g[18][23] = T_FLOOR;
    // Chaussées cérémonielles & 6 ponts droits de calcaire/laiton (zéro croisement)
    drawPath(g, [[1, 28], [20, 28], [20, 20]], 3, T_PATH, true);             // Pont Sud (x=11..14, y=27..29)
    drawPath(g, [[1, 14], [20, 14], [20, 20]], 3, T_PATH, true);             // Pont Ouest (x=11..14, y=13..15)
    drawPath(g, [[13, 1], [13, 6], [16, 6], [16, 14]], 3, T_PATH, true);     // Pont du Cloître (x=15..17, y=10..12)
    drawPath(g, [[16, 6], [29, 6], [29, 1]], 3, T_PATH, true);               // Grand Pont Nord (x=19..22, y=5..7)
    drawPath(g, [[24, 6], [24, 15], [20, 15]], 3, T_PATH, true);             // Pont NE (x=23..25, y=10..12)
    drawPath(g, [[20, 21], [32, 21]], 3, T_PATH, true);                      // Pont des Eaux (x=27..29, y=20..22)
    drawPath(g, [[32, 21], [32, 28]], 2, T_PATH, false);                     // Allée du belvédère Est
    fillRect(g, 18, 18, 22, 22, T_PATH);                                     // Place de l'Écluse
    // Maçonneries monumentales posées après drawPath (≥ 2×2)
    fillRect(g, 1, 1, 4, 5, T_WALL);       // Prise d'Eau NO (intakeTower)
    fillRect(g, 34, 28, 38, 32, T_WALL);   // Château d'Eau Solaire SE (waterhouse)
    fillRect(g, 32, 13, 35, 15, T_WALL);   // Pile de l'Aqueduc Est
    fillRect(g, 18, 35, 22, 38, T_WALL);   // Bastion-Déversoir Sud
    fillRect(g, 17, 24, 18, 25, T_WALL); fillRect(g, 22, 24, 23, 25, T_WALL); // Arche du Bivouac (encadre x=19..21)
    fillRect(g, 10, 3, 11, 4, T_WALL);   fillRect(g, 15, 3, 16, 4, T_WALL);   // Arche du Cloître (encadre x=12..14)
    sealBorder(g);

    const passages = [];
    ensurePassage(g, passages, { id: "r_z2_to_z0", axis: "y", x: Z2_WS_TO_Z0.x, y: Z2_WS_TO_Z0.y, approachDx: 1, target: 0, dir: "prev", kind: "bridge", label: "🏛️ Portique Solaire", destX: Z0_E_TO_Z2.x - 2, destY: Z0_E_TO_Z2.y, destDir: "left" });
    ensurePassage(g, passages, { id: "r_z2_to_z1", axis: "y", x: Z2_WN_TO_Z1.x, y: Z2_WN_TO_Z1.y, approachDx: 1, target: 1, dir: "prev", kind: "bridge", label: "⚙️ Cour des Automates", destX: Z1_E_TO_Z2.x - 2, destY: Z1_E_TO_Z2.y, destDir: "left" });
    ensurePassage(g, passages, { id: "r_z2_to_z3", axis: "x", x: Z2_N_TO_Z3.x, y: Z2_N_TO_Z3.y, approachDy: 1, target: 3, dir: "next", kind: "bridge", label: "🌿 Cloître de Jade", destX: Z3_SE_TO_Z2.x, destY: Z3_SE_TO_Z2.y - 2, destDir: "up" });
    ensurePassage(g, passages, { id: "r_z2_to_z5", axis: "x", x: Z2_NE_TO_Z5.x, y: Z2_NE_TO_Z5.y, approachDy: 1, target: 5, dir: "next", kind: "stair_up", label: "🏛️ Remparts d'Ivoire", destX: Z5_SW_TO_Z2.x, destY: Z5_SW_TO_Z2.y - 2, destDir: "up" });

    const chests = [], pois = [], fences = [];
    placeChest(chests, 9, 7); placeChest(chests, 33, 5); placeChest(chests, 36, 21);
    placePoi(pois, 17, 17, "stele"); placePoi(pois, 31, 29, "shrine");
    for (let fx = 2; fx <= 9; fx++) fences.push({ x: fx, y: 25 });
    for (let fx = 2; fx <= 9; fx++) fences.push({ x: fx, y: 19 });
    for (let fx = 23; fx <= 26; fx++) fences.push({ x: fx, y: 29 });
    for (let fy = 17; fy <= 23; fy++) fences.push({ x: 15, y: fy });
    for (let fx = 30; fx <= 33; fx++) fences.push({ x: fx, y: 32 });

    return makeResult(2, g, 5, 28, {
      campSpot: { x: 20, y: 20 }, chestSpots: chests, poiSpots: pois,
      passages, patrolCount: 3, levelShift: 1, sectorProgress: 0.25, allowForgeShard: false,
      landmarks: {
        cliffHeights: [
          { x0: 1, y0: 1, x1: 4, y1: 5, h: 3 }, { x0: 34, y0: 28, x1: 38, y1: 32, h: 3 },
          { x0: 32, y0: 13, x1: 35, y1: 15, h: 2 }, { x0: 18, y0: 35, x1: 22, y1: 38, h: 2 }
        ],
        intakeTower: { x0: 1, y0: 1, x1: 4, y1: 5 },
        waterhouse: { x0: 34, y0: 28, x1: 38, y1: 32 },
        spillwayPiers: [
          { x0: 32, y0: 13, x1: 35, y1: 15, kind: "east" },
          { x0: 18, y0: 35, x1: 22, y1: 38, kind: "south" }
        ],
        aqueductArches: [
          {
            x0: 17, y0: 24, x1: 23, y1: 25,
            leftPier: { x0: 17, y0: 24, x1: 18, y1: 25 },
            rightPier: { x0: 22, y0: 24, x1: 23, y1: 25 },
            spanX0: 14, spanX1: 27,
            leftSource: { kind: "intake_pier", x0: 12, x1: 13 },
            rightOutfall: { x: 27, waterMarginPx: 2 },
            supportPiers: [],
            style: "main"
          },
          {
            x0: 10, y0: 3, x1: 16, y1: 4,
            leftPier: { x0: 10, y0: 3, x1: 11, y1: 4 },
            rightPier: { x0: 15, y0: 3, x1: 16, y1: 4 },
            spanX0: 5, spanX1: 19,
            leftSource: { kind: "tower_joint", x: 5 },
            rightOutfall: { x: 19, waterMarginPx: 6 },
            supportPiers: [{ x: 7, inWater: true }],
            style: "cloitre"
          }
        ],
        sluicePlaza: { x: 20, y: 20, r: 3.1 },
        stairs: [{ x0: 28, y0: 3, x1: 30, y1: 5, style: "ivory" }],
        bridges: [
          { x0: 11, y0: 27, x1: 14, y1: 29, orient: "h" },
          { x0: 11, y0: 13, x1: 14, y1: 15, orient: "h" },
          { x0: 15, y0: 10, x1: 17, y1: 12, orient: "v" },
          { x0: 19, y0: 5, x1: 22, y1: 7, orient: "h" },
          { x0: 23, y0: 10, x1: 25, y1: 12, orient: "v" },
          { x0: 27, y0: 20, x1: 29, y1: 22, orient: "h" }
        ],
        waterwheels: [
          { x: 7.5, y: 22.0, r: 1.45, speed: 0.72, dir: 1 },
          { x: 20.0, y: 11.0, r: 1.10, speed: 0.65, dir: -1 },
          { x: 29.0, y: 15.5, r: 1.35, speed: 0.70, dir: 1 }
        ],
        submergedGears: [
          { x: 12.5, y: 20.0, r: 1.30 },
          { x: 20.0, y: 32.0, r: 1.55 }
        ],
        cascades: [
          { x0: 2, x1: 3, y0: 6, y1: 7 },
          { x0: 20, x1: 21, y0: 8, y1: 9 },
          { x0: 33, x1: 34, y0: 16, y1: 17 },
          { x0: 35, x1: 37, y0: 33, y1: 34 }
        ],
        fences,
        pillars: [
          { x: 10, y: 26 }, { x: 10, y: 30 }, { x: 10, y: 12 }, { x: 10, y: 16 },
          { x: 26, y: 19 }, { x: 26, y: 23 }, { x: 30, y: 19 }, { x: 30, y: 23 },
          { x: 27, y: 4 },  { x: 31, y: 4 }
        ],
        brokenColumns: [{ x: 3, y: 34 }, { x: 3, y: 11 }, { x: 17, y: 1 }, { x: 34, y: 2 }],
        statues: [
          { x: 17, y: 19, kind: "solar_automaton" }, { x: 23, y: 19, kind: "solar_automaton" },
          { x: 27, y: 2, kind: "solar_automaton" },  { x: 31, y: 2, kind: "solar_automaton" }
        ],
        braziers: [
          { x: 18, y: 20 }, { x: 22, y: 20 }, { x: 18, y: 26 }, { x: 22, y: 26 },
          { x: 11, y: 2 },  { x: 15, y: 2 },  { x: 31, y: 26 }, { x: 34, y: 26 }
        ],
        lanterns: [
          { x: 9, y: 26 },  { x: 9, y: 12 },  { x: 15, y: 27 }, { x: 25, y: 27 },
          { x: 26, y: 4 },  { x: 32, y: 4 },  { x: 30, y: 25 }, { x: 18, y: 8 }
        ],
        banners: [
          { x: 4, y: 26, color: "sun" }, { x: 4, y: 18, color: "emerald" },
          { x: 16, y: 22, color: "emerald" }, { x: 24, y: 22, color: "sun" },
          { x: 25, y: 2, color: "sun" }, { x: 36, y: 25, color: "emerald" }
        ],
        trees: [
          { x: 2, y: 32 }, { x: 9, y: 34 }, { x: 2, y: 16 }, { x: 8, y: 11 },
          { x: 16, y: 28 }, { x: 26, y: 26 }, { x: 26, y: 15 }, { x: 8, y: 5 },
          { x: 24, y: 2 }, { x: 35, y: 8 }, { x: 37, y: 24 }, { x: 31, y: 31 }
        ],
        props: [
          { x: 7, y: 30, kind: "bench" },         { x: 8, y: 26, kind: "crate_ruin" },
          { x: 7, y: 16, kind: "gear_heap" },     { x: 18, y: 22, kind: "crate_ruin" },
          { x: 22, y: 22, kind: "clock_console" },{ x: 24, y: 28, kind: "clock_coil" },
          { x: 35, y: 24, kind: "fountain" },     { x: 37, y: 20, kind: "monolith" },
          { x: 26, y: 8, kind: "bench" },         { x: 17, y: 8, kind: "gear_heap" }
        ],
        signs: [{ x: 17, y: 22, text: "N : Cloître de Jade · NE : Remparts d'Ivoire · O : Portique & Cour" }]
      }
    });
  }

  /* === Z3 — CLOÎTRE DE JADE (40×40 — Grand Arc 5/11 Cité Solaire) === */
  function buildZ3() {
    const N = SIZES[3], g = createGrid(N, T_WALL), prot = [];
    // Espaces praticables : quadriportique, escalier Nord, seuils S/SE, couloirs O/E
    fillRect(g, 4, 6, 36, 35, T_FLOOR);
    fillRect(g, 16, 2, 24, 7, T_FLOOR);
    fillRect(g, 15, 34, 23, 38, T_FLOOR);
    fillRect(g, 29, 34, 35, 38, T_FLOOR);
    fillRect(g, 1, 18, 5, 22, T_FLOOR);
    fillRect(g, 35, 16, 38, 21, T_FLOOR);
    // Bassin miroir turquoise & îlot central du Gardien de Jade (11×9)
    fillRect(g, 8, 13, 32, 27, T_HAZARD);
    fillRect(g, 15, 16, 25, 24, T_FLOOR);
    // Massifs d'herbe émeraude de rencontre
    fillEllipse(g, 9, 32, 2.5, 1.8, T_GRASS);
    fillEllipse(g, 28, 30, 2.2, 1.6, T_GRASS);
    fillEllipse(g, 13, 8, 2.3, 1.6, T_GRASS);
    fillEllipse(g, 27, 8, 2.3, 1.6, T_GRASS);
    g[7][14] = T_FLOOR; g[7][26] = T_FLOOR; g[8][11] = T_FLOOR; g[8][12] = T_FLOOR; g[9][12] = T_FLOOR; g[8][29] = T_FLOOR; g[8][28] = T_FLOOR; g[9][28] = T_FLOOR;
    // Chaussées cérémonielles & 4 ponts droits cardinaux (zéro croisement)
    drawPath(g, [[19, 38], [19, 20]], 3, T_PATH, true);
    drawPath(g, [[20, 20], [20, 2]], 3, T_PATH, true);
    drawPath(g, [[1, 20], [20, 20]], 3, T_PATH, true);
    drawPath(g, [[20, 18], [38, 18]], 3, T_PATH, true);
    // Galerie périmétrique du quadriportique (strictement hors eau)
    drawPath(g, [[5, 33], [5, 11]], 2, T_PATH, false);
    drawPath(g, [[5, 33], [32, 33]], 2, T_PATH, false);
    drawPath(g, [[32, 38], [32, 33], [34, 33], [34, 11]], 2, T_PATH, false);
    drawPath(g, [[5, 11], [34, 11]], 2, T_PATH, false);
    // Sanctuaire central du Gardien & palier d'escalier Nord
    fillRect(g, 17, 17, 23, 23, T_PATH);
    fillRect(g, 19, 4, 21, 6, T_PATH);
    // Maçonneries monumentales posées après drawPath (≥ 2×2)
    fillRect(g, 5, 6, 9, 9, T_WALL);       // Pavillon de Jade NO
    fillRect(g, 31, 6, 35, 9, T_WALL);     // Pavillon des Carillons NE
    fillRect(g, 16, 29, 17, 30, T_WALL); fillRect(g, 21, 29, 22, 30, T_WALL); // Arche Sud (encadre x=18..20)
    fillRect(g, 17, 8, 18, 9, T_WALL);   fillRect(g, 22, 8, 23, 9, T_WALL);   // Arche Nord (encadre x=19..21)
    fillRect(g, 1, 14, 3, 17, T_WALL);   fillRect(g, 1, 23, 3, 26, T_WALL);   // Éperons des Cryptes Ouest
    fillRect(g, 37, 12, 38, 15, T_WALL); fillRect(g, 37, 22, 38, 25, T_WALL); // Contreforts Remparts Est
    fillRect(g, 24, 35, 28, 38, T_WALL);   // Bastion séparateur Sud (Z1 / Z2)
    // Protection des contours architecturaux avant lissage
    protectRect(prot, 5, 6, 9, 9);     protectRect(prot, 31, 6, 35, 9);
    protectRect(prot, 16, 29, 17, 30); protectRect(prot, 21, 29, 22, 30);
    protectRect(prot, 17, 8, 18, 9);   protectRect(prot, 22, 8, 23, 9);
    protectRect(prot, 1, 14, 5, 26);   protectRect(prot, 35, 12, 39, 25);
    protectRect(prot, 16, 1, 24, 6);   protectRect(prot, 15, 34, 23, 39);
    protectRect(prot, 24, 35, 28, 39); protectRect(prot, 29, 34, 35, 39);
    cleanCliffContours(g, prot); sealBorder(g);

    const passages = [];
    ensurePassage(g, passages, { id: "r_z3_to_z1", axis: "x", x: Z3_S_TO_Z1.x, y: Z3_S_TO_Z1.y, approachDy: -1, target: 1, dir: "prev", kind: "stair_down", label: "⚙️ Cour des Automates", destX: Z1_N_TO_Z3.x, destY: Z1_N_TO_Z3.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "r_z3_to_z2", axis: "x", x: Z3_SE_TO_Z2.x, y: Z3_SE_TO_Z2.y, approachDy: -1, target: 2, dir: "prev", kind: "bridge", label: "🌉 Aqueduc Solaire", destX: Z2_N_TO_Z3.x, destY: Z2_N_TO_Z3.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "r_z3_to_z4", axis: "y", x: Z3_W_TO_Z4.x, y: Z3_W_TO_Z4.y, approachDx: 1, target: 4, dir: "next", kind: "crypt_entry", label: "🗝️ Cryptes Englouties", destX: Z4_NE_TO_Z3.x - 2, destY: Z4_NE_TO_Z3.y, destDir: "left" });
    ensurePassage(g, passages, { id: "r_z3_to_z5", axis: "y", x: Z3_E_TO_Z5.x, y: Z3_E_TO_Z5.y, approachDx: -1, target: 5, dir: "next", kind: "path", label: "🏛️ Remparts d'Ivoire", destX: Z5_W_TO_Z3.x + 2, destY: Z5_W_TO_Z3.y, destDir: "right" });
    ensurePassage(g, passages, { id: "r_z3_to_z6", axis: "x", x: Z3_N_TO_Z6.x, y: Z3_N_TO_Z6.y, approachDy: 1, target: 6, dir: "next", kind: "stair_up", label: "🔩 Galerie des Engrenages", destX: Z6_S_TO_Z3.x, destY: Z6_S_TO_Z3.y - 2, destDir: "up" });

    const chests = [], pois = [], fences = [];
    placeChest(chests, 4, 34); placeChest(chests, 10, 7); placeChest(chests, 30, 7);
    placePoi(pois, 14, 31, "stele"); placePoi(pois, 25, 10, "shrine");
    for (let fx = 9; fx <= 15; fx++) fences.push({ x: fx, y: 28 });
    for (let fx = 23; fx <= 31; fx++) fences.push({ x: fx, y: 28 });
    for (let fy = 14; fy <= 17; fy++) fences.push({ x: 7, y: fy });
    for (let fy = 23; fy <= 26; fy++) fences.push({ x: 7, y: fy });
    for (let fy = 14; fy <= 15; fy++) fences.push({ x: 33, y: fy });
    for (let fy = 21; fy <= 26; fy++) fences.push({ x: 33, y: fy });

    return makeResult(3, g, 19, 35, {
      minibossSpot: { x: 20, y: 20 }, guardianChestSpot: { x: 23, y: 18 },
      chestSpots: chests, poiSpots: pois, passages, patrolCount: 4, levelShift: 2, sectorProgress: 0.36, allowForgeShard: false,
      landmarks: {
        cliffHeights: [
          { x0: 0, y0: 0, x1: 15, y1: 5, h: 3 }, { x0: 25, y0: 0, x1: 39, y1: 5, h: 3 },
          { x0: 1, y0: 14, x1: 3, y1: 17, h: 2 }, { x0: 1, y0: 23, x1: 3, y1: 26, h: 2 },
          { x0: 24, y0: 35, x1: 28, y1: 38, h: 2 }
        ],
        jadePavilion: { x0: 5, y0: 6, x1: 9, y1: 9 },
        bellPavilion: { x0: 31, y0: 6, x1: 35, y1: 9 },
        cloisterArches: [
          { x0: 16, y0: 29, x1: 22, y1: 30, leftPier: { x0: 16, y0: 29, x1: 17, y1: 30 }, rightPier: { x0: 21, y0: 29, x1: 22, y1: 30 }, style: "south" },
          { x0: 17, y0: 8, x1: 23, y1: 9, leftPier: { x0: 17, y0: 8, x1: 18, y1: 9 }, rightPier: { x0: 22, y0: 8, x1: 23, y1: 9 }, style: "north" }
        ],
        jadeSanctuary: { x: 20, y: 20, r: 3.7 },
        cloisterMedallions: [{ x: 19, y: 33, r: 1.5 }, { x: 20, y: 11, r: 1.5 }, { x: 34, y: 33, r: 1.3 }],
        lotusBasins: [
          { x: 11.0, y: 16.0, r: 1.15 }, { x: 10.5, y: 25.0, r: 1.1 },
          { x: 29.0, y: 15.0, r: 1.1 }, { x: 29.5, y: 24.5, r: 1.15 }
        ],
        poolSpouts: [{ x: 10, y: 13 }, { x: 13, y: 13 }, { x: 27, y: 13 }, { x: 30, y: 13 }],
        submergedGears: [],
        cryptEntries: [{ x: 1, y: 20, dir: "W", style: "solar_crypt" }],
        stairs: [{ x0: 19, y0: 4, x1: 21, y1: 6, style: "ivory" }],
        bridges: [
          { x0: 18, y0: 25, x1: 20, y1: 27, orient: "v" },
          { x0: 19, y0: 13, x1: 21, y1: 15, orient: "v" },
          { x0: 8, y0: 19, x1: 14, y1: 21, orient: "h" },
          { x0: 26, y0: 17, x1: 32, y1: 19, orient: "h" }
        ],
        fences,
        pillars: [
          { x: 16, y: 16 }, { x: 24, y: 16 }, { x: 16, y: 24 }, { x: 24, y: 24 },
          { x: 16, y: 10 }, { x: 24, y: 10 }, { x: 15, y: 30 }, { x: 23, y: 30 },
          { x: 4, y: 18 },  { x: 4, y: 22 },  { x: 36, y: 16 }, { x: 36, y: 20 }
        ],
        brokenColumns: [{ x: 7, y: 30 }, { x: 26, y: 29 }, { x: 12, y: 6 }, { x: 28, y: 6 }],
        statues: [
          { x: 16, y: 31, kind: "solar_automaton" }, { x: 22, y: 31, kind: "solar_automaton" },
          { x: 17, y: 6, kind: "solar_automaton" },  { x: 23, y: 6, kind: "solar_automaton" }
        ],
        braziers: [
          { x: 18, y: 17 }, { x: 22, y: 17 }, { x: 18, y: 23 }, { x: 22, y: 23 },
          { x: 18, y: 6 },  { x: 22, y: 6 },  { x: 17, y: 32 }, { x: 21, y: 32 }
        ],
        lanterns: [
          { x: 16, y: 35 }, { x: 22, y: 35 }, { x: 30, y: 35 }, { x: 34, y: 35 },
          { x: 37, y: 16 }, { x: 37, y: 20 }, { x: 7, y: 13 },  { x: 33, y: 13 }
        ],
        banners: [
          { x: 30, y: 37, color: "emerald" }, { x: 34, y: 37, color: "emerald" },
          { x: 16, y: 8, color: "sun" },      { x: 24, y: 8, color: "sun" },
          { x: 36, y: 14, color: "emerald" }, { x: 36, y: 22, color: "sun" },
          { x: 16, y: 37, color: "sun" },     { x: 22, y: 37, color: "sun" }
        ],
        trees: [
          { x: 4, y: 12 },  { x: 4, y: 15 },  { x: 4, y: 28 },  { x: 4, y: 31 },
          { x: 11, y: 30 }, { x: 31, y: 31 }, { x: 36, y: 12 }, { x: 36, y: 24 },
          { x: 36, y: 27 }, { x: 36, y: 31 }, { x: 14, y: 7 },  { x: 26, y: 7 }
        ],
        jadeUrns: [
          { x: 5, y: 10 },  { x: 12, y: 10 }, { x: 9, y: 10 },  { x: 10, y: 10 },
          { x: 30, y: 10 }, { x: 31, y: 10 }, { x: 28, y: 10 }, { x: 35, y: 10 },
          { x: 15, y: 32 }, { x: 23, y: 32 }, { x: 15, y: 22 }, { x: 25, y: 22 }
        ],
        props: [
          { x: 6, y: 10, kind: "tablet_stack" },  { x: 8, y: 10, kind: "bench" },
          { x: 32, y: 10, kind: "clock_console" },{ x: 34, y: 10, kind: "gear_heap" },
          { x: 12, y: 31, kind: "bench" },        { x: 25, y: 31, kind: "monolith" },
          { x: 11, y: 9, kind: "fountain" },      { x: 29, y: 9, kind: "fountain" },
          { x: 8, y: 29, kind: "crate_ruin" },    { x: 33, y: 29, kind: "bench" }
        ],
        signs: [{ x: 17, y: 35, text: "O : Cryptes · E : Remparts d'Ivoire · N : Engrenages · S : Cour & Aqueduc" }]
      }
    });
  }

  /* === Z4 — CRYPTES ENGLOUTIES (36×36 — Grand Arc 6/11 Cité Solaire) === */
  function buildZ4() {
    const g = createGrid(SIZES[4], T_WALL), prot = [];
    // Espaces excavés : Puits des Rouages N, parvis Chapelle NO & Écluse NE, grande salle hypostyle, tunnels E/NE
    fillRect(g, 15, 1, 21, 9, T_FLOOR);
    fillRect(g, 4, 7, 14, 10, T_FLOOR);
    fillRect(g, 22, 7, 31, 12, T_FLOOR);
    fillRect(g, 3, 10, 30, 32, T_FLOOR);
    fillRect(g, 30, 8, 34, 12, T_FLOOR);
    fillRect(g, 30, 22, 34, 26, T_FLOOR);
    // 3 citernes souterraines turquoise (≥ 7×7, aucun filet fin)
    fillRect(g, 6, 10, 12, 18, T_HAZARD);
    fillRect(g, 6, 22, 14, 28, T_HAZARD);
    fillRect(g, 23, 13, 30, 20, T_HAZARD);
    // Crypte souterraine : zéro herbe extérieure (T_GRASS)
    // Chaussées cérémonielles, Rotonde du Reliquaire & 3 ponts droits (zéro croisement)
    drawPath(g, [[18, 1], [18, 30]], 3, T_PATH, true);
    fillRect(g, 15, 15, 21, 21, T_PATH);
    drawPath(g, [[18, 10], [34, 10]], 3, T_PATH, false);
    drawPath(g, [[34, 24], [18, 24]], 3, T_PATH, false);
    drawPath(g, [[26, 24], [26, 10]], 3, T_PATH, true);
    drawPath(g, [[18, 14], [4, 14]], 3, T_PATH, true);
    drawPath(g, [[4, 14], [4, 8], [13, 8]], 2, T_PATH, false);
    drawPath(g, [[18, 20], [10, 20]], 2, T_PATH, false);
    drawPath(g, [[10, 20], [10, 30]], 3, T_PATH, true);
    drawPath(g, [[4, 14], [4, 30], [26, 30], [26, 24]], 2, T_PATH, false);
    fillRect(g, 17, 3, 19, 5, T_PATH);
    // Maçonneries monumentales posées après drawPath (≥ 2×2)
    fillRect(g, 5, 3, 9, 6, T_WALL);       // Chapelle du Reliquaire Solaire NO
    fillRect(g, 24, 3, 28, 6, T_WALL);     // Chambre de l'Écluse Souterraine NE
    fillRect(g, 15, 7, 16, 8, T_WALL);   fillRect(g, 20, 7, 21, 8, T_WALL);   // Piliers Arche Nord (x=17..19)
    fillRect(g, 31, 13, 35, 21, T_WALL);   // Contrefort rocheux Est
    // Protection des contours architecturaux avant lissage
    protectRect(prot, 15, 1, 21, 9);
    protectRect(prot, 5, 3, 9, 6);
    protectRect(prot, 24, 3, 28, 6);
    protectRect(prot, 15, 7, 16, 8);   protectRect(prot, 20, 7, 21, 8);
    protectRect(prot, 30, 8, 35, 26);
    cleanCliffContours(g, prot); sealBorder(g);

    const passages = [];
    ensurePassage(g, passages, { id: "r_z4_to_z1", axis: "y", x: Z4_E_TO_Z1.x, y: Z4_E_TO_Z1.y, approachDx: -1, target: 1, dir: "prev", kind: "crypt_exit", label: "⚙️ Cour des Automates", destX: Z1_W_TO_Z4.x + 2, destY: Z1_W_TO_Z4.y, destDir: "right" });
    ensurePassage(g, passages, { id: "r_z4_to_z3", axis: "y", x: Z4_NE_TO_Z3.x, y: Z4_NE_TO_Z3.y, approachDx: -1, target: 3, dir: "next", kind: "crypt_exit", label: "🌿 Cloître de Jade", destX: Z3_W_TO_Z4.x + 2, destY: Z3_W_TO_Z4.y, destDir: "right" });
    ensurePassage(g, passages, { id: "r_z4_to_z6", axis: "x", x: Z4_N_TO_Z6.x, y: Z4_N_TO_Z6.y, approachDy: 1, target: 6, dir: "next", kind: "stair_up", label: "🔩 Galerie des Engrenages", destX: Z6_SW_TO_Z4.x, destY: Z6_SW_TO_Z4.y - 2, destDir: "up" });

    const chests = [], pois = [], fences = [];
    placeChest(chests, 7, 8); placeChest(chests, 4, 31); placeChest(chests, 29, 31);
    placePoi(pois, 16, 16, "stele"); placePoi(pois, 26, 8, "shrine");
    // Balustrades calcaire & laiton le long des berges des citernes (sans couper aucune allée ni pilier)
    for (let fx = 7; fx <= 8; fx++) fences.push({ x: fx, y: 21 });
    for (let fx = 23; fx <= 24; fx++) { fences.push({ x: fx, y: 12 }); fences.push({ x: fx, y: 21 }); }
    for (let fx = 28; fx <= 29; fx++) fences.push({ x: fx, y: 12 });
    for (let fx = 28; fx <= 29; fx++) fences.push({ x: fx, y: 21 });

    return makeResult(4, g, 31, 24, {
      chestSpots: chests, poiSpots: pois, passages, patrolCount: 3, levelShift: 2, sectorProgress: 0.44, allowForgeShard: false,
      landmarks: {
        cliffHeights: [
          { x0: 0, y0: 0, x1: 35, y1: 2, h: 3 }, { x0: 0, y0: 33, x1: 35, y1: 35, h: 2 },
          { x0: 15, y0: 7, x1: 16, y1: 8, h: 2 }, { x0: 20, y0: 7, x1: 21, y1: 8, h: 2 },
          { x0: 31, y0: 13, x1: 35, y1: 21, h: 3 }
        ],
        reliquaryChapel: { x0: 5, y0: 3, x1: 9, y1: 6 },
        sluiceChamber: { x0: 24, y0: 3, x1: 28, y1: 6 },
        cryptArches: [
          { x0: 15, y0: 7, x1: 21, y1: 8, leftPier: { x0: 15, y0: 7, x1: 16, y1: 8 }, rightPier: { x0: 20, y0: 7, x1: 21, y1: 8 }, style: "north" }
        ],
        rotundaSeal: { x: 18, y: 18, r: 3.4 },
        cryptSpouts: [
          { x: 8, y: 10 }, { x: 11, y: 10 },
          { x: 7, y: 22 }, { x: 13, y: 22 },
          { x: 24, y: 13 }, { x: 29, y: 13 }
        ],
        submergedGears: [
          { x: 9.0, y: 11.0, r: 1.05 }, { x: 7.0, y: 25.5, r: 1.05 },
          { x: 13.0, y: 25.5, r: 1.05 }, { x: 29.0, y: 17.0, r: 1.05 }
        ],
        sarcophagi: [
          { x: 14, y: 16, orient: "v" }, { x: 22, y: 16, orient: "v" },
          { x: 13, y: 18, orient: "v" }, { x: 22, y: 19, orient: "v" },
          { x: 22, y: 28, orient: "h" }, { x: 24, y: 28, orient: "h" }
        ],
        oculi: [
          { x: 18, y: 18, r: 3.6 }, { x: 7, y: 8.5, r: 2.3 },
          { x: 26, y: 10.5, r: 2.3 }, { x: 18, y: 4.5, r: 2.1 }
        ],
        cryptEntries: [
          { x: 34, y: 24, dir: "E", style: "solar_crypt_out" },
          { x: 34, y: 10, dir: "E", style: "solar_crypt_out" },
          { x: 18, y: 1, dir: "N", style: "solar_stair_up" }
        ],
        stairs: [{ x0: 17, y0: 3, x1: 19, y1: 5, style: "ivory" }],
        bridges: [
          { x0: 6, y0: 13, x1: 12, y1: 15, orient: "h" },
          { x0: 9, y0: 22, x1: 11, y1: 28, orient: "v" },
          { x0: 25, y0: 13, x1: 27, y1: 20, orient: "v" }
        ],
        fences,
        pillars: [
          { x: 15, y: 12 }, { x: 21, y: 12 }, { x: 15, y: 22 }, { x: 21, y: 22 },
          { x: 15, y: 3 },  { x: 21, y: 3 },  { x: 30, y: 8 },  { x: 30, y: 12 },
          { x: 30, y: 22 }, { x: 30, y: 26 }
        ],
        brokenColumns: [{ x: 3, y: 11 }, { x: 3, y: 26 }, { x: 22, y: 32 }, { x: 30, y: 32 }],
        statues: [
          { x: 15, y: 5, kind: "solar_automaton" }, { x: 21, y: 5, kind: "solar_automaton" },
          { x: 16, y: 28, kind: "solar_automaton" }, { x: 20, y: 28, kind: "solar_automaton" }
        ],
        braziers: [
          { x: 16, y: 14 }, { x: 20, y: 14 }, { x: 16, y: 21 }, { x: 20, y: 21 },
          { x: 16, y: 4 },  { x: 20, y: 4 },  { x: 24, y: 8 },  { x: 28, y: 8 }
        ],
        lanterns: [
          { x: 6, y: 7 },   { x: 8, y: 7 },   { x: 32, y: 12 }, { x: 32, y: 22 },
          { x: 13, y: 12 }, { x: 25, y: 29 }, { x: 8, y: 29 },  { x: 12, y: 29 }
        ],
        banners: [
          { x: 15, y: 9, color: "sun" },      { x: 21, y: 9, color: "sun" },
          { x: 16, y: 32, color: "emerald" }, { x: 20, y: 32, color: "emerald" },
          { x: 32, y: 8, color: "emerald" },  { x: 32, y: 26, color: "sun" }
        ],
        props: [
          { x: 10, y: 7, kind: "tablet_stack" },  { x: 13, y: 10, kind: "bench" },
          { x: 22, y: 7, kind: "clock_console" }, { x: 29, y: 7, kind: "clock_coil" },
          { x: 24, y: 26, kind: "gear_heap" },    { x: 14, y: 29, kind: "monolith" },
          { x: 6, y: 29, kind: "crate_ruin" },    { x: 28, y: 26, kind: "bench" }
        ],
        signs: [{ x: 22, y: 26, text: "N : Engrenages · NE : Cloître · E : Cour des Automates" }]
      }
    });
  }

  /* === STUBS MARCHABLES Z5..Z10 (remplacés par biome_ruines_ext.js en v77b) === */
  function buildZ5() {
    const N = SIZES[5], g = createGrid(N, T_WALL), passages = [];
    fillRect(g, 2, 2, N - 3, N - 3, T_FLOOR); fillRect(g, 24, 14, 32, 24, T_HAZARD);
    drawPath(g, [[11, 36], [11, 20], [1, 20]], 3, T_PATH, true);
    drawPath(g, [[11, 20], [20, 20], [20, 1]], 3, T_PATH, true);
    sealBorder(g);
    ensurePassage(g, passages, { id: "r_z5_to_z2", axis: "x", x: Z5_SW_TO_Z2.x, y: Z5_SW_TO_Z2.y, approachDy: -1, target: 2, dir: "prev", kind: "stair_down", label: "🌉 Aqueduc Solaire", destX: Z2_NE_TO_Z5.x, destY: Z2_NE_TO_Z5.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "r_z5_to_z3", axis: "y", x: Z5_W_TO_Z3.x, y: Z5_W_TO_Z3.y, approachDx: 1, target: 3, dir: "prev", kind: "path", label: "🌿 Cloître de Jade", destX: Z3_E_TO_Z5.x - 2, destY: Z3_E_TO_Z5.y, destDir: "left" });
    ensurePassage(g, passages, { id: "r_z5_to_z7", axis: "x", x: Z5_N_TO_Z7.x, y: Z5_N_TO_Z7.y, approachDy: 1, target: 7, dir: "next", kind: "path", label: "🏰 Parvis de la Citadelle", destX: Z7_S_TO_Z5.x, destY: Z7_S_TO_Z5.y - 2, destDir: "up" });
    return makeResult(5, g, 11, 33, { chestSpots: [{ x: 6, y: 8 }, { x: 32, y: 30 }], poiSpots: [{ x: 16, y: 12, type: "stele" }], passages, patrolCount: 3, levelShift: 3, sectorProgress: 0.54, landmarks: { stub: true } });
  }
  function buildZ6() {
    const N = SIZES[6], g = createGrid(N, T_WALL), passages = [];
    fillRect(g, 2, 2, N - 3, N - 3, T_FLOOR);
    drawPath(g, [[9, 36], [9, 19], [19, 19], [19, 1]], 3, T_PATH, true);
    drawPath(g, [[22, 36], [22, 19], [36, 19]], 3, T_PATH, true);
    sealBorder(g);
    ensurePassage(g, passages, { id: "r_z6_to_z4", axis: "x", x: Z6_SW_TO_Z4.x, y: Z6_SW_TO_Z4.y, approachDy: -1, target: 4, dir: "prev", kind: "stair_down", label: "🗝️ Cryptes Englouties", destX: Z4_N_TO_Z6.x, destY: Z4_N_TO_Z6.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "r_z6_to_z3", axis: "x", x: Z6_S_TO_Z3.x, y: Z6_S_TO_Z3.y, approachDy: -1, target: 3, dir: "prev", kind: "stair_down", label: "🌿 Cloître de Jade", destX: Z3_N_TO_Z6.x, destY: Z3_N_TO_Z6.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "r_z6_to_z7", axis: "y", x: Z6_E_TO_Z7.x, y: Z6_E_TO_Z7.y, approachDx: -1, target: 7, dir: "next", kind: "path", label: "🏰 Parvis de la Citadelle", destX: Z7_W_TO_Z6.x + 2, destY: Z7_W_TO_Z6.y, destDir: "right" });
    ensurePassage(g, passages, { id: "r_z6_to_z8", axis: "x", x: Z6_N_TO_Z8.x, y: Z6_N_TO_Z8.y, approachDy: 1, target: 8, dir: "next", kind: "path", label: "👑 Antichambre du Souverain", destX: Z8_SW_TO_Z6.x, destY: Z8_SW_TO_Z6.y - 2, destDir: "up" });
    return makeResult(6, g, 22, 33, { chestSpots: [{ x: 6, y: 12 }, { x: 32, y: 10 }], poiSpots: [{ x: 24, y: 12, type: "shrine" }], passages, patrolCount: 3, levelShift: 3, sectorProgress: 0.65, allowForgeShard: true, landmarks: { stub: true } });
  }
  function buildZ7() {
    const N = SIZES[7], g = createGrid(N, T_WALL), passages = [];
    fillRect(g, 2, 2, N - 3, N - 3, T_FLOOR); fillRect(g, 8, 8, 29, 29, T_HAZARD); fillRect(g, 11, 11, 26, 26, T_FLOOR);
    drawPath(g, [[20, 36], [20, 19], [1, 19]], 3, T_PATH, true);
    drawPath(g, [[19, 19], [19, 1]], 3, T_PATH, true);
    sealBorder(g);
    ensurePassage(g, passages, { id: "r_z7_to_z5", axis: "x", x: Z7_S_TO_Z5.x, y: Z7_S_TO_Z5.y, approachDy: -1, target: 5, dir: "prev", kind: "path", label: "🏛️ Remparts d'Ivoire", destX: Z5_N_TO_Z7.x, destY: Z5_N_TO_Z7.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "r_z7_to_z6", axis: "y", x: Z7_W_TO_Z6.x, y: Z7_W_TO_Z6.y, approachDx: 1, target: 6, dir: "prev", kind: "path", label: "🔩 Galerie des Engrenages", destX: Z6_E_TO_Z7.x - 2, destY: Z6_E_TO_Z7.y, destDir: "left" });
    ensurePassage(g, passages, { id: "r_z7_to_z8", axis: "x", x: Z7_N_TO_Z8.x, y: Z7_N_TO_Z8.y, approachDy: 1, target: 8, dir: "next", kind: "path", label: "👑 Antichambre du Souverain", destX: Z8_S_TO_Z7.x, destY: Z8_S_TO_Z7.y - 2, destDir: "up" });
    return makeResult(7, g, 20, 33, { campSpot: { x: 14, y: 24 }, chestSpots: [{ x: 14, y: 14 }, { x: 24, y: 14 }], poiSpots: [{ x: 19, y: 16, type: "shrine" }], passages, patrolCount: 3, levelShift: 4, sectorProgress: 0.76, allowForgeShard: true, landmarks: { stub: true } });
  }
  function buildZ8() {
    const N = SIZES[8], g = createGrid(N, T_WALL), passages = [];
    fillRect(g, 2, 2, N - 3, N - 3, T_FLOOR);
    drawPath(g, [[10, 34], [10, 22], [18, 22], [18, 1]], 3, T_PATH, true);
    drawPath(g, [[24, 34], [24, 22], [18, 22]], 3, T_PATH, true);
    sealBorder(g);
    ensurePassage(g, passages, { id: "r_z8_to_z6", axis: "x", x: Z8_SW_TO_Z6.x, y: Z8_SW_TO_Z6.y, approachDy: -1, target: 6, dir: "prev", kind: "path", label: "🔩 Galerie des Engrenages", destX: Z6_N_TO_Z8.x, destY: Z6_N_TO_Z8.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "r_z8_to_z7", axis: "x", x: Z8_S_TO_Z7.x, y: Z8_S_TO_Z7.y, approachDy: -1, target: 7, dir: "prev", kind: "path", label: "🏰 Parvis de la Citadelle", destX: Z7_N_TO_Z8.x, destY: Z7_N_TO_Z8.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "r_z8_to_z10", axis: "x", x: Z8_N_TO_Z10.x, y: Z8_N_TO_Z10.y, approachDy: 1, target: 10, dir: "next", kind: "boss_gate", label: "⚔️ Salle du Souverain Déchu", destX: Z10_S_TO_Z8.x, destY: Z10_S_TO_Z8.y - 2, destDir: "up" });
    return makeResult(8, g, 18, 30, { chestSpots: [{ x: 6, y: 12 }, { x: 29, y: 12 }], poiSpots: [{ x: 18, y: 12, type: "shrine" }], passages, patrolCount: 3, levelShift: 4, sectorProgress: 0.88, allowForgeShard: true, landmarks: { stub: true } });
  }
  function buildZ9() {
    const g = createGrid(SIZES[9], T_WALL), passages = [];
    fillRect(g, 2, 3, 19, 19, T_FLOOR); fillRect(g, 9, 6, 11, 19, T_PATH); sealBorder(g);
    ensurePassage(g, passages, { id: "r_z9_to_z1", axis: "x", x: Z9_EXIT.x, y: Z9_EXIT.y, approachDy: -1, width: 2, target: 1, dir: "prev", kind: "door_exit", label: "⚙️ Cour des Automates", destX: Z1_ARCHIVES.x, destY: Z1_ARCHIVES.y + 2, destDir: "down" });
    return makeResult(9, g, 10, 17, {
      chestSpots: [{ x: 4, y: 6 }, { x: 17, y: 6 }], poiSpots: [{ x: 10, y: 8, type: "stele" }],
      passages, patrolCount: 0, levelShift: 1, sectorProgress: 0.20,
      landmarks: { stub: true, room: { x0: 2, y0: 3, x1: 19, y1: 19 },
        npcSpots: [
          { id: "archiviste_solene", name: "Archiviste Solène", role: "scholar", x: 7, y: 9, dir: "down" },
          { id: "mecanicien_orin", name: "Mécanicien Orin", role: "mechanic", x: 15, y: 11, dir: "left" }
        ] }
    });
  }
  function buildZ10() {
    const N = SIZES[10], g = createGrid(N, T_WALL), passages = [];
    fillRect(g, 2, 2, N - 3, N - 3, T_HAZARD); fillEllipse(g, 15.5, 14, 9.5, 9.0, T_FLOOR);
    fillRect(g, 13, 21, 18, 30, T_PATH); fillEllipse(g, 15.5, 13.5, 4.0, 3.8, T_PATH); sealBorder(g);
    ensurePassage(g, passages, { id: "r_z10_to_z8", axis: "x", x: Z10_S_TO_Z8.x, y: Z10_S_TO_Z8.y, approachDy: -1, target: 8, dir: "prev", kind: "boss_gate", label: "👑 Antichambre du Souverain", destX: Z8_N_TO_Z10.x, destY: Z8_N_TO_Z10.y + 2, destDir: "down" });
    return makeResult(10, g, 15, 27, { hasBoss: true, bossX: 15, bossY: 13, chestSpots: [{ x: 8, y: 13 }, { x: 23, y: 13 }], poiSpots: [{ x: 11, y: 18, type: "stele" }], passages, patrolCount: 0, levelShift: 5, sectorProgress: 1.0, allowForgeShard: true, landmarks: { stub: true, altarSpot: { x: 15, y: 13 } } });
  }

  const BUILDERS = [buildZ0, buildZ1, buildZ2, buildZ3, buildZ4, buildZ5, buildZ6, buildZ7, buildZ8, buildZ9, buildZ10];
  const findSubzoneAt = (areaIndex, x, y) => {
    const list = SUBZONES[areaIndex | 0] || SUBZONES[0];
    return list.find(sz => x >= sz.bounds.x0 && x <= sz.bounds.x1 && y >= sz.bounds.y0 && y <= sz.bounds.y1) || list[list.length - 1] || null;
  };
  const buildArea = areaIndex => (BUILDERS[areaIndex | 0] || BUILDERS[0])();

  window._WE._ruinesBuildHelpers = Object.assign({
    BUILDERS, SUBZONES, SIZES, RUINES_AREAS,
    createGrid, inB, setT, fillRect, drawCircle, fillEllipse,
    drawThickLine, drawPath, sealBorder, cleanCliffContours, cleanHazardSpecks,
    protectRect, ensurePassage, placeChest, placePoi, ensureReachable, makeResult
  }, COORDS);

  window._WE.CONNECTED_BIOMES.ruines = Object.assign({
    zoneId: "ruines", areas: RUINES_AREAS, buildArea, findSubzoneAt
  }, COORDS);
})();
