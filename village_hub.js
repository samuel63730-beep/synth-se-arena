/* ============================================================================
   PORT DES HORIZONS — CONTRÔLEUR DE LA ZONE HUB DES 8 BIOMES (V8.0-v79a)
   Remplace l'écran de sélection d'Aventure par une carte portuaire 2D explorable
   reliant les 8 biomes via 8 pontons thématiques avec ambiance d'approche.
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

  const W = 30, H = 28;
  const ENTRY_SPAWN = { x: 14, y: 2, dir: "down" };
  const EXIT_TILES = [[14, 1], [15, 1]];
  const NORTH_ARCH_TILES = [[14, 0], [15, 0]];
  const BEACON_TILES = [[14, 24], [15, 24]];

  const CAPTAIN_NPC = {
    id: "veteran",
    name: "Capitaine Balthazar",
    role: "Passeur des Horizons",
    icon: "⚓",
    x: 12, y: 3, dir: "right",
    tunic: "#1e3a8a", trim: "#fde047", skin: "#e0ac69", hair: "#cbd5e1", hat: "helm"
  };

  const LANTERNS = [
    [13, 2, "right"], [16, 2, "left"],
    [13, 9, "right"], [16, 9, "left"],
    [13, 14, "right"], [16, 14, "left"],
    [13, 19, "right"], [16, 19, "left"]
  ];

  // 8 pontons thématiques (4 Ouest, 4 Est), 2 tuiles de hauteur
  const DOCKS = [
    {
      id: "prairie", shortName: "Prairie", icon: "🌿", side: "west", rowY: 6,
      shore: { x0: 8, x1: 12, y0: 5, y1: 8 }, pier: { x0: 4, x1: 7, y0: 6, y1: 7 },
      triggers: [[4, 6], [4, 7]], boat: { x0: 2, x1: 3, y0: 6, y1: 7 },
      returnSpawn: { x: 8, y: 6, dir: "right" },
      atm: { tintRgb: "134,239,172", tintMax: 0.13, vigRgb: "20,83,45", vigMax: 0.28, accent: "#4ade80", particle: "breeze" }
    },
    {
      id: "foret", shortName: "Forêt", icon: "🌲", side: "east", rowY: 6,
      shore: { x0: 17, x1: 21, y0: 5, y1: 8 }, pier: { x0: 22, x1: 25, y0: 6, y1: 7 },
      triggers: [[25, 6], [25, 7]], boat: { x0: 26, x1: 27, y0: 6, y1: 7 },
      returnSpawn: { x: 21, y: 6, dir: "left" },
      atm: { tintRgb: "16,185,129", tintMax: 0.15, vigRgb: "6,78,59", vigMax: 0.34, accent: "#10b981", particle: "fireflies" }
    },
    {
      id: "marais", shortName: "Marais", icon: "🐸", side: "west", rowY: 11,
      shore: { x0: 8, x1: 12, y0: 10, y1: 13 }, pier: { x0: 4, x1: 7, y0: 11, y1: 12 },
      triggers: [[4, 11], [4, 12]], boat: { x0: 2, x1: 3, y0: 11, y1: 12 },
      returnSpawn: { x: 8, y: 11, dir: "right" },
      atm: { tintRgb: "101,163,13", tintMax: 0.18, vigRgb: "54,83,20", vigMax: 0.38, accent: "#84cc16", particle: "spores" }
    },
    {
      id: "desert", shortName: "Désert", icon: "🏜️", side: "east", rowY: 11,
      shore: { x0: 17, x1: 21, y0: 10, y1: 13 }, pier: { x0: 22, x1: 25, y0: 11, y1: 12 },
      triggers: [[25, 11], [25, 12]], boat: { x0: 26, x1: 27, y0: 11, y1: 12 },
      returnSpawn: { x: 21, y: 11, dir: "left" },
      atm: { tintRgb: "245,158,11", tintMax: 0.18, vigRgb: "120,53,15", vigMax: 0.34, accent: "#f59e0b", particle: "sand" }
    },
    {
      id: "volcan", shortName: "Volcan", icon: "🌋", side: "west", rowY: 16,
      shore: { x0: 8, x1: 12, y0: 15, y1: 18 }, pier: { x0: 4, x1: 7, y0: 16, y1: 17 },
      triggers: [[4, 16], [4, 17]], boat: { x0: 2, x1: 3, y0: 16, y1: 17 },
      returnSpawn: { x: 8, y: 16, dir: "right" },
      atm: { tintRgb: "220,38,38", tintMax: 0.24, vigRgb: "127,29,29", vigMax: 0.44, accent: "#fb923c", particle: "embers" }
    },
    {
      id: "glacier", shortName: "Glacier", icon: "❄️", side: "east", rowY: 16,
      shore: { x0: 17, x1: 21, y0: 15, y1: 18 }, pier: { x0: 22, x1: 25, y0: 16, y1: 17 },
      triggers: [[25, 16], [25, 17]], boat: { x0: 26, x1: 27, y0: 16, y1: 17 },
      returnSpawn: { x: 21, y: 16, dir: "left" },
      atm: { tintRgb: "56,189,248", tintMax: 0.20, vigRgb: "12,74,110", vigMax: 0.36, accent: "#38bdf8", particle: "snow" }
    },
    {
      id: "ruines", shortName: "Ruines", icon: "🏛️", side: "west", rowY: 21,
      shore: { x0: 8, x1: 12, y0: 20, y1: 23 }, pier: { x0: 4, x1: 7, y0: 21, y1: 22 },
      triggers: [[4, 21], [4, 22]], boat: { x0: 2, x1: 3, y0: 21, y1: 22 },
      returnSpawn: { x: 8, y: 21, dir: "right" },
      atm: { tintRgb: "168,85,247", tintMax: 0.20, vigRgb: "59,7,100", vigMax: 0.40, accent: "#c084fc", particle: "runes" }
    },
    {
      id: "sanctuaire", shortName: "Sanctuaire", icon: "✨", side: "east", rowY: 21,
      shore: { x0: 17, x1: 21, y0: 20, y1: 23 }, pier: { x0: 22, x1: 25, y0: 21, y1: 22 },
      triggers: [[25, 21], [25, 22]], boat: { x0: 26, x1: 27, y0: 21, y1: 22 },
      returnSpawn: { x: 21, y: 21, dir: "left" },
      atm: { tintRgb: "250,204,21", tintMax: 0.18, vigRgb: "113,63,18", vigMax: 0.32, accent: "#facc15", particle: "stars" }
    }
  ];

  let inside = false, host = null, animTime = 0, activeDialogue = null;
  let nearExit = false, nearCaptain = false, nearbyDock = null;
  let canAutoExit = false, canAutoEmbark = false, cooldownUntil = 0, lockToastUntil = 0;
  let pendingTarget = null, pendingDockId = null, cameraReady = false;
  let atmosphere = { dominantDock: null, dominantWeight: 0, tintRgb: "0,0,0", tintAlpha: 0, vignetteRgb: "6,18,38", vignetteAlpha: 0.24, accentHex: "#38bdf8", particleKind: "breeze" };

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

  function isLandTile(x, y) {
    if (x >= 13 && x <= 16 && y === 1) return true;
    if (x >= 8 && x <= 21 && y >= 2 && y <= 24) return true;
    return false;
  }

  function getDockAtShore(x, y) {
    for (const d of DOCKS) {
      if (x >= d.shore.x0 && x <= d.shore.x1 && y >= d.shore.y0 && y <= d.shore.y1) return d;
    }
    return null;
  }

  function getDockAtPier(x, y) {
    for (const d of DOCKS) {
      if (x >= d.pier.x0 && x <= d.pier.x1 && y >= d.pier.y0 && y <= d.pier.y1) return d;
    }
    return null;
  }

  function getDockAtBoat(x, y) {
    for (const d of DOCKS) {
      if (x >= d.boat.x0 && x <= d.boat.x1 && y >= d.boat.y0 && y <= d.boat.y1) return d;
    }
    return null;
  }

  function buildMap() {
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) blocked[y][x] = true;
    }
    // Péninsule & allée Nord
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        if (isLandTile(x, y)) blocked[y][x] = false;
      }
    }
    // 8 pontons marchables
    for (const d of DOCKS) {
      for (let y = d.pier.y0; y <= d.pier.y1; y++) {
        for (let x = d.pier.x0; x <= d.pier.x1; x++) blocked[y][x] = false;
      }
      // Décors d'encadrement strictement sur rowY - 1 et rowY + 2
      const isWest = d.side === "west";
      const xA = isWest ? 9 : 20;
      const xB = isWest ? 11 : 18;
      blocked[d.rowY - 1][xA] = true;
      blocked[d.rowY - 1][xB] = true;
      blocked[d.rowY + 2][xA] = true;
      blocked[d.rowY + 2][xB] = true;
    }
    // Lanternes, Fanal Sud, Capitaine Balthazar & arche Nord
    LANTERNS.forEach(([lx, ly]) => { blocked[ly][lx] = true; });
    BEACON_TILES.forEach(([bx, by]) => { blocked[by][bx] = true; });
    NORTH_ARCH_TILES.forEach(([nx, ny]) => { blocked[ny][nx] = true; });
    blocked[CAPTAIN_NPC.y][CAPTAIN_NPC.x] = true;

    // Garantir toujours libres : spawn, sortie Nord, returnSpawn et triggers de tous les pontons
    blocked[ENTRY_SPAWN.y][ENTRY_SPAWN.x] = false;
    EXIT_TILES.forEach(([ex, ey]) => { blocked[ey][ex] = false; });
    for (const d of DOCKS) {
      blocked[d.returnSpawn.y][d.returnSpawn.x] = false;
      d.triggers.forEach(([tx, ty]) => { blocked[ty][tx] = false; });
      for (let y = d.pier.y0; y <= d.pier.y1; y++) {
        for (let x = d.pier.x0; x <= d.pier.x1; x++) blocked[y][x] = false;
      }
      // Allée directe vers le ponton toujours libre
      const laneX0 = d.side === "west" ? 8 : 17;
      const laneX1 = d.side === "west" ? 12 : 21;
      for (let y = d.rowY; y <= d.rowY + 1; y++) {
        for (let x = laneX0; x <= laneX1; x++) blocked[y][x] = false;
      }
    }
    // Allée centrale Nord-Sud toujours libre (x=14..15, y=1..23)
    for (let y = 1; y <= 23; y++) {
      blocked[y][14] = false;
      blocked[y][15] = false;
    }
  }
  buildMap();

  function getZoneMeta(dockId) {
    if (typeof ADVENTURE_ZONES !== "undefined" && Array.isArray(ADVENTURE_ZONES)) {
      return ADVENTURE_ZONES.find(z => z && z.id === dockId) || null;
    }
    return null;
  }

  function getSafeDojo() {
    const raw = (typeof state !== "undefined" && state) ? state.dojoCleared : -1;
    if (typeof raw === "number" && Number.isFinite(raw)) return raw;
    if (raw !== null && raw !== undefined && raw !== "" && Number.isFinite(Number(raw))) return Number(raw);
    return -1;
  }

  function isDockUnlocked(dock) {
    const z = getZoneMeta(dock.id);
    if (!z) return dock.id === "prairie";
    return getSafeDojo() >= (Number.isFinite(Number(z.reqDojo)) ? Number(z.reqDojo) : -1);
  }

  function isDockBossCleared(dock) {
    return Boolean(typeof state !== "undefined" && state && Array.isArray(state.clearedZoneBosses) && state.clearedZoneBosses.includes(dock.id));
  }

  function getDockReqText(dock) {
    const z = getZoneMeta(dock.id);
    if (!z) return "Tournoi du Dojo requis";
    const reqIdx = Number(z.reqDojo);
    const tName = (typeof DOJO_TOURNAMENTS !== "undefined" && Array.isArray(DOJO_TOURNAMENTS) && DOJO_TOURNAMENTS[reqIdx])
      ? DOJO_TOURNAMENTS[reqIdx].name
      : `Dojo ${reqIdx + 1}`;
    return `Vaincre « ${tName} » au Dojo`;
  }

  function computeAtmosphere(px, py) {
    let bestDock = null;
    let bestW = 0;
    for (const d of DOCKS) {
      const cx = d.side === "west" ? 8.2 : 21.8;
      const cy = d.rowY + 0.5;
      const dist = Math.hypot(px - cx, py - cy);
      const t = Math.max(0, Math.min(1, (6.8 - dist) / (6.8 - 2.2)));
      const w = t * t * (3 - 2 * t);
      if (w > bestW) { bestW = w; bestDock = d; }
    }
    if (!bestDock || bestW <= 0.005) {
      return {
        dominantDock: null, dominantWeight: 0,
        tintRgb: "0,0,0", tintAlpha: 0,
        vignetteRgb: "6,18,38", vignetteAlpha: 0.24,
        accentHex: "#38bdf8", particleKind: "breeze"
      };
    }
    const a = bestDock.atm;
    return {
      dominantDock: bestDock,
      dominantWeight: bestW,
      tintRgb: a.tintRgb,
      tintAlpha: a.tintMax * bestW,
      vignetteRgb: a.vigRgb,
      vignetteAlpha: 0.22 + (a.vigMax - 0.22) * bestW,
      accentHex: a.accent,
      particleKind: a.particle
    };
  }

  function walkable(x, y) { return x >= 0 && y >= 0 && x < W && y < H && !blocked[y][x]; }
  function isExitTile(x, y) { return EXIT_TILES.some(([ex, ey]) => ex === x && ey === y); }
  function isNearExit(px, py) { return EXIT_TILES.some(([ex, ey]) => Math.abs(px - ex) + Math.abs(py - ey) <= 1); }
  function isNearCaptain(px, py) { return Math.abs(px - CAPTAIN_NPC.x) + Math.abs(py - CAPTAIN_NPC.y) <= 1; }

  function findTriggerDock(px, py) {
    for (const d of DOCKS) {
      if (d.triggers.some(([tx, ty]) => tx === px && ty === py)) return d;
    }
    return null;
  }

  function findNearbyDock(px, py) {
    const onPier = getDockAtPier(px, py);
    if (onPier) return onPier;
    for (const d of DOCKS) {
      if (Math.abs(px - d.returnSpawn.x) <= 1 && py >= d.rowY - 1 && py <= d.rowY + 2) return d;
    }
    return null;
  }

  function bfs(sx, sy, tx, ty) {
    if (!ME || typeof ME.findPathBFS !== "function") return [];
    const safe = (x, y) => {
      if (!walkable(x, y)) return false;
      if ((x === tx && y === ty) || (x === sx && y === sy)) return true;
      return !isExitTile(x, y) && !findTriggerDock(x, y);
    };
    const p = ME.findPathBFS(sx, sy, tx, ty, safe, { maxNodes: 900 });
    return (p.length > 0 || (sx === tx && sy === ty)) ? p : ME.findPathBFS(sx, sy, tx, ty, walkable, { maxNodes: 900 });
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
      : `<div style="background:#0f172a;color:#f8fafc;padding:10px;border-radius:10px;border:2px solid #38bdf8"><b>${escHtml(activeDialogue.name)}</b><p>${escHtml(activeDialogue.text)}</p>${activeDialogue.actionLabel ? `<button id="village2d-dialogue-action">${escHtml(activeDialogue.actionLabel)}</button>` : ""}<button id="village2d-dialogue-close">Fermer</button></div>`;
    const closeBtn = box.querySelector("#village2d-dialogue-close");
    if (closeBtn) closeBtn.addEventListener("click", closeDialogue);
    const actBtn = box.querySelector("#village2d-dialogue-action");
    if (actBtn) {
      actBtn.addEventListener("click", () => {
        closeDialogue();
        if (typeof openAdventureInventory === "function") openAdventureInventory();
      });
    }
  }

  function openCaptainDialogue() {
    const dx = Math.round(player.x) - CAPTAIN_NPC.x;
    const dy = Math.round(player.y) - CAPTAIN_NPC.y;
    if (Math.abs(dx) >= Math.abs(dy)) CAPTAIN_NPC.dir = dx >= 0 ? "right" : "left";
    else CAPTAIN_NPC.dir = dy >= 0 ? "down" : "up";
    if (mover) mover.clearPath(); else player.path = [];
    player.moving = false;
    const unlockedCount = DOCKS.filter(isDockUnlocked).length;
    activeDialogue = {
      id: CAPTAIN_NPC.id, name: CAPTAIN_NPC.name, role: CAPTAIN_NPC.role,
      icon: CAPTAIN_NPC.icon, tunic: CAPTAIN_NPC.tunic, trim: CAPTAIN_NPC.trim,
      text: `Bienvenue au Port des Horizons ! Huit pontons mènent aux huit régions du monde (${unlockedCount}/8 ouverts). Approche d'un quai pour sentir son atmosphère, puis avance au bout du ponton pour embarquer.`,
      actionLabel: "🎒 Inventaire"
    };
    if (typeof playSFX === "function") playSFX("click");
    renderDialogueUI();
  }

  function openDockInfoModal(dock) {
    if (!dock || typeof openModal !== "function") return;
    const z = getZoneMeta(dock.id);
    const unlocked = isDockUnlocked(dock);
    const cleared = isDockBossCleared(dock);
    const pool = (z && Array.isArray(z.pool)) ? z.pool : [];
    const disc = (typeof state !== "undefined" && state && Array.isArray(state.discovered))
      ? pool.filter(sp => state.discovered.includes(sp)).length
      : 0;
    const bossSp = (z && z.boss && typeof MONSTER_DB !== "undefined") ? MONSTER_DB[z.boss] : null;
    const lvTxt = (z && Array.isArray(z.lvRange)) ? `Niv. ${z.lvRange[0]}–${z.lvRange[1]}` : "";
    openModal(`
      <div class="text-left">
        <div class="flex items-center justify-between gap-2 mb-2">
          <h3 class="text-sm font-black text-amber-300">${dock.icon} ${escHtml(z ? z.name : dock.shortName)}${cleared ? " 👑" : ""}</h3>
          <button onclick="closeModal()" class="rpg-btn px-2 py-1 text-[10px]">Fermer</button>
        </div>
        <p class="text-xs text-slate-300 mb-2">${escHtml(z ? z.desc : "")}</p>
        <div class="bg-[#131924] rounded-lg border border-slate-700 p-2.5 text-[11px] space-y-1 mb-3">
          ${lvTxt ? `<div class="text-sky-300 font-bold">⚔️ ${lvTxt}</div>` : ""}
          <div class="text-emerald-300 font-bold">🐾 Découverts : ${disc}/${pool.length}</div>
          ${bossSp ? `<div class="text-amber-300 font-bold">👑 Boss : ${escHtml(bossSp.name)} ${cleared ? "(vaincu)" : ""}</div>` : ""}
        </div>
        ${unlocked
          ? `<button onclick="closeModal(); VillageHub.embark('${dock.id}')" class="rpg-btn rpg-btn-gold w-full py-2.5 text-xs font-black">⛵ Embarquer vers ${escHtml(dock.shortName)}</button>`
          : `<div class="p-2 rounded bg-rose-950/50 border border-rose-500/40 text-[11px] text-rose-300 font-bold text-center">🔒 ${escHtml(getDockReqText(dock))}</div>`}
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
      if (inside && nearCaptain && !activeDialogue) {
        npcBtn.style.display = "flex";
        npcBtn.innerHTML = `<span>💬 Parler : <b>${escHtml(CAPTAIN_NPC.name)}</b></span><span style="font-size:11px;opacity:.9">Port</span>`;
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
          ? `<span>⛵ Embarquer : <b>${escHtml(nearbyDock.shortName)}</b></span><span style="font-size:11px;opacity:.9">${nearbyDock.icon}</span>`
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

  function embark(dockOrId) {
    const dock = typeof dockOrId === "string" ? DOCKS.find(d => d.id === dockOrId) : dockOrId;
    if (!dock || !inside || isTransitioning()) return false;
    closeDialogue();
    if (!isDockUnlocked(dock)) {
      if (typeof showToast === "function") showToast(`🔒 ${dock.shortName} : ${getDockReqText(dock)}`);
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
    const targetId = dock.id;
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
    const ta = getTA();
    if (ta) {
      if (typeof ta.loadSheet === "function") {
        ta.loadSheet("village").then(r => { if (r && r.ok) inv(); });
        ta.loadSheet("characters").then(() => {});
      }
      if (typeof ta.loadFdrSheet === "function") {
        ta.loadFdrSheet("fd_desert").then(r => { if (r && r.ok) inv(); });
        ta.loadFdrSheet("fdr_caves").then(r => { if (r && r.ok) inv(); });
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
  }

  function applyEnterMidpoint(hostCallbacks, enterOpts) {
    host = hostCallbacks || null;
    const opts = (enterOpts && typeof enterOpts === "object") ? enterOpts : {};
    const retDock = opts.returnZoneId ? DOCKS.find(d => d.id === opts.returnZoneId) : null;
    const spawn = retDock ? retDock.returnSpawn : ENTRY_SPAWN;
    inside = true; activeDialogue = null; pendingTarget = null; pendingDockId = null;
    canAutoExit = false;
    canAutoEmbark = false;
    cooldownUntil = performance.now() + 700;
    snapPose(spawn.x, spawn.y, spawn.dir || "down");
    loadAllAtlases();
    if (typeof window !== "undefined" && typeof window.setMusicState === "function") {
      window.setMusicState("village");
    }
    if (typeof window !== "undefined" && window.PauseMenu && typeof window.PauseMenu.showZoneBanner === "function") {
      window.PauseMenu.showZoneBanner("Port des Horizons", "⚓");
    }
    updateProximity(performance.now());
    updateActionButtons();
  }

  function applyExitMidpoint() {
    const exitHost = host;
    inside = false; activeDialogue = null;
    nearExit = false; nearCaptain = false; nearbyDock = null;
    pendingTarget = null; pendingDockId = null;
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
    player.moving = false; pendingTarget = null; pendingDockId = null;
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
    const trigDock = findTriggerDock(px, py);
    if (!onExit) canAutoExit = true;
    if (!trigDock) canAutoEmbark = true;

    const nExit = isNearExit(px, py);
    const nCapt = isNearCaptain(px, py);
    const nDock = findNearbyDock(px, py);
    const changed = nExit !== nearExit || nCapt !== nearCaptain || (nDock ? nDock.id : "") !== (nearbyDock ? nearbyDock.id : "");
    nearExit = nExit; nearCaptain = nCapt; nearbyDock = nDock;
    if (changed) updateActionButtons();

    if (pendingTarget && !player.moving) {
      const t = pendingTarget, dId = pendingDockId;
      pendingTarget = null; pendingDockId = null;
      if (t === "captain" && nCapt) { openCaptainDialogue(); return; }
      if (t === "exit" && nExit) { exit(); return; }
      if (t === "dock_info" && dId) {
        const d = DOCKS.find(item => item.id === dId);
        if (d) { if (isDockUnlocked(d)) embark(d); else openDockInfoModal(d); return; }
      }
    }

    const nowMs = (typeof performance !== "undefined" && typeof performance.now === "function") ? performance.now() : ts;
    if (onExit && canAutoExit && !activeDialogue && !isTransitioning() && nowMs >= cooldownUntil) {
      if (!player.moving || Math.hypot(player.x - px, player.y - py) < 0.42) { exit(); return; }
    }
    if (trigDock && canAutoEmbark && !activeDialogue && !isTransitioning() && nowMs >= cooldownUntil) {
      if (!player.moving || Math.hypot(player.x - px, player.y - py) < 0.45) {
        if (isDockUnlocked(trigDock)) { embark(trigDock); return; }
        if (nowMs >= lockToastUntil) {
          lockToastUntil = nowMs + 1600;
          if (typeof showToast === "function") showToast(`🔒 ${trigDock.shortName} : ${getDockReqText(trigDock)}`);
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

  function onTapTile(tx, ty) {
    if (!inside || isTransitioning()) return;
    if (activeDialogue) closeDialogue();
    const px = Math.round(player.x), py = Math.round(player.y);

    // Sortie Nord -> Village
    if (isExitTile(tx, ty) || NORTH_ARCH_TILES.some(([ax, ay]) => ax === tx && ay === ty)) {
      if (isNearExit(px, py)) { exit(); return; }
      pendingTarget = "exit"; pendingDockId = null;
      moveTo(EXIT_TILES[0][0], EXIT_TILES[0][1]);
      return;
    }
    // Capitaine Balthazar
    if (tx === CAPTAIN_NPC.x && ty === CAPTAIN_NPC.y) {
      if (isNearCaptain(px, py)) { openCaptainDialogue(); return; }
      const adj = [[13, 3], [12, 2], [12, 4]].filter(([ax, ay]) => walkable(ax, ay));
      adj.sort((a, b) => (Math.abs(a[0] - px) + Math.abs(a[1] - py)) - (Math.abs(b[0] - px) + Math.abs(b[1] - py)));
      if (adj.length) { pendingTarget = "captain"; pendingDockId = null; moveTo(adj[0][0], adj[0][1]); }
      return;
    }
    // Ponton ou barque d'un biome
    const hitDock = getDockAtPier(tx, ty) || getDockAtBoat(tx, ty);
    if (hitDock) {
      const unlocked = isDockUnlocked(hitDock);
      const goal = unlocked ? hitDock.triggers[0] : [hitDock.returnSpawn.x, hitDock.returnSpawn.y];
      pendingTarget = "dock_info"; pendingDockId = hitDock.id;
      if (!moveTo(goal[0], goal[1]) && Math.abs(px - goal[0]) + Math.abs(py - goal[1]) <= 1) {
        pendingTarget = null; pendingDockId = null;
        if (unlocked) embark(hitDock); else openDockInfoModal(hitDock);
      }
      return;
    }
    pendingTarget = null; pendingDockId = null;
    moveTo(tx, ty);
  }

  function stepDir(dx, dy) {
    if (!inside || isTransitioning()) return;
    if (activeDialogue) closeDialogue();
    pendingTarget = null; pendingDockId = null;
    moveTo(Math.round(player.x) + dx, Math.round(player.y) + dy);
  }

  function triggerAction() {
    if (!inside || isTransitioning()) return;
    if (activeDialogue) { closeDialogue(); return; }
    if (nearCaptain) { openCaptainDialogue(); return; }
    if (nearbyDock) { embark(nearbyDock); return; }
    if (nearExit) exit();
  }

  function triggerNpcAction() {
    if (!inside || isTransitioning()) return;
    if (nearCaptain) openCaptainDialogue();
    else if (nearbyDock) openDockInfoModal(nearbyDock);
  }

  function triggerExitAction() {
    if (!inside || isTransitioning()) return;
    if (nearbyDock) embark(nearbyDock);
    else if (nearExit) exit();
  }

  function reset() {
    closeDialogue(); inside = false; host = null; cameraReady = false;
    nearExit = false; nearCaptain = false; nearbyDock = null;
    pendingTarget = null; pendingDockId = null;
    if (mover) mover.clearPath(); else player.path = [];
    player.moving = false;
    if (fadeCtrl && typeof fadeCtrl.reset === "function") fadeCtrl.reset();
  }

  if (typeof window !== "undefined") {
    window._VillageHubInternal = {
      W, H, TILE, VIEW_W, VIEW_H, DOCKS, CAPTAIN_NPC, EXIT_TILES, LANTERNS,
      player, camera,
      get inside() { return inside; },
      get animTime() { return animTime; },
      get cameraReady() { return cameraReady; },
      set cameraReady(v) { cameraReady = v; },
      get nearExit() { return nearExit; },
      get nearCaptain() { return nearCaptain; },
      get nearbyDock() { return nearbyDock; },
      get dialogueOpen() { return Boolean(activeDialogue); },
      get atmosphere() { return atmosphere; },
      isLandTile, getDockAtShore, getDockAtPier,
      isDockUnlocked, isDockBossCleared, getFadeAlpha
    };
  }

  return {
    W, H, TILE, VIEW_W, VIEW_H, DOCKS, ENTRY_SPAWN, EXIT_TILES,
    enter, exit, embark,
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
