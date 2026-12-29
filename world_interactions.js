/* ============================================================================
   WORLD INTERACTIONS — COFFRES, POIS, EXTRACTION, ISSUES COMBAT & PATROUILLES IA
   Module branché sur window._WE (découpage propre de world_engine.js)
   ============================================================================ */
(function () {
  window._WE = window._WE || {};

  window._WE.createInteractions = function createWorldInteractions(WE_CORE) {
    const { isWalkable, spawnExploreBurst } = window._WE;
    const {
      CARDINAL_VECS,
      clearHeldInputs, clearPlayerPath, findNearestSafeSpot,
      isRpgFullscreenMode, renderView, snapPlayerAndFollower,
      startTower, stopLoop, transitionToSector, updateHudStrip
    } = WE_CORE;

    let chestOverlayKeyHandler = null;

  function isMinibossAlive() {
    return Boolean(WE_CORE.session && WE_CORE.session.mode === "adventure" && WE_CORE.session.minibossEntity && !WE_CORE.session.minibossEntity.defeated && WE_CORE.session.minibossEntity.alive !== false);
  }

  function isPlayerNearMiniboss() {
    if (!isMinibossAlive() || !WE_CORE.session.player) return false;
    const p = WE_CORE.session.player, mb = WE_CORE.session.minibossEntity;
    return Math.abs(p.x - mb.x) + Math.abs(p.y - mb.y) <= 1;
  }

  function escHtml(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  }

  function getChestAt(x, y) {
    if (!WE_CORE.session || !Array.isArray(WE_CORE.session.chests)) return null;
    return WE_CORE.session.chests.find(c => c && c.x === x && c.y === y) || null;
  }

  function hasChestAt(x, y) {
    return Boolean(getChestAt(x, y));
  }

  function isChestGuarded(ch) {
    return Boolean(ch && !ch.opened && ch.guardedByMiniboss && isMinibossAlive());
  }

  function getNearbyUnopenedChest() {
    if (!WE_CORE.session || !WE_CORE.session.player || !Array.isArray(WE_CORE.session.chests)) return null;
    const p = WE_CORE.session.player;
    const fv = CARDINAL_VECS[p.dir || "down"] || { dx: 0, dy: 0 };
    const faced = WE_CORE.session.chests.find(c => !c.opened && c.x === p.x + fv.dx && c.y === p.y + fv.dy);
    if (faced) return faced;
    return WE_CORE.session.chests.find(c => !c.opened && Math.abs(c.x - p.x) + Math.abs(c.y - p.y) === 1) || null;
  }

  function faceTile(tx, ty) {
    if (!WE_CORE.session || !WE_CORE.session.player) return;
    const dx = tx - WE_CORE.session.player.x, dy = ty - WE_CORE.session.player.y;
    if (Math.abs(dx) >= Math.abs(dy)) {
      if (dx < 0) WE_CORE.session.player.dir = "left";
      else if (dx > 0) WE_CORE.session.player.dir = "right";
    } else {
      if (dy < 0) WE_CORE.session.player.dir = "up";
      else if (dy > 0) WE_CORE.session.player.dir = "down";
    }
    if (WE_CORE.mover && WE_CORE.mover.state) WE_CORE.mover.state.dir = WE_CORE.session.player.dir;
  }

  function isPlayerNearGuardedChest() {
    if (!isMinibossAlive() || !WE_CORE.session.player || !Array.isArray(WE_CORE.session.chests)) return false;
    const p = WE_CORE.session.player;
    return WE_CORE.session.chests.some(c => !c.opened && c.guardedByMiniboss && Math.abs(c.x - p.x) + Math.abs(c.y - p.y) === 1);
  }

  function engageMiniboss(reason = "") {
    if (!isMinibossAlive() || WE_CORE.session.paused || (typeof combat !== "undefined" && combat)) return false;
    const mb = WE_CORE.session.minibossEntity;
    if (mb.engaged) return false;
    clearPlayerPath();
    clearHeldInputs();
    mb.engaged = true;
    mb.aggro = true;
    WE_CORE.session.paused = true;
    stopLoop();
    if (reason === "chest") showToast("🛡️ Le Miniboss défend son Coffre du Gardien !");
    startWorldEncounter(WE_CORE.session.zone.id, mb.group, false, mb.id);
    return true;
  }

  function engagePatrolMob(mob) {
    if (!WE_CORE.session || !mob || mob.defeated || mob.engaged || WE_CORE.session.paused || (typeof combat !== "undefined" && combat)) return false;
    clearPlayerPath();
    clearHeldInputs();
    mob.engaged = true; // Anti double-trigger : ni ennemi figé ni fantôme après le combat
    WE_CORE.session.paused = true;
    stopLoop();
    if (WE_CORE.session.mode === "tower") {
      startTowerFloorEncounter(
        WE_CORE.session.floor,
        mob.rawMonsters,
        false,
        mob.id,
        WE_CORE.session.towerChest,
        WE_CORE.session.leaderUid
      );
    } else {
      startWorldEncounter(WE_CORE.session.zone.id, mob.group, false, mob.id);
    }
    return true;
  }

  function isExtractionAllowed() {
    if (!WE_CORE.session) return false;
    if (WE_CORE.session.mode === "tower") {
      // Sortie (STOP) uniquement aux étages paliers (multiples de 5) ou une fois le Gardien vaincu
      return (WE_CORE.session.floor % 5 === 0) || Boolean(WE_CORE.session.bossEntity && WE_CORE.session.bossEntity.defeated);
    }
    // Aventure : extraction possible au secteur d'entrée ou après la victoire sur le boss régional
    const idx = WE_CORE.session.sectorIndex || 0;
    return idx === 0 || Boolean(WE_CORE.session.hasBoss && WE_CORE.session.bossEntity && WE_CORE.session.bossEntity.defeated);
  }

  function resolveLootMeta(id, fallbackLabel = "") {
    if (id && typeof SHOP_ITEMS !== "undefined" && SHOP_ITEMS[id]) {
      const s = SHOP_ITEMS[id];
      return { icon: s.icon || "🎒", name: s.name || id, desc: s.desc || "" };
    }
    if (id && typeof FORGE_MATERIALS !== "undefined" && FORGE_MATERIALS[id]) {
      const m = FORGE_MATERIALS[id];
      return { icon: m.icon || "⚒️", name: m.name || id, desc: m.desc || "Matériau de forge" };
    }
    if (id && typeof AWAKENING_RELICS !== "undefined" && AWAKENING_RELICS[id]) {
      const r = AWAKENING_RELICS[id];
      return { icon: r.icon || "🔮", name: r.name || id, desc: r.desc || "Relique d'éveil" };
    }
    if (id && typeof EVOLUTION_JEWELS !== "undefined" && EVOLUTION_JEWELS[id]) {
      const j = EVOLUTION_JEWELS[id];
      return { icon: j.icon || "💎", name: j.name || id, desc: j.desc || "Joyau d'évolution" };
    }
    return { icon: "🎁", name: fallbackLabel || id || "Objet", desc: "" };
  }

  function detachChestOverlayKey() {
    if (chestOverlayKeyHandler && typeof window !== "undefined") {
      window.removeEventListener("keydown", chestOverlayKeyHandler);
      chestOverlayKeyHandler = null;
    }
  }

  function closeChestLootOverlay() {
    detachChestOverlayKey();
    const ov = typeof document !== "undefined" ? document.getElementById("explore-chest-overlay") : null;
    if (ov) {
      ov.classList.add("hidden");
      ov.innerHTML = "";
    }
    if (!WE_CORE.session) return;
    if (WE_CORE.session.chestOverlayOpen) {
      WE_CORE.session.chestOverlayOpen = false;
      WE_CORE.session.paused = false;
      WE_CORE.lastTime = performance.now();
    }
    updateInteractButton();
  }

  function showChestLootOverlay(payload) {
    const ov = typeof document !== "undefined" ? document.getElementById("explore-chest-overlay") : null;
    if (!ov || !WE_CORE.session) {
      const summary = (payload.items || []).map(it => `${it.icon} ${it.qty ? `${it.qty} ` : ""}${it.name}`).join(" • ");
      if (summary) showToast(`${payload.title} : ${summary}`);
      return;
    }
    WE_CORE.session.paused = true;
    WE_CORE.session.chestOverlayOpen = true;
    clearHeldInputs();
    const btn = document.getElementById("explore-interact-btn");
    if (btn) { btn.classList.add("hidden"); btn.classList.remove("flex"); }

    const rowsHtml = (payload.items || []).map(it => `
      <div class="flex items-center gap-2.5 bg-slate-900/90 border ${payload.rowBorder || "border-amber-400/40"} rounded-lg px-2.5 py-2 text-left">
        <div class="w-10 h-10 rounded-lg bg-slate-800/90 border border-white/10 flex items-center justify-center text-xl shrink-0">${escHtml(it.icon || "🎁")}</div>
        <div class="min-w-0 flex-1">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-black text-white truncate">${escHtml(it.name || "Récompense")}</span>
            ${it.qty ? `<span class="text-[11px] font-black ${payload.qtyClass || "text-amber-300"} bg-black/45 px-1.5 py-0.5 rounded shrink-0">${escHtml(it.qty)}</span>` : ""}
          </div>
          ${it.desc ? `<div class="text-[10px] text-slate-300 leading-snug mt-0.5 line-clamp-2">${escHtml(it.desc)}</div>` : ""}
        </div>
      </div>
    `).join("");

    ov.innerHTML = `
      <div class="w-full max-w-[300px] rounded-xl border-2 ${payload.borderClass || "border-amber-400"} bg-gradient-to-b from-[#1a2236] to-[#0c1220] shadow-2xl p-3.5 text-center" onclick="WorldExplore.closeChestLootOverlay()">
        <div class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${payload.badgeClass || "bg-amber-500/20 text-amber-300 border border-amber-400/50"} mb-2">
          ${escHtml(payload.title || "🎁 Coffre ouvert")}
        </div>
        <div class="space-y-1.5 mb-2.5">${rowsHtml}</div>
        <div class="text-[10px] text-slate-300 font-semibold mb-2.5">${escHtml(payload.footer || "")}</div>
        <button type="button" onclick="event.stopPropagation(); WorldExplore.closeChestLootOverlay()" class="rpg-btn rpg-btn-gold w-full py-2 text-xs font-black">OK</button>
        <div class="text-[9px] text-slate-400 mt-1.5">Touchez pour continuer</div>
      </div>
    `;
    ov.classList.remove("hidden");

    detachChestOverlayKey();
    chestOverlayKeyHandler = (e) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " " || e.code === "Space") {
        e.preventDefault();
        closeChestLootOverlay();
      }
    };
    if (typeof window !== "undefined") window.addEventListener("keydown", chestOverlayKeyHandler);
  }

  function openChest(ch) {
    if (!WE_CORE.session || !ch || ch.opened) return false;
    if (isChestGuarded(ch)) {
      faceTile(ch.x, ch.y);
      engageMiniboss("chest");
      return false;
    }
    faceTile(ch.x, ch.y);
    ch.opened = true;
    clearPlayerPath();
    clearHeldInputs();
    if (typeof spawnExploreBurst === "function") spawnExploreBurst(ch.x, ch.y, ch.guardedByMiniboss ? "#fbbf24" : "#fde047");
    playSFX("heal");

    const lootRows = [];
    const rw = ch.reward || {};
    if (WE_CORE.session.mode === "tower") {
      const jewelBonusPct = typeof getTalentValue === "function" ? getTalentValue("tower_jewels") : 0;
      const jewelMult = 1 + jewelBonusPct / 100;
      if (rw.type === "jewels" && rw.jewels) {
        const scaledJewels = {};
        for (const [k, v] of Object.entries(rw.jewels)) {
          const qty = jewelBonusPct > 0 && !rw._jewelBonusApplied ? Math.max(1, Math.round(v * jewelMult)) : v;
          scaledJewels[k] = qty;
          const meta = resolveLootMeta(k, rw.label);
          lootRows.push({ icon: meta.icon, name: meta.name, qty: `+${qty}`, desc: meta.desc || "Joyau d'évolution de la Tour" });
        }
        if (typeof addJewelsToTowerChest === "function") addJewelsToTowerChest(WE_CORE.session.towerChest, scaledJewels);
      } else if (rw.type === "shards") {
        const shardsAmt = jewelBonusPct > 0 && !rw._jewelBonusApplied ? Math.max(1, Math.round((rw.amount || 0) * jewelMult)) : (rw.amount || 0);
        WE_CORE.session.towerChest.shards += shardsAmt;
        lootRows.push({ icon: "💠", name: "Éclats d'Éveil", qty: `+${shardsAmt}`, desc: "Monnaie d'éveil & améliorations de la Tour" });
      } else {
        const goldAmt = jewelBonusPct > 0 && !rw._jewelBonusApplied ? Math.max(1, Math.round((rw.amount || 0) * jewelMult)) : (rw.amount || 0);
        WE_CORE.session.towerChest.gold += goldAmt;
        lootRows.push({ icon: "🪙", name: "Or Astral", qty: `+${goldAmt}`, desc: "Butin d'or accumulé dans la Tour" });
      }
      rw._jewelBonusApplied = true;
      updateHudStrip();
      showChestLootOverlay({
        title: "✨ Coffre Astral",
        borderClass: "border-indigo-400",
        badgeClass: "bg-indigo-500/25 text-cyan-200 border border-indigo-400/60",
        rowBorder: "border-indigo-400/40",
        qtyClass: "text-cyan-300",
        items: lootRows,
        footer: "🗼 Ajouté au coffre temporaire de la Tour"
      });
      return true;
    }

    if (!WE_CORE.session.loot.relics) WE_CORE.session.loot.relics = {};
    const goldBonusPct = typeof getTalentValue === "function" ? getTalentValue("gold_bonus") : 0;
    const applyGoldBonus = (val) => goldBonusPct > 0 ? Math.round((val || 0) * (1 + goldBonusPct / 100)) : (val || 0);

    if (rw.type === "bundle") {
      const gainedGold = applyGoldBonus(rw.gold || 0);
      WE_CORE.session.loot.gold += gainedGold;
      if (gainedGold > 0) {
        lootRows.push({ icon: "🪙", name: "Pièces d'Or", qty: `+${gainedGold}`, desc: "Trésor du Gardien" });
      }
      if (rw.itemId) {
        const amt = rw.amount || 1;
        WE_CORE.session.loot.items[rw.itemId] = (WE_CORE.session.loot.items[rw.itemId] || 0) + amt;
        const meta = resolveLootMeta(rw.itemId, rw.label);
        lootRows.push({ icon: meta.icon, name: meta.name, qty: `×${amt}`, desc: meta.desc });
      }
      if (rw.relicId) {
        const rAmt = rw.relicAmount || 1;
        WE_CORE.session.loot.relics[rw.relicId] = (WE_CORE.session.loot.relics[rw.relicId] || 0) + rAmt;
        const meta = resolveLootMeta(rw.relicId, rw.label);
        lootRows.push({ icon: meta.icon, name: meta.name, qty: `×${rAmt}`, desc: meta.desc });
      }
    } else if (rw.type === "gold") {
      const gainedGold = applyGoldBonus(rw.amount || 0);
      WE_CORE.session.loot.gold += gainedGold;
      lootRows.push({ icon: "🪙", name: "Pièces d'Or", qty: `+${gainedGold}`, desc: "Or d'expédition à sécuriser" });
    } else if (rw.type === "relic" || rw.relicId || rw.itemId === "forge_shard" || rw.itemId === "forge_core") {
      const rId = rw.relicId || rw.itemId;
      const rAmt = rw.amount || 1;
      WE_CORE.session.loot.relics[rId] = (WE_CORE.session.loot.relics[rId] || 0) + rAmt;
      const meta = resolveLootMeta(rId, rw.label);
      lootRows.push({ icon: meta.icon, name: meta.name, qty: `×${rAmt}`, desc: meta.desc });
    } else {
      const amt = rw.amount || 1;
      WE_CORE.session.loot.items[rw.itemId] = (WE_CORE.session.loot.items[rw.itemId] || 0) + amt;
      const meta = resolveLootMeta(rw.itemId, rw.label);
      lootRows.push({ icon: meta.icon, name: meta.name, qty: `×${amt}`, desc: meta.desc });
    }

    const isGuardian = Boolean(ch.guardedByMiniboss || rw.type === "bundle");
    const curSectorIdx = WE_CORE.session.sectorIndex || 0;
    const chestZoneId = WE_CORE.session.zone && WE_CORE.session.zone.id ? WE_CORE.session.zone.id : null;
    const regMat = (curSectorIdx >= 2 && chestZoneId && typeof getRegionalMaterialForRegion === "function")
      ? getRegionalMaterialForRegion(chestZoneId)
      : null;
    if (regMat) {
      const guardianMatRate = curSectorIdx === 2 ? 0.20 : 0.28;
      const regQty = isGuardian
        ? (Math.random() < guardianMatRate ? 1 : 0)
        : (Math.random() < 0.02 ? 1 : 0);
      if (regQty > 0) {
        WE_CORE.session.loot.relics[regMat.id] = (WE_CORE.session.loot.relics[regMat.id] || 0) + regQty;
        lootRows.push({
          icon: regMat.icon,
          name: regMat.name,
          qty: `×${regQty}`,
          desc: "Matériau régional exclusif à cette région"
        });
      }
    }

    updateHudStrip();
    showChestLootOverlay({
      title: isGuardian ? "👑 Coffre du Gardien" : "🎁 Coffre ouvert",
      borderClass: isGuardian ? "border-amber-300" : "border-amber-400/90",
      badgeClass: isGuardian
        ? "bg-amber-500/25 text-amber-200 border border-amber-300/70"
        : "bg-amber-500/20 text-amber-300 border border-amber-400/50",
      rowBorder: isGuardian ? "border-amber-300/50" : "border-amber-400/35",
      qtyClass: "text-amber-300",
      items: lootRows,
      footer: "⛺ Butin en sac — à sécuriser au Campement"
    });
    return true;
  }

  function checkTileInteractions() {
    if (!WE_CORE.session || WE_CORE.session.paused) return;
    const { x, y } = WE_CORE.session.player;

    // 1a. Check Adventure Miniboss AVANT les coffres (évite blocage par Coffre du Gardien adjacent)
    if (isMinibossAlive() && x === WE_CORE.session.minibossEntity.x && y === WE_CORE.session.minibossEntity.y) {
      if (engageMiniboss("contact")) return;
    }

    // 1b. Les coffres sont solides et s'ouvrent uniquement sur interaction explicite (openChest)

    // 2. Check Adventure POIs (Stèle du Grimoire, Autel de Chance)
    if (WE_CORE.session.mode === "adventure" && Array.isArray(WE_CORE.session.pois)) {
      const poi = WE_CORE.session.pois.find(pt => !pt.used && pt.x === x && pt.y === y);
      if (poi) {
        triggerPoiInteraction(poi);
      }
    }

    // 2b. Check Astral Fountain / Mana Source / Blessing Altar (Tower single-use per floor)
    if (WE_CORE.session.mode === "tower" && WE_CORE.session.fountains) {
      const fountain = WE_CORE.session.fountains.find(f => !f.used && f.x === x && f.y === y);
      if (fountain) {
        fountain.used = true;
        clearPlayerPath();
        playSFX("heal");
        if (fountain.kind === "mana") {
          for (const m of state.party) {
            if (m.hp > 0) {
              const st = computeStats(m);
              m.mp = Math.min(st.maxMp, m.mp + Math.floor(st.maxMp * 0.45));
            }
          }
          if (typeof spawnExploreBurst === "function") spawnExploreBurst(x, y, "#60a5fa");
          saveGame();
          showToast("💧 Source de Mana Astrale : +45% PM restaurés pour l'équipe !");
        } else if (fountain.kind === "blessing") {
          const rw = fountain.reward || { type: "shards", amount: 1, label: "💠 +1 Éclat d'Éveil" };
          const jewelBonusPct = typeof getTalentValue === "function" ? getTalentValue("tower_jewels") : 0;
          const jewelMult = 1 + jewelBonusPct / 100;
          let label = rw.label || "Bénédiction Astrale";
          if (rw.type === "jewels" && rw.jewels) {
            const scaled = {};
            const parts = [];
            for (const [k, v] of Object.entries(rw.jewels)) {
              const qty = jewelBonusPct > 0 ? Math.max(1, Math.round(v * jewelMult)) : v;
              scaled[k] = qty;
              const meta = resolveLootMeta(k, rw.label);
              parts.push(`${meta.icon} +${qty} ${meta.name}`);
            }
            if (typeof addJewelsToTowerChest === "function") addJewelsToTowerChest(WE_CORE.session.towerChest, scaled);
            if (parts.length > 0) label = parts.join(" • ");
          } else if (rw.type === "shards") {
            const amt = jewelBonusPct > 0 ? Math.max(1, Math.round((rw.amount || 1) * jewelMult)) : (rw.amount || 1);
            WE_CORE.session.towerChest.shards += amt;
            label = `💠 +${amt} Éclats d'Éveil`;
          } else {
            const amt = jewelBonusPct > 0 ? Math.max(1, Math.round((rw.amount || 20) * jewelMult)) : (rw.amount || 20);
            WE_CORE.session.towerChest.gold += amt;
            label = `🪙 +${amt} Or Astral`;
          }
          if (typeof spawnExploreBurst === "function") spawnExploreBurst(x, y, "#fbbf24");
          updateHudStrip();
          saveGame();
          showToast(`✨ Autel d'Éveil : ${label} ajouté au coffre temporaire !`);
        } else {
          for (const m of state.party) {
            if (m.hp > 0) {
              const st = computeStats(m);
              m.hp = Math.min(st.maxHp, m.hp + Math.floor(st.maxHp * 0.35));
              m.mp = Math.min(st.maxMp, m.mp + Math.floor(st.maxMp * 0.35));
            }
          }
          if (typeof spawnExploreBurst === "function") spawnExploreBurst(x, y, "#38bdf8");
          saveGame();
          showToast("⛲ Fontaine Astrale : +35% PV et PM restaurés pour l'équipe !");
        }
      }
    }


    // 2c. Check Sector Passages (T_PASSAGE) in Adventure
    if (WE_CORE.session.mode === "adventure" && (WE_CORE.session.sectorTransitionGuard || 0) <= 0 && Array.isArray(WE_CORE.session.passages)) {
      const psg = WE_CORE.session.passages.find(pt => pt.x === x && pt.y === y);
      if (psg) {
        clearPlayerPath();
        WE_CORE.session.queuedDir = null;
        WE_CORE.session.heldDir = null;
        transitionToSector(psg.targetSectorIndex);
        return;
      }
    }

    // 3. Check Boss Altar / Astral Staircase
    if (WE_CORE.session.bossEntity && !WE_CORE.session.bossEntity.engaged && x === WE_CORE.session.bossEntity.x && y === WE_CORE.session.bossEntity.y) {
      clearPlayerPath();
      if (WE_CORE.session.mode === "tower") {
        if (!WE_CORE.session.bossEntity.defeated) {
          clearHeldInputs();
          WE_CORE.session.bossEntity.engaged = true; // Anti double-trigger
          WE_CORE.session.paused = true;
          stopLoop();
          startTowerFloorEncounter(
            WE_CORE.session.floor,
            WE_CORE.session.bossEntity.rawMonsters,
            true,
            WE_CORE.session.bossEntity.id,
            WE_CORE.session.towerChest,
            WE_CORE.session.leaderUid
          );
          return;
        } else {
          // Staircase already unlocked -> re-open Stop or More modal
          clearHeldInputs();
          WE_CORE.session.paused = true;
          openTowerStopOrMoreModalFromExplore(WE_CORE.session.floor, { gold: 0, shards: 0 });
          return;
        }
      } else if (!WE_CORE.session.bossEntity.defeated) {
        clearHeldInputs();
        WE_CORE.session.bossEntity.engaged = true; // Anti double-trigger
        WE_CORE.session.paused = true;
        stopLoop();
        startWorldEncounter(WE_CORE.session.zone.id, WE_CORE.session.bossEntity.group, true, WE_CORE.session.bossEntity.id);
        return;
      }
    }

    // 4. Check Patrols (Adventure Wild Patrols or Tower Chest Patrols)
    const mob = WE_CORE.session.monsters.find(m => !m.defeated && !m.engaged && m.x === x && m.y === y);
    if (mob) {
      engagePatrolMob(mob);
      return;
    }

    // 5. Check Starting Tile (Campfire in Adventure or Astral Exit Portal in Tower)
    // Étape 4A : la sortie n'est plus automatique — réservée aux étages paliers / fin d'objectif
    if (x === WE_CORE.session.startX && y === WE_CORE.session.startY) {
      clearPlayerPath();
      if (isExtractionAllowed()) {
        promptExtractToCamp();
      } else if (WE_CORE.session.mode === "tower") {
        showToast(`🚫 Portail verrouillé : la sortie (STOP) n'est possible qu'aux étages multiples de 5 ou après la victoire sur le Gardien !`);
      } else {
        showToast(`🚫 Pas de sortie ici : revenez au Campement du secteur 1 ou battez le boss régional pour extraire !`);
      }
    }
  }

  function ensureZonedStelesInSession() {
    const sess = WE_CORE.session;
    if (!sess || sess.mode !== "adventure" || !Array.isArray(sess.pois)) return;
    if (sess.pois._zonedStelesApplied) return;
    sess.pois._zonedStelesApplied = true;

    const zoneId = sess.zone ? sess.zone.id : null;
    const steleDef = typeof getZonedSteleDef === "function" ? getZonedSteleDef(zoneId) : null;
    if (!steleDef) return;

    const steles = sess.pois.filter(pt => pt && pt.type === "stele");
    for (const st of steles) {
      const isRare = st.steleTier === "rare";
      st.steleId = steleDef.id;
      st.zoneId = zoneId;
      if (isRare) {
        const bRank = st.bonusRank || steleDef.bonusRank || null;
        st.steleTier = "rare";
        st.bonusRank = bRank;
        st.targetRanks = bRank ? [bRank] : (steleDef.preferredRanks || ["F"]);
        st.name = bRank ? `${steleDef.name} (Rang ${bRank})` : `${steleDef.name} (Supérieure)`;
        st.label = "🔥 Stèle Rare";
        st.rarity = "exceptional";
        st.accentColor = "#fb923c";
      } else {
        st.steleTier = "standard";
        st.targetRanks = Array.isArray(steleDef.preferredRanks) ? [...steleDef.preferredRanks] : ["F"];
        st.name = steleDef.name;
        st.label = steleDef.label || "🗿 Stèle";
        st.rarity = steleDef.rarity;
        st.accentColor = steleDef.accentColor;
      }
    }
  }

  function getNearbyUnusedPoi() {
    if (!WE_CORE.session || WE_CORE.session.mode !== "adventure" || !Array.isArray(WE_CORE.session.pois)) return null;
    ensureZonedStelesInSession();
    const p = WE_CORE.session.player;
    return WE_CORE.session.pois.find(pt => !pt.used && (Math.abs(p.x - pt.x) + Math.abs(p.y - pt.y) <= 1)) || null;
  }

  function updateInteractButton() {
    const btn = document.getElementById("explore-interact-btn");
    if (!btn || !WE_CORE.session) return;
    if (WE_CORE.session.paused || WE_CORE.session.chestOverlayOpen) {
      btn.classList.add("hidden"); btn.classList.remove("flex");
      return;
    }
    const nearby = getNearbyUnusedPoi();
    const nearChest = getNearbyUnopenedChest();
    if (nearby) {
      const lbl = isRpgFullscreenMode() ? String(nearby.label || "").replace(/\d+/g, "").trim() : nearby.label;
      btn.classList.remove("hidden"); btn.classList.add("flex");
      btn.innerHTML = `✨ Interagir <span class="text-[10px] opacity-90">(${lbl})</span>`;
    } else if (isPlayerNearMiniboss()) {
      btn.classList.remove("hidden"); btn.classList.add("flex");
      btn.innerHTML = `⚔️ Combattre <span class="text-[10px] opacity-90">(Miniboss)</span>`;
    } else if (nearChest) {
      btn.classList.remove("hidden"); btn.classList.add("flex");
      btn.innerHTML = isChestGuarded(nearChest)
        ? `🔒 Défier le Gardien`
        : (nearChest.guardedByMiniboss ? `👑 Ouvrir le Coffre` : `🔑 Ouvrir le coffre`);
    } else {
      btn.classList.add("hidden"); btn.classList.remove("flex");
    }
  }

  function triggerPoiInteraction(poi) {
    if (!WE_CORE.session || !poi || poi.used) return;
    poi.used = true;
    clearPlayerPath();
    clearHeldInputs();
    if (typeof spawnExploreBurst === "function") {
      const col = poi.type === "spring"
        ? "#34d399"
        : (poi.type === "stele" ? (poi.steleTier === "rare" ? "#fb923c" : "#e879f9") : "#fbbf24");
      spawnExploreBurst(poi.x, poi.y, col);
    }
    updateInteractButton();

    if (poi.type === "spring") {
      showToast("🌿 Source tarie : aucun soin ni recharge PM en Aventure.");
      return;
    }

    if (poi.type === "stele") {
      ensureZonedStelesInSession();
      playSFX("heal");
      if (!Array.isArray(state.discoveredRecipes)) state.discoveredRecipes = [];
      if (!Array.isArray(state.recipeHints)) state.recipeHints = [];
      if (!state.discoveredSteles || typeof state.discoveredSteles !== "object") state.discoveredSteles = {};

      const zoneId = poi.zoneId || (WE_CORE.session.zone && WE_CORE.session.zone.id) || "prairie";
      const zoneObj = WE_CORE.session.zone || (typeof ADVENTURE_ZONES !== "undefined" ? ADVENTURE_ZONES.find(z => z.id === zoneId) : null);
      const steleDef = typeof getZonedSteleDef === "function" ? getZonedSteleDef(zoneId) : null;
      const steleId = poi.steleId || (steleDef && steleDef.id) || `stele_${zoneId}`;
      const isRareStele = poi.steleTier === "rare";
      const baseTitle = (steleDef && steleDef.name) || poi.name || "Stèle du Grimoire";
      const bonusRank = poi.bonusRank || (steleDef && steleDef.bonusRank) || null;
      const steleTitle = isRareStele
        ? (bonusRank ? `${baseTitle} — Éclat Rang ${bonusRank}` : `${baseTitle} — Éclat Supérieur`)
        : baseTitle;
      const targetRanks = isRareStele
        ? (Array.isArray(poi.targetRanks) && poi.targetRanks.length > 0 ? poi.targetRanks : (bonusRank ? [bonusRank] : ((steleDef && steleDef.preferredRanks) || ["F"])))
        : ((steleDef && steleDef.preferredRanks) || ["F"]);
      const rankLabel = targetRanks.join("/");
      const isFirstDiscovery = !state.discoveredSteles[steleId];

      let rewardSummaryHtml = "";
      if (isFirstDiscovery && steleDef && steleDef.uniqueReward) {
        state.discoveredSteles[steleId] = true;
        const rew = steleDef.uniqueReward;
        if (rew.gold > 0) {
          WE_CORE.session.loot.gold += rew.gold;
        }
        if (rew.shards > 0) {
          state.awakeningShards = (state.awakeningShards || 0) + rew.shards;
        }
        if (rew.itemId && rew.itemQty > 0) {
          const isRelicBucket = rew.storage === "relics"
            || (typeof FORGE_MATERIALS !== "undefined" && Boolean(FORGE_MATERIALS[rew.itemId]))
            || (typeof AWAKENING_RELICS !== "undefined" && Boolean(AWAKENING_RELICS[rew.itemId]))
            || (typeof EVOLUTION_JEWELS !== "undefined" && Boolean(EVOLUTION_JEWELS[rew.itemId]));
          if (isRelicBucket) {
            if (!state.relics) state.relics = {};
            state.relics[rew.itemId] = (state.relics[rew.itemId] || 0) + rew.itemQty;
          } else {
            if (!state.inventory) state.inventory = {};
            state.inventory[rew.itemId] = (state.inventory[rew.itemId] || 0) + rew.itemQty;
          }
        }
        const totalSteles = (typeof ZONED_EXPLORATION_STELES !== "undefined" && Array.isArray(ZONED_EXPLORATION_STELES))
          ? ZONED_EXPLORATION_STELES.length
          : 7;
        const foundCount = Object.keys(state.discoveredSteles).filter(k => state.discoveredSteles[k]).length;
        rewardSummaryHtml = `
          <div class="bg-amber-950/45 border border-amber-400/50 rounded-lg p-2 mb-2.5 text-left">
            <div class="text-[10px] font-black uppercase tracking-wide text-amber-300">✨ Première découverte zonée (${foundCount}/${totalSteles})</div>
            <div class="text-xs font-extrabold text-white mt-0.5">🎁 ${rew.label}</div>
          </div>
        `;
      } else {
        const echoGold = (steleDef && steleDef.echoGold) || 90;
        WE_CORE.session.loot.gold += echoGold;
        const echoBorder = isRareStele ? "border-orange-400/60 bg-orange-950/35" : "border-fuchsia-400/40 bg-slate-900/80";
        const echoHeaderCol = isRareStele ? "text-orange-300" : "text-fuchsia-300";
        const echoTitle = isRareStele ? "🔥 Résonance de Stèle Rare" : "🔮 Écho de Stèle Zonée";
        rewardSummaryHtml = `
          <div class="${echoBorder} border rounded-lg p-2 mb-2.5 text-left">
            <div class="text-[10px] font-black uppercase tracking-wide ${echoHeaderCol}">${echoTitle}</div>
            <div class="text-xs font-bold text-amber-300 mt-0.5">🪙 +${echoGold} Or ajoutés au butin d'expédition</div>
          </div>
        `;
      }

      const unlockedRes = typeof unlockMysteryRecipeHint === "function"
        ? unlockMysteryRecipeHint({ ranks: targetRanks, zoneId, fallbackAllRanks: false })
        : { recipe: null };

      saveGame();
      updateHudStrip();
      if (typeof updateHUD === "function") updateHUD();

      const pick = unlockedRes && unlockedRes.recipe ? unlockedRes.recipe : null;
      const zoneBadge = zoneObj ? `<span class="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 border border-slate-600 text-slate-200 font-bold">🗺️ ${zoneObj.name}</span>` : "";
      const rareBadge = isRareStele
        ? `<span class="text-[10px] px-2 py-0.5 rounded-full bg-orange-950/85 border border-orange-400/75 text-orange-300 font-black">🔥 STÈLE EXCEPTIONNELLE • RANG ${rankLabel}</span>`
        : "";
      const titleClass = isRareStele ? "text-orange-400" : "text-fuchsia-300";
      const titleIcon = isRareStele ? "🔥" : "🗿";
      const cardClass = isRareStele ? "bg-[#1c1410] border-orange-400/75" : "bg-[#131924] border-fuchsia-400/60";
      const footerClass = isRareStele ? "text-orange-300/95" : "text-fuchsia-300/90";
      const loreHtml = (steleDef && steleDef.lore)
        ? `<p class="text-[11px] text-slate-300 italic mb-2.5 leading-snug">« ${steleDef.lore} »</p>`
        : "";

      if (pick) {
        const resMon = typeof MONSTER_DB !== "undefined" ? MONSTER_DB[pick.result] : null;
        const p1Mon = typeof MONSTER_DB !== "undefined" ? MONSTER_DB[pick.p1] : null;
        const p2Mon = typeof MONSTER_DB !== "undefined" ? MONSTER_DB[pick.p2] : null;
        const reqBadges = typeof formatRecipeReqBadges === "function" ? formatRecipeReqBadges(pick) : "";
        const targetLabel = resMon ? `${resMon.name} (Rang ${resMon.rank})` : pick.result;
        const parentsLabel = (p1Mon && p2Mon) ? `${p1Mon.name} + ${p2Mon.name}` : `${pick.p1} + ${pick.p2}`;
        const completedPrimaryNotice = (!isRareStele && unlockedRes.remainingAfter === 0 && bonusRank)
          ? `<div class="text-[10px] text-orange-300 font-bold bg-orange-950/40 border border-orange-400/40 rounded-lg px-2 py-1.5 mb-2.5">🔥 Tous les parchemins de Rang ${rankLabel} sont complets ! De très rares Stèles Orange (Rang ${bonusRank}) peuvent désormais apparaître ici.</div>`
          : "";

        openModal(`
          <div class="text-center">
            <div class="text-base font-black ${titleClass} mb-1">${titleIcon} ${steleTitle}</div>
            <div class="mb-2 flex flex-wrap justify-center gap-1">${zoneBadge}${rareBadge}</div>
            ${loreHtml}
            ${rewardSummaryHtml}
            <div class="${cardClass} p-3 rounded-lg border text-left space-y-1.5 mb-3">
              <div class="text-xs font-black text-amber-300">🎯 Recette révélée : ${targetLabel}</div>
              <div class="text-[11px] text-emerald-300 font-bold">🧬 Formule : ${parentsLabel} ${reqBadges}</div>
              <div class="text-[11px] text-slate-300 italic pt-1 border-t border-slate-800">« ${pick.hint || "Indice gravé dans la pierre ancienne."} »</div>
            </div>
            ${completedPrimaryNotice}
            <div class="text-[10px] ${footerClass} font-bold mb-3">📖 Indice enregistré dans le Grimoire !</div>
            <button onclick="closeModal()" class="rpg-btn rpg-btn-gold w-full py-2 text-xs">Continuer l'expédition</button>
          </div>
        `);
      } else {
        WE_CORE.session.loot.gold += 45;
        updateHudStrip();
        const rareHintHtml = (!isRareStele && bonusRank)
          ? `<div class="text-[10px] text-orange-300 font-bold mt-1.5">🔥 De très rares Stèles Orange (Rang ${bonusRank}) peuvent désormais apparaître dans cette région.</div>`
          : "";
        openModal(`
          <div class="text-center">
            <div class="text-base font-black ${titleClass} mb-1">${titleIcon} ${steleTitle}</div>
            <div class="mb-2 flex flex-wrap justify-center gap-1">${zoneBadge}${rareBadge}</div>
            ${loreHtml}
            ${rewardSummaryHtml}
            <div class="bg-[#131924] p-2.5 rounded-lg border border-amber-400/50 text-xs text-amber-200 font-bold mb-3">
              📖 Toutes les recettes de Rang ${rankLabel} sont déjà connues ! (+45 Or supplémentaires)
              ${rareHintHtml}
            </div>
            <button onclick="closeModal()" class="rpg-btn rpg-btn-gold w-full py-2 text-xs">Continuer l'expédition</button>
          </div>
        `);
      }
      return;
    }

    if (poi.type === "shrine") {
      playSFX("heal");
      WE_CORE.session.exploreBonus = { goldPct: 15, scoutPct: 10 };
      updateHudStrip();
      showToast("⚡ Autel de Chance activé : +15% Or & +10% Dressage pour cette expédition !");
    }
  }

  function interactWithNearbyPoi() {
    if (WE_CORE.session && WE_CORE.session.chestOverlayOpen) { closeChestLootOverlay(); return; }
    const poi = getNearbyUnusedPoi();
    if (poi) { triggerPoiInteraction(poi); return; }
    if (isPlayerNearMiniboss()) { engageMiniboss("action"); return; }
    const ch = getNearbyUnopenedChest();
    if (ch) { openChest(ch); return; }
    if (isPlayerNearGuardedChest()) engageMiniboss("chest");
  }

  function secureLootToState() {
    if (!WE_CORE.session) return { gold: 0, itemsSummary: [] };
    if (!state.inventory) state.inventory = {};
    if (!state.relics) state.relics = {};
    const goldSecured = WE_CORE.session.loot.gold;
    state.gold += goldSecured;
    const itemsSummary = [];
    for (const [itemId, qty] of Object.entries(WE_CORE.session.loot.items || {})) {
      if (!qty) continue;
      if (itemId === "forge_shard" || itemId === "forge_core" || (typeof FORGE_MATERIALS !== "undefined" && FORGE_MATERIALS[itemId])) {
        state.relics[itemId] = (state.relics[itemId] || 0) + qty;
        const matDef = (typeof FORGE_MATERIALS !== "undefined" && FORGE_MATERIALS[itemId]) ? FORGE_MATERIALS[itemId] : null;
        itemsSummary.push(`${qty}x ${matDef ? matDef.name : itemId}`);
      } else {
        state.inventory[itemId] = (state.inventory[itemId] || 0) + qty;
        const itName = (typeof SHOP_ITEMS !== "undefined" && SHOP_ITEMS[itemId]) ? SHOP_ITEMS[itemId].name : itemId;
        itemsSummary.push(`${qty}x ${itName}`);
      }
    }
    for (const [relicId, qty] of Object.entries(WE_CORE.session.loot.relics || {})) {
      if (!qty) continue;
      state.relics[relicId] = (state.relics[relicId] || 0) + qty;
      const matDef = (typeof FORGE_MATERIALS !== "undefined" && FORGE_MATERIALS[relicId]) ? FORGE_MATERIALS[relicId] : null;
      const relDef = (typeof AWAKENING_RELICS !== "undefined" && AWAKENING_RELICS[relicId]) ? AWAKENING_RELICS[relicId] : null;
      const rName = (matDef && matDef.name) || (relDef && relDef.name) || relicId;
      itemsSummary.push(`${qty}x ${rName}`);
    }
    WE_CORE.session.loot = { gold: 0, items: {}, relics: {} };
    return { gold: goldSecured, itemsSummary };
  }

  function promptExtractToCamp() {
    if (!WE_CORE.session) return;
    clearHeldInputs();
    if (!isExtractionAllowed()) {
      // Étape 4A : extraction réservée aux paliers / fin d'objectif (bouton masqué en jeu, garde de sécurité ici)
      if (WE_CORE.session.mode === "tower") {
        showToast(`🚫 Sortie (STOP) indisponible à l'étage ${WE_CORE.session.floor} : prochain palier à l'étage ${(Math.floor(WE_CORE.session.floor / 5) + 1) * 5} !`);
      } else {
        showToast("🚫 Extraction indisponible ici : revenez au Campement du secteur 1 ou battez le boss régional !");
      }
      return;
    }
    if (WE_CORE.session.mode === "tower") {
      const chest = WE_CORE.session.towerChest;
      const hasLoot = chest.gold > 0 || chest.shards > 0 || chest.xp > 0 || Object.values(chest.jewels || {}).some(v => v > 0);
      openModal(`
        <div class="text-center">
          <div class="text-base font-black text-cyan-300 mb-1">🌀 Portail de Sortie Astral (STOP)</div>
          <p class="text-xs text-slate-300 mb-3">
            ${hasLoot
              ? `Quitter la Tour d'Éveil maintenant et encaisser <b>100%</b> du coffre temporaire (<b>🪙 ${chest.gold} Or</b> • <b>💠 ${chest.shards} Éclats</b> + XP Chef) ?`
              : "Quitter l'exploration de la Tour d'Éveil et revenir au Dojo ?"}
          </p>
          <div class="grid grid-cols-2 gap-2">
            <button onclick="closeModal()" class="rpg-btn py-2 text-xs">Continuer l'Étage</button>
            <button onclick="closeModal(); WorldExplore.cashOutTowerFromExplore();" class="rpg-btn rpg-btn-gold py-2 text-xs">💰 Encaisser & Sortir</button>
          </div>
        </div>
      `);
      return;
    }

    const hasLoot = WE_CORE.session.loot.gold > 0 || Object.values(WE_CORE.session.loot.items || {}).some(v => v > 0) || Object.values(WE_CORE.session.loot.relics || {}).some(v => v > 0);
    openModal(`
      <div class="text-center">
        <div class="text-base font-black text-[#f5b942] mb-1">⛺ Retourner au Campement ?</div>
        <p class="text-xs text-slate-300 mb-3">
          ${hasLoot
            ? `Vous allez sécuriser <b>🪙 ${WE_CORE.session.loot.gold} Or</b> et <b>${(Object.values(WE_CORE.session.loot.items).reduce((a, b) => a + b, 0) + Object.values(WE_CORE.session.loot.relics || {}).reduce((a, b) => a + b, 0))} objet(s)</b> trouvés durant cette exploration.`
            : "Quitter l'exploration et revenir sur la carte du monde ?"}
        </p>
        <div class="grid grid-cols-2 gap-2">
          <button onclick="closeModal()" class="rpg-btn py-2 text-xs">Continuer</button>
          <button onclick="closeModal(); WorldExplore.extractSuccessfully(false);" class="rpg-btn rpg-btn-emerald py-2 text-xs">⛺ Rentrer</button>
        </div>
      </div>
    `);
  }

  function finalizeExploreExitToVillage(defaultSpawn, meta = {}, opts = null) {
    const safeOpts = (opts && typeof opts === "object") ? opts : {};
    if (safeOpts.skipVillageRedirect) return;
    const targetSpawn = safeOpts.spawnOverride || defaultSpawn;
    if (typeof window !== "undefined" && typeof window.returnToVillageSpawn === "function") {
      window.returnToVillageSpawn(targetSpawn, Object.assign({}, meta, safeOpts));
    } else {
      renderCurrentTab();
    }
  }

  function cashOutTowerFromExplore(opts = null) {
    if (!WE_CORE.session || WE_CORE.session.mode !== "tower") return;
    const chest = WE_CORE.session.towerChest;
    const hutGoldPct = HQ_BUILDINGS.slimeHut.goldPctByLevel[state.hq.slimeHut] || 0;
    const finalGold = Math.round(chest.gold * (1 + hutGoldPct / 100));
    const finalShards = chest.shards;
    const baseXp = chest.xp;
    const floorsCleared = (WE_CORE.session.bossEntity && WE_CORE.session.bossEntity.defeated) ? WE_CORE.session.floor : Math.max(0, WE_CORE.session.floor - 1);

    const committedExpJewels = typeof commitTowerJewelsToState === "function" ? commitTowerJewelsToState(chest.jewels, 1.0) : {};
    const expJewelLines = typeof formatJewelsSummary === "function" ? formatJewelsSummary(committedExpJewels) : [];
    state.gold += finalGold;
    state.awakeningShards = (state.awakeningShards || 0) + finalShards;
    if (floorsCleared > (state.towerBestFloor || 0)) {
      state.towerBestFloor = floorsCleared;
    }

    const leaderUid = WE_CORE.session.leaderUid;
    const lvUps = [];
    if (baseXp > 0) {
      for (const m of state.party) {
        const isLeader = m.uid === leaderUid;
        const monXp = isLeader ? Math.round(baseXp * 1.5) : baseXp;
        const g = grantXP(m, monXp);
        if (g > 0) {
          lvUps.push(`${getMonsterDisplayName(m.speciesId, m.evoStage || 0, false)} (+${g} niv.)`);
        }
      }
    }

    if (Array.isArray(state.party) && state.party.every(m => (Number(m.hp) || 0) > 0)) {
      healAllParty(true);
    }
    playSFX("victory");
    saveGame();
    if (typeof updateHUD === "function") updateHUD();
    stopLoop();
    WE_CORE.session = null;
    finalizeExploreExitToVillage("tower_door", { source: "tower", reason: "extract" }, opts);

    if (finalGold > 0 || finalShards > 0 || baseXp > 0 || expJewelLines.length > 0) {
      openModal(`
        <div class="text-center">
          <div class="text-base font-black text-[#f5b942] mb-1">💰 ASCENSION SÉCURISÉE (${floorsCleared > 0 ? `ÉTAGE ${floorsCleared}` : "RETRAIT"}) !</div>
          <div class="text-xs text-slate-300 mb-3">Vous quittez la Tour d'Éveil avec 100% de votre butin !</div>
          <div class="bg-[#131924] p-3 rounded-lg border border-amber-400/60 space-y-1 text-xs">
            <div class="font-black text-amber-300">+${finalGold} Or 🪙</div>
            <div class="font-black text-cyan-300">+${finalShards} Éclats d'Éveil 💠</div>
            ${expJewelLines.length > 0 ? `<div class="flex flex-wrap justify-center gap-1 pt-1">${expJewelLines.join(" • ")}</div>` : ""}
            ${baseXp > 0 ? `<div class="text-emerald-300">+${baseXp} XP équipe (+50% bonus Chef 👑)</div>` : ""}
            ${lvUps.length > 0 ? `<div class="text-emerald-400 font-bold pt-1">⬆️ ${lvUps.join(", ")}</div>` : ""}
          </div>
          <button onclick="closeModal();" class="rpg-btn rpg-btn-gold w-full py-2.5 text-sm mt-4">Parfait !</button>
        </div>
      `);
    }
  }

  function continueTowerNextFloorFromExplore() {
    if (!WE_CORE.session || WE_CORE.session.mode !== "tower") return;
    closeModal();
    const nextFloor = WE_CORE.session.floor + 1;
    const runState = {
      leaderUid: WE_CORE.session.leaderUid,
      leaderArchetype: WE_CORE.session.leaderArchetype,
      towerChest: WE_CORE.session.towerChest
    };
    startTower(nextFloor, runState);
  }

  function extractSuccessfully(bossDefeated = false, opts = null) {
    if (!WE_CORE.session) return;
    if (WE_CORE.session.mode === "tower") {
      cashOutTowerFromExplore(opts);
      return;
    }
    if (!bossDefeated && !isExtractionAllowed()) {
      showToast("🚫 Extraction indisponible ici : revenez au Campement du secteur 1 ou battez le boss régional !");
      return;
    }
    const zoneId = WE_CORE.session.zone.id;
    const zoneName = WE_CORE.session.zone.name;
    const { gold, itemsSummary } = secureLootToState();
    // Conservation stricte des PV/PM et K.O. au retour d'expédition (soins via Infirmerie ou objets uniquement)
    saveGame();
    if (typeof updateHUD === "function") updateHUD();
    stopLoop();
    WE_CORE.session = null;
    finalizeExploreExitToVillage("south_exit", { source: "adventure", reason: "extract", bossDefeated: Boolean(bossDefeated), zoneId }, opts);

    if (gold > 0 || itemsSummary.length > 0 || bossDefeated) {
      openModal(`
        <div class="text-center">
          <div class="text-base font-black text-emerald-400 mb-1">${bossDefeated ? "🏆 RÉGION CONQUISE !" : "⛺ EXPÉDITION SÉCURISÉE !"}</div>
          <div class="text-xs text-slate-300 mb-3">${zoneName}</div>
          <div class="bg-[#131924] p-3 rounded-lg border border-emerald-500/50 text-xs space-y-1 mb-4">
            <div class="text-amber-300 font-bold">🪙 +${gold} Or sécurisé</div>
            ${itemsSummary.length > 0 ? `<div class="text-cyan-300 font-bold">🎒 ${itemsSummary.join(", ")}</div>` : ""}
          </div>
          <button onclick="closeModal()" class="rpg-btn rpg-btn-gold w-full py-2 text-xs">Parfait !</button>
        </div>
      `);
    }
  }

  function mergeFloorGainIntoTowerChest(floorGain) {
    if (!WE_CORE.session || WE_CORE.session.mode !== "tower" || !floorGain || typeof floorGain !== "object") return;
    if (floorGain._mergedIntoTowerChest) return;
    if (!WE_CORE.session.towerChest || typeof WE_CORE.session.towerChest !== "object") {
      WE_CORE.session.towerChest = { gold: 0, shards: 0, xp: 0, jewels: {} };
    }
    if (!WE_CORE.session.towerChest.jewels || typeof WE_CORE.session.towerChest.jewels !== "object") {
      WE_CORE.session.towerChest.jewels = {};
    }
    const addGold = Math.max(0, Number(floorGain.gold !== undefined ? floorGain.gold : floorGain.patrolGold) || 0);
    const addShards = Math.max(0, Number(floorGain.shards) || 0);
    const addXp = Math.max(0, Number(floorGain.xp !== undefined ? floorGain.xp : floorGain.patrolXp) || 0);
    WE_CORE.session.towerChest.gold = (Number(WE_CORE.session.towerChest.gold) || 0) + addGold;
    WE_CORE.session.towerChest.shards = (Number(WE_CORE.session.towerChest.shards) || 0) + addShards;
    WE_CORE.session.towerChest.xp = (Number(WE_CORE.session.towerChest.xp) || 0) + addXp;
    if (floorGain.jewels && typeof floorGain.jewels === "object") {
      if (typeof addJewelsToTowerChest === "function") {
        addJewelsToTowerChest(WE_CORE.session.towerChest, floorGain.jewels);
      } else {
        for (const [k, v] of Object.entries(floorGain.jewels)) {
          const qty = Math.max(0, Number(v) || 0);
          if (qty > 0) {
            WE_CORE.session.towerChest.jewels[k] = (WE_CORE.session.towerChest.jewels[k] || 0) + qty;
          }
        }
      }
    }
    floorGain._mergedIntoTowerChest = true;
  }

  function onBattleWon(entityId, wasBoss, floorGain = null) {
    if (!WE_CORE.session) {
      renderCurrentTab();
      return;
    }
    WE_CORE.session.paused = false;
    clearHeldInputs();
    clearPlayerPath();
    WE_CORE.session.postBattleGrace = 1.1;

    // Stabilise les autres monstres vivants au retour sur la carte (évite blocage, verrou orphelin ou chaîne immédiate)
    if (WE_CORE.session.bossEntity && (!wasBoss || WE_CORE.session.bossEntity.id !== entityId)) {
      WE_CORE.session.bossEntity.engaged = false;
    }
    if (WE_CORE.session.minibossEntity && WE_CORE.session.minibossEntity.id !== entityId) {
      WE_CORE.session.minibossEntity.engaged = false;
      WE_CORE.session.minibossEntity.aggro = false;
    }
    if (Array.isArray(WE_CORE.session.monsters)) {
      for (const m of WE_CORE.session.monsters) {
        if (m.defeated || m.id === entityId) continue;
        m.engaged = false;
        m.aggro = false;
        m.alertTimer = 0;
        m.spawnGrace = 1.2;
        m.patrolTimer = 0.8 + Math.random() * 1.0;
      }
    }

    if (WE_CORE.session.mode === "tower") {
      // C3 : consolide de manière idempotente tous les gains (Patrouille ou Gardien) dans session.towerChest
      mergeFloorGainIntoTowerChest(floorGain);
      if (wasBoss) {
        if (WE_CORE.session.bossEntity) {
          WE_CORE.session.bossEntity.defeated = true;
          WE_CORE.session.bossEntity.engaged = false;
        }
        renderView();
        openTowerStopOrMoreModalFromExplore(WE_CORE.session.floor, floorGain || { gold: 0, shards: 0, xp: 0, jewels: {} });
        return;
      }
      const mob = Array.isArray(WE_CORE.session.monsters) ? WE_CORE.session.monsters.find(m => m.id === entityId) : null;
      if (mob) {
        mob.defeated = true;
        mob.alive = false;
        mob.aggro = false;
        mob.engaged = false;
      }
      renderView();
      return;
    }

    if (WE_CORE.session.minibossEntity && entityId === WE_CORE.session.minibossEntity.id) {
      WE_CORE.session.minibossEntity.defeated = true;
      WE_CORE.session.minibossEntity.alive = false;
      WE_CORE.session.minibossEntity.aggro = false;
      WE_CORE.session.minibossEntity.engaged = false;
      showToast("⚔️ Miniboss vaincu ! Le Coffre du Gardien est maintenant accessible !");
      renderView();
      return;
    }

    if (wasBoss) {
      if (WE_CORE.session.bossEntity) {
        WE_CORE.session.bossEntity.defeated = true;
        WE_CORE.session.bossEntity.engaged = false;
      }
      if (WE_CORE.session.zone && WE_CORE.session.zone.id) {
        if (!Array.isArray(state.clearedZoneBosses)) state.clearedZoneBosses = [];
        if (!state.clearedZoneBosses.includes(WE_CORE.session.zone.id)) {
          state.clearedZoneBosses.push(WE_CORE.session.zone.id);
          saveGame();
        }
      }
      extractSuccessfully(true);
      return;
    }
    const mob = Array.isArray(WE_CORE.session.monsters) ? WE_CORE.session.monsters.find(m => m.id === entityId) : null;
    if (mob) {
      mob.defeated = true;
      mob.alive = false;
      mob.aggro = false;
      mob.engaged = false;
    }
    renderView();
  }

  function markEntityPermanentlyRemoved(entityId) {
    if (!WE_CORE.session || !entityId) return false;
    let removed = false;
    if (Array.isArray(WE_CORE.session.monsters)) {
      const mob = WE_CORE.session.monsters.find(m => m.id === entityId);
      if (mob) {
        mob.defeated = true;
        mob.alive = false;
        mob.fled = true;
        mob.aggro = false;
        mob.engaged = false;
        mob.alertTimer = 0;
        removed = true;
      }
    }
    if (WE_CORE.session.minibossEntity && WE_CORE.session.minibossEntity.id === entityId) {
      WE_CORE.session.minibossEntity.defeated = true;
      WE_CORE.session.minibossEntity.alive = false;
      WE_CORE.session.minibossEntity.fled = true;
      WE_CORE.session.minibossEntity.aggro = false;
      WE_CORE.session.minibossEntity.engaged = false;
      removed = true;
    }
    return removed;
  }

  function onEntityEscaped(entityId = null) {
    if (!WE_CORE.session) {
      renderCurrentTab();
      return;
    }
    WE_CORE.session.paused = false;
    clearHeldInputs();
    clearPlayerPath();
    WE_CORE.session.postBattleGrace = 1.1;

    if (entityId) {
      markEntityPermanentlyRemoved(entityId);
    }
    if (WE_CORE.session.bossEntity) WE_CORE.session.bossEntity.engaged = false;
    if (WE_CORE.session.minibossEntity && !WE_CORE.session.minibossEntity.defeated) {
      WE_CORE.session.minibossEntity.engaged = false;
      WE_CORE.session.minibossEntity.aggro = false;
    }
    if (Array.isArray(WE_CORE.session.monsters)) {
      for (const m of WE_CORE.session.monsters) {
        if (m.defeated) continue;
        m.engaged = false;
        m.aggro = false;
        m.alertTimer = 0;
        m.spawnGrace = 1.2;
        m.patrolTimer = 0.8 + Math.random() * 1.0;
      }
    }
    renderView();
  }

  function onBattleFled(entityId = null, opts = null) {
    if (!WE_CORE.session) {
      renderCurrentTab();
      return;
    }
    WE_CORE.session.paused = false;
    clearHeldInputs();
    clearPlayerPath();
    WE_CORE.session.postBattleGrace = 1.4;

    if (entityId && opts && Array.isArray(opts.fledMetalSpecies) && opts.fledMetalSpecies.length > 0 && Array.isArray(WE_CORE.session.monsters)) {
      const mob = WE_CORE.session.monsters.find(m => m.id === entityId);
      if (mob && !mob.defeated) {
        const toRemove = [...opts.fledMetalSpecies];
        const filterList = (list) => {
          if (!Array.isArray(list)) return list;
          const rem = [...toRemove];
          return list.filter(entry => {
            const spId = entry && entry.speciesId;
            const idx = rem.indexOf(spId);
            if (idx !== -1 && (spId === "orb_bot" || spId === "gel_slime")) {
              rem.splice(idx, 1);
              return false;
            }
            return true;
          });
        };
        if (Array.isArray(mob.group)) mob.group = filterList(mob.group);
        if (Array.isArray(mob.rawMonsters)) mob.rawMonsters = filterList(mob.rawMonsters);
        const remaining = Array.isArray(mob.group) ? mob.group : (Array.isArray(mob.rawMonsters) ? mob.rawMonsters : []);
        if (remaining.length === 0) {
          markEntityPermanentlyRemoved(entityId);
        } else {
          mob.leadSpecies = remaining[0].speciesId || mob.leadSpecies;
          mob.hasShiny = remaining.some(g => g.shiny);
        }
      }
    }

    let relocatedOnFlee = false;
    if (WE_CORE.session.minibossEntity) {
      const mb = WE_CORE.session.minibossEntity;
      mb.engaged = false; mb.aggro = false;
      if (entityId === mb.id && WE_CORE.session.player) {
        const p = WE_CORE.session.player;
        const pVisX = p.visX !== undefined ? p.visX : p.x;
        const pVisY = p.visY !== undefined ? p.visY : p.y;
        if ((p.x === mb.x && p.y === mb.y) || Math.hypot(pVisX - mb.x, pVisY - mb.y) < 0.85) {
          const candidates = [
            { x: p.lastSafeTileX, y: p.lastSafeTileY },
            { x: Math.round(p.fromX), y: Math.round(p.fromY) },
            { x: mb.x, y: mb.y + 1 }, { x: mb.x, y: mb.y - 1 }, { x: mb.x - 1, y: mb.y }, { x: mb.x + 1, y: mb.y }
          ];
          const safe = candidates.find(c =>
            Number.isFinite(c.x) && Number.isFinite(c.y) &&
            (c.x !== mb.x || c.y !== mb.y) &&
            isWalkable(WE_CORE.session.grid, c.x, c.y) && !hasChestAt(c.x, c.y)
          );
          if (safe) {
            snapPlayerAndFollower(safe.x, safe.y, p.dir, safe.x, safe.y);
            relocatedOnFlee = true;
          }
        }
      }
    }
    if (!relocatedOnFlee && WE_CORE.session.player) {
      const p = WE_CORE.session.player;
      const f = WE_CORE.session.follower;
      const px = p.visX !== undefined ? p.visX : p.x;
      const py = p.visY !== undefined ? p.visY : p.y;
      const fx = f ? (f.visX !== undefined ? f.visX : f.x) : px;
      const fy = f ? (f.visY !== undefined ? f.visY : f.y) : py;
      snapPlayerAndFollower(px, py, p.dir, fx, fy);
    }
    if (WE_CORE.session.bossEntity) {
      WE_CORE.session.bossEntity.engaged = false;
    }
    if (Array.isArray(WE_CORE.session.monsters)) {
      for (const m of WE_CORE.session.monsters) {
        if (m.defeated) continue;
        m.engaged = false;
        m.aggro = false;
        m.alertTimer = 0;
        m.spawnGrace = 1.4;
        m.patrolTimer = 1.0 + Math.random() * 1.0;
      }
    }
    renderView();
  }

  function discardLootOnDefeat(opts = null) {
    if (!WE_CORE.session) return null;
    const lost = {
      gold: WE_CORE.session.loot.gold,
      itemsCount: (Object.values(WE_CORE.session.loot.items).reduce((a, b) => a + b, 0) + Object.values(WE_CORE.session.loot.relics || {}).reduce((a, b) => a + b, 0))
    };
    stopLoop();
    WE_CORE.session = null;
    if (opts && opts.spawnOverride && !opts.skipVillageRedirect) {
      finalizeExploreExitToVillage(opts.spawnOverride, { source: "adventure", reason: "defeat" }, opts);
    }
    return lost;
  }

  function closeOnTowerDefeat(opts = null) {
    stopLoop();
    WE_CORE.session = null;
    if (opts && opts.spawnOverride && !opts.skipVillageRedirect) {
      finalizeExploreExitToVillage(opts.spawnOverride, { source: "tower", reason: "defeat" }, opts);
    }
  }

  function isTileOccupiedByOtherMob(nx, ny, selfMob) {
    if (!WE_CORE.session) return false;
    if (WE_CORE.session.bossEntity && !WE_CORE.session.bossEntity.defeated && WE_CORE.session.bossEntity.x === nx && WE_CORE.session.bossEntity.y === ny) {
      return true;
    }
    if (WE_CORE.session.minibossEntity && !WE_CORE.session.minibossEntity.defeated && WE_CORE.session.minibossEntity.x === nx && WE_CORE.session.minibossEntity.y === ny) {
      return true;
    }
    return WE_CORE.session.monsters.some(other => other !== selfMob && !other.defeated && other.x === nx && other.y === ny);
  }

  function canMobStepTo(mob, nx, ny, isChasing) {
    if (!WE_CORE.session || !isWalkable(WE_CORE.session.grid, nx, ny)) return false;
    // Protéger la case de départ (campement / portail), les passages et l'autel du boss
    if (nx === WE_CORE.session.startX && ny === WE_CORE.session.startY) return false;
    if (WE_CORE.session.hasBoss && WE_CORE.session.bossX >= 0 && nx === WE_CORE.session.bossX && ny === WE_CORE.session.bossY) return false;
    if (Array.isArray(WE_CORE.session.passages) && WE_CORE.session.passages.some(ps => ps.x === nx && ps.y === ny)) return false;
    // Étape 4A : collision cohérente — aucune patrouille ne monte sur une case de coffre
    if (Array.isArray(WE_CORE.session.chests) && WE_CORE.session.chests.some(c => c.x === nx && c.y === ny)) return false;
    if (isTileOccupiedByOtherMob(nx, ny, mob)) return false;

    if (WE_CORE.session.mode === "tower" && mob.roomBounds) {
      const r = mob.roomBounds;
      const inRoom = nx > r.x && nx < r.x + r.w - 1 && ny > r.y && ny < r.y + r.h - 1;
      if (!inRoom) return false;
    } else if (!isChasing) {
      const maxRadius = WE_CORE.session.mode === "tower" ? 1.6 : 3.4;
      if (Math.hypot(nx - mob.homeX, ny - mob.homeY) > maxRadius) return false;
    }
    return true;
  }

  function findMobChaseStep(mob, targetX, targetY, isChasing = true, maxSteps = 10) {
    if (mob.x === targetX && mob.y === targetY) return null;

    const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0]].sort((a, b) => {
      const da = Math.hypot(targetX - (mob.x + a[0]), targetY - (mob.y + a[1]));
      const db = Math.hypot(targetX - (mob.x + b[0]), targetY - (mob.y + b[1]));
      return da - db;
    });
    const startKey = `${mob.x},${mob.y}`;
    const visited = new Set([startKey]);
    const queue = [{ x: mob.x, y: mob.y, dist: 0, firstStep: null }];

    while (queue.length > 0) {
      const curr = queue.shift();
      if (curr.dist >= maxSteps) continue;

      for (const [dx, dy] of dirs) {
        const nx = curr.x + dx;
        const ny = curr.y + dy;
        const key = `${nx},${ny}`;
        if (visited.has(key)) continue;

        const isTarget = (nx === targetX && ny === targetY);
        if (!isTarget && !canMobStepTo(mob, nx, ny, isChasing)) continue;

        visited.add(key);
        const firstStep = curr.firstStep || { nx, ny };
        if (isTarget) {
          return firstStep;
        }
        queue.push({ x: nx, y: ny, dist: curr.dist + 1, firstStep });
      }
    }

    return null;
  }

  function startMobStep(mob, nx, ny, duration) {
    mob.fromX = mob.visX !== undefined ? mob.visX : mob.x;
    mob.fromY = mob.visY !== undefined ? mob.visY : mob.y;
    mob.x = nx;
    mob.y = ny;
    mob.moveProgress = 0;
    mob.moveDuration = duration;
  }

  function updatePatrols(dt) {
    if (!WE_CORE.session || WE_CORE.session.paused || (typeof combat !== "undefined" && combat)) return;

    // Lot P1-2 : assainissement strict du delta-temps et des compteurs de grâce (anti undefined / NaN / pic veille mobile)
    const safeDt = (typeof dt === "number" && Number.isFinite(dt) && dt > 0) ? Math.min(dt, 0.1) : 0;

    if (!Number.isFinite(WE_CORE.session.postBattleGrace) || WE_CORE.session.postBattleGrace < 0) {
      WE_CORE.session.postBattleGrace = 0;
    } else if (WE_CORE.session.postBattleGrace > 0) {
      WE_CORE.session.postBattleGrace = Math.max(0, WE_CORE.session.postBattleGrace - safeDt);
    }

    if (WE_CORE.session.sectorTransitionGuard !== undefined && (!Number.isFinite(WE_CORE.session.sectorTransitionGuard) || WE_CORE.session.sectorTransitionGuard < 0)) {
      WE_CORE.session.sectorTransitionGuard = 0;
    }

    // Garde anti-verrou orphelin hors combat actif
    if (WE_CORE.session.bossEntity && !WE_CORE.session.bossEntity.defeated && WE_CORE.session.bossEntity.engaged) {
      WE_CORE.session.bossEntity.engaged = false;
    }
    if (isMinibossAlive()) {
      const mb = WE_CORE.session.minibossEntity;
      if (mb.engaged) mb.engaged = false;
      if (!Number.isFinite(mb.spawnGrace) || mb.spawnGrace < 0) mb.spawnGrace = 0;
      else if (mb.spawnGrace > 0) mb.spawnGrace = Math.max(0, mb.spawnGrace - safeDt);
      if (WE_CORE.session.player && WE_CORE.session.postBattleGrace <= 0) {
        const pVisX = WE_CORE.session.player.visX !== undefined ? WE_CORE.session.player.visX : WE_CORE.session.player.x;
        const pVisY = WE_CORE.session.player.visY !== undefined ? WE_CORE.session.player.visY : WE_CORE.session.player.y;
        if ((WE_CORE.session.player.x === mb.x && WE_CORE.session.player.y === mb.y) || Math.hypot(pVisX - mb.x, pVisY - mb.y) <= 0.68) {
          if (engageMiniboss("contact")) return;
        }
      }
    }

    if (!Array.isArray(WE_CORE.session.monsters) || !WE_CORE.session.player) return;

    const p = WE_CORE.session.player;
    const isTower = WE_CORE.session.mode === "tower";
    const detectRadius = isTower ? 4.5 : 8.5;
    const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0]];

    for (const mob of WE_CORE.session.monsters) {
      if (!mob || mob.defeated) continue;

      // Hors combat & hors pause : un drapeau engaged resté actif est forcément orphelin
      if (mob.engaged) {
        mob.engaged = false;
      }

      // Étape 4A : réinitialisation de secours — un monstre coincé sur une tuile non marchable
      // (ex. après fuite/transition) retourne à son point d'origine au lieu de rester figé.
      if (!isWalkable(WE_CORE.session.grid, mob.x, mob.y)) {
        const safeSpot = findNearestSafeSpot(mob.homeX, mob.homeY);
        mob.x = safeSpot.x;
        mob.y = safeSpot.y;
        mob.fromX = safeSpot.x;
        mob.fromY = safeSpot.y;
        mob.visX = safeSpot.x;
        mob.visY = safeSpot.y;
        mob.moveProgress = 1;
        mob.aggro = false;
        mob.alertTimer = 0;
        mob.spawnGrace = 1.0;
      }

      if (!Number.isFinite(mob.spawnGrace) || mob.spawnGrace < 0) {
        mob.spawnGrace = 0;
      } else if (mob.spawnGrace > 0) {
        mob.spawnGrace = Math.max(0, mob.spawnGrace - safeDt);
      }

      if (!Number.isFinite(mob.alertTimer) || mob.alertTimer < 0) {
        mob.alertTimer = 0;
      } else if (mob.alertTimer > 0) {
        mob.alertTimer = Math.max(0, mob.alertTimer - safeDt);
      }

      // Avancement fluide du déplacement en cours du monstre
      if (!Number.isFinite(mob.moveProgress) || mob.moveProgress < 0) {
        mob.moveProgress = 1;
      }
      if (mob.moveProgress < 1) {
        const dur = (Number.isFinite(mob.moveDuration) && mob.moveDuration > 0.01) ? mob.moveDuration : 0.28;
        mob.moveProgress = Math.min(1, mob.moveProgress + safeDt / dur);
      }

      const mVisX = mob.fromX !== undefined
        ? mob.fromX + (mob.x - mob.fromX) * mob.moveProgress
        : mob.x;
      const mVisY = mob.fromY !== undefined
        ? mob.fromY + (mob.y - mob.fromY) * mob.moveProgress
        : mob.y;
      mob.visX = mVisX;
      mob.visY = mVisY;

      // Distance joueur <-> monstre (coordonnées continues)
      const pVisX = p.visX !== undefined ? p.visX : p.x;
      const pVisY = p.visY !== undefined ? p.visY : p.y;
      const distToPlayer = Math.hypot(pVisX - mob.visX, pVisY - mob.visY);
      const distFromHome = Math.hypot(mob.x - mob.homeX, mob.y - mob.homeY);
      const playerOnSafeTile = (p.x === WE_CORE.session.startX && p.y === WE_CORE.session.startY) ||
                               (WE_CORE.session.hasBoss && WE_CORE.session.bossX >= 0 && p.x === WE_CORE.session.bossX && p.y === WE_CORE.session.bossY) ||
                               (Array.isArray(WE_CORE.session.passages) && WE_CORE.session.passages.some(ps => ps.x === p.x && ps.y === p.y));

      // Détection & attraction (Aggro persistante tant que le joueur n'est pas sur une case sûre ou qu'un chemin BFS existe)
      if (!playerOnSafeTile && WE_CORE.session.postBattleGrace <= 0 && mob.spawnGrace <= 0) {
        if (!mob.aggro && distToPlayer <= detectRadius) {
          mob.aggro = true;
          mob.alertTimer = 0.65; // Repère visuel '!' au déclenchement
          mob.patrolTimer = 0.22;
        }
      } else if (playerOnSafeTile && mob.aggro) {
        mob.aggro = false;
      }

      // Contact direct (tuile ou continu) avec le joueur -> engagement propre du combat
      if (WE_CORE.session.postBattleGrace <= 0 && ((mob.x === p.x && mob.y === p.y) || (!playerOnSafeTile && mob.spawnGrace <= 0 && distToPlayer <= 0.62))) {
        if (engagePatrolMob(mob)) return;
      }

      // Décision de pas uniquement quand le glissement précédent est terminé
      if (mob.moveProgress < 1) continue;

      if (!Number.isFinite(mob.patrolTimer)) {
        mob.patrolTimer = 0;
      }
      mob.patrolTimer -= safeDt;
      if (mob.patrolTimer > 0) continue;

      if (mob.aggro) {
        // Poursuite dirigée vers le joueur via mini-BFS borné pour contourner les obstacles
        const chaseBudget = isTower ? 12 : 16;
        const best = findMobChaseStep(mob, p.x, p.y, true, chaseBudget);

        if (best) {
          const stepDur = isTower ? 0.21 : 0.175;
          const nextCadence = isTower ? 0.22 : 0.16;
          startMobStep(mob, best.nx, best.ny, stepDur);
          mob.patrolTimer = nextCadence;
          if (best.nx === p.x && best.ny === p.y && WE_CORE.session.postBattleGrace <= 0) {
            checkTileInteractions();
            if (!WE_CORE.session || WE_CORE.session.paused || (typeof combat !== "undefined" && combat)) return;
          }
        } else {
          // Aucun chemin valide dans la limite : abandonne proprement l'aggro
          mob.aggro = false;
          mob.patrolTimer = 0.8 + Math.random() * 0.6;
        }
      } else {
        // Patrouille calme autour du point d'origine (ou retour fluide via mini-BFS si éloigné)
        let chosen = null;
        if (distFromHome > (isTower ? 1.6 : 3.2)) {
          chosen = findMobChaseStep(mob, mob.homeX, mob.homeY, true, 10);
          if (!chosen) {
            const homeDirs = dirs
              .map(([dx, dy]) => ({ nx: mob.x + dx, ny: mob.y + dy, d: Math.hypot(mob.homeX - (mob.x + dx), mob.homeY - (mob.y + dy)) }))
              .filter(c => canMobStepTo(mob, c.nx, c.ny, false))
              .sort((a, b) => a.d - b.d);
            if (homeDirs.length > 0) chosen = homeDirs[0];
          }
        } else {
          // Mélange léger des 4 directions pour patrouiller naturellement
          const shuffled = dirs.slice().sort(() => Math.random() - 0.5);
          for (const [dx, dy] of shuffled) {
            const nx = mob.x + dx;
            const ny = mob.y + dy;
            if (canMobStepTo(mob, nx, ny, false)) {
              chosen = { nx, ny };
              break;
            }
          }
        }

        if (chosen) {
          startMobStep(mob, chosen.nx, chosen.ny, 0.32);
          mob.patrolTimer = 1.1 + Math.random() * 1.4;
          if (chosen.nx === p.x && chosen.ny === p.y && WE_CORE.session.postBattleGrace <= 0) {
            checkTileInteractions();
            if (!WE_CORE.session || WE_CORE.session.paused || (typeof combat !== "undefined" && combat)) return;
          }
        } else {
          mob.patrolTimer = 1.0 + Math.random() * 1.0;
        }
      }
    }
  }

    return {
      isMinibossAlive,
      isPlayerNearMiniboss,
      escHtml,
      getChestAt,
      hasChestAt,
      isChestGuarded,
      getNearbyUnopenedChest,
      faceTile,
      isPlayerNearGuardedChest,
      engageMiniboss,
      engagePatrolMob,
      isExtractionAllowed,
      resolveLootMeta,
      detachChestOverlayKey,
      closeChestLootOverlay,
      showChestLootOverlay,
      openChest,
      checkTileInteractions,
      getNearbyUnusedPoi,
      updateInteractButton,
      triggerPoiInteraction,
      interactWithNearbyPoi,
      secureLootToState,
      promptExtractToCamp,
      finalizeExploreExitToVillage,
      cashOutTowerFromExplore,
      continueTowerNextFloorFromExplore,
      extractSuccessfully,
      mergeFloorGainIntoTowerChest,
      onBattleWon,
      markEntityPermanentlyRemoved,
      onEntityEscaped,
      onBattleFled,
      discardLootOnDefeat,
      closeOnTowerDefeat,
      isTileOccupiedByOtherMob,
      canMobStepTo,
      findMobChaseStep,
      startMobStep,
      updatePatrols
    };
  };
})();
