/* BIOME 8 — SANCTUAIRE ASTRAL (12 ZONES Z0..Z11 — v78a Phase A1)
   Z0 Parvis de l'Aube (40×40) | Z1 Allée des Colonnes (40×40) | Z2 Bosquet d'Azur (40×40)
   Z3 Degrés Célestes (40×40) | Z4 Voûtes Astrales (36×36) | Z5 Jardins Suspendus (38×38)
   Z6 Bassin des Étoiles (38×38) | Z7 Cloître Solaire (38×38) | Z8 Pont de l'Éther (38×38)
   Z9 Vestibule des Astres (36×36) | Z10 Observatoire Céleste (22×22) | Z11 Cœur d'Éther (32×32, Boss solar_eye) */
window._WE = window._WE || {};
window._WE.CONNECTED_BIOMES = window._WE.CONNECTED_BIOMES || {};

(() => {
  "use strict";
  const {
    T_FLOOR, T_PATH, T_WALL, T_GRASS, T_HAZARD, T_BRIDGE, T_CAMP, T_ALTAR, T_FOUNTAIN, T_PASSAGE,
    findPath, pruneIsolatedWalkablePockets
  } = window._WE;

  const SIZES = [40, 40, 40, 40, 36, 38, 38, 38, 38, 36, 22, 32];

  /* 19 liaisons strictement bidirectionnelles Z0..Z11 */
  const Z0_N_TO_Z1={x:20,y:2},Z0_E_TO_Z2={x:38,y:20};
  const Z1_S_TO_Z0={x:20,y:38},Z1_OBS={x:12,y:12},Z1_E_TO_Z2={x:38,y:20},Z1_N_TO_Z3={x:20,y:2},Z1_W_TO_Z4={x:1,y:20};
  const Z2_WS_TO_Z0={x:1,y:28},Z2_WN_TO_Z1={x:1,y:14},Z2_N_TO_Z3={x:13,y:1},Z2_NE_TO_Z5={x:29,y:1};
  const Z3_S_TO_Z1={x:20,y:38},Z3_SE_TO_Z2={x:32,y:38},Z3_W_TO_Z4={x:1,y:20},Z3_E_TO_Z5={x:38,y:20},Z3_N_TO_Z6={x:20,y:2};
  const Z4_E_TO_Z1={x:34,y:24},Z4_NE_TO_Z3={x:34,y:10},Z4_N_TO_Z6={x:18,y:1};
  const Z5_SW_TO_Z2={x:11,y:36},Z5_W_TO_Z3={x:1,y:20},Z5_N_TO_Z7={x:20,y:1};
  const Z6_SW_TO_Z4={x:9,y:36},Z6_S_TO_Z3={x:19,y:36},Z6_E_TO_Z7={x:36,y:19},Z6_N_TO_Z8={x:19,y:1};
  const Z7_S_TO_Z5={x:20,y:36},Z7_W_TO_Z6={x:1,y:19},Z7_N_TO_Z8={x:19,y:1},Z7_NE_TO_Z9={x:30,y:1};
  const Z8_S_TO_Z6={x:16,y:36},Z8_SE_TO_Z7={x:28,y:36},Z8_N_TO_Z9={x:19,y:1};
  const Z9_S_TO_Z8={x:15,y:34},Z9_SW_TO_Z7={x:25,y:34},Z9_N_TO_Z11={x:18,y:1};
  const Z10_EXIT={x:10,y:20},Z11_S_TO_Z9={x:15,y:30};

  const COORDS = {
    Z0_N_TO_Z1,Z0_E_TO_Z2,Z1_S_TO_Z0,Z1_OBS,Z1_E_TO_Z2,Z1_N_TO_Z3,Z1_W_TO_Z4,
    Z2_WS_TO_Z0,Z2_WN_TO_Z1,Z2_N_TO_Z3,Z2_NE_TO_Z5,
    Z3_S_TO_Z1,Z3_SE_TO_Z2,Z3_W_TO_Z4,Z3_E_TO_Z5,Z3_N_TO_Z6,
    Z4_E_TO_Z1,Z4_NE_TO_Z3,Z4_N_TO_Z6,Z5_SW_TO_Z2,Z5_W_TO_Z3,Z5_N_TO_Z7,
    Z6_SW_TO_Z4,Z6_S_TO_Z3,Z6_E_TO_Z7,Z6_N_TO_Z8,Z7_S_TO_Z5,Z7_W_TO_Z6,Z7_N_TO_Z8,Z7_NE_TO_Z9,
    Z8_S_TO_Z6,Z8_SE_TO_Z7,Z8_N_TO_Z9,Z9_S_TO_Z8,Z9_SW_TO_Z7,Z9_N_TO_Z11,Z10_EXIT,Z11_S_TO_Z9
  };

  const SANCTUAIRE_AREAS = [
    {id:"sanctuaire_parvis",name:"Parvis de l'Aube",role:"overworld",kind:"parvis",icon:"🌅",hasBoss:false,isAnnex:false,
      sub:"Arche d'aube dorée, bivouac des pèlerins, bassins étoilés et ponts cristallins",
      hint:"Suivez l'avenue solaire vers l'Allée des Colonnes (N) ou le Bosquet d'Azur (E)."},
    {id:"sanctuaire_colonnes",name:"Allée des Colonnes",role:"overworld",kind:"colonnes",icon:"🏛️",hasBoss:false,isAnnex:false,
      sub:"Temple de l'Observatoire, fontaine céleste, colonnade dorée et accès aux Voûtes",
      hint:"Visitez l'Observatoire (NO), parlez au Héraut Caelum ou entrez dans les Voûtes (O)."},
    {id:"sanctuaire_bosquet",name:"Bosquet d'Azur",role:"overworld",kind:"bosquet",icon:"🌳",hasBoss:false,isAnnex:false,
      sub:"Îlots d'arbres enchantés bleus, clairières lumineuses et camp astral sur l'eau",
      hint:"Franchissez les ponts cristallins vers les Degrés (N) ou les Jardins Suspendus (NE)."},
    {id:"sanctuaire_degres",name:"Degrés Célestes",role:"overworld",kind:"degres",icon:"🪜",hasBoss:false,isAnnex:false,
      sub:"Terrasses dorées, grands escaliers monumentaux et îlot du gardien céleste",
      hint:"Montez vers le Bassin des Étoiles (N) ou bifurquez vers les Voûtes (O) et Jardins (E)."},
    {id:"sanctuaire_voutes",name:"Voûtes Astrales",role:"annex",kind:"voutes",icon:"🌌",hasBoss:false,isAnnex:true,
      sub:"Salles de rêve et galeries lumineuses formant un raccourci vers le Bassin des Étoiles",
      hint:"Suivez les lanternes azur à travers les voûtes jusqu'au Bassin des Étoiles (N)."},
    {id:"sanctuaire_jardins",name:"Jardins Suspendus",role:"overworld",kind:"jardins",icon:"🌺",hasBoss:false,isAnnex:false,
      sub:"Flore dorée et bassins étoilés reliés par des ponts de cristal suspendus",
      hint:"Traversez les jardins flottants pour rejoindre le Cloître Solaire (N)."},
    {id:"sanctuaire_miroir",name:"Bassin des Étoiles",role:"overworld",kind:"miroir",icon:"🪞",hasBoss:false,isAnnex:false,
      sub:"Grand lac miroir céleste reflétant le ciel entre les ponts cristallins",
      hint:"Avancez vers le Cloître Solaire (E) ou le Pont de l'Éther (N)."},
    {id:"sanctuaire_cloitre",name:"Cloître Solaire",role:"overworld",kind:"cloitre",icon:"☀️",hasBoss:false,isAnnex:false,
      sub:"Bivouac avancé baigné de lumière, bannières animées et allées vers le viaduc",
      hint:"Reposez-vous avant de rejoindre le Pont de l'Éther (N) ou le Vestibule (NE)."},
    {id:"sanctuaire_pont",name:"Pont de l'Éther",role:"overworld",kind:"pont",icon:"🌉",hasBoss:false,isAnnex:false,
      sub:"Grand viaduc céleste enjambant le vide étoilé vers le sommet du sanctuaire",
      hint:"Franchissez le viaduc astral vers le Vestibule des Astres (N)."},
    {id:"sanctuaire_vestibule",name:"Vestibule des Astres",role:"overworld",kind:"vestibule",icon:"✨",hasBoss:false,isAnnex:false,
      sub:"Colonnade sacrée précédant le Grand Portail Solaire ouvert sur le Cœur d'Éther",
      hint:"Préparez votre équipe puis franchissez le Grand Portail Solaire au Nord."},
    {id:"sanctuaire_observatoire",name:"Observatoire Céleste",role:"annex",kind:"interieur",icon:"🔭",hasBoss:false,isAnnex:true,
      sub:"Sanctuaire intérieur des astres où veillent l'Oracle Aeliana et le Gardien Lyros",
      hint:"Consultez l'Oracle Aeliana et le Gardien Lyros avant de ressortir au Sud."},
    {id:"sanctuaire_coeur",name:"Cœur d'Éther",role:"boss",kind:"sanctuaire",icon:"👁️",hasBoss:true,isAnnex:false,
      sub:"Cœur radieux suspendu dans l'éther où trône l'entité solaire solar_eye",
      hint:"Avancez jusqu'à l'autel central et défiez l'Œil Solaire."}
  ];

  const sz = (id,name,icon,lvOffset,x0,y0,x1,y1) => ({id,name,icon,lvOffset,bounds:{x0,y0,x1,y1}});
  const SUBZONES = [
    [sz("arche_aube","Arche de l'Aube","🌅",0,12,29,28,38),sz("bivouac_aube","Bivouac des Pèlerins","⛺",0,4,18,20,31),sz("bassin_parvis","Pont des Étoiles","🌉",0,22,12,38,27),sz("seuil_colonnes","Seuil Doré","🏛️",1,10,1,30,12)],
    [sz("parvis_obs","Parvis de l'Observatoire","🔭",1,4,4,18,17),sz("fontaine_celeste","Fontaine Céleste","⛲",1,14,14,26,27),sz("seuil_voutes","Arche des Voûtes","🌌",1,1,14,12,27),sz("douves_solaires","Bassins du Sud","🌉",1,6,28,34,38)],
    [sz("rive_ouest_bosquet","Rive d'Azur","🌳",1,1,10,14,35),sz("camp_astral","Campement Astral","⛺",1,13,12,27,28),sz("clairieres_nord","Clairières Bleues","✨",2,7,1,37,12)],
    [sz("terrasse_basse","Terrasse de l'Aube","🪜",2,2,26,38,38),sz("ilot_gardien","Dais du Gardien","⚔️",2,14,13,26,26),sz("terrasse_haute","Terrasse Solaire","☀️",3,2,1,38,13)],
    [sz("salle_reves_sud","Galerie de l'Est","🌌",2,18,19,34,34),sz("cisternes_astral","Salles de Rêve","✨",2,4,9,29,23),sz("sortie_miroir","Montée des Étoiles","🪞",3,10,1,26,9)],
    [sz("jardin_sud","Terrasse Fleurie","🌺",2,4,26,36,36),sz("coeur_jardins","Jardins d'Or","🌳",3,12,11,36,26),sz("terrasse_nord_j","Belvédère Céleste","🌉",3,10,1,29,11)],
    [sz("rive_sud_miroir","Seuil du Miroir","🪞",3,4,24,34,36),sz("lac_etoiles","Lac des Étoiles","✨",3,4,2,34,23)],
    [sz("bivouac_solaire","Bivouac Solaire","⛺",4,4,22,34,36),sz("galerie_bannieres","Cloître Doré","☀️",4,4,2,34,21)],
    [sz("culee_sud_pont","Arche du Vide","🌉",4,4,24,34,36),sz("viaduc_ether","Viaduc de l'Éther","✨",4,6,2,32,23)],
    [sz("seuil_astres","Seuil des Astres","🏛️",5,4,22,32,34),sz("portail_solaire","Portail Solaire","☀️",5,6,1,30,21)],
    [sz("nef_oracle","Cercle de l'Oracle","🔮",1,2,2,11,19),sz("carte_celeste","Astrolabe Doré","🔭",1,12,2,19,19)],
    [sz("chaussee_ether","Allée de l'Éther","🌉",5,11,20,20,30),sz("autel_solaire","Cœur Solaire","👁️",5,6,5,25,21)]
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
  const sealBorder = g => { const n = g.length; for (let i = 0; i < n; i++) g[0][i] = g[n - 1][i] = g[i][0] = g[i][n - 1] = T_WALL; };
  const protectRect = (arr, x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) arr.push({ x, y }); };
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
  function ensurePassage(g, list, o) {
    const w = o.width || 3, off0 = -Math.floor((w - 1) / 2), axis = o.axis || "x", ax = o.approachDx || 0, ay = o.approachDy || 0;
    for (let i = 0; i < w; i++) {
      const px = axis === "x" ? o.x + off0 + i : o.x, py = axis === "y" ? o.y + off0 + i : o.y;
      if (!inB(g, px, py, 0)) continue;
      g[py][px] = T_PASSAGE;
      list.push({ id: o.id + "_" + i, x: px, y: py, targetSectorIndex: o.target, direction: o.dir || "next", kind: o.kind || "path", label: o.label, destX: o.destX, destY: o.destY, destDir: o.destDir || "down" });
      for (let d = 1; d <= 2; d++) { const tx = px + ax * d, ty = py + ay * d; if (inB(g, tx, ty, 1) && g[ty][tx] !== T_PASSAGE) g[ty][tx] = T_PATH; }
    }
  }
  const placeChest = (arr, x, y, ex) => arr.push(ex ? Object.assign({ x, y }, ex) : { x, y });
  const placePoi = (arr, x, y, type, ex) => arr.push(ex ? Object.assign({ x, y, type }, ex) : { x, y, type });
  function ensureReachable(g, sx, sy, tx, ty) {
    if (!inB(g, tx, ty, 1)) return;
    if (g[ty][tx] === T_WALL || g[ty][tx] === T_HAZARD) g[ty][tx] = T_FLOOR;
    if (sx === tx && sy === ty) return;
    const p = findPath(g, sx, sy, tx, ty);
    if (!p || !p.length) drawThickLine(g, sx, sy, tx, ty, 2, T_PATH, true);
  }
  function makeResult(idx, g, startX, startY, o) {
    const a = SANCTUAIRE_AREAS[idx], chestSpots = o.chestSpots || [], poiSpots = o.poiSpots || [], passages = o.passages || [];
    const targets = [...passages.map(p => ({ x: p.x, y: p.y })), ...chestSpots, ...poiSpots];
    if (o.landmarks && o.landmarks.npcSpots) for (const n of o.landmarks.npcSpots) targets.push({ x: n.x, y: n.y });
    if (o.hasBoss && o.bossX >= 0) targets.push({ x: o.bossX, y: o.bossY });
    if (o.minibossSpot) targets.push(o.minibossSpot);
    if (o.guardianChestSpot) targets.push(o.guardianChestSpot);
    if (o.campSpot) { g[o.campSpot.y][o.campSpot.x] = T_CAMP; targets.push(o.campSpot); }
    if (o.fountainSpot) { g[o.fountainSpot.y][o.fountainSpot.x] = T_FOUNTAIN; targets.push(o.fountainSpot); }
    for (const pt of targets) ensureReachable(g, startX, startY, pt.x, pt.y);
    const restore = () => {
      for (const p of passages) g[p.y][p.x] = T_PASSAGE;
      if (o.campSpot) g[o.campSpot.y][o.campSpot.x] = T_CAMP;
      if (o.fountainSpot) g[o.fountainSpot.y][o.fountainSpot.x] = T_FOUNTAIN;
      if (o.hasBoss && o.bossX >= 0) g[o.bossY][o.bossX] = T_ALTAR;
    };
    restore(); pruneIsolatedWalkablePockets(g, startX, startY); restore(); cleanHazardSpecks(g);
    return {
      mapSize: g.length, grid: g, startX, startY,
      bossX: o.hasBoss ? o.bossX : -1, bossY: o.hasBoss ? o.bossY : -1,
      hasBoss: Boolean(o.hasBoss), hasMiniboss: Boolean(o.minibossSpot),
      minibossSpot: o.minibossSpot || null, guardianChestSpot: o.guardianChestSpot || null,
      chestSpots, poiSpots, passages,
      sectorMeta: { sectorIndex: idx, sectorCount: SANCTUAIRE_AREAS.length, id: a.id, name: a.name, role: a.role, kind: a.kind, icon: a.icon, hasBoss: a.hasBoss, isConnectedBiome: true, isAnnex: a.isAnnex },
      isConnectedBiome: true, isAnnex: a.isAnnex, areaId: a.id, themeHint: a.id, subzones: SUBZONES[idx],
      patrolCount: o.patrolCount !== undefined ? o.patrolCount : 3, chestCount: chestSpots.length,
      levelShift: o.levelShift || 0, sectorProgress: o.sectorProgress || 0, allowForgeShard: Boolean(o.allowForgeShard), landmarks: o.landmarks || {}
    };
  }
  const pts = (...a) => a.reduce((r, v, i) => (i % 2 ? r : [...r, { x: v, y: a[i + 1] }]), []);
  const tk = (arr) => arr.map(([x, y, kind]) => ({ x, y, kind }));
  const box = (x0, y0, x1, y1, ex) => Object.assign({ x0, y0, x1, y1 }, ex || {});

  /* === Z0 — PARVIS DE L'AUBE (40×40) === */
  function buildZ0() {
    const g = createGrid(SIZES[0], T_WALL), prot = [], passages = [], chests = [], pois = [];
    fillRect(g,15,2,25,6,T_FLOOR); fillRect(g,6,6,35,15,T_FLOOR); fillRect(g,4,13,38,28,T_FLOOR);
    fillRect(g,6,27,34,36,T_FLOOR); fillRect(g,16,33,24,37,T_FLOOR);
    fillRect(g,6,31,15,35,T_HAZARD); fillRect(g,25,31,34,35,T_HAZARD); fillRect(g,15,22,25,25,T_HAZARD);
    fillRect(g,29,13,33,17,T_HAZARD); fillRect(g,29,22,33,25,T_HAZARD); fillRect(g,6,14,11,17,T_HAZARD);
    fillRect(g,10,7,13,10,T_WALL); fillRect(g,27,7,30,10,T_WALL); fillRect(g,33,26,37,30,T_WALL); fillRect(g,4,26,7,29,T_WALL);
    fillEllipse(g,8,22,2.5,2,T_GRASS); fillEllipse(g,25,11,2.6,1.9,T_GRASS); fillEllipse(g,35,14,2.2,1.8,T_GRASS); fillEllipse(g,15,13,2.4,1.9,T_GRASS);
    drawPath(g,[[20,36],[20,2]],3,T_PATH,true); drawPath(g,[[20,20],[38,20]],3,T_PATH,true);
    drawPath(g,[[20,28],[13,28],[13,12],[20,12]],2,T_PATH,true); drawPath(g,[[26,20],[26,12],[20,12]],2,T_PATH,true);
    fillRect(g,19,4,21,6,T_PATH);
    protectRect(prot,15,1,25,6); protectRect(prot,35,17,39,23); protectRect(prot,16,33,24,37);
    cleanCliffContours(g,prot); sealBorder(g);
    ensurePassage(g,passages,{id:"s_z0_to_z1",axis:"x",x:Z0_N_TO_Z1.x,y:Z0_N_TO_Z1.y,approachDy:1,target:1,dir:"next",kind:"stair_up",label:"🏛️ Allée des Colonnes",destX:Z1_S_TO_Z0.x,destY:Z1_S_TO_Z0.y-2,destDir:"up"});
    ensurePassage(g,passages,{id:"s_z0_to_z2",axis:"y",x:Z0_E_TO_Z2.x,y:Z0_E_TO_Z2.y,approachDx:-1,target:2,dir:"next",kind:"bridge",label:"🌳 Bosquet d'Azur",destX:Z2_WS_TO_Z0.x+2,destY:Z2_WS_TO_Z0.y,destDir:"right"});
    placeChest(chests,7,11); placeChest(chests,34,10); placeChest(chests,27,29);
    placePoi(pois,16,28,"stele"); placePoi(pois,36,24,"shrine");
    return makeResult(0,g,20,34,{
      campSpot:{x:14,y:28},chestSpots:chests,poiSpots:pois,passages,patrolCount:3,levelShift:0,sectorProgress:0.04,
      landmarks:{
        cliffHeights:[box(0,0,14,6,{h:3}),box(26,0,39,6,{h:3}),box(10,7,13,10,{h:2}),box(27,7,30,10,{h:2}),box(0,7,5,30,{h:2}),box(33,26,39,39,{h:2})],
        portico:box(17,32,23,36,{dir:"S"}),
        bridges:[box(19,22,21,25,{orient:"v",style:"crystal"})],
        stairs:[box(19,4,21,6,{style:"astral"})],
        pillars:pts(17,32,23,32,17,7,23,7,35,17,35,23),
        obelisks:pts(16,15,24,15),
        trees:tk([[8,19,"azure"],[9,24,"azure"],[32,8,"golden"],[6,8,"azure"],[28,26,"golden"]]),
        crystals:pts(14,22,26,22,34,15,12,15),
        braziers:pts(17,29,23,29,18,5,22,5),
        lanterns:pts(11,26,16,26,35,18,35,22),
        banners:pts(18,7,22,7,18,30,22,30),
        props:tk([[11,28,"astral_urn"],[15,29,"star_shard"],[24,27,"astral_urn"]]),
        signs:[{x:23,y:28,text:"N : Colonnes · E : Bosquet d'Azur"}]
      }
    });
  }

  /* === Z1 — ALLÉE DES COLONNES (40×40) === */
  function buildZ1() {
    const g = createGrid(SIZES[1], T_WALL), prot = [], passages = [], chests = [], pois = [];
    fillRect(g,16,2,24,6,T_FLOOR); fillRect(g,5,5,34,15,T_FLOOR); fillRect(g,4,14,38,28,T_FLOOR);
    fillRect(g,1,17,6,23,T_FLOOR); fillRect(g,6,28,34,34,T_FLOOR); fillRect(g,16,33,24,38,T_FLOOR);
    fillRect(g,9,5,15,11,T_WALL); fillRect(g,9,12,15,15,T_PATH); // Observatoire 7×7
    fillRect(g,7,29,32,32,T_HAZARD); fillRect(g,28,7,33,12,T_HAZARD);
    fillRect(g,1,14,4,17,T_WALL); fillRect(g,1,23,4,26,T_WALL);
    fillEllipse(g,30,25,2.5,2,T_GRASS); fillEllipse(g,8,25,2.3,1.8,T_GRASS); fillEllipse(g,24,9,2.3,1.8,T_GRASS);
    drawPath(g,[[20,38],[20,2]],3,T_PATH,true); drawPath(g,[[1,20],[38,20]],3,T_PATH,true);
    drawPath(g,[[12,13],[12,20]],3,T_PATH,true); fillRect(g,18,18,22,22,T_PATH);
    drawPath(g,[[20,14],[27,14],[32,20]],2,T_PATH,true);
    protectRect(prot,9,5,15,15); protectRect(prot,16,1,24,6); protectRect(prot,1,14,6,26); protectRect(prot,35,17,39,23); protectRect(prot,16,33,24,39);
    cleanCliffContours(g,prot); sealBorder(g);
    ensurePassage(g,passages,{id:"s_z1_to_z0",axis:"x",x:Z1_S_TO_Z0.x,y:Z1_S_TO_Z0.y,approachDy:-1,target:0,dir:"prev",kind:"stair_down",label:"🌅 Parvis de l'Aube",destX:Z0_N_TO_Z1.x,destY:Z0_N_TO_Z1.y+2,destDir:"down"});
    ensurePassage(g,passages,{id:"s_z1_to_z3",axis:"x",x:Z1_N_TO_Z3.x,y:Z1_N_TO_Z3.y,approachDy:1,target:3,dir:"next",kind:"stair_up",label:"🪜 Degrés Célestes",destX:Z3_S_TO_Z1.x,destY:Z3_S_TO_Z1.y-2,destDir:"up"});
    ensurePassage(g,passages,{id:"s_z1_to_z2",axis:"y",x:Z1_E_TO_Z2.x,y:Z1_E_TO_Z2.y,approachDx:-1,target:2,dir:"next",kind:"bridge",label:"🌳 Bosquet d'Azur",destX:Z2_WN_TO_Z1.x+2,destY:Z2_WN_TO_Z1.y,destDir:"right"});
    ensurePassage(g,passages,{id:"s_z1_to_z4",axis:"y",x:Z1_W_TO_Z4.x,y:Z1_W_TO_Z4.y,approachDx:1,target:4,dir:"next",kind:"vault_entry",label:"🌌 Voûtes Astrales",destX:Z4_E_TO_Z1.x-2,destY:Z4_E_TO_Z1.y,destDir:"left"});
    for (let i = 0; i < 3; i++) {
      g[12][11 + i] = T_PASSAGE;
      passages.push({id:"s_z1_to_z10_"+i,x:11+i,y:12,targetSectorIndex:10,direction:"next",kind:"door_in",label:"🔭 Observatoire Céleste",destX:Z10_EXIT.x,destY:Z10_EXIT.y-2,destDir:"up"});
    }
    placeChest(chests,6,12); placeChest(chests,34,15); placeChest(chests,30,34);
    placePoi(pois,16,17,"shrine"); placePoi(pois,24,15,"stele");
    return makeResult(1,g,20,35,{
      fountainSpot:{x:20,y:20},chestSpots:chests,poiSpots:pois,passages,patrolCount:2,levelShift:1,sectorProgress:0.13,
      landmarks:{
        cliffHeights:[box(0,0,15,4,{h:3}),box(25,0,39,4,{h:3}),box(1,14,4,17,{h:2}),box(1,23,4,26,{h:2}),box(0,28,6,39,{h:2}),box(33,28,39,39,{h:2})],
        observatoryBuilding:box(9,5,15,11,{doorX0:11,doorX1:13,doorY:12,parvisX0:9,parvisY0:12,parvisX1:15,parvisY1:15}),
        fountain:{x:20,y:20,style:"astral"},
        vaultEntries:[{x:1,y:20,dir:"W",style:"astral_vault"}],
        stairs:[box(19,4,21,5,{style:"astral"})],
        bridges:[box(19,29,21,32,{orient:"v",style:"crystal"})],
        pillars:pts(8,12,16,12,6,18,6,22,17,25,23,25,17,11,23,11,35,18,35,22),
        obelisks:pts(17,18,23,18,17,22,23,22),
        trees:tk([[7,7,"azure"],[34,8,"golden"],[8,34,"azure"],[27,34,"golden"]]),
        crystals:pts(26,9,34,24,14,24),
        braziers:pts(10,14,14,14,18,5,22,5,18,27,22,27),
        lanterns:pts(6,19,34,17,24,34),
        banners:pts(17,7,23,7,9,14,15,14),
        props:tk([[9,15,"astral_urn"],[15,15,"star_shard"],[29,17,"celestial_sundial"]]),
        npcSpots:[{id:"heraut_caelum",name:"Héraut Caelum",role:"herald",x:16,y:14,dir:"right"}],
        signs:[{x:23,y:34,text:"O : Voûtes · N : Degrés · E : Bosquet"}]
      }
    });
  }

  /* === Z2 — BOSQUET D'AZUR (40×40) === */
  function buildZ2() {
    const g = createGrid(SIZES[2], T_HAZARD), passages = [], chests = [], pois = [];
    fillRect(g,1,24,11,33,T_FLOOR); fillRect(g,1,10,11,19,T_FLOOR); fillRect(g,14,13,24,26,T_FLOOR);
    fillRect(g,9,1,18,9,T_FLOOR); fillRect(g,24,1,36,11,T_FLOOR); fillRect(g,28,19,37,31,T_FLOOR);
    fillRect(g,33,28,36,30,T_WALL); fillRect(g,4,3,6,5,T_WALL); fillRect(g,35,13,37,16,T_WALL);
    fillEllipse(g,7,31,2.3,1.8,T_GRASS); fillEllipse(g,20,24,2.4,1.7,T_GRASS); fillEllipse(g,32,25,2.3,1.8,T_GRASS);
    fillEllipse(g,32,7,2.6,2,T_GRASS); fillEllipse(g,15,5,2.2,1.7,T_GRASS);
    drawPath(g,[[1,28],[16,28],[16,20]],3,T_PATH,true); drawPath(g,[[1,14],[16,14]],3,T_PATH,true);
    drawPath(g,[[13,1],[13,14]],3,T_PATH,true); drawPath(g,[[29,1],[29,23]],3,T_PATH,true);
    drawPath(g,[[23,23],[30,23]],3,T_PATH,true); drawPath(g,[[16,6],[26,6]],3,T_PATH,true);
    sealBorder(g);
    ensurePassage(g,passages,{id:"s_z2_to_z0",axis:"y",x:Z2_WS_TO_Z0.x,y:Z2_WS_TO_Z0.y,approachDx:1,target:0,dir:"prev",kind:"bridge",label:"🌅 Parvis de l'Aube",destX:Z0_E_TO_Z2.x-2,destY:Z0_E_TO_Z2.y,destDir:"left"});
    ensurePassage(g,passages,{id:"s_z2_to_z1",axis:"y",x:Z2_WN_TO_Z1.x,y:Z2_WN_TO_Z1.y,approachDx:1,target:1,dir:"prev",kind:"bridge",label:"🏛️ Allée des Colonnes",destX:Z1_E_TO_Z2.x-2,destY:Z1_E_TO_Z2.y,destDir:"left"});
    ensurePassage(g,passages,{id:"s_z2_to_z3",axis:"x",x:Z2_N_TO_Z3.x,y:Z2_N_TO_Z3.y,approachDy:1,target:3,dir:"next",kind:"bridge",label:"🪜 Degrés Célestes",destX:Z3_SE_TO_Z2.x,destY:Z3_SE_TO_Z2.y-2,destDir:"up"});
    ensurePassage(g,passages,{id:"s_z2_to_z5",axis:"x",x:Z2_NE_TO_Z5.x,y:Z2_NE_TO_Z5.y,approachDy:1,target:5,dir:"next",kind:"stair_up",label:"🌺 Jardins Suspendus",destX:Z5_SW_TO_Z2.x,destY:Z5_SW_TO_Z2.y-2,destDir:"up"});
    placeChest(chests,35,22); placeChest(chests,34,4); placeChest(chests,10,4);
    placePoi(pois,18,22,"stele"); placePoi(pois,22,16,"shrine");
    return makeResult(2,g,5,28,{
      campSpot:{x:20,y:20},chestSpots:chests,poiSpots:pois,passages,patrolCount:3,levelShift:1,sectorProgress:0.22,
      landmarks:{
        cliffHeights:[box(33,28,36,30,{h:2}),box(4,3,6,5,{h:2}),box(35,13,37,16,{h:2})],
        bridges:[box(19,5,23,7,{orient:"h",style:"crystal"}),box(12,10,14,12,{orient:"v",style:"crystal"}),box(12,13,13,15,{orient:"h",style:"crystal"}),box(28,12,30,18,{orient:"v",style:"crystal"}),box(25,22,27,24,{orient:"h",style:"crystal"}),box(12,27,14,29,{orient:"h",style:"crystal"})],
        trees:tk([[4,25,"azure"],[9,31,"azure"],[4,11,"azure"],[9,17,"azure"],[16,17,"azure"],[23,18,"azure"],[34,9,"golden"],[26,9,"azure"],[31,29,"azure"],[35,26,"azure"],[16,2,"azure"]]),
        crystals:pts(18,15,22,25,30,26,26,3),
        pillars:pts(27,2,31,2,11,2,15,2),
        lanterns:pts(19,19,21,19,5,25,5,17),
        banners:pts(18,20,22,20),
        props:tk([[19,21,"astral_urn"],[21,21,"star_shard"],[32,21,"glow_mushroom"]]),
        signs:[{x:18,y:24,text:"N : Degrés · NE : Jardins Suspendus"}]
      }
    });
  }

  /* === Z3 — DEGRÉS CÉLESTES (40×40) === */
  function buildZ3() {
    const g = createGrid(SIZES[3], T_WALL), prot = [], passages = [], chests = [], pois = [];
    fillRect(g,5,2,35,38,T_FLOOR); fillRect(g,3,8,37,32,T_FLOOR); fillRect(g,1,16,38,25,T_FLOOR);
    fillRect(g,5,16,14,23,T_HAZARD); fillRect(g,26,16,34,23,T_HAZARD); fillRect(g,15,14,25,25,T_FLOOR);
    fillRect(g,11,1,15,5,T_WALL); fillRect(g,25,1,29,5,T_WALL); fillRect(g,1,11,5,14,T_WALL);
    fillRect(g,1,26,5,29,T_WALL); fillRect(g,24,34,28,38,T_WALL); fillRect(g,35,25,38,29,T_WALL);
    fillEllipse(g,9,31,2.7,2.1,T_GRASS); fillEllipse(g,32,31,2.2,1.8,T_GRASS); fillEllipse(g,20,9,2.8,2,T_GRASS);
    drawPath(g,[[20,38],[20,2]],3,T_PATH,true); drawPath(g,[[32,38],[32,29],[36,29],[36,20],[38,20]],3,T_PATH,true);
    drawPath(g,[[1,20],[38,20]],3,T_PATH,true);
    drawPath(g,[[20,11],[8,11],[8,14],[15,14]],2,T_PATH,true); drawPath(g,[[20,11],[32,11],[32,14],[25,14]],2,T_PATH,true);
    protectRect(prot,16,1,24,5); protectRect(prot,16,34,24,39); protectRect(prot,29,34,35,39); protectRect(prot,1,16,6,24); protectRect(prot,34,16,39,24);
    cleanCliffContours(g,prot); sealBorder(g);
    ensurePassage(g,passages,{id:"s_z3_to_z1",axis:"x",x:Z3_S_TO_Z1.x,y:Z3_S_TO_Z1.y,approachDy:-1,target:1,dir:"prev",kind:"stair_down",label:"🏛️ Allée des Colonnes",destX:Z1_N_TO_Z3.x,destY:Z1_N_TO_Z3.y+2,destDir:"down"});
    ensurePassage(g,passages,{id:"s_z3_to_z2",axis:"x",x:Z3_SE_TO_Z2.x,y:Z3_SE_TO_Z2.y,approachDy:-1,target:2,dir:"prev",kind:"bridge",label:"🌳 Bosquet d'Azur",destX:Z2_N_TO_Z3.x,destY:Z2_N_TO_Z3.y+2,destDir:"down"});
    ensurePassage(g,passages,{id:"s_z3_to_z4",axis:"y",x:Z3_W_TO_Z4.x,y:Z3_W_TO_Z4.y,approachDx:1,target:4,dir:"next",kind:"vault_entry",label:"🌌 Voûtes Astrales",destX:Z4_NE_TO_Z3.x-2,destY:Z4_NE_TO_Z3.y,destDir:"left"});
    ensurePassage(g,passages,{id:"s_z3_to_z5",axis:"y",x:Z3_E_TO_Z5.x,y:Z3_E_TO_Z5.y,approachDx:-1,target:5,dir:"next",kind:"bridge",label:"🌺 Jardins Suspendus",destX:Z5_W_TO_Z3.x+2,destY:Z5_W_TO_Z3.y,destDir:"right"});
    ensurePassage(g,passages,{id:"s_z3_to_z6",axis:"x",x:Z3_N_TO_Z6.x,y:Z3_N_TO_Z6.y,approachDy:1,target:6,dir:"next",kind:"stair_up",label:"🪞 Bassin des Étoiles",destX:Z6_S_TO_Z3.x,destY:Z6_S_TO_Z3.y-2,destDir:"up"});
    placeChest(chests,6,33); placeChest(chests,34,8); placeChest(chests,7,9);
    placePoi(pois,15,32,"stele"); placePoi(pois,25,11,"shrine");
    return makeResult(3,g,20,35,{
      minibossSpot:{x:20,y:20},guardianChestSpot:{x:23,y:18},chestSpots:chests,poiSpots:pois,passages,patrolCount:4,levelShift:2,sectorProgress:0.31,
      landmarks:{
        cliffHeights:[box(0,0,15,5,{h:4}),box(25,0,39,5,{h:4}),box(1,11,5,14,{h:3}),box(1,26,5,29,{h:3}),box(24,34,28,39,{h:2})],
        vaultEntries:[{x:1,y:20,dir:"W",style:"astral_vault"}],
        stairs:[box(19,4,21,6,{style:"astral"}),box(19,12,21,14,{style:"astral"}),box(19,27,21,29,{style:"astral"})],
        bridges:[box(5,19,14,21,{orient:"h",style:"crystal"}),box(26,19,34,21,{orient:"h",style:"crystal"})],
        pillars:pts(16,15,24,15,16,24,24,24,16,11,24,11),
        obelisks:pts(12,29,29,27,11,8,29,8),
        statues:tk([[17,12,"celestial"],[23,12,"celestial"]]),
        trees:tk([[7,27,"golden"],[33,13,"golden"]]),
        crystals:pts(15,26,25,26),
        braziers:pts(17,16,23,16,17,23,23,23,18,5,22,5,4,17,4,23),
        banners:pts(18,31,22,31,18,8,22,8),
        props:tk([[14,34,"astral_urn"],[29,7,"celestial_sundial"]]),
        signs:[{x:23,y:34,text:"O : Voûtes · E : Jardins · N : Bassin"}]
      }
    });
  }

  /* === Z4 — VOÛTES ASTRALES (36×36, annexe) === */
  function buildZ4() {
    const g = createGrid(SIZES[4], T_WALL), prot = [], passages = [], chests = [], pois = [];
    fillRect(g,5,8,29,28,T_FLOOR); fillRect(g,16,1,20,9,T_FLOOR); fillRect(g,28,22,34,26,T_FLOOR); fillRect(g,28,8,34,12,T_FLOOR);
    fillRect(g,7,13,14,18,T_HAZARD); fillRect(g,7,21,14,25,T_HAZARD); fillRect(g,22,14,27,19,T_HAZARD);
    fillRect(g,20,10,21,12,T_WALL); fillRect(g,20,26,21,27,T_WALL);
    fillEllipse(g,25,25,2.2,1.8,T_GRASS); fillEllipse(g,15,10,2.2,1.8,T_GRASS);
    drawPath(g,[[18,1],[18,24],[34,24]],3,T_PATH,true); drawPath(g,[[18,10],[34,10]],3,T_PATH,true);
    drawPath(g,[[18,20],[5,20],[5,10],[18,10]],2,T_PATH,true);
    protectRect(prot,16,1,20,7); protectRect(prot,29,21,35,27); protectRect(prot,29,7,35,13);
    cleanCliffContours(g,prot); sealBorder(g);
    ensurePassage(g,passages,{id:"s_z4_to_z1",axis:"y",x:Z4_E_TO_Z1.x,y:Z4_E_TO_Z1.y,approachDx:-1,target:1,dir:"prev",kind:"vault_exit",label:"🏛️ Allée des Colonnes",destX:Z1_W_TO_Z4.x+2,destY:Z1_W_TO_Z4.y,destDir:"right"});
    ensurePassage(g,passages,{id:"s_z4_to_z3",axis:"y",x:Z4_NE_TO_Z3.x,y:Z4_NE_TO_Z3.y,approachDx:-1,target:3,dir:"next",kind:"vault_exit",label:"🪜 Degrés Célestes",destX:Z3_W_TO_Z4.x+2,destY:Z3_W_TO_Z4.y,destDir:"right"});
    ensurePassage(g,passages,{id:"s_z4_to_z6",axis:"x",x:Z4_N_TO_Z6.x,y:Z4_N_TO_Z6.y,approachDy:1,target:6,dir:"next",kind:"stair_up",label:"🪞 Bassin des Étoiles",destX:Z6_SW_TO_Z4.x,destY:Z6_SW_TO_Z4.y-2,destDir:"up"});
    placeChest(chests,6,9); placeChest(chests,27,27); placeChest(chests,15,27);
    placePoi(pois,18,16,"stele"); placePoi(pois,24,11,"shrine");
    return makeResult(4,g,31,24,{
      chestSpots:chests,poiSpots:pois,passages,patrolCount:3,levelShift:2,sectorProgress:0.40,
      landmarks:{
        cliffHeights:[box(0,0,35,7,{h:3}),box(0,29,35,35,{h:2}),box(20,10,21,12,{h:2}),box(20,26,21,27,{h:2})],
        vaultEntries:[{x:34,y:24,dir:"E",style:"astral_vault"},{x:34,y:10,dir:"E",style:"astral_vault"},{x:18,y:1,dir:"N",style:"astral_vault"}],
        stairs:[box(17,4,19,6,{style:"astral"})],
        pillars:pts(16,12,16,22,28,13,28,21),
        obelisks:pts(11,11,11,27),
        statues:tk([[16,7,"dreamer"],[20,7,"dreamer"]]),
        crystals:pts(6,16,28,16,15,24),
        braziers:pts(16,14,27,22,16,25,17,5),
        lanterns:pts(21,15,21,22,30,22,30,8),
        banners:pts(16,8,20,8),
        props:tk([[19,22,"star_shard"],[23,26,"astral_urn"]])
      }
    });
  }

  /* === Z5 — JARDINS SUSPENDUS (38×38) === */
  function buildZ5() {
    const g = createGrid(SIZES[5], T_HAZARD), passages = [], chests = [], pois = [];
    fillRect(g,5,28,16,36,T_FLOOR); fillRect(g,1,15,12,25,T_FLOOR); fillRect(g,15,12,27,25,T_FLOOR);
    fillRect(g,14,1,27,9,T_FLOOR); fillRect(g,30,13,36,25,T_FLOOR); fillRect(g,22,28,36,35,T_FLOOR);
    fillRect(g,2,2,5,5,T_WALL); fillRect(g,33,2,36,5,T_WALL);
    fillEllipse(g,8,32,2.2,1.8,T_GRASS); fillEllipse(g,21,14,2.5,1.7,T_GRASS); fillEllipse(g,24,22,2.2,1.7,T_GRASS);
    fillEllipse(g,33,17,2,1.8,T_GRASS); fillEllipse(g,27,32,2.5,1.8,T_GRASS); fillEllipse(g,17,4,2.2,1.7,T_GRASS);
    drawPath(g,[[11,36],[11,20]],3,T_PATH,true); drawPath(g,[[1,20],[33,20]],3,T_PATH,true);
    drawPath(g,[[20,20],[20,1]],3,T_PATH,true); drawPath(g,[[11,32],[33,32],[33,20]],3,T_PATH,true);
    sealBorder(g);
    ensurePassage(g,passages,{id:"s_z5_to_z2",axis:"x",x:Z5_SW_TO_Z2.x,y:Z5_SW_TO_Z2.y,approachDy:-1,target:2,dir:"prev",kind:"stair_down",label:"🌳 Bosquet d'Azur",destX:Z2_NE_TO_Z5.x,destY:Z2_NE_TO_Z5.y+2,destDir:"down"});
    ensurePassage(g,passages,{id:"s_z5_to_z3",axis:"y",x:Z5_W_TO_Z3.x,y:Z5_W_TO_Z3.y,approachDx:1,target:3,dir:"prev",kind:"bridge",label:"🪜 Degrés Célestes",destX:Z3_E_TO_Z5.x-2,destY:Z3_E_TO_Z5.y,destDir:"left"});
    ensurePassage(g,passages,{id:"s_z5_to_z7",axis:"x",x:Z5_N_TO_Z7.x,y:Z5_N_TO_Z7.y,approachDy:1,target:7,dir:"next",kind:"stair_up",label:"☀️ Cloître Solaire",destX:Z7_S_TO_Z5.x,destY:Z7_S_TO_Z5.y-2,destDir:"up"});
    placeChest(chests,34,15); placeChest(chests,29,34); placeChest(chests,16,6);
    placePoi(pois,20,16,"shrine"); placePoi(pois,6,22,"stele");
    return makeResult(5,g,11,33,{
      chestSpots:chests,poiSpots:pois,passages,patrolCount:3,levelShift:3,sectorProgress:0.49,
      landmarks:{
        cliffHeights:[box(2,2,5,5,{h:2}),box(33,2,36,5,{h:2})],
        bridges:[box(10,26,12,27,{orient:"v",style:"crystal"}),box(13,19,14,21,{orient:"h",style:"crystal"}),box(28,19,29,21,{orient:"h",style:"crystal"}),box(19,10,21,11,{orient:"v",style:"crystal"}),box(17,31,21,33,{orient:"h",style:"crystal"}),box(32,26,34,27,{orient:"v",style:"crystal"})],
        stairs:[box(19,4,21,6,{style:"astral"})],
        trees:tk([[6,30,"golden"],[14,34,"azure"],[4,16,"golden"],[17,14,"golden"],[25,14,"golden"],[17,23,"azure"],[25,23,"golden"],[24,4,"golden"],[35,23,"golden"],[24,30,"azure"]]),
        crystals:pts(16,16,26,16,31,15,25,34),
        pillars:pts(18,2,22,2,18,7,22,7),
        obelisks:pts(7,16,23,24),
        braziers:pts(18,18,22,18,18,22,22,22),
        lanterns:pts(9,29,13,29,31,29,22,8),
        banners:pts(18,5,22,5),
        props:tk([[23,17,"celestial_sundial"],[16,24,"astral_urn"]]),
        signs:[{x:16,y:22,text:"N : Cloître Solaire · O : Degrés"}]
      }
    });
  }

  /* === STUBS MARCHABLES Z6..Z11 (remplacés par biome_sanctuaire_ext.js en v78b) === */
  function buildZ6() {
    const N=SIZES[6],g=createGrid(N,T_WALL),p=[];
    fillRect(g,2,2,N-3,N-3,T_HAZARD); fillEllipse(g,19,19,9.5,9,T_FLOOR);
    fillRect(g,4,30,32,35,T_FLOOR); fillRect(g,14,2,24,8,T_FLOOR); fillRect(g,30,14,35,24,T_FLOOR);
    drawPath(g,[[9,36],[9,32],[19,32],[19,1]],3,T_PATH,true); drawPath(g,[[19,19],[36,19]],3,T_PATH,true); sealBorder(g);
    ensurePassage(g,p,{id:"s_z6_to_z4",axis:"x",x:Z6_SW_TO_Z4.x,y:Z6_SW_TO_Z4.y,approachDy:-1,target:4,dir:"prev",kind:"stair_down",label:"🌌 Voûtes Astrales",destX:Z4_N_TO_Z6.x,destY:Z4_N_TO_Z6.y+2,destDir:"down"});
    ensurePassage(g,p,{id:"s_z6_to_z3",axis:"x",x:Z6_S_TO_Z3.x,y:Z6_S_TO_Z3.y,approachDy:-1,target:3,dir:"prev",kind:"stair_down",label:"🪜 Degrés Célestes",destX:Z3_N_TO_Z6.x,destY:Z3_N_TO_Z6.y+2,destDir:"down"});
    ensurePassage(g,p,{id:"s_z6_to_z7",axis:"y",x:Z6_E_TO_Z7.x,y:Z6_E_TO_Z7.y,approachDx:-1,target:7,dir:"next",kind:"bridge",label:"☀️ Cloître Solaire",destX:Z7_W_TO_Z6.x+2,destY:Z7_W_TO_Z6.y,destDir:"right"});
    ensurePassage(g,p,{id:"s_z6_to_z8",axis:"x",x:Z6_N_TO_Z8.x,y:Z6_N_TO_Z8.y,approachDy:1,target:8,dir:"next",kind:"bridge",label:"🌉 Pont de l'Éther",destX:Z8_S_TO_Z6.x,destY:Z8_S_TO_Z6.y-2,destDir:"up"});
    return makeResult(6,g,19,33,{chestSpots:pts(14,18,24,18),poiSpots:[{x:19,y:14,type:"shrine"}],passages:p,patrolCount:3,levelShift:3,sectorProgress:0.58,allowForgeShard:true,landmarks:{stub:true}});
  }
  function buildZ7() {
    const N=SIZES[7],g=createGrid(N,T_WALL),p=[];
    fillRect(g,2,2,N-3,N-3,T_FLOOR); fillRect(g,8,8,29,29,T_HAZARD); fillRect(g,11,11,26,26,T_FLOOR);
    drawPath(g,[[20,36],[20,19],[1,19]],3,T_PATH,true); drawPath(g,[[19,19],[19,1]],3,T_PATH,true); drawPath(g,[[19,12],[30,12],[30,1]],3,T_PATH,true); sealBorder(g);
    ensurePassage(g,p,{id:"s_z7_to_z5",axis:"x",x:Z7_S_TO_Z5.x,y:Z7_S_TO_Z5.y,approachDy:-1,target:5,dir:"prev",kind:"stair_down",label:"🌺 Jardins Suspendus",destX:Z5_N_TO_Z7.x,destY:Z5_N_TO_Z7.y+2,destDir:"down"});
    ensurePassage(g,p,{id:"s_z7_to_z6",axis:"y",x:Z7_W_TO_Z6.x,y:Z7_W_TO_Z6.y,approachDx:1,target:6,dir:"prev",kind:"bridge",label:"🪞 Bassin des Étoiles",destX:Z6_E_TO_Z7.x-2,destY:Z6_E_TO_Z7.y,destDir:"left"});
    ensurePassage(g,p,{id:"s_z7_to_z8",axis:"x",x:Z7_N_TO_Z8.x,y:Z7_N_TO_Z8.y,approachDy:1,target:8,dir:"next",kind:"bridge",label:"🌉 Pont de l'Éther",destX:Z8_SE_TO_Z7.x,destY:Z8_SE_TO_Z7.y-2,destDir:"up"});
    ensurePassage(g,p,{id:"s_z7_to_z9",axis:"x",x:Z7_NE_TO_Z9.x,y:Z7_NE_TO_Z9.y,approachDy:1,target:9,dir:"next",kind:"stair_up",label:"✨ Vestibule des Astres",destX:Z9_SW_TO_Z7.x,destY:Z9_SW_TO_Z7.y-2,destDir:"up"});
    return makeResult(7,g,20,33,{campSpot:{x:14,y:24},chestSpots:pts(14,14,24,14),poiSpots:[{x:19,y:16,type:"shrine"}],passages:p,patrolCount:3,levelShift:4,sectorProgress:0.67,allowForgeShard:true,landmarks:{stub:true}});
  }
  function buildZ8() {
    const N=SIZES[8],g=createGrid(N,T_WALL),p=[];
    fillRect(g,2,2,N-3,N-3,T_HAZARD); fillRect(g,11,29,32,35,T_FLOOR); fillRect(g,13,2,25,10,T_FLOOR); fillRect(g,14,15,24,24,T_FLOOR);
    drawPath(g,[[16,36],[16,31],[19,31],[19,1]],3,T_PATH,true); drawPath(g,[[28,36],[28,31],[19,31]],3,T_PATH,true); sealBorder(g);
    ensurePassage(g,p,{id:"s_z8_to_z6",axis:"x",x:Z8_S_TO_Z6.x,y:Z8_S_TO_Z6.y,approachDy:-1,target:6,dir:"prev",kind:"bridge",label:"🪞 Bassin des Étoiles",destX:Z6_N_TO_Z8.x,destY:Z6_N_TO_Z8.y+2,destDir:"down"});
    ensurePassage(g,p,{id:"s_z8_to_z7",axis:"x",x:Z8_SE_TO_Z7.x,y:Z8_SE_TO_Z7.y,approachDy:-1,target:7,dir:"prev",kind:"bridge",label:"☀️ Cloître Solaire",destX:Z7_N_TO_Z8.x,destY:Z7_N_TO_Z8.y+2,destDir:"down"});
    ensurePassage(g,p,{id:"s_z8_to_z9",axis:"x",x:Z8_N_TO_Z9.x,y:Z8_N_TO_Z9.y,approachDy:1,target:9,dir:"next",kind:"stair_up",label:"✨ Vestibule des Astres",destX:Z9_S_TO_Z8.x,destY:Z9_S_TO_Z8.y-2,destDir:"up"});
    return makeResult(8,g,19,32,{chestSpots:pts(16,18,22,18),poiSpots:[{x:19,y:21,type:"stele"}],passages:p,patrolCount:3,levelShift:4,sectorProgress:0.77,allowForgeShard:true,landmarks:{stub:true}});
  }
  function buildZ9() {
    const N=SIZES[9],g=createGrid(N,T_WALL),p=[];
    fillRect(g,2,2,N-3,N-3,T_FLOOR);
    drawPath(g,[[15,34],[15,22],[18,22],[18,1]],3,T_PATH,true); drawPath(g,[[25,34],[25,22],[18,22]],3,T_PATH,true); sealBorder(g);
    ensurePassage(g,p,{id:"s_z9_to_z8",axis:"x",x:Z9_S_TO_Z8.x,y:Z9_S_TO_Z8.y,approachDy:-1,target:8,dir:"prev",kind:"stair_down",label:"🌉 Pont de l'Éther",destX:Z8_N_TO_Z9.x,destY:Z8_N_TO_Z9.y+2,destDir:"down"});
    ensurePassage(g,p,{id:"s_z9_to_z7",axis:"x",x:Z9_SW_TO_Z7.x,y:Z9_SW_TO_Z7.y,approachDy:-1,target:7,dir:"prev",kind:"stair_down",label:"☀️ Cloître Solaire",destX:Z7_NE_TO_Z9.x,destY:Z7_NE_TO_Z9.y+2,destDir:"down"});
    ensurePassage(g,p,{id:"s_z9_to_z11",axis:"x",x:Z9_N_TO_Z11.x,y:Z9_N_TO_Z11.y,approachDy:1,target:11,dir:"next",kind:"boss_gate",label:"👁️ Cœur d'Éther",destX:Z11_S_TO_Z9.x,destY:Z11_S_TO_Z9.y-2,destDir:"up"});
    return makeResult(9,g,18,30,{chestSpots:pts(6,12,29,12),poiSpots:[{x:18,y:12,type:"shrine"}],passages:p,patrolCount:3,levelShift:5,sectorProgress:0.88,allowForgeShard:true,landmarks:{stub:true}});
  }
  function buildZ10() {
    const g=createGrid(SIZES[10],T_WALL),p=[];
    fillRect(g,2,3,19,19,T_FLOOR); fillRect(g,9,6,11,19,T_PATH); sealBorder(g);
    ensurePassage(g,p,{id:"s_z10_to_z1",axis:"x",x:Z10_EXIT.x,y:Z10_EXIT.y,approachDy:-1,width:2,target:1,dir:"prev",kind:"door_exit",label:"🏛️ Allée des Colonnes",destX:Z1_OBS.x,destY:Z1_OBS.y+2,destDir:"down"});
    return makeResult(10,g,10,17,{
      chestSpots:pts(4,6,17,6),poiSpots:[{x:10,y:8,type:"stele"}],passages:p,patrolCount:0,levelShift:1,sectorProgress:0.18,
      landmarks:{stub:true,room:box(2,3,19,19),npcSpots:[
        {id:"oracle_aeliana",name:"Oracle Aeliana",role:"oracle",x:7,y:9,dir:"down"},
        {id:"gardien_lyros",name:"Gardien Lyros",role:"guardian",x:15,y:11,dir:"left"}
      ]}
    });
  }
  function buildZ11() {
    const N=SIZES[11],g=createGrid(N,T_WALL),p=[];
    fillRect(g,2,2,N-3,N-3,T_HAZARD); fillEllipse(g,15.5,14,9.5,9,T_FLOOR);
    fillRect(g,13,21,18,30,T_PATH); fillEllipse(g,15.5,13.5,4,3.8,T_PATH); sealBorder(g);
    ensurePassage(g,p,{id:"s_z11_to_z9",axis:"x",x:Z11_S_TO_Z9.x,y:Z11_S_TO_Z9.y,approachDy:-1,target:9,dir:"prev",kind:"boss_gate",label:"✨ Vestibule des Astres",destX:Z9_N_TO_Z11.x,destY:Z9_N_TO_Z11.y+2,destDir:"down"});
    return makeResult(11,g,15,27,{hasBoss:true,bossX:15,bossY:13,chestSpots:pts(8,13,23,13),poiSpots:[{x:11,y:18,type:"stele"}],passages:p,patrolCount:0,levelShift:5,sectorProgress:1,allowForgeShard:true,landmarks:{stub:true,altarSpot:{x:15,y:13}}});
  }

  const BUILDERS = [buildZ0,buildZ1,buildZ2,buildZ3,buildZ4,buildZ5,buildZ6,buildZ7,buildZ8,buildZ9,buildZ10,buildZ11];
  const findSubzoneAt = (i, x, y) => {
    const l = SUBZONES[i | 0] || SUBZONES[0];
    return l.find(s => x >= s.bounds.x0 && x <= s.bounds.x1 && y >= s.bounds.y0 && y <= s.bounds.y1) || l[l.length - 1] || null;
  };
  const buildArea = i => (BUILDERS[i | 0] || BUILDERS[0])();

  window._WE._sanctuaireBuildHelpers = Object.assign({
    BUILDERS, SUBZONES, SIZES, SANCTUAIRE_AREAS,
    createGrid, inB, setT, fillRect, drawCircle, fillEllipse,
    drawThickLine, drawPath, sealBorder, cleanCliffContours, cleanHazardSpecks,
    protectRect, ensurePassage, placeChest, placePoi, ensureReachable, makeResult
  }, COORDS);

  window._WE.CONNECTED_BIOMES.sanctuaire = Object.assign({
    zoneId: "sanctuaire", areas: SANCTUAIRE_AREAS, buildArea, findSubzoneAt
  }, COORDS);
})();
