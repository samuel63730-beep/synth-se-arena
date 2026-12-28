/* ============================================================================
   QUARTIER OUEST DU VILLAGE — LES JARDINS DU BOURG (V8.0-v29)
   2e partie du village accessible depuis la sortie Ouest du Village Central :
   4 maisons résidentielles FDR, Grand Étang aux Nénuphars avec pont de bois,
   potager fleuri, puits ancien, arches de rosiers, cerisiers en fleurs et
   4 habitants vivants avec dialogues chaleureux.
   ============================================================================ */
window.VillageWest = (() => {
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

  const W = 28, H = 24;
  const ENTRY_SPAWN = { x: 25, y: 13, dir: "left" };
  const EXIT_TILES = [[27, 12], [27, 13]];
  const EAST_PASSAGE = [[25, 12], [25, 13], [26, 12], [26, 13]];

  // 4 Maisons d'habitants aux architectures variées (façades FDR dédiées dans village.png)
  const COTTAGES = [
    {
      id: "cottage_blue",
      name: "Maison de Barnabé",
      role: "Maître Jardinier",
      icon: "🌻",
      x: 4, y: 3, w: 5, h: 4,
      trim: "#93c5fd",
      doorNote: "Une odeur de terre fraîche, de lavande séchée et de tisane s'échappe de l'atelier de Barnabé. Il préfère sûrement papoter près de son potager !"
    },
    {
      id: "cottage_red",
      name: "Maison de Rosalie",
      role: "Fleuriste du Bourg",
      icon: "🌷",
      x: 19, y: 2, w: 6, h: 5,
      labelOffsetY: 6,
      trim: "#f9a8d4",
      doorNote: "Des bouquets de pivoines et de roses sauvages sèchent derrière les carreaux de Rosalie. Elle n'est jamais bien loin de ses massifs."
    },
    {
      id: "cottage_wood",
      name: "Atelier de Léon",
      role: "Menuisier & Ébéniste",
      icon: "🪵",
      x: 3, y: 16, w: 6, h: 4,
      labelOffsetY: 8,
      trim: "#fdba74",
      doorNote: "Des copeaux de cèdre et des plans de pontons s'empilent sur l'établi de Léon. La porte est entr'ouverte, mais le maître des lieux prend l'air au bord de l'étang."
    },
    {
      id: "cottage_green",
      name: "Herboristerie de Céleste",
      role: "Herboriste",
      icon: "🍃",
      x: 19, y: 15, w: 5, h: 5,
      labelOffsetY: 8,
      trim: "#86efac",
      doorNote: "Des bocaux d'onguents et de feuilles d'églantier scintillent à la fenêtre. Céleste cueille souvent des simples autour du jardin sud."
    }
  ];

  // Réseau d'allées dallées reliant l'entrée Est, les 4 maisons, le potager, l'étang et le belvédère
  const ROADS = [
    // Entrée Est depuis le Village Central -> promenade du Jardin
    { x0: 18, x1: 27, y0: 12, y1: 13 },
    // Promenade circulaire autour du Grand Étang (x=9..18, y=8..15)
    { x0: 9,  x1: 18, y0: 8,  y1: 9  },
    { x0: 9,  x1: 18, y0: 14, y1: 15 },
    { x0: 9,  x1: 10, y0: 8,  y1: 15 },
    { x0: 17, x1: 18, y0: 8,  y1: 15 },
    // Pont vertical central traversant l'étang (x=13..14, y=10..13)
    { x0: 13, x1: 14, y0: 10, y1: 13, isBridge: true },
    // Allée Nord vers Barnabé (6,7), Potager (11..16) et Rosalie (22,7)
    { x0: 6,  x1: 22, y0: 7,  y1: 7  },
    { x0: 13, x1: 14, y0: 6,  y1: 8  },
    // Allée Sud vers Léon (6,20) et Céleste (21,20)
    { x0: 6,  x1: 21, y0: 20, y1: 20 },
    { x0: 13, x1: 14, y0: 15, y1: 20 },
    { x0: 6,  x1: 6,  y0: 14, y1: 20 },
    // Belvédère fleuri Ouest (x=3..8, y=11..13)
    { x0: 3,  x1: 9,  y0: 12, y1: 13 },
    { x0: 3,  x1: 5,  y0: 10, y1: 13 }
  ];

  // Grand Étang des Nénuphars (x=11..16, y=10..13, coupé par le pont en x=13..14)
  const POND_RECT = { x0: 11, x1: 16, y0: 10, y1: 13 };
  const BRIDGE_RECT = { x0: 13, x1: 14, y0: 10, y1: 13 };
  const WATER_LILIES = [
    { x: 11, y: 10, kind: "water_lily_a", ox: 2, oy: 4 },
    { x: 12, y: 12, kind: "water_lily_b", ox: 6, oy: 6 },
    { x: 11, y: 13, kind: "water_lily_a", ox: 8, oy: 2 },
    { x: 15, y: 10, kind: "water_lily_b", ox: 4, oy: 5 },
    { x: 16, y: 11, kind: "water_lily_a", ox: 3, oy: 7 },
    { x: 15, y: 13, kind: "water_lily_b", ox: 7, oy: 3 }
  ];

  // Arches fleuries (non-bloquantes pour laisser passer dessous ou encadrer les allées)
  const ARCHES = [
    { cx: 14, y: 8,  label: null },
    { cx: 14, y: 15, label: null },
    { cx: 20, y: 11, label: null }
  ];

  // Puits ancien en pierre (1x1 collision)
  const WELL_POS = { x: 10, y: 6 };
  const SIGN_POS = { x: 25, y: 11 };

  // Carrés potagers & jardinières en bois (2 tuiles de large chacun)
  const GARDEN_PLOTS = [
    { x: 11, y: 4, kind: "garden_plot_a" },
    { x: 15, y: 4, kind: "garden_plot_b" },
    { x: 11, y: 5, kind: "garden_plot_b" },
    { x: 15, y: 5, kind: "garden_plot_a" },
    { x: 10, y: 17, kind: "garden_plot_b" },
    { x: 16, y: 17, kind: "garden_plot_a" }
  ];

  // Bancs panoramiques tournés vers l'étang et le belvédère
  const BENCHES = [
    { x: 11, y: 9,  variant: "h1" },
    { x: 16, y: 9,  variant: "h2" },
    { x: 11, y: 14, variant: "h2" },
    { x: 16, y: 14, variant: "h1" },
    { x: 3,  y: 11, variant: "v_r" }
  ];

  // Lanternes chaudes de promenade
  const LANTERNS = [
    { x: 24, y: 11, side: "left" },
    { x: 24, y: 14, side: "left" },
    { x: 12, y: 9,  side: "right" },
    { x: 15, y: 9,  side: "left" },
    { x: 12, y: 14, side: "right" },
    { x: 15, y: 14, side: "left" },
    { x: 8,  y: 8,  side: "right" },
    { x: 19, y: 14, side: "left" }
  ];

  // Arbres d'ornement variés (cerisiers en fleurs, arbres dorés & feuillus FDR)
  const GARDEN_TREES = [
    { x: 2,  y: 4,  kind: "garden_tree_blossom" },
    { x: 25, y: 4,  kind: "garden_tree_blossom" },
    { x: 2,  y: 9,  kind: "garden_tree_gold" },
    { x: 2,  y: 15, kind: "garden_tree_blossom" },
    { x: 25, y: 17, kind: "garden_tree_gold" },
    { x: 9,  y: 4,  kind: "garden_tree_blossom" },
    { x: 18, y: 4,  kind: "garden_tree_gold" },
    { x: 10, y: 18, kind: "garden_tree_blossom" },
    { x: 17, y: 18, kind: "garden_tree_blossom" },
    { x: 2,  y: 19, kind: "tree_fdr_a" },
    { x: 24, y: 19, kind: "tree_fdr_b" },
    { x: 24, y: 8,  kind: "garden_tree_blossom" },
    { x: 7,  y: 10, kind: "garden_tree_gold" },
    { x: 20, y: 10, kind: "tree_fdr_a" }
  ];

  // Haies & buissons fleuris
  const HEDGES = [
    { x: 3,  y: 6,  kind: "bush_pink" }, { x: 3,  y: 7,  kind: "bush" },
    { x: 25, y: 6,  kind: "bush_red" },  { x: 25, y: 7,  kind: "bush_pink" },
    { x: 8,  y: 10, kind: "bush_blue" }, { x: 8,  y: 14, kind: "bush_pink" },
    { x: 19, y: 8,  kind: "bush_pink" }, { x: 19, y: 9,  kind: "bush_red" },
    { x: 9,  y: 16, kind: "bush" },      { x: 18, y: 16, kind: "bush_blue" },
    { x: 3,  y: 14, kind: "bush_red" },  { x: 4,  y: 14, kind: "bush_pink" },
    { x: 22, y: 14, kind: "bush_blue" }, { x: 23, y: 14, kind: "bush" },
    { x: 12, y: 3,  kind: "bush_pink" }, { x: 15, y: 3,  kind: "bush_blue" }
  ];

  // Massifs fleuris praticables au sol (zéro collision)
  const FLOWERBEDS = [
    { x: 4,  y: 8,  kind: "flowerbed_p" }, { x: 5,  y: 8,  kind: "flowerbed_w" },
    { x: 7,  y: 8,  kind: "flowerbed_b" }, { x: 8,  y: 9,  kind: "flowerbed_p" },
    { x: 19, y: 7,  kind: "flowerbed_r" }, { x: 20, y: 8,  kind: "flowerbed_p" },
    { x: 22, y: 8,  kind: "flowerbed_w" }, { x: 23, y: 8,  kind: "flowerbed_r" },
    { x: 22, y: 9,  kind: "flowerbed_p" }, { x: 23, y: 9,  kind: "flowerbed_w" },
    { x: 22, y: 11, kind: "flowerbed_b" }, { x: 23, y: 11, kind: "flowerbed_p" },
    { x: 22, y: 14, kind: "flowerbed_w" }, { x: 20, y: 14, kind: "flowerbed_p" },
    { x: 4,  y: 10, kind: "flowerbed_p" }, { x: 5,  y: 10, kind: "flowerbed_w" },
    { x: 4,  y: 11, kind: "flowerbed_b" }, { x: 5,  y: 11, kind: "flowerbed_r" },
    { x: 7,  y: 14, kind: "flowerbed_w" }, { x: 8,  y: 15, kind: "flowerbed_p" },
    { x: 9,  y: 18, kind: "flowerbed_b" }, { x: 11, y: 19, kind: "flowerbed_w" },
    { x: 12, y: 19, kind: "flowerbed_p" }, { x: 15, y: 19, kind: "flowerbed_r" },
    { x: 16, y: 19, kind: "flowerbed_w" }, { x: 18, y: 19, kind: "flowerbed_b" },
    { x: 4,  y: 20, kind: "flowerbed_p" }, { x: 5,  y: 20, kind: "flowerbed_w" },
    { x: 22, y: 20, kind: "flowerbed_b" }, { x: 23, y: 20, kind: "flowerbed_p" },
    { x: 10, y: 3,  kind: "flowerbed_w" }, { x: 17, y: 3,  kind: "flowerbed_r" },
    { x: 13, y: 3,  kind: "flowerbed_p" }, { x: 14, y: 3,  kind: "flowerbed_w" },
    { x: 12, y: 6,  kind: "flowerbed_b" }, { x: 15, y: 6,  kind: "flowerbed_p" },
    { x: 11, y: 16, kind: "flowerbed_r" }, { x: 12, y: 16, kind: "flowerbed_w" },
    { x: 15, y: 16, kind: "flowerbed_p" }, { x: 16, y: 16, kind: "flowerbed_b" },
    { x: 25, y: 10, kind: "flowerbed_p" }, { x: 25, y: 14, kind: "flowerbed_w" }
  ];

  // Barrières basses décoratives de jardin
  const FENCES = [
    { x1: 10 * TILE + 2, y1: 3 * TILE + 18, x2: 12 * TILE + 26, tiles: [[10, 3]], sortY: 3 * TILE + 28 },
    { x1: 15 * TILE + 2, y1: 3 * TILE + 18, x2: 17 * TILE + 26, tiles: [[17, 3]], sortY: 3 * TILE + 28 }
  ];

  // 4 Habitants chaleureux des Jardins du Bourg
  const NPCS_INIT = [
    {
      id: "gardener_barnabe",
      charId: "npc_enclosure",
      name: "Barnabé",
      role: "Maître Jardinier",
      icon: "🌻",
      homeX: 12, homeY: 7, x: 12, y: 7, fx: 12, fy: 7,
      dir: "down", wanderRadius: 1, nextMoveAt: 2100,
      tunic: "#1d4ed8", trim: "#93c5fd", skin: "#f1c27d", hair: "#94a3b8", hat: "straw"
    },
    {
      id: "florist_rosalie",
      charId: "nurse",
      name: "Rosalie",
      role: "Fleuriste du Bourg",
      icon: "🌷",
      homeX: 20, homeY: 9, x: 20, y: 9, fx: 20, fy: 9,
      dir: "left", wanderRadius: 2, nextMoveAt: 2600,
      tunic: "#be185d", trim: "#f9a8d4", skin: "#fde0c2", hair: "#f472b6", hat: "flower"
    },
    {
      id: "carpenter_leon",
      charId: "blacksmith",
      name: "Léon",
      role: "Menuisier & Ébéniste",
      icon: "🪵",
      homeX: 8, homeY: 15, x: 8, y: 15, fx: 8, fy: 15,
      dir: "right", wanderRadius: 1, nextMoveAt: 2400,
      tunic: "#9a3412", trim: "#fdba74", skin: "#e0ac69", hair: "#475569", hat: "bandana"
    },
    {
      id: "herbalist_celeste",
      charId: "scholar",
      name: "Céleste",
      role: "Herboriste",
      icon: "🍃",
      homeX: 18, homeY: 15, x: 18, y: 15, fx: 18, fy: 15,
      dir: "up", wanderRadius: 2, nextMoveAt: 2900,
      tunic: "#047857", trim: "#86efac", skin: "#f5d0a9", hair: "#e2e8f0", hat: "hood"
    }
  ];

  const npcs = NPCS_INIT.map(n => ({ ...n }));
  const buildings = COTTAGES.map(c => ({
    ...c,
    door: { x: c.x + Math.floor(c.w / 2), y: c.y + c.h },
    doorTiles: [{ x: c.x + Math.floor(c.w / 2), y: c.y + c.h }]
  }));

  let inside = false, host = null, animTime = 0;
  let activeDialogue = null; // { kind, name, role, icon, tunic, trim, text, npcId? }
  let nearExit = false, nearbyNpc = null, nearbyCottage = null;
  let canAutoExit = false, cooldownUntil = 0;
  let pendingTalkNpcId = null, pendingCottageId = null;
  let tileCache = null, tileCacheAtlasReady = false;
  let ambientField = null, ambientW = 0, ambientH = 0, cameraReady = false;

  // Codes tuiles : 0 = herbe, 1 = herbe fleurie, 2 = arbre bordure, 3 = allée dallée / pont, 4 = étang
  const grid = Array.from({ length: H }, () => Array(W).fill(0));
  const blocked = Array.from({ length: H }, () => Array(W).fill(false));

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
  function escHtml(s) {
    if (host && typeof host.escHtml === "function") return host.escHtml(s);
    return String(s == null ? "" : s).replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[m]));
  }
  function tileHash(x, y) { return ((x * 73856093) ^ (y * 19349663)) >>> 0; }
  function isTransitioning() { return Boolean(fadeCtrl && typeof fadeCtrl.isActive === "function" && fadeCtrl.isActive()); }
  function getFadeAlpha() { return (fadeCtrl && typeof fadeCtrl.getAlpha === "function") ? fadeCtrl.getAlpha() : 0; }

  function isBridgeTile(x, y) {
    return x >= BRIDGE_RECT.x0 && x <= BRIDGE_RECT.x1 && y >= BRIDGE_RECT.y0 && y <= BRIDGE_RECT.y1;
  }
  function isPondTile(x, y) {
    return x >= POND_RECT.x0 && x <= POND_RECT.x1 && y >= POND_RECT.y0 && y <= POND_RECT.y1 && !isBridgeTile(x, y);
  }
  function isExitTile(x, y) { return EXIT_TILES.some(([ex, ey]) => ex === x && ey === y); }
  function isNearExit(px, py) { return EXIT_TILES.some(([ex, ey]) => Math.abs(px - ex) + Math.abs(py - ey) <= 1); }

  function buildMap() {
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const border = x < 2 || x >= W - 2 || y < 2 || y >= H - 2;
        if (border) {
          grid[y][x] = 2;
          blocked[y][x] = true;
        } else {
          grid[y][x] = (tileHash(x, y) % 5 === 0) ? 1 : 0;
          blocked[y][x] = false;
        }
      }
    }

    // Grand Étang des Nénuphars
    for (let y = POND_RECT.y0; y <= POND_RECT.y1; y++) {
      for (let x = POND_RECT.x0; x <= POND_RECT.x1; x++) {
        grid[y][x] = 4;
        blocked[y][x] = true;
      }
    }

    // Allées dallées & pont traversant
    ROADS.forEach(r => {
      for (let y = r.y0; y <= r.y1; y++) {
        for (let x = r.x0; x <= r.x1; x++) {
          if (y >= 0 && y < H && x >= 0 && x < W) {
            grid[y][x] = 3;
            blocked[y][x] = false;
          }
        }
      }
    });

    // Passage Est ouvert vers le Village Central
    [...EAST_PASSAGE, ...EXIT_TILES].forEach(([ex, ey]) => {
      grid[ey][ex] = 3;
      blocked[ey][ex] = false;
    });

    // Emprises des 4 maisons + seuils de porte praticables
    buildings.forEach(b => {
      for (let y = b.y; y < b.y + b.h; y++) {
        for (let x = b.x; x < b.x + b.w; x++) blocked[y][x] = true;
      }
      b.doorTiles.forEach(dt => {
        blocked[dt.y][dt.x] = false;
        grid[dt.y][dt.x] = 3;
      });
    });

    // Décors solides : arbres du jardin, puits, panneau, carrés potagers, bancs, haies, lanternes
    GARDEN_TREES.forEach(tr => {
      if (grid[tr.y][tr.x] !== 3 && grid[tr.y][tr.x] !== 4) blocked[tr.y][tr.x] = true;
    });
    blocked[WELL_POS.y][WELL_POS.x] = true;
    blocked[SIGN_POS.y][SIGN_POS.x] = true;
    GARDEN_PLOTS.forEach(gp => {
      blocked[gp.y][gp.x] = true;
      if (gp.x + 1 < W) blocked[gp.y][gp.x + 1] = true;
    });
    BENCHES.forEach(bn => { blocked[bn.y][bn.x] = true; });
    LANTERNS.forEach(l => { blocked[l.y][l.x] = true; });
    HEDGES.forEach(hg => {
      if (grid[hg.y][hg.x] !== 3 && grid[hg.y][hg.x] !== 4) blocked[hg.y][hg.x] = true;
    });
    FENCES.forEach(f => {
      (f.tiles || []).forEach(([fx, fy]) => { blocked[fy][fx] = true; });
    });

    // Sécurité : s'assurer que les ancrages PNJ, les portes et le spawn restent toujours libres
    npcs.forEach(n => { blocked[n.homeY][n.homeX] = false; });
    buildings.forEach(b => b.doorTiles.forEach(dt => { blocked[dt.y][dt.x] = false; }));
    blocked[ENTRY_SPAWN.y][ENTRY_SPAWN.x] = false;
  }

  function isNpcAt(x, y, excludeId) {
    return npcs.some(n => n.id !== excludeId && (n.x === x && n.y === y));
  }
  function getNpcAt(x, y) { return npcs.find(n => n.x === x && n.y === y) || null; }
  function walkable(x, y) {
    return x >= 0 && y >= 0 && x < W && y < H && !blocked[y][x] && !isNpcAt(x, y, null);
  }
  function walkableForNpc(x, y, npcId) {
    if (x < 2 || y < 2 || x >= W - 2 || y >= H - 2) return false;
    if (blocked[y][x] || isExitTile(x, y) || isBridgeTile(x, y)) return false;
    if (isNpcAt(x, y, npcId)) return false;
    if (Math.round(player.x) === x && Math.round(player.y) === y) return false;
    if (buildings.some(b => b.doorTiles.some(d => d.x === x && d.y === y))) return false;
    return true;
  }

  function bfs(sx, sy, tx, ty) {
    if (ME && typeof ME.findPathBFS === "function") {
      const safeWalkable = (x, y) => {
        if (!walkable(x, y)) return false;
        if ((x === tx && y === ty) || (x === sx && y === sy)) return true;
        return !isExitTile(x, y);
      };
      const safePath = ME.findPathBFS(sx, sy, tx, ty, safeWalkable, { maxNodes: 900 });
      if (safePath.length > 0 || (sx === tx && sy === ty)) return safePath;
      return ME.findPathBFS(sx, sy, tx, ty, walkable, { maxNodes: 900 });
    }
    return [];
  }

  function moveTo(tx, ty) {
    tx = Math.floor(tx); ty = Math.floor(ty);
    if (!walkable(tx, ty)) return false;
    const nodes = bfs(Math.round(player.x), Math.round(player.y), tx, ty);
    if (mover) mover.setPath(nodes);
    else player.path = nodes.slice();
    return nodes.length > 0;
  }

  function snapPose(x, y, dir) {
    if (mover && typeof mover.setPosition === "function") {
      mover.setPosition(x, y, dir || "left");
      if (typeof mover.clearPath === "function") mover.clearPath();
    } else {
      player.x = x; player.y = y; player.dir = dir || "left"; player.moving = false; player.path = [];
    }
    if (camera && typeof camera.snapTo === "function") camera.snapTo((x + 0.5) * TILE, (y + 0.5) * TILE);
    cameraReady = true;
  }

  function getAdjacentNpc(px, py) {
    return npcs.find(n => Math.abs(px - n.x) + Math.abs(py - n.y) === 1) || null;
  }
  function getNearbyCottage(px, py) {
    return buildings.find(b => b.doorTiles.some(d => Math.abs(px - d.x) + Math.abs(py - d.y) <= 1 && py >= b.y + b.h)) || null;
  }

  function buildNpcDialogue(npc) {
    const hasState = typeof state !== "undefined" && !!state;
    const cleared = (hasState && Array.isArray(state.clearedDojo)) ? state.clearedDojo.length : 0;
    const partyLen = (hasState && Array.isArray(state.party)) ? state.party.length : 0;
    let text = "";
    if (npc.id === "gardener_barnabe") {
      text = cleared >= 3
        ? "Mes semis poussent vite cette saison ! Tiens, en bêchant au nord du potager, ma pelle a encore heurté une vieille dalle gravée… On dirait que ce jardin est bien plus ancien que nos maisons."
        : "Bienvenue dans les Jardins du Bourg ! Ici, on laisse la frénésie de la place centrale derrière soi. J'entretiens le potager et l'étang aux nénuphars depuis trente printemps.";
    } else if (npc.id === "florist_rosalie") {
      text = partyLen >= 3
        ? "Tes créatures ont l'air en pleine forme ! Elles aiment beaucoup le parfum des cerisiers en fleurs par ici. N'hésite pas à faire le tour de l'étang au coucher du soleil, c'est superbe."
        : "Bonjour voyageur ! J'ai planté ces rosiers sous les arches pour accueillir ceux qui viennent du Village Central. Chaque saison, la brume du large apporte une rosée douce qui fait éclore nos fleurs.";
    } else if (npc.id === "carpenter_leon") {
      text = cleared >= 5
        ? "J'ai retapé le pont de l'étang et les volets de Rosalie cette semaine. Mon grand-père disait qu'autrefois les charpentiers d'ici construisaient bien plus grand que des pontons… de vrais navires !"
        : "Joli coin, pas vrai ? C'est moi qui ai assemblé le pont en bois au milieu de l'étang et les bancs du belvédère. Rien de tel que du bon chêne sec et un peu de patience.";
    } else {
      text = "Mes herbes aromatiques et mes simples approvisionnent directement l'Infirmerie de Maëlys et Clara. L'eau du puits ancien est si pure qu'elle donne un éclat rare aux plantes médicinales.";
    }
    return {
      kind: "npc",
      npcId: npc.id,
      name: npc.name,
      role: npc.role,
      icon: npc.icon,
      tunic: npc.tunic,
      trim: npc.trim,
      text
    };
  }

  function getDialogueBox() {
    if (!host || !host.root) return null;
    return host.root.querySelector("#village2d-dialogue");
  }
  function closeDialogue() {
    activeDialogue = null;
    const box = getDialogueBox();
    if (box) { box.style.display = "none"; box.innerHTML = ""; }
    updateActionButtons();
  }
  function renderDialogueUI() {
    const box = getDialogueBox();
    if (!box || !activeDialogue) return;
    const TPL = getVD().TEMPLATES || {};
    box.style.display = "block";
    box.innerHTML = typeof TPL.dialogueBox === "function"
      ? TPL.dialogueBox(activeDialogue, escHtml)
      : `<div style="background:#fff;padding:12px;border-radius:10px;color:#111"><b>${escHtml(activeDialogue.name)}</b><p>${escHtml(activeDialogue.text)}</p></div>`;
    const closeBtn = box.querySelector("#village2d-dialogue-close");
    if (closeBtn) closeBtn.addEventListener("click", closeDialogue);
  }

  function talkToNpc(npc) {
    if (!npc) return;
    const dx = Math.round(player.x) - npc.x, dy = Math.round(player.y) - npc.y;
    if (Math.abs(dx) >= Math.abs(dy)) npc.dir = dx < 0 ? "left" : "right";
    else npc.dir = dy < 0 ? "up" : "down";
    if (mover) mover.clearPath(); else player.path = [];
    player.moving = false;
    activeDialogue = buildNpcDialogue(npc);
    if (typeof playSFX === "function") playSFX("click");
    renderDialogueUI();
    updateActionButtons();
  }

  function handleCottageExit(exitB) {
    if (exitB && exitB.door) {
      snapPose(exitB.door.x, exitB.door.y, "down");
    }
    cooldownUntil = performance.now() + 900;
    pendingTalkNpcId = null;
    pendingCottageId = null;
    if (typeof playSFX === "function") playSFX("door");
    if (typeof window.setMusicState === "function") window.setMusicState("village");
    updateProximity(performance.now());
    updateActionButtons();
  }

  function openCottageInterior(b) {
    if (!b || !inside || isTransitioning()) return false;
    const VI = (typeof window !== "undefined" && window.VillageInteriors) ? window.VillageInteriors : null;
    if (VI && typeof VI.hasInterior === "function" && VI.hasInterior(b.id)) {
      closeDialogue();
      if (mover) mover.clearPath(); else player.path = [];
      player.moving = false;
      pendingTalkNpcId = null;
      pendingCottageId = null;
      cooldownUntil = performance.now() + 1000;
      const entered = VI.enter(b, {
        root: host && host.root,
        escHtml,
        exitLabel: "Sortir vers les Jardins",
        onExitComplete: handleCottageExit
      });
      if (entered) {
        if (typeof playSFX === "function") playSFX("door");
        if (typeof window.setMusicState === "function") window.setMusicState("interior");
        return true;
      }
    }
    knockCottage(b);
    return false;
  }

  function knockCottage(b) {
    if (!b) return;
    if (mover) mover.clearPath(); else player.path = [];
    player.moving = false;
    activeDialogue = {
      kind: "cottage",
      name: b.name,
      role: b.role,
      icon: b.icon,
      tunic: "#334155",
      trim: b.trim || "#fde68a",
      text: b.doorNote
    };
    if (typeof playSFX === "function") playSFX("click");
    renderDialogueUI();
    updateActionButtons();
  }

  function updateActionButtons() {
    if (!host || !host.root) return;
    const TPL = getVD().TEMPLATES || {};
    const questBtn = host.root.querySelector("#village2d-quest-action");
    const npcBtn = host.root.querySelector("#village2d-npc-action");
    const doorBtn = host.root.querySelector("#village2d-door-action");
    if (questBtn) questBtn.style.display = "none";
    if (npcBtn) {
      if (inside && nearbyNpc && !activeDialogue) {
        npcBtn.style.display = "flex";
        npcBtn.innerHTML = typeof TPL.npcActionButton === "function"
          ? TPL.npcActionButton(nearbyNpc.name, false, escHtml)
          : `<span>💬 Parler : <b>${escHtml(nearbyNpc.name)}</b></span>`;
      } else {
        npcBtn.style.display = "none";
      }
    }
    if (doorBtn) {
      if (inside && nearExit && !activeDialogue) {
        doorBtn.style.display = "flex";
        doorBtn.innerHTML = typeof TPL.doorActionButton === "function"
          ? TPL.doorActionButton("Retour au Village Central", escHtml)
          : `<span>🚪 Retour : <b>Village Central</b></span>`;
      } else if (inside && nearbyCottage && !activeDialogue) {
        doorBtn.style.display = "flex";
        doorBtn.innerHTML = typeof TPL.doorActionButton === "function"
          ? TPL.doorActionButton(`Entrer : ${nearbyCottage.name}`, escHtml)
          : `<span>🚪 Entrer : <b>${escHtml(nearbyCottage.name)}</b></span>`;
      } else {
        doorBtn.style.display = "none";
      }
    }
  }

  function applyEnterMidpoint(hostCallbacks) {
    host = hostCallbacks || null;
    inside = true;
    activeDialogue = null;
    pendingTalkNpcId = null;
    pendingCottageId = null;
    canAutoExit = false;
    cooldownUntil = performance.now() + 700;
    snapPose(ENTRY_SPAWN.x, ENTRY_SPAWN.y, ENTRY_SPAWN.dir);
    const ta = getTA();
    if (ta && typeof ta.loadSheet === "function") {
      ta.loadSheet("village").then(r => { if (r && r.ok) { tileCache = null; tileCacheAtlasReady = false; } });
      ta.loadSheet("characters").then(() => {});
    }
    if (typeof window.setMusicState === "function") window.setMusicState("village");
    if (typeof window !== "undefined" && window.PauseMenu && typeof window.PauseMenu.showZoneBanner === "function") {
      window.PauseMenu.showZoneBanner("Les Jardins du Bourg", "🌸");
    }
    updateProximity(performance.now());
    updateActionButtons();
  }

  function applyExitMidpoint() {
    const exitHost = host;
    inside = false;
    activeDialogue = null;
    nearExit = false; nearbyNpc = null; nearbyCottage = null;
    pendingTalkNpcId = null; pendingCottageId = null;
    if (exitHost && typeof exitHost.onExitComplete === "function") exitHost.onExitComplete();
    host = null;
  }

  function enter(hostCallbacks) {
    if (inside || isTransitioning()) return false;
    if (fadeCtrl) fadeCtrl.trigger(() => applyEnterMidpoint(hostCallbacks));
    else applyEnterMidpoint(hostCallbacks);
    return true;
  }

  function exit() {
    if (!inside || isTransitioning()) return false;
    closeDialogue();
    if (mover) mover.clearPath(); else player.path = [];
    player.moving = false; pendingTalkNpcId = null; pendingCottageId = null;
    if (typeof playSFX === "function") playSFX("door");
    if (fadeCtrl) fadeCtrl.trigger(applyExitMidpoint);
    else applyExitMidpoint();
    return true;
  }

  function onModalClosed() {
    cooldownUntil = Math.max(cooldownUntil, performance.now() + 700);
    updateActionButtons();
  }

  function updateNpcs(ts, dt) {
    const dirs = [[0, 1, "down"], [0, -1, "up"], [-1, 0, "left"], [1, 0, "right"]];
    for (let i = 0; i < npcs.length; i++) {
      const n = npcs[i];
      n.fx += (n.x - n.fx) * Math.min(1, dt * 8);
      n.fy += (n.y - n.fy) * Math.min(1, dt * 8);
      if (activeDialogue && activeDialogue.npcId === n.id) continue;
      if (n.wanderRadius > 0 && ts >= n.nextMoveAt) {
        n.nextMoveAt = ts + 2200 + Math.floor(Math.random() * 2400);
        const cand = dirs.filter(([dx, dy]) => {
          const nx = n.x + dx, ny = n.y + dy;
          return Math.abs(nx - n.homeX) + Math.abs(ny - n.homeY) <= n.wanderRadius && walkableForNpc(nx, ny, n.id);
        });
        if (cand.length > 0 && Math.random() < 0.72) {
          const [dx, dy, dName] = cand[Math.floor(Math.random() * cand.length)];
          n.x += dx; n.y += dy; n.dir = dName;
        }
      }
    }
  }

  function updateProximity(ts) {
    if (!inside) return;
    const px = Math.round(player.x), py = Math.round(player.y);
    const onExit = isExitTile(px, py);
    if (!onExit) canAutoExit = true;

    const nExit = isNearExit(px, py);
    const nNpc = getAdjacentNpc(px, py);
    const nCot = getNearbyCottage(px, py);
    const npcChanged = (nNpc && !nearbyNpc) || (!nNpc && nearbyNpc) || (nNpc && nearbyNpc && nNpc.id !== nearbyNpc.id);
    const cotChanged = (nCot && !nearbyCottage) || (!nCot && nearbyCottage) || (nCot && nearbyCottage && nCot.id !== nearbyCottage.id);
    if (nExit !== nearExit || npcChanged || cotChanged) {
      nearExit = nExit; nearbyNpc = nNpc; nearbyCottage = nCot;
      updateActionButtons();
    }

    if (activeDialogue && activeDialogue.kind === "npc") {
      const dlgNpc = npcs.find(n => n.id === activeDialogue.npcId);
      if (!dlgNpc || Math.abs(px - dlgNpc.x) + Math.abs(py - dlgNpc.y) > 1) closeDialogue();
    }

    const pathDone = !player.path || player.path.length === 0;
    if (pendingTalkNpcId && pathDone) {
      const target = npcs.find(n => n.id === pendingTalkNpcId);
      pendingTalkNpcId = null;
      if (target && Math.abs(px - target.x) + Math.abs(py - target.y) === 1) { talkToNpc(target); return; }
    }
    if (pendingCottageId && pathDone) {
      const b = buildings.find(c => c.id === pendingCottageId);
      pendingCottageId = null;
      if (b && getNearbyCottage(px, py) && getNearbyCottage(px, py).id === b.id) { openCottageInterior(b); return; }
    }

    const nowMs = (typeof performance !== "undefined" && typeof performance.now === "function") ? performance.now() : ts;
    if (nowMs < cooldownUntil || activeDialogue) return;

    if (onExit && canAutoExit) {
      if (!player.moving || Math.hypot(player.x - px, player.y - py) < 0.42) { exit(); return; }
    }
  }

  function update(ts, dt, inputVec) {
    animTime = ts;
    if (fadeCtrl && typeof fadeCtrl.update === "function") fadeCtrl.update(dt);
    if (!inside) return;
    if (ambientField) ambientField.update(dt);
    updateNpcs(ts, dt);
    const vec = inputVec || { dx: 0, dy: 0, mag: 0 };
    if (vec.mag > 0) { pendingTalkNpcId = null; pendingCottageId = null; }
    if (!isTransitioning() && !activeDialogue && mover) {
      mover.update(vec, dt, walkable, { speed: MOVE_SPEED, radius: PLAYER_RADIUS, cornerSlideAssist: CORNER_SLIDE });
      if (vec.mag > 0.35 && vec.dy < -0.55) {
        const nowMs = (typeof performance !== "undefined" && typeof performance.now === "function") ? performance.now() : ts;
        if (nowMs >= cooldownUntil) {
          const dpx = Math.round(player.x), dpy = Math.round(player.y);
          const doorBld = buildings.find(b => b.door.x === dpx && b.door.y === dpy);
          if (doorBld && Math.hypot(player.x - dpx, player.y - dpy) < 0.45) {
            if (openCottageInterior(doorBld)) return;
          }
        }
      }
    } else if (activeDialogue) {
      player.moving = false;
    }
    updateProximity(ts);
  }

  function drawAtlas(g, key, dx, dy, dw, dh) {
    return (MR && typeof MR.drawAtlasSprite === "function") ? MR.drawAtlasSprite(g, key, dx, dy, dw, dh) : false;
  }

  function makeTile(drawFn) {
    const c = document.createElement("canvas");
    c.width = TILE; c.height = TILE;
    const g = c.getContext("2d");
    g.imageSmoothingEnabled = false;
    drawFn(g);
    return c;
  }

  function ensureTileCache() {
    const ta = getTA();
    const ready = Boolean(ta && typeof ta.has === "function" && ta.has("village.grass") && ta.has("village.garden_bridge_v"));
    if (tileCache && tileCacheAtlasReady === ready) return;
    tileCacheAtlasReady = ready;

    const grass = [0, 1, 2].map(v => makeTile(g => {
      if (ready && drawAtlas(g, "village.grass", 0, 0, TILE, TILE)) {
        if (v === 1) { g.fillStyle = "rgba(180,235,140,.08)"; g.fillRect(0, 0, TILE, TILE); }
        else if (v === 2) { g.fillStyle = "rgba(38,76,49,.07)"; g.fillRect(0, 0, TILE, TILE); }
        return;
      }
      g.fillStyle = v === 1 ? "#8ec02c" : "#84b629";
      g.fillRect(0, 0, TILE, TILE);
    }));

    const grassFlower = makeTile(g => {
      if (ready && drawAtlas(g, "village.grass_flower", 0, 0, TILE, TILE)) return;
      g.drawImage(grass[0], 0, 0);
      g.fillStyle = "#fef08a"; g.fillRect(8, 10, 3, 3);
      g.fillStyle = "#f472b6"; g.fillRect(20, 20, 3, 3);
    });

    const plaza = makeTile(g => {
      if (ready && drawAtlas(g, "village.plaza", 0, 0, TILE, TILE)) return;
      g.fillStyle = "#ddd4be"; g.fillRect(0, 0, TILE, TILE);
      g.strokeStyle = "#b8ab92"; g.strokeRect(1, 1, TILE - 2, TILE - 2);
    });

    const bridgeV = makeTile(g => {
      if (ready && drawAtlas(g, "village.garden_bridge_v", 0, 0, TILE, TILE)) return;
      g.fillStyle = "#9a6332"; g.fillRect(0, 0, TILE, TILE);
      g.fillStyle = "#c2864b";
      for (let y = 2; y < TILE; y += 8) g.fillRect(4, y, TILE - 8, 5);
    });

    const water = [0, 1, 2].map(f => makeTile(g => {
      if (ready && drawAtlas(g, "village.water", 0, 0, TILE, TILE)) {
        g.fillStyle = "rgba(186,238,255,.22)";
        g.fillRect(((f * 9 + 4) % 24), 7, 7, 2);
        g.fillRect(((f * 7 + 14) % 22), 20, 8, 2);
        return;
      }
      g.fillStyle = "#2b93b8"; g.fillRect(0, 0, TILE, TILE);
      g.fillStyle = "#7dd3fc"; g.fillRect(4 + f * 6, 10, 8, 2);
    }));

    const treeBorder = makeTile(g => {
      g.drawImage(grass[0], 0, 0);
      if (ready && drawAtlas(g, "village.tree_fdr_a", 0, -14, TILE, 46)) return;
      g.fillStyle = "#2d6a3e"; g.beginPath(); g.arc(16, 14, 13, 0, Math.PI * 2); g.fill();
    });

    const lanternGlow = (() => {
      const c = document.createElement("canvas");
      c.width = 56; c.height = 56;
      const g = c.getContext("2d");
      const rg = g.createRadialGradient(28, 28, 3, 28, 28, 28);
      rg.addColorStop(0, "rgba(255,226,138,.65)");
      rg.addColorStop(0.45, "rgba(251,191,36,.24)");
      rg.addColorStop(1, "rgba(251,191,36,0)");
      g.fillStyle = rg; g.fillRect(0, 0, 56, 56);
      return c;
    })();

    tileCache = { grass, grassFlower, plaza, bridgeV, water, treeBorder, lanternGlow };
  }

  function traceRoundedPill(g, x, y, w, h, r) {
    const rad = Math.min(r, w * 0.5, h * 0.5);
    g.beginPath();
    g.moveTo(x + rad, y);
    g.lineTo(x + w - rad, y);
    g.quadraticCurveTo(x + w, y, x + w, y + rad);
    g.lineTo(x + w, y + h - rad);
    g.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    g.lineTo(x + rad, y + h);
    g.quadraticCurveTo(x, y + h, x, y + h - rad);
    g.lineTo(x, y + rad);
    g.quadraticCurveTo(x, y, x + rad, y);
    g.closePath();
  }

  function resolveCharKey(charId, dir, moving, animMs) {
    const ta = getTA();
    if (!ta || typeof ta.getCharKey !== "function") return null;
    const frame = moving ? [0, 1, 2, 1][Math.floor(animMs / 150) % 4] : 1;
    const key = ta.getCharKey(charId, dir || "down", frame);
    return ta.has(key) ? key : null;
  }

  function drawPondBanks(g, x, y, px, py) {
    const edgeCol = "#6f9c3d", rimCol = "#483f3b", foamCol = "rgba(224,242,254,.45)";
    const isW = (cx, cy) => cx >= 0 && cy >= 0 && cx < W && cy < H && (grid[cy][cx] === 4 || isBridgeTile(cx, cy));
    if (!isW(x, y - 1)) {
      g.fillStyle = edgeCol; g.fillRect(px, py, TILE, 5);
      g.fillStyle = rimCol; g.fillRect(px, py + 4, TILE, 1);
      g.fillStyle = foamCol; g.fillRect(px + 2, py + 6, TILE - 4, 2);
    }
    if (!isW(x, y + 1)) {
      g.fillStyle = edgeCol; g.fillRect(px, py + TILE - 4, TILE, 4);
      g.fillStyle = rimCol; g.fillRect(px, py + TILE - 5, TILE, 1);
    }
    if (!isW(x - 1, y)) {
      g.fillStyle = edgeCol; g.fillRect(px, py, 5, TILE);
      g.fillStyle = rimCol; g.fillRect(px + 4, py, 1, TILE);
    }
    if (!isW(x + 1, y)) {
      g.fillStyle = edgeCol; g.fillRect(px + TILE - 5, py, 5, TILE);
      g.fillStyle = rimCol; g.fillRect(px + TILE - 6, py, 1, TILE);
    }
  }

  function drawCottage(g, b) {
    const px = b.x * TILE, py = b.y * TILE, pw = b.w * TILE, ph = b.h * TILE;
    const mx = Math.round(px + pw * 0.5);
    g.save();
    traceRoundedPill(g, px + 6, py + ph - 5, pw - 10, 9, 4);
    g.fillStyle = "rgba(28,22,16,.28)";
    g.fill();
    g.restore();

    const key = `village.building.${b.id}`;
    if (!drawAtlas(g, key, px, py, pw, ph)) {
      g.fillStyle = "#b45309"; g.fillRect(px + 4, py + 6, pw - 8, ph * 0.5);
      g.fillStyle = "#f5ecda"; g.fillRect(px + 6, py + ph * 0.5, pw - 12, ph * 0.5 - 2);
    }

    // Plaque de nom discrète style Village Central
    const label = `${b.icon} ${b.name}`;
    g.save();
    g.font = "800 9px sans-serif";
    const tw = Math.ceil(g.measureText(label).width) + 12;
    const ly = py + (typeof b.labelOffsetY === "number" ? b.labelOffsetY : 10);
    traceRoundedPill(g, Math.round(mx - tw * 0.5), ly - 7, tw, 14, 6);
    g.fillStyle = "rgba(15,23,42,.80)";
    g.fill();
    g.strokeStyle = b.trim || "#fde68a";
    g.lineWidth = 1;
    g.stroke();
    g.fillStyle = "#f8fafc";
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(label, mx, ly + 0.5);
    g.restore();
  }

  function drawDoorMat(g, b) {
    const d = b.door;
    const dx = d.x * TILE, dy = d.y * TILE;
    g.fillStyle = "rgba(180,120,64,.42)";
    g.fillRect(dx + 5, dy + 2, TILE - 10, 8);
    g.strokeStyle = "rgba(253,230,138,.55)";
    g.lineWidth = 1;
    g.strokeRect(dx + 5.5, dy + 2.5, TILE - 11, 7);
  }

  function drawExitMat(g) {
    const rx = 27 * TILE, ry = 12 * TILE, rh = 2 * TILE;
    g.fillStyle = "rgba(253,224,71,.18)";
    g.fillRect(rx + 4, ry + 4, TILE - 6, rh - 8);
    const pillW = 72, pillH = 14;
    const px = 27 * TILE - pillW + 24 + Math.round(Math.sin(animTime / 260) * 1.1);
    const py = ry + rh * 0.5 - 7;
    g.save();
    traceRoundedPill(g, px, py, pillW, pillH, 6);
    g.fillStyle = "rgba(20,28,40,.86)";
    g.fill();
    g.strokeStyle = "#fde68a";
    g.lineWidth = 1.1;
    g.stroke();
    g.fillStyle = "#fef3c7"; g.font = "800 9px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("VILLAGE ►", px + pillW * 0.5, py + pillH * 0.5 + 0.5);
    g.restore();
  }

  function drawHero(g) {
    const px = player.x * TILE, py = player.y * TILE;
    if (MR && typeof MR.drawShadow === "function") MR.drawShadow(g, px + 16, py + 28, 9, 4, 0.34);
    const bob = player.moving ? Math.abs(Math.sin(animTime / 110)) * 2 : 0;
    const key = resolveCharKey("hero", player.dir, player.moving, animTime);
    if (key && drawAtlas(g, key, Math.round(px - 2), Math.round(py - 10 - bob), 36, 40)) return;
    g.fillStyle = "#38bdf8"; g.fillRect(px + 8, py + 8 - bob, 16, 18);
  }

  function drawNpcSprite(g, n, dist) {
    const px = n.fx * TILE, py = n.fy * TILE;
    if (MR && typeof MR.drawShadow === "function") MR.drawShadow(g, px + 16, py + 28, 9, 4, 0.32);
    const moving = Math.hypot(n.x - n.fx, n.y - n.fy) > 0.06;
    const bob = moving ? Math.abs(Math.sin(animTime / 120)) * 1.5 : 0;
    const key = resolveCharKey(n.charId || "scholar", n.dir, moving, animTime);
    if (!key || !drawAtlas(g, key, Math.round(px - 2), Math.round(py - 10 - bob), 36, 40)) {
      g.fillStyle = n.tunic || "#047857"; g.fillRect(px + 8, py + 8 - bob, 16, 18);
    }
    if (dist <= 3) {
      g.save();
      g.font = "800 8.5px sans-serif";
      const label = `${n.icon} ${n.name}`;
      const tw = Math.ceil(g.measureText(label).width) + 10;
      const cx = Math.round(px + 16), ly = Math.round(py - 12);
      traceRoundedPill(g, Math.round(cx - tw * 0.5), ly - 6, tw, 13, 5);
      g.fillStyle = "rgba(15,23,42,.80)";
      g.fill();
      g.strokeStyle = n.trim || "#fde68a";
      g.lineWidth = 1;
      g.stroke();
      g.fillStyle = "#f8fafc"; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText(label, cx, ly + 0.5);
      g.restore();
    }
  }

  function draw(ctx, canvas, dt, anim) {
    if (!ctx || !inside) return;
    const vp = (canvas && MR && typeof MR.prepareCanvas === "function")
      ? MR.prepareCanvas(canvas, { logicalW: VIEW_W, logicalH: VIEW_H })
      : (canvas && ME && ME.Viewport ? ME.Viewport.setupCanvas(canvas, { logicalW: VIEW_W, logicalH: VIEW_H }) : null);
    if (vp && vp.ctx) ctx = vp.ctx;
    ctx.imageSmoothingEnabled = false;
    animTime = anim || animTime;
    ensureTileCache();

    const vw = (vp && vp.logicalW) || VIEW_W;
    const vh = (vp && vp.logicalH) || VIEW_H;
    const sizeChanged = camera.viewW !== vw || camera.viewH !== vh;
    camera.viewW = vw; camera.viewH = vh;
    if (sizeChanged && typeof camera.setBounds === "function") camera.setBounds(W, H, TILE);

    const targetX = (player.x + 0.5) * TILE, targetY = (player.y + 0.5) * TILE;
    if (!cameraReady || sizeChanged) {
      if (camera && typeof camera.snapTo === "function") camera.snapTo(targetX, targetY);
      cameraReady = true;
    } else if (camera && typeof camera.follow === "function") {
      camera.follow(targetX, targetY, dt || 0.016, false);
    }
    const off = (camera && typeof camera.getRenderOffset === "function")
      ? camera.getRenderOffset()
      : { x: Math.round(camera.x || 0), y: Math.round(camera.y || 0) };
    const camX = off.x, camY = off.y;

    if ((!ambientField || ambientW !== vw || ambientH !== vh) && MR && typeof MR.createAmbientField === "function") {
      ambientW = vw; ambientH = vh;
      ambientField = MR.createAmbientField({ preset: "village", viewW: vw, viewH: vh, count: 18 });
    }

    const x0 = Math.max(0, Math.floor(camX / TILE) - 1);
    const x1 = Math.min(W - 1, Math.ceil((camX + vw) / TILE) + 1);
    const y0 = Math.max(0, Math.floor(camY / TILE) - 1);
    const y1 = Math.min(H - 1, Math.ceil((camY + vh) / TILE) + 1);
    const waterFrame = Math.floor(animTime / 420) % 3;

    ctx.save();
    ctx.fillStyle = "#264c31";
    ctx.fillRect(0, 0, vw, vh);
    ctx.translate(-camX, -camY);

    // Couche 1 : Sol (herbe, herbe fleurie, dalles, pont, eau)
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const t = grid[y][x], px = x * TILE, py = y * TILE;
        if (t === 4) {
          ctx.drawImage(tileCache.water[waterFrame], px, py);
        } else if (t === 3) {
          if (isBridgeTile(x, y)) {
            ctx.drawImage(tileCache.water[waterFrame], px, py);
            ctx.drawImage(tileCache.bridgeV, px, py);
          } else {
            ctx.drawImage(tileCache.plaza, px, py);
          }
        } else if (t === 1) {
          ctx.drawImage(tileCache.grassFlower, px, py);
        } else {
          ctx.drawImage(tileCache.grass[tileHash(x, y) % 3], px, py);
        }
      }
    }

    // Couche 2 : Berges de l'étang, nénuphars, massifs fleuris, paillassons, seuils
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (grid[y][x] === 4) drawPondBanks(ctx, x, y, x * TILE, y * TILE);
      }
    }
    WATER_LILIES.forEach((wl, idx) => {
      const bob = Math.sin(animTime / 520 + idx * 1.3) * 1.4;
      drawAtlas(ctx, `village.${wl.kind}`, wl.x * TILE + wl.ox, Math.round(wl.y * TILE + wl.oy + bob), 22, 22);
    });
    FLOWERBEDS.forEach(fb => {
      drawAtlas(ctx, `village.${fb.kind}`, fb.x * TILE + 2, fb.y * TILE + 2, 28, 28);
    });
    buildings.forEach(b => drawDoorMat(ctx, b));
    drawExitMat(ctx);

    // Couche 3 : Y-Sort (maisons, arbres, puits, carrés potagers, arches, bancs, lanternes, haies, PNJ, héros)
    const pxInt = Math.round(player.x), pyInt = Math.round(player.y);
    const items = [];

    buildings.forEach(b => items.push({ y: (b.y + b.h) * TILE - 2, draw: () => drawCottage(ctx, b) }));

    // Bordure boisée
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (grid[y][x] !== 2) continue;
        const tx = x * TILE, ty = y * TILE;
        items.push({
          y: (y + 1) * TILE - 3,
          draw: () => {
            const key = (tileHash(x, y) % 7 === 0) ? "village.garden_tree_blossom" : ((tileHash(x, y) % 2 === 0) ? "village.tree_fdr_a" : "village.tree_fdr_b");
            if (!drawAtlas(ctx, key, tx - 6, ty - 28, 44, 62)) ctx.drawImage(tileCache.treeBorder, tx, ty);
          }
        });
      }
    }

    // Arbres paysagers du jardin
    GARDEN_TREES.forEach(tr => {
      items.push({
        y: (tr.y + 1) * TILE - 2,
        draw: () => {
          if (MR && typeof MR.drawShadow === "function") MR.drawShadow(ctx, tr.x * TILE + 16, tr.y * TILE + 27, 14, 5, 0.28);
          drawAtlas(ctx, `village.${tr.kind}`, tr.x * TILE - 8, tr.y * TILE - 34, 48, 66);
        }
      });
    });

    // Puits ancien
    items.push({
      y: (WELL_POS.y + 1) * TILE - 1,
      draw: () => {
        if (MR && typeof MR.drawShadow === "function") MR.drawShadow(ctx, WELL_POS.x * TILE + 16, WELL_POS.y * TILE + 28, 13, 5, 0.30);
        drawAtlas(ctx, "village.garden_well", WELL_POS.x * TILE - 4, WELL_POS.y * TILE - 24, 40, 56);
      }
    });

    // Panneau d'entrée Est
    items.push({
      y: (SIGN_POS.y + 1) * TILE - 2,
      draw: () => {
        if (MR && typeof MR.drawShadow === "function") MR.drawShadow(ctx, SIGN_POS.x * TILE + 16, SIGN_POS.y * TILE + 28, 8, 4, 0.26);
        drawAtlas(ctx, "village.garden_sign", SIGN_POS.x * TILE + 2, SIGN_POS.y * TILE + 2, 28, 28);
      }
    });

    // Carrés potagers
    GARDEN_PLOTS.forEach(gp => {
      items.push({
        y: (gp.y + 1) * TILE - 4,
        draw: () => drawAtlas(ctx, `village.${gp.kind}`, gp.x * TILE + 2, gp.y * TILE + 4, 60, 28)
      });
    });

    // Arches fleuries (dessinées au-dessus du joueur quand il passe juste dessous)
    ARCHES.forEach(ar => {
      items.push({
        y: (ar.y + 1) * TILE + 2,
        draw: () => drawAtlas(ctx, "village.garden_arch", ar.cx * TILE - 44, ar.y * TILE - 28, 88, 58)
      });
    });

    // Bancs
    BENCHES.forEach(bn => {
      const px = bn.x * TILE, py = bn.y * TILE;
      items.push({
        y: (bn.y + 1) * TILE - 4,
        draw: () => {
          const isV = bn.variant === "v_r" || bn.variant === "v_l";
          const key = bn.variant === "h2" ? "village.bench_h2" : (bn.variant === "v_r" ? "village.bench_v_r" : (bn.variant === "v_l" ? "village.bench_v_l" : "village.bench_h"));
          if (isV) drawAtlas(ctx, key, px + 6, py - 6, 20, 38);
          else drawAtlas(ctx, key, px - 4, py + 6, 40, 22);
        }
      });
    });

    // Haies fleuries
    HEDGES.forEach(hg => {
      items.push({
        y: (hg.y + 1) * TILE - 3,
        draw: () => drawAtlas(ctx, `village.${hg.kind}`, hg.x * TILE + 1, hg.y * TILE, 30, 30)
      });
    });

    // Lanternes
    LANTERNS.forEach(l => {
      const px = l.x * TILE, py = l.y * TILE;
      items.push({
        y: py + 26,
        draw: () => {
          if (MR && typeof MR.drawShadow === "function") MR.drawShadow(ctx, px + 16, py + 28, 8, 4, 0.28);
          drawAtlas(ctx, l.side === "left" ? "village.lantern_l" : "village.lantern_r", px - 6, py - 14, 44, 44);
        }
      });
    });

    // Barrières basses
    FENCES.forEach(f => {
      items.push({
        y: f.sortY,
        draw: () => {
          ctx.fillStyle = "#483f3b"; ctx.fillRect(f.x1, f.y1 + 2, f.x2 - f.x1, 4); ctx.fillRect(f.x1, f.y1 + 8, f.x2 - f.x1, 4);
          ctx.fillStyle = "#ae7d1c"; ctx.fillRect(f.x1 + 1, f.y1 + 3, f.x2 - f.x1 - 2, 2); ctx.fillRect(f.x1 + 1, f.y1 + 9, f.x2 - f.x1 - 2, 2);
        }
      });
    });

    // PNJ & Héros
    npcs.forEach(n => {
      const d = Math.abs(pxInt - n.x) + Math.abs(pyInt - n.y);
      items.push({ y: (n.fy + 0.5) * TILE + 10, draw: () => drawNpcSprite(ctx, n, d) });
    });
    items.push({ y: (player.y + 0.5) * TILE + 10, draw: () => drawHero(ctx) });

    items.sort((a, b) => a.y - b.y);
    for (let i = 0; i < items.length; i++) items[i].draw();

    // Couche 4 : Halos lumineux des lanternes
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    if (tileCache && tileCache.lanternGlow) {
      LANTERNS.forEach((l, idx) => {
        const gx = l.x * TILE + (l.side === "left" ? -18 : -2);
        const gy = l.y * TILE - 22;
        ctx.globalAlpha = 0.34 + 0.08 * Math.sin(animTime / 200 + idx);
        ctx.drawImage(tileCache.lanternGlow, Math.round(gx), Math.round(gy));
      });
    }
    ctx.restore();

    // Couche 5 : Particules ambiantes, vignettage & bandeau de zone
    ctx.restore();

    if (ambientField && typeof ambientField.draw === "function") ambientField.draw(ctx, animTime / 1000);
    if (MR && typeof MR.drawVignette === "function") {
      MR.drawVignette(ctx, vw, vh, { innerRatio: 0.46, midAlpha: 0.06, outerAlpha: 0.20 });
    }
    const isFs = Boolean(MR && typeof MR.isRpgFullscreenMode === "function" && MR.isRpgFullscreenMode());
    if (MR && typeof MR.drawZoneHeaderPlate === "function") {
      MR.drawZoneHeaderPlate(ctx, "🌸 Les Jardins du Bourg", { viewW: vw, maxWidth: 230, accent: "#f472b6", noDigits: isFs });
    }
    drawTransitionOverlay(ctx, vw, vh);
  }

  function drawTransitionOverlay(ctx, vw, vh) {
    const alpha = getFadeAlpha();
    if (alpha <= 0.001) return;
    const curW = vw || (camera && camera.viewW) || VIEW_W;
    const curH = vh || (camera && camera.viewH) || VIEW_H;
    if (MR && typeof MR.drawFadeOverlay === "function") {
      MR.drawFadeOverlay(ctx, alpha, curW, curH);
      return;
    }
    ctx.save(); ctx.fillStyle = `rgba(10,14,24,${alpha.toFixed(3)})`; ctx.fillRect(0, 0, curW, curH); ctx.restore();
  }

  function onTapTile(tx, ty) {
    if (!inside || isTransitioning()) return;
    if (activeDialogue) closeDialogue();

    const px = Math.round(player.x), py = Math.round(player.y);
    // Tap sur un habitant
    const tappedNpc = getNpcAt(tx, ty);
    if (tappedNpc) {
      if (Math.abs(px - tappedNpc.x) + Math.abs(py - tappedNpc.y) === 1) { talkToNpc(tappedNpc); return; }
      const adj = [[tappedNpc.x, tappedNpc.y + 1], [tappedNpc.x, tappedNpc.y - 1], [tappedNpc.x - 1, tappedNpc.y], [tappedNpc.x + 1, tappedNpc.y]]
        .filter(([ax, ay]) => walkable(ax, ay));
      adj.sort((a, b) => (Math.abs(a[0] - px) + Math.abs(a[1] - py)) - (Math.abs(b[0] - px) + Math.abs(b[1] - py)));
      if (adj.length && moveTo(adj[0][0], adj[0][1])) {
        pendingTalkNpcId = tappedNpc.id;
        pendingCottageId = null;
      }
      return;
    }

    // Tap sur une maison
    const tappedBld = buildings.find(b => tx >= b.x && tx < b.x + b.w && ty >= b.y && ty < b.y + b.h);
    if (tappedBld) {
      const d = tappedBld.door;
      if (Math.abs(px - d.x) + Math.abs(py - d.y) <= 1 && py >= tappedBld.y + tappedBld.h) { openCottageInterior(tappedBld); return; }
      if (walkable(d.x, d.y) && moveTo(d.x, d.y)) {
        pendingCottageId = tappedBld.id;
        pendingTalkNpcId = null;
      }
      return;
    }

    pendingTalkNpcId = null;
    pendingCottageId = null;
    moveTo(tx, ty);
  }

  function stepDir(dx, dy) {
    if (!inside || isTransitioning() || activeDialogue) return;
    pendingTalkNpcId = null; pendingCottageId = null;
    const nx = Math.round(player.x) + dx, ny = Math.round(player.y) + dy;
    if (dx < 0) player.dir = "left"; else if (dx > 0) player.dir = "right";
    else if (dy < 0) player.dir = "up"; else if (dy > 0) player.dir = "down";
    if (dy < 0) {
      const px0 = Math.round(player.x), py0 = Math.round(player.y);
      const doorBld = buildings.find(b => b.door.x === px0 && b.door.y === py0);
      if (doorBld) { openCottageInterior(doorBld); return; }
    }
    if (walkable(nx, ny)) moveTo(nx, ny);
  }

  function triggerAction() {
    if (!inside || isTransitioning()) return;
    if (activeDialogue) { closeDialogue(); return; }
    if (nearbyNpc) { talkToNpc(nearbyNpc); return; }
    if (nearExit) { exit(); return; }
    if (nearbyCottage) { openCottageInterior(nearbyCottage); }
  }

  function triggerNpcAction() {
    if (!inside || isTransitioning()) return;
    if (activeDialogue) { closeDialogue(); return; }
    if (nearbyNpc) talkToNpc(nearbyNpc);
  }

  function triggerExitAction() {
    if (!inside || isTransitioning()) return;
    if (nearExit) exit();
    else if (nearbyCottage) openCottageInterior(nearbyCottage);
  }

  function reset() {
    inside = false; host = null; activeDialogue = null;
    nearExit = false; nearbyNpc = null; nearbyCottage = null;
    pendingTalkNpcId = null; pendingCottageId = null;
    canAutoExit = false; cameraReady = false;
    if (mover) mover.clearPath(); else player.path = [];
    if (fadeCtrl && typeof fadeCtrl.reset === "function") fadeCtrl.reset();
  }

  buildMap();

  return {
    W, H, TILE, VIEW_W, VIEW_H,
    enter, exit, reset, update, draw, drawTransitionOverlay,
    onTapTile, stepDir, triggerAction, triggerNpcAction, triggerExitAction,
    onModalClosed, closeDialogue,
    isActive: () => inside || isTransitioning(),
    isInside: () => inside,
    isTransitioning,
    isDialogueOpen: () => Boolean(activeDialogue),
    getPlayer: () => player,
    getPlayerWorldPos: () => ({ x: (player.x + 0.5) * TILE, y: (player.y + 0.5) * TILE }),
    getCamera: () => camera,
    getMapSpec: () => ({ width: W, height: H, tilePx: TILE })
  };
})();
