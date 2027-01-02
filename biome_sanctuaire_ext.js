/* BIOME 8 — SANCTUAIRE ASTRAL (Extension A2 : Z6..Z11 — v79c : 3 Îles Flottantes)
   Z6 Bassin des Étoiles (38×38, Île 2) | Z7 Cloître Solaire (38×38, Île 3) | Z8 Pont de l'Éther (38×38, Île 3)
   Z9 Vestibule des Astres (36×36, Île 3) | Z10 Observatoire Céleste (22×22, int.) | Z11 Cœur d'Éther (32×32, Boss) */
(() => {
  "use strict";
  const WE = window._WE || {};
  const H = WE._sanctuaireBuildHelpers;
  if (!H || !H.BUILDERS) return;

  const {
    T_FLOOR, T_PATH, T_WALL, T_GRASS, T_HAZARD, T_ALTAR, T_PASSAGE
  } = WE;
  const {
    BUILDERS, SUBZONES, SIZES,
    createGrid, fillRect, fillEllipse, drawPath,
    sealBorder, sealVoidBorder, cleanHazardSpecks,
    ensurePassage, placeAstralPortal, collectBridgeSpans,
    filterDecorList, sanitizeLandmarks, clearGrassUnderDecors, placeChest, placePoi, makeResult,
    Z3_N_TO_Z6, Z4_N_TO_Z6,
    Z6_SW_TO_Z4, Z6_S_TO_Z3, Z6_E_TO_Z7, Z6_N_TO_Z8,
    Z7_S_TO_Z5, Z7_W_TO_Z6, Z7_N_TO_Z8, Z7_NE_TO_Z9,
    Z8_S_TO_Z6, Z8_SE_TO_Z7, Z8_N_TO_Z9,
    Z9_S_TO_Z8, Z9_SW_TO_Z7, Z9_N_TO_Z11,
    Z10_EXIT, Z11_S_TO_Z9, Z1_OBS
  } = H;

  const sz = (id, name, icon, lvOffset, x0, y0, x1, y1) => ({ id, name, icon, lvOffset, bounds: { x0, y0, x1, y1 } });
  const pts = (...a) => a.reduce((r, v, i) => (i % 2 ? r : [...r, { x: v, y: a[i + 1] }]), []);
  const tk = arr => arr.map(([x, y, kind]) => ({ x, y, kind }));
  const box = (x0, y0, x1, y1, ex) => Object.assign({ x0, y0, x1, y1 }, ex || {});

  /* Affinage des sous-zones Z6..Z11 */
  SUBZONES[6] = [
    sz("rive_sud_miroir", "Seuil du Miroir", "🪞", 3, 2, 27, 34, 36),
    sz("ilot_etoiles", "Îlot des Étoiles", "✨", 3, 12, 12, 26, 26),
    sz("bassin_nord_miroir", "Grand Miroir Astral", "🌌", 3, 2, 1, 35, 13)
  ];
  SUBZONES[7] = [
    sz("bivouac_solaire", "Bivouac Solaire", "⛺", 4, 2, 23, 25, 36),
    sz("cour_cloitre", "Cour du Cloître", "🏛️", 4, 10, 11, 28, 25),
    sz("galerie_bannieres", "Terrasses Dorées", "☀️", 4, 2, 1, 36, 12)
  ];
  SUBZONES[8] = [
    sz("culee_sud_pont", "Culée du Vide", "🌉", 4, 8, 26, 34, 36),
    sz("balcons_ether", "Paliers de l'Éther", "✨", 4, 3, 11, 35, 25),
    sz("culee_nord_pont", "Tête du Viaduc", "🏛️", 4, 11, 1, 27, 10)
  ];
  SUBZONES[9] = [
    sz("seuil_astres", "Seuil des Astres", "🏛️", 5, 8, 24, 30, 34),
    sz("colonnade_solaire", "Colonnade Solaire", "✨", 5, 2, 8, 34, 24),
    sz("portail_solaire", "Grand Portail Solaire", "☀️", 5, 10, 1, 26, 8)
  ];
  SUBZONES[10] = [
    sz("nef_oracle", "Cercle de l'Oracle", "🔮", 1, 2, 2, 10, 19),
    sz("carte_celeste", "Astrolabe Doré", "🔭", 1, 11, 2, 19, 19)
  ];
  SUBZONES[11] = [
    sz("chaussee_ether", "Pont de Cristal", "🌉", 5, 11, 21, 20, 30),
    sz("autel_solaire", "Cœur Solaire", "👁️", 5, 4, 4, 26, 21)
  ];

  /* === Z6 — BASSIN DES ÉTOILES (38×38, Île 2 Miroir Sommital) === */
  function buildZ6() {
    const N = SIZES[6], g = createGrid(N, T_HAZARD), passages = [], chests = [], pois = [];
    // Grand lac miroir étoilé : îlot central octogonal parfait + belvédères symétriques + îlots trésors NO/NE
    fillRect(g, 15, 13, 23, 25, T_FLOOR);
    fillRect(g, 13, 15, 25, 23, T_FLOOR);
    fillRect(g, 14, 14, 24, 24, T_FLOOR);
    fillRect(g, 5, 29, 25, 35, T_FLOOR);    // Rive Sud nette (entrées Z4 & Z3)
    fillRect(g, 12, 2, 26, 7, T_FLOOR);     // Belvédère Nord net (pont vers Z8 Île 3)
    fillRect(g, 29, 16, 35, 22, T_FLOOR);   // Belvédère Est 7×7 (portail astral vers Z7 Île 3)
    fillRect(g, 3, 16, 9, 22, T_FLOOR);     // Belvédère Ouest 7×7 (miroir exact de l'Est)
    fillRect(g, 3, 3, 10, 9, T_FLOOR);      // Îlot NO trésor (8×7)
    fillRect(g, 28, 3, 35, 9, T_FLOOR);     // Îlot NE trésor rare (8×7, miroir exact)
    // Parterres d'herbe sacrée turquoise proprement délimités loin des chemins et escaliers
    fillRect(g, 5, 30, 7, 32, T_GRASS);     // Rive SO (arbre dojo_blue)
    fillRect(g, 22, 30, 24, 32, T_GRASS);   // Rive SE (arbre pourpre céleste)
    fillRect(g, 13, 3, 15, 5, T_GRASS);     // Belvédère NO (arbre dojo_blue)
    fillRect(g, 23, 3, 25, 5, T_GRASS);     // Belvédère NE (arbre pourpre céleste)
    fillRect(g, 3, 16, 4, 17, T_GRASS);     // Belvédère Ouest jardinière NO
    fillRect(g, 3, 7, 4, 8, T_GRASS);       // Îlot NO touffe sacrée
    fillRect(g, 34, 7, 35, 8, T_GRASS);     // Îlot NE touffe sacrée (miroir)
    // Chaussées & ponts de cristal orthogonaux symétriques (x=6..7 miroir de x=31..32 autour de x=19)
    drawPath(g, [[19, 36], [19, 1]], 3, T_PATH, true);
    drawPath(g, [[6, 19], [32, 19]], 3, T_PATH, true);
    drawPath(g, [[9, 36], [9, 32], [19, 32]], 3, T_PATH, true);
    drawPath(g, [[6, 16], [6, 9]], 2, T_PATH, true);
    drawPath(g, [[31, 16], [31, 9]], 2, T_PATH, true);
    fillRect(g, 17, 17, 21, 21, T_PATH);
    cleanHazardSpecks(g);

    ensurePassage(g, passages, { id: "s_z6_bridge_z4", axis: "x", x: Z6_SW_TO_Z4.x, y: Z6_SW_TO_Z4.y, approachDy: -1, target: 4, dir: "prev", kind: "bridge", label: "🌌 Voûtes Astrales", destX: Z4_N_TO_Z6.x, destY: Z4_N_TO_Z6.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "s_z6_to_z3", axis: "x", x: Z6_S_TO_Z3.x, y: Z6_S_TO_Z3.y, approachDy: -1, target: 3, dir: "prev", kind: "bridge", label: "🪜 Degrés Célestes", destX: Z3_N_TO_Z6.x, destY: Z3_N_TO_Z6.y + 2, destDir: "down" });
    placeAstralPortal(g, passages, { id: "s_portal_z6_z7", x: Z6_E_TO_Z7.x, y: Z6_E_TO_Z7.y, approachDx: -1, target: 7, dir: "next", label: "☀️ Portail : Cloître Solaire", destX: 8, destY: 19, destDir: "right" });
    ensurePassage(g, passages, { id: "s_z6_to_z8", axis: "x", x: Z6_N_TO_Z8.x, y: Z6_N_TO_Z8.y, approachDy: 1, target: 8, dir: "next", kind: "bridge", label: "🌉 Pont de l'Éther", destX: Z8_S_TO_Z6.x, destY: Z8_S_TO_Z6.y - 2, destDir: "up" });
    sealVoidBorder(g, passages);

    const startX = 19, startY = 33;
    placeChest(chests, 5, 5);
    placeChest(chests, 31, 4, { rare: true });
    placeChest(chests, 4, 22);
    placePoi(pois, 19, 16, "shrine");
    placePoi(pois, 14, 30, "stele");

    const lm = sanitizeLandmarks(g, {
      centralAltar: { x: 19, y: 19, style: "star_mirror", decorative: true },
      bridges: collectBridgeSpans(g, "crystal"),
      runeCircles: [{ x: 19, y: 19, r: 58, style: "cyan" }],
      stairs: [box(18, 3, 20, 5, { style: "astral" }), box(8, 33, 10, 35, { style: "astral" })],
      pillars: pts(15, 15, 23, 15, 15, 23, 23, 23, 12, 2, 26, 2),
      obelisks: pts(14, 17, 24, 17, 9, 5, 29, 5),
      statues: tk([[16, 6, "celestial"], [22, 6, "celestial"]]),
      trees: tk([[6, 31, "dojo_blue"], [23, 31, "purple"], [14, 4, "dojo_blue"], [24, 4, "purple"], [4, 16, "dojo_blue"]]),
      crystals: pts(14, 21, 24, 21, 8, 4, 30, 4, 13, 34, 24, 34),
      braziers: pts(16, 29, 22, 29, 17, 5, 21, 5, 17, 17, 21, 17, 17, 21, 21, 21, 30, 17, 34, 17, 30, 21, 34, 21),
      lanterns: pts(6, 34, 12, 34, 3, 21, 14, 6, 24, 6),
      banners: pts(16, 2, 22, 2, 16, 34, 22, 34),
      props: tk([[5, 21, "star_shard"], [16, 16, "astral_urn"], [22, 16, "astral_urn"], [10, 30, "celestial_sundial"]]),
      signs: [{ x: 21, y: 34, text: "N : Viaduc · E : Portail Cloître (Île 3)" }]
    }, [...passages, ...chests, ...pois, { x: startX, y: startY }, { x: 19, y: 19 }]);
    clearGrassUnderDecors(g, lm, chests, pois, [{ x: startX, y: startY }, { x: 19, y: 19 }]);

    return makeResult(6, g, startX, startY, {
      chestSpots: chests, poiSpots: pois, passages,
      patrolCount: 3, levelShift: 3, sectorProgress: 0.58, allowForgeShard: true, landmarks: lm
    });
  }

  /* === Z7 — CLOÎTRE SOLAIRE (38×38, Île 3 Bastion Solaire & Bivouac) === */
  function buildZ7() {
    const N = SIZES[7], g = createGrid(N, T_HAZARD), passages = [], chests = [], pois = [];
    // Bastion cruciforme symétrique à arêtes nettes (rectangles biseautés propres)
    fillRect(g, 14, 13, 24, 25, T_FLOOR);   // Cour centrale du cloître (13×13 biseautée)
    fillRect(g, 13, 14, 25, 24, T_FLOOR);
    fillRect(g, 15, 28, 23, 34, T_FLOOR);   // Terrasse Sud 9×7 (portail Z5 sur socle 5×5)
    fillRect(g, 3, 16, 9, 22, T_FLOOR);     // Terrasse Ouest 7×7 (portail Z6 sur socle 5×5)
    fillRect(g, 14, 2, 24, 8, T_FLOOR);     // Terrasse Nord 11×7 (pont vers Z8)
    fillRect(g, 26, 2, 34, 8, T_FLOOR);     // Terrasse NE 9×7 (pont vers Z9)
    fillRect(g, 29, 15, 35, 23, T_FLOOR);   // Balcon Est 7×9 (coffre rare + jardins)
    fillRect(g, 3, 27, 10, 33, T_FLOOR);    // Îlot SO trésor 8×7 (jardin sacré)

    // Parterres d'herbe sacrée proprement encadrés (arbres ancrés UNIQUEMENT sur herbe !)
    fillRect(g, 32, 15, 35, 17, T_GRASS);   // Balcon Est Nord (arbre sacré)
    fillRect(g, 30, 22, 32, 23, T_GRASS);   // Balcon Est Sud (arbre pourpre)
    fillRect(g, 6, 27, 9, 29, T_GRASS);     // Îlot SO Nord (arbre sacré)
    fillRect(g, 3, 32, 5, 33, T_GRASS);     // Îlot SO Sud (fleurs & champignons)

    // Chaussées & ponts de cristal orthogonaux larges et symétriques (largeur 3)
    drawPath(g, [[19, 31], [19, 1]], 3, T_PATH, true);
    drawPath(g, [[6, 19], [32, 19]], 3, T_PATH, true);
    drawPath(g, [[22, 6], [30, 6], [30, 1]], 3, T_PATH, true);
    drawPath(g, [[30, 8], [30, 19]], 3, T_PATH, true);
    drawPath(g, [[15, 31], [7, 31]], 3, T_PATH, true);
    fillRect(g, 17, 17, 21, 21, T_PATH);    // Sanctuaire central 5×5
    cleanHazardSpecks(g);

    placeAstralPortal(g, passages, { id: "s_portal_z7_z5", x: Z7_S_TO_Z5.x, y: Z7_S_TO_Z5.y, approachDy: -1, target: 5, dir: "prev", label: "🌺 Portail : Jardins Suspendus", destX: 20, destY: 8, destDir: "down" });
    placeAstralPortal(g, passages, { id: "s_portal_z7_z6", x: Z7_W_TO_Z6.x, y: Z7_W_TO_Z6.y, approachDx: 1, target: 6, dir: "prev", label: "🪞 Portail : Bassin des Étoiles", destX: 30, destY: 19, destDir: "left" });
    ensurePassage(g, passages, { id: "s_z7_to_z8", axis: "x", x: Z7_N_TO_Z8.x, y: Z7_N_TO_Z8.y, approachDy: 1, target: 8, dir: "next", kind: "bridge", label: "🌉 Pont de l'Éther", destX: Z8_SE_TO_Z7.x, destY: Z8_SE_TO_Z7.y - 2, destDir: "up" });
    ensurePassage(g, passages, { id: "s_z7_to_z9", axis: "x", x: Z7_NE_TO_Z9.x, y: Z7_NE_TO_Z9.y, approachDy: 1, target: 9, dir: "next", kind: "bridge", label: "✨ Vestibule des Astres", destX: Z9_SW_TO_Z7.x, destY: Z9_SW_TO_Z7.y - 2, destDir: "up" });
    sealVoidBorder(g, passages);

    const startX = 19, startY = 28, campSpot = { x: 15, y: 21 };
    placeChest(chests, 5, 29);
    placeChest(chests, 34, 21, { rare: true });
    placeChest(chests, 15, 5);
    placePoi(pois, 19, 16, "shrine");
    placePoi(pois, 24, 15, "stele");

    const lm = sanitizeLandmarks(g, {
      bridges: collectBridgeSpans(g, "crystal"),
      runeCircles: [{ x: 19, y: 19, r: 54, style: "gold" }],
      stairs: [box(29, 3, 31, 5, { style: "astral" })],
      // Colonnes symétriques (zéro pilier devant campSpot 15,21 ni devant les statues !)
      pillars: pts(16, 15, 22, 15, 16, 23, 22, 23, 14, 3, 24, 3, 27, 2, 33, 2),
      obelisks: pts(13, 16, 25, 16),
      // Statues angéliques solaires encadrant le pont Nord vers Z8
      statues: tk([[16, 2, "solar"], [22, 2, "solar"]]),
      // Arbres complets ancrés STRICTEMENT sur les parterres d'herbe (zéro wt_amb !)
      trees: tk([[33, 16, "dojo_blue"], [31, 22, "purple"], [8, 28, "dojo_blue"]]),
      crystals: pts(26, 7, 34, 7, 14, 7, 24, 7),
      // Brasiers symétriques : cour, 4 coins portail S, 4 coins portail O, sorties N/NE
      braziers: pts(
        17, 17, 21, 17, 17, 21, 21, 21,
        17, 29, 21, 29, 17, 33, 21, 33,
        4, 17, 8, 17, 4, 21, 8, 21,
        17, 3, 21, 3, 28, 3, 32, 3
      ),
      // Vrais lampadaires dorés sur socle (hors T_PATH pour ne pas être filtrés !)
      lanterns: pts(13, 21, 25, 21, 15, 33, 23, 33, 34, 18),
      // Bannières solaires sur mâts dorés parfaitement alignées
      banners: pts(16, 13, 22, 13, 15, 29, 23, 29, 16, 7, 22, 7, 28, 7, 32, 7),
      // Mobilier sacré équilibré autour du bivouac solaire & du cadran solaire Est
      props: tk([[14, 22, "astral_urn"], [23, 21, "celestial_sundial"], [24, 24, "star_shard"], [9, 32, "star_shard"]]),
      signs: [{ x: 21, y: 24, text: "N : Pont de l'Éther · NE : Vestibule" }]
    }, [...passages, ...chests, ...pois, campSpot, { x: startX, y: startY }]);
    clearGrassUnderDecors(g, lm, chests, pois, [campSpot, { x: startX, y: startY }]);

    return makeResult(7, g, startX, startY, {
      campSpot, chestSpots: chests, poiSpots: pois, passages,
      patrolCount: 3, levelShift: 4, sectorProgress: 0.67, allowForgeShard: true, landmarks: lm
    });
  }

  /* === Z8 — PONT DE L'ÉTHER (38×38, Île 3 Grand Viaduc Cosmique) === */
  function buildZ8() {
    const N = SIZES[8], g = createGrid(N, T_HAZARD), passages = [], chests = [], pois = [];
    // Architecture symétrique nette (arêtes franches, zéro ellipses irrégulières) centrée sur x=19
    // 1. Culée Nord ivoire/or (vers Z9 Vestibule des Astres, passage 19,1)
    fillRect(g, 13, 2, 25, 8, T_FLOOR);
    // 2. Grand Palier Central octogonal (croisement du viaduc et des balcons O/E)
    fillRect(g, 14, 11, 24, 19, T_FLOOR);
    fillRect(g, 13, 12, 25, 18, T_FLOOR);
    // 3. Balcons de Cristal Ouest & Est (octogones strictement symétriques autour de x=19)
    fillRect(g, 3, 13, 9, 17, T_FLOOR);
    fillRect(g, 4, 12, 8, 18, T_FLOOR);
    fillRect(g, 29, 13, 35, 17, T_FLOOR);
    fillRect(g, 30, 12, 34, 18, T_FLOOR);
    // 4. Palier Intermédiaire Sud (sanctuaire de repos)
    fillRect(g, 14, 22, 24, 26, T_FLOOR);
    // 5. Culée Sud (entrées Z6 azur à x=16 et Z7 solaire à x=28, milieu exact x=22)
    fillRect(g, 12, 29, 32, 35, T_FLOOR);

    // Parterres d'herbe sacrée proprement délimités hors des chemins
    fillRect(g, 12, 30, 14, 33, T_GRASS);    // Jardinière azur SO (arbre céleste + fleurs)
    fillRect(g, 20, 34, 24, 35, T_GRASS);    // Jardinière belvédère Sud entre Z6 et Z7

    // Viaduc principal de cristal + ponts transversaux symétriques (largeur 3)
    drawPath(g, [[19, 32], [19, 1]], 3, T_PATH, true);
    drawPath(g, [[16, 36], [16, 32], [28, 32], [28, 36]], 3, T_PATH, true);
    drawPath(g, [[6, 15], [32, 15]], 3, T_PATH, true);
    fillRect(g, 17, 13, 21, 17, T_PATH);     // Sanctum central 5×5
    cleanHazardSpecks(g);

    ensurePassage(g, passages, { id: "s_z8_to_z6", axis: "x", x: Z8_S_TO_Z6.x, y: Z8_S_TO_Z6.y, approachDy: -1, target: 6, dir: "prev", kind: "bridge", label: "🪞 Bassin des Étoiles", destX: Z6_N_TO_Z8.x, destY: Z6_N_TO_Z8.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "s_z8_to_z7", axis: "x", x: Z8_SE_TO_Z7.x, y: Z8_SE_TO_Z7.y, approachDy: -1, target: 7, dir: "prev", kind: "bridge", label: "☀️ Cloître Solaire", destX: Z7_N_TO_Z8.x, destY: Z7_N_TO_Z8.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "s_z8_to_z9", axis: "x", x: Z8_N_TO_Z9.x, y: Z8_N_TO_Z9.y, approachDy: 1, target: 9, dir: "next", kind: "bridge", label: "✨ Vestibule des Astres", destX: Z9_S_TO_Z8.x, destY: Z9_S_TO_Z8.y - 2, destDir: "up" });
    sealVoidBorder(g, passages);

    const startX = 19, startY = 32;
    placeChest(chests, 5, 13);
    placeChest(chests, 33, 13, { rare: true });
    placeChest(chests, 30, 31);
    placePoi(pois, 19, 15, "stele");
    placePoi(pois, 16, 24, "shrine");

    const lm = sanitizeLandmarks(g, {
      bridges: collectBridgeSpans(g, "crystal"),
      runeCircles: [{ x: 19, y: 15, r: 52, style: "cyan" }],
      stairs: [box(18, 3, 20, 5, { style: "solar" })],
      // Colonnes strictement symétriques sur chaque palier (26,29 marque le seuil or de l'aile Z7)
      pillars: pts(
        14, 2, 24, 2,
        14, 12, 24, 12, 14, 18, 24, 18,
        14, 22, 24, 22,
        12, 29, 26, 29, 32, 29
      ),
      // Obélisques runiques encadrant le sanctum, la tête Nord, les balcons et le seuil de l'alcôve dorée SE
      obelisks: pts(
        14, 4, 24, 4,
        16, 12, 22, 12,
        5, 17, 33, 17,
        29, 29
      ),
      // Statues angéliques (solaires au Nord vers Z9, célestes à la porte Sud du viaduc)
      statues: tk([[16, 3, "solar"], [22, 3, "solar"], [16, 29, "celestial"], [22, 29, "celestial"]]),
      // Arbre céleste complet ancré sur la jardinière azur SO
      trees: tk([[13, 31, "dojo_blue"]]),
      // Cristaux lumineux symétriques
      crystals: pts(
        13, 7, 25, 7,
        7, 17, 31, 17,
        14, 26, 24, 26,
        12, 34, 32, 34
      ),
      // Brasiers symétriques (or au Nord/SE, azur sur le viaduc & balcons)
      braziers: pts(
        16, 6, 22, 6,
        17, 13, 21, 13, 17, 17, 21, 17,
        8, 13, 8, 17, 30, 13, 30, 17,
        16, 26, 22, 26,
        17, 30, 21, 30,
        31, 32
      ),
      // Vrais lampadaires sur socle (or au Nord et vers Z7, azur au centre et vers Z6)
      lanterns: pts(
        16, 7, 22, 7,
        16, 18, 22, 18,
        3, 15, 35, 15,
        14, 34, 18, 34,
        26, 34, 30, 34
      ),
      // Bannières sur mâts dorés parfaitement alignées (hors jardinières !)
      banners: pts(
        14, 6, 24, 6,
        15, 11, 23, 11, 15, 19, 23, 19,
        16, 22, 22, 22,
        14, 29, 24, 29
      ),
      // Piédestaux & éclats d'étoiles équilibrés sans empilement vertical
      props: tk([
        [22, 24, "celestial_sundial"],
        [7, 13, "star_shard"], [31, 13, "star_shard"],
        [32, 31, "star_shard"]
      ]),
      signs: [{ x: 22, y: 30, text: "N : Vestibule · S : Bassin · SE : Cloître" }]
    }, [...passages, ...chests, ...pois, { x: startX, y: startY }]);
    clearGrassUnderDecors(g, lm, chests, pois, [{ x: startX, y: startY }]);

    return makeResult(8, g, startX, startY, {
      chestSpots: chests, poiSpots: pois, passages,
      patrolCount: 3, levelShift: 4, sectorProgress: 0.77, allowForgeShard: true, landmarks: lm
    });
  }

  /* === Z9 — VESTIBULE DES ASTRES (36×36, Île 3 Esplanade du Portail Solaire) === */
  function buildZ9() {
    const N = SIZES[9], g = createGrid(N, T_HAZARD), passages = [], chests = [], pois = [];
    // Esplanade solaire royale en marbre pur (grass=0), strictement symétrique autour de x=18 (culée Sud centrée sur x=20 pour 15 & 25)
    fillRect(g, 13, 1, 23, 7, T_FLOOR);         // Parvis Nord du Grand Portail Solaire (11×7)
    fillRect(g, 14, 10, 22, 24, T_FLOOR);       // Nef solaire centrale (bras N/S 9×15)
    fillRect(g, 12, 12, 24, 22, T_FLOOR);       // Nef solaire centrale (bras O/E 13×11)
    fillRect(g, 2, 10, 8, 24, T_FLOOR);         // Reliquaire Ouest (7×15, aligné r=10..24)
    fillRect(g, 28, 10, 34, 24, T_FLOOR);       // Reliquaire Est (miroir exact 7×15)
    fillRect(g, 11, 28, 29, 34, T_FLOOR);       // Culée d'arrivée Sud (19×7, englobe 15,34 & 25,34)
    // Grande voie royale + ponts cristallins N/S/O/E + allées des reliquaires
    drawPath(g, [[18, 30], [18, 1]], 3, T_PATH, true);
    drawPath(g, [[15, 34], [15, 30], [25, 30], [25, 34]], 3, T_PATH, true);
    drawPath(g, [[5, 17], [31, 17]], 3, T_PATH, true);
    drawPath(g, [[5, 22], [5, 12]], 1, T_PATH, false);
    drawPath(g, [[31, 22], [31, 12]], 1, T_PATH, false);
    fillRect(g, 16, 2, 20, 3, T_PATH);          // Palier supérieur devant le Grand Portail
    fillRect(g, 17, 4, 19, 6, T_PATH);          // Emprise exacte du grand escalier
    fillRect(g, 16, 15, 20, 19, T_PATH);        // Dais solaire central 5×5
    cleanHazardSpecks(g);

    ensurePassage(g, passages, { id: "s_z9_to_z8", axis: "x", x: Z9_S_TO_Z8.x, y: Z9_S_TO_Z8.y, approachDy: -1, target: 8, dir: "prev", kind: "bridge", label: "🌉 Pont de l'Éther", destX: Z8_N_TO_Z9.x, destY: Z8_N_TO_Z9.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "s_z9_to_z7", axis: "x", x: Z9_SW_TO_Z7.x, y: Z9_SW_TO_Z7.y, approachDy: -1, target: 7, dir: "prev", kind: "bridge", label: "☀️ Cloître Solaire", destX: Z7_NE_TO_Z9.x, destY: Z7_NE_TO_Z9.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "s_z9_to_z11", axis: "x", x: Z9_N_TO_Z11.x, y: Z9_N_TO_Z11.y, approachDy: 1, width: 3, target: 11, dir: "next", kind: "boss_gate", label: "👁️ Cœur d'Éther", destX: Z11_S_TO_Z9.x, destY: Z11_S_TO_Z9.y - 2, destDir: "up" });
    // Façade monumentale r=0, c=14..22 supportant le Grand Portail Solaire (9 tuiles de large)
    sealVoidBorder(g, passages, [[14, 0], [15, 0], [16, 0], [17, 0], [18, 0], [19, 0], [20, 0], [21, 0], [22, 0]]);
    // Garantir les dalles latérales marchables devant la façade et les braseros du Portail
    g[1][15] = T_FLOOR; g[1][16] = T_FLOOR; g[1][20] = T_FLOOR; g[1][21] = T_FLOOR;

    const startX = 18, startY = 30;
    placeChest(chests, 5, 11, { rare: true });
    placeChest(chests, 31, 11, { rare: true });
    placeChest(chests, 5, 22);
    placePoi(pois, 18, 12, "shrine");
    placePoi(pois, 31, 22, "stele");

    const lm = sanitizeLandmarks(g, {
      solarGate: { x0: 17, x1: 19, y: 1, cx: 18, width: 3, style: "solar", target: 11 },
      bridges: collectBridgeSpans(g, "crystal"),
      runeCircles: [{ x: 18, y: 17, r: 58, style: "gold" }],
      stairs: [box(17, 4, 19, 6, { style: "solar" })],
      pillars: pts(
        13, 2, 23, 2, 13, 7, 23, 7,
        14, 10, 22, 10, 14, 14, 22, 14, 14, 20, 22, 20, 14, 24, 22, 24,
        2, 10, 8, 10, 2, 24, 8, 24, 28, 10, 34, 10, 28, 24, 34, 24
      ),
      obelisks: pts(13, 4, 23, 4, 12, 28, 28, 28),
      statues: tk([[15, 2, "solar"], [21, 2, "solar"], [12, 14, "solar"], [24, 14, "solar"], [12, 20, "solar"], [24, 20, "solar"]]),
      trees: [],
      crystals: pts(12, 12, 24, 12, 12, 22, 24, 22, 3, 12, 7, 12, 29, 12, 33, 12),
      braziers: pts(
        16, 6, 20, 6,
        16, 10, 20, 10, 16, 14, 20, 14, 16, 20, 20, 20, 16, 24, 20, 24,
        2, 14, 2, 20, 34, 14, 34, 20,
        16, 28, 20, 28
      ),
      lanterns: pts(
        13, 15, 23, 15, 13, 19, 23, 19,
        8, 15, 8, 19, 28, 15, 28, 19,
        12, 30, 28, 30, 12, 33, 28, 33
      ),
      banners: pts(15, 5, 21, 5, 15, 12, 21, 12, 15, 22, 21, 22),
      props: tk([[16, 12, "astral_urn"], [20, 12, "astral_urn"], [20, 32, "celestial_sundial"]]),
      signs: [{ x: 22, y: 28, text: "N : Grand Portail Solaire (Cœur d'Éther)" }]
    }, [...passages, ...chests, ...pois, { x: startX, y: startY }]);
    clearGrassUnderDecors(g, lm, chests, pois, [{ x: startX, y: startY }]);

    return makeResult(9, g, startX, startY, {
      chestSpots: chests, poiSpots: pois, passages,
      patrolCount: 3, levelShift: 5, sectorProgress: 0.88, allowForgeShard: true, landmarks: lm
    });
  }

  /* === Z10 — OBSERVATOIRE CÉLESTE (22×22, annexe intérieure Île 1) === */
  function buildZ10() {
    const N = SIZES[10], g = createGrid(N, T_WALL), passages = [], chests = [], pois = [];
    fillRect(g, 2, 3, 19, 19, T_FLOOR);
    fillRect(g, 9, 5, 12, 19, T_PATH);
    fillRect(g, 8, 8, 13, 13, T_PATH);
    sealBorder(g);

    ensurePassage(g, passages, { id: "s_z10_to_z1", axis: "x", x: Z10_EXIT.x, y: Z10_EXIT.y, approachDy: -1, width: 2, target: 1, dir: "prev", kind: "door_exit", label: "🏛️ Allée des Colonnes", destX: Z1_OBS.x, destY: Z1_OBS.y + 2, destDir: "down" });

    placeChest(chests, 4, 5);
    placeChest(chests, 17, 5, { rare: true });
    placePoi(pois, 10, 6, "stele");
    placePoi(pois, 16, 18, "shrine");

    const astralSphere = { x: 10, y: 10, x0: 10, y0: 10, x1: 11, y1: 11, style: "orrery" };
    const bookshelves = [
      box(3, 3, 5, 3, { style: "golden" }),
      box(16, 3, 18, 3, { style: "golden" }),
      box(2, 14, 2, 16, { style: "golden" }),
      box(19, 14, 19, 16, { style: "golden" })
    ];
    const tables = [
      box(3, 12, 4, 12, { style: "study_altar" }),
      box(17, 12, 18, 12, { style: "study_altar" }),
      box(4, 8, 4, 8, { style: "lectern" }),
      box(17, 8, 17, 8, { style: "lectern" })
    ];
    const npcSpots = [
      { id: "oracle_aeliana", name: "Oracle Aeliana", role: "oracle", x: 7, y: 9, dir: "down" },
      { id: "gardien_lyros", name: "Gardien Lyros", role: "guardian", x: 15, y: 11, dir: "left" }
    ];

    const startX = 10, startY = 17, occupied = new Set();
    const reserveBox = b => { for (let y = b.y0; y <= b.y1; y++) for (let x = b.x0; x <= b.x1; x++) occupied.add(x + "," + y); };
    reserveBox(astralSphere); bookshelves.forEach(reserveBox); tables.forEach(reserveBox);
    for (const n of npcSpots) {
      occupied.add(n.x + "," + n.y);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) occupied.add((n.x + dx) + "," + (n.y + dy));
    }
    for (const c of chests) occupied.add(c.x + "," + c.y);
    for (const p of pois) occupied.add(p.x + "," + p.y);
    for (const ps of passages) occupied.add(ps.x + "," + ps.y);
    occupied.add(startX + "," + startY);
    occupied.add("10,18"); occupied.add("11,18"); occupied.add("10,19"); occupied.add("11,19");

    const lm = {
      room: box(2, 3, 19, 19, { style: "observatory" }),
      carpets: [box(9, 5, 12, 19, { style: "azure_gold" }), box(8, 8, 13, 13, { style: "azure_gold" })],
      astralSphere, bookshelves, tables,
      pillars: filterDecorList(g, pts(6, 7, 15, 7, 6, 15, 15, 15), occupied),
      braziers: filterDecorList(g, pts(8, 13, 13, 13), occupied),
      lanterns: filterDecorList(g, pts(7, 5, 14, 5, 7, 17, 14, 17), occupied),
      banners: filterDecorList(g, pts(8, 3, 13, 3), occupied),
      props: filterDecorList(g, tk([[3, 18, "astral_urn"], [18, 18, "astral_urn"], [4, 16, "celestial_sundial"], [17, 16, "star_shard"]]), occupied),
      npcSpots
    };

    return makeResult(10, g, startX, startY, {
      chestSpots: chests, poiSpots: pois, passages,
      patrolCount: 0, levelShift: 1, sectorProgress: 0.18, landmarks: lm
    });
  }

  /* === Z11 — CŒUR D'ÉTHER (32×32, Île Sommitale Boss solar_eye) === */
  function buildZ11() {
    const N = SIZES[11], g = createGrid(N, T_HAZARD), passages = [], chests = [], pois = [];
    const bossX = 15, bossY = 13;
    // 4 pylônes flottants 3×3 strictement symétriques autour de x=15 (1..3 & 27..29)
    fillRect(g, 1, 2, 3, 4, T_WALL);
    fillRect(g, 27, 2, 29, 4, T_WALL);
    fillRect(g, 1, 26, 3, 28, T_WALL);
    fillRect(g, 27, 26, 29, 28, T_WALL);
    // Arène octogonale-cruciforme monumentale centrée sur (bossX, bossY) = (15, 13)
    fillRect(g, 11, 5, 19, 21, T_FLOOR);
    fillRect(g, 9, 6, 21, 20, T_FLOOR);
    fillRect(g, 7, 8, 23, 18, T_FLOOR);
    fillRect(g, 6, 10, 24, 16, T_FLOOR);
    // Culée Sud royale (strictement symétrique autour de x=15) + pont droit de cristal (y=22..25)
    fillRect(g, 12, 26, 18, 30, T_FLOOR);
    drawPath(g, [[15, 30], [15, 13]], 3, T_PATH, true);
    fillEllipse(g, 15, 13, 4.2, 3.8, T_PATH);
    cleanHazardSpecks(g);

    ensurePassage(g, passages, { id: "s_z11_to_z9", axis: "x", x: Z11_S_TO_Z9.x, y: Z11_S_TO_Z9.y, approachDy: -1, target: 9, dir: "prev", kind: "boss_gate", label: "✨ Vestibule des Astres", destX: Z9_N_TO_Z11.x, destY: Z9_N_TO_Z11.y + 2, destDir: "down" });
    sealVoidBorder(g, passages, [[14, 31], [15, 31], [16, 31]]);

    const startX = 15, startY = 27;
    placeChest(chests, 7, 13, { rare: true });
    placeChest(chests, 23, 13, { rare: true });
    // 2 POIs explicites et symétriques pour éviter tout placement aléatoire parasite sur un pilier
    placePoi(pois, 11, 17, "stele");
    placePoi(pois, 19, 17, "shrine");

    const pillars = pts(10, 8, 20, 8, 9, 11, 21, 11, 9, 15, 21, 15, 10, 18, 20, 18);
    const lm = sanitizeLandmarks(g, {
      bossId: "solar_eye",
      bossAltar: { x: bossX, y: bossY, style: "solar_core" },
      altarSpot: { x: bossX, y: bossY },
      bridges: collectBridgeSpans(g, "crystal"),
      pillars,
      obelisks: pts(12, 6, 18, 6, 12, 20, 18, 20),
      statues: tk([[13, 7, "solar"], [17, 7, "solar"], [13, 26, "solar"], [17, 26, "solar"]]),
      braziers: pts(13, 27, 17, 27, 13, 21, 17, 21, 12, 11, 18, 11, 12, 15, 18, 15),
      crystals: pts(7, 10, 23, 10, 7, 16, 23, 16),
      banners: pts(13, 29, 17, 29, 13, 19, 17, 19),
      lanterns: pts(12, 29, 18, 29, 10, 10, 20, 10, 10, 16, 20, 16),
      props: tk([[15, 5, "solar_throne"], [12, 27, "astral_urn"], [18, 27, "astral_urn"]])
    }, [...passages, ...chests, ...pois, { x: startX, y: startY }, { x: bossX, y: bossY }]);
    if (!lm.pillars || lm.pillars.length !== 8) lm.pillars = pillars;
    clearGrassUnderDecors(g, lm, chests, pois, [{ x: startX, y: startY }, { x: bossX, y: bossY }]);

    const res = makeResult(11, g, startX, startY, {
      hasBoss: true, bossX, bossY,
      chestSpots: chests, poiSpots: pois, passages,
      patrolCount: 0, levelShift: 5, sectorProgress: 1, allowForgeShard: true, landmarks: lm
    });
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (g[y][x] === T_ALTAR && (x !== bossX || y !== bossY)) g[y][x] = T_PATH;
    g[bossY][bossX] = T_ALTAR;
    return res;
  }

  BUILDERS[6] = buildZ6;
  BUILDERS[7] = buildZ7;
  BUILDERS[8] = buildZ8;
  BUILDERS[9] = buildZ9;
  BUILDERS[10] = buildZ10;
  BUILDERS[11] = buildZ11;
})();
