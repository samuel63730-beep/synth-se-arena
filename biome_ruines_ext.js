/* BIOME 7 — RUINES OUBLIÉES (EXTENSION Z5..Z10 — v80k Grand Arc 11/11 Cité Solaire)
   Remplace les stubs BUILDERS[5..10] de biome_ruines.js via window._WE._ruinesBuildHelpers.
   Z5 Remparts d'Ivoire (38×38) | Z6 Galerie des Engrenages (38×38, annexe)
   Z7 Parvis de la Citadelle (38×38) | Z8 Antichambre du Souverain (36×36)
   Z9 Salle des Archives & Horlogerie (22×22, intérieur 2 PNJ) | Z10 Salle du Souverain Déchu (32×32, Boss steel_brute) */
window._WE = window._WE || {};

(() => {
  "use strict";
  const WE = window._WE;
  const H = WE._ruinesBuildHelpers;
  if (!H) return;

  const {
    T_FLOOR, T_PATH, T_WALL, T_GRASS, T_HAZARD, T_BRIDGE, T_CAMP, T_ALTAR, T_PASSAGE
  } = WE;

  const {
    BUILDERS, SUBZONES, SIZES,
    createGrid, fillRect, drawCircle, fillEllipse,
    drawPath, sealBorder, cleanCliffContours,
    protectRect, ensurePassage, placeChest, placePoi, makeResult,
    Z5_SW_TO_Z2, Z5_W_TO_Z3, Z5_N_TO_Z7,
    Z6_SW_TO_Z4, Z6_S_TO_Z3, Z6_E_TO_Z7, Z6_N_TO_Z8,
    Z7_S_TO_Z5, Z7_W_TO_Z6, Z7_N_TO_Z8,
    Z8_SW_TO_Z6, Z8_S_TO_Z7, Z8_N_TO_Z10,
    Z9_EXIT, Z10_S_TO_Z8,
    Z2_NE_TO_Z5, Z3_E_TO_Z5, Z4_N_TO_Z6, Z3_N_TO_Z6, Z1_ARCHIVES
  } = H;

  /* Affine les sous-zones de Z5..Z10 pour coller exactement à la topographie définitive */
  SUBZONES[5] = [
    { id: "parvis_aqueduc", name: "Porte de l'Aqueduc", icon: "🏛️", lvOffset: 2, bounds: { x0: 3, y0: 26, x1: 35, y1: 36 } },
    { id: "courtine_ivoire", name: "Courtine d'Ivoire", icon: "⚔️", lvOffset: 3, bounds: { x0: 1, y0: 14, x1: 35, y1: 25 } },
    { id: "chemin_ronde", name: "Chemin de Ronde", icon: "☀️", lvOffset: 3, bounds: { x0: 4, y0: 1, x1: 34, y1: 13 } }
  ];
  SUBZONES[6] = [
    { id: "vestibule_mecanique", name: "Vestibule de Laiton", icon: "🔩", lvOffset: 3, bounds: { x0: 4, y0: 25, x1: 33, y1: 36 } },
    { id: "salle_rouages", name: "Chambre des Rouages", icon: "⚙️", lvOffset: 3, bounds: { x0: 4, y0: 11, x1: 36, y1: 24 } },
    { id: "couloir_arbres", name: "Halle des Transmissions", icon: "☀️", lvOffset: 4, bounds: { x0: 11, y0: 1, x1: 27, y1: 10 } }
  ];
  SUBZONES[7] = [
    { id: "bivouac_citadelle", name: "Terrasse du Bivouac", icon: "⛺", lvOffset: 4, bounds: { x0: 4, y0: 24, x1: 34, y1: 36 } },
    { id: "esplanade_citadelle", name: "Esplanade du Soleil", icon: "☀️", lvOffset: 4, bounds: { x0: 1, y0: 12, x1: 34, y1: 23 } },
    { id: "porte_citadelle", name: "Porte de la Citadelle", icon: "🏰", lvOffset: 4, bounds: { x0: 4, y0: 1, x1: 34, y1: 11 } }
  ];
  SUBZONES[8] = [
    { id: "seuil_nef", name: "Terrasse de Garde", icon: "🏛️", lvOffset: 4, bounds: { x0: 5, y0: 25, x1: 30, y1: 34 } },
    { id: "nef_souverain", name: "Grande Nef Solaire", icon: "☀️", lvOffset: 5, bounds: { x0: 3, y0: 9, x1: 33, y1: 24 } },
    { id: "portail_souverain", name: "Portail du Souverain", icon: "👑", lvOffset: 5, bounds: { x0: 11, y0: 1, x1: 25, y1: 8 } }
  ];
  SUBZONES[9] = [
    { id: "salle_manuscrits", name: "Aile des Archives", icon: "📜", lvOffset: 1, bounds: { x0: 2, y0: 3, x1: 8, y1: 19 } },
    { id: "nef_astrolabe", name: "Nef de l'Astrolabe", icon: "☀️", lvOffset: 1, bounds: { x0: 9, y0: 3, x1: 12, y1: 19 } },
    { id: "atelier_orin", name: "Atelier d'Horlogerie", icon: "⚙️", lvOffset: 1, bounds: { x0: 13, y0: 3, x1: 19, y1: 19 } }
  ];
  SUBZONES[10] = [
    { id: "allee_trone", name: "Parvis & Pont Sacré", icon: "🌉", lvOffset: 5, bounds: { x0: 10, y0: 22, x1: 20, y1: 30 } },
    { id: "estrade_souverain", name: "Arène du Souverain", icon: "⚔️", lvOffset: 5, bounds: { x0: 5, y0: 9, x1: 25, y1: 21 } },
    { id: "trone_solaire", name: "Trône Solaire Déchu", icon: "👑", lvOffset: 5, bounds: { x0: 10, y0: 2, x1: 20, y1: 8 } }
  ];

  /* === Z5 — REMPARTS D'IVOIRE (38×38, overworld Cité Solaire) === */
  function buildZ5() {
    const N = SIZES[5], g = createGrid(N, T_WALL), prot = [];
    // 3 paliers fortifiés : Porte de l'Aqueduc (Sud), Courtine d'Ivoire (Médian), Chemin de Ronde (Nord)
    fillRect(g, 4, 26, 34, 35, T_FLOOR);
    fillRect(g, 9, 34, 13, 36, T_FLOOR);
    fillRect(g, 4, 14, 34, 23, T_FLOOR);
    fillRect(g, 1, 18, 5, 22, T_FLOOR);
    fillRect(g, 5, 4, 33, 11, T_FLOOR);
    fillRect(g, 18, 1, 22, 5, T_FLOOR);

    // Ouvertures d'escaliers (largeur 3) dans les 2 courtines (y=24..25 et y=12..13)
    fillRect(g, 10, 24, 12, 25, T_FLOOR); // Escalier Ouest Sud→Médian
    fillRect(g, 19, 24, 21, 25, T_FLOOR); // Escalier Central Sud→Médian (Arche Sud)
    fillRect(g, 19, 12, 21, 13, T_FLOOR); // Escalier Central Médian→Nord (Arche Nord)
    fillRect(g, 28, 12, 30, 13, T_FLOOR); // Escalier Est Médian→Nord

    // 3 Tours-Bastions monumentales (4×4) collées aux courtines/murs
    fillRect(g, 4, 26, 7, 29, T_WALL);    // Tour-Bastion SO
    fillRect(g, 31, 26, 34, 29, T_WALL);  // Tour-Bastion SE
    fillRect(g, 30, 4, 33, 7, T_WALL);    // Tour-Bastion du Signal NE

    // 4 Douves & bassins turquoise (bords nets, accolés aux courtines/murs)
    fillRect(g, 23, 26, 30, 35, T_HAZARD); // Douves Sud (isole la terrasse SE)
    fillRect(g, 25, 16, 34, 21, T_HAZARD); // Douves Est (traversées par le pont vertical Est)
    fillRect(g, 4, 14, 11, 17, T_HAZARD);  // Douve Ouest (borde l'arrivée du Cloître)
    fillRect(g, 5, 4, 12, 8, T_HAZARD);    // Bassin Miroir NO

    // Herbes hautes émeraude (avant les chemins pour ne jamais empiéter sur T_PATH ni les décors)
    fillEllipse(g, 16, 33, 2.2, 1.4, T_GRASS);
    fillEllipse(g, 13.5, 16, 1.3, 1.0, T_GRASS);
    fillEllipse(g, 13, 22, 1.4, 0.9, T_GRASS);
    fillEllipse(g, 25, 7, 2.1, 1.5, T_GRASS);
    g[33][14] = T_FLOOR; g[15][15] = T_FLOOR; g[16][15] = T_FLOOR;
    g[16][11] = T_HAZARD; g[17][11] = T_HAZARD;
    g[22][13] = T_FLOOR; g[7][23] = T_FLOOR;

    // Allées dallées, Esplanade des Guetteurs & 2 ponts droits alignés
    drawPath(g, [[11, 36], [11, 20], [1, 20]], 3, T_PATH, true);       // Axe Ouest (Z2 ↔ Z3)
    drawPath(g, [[11, 31], [20, 31], [20, 1]], 3, T_PATH, true);       // Axe Central Cérémoniel (→ Z7)
    fillRect(g, 16, 16, 22, 22, T_PATH);                               // Esplanade des Guetteurs (7×7)
    drawPath(g, [[11, 20], [19, 20]], 3, T_PATH, true);                // Jonction Ouest ↔ Esplanade
    drawPath(g, [[20, 31], [32, 31]], 2, T_PATH, true);                // Pont des Douves Sud (y=31..32)
    drawPath(g, [[32, 31], [32, 34]], 2, T_PATH, true);                // Terrasse SE
    drawPath(g, [[21, 22], [29, 22]], 2, T_PATH, true);                // Quai Sud Douves Est (y=22..23)
    drawPath(g, [[29, 22], [29, 9]], 3, T_PATH, true);                 // Pont Courtine Est + Escalier Est
    drawPath(g, [[21, 14], [29, 14]], 2, T_PATH, true);                // Quai Nord Douves Est (y=14..15)
    drawPath(g, [[29, 9], [14, 9], [14, 6]], 2, T_PATH, true);         // Chemin de Ronde Nord & belvédère
    drawPath(g, [[29, 9], [32, 9]], 2, T_PATH, true);                  // Accès coffre Signal NE
    drawPath(g, [[11, 33], [6, 33]], 2, T_PATH, true);                 // Accès coffre SO

    // Protection stricte contre cleanCliffContours
    protectRect(prot, 9, 32, 13, 37);
    protectRect(prot, 1, 17, 6, 23);
    protectRect(prot, 17, 1, 23, 6);
    protectRect(prot, 4, 26, 7, 29);
    protectRect(prot, 31, 26, 34, 29);
    protectRect(prot, 30, 4, 33, 7);
    protectRect(prot, 0, 24, 37, 25);
    protectRect(prot, 0, 12, 37, 13);
    protectRect(prot, 23, 26, 30, 35);
    protectRect(prot, 25, 16, 34, 21);
    protectRect(prot, 4, 14, 11, 17);
    protectRect(prot, 5, 4, 12, 8);
    cleanCliffContours(g, prot);
    sealBorder(g);

    const passages = [];
    ensurePassage(g, passages, {
      id: "r_z5_to_z2", axis: "x", x: Z5_SW_TO_Z2.x, y: Z5_SW_TO_Z2.y, approachDy: -1,
      target: 2, dir: "prev", kind: "stair_down", label: "🌉 Aqueduc Solaire",
      destX: Z2_NE_TO_Z5.x, destY: Z2_NE_TO_Z5.y + 2, destDir: "down"
    });
    ensurePassage(g, passages, {
      id: "r_z5_to_z3", axis: "y", x: Z5_W_TO_Z3.x, y: Z5_W_TO_Z3.y, approachDx: 1,
      target: 3, dir: "prev", kind: "path", label: "🌿 Cloître de Jade",
      destX: Z3_E_TO_Z5.x - 2, destY: Z3_E_TO_Z5.y, destDir: "left"
    });
    ensurePassage(g, passages, {
      id: "r_z5_to_z7", axis: "x", x: Z5_N_TO_Z7.x, y: Z5_N_TO_Z7.y, approachDy: 1,
      target: 7, dir: "next", kind: "stair_up", label: "🏰 Parvis de la Citadelle",
      destX: Z7_S_TO_Z5.x, destY: Z7_S_TO_Z5.y - 2, destDir: "up"
    });

    const chests = [], pois = [];
    placeChest(chests, 6, 33);
    placeChest(chests, 33, 33);
    placeChest(chests, 32, 9);
    placePoi(pois, 16, 28, "stele");
    placePoi(pois, 15, 6, "shrine");

    return makeResult(5, g, 11, 33, {
      chestSpots: chests, poiSpots: pois, passages,
      patrolCount: 3, levelShift: 3, sectorProgress: 0.54, allowForgeShard: false,
      landmarks: {
        southWestBastion: { x0: 4, y0: 26, x1: 7, y1: 29 },
        southEastBastion: { x0: 31, y0: 26, x1: 34, y1: 29 },
        northEastBastion: { x0: 30, y0: 4, x1: 33, y1: 7 },
        curtainRows: [{ y0: 24, y1: 25 }, { y0: 12, y1: 13 }],
        rampartArches: [
          { x0: 17, y0: 24, x1: 23, y1: 25, leftPier: { x0: 17, y0: 24, x1: 18, y1: 25 }, rightPier: { x0: 22, y0: 24, x1: 23, y1: 25 }, style: "south" },
          { x0: 17, y0: 12, x1: 23, y1: 13, leftPier: { x0: 17, y0: 12, x1: 18, y1: 13 }, rightPier: { x0: 22, y0: 12, x1: 23, y1: 13 }, style: "north" }
        ],
        watchPlaza: { x: 19, y: 19, r: 3.1 },
        bridges: [
          { x0: 23, y0: 31, x1: 30, y1: 32, orient: "h" },
          { x0: 28, y0: 16, x1: 30, y1: 21, orient: "v" }
        ],
        submergedGears: [
          { x: 26, y: 28, r: 1.25 },
          { x: 26, y: 18, r: 1.15 },
          { x: 32, y: 19, r: 1.20 },
          { x: 7, y: 15, r: 1.10 },
          { x: 8, y: 6, r: 1.25 }
        ],
        moatSpouts: [
          { x: 25, y: 26 }, { x: 28, y: 26 },
          { x: 6, y: 14 }, { x: 9, y: 14 },
          { x: 7, y: 4 }, { x: 10, y: 4 }
        ],
        signalBeacons: [
          { x: 9, y: 26 }, { x: 13, y: 26 },
          { x: 15, y: 16 }, { x: 23, y: 16 },
          { x: 17, y: 5 }, { x: 23, y: 5 }
        ],
        stairs: [
          { x0: 10, y0: 34, x1: 12, y1: 35, style: "stone" },
          { x0: 10, y0: 24, x1: 12, y1: 25, style: "stone" },
          { x0: 19, y0: 24, x1: 21, y1: 25, style: "stone" },
          { x0: 19, y0: 12, x1: 21, y1: 13, style: "stone" },
          { x0: 28, y0: 12, x1: 30, y1: 13, style: "stone" },
          { x0: 19, y0: 3, x1: 21, y1: 4, style: "stone" }
        ],
        pillars: [
          { x: 8, y: 31 }, { x: 14, y: 29 }, { x: 17, y: 26 }, { x: 22, y: 26 },
          { x: 16, y: 23 }, { x: 24, y: 19 }, { x: 17, y: 11 }, { x: 23, y: 11 },
          { x: 27, y: 11 }, { x: 31, y: 11 }
        ],
        brokenColumns: [
          { x: 19, y: 34 }, { x: 34, y: 35 }, { x: 13, y: 22 }, { x: 24, y: 17 }, { x: 22, y: 6 }
        ],
        statues: [
          { x: 15, y: 18, kind: "automaton" }, { x: 23, y: 18, kind: "warden" },
          { x: 17, y: 7, kind: "warden" }, { x: 23, y: 7, kind: "automaton" }
        ],
        braziers: [
          { x: 9, y: 35 }, { x: 13, y: 35 }, { x: 18, y: 28 }, { x: 22, y: 28 },
          { x: 3, y: 18 }, { x: 3, y: 22 }, { x: 24, y: 21 }, { x: 31, y: 23 },
          { x: 24, y: 16 }, { x: 31, y: 14 }
        ],
        lanterns: [
          { x: 14, y: 35 }, { x: 22, y: 33 }, { x: 31, y: 30 }, { x: 31, y: 34 },
          { x: 18, y: 2 }, { x: 22, y: 2 }
        ],
        banners: [
          { x: 9, y: 29, color: "emerald" }, { x: 13, y: 29, color: "terra" },
          { x: 17, y: 14, color: "emerald" }, { x: 32, y: 15, color: "terra" },
          { x: 18, y: 4, color: "terra" }, { x: 22, y: 4, color: "emerald" }
        ],
        fences: [
          { x: 6, y: 9 }, { x: 7, y: 9 }, { x: 8, y: 9 }, { x: 9, y: 9 }, { x: 10, y: 9 }, { x: 11, y: 9 }, { x: 12, y: 9 },
          { x: 5, y: 18 }, { x: 6, y: 18 }, { x: 7, y: 18 }, { x: 8, y: 18 }
        ],
        trees: [
          { x: 5, y: 30 }, { x: 4, y: 35 }, { x: 18, y: 35 }, { x: 21, y: 34 },
          { x: 34, y: 15 }, { x: 8, y: 11 }, { x: 27, y: 5 }, { x: 13, y: 4 }
        ],
        props: [
          { x: 7, y: 35, kind: "crate_ruin" }, { x: 15, y: 26, kind: "bench" },
          { x: 23, y: 20, kind: "gear_heap" }, { x: 34, y: 33, kind: "tablet_stack" },
          { x: 28, y: 6, kind: "monolith" }, { x: 13, y: 11, kind: "bench" }
        ],
        signs: [
          { x: 14, y: 33, text: "O : Cloître de Jade · N : Parvis de la Citadelle · SO : Aqueduc" },
          { x: 15, y: 14, text: "N : Chemin de Ronde · E : Tour du Signal" }
        ]
      }
    });
  }

  /* === Z6 — GALERIE DES ENGRENAGES (38×38, annexe mécanique Cité Solaire) === */
  function buildZ6() {
    const N = SIZES[6], g = createGrid(N, T_WALL), prot = [];
    // Vestibule de Laiton Sud (entrées Z4 SO & Z3 S séparées par un massif solide x=13..18)
    fillRect(g, 5, 26, 32, 32, T_FLOOR);
    fillRect(g, 6, 32, 12, 36, T_FLOOR);
    fillRect(g, 19, 32, 25, 36, T_FLOOR);

    // 3 ouvertures (largeur 3) dans la cloison Sud (y=24..25)
    fillRect(g, 8, 24, 10, 25, T_FLOOR);
    fillRect(g, 18, 24, 20, 25, T_FLOOR);
    fillRect(g, 29, 24, 31, 25, T_FLOOR);

    // Grande Chambre des Rouages centrale & galerie Est vers Z7
    fillRect(g, 5, 12, 32, 23, T_FLOOR);
    fillRect(g, 32, 17, 36, 21, T_FLOOR);

    // Arche centrale dans la cloison Nord (y=10..11) vers la Halle des Transmissions
    fillRect(g, 18, 10, 20, 11, T_FLOOR);
    fillRect(g, 12, 4, 26, 9, T_FLOOR);
    fillRect(g, 17, 1, 21, 4, T_FLOOR);

    // 2 Bassins de turbines turquoise (bords nets)
    fillRect(g, 6, 15, 14, 21, T_HAZARD);   // Bassin Ouest
    fillRect(g, 24, 15, 29, 22, T_HAZARD);  // Bassin Est

    // Herbes hautes émeraude (avant les chemins pour préserver T_PATH)
    fillEllipse(g, 6, 27.5, 1.6, 1.4, T_GRASS);
    fillEllipse(g, 14, 27.5, 1.9, 1.2, T_GRASS);
    fillEllipse(g, 25, 27.5, 1.9, 1.2, T_GRASS);
    fillEllipse(g, 6, 22.5, 1.4, 1.0, T_GRASS);
    fillEllipse(g, 25, 13, 1.4, 1.0, T_GRASS);
    g[13][27] = T_FLOOR; g[27][7] = T_FLOOR;

    // Allées dallées, Place de l'Horlogerie (7×7) & 2 ponts droits alignés
    drawPath(g, [[9, 36], [9, 13], [19, 13], [19, 1]], 3, T_PATH, true); // Pont vertical Ouest (x=8..10, y=15..21)
    drawPath(g, [[22, 36], [22, 30], [19, 30], [19, 13]], 3, T_PATH, true);
    fillRect(g, 16, 16, 22, 22, T_PATH);                                // Grand Mécanisme Solaire (7×7)
    drawPath(g, [[19, 19], [36, 19]], 3, T_PATH, true);                 // Pont horizontal Est (x=24..29, y=18..20)
    drawPath(g, [[9, 30], [30, 30]], 2, T_PATH, true);                  // Galerie basse (y=30..31)
    drawPath(g, [[30, 30], [30, 19]], 2, T_PATH, true);                 // Quai Est (x=30..31, hors bassin)
    drawPath(g, [[14, 6], [24, 6]], 2, T_PATH, true);                   // Axe des transmissions Nord (y=6..7)
    drawPath(g, [[9, 13], [6, 13]], 2, T_PATH, true);                   // Accès coffre NO

    // Protection stricte contre cleanCliffContours
    protectRect(prot, 7, 33, 11, 37);
    protectRect(prot, 20, 33, 24, 37);
    protectRect(prot, 33, 17, 37, 21);
    protectRect(prot, 17, 1, 21, 5);
    protectRect(prot, 13, 33, 18, 36);
    protectRect(prot, 0, 24, 37, 25);
    protectRect(prot, 0, 10, 37, 11);
    protectRect(prot, 6, 8, 9, 11);
    protectRect(prot, 29, 8, 32, 11);
    protectRect(prot, 6, 15, 14, 21);
    protectRect(prot, 24, 15, 29, 22);
    cleanCliffContours(g, prot);
    sealBorder(g);

    const passages = [];
    ensurePassage(g, passages, {
      id: "r_z6_to_z4", axis: "x", x: Z6_SW_TO_Z4.x, y: Z6_SW_TO_Z4.y, approachDy: -1,
      target: 4, dir: "prev", kind: "stair_down", label: "🗝️ Cryptes Englouties",
      destX: Z4_N_TO_Z6.x, destY: Z4_N_TO_Z6.y + 2, destDir: "down"
    });
    ensurePassage(g, passages, {
      id: "r_z6_to_z3", axis: "x", x: Z6_S_TO_Z3.x, y: Z6_S_TO_Z3.y, approachDy: -1,
      target: 3, dir: "prev", kind: "stair_down", label: "🌿 Cloître de Jade",
      destX: Z3_N_TO_Z6.x, destY: Z3_N_TO_Z6.y + 2, destDir: "down"
    });
    ensurePassage(g, passages, {
      id: "r_z6_to_z7", axis: "y", x: Z6_E_TO_Z7.x, y: Z6_E_TO_Z7.y, approachDx: -1,
      target: 7, dir: "next", kind: "path", label: "🏰 Parvis de la Citadelle",
      destX: Z7_W_TO_Z6.x + 2, destY: Z7_W_TO_Z6.y, destDir: "right"
    });
    ensurePassage(g, passages, {
      id: "r_z6_to_z8", axis: "x", x: Z6_N_TO_Z8.x, y: Z6_N_TO_Z8.y, approachDy: 1,
      target: 8, dir: "next", kind: "stair_up", label: "👑 Antichambre du Souverain",
      destX: Z8_SW_TO_Z6.x, destY: Z8_SW_TO_Z6.y - 2, destDir: "up"
    });

    const chests = [], pois = [];
    placeChest(chests, 6, 13);
    placeChest(chests, 31, 31);
    placeChest(chests, 25, 5, { rare: true });
    placePoi(pois, 13, 6, "stele");
    placePoi(pois, 27, 13, "shrine");
    g[13][27] = T_FLOOR;

    return makeResult(6, g, 22, 33, {
      chestSpots: chests, poiSpots: pois, passages,
      patrolCount: 3, levelShift: 3, sectorProgress: 0.65, allowForgeShard: true,
      landmarks: {
        pendulumPavilion: { x0: 6, y0: 8, x1: 9, y1: 11 },
        turbineTower: { x0: 29, y0: 8, x1: 32, y1: 11 },
        galleryDividers: [{ y0: 24, y1: 25 }, { y0: 10, y1: 11 }],
        clockworkArches: [
          { x0: 16, y0: 24, x1: 22, y1: 25, leftPier: { x0: 16, y0: 24, x1: 17, y1: 25 }, rightPier: { x0: 21, y0: 24, x1: 22, y1: 25 }, style: "south" },
          { x0: 16, y0: 10, x1: 22, y1: 11, leftPier: { x0: 16, y0: 10, x1: 17, y1: 11 }, rightPier: { x0: 21, y0: 10, x1: 22, y1: 11 }, style: "north" }
        ],
        horologyPlaza: { x: 19, y: 19, r: 3.15 },
        floorGears: [
          { x: 15.5, y: 6.5, r: 1.35, dir: 1, speed: 0.42 },
          { x: 22.5, y: 6.5, r: 1.35, dir: -1, speed: 0.42 },
          { x: 19, y: 29.5, r: 1.45, dir: 1, speed: 0.36 },
          { x: 14.5, y: 30, r: 1.15, dir: -1, speed: 0.50 },
          { x: 25.5, y: 30, r: 1.15, dir: -1, speed: 0.50 }
        ],
        transmissionShafts: [
          { x0: 15, y0: 6, x1: 23, y1: 6, orient: "h" },
          { x0: 14, y0: 30, x1: 26, y1: 30, orient: "h" },
          { x0: 19, y0: 13, x1: 19, y1: 16, orient: "v" },
          { x0: 19, y0: 22, x1: 19, y1: 27, orient: "v" }
        ],
        waterwheels: [
          { x: 12.5, y: 18, r: 1.45, dir: 1, speed: 0.72 },
          { x: 26.5, y: 16.3, r: 1.15, dir: -1, speed: 0.80 }
        ],
        submergedGears: [
          { x: 12.5, y: 20, r: 1.05 },
          { x: 6.5, y: 18, r: 0.95 },
          { x: 26.5, y: 21.5, r: 1.05 }
        ],
        turbineSpouts: [
          { x: 7, y: 15 }, { x: 12, y: 15 }, { x: 14, y: 15 },
          { x: 25, y: 15 }, { x: 28, y: 15 }
        ],
        oculi: [
          { x: 19, y: 19, r: 3.0 },
          { x: 19, y: 6.5, r: 2.3 },
          { x: 9, y: 30, r: 2.1 },
          { x: 22, y: 30, r: 2.1 }
        ],
        bridges: [
          { x0: 8, y0: 15, x1: 10, y1: 21, orient: "v" },
          { x0: 24, y0: 18, x1: 29, y1: 20, orient: "h" }
        ],
        stairs: [
          { x0: 8, y0: 34, x1: 10, y1: 35, style: "stone" },
          { x0: 21, y0: 34, x1: 23, y1: 35, style: "stone" },
          { x0: 18, y0: 24, x1: 20, y1: 25, style: "stone" },
          { x0: 18, y0: 10, x1: 20, y1: 11, style: "stone" },
          { x0: 18, y0: 2, x1: 20, y1: 3, style: "stone" }
        ],
        pillars: [
          { x: 7, y: 26 }, { x: 11, y: 26 }, { x: 17, y: 26 }, { x: 21, y: 26 },
          { x: 28, y: 26 }, { x: 32, y: 26 }, { x: 15, y: 15 }, { x: 23, y: 15 },
          { x: 15, y: 22 }, { x: 23, y: 22 }, { x: 17, y: 4 }, { x: 21, y: 4 },
          { x: 32, y: 17 }, { x: 32, y: 21 }
        ],
        statues: [
          { x: 15, y: 17, kind: "automaton" }, { x: 23, y: 17, kind: "automaton" },
          { x: 16, y: 9, kind: "warden" }, { x: 22, y: 9, kind: "warden" }
        ],
        braziers: [
          { x: 7, y: 33 }, { x: 11, y: 33 }, { x: 20, y: 33 }, { x: 24, y: 33 },
          { x: 15, y: 20 }, { x: 22, y: 14 }, { x: 17, y: 23 }, { x: 21, y: 23 },
          { x: 17, y: 8 }, { x: 21, y: 8 }, { x: 17, y: 2 }, { x: 21, y: 2 }
        ],
        lanterns: [
          { x: 12, y: 29 }, { x: 28, y: 29 }, { x: 5, y: 14 }, { x: 22, y: 12 },
          { x: 33, y: 17 }, { x: 33, y: 21 }, { x: 32, y: 29 }
        ],
        banners: [
          { x: 11, y: 28, color: "emerald" }, { x: 29, y: 28, color: "terra" },
          { x: 16, y: 23, color: "terra" }, { x: 22, y: 23, color: "emerald" },
          { x: 15, y: 4, color: "emerald" }, { x: 23, y: 4, color: "terra" }
        ],
        fences: [
          { x: 11, y: 22 }, { x: 12, y: 22 }, { x: 13, y: 22 }, { x: 14, y: 22 },
          { x: 24, y: 23 }, { x: 25, y: 23 }, { x: 26, y: 23 }, { x: 27, y: 23 }, { x: 28, y: 23 }
        ],
        props: [
          { x: 5, y: 29, kind: "clock_bench" }, { x: 16, y: 27, kind: "clock_console" },
          { x: 23, y: 27, kind: "clock_coil" }, { x: 27, y: 28, kind: "clock_anvil" },
          { x: 32, y: 27, kind: "gear_heap" }, { x: 5, y: 12, kind: "crate_ruin" },
          { x: 31, y: 13, kind: "tablet_stack" }, { x: 13, y: 9, kind: "clock_coil" },
          { x: 25, y: 9, kind: "clock_console" }, { x: 12, y: 4, kind: "gear_heap" },
          { x: 28, y: 32, kind: "bench" }
        ],
        signs: [
          { x: 12, y: 32, text: "O : Cryptes · S : Cloître · E : Parvis · N : Antichambre" },
          { x: 26, y: 32, text: "N : Chambre des Rouages · E : Parvis de la Citadelle" }
        ]
      }
    });
  }

  /* === Z7 — PARVIS DE LA CITADELLE (38×38, overworld monumental Cité Solaire) === */
  function buildZ7() {
    const N = SIZES[7], g = createGrid(N, T_WALL), prot = [];
    // Terrasse Sud du Bivouac & Esplanade/Porte de la Citadelle au Nord (symétrie autour de x=19)
    fillRect(g, 4, 24, 34, 35, T_FLOOR);
    fillRect(g, 18, 34, 22, 36, T_FLOOR);
    fillRect(g, 4, 4, 34, 21, T_FLOOR);
    fillRect(g, 1, 17, 5, 21, T_FLOOR);
    fillRect(g, 17, 1, 21, 5, T_FLOOR);

    // Ouvertures dans la courtine médiane (y=22..23) : Ouest, Centrale (Arche Triomphale), Est
    fillRect(g, 4, 22, 10, 23, T_FLOOR);
    fillRect(g, 17, 22, 21, 23, T_FLOOR);
    fillRect(g, 28, 22, 34, 23, T_FLOOR);

    // 2 Tours-Portes monumentales de la Citadelle (4×4) encadrant l'avenue royale (x=16..22)
    fillRect(g, 12, 4, 15, 7, T_WALL); // Tour Ouest de la Citadelle
    fillRect(g, 23, 4, 26, 7, T_WALL); // Tour Est de la Citadelle

    // 4 Bassins miroirs turquoise symétriques (bords nets)
    fillRect(g, 6, 28, 11, 32, T_HAZARD);  // Bassin SO
    fillRect(g, 27, 28, 32, 32, T_HAZARD); // Bassin SE
    fillRect(g, 6, 8, 11, 11, T_HAZARD);   // Bassin NO
    fillRect(g, 27, 8, 32, 11, T_HAZARD);  // Bassin NE

    // 4 Massifs d'herbes hautes émeraude (avant les chemins pour préserver T_PATH)
    fillEllipse(g, 14, 30, 2.0, 1.8, T_GRASS);
    fillEllipse(g, 24, 30, 2.0, 1.8, T_GRASS);
    fillEllipse(g, 13, 15, 2.2, 1.7, T_GRASS);
    fillEllipse(g, 25, 15, 2.2, 1.7, T_GRASS);

    // Grande Avenue Solaire, Rosace Impériale (7×7) & 4 ponts droits verticaux
    drawPath(g, [[20, 36], [20, 34], [19, 34], [19, 1]], 3, T_PATH, true); // Z5 → Z8
    fillRect(g, 16, 13, 22, 19, T_PATH);                                   // Rosace Impériale (7×7)
    drawPath(g, [[1, 19], [30, 19]], 3, T_PATH, true);                     // Arrivée Z6 → Esplanade
    drawPath(g, [[8, 34], [8, 5]], 2, T_PATH, true);                       // Axe & ponts Ouest (x=8..9)
    drawPath(g, [[29, 34], [29, 5]], 2, T_PATH, true);                     // Axe & ponts Est (x=29..30)
    drawPath(g, [[5, 34], [33, 34]], 2, T_PATH, true);                     // Promenade Sud (coffres SO/SE)
    drawPath(g, [[8, 25], [30, 25]], 2, T_PATH, true);                     // Allée du Bivouac & Stèle
    drawPath(g, [[8, 5], [5, 5]], 2, T_PATH, true);                        // Accès autel NO
    drawPath(g, [[29, 5], [32, 5]], 2, T_PATH, true);                      // Accès coffre rare NE

    // Protection stricte contre cleanCliffContours
    protectRect(prot, 17, 33, 23, 37);
    protectRect(prot, 1, 16, 6, 22);
    protectRect(prot, 16, 1, 22, 5);
    protectRect(prot, 12, 4, 15, 7);
    protectRect(prot, 23, 4, 26, 7);
    protectRect(prot, 0, 22, 37, 23);
    protectRect(prot, 6, 28, 11, 32);
    protectRect(prot, 27, 28, 32, 32);
    protectRect(prot, 6, 8, 11, 11);
    protectRect(prot, 27, 8, 32, 11);
    cleanCliffContours(g, prot);
    sealBorder(g);

    const passages = [];
    ensurePassage(g, passages, {
      id: "r_z7_to_z5", axis: "x", x: Z7_S_TO_Z5.x, y: Z7_S_TO_Z5.y, approachDy: -1,
      target: 5, dir: "prev", kind: "stair_down", label: "🏛️ Remparts d'Ivoire",
      destX: Z5_N_TO_Z7.x, destY: Z5_N_TO_Z7.y + 2, destDir: "down"
    });
    ensurePassage(g, passages, {
      id: "r_z7_to_z6", axis: "y", x: Z7_W_TO_Z6.x, y: Z7_W_TO_Z6.y, approachDx: 1,
      target: 6, dir: "prev", kind: "path", label: "🔩 Galerie des Engrenages",
      destX: Z6_E_TO_Z7.x - 2, destY: Z6_E_TO_Z7.y, destDir: "left"
    });
    ensurePassage(g, passages, {
      id: "r_z7_to_z8", axis: "x", x: Z7_N_TO_Z8.x, y: Z7_N_TO_Z8.y, approachDy: 1,
      target: 8, dir: "next", kind: "stair_up", label: "👑 Antichambre du Souverain",
      destX: Z8_S_TO_Z7.x, destY: Z8_S_TO_Z7.y - 2, destDir: "up"
    });

    const chests = [], pois = [];
    placeChest(chests, 5, 34);
    placeChest(chests, 33, 34);
    placeChest(chests, 32, 5, { rare: true });
    placePoi(pois, 23, 26, "stele");
    placePoi(pois, 6, 5, "shrine");

    return makeResult(7, g, 20, 33, {
      campSpot: { x: 15, y: 26 }, chestSpots: chests, poiSpots: pois, passages,
      patrolCount: 3, levelShift: 4, sectorProgress: 0.76, allowForgeShard: true,
      landmarks: {
        westCitadelTower: { x0: 12, y0: 4, x1: 15, y1: 7 },
        eastCitadelTower: { x0: 23, y0: 4, x1: 26, y1: 7 },
        curtainRows: [{ y0: 22, y1: 23 }],
        citadelArches: [
          { x0: 15, y0: 22, x1: 23, y1: 23, leftPier: { x0: 15, y0: 22, x1: 16, y1: 23 }, rightPier: { x0: 22, y0: 22, x1: 23, y1: 23 }, style: "triumph" },
          { x0: 15, y0: 5, x1: 23, y1: 6, style: "citadel_gate" }
        ],
        citadelPlaza: { x: 19, y: 16, r: 3.3 },
        bivouacSpot: { x: 15, y: 26 },
        bridges: [
          { x0: 8, y0: 28, x1: 9, y1: 32, orient: "v" },
          { x0: 29, y0: 28, x1: 30, y1: 32, orient: "v" },
          { x0: 8, y0: 8, x1: 9, y1: 11, orient: "v" },
          { x0: 29, y0: 8, x1: 30, y1: 11, orient: "v" }
        ],
        submergedGears: [
          { x: 6.5, y: 30, r: 1.15 },
          { x: 31.5, y: 30, r: 1.15 },
          { x: 6.5, y: 9.5, r: 1.10 },
          { x: 31.5, y: 9.5, r: 1.10 }
        ],
        moatSpouts: [
          { x: 6, y: 28 }, { x: 11, y: 28 },
          { x: 27, y: 28 }, { x: 32, y: 28 },
          { x: 6, y: 8 }, { x: 11, y: 8 },
          { x: 27, y: 8 }, { x: 32, y: 8 }
        ],
        citadelObelisks: [
          { x: 16, y: 32 }, { x: 22, y: 32 },
          { x: 15, y: 12 }, { x: 23, y: 12 },
          { x: 10, y: 6 }, { x: 28, y: 6 }
        ],
        stairs: [
          { x0: 19, y0: 34, x1: 21, y1: 35, style: "stone" },
          { x0: 7, y0: 22, x1: 9, y1: 23, style: "stone" },
          { x0: 18, y0: 22, x1: 20, y1: 23, style: "stone" },
          { x0: 29, y0: 22, x1: 31, y1: 23, style: "stone" },
          { x0: 18, y0: 3, x1: 20, y1: 4, style: "stone" }
        ],
        pillars: [
          { x: 17, y: 31 }, { x: 21, y: 31 },
          { x: 17, y: 24 }, { x: 21, y: 24 },
          { x: 16, y: 21 }, { x: 22, y: 21 },
          { x: 16, y: 11 }, { x: 22, y: 11 },
          { x: 16, y: 9 }, { x: 22, y: 9 },
          { x: 17, y: 3 }, { x: 21, y: 3 }
        ],
        brokenColumns: [
          { x: 12, y: 33 }, { x: 26, y: 33 },
          { x: 5, y: 15 }, { x: 33, y: 15 },
          { x: 33, y: 24 }
        ],
        statues: [
          { x: 16, y: 13, kind: "automaton" }, { x: 22, y: 13, kind: "automaton" },
          { x: 16, y: 8, kind: "warden" }, { x: 22, y: 8, kind: "warden" }
        ],
        braziers: [
          { x: 18, y: 33 }, { x: 22, y: 33 },
          { x: 17, y: 27 }, { x: 21, y: 27 },
          { x: 17, y: 17 }, { x: 21, y: 17 },
          { x: 17, y: 13 }, { x: 21, y: 13 },
          { x: 17, y: 4 }, { x: 21, y: 4 }
        ],
        lanterns: [
          { x: 13, y: 27 }, { x: 16, y: 27 },
          { x: 5, y: 17 }, { x: 5, y: 21 },
          { x: 11, y: 14 }, { x: 27, y: 14 },
          { x: 7, y: 4 }, { x: 31, y: 4 }
        ],
        banners: [
          { x: 16, y: 33, color: "emerald" }, { x: 23, y: 33, color: "terra" },
          { x: 15, y: 21, color: "terra" }, { x: 23, y: 21, color: "emerald" },
          { x: 17, y: 6, color: "emerald" }, { x: 21, y: 6, color: "terra" }
        ],
        fences: [
          { x: 6, y: 27 }, { x: 7, y: 27 }, { x: 10, y: 27 }, { x: 11, y: 27 },
          { x: 27, y: 27 }, { x: 28, y: 27 }, { x: 31, y: 27 }, { x: 32, y: 27 },
          { x: 6, y: 12 }, { x: 7, y: 12 }, { x: 10, y: 12 }, { x: 11, y: 12 },
          { x: 27, y: 12 }, { x: 28, y: 12 }, { x: 31, y: 12 }, { x: 32, y: 12 }
        ],
        trees: [
          { x: 4, y: 29 }, { x: 4, y: 32 }, { x: 34, y: 29 }, { x: 34, y: 32 },
          { x: 13, y: 33 }, { x: 25, y: 33 },
          { x: 4, y: 8 }, { x: 4, y: 11 }, { x: 34, y: 8 }, { x: 34, y: 11 },
          { x: 5, y: 14 }, { x: 33, y: 14 }
        ],
        props: [
          { x: 13, y: 26, kind: "crate_ruin" }, { x: 14, y: 27, kind: "bench" },
          { x: 24, y: 27, kind: "tablet_stack" }, { x: 25, y: 26, kind: "gear_heap" },
          { x: 6, y: 24, kind: "monolith" }, { x: 32, y: 24, kind: "monolith" },
          { x: 11, y: 16, kind: "bench" }, { x: 27, y: 16, kind: "bench" },
          { x: 5, y: 7, kind: "tablet_stack" }, { x: 33, y: 7, kind: "gear_heap" }
        ],
        signs: [
          { x: 22, y: 34, text: "O : Engrenages · S : Remparts d'Ivoire · N : Antichambre" },
          { x: 14, y: 21, text: "N : Grand Portail de la Citadelle · O : Galerie des Engrenages" }
        ]
      }
    });
  }

  /* === Z8 — ANTICHAMBRE DU SOUVERAIN (36×36, nef monumentale Cité Solaire) === */
  function buildZ8() {
    const N = SIZES[8], g = createGrid(N, T_WALL), prot = [];
    // Grandes douves sacrées turquoise ceignant la nef, les îlots et le portail
    fillRect(g, 3, 4, 33, 31, T_HAZARD);

    // Terrasse de Garde au Sud (relie Z6 au SO & Z7 au S)
    fillRect(g, 6, 26, 29, 33, T_FLOOR);
    fillRect(g, 8, 32, 12, 34, T_FLOOR);
    fillRect(g, 22, 32, 26, 34, T_FLOOR);

    // Grande Nef Solaire centrale (symétrie exacte autour de x=18)
    fillRect(g, 11, 10, 25, 22, T_FLOOR);

    // Îlots Reliquaires latéraux Ouest & Est
    fillRect(g, 5, 14, 8, 20, T_FLOOR);
    fillRect(g, 28, 14, 31, 20, T_FLOOR);

    // Plateforme du Grand Portail du Souverain au Nord
    fillRect(g, 12, 4, 24, 6, T_FLOOR);
    fillRect(g, 16, 2, 20, 3, T_FLOOR);
    fillRect(g, 17, 1, 19, 2, T_FLOOR);

    // Structures monumentales (T_WALL) : 2 Tours Souveraines, Montants, 2 Reliquaires, Piliers de l'Arche d'Honneur
    fillRect(g, 12, 0, 15, 3, T_WALL);   // Tour Souveraine Ouest (4×4)
    fillRect(g, 21, 0, 24, 3, T_WALL);   // Tour Souveraine Est (4×4)
    fillRect(g, 16, 0, 16, 1, T_WALL);   // Montant gauche du Grand Portail
    fillRect(g, 20, 0, 20, 1, T_WALL);   // Montant droit du Grand Portail
    fillRect(g, 5, 11, 8, 13, T_WALL);   // Chapelle-Reliquaire Ouest (4×3)
    fillRect(g, 28, 11, 31, 13, T_WALL); // Chapelle-Reliquaire Est (4×3)
    fillRect(g, 15, 21, 16, 22, T_WALL); // Pilier Ouest Arche d'Honneur
    fillRect(g, 20, 21, 21, 22, T_WALL); // Pilier Est Arche d'Honneur

    // 4 Massifs symétriques d'herbes hautes émeraude (avant les chemins pour préserver T_PATH)
    fillEllipse(g, 7.5, 27.5, 1.5, 1.2, T_GRASS);
    fillEllipse(g, 27.5, 27.5, 1.5, 1.2, T_GRASS);
    fillEllipse(g, 12.5, 20.5, 1.4, 1.2, T_GRASS);
    fillEllipse(g, 23.5, 20.5, 1.4, 1.2, T_GRASS);

    // Allées cérémonielles, Sceau Solaire (7×7) & 4 ponts droits alignés
    drawPath(g, [[10, 34], [10, 29], [18, 29], [18, 1]], 3, T_PATH, true); // Pont Sud (y=23..25) & Pont Nord (y=7..9)
    drawPath(g, [[24, 34], [24, 29], [18, 29]], 3, T_PATH, true);
    fillRect(g, 15, 13, 21, 19, T_PATH);                                   // Sceau Solaire du Souverain (7×7)
    drawPath(g, [[6, 16], [30, 16]], 3, T_PATH, true);                     // Ponts latéraux O (x=9..10) & E (x=26..27)
    drawPath(g, [[6, 16], [6, 19]], 2, T_PATH, true);
    drawPath(g, [[29, 16], [29, 19]], 2, T_PATH, true);
    drawPath(g, [[24, 30], [28, 30]], 2, T_PATH, true);
    drawPath(g, [[10, 30], [7, 30]], 2, T_PATH, true);

    // Protections strictes contre cleanCliffContours
    protectRect(prot, 8, 32, 12, 35);
    protectRect(prot, 22, 32, 26, 35);
    protectRect(prot, 12, 0, 24, 6);
    protectRect(prot, 5, 11, 8, 20);
    protectRect(prot, 28, 11, 31, 20);
    protectRect(prot, 11, 10, 25, 22);
    protectRect(prot, 6, 26, 29, 33);
    protectRect(prot, 15, 21, 16, 22);
    protectRect(prot, 20, 21, 21, 22);
    protectRect(prot, 3, 4, 33, 31);
    cleanCliffContours(g, prot);
    sealBorder(g);

    const passages = [];
    ensurePassage(g, passages, {
      id: "r_z8_to_z6", axis: "x", x: Z8_SW_TO_Z6.x, y: Z8_SW_TO_Z6.y, approachDy: -1,
      target: 6, dir: "prev", kind: "stair_down", label: "🔩 Galerie des Engrenages",
      destX: Z6_N_TO_Z8.x, destY: Z6_N_TO_Z8.y + 2, destDir: "down"
    });
    ensurePassage(g, passages, {
      id: "r_z8_to_z7", axis: "x", x: Z8_S_TO_Z7.x, y: Z8_S_TO_Z7.y, approachDy: -1,
      target: 7, dir: "prev", kind: "stair_down", label: "🏰 Parvis de la Citadelle",
      destX: Z7_N_TO_Z8.x, destY: Z7_N_TO_Z8.y + 2, destDir: "down"
    });
    ensurePassage(g, passages, {
      id: "r_z8_to_z10", axis: "x", x: Z8_N_TO_Z10.x, y: Z8_N_TO_Z10.y, approachDy: 1,
      target: 10, dir: "next", kind: "boss_gate", label: "⚔️ Salle du Souverain Déchu",
      destX: Z10_S_TO_Z8.x, destY: Z10_S_TO_Z8.y - 2, destDir: "up"
    });

    const chests = [], pois = [];
    placeChest(chests, 6, 19, { rare: true });
    placeChest(chests, 30, 19, { rare: true });
    placeChest(chests, 28, 30);
    placePoi(pois, 14, 11, "shrine");
    placePoi(pois, 14, 27, "stele");

    return makeResult(8, g, 18, 31, {
      chestSpots: chests, poiSpots: pois, passages,
      patrolCount: 3, levelShift: 4, sectorProgress: 0.88, allowForgeShard: true,
      landmarks: {
        westSovereignTower: { x0: 12, y0: 0, x1: 15, y1: 3 },
        eastSovereignTower: { x0: 21, y0: 0, x1: 24, y1: 3 },
        sovereignGateJambs: [
          { x0: 16, y0: 0, x1: 16, y1: 1, side: "L" },
          { x0: 20, y0: 0, x1: 20, y1: 1, side: "R" }
        ],
        westReliquary: { x0: 5, y0: 11, x1: 8, y1: 13 },
        eastReliquary: { x0: 28, y0: 11, x1: 31, y1: 13 },
        sovereignArches: [
          { x0: 15, y0: 21, x1: 21, y1: 22, leftPier: { x0: 15, y0: 21, x1: 16, y1: 22 }, rightPier: { x0: 20, y0: 21, x1: 21, y1: 22 }, style: "nave_arch" },
          { x0: 15, y0: 1, x1: 21, y1: 2, style: "sovereign_gate" }
        ],
        sovereignSeal: { x: 18, y: 16, r: 3.35 },
        bridges: [
          { x0: 17, y0: 23, x1: 19, y1: 25, orient: "v" },
          { x0: 17, y0: 7, x1: 19, y1: 9, orient: "v" },
          { x0: 9, y0: 15, x1: 10, y1: 17, orient: "h" },
          { x0: 26, y0: 15, x1: 27, y1: 17, orient: "h" }
        ],
        submergedGears: [
          { x: 6.5, y: 7.5, r: 1.35 },
          { x: 29.5, y: 7.5, r: 1.35 },
          { x: 6.5, y: 23.5, r: 1.25 },
          { x: 29.5, y: 23.5, r: 1.25 }
        ],
        moatSpouts: [
          { x: 12, y: 7 }, { x: 14, y: 7 }, { x: 22, y: 7 }, { x: 24, y: 7 },
          { x: 12, y: 23 }, { x: 14, y: 23 }, { x: 22, y: 23 }, { x: 24, y: 23 }
        ],
        sovereignGuards: [
          { x: 15, y: 5, side: "L" }, { x: 21, y: 5, side: "R" },
          { x: 15, y: 12, side: "L" }, { x: 21, y: 12, side: "R" }
        ],
        sovereignObelisks: [
          { x: 13, y: 31 }, { x: 21, y: 31 },
          { x: 12, y: 13 }, { x: 24, y: 13 },
          { x: 13, y: 5 }, { x: 23, y: 5 }
        ],
        stairs: [
          { x0: 9, y0: 32, x1: 11, y1: 33, style: "stone" },
          { x0: 23, y0: 32, x1: 25, y1: 33, style: "stone" },
          { x0: 17, y0: 2, x1: 19, y1: 3, style: "stone" }
        ],
        pillars: [
          { x: 11, y: 26 }, { x: 16, y: 26 }, { x: 20, y: 26 }, { x: 25, y: 26 },
          { x: 12, y: 11 }, { x: 24, y: 11 },
          { x: 12, y: 18 }, { x: 24, y: 18 },
          { x: 16, y: 4 }, { x: 20, y: 4 },
          { x: 5, y: 14 }, { x: 8, y: 14 }, { x: 28, y: 14 }, { x: 31, y: 14 }
        ],
        brokenColumns: [
          { x: 7, y: 32 }, { x: 28, y: 32 },
          { x: 12, y: 22 }, { x: 24, y: 22 },
          { x: 24, y: 6 }
        ],
        statues: [
          { x: 12, y: 27, kind: "automaton" }, { x: 24, y: 27, kind: "automaton" }
        ],
        braziers: [
          { x: 8, y: 32 }, { x: 12, y: 32 },
          { x: 22, y: 32 }, { x: 26, y: 32 },
          { x: 16, y: 27 }, { x: 20, y: 27 },
          { x: 16, y: 20 }, { x: 20, y: 20 },
          { x: 16, y: 11 }, { x: 20, y: 11 },
          { x: 16, y: 6 }, { x: 20, y: 6 },
          { x: 16, y: 3 }, { x: 20, y: 3 }
        ],
        lanterns: [
          { x: 15, y: 32 }, { x: 21, y: 32 },
          { x: 11, y: 14 }, { x: 25, y: 14 },
          { x: 8, y: 19 }, { x: 28, y: 19 },
          { x: 12, y: 4 }, { x: 24, y: 4 }
        ],
        banners: [
          { x: 9, y: 26, color: "emerald" }, { x: 26, y: 26, color: "terra" },
          { x: 14, y: 21, color: "terra" }, { x: 22, y: 21, color: "emerald" },
          { x: 15, y: 4, color: "emerald" }, { x: 21, y: 4, color: "terra" }
        ],
        fences: [
          { x: 6, y: 26 }, { x: 7, y: 26 }, { x: 8, y: 26 },
          { x: 27, y: 26 }, { x: 28, y: 26 }, { x: 29, y: 26 },
          { x: 13, y: 22 }, { x: 14, y: 22 }, { x: 22, y: 22 }, { x: 23, y: 22 },
          { x: 12, y: 10 }, { x: 13, y: 10 }, { x: 14, y: 10 },
          { x: 22, y: 10 }, { x: 23, y: 10 }, { x: 24, y: 10 }
        ],
        trees: [
          { x: 6, y: 32 }, { x: 29, y: 32 },
          { x: 6, y: 28 }, { x: 29, y: 28 },
          { x: 5, y: 20 }, { x: 31, y: 20 },
          { x: 11, y: 21 }, { x: 25, y: 21 }
        ],
        props: [
          { x: 7, y: 29, kind: "bench" }, { x: 28, y: 29, kind: "bench" },
          { x: 15, y: 27, kind: "tablet_stack" }, { x: 21, y: 27, kind: "gear_heap" },
          { x: 5, y: 18, kind: "monolith" }, { x: 31, y: 18, kind: "monolith" },
          { x: 13, y: 19, kind: "bench" }, { x: 23, y: 19, kind: "bench" },
          { x: 14, y: 6, kind: "tablet_stack" }, { x: 22, y: 6, kind: "gear_heap" }
        ],
        signs: [
          { x: 13, y: 32, text: "SO : Galerie des Engrenages · S : Parvis de la Citadelle · N : Portail du Souverain" },
          { x: 22, y: 20, text: "N : Salle du Souverain Déchu · O/E : Chapelles-Reliquaires" }
        ]
      }
    });
  }

  /* === Z9 — SALLE DES ARCHIVES & HORLOGERIE (22×22, v80c Grand Arc 3/11 Cité Solaire) === */
  function buildZ9() {
    const N = SIZES[9], g = createGrid(N, T_WALL), passages = [];
    fillRect(g, 2, 3, 19, 19, T_FLOOR);
    // Nef centrale en calcaire ivoire menant de la stèle vers la double porte Sud
    fillRect(g, 9, 5, 12, 19, T_PATH);

    const interiorProps = [
      // Horloge solaire centrale (Nord)
      { kind: "solar_clock_altar", x: 9, y: 3, w: 4, h: 1 },
      // Aile des Archives (Ouest)
      { kind: "emerald_planter",   x: 2, y: 3, w: 1, h: 1 },
      { kind: "tall_bookshelf_w",  x: 3, y: 3, w: 4, h: 1 },
      { kind: "scroll_rack",       x: 2, y: 7, w: 1, h: 2 },
      { kind: "reading_table",     x: 4, y: 8, w: 3, h: 2 },
      { kind: "study_lectern",     x: 4, y: 11, w: 1, h: 1 },
      { kind: "scroll_rack",       x: 2, y: 12, w: 1, h: 2 },
      { kind: "low_bookshelf_sw",  x: 3, y: 15, w: 3, h: 1 },
      { kind: "reading_bench",     x: 4, y: 17, w: 2, h: 1 },
      { kind: "emerald_planter",   x: 2, y: 18, w: 1, h: 1 },
      // Atelier d'Horlogerie (Est)
      { kind: "tall_bookshelf_e",  x: 15, y: 3, w: 4, h: 1 },
      { kind: "emerald_planter",   x: 19, y: 3, w: 1, h: 1 },
      { kind: "blueprint_table",   x: 15, y: 7, w: 3, h: 2 },
      { kind: "tool_cabinet",      x: 19, y: 7, w: 1, h: 2 },
      { kind: "solar_orrery",      x: 18, y: 11, w: 1, h: 2 },
      { kind: "gear_rack",         x: 19, y: 14, w: 1, h: 2 },
      { kind: "clockwork_bench",   x: 15, y: 15, w: 3, h: 2 },
      { kind: "brass_brazier",     x: 18, y: 18, w: 1, h: 1 },
      // Colonnade & vestibule Sud
      { kind: "ivory_lantern_pil", x: 8, y: 4, w: 1, h: 1 },
      { kind: "ivory_lantern_pil", x: 13, y: 4, w: 1, h: 1 },
      { kind: "ivory_lantern_pil", x: 8, y: 14, w: 1, h: 1 },
      { kind: "ivory_lantern_pil", x: 13, y: 14, w: 1, h: 1 },
      { kind: "brass_brazier",     x: 7, y: 18, w: 1, h: 1 },
      { kind: "brass_brazier",     x: 14, y: 18, w: 1, h: 1 }
    ];
    for (const it of interiorProps) fillRect(g, it.x, it.y, it.x + it.w - 1, it.y + it.h - 1, T_WALL);

    const npcSpots = [
      { id: "archiviste_solene", name: "Archiviste Solène", role: "scholar",  x: 6,  y: 11, dir: "down" },
      { id: "mecanicien_orin",   name: "Mécanicien Orin",   role: "mechanic", x: 15, y: 10, dir: "left" }
    ];
    for (const np of npcSpots) g[np.y][np.x] = T_WALL;

    sealBorder(g);

    ensurePassage(g, passages, {
      id: "r_z9_to_z1", axis: "x", x: Z9_EXIT.x, y: Z9_EXIT.y, approachDy: -1, width: 2,
      target: 1, dir: "prev", kind: "door_exit", label: "⚙️ Cour des Automates",
      destX: Z1_ARCHIVES.x, destY: Z1_ARCHIVES.y + 2, destDir: "down"
    });

    const chests = [], pois = [];
    placeChest(chests, 3, 6);
    placeChest(chests, 18, 6);
    placePoi(pois, 10, 6, "stele");
    placePoi(pois, 14, 6, "shrine");

    return makeResult(9, g, 10, 17, {
      chestSpots: chests, poiSpots: pois, passages,
      patrolCount: 0, levelShift: 1, sectorProgress: 0.20, allowForgeShard: false, solidNpcs: true,
      landmarks: {
        room: { x0: 2, y0: 3, x1: 19, y1: 19, style: "solar_archives" },
        astrolabe: { x: 10.5, y: 11.5, r: 2.35 },
        gearPit: { x: 16.5, y: 12.5, r: 1.45 },
        rugs: [
          { x0: 9, y0: 5, x1: 12, y1: 8, style: "emerald_gold" },
          { x0: 9, y0: 14, x1: 12, y1: 18, style: "emerald_gold" },
          { x0: 4, y0: 10, x1: 7, y1: 13, style: "emerald_gold" },
          { x0: 14, y0: 9, x1: 17, y1: 10, style: "turquoise_brass" }
        ],
        interiorProps,
        npcSpots
      }
    });
  }

  /* === Z10 — SALLE DU SOUVERAIN DÉCHU (32×32, Boss steel_brute — v80k Cité Solaire) === */
  function buildZ10() {
    const N = SIZES[10], g = createGrid(N, T_WALL), passages = [];
    // Bassin sacré turquoise ceignant toute l'arène circulaire
    fillRect(g, 2, 2, 29, 29, T_HAZARD);

    // 4 Tours Solaires d'angle (4×4 solides ancrées aux remparts)
    fillRect(g, 2, 2, 5, 5, T_WALL);
    fillRect(g, 26, 2, 29, 5, T_WALL);
    fillRect(g, 2, 26, 5, 29, T_WALL);
    fillRect(g, 26, 26, 29, 29, T_WALL);

    // Grande arène circulaire centrée sur x=15 (symétrie stricte)
    fillEllipse(g, 15, 14, 9.6, 8.4, T_FLOOR);

    // Estrade royale du Trône (Nord) & Grand Trône monumental solide (5×4 ancré au mur Nord)
    fillRect(g, 11, 6, 19, 8, T_FLOOR);
    fillRect(g, 13, 2, 17, 5, T_WALL);

    // Parvis d'entrée Sud & 2 Piliers de l'Arche Royale (2×2 solides)
    fillRect(g, 11, 27, 19, 30, T_FLOOR);
    fillRect(g, 11, 27, 12, 28, T_WALL);
    fillRect(g, 18, 27, 19, 28, T_WALL);

    // Chaussée sacrée Sud→Nord (pont droit 3×4 sur y=23..26), Sceau Astrolabe & allées coffres
    drawPath(g, [[15, 30], [15, 7]], 3, T_PATH, true);
    fillEllipse(g, 15, 13, 4.2, 4.0, T_PATH);
    drawPath(g, [[8, 13], [22, 13]], 2, T_PATH, true);
    sealBorder(g);

    ensurePassage(g, passages, {
      id: "r_z10_to_z8", axis: "x", x: Z10_S_TO_Z8.x, y: Z10_S_TO_Z8.y, approachDy: -1,
      target: 8, dir: "prev", kind: "boss_gate", label: "👑 Antichambre du Souverain",
      destX: Z8_N_TO_Z10.x, destY: Z8_N_TO_Z10.y + 2, destDir: "down"
    });

    const chests = [], pois = [];
    placeChest(chests, 8, 13, { rare: true });
    placeChest(chests, 22, 13, { rare: true });
    placePoi(pois, 12, 19, "stele");
    placePoi(pois, 18, 19, "shrine");

    return makeResult(10, g, 15, 28, {
      hasBoss: true, bossX: 15, bossY: 13,
      chestSpots: chests, poiSpots: pois, passages,
      patrolCount: 0, levelShift: 5, sectorProgress: 1.0, allowForgeShard: true,
      landmarks: {
        bossAltar: { x: 15, y: 13, radius: 3.2, style: "solar_sovereign" },
        altarSpot: { x: 15, y: 13 },
        throne: { x0: 13, y0: 2, x1: 17, y1: 5, style: "solar_sovereign", bossKey: "steel_brute" },
        throneDais: { x0: 11, y0: 6, x1: 19, y1: 8 },
        cornerTowers: [
          { x0: 2, y0: 2, x1: 5, y1: 5, variant: "north", side: "L" },
          { x0: 26, y0: 2, x1: 29, y1: 5, variant: "north", side: "R" },
          { x0: 2, y0: 26, x1: 5, y1: 29, variant: "south", side: "L" },
          { x0: 26, y0: 26, x1: 29, y1: 29, variant: "south", side: "R" }
        ],
        entryArch: {
          x0: 11, y0: 27, x1: 19, y1: 28,
          leftPier: { x0: 11, y0: 27, x1: 12, y1: 28 },
          rightPier: { x0: 18, y0: 27, x1: 19, y1: 28 }
        },
        sovereignArenaSeal: { x: 15, y: 13, r: 4.2 },
        bridges: [{ x0: 14, y0: 23, x1: 16, y1: 26, orient: "v" }],
        stairs: [
          { x0: 14, y0: 8, x1: 16, y1: 8, style: "stone" },
          { x0: 14, y0: 29, x1: 16, y1: 29, style: "stone" }
        ],
        submergedGears: [
          { x: 6.5, y: 7.5, r: 1.5 },
          { x: 24.5, y: 7.5, r: 1.5 },
          { x: 7.5, y: 22.5, r: 1.4 },
          { x: 23.5, y: 22.5, r: 1.4 }
        ],
        moatSpouts: [
          { x: 8, y: 2 }, { x: 10, y: 2 }, { x: 20, y: 2 }, { x: 22, y: 2 },
          { x: 4, y: 6 }, { x: 27, y: 6 }
        ],
        throneGuards: [
          { x: 11, y: 7, side: "L" }, { x: 19, y: 7, side: "R" },
          { x: 12, y: 20, side: "L" }, { x: 18, y: 20, side: "R" }
        ],
        throneObelisks: [
          { x: 9, y: 9 }, { x: 21, y: 9 },
          { x: 9, y: 18 }, { x: 21, y: 18 }
        ],
        pillars: [
          { x: 12, y: 6 }, { x: 18, y: 6 },
          { x: 7, y: 11 }, { x: 23, y: 11 },
          { x: 7, y: 16 }, { x: 23, y: 16 },
          { x: 13, y: 22 }, { x: 17, y: 22 }
        ],
        braziers: [
          { x: 13, y: 28 }, { x: 17, y: 28 },
          { x: 13, y: 21 }, { x: 17, y: 21 },
          { x: 10, y: 13 }, { x: 20, y: 13 },
          { x: 13, y: 7 }, { x: 17, y: 7 },
          { x: 12, y: 10 }, { x: 18, y: 10 }
        ],
        lanterns: [
          { x: 13, y: 29 }, { x: 17, y: 29 },
          { x: 8, y: 15 }, { x: 22, y: 15 }
        ],
        banners: [
          { x: 12, y: 7, color: "emerald" }, { x: 18, y: 7, color: "terra" },
          { x: 11, y: 21, color: "terra" }, { x: 19, y: 21, color: "emerald" },
          { x: 12, y: 29, color: "emerald" }, { x: 18, y: 29, color: "terra" }
        ],
        fences: [
          { x: 11, y: 8 }, { x: 12, y: 8 }, { x: 13, y: 8 },
          { x: 17, y: 8 }, { x: 18, y: 8 }, { x: 19, y: 8 }
        ],
        trees: [
          { x: 6, y: 12 }, { x: 24, y: 12 },
          { x: 6, y: 16 }, { x: 24, y: 16 },
          { x: 11, y: 29 }, { x: 19, y: 29 }
        ],
        props: [
          { x: 9, y: 11, kind: "tablet_stack" }, { x: 21, y: 11, kind: "gear_heap" },
          { x: 10, y: 19, kind: "monolith" }, { x: 20, y: 19, kind: "monolith" }
        ]
      }
    });
  }

  BUILDERS[5] = buildZ5;
  BUILDERS[6] = buildZ6;
  BUILDERS[7] = buildZ7;
  BUILDERS[8] = buildZ8;
  BUILDERS[9] = buildZ9;
  BUILDERS[10] = buildZ10;
})();
