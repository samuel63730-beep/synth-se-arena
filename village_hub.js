/* ============================================================================
   CARREFOUR DES HORIZONS — CONTRÔLEUR DE LA ZONE HUB DES 8 BIOMES (V8.0-v79i)
   Grande esplanade octogonale 100 % sur terre ferme reliant les 8 biomes via
   8 accès droits, courts et sans chevauchement, 4 PNJ voyageurs, Panneau des
   Routes, Longue-vue du Belvédère et ambiance chromatique locale.
   ============================================================================ */
window.VillageHub = (() => {
  "use strict";

  const ME = (typeof window !== "undefined" && window.MapEngine) ? window.MapEngine : null;
  const MR = (typeof window !== "undefined" && window.MapRenderer)
    ? window.MapRenderer
    : ((ME && typeof ME.getMapRenderer === "function") ? ME.getMapRenderer() : null);
  const MC = (ME && ME.CONSTANTS) ? ME.CONSTANTS : {};
  const TILE = MC.TILE_PX || 32, VIEW_W = MC.VIEW_W || 448, VIEW_H = MC.VIEW_H || 352;
  const FADE_MS = MC.FADE_MS || 180, MOVE_SPEED = MC.MOVE_SPEED || 4.8;
  const PLAYER_RADIUS = MC.PLAYER_RADIUS || 0.30;
  const CORNER_SLIDE = MC.CORNER_SLIDE_ASSIST != null ? MC.CORNER_SLIDE_ASSIST : 0.36;

  const W = 28, H = 29;
  const ENTRY_SPAWN = { x: 13, y: 2, dir: "down" };
  const EXIT_TILES = [[13, 1], [14, 1]];
  const NORTH_ARCH_TILES = [[13, 0], [14, 0]];
  const BELVEDERE_MONUMENT_TILES = [[13, 25], [14, 25]];
  const PLAZA_CENTER = { x: 13.5, y: 14.5 };
  const PLAZA_RADIUS = 6.6;

  const HUB_NPCS = [
    {
      id: "veteran",
      name: "Guide Balthazar",
      role: "Gardien du Carrefour",
      icon: "🧭",
      x: 11, y: 5, dir: "right",
      tunic: "#1e3a8a", trim: "#fde047", skin: "#e0ac69", hair: "#cbd5e1", hat: "helm"
    },
    {
      id: "merchant",
      name: "Colporteur Téo",
      role: "Approvisionneur",
      icon: "🎒",
      x: 16, y: 5, dir: "left",
      tunic: "#0f766e", trim: "#fde68a", skin: "#e0ac69", hair: "#78350f", hat: "bandana"
    },
    {
      id: "scholar",
      name: "Cartographe Éléna",
      role: "Archiviste des Chemins",
      icon: "📜",
      x: 17, y: 12, dir: "left",
      tunic: "#4338ca", trim: "#facc15", skin: "#f1c27d", hair: "#451a03", hat: "beret"
    },
    {
      id: "tower_guard",
      name: "Guetteur Solan",
      role: "Veilleur du Belvédère",
      icon: "🔭",
      x: 15, y: 23, dir: "left",
      tunic: "#991b1b", trim: "#fde047", skin: "#e0ac69", hair: "#94a3b8", hat: "helm"
    }
  ];
  const CAPTAIN_NPC = HUB_NPCS[0];

  const ROUTE_BOARD = { id: "route_board", name: "Panneau des Routes", icon: "🗺️", x: 16, y: 3 };
  const SPYGLASS = { id: "spyglass", name: "Longue-vue du Belvédère", icon: "🔭", x: 12, y: 24 };
  const HUB_PROPS = [ROUTE_BOARD, SPYGLASS];

  const LANTERNS = [
    [11, 8, "right"], [16, 8, "left"],
    [7, 12, "right"], [7, 17, "right"],
    [20, 12, "left"], [20, 17, "left"],
    [11, 21, "right"], [16, 21, "left"]
  ];

  const SIGNPOSTS = [[11, 11], [16, 11], [11, 18], [16, 18]];

  // 8 accès thématiques droits, courts (5 cases) et sans aucun chevauchement
  const ROADS = [
    {
      id: "prairie", shortName: "Prairie", icon: "🌿", dir: "west", side: "west",
      enclave: { x0: 2, x1: 6, y0: 8, y1: 11 },
      roadRects: [{ x0: 2, x1: 6, y0: 9, y1: 10 }],
      triggers: [[2, 9], [2, 10]], gateRect: { x0: 0, x1: 1, y0: 9, y1: 10 },
      returnSpawn: { x: 5, y: 9, dir: "right" }, atmCenter: { x: 4, y: 9.5 },
      frameTop: [[2, 8], [4, 8], [6, 8]], frameBot: [[2, 11], [4, 11], [6, 11]],
      atm: { tintRgb: "134,239,172", tintMax: 0.13, vigRgb: "20,83,45", vigMax: 0.28, accent: "#4ade80", particle: "breeze" }
    },
    {
      id: "foret", shortName: "Forêt", icon: "🌲", dir: "east", side: "east",
      enclave: { x0: 21, x1: 25, y0: 8, y1: 11 },
      roadRects: [{ x0: 21, x1: 25, y0: 9, y1: 10 }],
      triggers: [[25, 9], [25, 10]], gateRect: { x0: 26, x1: 27, y0: 9, y1: 10 },
      returnSpawn: { x: 22, y: 9, dir: "left" }, atmCenter: { x: 23, y: 9.5 },
      frameTop: [[25, 8], [23, 8], [21, 8]], frameBot: [[25, 11], [23, 11], [21, 11]],
      atm: { tintRgb: "16,185,129", tintMax: 0.15, vigRgb: "6,78,59", vigMax: 0.34, accent: "#10b981", particle: "fireflies" }
    },
    {
      id: "marais", shortName: "Marais", icon: "🐸", dir: "west", side: "west",
      enclave: { x0: 2, x1: 6, y0: 13, y1: 16 },
      roadRects: [{ x0: 2, x1: 6, y0: 14, y1: 15 }],
      triggers: [[2, 14], [2, 15]], gateRect: { x0: 0, x1: 1, y0: 14, y1: 15 },
      returnSpawn: { x: 5, y: 14, dir: "right" }, atmCenter: { x: 4, y: 14.5 },
      frameTop: [[2, 13], [4, 13], [6, 13]], frameBot: [[2, 16], [4, 16], [6, 16]],
      atm: { tintRgb: "101,163,13", tintMax: 0.18, vigRgb: "54,83,20", vigMax: 0.38, accent: "#84cc16", particle: "spores" }
    },
    {
      id: "desert", shortName: "Désert", icon: "🏜️", dir: "east", side: "east",
      enclave: { x0: 21, x1: 25, y0: 13, y1: 16 },
      roadRects: [{ x0: 21, x1: 25, y0: 14, y1: 15 }],
      triggers: [[25, 14], [25, 15]], gateRect: { x0: 26, x1: 27, y0: 14, y1: 15 },
      returnSpawn: { x: 22, y: 14, dir: "left" }, atmCenter: { x: 23, y: 14.5 },
      frameTop: [[25, 13], [23, 13], [21, 13]], frameBot: [[25, 16], [23, 16], [21, 16]],
      atm: { tintRgb: "245,158,11", tintMax: 0.18, vigRgb: "120,53,15", vigMax: 0.34, accent: "#f59e0b", particle: "sand" }
    },
    {
      id: "volcan", shortName: "Volcan", icon: "🌋", dir: "west", side: "west",
      enclave: { x0: 2, x1: 6, y0: 18, y1: 21 },
      roadRects: [{ x0: 2, x1: 6, y0: 19, y1: 20 }],
      triggers: [[2, 19], [2, 20]], gateRect: { x0: 0, x1: 1, y0: 19, y1: 20 },
      returnSpawn: { x: 5, y: 19, dir: "right" }, atmCenter: { x: 4, y: 19.5 },
      frameTop: [[2, 18], [4, 18], [6, 18]], frameBot: [[2, 21], [4, 21], [6, 21]],
      atm: { tintRgb: "220,38,38", tintMax: 0.24, vigRgb: "127,29,29", vigMax: 0.44, accent: "#fb923c", particle: "embers" }
    },
    {
      id: "glacier", shortName: "Glacier", icon: "❄️", dir: "east", side: "east",
      enclave: { x0: 21, x1: 25, y0: 18, y1: 21 },
      roadRects: [{ x0: 21, x1: 25, y0: 19, y1: 20 }],
      triggers: [[25, 19], [25, 20]], gateRect: { x0: 26, x1: 27, y0: 19, y1: 20 },
      returnSpawn: { x: 22, y: 19, dir: "left" }, atmCenter: { x: 23, y: 19.5 },
      frameTop: [[25, 18], [23, 18], [21, 18]], frameBot: [[25, 21], [23, 21], [21, 21]],
      atm: { tintRgb: "56,189,248", tintMax: 0.20, vigRgb: "12,74,110", vigMax: 0.36, accent: "#38bdf8", particle: "snow" }
    },
    {
      id: "ruines", shortName: "Ruines", icon: "🏛️", dir: "south", side: "south",
      enclave: { x0: 7, x1: 10, y0: 22, y1: 26 },
      roadRects: [{ x0: 8, x1: 9, y0: 22, y1: 26 }],
      triggers: [[8, 26], [9, 26]], gateRect: { x0: 8, x1: 9, y0: 27, y1: 28 },
      returnSpawn: { x: 8, y: 24, dir: "up" }, atmCenter: { x: 8.5, y: 24.5 },
      frameTop: [[7, 22], [7, 24], [7, 26]], frameBot: [[10, 22], [10, 24], [10, 26]],
      atm: { tintRgb: "214,192,140", tintMax: 0.16, vigRgb: "74,62,42", vigMax: 0.34, accent: "#e2c275", particle: "runes" }
    },
    {
      id: "sanctuaire", shortName: "Sanctuaire", icon: "✨", dir: "south", side: "south",
      enclave: { x0: 17, x1: 20, y0: 22, y1: 26 },
      roadRects: [{ x0: 18, x1: 19, y0: 22, y1: 26 }],
      triggers: [[18, 26], [19, 26]], gateRect: { x0: 18, x1: 19, y0: 27, y1: 28 },
      returnSpawn: { x: 18, y: 24, dir: "up" }, atmCenter: { x: 18.5, y: 24.5 },
      frameTop: [[17, 22], [17, 24], [17, 26]], frameBot: [[20, 22], [20, 24], [20, 26]],
      atm: { tintRgb: "250,204,21", tintMax: 0.18, vigRgb: "113,63,18", vigMax: 0.32, accent: "#facc15", particle: "stars" }
    }
  ];
  const DOCKS = ROADS;

  let inside = false, host = null, animTime = 0, activeDialogue = null;
  let nearExit = false, nearNpc = null, nearProp = null, nearbyDock = null;
  let canAutoExit = false, canAutoEmbark = false, cooldownUntil = 0, lockToastUntil = 0;
  let pendingTarget = null, pendingDockId = null, pendingNpcId = null, pendingPropId = null, cameraReady = false;
  let atmosphere = { dominantDock: null, dominantWeight: 0, tintRgb: "0,0,0", tintAlpha: 0, vignetteRgb: "18,38,24", vignetteAlpha: 0.20, accentHex: "#facc15", particleKind: "breeze" };

  const blocked = Array.from({ length: H }, () => Array(W).fill(true));

  const mover = (ME && typeof ME.createMover === "function")
    ? ME.createMover({ x: ENTRY_SPAWN.x, y: ENTRY_SPAWN.y, dir: ENTRY_SPAWN.dir, speed: MOVE_SPEED, radius: PLAYER_RADIUS })
    : null;
  const player = mover
    ? mover.state
    : { x: ENTRY_SPAWN.x, y: ENTRY_SPAWN.y, dir: ENTRY_SPAWN.dir, step: 0, path: [], moving: false, vx: 0, vy: 0 };

  const camera = (ME && typeof ME.createCamera === "function")
    ? ME.createCamera({ viewW: VIEW_W, viewH: VIEW_H, mapTilesW: W, mapTilesH: H, tilePx: TILE, smooth: MC.CAMERA_SMOOTH || 10, verticalFocusRatio: 0.50 })
    : { x: 0, y: 0, viewW: VIEW_W, viewH: VIEW_H, mapTilesW: W, mapTilesH: H, tilePx: TILE };

  const fadeCtrl = (MR && typeof MR.createFadeController === "function")
    ? MR.createFadeController(FADE_MS)
    : ((ME && ME.Renderer && typeof ME.Renderer.createFadeController === "function") ? ME.Renderer.createFadeController(FADE_MS) : null);

  function getTA() { return (typeof window !== "undefined" && window.TileAtlas) ? window.TileAtlas : null; }
  function getVD() { return (typeof window !== "undefined" && window.VillageData) ? window.VillageData : {}; }
  function getRenderer() { return (typeof window !== "undefined" && window.VillageHubRender) ? window.VillageHubRender : null; }
  function escHtml(s) {
    if (host && typeof host.escHtml === "function") return host.escHtml(s);
    return String(s == null ? "" : s).split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;");
  }
  function isTransitioning() { return Boolean(fadeCtrl && typeof fadeCtrl.isActive === "function" && fadeCtrl.isActive()); }
  function getFadeAlpha() { return (fadeCtrl && typeof fadeCtrl.getAlpha === "function") ? fadeCtrl.getAlpha() : 0; }

  function inRect(x, y, r) {
    return Boolean(r && x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1);
  }
  function isPlazaTile(x, y) {
    if (x < 7 || x > 20 || y < 8 || y > 21) return false;
    return !((x === 7 || x === 20) && (y === 8 || y === 21));
  }
  function isNorthAvenueTile(x, y) {
    return x >= 12 && x <= 15 && y >= 1 && y <= 7;
  }
  function isNorthYardTile(x, y) {
    return x >= 9 && x <= 18 && y >= 2 && y <= 5;
  }
  function isBelvedereTile(x, y) {
    return x >= 12 && x <= 15 && y >= 22 && y <= 24;
  }
  function getRoadAtEnclave(x, y) {
    for (const r of ROADS) {
      if (inRect(x, y, r.enclave)) return r;
    }
    return null;
  }
  function getRoadAtLane(x, y) {
    for (const r of ROADS) {
      for (const rect of r.roadRects) {
        if (inRect(x, y, rect)) return r;
      }
    }
    return null;
  }
  function getRoadAtGate(x, y) {
    for (const r of ROADS) {
      if (inRect(x, y, r.gateRect)) return r;
    }
    return null;
  }
  function isRoadTriggerClick(road, tx, ty) {
    if (!road) return false;
    if (inRect(tx, ty, road.gateRect)) return true;
    return road.triggers.some(([rx, ry]) => Math.abs(tx - rx) + Math.abs(ty - ry) <= 2);
  }
  function isLandTile(x, y) {
    return isPlazaTile(x, y) || isNorthAvenueTile(x, y) || isNorthYardTile(x, y) || isBelvedereTile(x, y) || Boolean(getRoadAtLane(x, y));
  }

  function buildMap() {
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) blocked[y][x] = true;
    }
    // Grande esplanade octogonale, allée Nord, parvis du Relais, Belvédère Sud
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        if (isPlazaTile(x, y) || isNorthAvenueTile(x, y) || isNorthYardTile(x, y) || isBelvedereTile(x, y)) {
          blocked[y][x] = false;
        }
      }
    }
    // 8 accès droits marchables
    for (const r of ROADS) {
      for (const rect of r.roadRects) {
        for (let y = rect.y0; y <= rect.y1; y++) {
          for (let x = rect.x0; x <= rect.x1; x++) blocked[y][x] = false;
        }
      }
    }
    // Braseros de l'Arche Nord
    blocked[1][12] = true; blocked[1][15] = true;
    // Nord-Ouest : Relais des Voyageurs, tonneaux & caisses
    [[9,2],[10,2],[11,2],[9,3],[10,3],[11,3],[12,2],[9,4]].forEach(([bx, by]) => { blocked[by][bx] = true; });
    // Nord-Est : Halte & étal de provisions, arbre fleuri
    [[17,2],[18,2],[18,3]].forEach(([bx, by]) => { blocked[by][bx] = true; });
    // Bancs & table de cartographie
    [[9,5],[18,5],[9,8],[18,8],[18,12],[12,22]].forEach(([bx, by]) => { blocked[by][bx] = true; });
    // Belvédère Sud : brasero & monument panoramique
    blocked[24][15] = true;
    BELVEDERE_MONUMENT_TILES.forEach(([bx, by]) => { blocked[by][bx] = true; });

    // Lanternes, poteaux directionnels, Arche Nord, PNJ & objets interactifs
    LANTERNS.forEach(([lx, ly]) => { blocked[ly][lx] = true; });
    SIGNPOSTS.forEach(([sx, sy]) => { blocked[sy][sx] = true; });
    NORTH_ARCH_TILES.forEach(([nx, ny]) => { blocked[ny][nx] = true; });
    HUB_NPCS.forEach(n => { blocked[n.y][n.x] = true; });
    HUB_PROPS.forEach(p => { blocked[p.y][p.x] = true; });

    // Décors d'encadrement thématiques sur les flancs des 8 accès
    for (const r of ROADS) {
      r.frameTop.forEach(([bx, by]) => { blocked[by][bx] = true; });
      r.frameBot.forEach(([bx, by]) => { blocked[by][bx] = true; });
    }

    // Passe de sécurité : spawn, sortie Nord, axe central, cœur de place et 8 accès toujours libres
    blocked[ENTRY_SPAWN.y][ENTRY_SPAWN.x] = false;
    EXIT_TILES.forEach(([ex, ey]) => { blocked[ey][ex] = false; });
    for (let y = 1; y <= 24; y++) {
      blocked[y][13] = false;
      blocked[y][14] = false;
    }
    for (let y = 12; y <= 17; y++) {
      for (let x = 12; x <= 15; x++) blocked[y][x] = false;
    }
    for (const r of ROADS) {
      for (const rect of r.roadRects) {
        for (let y = rect.y0; y <= rect.y1; y++) {
          for (let x = rect.x0; x <= rect.x1; x++) blocked[y][x] = false;
        }
      }
      blocked[r.returnSpawn.y][r.returnSpawn.x] = false;
      r.triggers.forEach(([tx, ty]) => { blocked[ty][tx] = false; });
    }
  }
  buildMap();

  function getZoneMeta(roadId) {
    if (typeof ADVENTURE_ZONES !== "undefined" && Array.isArray(ADVENTURE_ZONES)) {
      return ADVENTURE_ZONES.find(z => z && z.id === roadId) || null;
    }
    return null;
  }

  function getSafeDojo() {
    const raw = (typeof state !== "undefined" && state) ? state.dojoCleared : -1;
    if (typeof raw === "number" && Number.isFinite(raw)) return raw;
    if (raw !== null && raw !== undefined && raw !== "" && Number.isFinite(Number(raw))) return Number(raw);
    return -1;
  }

  function isDockUnlocked(road) {
    const z = getZoneMeta(road.id);
    if (!z) return road.id === "prairie";
    return getSafeDojo() >= (Number.isFinite(Number(z.reqDojo)) ? Number(z.reqDojo) : -1);
  }

  function isDockBossCleared(road) {
    return Boolean(typeof state !== "undefined" && state && Array.isArray(state.clearedZoneBosses) && state.clearedZoneBosses.includes(road.id));
  }

  function getDockReqText(road) {
    const z = getZoneMeta(road.id);
    if (!z) return "Tournoi du Dojo requis";
    const reqIdx = Number(z.reqDojo);
    const tName = (typeof DOJO_TOURNAMENTS !== "undefined" && Array.isArray(DOJO_TOURNAMENTS) && DOJO_TOURNAMENTS[reqIdx])
      ? DOJO_TOURNAMENTS[reqIdx].name
      : `Dojo ${reqIdx + 1}`;
    return `Vaincre « ${tName} » au Dojo`;
  }

  function computeAtmosphere(px, py) {
    let bestRoad = null;
    let bestW = 0;
    for (const r of ROADS) {
      const dist = Math.hypot(px - r.atmCenter.x, py - r.atmCenter.y);
      const t = Math.max(0, Math.min(1, (5.8 - dist) / (5.8 - 1.2)));
      const w = t * t * (3 - 2 * t);
      if (w > bestW) { bestW = w; bestRoad = r; }
    }
    if (!bestRoad || bestW <= 0.005) {
      return {
        dominantDock: null, dominantWeight: 0,
        tintRgb: "0,0,0", tintAlpha: 0,
        vignetteRgb: "18,38,24", vignetteAlpha: 0.20,
        accentHex: "#facc15", particleKind: "breeze"
      };
    }
    const a = bestRoad.atm;
    return {
      dominantDock: bestRoad,
      dominantWeight: bestW,
      tintRgb: a.tintRgb,
      tintAlpha: a.tintMax * bestW,
      vignetteRgb: a.vigRgb,
      vignetteAlpha: 0.20 + (a.vigMax - 0.20) * bestW,
      accentHex: a.accent,
      particleKind: a.particle
    };
  }

  function walkable(x, y) { return x >= 0 && y >= 0 && x < W && y < H && !blocked[y][x]; }
  function isExitTile(x, y) { return EXIT_TILES.some(([ex, ey]) => ex === x && ey === y); }
  function isNearExit(px, py) { return EXIT_TILES.some(([ex, ey]) => Math.abs(px - ex) + Math.abs(py - ey) <= 1); }
  function findNearNpc(px, py) { return HUB_NPCS.find(n => Math.abs(px - n.x) + Math.abs(py - n.y) <= 1) || null; }
  function findNearProp(px, py) { return HUB_PROPS.find(p => Math.abs(px - p.x) + Math.abs(py - p.y) <= 1) || null; }

  function findTriggerDock(px, py) {
    for (const r of ROADS) {
      if (r.triggers.some(([tx, ty]) => tx === px && ty === py)) return r;
    }
    return null;
  }

  function findNearbyDock(px, py) {
    return getRoadAtLane(px, py) || getRoadAtEnclave(px, py);
  }

  function bfs(sx, sy, tx, ty) {
    if (!ME || typeof ME.findPathBFS !== "function") return [];
    const safe = (x, y) => {
      if (!walkable(x, y)) return false;
      if ((x === tx && y === ty) || (x === sx && y === sy)) return true;
      return !isExitTile(x, y) && !findTriggerDock(x, y);
    };
    const p = ME.findPathBFS(sx, sy, tx, ty, safe, { maxNodes: 1200 });
    return (p.length > 0 || (sx === tx && sy === ty)) ? p : ME.findPathBFS(sx, sy, tx, ty, walkable, { maxNodes: 1200 });
  }

  function moveTo(tx, ty) {
    tx = Math.floor(tx); ty = Math.floor(ty);
    if (!walkable(tx, ty)) return false;
    const nodes = bfs(Math.round(player.x), Math.round(player.y), tx, ty);
    if (mover) mover.setPath(nodes); else player.path = nodes.slice();
    player.moving = nodes.length > 0;
    return nodes.length > 0;
  }

  function snapPose(x, y, dir) {
    if (mover) { mover.setPosition(x, y, dir || "down"); mover.clearPath(); }
    else { player.x = x; player.y = y; player.dir = dir || "down"; player.path = []; }
    player.moving = false;
    cameraReady = false;
    atmosphere = computeAtmosphere(player.x, player.y);
    if (typeof camera.snapTo === "function") {
      camera.snapTo((player.x + 0.5) * TILE, (player.y + 0.5) * TILE);
      cameraReady = true;
    }
  }

  function getDialogueBox() {
    if (!host || !host.root) return null;
    return host.root.querySelector("#village2d-dialogue-box") || host.root.querySelector("#village2d-dialogue");
  }

  function closeDialogue() {
    if (!activeDialogue) return;
    activeDialogue = null;
    const box = getDialogueBox();
    if (box) { box.style.display = "none"; box.innerHTML = ""; }
    updateActionButtons();
  }

  function renderDialogueUI() {
    const box = getDialogueBox();
    if (!box) return;
    if (!activeDialogue) { box.style.display = "none"; box.innerHTML = ""; return; }
    const TPL = getVD().TEMPLATES || {};
    box.style.display = "block";
    box.innerHTML = typeof TPL.dialogueBox === "function"
      ? TPL.dialogueBox(activeDialogue, escHtml)
      : `<div style="background:#0f172a;color:#f8fafc;padding:10px;border-radius:10px;border:2px solid #facc15"><b>${escHtml(activeDialogue.name)}</b><p>${escHtml(activeDialogue.text)}</p>${activeDialogue.actionLabel ? `<button id="village2d-dialogue-action">${escHtml(activeDialogue.actionLabel)}</button>` : ""}<button id="village2d-dialogue-close">Fermer</button></div>`;
    const closeBtn = box.querySelector("#village2d-dialogue-close");
    if (closeBtn) closeBtn.addEventListener("click", closeDialogue);
    const actBtn = box.querySelector("#village2d-dialogue-action");
    if (actBtn) {
      const kind = activeDialogue.actionKind;
      actBtn.addEventListener("click", () => {
        closeDialogue();
        if (kind === "chart") openWorldChartModal();
        else if (kind === "inventory" && typeof openAdventureInventory === "function") openAdventureInventory();
      });
    }
  }

  function openNpcDialogue(npc) {
    if (!npc) return;
    const dx = Math.round(player.x) - npc.x;
    const dy = Math.round(player.y) - npc.y;
    if (Math.abs(dx) >= Math.abs(dy)) npc.dir = dx >= 0 ? "right" : "left";
    else npc.dir = dy >= 0 ? "down" : "up";
    if (mover) mover.clearPath(); else player.path = [];
    player.moving = false;

    const unlocked = ROADS.filter(isDockUnlocked);
    const cleared = ROADS.filter(isDockBossCleared);
    const nextLock = ROADS.find(r => !isDockUnlocked(r));
    let text = "", actionLabel = null, actionKind = null;

    if (npc.id === "veteran") {
      text = `Bienvenue au Carrefour des Horizons ! Huit routes partent de la grande étoile centrale (${unlocked.length}/8 ouvertes, ${cleared.length}/8 conquises). ${nextLock ? `Pour ouvrir le chemin vers « ${nextLock.shortName} », il faut : ${getDockReqText(nextLock)}.` : "Toutes les routes du continent sont ouvertes, jeune voyageur !"}`;
      actionLabel = "🗺️ Carte des Routes"; actionKind = "chart";
    } else if (npc.id === "merchant") {
      text = "Pense à vérifier tes provisions, tes sceaux et tes potions avant de prendre la route ! Mon étal est ravitaillé chaque matin depuis le village.";
      actionLabel = "🎒 Inventaire"; actionKind = "inventory";
    } else if (npc.id === "scholar") {
      const discTotal = ROADS.reduce((acc, r) => {
        const z = getZoneMeta(r.id);
        const pool = (z && Array.isArray(z.pool)) ? z.pool : [];
        return acc + ((typeof state !== "undefined" && state && Array.isArray(state.discovered)) ? pool.filter(sp => state.discovered.includes(sp)).length : 0);
      }, 0);
      text = `J'ai gravé la Rose des Vents au cœur du carrefour pour guider chaque voyageur. Tu as déjà recensé ${discTotal} espèces des huit régions !`;
      actionLabel = "🗺️ Consulter la carte"; actionKind = "chart";
    } else {
      text = cleared.length >= 8
        ? "Du haut du belvédère, toutes les vallées brillent en paix ! Les huit gardiens s'inclinent devant ton parcours."
        : (cleared.length > 0
          ? `Depuis la terrasse du belvédère, j'aperçois déjà la lumière des terres libérées (${cleared.length}/8). Bon voyage sur les routes !`
          : "Le belvédère surplombe toute la vallée du sud. Jette un œil dans la longue-vue à côté pour découvrir les horizons lointains !");
    }

    activeDialogue = {
      id: npc.id, name: npc.name, role: npc.role,
      icon: npc.icon, tunic: npc.tunic, trim: npc.trim,
      text, actionLabel, actionKind
    };
    if (typeof playSFX === "function") playSFX("click");
    renderDialogueUI();
  }

  function openSpyglassDialogue() {
    if (mover) mover.clearPath(); else player.path = [];
    player.moving = false;
    const unlocked = ROADS.filter(isDockUnlocked);
    const cleared = ROADS.filter(isDockBossCleared);
    const vistas = [
      unlocked.some(r => r.id === "volcan") ? "un panache de braises orange à l'ouest" : "des nuages rouges lointains à l'ouest",
      unlocked.some(r => r.id === "glacier") ? "des pics de glace étincelants à l'est" : "une brume glaciale à l'est",
      unlocked.some(r => r.id === "sanctuaire") ? "une cité d'or et d'azur flottant au sud-est" : "un faible éclat doré au-dessus de la vallée sud"
    ];
    activeDialogue = {
      id: SPYGLASS.id, name: SPYGLASS.name, role: "Belvédère Sud",
      icon: SPYGLASS.icon, tunic: "#1e293b", trim: "#fde047",
      text: `À travers la lentille en laiton, tu distingues ${vistas.join(", ")}. (${unlocked.length}/8 routes ouvertes · ${cleared.length}/8 régions pacifiées.)`,
      actionLabel: "🗺️ Ouvrir la carte", actionKind: "chart"
    };
    if (typeof playSFX === "function") playSFX("click");
    renderDialogueUI();
  }

  function openWorldChartModal() {
    if (typeof openModal !== "function") return;
    const rows = ROADS.map(r => {
      const z = getZoneMeta(r.id);
      const unlocked = isDockUnlocked(r);
      const cleared = isDockBossCleared(r);
      const pool = (z && Array.isArray(z.pool)) ? z.pool : [];
      const disc = (typeof state !== "undefined" && state && Array.isArray(state.discovered))
        ? pool.filter(sp => state.discovered.includes(sp)).length : 0;
      const lv = (z && Array.isArray(z.lvRange)) ? `Niv. ${z.lvRange[0]}–${z.lvRange[1]}` : "";
      return `
        <div class="flex items-center justify-between gap-2 bg-[#131924] rounded-lg border ${unlocked ? "border-slate-700" : "border-rose-900/60"} p-2">
          <div class="min-w-0">
            <div class="text-xs font-black ${unlocked ? "text-amber-200" : "text-slate-400"} truncate">${r.icon} ${escHtml(r.shortName)}${cleared ? " 👑" : (unlocked ? "" : " 🔒")}</div>
            <div class="text-[10px] ${unlocked ? "text-slate-300" : "text-rose-300"}">${unlocked ? `${lv ? lv + " · " : ""}🐾 ${disc}/${pool.length}` : escHtml(getDockReqText(r))}</div>
          </div>
          ${unlocked
            ? `<button onclick="closeModal(); VillageHub.embark('${r.id}')" class="rpg-btn rpg-btn-gold px-2.5 py-1 text-[10px] font-black flex-shrink-0">🧭 Partir</button>`
            : `<span class="text-[10px] text-rose-400 font-bold flex-shrink-0">Dojo</span>`}
        </div>`;
    }).join("");
    openModal(`
      <div class="text-left">
        <div class="flex items-center justify-between gap-2 mb-2">
          <h3 class="text-sm font-black text-amber-300">🗺️ Carte des 8 Routes</h3>
          <button onclick="closeModal()" class="rpg-btn px-2 py-1 text-[10px]">Fermer</button>
        </div>
        <div class="space-y-1.5 max-h-[60vh] overflow-y-auto pr-0.5">${rows}</div>
      </div>
    `);
  }

  function openDockInfoModal(road) {
    if (!road || typeof openModal !== "function") return;
    const z = getZoneMeta(road.id);
    const unlocked = isDockUnlocked(road);
    const cleared = isDockBossCleared(road);
    const pool = (z && Array.isArray(z.pool)) ? z.pool : [];
    const disc = (typeof state !== "undefined" && state && Array.isArray(state.discovered))
      ? pool.filter(sp => state.discovered.includes(sp)).length
      : 0;
    const bossSp = (z && z.boss && typeof MONSTER_DB !== "undefined") ? MONSTER_DB[z.boss] : null;
    const lvTxt = (z && Array.isArray(z.lvRange)) ? `Niv. ${z.lvRange[0]}–${z.lvRange[1]}` : "";
    openModal(`
      <div class="text-left">
        <div class="flex items-center justify-between gap-2 mb-2">
          <h3 class="text-sm font-black text-amber-300">${road.icon} ${escHtml(z ? z.name : road.shortName)}${cleared ? " 👑" : ""}</h3>
          <button onclick="closeModal()" class="rpg-btn px-2 py-1 text-[10px]">Fermer</button>
        </div>
        <p class="text-xs text-slate-300 mb-2">${escHtml(z ? z.desc : "")}</p>
        <div class="bg-[#131924] rounded-lg border border-slate-700 p-2.5 text-[11px] space-y-1 mb-3">
          ${lvTxt ? `<div class="text-sky-300 font-bold">⚔️ ${lvTxt}</div>` : ""}
          <div class="text-emerald-300 font-bold">🐾 Découverts : ${disc}/${pool.length}</div>
          ${bossSp ? `<div class="text-amber-300 font-bold">👑 Boss : ${escHtml(bossSp.name)} ${cleared ? "(vaincu)" : ""}</div>` : ""}
        </div>
        ${unlocked
          ? `<button onclick="closeModal(); VillageHub.embark('${road.id}')" class="rpg-btn rpg-btn-gold w-full py-2.5 text-xs font-black">🧭 Partir vers ${escHtml(road.shortName)}</button>`
          : `<div class="p-2 rounded bg-rose-950/50 border border-rose-500/40 text-[11px] text-rose-300 font-bold text-center">🔒 ${escHtml(getDockReqText(road))}</div>`}
      </div>
    `);
  }

  function updateActionButtons() {
    if (!host || !host.root) return;
    const TPL = getVD().TEMPLATES || {};
    const questBtn = host.root.querySelector("#village2d-quest-action");
    const npcBtn = host.root.querySelector("#village2d-npc-action");
    const doorBtn = host.root.querySelector("#village2d-door-action");
    if (questBtn) questBtn.style.display = "none";

    if (npcBtn) {
      if (inside && nearNpc && !activeDialogue) {
        npcBtn.style.display = "flex";
        npcBtn.innerHTML = `<span>💬 Parler : <b>${escHtml(nearNpc.name)}</b></span><span style="font-size:11px;opacity:.9">Carrefour</span>`;
      } else if (inside && nearProp && !activeDialogue) {
        npcBtn.style.display = "flex";
        npcBtn.innerHTML = nearProp.id === "route_board"
          ? `<span>🗺️ Consulter : <b>${escHtml(nearProp.name)}</b></span><span style="font-size:11px;opacity:.9">Carte</span>`
          : `<span>🔭 Regarder : <b>${escHtml(nearProp.name)}</b></span><span style="font-size:11px;opacity:.9">Horizon</span>`;
      } else if (inside && nearbyDock && !activeDialogue) {
        npcBtn.style.display = "flex";
        npcBtn.innerHTML = `<span>ℹ️ Infos : <b>${escHtml(nearbyDock.shortName)}</b></span><span style="font-size:11px;opacity:.9">Région</span>`;
      } else {
        npcBtn.style.display = "none";
      }
    }

    if (doorBtn) {
      if (inside && nearbyDock && !activeDialogue) {
        const unlocked = isDockUnlocked(nearbyDock);
        doorBtn.style.display = "flex";
        doorBtn.innerHTML = unlocked
          ? `<span>🧭 Partir : <b>${escHtml(nearbyDock.shortName)}</b></span><span style="font-size:11px;opacity:.9">${nearbyDock.icon}</span>`
          : `<span>🔒 <b>${escHtml(nearbyDock.shortName)}</b> (Verrouillé)</span><span style="font-size:11px;opacity:.9">Dojo</span>`;
      } else if (inside && nearExit && !activeDialogue) {
        doorBtn.style.display = "flex";
        doorBtn.innerHTML = typeof TPL.doorActionButton === "function"
          ? TPL.doorActionButton("Retour au Village Central", escHtml)
          : `<span>🚪 Retour : <b>Village Central</b></span>`;
      } else {
        doorBtn.style.display = "none";
      }
    }
  }

  function embark(roadOrId) {
    const road = typeof roadOrId === "string" ? ROADS.find(r => r.id === roadOrId) : roadOrId;
    if (!road || !inside || isTransitioning()) return false;
    closeDialogue();
    if (!isDockUnlocked(road)) {
      if (typeof showToast === "function") showToast(`🔒 ${road.shortName} : ${getDockReqText(road)}`);
      cooldownUntil = Math.max(cooldownUntil, performance.now() + 1400);
      lockToastUntil = performance.now() + 1600;
      return false;
    }
    if (typeof state !== "undefined" && state && Array.isArray(state.party) && state.party.every(m => !m || (Number(m.hp) || 0) <= 0)) {
      if (typeof showToast === "function") showToast("🩹 Soignez votre équipe à l'Infirmerie avant de partir !");
      cooldownUntil = Math.max(cooldownUntil, performance.now() + 1600);
      lockToastUntil = performance.now() + 1800;
      return false;
    }
    if (mover) mover.clearPath(); else player.path = [];
    player.moving = false; pendingTarget = null; pendingDockId = null;
    if (typeof playSFX === "function") playSFX("exit_gate");
    const targetId = road.id;
    const launch = () => {
      const cb = host && typeof host.launchBiome === "function" ? host.launchBiome : null;
      inside = false; host = null;
      if (fadeCtrl && typeof fadeCtrl.reset === "function") fadeCtrl.reset();
      if (cb) cb(targetId);
      else if (typeof WorldExplore !== "undefined" && WorldExplore && typeof WorldExplore.start === "function") WorldExplore.start(targetId);
    };
    if (fadeCtrl) fadeCtrl.trigger(launch);
    else launch();
    return true;
  }

  function loadAllAtlases() {
    const inv = () => { const r = getRenderer(); if (r && typeof r.invalidateCache === "function") r.invalidateCache(); };
    if (typeof window !== "undefined" && window._WE) {
      const br = window._WE.BIOME_RENDERERS || {};
      ["prairie_overworld", "foret_lisieres", "marais_lisiere", "desert_porte"].forEach(k => {
        if (br[k] && typeof br[k].ensureLoaded === "function") {
          try { br[k].ensureLoaded(); } catch (_) {}
        }
      });
      if (window._WE.DESERT_BUILDINGS && typeof window._WE.DESERT_BUILDINGS.ensureLoaded === "function") {
        try { window._WE.DESERT_BUILDINGS.ensureLoaded(); } catch (_) {}
      }
    }
    const ta = getTA();
    if (ta) {
      if (typeof ta.loadSheet === "function") {
        ta.loadSheet("village").then(r => { if (r && r.ok) inv(); });
        ta.loadSheet("interior").then(r => { if (r && r.ok) inv(); });
        ta.loadSheet("characters").then(() => {});
      }
      if (typeof ta.loadFdrSheet === "function") {
        [
          "fdr_grasslands", "fdr_village",
          "fd_forest", "fdr_enchanted_grounds",
          "fd_marshlands", "fd_marshlands_anim", "fdr_interior",
          "fd_desert", "fd_desert_ground", "fd_desert_houses", "fdr_ground",
          "fdr_dungeon", "fdr_caves"
        ].forEach(sid => {
          try { Promise.resolve(ta.loadFdrSheet(sid)).then(r => { if (r && r.ok) inv(); }).catch(() => {}); } catch (_) {}
        });
      }
    }
    if (typeof window !== "undefined") {
      ["VolcanAtlas", "GlacierAtlas", "RuinesAtlas", "SanctuaireAtlas"].forEach(name => {
        const a = window[name];
        if (a && typeof a.loadAll === "function") {
          try { Promise.resolve(a.loadAll()).then(inv).catch(() => {}); } catch (_) {}
        }
      });
    }
    inv();
  }

  function applyEnterMidpoint(hostCallbacks, enterOpts) {
    host = hostCallbacks || null;
    const opts = (enterOpts && typeof enterOpts === "object") ? enterOpts : {};
    const retRoad = opts.returnZoneId ? ROADS.find(r => r.id === opts.returnZoneId) : null;
    const spawn = retRoad ? retRoad.returnSpawn : ENTRY_SPAWN;
    inside = true; activeDialogue = null;
    pendingTarget = null; pendingDockId = null; pendingNpcId = null; pendingPropId = null;
    canAutoExit = false;
    canAutoEmbark = false;
    cooldownUntil = performance.now() + 700;
    snapPose(spawn.x, spawn.y, spawn.dir || "down");
    loadAllAtlases();
    if (typeof window !== "undefined" && typeof window.setMusicState === "function") {
      window.setMusicState("village");
    }
    if (typeof window !== "undefined" && window.PauseMenu && typeof window.PauseMenu.showZoneBanner === "function") {
      window.PauseMenu.showZoneBanner("Carrefour des Horizons", "🧭");
    }
    updateProximity(performance.now());
    updateActionButtons();
  }

  function applyExitMidpoint() {
    const exitHost = host;
    inside = false; activeDialogue = null;
    nearExit = false; nearNpc = null; nearProp = null; nearbyDock = null;
    pendingTarget = null; pendingDockId = null; pendingNpcId = null; pendingPropId = null;
    if (exitHost && typeof exitHost.onExitComplete === "function") exitHost.onExitComplete();
    host = null;
  }

  function enter(hostCallbacks, enterOpts) {
    if (inside || isTransitioning()) return false;
    const skip = Boolean(enterOpts && enterOpts.skipFade);
    if (!skip && fadeCtrl) fadeCtrl.trigger(() => applyEnterMidpoint(hostCallbacks, enterOpts));
    else applyEnterMidpoint(hostCallbacks, enterOpts);
    return true;
  }

  function exit() {
    if (!inside || isTransitioning()) return false;
    closeDialogue();
    if (mover) mover.clearPath(); else player.path = [];
    player.moving = false;
    pendingTarget = null; pendingDockId = null; pendingNpcId = null; pendingPropId = null;
    if (typeof playSFX === "function") playSFX("door");
    if (fadeCtrl) fadeCtrl.trigger(applyExitMidpoint);
    else applyExitMidpoint();
    return true;
  }

  function onModalClosed() {
    cooldownUntil = Math.max(cooldownUntil, performance.now() + 700);
    updateActionButtons();
  }

  function updateProximity(ts) {
    if (!inside) return;
    const px = Math.round(player.x), py = Math.round(player.y);
    const onExit = isExitTile(px, py);
    const trigRoad = findTriggerDock(px, py);
    if (!onExit) canAutoExit = true;
    if (!trigRoad) canAutoEmbark = true;

    const nExit = isNearExit(px, py);
    const nNpc = findNearNpc(px, py);
    const nProp = findNearProp(px, py);
    const nRoad = findNearbyDock(px, py);
    const changed = nExit !== nearExit
      || (nNpc ? nNpc.id : "") !== (nearNpc ? nearNpc.id : "")
      || (nProp ? nProp.id : "") !== (nearProp ? nearProp.id : "")
      || (nRoad ? nRoad.id : "") !== (nearbyDock ? nearbyDock.id : "");
    nearExit = nExit; nearNpc = nNpc; nearProp = nProp; nearbyDock = nRoad;
    if (changed) updateActionButtons();

    if (pendingTarget && !player.moving) {
      const t = pendingTarget, rId = pendingDockId, nId = pendingNpcId, pId = pendingPropId;
      pendingTarget = null; pendingDockId = null; pendingNpcId = null; pendingPropId = null;
      if (t === "npc" && nId) {
        const npc = HUB_NPCS.find(item => item.id === nId);
        if (npc && Math.abs(px - npc.x) + Math.abs(py - npc.y) <= 1) { openNpcDialogue(npc); return; }
      }
      if (t === "prop" && pId) {
        const prop = HUB_PROPS.find(item => item.id === pId);
        if (prop && Math.abs(px - prop.x) + Math.abs(py - prop.y) <= 1) {
          if (prop.id === "route_board") openWorldChartModal(); else openSpyglassDialogue();
          return;
        }
      }
      if (t === "exit" && nExit) { exit(); return; }
      if (t === "dock_info" && rId) {
        const r = ROADS.find(item => item.id === rId);
        if (r) { if (isDockUnlocked(r)) embark(r); else openDockInfoModal(r); return; }
      }
    }

    const nowMs = (typeof performance !== "undefined" && typeof performance.now === "function") ? performance.now() : ts;
    if (onExit && canAutoExit && !activeDialogue && !isTransitioning() && nowMs >= cooldownUntil) {
      if (!player.moving || Math.hypot(player.x - px, player.y - py) < 0.42) { exit(); return; }
    }
    if (trigRoad && canAutoEmbark && !activeDialogue && !isTransitioning() && nowMs >= cooldownUntil) {
      if (!player.moving || Math.hypot(player.x - px, player.y - py) < 0.45) {
        if (isDockUnlocked(trigRoad)) { embark(trigRoad); return; }
        if (nowMs >= lockToastUntil) {
          lockToastUntil = nowMs + 1600;
          if (typeof showToast === "function") showToast(`🔒 ${trigRoad.shortName} : ${getDockReqText(trigRoad)}`);
        }
      }
    }
  }

  function update(ts, dt, inputVec) {
    const dtSafe = dt > 0 ? dt : 0;
    animTime = ts;
    if (fadeCtrl && typeof fadeCtrl.update === "function") fadeCtrl.update(dtSafe);
    if (!inside) return;
    if (!isTransitioning() && !activeDialogue && mover) {
      mover.update(inputVec || { dx: 0, dy: 0, mag: 0 }, dtSafe, walkable, {
        speed: MOVE_SPEED, radius: PLAYER_RADIUS, cornerSlideAssist: CORNER_SLIDE
      });
    } else {
      player.moving = false;
    }
    atmosphere = computeAtmosphere(player.x, player.y);
    updateProximity(ts);
  }

  function draw(ctx, canvas, dt, anim) {
    const r = getRenderer();
    if (r && typeof r.draw === "function") r.draw(ctx, canvas, dt, anim);
  }

  function drawTransitionOverlay(ctx, vw, vh) {
    const fa = getFadeAlpha();
    if (fa > 0.001 && MR && typeof MR.drawFadeOverlay === "function") {
      MR.drawFadeOverlay(ctx, fa, vw || camera.viewW || VIEW_W, vh || camera.viewH || VIEW_H);
    }
  }

  function walkToAdjacent(targetX, targetY, kind, id) {
    const px = Math.round(player.x), py = Math.round(player.y);
    const adj = [[targetX + 1, targetY], [targetX - 1, targetY], [targetX, targetY + 1], [targetX, targetY - 1]]
      .filter(([ax, ay]) => walkable(ax, ay));
    adj.sort((a, b) => (Math.abs(a[0] - px) + Math.abs(a[1] - py)) - (Math.abs(b[0] - px) + Math.abs(b[1] - py)));
    if (adj.length) {
      pendingTarget = kind; pendingDockId = null;
      pendingNpcId = kind === "npc" ? id : null;
      pendingPropId = kind === "prop" ? id : null;
      moveTo(adj[0][0], adj[0][1]);
    }
  }

  function onTapTile(tx, ty) {
    if (!inside || isTransitioning()) return;
    if (activeDialogue) closeDialogue();
    const px = Math.round(player.x), py = Math.round(player.y);

    // Sortie Nord -> Village
    if (isExitTile(tx, ty) || NORTH_ARCH_TILES.some(([ax, ay]) => ax === tx && ay === ty)) {
      if (isNearExit(px, py)) { exit(); return; }
      pendingTarget = "exit"; pendingDockId = null; pendingNpcId = null; pendingPropId = null;
      moveTo(EXIT_TILES[0][0], EXIT_TILES[0][1]);
      return;
    }
    // PNJ du carrefour
    const hitNpc = HUB_NPCS.find(n => n.x === tx && n.y === ty);
    if (hitNpc) {
      if (Math.abs(px - hitNpc.x) + Math.abs(py - hitNpc.y) <= 1) { openNpcDialogue(hitNpc); return; }
      walkToAdjacent(hitNpc.x, hitNpc.y, "npc", hitNpc.id);
      return;
    }
    // Objets interactifs (Panneau des Routes / Longue-vue)
    const hitProp = HUB_PROPS.find(p => p.x === tx && p.y === ty);
    if (hitProp) {
      if (Math.abs(px - hitProp.x) + Math.abs(py - hitProp.y) <= 1) {
        if (hitProp.id === "route_board") openWorldChartModal(); else openSpyglassDialogue();
        return;
      }
      walkToAdjacent(hitProp.x, hitProp.y, "prop", hitProp.id);
      return;
    }
    // Extrémité / portail d'une route de biome (évite un départ involontaire près de la place)
    const gateRoad = getRoadAtGate(tx, ty);
    const laneRoad = getRoadAtLane(tx, ty);
    const hitRoad = gateRoad || (laneRoad && isRoadTriggerClick(laneRoad, tx, ty) ? laneRoad : null);
    if (hitRoad) {
      const unlocked = isDockUnlocked(hitRoad);
      const goal = unlocked ? hitRoad.triggers[0] : [hitRoad.returnSpawn.x, hitRoad.returnSpawn.y];
      pendingTarget = "dock_info"; pendingDockId = hitRoad.id; pendingNpcId = null; pendingPropId = null;
      if (!moveTo(goal[0], goal[1]) && Math.abs(px - goal[0]) + Math.abs(py - goal[1]) <= 1) {
        pendingTarget = null; pendingDockId = null;
        if (unlocked) embark(hitRoad); else openDockInfoModal(hitRoad);
      }
      return;
    }
    pendingTarget = null; pendingDockId = null; pendingNpcId = null; pendingPropId = null;
    moveTo(tx, ty);
  }

  function stepDir(dx, dy) {
    if (!inside || isTransitioning()) return;
    if (activeDialogue) closeDialogue();
    pendingTarget = null; pendingDockId = null; pendingNpcId = null; pendingPropId = null;
    moveTo(Math.round(player.x) + dx, Math.round(player.y) + dy);
  }

  function triggerAction() {
    if (!inside || isTransitioning()) return;
    if (activeDialogue) { closeDialogue(); return; }
    if (nearNpc) { openNpcDialogue(nearNpc); return; }
    if (nearProp) { if (nearProp.id === "route_board") openWorldChartModal(); else openSpyglassDialogue(); return; }
    if (nearbyDock) { embark(nearbyDock); return; }
    if (nearExit) exit();
  }

  function triggerNpcAction() {
    if (!inside || isTransitioning()) return;
    if (nearNpc) openNpcDialogue(nearNpc);
    else if (nearProp) { if (nearProp.id === "route_board") openWorldChartModal(); else openSpyglassDialogue(); }
    else if (nearbyDock) openDockInfoModal(nearbyDock);
  }

  function triggerExitAction() {
    if (!inside || isTransitioning()) return;
    if (nearbyDock) embark(nearbyDock);
    else if (nearExit) exit();
  }

  function reset() {
    closeDialogue(); inside = false; host = null; cameraReady = false;
    nearExit = false; nearNpc = null; nearProp = null; nearbyDock = null;
    pendingTarget = null; pendingDockId = null; pendingNpcId = null; pendingPropId = null;
    if (mover) mover.clearPath(); else player.path = [];
    player.moving = false;
    if (fadeCtrl && typeof fadeCtrl.reset === "function") fadeCtrl.reset();
  }

  if (typeof window !== "undefined") {
    window._VillageHubInternal = {
      W, H, TILE, VIEW_W, VIEW_H, ROADS, DOCKS,
      HUB_NPCS, HUB_PROPS, CAPTAIN_NPC, ROUTE_BOARD, SPYGLASS,
      EXIT_TILES, NORTH_ARCH_TILES, BELVEDERE_MONUMENT_TILES, BEACON_TILES: BELVEDERE_MONUMENT_TILES,
      PLAZA_CENTER, PLAZA_RADIUS, LANTERNS, SIGNPOSTS,
      player, camera,
      get inside() { return inside; },
      get animTime() { return animTime; },
      get cameraReady() { return cameraReady; },
      set cameraReady(v) { cameraReady = v; },
      get nearExit() { return nearExit; },
      get nearNpc() { return nearNpc; },
      get nearProp() { return nearProp; },
      get nearCaptain() { return Boolean(nearNpc && nearNpc.id === "veteran"); },
      get nearbyDock() { return nearbyDock; },
      get dialogueOpen() { return Boolean(activeDialogue); },
      get atmosphere() { return atmosphere; },
      isLandTile, isPlazaTile, isNorthAvenueTile, isNorthYardTile, isBelvedereTile,
      getRoadAtEnclave, getRoadAtLane, getRoadAtGate,
      getDockAtShore: getRoadAtEnclave, getDockAtPier: getRoadAtLane,
      isDockUnlocked, isDockBossCleared, getFadeAlpha
    };
  }

  return {
    W, H, TILE, VIEW_W, VIEW_H, ROADS, DOCKS, HUB_NPCS, HUB_PROPS, ENTRY_SPAWN, EXIT_TILES,
    enter, exit, embark, openWorldChartModal,
    isActive: () => inside || isTransitioning(),
    isInside: () => inside,
    isTransitioning,
    isDialogueOpen: () => Boolean(activeDialogue),
    getCamera: () => camera,
    getPlayerWorldPos: () => ({ x: (player.x + 0.5) * TILE, y: (player.y + 0.5) * TILE }),
    walkable, bfs, computeAtmosphere,
    update, draw, drawTransitionOverlay,
    onTapTile, stepDir, triggerAction, triggerNpcAction, triggerExitAction,
    closeDialogue, onModalClosed, reset
  };
})();
