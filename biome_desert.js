/* ============================================================================
   BIOME 4 — DÉSERT DES MIRAGES (9 ZONES CONNECTÉES EST→OUEST — v75ad Grotte Cataracte Z8)
     Z0 Porte des Dunes          (44×44, arrivée & bivouac SE, crête centrale, chott en croissant NO, sorties O→Z1, N→Z3),
     Z1 Oasis des Palmiers       (34×34, à gauche de Z0, lagune en croissant Sud, Relais NO→Z7, sorties E→Z0, N→Z4, O→Z5),
     Z2 Caverne des Sables       (28×28, galerie souterraine en S sous la Mesa NE de Z3, ruisseau & Caveau de l'Ambre),
     Z3 Grand Erg des Colonnes   (44×44, grande falaise Nord irrégulière avec grotte→Z2 imbriquée, colonnade en L SO, sorties S→Z0, O→Z4),
     Z4 Canyon des Mirages       (34×34, falaise Nord continue & grande cataracte unique 7 cases, bassin & îlot, sorties E→Z3, S→Z1, O→Z5),
     Z5 Vallée des Rois Ensevelis(36×36, traversée E→O entre deux canaux sacrés, bivouac Ouest, sorties EN→Z4, ES→Z1, O→Z6),
     Z6 Temple Solaire           (26×26, entrée Est, chaussée vers la gauche, enceinte Ouest & Boss Sand_Tiger en 5,13),
     Z7 Relais Caravanier        (22×22, annexe intérieure en adobe reliée à la double porte NO de Z1).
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
  const Z4_SIZE = 34;
  const Z5_SIZE = 36;
  const Z6_SIZE = 26;
  const Z7_SIZE = 22;
  const Z8_SIZE = 26;
  const Z9_SIZE = 32;

  // Pivots bidirectionnels : 3-cases centrés (inter-zones) & 2-cases (portes/grottes)
  const Z0_WEST_TO_Z1   = { x: 1,  y: 24 }; // (1, 23..25) -> Z1 Est
  const Z0_NORTH_TO_Z3  = { x: 24, y: 1  }; // (23..25, 1) -> Z3 Sud

  const Z1_EAST_TO_Z0   = { x: 32, y: 22 }; // (32, 21..23) -> Z0 Ouest
  const Z1_NORTH_TO_Z4  = { x: 20, y: 1  }; // (19..21, 1)  -> Z4 Sud
  const Z1_WEST_TO_Z5   = { x: 1,  y: 20 }; // (1, 19..21)  -> Z5 Est-Sud
  const Z1_RELAY_DOOR   = { x: 8,  y: 9  }; // Double porte NO (8..9, 9) -> Z7

  const Z2_SOUTH_TO_Z3  = { x: 7,  y: 25 }; // Sortie SO (7..8, 25) -> Z3 Mesa NE
  const Z2_WEST_TO_Z9   = { x: 1,  y: 10 }; // Tunnel Ouest (1, 10..11) -> Z9 Est

  const Z3_SOUTH_TO_Z0  = { x: 24, y: 42 }; // (23..25, 42) -> Z0 Nord
  const Z3_WEST_TO_Z4   = { x: 1,  y: 18 }; // (1, 17..19)  -> Z4 Est
  const Z3_CAVERN_TO_Z2 = { x: 32, y: 10 }; // Bouche Mesa NE (32..33, 10) -> Z2

  const Z4_EAST_TO_Z3   = { x: 32, y: 20 }; // (32, 19..21) -> Z3 Ouest
  const Z4_SOUTH_TO_Z1  = { x: 22, y: 32 }; // (21..23, 32) -> Z1 Nord
  const Z4_WEST_TO_Z5   = { x: 1,  y: 18 }; // (1, 17..19)  -> Z5 Est-Nord
  const Z4_CAVERN_TO_Z8 = { x: 26, y: 10 }; // Bouche Falaise NE à droite de la cascade (26..27, 10) -> Z8

  const Z5_EN_TO_Z4     = { x: 34, y: 10 }; // (34, 9..11)  -> Z4 Ouest
  const Z5_ES_TO_Z1     = { x: 34, y: 25 }; // (34, 24..26) -> Z1 Ouest
  const Z5_WEST_TO_Z6   = { x: 1,  y: 18 }; // (1, 17..19)  -> Z6 Est

  const Z6_EAST_TO_Z5   = { x: 24, y: 13 }; // (24, 12..14) -> Z5 Ouest

  const Z7_EXIT         = { x: 10, y: 19 }; // Double sortie (10..11, 19) -> Z1 Parvis Relais
  const Z8_SOUTH_TO_Z4  = { x: 12, y: 23 }; // Sortie Sud (12..13, 23) -> Z4 Falaise NE (droite cascade)
  const Z8_EAST_TO_Z9   = { x: 24, y: 19 }; // Tunnel Est (24, 19..20) -> Z9 Ouest

  const Z9_WEST_TO_Z8   = { x: 1,  y: 15 }; // Tunnel Ouest (1, 15..16) -> Z8 Est
  const Z9_EAST_TO_Z2   = { x: 30, y: 15 }; // Tunnel Est (30, 15..16) -> Z2 Ouest

  // Profil irrégulier de la grande falaise Nord du Grand Erg Z3 (44 colonnes, 0..43)
  // Uniquement des décrochements >= 2 cases pour des raccords de paroi 2.5D 100 % propres
  // La bouche de la Caverne des Sables (32..33, 10) s'imbrique dans le grand massif NE (25..36, yBot=10)
  const ERG_NORTH_CLIFF_Y = [
    10, 10, 10, 10, 10, 10,           // 0..5   : promontoire rocheux Nord-Ouest
    8,  8,  8,  8,  8,  8,  8,        // 6..12  : crique Nord-Ouest (source & coffre)
    10, 10, 10, 10, 10,               // 13..17 : éperon gréseux intermédiaire
    7,  7,  7,  7,  7,  7,  7,        // 18..24 : renfoncement central profond
    10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, // 25..36 : grand massif de la Caverne (bouche 32..33, 10)
    8,  8,  8,                        // 37..39 : alcôve Est au pied de la falaise (coffre 38,9)
    10, 10, 10, 10                    // 40..43 : contrefort Nord-Est fermant la bordure
  ];

  function getErgNorthCliffBottom(c) {
    if (c < 0) return ERG_NORTH_CLIFF_Y[0];
    if (c >= ERG_NORTH_CLIFF_Y.length) return ERG_NORTH_CLIFF_Y[ERG_NORTH_CLIFF_Y.length - 1];
    return ERG_NORTH_CLIFF_Y[c];
  }

  function isErgNorthCliff(r, c) {
    if (r < 0 || c < 0 || c >= ERG_NORTH_CLIFF_Y.length) return false;
    return r <= ERG_NORTH_CLIFF_Y[c];
  }

  // Profil irrégulier de la grande falaise Nord du Canyon des Mirages Z4 (34 colonnes, 0..33)
  // Sauts >= 2 cases uniquement : Cataracte (14..20, yBot=10) & Grotte Z8 (26..27, 10) sur un massif continu
  const CANYON_NORTH_CLIFF_Y = [
    10, 10, 10, 10,                   // 0..3   : promontoire Nord-Ouest fermant la bordure gauche
    8,  8,  8,  8,  8,  8,            // 4..9   : crique Nord-Ouest dégagée (coffre 5,12)
    10, 10, 10, 10, 10, 10, 10, 10, 10, 10, // 10..19 : massif Ouest & Grande Cataracte (14..20)
    10, 10, 10, 10, 10, 10, 10, 10, 10, 10, // 20..29 : continuité vers la Grotte Z8 (26..27, 10) & coffre 29,12
    12, 12, 12, 12                    // 30..33 : contrefort Nord-Est fermant la bordure droite au-dessus de l'oued
  ];

  function getCanyonNorthCliffBottom(c) {
    if (c < 0) return CANYON_NORTH_CLIFF_Y[0];
    if (c >= CANYON_NORTH_CLIFF_Y.length) return CANYON_NORTH_CLIFF_Y[CANYON_NORTH_CLIFF_Y.length - 1];
    return CANYON_NORTH_CLIFF_Y[c];
  }

  function isCanyonNorthCliff(r, c) {
    if (r < 0 || c < 0 || c >= CANYON_NORTH_CLIFF_Y.length) return false;
    return r <= CANYON_NORTH_CLIFF_Y[c];
  }

  // Reliefs tabulaires & falaises de grès continus
  const AREA_ROCKY_RECTS = {
    desert_porte: [
      [19, 18, 27, 24], // Grande crête tabulaire centrale séparant le défilé Est et le chott NO
      [32, 8,  39, 13]  // Éperon gréseux Nord-Est
    ],
    desert_erg: [
      [20, 20, 26, 24], // Mesa tabulaire centrale du Grand Erg
      [33, 27, 38, 31]  // Mesa tabulaire Sud-Est du Grand Erg
    ],
    desert_canyon: [
      [3,  25, 8,  30]  // Mesa rocheuse Sud-Ouest du canyon sec (Falaise Nord gérée par CANYON_NORTH_CLIFF_Y)
    ],
    desert_vallee: [
      [4,  4,  10, 8],  // Falaise royale Nord-Ouest
      [4,  27, 10, 31]  // Falaise royale Sud-Ouest encadrant la sortie vers le Temple
    ]
  };

  function isAreaRockyWall(themeHint, r, c) {
    if (themeHint === "desert_erg" && isErgNorthCliff(r, c)) return true;
    if (themeHint === "desert_canyon" && isCanyonNorthCliff(r, c)) return true;
    const rects = AREA_ROCKY_RECTS[themeHint || "desert_porte"];
    if (!rects) return false;
    for (let i = 0; i < rects.length; i++) {
      const b = rects[i];
      if (c >= b[0] && r >= b[1] && c <= b[2] && r <= b[3]) return true;
    }
    return false;
  }

  function isCavernEntranceTile(r, c, themeHint) {
    if (themeHint === "desert_canyon") return r >= 9 && r <= 10 && c >= 25 && c <= 28;
    if (themeHint && themeHint !== "desert_erg") return false;
    return r >= 9 && r <= 10 && c >= 31 && c <= 34;
  }

  const DESERT_AREAS = [
    {
      id: "desert_porte",
      name: "Porte des Dunes",
      role: "overworld",
      kind: "piste",
      icon: "🏜️",
      hasBoss: false,
      isAnnex: false,
      sub: "Bivouac caravanier Sud-Est, crête rocheuse, chott en croissant NO, accès Oasis (O) et Grand Erg (N)",
      hint: "Prenez à gauche vers l'Oasis des Palmiers (O) ou montez le défilé Nord vers le Grand Erg (N)."
    },
    {
      id: "desert_oasis",
      name: "Oasis des Palmiers",
      role: "overworld",
      kind: "oasis",
      icon: "🌴",
      hasBoss: false,
      isAnnex: false,
      sub: "Lagune en croissant au Sud, Relais Caravanier au Nord-Ouest et pistes vers l'Ouest et le Nord",
      hint: "Visitez le Relais Caravanier (NO), montez vers le Canyon (N) ou filez à gauche vers la Vallée des Rois (O)."
    },
    {
      id: "desert_caverne",
      name: "Caverne des Sables",
      role: "annex",
      kind: "galerie",
      icon: "🕳️",
      hasBoss: false,
      isAnnex: true,
      sub: "Galerie souterraine en S sous la Mesa de l'Erg, cours d'eau infiltré et Caveau de l'Ambre",
      hint: "Remontez la galerie jusqu'au Caveau de l'Ambre ou empruntez le tunnel Ouest vers la Grotte du Lac Souterrain."
    },
    {
      id: "desert_erg",
      name: "Grand Erg des Colonnes",
      role: "overworld",
      kind: "dunes",
      icon: "🏛️",
      hasBoss: false,
      isAnnex: false,
      sub: "Mer de dunes, colonnade engloutie au Sud-Ouest, Mesa de la Caverne au Nord-Est et passe Ouest",
      hint: "Explorez la Caverne sous la Mesa (NE), la colonnade (SO) ou prenez à gauche vers le Canyon (O)."
    },
    {
      id: "desert_canyon",
      name: "Canyon des Mirages",
      role: "overworld",
      kind: "ravine",
      icon: "💧",
      hasBoss: false,
      isAnnex: false,
      sub: "Grande cataracte centrale de grès rouge, grotte dans la falaise à droite de la cascade et corniche Ouest",
      hint: "Explorez la Grotte à droite de la cascade (NE), l'îlot central ou filez à gauche vers la Vallée des Rois (O)."
    },
    {
      id: "desert_vallee",
      name: "Vallée des Rois Ensevelis",
      role: "overworld",
      kind: "necropole",
      icon: "⚱️",
      hasBoss: false,
      isAnnex: false,
      sub: "Voie royale Est→Ouest bordée de deux canaux sacrés, bivouac avancé et seuil Ouest du Temple",
      hint: "Traversez l'allée des obélisques vers la gauche, reposez-vous au bivouac puis entrez au Temple Solaire (O)."
    },
    {
      id: "desert_temple",
      name: "Temple Solaire",
      role: "boss",
      kind: "sanctuaire",
      icon: "☀️",
      hasBoss: true,
      isAnnex: false,
      sub: "Sanctuaire hypostyle occidental ceint d'eaux sacrées où règne le Tigre des Sables",
      hint: "Franchissez la chaussée vers la gauche et pénétrez par le portail Est pour défier le Boss."
    },
    {
      id: "desert_relais",
      name: "Relais Caravanier",
      role: "annex",
      kind: "cabane",
      icon: "🏺",
      hasBoss: false,
      isAnnex: true,
      sub: "Halte fraîche des marchands nomades, tapis tissés, jarres et cartes anciennes",
      hint: "Fouillez les réserves du relais puis empruntez la double porte Sud pour regagner l'Oasis."
    },
    {
      id: "desert_grotte_cataracte",
      name: "Grotte de la Cataracte",
      role: "annex",
      kind: "galerie",
      icon: "💎",
      hasBoss: false,
      isAnnex: true,
      sub: "Caverne creusée dans la falaise à droite de la cascade, vasque souterraine et sanctuaire de cristal",
      hint: "Traversez la vasque vers le Sanctuaire de Cristal ou prenez le tunnel Est vers la Grotte du Lac Souterrain."
    },
    {
      id: "desert_lac_souterrain",
      name: "Grotte du Lac Souterrain",
      role: "annex",
      kind: "galerie",
      icon: "🌊",
      hasBoss: false,
      isAnnex: true,
      sub: "Vaste lac souterrain traversé par un chemin central reliant la Caverne des Sables (E) et la Grotte de la Cataracte (O)",
      hint: "Suivez le chemin central au milieu du lac souterrain pour relier la Caverne des Sables (E) à la Grotte de la Cataracte (O)."
    }
  ];

  // Sous-zones (bannière HUD & variation de niveau)
  const Z0_SUBZONES = [
    { id: "camp_dunes",    name: "Halte Sud-Est",       icon: "⛺", lvOffset: 0, bounds: { x0: 27, y0: 28, x1: 42, y1: 42 } },
    { id: "piste_ouest",   name: "Sentier du Couchant", icon: "🏜️", lvOffset: 0, bounds: { x0: 1,  y0: 20, x1: 26, y1: 42 } },
    { id: "chott_croiss",  name: "Chott du Croissant",  icon: "💧", lvOffset: 1, bounds: { x0: 1,  y0: 1,  x1: 18, y1: 19 } },
    { id: "crete_gres",    name: "Défilé des Crêtes",   icon: "🪨", lvOffset: 1, bounds: { x0: 19, y0: 1,  x1: 42, y1: 27 } }
  ];
  const Z1_SUBZONES = [
    { id: "parvis_relais", name: "Quartier du Relais",  icon: "🏺", lvOffset: 1, bounds: { x0: 1,  y0: 1,  x1: 16, y1: 15 } },
    { id: "berge_palmes",  name: "Promenade des Palmes",icon: "🌴", lvOffset: 1, bounds: { x0: 17, y0: 1,  x1: 32, y1: 25 } },
    { id: "lagune_oasis",  name: "Croissant d'Émeraude",icon: "💧", lvOffset: 1, bounds: { x0: 1,  y0: 16, x1: 25, y1: 32 } }
  ];
  const Z2_SUBZONES = [
    { id: "seuil_gres",    name: "Boyau du Sud-Ouest",  icon: "🕳️", lvOffset: 1, bounds: { x0: 2,  y0: 16, x1: 13, y1: 26 } },
    { id: "source_ombre",  name: "Ruisseau Souterrain", icon: "💧", lvOffset: 2, bounds: { x0: 2,  y0: 2,  x1: 16, y1: 15 } },
    { id: "chambre_ambre", name: "Caveau de l'Ambre",   icon: "🔥", lvOffset: 2, bounds: { x0: 17, y0: 2,  x1: 26, y1: 26 } }
  ];
  const Z3_SUBZONES = [
    { id: "colonnade_so",  name: "Colonnade Engloutie", icon: "🏛️", lvOffset: 2, bounds: { x0: 2,  y0: 16, x1: 21, y1: 38 } },
    { id: "mesa_caverne",  name: "Mesa des Souffles",   icon: "🕳️", lvOffset: 2, bounds: { x0: 25, y0: 2,  x1: 42, y1: 18 } },
    { id: "erg_nord",      name: "Dunes Chantantes",    icon: "🌬️", lvOffset: 2, bounds: { x0: 1,  y0: 2,  x1: 24, y1: 15 } },
    { id: "erg_sud_est",   name: "Mer de Sable",        icon: "🏜️", lvOffset: 1, bounds: { x0: 22, y0: 19, x1: 42, y1: 42 } }
  ];
  const Z4_SUBZONES = [
    { id: "cataracte",     name: "Grande Cataracte",    icon: "💧", lvOffset: 2, bounds: { x0: 11, y0: 2,  x1: 24, y1: 20 } },
    { id: "corniche_ouest",name: "Corniche du Couchant",icon: "🪨", lvOffset: 2, bounds: { x0: 1,  y0: 10, x1: 10, y1: 32 } },
    { id: "gorge_oued",    name: "Gorge de l'Oued",     icon: "🌊", lvOffset: 2, bounds: { x0: 11, y0: 21, x1: 32, y1: 32 } }
  ];
  const Z5_SUBZONES = [
    { id: "allee_sphinx",  name: "Voie des Obélisques", icon: "⚱️", lvOffset: 3, bounds: { x0: 11, y0: 15, x1: 34, y1: 21 } },
    { id: "camp_vallee",   name: "Bivouac du Seuil",    icon: "⛺", lvOffset: 2, bounds: { x0: 1,  y0: 10, x1: 10, y1: 26 } },
    { id: "parvis_nord",   name: "Terrasse Pharaonique",icon: "🏛️", lvOffset: 3, bounds: { x0: 11, y0: 2,  x1: 34, y1: 14 } },
    { id: "dunes_tombes",  name: "Sables Sacrés",       icon: "☀️", lvOffset: 3, bounds: { x0: 11, y0: 22, x1: 34, y1: 34 } }
  ];
  const Z6_SUBZONES = [
    { id: "chaussee_or",   name: "Chaussée du Levant",  icon: "☀️", lvOffset: 3, bounds: { x0: 16, y0: 6,  x1: 24, y1: 20 } },
    { id: "saint_temple",  name: "Sanctuaire du Tigre", icon: "👑", lvOffset: 4, bounds: { x0: 2,  y0: 5,  x1: 15, y1: 21 } }
  ];
  const Z7_SUBZONES = [
    { id: "salle_relais",  name: "Salle du Relais",     icon: "🏺", lvOffset: 2, bounds: { x0: 1,  y0: 1,  x1: 20, y1: 20 } }
  ];
  const Z8_SUBZONES = [
    { id: "galerie_embruns",  name: "Galerie des Embruns",   icon: "💧", lvOffset: 1, bounds: { x0: 0,  y0: 17, x1: 26, y1: 26 } },
    { id: "vasque_souterr",   name: "Vasque Souterraine",    icon: "🌊", lvOffset: 2, bounds: { x0: 0,  y0: 10, x1: 26, y1: 16 } },
    { id: "sanct_cristal",    name: "Sanctuaire de Cristal", icon: "💎", lvOffset: 2, bounds: { x0: 0,  y0: 0,  x1: 26, y1: 9  } }
  ];
  const Z9_SUBZONES = [
    { id: "tunnel_est",    name: "Tunnel des Sables",       icon: "🕳️", lvOffset: 2, bounds: { x0: 25, y0: 1, x1: 30, y1: 30 } },
    { id: "chaussee_lac",  name: "Chaussée du Lac",         icon: "🌊", lvOffset: 2, bounds: { x0: 7,  y0: 1, x1: 24, y1: 30 } },
    { id: "tunnel_ouest",  name: "Tunnel de la Cataracte",  icon: "💎", lvOffset: 2, bounds: { x0: 1,  y0: 1, x1: 6,  y1: 30 } }
  ];

  /* ==========================================================================
     UTILITAIRES GRILLE, PASSAGES 2-CASES & GARANTIE BFS
     ========================================================================== */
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
        if (cur !== T_PASSAGE && cur !== T_CAMP && cur !== T_ALTAR && cur !== T_BRIDGE && cur !== T_PATH) {
          grid[p.y][p.x] = T_WALL;
        }
      }
    }
  }
  function clearSpots(grid, spots, fallbackTile = T_FLOOR) {
    for (const s of spots) {
      if (!s || !inBounds(grid, s.x, s.y, 1)) continue;
      const cur = grid[s.y][s.x];
      if (cur === T_WALL || cur === T_HAZARD) grid[s.y][s.x] = fallbackTile;
    }
  }
  function ensureReachable(grid, sx, sy, tx, ty) {
    if (!inBounds(grid, tx, ty, 1)) return;
    if (findPath(grid, sx, sy, tx, ty)) return;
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
    const isH = cfg.axis === "x";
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
  function pushTriplePassage(grid, passages, cfg) {
    const isH = cfg.axis === "x";
    for (let d = -1; d <= 1; d++) {
      const idx = d + 1;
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
        id: `${cfg.id}_${idx}`,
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

  /* ==========================================================================
     Z0 : PORTE DES DUNES (44×44 — ARRIVÉE SE, CRÊTE CENTRALE, CHOTT NO, SORTIES O & N)
     ========================================================================== */
  function buildDesertPorte(zone, rng) {
    const N = Z0_SIZE;
    const grid = createGrid(N, T_WALL);

    // Bassins dunaires asymétriques autour de la grande crête centrale (zéro grotte en Z0)
    fillEllipse(grid, 34, 34, 7.8, 6.8, T_FLOOR);  // Cuvette d'arrivée & bivouac Sud-Est
    fillRect(grid, 28, 30, 40, 39, T_FLOOR);
    fillEllipse(grid, 19, 33, 12.2, 6.4, T_FLOOR); // Vallon dunaire Sud menant vers la gauche
    fillEllipse(grid, 9,  25, 7.8, 7.2, T_FLOOR);  // Carrefour Ouest
    fillRect(grid, 1,  22, 10, 28, T_FLOOR);       // Passe Ouest (à gauche -> Z1 Oasis)
    fillEllipse(grid, 34, 21, 6.6, 8.8, T_FLOOR);  // Défilé Est remontant vers le Nord
    fillEllipse(grid, 25, 10, 8.2, 7.4, T_FLOOR);  // Haut vallon Nord
    fillRect(grid, 21, 1,  28, 10, T_FLOOR);       // Passe Nord (-> Z3 Grand Erg)

    // Chott salé en croissant au Nord-Ouest + promontoire Nord du Gardien
    fillEllipse(grid, 11, 11, 8.8, 8.2, T_FLOOR);
    fillEllipse(grid, 11, 13, 6.8, 3.6, T_HAZARD);
    fillEllipse(grid, 6,  16, 2.8, 2.5, T_HAZARD);
    fillEllipse(grid, 12, 18, 4.8, 2.2, T_FLOOR);  // Échancrure Sud formant le croissant d'eau
    fillEllipse(grid, 11, 6,  6.4, 3.4, T_FLOOR);  // Berge Nord du Chott
    placeVBridge(grid, 12, 10, 15, 1);              // Ponton unique franchissant le croissant

    // Touffes d'herbes arides
    fillEllipse(grid, 21, 35, 4.6, 3.0, T_GRASS, T_FLOOR);
    fillEllipse(grid, 7,  30, 3.4, 2.6, T_GRASS, T_FLOOR);
    fillEllipse(grid, 36, 22, 3.8, 3.2, T_GRASS, T_FLOOR);
    fillEllipse(grid, 22, 9,  3.6, 2.6, T_GRASS, T_FLOOR);

    // Pistes caravanières vers la gauche (Ouest -> Z1) et le Nord (-> Z3)
    carvePathLine(grid, 37, 36, 24, 33, 1);
    carvePathLine(grid, 24, 33, 10, 24, 1);
    carvePathLine(grid, 10, 24, 2,  24, 1);
    carvePathLine(grid, 12, 24, 12, 16, 1);
    carvePathLine(grid, 34, 36, 34, 20, 1);
    carvePathLine(grid, 34, 20, 24, 13, 1);
    carvePathLine(grid, 24, 13, 24, 2,  1);

    // Crête tabulaire centrale [19..27 × 18..24] & Éperon NE [32..39 × 8..13]
    fillRect(grid, 19, 18, 27, 24, T_WALL);
    fillRect(grid, 32, 8,  39, 13, T_WALL);

    const startX = 37, startY = 36;
    const campSpot = { x: 34, y: 35 };
    grid[campSpot.y][campSpot.x] = T_CAMP;

    const desertProps = [
      { x: 30, y: 32, kind: "palm" },   { x: 39, y: 33, kind: "palm" },
      { x: 16, y: 15, kind: "palm" },   { x: 7,  y: 8,  kind: "palm" },
      { x: 12, y: 32, kind: "cactus" }, { x: 29, y: 26, kind: "cactus" },
      { x: 18, y: 24, kind: "rock" },   { x: 38, y: 17, kind: "rock" }
    ];
    placeSolidProps(grid, [desertProps]);
    sealOuterBorder(grid);

    const passages = [];
    // Gauche (Ouest) -> Z1 Oasis des Palmiers (Est 32, 21..23 -> arrivée 30, 21..23)
    pushTriplePassage(grid, passages, {
      id: "passage_desert_z0_to_z1", axis: "y",
      x: Z0_WEST_TO_Z1.x, y: Z0_WEST_TO_Z1.y, approachDx: 1,
      targetSectorIndex: 1, direction: "next", kind: "piste",
      label: "🌴 Oasis des Palmiers",
      destX: Z1_EAST_TO_Z0.x - 2, destY: Z1_EAST_TO_Z0.y, destDir: "left"
    });
    // Nord -> Z3 Grand Erg des Colonnes (Sud 23..25, 42 -> arrivée 23..25, 40)
    pushTriplePassage(grid, passages, {
      id: "passage_desert_z0_to_z3", axis: "x",
      x: Z0_NORTH_TO_Z3.x, y: Z0_NORTH_TO_Z3.y, approachDy: 1,
      targetSectorIndex: 3, direction: "next", kind: "piste",
      label: "🏛️ Grand Erg des Colonnes",
      destX: Z3_SOUTH_TO_Z0.x, destY: Z3_SOUTH_TO_Z0.y - 2, destDir: "up"
    });

    const minibossSpot = { x: 11, y: 6 };
    const guardianChestSpot = { x: 8, y: 5 };
    const chestSpots = [
      { x: 39, y: 20 },
      { x: 18, y: 38 },
      { x: 30, y: 5 }
    ];
    const poiSpots = [
      { x: 23, y: 27, type: "stele" },
      { x: 15, y: 7,  type: "spring" }
    ];
    clearSpots(grid, [{ x: startX, y: startY }, minibossSpot, guardianChestSpot, ...chestSpots, ...poiSpots], T_FLOOR);

    const targets = [
      campSpot,
      { x: Z0_WEST_TO_Z1.x, y: Z0_WEST_TO_Z1.y - 1 },   Z0_WEST_TO_Z1,   { x: Z0_WEST_TO_Z1.x, y: Z0_WEST_TO_Z1.y + 1 },
      { x: Z0_NORTH_TO_Z3.x - 1, y: Z0_NORTH_TO_Z3.y }, Z0_NORTH_TO_Z3,  { x: Z0_NORTH_TO_Z3.x + 1, y: Z0_NORTH_TO_Z3.y },
      minibossSpot, guardianChestSpot, ...chestSpots, ...poiSpots
    ];
    for (const pt of targets) ensureReachable(grid, startX, startY, pt.x, pt.y);
    pruneIsolatedWalkablePockets(grid, startX, startY);

    return {
      mapSize: N, grid, startX, startY,
      bossX: -1, bossY: -1, hasBoss: false,
      hasMiniboss: true, minibossName: "Rôdeur des Dunes",
      minibossSpot, guardianChestSpot, chestSpots, poiSpots,
      passages,
      sectorMeta: {
        sectorIndex: 0, sectorCount: DESERT_AREAS.length,
        id: "desert_porte", name: "Porte des Dunes",
        role: "overworld", kind: "piste", icon: "🏜️",
        hasBoss: false, isConnectedBiome: true, isAnnex: false
      },
      isConnectedBiome: true, isAnnex: false,
      areaId: "desert_porte", themeHint: "desert_porte",
      subzones: Z0_SUBZONES,
      patrolCount: 5, chestCount: 3, levelShift: 0, sectorProgress: 0.12,
      allowForgeShard: false,
      landmarks: {
        campSpot,
        desertProps
      }
    };
  }

  /* ==========================================================================
     Z1 : OASIS DES PALMIERS (34×34 — À GAUCHE DE Z0, RELAIS NO→Z7, SORTIES E/N/O)
     ========================================================================== */
  function buildDesertOasis(zone, rng) {
    const N = Z1_SIZE;
    const grid = createGrid(N, T_WALL);

    // Promenade de sable en U au Nord/Est/Ouest surplombant la lagune Sud
    fillEllipse(grid, 17, 17, 14.6, 14.2, T_FLOOR);
    fillRect(grid, 25, 19, 32, 25, T_FLOOR); // Rive Est (arrivée depuis Z0)
    fillRect(grid, 18, 1,  24, 9,  T_FLOOR); // Passe Nord (-> Z4 Canyon)
    fillRect(grid, 1,  18, 8,  23, T_FLOOR); // Passe Ouest à gauche (-> Z5 Vallée des Rois)
    fillRect(grid, 4,  3,  15, 14, T_FLOOR); // Esplanade Nord-Ouest du Relais Caravanier

    // Lagune asymétrique au Sud + presqu'île aux palmiers du Gardien + quai Nord 3 cases
    fillEllipse(grid, 17, 22, 8.6, 7.2, T_HAZARD);
    fillEllipse(grid, 17, 24, 4.4, 3.0, T_FLOOR);
    fillRect(grid, 16, 21, 18, 22, T_FLOOR);
    fillRect(grid, 20, 22, 21, 24, T_FLOOR);
    placeHBridge(grid, 22, 25, 23, 1); // Rive Est <-> Îlot Sud
    placeVBridge(grid, 17, 15, 20, 1); // Parvis Relais NO <-> Îlot Sud

    // Herbes fraîches d'oasis (clairière dégagée autour du Miniboss central)
    fillEllipse(grid, 26, 11, 3.4, 2.4, T_GRASS, T_FLOOR);
    fillEllipse(grid, 6,  25, 2.8, 2.4, T_GRASS, T_FLOOR);
    fillEllipse(grid, 17, 25, 2.2, 1.4, T_GRASS, T_FLOOR);
    fillRect(grid, 16, 23, 18, 24, T_FLOOR);

    // Bâtiment du Relais Caravanier déplacé au Nord-Ouest [5..12 × 4..9], porte (8..9, 9)
    fillRect(grid, 5, 4, 12, 9, T_WALL);
    fillRect(grid, 5, 10, 12, 12, T_PATH);

    // Pistes reliant l'Est (Z0), le Nord (Z4), le Relais (NO) et la gauche (Ouest -> Z5)
    carvePathLine(grid, 31, 22, 28, 22, 1);
    carvePathLine(grid, 28, 22, 26, 15, 1);
    carvePathLine(grid, 26, 15, 20, 9,  1);
    carvePathLine(grid, 20, 9,  20, 2,  1);
    carvePathLine(grid, 20, 11, 9,  11, 1);
    carvePathLine(grid, 7,  12, 5,  20, 1);
    carvePathLine(grid, 5,  20, 2,  20, 1);
    carvePathLine(grid, 17, 14, 17, 11, 1); // Raccord ponton Nord <-> piste du Relais
    carvePathLine(grid, 26, 23, 28, 22, 1); // Raccord ponton Est <-> piste d'arrivée Est
    fillRect(grid, 5, 4, 12, 9, T_WALL);

    const oasisProps = [
      { x: 4,  y: 5,  kind: "palm" }, { x: 13, y: 5,  kind: "palm" },
      { x: 23, y: 8,  kind: "palm" }, { x: 29, y: 13, kind: "palm" },
      { x: 14, y: 23, kind: "palm" }, { x: 20, y: 25, kind: "palm" },
      { x: 4,  y: 15, kind: "brazier" }, { x: 28, y: 25, kind: "brazier" }
    ];
    placeSolidProps(grid, [oasisProps]);
    sealOuterBorder(grid);

    const passages = [];
    // Est -> Z0 Porte des Dunes Ouest (1, 23..25 -> arrivée 3, 23..25)
    pushTriplePassage(grid, passages, {
      id: "passage_desert_z1_to_z0", axis: "y",
      x: Z1_EAST_TO_Z0.x, y: Z1_EAST_TO_Z0.y, approachDx: -1,
      targetSectorIndex: 0, direction: "prev", kind: "piste",
      label: "🏜️ Porte des Dunes",
      destX: Z0_WEST_TO_Z1.x + 2, destY: Z0_WEST_TO_Z1.y, destDir: "right"
    });
    // Nord -> Z4 Canyon des Mirages Sud (21..23, 32 -> arrivée 21..23, 30)
    pushTriplePassage(grid, passages, {
      id: "passage_desert_z1_to_z4", axis: "x",
      x: Z1_NORTH_TO_Z4.x, y: Z1_NORTH_TO_Z4.y, approachDy: 1,
      targetSectorIndex: 4, direction: "next", kind: "ravine",
      label: "💧 Canyon des Mirages",
      destX: Z4_SOUTH_TO_Z1.x, destY: Z4_SOUTH_TO_Z1.y - 2, destDir: "up"
    });
    // Gauche (Ouest) -> Z5 Vallée des Rois Est-Sud (34, 24..26 -> arrivée 32, 24..26)
    pushTriplePassage(grid, passages, {
      id: "passage_desert_z1_to_z5", axis: "y",
      x: Z1_WEST_TO_Z5.x, y: Z1_WEST_TO_Z5.y, approachDx: 1,
      targetSectorIndex: 5, direction: "next", kind: "necropole",
      label: "⚱️ Vallée des Rois Ensevelis",
      destX: Z5_ES_TO_Z1.x - 2, destY: Z5_ES_TO_Z1.y, destDir: "left"
    });
    // Double porte du Relais Caravanier NO (8..9, 9) -> Z7 Intérieur (10..11, 17)
    pushDualPassage(grid, passages, {
      id: "passage_desert_z1_to_z7", axis: "x",
      x: Z1_RELAY_DOOR.x, y: Z1_RELAY_DOOR.y, approachDy: 1,
      targetSectorIndex: 7, direction: "branch", kind: "relay_door",
      label: "🏺 Entrer dans le Relais Caravanier",
      destX: Z7_EXIT.x, destY: Z7_EXIT.y - 2, destDir: "up"
    });

    const startX = 30, startY = 22;
    const minibossSpot = { x: 17, y: 24 };
    const guardianChestSpot = { x: 17, y: 26 };
    const chestSpots = [
      { x: 14, y: 4 },
      { x: 29, y: 9 },
      { x: 8,  y: 27 }
    ];
    const poiSpots = [
      { x: 19, y: 24, type: "spring" },
      { x: 14, y: 8,  type: "shrine" }
    ];
    clearSpots(grid, [{ x: startX, y: startY }, minibossSpot, guardianChestSpot, ...chestSpots, ...poiSpots], T_FLOOR);

    const targets = [
      { x: Z1_EAST_TO_Z0.x, y: Z1_EAST_TO_Z0.y - 1 },   Z1_EAST_TO_Z0,   { x: Z1_EAST_TO_Z0.x, y: Z1_EAST_TO_Z0.y + 1 },
      { x: Z1_NORTH_TO_Z4.x - 1, y: Z1_NORTH_TO_Z4.y }, Z1_NORTH_TO_Z4,  { x: Z1_NORTH_TO_Z4.x + 1, y: Z1_NORTH_TO_Z4.y },
      { x: Z1_WEST_TO_Z5.x, y: Z1_WEST_TO_Z5.y - 1 },   Z1_WEST_TO_Z5,   { x: Z1_WEST_TO_Z5.x, y: Z1_WEST_TO_Z5.y + 1 },
      { x: Z1_RELAY_DOOR.x, y: Z1_RELAY_DOOR.y + 1 }, { x: Z1_RELAY_DOOR.x + 1, y: Z1_RELAY_DOOR.y + 1 },
      minibossSpot, guardianChestSpot, ...chestSpots, ...poiSpots
    ];
    for (const pt of targets) ensureReachable(grid, startX, startY, pt.x, pt.y);
    pruneIsolatedWalkablePockets(grid, startX, startY);

    return {
      mapSize: N, grid, startX, startY,
      bossX: -1, bossY: -1, hasBoss: false,
      hasMiniboss: true, minibossName: "Gardien de la Palmeraie",
      minibossSpot, guardianChestSpot, chestSpots, poiSpots,
      passages,
      sectorMeta: {
        sectorIndex: 1, sectorCount: DESERT_AREAS.length,
        id: "desert_oasis", name: "Oasis des Palmiers",
        role: "overworld", kind: "oasis", icon: "🌴",
        hasBoss: false, isConnectedBiome: true, isAnnex: false
      },
      isConnectedBiome: true, isAnnex: false,
      areaId: "desert_oasis", themeHint: "desert_oasis",
      subzones: Z1_SUBZONES,
      patrolCount: 5, chestCount: 3, levelShift: 1, sectorProgress: 0.28,
      allowForgeShard: false,
      landmarks: {
        relayBuilding: { x0: 5, y0: 4, x1: 12, y1: 9, doorX0: 8, doorX1: 9, doorY: 9 },
        oasisProps
      }
    };
  }

  /* ==========================================================================
     Z2 : CAVERNE DES SABLES (28×28 — GALERIE EN S SOUS LA MESA NE DU GRAND ERG Z3)
     ========================================================================== */
  function buildDesertCaverne(zone, rng) {
    const N = Z2_SIZE;
    const grid = createGrid(N, T_WALL);

    // Chambres rectangulaires étagées (parois épaisses >= 4 cases au Nord pour un rendu 2.5D net)
    fillRect(grid, 4,  18, 12, 24, T_FLOOR); // Vestibule Sud-Ouest (sortie 7..8, 25)
    fillRect(grid, 5,  14, 10, 18, T_FLOOR); // Boyau montant Ouest
    fillRect(grid, 3,  5,  11, 14, T_FLOOR); // Salle des Sources Ouest
    fillRect(grid, 11, 6,  17, 15, T_FLOOR); // Faille du Ruisseau Souterrain
    fillRect(grid, 17, 4,  25, 13, T_FLOOR); // Caveau de l'Ambre Nord-Est (Miniboss)
    fillRect(grid, 19, 13, 23, 17, T_FLOOR); // Goulet cristallin Est
    fillRect(grid, 17, 17, 25, 23, T_FLOOR); // Poche d'Ambre Sud-Est

    // Ruisseau souterrain rectangulaire net + ponton horizontal 2 cases aligné
    fillRect(grid, 13, 6,  15, 15, T_HAZARD);
    fillRect(grid, 13, 10, 15, 11, T_BRIDGE);

    fillRect(grid, 7,  10, 8,  24, T_PATH);
    fillRect(grid, 2,  10, 12, 11, T_PATH);
    fillRect(grid, 16, 10, 21, 11, T_PATH);
    fillRect(grid, 20, 10, 21, 20, T_PATH);

    const cavernProps = [
      { x: 5,  y: 22, kind: "brazier" },    { x: 10, y: 22, kind: "brazier" },
      { x: 18, y: 5,  kind: "brazier" },    { x: 24, y: 5,  kind: "brazier" },
      { x: 4,  y: 7,  kind: "stalagmite" }, { x: 10, y: 7,  kind: "stalagmite" },
      { x: 24, y: 18, kind: "stalagmite" }, { x: 18, y: 9,  kind: "crystal" },
      { x: 24, y: 12, kind: "crystal" },    { x: 18, y: 22, kind: "crystal" },
      { x: 4,  y: 19, kind: "rock" },       { x: 24, y: 22, kind: "rock" },
      { x: 19, y: 6,  kind: "obelisk" },    { x: 23, y: 12, kind: "pillar" }
    ];
    placeSolidProps(grid, [cavernProps]);
    sealOuterBorder(grid);

    const passages = [];
    // Sortie Sud-Ouest (7..8, 25) -> Parvis de la Mesa NE du Grand Erg Z3 (32..33, 12)
    pushDualPassage(grid, passages, {
      id: "passage_desert_z2_to_z3", axis: "x",
      x: Z2_SOUTH_TO_Z3.x, y: Z2_SOUTH_TO_Z3.y, approachDy: -1,
      targetSectorIndex: 3, direction: "prev", kind: "cavern_exit",
      label: "🏛️ Remonter vers le Grand Erg",
      destX: Z3_CAVERN_TO_Z2.x, destY: Z3_CAVERN_TO_Z2.y + 2, destDir: "down"
    });
    // Tunnel Ouest (1, 10..11) -> Z9 Grotte du Lac Souterrain Est (28, 15..16)
    pushDualPassage(grid, passages, {
      id: "passage_desert_z2_to_z9", axis: "y",
      x: Z2_WEST_TO_Z9.x, y: Z2_WEST_TO_Z9.y, approachDx: 1,
      targetSectorIndex: 9, direction: "branch", kind: "cavern_tunnel",
      label: "🌊 Grotte du Lac Souterrain",
      destX: Z9_EAST_TO_Z2.x - 2, destY: Z9_EAST_TO_Z2.y, destDir: "left"
    });

    const startX = 7, startY = 23;
    const minibossSpot = { x: 21, y: 8 };
    const guardianChestSpot = { x: 23, y: 7 };
    const chestSpots = [
      { x: 6,  y: 6 },
      { x: 22, y: 21 },
      { x: 11, y: 21 }
    ];
    const poiSpots = [
      { x: 19, y: 13, type: "stele" },
      { x: 10, y: 13, type: "spring" }
    ];
    clearSpots(grid, [{ x: startX, y: startY }, minibossSpot, guardianChestSpot, ...chestSpots, ...poiSpots], T_FLOOR);

    const targets = [
      Z2_SOUTH_TO_Z3, { x: Z2_SOUTH_TO_Z3.x + 1, y: Z2_SOUTH_TO_Z3.y },
      Z2_WEST_TO_Z9, { x: Z2_WEST_TO_Z9.x, y: Z2_WEST_TO_Z9.y + 1 },
      minibossSpot, guardianChestSpot, ...chestSpots, ...poiSpots
    ];
    for (const pt of targets) ensureReachable(grid, startX, startY, pt.x, pt.y);
    pruneIsolatedWalkablePockets(grid, startX, startY);

    return {
      mapSize: N, grid, startX, startY,
      bossX: -1, bossY: -1, hasBoss: false,
      hasMiniboss: true, minibossName: "Carapace des Profondeurs",
      minibossSpot, guardianChestSpot, chestSpots, poiSpots,
      passages,
      sectorMeta: {
        sectorIndex: 2, sectorCount: DESERT_AREAS.length,
        id: "desert_caverne", name: "Caverne des Sables",
        role: "annex", kind: "galerie", icon: "🕳️",
        hasBoss: false, isConnectedBiome: true, isAnnex: true
      },
      isConnectedBiome: true, isAnnex: true,
      areaId: "desert_caverne", themeHint: "desert_caverne",
      subzones: Z2_SUBZONES,
      patrolCount: 4, chestCount: 3, levelShift: 2, sectorProgress: 0.48,
      allowForgeShard: true,
      landmarks: {
        cavernExit: { x0: Z2_SOUTH_TO_Z3.x, x1: Z2_SOUTH_TO_Z3.x + 1, y: Z2_SOUTH_TO_Z3.y },
        waterCenter: { x: 14, y: 11 },
        amberCenter: { x: 21, y: 9 },
        cavernProps
      }
    };
  }

  /* ==========================================================================
     Z3 : GRAND ERG DES COLONNES (44×44 — COLONNADE EN L SO, MESA CAVERNE NE→Z2, OUEST→Z4)
     ========================================================================== */
  function buildDesertErg(zone, rng) {
    const N = Z3_SIZE;
    const grid = createGrid(N, T_WALL);

    // Grande mer de dunes sans douve ronde centrale
    fillEllipse(grid, 22, 22, 19.6, 19.2, T_FLOOR);
    fillRect(grid, 21, 34, 28, 42, T_FLOOR); // Arrivée Sud depuis Z0
    fillRect(grid, 1,  15, 10, 22, T_FLOOR); // Passe à gauche (Ouest -> Z4 Canyon)

    // Dégagement continu au pied de toute la falaise Nord irrégulière (criques NO, centrale & Est)
    for (let x = 5; x <= 39; x++) {
      const yB = getErgNorthCliffBottom(x);
      fillRect(grid, x, yB + 1, x, 16, T_FLOOR);
    }

    // Petite résurgence désertique dans la crique Nord-Ouest au pied de la falaise
    fillEllipse(grid, 10, 12, 2.8, 1.9, T_HAZARD);

    // Deux mesas tabulaires internes propres (raccordées dans AREA_ROCKY_RECTS.desert_erg)
    fillRect(grid, 20, 20, 26, 24, T_WALL);
    fillRect(grid, 33, 27, 38, 31, T_WALL);

    // Broussailles des dunes
    fillEllipse(grid, 29, 35, 4.6, 3.0, T_GRASS, T_FLOOR);
    fillEllipse(grid, 20, 11, 4.2, 2.8, T_GRASS, T_FLOOR);
    fillEllipse(grid, 36, 21, 3.6, 2.8, T_GRASS, T_FLOOR);
    fillEllipse(grid, 7,  29, 3.2, 2.6, T_GRASS, T_FLOOR);

    // Pistes reliant le Sud (Z0), la Caverne imbriquée dans la falaise Nord (-> Z2), la Colonnade (SO) et l'Ouest (-> Z4)
    carvePathLine(grid, 24, 41, 24, 30, 1);
    carvePathLine(grid, 24, 30, 14, 30, 1);
    carvePathLine(grid, 13, 29, 13, 18, 1);
    carvePathLine(grid, 13, 18, 2,  18, 1);
    carvePathLine(grid, 24, 30, 32, 24, 1);
    carvePathLine(grid, 32, 24, 32, 12, 1);

    // Réaffirmer les 2 mesas internes + la Grande Falaise Nord irrégulière (bouche Caverne en 32..33, 10)
    fillRect(grid, 20, 20, 26, 24, T_WALL);
    fillRect(grid, 33, 27, 38, 31, T_WALL);
    for (let x = 0; x < N; x++) {
      const yB = getErgNorthCliffBottom(x);
      for (let y = 0; y <= yB; y++) grid[y][x] = T_WALL;
    }
    fillRect(grid, 31, 11, 34, 14, T_PATH);

    // Colonnade antique ensablée en L au Sud-Ouest + obélisques gardant la Mesa NE + palmiers près de la source NO
    const ruinPillars = [
      { x: 10, y: 27, kind: "pillar" },  { x: 16, y: 27, kind: "pillar" },
      { x: 10, y: 33, kind: "pillar" },  { x: 16, y: 33, kind: "pillar" },
      { x: 10, y: 21, kind: "pillar" },  { x: 16, y: 21, kind: "pillar" },
      { x: 29, y: 14, kind: "obelisk" }, { x: 36, y: 14, kind: "obelisk" },
      { x: 7,  y: 12, kind: "palm" },    { x: 13, y: 11, kind: "palm" }
    ];
    placeSolidProps(grid, [ruinPillars]);
    sealOuterBorder(grid);

    const passages = [];
    // Sud -> Z0 Porte des Dunes Nord (23..25, 1 -> arrivée 23..25, 3)
    pushTriplePassage(grid, passages, {
      id: "passage_desert_z3_to_z0", axis: "x",
      x: Z3_SOUTH_TO_Z0.x, y: Z3_SOUTH_TO_Z0.y, approachDy: -1,
      targetSectorIndex: 0, direction: "prev", kind: "piste",
      label: "🏜️ Porte des Dunes",
      destX: Z0_NORTH_TO_Z3.x, destY: Z0_NORTH_TO_Z3.y + 2, destDir: "down"
    });
    // Gauche (Ouest) -> Z4 Canyon des Mirages Est (32, 19..21 -> arrivée 30, 19..21)
    pushTriplePassage(grid, passages, {
      id: "passage_desert_z3_to_z4", axis: "y",
      x: Z3_WEST_TO_Z4.x, y: Z3_WEST_TO_Z4.y, approachDx: 1,
      targetSectorIndex: 4, direction: "next", kind: "ravine",
      label: "💧 Canyon des Mirages",
      destX: Z4_EAST_TO_Z3.x - 2, destY: Z4_EAST_TO_Z3.y, destDir: "left"
    });
    // Bouche de la Mesa NE (32..33, 10) -> Z2 Caverne des Sables SO (7..8, 23)
    pushDualPassage(grid, passages, {
      id: "passage_desert_z3_to_z2", axis: "x",
      x: Z3_CAVERN_TO_Z2.x, y: Z3_CAVERN_TO_Z2.y, approachDy: 1,
      targetSectorIndex: 2, direction: "branch", kind: "cavern_mouth",
      label: "🕳️ Caverne des Sables",
      destX: Z2_SOUTH_TO_Z3.x, destY: Z2_SOUTH_TO_Z3.y - 2, destDir: "up"
    });

    const startX = 24, startY = 40;
    const minibossSpot = { x: 13, y: 30 };
    const guardianChestSpot = { x: 11, y: 32 };
    const chestSpots = [
      { x: 38, y: 9 },
      { x: 7,  y: 10 },
      { x: 35, y: 35 }
    ];
    const poiSpots = [
      { x: 18, y: 28, type: "stele" },
      { x: 14, y: 12, type: "spring" }
    ];
    clearSpots(grid, [{ x: startX, y: startY }, minibossSpot, guardianChestSpot, ...chestSpots, ...poiSpots], T_FLOOR);

    const targets = [
      { x: Z3_SOUTH_TO_Z0.x - 1, y: Z3_SOUTH_TO_Z0.y }, Z3_SOUTH_TO_Z0, { x: Z3_SOUTH_TO_Z0.x + 1, y: Z3_SOUTH_TO_Z0.y },
      { x: Z3_WEST_TO_Z4.x, y: Z3_WEST_TO_Z4.y - 1 },   Z3_WEST_TO_Z4,  { x: Z3_WEST_TO_Z4.x, y: Z3_WEST_TO_Z4.y + 1 },
      { x: Z3_CAVERN_TO_Z2.x, y: Z3_CAVERN_TO_Z2.y + 1 }, { x: Z3_CAVERN_TO_Z2.x + 1, y: Z3_CAVERN_TO_Z2.y + 1 },
      minibossSpot, guardianChestSpot, ...chestSpots, ...poiSpots
    ];
    for (const pt of targets) ensureReachable(grid, startX, startY, pt.x, pt.y);
    pruneIsolatedWalkablePockets(grid, startX, startY);

    return {
      mapSize: N, grid, startX, startY,
      bossX: -1, bossY: -1, hasBoss: false,
      hasMiniboss: true, minibossName: "Colosse des Colonnes",
      minibossSpot, guardianChestSpot, chestSpots, poiSpots,
      passages,
      sectorMeta: {
        sectorIndex: 3, sectorCount: DESERT_AREAS.length,
        id: "desert_erg", name: "Grand Erg des Colonnes",
        role: "overworld", kind: "dunes", icon: "🏛️",
        hasBoss: false, isConnectedBiome: true, isAnnex: false
      },
      isConnectedBiome: true, isAnnex: false,
      areaId: "desert_erg", themeHint: "desert_erg",
      subzones: Z3_SUBZONES,
      patrolCount: 6, chestCount: 3, levelShift: 2, sectorProgress: 0.44,
      allowForgeShard: true,
      landmarks: {
        cavernMouth: { x0: 32, x1: 33, y: 10 },
        mesaRect: { x0: 1, y0: 0, x1: 42, y1: 10 },
        northCliffProfile: ERG_NORTH_CLIFF_Y,
        ruinPillars
      }
    };
  }

  /* ==========================================================================
     Z4 : CANYON DES MIRAGES (34×34 — GRANDE CATARACTE UNIQUE 7 CASES & CORNICHE OUEST)
     ========================================================================== */
  function buildDesertCanyon(zone, rng) {
    const N = Z4_SIZE;
    const grid = createGrid(N, T_WALL);

    fillRect(grid, 2, 3, 31, 31, T_FLOOR);
    fillRect(grid, 1, 16, 3, 20, T_FLOOR);
    fillRect(grid, 30, 18, 32, 22, T_FLOOR);
    fillRect(grid, 20, 30, 24, 32, T_FLOOR);

    // Dégagement continu au pied de la falaise Nord irrégulière (criques & parvis)
    for (let x = 2; x <= 31; x++) {
      const yB = getCanyonNorthCliffBottom(x);
      fillRect(grid, x, yB + 1, x, 13, T_FLOOR);
    }

    // Grande falaise Nord irrégulière de bout en bout (0..33, y=0..yBot) + Mesa Sud-Ouest [3..8 × 25..30]
    for (let x = 0; x < N; x++) {
      const yB = getCanyonNorthCliffBottom(x);
      for (let y = 0; y <= yB; y++) grid[y][x] = T_WALL;
    }
    fillRect(grid, 3, 25, 8,  30, T_WALL);

    // Grand bassin de réception central sous la Cataracte (14..20) + bras d'oued s'écoulant au Sud-Est
    // (La rive Ouest x=2..9 reste une corniche rocheuse sèche menant vers la gauche !)
    fillRect(grid, 12, 11, 22, 14, T_HAZARD);
    fillEllipse(grid, 17, 16, 7.6, 5.4, T_HAZARD);
    fillRect(grid, 22, 14, 32, 17, T_HAZARD);

    // Îlot rocheux des Brumes au pied de la grande cascade + 3 pontons propres strictement sur l'eau
    fillRect(grid, 15, 14, 19, 17, T_FLOOR);
    placeHBridge(grid, 10, 14, 15, 1); // Corniche sèche Ouest <-> Îlot de la Cataracte
    placeVBridge(grid, 17, 18, 21, 1); // Îlot de la Cataracte <-> Esplanade Sud
    fillRect(grid, 26, 14, 27, 17, T_BRIDGE); // Ponton 2 cases centré sur la Grotte de la Cataracte

    // Broussailles fraîches du canyon
    fillEllipse(grid, 14, 27, 3.6, 2.4, T_GRASS, T_FLOOR);
    fillEllipse(grid, 27, 26, 3.4, 2.4, T_GRASS, T_FLOOR);
    fillEllipse(grid, 5,  14, 2.6, 2.2, T_GRASS, T_FLOOR);

    // Pistes contournant proprement la rive Sud du bassin sans créer de moignons sur l'eau
    carvePathLine(grid, 31, 20, 28, 20, 1);
    carvePathLine(grid, 28, 20, 25, 21, 1);
    carvePathLine(grid, 25, 21, 25, 23, 1);
    carvePathLine(grid, 25, 23, 22, 23, 1);
    carvePathLine(grid, 22, 31, 22, 23, 1);
    carvePathLine(grid, 22, 23, 17, 23, 1);
    carvePathLine(grid, 17, 23, 9,  22, 1);
    carvePathLine(grid, 9,  22, 7,  19, 1);
    carvePathLine(grid, 8,  18, 2,  18, 1);
    carvePathLine(grid, 8,  18, 8,  15, 1);
    for (let x = 0; x < N; x++) {
      const yB = getCanyonNorthCliffBottom(x);
      for (let y = 0; y <= yB; y++) grid[y][x] = T_WALL;
    }
    fillRect(grid, 3, 25, 8,  30, T_WALL);

    const canyonProps = [
      { x: 10, y: 12, kind: "palm" },    { x: 24, y: 12, kind: "palm" },
      { x: 15, y: 17, kind: "brazier" }, { x: 19, y: 17, kind: "brazier" },
      { x: 11, y: 26, kind: "rock" },    { x: 29, y: 24, kind: "rock" }
    ];
    placeSolidProps(grid, [canyonProps]);
    sealOuterBorder(grid);

    const passages = [];
    // Est -> Z3 Grand Erg Ouest (1, 17..19 -> arrivée 3, 17..19)
    pushTriplePassage(grid, passages, {
      id: "passage_desert_z4_to_z3", axis: "y",
      x: Z4_EAST_TO_Z3.x, y: Z4_EAST_TO_Z3.y, approachDx: -1,
      targetSectorIndex: 3, direction: "prev", kind: "piste",
      label: "🏛️ Grand Erg des Colonnes",
      destX: Z3_WEST_TO_Z4.x + 2, destY: Z3_WEST_TO_Z4.y, destDir: "right"
    });
    // Sud -> Z1 Oasis Nord (19..21, 1 -> arrivée 19..21, 3)
    pushTriplePassage(grid, passages, {
      id: "passage_desert_z4_to_z1", axis: "x",
      x: Z4_SOUTH_TO_Z1.x, y: Z4_SOUTH_TO_Z1.y, approachDy: -1,
      targetSectorIndex: 1, direction: "prev", kind: "piste",
      label: "🌴 Oasis des Palmiers",
      destX: Z1_NORTH_TO_Z4.x, destY: Z1_NORTH_TO_Z4.y + 2, destDir: "down"
    });
    // Gauche (Ouest) -> Z5 Vallée des Rois Est-Nord (34, 9..11 -> arrivée 32, 9..11)
    pushTriplePassage(grid, passages, {
      id: "passage_desert_z4_to_z5", axis: "y",
      x: Z4_WEST_TO_Z5.x, y: Z4_WEST_TO_Z5.y, approachDx: 1,
      targetSectorIndex: 5, direction: "next", kind: "necropole",
      label: "⚱️ Vallée des Rois Ensevelis",
      destX: Z5_EN_TO_Z4.x - 2, destY: Z5_EN_TO_Z4.y, destDir: "left"
    });
    // Bouche de la Falaise NE à droite de la cascade (26..27, 10) -> Z8 Grotte de la Cataracte (12..13, 21)
    pushDualPassage(grid, passages, {
      id: "passage_desert_z4_to_z8", axis: "x",
      x: Z4_CAVERN_TO_Z8.x, y: Z4_CAVERN_TO_Z8.y, approachDy: 1,
      targetSectorIndex: 8, direction: "branch", kind: "cavern_mouth",
      label: "💎 Grotte de la Cataracte",
      destX: Z8_SOUTH_TO_Z4.x, destY: Z8_SOUTH_TO_Z4.y - 2, destDir: "up"
    });
    // Parvis dallé 2 cases centré sur la bouche de grotte (26..27, 10) & raccord Sud du ponton Est
    fillRect(grid, 26, 11, 27, 13, T_PATH);
    fillRect(grid, 26, 18, 27, 19, T_PATH);

    const startX = 22, startY = 30;
    const minibossSpot = { x: 17, y: 16 };
    const guardianChestSpot = { x: 17, y: 14 };
    const chestSpots = [
      { x: 29, y: 12 },
      { x: 5,  y: 12 },
      { x: 10, y: 29 }
    ];
    const poiSpots = [
      { x: 19, y: 15, type: "spring" },
      { x: 6,  y: 22, type: "stele" }
    ];
    clearSpots(grid, [{ x: startX, y: startY }, minibossSpot, guardianChestSpot, ...chestSpots, ...poiSpots], T_FLOOR);

    const targets = [
      { x: Z4_EAST_TO_Z3.x, y: Z4_EAST_TO_Z3.y - 1 },   Z4_EAST_TO_Z3,   { x: Z4_EAST_TO_Z3.x, y: Z4_EAST_TO_Z3.y + 1 },
      { x: Z4_SOUTH_TO_Z1.x - 1, y: Z4_SOUTH_TO_Z1.y }, Z4_SOUTH_TO_Z1,  { x: Z4_SOUTH_TO_Z1.x + 1, y: Z4_SOUTH_TO_Z1.y },
      { x: Z4_WEST_TO_Z5.x, y: Z4_WEST_TO_Z5.y - 1 },   Z4_WEST_TO_Z5,   { x: Z4_WEST_TO_Z5.x, y: Z4_WEST_TO_Z5.y + 1 },
      { x: Z4_CAVERN_TO_Z8.x, y: Z4_CAVERN_TO_Z8.y + 1 }, { x: Z4_CAVERN_TO_Z8.x + 1, y: Z4_CAVERN_TO_Z8.y + 1 },
      minibossSpot, guardianChestSpot, ...chestSpots, ...poiSpots
    ];
    for (const pt of targets) ensureReachable(grid, startX, startY, pt.x, pt.y);
    pruneIsolatedWalkablePockets(grid, startX, startY);

    return {
      mapSize: N, grid, startX, startY,
      bossX: -1, bossY: -1, hasBoss: false,
      hasMiniboss: true, minibossName: "Sentinelle de l'Oued",
      minibossSpot, guardianChestSpot, chestSpots, poiSpots,
      passages,
      sectorMeta: {
        sectorIndex: 4, sectorCount: DESERT_AREAS.length,
        id: "desert_canyon", name: "Canyon des Mirages",
        role: "overworld", kind: "ravine", icon: "💧",
        hasBoss: false, isConnectedBiome: true, isAnnex: false
      },
      isConnectedBiome: true, isAnnex: false,
      areaId: "desert_canyon", themeHint: "desert_canyon",
      subzones: Z4_SUBZONES,
      patrolCount: 5, chestCount: 3, levelShift: 2, sectorProgress: 0.68,
      allowForgeShard: true,
      landmarks: {
        // Rivière d'altitude (y=0..7) se jetant en Grande Cataracte alignée sur la falaise (y=8..10)
        waterfalls: [{ x0: 14, x1: 20, yTop: 8, yBot: 10, riverTop: 0 }],
        // Grotte creusée dans la falaise Nord à droite de la cascade (falaise continue 0..33)
        cavernMouth: { x0: Z4_CAVERN_TO_Z8.x, x1: Z4_CAVERN_TO_Z8.x + 1, y: Z4_CAVERN_TO_Z8.y },
        mesaRect: { x0: 1, y0: 0, x1: 32, y1: 10 },
        northCliffProfile: CANYON_NORTH_CLIFF_Y,
        canyonProps
      }
    };
  }

  /* ==========================================================================
     Z5 : VALLÉE DES ROIS ENSEVELIS (36×36 — VOIE ROYALE EST→OUEST & BIVOUAC OUEST)
     ========================================================================== */
  function buildDesertVallee(zone, rng) {
    const N = Z5_SIZE;
    const grid = createGrid(N, T_WALL);

    // Grande vallée royale orientée de droite à gauche (Est -> Ouest)
    fillEllipse(grid, 18, 18, 16.2, 15.6, T_FLOOR);
    fillRect(grid, 27, 8,  34, 13, T_FLOOR); // Entrée Est-Nord depuis Z4
    fillRect(grid, 27, 23, 34, 28, T_FLOOR); // Entrée Est-Sud depuis Z1
    fillRect(grid, 1,  16, 9,  21, T_FLOOR); // Portail Ouest (à gauche -> Z6 Temple Solaire)

    // Falaises royales Nord-Ouest & Sud-Ouest encadrant l'approche du Temple
    fillRect(grid, 4, 4,  10, 8,  T_WALL);
    fillRect(grid, 4, 27, 10, 31, T_WALL);

    // Deux longs canaux sacrés parallèles bordant la Voie des Obélisques
    fillRect(grid, 12, 11, 25, 14, T_HAZARD);
    fillRect(grid, 12, 22, 25, 25, T_HAZARD);
    placeVBridge(grid, 18, 11, 14, 1); // Pont vers la Terrasse Pharaonique Nord
    placeVBridge(grid, 18, 22, 25, 1); // Pont vers les Sables Sacrés Sud

    // Broussailles désertiques
    fillEllipse(grid, 27, 18, 3.4, 2.4, T_GRASS, T_FLOOR);
    fillEllipse(grid, 14, 30, 3.8, 2.4, T_GRASS, T_FLOOR);
    fillEllipse(grid, 24, 6,  3.4, 2.2, T_GRASS, T_FLOOR);

    // Voie sacrée Est -> Ouest & bretelles Est-Nord / Est-Sud droites sur 3 cases
    carvePathLine(grid, 33, 10, 31, 10, 1);
    carvePathLine(grid, 31, 10, 28, 18, 1);
    carvePathLine(grid, 33, 25, 31, 25, 1);
    carvePathLine(grid, 31, 25, 28, 18, 1);
    carvePathLine(grid, 28, 18, 2,  18, 1);
    fillRect(grid, 5, 14, 7, 17, T_PATH); // Esplanade accueillante du Bivouac Ouest
    carvePathLine(grid, 18, 15, 18, 21, 1); // Raccord ponts Nord/Sud <-> Voie Royale
    fillRect(grid, 4, 4,  10, 8,  T_WALL);
    fillRect(grid, 4, 27, 10, 31, T_WALL);

    // Bivouac avancé à l'Ouest juste avant le Temple Solaire
    const campSpot = { x: 6, y: 15 };
    grid[campSpot.y][campSpot.x] = T_CAMP;

    const royalObelisks = [
      { x: 24, y: 16, kind: "obelisk" }, { x: 24, y: 20, kind: "obelisk" },
      { x: 14, y: 16, kind: "obelisk" }, { x: 14, y: 20, kind: "obelisk" },
      { x: 8,  y: 16, kind: "brazier" }, { x: 8,  y: 21, kind: "brazier" },
      { x: 15, y: 6,  kind: "pillar" },  { x: 21, y: 6,  kind: "pillar" }
    ];
    placeSolidProps(grid, [royalObelisks]);
    sealOuterBorder(grid);

    const passages = [];
    // Est-Nord -> Z4 Canyon Ouest (1, 17..19 -> arrivée 3, 17..19)
    pushTriplePassage(grid, passages, {
      id: "passage_desert_z5_to_z4", axis: "y",
      x: Z5_EN_TO_Z4.x, y: Z5_EN_TO_Z4.y, approachDx: -1,
      targetSectorIndex: 4, direction: "prev", kind: "ravine",
      label: "💧 Canyon des Mirages",
      destX: Z4_WEST_TO_Z5.x + 2, destY: Z4_WEST_TO_Z5.y, destDir: "right"
    });
    // Est-Sud -> Z1 Oasis Ouest (1, 19..21 -> arrivée 3, 19..21)
    pushTriplePassage(grid, passages, {
      id: "passage_desert_z5_to_z1", axis: "y",
      x: Z5_ES_TO_Z1.x, y: Z5_ES_TO_Z1.y, approachDx: -1,
      targetSectorIndex: 1, direction: "prev", kind: "piste",
      label: "🌴 Oasis des Palmiers",
      destX: Z1_WEST_TO_Z5.x + 2, destY: Z1_WEST_TO_Z5.y, destDir: "right"
    });
    // Gauche (Ouest) -> Z6 Temple Solaire Est (24, 12..14 -> arrivée 22, 12..14)
    pushTriplePassage(grid, passages, {
      id: "passage_desert_z5_to_z6", axis: "y",
      x: Z5_WEST_TO_Z6.x, y: Z5_WEST_TO_Z6.y, approachDx: 1,
      targetSectorIndex: 6, direction: "next", kind: "sanctuaire",
      label: "☀️ Temple Solaire (Boss)",
      destX: Z6_EAST_TO_Z5.x - 2, destY: Z6_EAST_TO_Z5.y, destDir: "left"
    });

    const startX = 32, startY = 10;
    const minibossSpot = { x: 18, y: 6 };
    const guardianChestSpot = { x: 18, y: 4 };
    const chestSpots = [
      { x: 26, y: 7 },
      { x: 18, y: 31 },
      { x: 26, y: 29 }
    ];
    const poiSpots = [
      { x: 15, y: 9,  type: "stele" },
      { x: 21, y: 27, type: "shrine" }
    ];
    clearSpots(grid, [{ x: startX, y: startY }, minibossSpot, guardianChestSpot, ...chestSpots, ...poiSpots], T_FLOOR);

    const targets = [
      campSpot,
      { x: Z5_EN_TO_Z4.x, y: Z5_EN_TO_Z4.y - 1 },     Z5_EN_TO_Z4,   { x: Z5_EN_TO_Z4.x, y: Z5_EN_TO_Z4.y + 1 },
      { x: Z5_ES_TO_Z1.x, y: Z5_ES_TO_Z1.y - 1 },     Z5_ES_TO_Z1,   { x: Z5_ES_TO_Z1.x, y: Z5_ES_TO_Z1.y + 1 },
      { x: Z5_WEST_TO_Z6.x, y: Z5_WEST_TO_Z6.y - 1 }, Z5_WEST_TO_Z6, { x: Z5_WEST_TO_Z6.x, y: Z5_WEST_TO_Z6.y + 1 },
      minibossSpot, guardianChestSpot, ...chestSpots, ...poiSpots
    ];
    for (const pt of targets) ensureReachable(grid, startX, startY, pt.x, pt.y);
    pruneIsolatedWalkablePockets(grid, startX, startY);

    return {
      mapSize: N, grid, startX, startY,
      bossX: -1, bossY: -1, hasBoss: false,
      hasMiniboss: true, minibossName: "Gardien Pharaonique",
      minibossSpot, guardianChestSpot, chestSpots, poiSpots,
      passages,
      sectorMeta: {
        sectorIndex: 5, sectorCount: DESERT_AREAS.length,
        id: "desert_vallee", name: "Vallée des Rois Ensevelis",
        role: "overworld", kind: "necropole", icon: "⚱️",
        hasBoss: false, isConnectedBiome: true, isAnnex: false
      },
      isConnectedBiome: true, isAnnex: false,
      areaId: "desert_vallee", themeHint: "desert_vallee",
      subzones: Z5_SUBZONES,
      patrolCount: 6, chestCount: 3, levelShift: 3, sectorProgress: 0.84,
      allowForgeShard: true,
      landmarks: { campSpot, royalObelisks }
    };
  }

  /* ==========================================================================
     Z6 : TEMPLE SOLAIRE (26×26 — ENTRÉE À DROITE, CHAUSSÉE VERS LA GAUCHE, BOSS À L'OUEST)
     ========================================================================== */
  function buildDesertTemple(zone, rng) {
    const N = Z6_SIZE;
    const grid = createGrid(N, T_WALL);

    // Parvis Est & Douve sacrée entourant l'enceinte occidentale du Temple
    fillRect(grid, 20, 8, 24, 18, T_FLOOR);
    fillRect(grid, 1,  4, 19, 22, T_HAZARD);

    // Enceinte rectangulaire continue à l'Ouest [2..15 × 6..20] ouverte à l'Est (x=15, y=12..14)
    fillRect(grid, 2, 6, 15, 20, T_WALL);
    fillRect(grid, 4, 9, 14, 17, T_FLOOR); // Salle hypostyle intérieure

    // Pont & Chaussée cérémonielle Est -> Ouest (y=12..14)
    placeHBridge(grid, 16, 19, 13, 1);
    fillRect(grid, 7, 12, 15, 14, T_PATH);
    carvePathLine(grid, 20, 13, 23, 13, 1);

    const bossX = 5, bossY = 13;
    grid[bossY][bossX] = T_ALTAR;

    const templePillars = [
      { x: 8,  y: 10, kind: "pillar" }, { x: 12, y: 10, kind: "pillar" },
      { x: 8,  y: 16, kind: "pillar" }, { x: 12, y: 16, kind: "pillar" }
    ];
    const braziers = [
      { x: 21, y: 11, kind: "brazier" }, { x: 21, y: 15, kind: "brazier" },
      { x: 6,  y: 10, kind: "brazier" }, { x: 6,  y: 16, kind: "brazier" }
    ];
    placeSolidProps(grid, [templePillars, braziers]);
    sealOuterBorder(grid);

    const passages = [];
    // Est -> Z5 Vallée des Rois Ouest (1, 17..19 -> arrivée 3, 17..19)
    pushTriplePassage(grid, passages, {
      id: "passage_desert_z6_to_z5", axis: "y",
      x: Z6_EAST_TO_Z5.x, y: Z6_EAST_TO_Z5.y, approachDx: -1,
      targetSectorIndex: 5, direction: "prev", kind: "necropole",
      label: "⚱️ Vallée des Rois Ensevelis",
      destX: Z5_WEST_TO_Z6.x + 2, destY: Z5_WEST_TO_Z6.y, destDir: "right"
    });

    const startX = 22, startY = 13;
    const chestSpots = [
      { x: 13, y: 9 },
      { x: 13, y: 17 }
    ];
    const poiSpots = [
      { x: 22, y: 9, type: "spring" }
    ];
    clearSpots(grid, [{ x: startX, y: startY }, ...chestSpots, ...poiSpots], T_FLOOR);

    const targets = [
      { x: Z6_EAST_TO_Z5.x, y: Z6_EAST_TO_Z5.y - 1 }, Z6_EAST_TO_Z5, { x: Z6_EAST_TO_Z5.x, y: Z6_EAST_TO_Z5.y + 1 },
      { x: bossX, y: bossY }, ...chestSpots, ...poiSpots
    ];
    for (const pt of targets) ensureReachable(grid, startX, startY, pt.x, pt.y);
    pruneIsolatedWalkablePockets(grid, startX, startY);

    return {
      mapSize: N, grid, startX, startY,
      bossX, bossY, hasBoss: true, hasMiniboss: false,
      chestSpots, poiSpots,
      passages,
      sectorMeta: {
        sectorIndex: 6, sectorCount: DESERT_AREAS.length,
        id: "desert_temple", name: "Temple Solaire",
        role: "boss", kind: "sanctuaire", icon: "☀️",
        hasBoss: true, isConnectedBiome: true, isAnnex: false
      },
      isConnectedBiome: true, isAnnex: false,
      areaId: "desert_temple", themeHint: "desert_temple",
      subzones: Z6_SUBZONES,
      patrolCount: 3, chestCount: 2, levelShift: 3, sectorProgress: 1.0,
      allowForgeShard: true,
      landmarks: {
        templeWalls: { x0: 2, y0: 6, x1: 15, y1: 20, portalSide: "east" },
        templeFloor: { x0: 4, y0: 9, x1: 14, y1: 17 },
        bossAltar: { x: bossX, y: bossY },
        templePillars,
        braziers
      }
    };
  }

  /* ==========================================================================
     Z7 : RELAIS CARAVANIER (22×22 — ANNEXE INTÉRIEURE EN ADOBE RELIÉE À Z1 NO)
     ========================================================================== */
  function buildDesertRelais(zone, rng) {
    const N = Z7_SIZE;
    const grid = createGrid(N, T_WALL);

    fillRect(grid, 3, 4, 18, 18, T_FLOOR);
    fillRect(grid, 9, 10, 12, 18, T_PATH);

    grid[7][10]  = T_WALL; grid[7][11]  = T_WALL;
    grid[10][4]  = T_WALL; grid[10][5]  = T_WALL;
    grid[10][16] = T_WALL; grid[10][17] = T_WALL;
    grid[14][3]  = T_WALL; grid[14][4]  = T_WALL;
    grid[14][17] = T_WALL; grid[14][18] = T_WALL;

    const relayProps = [
      { x: 3,  y: 6,  kind: "jar_spice" },  { x: 18, y: 6,  kind: "jar_water" },
      { x: 7,  y: 4,  kind: "bookcase" },   { x: 14, y: 4,  kind: "bookcase" },
      { x: 6,  y: 4,  kind: "plant_tall" }, { x: 15, y: 4,  kind: "plant_tall" },
      { x: 8,  y: 12, kind: "lantern" },    { x: 13, y: 12, kind: "lantern" },
      { x: 8,  y: 18, kind: "plant" },      { x: 13, y: 18, kind: "plant" },
      { x: 17, y: 18, kind: "trunk" },      { x: 18, y: 17, kind: "crate_pile" }
    ];
    placeSolidProps(grid, [relayProps]);
    sealOuterBorder(grid);

    const passages = [];
    // Double sortie Sud (10..11, 19) -> Parvis NO du Relais en Z1 (8..9, 11)
    pushDualPassage(grid, passages, {
      id: "passage_desert_z7_to_z1", axis: "x",
      x: Z7_EXIT.x, y: Z7_EXIT.y, approachDy: -1,
      targetSectorIndex: 1, direction: "prev", kind: "relay_exit",
      label: "🌴 Sortir vers l'Oasis des Palmiers",
      destX: Z1_RELAY_DOOR.x, destY: Z1_RELAY_DOOR.y + 2, destDir: "down"
    });

    const startX = 10, startY = 17;
    const chestSpots = [
      { x: 4,  y: 5 },
      { x: 17, y: 5 },
      { x: 4,  y: 17 }
    ];
    const poiSpots = [
      { x: 10, y: 5,  type: "spring" },
      { x: 16, y: 12, type: "shrine" }
    ];
    clearSpots(grid, [{ x: startX, y: startY }, ...chestSpots, ...poiSpots], T_FLOOR);

    const targets = [
      Z7_EXIT, { x: Z7_EXIT.x + 1, y: Z7_EXIT.y },
      ...chestSpots, ...poiSpots
    ];
    for (const pt of targets) ensureReachable(grid, startX, startY, pt.x, pt.y);
    pruneIsolatedWalkablePockets(grid, startX, startY);

    return {
      mapSize: N, grid, startX, startY,
      bossX: -1, bossY: -1, hasBoss: false, hasMiniboss: false,
      chestSpots, poiSpots,
      passages,
      sectorMeta: {
        sectorIndex: 7, sectorCount: DESERT_AREAS.length,
        id: "desert_relais", name: "Relais Caravanier",
        role: "annex", kind: "cabane", icon: "🏺",
        hasBoss: false, isConnectedBiome: true, isAnnex: true
      },
      isConnectedBiome: true, isAnnex: true,
      areaId: "desert_relais", themeHint: "desert_relais",
      subzones: Z7_SUBZONES,
      patrolCount: 2, chestCount: 3, levelShift: 2, sectorProgress: 0.72,
      allowForgeShard: false,
      landmarks: {
        exitDoor: { x0: Z7_EXIT.x, x1: Z7_EXIT.x + 1, y: Z7_EXIT.y },
        counter: { x0: 10, x1: 11, y: 7 },
        relayProps
      }
    };
  }


  /* ==========================================================================
     Z8 : GROTTE DE LA CATARACTE (26×26 — FALAISE NE À DROITE DE LA CASCADE Z4)
     ========================================================================== */
  function buildDesertGrotteCataracte(zone, rng) {
    const N = Z8_SIZE;
    const grid = createGrid(N, T_WALL);

    // Chambres rectangulaires étagées (murs Nord épais >= 4 cases pour des parois 2.5D propres)
    fillRect(grid, 7,  17, 18, 22, T_FLOOR); // Galerie des Embruns (entrée Sud 12..13, 23)
    fillRect(grid, 6,  10, 20, 17, T_FLOOR); // Grande salle de la Vasque Souterraine
    fillRect(grid, 2,  11, 6,  15, T_FLOOR); // Alcôve secrète Ouest (coffre 4,13)
    fillRect(grid, 18, 17, 23, 21, T_FLOOR); // Poche cristalline Sud-Est (coffre 21,19)
    fillRect(grid, 7,  4,  18, 10, T_FLOOR); // Sanctuaire de Cristal (Nord)

    // Vasque souterraine rectangulaire propre + ponton 2 cases aligné sur la sortie Sud
    fillRect(grid, 8,  11, 17, 15, T_HAZARD);
    fillRect(grid, 12, 11, 13, 15, T_BRIDGE);

    // Piste de dalles 2 cases reliant l'entrée Sud au Sanctuaire de Cristal + embranchement Est vers Z9
    fillRect(grid, 12, 16, 13, 22, T_PATH);
    fillRect(grid, 12, 5,  13, 10, T_PATH);
    fillRect(grid, 14, 19, 23, 20, T_PATH);

    const cavernProps = [
      { x: 10, y: 20, kind: "brazier" },    { x: 15, y: 20, kind: "brazier" },
      { x: 9,  y: 7,  kind: "brazier" },    { x: 16, y: 7,  kind: "brazier" },
      { x: 10, y: 5,  kind: "crystal" },    { x: 15, y: 5,  kind: "crystal" },
      { x: 19, y: 11, kind: "crystal" },    { x: 23, y: 17, kind: "crystal" },
      { x: 3,  y: 12, kind: "stalagmite" }, { x: 7,  y: 18, kind: "stalagmite" },
      { x: 18, y: 21, kind: "stalagmite" }, { x: 7,  y: 11, kind: "rock" },
      { x: 19, y: 16, kind: "rock" }
    ];
    placeSolidProps(grid, [cavernProps]);
    sealOuterBorder(grid);

    const passages = [];
    // Sortie Sud (12..13, 23) -> Z4 Canyon des Mirages (pied falaise NE à droite de la cascade : 26..27, 12)
    pushDualPassage(grid, passages, {
      id: "passage_desert_z8_to_z4", axis: "x",
      x: Z8_SOUTH_TO_Z4.x, y: Z8_SOUTH_TO_Z4.y, approachDy: -1,
      targetSectorIndex: 4, direction: "prev", kind: "cavern_exit",
      label: "💧 Canyon des Mirages",
      destX: Z4_CAVERN_TO_Z8.x, destY: Z4_CAVERN_TO_Z8.y + 2, destDir: "down"
    });
    // Tunnel Est (24, 19..20) -> Z9 Grotte du Lac Souterrain Ouest (3, 15..16)
    pushDualPassage(grid, passages, {
      id: "passage_desert_z8_to_z9", axis: "y",
      x: Z8_EAST_TO_Z9.x, y: Z8_EAST_TO_Z9.y, approachDx: -1,
      targetSectorIndex: 9, direction: "branch", kind: "cavern_tunnel",
      label: "🌊 Grotte du Lac Souterrain",
      destX: Z9_WEST_TO_Z8.x + 2, destY: Z9_WEST_TO_Z8.y, destDir: "right"
    });

    const startX = 12, startY = 21;
    const minibossSpot = { x: 13, y: 7 };
    const guardianChestSpot = { x: 13, y: 4 };
    const chestSpots = [
      { x: 4,  y: 13 },
      { x: 21, y: 17 },
      { x: 19, y: 13 }
    ];
    const poiSpots = [
      { x: 8,  y: 19, type: "spring" },
      { x: 17, y: 8,  type: "stele" }
    ];
    clearSpots(grid, [
      { x: startX, y: startY }, { x: startX + 1, y: startY },
      minibossSpot, guardianChestSpot, ...chestSpots, ...poiSpots
    ], T_FLOOR);

    const targets = [
      Z8_SOUTH_TO_Z4, { x: Z8_SOUTH_TO_Z4.x + 1, y: Z8_SOUTH_TO_Z4.y },
      Z8_EAST_TO_Z9, { x: Z8_EAST_TO_Z9.x, y: Z8_EAST_TO_Z9.y + 1 },
      minibossSpot, guardianChestSpot, ...chestSpots, ...poiSpots
    ];
    for (const pt of targets) ensureReachable(grid, startX, startY, pt.x, pt.y);
    pruneIsolatedWalkablePockets(grid, startX, startY);

    return {
      mapSize: N, grid, startX, startY,
      bossX: -1, bossY: -1, hasBoss: false,
      hasMiniboss: true, minibossName: "Gardien des Infiltrations",
      minibossSpot, guardianChestSpot, chestSpots, poiSpots,
      passages,
      sectorMeta: {
        sectorIndex: 8, sectorCount: DESERT_AREAS.length,
        id: "desert_grotte_cataracte", name: "Grotte de la Cataracte",
        role: "annex", kind: "galerie", icon: "💎",
        hasBoss: false, isConnectedBiome: true, isAnnex: true
      },
      isConnectedBiome: true, isAnnex: true,
      areaId: "desert_grotte_cataracte", themeHint: "desert_caverne",
      subzones: Z8_SUBZONES,
      patrolCount: 4, chestCount: 3, levelShift: 2, sectorProgress: 0.72,
      allowForgeShard: true,
      landmarks: {
        cavernExit: { x0: Z8_SOUTH_TO_Z4.x, x1: Z8_SOUTH_TO_Z4.x + 1, y: Z8_SOUTH_TO_Z4.y },
        amberVault: { x0: 8, y0: 4, x1: 17, y1: 9 },
        waterCenter: { x: 12.5, y: 13 },
        amberCenter: { x: 12.5, y: 6.5 },
        cavernProps
      }
    };
  }

  /* ==========================================================================
     Z9 : GROTTE DU LAC SOUTERRAIN (32×32 — PASSAGE CENTRAL RELIANT Z2 ↔ Z8)
     ========================================================================== */
  function buildDesertLacSouterrain(zone, rng) {
    const N = Z9_SIZE;
    const grid = createGrid(N, T_WALL);

    // Vaste lac souterrain entourant un chemin central droit (murs Nord/Sud épais de 5 cases)
    fillRect(grid, 2, 5, 29, 26, T_HAZARD);
    fillRect(grid, 2, 14, 4, 17, T_FLOOR);   // Quai Ouest (vers Z8)
    fillRect(grid, 27, 14, 29, 17, T_FLOOR); // Quai Est (vers Z2)
    fillRect(grid, 14, 13, 17, 18, T_FLOOR); // Belvédère central au milieu du lac
    fillRect(grid, 2, 15, 29, 16, T_PATH);   // Chaussée centrale Ouest <-> Est

    const cavernProps = [
      // Brasiers des deux quais d'accès
      { x: 3,  y: 14, kind: "brazier" }, { x: 3,  y: 17, kind: "brazier" },
      { x: 28, y: 14, kind: "brazier" }, { x: 28, y: 17, kind: "brazier" },
      // Encadrement du belvédère central
      { x: 14, y: 13, kind: "brazier" }, { x: 17, y: 13, kind: "brazier" },
      { x: 14, y: 18, kind: "crystal" }, { x: 17, y: 18, kind: "crystal" },
      // Cristaux, stalagmites et rochers émergeant du lac Nord
      { x: 7,  y: 8,  kind: "crystal" }, { x: 12, y: 9,  kind: "stalagmite" },
      { x: 19, y: 9,  kind: "stalagmite" }, { x: 24, y: 8, kind: "crystal" },
      { x: 9,  y: 11, kind: "rock" },    { x: 22, y: 11, kind: "rock" },
      // Cristaux, stalagmites et rochers émergeant du lac Sud
      { x: 7,  y: 23, kind: "crystal" }, { x: 12, y: 22, kind: "stalagmite" },
      { x: 19, y: 22, kind: "stalagmite" }, { x: 24, y: 23, kind: "crystal" },
      { x: 9,  y: 20, kind: "rock" },    { x: 22, y: 20, kind: "rock" }
    ];
    placeSolidProps(grid, [cavernProps]);
    sealOuterBorder(grid);

    const passages = [];
    // Tunnel Est (30, 15..16) -> Z2 Caverne des Sables Ouest (3, 10..11)
    pushDualPassage(grid, passages, {
      id: "passage_desert_z9_to_z2", axis: "y",
      x: Z9_EAST_TO_Z2.x, y: Z9_EAST_TO_Z2.y, approachDx: -1,
      targetSectorIndex: 2, direction: "prev", kind: "cavern_tunnel",
      label: "🕳️ Caverne des Sables",
      destX: Z2_WEST_TO_Z9.x + 2, destY: Z2_WEST_TO_Z9.y, destDir: "right"
    });
    // Tunnel Ouest (1, 15..16) -> Z8 Grotte de la Cataracte Est (22, 19..20)
    pushDualPassage(grid, passages, {
      id: "passage_desert_z9_to_z8", axis: "y",
      x: Z9_WEST_TO_Z8.x, y: Z9_WEST_TO_Z8.y, approachDx: 1,
      targetSectorIndex: 8, direction: "next", kind: "cavern_tunnel",
      label: "💎 Grotte de la Cataracte",
      destX: Z8_EAST_TO_Z9.x - 2, destY: Z8_EAST_TO_Z9.y, destDir: "left"
    });

    const startX = 28, startY = 15;
    const chestSpots = [
      { x: 16, y: 18 },
      { x: 2,  y: 17 },
      { x: 29, y: 14 }
    ];
    const poiSpots = [
      { x: 15, y: 13, type: "spring" },
      { x: 2,  y: 14, type: "stele" }
    ];
    clearSpots(grid, [
      { x: startX, y: startY }, { x: startX, y: startY + 1 },
      ...chestSpots, ...poiSpots
    ], T_FLOOR);
    // Réaffirmer la continuité de la chaussée centrale Ouest <-> Est
    fillRect(grid, 2, 15, 29, 16, T_PATH);

    const targets = [
      Z9_EAST_TO_Z2, { x: Z9_EAST_TO_Z2.x, y: Z9_EAST_TO_Z2.y + 1 },
      Z9_WEST_TO_Z8, { x: Z9_WEST_TO_Z8.x, y: Z9_WEST_TO_Z8.y + 1 },
      ...chestSpots, ...poiSpots
    ];
    for (const pt of targets) ensureReachable(grid, startX, startY, pt.x, pt.y);
    pruneIsolatedWalkablePockets(grid, startX, startY);

    return {
      mapSize: N, grid, startX, startY,
      bossX: -1, bossY: -1, hasBoss: false,
      hasMiniboss: false,
      chestSpots, poiSpots,
      passages,
      sectorMeta: {
        sectorIndex: 9, sectorCount: DESERT_AREAS.length,
        id: "desert_lac_souterrain", name: "Grotte du Lac Souterrain",
        role: "annex", kind: "galerie", icon: "🌊",
        hasBoss: false, isConnectedBiome: true, isAnnex: true
      },
      isConnectedBiome: true, isAnnex: true,
      areaId: "desert_lac_souterrain", themeHint: "desert_caverne",
      subzones: Z9_SUBZONES,
      patrolCount: 3, chestCount: 3, levelShift: 2, sectorProgress: 0.60,
      allowForgeShard: true,
      landmarks: {
        amberVault: { x0: 14, y0: 13, x1: 17, y1: 18 },
        waterCenter: { x: 15.5, y: 15.5 },
        amberCenter: { x: 15.5, y: 15.5 },
        lakeGlows: [
          { x: 15.5, y: 9.5,  r: 120 },
          { x: 15.5, y: 21.5, r: 120 },
          { x: 8,    y: 15.5, r: 84 },
          { x: 23,   y: 15.5, r: 84 }
        ],
        cavernProps
      }
    };
  }

  function findSubzoneAt(areaIndex, x, y) {
    const map = [
      Z0_SUBZONES, Z1_SUBZONES, Z2_SUBZONES, Z3_SUBZONES,
      Z4_SUBZONES, Z5_SUBZONES, Z6_SUBZONES, Z7_SUBZONES,
      Z8_SUBZONES, Z9_SUBZONES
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
    if (idx === 1) return buildDesertOasis(zone, rng);
    if (idx === 2) return buildDesertCaverne(zone, rng);
    if (idx === 3) return buildDesertErg(zone, rng);
    if (idx === 4) return buildDesertCanyon(zone, rng);
    if (idx === 5) return buildDesertVallee(zone, rng);
    if (idx === 6) return buildDesertTemple(zone, rng);
    if (idx === 7) return buildDesertRelais(zone, rng);
    if (idx === 8) return buildDesertGrotteCataracte(zone, rng);
    if (idx === 9) return buildDesertLacSouterrain(zone, rng);
    return buildDesertPorte(zone, rng);
  }

  window._WE.CONNECTED_BIOMES.desert = {
    zoneId: "desert",
    areas: DESERT_AREAS,
    buildArea,
    findSubzoneAt,
    isAreaRockyWall,
    isCavernEntranceTile,
    ERG_NORTH_CLIFF_Y,
    getErgNorthCliffBottom,
    isErgNorthCliff,
    CANYON_NORTH_CLIFF_Y,
    getCanyonNorthCliffBottom,
    isCanyonNorthCliff,
    AREA_ROCKY_RECTS,
    Z0_WEST_TO_Z1, Z0_NORTH_TO_Z3,
    Z1_EAST_TO_Z0, Z1_NORTH_TO_Z4, Z1_WEST_TO_Z5, Z1_RELAY_DOOR,
    Z2_SOUTH_TO_Z3, Z2_WEST_TO_Z9,
    Z3_SOUTH_TO_Z0, Z3_WEST_TO_Z4, Z3_CAVERN_TO_Z2,
    Z4_EAST_TO_Z3, Z4_SOUTH_TO_Z1, Z4_WEST_TO_Z5, Z4_CAVERN_TO_Z8,
    Z5_EN_TO_Z4, Z5_ES_TO_Z1, Z5_WEST_TO_Z6,
    Z6_EAST_TO_Z5,
    Z7_EXIT,
    Z8_SOUTH_TO_Z4, Z8_EAST_TO_Z9,
    Z9_WEST_TO_Z8, Z9_EAST_TO_Z2
  };
})();
