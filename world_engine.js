/* ============================================================================
   WORLD ENGINE — BOUCLE, MOUVEMENT, TRANSITIONS, TÉLÉPORTATION & RENDU VUE
   ============================================================================ */
const WorldExplore = (() => {
  const ME = (typeof window !== "undefined" && window.MapEngine) || null;
  const MR = (typeof window !== "undefined" && window.MapRenderer)
    ? window.MapRenderer
    : ((ME && typeof ME.getMapRenderer === "function") ? ME.getMapRenderer() : null);
  const MC = (ME && ME.CONSTANTS) ? ME.CONSTANTS : {};
  const {
    WORLD_MAP_SIZE, TILE_PX, LOGICAL_W, LOGICAL_H, T_PATH,
    isWalkable, findPath,
    getRegionSectorCount, getSectorMeta, createRunSeed, generateMap, respawnSectorPatrols, generateTowerFloorDungeon,
    createExploreParticles, createCloudShadows, spawnFootprint, spawnExploreBurst, ensureExploreCamera, drawFrame
  } = window._WE;

  const CARDINAL_VECS = {
    up: { dx: 0, dy: -1 }, down: { dx: 0, dy: 1 },
    left: { dx: -1, dy: 0 }, right: { dx: 1, dy: 0 }
  };

  let session = null;
  let canvas = null;
  let ctx = null;
  let rafId = null;
  let rafToken = 0;
  let lastTime = 0;
  const MOVE_SPEED = (ME && ME.CONSTANTS && ME.CONSTANTS.MOVE_SPEED) || 4.8;
  const PLAYER_RADIUS = (ME && ME.CONSTANTS && ME.CONSTANTS.PLAYER_RADIUS) || 0.30;
  const CORNER_SLIDE_ASSIST = (ME && ME.CONSTANTS && ME.CONSTANTS.CORNER_SLIDE_ASSIST) || 0.36;
  const FOLLOWER_DISTANCE = (ME && ME.CONSTANTS && ME.CONSTANTS.FOLLOWER_DISTANCE) || 0.85;
  const FOLLOWER_SMOOTH = (ME && ME.CONSTANTS && ME.CONSTANTS.FOLLOWER_SMOOTH) || 12;

  let loopCtrl = null;
  let inputCtrl = null;
  let mover = null;
  let followerCtrl = null;
  let pendingTapAction = null;
  let lastFullscreenFlag = null;
  let sceneFadeInSec = 0;
  const SCENE_FADE_IN_DURATION = Math.max(0.08, ((MC.FADE_MS || 180) / 1000));

  function triggerExploreFadeIn() {
    sceneFadeInSec = SCENE_FADE_IN_DURATION;
  }

  function registerExploreZones() {
    if (!ME || typeof ME.registerZone !== "function") return;
    ME.registerZone("awakening_tower", {
      kind: "tower",
      label: "Tour d'Éveil",
      icon: "🗼",
      viewW: LOGICAL_W,
      viewH: LOGICAL_H,
      tilePx: TILE_PX,
      music: { mode: "tower" },
      fadeMs: MC.FADE_MS || 180
    });
    if (typeof ADVENTURE_ZONES !== "undefined" && Array.isArray(ADVENTURE_ZONES)) {
      ADVENTURE_ZONES.forEach(z => {
        if (!z || !z.id) return;
        ME.registerZone("adventure_" + z.id, {
          kind: "adventure",
          label: z.name || z.id,
          icon: z.icon || "🧭",
          viewW: LOGICAL_W,
          viewH: LOGICAL_H,
          tilePx: TILE_PX,
          music: { biome: z.id },
          fadeMs: MC.FADE_MS || 180,
          meta: { zoneId: z.id, minLv: z.minLv || 1, maxLv: z.maxLv || 99 }
        });
      });
    }
  }

  function isRpgFullscreenMode() {
    const shell = typeof document !== "undefined" ? document.getElementById("app-shell") : null;
    return Boolean(shell && shell.classList.contains("rpg-fullscreen-mode"));
  }

  function isExploreOverlayBlocking() {
    if (session && session.chestOverlayOpen) return true;
    if (typeof window !== "undefined" && window.PauseMenu && typeof window.PauseMenu.isOpen === "function" && window.PauseMenu.isOpen()) return true;
    if (typeof document !== "undefined") {
      const modal = document.getElementById("modal-overlay");
      if (modal && !modal.classList.contains("hidden")) return true;
    }
    return false;
  }

  function getExploreCamera() {
    if (!session) return null;
    const size = session.mapSize || WORLD_MAP_SIZE;
    if (typeof ensureExploreCamera === "function") return ensureExploreCamera(session, size);
    return session.camera || null;
  }

  function snapCameraToPlayer() {
    if (!session || !session.player) return;
    const size = session.mapSize || WORLD_MAP_SIZE;
    const cam = getExploreCamera();
    const pVisX = session.player.visX !== undefined ? session.player.visX : session.player.x;
    const pVisY = session.player.visY !== undefined ? session.player.visY : session.player.y;
    const px = pVisX * TILE_PX + TILE_PX * 0.5;
    const py = pVisY * TILE_PX + TILE_PX * 0.5;
    const dynW = (session && session._dynViewW) || LOGICAL_W;
    const dynH = (session && session._dynViewH) || LOGICAL_H;
    if (cam && typeof cam.snapTo === "function") {
      cam.viewW = dynW;
      cam.viewH = dynH;
      cam.setBounds(size, size, TILE_PX);
      cam.snapTo(px, py);
    } else if (cam) {
      cam.x = px - dynW * 0.5;
      cam.y = py - dynH * 0.5;
    }
  }

  function ensureMotionControllers() {
    const px = (session && session.player) ? (session.player.visX !== undefined ? session.player.visX : session.player.x) : 0;
    const py = (session && session.player) ? (session.player.visY !== undefined ? session.player.visY : session.player.y) : 0;
    const pDir = (session && session.player && session.player.dir) || "up";
    if (!mover) {
      if (ME && typeof ME.createMover === "function") {
        mover = ME.createMover({ x: px, y: py, dir: pDir, speed: MOVE_SPEED, radius: PLAYER_RADIUS });
      } else {
        const st = { x: px, y: py, dir: pDir, moving: false, step: 0, vx: 0, vy: 0, path: [], tileX: Math.round(px), tileY: Math.round(py) };
        mover = {
          state: st,
          setPosition: (x, y, d) => { st.x = x; st.y = y; st.tileX = Math.round(x); st.tileY = Math.round(y); st.moving = false; st.vx = 0; st.vy = 0; st.path.length = 0; if (d) st.dir = d; },
          setPath: (nodes) => { st.path = Array.isArray(nodes) ? nodes.slice() : []; },
          clearPath: () => { st.path.length = 0; },
          update: () => ({ moved: false, dx: 0, dy: 0, blocked: false, tileChanged: false, prevTileX: st.tileX, prevTileY: st.tileY, tileX: st.tileX, tileY: st.tileY }),
          getTile: () => ({ col: st.tileX, row: st.tileY })
        };
      }
    }
    followerCtrl = null;
    if (session) {
      session.mover = mover;
      session.follower = null;
      session.followerCtrl = null;
    }
  }

  function syncPlayerAndFollowerFromControllers() {
    if (!session || !mover) return;
    const ms = mover.state;
    const p = session.player;
    if (p) {
      p.visX = ms.x;
      p.visY = ms.y;
      p.x = ms.tileX;
      p.y = ms.tileY;
      p.fromX = ms.x;
      p.fromY = ms.y;
      p.dir = ms.dir || p.dir || "down";
      p.moving = Boolean(ms.moving);
      p.step = Number(ms.step) || 0;
      p.walkPhase = p.step * Math.PI * 2;
      p.moveProgress = p.moving ? 0.5 : 1;
      const mb = isMinibossAlive() ? session.minibossEntity : null;
      if (isWalkable(session.grid, p.x, p.y) && !hasChestAt(p.x, p.y) && !(mb && p.x === mb.x && p.y === mb.y)) {
        p.lastSafeTileX = p.x;
        p.lastSafeTileY = p.y;
      }
    }
    session.follower = null;
    session.pathQueue = Array.isArray(ms.path) ? ms.path : [];
  }

  function snapPlayerAndFollower(px, py, dir, fx, fy) {
    ensureMotionControllers();
    const useDir = dir || (session && session.player && session.player.dir) || "up";
    mover.setPosition(px, py, useDir);
    // Lot 2B-1 : compagnon suiveur désactivé en exploration
    syncPlayerAndFollowerFromControllers();
    if (session) {
      session.pathQueue = mover.state.path;
    }
  }

  function clearPlayerPath() {
    if (mover && typeof mover.clearPath === "function") {
      mover.clearPath();
    }
    if (session) {
      session.pathQueue = (mover && mover.state && Array.isArray(mover.state.path)) ? mover.state.path : [];
    }
  }

  function isExploreWalkable(col, row) {
    if (!session || !Array.isArray(session.grid)) return false;
    return isWalkable(session.grid, col, row) && !hasChestAt(col, row);
  }


  Object.defineProperties(window._WE, {
    session:  { get: () => session,  set: (v) => { session = v; },  configurable: true },
    canvas:   { get: () => canvas,   set: (v) => { canvas = v; },   configurable: true },
    ctx:      { get: () => ctx,      set: (v) => { ctx = v; },      configurable: true },
    rafId:    { get: () => rafId,    set: (v) => { rafId = v; },    configurable: true },
    rafToken: { get: () => rafToken, set: (v) => { rafToken = v; }, configurable: true },
    lastTime: { get: () => lastTime, set: (v) => { lastTime = v; }, configurable: true }
  });

  function syncExploreMusic() {
    if (typeof window === "undefined" || typeof window.setMusicState !== "function") return;
    if (!session) return;
    if (typeof combat !== "undefined" && combat) return;
    if (session.mode === "tower") {
      window.setMusicState({ mode: "tower", floor: session.floor || 1 });
      return;
    }
    const zoneId = session.zone && session.zone.id ? session.zone.id : "prairie";
    const nearBoss = Boolean(
      session.hasBoss &&
      session.bossEntity &&
      !session.bossEntity.defeated &&
      session.player &&
      Math.hypot(session.player.x - session.bossEntity.x, session.player.y - session.bossEntity.y) <= 4
    );
    if (nearBoss) {
      window.setMusicState({ boss: true });
    } else {
      window.setMusicState({ biome: zoneId });
    }
  }

  function sanitizeExploreEntities(targetSession, opts = null) {
    if (!targetSession) return;
    const clearLocks = Boolean(opts && opts.clearLocks);
    const resetMotion = Boolean(opts && opts.resetMotion);
    const hasCapSpawnGrace = Boolean(opts && typeof opts.capSpawnGrace === "number" && Number.isFinite(opts.capSpawnGrace));

    if (!Number.isFinite(targetSession.postBattleGrace) || targetSession.postBattleGrace < 0) {
      targetSession.postBattleGrace = 0;
    } else if (targetSession.postBattleGrace > 5) {
      targetSession.postBattleGrace = 5;
    }

    if (targetSession.sectorTransitionGuard !== undefined && (!Number.isFinite(targetSession.sectorTransitionGuard) || targetSession.sectorTransitionGuard < 0)) {
      targetSession.sectorTransitionGuard = 0;
    } else if (Number.isFinite(targetSession.sectorTransitionGuard) && targetSession.sectorTransitionGuard > 2) {
      targetSession.sectorTransitionGuard = 2;
    }

    if (clearLocks && targetSession.bossEntity) targetSession.bossEntity.engaged = false;
    if (targetSession.minibossEntity) {
      const mb = targetSession.minibossEntity;
      mb.alive = !mb.defeated;
      if (mb.defeated || clearLocks) { mb.engaged = false; mb.aggro = false; }
      if (!Number.isFinite(mb.spawnGrace) || mb.spawnGrace < 0) mb.spawnGrace = 0;
      else if (hasCapSpawnGrace && mb.spawnGrace > opts.capSpawnGrace) mb.spawnGrace = opts.capSpawnGrace;
    }

    if (!Array.isArray(targetSession.monsters)) return;
    for (const m of targetSession.monsters) {
      if (!m) continue;
      if (m.defeated) {
        m.alive = false;
        m.engaged = false;
        m.aggro = false;
        continue;
      }
      if (clearLocks) {
        m.engaged = false;
      }
      if (!Number.isFinite(m.spawnGrace) || m.spawnGrace < 0) {
        m.spawnGrace = 0;
      } else if (hasCapSpawnGrace && m.spawnGrace > opts.capSpawnGrace) {
        m.spawnGrace = opts.capSpawnGrace;
      }
      if (!Number.isFinite(m.alertTimer) || m.alertTimer < 0) {
        m.alertTimer = 0;
      }
      if (!Number.isFinite(m.patrolTimer)) {
        m.patrolTimer = 0.25;
      }
      if (resetMotion) {
        m.aggro = false;
        m.alertTimer = 0;
        m.fromX = m.x;
        m.fromY = m.y;
        m.visX = m.x;
        m.visY = m.y;
        m.moveProgress = 1;
        if (m.patrolTimer > 1.0) m.patrolTimer = 0.4 + Math.random() * 0.5;
      } else {
        if (!Number.isFinite(m.moveProgress) || m.moveProgress < 0) {
          m.moveProgress = 1;
        } else if (m.moveProgress > 1) {
          m.moveProgress = 1;
        }
      }
      if (m.moveDuration !== undefined && (!Number.isFinite(m.moveDuration) || m.moveDuration <= 0.01)) {
        m.moveDuration = 0.28;
      }
    }
  }

  function start(zoneId) {
    if (state.party.every(m => m.hp <= 0)) {
      showToast("Soignez votre équipe avant de partir !");
      return;
    }
    const zone = ADVENTURE_ZONES.find(z => z.id === zoneId);
    if (!zone) return;
    stopLoop({ keepMusic: true });
    registerExploreZones();
    playSFX("click");

    const runSeed = createRunSeed();
    const mapData = generateMap(zone, 0, runSeed);
    const startFx = isWalkable(mapData.grid, mapData.startX, mapData.startY + 1)
      ? mapData.startY + 1
      : mapData.startY;
    session = {
      mode: "adventure",
      runSeed,
      zone,
      sectorCache: new Map(),
      sectorTransitionGuard: 0,
      postBattleGrace: 0,
      ...mapData,
      player: {
        x: mapData.startX,
        y: mapData.startY,
        fromX: mapData.startX,
        fromY: mapData.startY,
        visX: mapData.startX,
        visY: mapData.startY,
        lastSafeTileX: mapData.startX,
        lastSafeTileY: mapData.startY,
        moving: false,
        step: 0,
        walkPhase: 0,
        moveProgress: 1,
        moveDuration: 0.13,
        dir: "up"
      },
      follower: {
        x: mapData.startX,
        y: startFx,
        fromX: mapData.startX,
        fromY: startFx,
        visX: mapData.startX,
        visY: startFx,
        dir: "up",
        moving: false,
        step: 0,
        moveProgress: 1
      },
      camera: null,
      inputVec: { dx: 0, dy: 0, mag: 0 },
      heldDir: null,
      heldKeys: {},
      queuedDir: null,
      pathQueue: [],
      moveCooldown: 0,
      loot: { gold: 0, items: {} },
      exploreBonus: null,
      particles: createExploreParticles(zone.id, 20),
      footprints: [],
      footprintCursor: 0,
      cloudShadows: createCloudShadows(),
      paused: false
    };
    snapPlayerAndFollower(mapData.startX, mapData.startY, "up", mapData.startX, startFx);
    snapCameraToPlayer();
    triggerExploreFadeIn();
    sanitizeExploreEntities(session, { clearLocks: true });

    syncConnectedSubzone(true);
    renderView();
    syncExploreMusic();
  }

  /* --------------------------------------------------------------------------
     START / ADVANCE TOWER EXPLORATION (V5.1)
     -------------------------------------------------------------------------- */
  function startTower(floor = 1, existingRun = null) {
    floor = Math.max(1, Number(floor) || 1);
    if (state.party.every(m => m.hp <= 0)) {
      showToast("Soignez votre équipe avant d'entrer dans la Tour !");
      return;
    }
    stopLoop({ keepMusic: true });
    registerExploreZones();
    playSFX("click");

    const leaderUid = existingRun ? existingRun.leaderUid : state.party[0].uid;
    const leaderArchetype = existingRun ? existingRun.leaderArchetype : MONSTER_DB[state.party[0].speciesId].archetype;
    const towerChest = existingRun ? Object.assign({ gold: 0, shards: 0, xp: 0, jewels: {} }, existingRun.towerChest, { jewels: Object.assign({}, (existingRun.towerChest && existingRun.towerChest.jewels) || {}) }) : { gold: 0, shards: 0, xp: 0, jewels: {} };

    const mapData = generateTowerFloorDungeon(floor);
    const followerY = isWalkable(mapData.grid, mapData.startX, mapData.startY + 1)
      ? mapData.startY + 1
      : mapData.startY;

    session = {
      mode: "tower",
      floor,
      leaderUid,
      leaderArchetype,
      towerChest,
      zone: { id: "tower", name: mapData.zoneName || `Tour d'Éveil — Étage ${floor}` },
      sectorTransitionGuard: 0,
      postBattleGrace: 0,
      ...mapData,
      player: {
        x: mapData.startX,
        y: mapData.startY,
        fromX: mapData.startX,
        fromY: mapData.startY,
        visX: mapData.startX,
        visY: mapData.startY,
        lastSafeTileX: mapData.startX,
        lastSafeTileY: mapData.startY,
        moving: false,
        step: 0,
        walkPhase: 0,
        moveProgress: 1,
        moveDuration: 0.13,
        dir: "up"
      },
      follower: {
        x: mapData.startX,
        y: followerY,
        fromX: mapData.startX,
        fromY: followerY,
        visX: mapData.startX,
        visY: followerY,
        dir: "up",
        moving: false,
        step: 0,
        moveProgress: 1
      },
      camera: null,
      inputVec: { dx: 0, dy: 0, mag: 0 },
      heldDir: null,
      heldKeys: {},
      queuedDir: null,
      pathQueue: [],
      moveCooldown: 0,
      loot: { gold: 0, items: {} },
      particles: createExploreParticles("tower", 20),
      footprints: [],
      footprintCursor: 0,
      cloudShadows: null,
      paused: false
    };
    snapPlayerAndFollower(mapData.startX, mapData.startY, "up", mapData.startX, followerY);
    snapCameraToPlayer();
    triggerExploreFadeIn();
    sanitizeExploreEntities(session, { clearLocks: true });

    renderView();
    syncExploreMusic();
    showToast(`🗼 Étage ${floor}${mapData.stratumTitle ? ` · ${mapData.stratumTitle}` : ""}${mapData.isBossFloor ? " ★ Palier Boss" : ""} — Trouvez l'Escalier Astral !`);
  }

  function clearHeldInputs() {
    pendingTapAction = null;
    if (inputCtrl && typeof inputCtrl.reset === "function") {
      inputCtrl.reset();
    }
    if (mover) {
      if (typeof mover.clearPath === "function") mover.clearPath();
      if (mover.state) {
        mover.state.vx = 0;
        mover.state.vy = 0;
        mover.state.moving = false;
      }
    }
    if (followerCtrl && followerCtrl.state) {
      followerCtrl.state.moving = false;
    }
    if (!session) return;
    session.inputVec = { dx: 0, dy: 0, mag: 0 };
    session.heldDir = null;
    session.heldKeys = {};
    session.queuedDir = null;
    session.pathQueue = (mover && mover.state && Array.isArray(mover.state.path)) ? mover.state.path : [];
    if (session.player) {
      session.player.moving = false;
      session.player.moveProgress = 1;
    }
    if (session.follower) {
      session.follower.moving = false;
      session.follower.moveProgress = 1;
    }
  }

  function handleVisibilityChange() {
    if (typeof document === "undefined") return;
    if (document.hidden) {
      clearHeldInputs();
    } else if (session) {
      lastTime = performance.now();
      sanitizeExploreEntities(session, { clearLocks: false });
    }
  }

  function syncConnectedSubzone(silent = false) {
    if (!session || !session.isConnectedBiome || !Array.isArray(session.subzones) || !session.player) return;
    const px = session.player.x;
    const py = session.player.y;
    let matched = null;
    for (const sz of session.subzones) {
      const b = sz && sz.bounds;
      if (b && px >= b.x0 && px <= b.x1 && py >= b.y0 && py <= b.y1) {
        matched = sz;
        break;
      }
    }
    if (!matched) return;
    if (session.currentSubzoneId !== matched.id) {
      const prevId = session.currentSubzoneId;
      session.currentSubzoneId = matched.id;
      session.currentSubzoneName = matched.name;
      const lblEl = document.getElementById("world-explore-area-label");
      if (lblEl) {
        const baseName = (session.sectorMeta && session.sectorMeta.name) || (session.zone && session.zone.name) || "";
        lblEl.textContent = session.isAnnex ? baseName : matched.name;
      }
      // v43 : plus de bandeau toast en haut lors des changements de sous-zone
    }
  }

  function updateMovement(dt) {
    if (!session || !session.player || session.paused || isExploreOverlayBlocking() || (typeof combat !== "undefined" && combat)) {
      return;
    }
    ensureMotionControllers();

    const safeDt = (typeof dt === "number" && Number.isFinite(dt) && dt > 0) ? Math.min(dt, 0.05) : 0;
    if (session.moveCooldown > 0) session.moveCooldown = Math.max(0, session.moveCooldown - safeDt);
    if ((session.sectorTransitionGuard || 0) > 0) session.sectorTransitionGuard = Math.max(0, session.sectorTransitionGuard - safeDt);

    // Synchronise si un appel externe a vidé session.pathQueue
    if (Array.isArray(session.pathQueue) && session.pathQueue.length === 0 && mover.state.path.length > 0) {
      mover.clearPath();
    }

    const vec = (session.inputVec && typeof session.inputVec === "object")
      ? session.inputVec
      : { dx: 0, dy: 0, mag: 0 };
    const hasManualInput = (Number(vec.mag) || 0) > 0 && (Math.abs(vec.dx) > 1e-5 || Math.abs(vec.dy) > 1e-5);
    if (hasManualInput && pendingTapAction) {
      pendingTapAction = null;
    }

    const prevDir = mover.state.dir;
    const hadPath = mover.state.path.length > 0;
    const finalWp = hadPath ? mover.state.path[mover.state.path.length - 1] : null;
    const mapSize = session.mapSize || WORLD_MAP_SIZE;

    const moveRes = mover.update(vec, safeDt, isExploreWalkable, {
      speed: MOVE_SPEED,
      radius: PLAYER_RADIUS,
      cornerSlideAssist: CORNER_SLIDE_ASSIST,
      mapW: mapSize,
      mapH: mapSize
    });

    // Lot 2B-1 : pas de mise à jour du compagnon suiveur
    syncPlayerAndFollowerFromControllers();

    const p = session.player;
    const dirChanged = mover.state.dir !== prevDir;

    // Empreinte de pas au changement de tuile sur sentier ou biome glacier
    if (moveRes.tileChanged) {
      const prevRow = session.grid[moveRes.prevTileY];
      const stepTile = prevRow ? prevRow[moveRes.prevTileX] : null;
      const isGlacierBiome = session.mode !== "tower" && session.zone && session.zone.id === "glacier";
      if (stepTile === T_PATH || isGlacierBiome) {
        spawnFootprint(moveRes.prevTileX, moveRes.prevTileY, p.dir || "down", isGlacierBiome);
      }
    }

    // Contact continu Miniboss (déclenchement garanti en approche fluide)
    if (isMinibossAlive() && !session.paused) {
      const mb = session.minibossEntity;
      const mbDist = Math.hypot(p.visX - mb.x, p.visY - mb.y);
      const canTriggerMb = (p.x === mb.x && p.y === mb.y && (session.postBattleGrace || 0) <= 0) ||
        (moveRes.moved && mbDist <= 0.68);
      if (canTriggerMb && engageMiniboss("contact")) {
        return;
      }
    }

    // Interactions à l'entrée d'une nouvelle tuile
    if (moveRes.tileChanged) {
      syncConnectedSubzone(false);
      checkTileInteractions();
      if (!session || session.paused || (typeof combat !== "undefined" && combat)) {
        if (session && session.paused) clearHeldInputs();
        return;
      }
    }

    // Arrivée en fin de chemin tap-to-move (findPathBFS -> mover.setPath)
    if (!hasManualInput && hadPath && mover.state.path.length === 0) {
      let reachedGoal = !moveRes.blocked;
      if (reachedGoal && finalWp) {
        const fx = finalWp.col != null ? Number(finalWp.col) : Number(finalWp.x);
        const fy = finalWp.row != null ? Number(finalWp.row) : Number(finalWp.y);
        if (Number.isFinite(fx) && Number.isFinite(fy) && Math.hypot(mover.state.x - fx, mover.state.y - fy) > 0.25) {
          reachedGoal = false;
        }
      }
      if (reachedGoal) {
        onPathArrived();
        if (!session || session.paused || (typeof combat !== "undefined" && combat)) {
          if (session && session.paused) clearHeldInputs();
          return;
        }
      } else {
        pendingTapAction = null;
      }
    }

    if (moveRes.tileChanged || dirChanged || moveRes.blocked) {
      updateInteractButton();
    }
  }

  // Rétrocompatibilité stepMove / WorldExplore.nudge via la physique fluide unifiée
  function stepMove(dx, dy, _duration = 0.13) {
    if (!session || session.paused || session.chestOverlayOpen || (typeof combat !== "undefined" && combat)) return false;
    ensureMotionControllers();
    const p = session.player;
    const sdx = dx > 0 ? 1 : (dx < 0 ? -1 : 0);
    const sdy = dy > 0 ? 1 : (dy < 0 ? -1 : 0);
    if (sdx === 0 && sdy === 0) return false;

    const nx = p.x + sdx;
    const ny = p.y + sdy;
    if (sdx < 0) p.dir = "left";
    else if (sdx > 0) p.dir = "right";
    else if (sdy < 0) p.dir = "up";
    else if (sdy > 0) p.dir = "down";
    mover.state.dir = p.dir;

    if (isMinibossAlive() && nx === session.minibossEntity.x && ny === session.minibossEntity.y) {
      clearPlayerPath();
      engageMiniboss("contact");
      return false;
    }
    if (hasChestAt(nx, ny)) {
      clearPlayerPath();
      updateInteractButton();
      return false;
    }
    if (!isWalkable(session.grid, nx, ny)) {
      clearPlayerPath();
      return false;
    }

    mover.setPath([{ x: nx, y: ny, col: nx, row: ny }]);
    session.pathQueue = mover.state.path;
    updateInteractButton();
    return true;
  }

  function buildSectorSnapshot(srcSession) {
    return {
      sectorIndex: srcSession.sectorIndex || 0,
      sectorCount: srcSession.sectorCount || 1,
      sectorMeta: srcSession.sectorMeta || null,
      mapSize: srcSession.mapSize,
      grid: srcSession.grid,
      startX: srcSession.startX,
      startY: srcSession.startY,
      bossX: srcSession.bossX,
      bossY: srcSession.bossY,
      chests: srcSession.chests,
      monsters: srcSession.monsters,
      bossEntity: srcSession.bossEntity,
      minibossEntity: srcSession.minibossEntity || null,
      guardianChest: srcSession.guardianChest || null,
      fountains: srcSession.fountains,
      pois: srcSession.pois,
      passages: srcSession.passages,
      hasBoss: srcSession.hasBoss,
      isConnectedBiome: Boolean(srcSession.isConnectedBiome),
      isAnnex: Boolean(srcSession.isAnnex),
      areaId: srcSession.areaId || null,
      themeHint: srcSession.themeHint || null,
      subzones: srcSession.subzones || null,
      patrolCount: srcSession.patrolCount,
      levelShift: srcSession.levelShift || 0,
      sectorProgress: srcSession.sectorProgress,
      landmarks: srcSession.landmarks || null,
      footprints: srcSession.footprints || [],
      footprintCursor: srcSession.footprintCursor || 0
    };
  }

  function transitionToSector(targetSectorIndex) {
    if (!session || session.mode !== "adventure") return false;
    if ((session.sectorTransitionGuard || 0) > 0) return false;
    const count = session.sectorCount || getRegionSectorCount(session.zone && session.zone.id);
    if (count <= 1) return false;
    const nextIdx = Math.max(0, Math.min(count - 1, targetSectorIndex | 0));
    const curIdx = session.sectorIndex || 0;
    if (nextIdx === curIdx) return false;

    const triggeredPsg = Array.isArray(session.passages)
      ? session.passages.find(ps =>
          ps.targetSectorIndex === nextIdx &&
          session.player &&
          Math.abs(session.player.x - ps.x) + Math.abs(session.player.y - ps.y) <= 1
        )
      : null;

    if (!session.sectorCache) {
      session.sectorCache = new Map();
    }
    session.sectorCache.set(curIdx, buildSectorSnapshot(session));

    let nextData = session.sectorCache.get(nextIdx);
    const wasCached = Boolean(nextData);
    if (!nextData) {
      nextData = generateMap(session.zone, nextIdx, session.runSeed);
      session.sectorCache.set(nextIdx, nextData);
    }

    const comingFromNext = nextIdx < curIdx;
    const arrivalPassage = Array.isArray(nextData.passages)
      ? nextData.passages.find(ps => comingFromNext ? ps.direction === "next" : ps.direction === "prev")
      : null;

    let spawnX = nextData.startX;
    let spawnY = nextData.startY;
    let spawnDir = (session.player && session.player.dir) || "up";
    if (triggeredPsg && Number.isFinite(triggeredPsg.destX) && Number.isFinite(triggeredPsg.destY) && isWalkable(nextData.grid, triggeredPsg.destX, triggeredPsg.destY)) {
      spawnX = triggeredPsg.destX;
      spawnY = triggeredPsg.destY;
      if (triggeredPsg.destDir) spawnDir = triggeredPsg.destDir;
    } else if (arrivalPassage && isWalkable(nextData.grid, arrivalPassage.x, arrivalPassage.y)) {
      spawnX = arrivalPassage.x;
      spawnY = arrivalPassage.y;
    }

    if (wasCached && typeof respawnSectorPatrols === "function") {
      nextData.monsters = respawnSectorPatrols(session.zone, nextData, { avoidX: spawnX, avoidY: spawnY });
    }

    session.mapSize = nextData.mapSize;
    session.grid = nextData.grid;
    session.startX = nextData.startX;
    session.startY = nextData.startY;
    session.bossX = nextData.bossX;
    session.bossY = nextData.bossY;
    session.chests = nextData.chests;
    session.monsters = nextData.monsters;
    session.bossEntity = nextData.bossEntity;
    session.minibossEntity = nextData.minibossEntity || null;
    session.guardianChest = nextData.guardianChest || null;
    session.fountains = nextData.fountains || [];
    session.pois = nextData.pois || [];
    session.passages = nextData.passages || [];
    session.hasBoss = Boolean(nextData.hasBoss);
    session.sectorIndex = nextIdx;
    session.sectorCount = nextData.sectorCount || count;
    session.sectorMeta = nextData.sectorMeta || getSectorMeta(session.zone && session.zone.id, nextIdx);
    session.isConnectedBiome = Boolean(nextData.isConnectedBiome);
    session.isAnnex = Boolean(nextData.isAnnex);
    session.areaId = nextData.areaId || null;
    session.themeHint = nextData.themeHint || null;
    session.subzones = nextData.subzones || null;
    session.patrolCount = nextData.patrolCount;
    session.levelShift = nextData.levelShift || 0;
    session.sectorProgress = nextData.sectorProgress;
    session.landmarks = nextData.landmarks || null;
    session.currentSubzoneId = null;
    session.footprints = nextData.footprints || [];
    session.footprintCursor = nextData.footprintCursor || 0;

    clearPlayerPath();
    session.queuedDir = null;
    session.heldDir = null;
    session.heldKeys = {};
    session.moveCooldown = 0.22;
    session.sectorTransitionGuard = 0.45;
    session.postBattleGrace = Math.max(Number.isFinite(session.postBattleGrace) ? session.postBattleGrace : 0, 0.5);
    sanitizeExploreEntities(session, { clearLocks: true, resetMotion: true, capSpawnGrace: 0.5 });

    clearHeldInputs();
    snapPlayerAndFollower(spawnX, spawnY, spawnDir, spawnX, spawnY);
    syncConnectedSubzone(true);
    snapCameraToPlayer();
    triggerExploreFadeIn();

    playSFX("heal");
    if (session.isConnectedBiome) {
      if (!isRpgFullscreenMode()) renderView();
    }
    syncExploreFullscreenUI();
    syncExploreMusic();
    return true;
  }

  function teleportToSectorDirect(targetSectorIndex) {
    if (!session || session.mode !== "adventure") return false;
    const count = session.sectorCount || getRegionSectorCount(session.zone && session.zone.id);
    const nextIdx = Math.max(0, Math.min(count - 1, targetSectorIndex | 0));
    const curIdx = session.sectorIndex || 0;
    if (nextIdx === curIdx) return false;

    if (!session.sectorCache) {
      session.sectorCache = new Map();
    }
    session.sectorCache.set(curIdx, buildSectorSnapshot(session));

    let nextData = session.sectorCache.get(nextIdx);
    const wasCached = Boolean(nextData);
    if (!nextData) {
      nextData = generateMap(session.zone, nextIdx, session.runSeed);
      session.sectorCache.set(nextIdx, nextData);
    }

    let spawnX = nextData.startX;
    let spawnY = nextData.startY;
    if (!isWalkable(nextData.grid, spawnX, spawnY) && Array.isArray(nextData.passages) && nextData.passages.length > 0) {
      spawnX = nextData.passages[0].x;
      spawnY = nextData.passages[0].y;
    }

    if (wasCached && typeof respawnSectorPatrols === "function") {
      nextData.monsters = respawnSectorPatrols(session.zone, nextData, { avoidX: spawnX, avoidY: spawnY });
    }

    session.mapSize = nextData.mapSize;
    session.grid = nextData.grid;
    session.startX = nextData.startX;
    session.startY = nextData.startY;
    session.bossX = nextData.bossX;
    session.bossY = nextData.bossY;
    session.chests = nextData.chests;
    session.monsters = nextData.monsters;
    session.bossEntity = nextData.bossEntity;
    session.minibossEntity = nextData.minibossEntity || null;
    session.guardianChest = nextData.guardianChest || null;
    session.fountains = nextData.fountains || [];
    session.pois = nextData.pois || [];
    session.passages = nextData.passages || [];
    session.hasBoss = Boolean(nextData.hasBoss);
    session.sectorIndex = nextIdx;
    session.sectorCount = nextData.sectorCount || count;
    session.sectorMeta = nextData.sectorMeta || getSectorMeta(session.zone && session.zone.id, nextIdx);
    session.isConnectedBiome = Boolean(nextData.isConnectedBiome);
    session.isAnnex = Boolean(nextData.isAnnex);
    session.areaId = nextData.areaId || null;
    session.themeHint = nextData.themeHint || null;
    session.subzones = nextData.subzones || null;
    session.patrolCount = nextData.patrolCount;
    session.levelShift = nextData.levelShift || 0;
    session.sectorProgress = nextData.sectorProgress;
    session.landmarks = nextData.landmarks || null;
    session.currentSubzoneId = null;
    session.footprints = nextData.footprints || [];
    session.footprintCursor = nextData.footprintCursor || 0;

    clearPlayerPath();
    session.queuedDir = null;
    session.heldDir = null;
    session.heldKeys = {};
    session.moveCooldown = 0.22;
    session.sectorTransitionGuard = 0.45;
    session.postBattleGrace = Math.max(Number.isFinite(session.postBattleGrace) ? session.postBattleGrace : 0, 0.5);
    sanitizeExploreEntities(session, { clearLocks: true, resetMotion: true, capSpawnGrace: 0.5 });

    clearHeldInputs();
    snapPlayerAndFollower(spawnX, spawnY, session.player && session.player.dir, spawnX, spawnY);
    syncConnectedSubzone(true);
    snapCameraToPlayer();
    triggerExploreFadeIn();

    playSFX("heal");
    renderView();
    showToast(session.isConnectedBiome
      ? `🌀 Téléporté : ${session.sectorMeta.name}`
      : `🌀 Téléporté : ${session.sectorMeta.name} (${nextIdx + 1}/${session.sectorCount})`);
    return true;
  }

  function findTappedTarget(col, row) {
    if (!session) return null;
    if (isMinibossAlive() && session.minibossEntity.x === col && session.minibossEntity.y === row) {
      return { kind: "miniboss", x: col, y: row, entity: session.minibossEntity };
    }
    if (Array.isArray(session.chests)) {
      const ch = session.chests.find(c => !c.opened && c.x === col && c.y === row);
      if (ch) return { kind: "chest", x: col, y: row, entity: ch };
    }
    if (session.mode === "adventure" && Array.isArray(session.pois)) {
      const poi = session.pois.find(pt => !pt.used && pt.x === col && pt.y === row);
      if (poi) return { kind: "poi", x: col, y: row, entity: poi };
    }
    if (session.mode === "tower" && Array.isArray(session.fountains)) {
      const f = session.fountains.find(ft => !ft.used && ft.x === col && ft.y === row);
      if (f) return { kind: "fountain", x: col, y: row, entity: f };
    }
    if (session.mode === "adventure" && Array.isArray(session.passages)) {
      const psg = session.passages.find(ps => ps.x === col && ps.y === row);
      if (psg) return { kind: "passage", x: col, y: row, entity: psg };
    }
    if (session.bossEntity && session.bossEntity.x === col && session.bossEntity.y === row) {
      return { kind: "boss", x: col, y: row, entity: session.bossEntity };
    }
    if (Array.isArray(session.monsters)) {
      const mob = session.monsters.find(m => !m.defeated && m.x === col && m.y === row);
      if (mob) return { kind: "mob", x: col, y: row, entity: mob };
    }
    if (col === session.startX && row === session.startY) return { kind: "camp", x: col, y: row, entity: null };
    if (session.player && Array.isArray(session.chests)) {
      const p = session.player;
      const iconChest = session.chests.find(c => !c.opened && c.x === col && c.y === row + 1 && Math.abs(c.x - p.x) + Math.abs(c.y - p.y) === 1);
      if (iconChest) return { kind: "chest_icon", x: iconChest.x, y: iconChest.y, entity: iconChest };
    }
    return null;
  }

  function handleActionInput() {
    if (!session || (typeof combat !== "undefined" && combat)) return;
    if (session.chestOverlayOpen) { closeChestLootOverlay(); return; }
    if (session.paused) return;
    const p = session.player;
    const poi = getNearbyUnusedPoi();
    if (poi) { triggerPoiInteraction(poi); return; }
    if (isPlayerNearMiniboss()) { engageMiniboss("action"); return; }
    const nearChest = getNearbyUnopenedChest();
    if (nearChest) { openChest(nearChest); return; }
    if (session.mode === "adventure" && (session.sectorTransitionGuard || 0) <= 0 && Array.isArray(session.passages)) {
      const psg = session.passages.find(ps => Math.abs(ps.x - p.x) + Math.abs(ps.y - p.y) <= 1);
      if (psg) { clearPlayerPath(); transitionToSector(psg.targetSectorIndex); return; }
    }
    if (session.mode === "tower" && session.bossEntity && session.bossEntity.defeated && p.x === session.bossX && p.y === session.bossY) {
      session.paused = true;
      openTowerStopOrMoreModalFromExplore(session.floor, { gold: 0, shards: 0 });
      return;
    }
    if (Math.abs(p.x - session.startX) + Math.abs(p.y - session.startY) <= 1) promptExtractToCamp();
  }

  function onPathArrived() {
    if (!pendingTapAction || !session || session.paused || (typeof combat !== "undefined" && combat)) {
      pendingTapAction = null;
      return;
    }
    const act = pendingTapAction;
    pendingTapAction = null;
    const p = session.player;
    const dist = Math.abs(p.x - act.x) + Math.abs(p.y - act.y);
    if (dist > 1) return;
    if (act.kind === "miniboss") engageMiniboss("tap");
    else if (act.kind === "poi" && act.entity && !act.entity.used) triggerPoiInteraction(act.entity);
    else if (act.kind === "chest" && act.entity && !act.entity.opened) {
      faceTile(act.entity.x, act.entity.y);
      updateInteractButton();
    } else if (act.kind === "passage" && act.entity && (session.sectorTransitionGuard || 0) <= 0) {
      transitionToSector(act.entity.targetSectorIndex);
    } else if (act.kind === "camp") promptExtractToCamp();
    else if (dist === 0) checkTileInteractions();
  }

  function handleTapTile(col, row) {
    if (!session || (typeof combat !== "undefined" && combat)) return;
    if (session.chestOverlayOpen) { closeChestLootOverlay(); return; }
    if (session.paused) return;
    const mapSize = session.mapSize || WORLD_MAP_SIZE;
    if (col < 0 || row < 0 || col >= mapSize || row >= mapSize) return;
    const p = session.player;
    session.heldDir = null;
    session.queuedDir = null;
    pendingTapAction = null;

    const target = findTappedTarget(col, row);
    if (target && target.kind === "chest_icon") {
      openChest(target.entity);
      return;
    }
    const dist = Math.abs(p.x - col) + Math.abs(p.y - row);
    if (dist === 0) { handleActionInput(); return; }
    if (dist === 1 && target) {
      if (target.kind === "miniboss") { engageMiniboss("tap"); return; }
      if (target.kind === "poi") { triggerPoiInteraction(target.entity); return; }
      if (target.kind === "chest") { openChest(target.entity); return; }
    }

    const mb = isMinibossAlive() ? session.minibossEntity : null;
    const allowAdj = Boolean(target) || !isWalkable(session.grid, col, row) || hasChestAt(col, row);
    let path = [];
    if (ME && typeof ME.findPathBFS === "function") {
      const raw = ME.findPathBFS(p.x, p.y, col, row, (c, r) =>
        isWalkable(session.grid, c, r) && !(mb && c === mb.x && r === mb.y) && !hasChestAt(c, r),
        { maxNodes: 2000, allowAdjacentGoal: allowAdj }
      );
      path = raw.map(step => ({ x: step.col, y: step.row, col: step.col, row: step.row }));
    } else {
      path = findPath(session.grid, p.x, p.y, col, row).map(step => ({ x: step.x, y: step.y, col: step.x, row: step.y }));
    }

    ensureMotionControllers();
    if (path.length > 0) {
      mover.setPath(path);
      session.pathQueue = mover.state.path;
      pendingTapAction = target || null;
    } else {
      clearPlayerPath();
      if (dist === 1 && target) {
        pendingTapAction = target;
        onPathArrived();
      }
    }
  }

  function syncExploreFullscreenUI() {
    if (!session) return;
    const fs = isRpgFullscreenMode();
    lastFullscreenFlag = fs;
    const hdr = document.getElementById("world-explore-header");
    if (hdr) hdr.classList.toggle("hidden", fs);
    const hintEl = document.getElementById("world-explore-hint");
    if (hintEl) hintEl.classList.toggle("hidden", fs);
    const tpBtn = document.getElementById("world-teleport-btn");
    if (tpBtn) {
      const rank = typeof getTalentRank === "function" ? getTalentRank("map_teleport") : 0;
      tpBtn.textContent = fs ? "🌀 Téléporter" : `🌀 Téléporter (Rang ${rank}/5)`;
    }
    const fsEx = document.getElementById("world-fs-extract-btn");
    if (fsEx) {
      fsEx.classList.toggle("hidden", !(fs && isExtractionAllowed()));
    }
    updateHudStrip();
    updateInteractButton();
  }

  function syncUnifiedInput() {
    if (!session) return;
    const fsNow = isRpgFullscreenMode();
    if (fsNow !== lastFullscreenFlag) syncExploreFullscreenUI();
    if (session.paused || session.chestOverlayOpen || !inputCtrl || (typeof combat !== "undefined" && combat)) {
      session.inputVec = { dx: 0, dy: 0, mag: 0 };
      session.heldDir = null;
      return;
    }
    if (typeof window !== "undefined" && window.PauseMenu && typeof window.PauseMenu.isOpen === "function" && window.PauseMenu.isOpen()) {
      clearHeldInputs();
      return;
    }
    const vec = typeof inputCtrl.getVector === "function"
      ? inputCtrl.getVector()
      : { dx: 0, dy: 0, mag: 0 };
    const active = vec && (Number(vec.mag) || 0) > 0 && (Math.abs(vec.dx) > 1e-5 || Math.abs(vec.dy) > 1e-5);
    if (active) {
      clearPlayerPath();
      pendingTapAction = null;
      session.inputVec = { dx: vec.dx, dy: vec.dy, mag: vec.mag };
      const card = typeof inputCtrl.getCardinal === "function" ? inputCtrl.getCardinal() : null;
      session.heldDir = (card && CARDINAL_VECS[card]) ? CARDINAL_VECS[card] : null;
    } else {
      session.inputVec = { dx: 0, dy: 0, mag: 0 };
      session.heldDir = null;
    }
  }

  function updateHudStrip() {
    const el = document.getElementById("world-loot-hud");
    if (!el || !session) return;
    if (isRpgFullscreenMode()) {
      el.textContent = "";
      return;
    }
    if (session.mode === "tower") {
      el.innerHTML = `📦 Coffre Temp. : <span class="text-amber-300">🪙 ${session.towerChest.gold}</span> • <span class="text-cyan-300">💠 ${session.towerChest.shards}</span>`;
      return;
    }
    const itemCount = (Object.values(session.loot.items).reduce((a, b) => a + b, 0) + Object.values(session.loot.relics || {}).reduce((a, b) => a + b, 0));
    const bonusHtml = session.exploreBonus
      ? ` <span class="text-amber-300">• ⚡ +${session.exploreBonus.goldPct}% Or / +${session.exploreBonus.scoutPct}% Dressage</span>`
      : "";
    el.innerHTML = `🪙 ${session.loot.gold} Or • 🎒 ${itemCount} obj.${bonusHtml}`;
  }

  function getTeleportDestinations() {
    if (!session) return [];
    const rank = typeof getTalentRank === "function" ? getTalentRank("map_teleport") : 0;
    if (rank <= 0) return [];
    const isTower = session.mode === "tower";
    const list = [];

    // Rang 1+ : Campement / Portail de Sortie (ou Entrée d'annexe)
    if (!(session.player.x === session.startX && session.player.y === session.startY)) {
      const isAnnexArea = !isTower && Boolean(session.isConnectedBiome && session.isAnnex);
      list.push({
        type: "tile",
        id: "exit_camp",
        icon: isTower ? "🌀" : (isAnnexArea ? "🕳️" : "⛺"),
        label: isTower ? "Portail de Sortie (Stop)" : (isAnnexArea ? "Entrée du lieu annexe" : "Campement (Sortie)"),
        sub: isAnnexArea ? "Retour vers la sortie de la grotte" : "Point de départ & extraction",
        x: session.startX,
        y: session.startY,
        border: "border-emerald-400/70"
      });
    }

    // Rang 2+ (Aventure) : Tous les secteurs ou lieux connectés si boss régional vaincu
    if (!isTower && rank >= 2 && session.zone) {
      const cleared = Array.isArray(state.clearedZoneBosses) && state.clearedZoneBosses.includes(session.zone.id);
      if (cleared) {
        const sectorCount = session.sectorCount || getRegionSectorCount(session.zone.id);
        const curIdx = session.sectorIndex || 0;
        for (let sIdx = 0; sIdx < sectorCount; sIdx++) {
          if (sIdx === curIdx) continue;
          const meta = getSectorMeta(session.zone.id, sIdx);
          if (meta && meta.isConnectedBiome) {
            list.push({
              type: "sector",
              id: `area_${sIdx}`,
              icon: meta.icon || (meta.isAnnex ? "🕳️" : "🌿"),
              label: meta.name,
              sub: meta.sub || (meta.isAnnex ? "Lieu annexe explorable" : "Zone explorée de la région"),
              targetSectorIndex: sIdx,
              border: meta.isAnnex ? "border-cyan-400/70" : "border-emerald-400/70"
            });
          } else {
            const isBossSector = sIdx === sectorCount - 1;
            list.push({
              type: "sector",
              id: `sector_${sIdx}`,
              icon: isBossSector ? "👑" : "🧭",
              label: `Secteur ${sIdx + 1}/${sectorCount} — ${meta.name}`,
              sub: isBossSector ? "Secteur final du Boss régional" : "Téléportation directe de secteur",
              targetSectorIndex: sIdx,
              border: isBossSector ? "border-amber-400/70" : "border-cyan-400/70"
            });
          }
        }
      }
    }

    // Rangs 3, 4, 5 (Tour d'Éveil) : Étages calibrés à ~20% / ~40% / ~60% des stats de l'équipe
    if (isTower && rank >= 3 && typeof getCalibratedTowerFloor === "function") {
      const tiers = [
        { minRank: 3, ratio: 0.20, pctLabel: "20%", border: "border-purple-400/70" },
        { minRank: 4, ratio: 0.40, pctLabel: "40%", border: "border-amber-400/70" },
        { minRank: 5, ratio: 0.60, pctLabel: "60%", border: "border-rose-400/70" }
      ];
      for (const t of tiers) {
        if (rank < t.minRank) continue;
        const cal = getCalibratedTowerFloor(t.ratio);
        if (cal.floor === session.floor) continue;
        list.push({
          type: "tower_floor",
          id: `tower_floor_${t.minRank}`,
          icon: "🗼",
          label: `Étage ${cal.floor} (~${t.pctLabel} stats équipe)`,
          sub: `Ennemis Niv.${cal.enemyLevel} • Réinitialise le coffre temp. (0)`,
          targetFloor: cal.floor,
          border: t.border
        });
      }
    }

    return list;
  }

  function findNearestSafeSpot(tx, ty) {
    if (isWalkable(session.grid, tx, ty) && !hasChestAt(tx, ty)) return { x: tx, y: ty };
    const dirs = [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
    for (const [dx, dy] of dirs) {
      const nx = tx + dx;
      const ny = ty + dy;
      if (isWalkable(session.grid, nx, ny) && !hasChestAt(nx, ny)) return { x: nx, y: ny };
    }
    return { x: session.player.x, y: session.player.y };
  }

  function openTeleportModal() {
    if (!session || session.paused) return;
    const rank = typeof getTalentRank === "function" ? getTalentRank("map_teleport") : 0;
    if (rank <= 0) {
      showToast("🎓 Débloquez 'Téléportation de Carte' dans Dojo → Talents !");
      return;
    }
    clearHeldInputs();
    const isTower = session.mode === "tower";
    const dests = getTeleportDestinations();

    let lockBannerHtml = "";
    if (!isTower && rank >= 2 && session.zone) {
      const cleared = Array.isArray(state.clearedZoneBosses) && state.clearedZoneBosses.includes(session.zone.id);
      if (!cleared) {
        lockBannerHtml = `
          <div class="bg-amber-950/60 border border-amber-500/50 rounded-lg p-2.5 mb-2 text-[10.5px] text-amber-200 leading-snug">
            🔒 <b>Téléportation inter-secteurs verrouillée :</b> battez le boss final de <b>${session.zone.name}</b> au moins une fois pour débloquer l'accès libre à tous ses secteurs.
          </div>
        `;
      }
    }

    const listHtml = dests.length > 0 ? dests.map((d, idx) => `
      <button onclick="WorldExplore.teleportToIndex(${idx})" class="rpg-btn p-2.5 text-left w-full mb-1.5 flex items-center justify-between gap-2 ${d.border}">
        <div class="min-w-0">
          <div class="text-xs font-black text-white truncate">${d.icon} ${d.label}</div>
          <div class="text-[10px] text-slate-300">${d.sub}</div>
        </div>
        <span class="text-[10px] font-black text-cyan-300 shrink-0">TP 🌀</span>
      </button>
    `).join("") : `<div class="text-xs text-slate-400 text-center py-3">Aucune autre destination disponible ici.</div>`;

    const nextHint = isTower
      ? (rank < 3
        ? "Rang 3 / 4 / 5 (Dojo) : débloque la téléportation vers les étages ~20% / ~40% / ~60% des stats de l'équipe."
        : rank === 3
          ? "Rang 4 (Dojo) : débloque aussi l'étage calibré à ~40%."
          : rank === 4
            ? "Rang 5 (Dojo) : débloque aussi l'étage calibré à ~60%."
            : "Rang Max (Rang 5) : accès complet aux étages calibrés.")
      : (rank === 1
        ? "Rang 2 (Dojo) : débloque la téléportation libre entre tous les secteurs (après victoire sur le boss régional)."
        : "Rang 2+ actif : téléportation libre entre secteurs de région conquise.");

    openModal(`
      <div class="flex items-center justify-between mb-2">
        <h3 class="text-sm font-black text-cyan-300">🌀 Téléportation de Carte (Rang ${rank}/5)</h3>
        <button onclick="closeModal()" class="rpg-btn px-2 py-0.5 text-xs">✖</button>
      </div>
      <div class="text-[10px] text-slate-400 mb-2">${nextHint}</div>
      ${lockBannerHtml}
      <div class="max-h-[55dvh] overflow-y-auto">${listHtml}</div>
      <button onclick="closeModal()" class="rpg-btn w-full py-2 text-xs mt-2">Fermer</button>
    `);
  }

  function teleportToIndex(idx) {
    if (!session || session.paused) return;
    const dests = getTeleportDestinations();
    const target = dests[idx];
    if (!target) return;
    closeModal();
    clearHeldInputs();
    clearPlayerPath();

    if (target.type === "sector") {
      teleportToSectorDirect(target.targetSectorIndex);
      return;
    }

    if (target.type === "tower_floor") {
      const existingRun = {
        leaderUid: session.leaderUid,
        leaderArchetype: session.leaderArchetype,
        towerChest: { gold: 0, shards: 0, xp: 0, jewels: {} }
      };
      startTower(target.targetFloor, existingRun);
      return;
    }

    const spot = findNearestSafeSpot(target.x, target.y);
    clearHeldInputs();
    snapPlayerAndFollower(spot.x, spot.y, session.player && session.player.dir, spot.x, spot.y);
    snapCameraToPlayer();
    triggerExploreFadeIn();

    playSFX("heal");
    showToast(`🌀 Téléporté vers ${target.label} !`);
    checkTileInteractions();
    if (session) {
      updateInteractButton();
    }
  }

  function renderView() {
    if (!session) return;
    detachChestOverlayKey();
    session.chestOverlayOpen = false;
    if (inputCtrl) { inputCtrl.detach(); inputCtrl = null; }
    if (loopCtrl) { loopCtrl.stop(); loopCtrl = null; }

    const el = document.getElementById("main-content");
    const isTower = session.mode === "tower";
    const fs = isRpgFullscreenMode();
    const itemCount = (Object.values(session.loot.items).reduce((a, b) => a + b, 0) + Object.values(session.loot.relics || {}).reduce((a, b) => a + b, 0));
    const bonusBadge = (!isTower && session.exploreBonus)
      ? ` <span class="text-amber-300">• ⚡ +${session.exploreBonus.goldPct}% Or / +${session.exploreBonus.scoutPct}% Dressage</span>`
      : "";

    const zoneId = session.zone && session.zone.id ? session.zone.id : "prairie";
    const sectorCount = session.sectorCount || getRegionSectorCount(zoneId);
    const sectorIdx = Math.max(0, Math.min(sectorCount - 1, session.sectorIndex || 0));
    const sectorMeta = session.sectorMeta || getSectorMeta(zoneId, sectorIdx);
    const sectorStepLabel = `${sectorIdx + 1}/${sectorCount}`;
    const sectorNameLabel = sectorMeta && sectorMeta.name ? sectorMeta.name : "";
    const isConnected = !isTower && Boolean(session.isConnectedBiome);
    const connectedAreaText = session.isAnnex
      ? (sectorNameLabel || "Lieu annexe")
      : (session.currentSubzoneName || sectorNameLabel || "Carte ouverte");
    const sectorProgressText = isConnected
      ? connectedAreaText
      : (sectorCount > 1
        ? `${sectorStepLabel}${sectorNameLabel ? ` — ${sectorNameLabel}` : ""}`
        : (sectorNameLabel && sectorNameLabel !== "Secteur Unique" ? `${sectorStepLabel} — ${sectorNameLabel}` : sectorStepLabel));

    const passagesList = Array.isArray(session.passages) ? session.passages : [];
    const hasNextPassage = passagesList.some(ps => ps.direction === "next");
    const hasPrevPassage = passagesList.some(ps => ps.direction === "prev");
    const hasLivingBoss = Boolean(session.hasBoss && session.bossEntity && !session.bossEntity.defeated);
    const canExtract = isExtractionAllowed();
    const tpRank = typeof getTalentRank === "function" ? getTalentRank("map_teleport") : 0;

    const headerHtml = isTower ? `
      <div id="world-explore-header" class="${fs ? "hidden " : ""}rpg-panel-gold px-2.5 py-2 mb-2 flex items-center justify-between gap-2 shrink-0 border-indigo-400/70">
        <div>
          <div class="text-xs font-black text-cyan-300">🗼 ${session.zone && session.zone.name ? session.zone.name : `Tour d'Éveil — Étage ${session.floor}`}</div>
          <div id="world-loot-hud" class="text-[10px] font-bold text-slate-200">${fs ? "" : `📦 Coffre Temp. : <span class="text-amber-300">🪙 ${session.towerChest.gold}</span> • <span class="text-cyan-300">💠 ${session.towerChest.shards}</span>`}</div>
        </div>
        <div class="flex items-center gap-1.5">
          ${canExtract ? `<button onclick="WorldExplore.promptExtractToCamp()" class="rpg-btn rpg-btn-gold px-2.5 py-1.5 text-[10px]">💰 STOP (Portail)</button>` : `<span class="text-[9px] text-slate-400 px-1">🚫 Sortie au palier ×5</span>`}
        </div>
      </div>
    ` : `
      <div id="world-explore-header" class="${fs ? "hidden " : ""}rpg-panel-gold px-2.5 py-2 mb-2 flex items-center justify-between gap-2 shrink-0">
        <div class="min-w-0">
          <div class="text-xs font-black text-[#f5b942] truncate">🧭 ${session.zone.name} <span class="text-cyan-300 font-extrabold">(<span id="world-explore-area-label">${sectorProgressText}</span>)</span></div>
          <div id="world-loot-hud" class="text-[10px] font-bold text-emerald-300">${fs ? "" : `🪙 ${session.loot.gold} Or • 🎒 ${itemCount} obj.${bonusBadge}`}</div>
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          ${canExtract ? `<button onclick="WorldExplore.promptExtractToCamp()" class="rpg-btn rpg-btn-emerald px-2 py-1.5 text-[10px]">⛺ Sortir au Camp</button>` : `<span class="text-[9px] text-slate-400 px-1">${isConnected ? "🚫 Sortir de l'annexe" : "🚫 Retour secteur 1 requis"}</span>`}
        </div>
      </div>
    `;

    let adventureHint = "Touchez la carte ou le joystick";
    if (isConnected) {
      adventureHint = (sectorMeta && sectorMeta.hint)
        || (session.isAnnex
          ? "⬅️ Retour vers la région"
          : (hasLivingBoss ? "👑 Boss de région à proximité" : "🌿 Exploration libre"));
    } else if (hasLivingBoss) {
      adventureHint = hasPrevPassage
        ? `👑 Boss du secteur • ⬅️ Retour (${sectorIdx}/${sectorCount})`
        : "👑 Boss du secteur • Défi final";
    } else if (hasNextPassage && hasPrevPassage) {
      adventureHint = `➡️ Secteur ${sectorIdx + 2}/${sectorCount} • ⬅️ Retour ${sectorIdx}/${sectorCount}`;
    } else if (hasNextPassage) {
      adventureHint = `➡️ Vers Secteur ${sectorIdx + 2}/${sectorCount} • Touchez ou joystick`;
    } else if (hasPrevPassage) {
      adventureHint = `⬅️ Retour Secteur ${sectorIdx}/${sectorCount} • Touchez ou joystick`;
    }

    const hintText = isTower
      ? "🌀 Portail = Stop • 🪜 Escalier = Gardien • ⛲ Fontaine = +35% PV/PM"
      : adventureHint;

    el.innerHTML = `
      <div class="flex flex-col h-full">
        ${headerHtml}

        <div id="explore-viewport" class="sa-2d-viewport explore-viewport relative flex-1 rounded-xl overflow-hidden border-2 ${isTower ? "border-indigo-500/80 bg-[#05040d]" : "border-[#3b4b66] bg-[#080a0e]"}">
          <canvas id="world-canvas" class="sa-2d-canvas w-full h-full block pixel-art" style="touch-action:none;"></canvas>

          <div class="absolute top-2 left-2 flex flex-col gap-1.5 z-10 max-w-[275px]">
            <div id="world-explore-hint" class="${fs ? "hidden " : ""}bg-black/75 px-2 py-1 rounded text-[9px] text-slate-200 pointer-events-none">
              ${hintText}
            </div>
            ${tpRank > 0 ? `
              <button id="world-teleport-btn" type="button" onclick="WorldExplore.openTeleportModal()" class="rpg-btn rpg-btn-cyan px-2.5 py-1.5 text-[10px] self-start flex items-center gap-1 shadow-md">
                ${fs ? "🌀 Téléporter" : `🌀 Téléporter (Rang ${tpRank}/5)`}
              </button>
            ` : ""}
            <button id="world-fs-extract-btn" type="button" onclick="WorldExplore.promptExtractToCamp()" class="${(fs && canExtract) ? "" : "hidden "}rpg-btn ${isTower ? "rpg-btn-gold" : "rpg-btn-emerald"} px-2.5 py-1.5 text-[10px] self-start flex items-center gap-1 shadow-md">
              ${isTower ? "💰 STOP" : "⛺ Sortir"}
            </button>
          </div>

          <button id="explore-interact-btn" type="button" onclick="WorldExplore.interactWithNearbyPoi()" class="hidden rpg-btn rpg-btn-gold absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-2.5 text-xs items-center gap-1.5 shadow-lg z-10">
            ✨ Interagir
          </button>

          <div id="explore-chest-overlay" class="hidden absolute inset-0 z-20 flex items-center justify-center p-3 bg-slate-950/75 backdrop-blur-[2px]" onclick="WorldExplore.closeChestLootOverlay()"></div>

          <div id="explore-dpad" class="explore-dpad hidden" aria-hidden="true"></div>
        </div>
      </div>
    `;

    canvas = document.getElementById("world-canvas");
    if (ME && ME.Viewport && typeof ME.Viewport.setupCanvas === "function") {
      const vp = ME.Viewport.setupCanvas(canvas, { logicalW: LOGICAL_W, logicalH: LOGICAL_H });
      ctx = vp ? vp.ctx : canvas.getContext("2d");
      if (vp && session) {
        session._dynViewW = vp.logicalW || LOGICAL_W;
        session._dynViewH = vp.logicalH || LOGICAL_H;
      }
    } else {
      ctx = canvas.getContext("2d");
      if (ctx) ctx.imageSmoothingEnabled = false;
    }
    if (typeof PauseMenu !== "undefined" && PauseMenu && typeof PauseMenu.syncShellMode === "function") {
      PauseMenu.syncShellMode();
    }

    snapCameraToPlayer();

    const viewportEl = document.getElementById("explore-viewport");
    if (ME && typeof ME.createInputController === "function") {
      inputCtrl = ME.createInputController({
        canvas,
        getCamera: () => getExploreCamera(),
        getViewportOpts: () => ({
          logicalW: (session && session._dynViewW) || LOGICAL_W,
          logicalH: (session && session._dynViewH) || LOGICAL_H,
          tilePx: TILE_PX,
          mapW: (session && session.mapSize) || WORLD_MAP_SIZE,
          mapH: (session && session.mapSize) || WORLD_MAP_SIZE
        }),
        getPlayerScreenPosition: () => {
          if (!session || !session.player || !canvas || !ME || !ME.Viewport || typeof ME.Viewport.worldToScreen !== "function") return null;
          const p = session.player;
          const wx = ((p.visX !== undefined ? p.visX : p.x) + 0.5) * TILE_PX;
          const wy = ((p.visY !== undefined ? p.visY : p.y) + 0.5) * TILE_PX;
          return ME.Viewport.worldToScreen(canvas, wx, wy, getExploreCamera(), { logicalW: (session && session._dynViewW) || LOGICAL_W, logicalH: (session && session._dynViewH) || LOGICAL_H });
        },
        onTapTile: (col, row) => handleTapTile(col, row),
        onAction: () => handleActionInput(),
        shouldIgnoreKey: () => !session || session.paused || isExploreOverlayBlocking() || (typeof combat !== "undefined" && Boolean(combat))
      });
      inputCtrl.attach();
      if (viewportEl) inputCtrl.mountJoystick(viewportEl);
    }

    document.removeEventListener("visibilitychange", handleVisibilityChange);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    lastFullscreenFlag = fs;
    updateInteractButton();
    syncExploreMusic();

    rafToken += 1;
    lastTime = performance.now();
    if (ME && typeof ME.createLoop === "function") {
      loopCtrl = ME.createLoop((dt, ts) => {
        if (!session || !canvas || !document.body.contains(canvas)) {
          stopLoop();
          return;
        }
        rafId = loopCtrl && loopCtrl.isRunning() ? 1 : null;
        syncUnifiedInput();
        drawFrame(ts, { dt });
        if (sceneFadeInSec > 0 && ctx && session && loopCtrl && loopCtrl.isRunning()) {
          const safeStep = (typeof dt === "number" && isFinite(dt) && dt > 0) ? Math.min(0.05, dt) : 0;
          sceneFadeInSec = Math.max(0, sceneFadeInSec - safeStep);
          const alpha = Math.max(0, Math.min(1, sceneFadeInSec / SCENE_FADE_IN_DURATION));
          if (alpha > 0.001) {
            const fadeW = (session && session._dynViewW) || LOGICAL_W;
            const fadeH = (session && session._dynViewH) || LOGICAL_H;
            if (MR && typeof MR.drawFadeOverlay === "function") {
              MR.drawFadeOverlay(ctx, alpha, fadeW, fadeH);
            } else if (ME && ME.Renderer && typeof ME.Renderer.drawFade === "function") {
              ME.Renderer.drawFade(ctx, alpha, fadeW, fadeH);
            }
          }
        }
        if (!session || !loopCtrl || !loopCtrl.isRunning()) {
          rafId = null;
        }
      });
      loopCtrl.start();
      rafId = loopCtrl.isRunning() ? 1 : null;
    } else {
      drawFrame(lastTime, { dt: 0 });
    }
  }

  function stopLoop(opts) {
    const o = (opts && typeof opts === "object") ? opts : {};
    rafToken += 1;
    lastTime = 0;
    sceneFadeInSec = 0;
    if (loopCtrl) {
      loopCtrl.stop();
      loopCtrl = null;
    }
    rafId = null;
    detachChestOverlayKey();
    if (session) session.chestOverlayOpen = false;
    clearHeldInputs();
    if (inputCtrl) {
      inputCtrl.detach();
      inputCtrl = null;
    }
    document.removeEventListener("visibilitychange", handleVisibilityChange);
    if (!o.keepMusic && (typeof combat === "undefined" || !combat) && typeof window !== "undefined" && typeof window.stopMusic === "function") {
      window.stopMusic();
    }
  }

  const _weInteractions = window._WE.createInteractions({
    get session() { return session; },
    set session(v) { session = v; },
    get mover() { return mover; },
    get lastTime() { return lastTime; },
    set lastTime(v) { lastTime = v; },
    CARDINAL_VECS,
    clearHeldInputs,
    clearPlayerPath,
    findNearestSafeSpot,
    isRpgFullscreenMode,
    renderView,
    snapPlayerAndFollower,
    startTower,
    stopLoop,
    transitionToSector,
    updateHudStrip
  });
  const {
    isMinibossAlive, isPlayerNearMiniboss, hasChestAt, getNearbyUnopenedChest,
    faceTile, engageMiniboss, isExtractionAllowed,
    detachChestOverlayKey, closeChestLootOverlay, openChest,
    checkTileInteractions, getNearbyUnusedPoi, updateInteractButton,
    triggerPoiInteraction, interactWithNearbyPoi,
    promptExtractToCamp, cashOutTowerFromExplore, continueTowerNextFloorFromExplore,
    extractSuccessfully, onBattleWon, onEntityEscaped, onBattleFled,
    discardLootOnDefeat, closeOnTowerDefeat, updatePatrols
  } = _weInteractions;

  Object.assign(window._WE, { stepMove, updateMovement, stopLoop, updatePatrols, isExtractionAllowed, onPathArrived });


  return {
    isActive: () => Boolean(session),
    syncMusic: syncExploreMusic,
    stopLoop,
    forceReset: () => {
      stopLoop();
      mover = null;
      followerCtrl = null;
      session = null;
    },
    getTowerSession: () => (session && session.mode === "tower" ? session : null),
    getExploreBonus: () => (session && session.mode === "adventure" ? session.exploreBonus : null),
    interactWithNearbyPoi,
    closeChestLootOverlay,
    openTeleportModal,
    teleportToIndex,
    start,
    startTower,
    renderView,
    nudge: (dx, dy) => { if (session) { clearPlayerPath(); stepMove(dx, dy); } },
    promptExtractToCamp,
    extractSuccessfully,
    cashOutTowerFromExplore,
    continueTowerNextFloorFromExplore,
    onBattleWon,
    onEntityEscaped,
    onBattleFled,
    resumeAfterFlee: onBattleFled,
    discardLootOnDefeat,
    closeOnTowerDefeat
  };
})();
