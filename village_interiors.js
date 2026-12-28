/* ============================================================================
   VILLAGE CENTRAL 2D — Moteur d'Intérieurs & PNJ Métiers (Lot 3A-5 Atlas)
   Branché sur window.MapEngine (createMover/createFollower fluide 4,8 cases/s,
   findPathBFS, createCamera, Viewport) et window.MapRenderer (drawTrainer,
   drawCompanion, drawNpc, ombres, bulles/plaques 0 chiffre, fondus, pipeline).
   9 salles & 10 PNJ métiers.
   ============================================================================ */
window.VillageInteriors = (() => {
  "use strict";

  const ME = (typeof window !== "undefined" && window.MapEngine) ? window.MapEngine : null;
  const MR = (typeof window !== "undefined" && window.MapRenderer)
    ? window.MapRenderer
    : ((ME && typeof ME.getMapRenderer === "function") ? ME.getMapRenderer() : null);
  const MC = (ME && ME.CONSTANTS) ? ME.CONSTANTS : {};
  const TILE = MC.TILE_PX || 32;
  const VIEW_W = MC.VIEW_W || 448;
  const VIEW_H = MC.VIEW_H || 352;
  const FADE_MS = MC.FADE_MS || 180;
  const MOVE_SPEED = MC.MOVE_SPEED || 4.8;
  const PLAYER_RADIUS = MC.PLAYER_RADIUS || 0.30;
  const CORNER_SLIDE = MC.CORNER_SLIDE_ASSIST || 0.36;
  const FOLLOWER_DIST = MC.FOLLOWER_DISTANCE || 0.85;
  const FOLLOWER_SMOOTH = MC.FOLLOWER_SMOOTH || 12;

  // Codes tuiles intérieures (0 = sol, 1 = mur, 2 = comptoir, 3 = décor bloquant, 4 = tapis de sortie)
  const T_FLOOR = 0;
  const T_WALL = 1;
  const T_COUNTER = 2;
  const T_PROP = 3;
  const T_EXIT = 4;
  const T_STAIRS = 5;

  // Définitions modulaires des intérieurs (extensible Lot 8.0-4)
  // Définitions modulaires des intérieurs (chargées depuis village_interiors_data.js)
  const INTERIOR_DEFS = (typeof window !== "undefined" && window.VillageInteriorsData && window.VillageInteriorsData.INTERIOR_DEFS)
    ? window.VillageInteriorsData.INTERIOR_DEFS
    : {};

  let inside = false;
  let currentDef = null;
  let currentBuilding = null;
  let host = null;
  let grid = [];
  let npcs = [];
  let roomOffX = 32;
  let roomOffY = 16;

  const roomCamera = (ME && typeof ME.createCamera === "function")
    ? ME.createCamera({ viewW: VIEW_W, viewH: VIEW_H, mapTilesW: 12, mapTilesH: 10, tilePx: TILE, smooth: 22 })
    : null;
  const healParticles = (MR && typeof MR.createParticleSystem === "function")
    ? MR.createParticleSystem(48)
    : ((ME && ME.Renderer && typeof ME.Renderer.createParticleSystem === "function")
      ? ME.Renderer.createParticleSystem(48)
      : null);
  const fadeCtrl = (MR && typeof MR.createFadeController === "function")
    ? MR.createFadeController(FADE_MS * 2)
    : ((ME && ME.Renderer && typeof ME.Renderer.createFadeController === "function")
      ? ME.Renderer.createFadeController(FADE_MS * 2)
      : null);

  const mover = (ME && typeof ME.createMover === "function")
    ? ME.createMover({ x: 5, y: 8, dir: "up", speed: MOVE_SPEED, radius: PLAYER_RADIUS })
    : null;
  const player = mover
    ? mover.state
    : { x: 5, y: 8, dir: "up", step: 0, path: [], moving: false, vx: 0, vy: 0, tileX: 5, tileY: 8 };
  const follower = (ME && typeof ME.createFollower === "function")
    ? ME.createFollower({ x: 6, y: 8, dir: "up", distance: FOLLOWER_DIST, smooth: FOLLOWER_SMOOTH })
    : null;
  const companion = { x: 6, y: 8, fx: 6, fy: 8 };

  let nearbyNpc = null;
  let nearbyProp = null;
  let nearbyStair = null;
  let nearExit = false;
  let activeDialogue = null;
  let pendingTalkNpcId = null;
  let pendingInspectProp = null;
  let pendingStair = null;
  let exitTriggered = false;
  let stairTriggered = false;
  let canAutoExit = true;
  let canAutoStair = true;
  let queuedInputVec = null;
  let healFxTimer = 0;

  const dustParticles = [];

  function getVD() {
    return (typeof window !== "undefined" && window.VillageData) ? window.VillageData : {};
  }

  function escHtml(s) {
    if (host && typeof host.escHtml === "function") return host.escHtml(s);
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function drawAtlasSprite(g, key, dx, dy, dw, dh, opts) {
    if (MR && typeof MR.drawAtlasSprite === "function") return MR.drawAtlasSprite(g, key, dx, dy, dw, dh, opts);
    const atlas = (ME && ME.SpriteAtlas) || (typeof window !== "undefined" ? window.SpriteAtlas : null);
    if (!atlas || atlas.ready === false) return false;
    if (typeof atlas.drawTile === "function" && atlas.drawTile(g, key, dx, dy, dw, dh, opts)) return true;
    return typeof atlas.draw === "function" ? Boolean(atlas.draw(g, key, dx, dy, dw, dh, opts)) : false;
  }

  function drawShadow(g, cx, cy, rx, ry, alpha = 0.36) {
    if (MR && typeof MR.drawShadow === "function") { MR.drawShadow(g, cx, cy, rx, ry, alpha); return; }
    if (ME && ME.Renderer) ME.Renderer.drawShadow(g, cx, cy, rx, ry, alpha);
  }

  function fr(g, x, y, w, h, fill) {
    if (MR && typeof MR.fr === "function") { MR.fr(g, x, y, w, h, fill); return; }
    g.fillStyle = fill;
    g.fillRect(x, y, w, h);
  }

  function initDustParticles() {
    if (dustParticles.length) return;
    for (let i = 0; i < 10; i++) {
      dustParticles.push({
        x: Math.random() * VIEW_W,
        y: Math.random() * VIEW_H,
        vx: (Math.random() - 0.5) * 6,
        vy: -2 - Math.random() * 4,
        size: 1.2 + Math.random() * 1.2,
        phase: Math.random() * Math.PI * 2,
        freq: 1.4 + Math.random() * 1.8
      });
    }
  }

  function spawnHealBurst() {
    healFxTimer = 0.85;
    if (!healParticles) return;
    healParticles.clear();
    [
      { cx: roomOffX + (player.x + 0.5) * TILE, cy: roomOffY + (player.y + 0.5) * TILE },
      { cx: roomOffX + 5.5 * TILE, cy: roomOffY + 2.5 * TILE }
    ].forEach(t => {
      for (let i = 0; i < 8; i++) {
        const ang = (Math.PI * 2 * i) / 8 + Math.random() * 0.4;
        const spd = 18 + Math.random() * 24;
        healParticles.spawn({
          x: t.cx + (Math.random() - 0.5) * 10,
          y: t.cy + (Math.random() - 0.5) * 8,
          vx: Math.cos(ang) * spd * 0.6,
          vy: -14 - Math.random() * 22,
          life: 0.75 + Math.random() * 0.25,
          maxLife: 1.0,
          color: i % 2 === 0 ? "#4ade80" : "#fef08a",
          size: (2.2 + Math.random() * 1.6) * 2,
          alpha: 1,
          shape: "circle"
        });
      }
    });
  }

  /* ==========================================================================
     CONSTRUCTION DE LA GRILLE, COLLISIONS & BFS INTÉRIEUR
     ========================================================================== */
  function buildRoom(def, spawnOverride) {
    const w = def.w, h = def.h;
    if (roomCamera) {
      roomCamera.setBounds(w, h, TILE).snapTo(w * TILE * 0.5, h * TILE * 0.5);
      const off = roomCamera.getRenderOffset();
      roomOffX = -off.x; roomOffY = -off.y;
    }

    grid = Array.from({ length: h }, (_, y) =>
      Array.from({ length: w }, (_, x) => (y <= 1 || y === h - 1 || x === 0 || x === w - 1) ? T_WALL : T_FLOOR)
    );
    (def.extraWalls || []).forEach(([wx, wy]) => {
      if (wy >= 0 && wy < h && wx >= 0 && wx < w) grid[wy][wx] = T_WALL;
    });
    (def.exitTiles || []).forEach(([ex, ey]) => {
      if (ey >= 0 && ey < h && ex >= 0 && ex < w) grid[ey][ex] = T_EXIT;
    });
    (def.counters || []).forEach(([cx, cy]) => {
      if (cy >= 0 && cy < h && cx >= 0 && cx < w) grid[cy][cx] = T_COUNTER;
    });
    (def.props || []).forEach(p => {
      if (p.walkable) return;
      for (let dy = 0; dy < (p.h || 1); dy++) {
        for (let dx = 0; dx < (p.w || 1); dx++) {
          const px = p.x + dx, py = p.y + dy;
          if (py >= 0 && py < h && px >= 0 && px < w) grid[py][px] = T_PROP;
        }
      }
    });
    (def.stairs || []).forEach(st => {
      if (st.y >= 0 && st.y < h && st.x >= 0 && st.x < w) grid[st.y][st.x] = T_STAIRS;
    });

    npcs = (def.npcs || []).map(n => ({ ...n, fx: n.x, fy: n.y }));
    const sp = spawnOverride || def.spawn || { x: Math.floor(w / 2), y: h - 2, dir: "up" };
    const spawnDir = sp.dir || "up";
    if (mover) {
      mover.setPosition(sp.x, sp.y, spawnDir);
      mover.state.step = 0;
    } else {
      player.x = sp.x;
      player.y = sp.y;
      player.dir = spawnDir;
      player.step = 0;
      player.path = [];
      player.moving = false;
    }

    const cSp = def.companionSpawn || sp;
    if (follower) {
      follower.snapTo(cSp.x, cSp.y, spawnDir);
      companion.fx = follower.state.x;
      companion.fy = follower.state.y;
    } else {
      companion.fx = cSp.x;
      companion.fy = cSp.y;
    }
    companion.x = cSp.x;
    companion.y = cSp.y;

    nearbyNpc = null;
    nearbyProp = null;
    nearbyStair = null;
    nearExit = false;
    activeDialogue = null;
    pendingTalkNpcId = null;
    pendingInspectProp = null;
    pendingStair = null;
    exitTriggered = false;
    stairTriggered = false;
    canAutoExit = !isOnExitMat(Math.round(player.x), Math.round(player.y));
    canAutoStair = !getStairAt(Math.round(player.x), Math.round(player.y));
    queuedInputVec = null;
    healFxTimer = 0;
    if (healParticles) healParticles.clear();
    initDustParticles();
  }

  function inBounds(x, y) { return Boolean(currentDef && x >= 0 && y >= 0 && x < currentDef.w && y < currentDef.h); }
  function tileAt(x, y) { return inBounds(x, y) ? grid[y][x] : T_WALL; }
  function getNpcAt(x, y) { return npcs.find(n => n.x === x && n.y === y) || null; }
  function isWalkable(x, y) {
    if (!inBounds(x, y)) return false;
    const t = grid[y][x];
    return (t === T_FLOOR || t === T_EXIT || t === T_STAIRS) && !getNpcAt(x, y);
  }

  function getStairAt(x, y) {
    if (!currentDef || !Array.isArray(currentDef.stairs)) return null;
    return currentDef.stairs.find(s => s.x === x && s.y === y) || null;
  }

  function getNearbyStair(px, py) {
    if (!currentDef || !Array.isArray(currentDef.stairs)) return null;
    return currentDef.stairs.find(s => Math.abs(px - s.x) + Math.abs(py - s.y) <= 1) || null;
  }

  function getInspectablePropAt(tx, ty) {
    if (!currentDef || !Array.isArray(currentDef.props)) return null;
    return currentDef.props.find(p => p.inspect && tx >= p.x && tx < p.x + (p.w || 1) && ty >= p.y && ty < p.y + (p.h || 1)) || null;
  }

  function isAdjacentToProp(px, py, prop) {
    if (!prop) return false;
    const pw = prop.w || 1, ph = prop.h || 1;
    for (let dy = 0; dy < ph; dy++) {
      for (let dx = 0; dx < pw; dx++) {
        if (Math.abs(px - (prop.x + dx)) + Math.abs(py - (prop.y + dy)) === 1) return true;
      }
    }
    return false;
  }

  function getInteractableProp(px, py) {
    if (!currentDef || !Array.isArray(currentDef.props)) return null;
    const fdx = player.dir === "right" ? 1 : (player.dir === "left" ? -1 : 0);
    const fdy = player.dir === "down" ? 1 : (player.dir === "up" ? -1 : 0);
    const faced = getInspectablePropAt(px + fdx, py + fdy);
    if (faced) return faced;
    return currentDef.props.find(p => p.inspect && isAdjacentToProp(px, py, p)) || null;
  }

  function getPropInteractTiles(prop) {
    if (!prop) return [];
    const seen = new Set(), out = [];
    const pw = prop.w || 1, ph = prop.h || 1;
    const dirs = [[0, 1], [0, -1], [-1, 0], [1, 0]];
    for (let dy = 0; dy < ph; dy++) {
      for (let dx = 0; dx < pw; dx++) {
        const bx = prop.x + dx, by = prop.y + dy;
        for (let i = 0; i < dirs.length; i++) {
          const tx = bx + dirs[i][0], ty = by + dirs[i][1];
          const k = tx + "," + ty;
          if (!seen.has(k) && isWalkable(tx, ty)) { seen.add(k); out.push([tx, ty]); }
        }
      }
    }
    return out;
  }

  function bfs(sx, sy, tx, ty) {
    if (ME && typeof ME.findPathBFS === "function") {
      return ME.findPathBFS(sx, sy, tx, ty, isWalkable, { maxNodes: 300 });
    }
    return [];
  }

  function moveTo(tx, ty) {
    tx = Math.floor(tx);
    ty = Math.floor(ty);
    if (!isWalkable(tx, ty)) return false;
    const sx = Math.round(player.x), sy = Math.round(player.y);
    if (sx === tx && sy === ty) return false;
    const path = bfs(sx, sy, tx, ty);
    if (mover) mover.setPath(path);
    else player.path = path;
    player.moving = path.length > 0;
    return path.length > 0;
  }

  // Interaction PNJ directe (distance 1) OU à travers un comptoir (distance 2 séparée par T_COUNTER)
  function canInteractWithNpc(px, py, npc) {
    if (!npc) return false;
    const dx = npc.x - px, dy = npc.y - py, manh = Math.abs(dx) + Math.abs(dy);
    if (manh === 1) return true;
    if (manh === 2 && (dx === 0 || dy === 0)) {
      return tileAt(px + dx / 2, py + dy / 2) === T_COUNTER;
    }
    return false;
  }

  function getInteractableNpc(px, py) {
    return npcs.find(n => canInteractWithNpc(px, py, n)) || null;
  }

  function getNpcInteractTiles(npc) {
    return [
      [npc.x, npc.y + 1], [npc.x, npc.y - 1], [npc.x - 1, npc.y], [npc.x + 1, npc.y],
      [npc.x, npc.y + 2], [npc.x, npc.y - 2], [npc.x - 2, npc.y], [npc.x + 2, npc.y]
    ].filter(([tx, ty]) => isWalkable(tx, ty) && canInteractWithNpc(tx, ty, npc));
  }

  function getNpcByCounterTap(tx, ty) {
    if (tileAt(tx, ty) !== T_COUNTER) return null;
    for (let i = 0; i < npcs.length; i++) {
      const n = npcs[i];
      if (n.counterZone && tx >= n.counterZone.x0 && tx <= n.counterZone.x1 && ty >= n.counterZone.y0 && ty <= n.counterZone.y1) return n;
      if (Math.abs(tx - n.x) + Math.abs(ty - n.y) === 1) return n;
    }
    return null;
  }

  function isOnExitMat(px, py) { return tileAt(px, py) === T_EXIT; }
  function isAdjacentToExitMat(px, py) {
    return Boolean(currentDef && (currentDef.exitTiles || []).some(([ex, ey]) => Math.abs(px - ex) + Math.abs(py - ey) <= 1));
  }

  /* ==========================================================================
     DIALOGUES & SERVICES MÉTIERS (INFIRMERIE & BOUTIQUE)
     ========================================================================== */
  function partyNeedsCareSafe() {
    if (host && typeof host.isInfirmaryAlert === "function") return Boolean(host.isInfirmaryAlert());
    if (typeof partyNeedsCare === "function") return Boolean(partyNeedsCare());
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

  function getPartyHealthSummary() {
    const party = (typeof state !== "undefined" && state && Array.isArray(state.party)) ? state.party : [];
    let wounded = 0, injured = 0;
    for (let i = 0; i < party.length; i++) {
      const m = party[i];
      if ((m.injuredBattles || 0) > 0) injured++;
      if (typeof computeStats === "function") {
        const st = computeStats(m);
        if (m.hp < st.maxHp || m.mp < st.maxMp) wounded++;
      }
    }
    return { total: party.length, wounded, injured };
  }

  function getShopAvailableCount() {
    if (typeof SHOP_ITEMS !== "object" || !SHOP_ITEMS) return 0;
    return Object.values(SHOP_ITEMS).filter(it => it && !it.legacyOnly && !it.dojoExclusive).length;
  }

  function buildInteriorDialogue(npc, customMessage) {
    const gold = (typeof state !== "undefined" && state && Number.isFinite(state.gold)) ? state.gold : 0;

    if (npc.service === "infirmary") {
      const needsCare = partyNeedsCareSafe();
      const infCost = typeof getInfirmaryCost === "function" ? getInfirmaryCost() : 0;
      const summary = getPartyHealthSummary();
      const debuff = (typeof state !== "undefined" && state && state.recoveryDebuffBattles) || 0;

      if (customMessage) {
        return {
          npc,
          text: customMessage,
          statusLine: `Équipe : ${summary.total}/${summary.total} en pleine forme · 💰 ${gold} Or`,
          primaryAction: null,
          secondaryAction: { id: "infirmary_details", label: "📋 Détails équipe" }
        };
      }
      if (needsCare) {
        const canAfford = gold >= infCost;
        const costText = infCost > 0 ? `${infCost} Or` : "Gratuit";
        const detail = summary.injured > 0
          ? `${summary.injured} monstre(s) blessé(s) et des PV/PM à restaurer.`
          : (debuff > 0 ? `Fatigue de récupération active (${debuff} combat(s)).` : "Tes monstres ont besoin de reprendre des forces.");
        return {
          npc,
          text: canAfford
            ? `Bienvenue à l'Infirmerie ! ${detail} Je peux soigner toute ton équipe sur-le-champ pour ${costText}.`
            : `Bienvenue à l'Infirmerie ! ${detail} Les soins complets coûtent ${costText} (tu as ${gold} Or), mais je peux te proposer des soins d'urgence gratuits.`,
          statusLine: `Soins complets : ${costText} · Ta bourse : ${gold} Or`,
          primaryAction: canAfford
            ? { id: "infirmary_heal", label: `💚 Soigner l'équipe (${costText})` }
            : { id: "infirmary_emergency", label: "🩹 Soins d'urgence (Gratuit)" },
          secondaryAction: { id: "infirmary_details", label: "📋 Détails" }
        };
      }
      return {
        npc,
        text: "Bonjour Dresseur ! Toute ton équipe est en parfaite santé. Repose-toi ici dès que l'aventure te mettra à l'épreuve.",
        statusLine: `Équipe : ${summary.total}/${summary.total} en pleine forme · 💰 ${gold} Or`,
        primaryAction: null,
        secondaryAction: { id: "infirmary_details", label: "📋 Voir l'Infirmerie" }
      };
    }

    if (npc.service === "shop") {
      const stockCount = getShopAvailableCount();
      return {
        npc,
        text: gold >= 400
          ? `Bienvenue dans ma Boutique ! Tu as ${gold} Or en bourse : c'est le moment idéal pour faire le plein de potions, sceaux et équipements (${stockCount} articles en rayon).`
          : `Bienvenue dans ma Boutique ! J'ai ${stockCount} articles triés sur le volet pour préparer ta prochaine expédition. Que souhaites-tu regarder ?`,
        statusLine: `💰 Bourse : ${gold} Or · 📦 ${stockCount} articles disponibles`,
        primaryAction: { id: "shop_open", label: "🛒 Ouvrir la Boutique" },
        secondaryAction: null
      };
    }

    const hasState = typeof state !== "undefined" && !!state;

    if (npc.service === "enclosure") {
      const partyCount = (hasState && Array.isArray(state.party)) ? state.party.length : 0;
      const resCount = (hasState && Array.isArray(state.reserve)) ? state.reserve.length : 0;
      const maxRes = 30;
      const freeSlots = Math.max(0, maxRes - resCount);
      const statusMsg = resCount >= maxRes
        ? "L'enclos est complet (30/30) ! Pense à fusionner ou relâcher un monstre avant un nouveau dressage."
        : `Il reste ${freeSlots} place(s) libre(s) dans l'enclos pour accueillir tes futures recrues.`;
      return {
        npc,
        text: `Bienvenue à l'Enclos à Monstres ! Depuis la borne PC, tu peux transférer tes compagnons entre l'équipe (${partyCount}/3) et la Réserve (${resCount}/${maxRes}), trier ou relâcher. ${statusMsg}`,
        statusLine: `🐾 Équipe : ${partyCount}/3 · 📦 Réserve PC : ${resCount}/${maxRes}`,
        primaryAction: { id: "enclosure_open", label: "🐾 Ouvrir Équipe & Réserve PC" },
        secondaryAction: null
      };
    }

    if (npc.service === "synthesis") {
      const totalMons = (hasState && Array.isArray(state.party) ? state.party.length : 0) +
        (hasState && Array.isArray(state.reserve) ? state.reserve.length : 0);
      const hintCount = (hasState && Array.isArray(state.recipeHints)) ? state.recipeHints.length : 0;
      const resCount = (hasState && Array.isArray(state.reserve)) ? state.reserve.length : 0;
      return {
        npc,
        text: `L'Autel Runique résonne ! Ici, toute synthèse est garantie à 100 % avec héritage des arbres de compétences (50 % de chaque parent) et hérédité Shiny. Tu as ${hintCount} indice(s) de recettes gravé(s) dans le Grimoire.`,
        statusLine: `🔮 Monstres : ${totalMons} (Réserve ${resCount}/30) · 📖 Indices : ${hintCount}`,
        primaryAction: { id: "synthesis_open", label: "🔮 Ouvrir Synthèse & Grimoire" },
        secondaryAction: null
      };
    }

    if (npc.service === "forge") {
      const fgLv = (hasState && state.hq && state.hq.forge) || 1;
      const shards = (hasState && state.relics && state.relics.forge_shard) || 0;
      const cores = (hasState && state.relics && state.relics.forge_core) || 0;
      return {
        npc,
        text: `Le foyer brûle à bonne température ! Ma Forge est au Niveau ${fgLv}/10 (renforcement jusqu'à +${fgLv}). Apporte tes Éclats et Noyaux de Forge pour alléger le coût en Or de tes armes et armures.`,
        statusLine: `⚒️ Forge Nv.${fgLv}/10 · 🔩 ${shards} Éclats · 💠 ${cores} Noyaux · 💰 ${gold} Or`,
        primaryAction: { id: "forge_open", label: "⚒️ Ouvrir la Forge" },
        secondaryAction: { id: "training_open", label: "⛺ Camp d'Entraîn." }
      };
    }

    if (npc.service === "training") {
      const trLv = (hasState && state.hq && state.hq.training) || 1;
      const trSlots = (typeof HQ_BUILDINGS !== "undefined" && HQ_BUILDINGS.training && HQ_BUILDINGS.training.slotsByLevel[trLv]) || 1;
      const trXpPct = (typeof HQ_BUILDINGS !== "undefined" && HQ_BUILDINGS.training && HQ_BUILDINGS.training.xpPctByLevel[trLv]) || 10;
      const assigned = (hasState && state.hq && Array.isArray(state.hq.trainingSlots)) ? state.hq.trainingSlots.length : 0;
      return {
        npc,
        text: `En garde, dresseur ! Le Camp d'Entraînement (Nv.${trLv}/10) partage ${trXpPct} % de ton XP de combat aux monstres de la Réserve assignés ici. Actuellement ${assigned}/${trSlots} slot(s) occupé(s).`,
        statusLine: `⛺ Camp Nv.${trLv}/10 · Slots : ${assigned}/${trSlots} · ${trXpPct}% XP partagée`,
        primaryAction: { id: "training_open", label: "⛺ Gérer le Camp d'Entraînement" },
        secondaryAction: currentDef && currentDef.id === "forge" ? { id: "forge_open", label: "⚒️ Forge" } : null
      };
    }

    if (npc.service === "hq") {
      const h = (hasState && state.hq) || {};
      const lvs = `Entraîn. ${h.training || 1} · Forge ${h.forge || 1} · Hutte ${h.slimeHut || 1} · Coffre ${h.vault || 1}`;
      return {
        npc,
        text: `Bienvenue à la Mairie ! Je supervise l'extension des 4 infrastructures du Camp : Camp d'Entraînement, Forge, Hutte Gluante et Coffre-Fort. Souhaites-tu consulter les plans d'amélioration ?`,
        statusLine: `🏛️ ${lvs} · 💰 ${gold} Or`,
        primaryAction: { id: "hq_open", label: "🏛️ Améliorer le QG" },
        secondaryAction: null
      };
    }

    if (npc.service === "dojo") {
      let cleared = 0;
      if (hasState && state.dojoCleared != null) {
        if (Array.isArray(state.dojoCleared)) cleared = state.dojoCleared.length;
        else if (typeof state.dojoCleared === "object") cleared = Object.values(state.dojoCleared).filter(Boolean).length;
        else cleared = Number(state.dojoCleared) || 0;
      }
      const totalDojo = (typeof DOJO_TOURNAMENTS !== "undefined" && Array.isArray(DOJO_TOURNAMENTS)) ? DOJO_TOURNAMENTS.length : 9;
      return {
        npc,
        text: cleared >= totalDojo
          ? `Tu as triomphé des ${totalDojo} tournois du Dojo ! Le tatami reste ouvert si tu veux affiner ta maîtrise de la Tension et des combos élémentaires.`
          : `Bienvenue sur le tatami ! ${cleared}/${totalDojo} tournois ont été remportés. Chaque victoire octroie des Points de Maîtrise (PMa) permanents pour tes Talents.`,
        statusLine: `⚔️ Tournois validés : ${cleared}/${totalDojo}`,
        primaryAction: { id: "dojo_open", label: "⚔️ Ouvrir le Dojo & Tournois" },
        secondaryAction: null
      };
    }

    if (npc.service === "tower") {
      const best = (hasState && state.towerBestFloor) || 0;
      const awShards = (hasState && Number(state.awakeningShards)) || 0;
      return {
        npc,
        text: `Le Portail Astral t'attend. Dans la Tour d'Éveil, chaque étage met ta stratégie à l'épreuve en « Stop ou Encore » : extrais-toi aux paliers ×5 ou défie les étages 25+ pour les Joyaux Prisme-Arc !`,
        statusLine: `🗼 Record : Étage ${best} · ✨ Éclats d'Éveil : ${awShards}`,
        primaryAction: { id: "tower_open", label: "🗼 Préparer l'Ascension" },
        secondaryAction: null
      };
    }

    return { npc, text: npc.dialogue || "Bienvenue à l'intérieur !", statusLine: npc.statusLine || "", primaryAction: null, secondaryAction: null };
  }

  function faceEntities(npc) {
    const dx = npc.x - Math.round(player.x), dy = npc.y - Math.round(player.y);
    if (Math.abs(dx) >= Math.abs(dy)) {
      player.dir = dx >= 0 ? "right" : "left";
      npc.dir = dx >= 0 ? "left" : "right";
    } else {
      player.dir = dy >= 0 ? "down" : "up";
      npc.dir = dy >= 0 ? "up" : "down";
    }
  }

  function openNpcDialogue(npc, customMessage = null) {
    if (!npc) return;
    if (mover) mover.clearPath(); else player.path = [];
    player.moving = false;
    pendingTalkNpcId = null;
    pendingInspectProp = null;
    pendingStair = null;
    faceEntities(npc);
    if (typeof playSFX === "function") playSFX("click");
    activeDialogue = buildInteriorDialogue(npc, customMessage);
    renderDialogueBox();
  }

  function openPropDialogue(prop) {
    if (!prop || !prop.inspect) return;
    if (mover) mover.clearPath(); else player.path = [];
    player.moving = false;
    pendingTalkNpcId = null;
    pendingInspectProp = null;
    pendingStair = null;
    const cx = prop.x + ((prop.w || 1) - 1) * 0.5;
    const cy = prop.y + ((prop.h || 1) - 1) * 0.5;
    const dx = cx - player.x, dy = cy - player.y;
    if (Math.abs(dx) >= Math.abs(dy)) player.dir = dx >= 0 ? "right" : "left";
    else player.dir = dy >= 0 ? "down" : "up";
    if (typeof playSFX === "function") playSFX("click");
    const info = prop.inspect;
    activeDialogue = {
      kind: "prop",
      prop,
      npc: {
        name: info.title || "Objet",
        role: info.role || (currentDef ? currentDef.title : "Intérieur"),
        icon: info.icon || "🔍"
      },
      text: info.text || "",
      statusLine: info.statusLine || "",
      primaryAction: null,
      secondaryAction: null
    };
    renderDialogueBox();
    updateActionButtons();
  }

  function closeDialogue() {
    if (!activeDialogue) return;
    activeDialogue = null;
    renderDialogueBox();
    updateActionButtons();
  }

  function handleDialogueAction(actionId) {
    if (!activeDialogue) return;
    const npc = activeDialogue.npc;
    if (actionId === "infirmary_heal") {
      if (typeof payFullInfirmary === "function") payFullInfirmary();
      if (typeof updateHUD === "function") updateHUD();
      if (host && typeof host.invalidateCache === "function") host.invalidateCache();
      spawnHealBurst();
      openNpcDialogue(npc, partyNeedsCareSafe() ? null : "✨ Et voilà ! Toute ton équipe a retrouvé ses PV, ses PM et sa vigueur. Bonne chance pour la suite !");
      updateActionButtons();
    } else if (actionId === "infirmary_emergency") {
      if (typeof useEmergencyRecovery === "function") useEmergencyRecovery();
      if (typeof updateHUD === "function") updateHUD();
      if (host && typeof host.invalidateCache === "function") host.invalidateCache();
      spawnHealBurst();
      openNpcDialogue(npc, "🩹 Soins d'urgence prodigués ! Tes monstres peuvent repartir au combat.");
      updateActionButtons();
    } else if (actionId === "infirmary_details") {
      closeDialogue();
      if (host && typeof host.openInfirmaryModal === "function") host.openInfirmaryModal();
    } else if (actionId === "shop_open") {
      closeDialogue();
      if (host && typeof host.openShopModal === "function") host.openShopModal();
      else if (typeof openShopModal === "function") openShopModal();
    } else if (actionId === "enclosure_open") {
      closeDialogue();
      if (host && typeof host.openTab === "function") host.openTab("team");
      else if (typeof switchTab === "function") switchTab("team");
    } else if (actionId === "synthesis_open") {
      closeDialogue();
      if (host && typeof host.openTab === "function") host.openTab("synthesis");
      else if (typeof switchTab === "function") switchTab("synthesis");
    } else if (actionId === "forge_open") {
      closeDialogue();
      if (host && typeof host.openForgeModal === "function") host.openForgeModal("forge");
    } else if (actionId === "training_open") {
      closeDialogue();
      if (host && typeof host.openForgeModal === "function") host.openForgeModal("training");
    } else if (actionId === "hq_open") {
      closeDialogue();
      if (host && typeof host.openHQModal === "function") host.openHQModal();
    } else if (actionId === "dojo_open") {
      closeDialogue();
      if (host && typeof host.openTab === "function") host.openTab("dojo");
      else if (typeof switchTab === "function") switchTab("dojo");
    } else if (actionId === "tower_open") {
      closeDialogue();
      if (host && typeof host.openTowerModal === "function") host.openTowerModal();
    }
  }

  function renderDialogueBox() {
    if (!host || !host.root) return;
    const box = host.root.querySelector("#village2d-dialogue-box");
    if (!box) return;
    if (!activeDialogue) {
      box.style.display = "none";
      box.innerHTML = "";
      return;
    }
    const d = activeDialogue, n = d.npc, accent = (currentDef && currentDef.accent) || "#f59e0b";
    const priHtml = d.primaryAction
      ? `<button id="village2d-int-act-primary" type="button" style="flex:1;padding:7px 10px;border-radius:8px;border:1.5px solid #fbbf24;background:linear-gradient(180deg,#10b981,#047857);color:#ffffff;font-weight:800;font-size:12px;cursor:pointer;box-shadow:0 2px 0 #064e3b;">${escHtml(d.primaryAction.label)}</button>`
      : "";
    const secHtml = d.secondaryAction
      ? `<button id="village2d-int-act-secondary" type="button" style="padding:7px 10px;border-radius:8px;border:1.5px solid #94a3b8;background:#1e293b;color:#f8fafc;font-weight:700;font-size:11.5px;cursor:pointer;">${escHtml(d.secondaryAction.label)}</button>`
      : "";

    box.style.display = "block";
    box.innerHTML = `
      <div style="background:#0f172a;border:2px solid #f8fafc;border-radius:12px;padding:10px 12px;box-shadow:0 6px 20px rgba(0,0,0,.65);color:#f8fafc;font-family:sans-serif;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;border-bottom:1px solid rgba(148,163,184,.28);padding-bottom:5px;">
          <div style="display:flex;align-items:center;gap:6px;">
            <span style="display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:6px;background:${escHtml(accent)};font-size:13px;">${escHtml(n.icon)}</span>
            <div>
              <div style="font-weight:800;font-size:12.5px;line-height:1.1;color:#fef08a;">${escHtml(n.name)}</div>
              <div style="font-size:10px;color:#cbd5e1;">${escHtml(n.role)}</div>
            </div>
          </div>
          <button id="village2d-dialogue-close" type="button" style="padding:3px 8px;border-radius:6px;border:1px solid #475569;background:#1e293b;color:#cbd5e1;font-size:11px;font-weight:700;cursor:pointer;">✕</button>
        </div>
        <div style="font-size:12px;line-height:1.42;color:#f1f5f9;margin-bottom:6px;">${escHtml(d.text)}</div>
        ${d.statusLine ? `<div style="font-size:10.5px;color:#93c5fd;margin-bottom:8px;font-weight:600;">${escHtml(d.statusLine)}</div>` : ""}
        <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
          ${priHtml}${secHtml}
          <button id="village2d-int-close-btn" type="button" style="padding:7px 10px;border-radius:8px;border:1px solid #475569;background:#334155;color:#e2e8f0;font-weight:700;font-size:11.5px;cursor:pointer;">Fermer</button>
        </div>
      </div>`;

    const cTop = box.querySelector("#village2d-dialogue-close");
    if (cTop) cTop.addEventListener("click", closeDialogue);
    const cBot = box.querySelector("#village2d-int-close-btn");
    if (cBot) cBot.addEventListener("click", closeDialogue);
    const pBtn = box.querySelector("#village2d-int-act-primary");
    if (pBtn && d.primaryAction) pBtn.addEventListener("click", () => handleDialogueAction(d.primaryAction.id));
    const sBtn = box.querySelector("#village2d-int-act-secondary");
    if (sBtn && d.secondaryAction) sBtn.addEventListener("click", () => handleDialogueAction(d.secondaryAction.id));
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
        const alert = nearbyNpc.service === "infirmary" && partyNeedsCareSafe();
        npcBtn.style.display = "flex";
        npcBtn.innerHTML = typeof TPL.npcActionButton === "function"
          ? TPL.npcActionButton(nearbyNpc.name, alert, escHtml)
          : `💬 Parler à ${escHtml(nearbyNpc.name)}`;
      } else if (inside && nearbyProp && nearbyProp.inspect && !activeDialogue) {
        npcBtn.style.display = "flex";
        const icon = nearbyProp.inspect.icon || "🔍";
        npcBtn.innerHTML = `<span>${escHtml(icon)} Observer : <b>${escHtml(nearbyProp.inspect.title)}</b></span>`;
      } else {
        npcBtn.style.display = "none";
      }
    }
    if (doorBtn) {
      if (inside && nearExit && !activeDialogue) {
        const exitTxt = (host && host.exitLabel) || "Sortir vers le Village";
        doorBtn.style.display = "flex";
        doorBtn.innerHTML = typeof TPL.doorActionButton === "function"
          ? TPL.doorActionButton(exitTxt, escHtml)
          : `🚪 ${escHtml(exitTxt)}`;
      } else if (inside && nearbyStair && !activeDialogue) {
        const arrow = nearbyStair.dir === "up" ? "▲ Monter" : "▼ Descendre";
        const lbl = nearbyStair.label || (nearbyStair.dir === "up" ? "Étage" : "Rez-de-chaussée");
        doorBtn.style.display = "flex";
        doorBtn.innerHTML = `<span>🪜 <b>${escHtml(arrow)}</b> · ${escHtml(lbl)}</span>`;
      } else {
        doorBtn.style.display = "none";
      }
    }
  }

  /* ==========================================================================
     TRANSITIONS FONDU PORTE <-> TAPIS DE SORTIE (MapEngine.Renderer.createFadeController)
     ========================================================================== */
  function hasInterior(buildingId) { return Boolean(buildingId && INTERIOR_DEFS[buildingId]); }
  function isTransitioning() { return Boolean(fadeCtrl && fadeCtrl.isActive()); }
  function getFadeAlpha() { return fadeCtrl ? fadeCtrl.getAlpha() : 0; }

  function applyEnterMidpoint(building, hostCallbacks) {
    currentBuilding = building;
    host = hostCallbacks || null;
    currentDef = INTERIOR_DEFS[currentBuilding.id];
    buildRoom(currentDef);
    inside = true;
    updateProximity();
    updateActionButtons();
  }

  function applyExitMidpoint() {
    const exitB = currentBuilding, exitHost = host;
    inside = false;
    currentDef = null;
    currentBuilding = null;
    activeDialogue = null;
    nearbyNpc = null;
    nearExit = false;
    if (exitHost && typeof exitHost.onExitComplete === "function") exitHost.onExitComplete(exitB);
    host = null;
  }

  function enter(building, hostCallbacks) {
    if (!building || !hasInterior(building.id) || isTransitioning()) return false;
    if (fadeCtrl) fadeCtrl.trigger(() => applyEnterMidpoint(building, hostCallbacks));
    else applyEnterMidpoint(building, hostCallbacks);
    return true;
  }

  function exit() {
    if (!inside || isTransitioning()) return false;
    closeDialogue();
    if (mover) mover.clearPath();
    else player.path = [];
    player.moving = false;
    pendingTalkNpcId = null;
    queuedInputVec = null;
    exitTriggered = true;
    if (typeof playSFX === "function") playSFX("click");
    if (fadeCtrl) fadeCtrl.trigger(applyExitMidpoint);
    else applyExitMidpoint();
    return true;
  }

  function transitionToRoom(stair) {
    if (!inside || !stair || !stair.targetId || !INTERIOR_DEFS[stair.targetId] || isTransitioning() || stairTriggered) return false;
    closeDialogue();
    if (mover) mover.clearPath();
    else player.path = [];
    player.moving = false;
    pendingTalkNpcId = null;
    pendingInspectProp = null;
    pendingStair = null;
    queuedInputVec = null;
    stairTriggered = true;
    if (typeof playSFX === "function") playSFX("door");
    const applyFloorChange = () => {
      currentDef = INTERIOR_DEFS[stair.targetId];
      buildRoom(currentDef, stair.targetSpawn || null);
      updateProximity();
      updateActionButtons();
    };
    if (fadeCtrl) fadeCtrl.trigger(applyFloorChange);
    else applyFloorChange();
    return true;
  }

  /* ==========================================================================
     MISE À JOUR DÉPLACEMENTS FLUIDES (MapEngine), COMPAGNON & PROXIMITÉ
     ========================================================================== */
  function updateProximity() {
    if (!inside || !currentDef) return;
    const px = Math.round(player.x), py = Math.round(player.y);
    const onExit = isOnExitMat(px, py);
    if (!onExit) canAutoExit = true;
    const onStair = getStairAt(px, py);
    if (!onStair) canAutoStair = true;

    const newNpc = getInteractableNpc(px, py);
    const newProp = newNpc ? null : getInteractableProp(px, py);
    const newExit = isAdjacentToExitMat(px, py);
    const newStair = getNearbyStair(px, py);
    const npcChanged = (newNpc && !nearbyNpc) || (!newNpc && nearbyNpc) || (newNpc && nearbyNpc && newNpc.id !== nearbyNpc.id);
    const propChanged = newProp !== nearbyProp;
    const stairChanged = newStair !== nearbyStair;
    if (npcChanged || propChanged || stairChanged || newExit !== nearExit) {
      nearbyNpc = newNpc;
      nearbyProp = newProp;
      nearbyStair = newStair;
      nearExit = newExit;
      updateActionButtons();
    }
    if (activeDialogue) {
      if (activeDialogue.kind === "prop") {
        if (!isAdjacentToProp(px, py, activeDialogue.prop)) closeDialogue();
      } else if (!canInteractWithNpc(px, py, activeDialogue.npc)) {
        closeDialogue();
      }
    }
    const pathDone = !player.path || player.path.length === 0;
    if (pendingTalkNpcId && pathDone) {
      const target = npcs.find(n => n.id === pendingTalkNpcId);
      pendingTalkNpcId = null;
      if (target && canInteractWithNpc(px, py, target)) { openNpcDialogue(target); return; }
    }
    if (pendingInspectProp && pathDone) {
      const pTarget = pendingInspectProp;
      pendingInspectProp = null;
      if (isAdjacentToProp(px, py, pTarget)) { openPropDialogue(pTarget); return; }
    }
    if (pendingStair && pathDone) {
      const sTarget = pendingStair;
      pendingStair = null;
      if (Math.abs(px - sTarget.x) + Math.abs(py - sTarget.y) <= 1) { transitionToRoom(sTarget); return; }
    }
    if (canAutoExit && !exitTriggered && onExit) { exit(); return; }
    if (canAutoStair && !stairTriggered && onStair) { transitionToRoom(onStair); }
  }

  function update(ts, dt, inputVec) {
    const dtSafe = Number.isFinite(dt) ? Math.max(0, Math.min(0.05, dt)) : (1 / 60);
    if (fadeCtrl) fadeCtrl.update(dtSafe);
    if (!inside || !currentDef) return;

    for (let i = 0; i < dustParticles.length; i++) {
      const pt = dustParticles[i];
      pt.phase += dtSafe * pt.freq;
      pt.x += (pt.vx + Math.cos(pt.phase) * 3) * dtSafe;
      pt.y += pt.vy * dtSafe;
      if (pt.x < roomOffX) pt.x = roomOffX + currentDef.w * TILE;
      if (pt.x > roomOffX + currentDef.w * TILE) pt.x = roomOffX;
      if (pt.y < roomOffY) pt.y = roomOffY + currentDef.h * TILE;
      if (pt.y > roomOffY + currentDef.h * TILE) pt.y = roomOffY;
    }
    if (healFxTimer > 0) healFxTimer = Math.max(0, healFxTimer - dtSafe);
    if (healParticles) healParticles.update(dtSafe);
    if (isTransitioning()) return;

    const rawVec = (inputVec && typeof inputVec.mag === "number")
      ? inputVec
      : (queuedInputVec || { dx: 0, dy: 0, mag: 0 });
    queuedInputVec = null;

    const canControl = !activeDialogue && !exitTriggered && !stairTriggered;
    const vec = canControl ? rawVec : { dx: 0, dy: 0, mag: 0 };
    if (vec.mag > 0) {
      pendingTalkNpcId = null;
      pendingInspectProp = null;
      pendingStair = null;
    }

    if (canControl && mover) {
      mover.update(vec, dtSafe, isWalkable, {
        speed: MOVE_SPEED,
        radius: PLAYER_RADIUS,
        cornerSlideAssist: CORNER_SLIDE
      });
    } else if (canControl && ME && typeof ME.updateSmoothMovement === "function") {
      ME.updateSmoothMovement(player, vec, dtSafe, isWalkable, {
        speed: MOVE_SPEED,
        radius: PLAYER_RADIUS,
        cornerSlideAssist: CORNER_SLIDE
      });
    } else {
      player.moving = false;
    }

    if (follower) {
      follower.update(player.x, player.y, dtSafe, player.dir);
      companion.fx = follower.state.x;
      companion.fy = follower.state.y;
      companion.x = Math.round(follower.state.x);
      companion.y = Math.round(follower.state.y);
    }

    updateProximity();
  }

  /* ==========================================================================
     ENTRÉES TACTILES (TAP-TO-MOVE), JOYSTICK, CLAVIER & D-PAD (MapEngine)
     ========================================================================== */
  const CARDINAL_DELTAS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

  function setInputVector(vec) {
    if (!inside || isTransitioning() || activeDialogue) {
      queuedInputVec = null;
      return;
    }
    queuedInputVec = (vec && typeof vec.mag === "number") ? vec : null;
  }

  function stepDir(dx, dy) {
    if (!inside || isTransitioning()) return;
    if (activeDialogue) closeDialogue();
    pendingTalkNpcId = null;
    if (mover) mover.clearPath();
    else player.path = [];
    const px = Math.round(player.x), py = Math.round(player.y);
    if (dx > 0) player.dir = "right";
    else if (dx < 0) player.dir = "left";
    else if (dy > 0) player.dir = "down";
    else if (dy < 0) player.dir = "up";

    if (dy > 0 && isOnExitMat(px, py)) { exit(); return; }
    const nx = px + dx, ny = py + dy;
    if (isWalkable(nx, ny)) {
      const stepPath = [{ col: nx, row: ny }];
      if (mover) mover.setPath(stepPath);
      else player.path = stepPath;
      player.moving = true;
    }
  }

  function applyCardinalInput(cardinal) {
    if (!cardinal || !inside || isTransitioning() || activeDialogue) return;
    const d = CARDINAL_DELTAS[cardinal];
    if (!d) return;
    pendingTalkNpcId = null;
    queuedInputVec = { dx: d[0], dy: d[1], mag: 1 };
  }

  function handleTapTile(tx, ty) {
    if (!inside || !currentDef || isTransitioning()) return;
    if (activeDialogue) closeDialogue();
    let col = Math.floor(tx), row = Math.floor(ty);
    if (row === currentDef.h && (col === 5 || col === 6)) row = currentDef.h - 1;
    if (!inBounds(col, row)) return;

    const px = Math.round(player.x), py = Math.round(player.y);
    const targetNpc = getNpcAt(col, row) || getNpcByCounterTap(col, row);
    if (targetNpc) {
      if (canInteractWithNpc(px, py, targetNpc)) { openNpcDialogue(targetNpc); return; }
      const spots = getNpcInteractTiles(targetNpc);
      spots.sort((a, b) => (Math.abs(a[0] - px) + Math.abs(a[1] - py)) - (Math.abs(b[0] - px) + Math.abs(b[1] - py)));
      for (let i = 0; i < spots.length; i++) { if (moveTo(spots[i][0], spots[i][1])) { pendingTalkNpcId = targetNpc.id; break; } }
      return;
    }
    const tappedStair = getStairAt(col, row);
    if (tappedStair) {
      pendingTalkNpcId = null;
      pendingInspectProp = null;
      if (px === col && py === row) { transitionToRoom(tappedStair); return; }
      if (moveTo(col, row)) pendingStair = tappedStair;
      return;
    }
    const tappedProp = getInspectablePropAt(col, row);
    if (tappedProp) {
      pendingTalkNpcId = null;
      pendingStair = null;
      if (isAdjacentToProp(px, py, tappedProp)) { openPropDialogue(tappedProp); return; }
      const pSpots = getPropInteractTiles(tappedProp);
      pSpots.sort((a, b) => (Math.abs(a[0] - px) + Math.abs(a[1] - py)) - (Math.abs(b[0] - px) + Math.abs(b[1] - py)));
      for (let i = 0; i < pSpots.length; i++) {
        if (moveTo(pSpots[i][0], pSpots[i][1])) { pendingInspectProp = tappedProp; break; }
      }
      return;
    }
    if (tileAt(col, row) === T_EXIT) {
      pendingTalkNpcId = null;
      pendingInspectProp = null;
      pendingStair = null;
      if (px === col && py === row) { exit(); return; }
      moveTo(col, row);
      return;
    }
    pendingTalkNpcId = null;
    pendingInspectProp = null;
    pendingStair = null;
    moveTo(col, row);
  }

  function onCanvasTap(e, canvas) {
    if (!inside || !canvas || isTransitioning() || !ME || !ME.Viewport) return;
    const tile = ME.Viewport.screenToTile(canvas, e.clientX, e.clientY, roomCamera, { logicalW: VIEW_W, logicalH: VIEW_H, tilePx: TILE, mapW: 0, mapH: 0 });
    if (tile) handleTapTile(tile.col, tile.row);
  }

  function triggerAction() {
    if (!inside || isTransitioning()) return false;
    if (activeDialogue) { closeDialogue(); return true; }
    if (nearbyNpc) { openNpcDialogue(nearbyNpc); return true; }
    if (nearbyProp) { openPropDialogue(nearbyProp); return true; }
    if (nearExit) { exit(); return true; }
    if (nearbyStair) { transitionToRoom(nearbyStair); return true; }
    return false;
  }

  function onKeyDown(e) {
    if (!inside || isTransitioning()) return;
    if (activeDialogue) {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") { e.preventDefault(); closeDialogue(); }
      return;
    }
    if (e.key === "Enter" || e.key === " " || e.key === "e" || e.key === "E") {
      if (triggerAction()) { e.preventDefault(); return; }
    }
    const meDir = MC.KEY_DIRECTIONS && MC.KEY_DIRECTIONS[e.key];
    if (meDir) { e.preventDefault(); stepDir(meDir.dx, meDir.dy); return; }
    const vdKeys = getVD().KEY_DIRECTIONS;
    const d = vdKeys && vdKeys[e.key];
    if (!d) return;
    e.preventDefault();
    stepDir(d[0], d[1]);
  }

  function triggerNpcAction() {
    if (!inside || isTransitioning()) return;
    if (nearbyNpc) openNpcDialogue(nearbyNpc);
    else if (nearbyProp) openPropDialogue(nearbyProp);
  }
  function triggerExitAction() {
    if (!inside || isTransitioning()) return;
    if (nearExit) exit();
    else if (nearbyStair) transitionToRoom(nearbyStair);
    else if (currentDef && Array.isArray(currentDef.exitTiles) && currentDef.exitTiles.length) exit();
  }
  function onModalClosed() {
    if (!inside) return;
    if (typeof updateHUD === "function") updateHUD();
    if (host && typeof host.invalidateCache === "function") host.invalidateCache();
    updateProximity();
    updateActionButtons();
  }

  /* ==========================================================================
     PONT DE RENDU DÉLÉGUÉ -> window.VillageInteriorsRender (Lot V1-H)
     ========================================================================== */
  function getVIR() {
    return (typeof window !== "undefined" && window.VillageInteriorsRender) ? window.VillageInteriorsRender : null;
  }

  function enrichRenderContext(rc) {
    if (!rc) return rc;
    if (rc.tilePx === undefined) rc.tilePx = TILE;
    if (rc.roomOffX === undefined) rc.roomOffX = roomOffX;
    if (rc.roomOffY === undefined) rc.roomOffY = roomOffY;
    if (rc.grid === undefined) rc.grid = grid;
    if (rc.tileAt === undefined) rc.tileAt = tileAt;
    if (rc.T_EXIT === undefined) rc.T_EXIT = T_EXIT;
    if (rc.T_COUNTER === undefined) rc.T_COUNTER = T_COUNTER;
    if (rc.T_STAIRS === undefined) rc.T_STAIRS = T_STAIRS;
    if (rc.player === undefined) rc.player = player;
    if (rc.npcs === undefined) rc.npcs = npcs;
    if (rc.nearbyNpc === undefined) rc.nearbyNpc = nearbyNpc;
    if (rc.nearbyProp === undefined) rc.nearbyProp = nearbyProp;
    if (rc.nearbyStair === undefined) rc.nearbyStair = nearbyStair;
    if (rc.dustParticles === undefined) rc.dustParticles = dustParticles;
    if (rc.healParticles === undefined) rc.healParticles = healParticles;
    if (rc.healFxTimer === undefined) rc.healFxTimer = healFxTimer;
    if (rc.partyNeedsCare === undefined) rc.partyNeedsCare = partyNeedsCareSafe();
    return rc;
  }

  function renderGroundLayer(rc) { const vir = getVIR(); if (vir) vir.renderGroundLayer(enrichRenderContext(rc)); }
  function renderReliefLayer(rc) { const vir = getVIR(); if (vir) vir.renderReliefLayer(enrichRenderContext(rc)); }
  function renderYSortedLayer(rc) { const vir = getVIR(); if (vir) vir.renderYSortedLayer(enrichRenderContext(rc)); }
  function renderOverlayLayer(rc) { const vir = getVIR(); if (vir) vir.renderOverlayLayer(enrichRenderContext(rc)); }
  function renderHudLayer(rc) { const vir = getVIR(); if (vir) vir.renderHudLayer(enrichRenderContext(rc)); }

  function drawTransitionOverlay(g, vw, vh) {
    const vir = getVIR();
    const a = getFadeAlpha();
    if (vir && typeof vir.drawTransitionOverlay === "function") {
      vir.drawTransitionOverlay(g, a, vw || VIEW_W, vh || VIEW_H);
      return;
    }
    if (!g || a <= 0.005) return;
    g.save();
    g.globalAlpha = Math.max(0, Math.min(1, a));
    g.fillStyle = "#080c16";
    g.fillRect(0, 0, vw || VIEW_W, vh || VIEW_H);
    g.restore();
  }

  const pipelineLayers = {
    ground: (_, st) => renderGroundLayer(st),
    relief: (_, st) => renderReliefLayer(st),
    ySorted: (_, st) => renderYSortedLayer(st),
    overlay: (_, st) => renderOverlayLayer(st),
    hud: (_, st) => renderHudLayer(st)
  };

  function draw(ctx, canvas, dt, anim) {
    if (!inside || !currentDef || !ctx || !canvas) return;
    const vp = (MR && typeof MR.prepareCanvas === "function")
      ? MR.prepareCanvas(canvas, { logicalW: VIEW_W, logicalH: VIEW_H })
      : (ME && ME.Viewport ? ME.Viewport.setupCanvas(canvas, { logicalW: VIEW_W, logicalH: VIEW_H }) : null);
    const curW = (vp && vp.logicalW) || VIEW_W;
    const curH = (vp && vp.logicalH) || VIEW_H;
    if (roomCamera) {
      const sizeChanged = roomCamera.viewW !== curW || roomCamera.viewH !== curH;
      roomCamera.viewW = curW;
      roomCamera.viewH = curH;
      if (sizeChanged && currentDef) {
        roomCamera.setBounds(currentDef.w, currentDef.h, TILE).snapTo(currentDef.w * TILE * 0.5, currentDef.h * TILE * 0.5);
      }
    }
    if (currentDef) {
      roomOffX = Math.max(0, Math.round((curW - currentDef.w * TILE) * 0.5));
      roomOffY = Math.max(0, Math.round((curH - currentDef.h * TILE) * 0.5));
    }
    const g = (vp && vp.ctx) || ctx;
    if (g) g.imageSmoothingEnabled = false;
    const rc = enrichRenderContext({
      ctx: g,
      canvas,
      def: currentDef,
      dt,
      anim: Number.isFinite(anim) ? anim : 0,
      viewW: curW,
      viewH: curH,
      fadeAlpha: getFadeAlpha()
    });
    if (MR && typeof MR.renderPipeline === "function") MR.renderPipeline(g, pipelineLayers, rc);
    else if (ME && ME.Renderer) ME.Renderer.renderPipeline(g, pipelineLayers, rc);
  }

  function reset() {
    closeDialogue();
    inside = false;
    currentDef = null;
    currentBuilding = null;
    host = null;
    grid = [];
    npcs = [];
    nearbyNpc = null;
    nearbyProp = null;
    nearbyStair = null;
    nearExit = false;
    pendingTalkNpcId = null;
    pendingInspectProp = null;
    pendingStair = null;
    exitTriggered = false;
    stairTriggered = false;
    canAutoExit = true;
    canAutoStair = true;
    queuedInputVec = null;
    healFxTimer = 0;
    if (healParticles) healParticles.clear();
    if (mover) mover.clearPath();
    else player.path = [];
    player.moving = false;
    if (fadeCtrl) fadeCtrl.reset();
  }

  return {
    TILE,
    VIEW_W,
    VIEW_H,
    FADE_MS,
    hasInterior,
    enter,
    exit,
    isActive: () => inside || isTransitioning(),
    isInside: () => inside,
    isTransitioning,
    getCurrentId: () => (currentDef ? currentDef.id : null),
    getCamera: () => roomCamera,
    getPlayerWorldPos: () => ({ x: (player.x + 0.5) * TILE, y: (player.y + 0.5) * TILE }),
    isDialogueOpen: () => Boolean(activeDialogue),
    update,
    draw,
    drawTransitionOverlay,
    onCanvasTap,
    onTapTile: handleTapTile,
    onKeyDown,
    stepDir,
    applyCardinalInput,
    setInputVector,
    triggerAction,
    triggerNpcAction,
    triggerExitAction,
    closeDialogue,
    onModalClosed,
    reset,
    renderPipeline: {
      renderGroundLayer,
      renderReliefLayer,
      renderYSortedLayer,
      renderOverlayLayer,
      renderHudLayer
    }
  };
})();
