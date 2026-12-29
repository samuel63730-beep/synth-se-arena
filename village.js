/* ============================================================================
   VILLAGE CENTRAL 2D — Contrôleur de scène unifié (Lot 1C-5)
   Rendu branché sur window.MapRenderer + physique fluide unique window.MapEngine.
   ============================================================================ */
const Village2D = (() => {
  "use strict";
  const ME = (typeof window !== "undefined" && window.MapEngine) ? window.MapEngine : null;
  const MR = (typeof window !== "undefined" && window.MapRenderer)
    ? window.MapRenderer
    : ((ME && typeof ME.getMapRenderer === "function") ? ME.getMapRenderer() : null);
  const MC = (ME && ME.CONSTANTS) ? ME.CONSTANTS : {};
  const VD = (typeof window !== "undefined" && window.VillageData) ? window.VillageData : {};
  const W = VD.W || 32, H = VD.H || 26, TILE = VD.TILE || MC.TILE_PX || 32;
  const VIEW_W = MC.VIEW_W || 448, VIEW_H = MC.VIEW_H || 352;
  const MOVE_SPEED = MC.MOVE_SPEED || 4.8;
  const PLAYER_RADIUS = MC.PLAYER_RADIUS || 0.30;
  const CORNER_SLIDE = MC.CORNER_SLIDE_ASSIST != null ? MC.CORNER_SLIDE_ASSIST : 0.36;
  const FOLLOWER_DIST = MC.FOLLOWER_DISTANCE || 0.85;
  const FOLLOWER_SMOOTH = MC.FOLLOWER_SMOOTH || 12;
  const MAP_LAYOUT = VD.MAP_LAYOUT || {}, TILE_SPECS = VD.TILE_SPECS || {}, TPL = VD.TEMPLATES || {};

  let root = null, canvas = null, ctx = null, active = false;
  let loop = null, inputCtrl = null, escapeHandler = null, resizeHandler = null, anim = 0, initialized = false;
  let nearbyBuilding = null, nearbyNpc = null, nearbyQuestBoard = false, nearbyExitGate = false, nearbyNorthGate = false, nearbyWestGate = false;
  const exitGate = VD.EXIT_GATE || null;
  const northGate = VD.NORTH_GATE || null;
  const westGate = VD.WEST_GATE || null;
  const fountainSpec = VD.FOUNTAIN_SPEC || null;
  const wellSpec = VD.WELL_SPEC || null;
  const waterLilies = VD.WATER_LILIES || [];
  const benchSpecs = VD.BENCH_SPECS || [];
  const hedgeSpecs = VD.HEDGE_SPECS || [];
  const flowerbedSpecs = VD.FLOWERBED_SPECS || [];
  const decorTreeEntries = (MAP_LAYOUT.decorTrees || []).map(t => Array.isArray(t) ? { x: t[0], y: t[1], kind: t[2] || null } : t);
  const decorTreeSet = new Set(decorTreeEntries.map(t => `${t.x},${t.y}`));
  const decorTreeMap = new Map(decorTreeEntries.map(t => [`${t.x},${t.y}`, t.kind || null]));
  let activeModalKind = null, activeDialogueNpc = null;
  let pendingTalkNpcId = null, pendingOpenQuestBoard = false;
  const questBoard = { ...(VD.QUEST_BOARD || { x: 10, y: 14, name: "Panneau des Quêtes", icon: "📜" }) };
  let doorCooldownUntil = 0, lastAutoDoorId = null, tileCache = null, cameraReady = false;
  const camera = (ME && typeof ME.createCamera === "function")
    ? ME.createCamera({
        viewW: VIEW_W,
        viewH: VIEW_H,
        mapTilesW: W,
        mapTilesH: H,
        tilePx: TILE,
        smooth: MC.CAMERA_SMOOTH || 10,
        verticalFocusRatio: 0.50
      })
    : { x: 0, y: 0, viewW: VIEW_W, viewH: VIEW_H, mapTilesW: W, mapTilesH: H, tilePx: TILE, verticalFocusRatio: 0.50 };
  let ambientField = null;
  const sceneFadeCtrl = (MR && typeof MR.createFadeController === "function")
    ? MR.createFadeController(MC.FADE_MS || 180)
    : ((ME && ME.Renderer && typeof ME.Renderer.createFadeController === "function")
      ? ME.Renderer.createFadeController(MC.FADE_MS || 180)
      : null);
  let sceneFadeInSec = 0;
  const SCENE_FADE_IN_DURATION = Math.max(0.08, ((MC.FADE_MS || 180) / 1000));

  function triggerVillageFadeIn() {
    sceneFadeInSec = SCENE_FADE_IN_DURATION;
    if (sceneFadeCtrl && typeof sceneFadeCtrl.reset === "function") sceneFadeCtrl.reset();
  }

  function getVillageFadeAlpha() {
    const ctrlAlpha = (sceneFadeCtrl && typeof sceneFadeCtrl.getAlpha === "function") ? sceneFadeCtrl.getAlpha() : 0;
    const inAlpha = sceneFadeInSec > 0 ? Math.max(0, Math.min(1, sceneFadeInSec / SCENE_FADE_IN_DURATION)) : 0;
    return Math.max(ctrlAlpha, inAlpha);
  }

  function clearVillageFade() {
    sceneFadeInSec = 0;
    if (sceneFadeCtrl && typeof sceneFadeCtrl.reset === "function") sceneFadeCtrl.reset();
  }

  function isVillageOverlayBlocking() {
    if (activeModalKind) return true;
    if (typeof window !== "undefined" && window.PauseMenu && typeof window.PauseMenu.isOpen === "function" && window.PauseMenu.isOpen()) return true;
    if (typeof document !== "undefined") {
      const modal = document.getElementById("modal-overlay");
      if (modal && !modal.classList.contains("hidden")) return true;
    }
    return false;
  }

  function registerVillageZones() {
    if (!ME || typeof ME.registerZone !== "function") return;
    ME.registerZone("village_central", {
      kind: "village",
      label: "Village Central",
      icon: "🏘️",
      viewW: VIEW_W,
      viewH: VIEW_H,
      tilePx: TILE,
      mapW: W,
      mapH: H,
      music: "village",
      ambientPreset: "village",
      fadeMs: MC.FADE_MS || 180,
      spawn: { x: pSpawn.x, y: pSpawn.y, dir: pSpawn.dir || "down" }
    });
    if (Array.isArray(buildings)) {
      buildings.forEach(b => {
        if (!b || !b.id) return;
        ME.registerZone("interior_" + b.id, {
          kind: "interior",
          label: b.name || b.id,
          icon: b.icon || "🏠",
          viewW: VIEW_W,
          viewH: VIEW_H,
          tilePx: TILE,
          music: "interior",
          fadeMs: MC.FADE_MS || 180,
          spawn: b.door ? { x: b.door.x, y: b.door.y, dir: "down" } : null,
          meta: { buildingId: b.id, parentZone: "village_central" }
        });
      });
    }
  }
  function getVI() { return window.VillageInteriors || null; }
  function getVS() { return window.VillageSanctuary || null; }
  function getVW() { return window.VillageWest || null; }
  function getVH() { return window.VillageHub || null; }
  function getSub() { const a = getVI(); if (a && a.isActive()) return a; const b = getVS(); if (b && b.isActive()) return b; const c = getVW(); if (c && c.isActive()) return c; const d = getVH(); return (d && d.isActive()) ? d : null; }

  function drawAtlasSprite(g, key, dx, dy, dw, dh, opts) {
    if (MR && typeof MR.drawAtlasSprite === "function") return MR.drawAtlasSprite(g, key, dx, dy, dw, dh, opts);
    const atlas = (ME && ME.SpriteAtlas) || (typeof window !== "undefined" ? window.SpriteAtlas : null);
    if (!atlas || atlas.ready === false) return false;
    if (typeof atlas.drawTile === "function" && atlas.drawTile(g, key, dx, dy, dw, dh, opts)) return true;
    return typeof atlas.draw === "function" ? Boolean(atlas.draw(g, key, dx, dy, dw, dh, opts)) : false;
  }

  function drawShadow(g, cx, cy, rx, ry, alpha = 0.38) {
    if (MR && typeof MR.drawShadow === "function") MR.drawShadow(g, cx, cy, rx, ry, alpha);
    else if (ME && ME.Renderer) ME.Renderer.drawShadow(g, cx, cy, rx, ry, alpha);
  }

  function ensureAmbientField() {
    if (!ambientField && MR && typeof MR.createAmbientField === "function") {
      ambientField = MR.createAmbientField({ preset: "village", viewW: VIEW_W, viewH: VIEW_H });
    }
    return ambientField;
  }

  const pSpawn = (VD.SPAWN && VD.SPAWN.player) || { x: 14, y: 13, dir: "down" };
  const cSpawn = (VD.SPAWN && VD.SPAWN.companion) || { x: 13, y: 13 };

  const map = Array.from({ length: H }, () => Array(W).fill(0));
  const blocked = Array.from({ length: H }, () => Array(W).fill(false));

  const buildings = (VD.BUILDINGS || []).map(b => ({ ...b }));
  const npcs = (VD.NPCS || []).map(n => ({ ...n }));

  const mover = (ME && typeof ME.createMover === "function")
    ? ME.createMover({ x: pSpawn.x, y: pSpawn.y, dir: pSpawn.dir || "down", speed: MOVE_SPEED, radius: PLAYER_RADIUS })
    : null;
  const player = mover ? mover.state : { x: pSpawn.x, y: pSpawn.y, tileX: pSpawn.x, tileY: pSpawn.y, dir: pSpawn.dir || "down", step: 0, path: [], moving: false, vx: 0, vy: 0 };
  player.fx = player.x; player.fy = player.y; player.prevTileX = Math.round(player.x); player.prevTileY = Math.round(player.y);

  const follower = null;
  const companion = { x: cSpawn.x, y: cSpawn.y };
  const companionVis = { fx: cSpawn.x, fy: cSpawn.y };

  function syncPlayerAndCompanionPos(px, py, dir, cx, cy) {
    if (mover) mover.setPosition(px, py, dir);
    else {
      player.x = px; player.y = py; player.tileX = Math.round(px); player.tileY = Math.round(py);
      player.path = []; player.moving = false;
      if (dir) player.dir = dir;
    }
    player.fx = player.x; player.fy = player.y;
    player.prevTileX = Math.round(player.x); player.prevTileY = Math.round(player.y);
    if (cx != null && cy != null) {
      if (follower) follower.snapTo(cx, cy, dir || player.dir);
      companion.x = Math.round(cx); companion.y = Math.round(cy);
      companionVis.fx = cx; companionVis.fy = cy;
    }
  }
  const campfireTile = { ...(VD.CAMPFIRE_TILE || { x: 14, y: 14 }) };
  const lanternCoords = VD.LANTERN_COORDS || [];
  const fenceSpecs = VD.FENCE_SPECS || [];
  const statusCache = {
    ts: 0,
    dirty: true,
    quests: [],
    hasReadyQuest: false,
    readyQuestByNpc: Object.create(null),
    globalTier: 1,
    infAlert: false,
    hqUp: false,
    forgeUp: false
  };

  function escHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getGlobalHqTier() {
    if (typeof state === "undefined" || !state || !state.hq) return 1;
    const h = state.hq;
    const avg = ((h.training || 1) + (h.forge || 1) + (h.slimeHut || 1) + (h.vault || 1)) / 4;
    if (avg >= 7.5) return 3;
    if (avg >= 3.75) return 2;
    return 1;
  }

  function getBuildingTier(bId) {
    if (typeof state === "undefined" || !state || !state.hq) return 1;
    if (bId === "forge") {
      const lv = Math.max(state.hq.forge || 1, state.hq.training || 1);
      return lv >= 8 ? 3 : lv >= 4 ? 2 : 1;
    }
    return getGlobalHqTier();
  }

  function canUpgradeAnyHQ() {
    if (typeof state === "undefined" || !state || !state.hq || typeof getHQUpgradeCost !== "function") return false;
    return ["training", "forge", "slimeHut", "vault"].some(k => {
      const lv = state.hq[k] || 1;
      return lv < 10 && state.gold >= getHQUpgradeCost(k, lv);
    });
  }

  function canUpgradeForgeOrEquip() {
    if (typeof state === "undefined" || !state || !state.hq) return false;
    const fgLv = state.hq.forge || 1;
    const maxEqRank = (typeof HQ_BUILDINGS !== "undefined" && HQ_BUILDINGS.forge && HQ_BUILDINGS.forge.maxLevel) || 10;
    if (typeof getHQUpgradeCost === "function" && fgLv < maxEqRank && state.gold >= getHQUpgradeCost("forge", fgLv)) {
      return true;
    }
    if (typeof SHOP_ITEMS === "object" && typeof canAffordForgeUpgrade === "function") {
      return Object.values(SHOP_ITEMS).some(it => {
        if (!it || it.category !== "equipment") return false;
        const eqLv = (state.equipmentLevels && state.equipmentLevels[it.id]) || 0;
        if (eqLv >= fgLv || eqLv >= maxEqRank) return false;
        const owned = ((state.inventory && state.inventory[it.id]) || 0) +
          [...(state.party || []), ...(state.reserve || [])].filter(m => m && m.equipment === it.id).length;
        if (owned <= 0 && eqLv <= 0) return false;
        return canAffordForgeUpgrade(it.id, eqLv);
      });
    }
    return false;
  }

  function isInfirmaryAlert() {
    if (typeof partyNeedsCare === "function") return !!partyNeedsCare();
    if (typeof state === "undefined" || !state || !Array.isArray(state.party)) return false;
    return state.party.some(m => {
      if ((m.injuredBattles || 0) > 0) return true;
      if (typeof computeStats === "function") {
        const st = computeStats(m);
        return m.hp < st.maxHp || m.mp < st.maxMp;
      }
      return false;
    });
  }

  function invalidateCache() {
    statusCache.dirty = true;
  }

  function getActiveVillageQuests(forceRefresh = false) {
    if (typeof state === "undefined" || !state) return [];
    const now = (typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now();
    if (forceRefresh || statusCache.dirty || !statusCache.ts || (now - statusCache.ts) >= 750) {
      if (typeof ensureVillageQuestsInitialized === "function") {
        ensureVillageQuestsInitialized(state);
      } else if (typeof refreshVillageQuestsProgress === "function") {
        refreshVillageQuestsProgress(state);
      }
      const list = (state.villageQuests && Array.isArray(state.villageQuests.active))
        ? state.villageQuests.active
        : [];
      const readyMap = Object.create(null);
      let anyReady = false;
      for (let i = 0; i < list.length; i++) {
        const q = list[i];
        if (q && q.completed && !q.claimed) {
          anyReady = true;
          if (q.npcId && !readyMap[q.npcId]) readyMap[q.npcId] = q;
        }
      }
      statusCache.quests = list;
      statusCache.hasReadyQuest = anyReady;
      statusCache.readyQuestByNpc = readyMap;
      statusCache.globalTier = getGlobalHqTier();
      statusCache.infAlert = isInfirmaryAlert();
      statusCache.hqUp = canUpgradeAnyHQ();
      statusCache.forgeUp = canUpgradeForgeOrEquip();
      statusCache.ts = now;
      statusCache.dirty = false;
    }
    return statusCache.quests;
  }

  function refreshStatusCache(nowTs, force = false) {
    const now = Number.isFinite(nowTs) ? nowTs : ((typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now());
    if (force || statusCache.dirty || !statusCache.ts || (now - statusCache.ts) >= 750) {
      getActiveVillageQuests(true);
      statusCache.ts = now;
    }
    return statusCache;
  }

  function getNpcReadyQuest(npcId) {
    getActiveVillageQuests(false);
    return statusCache.readyQuestByNpc[npcId] || null;
  }

  function getNpcActiveQuest(npcId) {
    return getActiveVillageQuests(false).find(q => q && q.npcId === npcId && !q.claimed) || null;
  }

  function initMap() {
    const border = Number.isFinite(MAP_LAYOUT.borderThickness) ? MAP_LAYOUT.borderThickness : 2;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const edge = x < border || y < border || x >= W - border || y >= H - border;
        map[y][x] = edge ? 2 : ((x * 7 + y * 11) % 19 === 0 ? 1 : 0);
        blocked[y][x] = edge;
      }
    }

    // Place centrale pavée et réseau de chemins vers les 8 emplacements.
    (MAP_LAYOUT.roads || []).forEach(r => {
      for (let y = r.y0; y <= r.y1; y++) {
        for (let x = r.x0; x <= r.x1; x++) {
          map[y][x] = 3;
          if (r.unblock) blocked[y][x] = false;
        }
      }
    });

    // Rivière décorative à l'est et pont praticable (borné en x = 27).
    const river = MAP_LAYOUT.river || { xCols: [26, 27], yMin: 7, yMax: 21 };
    for (let y = river.yMin; y <= river.yMax; y++) {
      river.xCols.forEach(rx => {
        map[y][rx] = 4;
        blocked[y][rx] = true;
      });
    }
    const bridge = MAP_LAYOUT.bridge || { y: 14, xStart: 26, walkableX: [25, 26], blockedX: 27 };
    (bridge.walkableX || []).forEach(bx => {
      map[bridge.y][bx] = 3;
      blocked[bridge.y][bx] = false;
    });
    if (Number.isFinite(bridge.blockedX)) {
      map[bridge.y][bridge.blockedX] = 3;
      blocked[bridge.y][bridge.blockedX] = true;
    }

    // Bâtiments : emprise bloquante (respecte solidInsetX si marge transparente) + seuil de porte praticable au sud.
    buildings.forEach(b => {
      const insetX = Number.isFinite(b.solidInsetX) ? Math.max(0, Math.min(Math.floor((b.w - 1) / 2), b.solidInsetX)) : 0;
      for (let y = b.y; y < b.y + b.h; y++) {
        for (let x = b.x + insetX; x < b.x + b.w - insetX; x++) {
          blocked[y][x] = true;
        }
      }
      const doorX = b.x + Math.floor(b.w / 2);
      const doorY = Math.min(H - 3, b.y + b.h);
      const doorTiles = (b.w % 2 === 0)
        ? [{ x: doorX - 1, y: doorY }, { x: doorX, y: doorY }]
        : [{ x: doorX, y: doorY }];
      b.door = { x: doorX, y: doorY };
      b.doorTiles = doorTiles;
      doorTiles.forEach(dt => {
        blocked[dt.y][dt.x] = false;
        map[dt.y][dt.x] = 3;
      });
    });

    if (exitGate) {
      [...(exitGate.passageTiles || []), ...(exitGate.triggerTiles || [])].forEach(([ex, ey]) => {
        if (ey >= 0 && ey < H && ex >= 0 && ex < W) { map[ey][ex] = 3; blocked[ey][ex] = false; }
      });
      (exitGate.signposts || []).forEach(([sx, sy]) => {
        if (sy >= 0 && sy < H && sx >= 0 && sx < W) { map[sy][sx] = 0; blocked[sy][sx] = true; }
      });
    }
    // Arbres paysagers hors des chemins, seuils et ancrages PNJ (compatibles [x,y] ou {x,y,kind}).
    decorTreeEntries.forEach(({ x, y }) => {
      if (y >= 0 && y < H && x >= 0 && x < W && map[y][x] !== 3 && !blocked[y][x] && !npcs.some(n => n.homeX === x && n.homeY === y)) {
        blocked[y][x] = true;
        map[y][x] = 2;
      }
    });

    // Ouverture Nord & Portique ancien (V1-D — prépare la transition Sanctuaire du Dojo V1-E, limites 28×24 intactes)
    if (northGate) {
      [...(northGate.passageTiles || []), ...(northGate.triggerTiles || [])].forEach(([nx, ny]) => {
        if (ny >= 0 && ny < H && nx >= 0 && nx < W) { map[ny][nx] = 3; blocked[ny][nx] = false; }
      });
      (northGate.archTiles || []).forEach(([ax, ay]) => {
        if (ay >= 0 && ay < H && ax >= 0 && ax < W) { map[ay][ax] = 3; blocked[ay][ax] = true; }
      });
      [...(northGate.steles || []), ...(northGate.braziers || [])].forEach(([sx, sy]) => {
        if (sy >= 0 && sy < H && sx >= 0 && sx < W) { map[sy][sx] = 0; blocked[sy][sx] = true; }
      });
    }
    if (westGate) {
      [...(westGate.passageTiles || []), ...(westGate.triggerTiles || [])].forEach(([wx, wy]) => {
        if (wy >= 0 && wy < H && wx >= 0 && wx < W) { map[wy][wx] = 3; blocked[wy][wx] = false; }
      });
      if (Array.isArray(westGate.signTile)) {
        const [sx, sy] = westGate.signTile;
        if (sy >= 0 && sy < H && sx >= 0 && sx < W) { map[sy][sx] = 0; blocked[sy][sx] = true; }
      }
    }

    // Collisions des décors : fontaine centrale (ou foyer), bancs, haies, barrières et lanternes.
    if (fountainSpec && Array.isArray(fountainSpec.tiles)) {
      fountainSpec.tiles.forEach(([fx, fy]) => {
        if (fy >= 0 && fy < H && fx >= 0 && fx < W) blocked[fy][fx] = true;
      });
    } else {
      blocked[campfireTile.y][campfireTile.x] = true;
    }
    if (wellSpec && Number.isFinite(wellSpec.x) && Number.isFinite(wellSpec.y) && wellSpec.y >= 0 && wellSpec.y < H && wellSpec.x >= 0 && wellSpec.x < W) {
      blocked[wellSpec.y][wellSpec.x] = true;
    }
    fenceSpecs.forEach(f => {
      f.tiles.forEach(([fx, fy]) => {
        if (fy >= 0 && fy < H && fx >= 0 && fx < W) blocked[fy][fx] = true;
      });
    });
    lanternCoords.forEach(l => {
      if (Number.isFinite(l.x) && Number.isFinite(l.y) && l.y >= 0 && l.y < H && l.x >= 0 && l.x < W) {
        blocked[l.y][l.x] = true;
      }
    });
    benchSpecs.forEach(bn => {
      if (Number.isFinite(bn.x) && Number.isFinite(bn.y) && bn.y >= 0 && bn.y < H && bn.x >= 0 && bn.x < W) {
        blocked[bn.y][bn.x] = true;
      }
    });
    hedgeSpecs.forEach(hg => {
      if (Number.isFinite(hg.x) && Number.isFinite(hg.y) && map[hg.y][hg.x] !== 3 && !npcs.some(n => n.homeX === hg.x && n.homeY === hg.y)) {
        blocked[hg.y][hg.x] = true;
      }
    });

    npcs.forEach(n => {
      blocked[n.homeY][n.homeX] = false;
    });

    blocked[questBoard.y][questBoard.x] = true;
    blocked[Math.round(player.y)][Math.round(player.x)] = false;
  }

  function isQuestBoardTile(x, y) {
    return x === questBoard.x && y === questBoard.y;
  }

  function getAdjacentQuestBoard(px, py) {
    return Math.abs(px - questBoard.x) + Math.abs(py - questBoard.y) === 1;
  }

  function getBuildingDoorTiles(b) {
    return (b && Array.isArray(b.doorTiles) && b.doorTiles.length) ? b.doorTiles : (b && b.door ? [b.door] : []);
  }

  function isDoorTile(x, y) {
    return buildings.some(b => getBuildingDoorTiles(b).some(d => d.x === x && d.y === y));
  }

  function getNpcAt(x, y, ignoreId = null) {
    return npcs.find(n => n.id !== ignoreId && n.x === x && n.y === y) || null;
  }

  function walkable(x, y) {
    return x >= 0 && y >= 0 && x < W && y < H && !blocked[y][x] && !getNpcAt(x, y);
  }

  function bfs(sx, sy, tx, ty) {
    if (ME && typeof ME.findPathBFS === "function") {
      const safeWalkable = (x, y) => {
        if (!walkable(x, y)) return false;
        if ((x === tx && y === ty) || (x === sx && y === sy)) return true;
        return !isDoorTile(x, y) && !isExitTriggerTile(x, y) && !isNorthGateTile(x, y) && !isWestGateTile(x, y);
      };
      const safePath = ME.findPathBFS(sx, sy, tx, ty, safeWalkable, { maxNodes: 800 });
      if (safePath.length > 0 || (sx === tx && sy === ty)) return safePath;
      return ME.findPathBFS(sx, sy, tx, ty, walkable, { maxNodes: 800 });
    }
    return [];
  }

  function moveTo(tx, ty) {
    tx = Math.floor(tx);
    ty = Math.floor(ty);
    if (!walkable(tx, ty)) return false;
    const nodes = bfs(Math.round(player.x), Math.round(player.y), tx, ty);
    if (mover) mover.setPath(nodes);
    else player.path = nodes.slice();
    player.moving = nodes.length > 0;
    return nodes.length > 0;
  }

  function getAdjacentOrStandingDoor(px, py) {
    for (const b of buildings) {
      const hit = getBuildingDoorTiles(b).find(d => px === d.x && py === d.y);
      if (hit) return { building: b, onDoor: true, doorTile: hit };
    }
    for (const b of buildings) {
      const adj = getBuildingDoorTiles(b).find(d => Math.abs(px - d.x) + Math.abs(py - d.y) === 1);
      if (adj) return { building: b, onDoor: false, doorTile: adj };
    }
    return null;
  }

  function getAdjacentNpc(px, py) {
    for (const n of npcs) {
      const dist = Math.abs(px - n.x) + Math.abs(py - n.y);
      if (dist === 1) return n;
    }
    return null;
  }

  function isExitTriggerTile(x, y) { return Boolean(exitGate && (exitGate.triggerTiles || []).some(([ex, ey]) => ex === x && ey === y)); }
  function isNearExitGate(px, py) { return Boolean(exitGate && (exitGate.triggerTiles || []).some(([ex, ey]) => Math.abs(px - ex) + Math.abs(py - ey) <= 1)); }
  function isNorthGateTile(x, y) { return Boolean(northGate && northGate.enabled && (northGate.triggerTiles || []).some(([nx, ny]) => nx === x && ny === y)); }
  function isNearNorthGate(px, py) { return Boolean(northGate && northGate.enabled && (northGate.triggerTiles || []).some(([nx, ny]) => Math.abs(px - nx) + Math.abs(py - ny) <= 1)); }
  function isWestGateTile(x, y) { return Boolean(westGate && westGate.enabled && (westGate.triggerTiles || []).some(([wx, wy]) => wx === x && wy === y)); }
  function isNearWestGate(px, py) { return Boolean(westGate && westGate.enabled && (westGate.triggerTiles || []).some(([wx, wy]) => Math.abs(px - wx) + Math.abs(py - wy) <= 1)); }
  function triggerVillageExit() {
    closeDialogue();
    if (getVH() && enterAdventureHub()) return;
    const rs = (exitGate && exitGate.returnSpawn) || { x: 14, y: 22, dir: "up" };
    const rc = (exitGate && exitGate.returnCompanion) || { x: 15, y: 22 };
    syncPlayerAndCompanionPos(rs.x, rs.y, rs.dir || "up", rc.x, rc.y);
    doorCooldownUntil = performance.now() + 1200;
    cameraReady = false;
    if (inputCtrl) inputCtrl.reset();
    if (typeof playSFX === "function") playSFX("exit_gate");
    stopLoop();
    if (typeof switchTab === "function") switchTab("adventure");
  }

  // --- DIALOGUES CONTEXTUELS DES 6 PNJ & BOÎTE RPG RÉTRO ---
  function buildNpcDialogueData(npc) {
    const readyQuest = getNpcReadyQuest(npc.id);
    const linkedQuest = readyQuest || getNpcActiveQuest(npc.id);
    if (typeof VD.buildNpcDialogueData === "function") {
      return VD.buildNpcDialogueData(npc, { readyQuest, linkedQuest });
    }
    return { text: "Bonjour, voyageur ! Le village t'accueille à bras ouverts.", actionLabel: null, actionBuildingId: null };
  }

  function faceNpcTowardPlayer(npc) {
    const dx = Math.round(player.x) - npc.x;
    const dy = Math.round(player.y) - npc.y;
    if (Math.abs(dx) >= Math.abs(dy)) {
      npc.dir = dx >= 0 ? "right" : "left";
    } else {
      npc.dir = dy >= 0 ? "down" : "up";
    }
  }

  function talkToNpc(npc) {
    if (!npc) return;
    if (mover) mover.clearPath();
    else player.path = [];
    player.moving = false;
    pendingTalkNpcId = null;
    if (inputCtrl) inputCtrl.reset();
    faceNpcTowardPlayer(npc);
    if (typeof playSFX === "function") playSFX("click");

    invalidateCache();
    const info = buildNpcDialogueData(npc);
    activeDialogueNpc = {
      id: npc.id,
      name: npc.name,
      role: npc.role,
      icon: npc.icon,
      tunic: npc.tunic,
      trim: npc.trim,
      text: info.text,
      actionLabel: null,
      actionBuildingId: null,
      questClaimUid: info.questClaimUid || null,
      questTitle: info.questTitle || null,
      questProgressText: info.questProgressText || null,
      questRewardLabel: info.questRewardLabel || null
    };
    renderDialogueUI();
  }

  function closeDialogue() {
    const sub = getSub();
    if (sub && typeof sub.isInside === "function" && sub.isInside() && typeof sub.closeDialogue === "function") sub.closeDialogue();
    if (!activeDialogueNpc) return;
    activeDialogueNpc = null;
    renderDialogueUI();
  }

  function renderDialogueUI() {
    if (!root) return;
    const box = root.querySelector("#village2d-dialogue-box");
    if (!box) return;
    if (!activeDialogueNpc) {
      box.style.display = "none";
      box.innerHTML = "";
      return;
    }
    const d = activeDialogueNpc;
    box.style.display = "block";
    box.innerHTML = typeof TPL.dialogueBox === "function" ? TPL.dialogueBox(d, escHtml) : "";
    const closeBtn = box.querySelector("#village2d-dialogue-close");
    if (closeBtn) closeBtn.addEventListener("click", closeDialogue);
    const claimBtn = box.querySelector("#village2d-dialogue-quest-claim");
    if (claimBtn && d.questClaimUid) {
      claimBtn.addEventListener("click", () => claimQuest(d.questClaimUid, "dialogue"));
    }
  }

  // --- MODALES & ACTIONS DES 8 EMPLACEMENTS (Réutilise les fonctions du jeu) ---
  // --- PANNEAU DES QUÊTES DU VILLAGE & MODALE DE RÉCLAMATION (Étape 2D) ---
  function claimQuest(questUid, source = "board") {
    if (typeof claimVillageQuestReward !== "function") return false;
    const claimed = claimVillageQuestReward(questUid);
    if (!claimed) return false;
    invalidateCache();
    updateActionButtonUI();
    if (source === "dialogue" && activeDialogueNpc) {
      const npcObj = npcs.find(n => n.id === activeDialogueNpc.id);
      if (npcObj) talkToNpc(npcObj);
      else renderDialogueUI();
    } else if (activeModalKind === "quests") {
      openQuestBoardModal();
    }
    return true;
  }

  function openQuestBoardModal() {
    if (typeof state === "undefined" || typeof openModal !== "function") return;
    closeDialogue();
    activeModalKind = "quests";
    doorCooldownUntil = performance.now() + 900;
    if (typeof playSFX === "function") playSFX("click");

    const quests = getActiveVillageQuests(true);
    const completedTotal = (state.villageQuests && state.villageQuests.completedCount) || 0;
    const readyCount = quests.filter(q => q && q.completed && !q.claimed).length;

    if (typeof TPL.questBoardModal === "function") {
      openModal(TPL.questBoardModal({ quests, completedTotal, readyCount, npcs }, escHtml));
    }
  }

  function openVillageHQModal() {
    if (typeof state === "undefined" || typeof HQ_BUILDINGS === "undefined" || typeof openModal !== "function") return;
    activeModalKind = "hq";
    const keys = VD.HQ_MODAL_KEYS || [
      { id: "training", icon: "⛺", color: "text-sky-300" },
      { id: "forge",    icon: "⚒️", color: "text-amber-300" },
      { id: "slimeHut", icon: "🛖", color: "text-emerald-300" },
      { id: "vault",    icon: "🏦", color: "text-yellow-300" }
    ];
    const discPct = typeof getTalentValue === "function" ? getTalentValue("hq_discount") : 0;

    const items = keys.map(item => {
      const b = HQ_BUILDINGS[item.id];
      const lv = (state.hq && state.hq[item.id]) || 1;
      const cost = typeof getHQUpgradeCost === "function" ? getHQUpgradeCost(item.id, lv) : 0;
      let summary = "";
      if (item.id === "training") {
        summary = `${b.slotsByLevel[lv]} slot(s) • ${b.xpPctByLevel[lv]}% XP partagée`;
      } else if (item.id === "forge") {
        summary = `Forge max +${lv} • Réduc. forge -${b.discountByLevel[lv]}%`;
      } else if (item.id === "slimeHut") {
        summary = `+${b.goldPctByLevel[lv]}% Or • 1 cadeau / ${b.winsPerDropByLevel[lv]} victoires`;
      } else if (item.id === "vault") {
        summary = `Protège ${b.protectedPctByLevel ? b.protectedPctByLevel[lv] : (typeof getVaultProtectionInfo === "function" ? getVaultProtectionInfo().pct : 0)}% de l'Or`;
      }
      return { id: item.id, icon: item.icon, color: item.color, name: b.name, lv, cost, summary };
    });

    if (typeof TPL.hqModal === "function") {
      openModal(TPL.hqModal({ items, gold: state.gold, discPct }, escHtml));
    }
  }

  function openVillageInfirmaryModal() {
    if (typeof state === "undefined" || typeof openModal !== "function") return;
    activeModalKind = "infirmary";
    const infCost = typeof getInfirmaryCost === "function" ? getInfirmaryCost() : 0;
    const partyCards = (state.party || []).map(m => {
      const st = typeof computeStats === "function" ? computeStats(m) : { maxHp: m.hp || 1, maxMp: m.mp || 1 };
      const hpPct = st.maxHp > 0 ? Math.max(0, Math.min(100, Math.round((m.hp / st.maxHp) * 100))) : 0;
      const mpPct = st.maxMp > 0 ? Math.max(0, Math.min(100, Math.round((m.mp / st.maxMp) * 100))) : 0;
      const inj = m.injuredBattles || 0;
      const dispName = typeof getMonsterDisplayName === "function" ? getMonsterDisplayName(m.speciesId, m.evoStage || 0, false) : m.speciesId;
      const svg = typeof renderMonsterSVG === "function" ? renderMonsterSVG(m.speciesId, 30, false, m.shiny, m.evoStage || 0) : "";
      return { hp: m.hp, maxHp: st.maxHp, hpPct, mp: m.mp, maxMp: st.maxMp, mpPct, inj, dispName, svg };
    });

    if (typeof TPL.infirmaryModal === "function") {
      openModal(TPL.infirmaryModal({
        gold: state.gold,
        infCost,
        recoveryDebuffBattles: state.recoveryDebuffBattles || 0,
        needsCare: isInfirmaryAlert(),
        partyCards
      }, escHtml));
    }
  }

  function openVillageForgeCampModal(subTab = "forge") {
    if (typeof state === "undefined" || typeof openModal !== "function") return;
    activeModalKind = subTab === "training" ? "forge_training" : "forge";

    const fgLv = (state.hq && state.hq.forge) || 1;
    const fgDisc = (typeof HQ_BUILDINGS !== "undefined" && HQ_BUILDINGS.forge.discountByLevel[fgLv]) || 0;
    const shardOwned = (state.relics && state.relics.forge_shard) || 0;
    const coreOwned = (state.relics && state.relics.forge_core) || 0;

    const trLv = (state.hq && state.hq.training) || 1;
    const trSlots = (typeof HQ_BUILDINGS !== "undefined" && HQ_BUILDINGS.training.slotsByLevel[trLv]) || 1;
    const trXpPct = (typeof HQ_BUILDINGS !== "undefined" && HQ_BUILDINGS.training.xpPctByLevel[trLv]) || 10;

    const trainingSlotCards = [];
    let eqRows = [];
    if (subTab === "training") {
      state.hq.trainingSlots = (state.hq.trainingSlots || []).filter(id => (state.reserve || []).some(r => r.uid === id)).slice(0, trSlots);
      for (let i = 0; i < trSlots; i++) {
        const monUid = state.hq.trainingSlots[i];
        const mon = monUid ? state.reserve.find(r => r.uid === monUid) : null;
        if (mon) {
          const dispName = typeof getMonsterDisplayName === "function" ? getMonsterDisplayName(mon.speciesId, mon.evoStage || 0, false) : mon.speciesId;
          const svg = typeof renderMonsterSVG === "function" ? renderMonsterSVG(mon.speciesId, 32, false, mon.shiny, mon.evoStage || 0) : "";
          trainingSlotCards.push({ occupied: true, uid: mon.uid, svg, dispName, level: mon.level });
        } else {
          trainingSlotCards.push({ occupied: false });
        }
      }
    } else {
      const maxEqRank = (typeof HQ_BUILDINGS !== "undefined" && HQ_BUILDINGS.forge && HQ_BUILDINGS.forge.maxLevel) || 10;
      const forgeEquipments = typeof SHOP_ITEMS === "object" ? Object.values(SHOP_ITEMS).filter(it => {
        if (!it || it.category !== "equipment") return false;
        const eqLv = (state.equipmentLevels && state.equipmentLevels[it.id]) || 0;
        const totalOwned = ((state.inventory && state.inventory[it.id]) || 0) +
          [...(state.party || []), ...(state.reserve || [])].filter(m => m && m.equipment === it.id).length;
        if (it.dojoExclusive || it.legacyOnly) return totalOwned > 0 || eqLv > 0;
        return true;
      }) : [];

      eqRows = forgeEquipments.map(eq => {
        const eqLv = (state.equipmentLevels && state.equipmentLevels[eq.id]) || 0;
        const totalOwned = ((state.inventory && state.inventory[eq.id]) || 0) +
          [...(state.party || []), ...(state.reserve || [])].filter(m => m.equipment === eq.id).length;
        const unlocked = totalOwned > 0 || eqLv > 0;
        const fCost = typeof getForgeUpgradeCost === "function" ? getForgeUpgradeCost(eq.id, eqLv) : 200;
        const reqMat = typeof getForgeMaterialRequirement === "function"
          ? getForgeMaterialRequirement(eqLv, eq.id)
          : { matKey: "forge_shard", matName: "Éclat de Forge", matIcon: "🔩", matCost: 1, regionalKey: null, regionalName: null, regionalIcon: "", regionalCost: 0 };
        const relics = (state && state.relics) || {};
        const matHave = relics[reqMat.matKey] || 0;
        const regionalHave = reqMat.regionalKey ? (relics[reqMat.regionalKey] || 0) : 0;
        const goldHave = state.gold || 0;
        const hasRegional = !reqMat.regionalKey || regionalHave >= reqMat.regionalCost;
        const canForge = typeof canAffordForgeUpgrade === "function"
          ? canAffordForgeUpgrade(eq.id, eqLv)
          : (goldHave >= fCost && matHave >= reqMat.matCost && hasRegional);
        const rankBadge = typeof renderEquipmentRankBadge === "function" ? renderEquipmentRankBadge(eqLv, true) : `+${eqLv}`;
        const nextBadge = typeof renderEquipmentRankBadge === "function" ? renderEquipmentRankBadge(eqLv + 1, true) : `+${eqLv + 1}`;
        const summary = typeof formatEquipmentSummary === "function" ? formatEquipmentSummary(eq.id, eqLv) : "";
        return {
          id: eq.id, icon: eq.icon, name: eq.name, eqLv, maxEqRank, unlocked,
          rankBadge, nextBadge, summary, canForge,
          matIcon: reqMat.matIcon, matName: reqMat.matName || "", matCost: reqMat.matCost, matHave,
          regionalKey: reqMat.regionalKey, regionalIcon: reqMat.regionalIcon || "", regionalName: reqMat.regionalName || "", regionalCost: reqMat.regionalCost || 0, regionalHave,
          fCost, goldHave
        };
      });
    }

    if (typeof TPL.forgeCampModal === "function") {
      openModal(TPL.forgeCampModal({
        subTab, fgLv, fgDisc, shardOwned, coreOwned, gold: state.gold,
        trLv, trSlots, trXpPct,
        trainingUsedCount: (state.hq.trainingSlots || []).length,
        trainingSlotCards,
        eqRows
      }, escHtml));
    }
  }

  function openTrainingAssignList() {
    if (typeof state === "undefined" || typeof openModal !== "function") return;
    const candidates = (state.reserve || []).filter(m => !(state.hq.trainingSlots || []).includes(m.uid));
    if (candidates.length === 0) {
      if (typeof showToast === "function") showToast("Aucun monstre libre en réserve !");
      return;
    }
    const rows = candidates.map(m => {
      const sp = (typeof MONSTER_DB !== "undefined" && MONSTER_DB[m.speciesId]) || { rank: "?" };
      const dispName = typeof getMonsterDisplayName === "function" ? getMonsterDisplayName(m.speciesId, m.evoStage || 0, m.shiny) : m.speciesId;
      const svg = typeof renderMonsterSVG === "function" ? renderMonsterSVG(m.speciesId, 30, false, m.shiny, m.evoStage || 0) : "";
      return { uid: m.uid, svg, dispName, rank: sp.rank, level: m.level, plus: m.plus || 0 };
    });

    if (typeof TPL.trainingAssignModal === "function") {
      openModal(TPL.trainingAssignModal(rows, escHtml));
    }
  }

  let selectedTowerLeaderIdx = 0;

  function openVillageTowerModal(leaderIdx = 0) {
    if (typeof state === "undefined" || typeof openModal !== "function") return;
    activeModalKind = "tower";
    const party = state.party || [];
    selectedTowerLeaderIdx = Math.max(0, Math.min(party.length - 1, Number(leaderIdx) || 0));
    const bestFloor = state.towerBestFloor || 0;

    const leaderRows = party.map((m, idx) => {
      const isSel = idx === selectedTowerLeaderIdx;
      const dispName = typeof getMonsterDisplayName === "function" ? getMonsterDisplayName(m.speciesId, m.evoStage || 0, m.shiny) : m.speciesId;
      const svg = typeof renderMonsterSVG === "function" ? renderMonsterSVG(m.speciesId, 34, false, m.shiny, m.evoStage || 0) : "";
      const st = typeof computeStats === "function" ? computeStats(m) : { maxHp: m.hp || 1, maxMp: m.mp || 1 };
      return { idx, isSel, dispName, svg, level: m.level, hp: m.hp, maxHp: st.maxHp };
    });

    if (typeof TPL.towerModal === "function") {
      openModal(TPL.towerModal({ bestFloor, partyCount: party.length, leaderRows }, escHtml));
    }
  }

  function selectTowerLeader(idx) {
    openVillageTowerModal(idx);
  }

  function launchTowerFromVillage() {
    if (typeof state === "undefined" || !Array.isArray(state.party) || state.party.length === 0) return;
    const idx = Math.max(0, Math.min(state.party.length - 1, selectedTowerLeaderIdx));
    if (idx > 0) {
      const tmp = state.party[0];
      state.party[0] = state.party[idx];
      state.party[idx] = tmp;
      if (typeof saveGame === "function") saveGame();
    }
    activeModalKind = null;
    if (typeof closeModal === "function") closeModal();
    stopLoop();
    if (typeof startAwakeningTower === "function") {
      startAwakeningTower(0);
    }
  }

  function handleAction(action, param) {
    if (action === "upgradeHQ") {
      if (typeof upgradeHQ === "function") upgradeHQ(param);
      invalidateCache();
      openVillageHQModal();
    } else if (action === "payInfirmary") {
      if (typeof payFullInfirmary === "function") payFullInfirmary();
      invalidateCache();
      openVillageInfirmaryModal();
    } else if (action === "emergencyRecovery") {
      if (typeof useEmergencyRecovery === "function") useEmergencyRecovery();
      invalidateCache();
      openVillageInfirmaryModal();
    } else if (action === "upgradeEquip") {
      if (typeof upgradeEquipmentForge === "function") upgradeEquipmentForge(param);
      invalidateCache();
      openVillageForgeCampModal("forge");
    } else if (action === "assignTraining") {
      if (typeof assignTrainingSlot === "function") assignTrainingSlot(param);
      invalidateCache();
      openVillageForgeCampModal("training");
    } else if (action === "removeTraining") {
      if (typeof removeTrainingSlot === "function") removeTrainingSlot(param);
      invalidateCache();
      openVillageForgeCampModal("training");
    }
  }

  function onModalClosed() {
    activeModalKind = null;
    if (inputCtrl) inputCtrl.reset();
    doorCooldownUntil = Math.max(doorCooldownUntil, performance.now() + 900);
    invalidateCache();
    const sub = getSub();
    if (sub && typeof sub.isInside === "function" && sub.isInside() && typeof sub.onModalClosed === "function") sub.onModalClosed();
  }

  function closeBuildingModal() {
    activeModalKind = null;
    if (inputCtrl) inputCtrl.reset();
    doorCooldownUntil = performance.now() + 1200;
    invalidateCache();
    if (typeof closeModal === "function") closeModal();
    const sub = getSub();
    if (sub && typeof sub.isInside === "function" && sub.isInside() && typeof sub.onModalClosed === "function") sub.onModalClosed();
  }

  function handleWestVillageExit() {
    const rs = (westGate && westGate.returnSpawn) || { x: 2, y: 13, dir: "right" };
    lastAutoDoorId = null; snapSpawnPose(rs.x, rs.y, rs.dir || "right", null);
    if (typeof playSFX === "function") playSFX("door");
    if (typeof window.setMusicState === "function") window.setMusicState("village");
    if (typeof window !== "undefined" && window.PauseMenu && typeof window.PauseMenu.showZoneBanner === "function") window.PauseMenu.showZoneBanner("Village Central", "🏘️");
  }
  function enterWestVillage() {
    const VW = getVW(); if (!VW || !westGate || !westGate.enabled) return false;
    closeDialogue(); doorCooldownUntil = performance.now() + 1200;
    if (mover) mover.clearPath(); else player.path = [];
    player.moving = false; if (inputCtrl) inputCtrl.reset();
    const ok = VW.enter({ root, escHtml, onExitComplete: handleWestVillageExit });
    if (ok) { clearVillageFade(); if (typeof playSFX === "function") playSFX("door"); }
    return ok;
  }
  function handleAdventureHubExit() {
    const rs = (exitGate && exitGate.returnSpawn) || { x: 15, y: 24, dir: "up" };
    lastAutoDoorId = null; snapSpawnPose(rs.x, rs.y, rs.dir || "up", null);
    if (typeof playSFX === "function") playSFX("door");
    if (typeof window.setMusicState === "function") window.setMusicState("village");
    if (typeof window !== "undefined" && window.PauseMenu && typeof window.PauseMenu.showZoneBanner === "function") window.PauseMenu.showZoneBanner("Village Central", "🏘️");
  }
  function launchBiomeFromHub(zoneId) {
    stopLoop({ keepMusic: true });
    if (typeof WorldExplore !== "undefined" && WorldExplore && typeof WorldExplore.start === "function") WorldExplore.start(zoneId);
  }
  function enterAdventureHub(enterOpts) {
    const VH = getVH(); if (!VH) return false;
    closeDialogue(); doorCooldownUntil = performance.now() + 1200;
    if (mover) mover.clearPath(); else player.path = [];
    player.moving = false; if (inputCtrl) inputCtrl.reset();
    const ok = VH.enter({ root, escHtml, launchBiome: launchBiomeFromHub, onExitComplete: handleAdventureHubExit }, enterOpts);
    if (ok) { clearVillageFade(); if (!enterOpts?.returnZoneId && typeof playSFX === "function") playSFX("exit_gate"); }
    return ok;
  }
  function handleSanctuaryExit() {
    const rs = (northGate && northGate.returnSpawn) || { x: 17, y: 2, dir: "down" };
    lastAutoDoorId = null; snapSpawnPose(rs.x, rs.y, rs.dir || "down", null);
    if (typeof playSFX === "function") playSFX("door");
    if (typeof window.setMusicState === "function") window.setMusicState("village");
  }
  function enterSanctuary() {
    const VS = getVS(); if (!VS || !northGate || !northGate.enabled) return false;
    closeDialogue(); doorCooldownUntil = performance.now() + 1200;
    if (mover) mover.clearPath(); else player.path = [];
    player.moving = false; if (inputCtrl) inputCtrl.reset();
    const ok = VS.enter({ root, escHtml, openDojoTab: () => { stopLoop(); if (typeof switchTab === "function") switchTab("dojo"); }, openDojoInterior: (b, cb) => enterBuilding(b, { onExitComplete: cb }), onExitComplete: handleSanctuaryExit });
    if (ok) { clearVillageFade(); if (typeof playSFX === "function") playSFX("door"); }
    return ok;
  }
  function handleInteriorExit(exitBuilding) {
    const b = exitBuilding || null;
    if (b && b.door) {
      lastAutoDoorId = b.id;
      snapSpawnPose(b.door.x, b.door.y, "down", null);
    } else {
      doorCooldownUntil = performance.now() + 1200;
      cameraReady = false;
      invalidateCache();
      updateActionButtonUI();
    }
    if (inputCtrl) inputCtrl.reset();
    if (typeof playSFX === "function") playSFX("door");
    if (typeof window.setMusicState === "function") window.setMusicState("village");
  }

  function enterBuilding(buildingOrId, enterOpts) {
    const b = typeof buildingOrId === "string"
      ? buildings.find(item => item.id === buildingOrId)
      : buildingOrId;
    if (!b) return false;
    const silent = Boolean(enterOpts && enterOpts.silentSfx);
    closeDialogue();
    doorCooldownUntil = performance.now() + 1200;
    lastAutoDoorId = b.id;
    if (mover) mover.clearPath();
    else player.path = [];
    player.moving = false;
    if (inputCtrl) inputCtrl.reset();

    const VI = getVI();
    if (VI && typeof VI.hasInterior === "function" && VI.hasInterior(b.id)) {
      const entered = VI.enter(b, {
        root,
        escHtml,
        isInfirmaryAlert,
        invalidateCache,
        openInfirmaryModal: openVillageInfirmaryModal,
        openShopModal: () => {
          activeModalKind = "shop";
          if (typeof openShopModal === "function") openShopModal();
          else activeModalKind = null;
        },
        openHQModal: openVillageHQModal,
        openForgeModal: (subTab) => openVillageForgeCampModal(subTab || "forge"),
        openTowerModal: () => openVillageTowerModal(0),
        openTab: (tabId) => { stopLoop(); if (typeof switchTab === "function") switchTab(tabId); },
        onExitComplete: (enterOpts && enterOpts.onExitComplete) || handleInteriorExit
      });
      if (entered) {
        clearVillageFade();
        if (!silent && typeof playSFX === "function") playSFX("door");
        if (typeof window.setMusicState === "function") window.setMusicState("interior");
        return true;
      }
    }
    if (!silent && typeof playSFX === "function") playSFX("click");

    if (b.id === "hq") openVillageHQModal();
    else if (b.id === "tower") openVillageTowerModal(0);
    else if (b.id === "infirmary") openVillageInfirmaryModal();
    else if (b.id === "forge") openVillageForgeCampModal("forge");
    else if (b.id === "shop") { activeModalKind = "shop"; if (typeof openShopModal === "function") openShopModal(); else activeModalKind = null; }
    else {
      const tabMap = { synthesis: "synthesis", dojo: "dojo", enclosure: "team" };
      if (tabMap[b.id]) { stopLoop(); if (typeof switchTab === "function") switchTab(tabMap[b.id]); }
    }
  }

  // --- PATROUILLES LÉGÈRES DES PNJ & RENDU PIXEL-ART ---
  function updateNpcs(ts, dt) {
    const px = Math.round(player.x), py = Math.round(player.y);
    const dtSafe = Number.isFinite(dt) ? Math.max(0, Math.min(0.05, dt)) : (1 / 60);
    const npcLerp = 1 - Math.pow(1 - 0.22, dtSafe * 60);

    for (const n of npcs) {
      // Interpolation visuelle fluide normalisée par dt
      n.fx += (n.x - n.fx) * npcLerp;
      n.fy += (n.y - n.fy) * npcLerp;
      if (Math.abs(n.x - n.fx) < 0.02) n.fx = n.x;
      if (Math.abs(n.y - n.fy) < 0.02) n.fy = n.y;

      if (!n.wanderRadius || n.wanderRadius <= 0) continue;
      if (activeDialogueNpc || activeModalKind) continue;
      const distPlayer = Math.abs(px - n.x) + Math.abs(py - n.y);
      if (distPlayer <= 1) continue;
      if (ts < n.nextMoveAt) continue;

      n.nextMoveAt = ts + 2200 + Math.floor(Math.random() * 1400);
      const candidates = [
        [0, -1, "up"],
        [0, 1, "down"],
        [-1, 0, "left"],
        [1, 0, "right"]
      ];
      // Mélange léger pour des pas naturels
      for (let i = candidates.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = candidates[i];
        candidates[i] = candidates[j];
        candidates[j] = tmp;
      }
      for (const [dx, dy, dir] of candidates) {
        const nx = n.x + dx;
        const ny = n.y + dy;
        const homeDist = Math.abs(nx - n.homeX) + Math.abs(ny - n.homeY);
        if (homeDist > n.wanderRadius) continue;
        if (isDoorTile(nx, ny) || isQuestBoardTile(nx, ny) || isExitTriggerTile(nx, ny)) continue;
        if (nx === px && ny === py) continue;
        if (!walkable(nx, ny)) continue;
        n.x = nx;
        n.y = ny;
        n.dir = dir;
        break;
      }
    }
  }

  window._Village2DInternal = {
    get ctx() { return ctx; }, set ctx(v) { ctx = v; },
    get canvas() { return canvas; },
    get active() { return active; },
    get anim() { return anim; },
    get cameraReady() { return cameraReady; }, set cameraReady(v) { cameraReady = v; },
    get tileCache() { return tileCache; }, set tileCache(v) { tileCache = v; },
    get nearbyBuilding() { return nearbyBuilding; },
    get nearbyExitGate() { return nearbyExitGate; },
    get nearbyNorthGate() { return nearbyNorthGate; },
    player, companionVis, follower, buildings, npcs, map, camera,
    questBoard, exitGate, northGate, westGate, fountainSpec, wellSpec, waterLilies, lanternCoords, benchSpecs, hedgeSpecs, flowerbedSpecs, decorTreeSet, decorTreeMap, fenceSpecs, statusCache,
    drawAtlasSprite, drawShadow, ensureAmbientField, getBuildingTier,
    getVI, getVillageFadeAlpha, refreshStatusCache, moveTo
  };

  function initTileCache() {
    if (window.Village2DRender) window.Village2DRender.initTileCache();
  }
  function draw(dt) {
    if (window.Village2DRender) window.Village2DRender.draw(dt);
  }

  function updateProximityAndDoor(ts) {
    const px = Math.round(player.x), py = Math.round(player.y);
    const prox = getAdjacentOrStandingDoor(px, py);
    const newNearby = prox ? prox.building : null;
    const newNpc = getAdjacentNpc(px, py);
    const newQb = getAdjacentQuestBoard(px, py), newExit = isNearExitGate(px, py), newNorth = isNearNorthGate(px, py), newWest = isNearWestGate(px, py);
    const bChanged = (newNearby && !nearbyBuilding) || (!newNearby && nearbyBuilding) || (newNearby && nearbyBuilding && newNearby.id !== nearbyBuilding.id);
    const nChanged = (newNpc && !nearbyNpc) || (!newNpc && nearbyNpc) || (newNpc && nearbyNpc && newNpc.id !== nearbyNpc.id);
    if (bChanged || nChanged || newQb !== nearbyQuestBoard || newExit !== nearbyExitGate || newNorth !== nearbyNorthGate || newWest !== nearbyWestGate) {
      nearbyBuilding = newNearby; nearbyNpc = newNpc; nearbyQuestBoard = newQb; nearbyExitGate = newExit; nearbyNorthGate = newNorth; nearbyWestGate = newWest;
      updateActionButtonUI();
    }

    // Si un dialogue était ouvert et que le joueur s'est éloigné de ce PNJ, fermer proprement.
    if (activeDialogueNpc) {
      const dlgNpcObj = npcs.find(n => n.id === activeDialogueNpc.id);
      if (!dlgNpcObj || Math.abs(px - dlgNpcObj.x) + Math.abs(py - dlgNpcObj.y) > 1) {
        closeDialogue();
      }
    }

    const pathDone = !player.path || player.path.length === 0;
    // Ouverture automatique au terme d'un tap direct sur le Panneau des Quêtes
    if (pendingOpenQuestBoard && pathDone) {
      pendingOpenQuestBoard = false;
      if (getAdjacentQuestBoard(px, py)) {
        openQuestBoardModal();
        return;
      }
    }

    // Ouverture automatique au terme d'un tap direct sur un PNJ
    if (pendingTalkNpcId && pathDone) {
      const targetNpc = npcs.find(n => n.id === pendingTalkNpcId);
      pendingTalkNpcId = null;
      if (targetNpc && Math.abs(px - targetNpc.x) + Math.abs(py - targetNpc.y) === 1) {
        talkToNpc(targetNpc);
        return;
      }
    }

    if (!prox || !prox.onDoor) {
      lastAutoDoorId = null;
    }

    // Déclenchement automatique au pas sur le seuil (avec anti-rebond 1,2 s, compatible marche continue et tap-to-move).
    const nowMs = (typeof performance !== "undefined" && typeof performance.now === "function") ? performance.now() : ts;
    if (prox && prox.onDoor && !activeDialogueNpc && !isVillageOverlayBlocking() && nowMs >= doorCooldownUntil && lastAutoDoorId !== prox.building.id) {
      const refDoor = prox.doorTile || prox.building.door;
      const distDoor = Math.hypot(player.x - refDoor.x, player.y - refDoor.y);
      if (!player.moving || distDoor < 0.36) {
        enterBuilding(prox.building);
        return;
      }
    }
    if (isExitTriggerTile(px, py) && !activeDialogueNpc && !isVillageOverlayBlocking() && nowMs >= doorCooldownUntil) {
      if (!player.moving || Math.hypot(player.x - px, player.y - py) < 0.42) { triggerVillageExit(); return; }
    }
    if (isNorthGateTile(px, py) && !activeDialogueNpc && !isVillageOverlayBlocking() && nowMs >= doorCooldownUntil) {
      if (!player.moving || Math.hypot(player.x - px, player.y - py) < 0.42) { enterSanctuary(); return; }
    }
    if (isWestGateTile(px, py) && !activeDialogueNpc && !isVillageOverlayBlocking() && nowMs >= doorCooldownUntil) {
      if (!player.moving || Math.hypot(player.x - px, player.y - py) < 0.42) enterWestVillage();
    }
  }

  function updateActionButtonUI() {
    if (!root) return;
    const questBtn = root.querySelector("#village2d-quest-action");
    const doorBtn = root.querySelector("#village2d-door-action");
    const npcBtn = root.querySelector("#village2d-npc-action");

    if (questBtn) {
      if (nearbyQuestBoard) {
        const quests = getActiveVillageQuests(true);
        const activeCount = quests.filter(q => q && !q.claimed).length;
        const countLabel = activeCount > 1 ? `${activeCount} actives` : `${activeCount} active`;
        const ready = statusCache.hasReadyQuest;
        questBtn.style.display = "flex";
        questBtn.innerHTML = typeof TPL.questActionButton === "function" ? TPL.questActionButton(ready, countLabel) : "";
      } else {
        questBtn.style.display = "none";
      }
    }

    if (npcBtn) {
      if (nearbyNpc) {
        const npcReady = getNpcReadyQuest(nearbyNpc.id);
        npcBtn.style.display = "flex";
        npcBtn.innerHTML = typeof TPL.npcActionButton === "function" ? TPL.npcActionButton(nearbyNpc.name, !!npcReady, escHtml) : "";
      } else {
        npcBtn.style.display = "none";
      }
    }

    if (doorBtn) {
      if (nearbyBuilding) {
        doorBtn.style.display = "flex";
        doorBtn.innerHTML = typeof TPL.doorActionButton === "function" ? TPL.doorActionButton(nearbyBuilding.name, escHtml) : "";
      } else if (nearbyNorthGate && northGate) {
        doorBtn.style.display = "flex";
        doorBtn.innerHTML = TPL.northGateActionButton ? TPL.northGateActionButton(northGate.shortName, escHtml) : "⛩️ Sanctuaire";
      } else if (nearbyWestGate && westGate) {
        doorBtn.style.display = "flex";
        doorBtn.innerHTML = TPL.westGateActionButton ? TPL.westGateActionButton(westGate.name, escHtml) : "🌸 Les Jardins du Bourg";
      } else if (nearbyExitGate && exitGate) {
        doorBtn.style.display = "flex";
        doorBtn.innerHTML = typeof TPL.exitGateActionButton === "function" ? TPL.exitGateActionButton(exitGate.name, escHtml) : "🧭 Sortir vers l'Aventure";
      } else {
        doorBtn.style.display = "none";
      }
    }
  }

  function tick(dt, ts) {
    if (!active) return;
    const dtSafe = dt > 0 ? dt : 0;
    anim = ts;

    const af = ensureAmbientField();
    const VI = getSub();
    if (VI) {
      const viCanControl = !isVillageOverlayBlocking() && !VI.isTransitioning()
        && (typeof VI.isDialogueOpen !== "function" || !VI.isDialogueOpen());
      const viVec = (viCanControl && inputCtrl && typeof inputCtrl.getVector === "function")
        ? inputCtrl.getVector()
        : { dx: 0, dy: 0, mag: 0 };
      VI.update(ts, dtSafe, viVec);
      if (VI.isInside()) {
        VI.draw(ctx, canvas, dtSafe, anim);
        return;
      }
      if (VI.isTransitioning()) {
        if (af) af.update(dtSafe);
        const vwBg = getVW(), vsBg = getVS();
        if (VI === getVI() && vwBg && vwBg.isInside()) vwBg.draw(ctx, canvas, dtSafe, anim);
        else if (VI === getVI() && vsBg && vsBg.isInside()) vsBg.draw(ctx, canvas, dtSafe, anim);
        else draw(dtSafe);
        VI.drawTransitionOverlay(ctx, (camera && camera.viewW) || VIEW_W, (camera && camera.viewH) || VIEW_H);
        return;
      }
      const nextSub = getSub();
      if (nextSub && nextSub !== VI && nextSub.isActive()) {
        if (inputCtrl) inputCtrl.reset();
        nextSub.update(ts, dtSafe, { dx: 0, dy: 0, mag: 0 });
        if (nextSub.isInside()) nextSub.draw(ctx, canvas, dtSafe, anim);
        return;
      }
    }

    if (sceneFadeInSec > 0) sceneFadeInSec = Math.max(0, sceneFadeInSec - dtSafe);
    if (sceneFadeCtrl && typeof sceneFadeCtrl.update === "function") sceneFadeCtrl.update(dtSafe);
    updateNpcs(ts, dtSafe);
    if (af) af.update(dtSafe);

    const canControl = !isVillageOverlayBlocking() && !activeDialogueNpc;
    const inputVec = (canControl && inputCtrl && typeof inputCtrl.getVector === "function")
      ? inputCtrl.getVector()
      : { dx: 0, dy: 0, mag: 0 };
    if (inputVec.mag > 0) {
      pendingTalkNpcId = null;
      pendingOpenQuestBoard = false;
    } else if (Array.isArray(player.path) && player.path.length > 0) {
      // Si un PNJ a bougé sur la prochaine case du trajet tap-to-move, recalculer proprement
      const nextWp = player.path[0];
      const nCol = Array.isArray(nextWp) ? nextWp[0] : nextWp.col;
      const nRow = Array.isArray(nextWp) ? nextWp[1] : nextWp.row;
      if (!walkable(Math.round(nCol), Math.round(nRow))) {
        const dest = player.path[player.path.length - 1];
        const dCol = Array.isArray(dest) ? dest[0] : dest.col;
        const dRow = Array.isArray(dest) ? dest[1] : dest.row;
        const recomputed = walkable(Math.round(dCol), Math.round(dRow))
          ? bfs(Math.round(player.x), Math.round(player.y), Math.round(dCol), Math.round(dRow))
          : [];
        if (mover) mover.setPath(recomputed);
        else player.path = recomputed;
      }
    }

    if (canControl && mover) {
      mover.update(inputVec, dtSafe, walkable, {
        speed: MOVE_SPEED,
        radius: PLAYER_RADIUS,
        cornerSlideAssist: CORNER_SLIDE
      });
    } else {
      player.moving = false;
    }
    player.fx = player.x;
    player.fy = player.y;
    player.prevTileX = Math.round(player.x);
    player.prevTileY = Math.round(player.y);

    // Lot 2B-1 : compagnon suiveur supprimé du Village

    updateProximityAndDoor(ts);
    if (!active) return;
    const subAfter = getSub();
    if (subAfter && subAfter.isActive()) {
      draw(dtSafe);
      subAfter.drawTransitionOverlay(ctx, (camera && camera.viewW) || VIEW_W, (camera && camera.viewH) || VIEW_H);
      return;
    }
    draw(dtSafe);
  }

  function handleTapTile(tx, ty) {
    if (!canvas) return;
    const VI = getSub();
    if (VI) {
      if (VI.isInside() && !VI.isTransitioning() && typeof VI.onTapTile === "function") VI.onTapTile(tx, ty);
      return;
    }
    if (activeDialogueNpc) closeDialogue();

    // Si le joueur touche le Panneau des Quêtes : ouvrir directement si adjacent, sinon s'en approcher
    if (isQuestBoardTile(tx, ty)) {
      const px = Math.round(player.x), py = Math.round(player.y);
      if (getAdjacentQuestBoard(px, py)) { openQuestBoardModal(); return; }
      const adjTiles = [
        [questBoard.x, questBoard.y - 1], [questBoard.x + 1, questBoard.y],
        [questBoard.x, questBoard.y + 1], [questBoard.x - 1, questBoard.y]
      ].filter(([ax, ay]) => walkable(ax, ay));
      adjTiles.sort((a, b) => (Math.abs(a[0] - px) + Math.abs(a[1] - py)) - (Math.abs(b[0] - px) + Math.abs(b[1] - py)));
      if (adjTiles.length > 0 && moveTo(adjTiles[0][0], adjTiles[0][1])) {
        pendingTalkNpcId = null;
        pendingOpenQuestBoard = true;
      }
      return;
    }

    // Si le joueur touche un PNJ : parler directement s'il est adjacent, sinon s'en approcher puis parler
    const tappedNpc = getNpcAt(tx, ty);
    if (tappedNpc) {
      const px = Math.round(player.x), py = Math.round(player.y);
      if (Math.abs(px - tappedNpc.x) + Math.abs(py - tappedNpc.y) === 1) { talkToNpc(tappedNpc); return; }
      const adjTiles = [
        [tappedNpc.x, tappedNpc.y + 1], [tappedNpc.x, tappedNpc.y - 1],
        [tappedNpc.x - 1, tappedNpc.y], [tappedNpc.x + 1, tappedNpc.y]
      ].filter(([ax, ay]) => walkable(ax, ay));
      adjTiles.sort((a, b) => (Math.abs(a[0] - px) + Math.abs(a[1] - py)) - (Math.abs(b[0] - px) + Math.abs(b[1] - py)));
      if (adjTiles.length > 0 && moveTo(adjTiles[0][0], adjTiles[0][1])) {
        pendingTalkNpcId = tappedNpc.id;
      }
      return;
    }

    // Si le joueur touche un bâtiment : rejoindre automatiquement son seuil centré
    const tappedBld = buildings.find(b => {
      const ins = Number.isFinite(b.solidInsetX) ? Math.max(0, b.solidInsetX) : 0;
      return tx >= b.x + ins && tx < b.x + b.w - ins && ty >= b.y && ty < b.y + b.h;
    });
    if (tappedBld) {
      const dts = getBuildingDoorTiles(tappedBld).filter(d => walkable(d.x, d.y));
      if (dts.length) {
        dts.sort((a, c) => (Math.abs(a.x - tx) + Math.abs(a.y - ty)) - (Math.abs(c.x - tx) + Math.abs(c.y - ty)));
        pendingTalkNpcId = null;
        pendingOpenQuestBoard = false;
        moveTo(dts[0].x, dts[0].y);
        return;
      }
    }

    // Si le joueur touche la bouche de la Grotte du Dojo : marcher sur la case d'entrée
    if (northGate && northGate.enabled && (northGate.archTiles || []).some(([ax, ay]) => ax === tx && ay === ty)) {
      if (walkable(tx, 1)) {
        pendingTalkNpcId = null;
        pendingOpenQuestBoard = false;
        moveTo(tx, 1);
        return;
      }
    }

    pendingTalkNpcId = null;
    pendingOpenQuestBoard = false;
    moveTo(tx, ty);
  }

  function handleActionInput() {
    if (activeModalKind) return;
    const VI = getSub();
    if (VI) {
      if (VI.isInside() && !VI.isTransitioning() && typeof VI.triggerAction === "function") VI.triggerAction();
      return;
    }
    if (activeDialogueNpc) { closeDialogue(); return; }
    if (nearbyQuestBoard) { openQuestBoardModal(); return; }
    if (nearbyNpc) { talkToNpc(nearbyNpc); return; }
    if (nearbyBuilding) { enterBuilding(nearbyBuilding); return; }
    if (nearbyNorthGate) { enterSanctuary(); return; }
    if (nearbyWestGate) { enterWestVillage(); return; }
    if (nearbyExitGate) { triggerVillageExit(); }
  }

  function mount(container) {
    stopLoop({ keepMusic: true });

    const target = container || document.body;
    const isFullscreen = target === document.body;
    root = document.createElement("div");
    active = true;
    activeModalKind = null;
    activeDialogueNpc = null;
    pendingTalkNpcId = null;
    pendingOpenQuestBoard = false;
    invalidateCache();
    const VI = getVI(); if (VI && typeof VI.reset === "function") VI.reset();
    const VS = getVS(); if (VS && typeof VS.reset === "function") VS.reset();
    const VW = getVW(); if (VW && typeof VW.reset === "function") VW.reset();

    root.className = isFullscreen ? "" : "flex-1 min-h-0 w-full flex flex-col";
    root.innerHTML = typeof TPL.mountShell === "function" ? TPL.mountShell(isFullscreen) : "";
    target.appendChild(root);
    canvas = root.querySelector("#village2d-canvas");
    const vp = (ME && ME.Viewport) ? ME.Viewport.setupCanvas(canvas, { logicalW: VIEW_W, logicalH: VIEW_H }) : null;
    ctx = (vp && vp.ctx) || canvas.getContext("2d");

    if (!initialized) {
      initMap();
      initialized = true;
    }
    registerVillageZones();
    initTileCache();
    if (typeof window !== "undefined" && window.TileAtlas && typeof window.TileAtlas.loadSheet === "function") {
      window.TileAtlas.loadSheet("village").then(r => { if (r && r.ok) { tileCache = null; initTileCache(); } });
      window.TileAtlas.loadSheet("characters").then(() => {});
      if (typeof window.TileAtlas.loadFdrSheet === "function") {
        window.TileAtlas.loadFdrSheet("fdr_caves").then(() => {});
      }
    }
    const afInit = ensureAmbientField();
    if (afInit) afInit.reset();
    cameraReady = false;
    if (follower) {
      follower.snapTo(companionVis.fx, companionVis.fy, player.dir);
    }

    const exitBtn = root.querySelector("#village2d-exit");
    if (exitBtn) {
      exitBtn.addEventListener("click", () => {
        stopLoop();
        if (typeof window.renderCurrentTab === "function") window.renderCurrentTab();
      });
    }
    const questBtn = root.querySelector("#village2d-quest-action");
    if (questBtn) {
      questBtn.addEventListener("click", () => {
        if (nearbyQuestBoard) openQuestBoardModal();
      });
    }
    const npcBtn = root.querySelector("#village2d-npc-action");
    if (npcBtn) {
      npcBtn.addEventListener("click", () => {
        const viNow = getSub();
        if (viNow) { if (viNow.isInside()) viNow.triggerNpcAction(); return; }
        if (nearbyNpc) talkToNpc(nearbyNpc);
      });
    }
    const doorBtn = root.querySelector("#village2d-door-action");
    if (doorBtn) {
      doorBtn.addEventListener("click", () => {
        const viNow = getSub();
        if (viNow) { if (viNow.isInside()) viNow.triggerExitAction(); return; }
        if (nearbyBuilding) enterBuilding(nearbyBuilding);
        else if (nearbyNorthGate) enterSanctuary();
        else if (nearbyWestGate) enterWestVillage();
        else if (nearbyExitGate) triggerVillageExit();
      });
    }
    const dpadBtns = root.querySelectorAll("[data-dir]");
    dpadBtns.forEach(b => {
      b.addEventListener("click", () => {
        const [dx, dy] = b.dataset.dir.split(",").map(Number);
        const viNow = getSub();
        if (viNow) {
          if (viNow.isInside() && !viNow.isTransitioning()) viNow.stepDir(dx, dy);
          return;
        }
        if (activeDialogueNpc) closeDialogue();
        pendingTalkNpcId = null;
        pendingOpenQuestBoard = false;
        if (mover) mover.clearPath();
        else player.path = [];
        moveTo(Math.round(player.x) + dx, Math.round(player.y) + dy);
      });
    });

    if (ME && typeof ME.createInputController === "function") {
      inputCtrl = ME.createInputController({
        canvas,
        getCamera: () => { const s = getSub(); return (s && s.isInside() && s.getCamera) ? s.getCamera() : camera; },
        getViewportOpts: () => {
          const s = getSub();
          return (s && s.isInside())
            ? { logicalW: VIEW_W, logicalH: VIEW_H, tilePx: TILE, mapW: s.W || 0, mapH: s.H || 0 }
            : { logicalW: VIEW_W, logicalH: VIEW_H, tilePx: TILE, mapW: W, mapH: H };
        },
        getPlayerScreenPosition: () => {
          if (!canvas || !ME || !ME.Viewport || typeof ME.Viewport.worldToScreen !== "function") return null;
          const subNow = getSub();
          if (subNow && subNow.isInside() && typeof subNow.getPlayerWorldPos === "function") {
            const pPos = subNow.getPlayerWorldPos();
            const rCam = typeof subNow.getCamera === "function" ? subNow.getCamera() : null;
            return ME.Viewport.worldToScreen(canvas, pPos.x, pPos.y, rCam, { logicalW: VIEW_W, logicalH: VIEW_H });
          }
          return ME.Viewport.worldToScreen(canvas, (player.x + 0.5) * TILE, (player.y + 0.5) * TILE, camera, { logicalW: VIEW_W, logicalH: VIEW_H });
        },
        onTapTile: handleTapTile,
        onAction: handleActionInput,
        shouldIgnoreKey: (e) => {
          if (isVillageOverlayBlocking()) return true;
          const viNow = getSub(), isDir = Boolean(MC.KEY_DIRECTIONS && MC.KEY_DIRECTIONS[e.key]);
          if (viNow) return viNow.isTransitioning() || Boolean(isDir && viNow.isDialogueOpen && viNow.isDialogueOpen());
          return Boolean(isDir && activeDialogueNpc);
        }
      });
      inputCtrl.attach();
      const joyHost = (canvas && canvas.parentElement) || root;
      if (joyHost && window.getComputedStyle && window.getComputedStyle(joyHost).position === "static") joyHost.style.position = "relative";
      const joyZone = inputCtrl.mountJoystick(joyHost);
      if (joyZone && dpadBtns.length) {
        const dp = dpadBtns[0].parentElement;
        if (dp && dp !== root && dp !== joyHost && !dp.contains(canvas) && !dp.querySelector("[id^='village2d-']")) dp.style.display = "none"; else dpadBtns.forEach(b => { b.style.display = "none"; });
      }
    }

    escapeHandler = (e) => {
      if (e.key !== "Escape" || activeModalKind) return;
      if (typeof window !== "undefined" && window.PauseMenu && typeof window.PauseMenu.isOpen === "function" && window.PauseMenu.isOpen()) return;
      const viNow = getSub();
      if (viNow) {
        if (viNow.isInside() && !viNow.isTransitioning() && typeof viNow.isDialogueOpen === "function" && viNow.isDialogueOpen()) {
          e.preventDefault();
          viNow.closeDialogue();
        }
        return;
      }
      if (activeDialogueNpc) {
        e.preventDefault();
        closeDialogue();
      }
    };
    window.addEventListener("keydown", escapeHandler);
    resizeHandler = () => {
      if (!active || !canvas || !ME || !ME.Viewport) return;
      const vpResize = (MR && typeof MR.prepareCanvas === "function")
        ? MR.prepareCanvas(canvas, { logicalW: VIEW_W, logicalH: VIEW_H })
        : ME.Viewport.setupCanvas(canvas, { logicalW: VIEW_W, logicalH: VIEW_H });
      if (vpResize && vpResize.ctx) ctx = vpResize.ctx;
      if (typeof camera.snapTo === "function") {
        camera.snapTo((player.x + 0.5) * TILE, (player.y + 0.5) * TILE);
        cameraReady = true;
      }
    };
    window.addEventListener("resize", resizeHandler);
    window.addEventListener("orientationchange", resizeHandler);

    pendingOpenQuestBoard = false;
    const prox = getAdjacentOrStandingDoor(Math.round(player.x), Math.round(player.y));
    nearbyBuilding = prox ? prox.building : null;
    nearbyNpc = getAdjacentNpc(Math.round(player.x), Math.round(player.y));
    nearbyQuestBoard = getAdjacentQuestBoard(Math.round(player.x), Math.round(player.y));
    nearbyExitGate = isNearExitGate(Math.round(player.x), Math.round(player.y));
    nearbyNorthGate = isNearNorthGate(Math.round(player.x), Math.round(player.y));
    nearbyWestGate = isNearWestGate(Math.round(player.x), Math.round(player.y));
    doorCooldownUntil = Math.max(doorCooldownUntil, performance.now() + 600);
    updateActionButtonUI();

    const pendingSpawn = (typeof window !== "undefined" && window._pendingVillageSpawn) ? window._pendingVillageSpawn : null;
    if (pendingSpawn) {
      window._pendingVillageSpawn = null;
      enterWithSpawn(pendingSpawn.mode, pendingSpawn.opts);
    } else {
      if (typeof camera.snapTo === "function") {
        camera.snapTo((player.x + 0.5) * TILE, (player.y + 0.5) * TILE);
        cameraReady = true;
      }
      if (typeof window.setMusicState === "function") {
        const viNow = getVI();
        window.setMusicState(viNow && typeof viNow.isInside === "function" && viNow.isInside() ? "interior" : "village");
      }
    }

    if (ME && typeof ME.createLoop === "function") {
      loop = ME.createLoop(tick);
      loop.start();
    }
    if (typeof requestAnimationFrame === "function") {
      requestAnimationFrame(() => { if (active && resizeHandler) resizeHandler(); });
    }
  }

  function stopLoop(opts) {
    const o = (opts && typeof opts === "object") ? opts : {};
    active = false;
    cameraReady = false;
    sceneFadeInSec = 0;
    if (sceneFadeCtrl && typeof sceneFadeCtrl.reset === "function") sceneFadeCtrl.reset();
    const VI = getVI(); if (VI && VI.reset) VI.reset();
    const VS = getVS(); if (VS && VS.reset) VS.reset();
    const VW = getVW(); if (VW && VW.reset) VW.reset();
    const VH = getVH(); if (VH && VH.reset) VH.reset();
    activeModalKind = null;
    activeDialogueNpc = null;
    pendingTalkNpcId = null;
    pendingOpenQuestBoard = false;
    if (mover) mover.clearPath();
    else player.path = [];
    player.moving = false;
    if (loop) {
      loop.stop();
      loop = null;
    }
    if (inputCtrl) {
      inputCtrl.detach();
      inputCtrl = null;
    }
    if (escapeHandler) {
      window.removeEventListener("keydown", escapeHandler);
      escapeHandler = null;
    }
    if (resizeHandler) {
      window.removeEventListener("resize", resizeHandler);
      window.removeEventListener("orientationchange", resizeHandler);
      resizeHandler = null;
    }
    canvas = null;
    if (root && root.parentNode) root.parentNode.removeChild(root);
    ctx = null;
    root = null;
    if (!o.keepMusic && typeof window.stopMusic === "function") {
      window.stopMusic();
    }
  }

  function placeAt(x, y) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
    const VI = getVI();
    if (VI && VI.isActive() && typeof VI.reset === "function") VI.reset();
    if (!initialized) { initMap(); initialized = true; }
    if (!walkable(x, y)) return false;
    const compAdj = [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].find(([cx, cy]) => walkable(cx, cy));
    syncPlayerAndCompanionPos(x, y, player.dir, compAdj ? compAdj[0] : companion.x, compAdj ? compAdj[1] : companion.y);
    cameraReady = false;
    return true;
  }

  function snapSpawnPose(x, y, dir, compPref) {
    if (!initialized) { initMap(); initialized = true; }
    pendingTalkNpcId = null; pendingOpenQuestBoard = false;
    if (inputCtrl) inputCtrl.reset();
    const comp = (compPref && walkable(compPref.x, compPref.y)) ? [compPref.x, compPref.y]
      : [[x - 1, y], [x + 1, y], [x, y + 1], [x, y - 1]].find(([cx, cy]) => walkable(cx, cy));
    syncPlayerAndCompanionPos(x, y, dir || "down", comp ? comp[0] : companion.x, comp ? comp[1] : companion.y);
    if (typeof camera.snapTo === "function") {
      camera.snapTo((player.x + 0.5) * TILE, (player.y + 0.5) * TILE);
      cameraReady = true;
    }
    doorCooldownUntil = performance.now() + 1200;
    const rx = Math.round(player.x), ry = Math.round(player.y), prox = getAdjacentOrStandingDoor(rx, ry);
    nearbyBuilding = prox ? prox.building : null; nearbyNpc = getAdjacentNpc(rx, ry);
    nearbyQuestBoard = getAdjacentQuestBoard(rx, ry); nearbyExitGate = isNearExitGate(rx, ry);
    nearbyNorthGate = isNearNorthGate(rx, ry);
    invalidateCache(); updateActionButtonUI();
  }

  function enterWithSpawn(spawnMode, opts) {
    const mode = spawnMode || "plaza", o = (opts && typeof opts === "object") ? opts : {};
    if (!active) { if (typeof window !== "undefined") window._pendingVillageSpawn = { mode, opts: o }; return false; }
    const VI = getVI();
    const setMus = (m) => { if (typeof window.setMusicState === "function") window.setMusicState(m); };
    const showZone = (lbl, ic) => { if (typeof window !== "undefined" && window.PauseMenu && typeof window.PauseMenu.showZoneBanner === "function") window.PauseMenu.showZoneBanner(lbl, ic); };
    closeDialogue();
    if (VI && VI.isActive && VI.isActive() && VI.reset) VI.reset();
    const VS = getVS(); if (VS && VS.isActive && VS.isActive() && VS.reset) VS.reset();
    const VW = getVW(); if (VW && VW.isActive && VW.isActive() && VW.reset) VW.reset();
    const VH = getVH(); if (VH && VH.isActive && VH.isActive() && VH.reset) VH.reset();
    if (!o.skipFade && mode !== "infirmary_wakeup") triggerVillageFadeIn();
    if ((mode === "adventure_hub" || (mode === "south_exit" && o.source === "adventure")) && VH) {
      return enterAdventureHub({ returnZoneId: o.zoneId || null, skipFade: Boolean(o.skipFade) });
    }
    if (mode === "south_exit") {
      const rs = (exitGate && exitGate.returnSpawn) || { x: 14, y: 22, dir: "up" };
      const rc = (exitGate && exitGate.returnCompanion) || { x: 15, y: 22 };
      lastAutoDoorId = null; snapSpawnPose(rs.x, rs.y, rs.dir || "up", rc);
      setMus("village"); showZone("Village Central", "🏘️"); return true;
    }
    if (mode === "tower_door") {
      const tb = buildings.find(b => b.id === "tower");
      lastAutoDoorId = tb ? tb.id : null;
      snapSpawnPose(tb && tb.door ? tb.door.x : pSpawn.x, tb && tb.door ? tb.door.y : pSpawn.y, "down", null);
      setMus("village"); showZone("Village Central", "🏘️"); return true;
    }
    if (mode === "infirmary_wakeup") {
      const inf = buildings.find(b => b.id === "infirmary");
      lastAutoDoorId = inf ? inf.id : null;
      snapSpawnPose(inf && inf.door ? inf.door.x : pSpawn.x, inf && inf.door ? inf.door.y : pSpawn.y, "down", null);
      const enteredInf = Boolean(inf && VI && typeof VI.hasInterior === "function" && VI.hasInterior(inf.id) && enterBuilding(inf, { silentSfx: true }));
      if (!enteredInf && !o.skipFade) triggerVillageFadeIn();
      if (typeof playSFX === "function") playSFX("wakeup");
      setMus(enteredInf ? "interior" : "village");
      showZone("Infirmerie · Réveil", "🏥");
      if (typeof showToast === "function") showToast(o.message || "🏥 Infirmière Clara : « Premiers soins d'urgence effectués ! Passez au comptoir pour un soin complet. »");
      return true;
    }
    lastAutoDoorId = null; snapSpawnPose(pSpawn.x, pSpawn.y, pSpawn.dir || "down", cSpawn);
    setMus("village"); showZone("Village Central", "🏘️"); return true;
  }

  return {
    mount,
    stopLoop,
    isActive: () => active,
    invalidateCache,
    onModalClosed,
    placeAt,
    enterBuilding,
    enterWithSpawn,
    handleAction,
    closeBuildingModal,
    openForgeCamp: openVillageForgeCampModal,
    openTrainingAssignList,
    selectTowerLeader,
    launchTowerFromVillage,
    talkToNpc,
    closeDialogue,
    openQuestBoard: openQuestBoardModal,
    claimQuest
  };
})();
