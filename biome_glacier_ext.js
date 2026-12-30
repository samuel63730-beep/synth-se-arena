/* BIOME 6 — L'ARCHIPEL GLACÉ (EXT : Z5..Z9 — v76b Phase A2)
   Remplace BUILDERS[5..9] et affine SUBZONES[5..9] via window._WE._glacierBuildHelpers :
   Z5 Pinède du Blizzard (38×38) | Z6 Corniche des Aurores (38×38) | Z7 Bastion de Givre (38×38)
   Z8 Intérieur Refuge Boréal (22×22) | Z9 Pic du Gardien Polaire (32×32, Boss snow_hare) */
(() => {
  "use strict";
  const H = window._WE && window._WE._glacierBuildHelpers;
  if (!H) return;

  const {
    T_FLOOR, T_PATH, T_WALL, T_GRASS, T_HAZARD, T_BRIDGE, T_ALTAR
  } = window._WE;

  const {
    BUILDERS, SUBZONES, SIZES,
    createGrid, inB, fillRect, drawCircle, fillEllipse,
    drawPath, sealBorder, cleanCliffContours,
    protectRect, ensurePassage, placeChest, placePoi, makeResult,
    Z1_N_TO_Z5, Z3_E_TO_Z5, Z3_N_TO_Z7, Z4_N_TO_Z7,
    Z5_S_TO_Z1, Z5_W_TO_Z3, Z5_N_TO_Z6,
    Z6_S_TO_Z5, Z6_W_TO_Z7,
    Z7_S_TO_Z3, Z7_W_TO_Z4, Z7_E_TO_Z6, Z7_N_TO_Z9,
    Z8_EXIT, Z9_S_TO_Z7, Z1_CHALET
  } = H;

  /* --- AFFINAGE DES SOUS-ZONES Z5..Z9 (alignées sur les nouveaux reliefs) --- */
  SUBZONES[5] = [
    { id: "abri_blizzard", name: "Abri du Blizzard", icon: "⛺", lvOffset: 3, bounds: { x0: 22, y0: 24, x1: 35, y1: 35 } },
    { id: "lac_gele", name: "Grand Lac Gelé", icon: "🧊", lvOffset: 3, bounds: { x0: 12, y0: 13, x1: 29, y1: 24 } },
    { id: "clairiere_sapin", name: "Clairière du Grand Sapin", icon: "🌲", lvOffset: 3, bounds: { x0: 20, y0: 4, x1: 35, y1: 13 } },
    { id: "nord_pinede", name: "Sentier des Aurores", icon: "❄️", lvOffset: 3, bounds: { x0: 4, y0: 1, x1: 19, y1: 13 } },
    { id: "lisiere_pinede", name: "Pinède du Blizzard", icon: "🌲", lvOffset: 2, bounds: { x0: 1, y0: 1, x1: 36, y1: 36 } }
  ];
  SUBZONES[6] = [
    { id: "crete_aurores", name: "Crête des Aurores", icon: "🌌", lvOffset: 4, bounds: { x0: 4, y0: 4, x1: 33, y1: 11 } },
    { id: "bivouac_aurores", name: "Bivouac des Aurores", icon: "⛺", lvOffset: 3, bounds: { x0: 14, y0: 15, x1: 33, y1: 22 } },
    { id: "passe_bastion", name: "Passe du Bastion", icon: "🏔️", lvOffset: 4, bounds: { x0: 1, y0: 15, x1: 13, y1: 22 } },
    { id: "paliers_corniche", name: "Paliers de la Corniche", icon: "❄️", lvOffset: 3, bounds: { x0: 4, y0: 25, x1: 34, y1: 36 } }
  ];
  SUBZONES[7] = [
    { id: "portail_pic", name: "Parvis du Grand Portail", icon: "👑", lvOffset: 4, bounds: { x0: 12, y0: 1, x1: 26, y1: 6 } },
    { id: "cour_bastion", name: "Cour d'Honneur", icon: "🏰", lvOffset: 4, bounds: { x0: 11, y0: 12, x1: 27, y1: 26 } },
    { id: "halte_garde", name: "Halte de la Garde", icon: "🔥", lvOffset: 4, bounds: { x0: 18, y0: 30, x1: 34, y1: 35 } },
    { id: "douves_bastion", name: "Douves Gelées", icon: "🧊", lvOffset: 4, bounds: { x0: 1, y0: 1, x1: 36, y1: 36 } }
  ];
  SUBZONES[8] = [
    { id: "salle_cheminee", name: "Salle du Foyer", icon: "🔥", lvOffset: 1, bounds: { x0: 2, y0: 3, x1: 12, y1: 19 } },
    { id: "etude_cartes", name: "Cabinet des Cartes", icon: "🗺️", lvOffset: 1, bounds: { x0: 13, y0: 3, x1: 19, y1: 12 } },
    { id: "dortoir_refuge", name: "Dortoir du Refuge", icon: "🛏️", lvOffset: 1, bounds: { x0: 13, y0: 13, x1: 19, y1: 19 } }
  ];
  SUBZONES[9] = [
    { id: "chaussee_polaire", name: "Chaussée Polaire", icon: "❄️", lvOffset: 4, bounds: { x0: 11, y0: 22, x1: 20, y1: 30 } },
    { id: "arene_gardien", name: "Autel du Gardien", icon: "👑", lvOffset: 5, bounds: { x0: 4, y0: 4, x1: 27, y1: 22 } }
  ];

  /* === Z5 — PINÈDE DU BLIZZARD (38×38, v79v Grand Arc) === */
  function buildZ5() {
    const N = SIZES[5], g = createGrid(N, T_WALL), prot = [];
    const fillGrass = (cx, cy, rx, ry) => {
      for (let y = Math.max(1, Math.floor(cy - ry)); y <= Math.min(N - 2, Math.ceil(cy + ry)); y++) {
        for (let x = Math.max(1, Math.floor(cx - rx)); x <= Math.min(N - 2, Math.ceil(cx + rx)); x++) {
          if (g[y][x] === T_FLOOR && ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.0) g[y][x] = T_GRASS;
        }
      }
    };
    const paintLandPath = (pts, w) => {
      const r0 = -Math.floor((w - 1) / 2), r1 = r0 + w - 1;
      for (let i = 0; i < pts.length - 1; i++) {
        const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
        const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
        for (let s = 0; s <= steps; s++) {
          const f = s / steps, cx = Math.round(x0 + (x1 - x0) * f), cy = Math.round(y0 + (y1 - y0) * f);
          for (let dy = r0; dy <= r1; dy++) for (let dx = r0; dx <= r1; dx++) {
            const nx = cx + dx, ny = cy + dy;
            if (!inB(g, nx, ny, 1)) continue;
            if (g[ny][nx] === T_FLOOR || g[ny][nx] === T_GRASS) g[ny][nx] = T_PATH;
          }
        }
      }
    };

    // 1. Grande clairière forestière centrale + 3 débouchés de liaison stricts
    fillRect(g, 5, 5, 33, 33, T_FLOOR);
    fillRect(g, 8, 32, 12, 36, T_FLOOR);  // débouché Sud -> Z1 Hameau Boréal
    fillRect(g, 1, 17, 6, 23, T_FLOOR);   // débouché Ouest -> Z3 Crevasses Givrées
    fillRect(g, 12, 1, 16, 6, T_FLOOR);   // débouché Nord -> Z6 Corniche des Aurores

    // 2. Massifs boisés denses (≥ 3 cases) & Abri du Blizzard solide (26..29, 25..27)
    fillRect(g, 1, 5, 4, 15, T_WALL);     // rideau boisé NO
    fillRect(g, 1, 24, 6, 31, T_WALL);    // rideau boisé SO
    fillRect(g, 14, 32, 19, 36, T_WALL);  // bosquet Sud-Central (seuil Hameau)
    fillRect(g, 18, 5, 22, 8, T_WALL);    // bosquet Nord-Central (sépare Sentier & Grand Sapin)
    fillRect(g, 34, 5, 36, 36, T_WALL);   // rideau boisé Est
    fillRect(g, 33, 5, 36, 7, T_WALL);    // arrondi coin NE
    fillRect(g, 33, 33, 36, 36, T_WALL);  // arrondi coin SE
    fillRect(g, 26, 25, 29, 27, T_WALL);  // Abri du Blizzard (4×3)

    // 3. Grand Lac Gelé organique (garde-fou strict : y <= 24, x <= 27)
    fillEllipse(g, 20, 19, 6.8, 5.4, T_HAZARD);
    fillEllipse(g, 22.5, 15.5, 3.0, 2.2, T_HAZARD);
    fillEllipse(g, 17.5, 22.0, 3.0, 2.2, T_HAZARD);
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      if (g[y][x] === T_HAZARD && (y > 24 || x > 27)) g[y][x] = T_FLOOR;
    }

    // 4. Grand Pont de Rondins Enneigé traversant le lac (x=15..25, y=18..20)
    for (let y = 18; y <= 20; y++) {
      for (let x = 15; x <= 25; x++) {
        if (g[y][x] === T_HAZARD) g[y][x] = T_BRIDGE;
      }
    }
    fillRect(g, 13, 18, 14, 20, T_PATH);
    fillRect(g, 26, 18, 27, 20, T_PATH);
    // Sécuriser les 4 berges adjacentes au pont (aucun pixel d'eau orphelin)
    for (const [bx, by] of [[13, 17], [14, 17], [26, 17], [27, 17], [13, 21], [14, 21], [26, 21], [27, 21]]) {
      if (g[by][bx] === T_HAZARD) g[by][bx] = T_FLOOR;
    }

    // 5. Congères de rencontre (uniquement sur T_FLOOR, hors axes principaux)
    fillGrass(7, 11, 2.2, 1.8);
    fillGrass(7, 25, 1.8, 1.6);
    fillGrass(15, 27, 2.4, 1.6);
    fillGrass(25, 8, 2.4, 1.6);
    fillGrass(32, 14, 1.6, 2.0);

    // 6. Réseau de sentiers lisibles sur terre uniquement
    paintLandPath([[10, 36], [10, 20]], 3);                     // Axe Sud -> Carrefour
    paintLandPath([[10, 20], [1, 20]], 3);                      // Axe Ouest -> Crevasses
    paintLandPath([[10, 20], [10, 10], [14, 10], [14, 1]], 3);  // Axe Nord -> Corniche
    paintLandPath([[10, 19], [13, 19]], 3);                     // Approche Ouest du Grand Pont
    paintLandPath([[27, 19], [30, 19]], 3);                     // Approche Est du Grand Pont
    paintLandPath([[30, 19], [30, 29], [27, 29], [23, 29], [10, 29]], 2); // Boucle Est -> Abri -> Sud
    paintLandPath([[30, 19], [30, 11], [28, 10], [14, 10]], 2); // Boucle Est -> Grand Sapin -> Nord
    paintLandPath([[29, 10], [31, 8]], 2);                      // Accès clairière coffre NE
    // Parvis dégagé devant l'Abri du Blizzard
    for (let y = 28; y <= 30; y++) for (let x = 25; x <= 30; x++) {
      if (g[y][x] === T_FLOOR || g[y][x] === T_GRASS) g[y][x] = T_PATH;
    }

    // 7. Protection des ouvertures, falaises Nord, Abri et parvis
    protectRect(prot, 8, 32, 12, 37);
    protectRect(prot, 1, 17, 6, 23);
    protectRect(prot, 12, 1, 16, 6);
    protectRect(prot, 0, 0, 11, 4);
    protectRect(prot, 17, 0, 37, 4);
    protectRect(prot, 0, 32, 6, 37);
    protectRect(prot, 26, 25, 29, 27);
    protectRect(prot, 24, 28, 31, 31);
    cleanCliffContours(g, prot);
    sealBorder(g);

    // Garantir thinHaz === 0 et thinWall === 0 strictement sur toute la grille
    for (let pass = 0; pass < 3; pass++) {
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
    }
    fillRect(g, 26, 25, 29, 27, T_WALL);
    for (let y = 28; y <= 30; y++) for (let x = 25; x <= 30; x++) g[y][x] = T_PATH;

    // 8. Passages stricts (coordonnées partagées Z1 / Z3 / Z6)
    const passages = [];
    ensurePassage(g, passages, { id: "g_z5_to_z1", axis: "x", x: Z5_S_TO_Z1.x, y: Z5_S_TO_Z1.y, approachDy: -1, target: 1, dir: "prev", kind: "stair_down", label: "🏘️ Hameau Boréal", destX: Z1_N_TO_Z5.x, destY: Z1_N_TO_Z5.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "g_z5_to_z3", axis: "y", x: Z5_W_TO_Z3.x, y: Z5_W_TO_Z3.y, approachDx: 1, target: 3, dir: "prev", kind: "path", label: "🏔️ Crevasses Givrées", destX: Z3_E_TO_Z5.x - 2, destY: Z3_E_TO_Z5.y, destDir: "left" });
    ensurePassage(g, passages, { id: "g_z5_to_z6", axis: "x", x: Z5_N_TO_Z6.x, y: Z5_N_TO_Z6.y, approachDy: 1, target: 6, dir: "next", kind: "path", label: "🌌 Corniche des Aurores", destX: Z6_S_TO_Z5.x, destY: Z6_S_TO_Z5.y - 2, destDir: "up" });

    // 9. Coffres, POIs & décors vérifiés hors obstacles
    const chests = [], pois = [];
    placeChest(chests, 6, 8);
    placeChest(chests, 31, 7, { rare: true });
    placeChest(chests, 32, 31);
    placePoi(pois, 18, 12, "stele");
    placePoi(pois, 23, 27, "shrine");

    const trees = [
      // Lisière Ouest & Nord-Ouest
      { x: 6, y: 11, kind: "pine_snow" }, { x: 6, y: 14, kind: "pine_sm" }, { x: 8, y: 7, kind: "pine_snow" },
      { x: 10, y: 7, kind: "pine_sm" }, { x: 6, y: 7, kind: "tree_bare" }, { x: 7, y: 15, kind: "bush" },
      // Lisière Sud-Ouest & seuil Sud
      { x: 8, y: 26, kind: "pine_snow" }, { x: 8, y: 30, kind: "pine_sm" }, { x: 13, y: 31, kind: "pine_snow" },
      { x: 17, y: 28, kind: "pine_snow" }, { x: 20, y: 28, kind: "pine_snow" }, { x: 22, y: 32, kind: "pine_sm" },
      { x: 24, y: 32, kind: "pine_snow" }, { x: 27, y: 32, kind: "pine_snow" }, { x: 30, y: 32, kind: "pine_sm" },
      // Clairière du Grand Sapin (Nord-Est)
      { x: 24, y: 7, kind: "pine_snow" }, { x: 26, y: 7, kind: "pine_sm" }, { x: 31, y: 7, kind: "pine_snow" },
      { x: 24, y: 12, kind: "bush" }, { x: 32, y: 10, kind: "pine_snow" },
      // Rive Est & abords de l'Abri du Blizzard
      { x: 32, y: 11, kind: "pine_snow" }, { x: 32, y: 16, kind: "pine_sm" }, { x: 32, y: 20, kind: "pine_snow" },
      { x: 32, y: 23, kind: "pine_snow" }, { x: 32, y: 26, kind: "pine_sm" }, { x: 32, y: 28, kind: "tree_bare" },
      // Sentinelles autour du Grand Lac Gelé
      { x: 12, y: 13, kind: "pine_snow" }, { x: 13, y: 24, kind: "pine_sm" }, { x: 19, y: 26, kind: "pine_snow" },
      { x: 27, y: 12, kind: "pine_snow" }, { x: 28, y: 23, kind: "bush" }
    ];

    return makeResult(5, g, 10, 33, {
      campSpot: { x: 27, y: 29 }, chestSpots: chests, poiSpots: pois,
      passages, patrolCount: 4, levelShift: 3, sectorProgress: 0.58, allowForgeShard: false,
      landmarks: {
        cliffHeights: [
          { x0: 0, y0: 0, x1: 12, y1: 4, h: 3 },
          { x0: 16, y0: 0, x1: 37, y1: 4, h: 3 },
          { x0: 0, y0: 32, x1: 6, y1: 37, h: 2 }
        ],
        shelterBuilding: {
          x0: 26, y0: 25, x1: 29, y1: 27,
          parvisX0: 24, parvisY0: 28, parvisX1: 31, parvisY1: 31,
          hearthX: 27, hearthY: 29
        },
        frozenLake: { cx: 20, cy: 19, rx: 6.8, ry: 5.4 },
        bridges: [
          { x0: 15, y0: 18, x1: 25, y1: 20, orient: "h", style: "pinede_bridge" }
        ],
        stairs: [
          { x0: 9, y0: 34, x1: 11, y1: 35, style: "snow" }
        ],
        trees,
        boulders: [
          { x: 15, y: 12, kind: "ice_rock_a" }, { x: 25, y: 12, kind: "ice_rock_b" },
          { x: 12, y: 26, kind: "ice_rock_b" }, { x: 32, y: 18, kind: "ice_rock_a" },
          { x: 17, y: 8, kind: "ice_rock_a" }, { x: 21, y: 26, kind: "ice_rock_b" }
        ],
        crystals: [
          { x: 12, y: 5 }, { x: 16, y: 5 }, { x: 23, y: 5 }, { x: 32, y: 9 }
        ],
        lanterns: [
          { x: 12, y: 17 }, { x: 12, y: 21 }, { x: 28, y: 17 }, { x: 28, y: 21 },
          { x: 25, y: 28 }, { x: 30, y: 28 },
          { x: 8, y: 33 }, { x: 12, y: 33 },
          { x: 4, y: 18 }, { x: 4, y: 22 },
          { x: 12, y: 7 }, { x: 16, y: 7 }
        ],
        fences: [
          { x: 25, y: 31 }, { x: 26, y: 31 }, { x: 29, y: 31 }, { x: 30, y: 31 }
        ],
        props: [
          { x: 25, y: 27, kind: "firewood" }, { x: 31, y: 27, kind: "crate_snow" },
          { x: 30, y: 26, kind: "barrel_ice" }, { x: 12, y: 32, kind: "snowman" },
          { x: 24, y: 11, kind: "stump" }, { x: 13, y: 27, kind: "stump" }
        ],
        signs: [{ x: 12, y: 22, text: "S : Hameau Boréal · O : Crevasses · N : Corniche · E : Lac & Abri" }],
        pinedeProps: [
          { x: 28, y: 7, kind: "giant_pine" },
          { x: 25, y: 29, kind: "wood_chop" },
          { x: 30, y: 27, kind: "skis_rack" },
          { x: 24, y: 30, kind: "snow_sled" },
          { x: 12, y: 31, kind: "trail_cairn" },
          { x: 6, y: 18, kind: "trail_cairn" },
          { x: 12, y: 9, kind: "trail_cairn" },
          { x: 29, y: 15, kind: "trail_cairn" },
          { x: 14, y: 15, kind: "frozen_reed" },
          { x: 25, y: 13, kind: "frozen_reed" },
          { x: 15, y: 24, kind: "frozen_reed" },
          { x: 24, y: 24, kind: "frozen_reed" }
        ]
      }
    });
  }

  /* === Z6 — CORNICHE DES AURORES (38×38, v79w Grand Arc : 3 paliers, Bivouac & Belvédère) === */
  function buildZ6() {
    const N = SIZES[6], g = createGrid(N, T_WALL), prot = [];
    const fillGrass = (cx, cy, rx, ry) => {
      for (let y = Math.max(1, Math.floor(cy - ry)); y <= Math.min(N - 2, Math.ceil(cy + ry)); y++) {
        for (let x = Math.max(1, Math.floor(cx - rx)); x <= Math.min(N - 2, Math.ceil(cx + rx)); x++) {
          if (g[y][x] === T_FLOOR && ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.0) g[y][x] = T_GRASS;
        }
      }
    };
    const paintLandPath = (pts, w) => {
      const r0 = -Math.floor((w - 1) / 2), r1 = r0 + w - 1;
      for (let i = 0; i < pts.length - 1; i++) {
        const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
        const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
        for (let s = 0; s <= steps; s++) {
          const f = s / steps, cx = Math.round(x0 + (x1 - x0) * f), cy = Math.round(y0 + (y1 - y0) * f);
          for (let dy = r0; dy <= r1; dy++) for (let dx = r0; dx <= r1; dx++) {
            const nx = cx + dx, ny = cy + dy;
            if (!inB(g, nx, ny, 1)) continue;
            if (g[ny][nx] === T_FLOOR || g[ny][nx] === T_GRASS) g[ny][nx] = T_PATH;
          }
        }
      }
    };

    // 1. Palier Sud (approche depuis Z5 Pinède du Blizzard au SE)
    fillRect(g, 5, 26, 33, 34, T_FLOOR);
    fillRect(g, 29, 34, 31, 36, T_FLOOR); // débouché SE strict (3 cases) -> Z5
    fillRect(g, 1, 26, 4, 36, T_WALL);
    fillRect(g, 34, 26, 36, 36, T_WALL);
    fillRect(g, 5, 34, 15, 36, T_WALL);
    fillRect(g, 16, 35, 28, 36, T_WALL);
    fillRect(g, 32, 35, 36, 36, T_WALL);

    // 2. Falaise Palier 1 -> Palier 2 (y=23..25, épaisseur 3) + 2 escaliers 3 cases
    fillRect(g, 1, 23, 36, 25, T_WALL);
    fillRect(g, 11, 23, 13, 25, T_PATH); // escalier Ouest
    fillRect(g, 26, 23, 28, 25, T_PATH); // escalier Est

    // 3. Palier Médian (Bivouac des Aurores & Passe du Bastion vers Z7 à l'Ouest)
    fillRect(g, 5, 15, 33, 22, T_FLOOR);
    fillRect(g, 4, 16, 5, 20, T_FLOOR);   // parvis intérieur des lanternes Ouest
    fillRect(g, 1, 17, 4, 19, T_FLOOR);   // débouché Ouest strict (3 cases) -> Z7
    fillRect(g, 21, 16, 24, 17, T_WALL);  // Pavillon du Bivouac des Aurores (4×2)

    // 4. Falaise Palier 2 -> Crête (y=12..14, épaisseur 3) + 2 escaliers 3 cases
    fillRect(g, 1, 12, 36, 14, T_WALL);
    fillRect(g, 15, 12, 17, 14, T_PATH); // grand escalier central (glace)
    fillRect(g, 28, 12, 30, 14, T_PATH); // escalier Est de la Crête (neige)

    // 5. Crête Nord (terrasse panoramique & Grand Belvédère sur le Gouffre Boréal)
    fillRect(g, 5, 7, 32, 11, T_FLOOR);
    fillRect(g, 14, 5, 23, 7, T_FLOOR);  // promontoire du Grand Belvédère
    fillRect(g, 3, 1, 34, 4, T_HAZARD);  // Gouffre Boréal Nord
    fillRect(g, 3, 5, 13, 6, T_HAZARD);  // Gouffre Boréal NO
    fillRect(g, 24, 5, 34, 6, T_HAZARD); // Gouffre Boréal NE

    // 6. Congères de rencontre (uniquement sur T_FLOOR, hors axes principaux)
    fillGrass(8, 29, 2.2, 1.8);
    fillGrass(20, 32, 2.4, 1.5);
    fillGrass(8, 21, 2.0, 1.2);
    fillGrass(31, 20, 2.0, 1.6);
    fillGrass(10, 9, 2.2, 1.4);
    fillGrass(26, 9, 2.0, 1.4);

    // 7. Réseau de sentiers lisibles sur terre uniquement
    paintLandPath([[30, 36], [30, 29], [27, 29], [12, 29]], 3);
    paintLandPath([[27, 29], [27, 22]], 3);
    paintLandPath([[12, 29], [12, 22]], 3);
    paintLandPath([[12, 29], [8, 31]], 2);

    paintLandPath([[1, 18], [12, 18], [12, 20], [27, 20], [27, 22]], 3);
    paintLandPath([[16, 20], [16, 11]], 3);
    paintLandPath([[27, 20], [29, 20], [29, 11]], 3);
    paintLandPath([[29, 18], [32, 17]], 2);
    // Parvis dégagé devant le Pavillon du Bivouac des Aurores
    for (let y = 18; y <= 21; y++) for (let x = 19; x <= 26; x++) {
      if (g[y][x] === T_FLOOR || g[y][x] === T_GRASS) g[y][x] = T_PATH;
    }

    paintLandPath([[16, 11], [16, 9], [29, 9], [29, 11]], 3);
    paintLandPath([[16, 9], [8, 9]], 2);
    // Terrasse dallée du Grand Belvédère
    for (let y = 6; y <= 9; y++) for (let x = 15; x <= 22; x++) {
      if (g[y][x] === T_FLOOR || g[y][x] === T_GRASS) g[y][x] = T_PATH;
    }

    // 8. Protection des ouvertures, falaises, escaliers, Bivouac & Belvédère
    protectRect(prot, 29, 34, 31, 37);
    protectRect(prot, 28, 35, 28, 37);
    protectRect(prot, 32, 35, 32, 37);
    protectRect(prot, 1, 17, 4, 19);
    protectRect(prot, 1, 16, 3, 16);
    protectRect(prot, 1, 20, 3, 20);
    protectRect(prot, 4, 16, 5, 20);
    protectRect(prot, 1, 23, 36, 25);
    protectRect(prot, 1, 12, 36, 14);
    protectRect(prot, 11, 23, 13, 25);
    protectRect(prot, 26, 23, 28, 25);
    protectRect(prot, 15, 12, 17, 14);
    protectRect(prot, 28, 12, 30, 14);
    protectRect(prot, 21, 16, 24, 17);
    protectRect(prot, 19, 18, 26, 21);
    protectRect(prot, 14, 5, 23, 9);
    cleanCliffContours(g, prot);
    sealBorder(g);

    // Garantir thinHaz === 0 et thinWall === 0 strictement sur toute la grille
    for (let pass = 0; pass < 3; pass++) {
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
    }
    // Réaffirmer le Pavillon, les 4 escaliers, le parvis du Bivouac & le Grand Belvédère
    fillRect(g, 21, 16, 24, 17, T_WALL);
    fillRect(g, 11, 23, 13, 25, T_PATH);
    fillRect(g, 26, 23, 28, 25, T_PATH);
    fillRect(g, 15, 12, 17, 14, T_PATH);
    fillRect(g, 28, 12, 30, 14, T_PATH);
    for (let y = 18; y <= 21; y++) for (let x = 19; x <= 26; x++) g[y][x] = T_PATH;
    for (let y = 6; y <= 9; y++) for (let x = 15; x <= 22; x++) g[y][x] = T_PATH;

    // 9. Passages stricts (coordonnées partagées Z5 / Z7)
    const passages = [];
    ensurePassage(g, passages, { id: "g_z6_to_z5", axis: "x", x: Z6_S_TO_Z5.x, y: Z6_S_TO_Z5.y, approachDy: -1, target: 5, dir: "prev", kind: "path", label: "🌲 Pinède du Blizzard", destX: Z5_N_TO_Z6.x, destY: Z5_N_TO_Z6.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "g_z6_to_z7", axis: "y", x: Z6_W_TO_Z7.x, y: Z6_W_TO_Z7.y, approachDx: 1, target: 7, dir: "next", kind: "stair_up", label: "🏰 Bastion de Givre", destX: Z7_E_TO_Z6.x - 2, destY: Z7_E_TO_Z6.y, destDir: "left" });

    // 10. Coffres, POIs & décors vérifiés hors obstacles
    const chests = [], pois = [];
    placeChest(chests, 7, 32);
    placeChest(chests, 32, 17);
    placeChest(chests, 7, 8, { rare: true });
    placePoi(pois, 14, 17, "stele");
    placePoi(pois, 19, 6, "shrine");

    return makeResult(6, g, 30, 32, {
      campSpot: { x: 22, y: 19 }, chestSpots: chests, poiSpots: pois,
      passages, patrolCount: 3, levelShift: 4, sectorProgress: 0.72, allowForgeShard: true,
      landmarks: {
        cliffHeights: [
          { x0: 0, y0: 23, x1: 10, y1: 25, h: 3 }, { x0: 14, y0: 23, x1: 25, y1: 25, h: 3 }, { x0: 29, y0: 23, x1: 37, y1: 25, h: 3 },
          { x0: 0, y0: 12, x1: 14, y1: 14, h: 4 }, { x0: 18, y0: 12, x1: 27, y1: 14, h: 4 }, { x0: 31, y0: 12, x1: 37, y1: 14, h: 4 },
          { x0: 0, y0: 0, x1: 2, y1: 11, h: 4 }, { x0: 35, y0: 0, x1: 37, y1: 11, h: 4 },
          { x0: 0, y0: 26, x1: 4, y1: 37, h: 2 }, { x0: 34, y0: 26, x1: 37, y1: 37, h: 2 },
          { x0: 5, y0: 34, x1: 15, y1: 37, h: 2 }, { x0: 16, y0: 35, x1: 27, y1: 37, h: 2 }
        ],
        bivouacPavilion: {
          x0: 21, y0: 16, x1: 24, y1: 17,
          parvisX0: 19, parvisY0: 18, parvisX1: 26, parvisY1: 21,
          hearthX: 22, hearthY: 19
        },
        auroraCompass: { x: 18, y: 8 },
        auroraViewpoints: [{ x: 15, y: 6 }, { x: 22, y: 6 }],
        stairs: [
          { x0: 11, y0: 23, x1: 13, y1: 25, style: "snow" },
          { x0: 26, y0: 23, x1: 28, y1: 25, style: "snow" },
          { x0: 15, y0: 12, x1: 17, y1: 14, style: "ice" },
          { x0: 28, y0: 12, x1: 30, y1: 14, style: "snow" }
        ],
        trees: [
          { x: 6, y: 28, kind: "pine_snow" }, { x: 17, y: 31, kind: "pine_sm" },
          { x: 22, y: 31, kind: "pine_snow" }, { x: 32, y: 28, kind: "pine_snow" },
          { x: 14, y: 32, kind: "pine_sm" }, { x: 24, y: 32, kind: "pine_snow" },
          { x: 6, y: 21, kind: "pine_snow" }, { x: 32, y: 21, kind: "pine_sm" },
          { x: 10, y: 20, kind: "pine_snow" }
        ],
        crystals: [
          { x: 14, y: 11 }, { x: 23, y: 11 }, { x: 31, y: 10 },
          { x: 5, y: 10 }, { x: 14, y: 5 }, { x: 23, y: 5 },
          { x: 19, y: 15 }, { x: 26, y: 15 }
        ],
        boulders: [
          { x: 16, y: 31, kind: "ice_rock_b" }, { x: 23, y: 26, kind: "ice_rock_a" },
          { x: 32, y: 29, kind: "ice_rock_a" }, { x: 6, y: 11, kind: "ice_rock_b" },
          { x: 27, y: 11, kind: "ice_rock_a" }
        ],
        lanterns: [
          { x: 28, y: 34 }, { x: 32, y: 34 },
          { x: 10, y: 26 }, { x: 14, y: 26 }, { x: 25, y: 26 }, { x: 29, y: 26 },
          { x: 19, y: 18 }, { x: 25, y: 18 },
          { x: 4, y: 16 }, { x: 4, y: 20 },
          { x: 14, y: 15 }, { x: 18, y: 15 }, { x: 27, y: 15 }, { x: 31, y: 15 },
          { x: 14, y: 7 }, { x: 23, y: 7 }
        ],
        fences: [
          { x: 19, y: 21 }, { x: 20, y: 21 }, { x: 25, y: 21 }, { x: 26, y: 21 }
        ],
        props: [
          { x: 20, y: 17, kind: "firewood" }, { x: 25, y: 17, kind: "crate_snow" },
          { x: 26, y: 17, kind: "barrel_ice" }
        ],
        signs: [
          { x: 27, y: 33, text: "SE : Pinède du Blizzard · N : Bivouac & Belvédère des Aurores" },
          { x: 6, y: 16, text: "O : Bastion de Givre · E : Bivouac des Aurores · N : Crête des Aurores" }
        ],
        cornicheProps: [
          { x: 16, y: 6, kind: "telescope" },
          { x: 21, y: 6, kind: "telescope" },
          { x: 14, y: 9, kind: "aurora_banner" },
          { x: 23, y: 9, kind: "aurora_banner" },
          { x: 10, y: 22, kind: "aurora_cairn" },
          { x: 29, y: 22, kind: "aurora_cairn" },
          { x: 8, y: 18, kind: "aurora_cairn" },
          { x: 25, y: 19, kind: "bivouac_sled" },
          { x: 19, y: 19, kind: "supply_rack" },
          { x: 9, y: 7, kind: "aurora_spire" },
          { x: 28, y: 7, kind: "aurora_spire" },
          { x: 17, y: 5, kind: "warm_brazier" },
          { x: 20, y: 5, kind: "warm_brazier" }
        ]
      }
    });
  }

  /* === Z7 — BASTION DE GIVRE (38×38, v79x Grand Arc : douves, 4 ponts, 4 tours, Cour d'Honneur & Grand Portail) === */
  function buildZ7() {
    const N = SIZES[7], g = createGrid(N, T_WALL), prot = [];
    const fillGrass = (cx, cy, rx, ry) => {
      for (let y = Math.max(1, Math.floor(cy - ry)); y <= Math.min(N - 2, Math.ceil(cy + ry)); y++) {
        for (let x = Math.max(1, Math.floor(cx - rx)); x <= Math.min(N - 2, Math.ceil(cx + rx)); x++) {
          if (g[y][x] === T_FLOOR && ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.0) g[y][x] = T_GRASS;
        }
      }
    };
    const paintLandPath = (pts, w) => {
      const r0 = -Math.floor((w - 1) / 2), r1 = r0 + w - 1;
      for (let i = 0; i < pts.length - 1; i++) {
        const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
        const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
        for (let s = 0; s <= steps; s++) {
          const f = s / steps, cx = Math.round(x0 + (x1 - x0) * f), cy = Math.round(y0 + (y1 - y0) * f);
          for (let dy = r0; dy <= r1; dy++) for (let dx = r0; dx <= r1; dx++) {
            const nx = cx + dx, ny = cy + dy;
            if (!inB(g, nx, ny, 1)) continue;
            if (g[ny][nx] === T_FLOOR || g[ny][nx] === T_GRASS) g[ny][nx] = T_PATH;
          }
        }
      }
    };

    // 1. Promenade extérieure continue & 4 débouchés stricts (falaises périphériques ≥ 3 cases)
    fillRect(g, 3, 5, 34, 34, T_FLOOR);
    fillRect(g, 13, 1, 25, 6, T_FLOOR);   // Parvis Nord -> Z9 Pic du Gardien Polaire
    fillRect(g, 13, 34, 15, 36, T_FLOOR); // Arrivée Sud -> Z3 Crevasses Givrées
    fillRect(g, 1, 16, 6, 22, T_FLOOR);   // Bouche de caverne Ouest -> Z4 Caverne des Cristaux
    fillRect(g, 32, 16, 36, 22, T_FLOOR); // Approche Est -> Z6 Corniche des Aurores

    // 2. Douves gelées continues (T_HAZARD) & île centrale de la citadelle (centrée sur 19, 19)
    fillRect(g, 7, 7, 31, 30, T_HAZARD);
    fillRect(g, 10, 11, 28, 27, T_FLOOR);

    // 3. Remparts monumentaux (épaisseur 2), 4 tours d'angle (4×4) & 4 portes (largeur 3)
    const stampFortress = () => {
      fillRect(g, 10, 11, 28, 12, T_WALL); // Rempart Nord
      fillRect(g, 10, 26, 28, 27, T_WALL); // Rempart Sud
      fillRect(g, 10, 11, 11, 27, T_WALL); // Rempart Ouest
      fillRect(g, 27, 11, 28, 27, T_WALL); // Rempart Est
      // Tours d'angle monumentales 4×4
      fillRect(g, 10, 11, 13, 14, T_WALL); // NO
      fillRect(g, 25, 11, 28, 14, T_WALL); // NE
      fillRect(g, 10, 24, 13, 27, T_WALL); // SO
      fillRect(g, 25, 24, 28, 27, T_WALL); // SE
      // 4 Portes de la citadelle (3 cases)
      fillRect(g, 18, 11, 20, 12, T_PATH); // Porte Nord
      fillRect(g, 18, 26, 20, 27, T_PATH); // Porte Sud
      fillRect(g, 10, 18, 11, 20, T_PATH); // Porte Ouest
      fillRect(g, 27, 18, 28, 20, T_PATH); // Porte Est
    };
    stampFortress();

    // 4. Quatre ponts fortifiés sur les douves gelées
    const stampBridges = () => {
      fillRect(g, 18, 7, 20, 10, T_BRIDGE);   // Pont Nord
      fillRect(g, 18, 28, 20, 30, T_BRIDGE);  // Pont Sud
      fillRect(g, 7, 18, 9, 20, T_BRIDGE);    // Pont Ouest
      fillRect(g, 29, 18, 31, 20, T_BRIDGE);  // Pont Est
    };
    stampBridges();

    // 5. Congères de rencontre (uniquement sur l'anneau extérieur, hors axes principaux)
    fillGrass(5, 32, 1.8, 1.4);
    fillGrass(4, 11, 1.4, 2.0);
    fillGrass(33, 11, 1.2, 2.0);
    fillGrass(30, 33, 2.0, 1.2);

    // 6. Voies pavées, Cour d'Honneur, Halte de la Garde & Parvis du Grand Portail
    paintLandPath([[14, 36], [14, 32], [19, 32], [19, 31]], 3);
    paintLandPath([[19, 32], [33, 32], [33, 19]], 2);
    paintLandPath([[14, 32], [5, 32], [5, 19]], 2);
    paintLandPath([[1, 19], [6, 19]], 3);
    paintLandPath([[36, 19], [32, 19]], 3);
    // Cour d'Honneur dallée & axes cardinaux symétriques
    fillRect(g, 14, 15, 24, 23, T_PATH);
    fillRect(g, 18, 11, 20, 27, T_PATH);
    fillRect(g, 10, 18, 28, 20, T_PATH);
    // Parvis monumental du Grand Portail & Parvis de la Halte de la Garde
    fillRect(g, 14, 2, 24, 6, T_PATH);
    fillRect(g, 18, 1, 20, 6, T_PATH);
    fillRect(g, 22, 31, 26, 33, T_PATH);

    // 7. Protection des remparts, ponts, parvis, ouvertures & falaises extérieures
    protectRect(prot, 10, 11, 28, 27);
    protectRect(prot, 18, 7, 20, 10);
    protectRect(prot, 18, 28, 20, 30);
    protectRect(prot, 7, 18, 9, 20);
    protectRect(prot, 29, 18, 31, 20);
    protectRect(prot, 13, 1, 25, 6);
    protectRect(prot, 13, 34, 15, 37);
    protectRect(prot, 1, 16, 6, 22);
    protectRect(prot, 32, 16, 36, 22);
    protectRect(prot, 0, 0, 12, 4);
    protectRect(prot, 26, 0, 37, 4);
    protectRect(prot, 0, 5, 2, 15);
    protectRect(prot, 0, 23, 2, 37);
    protectRect(prot, 35, 5, 37, 15);
    protectRect(prot, 35, 23, 37, 37);
    protectRect(prot, 3, 35, 12, 37);
    protectRect(prot, 16, 35, 34, 37);
    cleanCliffContours(g, prot);
    sealBorder(g);

    // Garantir thinHaz === 0 et thinWall === 0 strictement sur toute la grille
    for (let pass = 0; pass < 3; pass++) {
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
    }
    // Réaffirmer la géométrie critique du Bastion après nettoyage
    stampFortress();
    stampBridges();
    fillRect(g, 18, 11, 20, 27, T_PATH);
    fillRect(g, 10, 18, 28, 20, T_PATH);
    fillRect(g, 14, 2, 24, 6, T_PATH);
    fillRect(g, 18, 1, 20, 6, T_PATH);
    fillRect(g, 22, 31, 26, 33, T_PATH);

    // 8. Passages bidirectionnels stricts (coordonnées partagées Z3 / Z4 / Z6 / Z9)
    const passages = [];
    ensurePassage(g, passages, { id: "g_z7_to_z3", axis: "x", x: Z7_S_TO_Z3.x, y: Z7_S_TO_Z3.y, approachDy: -1, target: 3, dir: "prev", kind: "stair_down", label: "🏔️ Crevasses Givrées", destX: Z3_N_TO_Z7.x, destY: Z3_N_TO_Z7.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "g_z7_to_z4", axis: "y", x: Z7_W_TO_Z4.x, y: Z7_W_TO_Z4.y, approachDx: 1, target: 4, dir: "prev", kind: "cave_entry", label: "💎 Caverne des Cristaux", destX: Z4_N_TO_Z7.x, destY: Z4_N_TO_Z7.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "g_z7_to_z6", axis: "y", x: Z7_E_TO_Z6.x, y: Z7_E_TO_Z6.y, approachDx: -1, target: 6, dir: "prev", kind: "stair_down", label: "🌌 Corniche des Aurores", destX: Z6_W_TO_Z7.x + 2, destY: Z6_W_TO_Z7.y, destDir: "right" });
    ensurePassage(g, passages, { id: "g_z7_to_z9", axis: "x", x: Z7_N_TO_Z9.x, y: Z7_N_TO_Z9.y, approachDy: 1, width: 3, target: 9, dir: "next", kind: "boss_gate", label: "👑 Pic du Gardien Polaire", destX: Z9_S_TO_Z7.x, destY: Z9_S_TO_Z7.y - 2, destDir: "up" });

    // 9. Coffres, POIs & Halte de la Garde
    const chests = [], pois = [];
    placeChest(chests, 14, 15);
    placeChest(chests, 24, 15, { rare: true });
    placeChest(chests, 33, 32);
    placePoi(pois, 15, 22, "stele");
    placePoi(pois, 23, 22, "shrine");

    return makeResult(7, g, 14, 34, {
      campSpot: { x: 24, y: 32 },
      chestSpots: chests, poiSpots: pois, passages,
      patrolCount: 3, levelShift: 4, sectorProgress: 0.86, allowForgeShard: true,
      landmarks: {
        cliffHeights: [
          { x0: 10, y0: 11, x1: 13, y1: 14, h: 4 }, { x0: 25, y0: 11, x1: 28, y1: 14, h: 4 },
          { x0: 10, y0: 24, x1: 13, y1: 27, h: 4 }, { x0: 25, y0: 24, x1: 28, y1: 27, h: 4 },
          { x0: 14, y0: 11, x1: 17, y1: 12, h: 3 }, { x0: 21, y0: 11, x1: 24, y1: 12, h: 3 },
          { x0: 14, y0: 26, x1: 17, y1: 27, h: 3 }, { x0: 21, y0: 26, x1: 24, y1: 27, h: 3 },
          { x0: 10, y0: 15, x1: 11, y1: 17, h: 3 }, { x0: 10, y0: 21, x1: 11, y1: 23, h: 3 },
          { x0: 27, y0: 15, x1: 28, y1: 17, h: 3 }, { x0: 27, y0: 21, x1: 28, y1: 23, h: 3 },
          { x0: 0, y0: 0, x1: 12, y1: 4, h: 4 }, { x0: 26, y0: 0, x1: 37, y1: 4, h: 4 },
          { x0: 0, y0: 5, x1: 2, y1: 15, h: 3 }, { x0: 0, y0: 23, x1: 2, y1: 37, h: 3 },
          { x0: 35, y0: 5, x1: 37, y1: 15, h: 3 }, { x0: 35, y0: 23, x1: 37, y1: 37, h: 3 }
        ],
        caveEntries: [{ x: 1, y: 19, dir: "W", style: "ice" }],
        citadelGate: { x0: 18, x1: 20, y: 1, parvisX0: 14, parvisY0: 2, parvisX1: 24, parvisY1: 6, style: "frost_monumental" },
        ramparts: {
          x0: 10, y0: 11, x1: 28, y1: 27,
          gateNorthX0: 18, gateNorthX1: 20,
          gateSouthX0: 18, gateSouthX1: 20,
          gateWestY0: 18, gateWestY1: 20,
          gateEastY0: 18, gateEastY1: 20
        },
        bastionTowers: [
          { x0: 10, y0: 11, x1: 13, y1: 14, id: "nw" },
          { x0: 25, y0: 11, x1: 28, y1: 14, id: "ne" },
          { x0: 10, y0: 24, x1: 13, y1: 27, id: "sw" },
          { x0: 25, y0: 24, x1: 28, y1: 27, id: "se" }
        ],
        bastionCrest: { x: 19, y: 19 },
        courtyard: { x0: 12, y0: 13, x1: 26, y1: 25 },
        moat: { x0: 7, y0: 7, x1: 31, y1: 30, innerX0: 10, innerY0: 11, innerX1: 28, innerY1: 27 },
        bridges: [
          { x0: 18, y0: 28, x1: 20, y1: 30, orient: "v", style: "bastion_bridge" },
          { x0: 18, y0: 7, x1: 20, y1: 10, orient: "v", style: "bastion_bridge" },
          { x0: 7, y0: 18, x1: 9, y1: 20, orient: "h", style: "bastion_bridge" },
          { x0: 29, y0: 18, x1: 31, y1: 20, orient: "h", style: "bastion_bridge" }
        ],
        guardCamp: { hearthX: 24, hearthY: 32, x0: 22, y0: 31, x1: 26, y1: 33 },
        braziers: [
          { x: 16, y: 2 }, { x: 22, y: 2 }, { x: 16, y: 6 }, { x: 22, y: 6 },
          { x: 17, y: 13 }, { x: 21, y: 13 }, { x: 17, y: 25 }, { x: 21, y: 25 },
          { x: 17, y: 31 }, { x: 21, y: 31 }
        ],
        pillars: [
          { x: 15, y: 16, kind: "ice_pillar" }, { x: 23, y: 16, kind: "ice_pillar" },
          { x: 15, y: 20, kind: "ice_pillar" }, { x: 23, y: 20, kind: "ice_pillar" }
        ],
        lanterns: [
          { x: 12, y: 34 }, { x: 16, y: 34 },
          { x: 6, y: 17 }, { x: 6, y: 21 },
          { x: 32, y: 17 }, { x: 32, y: 21 },
          { x: 12, y: 17 }, { x: 12, y: 21 },
          { x: 26, y: 17 }, { x: 26, y: 21 }
        ],
        crystals: [
          { x: 13, y: 2 }, { x: 25, y: 2 }, { x: 13, y: 6 }, { x: 25, y: 6 },
          { x: 4, y: 6 }, { x: 34, y: 6 }, { x: 4, y: 26 }, { x: 34, y: 26 }
        ],
        signs: [
          { x: 16, y: 32, text: "S : Crevasses · N : Bastion & Grand Portail · E : Halte de la Garde" },
          { x: 17, y: 23, text: "O : Caverne des Cristaux · E : Corniche des Aurores · N : Pic du Gardien Polaire" }
        ],
        bastionProps: [
          { x: 15, y: 4, kind: "frost_statue" },
          { x: 23, y: 4, kind: "frost_statue" },
          { x: 16, y: 17, kind: "frost_statue" },
          { x: 22, y: 17, kind: "frost_statue" },
          { x: 17, y: 4, kind: "royal_banner" },
          { x: 21, y: 4, kind: "royal_banner" },
          { x: 13, y: 16, kind: "royal_banner" },
          { x: 25, y: 16, kind: "royal_banner" },
          { x: 13, y: 22, kind: "royal_banner" },
          { x: 25, y: 22, kind: "royal_banner" },
          { x: 14, y: 3, kind: "frost_obelisk" },
          { x: 24, y: 3, kind: "frost_obelisk" },
          { x: 15, y: 31, kind: "frost_obelisk" },
          { x: 28, y: 31, kind: "frost_obelisk" },
          { x: 26, y: 31, kind: "guard_tent" },
          { x: 22, y: 33, kind: "shield_stand" },
          { x: 26, y: 33, kind: "shield_stand" }
        ]
      }
    });
  }

  /* === Z8 — INTÉRIEUR REFUGE BORÉAL (22×22, Grand Chalet v79s) === */
  function buildZ8() {
    const N = SIZES[8], g = createGrid(N, T_WALL);
    fillRect(g, 2, 3, 19, 19, T_FLOOR);
    // Allées principales : entrée Sud -> couloir central -> parvis du foyer
    fillRect(g, 9, 14, 12, 19, T_PATH);
    fillRect(g, 10, 6, 11, 14, T_PATH);
    // Cloisons intérieures : Foyer/Cabinet des Cartes et paravent du Dortoir
    fillRect(g, 13, 3, 13, 7, T_WALL);
    fillRect(g, 15, 13, 19, 13, T_WALL);

    const interiorProps = [
      // Cuisine / garde-manger (Nord-Ouest)
      { kind: "pantry_shelf",    x: 2,  y: 3,  w: 3, h: 1 },
      { kind: "cooking_kettle",  x: 5,  y: 3,  w: 2, h: 2 },
      { kind: "wood_barrels",    x: 2,  y: 5,  w: 1, h: 2 },
      // Foyer monumental & fauteuil (Nord)
      { kind: "firewood_rack",   x: 7,  y: 3,  w: 1, h: 2 },
      { kind: "grand_fireplace", x: 8,  y: 3,  w: 4, h: 2, animated: true },
      { kind: "hearth_armchair", x: 12, y: 5,  w: 1, h: 1 },
      // Cabinet des cartes polaires (Nord-Est)
      { kind: "study_bookshelf", x: 14, y: 3,  w: 3, h: 1 },
      { kind: "globe_stand",     x: 19, y: 3,  w: 1, h: 2 },
      { kind: "polar_map_table", x: 15, y: 7,  w: 3, h: 2 },
      { kind: "chart_rack",      x: 19, y: 7,  w: 1, h: 2 },
      { kind: "study_stool",     x: 16, y: 9,  w: 1, h: 1 },
      // Table de banquet & chaises (Centre-Ouest)
      { kind: "chair_nw",        x: 4,  y: 10, w: 1, h: 1 },
      { kind: "chair_ne",        x: 6,  y: 10, w: 1, h: 1 },
      { kind: "banquet_table",   x: 4,  y: 11, w: 3, h: 2 },
      { kind: "chair_sw",        x: 4,  y: 13, w: 1, h: 1 },
      { kind: "chair_se",        x: 6,  y: 13, w: 1, h: 1 },
      // Vestiaire / accueil (Sud-Ouest)
      { kind: "coat_rack",       x: 2,  y: 16, w: 1, h: 2 },
      { kind: "welcome_bench",   x: 4,  y: 17, w: 2, h: 1 },
      { kind: "log_basket",      x: 2,  y: 19, w: 2, h: 1 },
      // Dortoir du Refuge (Sud-Est)
      { kind: "bed_crimson",     x: 17, y: 14, w: 2, h: 2 },
      { kind: "nightstand_a",    x: 19, y: 14, w: 1, h: 1 },
      { kind: "bed_teal",        x: 17, y: 17, w: 2, h: 2 },
      { kind: "nightstand_b",    x: 19, y: 17, w: 1, h: 1 },
      { kind: "foot_trunk",      x: 14, y: 19, w: 2, h: 1 }
    ];
    for (const it of interiorProps) fillRect(g, it.x, it.y, it.x + it.w - 1, it.y + it.h - 1, T_WALL);

    const npcSpots = [
      { id: "gardienne_freya",     name: "Gardienne Freya",     role: "keeper",  x: 9,  y: 6,  dir: "down" },
      { id: "cartographe_torvald", name: "Cartographe Torvald", role: "scholar", x: 14, y: 8,  dir: "right" },
      { id: "trappeur_halvar",     name: "Trappeur Halvar",     role: "trapper", x: 7,  y: 12, dir: "left" }
    ];
    for (const np of npcSpots) g[np.y][np.x] = T_WALL;

    sealBorder(g);

    const passages = [];
    ensurePassage(g, passages, {
      id: "g_z8_to_z1", axis: "x", x: Z8_EXIT.x, y: Z8_EXIT.y, approachDy: -1, width: 2,
      target: 1, dir: "prev", kind: "door_exit", label: "🏘️ Hameau Boréal",
      destX: Z1_CHALET.x, destY: Z1_CHALET.y + 2, destDir: "down"
    });

    const chests = [], pois = [];
    placeChest(chests, 3, 5);
    placeChest(chests, 18, 4);
    placePoi(pois, 7, 6, "shrine");
    placePoi(pois, 15, 11, "stele");

    return makeResult(8, g, 10, 17, {
      chestSpots: chests, poiSpots: pois, passages,
      patrolCount: 0, levelShift: 1, sectorProgress: 0.22, allowForgeShard: false,
      landmarks: {
        room: { x0: 2, y0: 3, x1: 19, y1: 19, style: "timber_lodge" },
        dividerX: 13,
        dividerEndY: 7,
        dormWallY: 13,
        dormWallX0: 15,
        rugs: [
          { x0: 8,  y0: 6,  x1: 11, y1: 8,  style: "hearth" },
          { x0: 10, y0: 9,  x1: 11, y1: 13, style: "runner" },
          { x0: 9,  y0: 14, x1: 12, y1: 18, style: "entry" },
          { x0: 3,  y0: 10, x1: 7,  y1: 13, style: "feast" },
          { x0: 15, y0: 6,  x1: 18, y1: 10, style: "study" },
          { x0: 15, y0: 15, x1: 16, y1: 18, style: "dorm" }
        ],
        interiorProps,
        npcSpots
      }
    });
  }

  /* === Z9 — PIC DU GARDIEN POLAIRE (32×32, v79y Grand Arc 10/10, Boss snow_hare) === */
  function buildZ9() {
    const N = SIZES[9], g = createGrid(N, T_HAZARD);

    // 1. Pics glacés périphériques (tous ≥ 3 tuiles d'épaisseur, ≥ 2 tuiles d'abîme de l'arène)
    // Monolithe Couronne Nord + contreforts
    fillRect(g, 13, 1, 17, 3, T_WALL);
    fillRect(g, 10, 1, 12, 2, T_WALL);
    fillRect(g, 18, 1, 20, 2, T_WALL);
    // 4 Massifs d'angle
    fillRect(g, 1, 1, 5, 5, T_WALL);
    fillRect(g, 25, 1, 30, 5, T_WALL);
    fillRect(g, 1, 24, 6, 30, T_WALL);
    fillRect(g, 24, 24, 30, 30, T_WALL);
    // 2 Éperons latéraux
    fillRect(g, 1, 11, 3, 17, T_WALL);
    fillRect(g, 27, 11, 30, 17, T_WALL);

    // 2. Arène circulaire grandiose centrée sur (15, 14)
    fillEllipse(g, 15, 14, 9.8, 8.2, T_FLOOR);

    // 3. Chaussée sacrée & Parvis Sud
    fillRect(g, 13, 29, 17, 30, T_PATH);
    fillRect(g, 14, 23, 16, 28, T_BRIDGE);
    fillRect(g, 13, 21, 17, 22, T_PATH);
    fillRect(g, 14, 17, 16, 21, T_PATH);

    // 4. Grand Dais runique & allées cérémonielles
    fillEllipse(g, 15, 13, 4.4, 3.8, T_PATH);
    fillRect(g, 8, 13, 11, 14, T_PATH);
    fillRect(g, 19, 13, 22, 14, T_PATH);
    fillRect(g, 14, 7, 16, 9, T_PATH);
    g[13][15] = T_ALTAR;

    sealBorder(g);

    // 5. Passage bidirectionnel strict vers Z7 (coordonnées partagées)
    const passages = [];
    ensurePassage(g, passages, {
      id: "g_z9_to_z7", axis: "x", x: Z9_S_TO_Z7.x, y: Z9_S_TO_Z7.y,
      approachDy: -1, width: 3, target: 7, dir: "prev", kind: "boss_gate",
      label: "🏰 Bastion de Givre", destX: Z7_N_TO_Z9.x, destY: Z7_N_TO_Z9.y + 2, destDir: "down"
    });
    // Réaffirmer le Parvis et la Chaussée Sacrée après ensurePassage
    for (let x = 14; x <= 16; x++) g[29][x] = T_PATH;
    for (let y = 23; y <= 28; y++) for (let x = 14; x <= 16; x++) g[y][x] = T_BRIDGE;

    // 6. Coffres & POIs
    const chests = [], pois = [];
    placeChest(chests, 8, 14);
    placeChest(chests, 22, 14, { rare: true });
    placePoi(pois, 11, 19, "stele");
    placePoi(pois, 19, 19, "shrine");

    return makeResult(9, g, 15, 27, {
      hasBoss: true, bossX: 15, bossY: 13,
      chestSpots: chests, poiSpots: pois, passages,
      patrolCount: 0, levelShift: 5, sectorProgress: 1.0, allowForgeShard: true,
      landmarks: {
        cliffHeights: [
          { x0: 13, y0: 0, x1: 17, y1: 3, h: 4 },
          { x0: 10, y0: 0, x1: 12, y1: 2, h: 4 }, { x0: 18, y0: 0, x1: 20, y1: 2, h: 4 },
          { x0: 0, y0: 0, x1: 5, y1: 5, h: 4 }, { x0: 25, y0: 0, x1: 31, y1: 5, h: 4 },
          { x0: 0, y0: 11, x1: 3, y1: 17, h: 3 }, { x0: 27, y0: 11, x1: 31, y1: 17, h: 3 },
          { x0: 0, y0: 24, x1: 6, y1: 31, h: 3 }, { x0: 24, y0: 24, x1: 31, y1: 31, h: 3 }
        ],
        peakCrown: { x0: 13, y0: 0, x1: 17, y1: 3 },
        arena: { cx: 15, cy: 14, rx: 9.8, ry: 8.2 },
        parvis: { x0: 13, y0: 29, x1: 17, y1: 30 },
        bossAltar: { x: 15, y: 13, radius: 4, style: "runic_frost", bossId: "snow_hare" },
        altarSpot: { x: 15, y: 13 },
        bridges: [{ x0: 14, y0: 23, x1: 16, y1: 28, orient: "v", style: "sacred_causeway" }],
        citadelGate: { x0: 14, x1: 16, y: 30, style: "frost_monumental" },
        signs: [
          { x: 13, y: 29, text: "S : Bastion de Givre · N : Chaussée Sacrée & Autel du Gardien Polaire" }
        ],
        crystals: [
          { x: 11, y: 2 }, { x: 19, y: 2 },
          { x: 4, y: 4 }, { x: 26, y: 4 },
          { x: 2, y: 14 }, { x: 28, y: 14 },
          { x: 5, y: 25 }, { x: 25, y: 25 }
        ],
        peakProps: [
          { x: 11, y: 8, kind: "runic_pillar" }, { x: 19, y: 8, kind: "runic_pillar" },
          { x: 8, y: 10, kind: "runic_pillar" }, { x: 22, y: 10, kind: "runic_pillar" },
          { x: 8, y: 17, kind: "runic_pillar" }, { x: 22, y: 17, kind: "runic_pillar" },
          { x: 12, y: 21, kind: "runic_pillar" }, { x: 18, y: 21, kind: "runic_pillar" },
          { x: 13, y: 30, kind: "aurora_brazier" }, { x: 17, y: 30, kind: "aurora_brazier" },
          { x: 13, y: 22, kind: "aurora_brazier" }, { x: 17, y: 22, kind: "aurora_brazier" },
          { x: 12, y: 16, kind: "aurora_brazier" }, { x: 18, y: 16, kind: "aurora_brazier" },
          { x: 12, y: 10, kind: "aurora_brazier" }, { x: 18, y: 10, kind: "aurora_brazier" },
          { x: 13, y: 7, kind: "aurora_brazier" }, { x: 17, y: 7, kind: "aurora_brazier" },
          { x: 13, y: 20, kind: "guardian_statue" }, { x: 17, y: 20, kind: "guardian_statue" },
          { x: 9, y: 12, kind: "guardian_statue" }, { x: 21, y: 12, kind: "guardian_statue" },
          { x: 10, y: 9, kind: "aurora_banner" }, { x: 20, y: 9, kind: "aurora_banner" },
          { x: 10, y: 19, kind: "aurora_banner" }, { x: 20, y: 19, kind: "aurora_banner" },
          { x: 15, y: 7, kind: "crystal_obelisk" },
          { x: 7, y: 14, kind: "crystal_obelisk" }, { x: 23, y: 14, kind: "crystal_obelisk" }
        ]
      }
    });
  }

  BUILDERS[5] = buildZ5;
  BUILDERS[6] = buildZ6;
  BUILDERS[7] = buildZ7;
  BUILDERS[8] = buildZ8;
  BUILDERS[9] = buildZ9;
})();
