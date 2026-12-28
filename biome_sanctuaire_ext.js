/* BIOME 8 — SANCTUAIRE ASTRAL (Extension A2 : Z6..Z11 — v78b)
   Z6 Bassin des Étoiles (38×38) | Z7 Cloître Solaire (38×38) | Z8 Pont de l'Éther (38×38)
   Z9 Vestibule des Astres (36×36) | Z10 Observatoire Céleste (22×22) | Z11 Cœur d'Éther (32×32, Boss solar_eye) */
(() => {
  "use strict";
  const WE = window._WE || {};
  const H = WE._sanctuaireBuildHelpers;
  if (!H || !H.BUILDERS) return;

  const {
    T_FLOOR, T_PATH, T_WALL, T_GRASS, T_HAZARD, T_BRIDGE, T_CAMP, T_ALTAR, T_FOUNTAIN, T_PASSAGE
  } = WE;
  const {
    BUILDERS, SUBZONES, SIZES,
    createGrid, inB, setT, fillRect, drawCircle, fillEllipse,
    drawThickLine, drawPath, sealBorder, cleanCliffContours, cleanHazardSpecks,
    protectRect, ensurePassage, placeChest, placePoi, makeResult,
    Z3_N_TO_Z6, Z4_N_TO_Z6, Z5_N_TO_Z7,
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
    sz("rive_sud_miroir", "Seuil du Miroir", "🪞", 3, 2, 27, 35, 36),
    sz("ilot_etoiles", "Îlot des Étoiles", "✨", 3, 12, 12, 26, 26),
    sz("bassin_nord_miroir", "Grand Miroir Astral", "🌌", 3, 2, 2, 35, 13)
  ];
  SUBZONES[7] = [
    sz("bivouac_solaire", "Bivouac Solaire", "⛺", 4, 2, 24, 22, 36),
    sz("cour_cloitre", "Cour du Cloître", "🏛️", 4, 8, 10, 30, 25),
    sz("galerie_bannieres", "Galerie Dorée", "☀️", 4, 2, 1, 36, 11)
  ];
  SUBZONES[8] = [
    sz("culee_sud_pont", "Arche du Vide", "🌉", 4, 6, 26, 34, 36),
    sz("balcons_ether", "Paliers de l'Éther", "✨", 4, 4, 11, 34, 25),
    sz("culee_nord_pont", "Tête du Viaduc", "🏛️", 4, 10, 1, 28, 10)
  ];
  SUBZONES[9] = [
    sz("seuil_astres", "Seuil des Astres", "🏛️", 5, 4, 24, 32, 34),
    sz("colonnade_solaire", "Colonnade Solaire", "✨", 5, 2, 9, 34, 24),
    sz("portail_solaire", "Grand Portail Solaire", "☀️", 5, 10, 1, 26, 9)
  ];
  SUBZONES[10] = [
    sz("nef_oracle", "Cercle de l'Oracle", "🔮", 1, 2, 2, 10, 19),
    sz("carte_celeste", "Astrolabe Doré", "🔭", 1, 11, 2, 19, 19)
  ];
  SUBZONES[11] = [
    sz("chaussee_ether", "Chaussée de l'Éther", "🌉", 5, 11, 21, 20, 30),
    sz("autel_solaire", "Cœur Solaire", "👁️", 5, 5, 4, 26, 21)
  ];

  /* Détecte automatiquement les travées de ponts orthogonales pour synchroniser landmarks.bridges */
  function collectBridgeSpans(g, style) {
    const n = g.length, seen = Array.from({ length: n }, () => new Uint8Array(n)), out = [];
    const dfs = (sx, sy) => {
      const q = [[sx, sy]];
      let x0 = sx, x1 = sx, y0 = sy, y1 = sy;
      seen[sy][sx] = 1;
      for (let i = 0; i < q.length; i++) {
        const [x, y] = q[i];
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + dx, ny = y + dy;
          if (nx >= 0 && ny >= 0 && nx < n && ny < n && !seen[ny][nx] && g[ny][nx] === T_BRIDGE) {
            seen[ny][nx] = 1;
            q.push([nx, ny]);
          }
        }
      }
      let hazX = 0, hazY = 0;
      for (const [x, y] of q) {
        if (x > 0 && g[y][x - 1] === T_HAZARD) hazX++;
        if (x < n - 1 && g[y][x + 1] === T_HAZARD) hazX++;
        if (y > 0 && g[y - 1][x] === T_HAZARD) hazY++;
        if (y < n - 1 && g[y + 1][x] === T_HAZARD) hazY++;
      }
      const orient = hazX >= hazY ? "v" : "h";
      out.push(box(x0, y0, x1, y1, { orient, style: style || "crystal" }));
    };
    for (let y = 1; y < n - 1; y++) {
      for (let x = 1; x < n - 1; x++) {
        if (g[y][x] === T_BRIDGE && !seen[y][x]) dfs(x, y);
      }
    }
    return out;
  }

  /* Vérifie qu'une case est libre pour poser un décor (marche, hors pont & embouchures de ponts) */
  function isSafeDecorTile(g, x, y) {
    if (!inB(g, x, y, 1)) return false;
    const t = g[y][x];
    if (t === T_WALL || t === T_HAZARD || t === T_BRIDGE || t === T_PASSAGE || t === T_ALTAR || t === T_CAMP || t === T_FOUNTAIN) {
      return false;
    }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (inB(g, nx, ny, 0) && g[ny][nx] === T_BRIDGE) return false;
    }
    return true;
  }

  /* Retire tout décor qui mordrait sur un obstacle ou une embouchure de pont */
  function filterDecorList(g, list, blocked) {
    if (!Array.isArray(list)) return [];
    const seen = new Set();
    return list.filter(it => {
      if (!isSafeDecorTile(g, it.x, it.y)) return false;
      const k = it.x + "," + it.y;
      if (blocked && blocked.has(k)) return false;
      if (seen.has(k)) return false;
      seen.add(k);
      if (blocked) blocked.add(k);
      return true;
    });
  }

  /* Nettoie les décors standards d'un objet landmarks tout en évitant chevauchements avec passages/coffres/POI */
  function sanitizeLandmarks(g, lm, reserved) {
    const blocked = new Set();
    for (const p of reserved || []) {
      if (p && typeof p.x === "number" && typeof p.y === "number") blocked.add(p.x + "," + p.y);
    }
    const keys = ["pillars", "obelisks", "statues", "trees", "crystals", "braziers", "lanterns", "banners", "props", "signs"];
    for (const k of keys) {
      if (lm[k]) lm[k] = filterDecorList(g, lm[k], blocked);
    }
    return lm;
  }

  /* === Z6 — BASSIN DES ÉTOILES (38×38, overworld) === */
  function buildZ6() {
    const N = SIZES[6], g = createGrid(N, T_HAZARD), prot = [], passages = [], chests = [], pois = [];

    /* Rives cardinales et terrasses d'angle (écrins du grand lac miroir étoilé) */
    fillRect(g, 3, 29, 34, 36, T_FLOOR);       // Rive Sud (entrées Z4 & Z3)
    fillRect(g, 12, 1, 26, 7, T_FLOOR);        // Rive Nord (sortie Z8)
    fillRect(g, 30, 12, 36, 26, T_FLOOR);      // Rive Est (sortie Z7)
    fillRect(g, 2, 13, 8, 25, T_FLOOR);        // Rive Ouest (belvédère)
    fillRect(g, 3, 3, 10, 9, T_FLOOR);         // Îlot NO des étoiles
    fillRect(g, 28, 3, 34, 9, T_FLOOR);        // Îlot NE des étoiles

    /* Contreforts rocheux nets dans les angles extrêmes (attachés aux bords, zéro pic) */
    fillRect(g, 1, 1, 3, 3, T_WALL);
    fillRect(g, 34, 1, 36, 3, T_WALL);
    fillRect(g, 1, 34, 3, 36, T_WALL);
    fillRect(g, 34, 34, 36, 36, T_WALL);

    /* Grand îlot central céleste au milieu du miroir étoilé */
    fillEllipse(g, 19, 19, 6.2, 5.8, T_FLOOR);
    fillRect(g, 16, 16, 22, 22, T_FLOOR);

    /* Herbes lumineuses sur les rives et l'îlot central */
    fillEllipse(g, 14, 32, 2.2, 1.6, T_GRASS);
    fillEllipse(g, 28, 32, 2.3, 1.6, T_GRASS);
    fillEllipse(g, 5, 16, 1.9, 1.6, T_GRASS);
    fillEllipse(g, 33, 14, 1.9, 1.5, T_GRASS);
    fillEllipse(g, 16, 4, 2.1, 1.5, T_GRASS);
    fillEllipse(g, 23, 4, 2.0, 1.5, T_GRASS);
    fillEllipse(g, 6, 6, 2.0, 1.6, T_GRASS);
    fillEllipse(g, 31, 6, 2.0, 1.6, T_GRASS);

    /* Réseau orthogonal de chaussées et ponts cristallins (largeur 3, embouchures franches) */
    drawPath(g, [[19, 36], [19, 1]], 3, T_PATH, true);       // Axe sacré Sud → Nord
    drawPath(g, [[4, 19], [36, 19]], 3, T_PATH, true);       // Axe miroir Ouest → Est
    drawPath(g, [[9, 36], [9, 32], [19, 32]], 3, T_PATH, true);
    drawPath(g, [[6, 15], [6, 7]], 2, T_PATH, true);         // Pont secondaire Ouest → Îlot NO
    drawPath(g, [[31, 15], [31, 7]], 2, T_PATH, true);       // Pont secondaire Est → Îlot NE
    fillRect(g, 17, 17, 21, 21, T_PATH);                     // Place circulaire de l'îlot

    /* Parvis dégagés devant les passages */
    protectRect(prot, 7, 33, 12, 36);
    protectRect(prot, 17, 33, 21, 36);
    protectRect(prot, 33, 17, 36, 21);
    protectRect(prot, 17, 1, 21, 4);
    protectRect(prot, 1, 1, 3, 3);
    protectRect(prot, 34, 1, 36, 3);
    protectRect(prot, 1, 34, 3, 36);
    protectRect(prot, 34, 34, 36, 36);
    cleanCliffContours(g, prot);
    cleanHazardSpecks(g);
    sealBorder(g);

    ensurePassage(g, passages, { id: "s_z6_to_z4", axis: "x", x: Z6_SW_TO_Z4.x, y: Z6_SW_TO_Z4.y, approachDy: -1, target: 4, dir: "prev", kind: "stair_down", label: "🌌 Voûtes Astrales", destX: Z4_N_TO_Z6.x, destY: Z4_N_TO_Z6.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "s_z6_to_z3", axis: "x", x: Z6_S_TO_Z3.x, y: Z6_S_TO_Z3.y, approachDy: -1, target: 3, dir: "prev", kind: "stair_down", label: "🪜 Degrés Célestes", destX: Z3_N_TO_Z6.x, destY: Z3_N_TO_Z6.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "s_z6_to_z7", axis: "y", x: Z6_E_TO_Z7.x, y: Z6_E_TO_Z7.y, approachDx: -1, target: 7, dir: "next", kind: "bridge", label: "☀️ Cloître Solaire", destX: Z7_W_TO_Z6.x + 2, destY: Z7_W_TO_Z6.y, destDir: "right" });
    ensurePassage(g, passages, { id: "s_z6_to_z8", axis: "x", x: Z6_N_TO_Z8.x, y: Z6_N_TO_Z8.y, approachDy: 1, target: 8, dir: "next", kind: "bridge", label: "🌉 Pont de l'Éther", destX: Z8_S_TO_Z6.x, destY: Z8_S_TO_Z6.y - 2, destDir: "up" });

    placeChest(chests, 5, 5);
    placeChest(chests, 32, 5, { rare: true });
    placeChest(chests, 4, 23);
    placePoi(pois, 19, 16, "shrine");
    placePoi(pois, 14, 30, "stele");

    const startX = 19, startY = 33;
    const bridges = collectBridgeSpans(g, "crystal");
    const lm = sanitizeLandmarks(g, {
      cliffHeights: [
        box(0, 0, 3, 3, { h: 2 }), box(34, 0, 37, 3, { h: 2 }),
        box(0, 34, 3, 37, { h: 2 }), box(34, 34, 37, 37, { h: 2 })
      ],
      centralAltar: { x: 19, y: 19, style: "star_mirror", decorative: true },
      bridges,
      stairs: [box(18, 3, 20, 5, { style: "astral" }), box(8, 33, 10, 35, { style: "astral" })],
      pillars: pts(16, 16, 22, 16, 16, 22, 22, 22, 15, 2, 23, 2, 34, 15, 34, 23),
      obelisks: pts(14, 19, 24, 19, 9, 4, 28, 4),
      statues: tk([[16, 6, "celestial"], [22, 6, "celestial"]]),
      trees: tk([[5, 31, "azure"], [32, 31, "golden"], [4, 15, "azure"], [34, 14, "golden"], [8, 8, "azure"], [29, 8, "golden"], [13, 3, "azure"], [25, 3, "golden"]]),
      crystals: pts(15, 22, 23, 22, 3, 19, 32, 25, 13, 34, 25, 34, 8, 5, 30, 5),
      braziers: pts(16, 30, 22, 30, 16, 4, 22, 4, 17, 17, 21, 17, 17, 21, 21, 21),
      lanterns: pts(6, 34, 12, 34, 27, 34, 3, 21, 35, 17, 35, 21),
      banners: pts(16, 2, 22, 2, 16, 34, 22, 34),
      props: tk([[25, 31, "astral_urn"], [5, 21, "star_shard"], [32, 23, "celestial_sundial"], [16, 18, "astral_urn"]]),
      signs: [{ x: 23, y: 31, text: "N : Pont de l'Éther · E : Cloître Solaire" }]
    }, [...passages, ...chests, ...pois, { x: startX, y: startY }, { x: 19, y: 19 }]);

    return makeResult(6, g, startX, startY, {
      chestSpots: chests, poiSpots: pois, passages,
      patrolCount: 3, levelShift: 3, sectorProgress: 0.58, allowForgeShard: true, landmarks: lm
    });
  }

  /* === Z7 — CLOÎTRE SOLAIRE (38×38, overworld) === */
  function buildZ7() {
    const N = SIZES[7], g = createGrid(N, T_WALL), prot = [], passages = [], chests = [], pois = [];

    /* Grande cour fortifiée en paliers dorés */
    fillRect(g, 3, 3, 34, 34, T_FLOOR);
    fillRect(g, 1, 16, 5, 22, T_FLOOR);        // Seuil Ouest vers Z6
    fillRect(g, 16, 33, 24, 36, T_FLOOR);      // Seuil Sud vers Z5
    fillRect(g, 16, 1, 22, 5, T_FLOOR);        // Seuil Nord vers Z8
    fillRect(g, 27, 1, 33, 5, T_FLOOR);        // Seuil NE vers Z9

    /* Quatre bassins symétriques encadrant le cloître central */
    fillRect(g, 6, 6, 14, 13, T_HAZARD);       // Bassin NO
    fillRect(g, 23, 6, 26, 12, T_HAZARD);      // Bassin N-centre (dégagé de l'allée y=13..15)
    fillRect(g, 6, 24, 14, 31, T_HAZARD);      // Bassin SO
    fillRect(g, 24, 24, 31, 31, T_HAZARD);     // Bassin SE

    /* Plateformes d'angle du cloître (bastions décoratifs attachés aux murs) */
    fillRect(g, 1, 1, 5, 5, T_WALL);
    fillRect(g, 34, 1, 36, 5, T_WALL);
    fillRect(g, 1, 32, 5, 36, T_WALL);
    fillRect(g, 32, 32, 36, 36, T_WALL);

    /* Massifs d'herbes lumineuses dans les galeries */
    fillEllipse(g, 10, 19, 2.3, 1.5, T_GRASS);
    fillEllipse(g, 29, 19, 2.4, 1.5, T_GRASS);
    fillEllipse(g, 19, 29, 2.0, 1.6, T_GRASS);
    fillEllipse(g, 31, 10, 1.9, 1.9, T_GRASS);
    fillEllipse(g, 19, 7, 1.8, 1.4, T_GRASS);

    /* Allées à colonnades symétriques et accès aux 4 sorties */
    drawPath(g, [[20, 36], [20, 22], [19, 22], [19, 1]], 3, T_PATH, true);
    drawPath(g, [[1, 19], [33, 19]], 3, T_PATH, true);
    drawPath(g, [[19, 14], [30, 14], [30, 1]], 3, T_PATH, true);
    drawPath(g, [[19, 25], [16, 25]], 2, T_PATH, true);
    drawPath(g, [[10, 19], [10, 15], [19, 15]], 2, T_PATH, true);
    drawPath(g, [[28, 19], [28, 22], [20, 22]], 2, T_PATH, true);
    fillRect(g, 16, 16, 22, 22, T_PATH);       // Place centrale du cloître
    fillRect(g, 15, 24, 21, 29, T_FLOOR);      // Clairière du bivouac avancé

    /* Contrefort NE net pour éviter tout pic */
    fillRect(g, 33, 6, 36, 9, T_WALL);

    protectRect(prot, 1, 16, 6, 22);
    protectRect(prot, 16, 32, 24, 36);
    protectRect(prot, 16, 1, 22, 5);
    protectRect(prot, 27, 1, 33, 5);
    protectRect(prot, 1, 1, 5, 5);
    protectRect(prot, 34, 1, 36, 5);
    protectRect(prot, 1, 32, 5, 36);
    protectRect(prot, 32, 32, 36, 36);
    protectRect(prot, 33, 6, 36, 9);
    cleanCliffContours(g, prot);
    cleanHazardSpecks(g);
    sealBorder(g);

    ensurePassage(g, passages, { id: "s_z7_to_z5", axis: "x", x: Z7_S_TO_Z5.x, y: Z7_S_TO_Z5.y, approachDy: -1, target: 5, dir: "prev", kind: "stair_down", label: "🌺 Jardins Suspendus", destX: Z5_N_TO_Z7.x, destY: Z5_N_TO_Z7.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "s_z7_to_z6", axis: "y", x: Z7_W_TO_Z6.x, y: Z7_W_TO_Z6.y, approachDx: 1, target: 6, dir: "prev", kind: "bridge", label: "🪞 Bassin des Étoiles", destX: Z6_E_TO_Z7.x - 2, destY: Z6_E_TO_Z7.y, destDir: "left" });
    ensurePassage(g, passages, { id: "s_z7_to_z8", axis: "x", x: Z7_N_TO_Z8.x, y: Z7_N_TO_Z8.y, approachDy: 1, target: 8, dir: "next", kind: "bridge", label: "🌉 Pont de l'Éther", destX: Z8_SE_TO_Z7.x, destY: Z8_SE_TO_Z7.y - 2, destDir: "up" });
    ensurePassage(g, passages, { id: "s_z7_to_z9", axis: "x", x: Z7_NE_TO_Z9.x, y: Z7_NE_TO_Z9.y, approachDy: 1, target: 9, dir: "next", kind: "stair_up", label: "✨ Vestibule des Astres", destX: Z9_SW_TO_Z7.x, destY: Z9_SW_TO_Z7.y - 2, destDir: "up" });

    placeChest(chests, 4, 14);
    placeChest(chests, 32, 22, { rare: true });
    placeChest(chests, 15, 4);
    placePoi(pois, 19, 17, "shrine");
    placePoi(pois, 26, 16, "stele");

    const startX = 20, startY = 33;
    const campSpot = { x: 16, y: 26 };
    const bridges = collectBridgeSpans(g, "crystal");
    const lm = sanitizeLandmarks(g, {
      cliffHeights: [
        box(0, 0, 5, 5, { h: 3 }), box(33, 0, 37, 9, { h: 3 }),
        box(0, 32, 5, 37, { h: 2 }), box(32, 32, 37, 37, { h: 2 })
      ],
      bridges,
      stairs: [box(19, 32, 21, 34, { style: "astral" }), box(29, 3, 31, 5, { style: "astral" })],
      pillars: pts(
        15, 16, 23, 16, 15, 22, 23, 22,
        15, 11, 23, 11, 15, 7, 23, 7,
        4, 16, 4, 22, 16, 33, 23, 33,
        27, 4, 33, 4
      ),
      obelisks: pts(5, 8, 32, 16),
      statues: tk([[16, 3, "celestial"], [22, 3, "celestial"]]),
      trees: tk([
        [4, 28, "azure"], [4, 22, "golden"], [4, 11, "azure"],
        [33, 14, "golden"], [33, 25, "azure"], [33, 29, "golden"],
        [15, 30, "golden"], [23, 30, "azure"]
      ]),
      crystals: pts(5, 14, 15, 28, 32, 16, 27, 11),
      braziers: pts(17, 25, 17, 28, 17, 18, 21, 18, 17, 2, 21, 2, 28, 2, 32, 2, 18, 34, 22, 34),
      lanterns: pts(15, 27, 22, 27, 6, 16, 6, 22, 31, 17, 31, 21),
      banners: pts(16, 14, 22, 14, 16, 23, 22, 23, 28, 12, 32, 12, 17, 4, 21, 4),
      props: tk([[15, 25, "astral_urn"], [18, 28, "star_shard"], [30, 17, "celestial_sundial"], [24, 17, "astral_urn"]]),
      signs: [{ x: 23, y: 27, text: "N : Pont de l'Éther · NE : Vestibule" }]
    }, [...passages, ...chests, ...pois, campSpot, { x: startX, y: startY }]);

    return makeResult(7, g, startX, startY, {
      campSpot, chestSpots: chests, poiSpots: pois, passages,
      patrolCount: 3, levelShift: 4, sectorProgress: 0.67, allowForgeShard: true, landmarks: lm
    });
  }

  /* === Z8 — PONT DE L'ÉTHER (38×38, overworld) === */
  function buildZ8() {
    const N = SIZES[8], g = createGrid(N, T_HAZARD), prot = [], passages = [], chests = [], pois = [];

    /* Culée Sud monumentale accueillant Z6 (x=16) et Z7 (x=28) */
    fillRect(g, 11, 29, 32, 36, T_FLOOR);
    /* Palier intermédiaire Sud */
    fillRect(g, 14, 21, 24, 26, T_FLOOR);
    /* Grand palier central du viaduc céleste */
    fillRect(g, 12, 12, 26, 18, T_FLOOR);
    /* Deux balcons latéraux symétriques suspendus sur l'abîme */
    fillRect(g, 5, 13, 9, 17, T_FLOOR);
    fillRect(g, 29, 13, 33, 17, T_FLOOR);
    /* Culée Nord préparant l'ascension vers le Vestibule Z9 */
    fillRect(g, 13, 1, 25, 7, T_FLOOR);

    /* Tours d'ancrage dans les quatre angles extérieurs (collées aux bords) */
    fillRect(g, 1, 1, 4, 4, T_WALL);
    fillRect(g, 33, 1, 36, 4, T_WALL);
    fillRect(g, 1, 33, 4, 36, T_WALL);
    fillRect(g, 33, 33, 36, 36, T_WALL);

    /* Touches d'herbes lumineuses sur les paliers */
    fillEllipse(g, 13, 32, 1.8, 1.4, T_GRASS);
    fillEllipse(g, 24, 32, 1.8, 1.4, T_GRASS);
    fillEllipse(g, 14, 15, 1.6, 1.5, T_GRASS);
    fillEllipse(g, 24, 15, 1.6, 1.5, T_GRASS);
    fillEllipse(g, 15, 4, 1.6, 1.4, T_GRASS);
    fillEllipse(g, 23, 4, 1.6, 1.4, T_GRASS);

    /* Grand viaduc central rectiligne + ponts latéraux vers les balcons */
    drawPath(g, [[19, 34], [19, 1]], 3, T_PATH, true);       // Viaduc principal Sud → Nord
    drawPath(g, [[16, 36], [16, 32], [28, 32], [28, 36]], 3, T_PATH, true);
    drawPath(g, [[6, 15], [32, 15]], 3, T_PATH, true);       // Axe transversal vers balcons O/E
    fillRect(g, 17, 13, 21, 17, T_PATH);                     // Cœur du viaduc

    protectRect(prot, 14, 33, 18, 36);
    protectRect(prot, 26, 33, 30, 36);
    protectRect(prot, 17, 1, 21, 4);
    protectRect(prot, 1, 1, 4, 4);
    protectRect(prot, 33, 1, 36, 4);
    protectRect(prot, 1, 33, 4, 36);
    protectRect(prot, 33, 33, 36, 36);
    cleanCliffContours(g, prot);
    cleanHazardSpecks(g);
    sealBorder(g);

    ensurePassage(g, passages, { id: "s_z8_to_z6", axis: "x", x: Z8_S_TO_Z6.x, y: Z8_S_TO_Z6.y, approachDy: -1, target: 6, dir: "prev", kind: "bridge", label: "🪞 Bassin des Étoiles", destX: Z6_N_TO_Z8.x, destY: Z6_N_TO_Z8.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "s_z8_to_z7", axis: "x", x: Z8_SE_TO_Z7.x, y: Z8_SE_TO_Z7.y, approachDy: -1, target: 7, dir: "prev", kind: "bridge", label: "☀️ Cloître Solaire", destX: Z7_N_TO_Z8.x, destY: Z7_N_TO_Z8.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "s_z8_to_z9", axis: "x", x: Z8_N_TO_Z9.x, y: Z8_N_TO_Z9.y, approachDy: 1, target: 9, dir: "next", kind: "stair_up", label: "✨ Vestibule des Astres", destX: Z9_S_TO_Z8.x, destY: Z9_S_TO_Z8.y - 2, destDir: "up" });

    placeChest(chests, 6, 13);
    placeChest(chests, 32, 13, { rare: true });
    placeChest(chests, 31, 30);
    placePoi(pois, 19, 15, "stele");
    placePoi(pois, 16, 23, "shrine");

    const startX = 19, startY = 32;
    const bridges = collectBridgeSpans(g, "crystal");
    const lm = sanitizeLandmarks(g, {
      cliffHeights: [
        box(0, 0, 4, 4, { h: 4 }), box(33, 0, 37, 4, { h: 4 }),
        box(0, 33, 4, 37, { h: 3 }), box(33, 33, 37, 37, { h: 3 })
      ],
      bridges,
      stairs: [box(18, 3, 20, 5, { style: "astral" })],
      pillars: pts(
        13, 30, 25, 30, 15, 22, 23, 22,
        13, 12, 25, 12, 13, 18, 25, 18,
        14, 2, 24, 2, 14, 6, 24, 6
      ),
      obelisks: pts(6, 17, 32, 17, 15, 13, 23, 13),
      statues: tk([[16, 30, "celestial"], [22, 30, "celestial"], [16, 2, "celestial"], [22, 2, "celestial"]]),
      crystals: pts(12, 34, 31, 34, 8, 17, 30, 17, 16, 25, 22, 25, 14, 4, 24, 4),
      braziers: pts(16, 23, 22, 23, 16, 17, 22, 17, 16, 13, 22, 13, 17, 3, 21, 3, 21, 29, 25, 34),
      lanterns: pts(13, 35, 19, 35, 25, 35, 31, 35),
      banners: pts(17, 6, 21, 6, 17, 12, 21, 12, 17, 22, 21, 22),
      props: tk([[22, 24, "astral_urn"], [8, 13, "star_shard"], [30, 13, "star_shard"], [15, 30, "astral_urn"]]),
      signs: [{ x: 22, y: 31, text: "N : Vestibule des Astres" }]
    }, [...passages, ...chests, ...pois, { x: startX, y: startY }]);

    return makeResult(8, g, startX, startY, {
      chestSpots: chests, poiSpots: pois, passages,
      patrolCount: 3, levelShift: 4, sectorProgress: 0.77, allowForgeShard: true, landmarks: lm
    });
  }

  /* === Z9 — VESTIBULE DES ASTRES (36×36, overworld) === */
  function buildZ9() {
    const N = SIZES[9], g = createGrid(N, T_WALL), prot = [], passages = [], chests = [], pois = [];

    /* Grande esplanade sacrée devant le Grand Portail Solaire */
    fillRect(g, 3, 3, 32, 32, T_FLOOR);
    fillRect(g, 13, 1, 23, 5, T_FLOOR);        // Parvis du Grand Portail Solaire
    fillRect(g, 12, 31, 28, 34, T_FLOOR);      // Seuil Sud (entrées Z8 & Z7)

    /* Deux grands bassins étoilés symétriques flanquant la colonnade solaire */
    fillRect(g, 6, 10, 12, 25, T_HAZARD);      // Bassin Ouest
    fillRect(g, 24, 10, 30, 25, T_HAZARD);     // Bassin Est

    /* Massifs fortifiés d'angle (zéro pic) */
    fillRect(g, 1, 1, 6, 5, T_WALL);
    fillRect(g, 30, 1, 34, 5, T_WALL);
    fillRect(g, 1, 31, 6, 34, T_WALL);
    fillRect(g, 30, 31, 34, 34, T_WALL);

    /* Touches de flore dorée/azur */
    fillEllipse(g, 9, 7, 2.0, 1.5, T_GRASS);
    fillEllipse(g, 27, 7, 2.0, 1.5, T_GRASS);
    fillEllipse(g, 9, 28, 2.0, 1.5, T_GRASS);
    fillEllipse(g, 27, 28, 2.0, 1.5, T_GRASS);
    fillEllipse(g, 15, 17, 1.4, 1.8, T_GRASS);
    fillEllipse(g, 21, 17, 1.4, 1.8, T_GRASS);

    /* Grande nef solaire + ponts cristallins alignés vers les galeries Ouest/Est */
    drawPath(g, [[18, 32], [18, 1]], 3, T_PATH, true);       // Axe sacré vers le Grand Portail
    drawPath(g, [[15, 34], [15, 29], [25, 29], [25, 34]], 3, T_PATH, true);
    drawPath(g, [[4, 17], [32, 17]], 3, T_PATH, true);       // Ponts alignés sur les bassins
    fillRect(g, 15, 2, 21, 6, T_PATH);                       // Dalle cérémonielle du Portail
    fillRect(g, 15, 15, 21, 19, T_PATH);                     // Croisée solaire

    protectRect(prot, 13, 1, 23, 6);
    protectRect(prot, 12, 31, 28, 34);
    protectRect(prot, 1, 1, 6, 5);
    protectRect(prot, 30, 1, 34, 5);
    protectRect(prot, 1, 31, 6, 34);
    protectRect(prot, 30, 31, 34, 34);
    cleanCliffContours(g, prot);
    cleanHazardSpecks(g);
    sealBorder(g);

    ensurePassage(g, passages, { id: "s_z9_to_z8", axis: "x", x: Z9_S_TO_Z8.x, y: Z9_S_TO_Z8.y, approachDy: -1, target: 8, dir: "prev", kind: "stair_down", label: "🌉 Pont de l'Éther", destX: Z8_N_TO_Z9.x, destY: Z8_N_TO_Z9.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "s_z9_to_z7", axis: "x", x: Z9_SW_TO_Z7.x, y: Z9_SW_TO_Z7.y, approachDy: -1, target: 7, dir: "prev", kind: "stair_down", label: "☀️ Cloître Solaire", destX: Z7_NE_TO_Z9.x, destY: Z7_NE_TO_Z9.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "s_z9_to_z11", axis: "x", x: Z9_N_TO_Z11.x, y: Z9_N_TO_Z11.y, approachDy: 1, width: 3, target: 11, dir: "next", kind: "boss_gate", label: "👁️ Cœur d'Éther", destX: Z11_S_TO_Z9.x, destY: Z11_S_TO_Z9.y - 2, destDir: "up" });

    placeChest(chests, 4, 11, { rare: true });
    placeChest(chests, 32, 11, { rare: true });
    placeChest(chests, 4, 24);
    placePoi(pois, 18, 12, "shrine");
    placePoi(pois, 32, 24, "stele");

    const startX = 18, startY = 30;
    const bridges = collectBridgeSpans(g, "crystal");
    const lm = sanitizeLandmarks(g, {
      cliffHeights: [
        box(0, 0, 6, 5, { h: 4 }), box(30, 0, 35, 5, { h: 4 }),
        box(0, 31, 6, 35, { h: 3 }), box(30, 31, 35, 35, { h: 3 })
      ],
      solarGate: { x0: 17, x1: 19, y: 1, cx: 18, width: 3, style: "solar", target: 11 },
      bridges,
      stairs: [box(17, 4, 19, 6, { style: "astral" })],
      pillars: pts(
        14, 26, 22, 26, 14, 22, 22, 22,
        14, 12, 22, 12, 14, 8, 22, 8,
        15, 2, 21, 2
      ),
      obelisks: pts(8, 28, 28, 28, 8, 7, 28, 7),
      statues: tk([[15, 5, "celestial"], [21, 5, "celestial"], [15, 20, "celestial"], [21, 20, "celestial"]]),
      trees: tk([[4, 6, "golden"], [32, 6, "golden"], [4, 29, "azure"], [32, 29, "azure"]]),
      crystals: pts(11, 28, 25, 28, 11, 7, 25, 7, 3, 14, 33, 14),
      braziers: pts(16, 4, 20, 4, 16, 9, 20, 9, 16, 24, 20, 24, 13, 31, 27, 31),
      lanterns: pts(11, 32, 29, 32, 3, 21, 33, 21),
      banners: pts(15, 6, 21, 6, 15, 14, 21, 14, 15, 23, 21, 23, 15, 27, 21, 27),
      props: tk([[13, 7, "astral_urn"], [23, 7, "astral_urn"], [18, 21, "celestial_sundial"]]),
      signs: [{ x: 21, y: 29, text: "N : Grand Portail Solaire (Cœur d'Éther)" }]
    }, [...passages, ...chests, ...pois, { x: startX, y: startY }]);

    return makeResult(9, g, startX, startY, {
      chestSpots: chests, poiSpots: pois, passages,
      patrolCount: 3, levelShift: 5, sectorProgress: 0.88, allowForgeShard: true, landmarks: lm
    });
  }

  /* === Z10 — OBSERVATOIRE CÉLESTE (22×22, annexe intérieure) === */
  function buildZ10() {
    const N = SIZES[10], g = createGrid(N, T_WALL), passages = [], chests = [], pois = [];

    /* Grande salle octogonale/rectangulaire de l'Observatoire */
    fillRect(g, 2, 3, 19, 19, T_FLOOR);

    /* Tapis azur-or : allée d'honneur + couronne autour de la sphère astrale */
    fillRect(g, 9, 5, 12, 19, T_PATH);
    fillRect(g, 8, 8, 13, 13, T_PATH);
    sealBorder(g);

    ensurePassage(g, passages, { id: "s_z10_to_z1", axis: "x", x: Z10_EXIT.x, y: Z10_EXIT.y, approachDy: -1, width: 2, target: 1, dir: "prev", kind: "door_exit", label: "🏛️ Allée des Colonnes", destX: Z1_OBS.x, destY: Z1_OBS.y + 2, destDir: "down" });

    placeChest(chests, 4, 5);
    placeChest(chests, 17, 5, { rare: true });
    placePoi(pois, 10, 6, "stele");

    /* Mobilier & décors strictement sans chevauchement (0 lanterne dans les tables/meubles) */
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

    /* Réservation stricte de l'empreinte des meubles, sphère, PNJ, coffres, POI et accès sortie */
    const startX = 10, startY = 17;
    const occupied = new Set();
    const reserveBox = b => { for (let y = b.y0; y <= b.y1; y++) for (let x = b.x0; x <= b.x1; x++) occupied.add(x + "," + y); };
    reserveBox(astralSphere);
    bookshelves.forEach(reserveBox);
    tables.forEach(reserveBox);
    for (const n of npcSpots) {
      occupied.add(n.x + "," + n.y);
      /* Préserver les 4 cases cardinales des PNJ (cardinalBlocked = 0) */
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) occupied.add((n.x + dx) + "," + (n.y + dy));
    }
    for (const c of chests) occupied.add(c.x + "," + c.y);
    for (const p of pois) occupied.add(p.x + "," + p.y);
    for (const ps of passages) occupied.add(ps.x + "," + ps.y);
    occupied.add(startX + "," + startY);
    occupied.add("10,18"); occupied.add("11,18");
    occupied.add("10,19"); occupied.add("11,19");

    const lm = {
      room: box(2, 3, 19, 19, { style: "observatory" }),
      carpets: [box(9, 5, 12, 19, { style: "azure_gold" }), box(8, 8, 13, 13, { style: "azure_gold" })],
      astralSphere,
      bookshelves,
      tables,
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

  /* === Z11 — CŒUR D'ÉTHER (32×32, arène de boss solar_eye) === */
  function buildZ11() {
    const N = SIZES[11], g = createGrid(N, T_HAZARD), prot = [], passages = [], chests = [], pois = [];
    const bossX = 15, bossY = 13;

    /* Quatre tours d'angle dans l'abîme étoilé (collées aux bords pour zéro thinHaz/wallSpikes) */
    fillRect(g, 1, 1, 5, 5, T_WALL);
    fillRect(g, 26, 1, 30, 5, T_WALL);
    fillRect(g, 1, 26, 5, 30, T_WALL);
    fillRect(g, 26, 26, 30, 30, T_WALL);

    /* Arène circulaire céleste centrée exactement sur (bossX, bossY) = (15, 13) */
    fillEllipse(g, 15, 13, 9.6, 8.6, T_FLOOR);

    /* Quatre contreforts / bastions d'angle attachés au disque de l'arène */
    fillRect(g, 6, 5, 10, 9, T_FLOOR);
    fillRect(g, 20, 5, 24, 9, T_FLOOR);
    fillRect(g, 6, 17, 10, 21, T_FLOOR);
    fillRect(g, 20, 17, 24, 21, T_FLOOR);

    /* Culée d'arrivée Sud */
    fillRect(g, 12, 26, 18, 30, T_FLOOR);

    /* Chaussée sacrée Sud → Nord (pont cristallin aligné sur l'abîme Sud entre y=22..25) */
    drawPath(g, [[15, 30], [15, 13]], 3, T_PATH, true);
    fillEllipse(g, 15, 13, 4.2, 3.8, T_PATH);

    protectRect(prot, 13, 27, 17, 30);
    protectRect(prot, 1, 1, 5, 5);
    protectRect(prot, 26, 1, 30, 5);
    protectRect(prot, 1, 26, 5, 30);
    protectRect(prot, 26, 26, 30, 30);
    cleanCliffContours(g, prot);
    cleanHazardSpecks(g);
    sealBorder(g);

    ensurePassage(g, passages, { id: "s_z11_to_z9", axis: "x", x: Z11_S_TO_Z9.x, y: Z11_S_TO_Z9.y, approachDy: -1, target: 9, dir: "prev", kind: "boss_gate", label: "✨ Vestibule des Astres", destX: Z9_N_TO_Z11.x, destY: Z9_N_TO_Z11.y + 2, destDir: "down" });

    placeChest(chests, 7, 13, { rare: true });
    placeChest(chests, 23, 13, { rare: true });
    placePoi(pois, 11, 17, "stele");

    const startX = 15, startY = 27;
    const bridges = collectBridgeSpans(g, "crystal");
    const pillars = pts(10, 8, 20, 8, 8, 12, 22, 12, 8, 14, 22, 14, 10, 18, 20, 18); // 8 piliers symétriques
    const lm = sanitizeLandmarks(g, {
      cliffHeights: [
        box(0, 0, 5, 5, { h: 4 }), box(26, 0, 31, 5, { h: 4 }),
        box(0, 26, 5, 31, { h: 4 }), box(26, 26, 31, 31, { h: 4 })
      ],
      bossId: "solar_eye",
      bossAltar: { x: bossX, y: bossY, style: "solar_core" },
      altarSpot: { x: bossX, y: bossY },
      bridges,
      pillars,
      obelisks: pts(7, 6, 23, 6, 7, 20, 23, 20),
      braziers: pts(13, 27, 17, 27, 13, 20, 17, 20, 12, 11, 18, 11, 12, 15, 18, 15),
      crystals: pts(15, 6, 9, 10, 21, 10, 9, 16, 21, 16),
      banners: pts(13, 29, 17, 29),
      props: tk([[11, 9, "star_shard"], [19, 9, "star_shard"], [19, 17, "astral_urn"]])
    }, [...passages, ...chests, ...pois, { x: startX, y: startY }, { x: bossX, y: bossY }]);

    /* Garantir que les 8 piliers symétriques restent intacts */
    if (!lm.pillars || lm.pillars.length !== 8) lm.pillars = pillars;

    const res = makeResult(11, g, startX, startY, {
      hasBoss: true, bossX, bossY,
      chestSpots: chests, poiSpots: pois, passages,
      patrolCount: 0, levelShift: 5, sectorProgress: 1, allowForgeShard: true, landmarks: lm
    });
    /* Assurer exactement 1 seule tuile T_ALTAR centrée sur (bossX, bossY) */
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      if (g[y][x] === T_ALTAR && (x !== bossX || y !== bossY)) g[y][x] = T_PATH;
    }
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
