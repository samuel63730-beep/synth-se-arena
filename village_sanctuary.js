/* ============================================================================
   GROTTE DU SANCTUAIRE DU DOJO (V8.0-v78i)
   Caverne enchantée souterraine (MapEngine / MapRenderer) :
   Bosquet magique éclairé par des failles hautes, Arène runique des Fondateurs,
   Autel des Épreuves & Maître Kenji (9 Tournois) + Porte scellée des Archives
   taillée dans la roche au Nord + Bouche lumineuse vers le Village au Sud.
   ============================================================================ */
window.VillageSanctuary = (() => {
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

  const W = 20, H = 18;
  const ENTRY_SPAWN = { x: 9, y: 15, dir: "up" };
  const EXIT_TILES = [[9, 16], [10, 16]];
  const ARCH_SOUTH_TILES = [[9, 17], [10, 17]];
  const ARCHIVES_GATE = {
    name: "Porte scellée des Archives",
    tiles: [[9, 2], [10, 2]],
    interactTiles: [[9, 3], [10, 3]]
  };

  // Autel des Épreuves & Maître Kenji au cœur de l'Arène en ruines (sans bâtiment fermé)
  const ALTAR_SPEC = {
    name: "Autel des Épreuves",
    tiles: [[9, 6], [10, 6]],
    interactTiles: [[9, 7], [10, 7], [8, 7], [11, 7], [9, 8], [10, 8]]
  };
  const MASTER_NPC = {
    id: "npc_dojo",
    name: "Maître Kenji",
    role: "Dernier Héritier · Arène du Dojo",
    icon: "⚔️",
    x: 10, y: 7, dir: "down",
    tunic: "#7f1d1d", trim: "#fde047", skin: "#e0ac69", hair: "#1e293b", hat: "headband"
  };

  // Colonnes entières & brisées formant le cercle sacré de l'Arène en ruines
  const PILLARS_TALL = [
    [5, 6], [14, 6], [5, 12], [14, 12],
    [8, 4], [11, 4], [7, 14], [12, 14]
  ];
  const PILLARS_BROKEN = [
    [4, 8], [15, 8], [4, 10], [15, 10],
    [6, 5], [13, 5], [6, 13], [13, 13]
  ];
  // Braseros à flammes bleues éthérées (éclairage dynamique)
  const BRAZIERS = [
    [8, 15], [11, 15], [7, 11], [12, 11],
    [7, 7], [12, 7], [8, 3], [11, 3]
  ];
  // Cristaux mystiques & stèles runiques
  const CRYSTALS = [[3, 6], [16, 6], [3, 12], [16, 12], [6, 3], [13, 3]];
  const STELES = [[7, 15], [12, 15], [16, 9], [3, 9]];
  // Bosquet enchanté intérieur conservé au cœur de la grotte (16 arbres magiques)
  const TREES = [
    [2, 2], [4, 2], [6, 2], [13, 2], [15, 2], [17, 2],
    [2, 4], [17, 4], [2, 7], [17, 7], [2, 11], [17, 11],
    [2, 14], [4, 15], [15, 15], [17, 14]
  ];
  // Rochers et stalagmites naturels adossés aux parois de la caverne
  const CAVE_ROCKS = [
    [3, 2], [7, 2], [12, 2], [16, 2],
    [2, 5], [17, 5], [2, 10], [17, 10],
    [2, 15], [17, 15]
  ];
  const CAVE_STALAGMITES = [
    [5, 2], [14, 2], [2, 8], [17, 8],
    [2, 13], [17, 13], [3, 15], [16, 15]
  ];

  // Compatibilité ascendante avec les références externes éventuelles
  const DOJO_BUILDING = {
    id: "dojo", name: "Arène du Dojo", shortName: "Arène Dojo", icon: "⚔️",
    x: 6, y: 6, w: 8, h: 7, color: "#0ea5e9", trim: "#fde047",
    door: { x: 9, y: 8 }, doorTiles: [{ x: 9, y: 8 }, { x: 10, y: 8 }]
  };

  let inside = false, host = null, animTime = 0, activeDialogue = null;
  let nearExit = false, nearArena = false, nearArchives = false;
  let canAutoExit = false, cooldownUntil = 0;
  let pendingTarget = null, tileCache = null, tileCacheState = -1;
  let ambientField = null, ambientW = 0, ambientH = 0, cameraReady = false;

  // Codes tuiles : 0 = sol sombre ardoise, 1 = mousse enchantée, 2 = mur/bordure, 3 = allée dalles lunaires, 4 = dalle d'arène runique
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
    return String(s == null ? "" : s).split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;");
  }
  function isTransitioning() { return Boolean(fadeCtrl && typeof fadeCtrl.isActive === "function" && fadeCtrl.isActive()); }
  function getFadeAlpha() { return (fadeCtrl && typeof fadeCtrl.getAlpha === "function") ? fadeCtrl.getAlpha() : 0; }

  function buildMap() {
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const edge = x < 2 || x >= W - 2 || y < 2 || y >= H - 2;
        grid[y][x] = edge ? 2 : (((x * 13 + y * 7) % 5 === 0) ? 1 : 0);
        blocked[y][x] = edge;
      }
    }
    // Parvis mystique moussu autour de l'arène
    for (let y = 5; y <= 13; y++) {
      for (let x = 4; x <= 15; x++) {
        if (grid[y][x] !== 2) grid[y][x] = 0;
      }
    }
    // Allée centrale dallée (Portique Sud -> Arène -> Porte des Archives)
    for (let y = 3; y <= 16; y++) for (let x = 9; x <= 10; x++) { grid[y][x] = 3; blocked[y][x] = false; }
    // Parvis Nord devant les Archives
    for (let y = 3; y <= 5; y++) for (let x = 8; x <= 11; x++) { grid[y][x] = 3; blocked[y][x] = false; }
    // Contournement Est/Ouest de l'Autel pour circuler fluidement vers les Archives
    for (let y = 5; y <= 13; y++) for (let x = 6; x <= 13; x++) { grid[y][x] = 3; blocked[y][x] = false; }
    // Esplanade sacrée de l'Arène en ruines (octogone ouvert x=6..13, y=6..12)
    for (let y = 6; y <= 12; y++) {
      for (let x = 6; x <= 13; x++) {
        const corner = (x === 6 || x === 13) && (y === 6 || y === 12);
        if (!corner) { grid[y][x] = 4; blocked[y][x] = false; }
      }
    }
    // Allées latérales vers les ruines/stèles
    for (let x = 5; x <= 14; x++) { grid[9][x] = 4; blocked[9][x] = false; }

    // Portes, Autel & Maître Kenji
    ALTAR_SPEC.tiles.forEach(([ax, ay]) => { grid[ay][ax] = 4; blocked[ay][ax] = true; });
    blocked[MASTER_NPC.y][MASTER_NPC.x] = true;
    ARCHIVES_GATE.tiles.forEach(([ax, ay]) => { grid[ay][ax] = 3; blocked[ay][ax] = true; });
    ARCHIVES_GATE.interactTiles.forEach(([ix, iy]) => { grid[iy][ix] = 3; blocked[iy][ix] = false; });
    EXIT_TILES.forEach(([ex, ey]) => { grid[ey][ex] = 3; blocked[ey][ex] = false; });
    ARCH_SOUTH_TILES.forEach(([ax, ay]) => { grid[ay][ax] = 3; blocked[ay][ax] = true; });

    // Collisions décors mystiques et minéraux (hors allées et zones d'interaction)
    TREES.forEach(([dx, dy]) => { if (grid[dy][dx] !== 3 && grid[dy][dx] !== 4) blocked[dy][dx] = true; });
    CAVE_ROCKS.forEach(([dx, dy]) => { if (grid[dy][dx] < 3) blocked[dy][dx] = true; });
    CAVE_STALAGMITES.forEach(([dx, dy]) => { if (grid[dy][dx] < 3) blocked[dy][dx] = true; });
    PILLARS_TALL.forEach(([dx, dy]) => { blocked[dy][dx] = true; });
    PILLARS_BROKEN.forEach(([dx, dy]) => { blocked[dy][dx] = true; });
    BRAZIERS.forEach(([dx, dy]) => { blocked[dy][dx] = true; });
    CRYSTALS.forEach(([dx, dy]) => { blocked[dy][dx] = true; });
    STELES.forEach(([dx, dy]) => { blocked[dy][dx] = true; });

    // S'assurer que le spawn et les couloirs vitaux restent toujours libres
    blocked[ENTRY_SPAWN.y][ENTRY_SPAWN.x] = false;
    [[9, 7], [8, 7], [11, 7], [9, 8], [10, 8], [9, 5], [10, 5], [8, 6], [11, 6]].forEach(([cx, cy]) => {
      blocked[cy][cx] = false;
    });
  }
  buildMap();

  function walkable(x, y) { return x >= 0 && y >= 0 && x < W && y < H && !blocked[y][x]; }
  function isExitTile(x, y) { return EXIT_TILES.some(([ex, ey]) => ex === x && ey === y); }
  function isNearExit(px, py) { return EXIT_TILES.some(([ex, ey]) => Math.abs(px - ex) + Math.abs(py - ey) <= 1); }
  function isNearArchives(px, py) { return ARCHIVES_GATE.interactTiles.some(([ix, iy]) => Math.abs(px - ix) + Math.abs(py - iy) <= 1); }
  function isNearArena(px, py) {
    if (Math.abs(px - MASTER_NPC.x) + Math.abs(py - MASTER_NPC.y) <= 1) return true;
    return ALTAR_SPEC.tiles.some(([ax, ay]) => Math.abs(px - ax) + Math.abs(py - ay) <= 1);
  }

  function bfs(sx, sy, tx, ty) {
    if (!ME || typeof ME.findPathBFS !== "function") return [];
    const safe = (x, y) => {
      if (!walkable(x, y)) return false;
      if ((x === tx && y === ty) || (x === sx && y === sy)) return true;
      return !isExitTile(x, y);
    };
    const p = ME.findPathBFS(sx, sy, tx, ty, safe, { maxNodes: 600 });
    return (p.length > 0 || (sx === tx && sy === ty)) ? p : ME.findPathBFS(sx, sy, tx, ty, walkable, { maxNodes: 600 });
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
    if (mover) { mover.setPosition(x, y, dir || "up"); mover.clearPath(); }
    else { player.x = x; player.y = y; player.dir = dir || "up"; player.path = []; }
    player.moving = false;
    cameraReady = false;
    if (typeof camera.snapTo === "function") {
      camera.snapTo((player.x + 0.5) * TILE, (player.y + 0.5) * TILE);
      cameraReady = true;
    }
  }

  function getDojoClearedCount() {
    try {
      if (typeof state === "undefined" || !state) return 0;
      if (Array.isArray(state.dojoClearedIds) && state.dojoClearedIds.length > 0) return state.dojoClearedIds.length;
      if (Array.isArray(state.dojoCleared)) return state.dojoCleared.length;
      if (typeof state.dojoCleared === "number" && isFinite(state.dojoCleared) && state.dojoCleared >= 0) {
        return Math.min(9, state.dojoCleared + 1);
      }
    } catch (_) {}
    return 0;
  }

  function launchDojoTournaments() {
    if (!inside || isTransitioning()) return false;
    closeDialogue();
    if (mover) mover.clearPath(); else player.path = [];
    player.moving = false;
    if (typeof playSFX === "function") playSFX("click");
    if (host && typeof host.openDojoTab === "function") { host.openDojoTab(); return true; }
    if (typeof switchTab === "function") { switchTab("dojo"); return true; }
    return false;
  }

  function openMasterDialogue() {
    const cleared = getDojoClearedCount();
    const dx = Math.round(player.x) - MASTER_NPC.x;
    const dy = Math.round(player.y) - MASTER_NPC.y;
    if (Math.abs(dx) >= Math.abs(dy)) MASTER_NPC.dir = dx >= 0 ? "right" : "left";
    else MASTER_NPC.dir = dy >= 0 ? "down" : "up";

    let text = "Bienvenue dans le Cercle des Fondateurs. Ici, au cœur de cette grotte ancienne, aucune pierre ne ment : seuls tes monstres et ta maîtrise parleront. Relève les neuf Épreuves de l'Arène !";
    if (cleared >= 9) {
      text = "Tu as triomphé des neuf Épreuves des Fondateurs… Les sceaux du Sanctuaire s'éveillent. Le serment que je porte depuis si longtemps touche à son terme. L'Arène reste ouverte si tu souhaites encore éprouver ta force.";
    } else if (cleared >= 4) {
      text = `Tu as déjà franchi ${cleared}/9 Épreuves de l'Arène. Les pierres anciennes résonnent de plus en plus fort à ton approche. Es-tu prêt à affronter le prochain tournoi ?`;
    } else if (cleared > 0) {
      text = `${cleared}/9 Épreuve(s) validée(s). L'Autel des Épreuves garde trace de chaque victoire. Affûte ta Tension et reviens défier les champions du Dojo !`;
    }
    activeDialogue = {
      kind: "master",
      name: MASTER_NPC.name,
      role: MASTER_NPC.role,
      icon: MASTER_NPC.icon,
      tunic: MASTER_NPC.tunic,
      trim: MASTER_NPC.trim,
      text,
      actionLabel: "⚔️ Ouvrir les 9 Tournois du Dojo"
    };
    if (typeof playSFX === "function") playSFX("click");
    renderDialogueUI();
  }

  function openArchivesDialogue() {
    const cleared = getDojoClearedCount();
    let text = "Une porte monolithique gravée de neuf sceaux silencieux. Une inscription à demi effacée murmure : « Seul celui qui franchira les neuf Épreuves des Fondateurs pourra lever le voile sur ce qui repose au-delà de la brume. »";
    if (cleared >= 9) {
      text = "Les neuf sceaux vibrent d'une lueur vive au contact de votre présence. Le mécanisme millénaire attend le signal du Maître du Dojo pour révéler les Archives des Fondateurs.";
    } else if (cleared >= 4) {
      text = `Les sceaux gravés palpitent faiblement (${cleared}/9 épreuves accomplies). Au travers des fissures, un air marin ancien s'échappe d'une salle scellée depuis des générations.`;
    }
    activeDialogue = {
      kind: "archives",
      name: "Porte des Archives",
      role: "Sceau des Fondateurs",
      icon: "🏛️",
      tunic: "#1e293b",
      trim: "#38bdf8",
      text,
      actionLabel: null
    };
    if (typeof playSFX === "function") playSFX("click");
    renderDialogueUI();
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
      : `<div style="background:#0f172a;color:#f8fafc;padding:10px;border-radius:10px;border:2px solid #38bdf8"><b>${escHtml(activeDialogue.name)}</b><p>${escHtml(activeDialogue.text)}</p>${activeDialogue.actionLabel ? `<button id="village2d-dialogue-action">${escHtml(activeDialogue.actionLabel)}</button>` : ""}<button id="village2d-dialogue-close">Fermer</button></div>`;
    const closeBtn = box.querySelector("#village2d-dialogue-close");
    if (closeBtn) closeBtn.addEventListener("click", closeDialogue);
    const actBtn = box.querySelector("#village2d-dialogue-action");
    if (actBtn && activeDialogue.kind === "master") {
      actBtn.addEventListener("click", launchDojoTournaments);
    }
  }

  function updateActionButtons() {
    if (!host || !host.root) return;
    const TPL = getVD().TEMPLATES || {};
    const questBtn = host.root.querySelector("#village2d-quest-action");
    const npcBtn = host.root.querySelector("#village2d-npc-action");
    const doorBtn = host.root.querySelector("#village2d-door-action");
    if (questBtn) questBtn.style.display = "none";
    if (npcBtn) {
      if (inside && nearArena && !activeDialogue) {
        npcBtn.style.display = "flex";
        npcBtn.innerHTML = `<span>💬 Parler : <b>${escHtml(MASTER_NPC.name)}</b></span><span style="font-size:11px;opacity:.9">Arène</span>`;
      } else if (inside && nearArchives && !activeDialogue) {
        npcBtn.style.display = "flex";
        npcBtn.innerHTML = `<span>🏛️ Examiner : <b>Porte des Archives</b></span><span style="font-size:11px;opacity:.9">Observer</span>`;
      } else {
        npcBtn.style.display = "none";
      }
    }
    if (doorBtn) {
      if (inside && nearArena && !activeDialogue) {
        doorBtn.style.display = "flex";
        doorBtn.innerHTML = `<span>⚔️ <b>Tournois du Dojo</b> (Arène des Épreuves)</span><span style="font-size:11px;opacity:.9">Défier</span>`;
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

  function applyEnterMidpoint(hostCallbacks) {
    host = hostCallbacks || null;
    inside = true; activeDialogue = null; pendingTarget = null;
    canAutoExit = false;
    cooldownUntil = performance.now() + 700;
    snapPose(ENTRY_SPAWN.x, ENTRY_SPAWN.y, ENTRY_SPAWN.dir);
    const ta = getTA();
    if (ta && typeof ta.loadSheet === "function") {
      ta.loadSheet("village").then(r => { if (r && r.ok) { tileCache = null; tileCacheState = -1; } });
      ta.loadSheet("characters").then(() => {});
    }
    if (ta && typeof ta.loadFdrSheet === "function") {
      ta.loadFdrSheet("fdr_caves").then(r => { if (r && r.ok) { tileCache = null; tileCacheState = -1; } });
    }
    if (typeof window.setMusicState === "function") window.setMusicState("sanctuaire");
    if (typeof window !== "undefined" && window.PauseMenu && typeof window.PauseMenu.showZoneBanner === "function") {
      window.PauseMenu.showZoneBanner("Grotte du Sanctuaire", "⛩️");
    }
    updateProximity(performance.now());
    updateActionButtons();
  }

  function applyExitMidpoint() {
    const exitHost = host;
    inside = false; activeDialogue = null;
    nearExit = false; nearArena = false; nearArchives = false; pendingTarget = null;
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
    player.moving = false; pendingTarget = null;
    if (typeof playSFX === "function") playSFX("door");
    if (fadeCtrl) fadeCtrl.trigger(applyExitMidpoint);
    else applyExitMidpoint();
    return true;
  }

  function onDojoInteriorExit() {
    cooldownUntil = performance.now() + 900;
    snapPose(9, 8, "down");
    if (typeof window.setMusicState === "function") window.setMusicState("sanctuaire");
    updateProximity(performance.now());
    updateActionButtons();
  }

  function onModalClosed() {
    cooldownUntil = Math.max(cooldownUntil, performance.now() + 700);
    updateActionButtons();
  }

  function updateProximity(ts) {
    if (!inside) return;
    const px = Math.round(player.x), py = Math.round(player.y);
    const onExit = isExitTile(px, py);
    if (!onExit) canAutoExit = true;

    const nExit = isNearExit(px, py), nArena = isNearArena(px, py), nArch = isNearArchives(px, py);
    if (nExit !== nearExit || nArena !== nearArena || nArch !== nearArchives) {
      nearExit = nExit; nearArena = nArena; nearArchives = nArch;
      updateActionButtons();
    }
    if (activeDialogue) {
      if (activeDialogue.kind === "archives" && !nArch) closeDialogue();
      else if (activeDialogue.kind === "master" && !nArena) closeDialogue();
    }

    const pathDone = !player.path || player.path.length === 0;
    if (pendingTarget && pathDone) {
      const tgt = pendingTarget;
      pendingTarget = null;
      if (tgt === "archives" && nArch) { openArchivesDialogue(); return; }
      if (tgt === "master" && nArena) { openMasterDialogue(); return; }
      if (tgt === "altar" && nArena) { launchDojoTournaments(); return; }
    }
    const nowMs = (typeof performance !== "undefined" && typeof performance.now === "function") ? performance.now() : ts;
    if (nowMs < cooldownUntil || activeDialogue) return;

    if (onExit && canAutoExit) {
      if (!player.moving || Math.hypot(player.x - px, player.y - py) < 0.40) { exit(); return; }
    }
  }

  function update(ts, dt, inputVec) {
    animTime = ts;
    if (fadeCtrl && typeof fadeCtrl.update === "function") fadeCtrl.update(dt);
    if (!inside) return;
    if (ambientField) ambientField.update(dt);
    const vec = inputVec || { dx: 0, dy: 0, mag: 0 };
    if (vec.mag > 0) pendingTarget = null;
    if (!isTransitioning() && !activeDialogue && mover) {
      mover.update(vec, dt, walkable, { speed: MOVE_SPEED, radius: PLAYER_RADIUS, cornerSlideAssist: CORNER_SLIDE });
    } else if (activeDialogue) {
      player.moving = false;
    }
    updateProximity(ts);
  }

  function drawAtlas(g, key, dx, dy, dw, dh) {
    return (MR && typeof MR.drawAtlasSprite === "function") ? MR.drawAtlasSprite(g, key, dx, dy, dw, dh) : false;
  }

  function isCaveWall(x, y) {
    if (x < 0 || y < 0 || x >= W || y >= H) return true;
    return grid[y][x] === 2;
  }

  function ensureTileCache() {
    const ta = getTA();
    const readyVillage = Boolean(ta && typeof ta.has === "function" && ta.has("village.sanc_floor"));
    const readyCave = Boolean(ta && typeof ta.has === "function" && ta.has("g6.cwall_f"));
    const stateNow = (readyVillage ? 1 : 0) | (readyCave ? 2 : 0);
    if (tileCache && tileCacheState === stateNow) return tileCache;
    if (typeof document === "undefined") return null;

    const c = document.createElement("canvas");
    c.width = W * TILE; c.height = H * TILE;
    const g = c.getContext("2d"); g.imageSmoothingEnabled = false;

    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const px = x * TILE, py = y * TILE, t = grid[y][x];
        const hash = (x * 73 + y * 137) & 255;
        if (t === 4) {
          if (!(readyVillage && drawAtlas(g, "village.sanc_arena", px, py, TILE, TILE))) {
            g.fillStyle = (x + y) % 2 === 0 ? "#475569" : "#3e4c63"; g.fillRect(px, py, TILE, TILE);
            g.strokeStyle = "rgba(125,211,252,0.22)"; g.strokeRect(px + 0.5, py + 0.5, TILE - 1, TILE - 1);
          }
        } else if (t === 3) {
          if (!(readyVillage && drawAtlas(g, "village.sanc_path", px, py, TILE, TILE))) {
            g.fillStyle = (x + y) % 2 === 0 ? "#334155" : "#2c384b"; g.fillRect(px, py, TILE, TILE);
            g.strokeStyle = "rgba(15,23,42,0.40)"; g.strokeRect(px + 0.5, py + 0.5, TILE - 1, TILE - 1);
          }
        } else if (t === 2) {
          const nW = isCaveWall(x, y - 1), sW = isCaveWall(x, y + 1);
          const s2W = isCaveWall(x, y + 2), wW = isCaveWall(x - 1, y), eW = isCaveWall(x + 1, y);
          const col = !wW ? "l" : !eW ? "r" : "";
          const key = !sW ? ("g6.cwall_f" + col) : !s2W ? ("g6.cwall_b" + col) : !nW ? ("g6.cwall_t" + col) : (col ? ("g6.cwall_" + col) : "g6.cwall_c");
          g.fillStyle = "#0b1222"; g.fillRect(px, py, TILE, TILE);
          if (!(readyCave && drawAtlas(g, key, px, py, TILE, TILE))) {
            g.fillStyle = !sW ? "#24344d" : (!s2W ? "#1a2840" : "#0f192d");
            g.fillRect(px, py, TILE, TILE);
            if (!sW) {
              g.fillStyle = "#334663"; g.fillRect(px + 2, py + 3, 12, 10);
              g.fillStyle = "#2b3d59"; g.fillRect(px + 16, py + 12, 14, 12);
            }
          }
          // Teinte ardoise-indigo pour harmoniser la roche avec le sanctuaire enchanté
          g.fillStyle = !sW ? "rgba(20,44,86,0.34)" : "rgba(12,26,56,0.44)";
          g.fillRect(px, py, TILE, TILE);

          if (!sW) {
            // Paroi rocheuse verticale exposée : pied assombri, veines, stalactites & éclats minéraux
            g.fillStyle = "rgba(6,12,24,0.68)"; g.fillRect(px, py + TILE - 4, TILE, 4);
            g.fillStyle = "rgba(148,184,224,0.16)"; g.fillRect(px, py, TILE, 2);
            if (hash % 3 === 0) {
              g.fillStyle = "rgba(10,18,36,0.45)";
              g.fillRect(px + 6 + (hash % 8), py + 6, 2, 14);
              g.fillRect(px + 8 + (hash % 8), py + 12, 5, 2);
            }
            if (hash % 4 === 0) {
              // Petite stalactite pixel-art accrochée à la paroi
              const sx = px + 5 + (hash % 14), sh = 8 + (hash % 5);
              g.fillStyle = "#475569";
              g.beginPath(); g.moveTo(sx, py); g.lineTo(sx + 6, py); g.lineTo(sx + 3, py + sh); g.closePath(); g.fill();
              g.fillStyle = "#94a3b8";
              g.beginPath(); g.moveTo(sx, py); g.lineTo(sx + 3, py); g.lineTo(sx + 3, py + sh - 1); g.closePath(); g.fill();
            }
            if (hash % 5 === 0) {
              // Petit éclat de cristal cyan/indigo incrusté dans la roche
              const cxR = px + 6 + (hash % 18), cyR = py + 12 + (hash % 10);
              g.fillStyle = hash % 2 === 0 ? "rgba(125,211,252,0.72)" : "rgba(167,139,250,0.68)";
              g.fillRect(cxR, cyR, 3, 4);
              g.fillStyle = "#e0f2fe";
              g.fillRect(cxR, cyR, 2, 2);
            }
          } else if (!s2W) {
            // Rebord de plafond : corniche rocheuse éclairée en arête
            g.fillStyle = "rgba(116,154,198,0.34)"; g.fillRect(px, py + TILE - 3, TILE, 2);
            g.fillStyle = "rgba(5,10,20,0.52)"; g.fillRect(px, py, TILE, 5);
          }
          if (!nW) { g.fillStyle = "rgba(116,154,198,0.28)"; g.fillRect(px, py, TILE, 2); }
          if (!wW) { g.fillStyle = "rgba(125,211,252,0.22)"; g.fillRect(px, py, 2, TILE); }
          if (!eW) { g.fillStyle = "rgba(6,12,26,0.55)"; g.fillRect(px + TILE - 2, py, 2, TILE); }
        } else if (t === 1) {
          if (!(readyVillage && drawAtlas(g, "village.sanc_moss", px, py, TILE, TILE))) {
            g.fillStyle = "#173344"; g.fillRect(px, py, TILE, TILE);
          }
        } else {
          if (!(readyVillage && drawAtlas(g, "village.sanc_floor", px, py, TILE, TILE))) {
            g.fillStyle = "#182d46"; g.fillRect(px, py, TILE, TILE);
          }
        }
        // Ombres portées franches des parois de la grotte sur le sol adjacent
        if (t !== 2) {
          if (y > 0 && grid[y - 1][x] === 2) {
            g.fillStyle = "rgba(4,9,22,0.48)"; g.fillRect(px, py, TILE, 5);
            g.fillStyle = "rgba(4,9,22,0.24)"; g.fillRect(px, py + 5, TILE, 3);
          }
          if (y < H - 1 && grid[y + 1][x] === 2) {
            g.fillStyle = "rgba(4,9,22,0.34)"; g.fillRect(px, py + TILE - 5, TILE, 5);
          }
          if (x > 0 && grid[y][x - 1] === 2) {
            g.fillStyle = "rgba(4,9,22,0.42)"; g.fillRect(px, py, 6, TILE);
          }
          if (x < W - 1 && grid[y][x + 1] === 2) {
            g.fillStyle = "rgba(4,9,22,0.42)"; g.fillRect(px + TILE - 6, py, 6, TILE);
          }
        }
        // Bordure de pierre subtile entre dalles (t>=3) et sol sombre (t<3)
        if (t >= 3) {
          if (y > 0 && grid[y - 1][x] < 3) { g.fillStyle = "rgba(148,163,184,0.38)"; g.fillRect(px, py, TILE, 2); }
          if (y < H - 1 && grid[y + 1][x] < 3) { g.fillStyle = "rgba(15,23,42,0.55)"; g.fillRect(px, py + TILE - 2, TILE, 2); }
          if (x > 0 && grid[y][x - 1] < 3) { g.fillStyle = "rgba(148,163,184,0.34)"; g.fillRect(px, py, 2, TILE); }
          if (x < W - 1 && grid[y][x + 1] < 3) { g.fillStyle = "rgba(15,23,42,0.52)"; g.fillRect(px + TILE - 2, py, 2, TILE); }
        }
      }
    }

    // Gravure statique du Cercle des Épreuves au centre de l'Arène (x=10*TILE, y=9.8*TILE)
    const acx = 10 * TILE, acy = 9.75 * TILE;
    g.save();
    g.strokeStyle = "rgba(56,189,248,0.34)"; g.lineWidth = 2.5;
    g.beginPath(); g.arc(acx, acy, 92, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = "rgba(253,224,71,0.26)"; g.lineWidth = 1.5;
    g.beginPath(); g.arc(acx, acy, 76, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = "rgba(125,211,252,0.28)"; g.lineWidth = 1.5;
    g.beginPath(); g.arc(acx, acy, 44, 0, Math.PI * 2); g.stroke();
    // 8 rayons gravés en étoile cardinale
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8;
      g.beginPath();
      g.moveTo(acx + Math.cos(a) * 44, acy + Math.sin(a) * 44);
      g.lineTo(acx + Math.cos(a) * 92, acy + Math.sin(a) * 92);
      g.stroke();
    }
    g.restore();

    tileCache = c;
    tileCacheState = stateNow;
    return tileCache;
  }

  function resolveCharKey(charId, dir, moving, animMs) {
    const ta = getTA();
    if (!ta || typeof ta.getCharKey !== "function") return null;
    const d = (dir === "up" || dir === "left" || dir === "right") ? dir : "down";
    const seq = [1, 0, 1, 2];
    const frame = moving ? seq[Math.floor((animMs || 0) / 140) % 4] : 1;
    const k = ta.getCharKey(charId, d, frame);
    if (k && ta.has(k)) return k;
    const idle = ta.getCharKey(charId, d, 1);
    return (idle && ta.has(idle)) ? idle : null;
  }

  function drawHeroSprite(g, nowA) {
    const px = Math.round((player.x + 0.5) * TILE), py = Math.round((player.y + 0.5) * TILE);
    if (MR && typeof MR.drawShadow === "function") MR.drawShadow(g, px, py + 11, 9.5, 4, 0.38);
    const moving = Boolean(player.moving);
    const key = resolveCharKey("hero", player.dir || "down", moving, nowA);
    if (key) {
      const bob = moving && (Math.floor(nowA / 130) % 2 === 1) ? -1 : 0;
      if (drawAtlas(g, key, Math.round(px - 18), Math.round(py - 23 + bob), 36, 36)) return;
    }
    if (MR && typeof MR.drawTrainer === "function") {
      MR.drawTrainer(g, px, py, { coordMode: "center", tilePx: TILE, dir: player.dir || "down", moving, walkPhase: (player.step || 0) * Math.PI * 2 });
    }
  }

  function drawMasterNpc(g, nowA) {
    const px = Math.round((MASTER_NPC.x + 0.5) * TILE), py = Math.round((MASTER_NPC.y + 0.5) * TILE);
    const tSec = nowA * 0.001;
    if (nearArena && MR && typeof MR.drawAuraRing === "function") {
      MR.drawAuraRing(g, px, py + 10, 13, 5.5, "#fde047", 0.55 + 0.2 * Math.sin(tSec * 5.8), 2);
    }
    if (MR && typeof MR.drawShadow === "function") MR.drawShadow(g, px, py + 11, 9.5, 4, 0.38);
    const key = resolveCharKey(MASTER_NPC.id, MASTER_NPC.dir, false, nowA);
    if (key && drawAtlas(g, key, Math.round(px - 18), Math.round(py - 23), 36, 36)) {
      if (nearArena && !activeDialogue && MR && typeof MR.drawInteractBubble === "function") {
        MR.drawInteractBubble(g, px, py - 26, { kind: "chat", active: true, t: tSec });
      }
      return;
    }
    if (MR && typeof MR.drawNpc === "function") {
      MR.drawNpc(g, px, py, MASTER_NPC, {
        coordMode: "center", tilePx: TILE, t: tSec, walkPhase: 0,
        isNear: nearArena, isAdjacent: nearArena,
        bubbleKind: (nearArena && !activeDialogue) ? "chat" : null
      });
    }
  }

  function drawPillTag(g, text, cx, cy, borderCol, textCol) {
    g.save();
    g.font = "bold 9.5px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    const tw = Math.ceil(g.measureText(text).width) + 14;
    const bx = Math.round(cx - tw * 0.5), by = Math.round(cy - 8);
    g.fillStyle = "rgba(10,16,32,0.86)";
    g.fillRect(bx, by, tw, 16);
    g.strokeStyle = borderCol; g.lineWidth = 1.1; g.strokeRect(bx, by, tw, 16);
    g.fillStyle = textCol; g.fillText(text, cx, cy + 0.5);
    g.restore();
  }

  function draw(ctx, canvas, dt, anim) {
    if (!inside || !ctx) return;
    const vp = (MR && typeof MR.prepareCanvas === "function")
      ? MR.prepareCanvas(canvas, { logicalW: VIEW_W, logicalH: VIEW_H })
      : (ME && ME.Viewport ? ME.Viewport.setupCanvas(canvas, { logicalW: VIEW_W, logicalH: VIEW_H }) : null);
    const g = (vp && vp.ctx) || ctx;
    const curW = (vp && vp.logicalW) || VIEW_W;
    const curH = (vp && vp.logicalH) || VIEW_H;
    g.imageSmoothingEnabled = false;

    // Adapter la caméra et le champ de particules à la taille réelle mobile portrait
    const sizeChanged = camera.viewW !== curW || camera.viewH !== curH;
    camera.viewW = curW; camera.viewH = curH;
    if (sizeChanged && typeof camera.setBounds === "function") camera.setBounds(W, H, TILE);
    const targetX = (player.x + 0.5) * TILE, targetY = (player.y + 0.5) * TILE;
    if (!cameraReady || sizeChanged) {
      if (typeof camera.snapTo === "function") camera.snapTo(targetX, targetY);
      cameraReady = true;
    } else if (typeof camera.follow === "function") {
      camera.follow(targetX, targetY, dt, false);
    }

    if ((!ambientField || ambientW !== curW || ambientH !== curH) && MR && typeof MR.createAmbientField === "function") {
      ambientField = MR.createAmbientField({ preset: "tower", viewW: curW, viewH: curH, count: 22 });
      ambientW = curW; ambientH = curH;
    }

    g.fillStyle = "#070b16"; g.fillRect(0, 0, curW, curH);

    const off = (typeof camera.getRenderOffset === "function") ? camera.getRenderOffset() : { x: Math.round(camera.x || 0), y: Math.round(camera.y || 0) };
    const camX = off.x, camY = off.y;
    const ta = getTA(), nowA = anim || animTime, tSec = nowA * 0.001;
    const stFrame = Math.floor(nowA / 520) % 2, brFrame = Math.floor(nowA / 170) % 2;
    const cleared = getDojoClearedCount();
    const hasCave = Boolean(ta && ta.has("g6.cwall_f"));

    g.save();
    g.translate(-camX, -camY);

    const tc = ensureTileCache();
    if (tc) g.drawImage(tc, 0, 0);

    // Pulsation lumineuse mystique du Cercle des Épreuves au sol
    const acx = 10 * TILE, acy = 9.75 * TILE;
    const ringPulse = 0.16 + 0.12 * Math.sin(tSec * 2.6);
    g.save();
    g.strokeStyle = `rgba(56,189,248,${ringPulse.toFixed(2)})`;
    g.lineWidth = 3;
    g.beginPath(); g.arc(acx, acy, 76, 0, Math.PI * 2); g.stroke();
    g.fillStyle = `rgba(56,189,248,${(ringPulse * 0.35).toFixed(2)})`;
    g.beginPath(); g.arc(acx, acy, 26, 0, Math.PI * 2); g.fill();
    g.restore();

    // Cône de lumière du jour dorée entrant par la bouche de grotte Sud (lien visuel avec le Village)
    g.save();
    const dayGrad = g.createLinearGradient(10 * TILE, 17.8 * TILE, 10 * TILE, 14.0 * TILE);
    dayGrad.addColorStop(0, "rgba(255,245,200,0.40)");
    dayGrad.addColorStop(0.38, "rgba(253,224,71,0.16)");
    dayGrad.addColorStop(0.75, "rgba(253,238,175,0.06)");
    dayGrad.addColorStop(1, "rgba(253,238,175,0)");
    g.fillStyle = dayGrad;
    g.beginPath();
    g.moveTo(8.95 * TILE, 18 * TILE);
    g.lineTo(11.05 * TILE, 18 * TILE);
    g.lineTo(12.2 * TILE, 14.0 * TILE);
    g.lineTo(7.8 * TILE, 14.0 * TILE);
    g.closePath();
    g.fill();
    g.restore();

    // Seuil lumineux de sortie Sud vers le Village
    EXIT_TILES.forEach(([ex, ey]) => {
      g.fillStyle = nearExit ? "rgba(253,224,71,0.34)" : "rgba(253,224,71,0.18)";
      g.fillRect(ex * TILE + 2, ey * TILE + 2, TILE - 4, TILE - 4);
    });

    // Couche Y-triée (Autel, Porte des Archives, Colonnes, Braseros, Cristaux, Stèles, Rochers, Arbres, Maître Kenji, Héros)
    const items = [];

    // 1. Porte scellée des Archives au Nord (encadrée de contreforts rocheux taillés dans la falaise)
    items.push({
      y: 3 * TILE,
      draw: () => {
        const cx = 10 * TILE, baseY = 3 * TILE + 2;
        if (hasCave && ta.has("g6.cpillar_a")) {
          drawAtlas(g, "g6.cpillar_a", cx - 64, baseY - 56, 34, 58);
          drawAtlas(g, ta.has("g6.cpillar_b") ? "g6.cpillar_b" : "g6.cpillar_a", cx + 30, baseY - 56, 34, 58);
          g.fillStyle = "rgba(18,38,76,0.32)";
          g.fillRect(cx - 64, baseY - 56, 34, 58);
          g.fillRect(cx + 30, baseY - 56, 34, 58);
        }
        if (MR && typeof MR.drawShadow === "function") MR.drawShadow(g, cx, baseY - 2, 42, 7, 0.44);
        if (!(ta && ta.has("village.sanc_archives_gate") && drawAtlas(g, "village.sanc_archives_gate", cx - 44, baseY - 82, 88, 84))) {
          if (!(ta && ta.has("village.arch_north") && drawAtlas(g, "village.arch_north", cx - 44, baseY - 58, 88, 58))) {
            g.fillStyle = "#334155"; g.fillRect(cx - 38, baseY - 64, 76, 64);
          }
        }
        // Halo central + 9 gemmes de sceaux allumées selon le nombre de tournois validés
        const pulse = 0.50 + 0.35 * Math.sin(tSec * 3.2);
        g.save();
        g.fillStyle = cleared >= 9 ? `rgba(253,224,71,${pulse.toFixed(2)})` : `rgba(56,189,248,${pulse.toFixed(2)})`;
        g.beginPath(); g.arc(cx, baseY - 30, 9, 0, Math.PI * 2); g.fill();
        for (let s = 0; s < 9; s++) {
          const sx = cx - 24 + s * 6, sy = baseY - 66;
          g.fillStyle = s < cleared ? "#fde047" : "rgba(56,189,248,0.32)";
          g.fillRect(sx, sy, 3, 3);
        }
        g.restore();
        drawPillTag(g, "🏛️ Archives", cx, baseY - 88, "#38bdf8", "#e0f2fe");
      }
    });

    // 2. Autel des Épreuves (centre Nord de l'Arène en ruines)
    items.push({
      y: 7 * TILE,
      draw: () => {
        const cx = 10 * TILE, baseY = 7 * TILE + 2;
        if (MR && typeof MR.drawShadow === "function") MR.drawShadow(g, cx, baseY - 2, 34, 7, 0.42);
        if (!(ta && ta.has("village.sanc_altar") && drawAtlas(g, "village.sanc_altar", cx - 34, baseY - 64, 68, 66))) {
          g.fillStyle = "#334155"; g.fillRect(cx - 28, baseY - 48, 56, 48);
          g.fillStyle = "#38bdf8"; g.fillRect(cx - 8, baseY - 34, 16, 16);
        }
        // Gemme flottante palpitante au-dessus de l'Autel
        const floatY = Math.round(Math.sin(tSec * 3.4) * 2.5);
        g.save();
        g.fillStyle = "rgba(56,189,248,0.32)";
        g.beginPath(); g.arc(cx, baseY - 40 + floatY, 10, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#fde047";
        g.beginPath();
        g.moveTo(cx, baseY - 47 + floatY); g.lineTo(cx + 5, baseY - 40 + floatY);
        g.lineTo(cx, baseY - 33 + floatY); g.lineTo(cx - 5, baseY - 40 + floatY);
        g.closePath(); g.fill();
        g.restore();
        drawPillTag(g, "⚔️ Arène du Dojo", cx, baseY - 72, "#fde047", "#fffbeb");
      }
    });

    // 3. Tunnel de sortie rocheux & portique ancien au Sud (ouvert sur le jour du Village)
    items.push({
      y: 17.6 * TILE,
      draw: () => {
        const cx = 10 * TILE, baseY = 17.7 * TILE;
        // Jambages rocheux encadrant le couloir de sortie
        if (hasCave && ta.has("g6.cpillar_a")) {
          drawAtlas(g, "g6.cpillar_a", 8.1 * TILE - 10, baseY - 48, 36, 52);
          drawAtlas(g, ta.has("g6.cpillar_b") ? "g6.cpillar_b" : "g6.cpillar_a", 10.9 * TILE + 6, baseY - 48, 36, 52);
          g.fillStyle = "rgba(253,230,138,0.12)";
          g.fillRect(8.1 * TILE - 10, baseY - 48, 36, 52);
          g.fillRect(10.9 * TILE + 6, baseY - 48, 36, 52);
        }
        // Liseré de lumière dorée sur le seuil tout en bas
        g.fillStyle = "rgba(255,248,210,0.68)";
        g.fillRect(9 * TILE, 17.85 * TILE, 2 * TILE, 6);
        if (ta && ta.has("village.arch_north")) drawAtlas(g, "village.arch_north", cx - 44, baseY - 56, 88, 56);
      }
    });

    // 4. Colonnes antiques entières et brisées
    PILLARS_TALL.forEach(([pxT, pyT]) => items.push({
      y: (pyT + 0.92) * TILE,
      draw: () => {
        const px = pxT * TILE, py = pyT * TILE;
        if (MR && typeof MR.drawShadow === "function") MR.drawShadow(g, px + 16, py + 28, 12, 4.5, 0.36);
        if (!(ta && ta.has("village.sanc_pillar_tall") && drawAtlas(g, "village.sanc_pillar_tall", px + 2, py - 40, 28, 72))) {
          g.fillStyle = "#475569"; g.fillRect(px + 8, py - 24, 16, 52);
        }
      }
    }));
    PILLARS_BROKEN.forEach(([pxT, pyT]) => items.push({
      y: (pyT + 0.92) * TILE,
      draw: () => {
        const px = pxT * TILE, py = pyT * TILE;
        if (MR && typeof MR.drawShadow === "function") MR.drawShadow(g, px + 16, py + 28, 11, 4, 0.32);
        if (!(ta && ta.has("village.sanc_pillar_broken") && drawAtlas(g, "village.sanc_pillar_broken", px + 2, py - 18, 28, 50))) {
          g.fillStyle = "#475569"; g.fillRect(px + 8, py - 4, 16, 32);
        }
      }
    }));

    // 5. Braseros mystiques à flamme bleue
    BRAZIERS.forEach(([bx, by]) => items.push({
      y: (by + 0.9) * TILE,
      draw: () => {
        const px = bx * TILE, py = by * TILE;
        const k = brFrame === 0 ? "village.sanc_brazier_0" : "village.sanc_brazier_1";
        if (MR && typeof MR.drawShadow === "function") MR.drawShadow(g, px + 16, py + 28, 10, 4, 0.30);
        if (!(ta && ta.has(k) && drawAtlas(g, k, px + 4, py - 14, 24, 44))) {
          g.fillStyle = "#475569"; g.fillRect(px + 8, py + 14, 16, 14);
          g.fillStyle = "#38bdf8"; g.fillRect(px + 11, py + 7, 10, 8);
        }
      }
    }));

    // 6. Cristaux lumineux & stèles runiques
    CRYSTALS.forEach(([cxT, cyT], idx) => items.push({
      y: (cyT + 0.9) * TILE,
      draw: () => {
        const px = cxT * TILE, py = cyT * TILE;
        const bob = Math.round(Math.sin(tSec * 2.4 + idx) * 1.5);
        if (MR && typeof MR.drawShadow === "function") MR.drawShadow(g, px + 16, py + 28, 9, 3.8, 0.30);
        if (!(ta && ta.has("village.sanc_crystal") && drawAtlas(g, "village.sanc_crystal", px + 4, py - 16 + bob, 24, 46))) {
          g.fillStyle = "#38bdf8"; g.fillRect(px + 10, py - 4, 12, 30);
        }
      }
    }));
    STELES.forEach(([sx, sy]) => items.push({
      y: (sy + 0.9) * TILE,
      draw: () => {
        const px = sx * TILE, py = sy * TILE, k = stFrame === 0 ? "village.stele_0" : "village.stele_1";
        if (MR && typeof MR.drawShadow === "function") MR.drawShadow(g, px + 16, py + 28, 10, 4, 0.30);
        if (!(ta && ta.has(k) && drawAtlas(g, k, px + 1, py - 10, 30, 40))) {
          g.fillStyle = "#64748b"; g.fillRect(px + 10, py + 4, 12, 24);
        }
      }
    }));

    // 7. Rochers et stalagmites naturels de la caverne
    CAVE_ROCKS.forEach(([rx, ry], idx) => items.push({
      y: (ry + 0.88) * TILE,
      draw: () => {
        const px = rx * TILE, py = ry * TILE;
        const rk = "g6.crock_" + (idx % 4);
        if (MR && typeof MR.drawShadow === "function") MR.drawShadow(g, px + 16, py + 26, 11, 4, 0.34);
        if (hasCave && ta.has(rk) && drawAtlas(g, rk, px + 3, py + 4, 26, 26)) {
          g.fillStyle = "rgba(24,52,102,0.22)"; g.fillRect(px + 3, py + 4, 26, 26);
        } else {
          g.fillStyle = "#2b3e59"; g.fillRect(px + 6, py + 12, 20, 14);
          g.fillStyle = "#4b6487"; g.fillRect(px + 8, py + 10, 14, 7);
        }
      }
    }));
    CAVE_STALAGMITES.forEach(([sx, sy], idx) => items.push({
      y: (sy + 0.90) * TILE,
      draw: () => {
        const px = sx * TILE, py = sy * TILE, alt = idx % 2 === 1;
        if (MR && typeof MR.drawShadow === "function") MR.drawShadow(g, px + 16, py + 27, 10, 4, 0.36);
        // Stalagmite minérale multicouche en harmonie avec la roche ardoise
        g.save();
        g.fillStyle = "#1f2e47";
        g.beginPath();
        g.moveTo(px + 6, py + 28); g.lineTo(px + (alt ? 18 : 14), py + (alt ? 2 : 5));
        g.lineTo(px + 26, py + 28); g.closePath(); g.fill();
        g.fillStyle = "#3c5478";
        g.beginPath();
        g.moveTo(px + 7, py + 28); g.lineTo(px + (alt ? 18 : 14), py + (alt ? 2 : 5));
        g.lineTo(px + 16, py + 28); g.closePath(); g.fill();
        g.fillStyle = "#7dd3fc";
        g.fillRect(px + (alt ? 16 : 13), py + (alt ? 10 : 12), 2, 4);
        // Base latérale secondaire
        g.fillStyle = "#2b3e59";
        const bx = alt ? px + 5 : px + 19;
        g.beginPath();
        g.moveTo(bx, py + 28); g.lineTo(bx + 4, py + 15); g.lineTo(bx + 8, py + 28); g.closePath(); g.fill();
        g.restore();
      }
    }));

    // 8. Arbres enchantés intérieurs (préservés dans la grotte)
    TREES.forEach(([tx, ty], idx) => items.push({
      y: (ty + 0.95) * TILE,
      draw: () => {
        const px = tx * TILE, py = ty * TILE;
        const k = idx % 2 === 0 ? "village.sanc_tree_a" : "village.sanc_tree_b";
        if (MR && typeof MR.drawShadow === "function") MR.drawShadow(g, px + 16, py + 29, 14, 5, 0.32);
        if (!(ta && ta.has(k) && drawAtlas(g, k, px - 6, py - 28, 44, 62))) {
          g.fillStyle = "#1e3a5f"; g.fillRect(px + 4, py - 8, 24, 36);
        }
      }
    }));

    // 9. Maître Kenji & Héros
    items.push({ y: (MASTER_NPC.y + 0.5) * TILE + 10, draw: () => drawMasterNpc(g, nowA) });
    items.push({ y: (player.y + 0.5) * TILE + 10, draw: () => drawHeroSprite(g, nowA) });

    items.sort((a, b) => a.y - b.y);
    items.forEach(it => it.draw());

    // Fins faisceaux obliques de lumière naturelle tombant des failles du plafond (cénote)
    g.save();
    [[4.2 * TILE, 1.8 * TILE, 7.6 * TILE, 11.4 * TILE, 42, 74], [11.6 * TILE, 1.8 * TILE, 10.4 * TILE, 10.8 * TILE, 38, 68]].forEach(([x0, y0, x1, y1, w0, w1], bi) => {
      const shimmer = 0.065 + 0.018 * Math.sin(tSec * 1.1 + bi * 2.1);
      const sGrad = g.createLinearGradient(x0, y0, x1, y1);
      sGrad.addColorStop(0, `rgba(215,238,255,${shimmer.toFixed(3)})`);
      sGrad.addColorStop(0.55, `rgba(253,238,185,${(shimmer * 0.55).toFixed(3)})`);
      sGrad.addColorStop(1, "rgba(253,238,185,0)");
      g.fillStyle = sGrad;
      g.beginPath();
      g.moveTo(x0 - w0 * 0.5, y0); g.lineTo(x0 + w0 * 0.5, y0);
      g.lineTo(x1 + w1 * 0.5, y1); g.lineTo(x1 - w1 * 0.5, y1);
      g.closePath(); g.fill();
    });
    g.restore();

    if (nearArchives && !activeDialogue && MR && typeof MR.drawInteractBubble === "function") {
      MR.drawInteractBubble(g, 10 * TILE, 1.3 * TILE, { kind: "chat", t: tSec, active: true });
    }
    g.restore();

    // Passe de lumières dynamiques (braseros bleus, cristaux, autel doré, archives + lumière du jour entrée Sud)
    if (MR && typeof MR.drawLightsPass === "function") {
      const lights = BRAZIERS.map(([bx, by], idx) => ({
        x: (bx + 0.5) * TILE, y: (by + 0.25) * TILE, radius: 60,
        inner: "rgba(125,211,252,0.34)", mid: "rgba(56,189,248,0.14)",
        pulse: 0.08, freq: 5.0, phase: idx
      }));
      CRYSTALS.forEach(([cxT, cyT], idx) => lights.push({
        x: (cxT + 0.5) * TILE, y: (cyT + 0.35) * TILE, radius: 46,
        inner: "rgba(167,139,250,0.28)", mid: "rgba(56,189,248,0.10)",
        pulse: 0.06, freq: 3.2, phase: idx * 1.3
      }));
      lights.push({
        x: 10 * TILE, y: 6.2 * TILE, radius: 96,
        inner: "rgba(253,224,71,0.30)", mid: "rgba(56,189,248,0.14)",
        pulse: 0.07, freq: 2.8, phase: 0.5
      });
      lights.push({
        x: 10 * TILE, y: 2.1 * TILE, radius: 82,
        inner: cleared >= 9 ? "rgba(253,224,71,0.34)" : "rgba(56,189,248,0.30)",
        mid: "rgba(56,189,248,0.12)", pulse: 0.06, freq: 2.5, phase: 1.1
      });
      // Lueur chaude du jour entrant depuis la sortie vers le Village
      lights.push({
        x: 10 * TILE, y: 17.0 * TILE, radius: 115,
        inner: "rgba(255,244,195,0.42)", mid: "rgba(253,224,71,0.16)",
        pulse: 0.03, freq: 1.6, phase: 0.2
      });
      MR.drawLightsPass(g, lights, { camX, camY, t: tSec, viewW: curW, viewH: curH });
    }

    if (ambientField && typeof ambientField.draw === "function") ambientField.draw(g, tSec);
    if (MR && typeof MR.drawVignette === "function") {
      MR.drawVignette(g, curW, curH, { innerRatio: 0.48, midAlpha: 0.08, outerAlpha: 0.28, rgb: "6, 14, 34" });
    }
    // Étiquette de sortie nette au-dessus du halo lumineux doré
    drawPillTag(g, "▼ VILLAGE ▼", 10 * TILE - camX, 16.38 * TILE - camY, "#fde047", "#fffbeb");
    const isFs = Boolean(MR && typeof MR.isRpgFullscreenMode === "function" && MR.isRpgFullscreenMode());
    if (MR && typeof MR.drawZoneHeaderPlate === "function") {
      MR.drawZoneHeaderPlate(g, "⛩️ Grotte du Sanctuaire", { viewW: curW, maxWidth: 242, accent: "#38bdf8", noDigits: isFs });
    }
    const fa = getFadeAlpha();
    if (fa > 0.001 && MR && typeof MR.drawFadeOverlay === "function") MR.drawFadeOverlay(g, fa, curW, curH);
  }

  function drawTransitionOverlay(ctx, vw, vh) {
    const fa = getFadeAlpha();
    if (fa > 0.001 && MR && typeof MR.drawFadeOverlay === "function") MR.drawFadeOverlay(ctx, fa, vw || camera.viewW || VIEW_W, vh || camera.viewH || VIEW_H);
  }

  function moveAdjacentTo(targets, pendingKind) {
    const px = Math.round(player.x), py = Math.round(player.y);
    const valid = targets.filter(([ax, ay]) => walkable(ax, ay));
    valid.sort((a, b) => (Math.abs(a[0] - px) + Math.abs(a[1] - py)) - (Math.abs(b[0] - px) + Math.abs(b[1] - py)));
    if (valid.length > 0 && moveTo(valid[0][0], valid[0][1])) {
      pendingTarget = pendingKind;
      return true;
    }
    return false;
  }

  function onTapTile(tx, ty) {
    if (!inside || isTransitioning()) return;
    if (activeDialogue) closeDialogue();
    const px = Math.round(player.x), py = Math.round(player.y);

    // Toucher la Porte des Archives
    if (ARCHIVES_GATE.tiles.some(([ax, ay]) => ax === tx && ay === ty) || ARCHIVES_GATE.interactTiles.some(([ix, iy]) => ix === tx && iy === ty)) {
      if (isNearArchives(px, py)) { openArchivesDialogue(); return; }
      moveAdjacentTo(ARCHIVES_GATE.interactTiles, "archives");
      return;
    }
    // Toucher Maître Kenji
    if (tx === MASTER_NPC.x && ty === MASTER_NPC.y) {
      if (isNearArena(px, py)) { openMasterDialogue(); return; }
      moveAdjacentTo([[9, 7], [11, 7], [10, 8], [9, 8]], "master");
      return;
    }
    // Toucher l'Autel des Épreuves -> ouvrir directement les Tournois ou s'en approcher
    if (ALTAR_SPEC.tiles.some(([ax, ay]) => ax === tx && ay === ty)) {
      if (isNearArena(px, py)) { launchDojoTournaments(); return; }
      moveAdjacentTo([[9, 7], [8, 6], [11, 6], [9, 8], [10, 8]], "altar");
      return;
    }
    pendingTarget = null;
    moveTo(tx, ty);
  }

  function stepDir(dx, dy) {
    if (!inside || isTransitioning()) return;
    if (activeDialogue) closeDialogue();
    pendingTarget = null;
    moveTo(Math.round(player.x) + dx, Math.round(player.y) + dy);
  }

  function triggerAction() {
    if (!inside || isTransitioning()) return;
    if (activeDialogue) { closeDialogue(); return; }
    if (nearArena) { openMasterDialogue(); return; }
    if (nearArchives) { openArchivesDialogue(); return; }
    if (nearExit) exit();
  }

  function triggerNpcAction() {
    if (!inside || isTransitioning()) return;
    if (nearArena) openMasterDialogue();
    else if (nearArchives) openArchivesDialogue();
  }

  function triggerExitAction() {
    if (!inside || isTransitioning()) return;
    if (nearArena) launchDojoTournaments();
    else if (nearExit) exit();
  }

  function reset() {
    closeDialogue(); inside = false; host = null; cameraReady = false;
    nearExit = false; nearArena = false; nearArchives = false; pendingTarget = null;
    if (mover) mover.clearPath(); else player.path = [];
    player.moving = false;
    if (fadeCtrl && typeof fadeCtrl.reset === "function") fadeCtrl.reset();
  }

  return {
    W, H, TILE, VIEW_W, VIEW_H, DOJO_BUILDING,
    enter, exit,
    isActive: () => inside || isTransitioning(),
    isInside: () => inside,
    isTransitioning,
    isDialogueOpen: () => Boolean(activeDialogue),
    getCamera: () => camera,
    getPlayerWorldPos: () => ({ x: (player.x + 0.5) * TILE, y: (player.y + 0.5) * TILE }),
    update, draw, drawTransitionOverlay,
    onTapTile, stepDir, triggerAction, triggerNpcAction, triggerExitAction,
    closeDialogue, onDojoInteriorExit, onModalClosed, reset
  };
})();
