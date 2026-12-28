/* COMBAT ENGINE — END-OF-BATTLE, TOWER & DOJO INTER-ROUNDS (Lot Clean-2) */

function syncAlliesToState() {
  if (!combat || !Array.isArray(combat.allies)) return;
  for (const a of combat.allies) {
    const targetRef = a.ref || (typeof state !== "undefined" && state && Array.isArray(state.party)
      ? state.party.find(pm => pm && pm.uid === a.uid)
      : null);
    if (targetRef) {
      const maxHp = Math.max(1, Number(a.maxHp) || 1);
      const maxMp = Math.max(0, Number(a.maxMp) || 0);
      a.hp = Math.min(maxHp, Math.max(0, Math.floor(Number(a.hp) || 0)));
      a.mp = Math.min(maxMp, Math.max(0, Math.floor(Number(a.mp) || 0)));
      targetRef.hp = a.hp;
      targetRef.mp = a.hp <= 0 ? 0 : a.mp;
    }
  }
}

/* ============================================================================
   17. INTER-ROUND DOJO, TOWER "STOP OR MORE" & ADVENTURE ENDINGS (V3.2)
   ============================================================================ */
function addJewelsToTowerChest(chest, jewelsObj) {
  if (!chest || !jewelsObj) return;
  if (!chest.jewels) chest.jewels = {};
  for (const [k, v] of Object.entries(jewelsObj)) {
    if (v > 0) chest.jewels[k] = (chest.jewels[k] || 0) + v;
  }
}

function formatJewelsSummary(jewelsObj) {
  if (!jewelsObj || typeof EVOLUTION_JEWELS === "undefined") return [];
  const out = [];
  for (const [k, v] of Object.entries(jewelsObj)) {
    if (!v || v <= 0) continue;
    const def = EVOLUTION_JEWELS[k];
    if (k === "evo_jewel_prism") {
      out.push(`<span class="prism-jewel-anim text-[10px]">${def ? def.icon : "🌈"} +${v} ${def ? def.name : k}</span>`);
    } else {
      out.push(`${def ? def.icon : "💎"} +${v} ${def ? def.name : k}`);
    }
  }
  return out;
}

function commitTowerJewelsToState(jewelsObj, ratio = 1.0) {
  if (!jewelsObj || !state) return {};
  if (!state.relics) state.relics = {};
  const committed = {};
  for (const [k, v] of Object.entries(jewelsObj)) {
    const amt = ratio >= 1 ? Math.floor(v || 0) : Math.floor((v || 0) * ratio);
    if (amt > 0) {
      state.relics[k] = (state.relics[k] || 0) + amt;
      committed[k] = amt;
    }
  }
  return committed;
}

function openTowerStopOrMoreModalFromExplore(floorCleared, floorGain) {
  const towerSess = typeof WorldExplore !== "undefined" ? WorldExplore.getTowerSession() : null;
  if (!towerSess) return;
  openTowerStopOrMoreModal(floorCleared, floorGain, towerSess);
}

function openTowerStopOrMoreModal(floorCleared, floorGain, towerSess = null) {
  const herb = state.inventory.herb || 0;
  const dew = state.inventory.mana_dew || 0;
  const pot = state.inventory.potion || 0;
  const eth = state.inventory.ether || 0;
  const band = state.inventory.camp_bandage || 0;
  const elixir = state.inventory.heal_elixir || 0;
  const leaf = state.inventory.yggdrasil_leaf || 0;
  const nextFloor = floorCleared + 1;
  const nextLv = 12 + (nextFloor - 1) * 3;
  const chest = towerSess ? towerSess.towerChest : combat.towerChest;
  const safeGold = Math.floor(chest.gold * 0.25);
  const safeShards = Math.floor(chest.shards * 0.25);

  const partyUnits = towerSess
    ? state.party.map(m => {
        const st = computeStats(m);
        return {
          speciesId: m.speciesId,
          shiny: m.shiny,
          evoStage: m.evoStage || 0,
          name: getMonsterDisplayName(m.speciesId, m.evoStage || 0, false),
          hp: m.hp,
          maxHp: st.maxHp,
          mp: m.mp,
          maxMp: st.maxMp,
          injuredBattles: m.injuredBattles || 0
        };
      })
    : combat.allies;

  const alliesStatus = partyUnits.map((a, idx) => {
    const isInjured = ((a.injuredBattles || a.ref?.injuredBattles || 0) > 0);
    return `
    <div class="bg-[#131924] border border-slate-700 rounded-lg p-2 mb-1.5 flex items-center justify-between">
      <div class="flex items-center gap-2">
        ${renderMonsterSVG(a.speciesId, 30, false, a.shiny, a.evoStage || 0)}
        <div>
          <div class="text-xs font-black text-white">${a.name}${isInjured ? ` <span class="text-[9px] text-rose-300">🩹</span>` : ""}</div>
          <div class="text-[10px] text-emerald-400">PV: ${a.hp}/${a.maxHp} • <span class="text-sky-400">PM: ${a.mp}/${a.maxMp}</span></div>
        </div>
      </div>
      <div class="flex flex-wrap justify-end gap-1 max-w-[160px]">
        ${a.hp <= 0 ? `
          <button onclick="useTowerInterItem(${idx}, 'yggdrasil_leaf', ${floorCleared})" ${leaf <= 0 ? "disabled" : ""} class="rpg-btn px-1.5 py-1 text-[10px] border-lime-400/50">🍃 (${leaf})</button>
        ` : `
          <button onclick="useTowerInterItem(${idx}, 'herb', ${floorCleared})" ${herb <= 0 || a.hp >= a.maxHp ? "disabled" : ""} class="rpg-btn px-1.5 py-1 text-[10px]">🌿 (${herb})</button>
          <button onclick="useTowerInterItem(${idx}, 'potion', ${floorCleared})" ${pot <= 0 || a.hp >= a.maxHp ? "disabled" : ""} class="rpg-btn px-1.5 py-1 text-[10px]">🧪 (${pot})</button>
          <button onclick="useTowerInterItem(${idx}, 'mana_dew', ${floorCleared})" ${dew <= 0 || a.mp >= a.maxMp ? "disabled" : ""} class="rpg-btn px-1.5 py-1 text-[10px]">🫐 (${dew})</button>
          <button onclick="useTowerInterItem(${idx}, 'ether', ${floorCleared})" ${eth <= 0 || a.mp >= a.maxMp ? "disabled" : ""} class="rpg-btn px-1.5 py-1 text-[10px]">💧 (${eth})</button>
          ${isInjured ? `<button onclick="useTowerInterItem(${idx}, 'camp_bandage', ${floorCleared})" ${band <= 0 ? "disabled" : ""} class="rpg-btn px-1.5 py-1 text-[10px]">🩹 (${band})</button>` : ""}
          <button onclick="useTowerInterItem(${idx}, 'heal_elixir', ${floorCleared})" ${elixir <= 0 || (a.hp >= a.maxHp && a.mp >= a.maxMp && !isInjured) ? "disabled" : ""} class="rpg-btn px-1.5 py-1 text-[10px] border-emerald-500/50">💉 (${elixir})</button>
        `}
      </div>
    </div>
  `;
  }).join("");

  const stopAction = towerSess ? "closeModal(); WorldExplore.cashOutTowerFromExplore();" : "cashOutTower()";
  const moreAction = towerSess ? "WorldExplore.continueTowerNextFloorFromExplore()" : "continueTowerNextFloor()";

  openModal(`
    <div class="text-center mb-2">
      ${floorGain?.metalXp ? `<div class="text-xs text-slate-100 font-bold mb-2">✨ Bonus Métal ×${METAL_XP_MULT} : +${floorGain.metalXp} XP au coffre</div>` : ""}
      <div class="text-xs font-black text-cyan-300 uppercase">🗼 Escalier de l'Étage ${floorCleared} Débloqué !</div>
      ${(floorGain.gold > 0 || floorGain.shards > 0)
        ? `<div class="text-[11px] text-emerald-300 mt-0.5">+${floorGain.gold} Or • +${floorGain.shards} Éclats 💠 ajoutés au coffre</div>`
        : `<div class="text-[11px] text-slate-300 mt-0.5">Choisissez d'encaisser ou de monter à l'étage supérieur</div>`}
    </div>

    <div class="bg-[#131924] border-2 border-amber-400/70 rounded-lg p-2.5 mb-2.5 text-center">
      <div class="text-[10px] font-bold text-slate-300 uppercase">Coffre Temporaire Accumulé</div>
      <div class="text-base font-black text-amber-300 mt-0.5">🪙 ${chest.gold} Or  •  <span class="text-cyan-300">💠 ${chest.shards} Éclats</span></div>
      ${formatJewelsSummary(chest.jewels).length > 0 ? `<div class="flex flex-wrap justify-center gap-1.5 mt-1.5 text-[11px] font-bold text-slate-100">${formatJewelsSummary(chest.jewels).join(" • ")}</div>` : ""}
      <div class="text-[9px] text-rose-300 mt-1">⚠️ En cas de défaite à l'étage ${nextFloor}, vous perdrez 75% du coffre (conservé : 25% = 🪙 ${safeGold} • 💠 ${safeShards}) et l'XP bonus du Chef.</div>
    </div>

    <div class="text-[10px] font-bold text-amber-200 mb-1">🎒 Objets utilisables avant le choix :</div>
    ${alliesStatus}

    <div class="grid grid-cols-2 gap-2 mt-3">
      <button onclick="${stopAction}" class="rpg-btn rpg-btn-gold py-2.5 px-2 text-xs leading-tight">
        💰 STOP (Encaisser)<br/><span class="text-[9px] font-normal">100% butin + XP Chef</span>
      </button>
      <button onclick="${moreAction}" class="rpg-btn rpg-btn-orange py-2.5 px-2 text-xs leading-tight">
        🔥 ENCORE (Étage ${nextFloor})<br/><span class="text-[9px] font-normal">Donjon Niv. ${nextLv}+</span>
      </button>
    </div>
  `);
}

function applyElixirCureToCombatUnit(a) {
  if (!a) return;
  if (a.ref) {
    a.ref.injuredBattles = 0;
    const rebuilt = typeof buildCombatUnit === "function"
      ? buildCombatUnit(a.ref, false, combat?.leaderArchetype || null)
      : computeStats(a.ref);
    a.maxHp = rebuilt.maxHp;
    a.maxMp = rebuilt.maxMp;
    a.atk = rebuilt.atk;
    a.def = rebuilt.def;
    a.agi = rebuilt.agi;
  }
  a.injuredBattles = 0;
  a.hp = a.maxHp;
  a.mp = a.maxMp;
  if (a.ref) {
    a.ref.hp = a.maxHp;
    a.ref.mp = a.maxMp;
  }
}

function useTowerInterItem(allyIdx, itemId, floorCleared) {
  const towerSess = typeof WorldExplore !== "undefined" ? WorldExplore.getTowerSession() : null;
  if (!state.inventory[itemId] || state.inventory[itemId] <= 0) return;

  if (towerSess && !combat) {
    const m = state.party[allyIdx];
    if (!m) return;
    if (itemId === "yggdrasil_leaf") { if (m.hp > 0) return; }
    else if (m.hp <= 0) return;
    const st = computeStats(m);
    const isInjured = (m.injuredBattles || 0) > 0;
    if ((itemId === "herb" || itemId === "potion") && m.hp >= st.maxHp) return;
    if ((itemId === "mana_dew" || itemId === "ether") && m.mp >= st.maxMp) return;
    if (itemId === "camp_bandage" && !isInjured) return;
    if (itemId === "heal_elixir" && m.hp >= st.maxHp && m.mp >= st.maxMp && !isInjured) return;
    state.inventory[itemId]--;
    playSFX("heal");
    if (itemId === "herb" || itemId === "potion") {
      m.hp = Math.min(st.maxHp, m.hp + Math.max(1, Math.floor(st.maxHp * (itemId === "herb" ? 0.20 : 0.60))));
    } else if (itemId === "mana_dew" || itemId === "ether") {
      m.mp = Math.min(st.maxMp, m.mp + Math.max(1, Math.floor(st.maxMp * (itemId === "mana_dew" ? 0.20 : 0.60))));
    } else if (itemId === "camp_bandage") {
      m.injuredBattles = 0;
    } else if (itemId === "yggdrasil_leaf") {
      m.hp = Math.max(1, Math.floor(st.maxHp * 0.50));
    } else if (itemId === "heal_elixir") {
      m.injuredBattles = 0;
      const healedSt = computeStats(m);
      m.hp = healedSt.maxHp;
      m.mp = healedSt.maxMp;
    }
    saveGame();
    openTowerStopOrMoreModal(floorCleared, { gold: 0, shards: 0 }, towerSess);
    return;
  }

  const a = combat && combat.allies[allyIdx];
  if (!a) return;
  if (itemId === "yggdrasil_leaf") { if (a.hp > 0) return; }
  else if (a.hp <= 0) return;
  const isInjured = ((a.injuredBattles || a.ref?.injuredBattles || 0) > 0);
  if ((itemId === "herb" || itemId === "potion") && a.hp >= a.maxHp) return;
  if ((itemId === "mana_dew" || itemId === "ether") && a.mp >= a.maxMp) return;
  if (itemId === "camp_bandage" && !isInjured) return;
  if (itemId === "heal_elixir" && a.hp >= a.maxHp && a.mp >= a.maxMp && !isInjured) return;
  state.inventory[itemId]--;
  playSFX("heal");
  if (itemId === "herb" || itemId === "potion") {
    a.hp = Math.min(a.maxHp, a.hp + Math.max(1, Math.floor(a.maxHp * (itemId === "herb" ? 0.20 : 0.60))));
  } else if (itemId === "mana_dew" || itemId === "ether") {
    a.mp = Math.min(a.maxMp, a.mp + Math.max(1, Math.floor(a.maxMp * (itemId === "mana_dew" ? 0.20 : 0.60))));
  } else if (itemId === "camp_bandage") {
    if (a.ref) a.ref.injuredBattles = 0;
    a.injuredBattles = 0;
  } else if (itemId === "yggdrasil_leaf") {
    a.hp = Math.max(1, Math.floor(a.maxHp * 0.50));
  } else if (itemId === "heal_elixir") {
    applyElixirCureToCombatUnit(a);
  }
  saveGame();
  openTowerStopOrMoreModal(floorCleared, { gold: 0, shards: 0 });
}

function cashOutTower() {
  if (!combat || combat.mode !== "tower") return;
  closeModal();
  syncAlliesToState();
  const chest = combat.towerChest;
  const hutGoldPct = HQ_BUILDINGS.slimeHut.goldPctByLevel[state.hq.slimeHut] || 0;
  const finalGold = Math.round(chest.gold * (1 + hutGoldPct / 100));
  const finalShards = chest.shards;
  // Apply the same long-term XP pacing to secured Tower rewards.
  const baseXp = Math.max(1, Math.round(chest.xp * 0.65));
  const floorsDone = combat.wave;

  const committedJewels = commitTowerJewelsToState(chest.jewels, 1.0);
  const jewelLines = formatJewelsSummary(committedJewels);
  state.gold += finalGold;
  state.awakeningShards = (state.awakeningShards || 0) + finalShards;
  if (floorsDone > (state.towerBestFloor || 0)) {
    state.towerBestFloor = floorsDone;
  }

  const leaderUid = combat.leaderUid;
  const lvUps = [];
  for (const m of state.party) {
    const isLeader = m.uid === leaderUid;
    const monXp = isLeader ? Math.round(baseXp * 1.5) : baseXp;
    const g = grantXP(m, monXp);
    if (g > 0) {
      lvUps.push(`${getMonsterDisplayName(m.speciesId, m.evoStage || 0, false)} (+${g} niv.)`);
    }
  }

  if (Array.isArray(state.party) && state.party.every(m => (Number(m.hp) || 0) > 0)) {
    healAllParty(true);
  }
  if (typeof window !== "undefined" && typeof window.stopMusic === "function") window.stopMusic();
  if (typeof ArenaCanvas !== "undefined" && ArenaCanvas && typeof ArenaCanvas.unmount === "function") {
    try { ArenaCanvas.unmount(); } catch (_) {}
  }
  playSFX("victory");
  saveGame();
  combat = null;

  openModal(`
    <div class="text-center">
      <div class="text-base font-black text-[#f5b942] mb-1">💰 ASCENSION SÉCURISÉE (ÉTAGE ${floorsDone}) !</div>
      <div class="text-xs text-slate-300 mb-3">Vous quittez la Tour d'Éveil avec 100% de votre butin !</div>
      <div class="bg-[#131924] p-3 rounded-lg border border-amber-400/60 space-y-1 text-xs">
        <div class="font-black text-amber-300">+${finalGold} Or 🪙</div>
        <div class="font-black text-cyan-300">+${finalShards} Éclats d'Éveil 💠</div>
        ${jewelLines.length > 0 ? `<div class="flex flex-wrap justify-center gap-1 pt-1">${jewelLines.join(" • ")}</div>` : ""}
        <div class="text-emerald-300">+${baseXp} XP équipe (+50% bonus Chef 👑)</div>
        ${lvUps.length > 0 ? `<div class="text-emerald-400 font-bold pt-1">⬆️ ${lvUps.join(", ")}</div>` : ""}
      </div>
      <button onclick="exitCombatToVillageSpawn('tower_door', { source: 'tower', reason: 'extract' });" class="rpg-btn rpg-btn-gold w-full py-2.5 text-sm mt-4">Parfait !</button>
    </div>
  `);
}

function continueTowerNextFloor() {
  if (!combat || combat.mode !== "tower") return;
  closeModal();
  playSFX("click");
  combat.wave++;
  const nextEn = generateTowerFloorEnemies(combat.wave);
  nextEn.forEach(e => discoverSpecies(e.speciesId));
  combat.enemies = nextEn.map(e => buildCombatUnit(e, true, null, combat.wave));
  combat.allies.forEach(a => { a.tension = 0; });
  combat.logs.push(`🔥 ENCORE ! Ascension vers l'Étage ${combat.wave} (Niv. ${Math.min(99, Math.round(10 + (combat.wave - 1) * 1.8))}) !`);
  resetAllyTurnActions(); advanceToNextLivingAlly(0);
  syncCombatMusic();
  renderCombat();
  if (state.autoBattle) setTimeout(runAutoInput, 350);
}

function openDojoInterRoundModal(xpGain, nextRoundNum, lvUps = null) {
  if (!combat) return;
  if (Array.isArray(lvUps)) combat.dojoInterLvUps = lvUps;
  const shownLvUps = Array.isArray(lvUps) ? lvUps : (combat.dojoInterLvUps || []);
  const recovPct = getTalentValue("dojo_recovery");

  const alliesStatus = combat.allies.map(a => {
    const isInjured = ((a.injuredBattles || a.ref?.injuredBattles || 0) > 0);
    return `
    <div class="bg-[#131924] border border-slate-700 rounded-lg p-2 mb-1.5 flex items-center justify-between">
      <div class="flex items-center gap-2">
        ${renderMonsterSVG(a.speciesId, 30, false, a.shiny, a.evoStage || 0)}
        <div>
          <div class="text-xs font-black text-white">${a.name}${isInjured ? ` <span class="text-[9px] text-rose-300">🩹</span>` : ""}</div>
          <div class="text-[10px] text-emerald-400">PV: ${a.hp}/${a.maxHp} • <span class="text-sky-400">PM: ${a.mp}/${a.maxMp}</span></div>
        </div>
      </div>
      <span class="text-[10px] font-bold ${a.hp > 0 ? "text-slate-300" : "text-rose-400"}">${a.hp > 0 ? "Prêt" : "K.O."}</span>
    </div>
  `;
  }).join("");

  openModal(`
    <h3 class="text-sm font-black text-[#f5b942] mb-1">🏆 Manche ${nextRoundNum - 1}/3 Remportée !</h3>
    <p class="text-[10px] text-slate-300 mb-2">
      +${xpGain} XP • ${recovPct > 0 ? `<span class="text-emerald-300">Logistique Dojo : +${recovPct}% PV/PM récupérés.</span>` : "Aucun soin auto entre les manches."}
    </p>
    ${shownLvUps.length > 0 ? `<div class="text-[10px] text-emerald-400 font-bold mb-2">⬆️ ${shownLvUps.join(", ")}</div>` : ""}
    <div class="text-[11px] font-bold text-rose-300 mb-1.5">🚫 Objets interdits dans l'Arène — État de l'équipe :</div>
    ${alliesStatus}
    <button onclick="proceedDojoNextRound(${nextRoundNum})" class="rpg-btn rpg-btn-gold w-full py-2.5 text-xs mt-3">
      ⚔️ Lancer la Manche ${nextRoundNum}/3
    </button>
  `);
}

function useDojoInterItem() {
  showToast("🚫 Les objets sont interdits dans l'Arène !");
}

function proceedDojoNextRound(nextRoundNum) {
  if (!combat || combat.mode !== "dojo") return;
  combat.dojoInterLvUps = [];
  closeModal();
  playSFX("click");
  const dt = combat.dojoTourney;
  combat.wave = nextRoundNum;
  combat.roundBanner = {
    round: nextRoundNum,
    total: 3,
    ruleText: (dt && dt.ruleText) || "",
    isFinal: nextRoundNum === 3
  };
  const dojoPlus = Number.isFinite(Number(dt.enemyPlus)) ? dt.enemyPlus : Math.floor(dt.idx / 2);
  const dojoSeal = dt.enemySeal || "standard";
  const nextEn = dt.rounds[nextRoundNum - 1].map(e => {
    const e1 = typeof getEvo1RequiredLevel === "function" ? getEvo1RequiredLevel(e.id) : 25;
    const e2 = typeof getEvo2Requirement === "function" ? getEvo2Requirement(e.id).reqLv : 38;
    const stg = e.lv >= e2 ? 2 : (e.lv >= e1 ? 1 : 0);
    return createMonsterInstance(e.id, e.lv, dojoPlus, { evoStage: stg, seal: dojoSeal });
  });
  nextEn.forEach(e => discoverSpecies(e.speciesId));
  const dojoLeaderHpMult = nextRoundNum === 2 ? 1.25 : (nextRoundNum === 3 ? 1.45 : 1.0);
  combat.enemies = nextEn.map((e, idx) => buildCombatUnit(e, true, null, 0, idx === 0 ? dojoLeaderHpMult : 1.0));
  const roundTag = formatDojoRoundLabel(nextRoundNum);
  combat.logs.push(`🥋 ${roundTag} — En garde !${dt && dt.ruleText ? ` (${dt.ruleText})` : ""}`);
  resetAllyTurnActions(); advanceToNextLivingAlly(0);
  renderCombat();
  if (state.autoBattle) setTimeout(runAutoInput, 350);
}

function rollSlimeHutDrop(baseGoldRef = 0) {
  const hutLv = state.hq.slimeHut || 1;
  const winsNeeded = HQ_BUILDINGS.slimeHut.winsPerDropByLevel[hutLv] || 5;
  state.hq.slimeHutWinCounter = (state.hq.slimeHutWinCounter || 0) + 1;
  if (state.hq.slimeHutWinCounter >= winsNeeded) {
    state.hq.slimeHutWinCounter = 0;
    const r = Math.random();
    if (r < 0.55) {
      // 55% : bourse d'Or bonus calibrée (Profil B)
      const bonusGold = Math.max(12, Math.round(8 + hutLv * 4 + (Number(baseGoldRef) || 0) * 0.15));
      state.gold = (state.gold || 0) + bonusGold;
      return { isGold: true, gold: bonusGold, icon: "🪙", name: `${bonusGold} Or` };
    }
    // 45% : consommable par paliers (30% petits, 13% moyens, 2% très rares : 1% Élixir / 1% Feuille)
    const itemKey =
      r < 0.67 ? "herb" :
      r < 0.74 ? "mana_dew" :
      r < 0.80 ? "camp_bandage" :
      r < 0.85 ? "smoke_bomb" :
      r < 0.89 ? "potion" :
      r < 0.925 ? "meat" :
      r < 0.95 ? "scale_brew" :
      r < 0.965 ? "ether" :
      r < 0.98 ? "fury_berry" :
      r < 0.99 ? "heal_elixir" :
      "yggdrasil_leaf";
    state.inventory[itemKey] = (state.inventory[itemKey] || 0) + 1;
    return SHOP_ITEMS[itemKey];
  }
  return null;
}

function distributeWaveXpToPartyAndReserve(xpAmount, lvUpsList) {
  for (const m of state.party) {
    if (m.hp > 0) {
      const prevLv = m.level;
      const g = grantXP(m, xpAmount);
      if (g > 0) {
        const dispName = getMonsterDisplayName(m.speciesId, m.evoStage || 0, false);
        const autoEvoDone = typeof consumeJustEvolvedFlag === "function"
          ? consumeJustEvolvedFlag(m)
          : false;
        const req1 = typeof getEvo1RequiredLevel === "function" ? getEvo1RequiredLevel(m) : 25;
        const req2Info = typeof getEvo2Requirement === "function" ? getEvo2Requirement(m) : { reqLv: 38, jewelId: "evo_jewel_blue", jewelQty: 15 };
        const evoReady = !autoEvoDone && (((m.evoStage || 0) === 0 && prevLv < req1 && m.level >= req1) || ((m.evoStage || 0) === 1 && prevLv < req2Info.reqLv && m.level >= req2Info.reqLv && ((state.relics && state.relics[req2Info.jewelId]) || 0) >= req2Info.jewelQty));
        const suffix = autoEvoDone ? " • ✨ Évolué Évo I !" : (evoReady ? " • ✨ Évo dispo!" : "");
        lvUpsList.push(`${dispName} (+${g} niv.${suffix})`);
      }
    }
  }
  const trLv = state.hq.training || 1;
  const campRatio = (HQ_BUILDINGS.training.xpPctByLevel[trLv] || 30) / 100;
  const reserveRatio = getTalentValue("reserve_xp") / 100;
  const campXp = !xpAmount ? 0 : Math.max(1, Math.floor(xpAmount * campRatio));
  const reserveXp = !xpAmount ? 0 : Math.max(1, Math.floor(xpAmount * reserveRatio));

  for (const rm of state.reserve) {
    if (state.hq.trainingSlots.includes(rm.uid)) {
      grantXP(rm, campXp);
    } else {
      grantXP(rm, reserveXp);
    }
  }
  return { campXp, reserveXp };
}

function exitCombatToVillageSpawn(spawnMode, opts = {}) {
  if (typeof ArenaCanvas !== "undefined" && ArenaCanvas && typeof ArenaCanvas.unmount === "function") {
    try { ArenaCanvas.unmount(); } catch (_) {}
  }
  if (typeof window !== "undefined" && typeof window.returnToVillageSpawn === "function") {
    window.returnToVillageSpawn(spawnMode, opts);
    return;
  }
  closeModal();
  renderCurrentTab();
}
if (typeof window !== "undefined") {
  window.exitCombatToVillageSpawn = exitCombatToVillageSpawn;
}

function checkBattleEnd() {
  if (!combat) return false;
  // === TEAM DEFEAT ===
  if (combat.allies.every(a => a.hp <= 0)) {
    syncAlliesToState();
    if (typeof window !== "undefined" && typeof window.stopMusic === "function") window.stopMusic();
    playSFX("defeat");

    // 1. TOWER DEFEAT: No injury, no personal gold lost, team healed, keeps 25% of temporary chest
    if (combat.mode === "tower") {
      healAllParty(true);
      const floorFailed = combat.wave;
      const keptGold = Math.floor(combat.towerChest.gold * 0.25);
      const keptShards = Math.floor(combat.towerChest.shards * 0.25);
      const keptJewels = commitTowerJewelsToState(combat.towerChest.jewels, 0.25);
      const keptJewelLines = formatJewelsSummary(keptJewels);
      state.gold += keptGold;
      state.awakeningShards = (state.awakeningShards || 0) + keptShards;
      if (floorFailed - 1 > (state.towerBestFloor || 0)) {
        state.towerBestFloor = floorFailed - 1;
      }
      if (typeof ArenaCanvas !== "undefined" && ArenaCanvas && typeof ArenaCanvas.unmount === "function") {
        try { ArenaCanvas.unmount(); } catch (_) {}
      }
      if (typeof WorldExplore !== "undefined" && WorldExplore.closeOnTowerDefeat) {
        WorldExplore.closeOnTowerDefeat({ skipVillageRedirect: true });
      }
      saveGame();
      combat = null;
      openModal(`
        <div class="text-center">
          <div class="text-lg font-black text-rose-400 mb-1">💀 Chute à l'Étage ${floorFailed}...</div>
          <p class="text-xs text-slate-300 mb-3">
            Risque isolé de la Tour : aucune blessure, aucun Or personnel perdu et équipe soignée.<br/>
            Vous perdez 75% du coffre temporaire et l'XP bonus du Chef, mais conservez <b>25%</b> du butin :
          </p>
          <div class="bg-[#131924] p-2.5 rounded border border-slate-700 text-xs space-y-1 mb-4">
            <div class="text-amber-300 font-bold">+${keptGold} Or 🪙 conservés (25%)</div>
            <div class="text-cyan-300 font-bold">+${keptShards} Éclats d'Éveil 💠 conservés (25%)</div>
            ${keptJewelLines.length > 0 ? `<div class="flex flex-wrap justify-center gap-1 pt-1">${keptJewelLines.join(" • ")}</div>` : ""}
          </div>
          <button onclick="exitCombatToVillageSpawn('infirmary_wakeup', { source: 'tower', reason: 'defeat' });" class="rpg-btn w-full py-2 text-xs">🏥 Se réveiller à l'Infirmerie</button>
        </div>
      `);
      return true;
    }

    // 2. DOJO DEFEAT: No gold loss, no injury, 25% max HP & 0 MP, needsRecovery = true
    if (combat.mode === "dojo") {
      combat.roundBanner = null;
      combat.tacticalOrderFlash = false;
      for (const m of state.party) {
        const st = computeStats(m);
        m.hp = Math.max(1, Math.floor(st.maxHp * 0.25));
        m.mp = 0;
      }
      state.needsRecovery = true;
      saveGame();
      combat = null;
      openModal(`
        <div class="text-center">
          <div class="text-lg font-black text-rose-400 mb-1">🥋 Élimination au Dojo !</div>
          <p class="text-xs text-slate-300 mb-3">
            Aucune perte d'Or ni blessure en tournoi, mais votre équipe ressort épuisée avec <b>25% PV</b> et <b>0 PM</b>.
          </p>
          <div class="bg-[#131924] p-2.5 rounded border border-amber-500/40 text-[11px] text-amber-200 mb-4">
            🏥 Passez à l'Infirmerie du Camp ou utilisez un Soin de Secours / des objets avant de repartir !
          </div>
          <button onclick="closeModal(); renderCurrentTab();" class="rpg-btn w-full py-2 text-xs">Retour au Dojo</button>
        </div>
      `);
      return true;
    }

    // 3. ADVENTURE DEFEAT: KO monsters lose XP progress + Injured(2), lose 50% UNSECURED gold, expedition loot lost, return with 1 HP / 0 MP
    const koNames = [];
    for (const m of state.party) {
      if (m.hp <= 0) {
        m.xp = 0;
        m.injuredBattles = 2;
        koNames.push(getMonsterDisplayName(m.speciesId, m.evoStage || 0, false));
      }
      m.hp = 1;
      m.mp = 0;
    }
    state.needsRecovery = true;
    if ((state.recoveryDebuffBattles || 0) > 0) {
      state.recoveryDebuffBattles = Math.max(0, state.recoveryDebuffBattles - 1);
    }

    const totalGoldBefore = state.gold;
    const vaultInfo = getVaultProtectionInfo(totalGoldBefore);
    const goldLost = Math.floor(vaultInfo.exposed * 0.5);
    state.gold = Math.max(0, totalGoldBefore - goldLost);

    const lostExpeditionLoot = combat.subMode === "expedition" && (combat.pendingGold > 0 || combat.pendingXp > 0);
    const lostExpGold = combat.pendingGold || 0;
    const lostExpXp = combat.pendingXp || 0;
    const worldLost = (typeof WorldExplore !== "undefined" && WorldExplore.isActive())
      ? WorldExplore.discardLootOnDefeat({ skipVillageRedirect: true })
      : null;

    if (typeof ArenaCanvas !== "undefined" && ArenaCanvas && typeof ArenaCanvas.unmount === "function") {
      try { ArenaCanvas.unmount(); } catch (_) {}
    }
    if (typeof ensureEmergencyWakeupState === "function") {
      ensureEmergencyWakeupState({ source: "adventure", reason: "defeat" });
    }
    saveGame();
    combat = null;

    openModal(`
      <div class="text-center">
        <div class="text-lg font-black text-rose-400 mb-1">💀 Défaite en Aventure...</div>
        <p class="text-xs text-slate-300 mb-2.5">
          Votre équipe rentre au campement exténuée (<b>1 PV / 0 PM</b>) et chaque monstre K.O. perd sa progression d'XP et devient <b>🩹 Blessé (2 combats, -25% stats)</b>.
        </p>
        <div class="bg-[#131924] p-2.5 rounded border border-slate-700 text-xs space-y-1 mb-3 text-left">
          <div class="flex justify-between">
            <span class="text-slate-400">🏦 Or sécurisé (Chambre Forte ${vaultInfo.pct}%) :</span>
            <span class="text-emerald-300 font-bold">🪙 ${vaultInfo.secured} Or</span>
          </div>
          <div class="flex justify-between">
            <span class="text-slate-400">⚠️ Or exposé :</span>
            <span class="text-amber-300 font-bold">🪙 ${vaultInfo.exposed} Or</span>
          </div>
          <div class="flex justify-between border-t border-slate-800 pt-1">
            <span class="text-rose-300 font-bold">💸 Perte (50% de l'Or exposé) :</span>
            <span class="text-rose-400 font-black">-🪙 ${goldLost} Or</span>
          </div>
          ${lostExpeditionLoot ? `
            <div class="text-[10px] text-rose-300 pt-1 border-t border-slate-800">
              🧭 Butin d'expédition non sécurisé perdu : 🪙 ${lostExpGold} Or • ${lostExpXp} XP
            </div>
          ` : ""}
          ${worldLost && (worldLost.gold > 0 || worldLost.itemsCount > 0) ? `
            <div class="text-[10px] text-rose-300 pt-1 border-t border-slate-800">
              🧭 Butin d'exploration non sécurisé perdu : 🪙 ${worldLost.gold} Or • ${worldLost.itemsCount} objet(s)
            </div>
          ` : ""}
        </div>
        <button onclick="exitCombatToVillageSpawn('infirmary_wakeup', { source: 'adventure', reason: 'defeat' });" class="rpg-btn rpg-btn-red w-full py-2 text-xs">🏥 Se réveiller à l'Infirmerie</button>
      </div>
    `);
    return true;
  }

  // === ENEMY WAVE / BATTLE VICTORY ===
  if (combat.enemies.every(e => e.hp <= 0)) {
    syncAlliesToState();

    if (combat.mode === "tower") {
      if (typeof window !== "undefined" && typeof window.stopMusic === "function") window.stopMusic();
      playSFX("heal");
      const floorCleared = combat.wave;
      const fromExplore = Boolean(combat.fromWorldExplore);
      const isGuardian = combat.isTowerGuardian !== false;
      const entityId = combat.worldEntityId;

      if (fromExplore && !isGuardian) {
        // Optional Astral Chest Patrol defeated or escaped
        const allPatrolFled = combat.enemies.length > 0 && combat.enemies.every(e => Boolean(e.fled));
        const jewelBonusPct = typeof getTalentValue === "function" ? getTalentValue("tower_jewels") : 0;
        const patrolBaseGold = 15 + floorCleared * 7 + Math.max(0, floorCleared - 10) * 3;
        const patrolGold = allPatrolFled ? 0 : Math.round(patrolBaseGold * (1 + jewelBonusPct / 100));
        const metalXp = allPatrolFled ? 0 : getTowerMetalXp();
        const patrolXp = allPatrolFled ? 0 : (Math.round(10 + floorCleared * 3.5) + metalXp);
        combat.towerChest.gold += patrolGold;
        combat.towerChest.xp += patrolXp;
        saveGame();
        combat = null;
        const safeEntityId = String(entityId || "").replace(/\\/g, "\\\\").replace(/'/g, "\\'");
        openModal(allPatrolFled ? `
          <div class="text-center">
            <div class="text-base font-black text-slate-200 mb-1">💨 Les Gluants de Métal ont fui !</div>
            <div class="text-xs text-slate-300 mb-4">L'ennemi s'est volatilisé de la carte sans laisser d'XP ni de butin.</div>
            <button onclick="closeModal(); (WorldExplore.onEntityEscaped ? WorldExplore.onEntityEscaped('${safeEntityId}') : WorldExplore.onBattleWon('${safeEntityId}', false, { gold: 0, shards: 0, xp: 0, jewels: {} }));" class="rpg-btn rpg-btn-gold w-full py-2.5 text-sm">
              🧭 Poursuivre l'Exploration
            </button>
          </div>
        ` : `
          <div class="text-center">
            <div class="text-base font-black text-cyan-300 mb-1">⚔️ Patrouille Astrale Vaincue !</div>
            <div class="text-xs text-slate-300 mb-3">Le passage vers le Coffre Astral est libre.</div>
            <div class="bg-[#131924] p-2.5 rounded-lg border border-cyan-500/50 text-xs space-y-1 mb-4">
              <div class="text-amber-300 font-bold">+${patrolGold} Or 🪙 ajouté au coffre temporaire</div>
              <div class="text-emerald-300 font-bold">+${patrolXp} XP ajoutée au coffre temporaire</div>
              ${metalXp ? `<div class="text-slate-100 font-bold">✨ Bonus Métal ×${METAL_XP_MULT} : +${metalXp} XP incluse</div>` : ""}
            </div>
            <button onclick="closeModal(); WorldExplore.onBattleWon('${safeEntityId}', false, { gold: ${patrolGold}, shards: 0, xp: ${patrolXp}, jewels: {} });" class="rpg-btn rpg-btn-gold w-full py-2.5 text-sm">
              🧭 Poursuivre l'Exploration
            </button>
          </div>
        `);
        return true;
      }

      const gain = getTowerFloorReward(floorCleared);
      const xpFloor = 28 + floorCleared * 15 + (floorCleared >= 15 ? (floorCleared - 14) * 6 : 0);
      const metalXp = getTowerMetalXp();
      const floorGain = {
        metalXp,
        gold: gain.gold || 0,
        shards: gain.shards || 0,
        xp: xpFloor + metalXp,
        jewels: Object.assign({}, gain.jewels || {})
      };
      combat.towerChest.gold += floorGain.gold;
      combat.towerChest.shards += floorGain.shards;
      addJewelsToTowerChest(combat.towerChest, floorGain.jewels);
      combat.towerChest.xp += floorGain.xp;
      if (floorCleared > (state.towerBestFloor || 0)) {
        state.towerBestFloor = floorCleared;
      }
      saveGame();

      if (fromExplore) {
        combat = null;
        WorldExplore.onBattleWon(entityId, true, floorGain);
        return true;
      }

      openTowerStopOrMoreModal(floorCleared, floorGain);
      return true;
    }

    let rawXpGain = 0;
    let rawGold = 0;
    let rawMetalXp = 0;
    const waveScale = combat.totalWaves > 1 ? (0.85 + 0.15 * Math.min(combat.wave, combat.totalWaves)) : 1.0;
    for (const e of combat.enemies) {
      const sp = MONSTER_DB[e.speciesId];
      if (!sp || e.fled) continue;
      const shinyMult = e.shiny ? 2 : 1;
      const earlyXpMult = e.level <= 4 ? 0.72 : (e.level <= 8 ? 0.86 : 1.0);
      const earlyGoldMult = e.level <= 4 ? 0.72 : (e.level <= 8 ? 0.85 : 1.0);
      const baseEnemyXp = sp.xpBonus || (16 + e.level * 8 + RANK_ORDER.indexOf(sp.rank) * 14);
      const baseEnemyGold = typeof computeEnemyGoldReward === "function" ? computeEnemyGoldReward(e, sp) : (12 + e.level * 5);
      const isMetalKill = e.trait?.id === "metal_body";
      const enemyXp = Math.round(baseEnemyXp * earlyXpMult * waveScale) * shinyMult * (isMetalKill ? METAL_XP_MULT : 1);
      rawXpGain += enemyXp;
      if (isMetalKill) rawMetalXp += enemyXp;
      rawGold += Math.round(baseEnemyGold * earlyGoldMult * waveScale) * shinyMult;
    }

    const hutGoldPct = HQ_BUILDINGS.slimeHut.goldPctByLevel[state.hq.slimeHut] || 0;
    const advGoldPct = combat.mode === "adventure" ? getTalentValue("gold_bonus") : 0;
    const exploreBonus = (combat.fromWorldExplore && typeof WorldExplore !== "undefined" && WorldExplore.getExploreBonus) ? WorldExplore.getExploreBonus() : null;
    const exploreGoldPct = exploreBonus ? (exploreBonus.goldPct || 0) : 0;
    const convMult = (state.recoveryDebuffBattles || 0) > 0 ? 0.5 : 1.0;

    // XP progression: preserve a gentler opening, then require about 54% more
    // combat XP per level from enemy levels 5+ (0.65x awarded XP).
    const avgEnemyLevel = combat.enemies.reduce((sum, e) => sum + (e.level || 1), 0) / Math.max(1, combat.enemies.length);
    const progressionXpMult = avgEnemyLevel <= 4 ? 0.85 : 0.65;
    const rawNonMetalXp = Math.max(0, rawXpGain - rawMetalXp);
    const normalXpGain = rawNonMetalXp ? Math.round(rawNonMetalXp * progressionXpMult * convMult) : 0;
    const metalGain = rawMetalXp ? Math.round(rawMetalXp * convMult) : 0;
    const xpGain = (normalXpGain + metalGain) > 0 ? Math.max(1, normalXpGain + metalGain) : 0;
    if (metalGain > 0) {
      combat.metalXp = (combat.metalXp || 0) + metalGain;
      combat.logs.push(`✨ Monstre de Métal vaincu ! XP ×${METAL_XP_MULT} (+${metalGain} XP)`);
    }
    const goldGain = !rawGold ? 0 : Math.max(1, Math.round(rawGold * (1 + (hutGoldPct + advGoldPct + exploreGoldPct) / 100) * convMult));

    const isExpedition = combat.mode === "adventure" && combat.subMode === "expedition";

    // Multi-wave progression (Expedition waves 1-2 or Dojo rounds 1-2)
    if (combat.wave < combat.totalWaves) {
      combat.wave++;
      if (combat.mode === "dojo") {
        state.gold += goldGain;
        let lvUps = [];
        distributeWaveXpToPartyAndReserve(xpGain, lvUps);
        playSFX("heal");
        const recovRatio = getTalentValue("dojo_recovery") / 100;
        combat.allies.forEach(a => {
          const m = a.ref || state.party.find(pm => pm.uid === a.uid);
          if (m && typeof buildCombatUnit === "function") {
            const prevMaxHp = Math.max(1, a.maxHp || 1);
            const prevMaxMp = Math.max(1, a.maxMp || 1);
            const hpRatio = a.hp > 0 ? Math.min(1, a.hp / prevMaxHp) : 0;
            const mpRatio = a.hp > 0 ? Math.min(1, a.mp / prevMaxMp) : 0;
            const rebuilt = buildCombatUnit(m, false, combat.leaderArchetype);
            const statsChanged = rebuilt.level !== a.level || rebuilt.evoStage !== a.evoStage || rebuilt.maxHp !== a.maxHp || rebuilt.maxMp !== a.maxMp;
            a.ref = m;
            a.level = rebuilt.level;
            a.evoStage = rebuilt.evoStage;
            a.name = rebuilt.name;
            a.maxHp = rebuilt.maxHp;
            a.maxMp = rebuilt.maxMp;
            a.atk = rebuilt.atk;
            a.def = rebuilt.def;
            a.agi = rebuilt.agi;
            a.skills = rebuilt.skills;
            a.injuredBattles = rebuilt.injuredBattles;
            if (a.hp > 0 && statsChanged) {
              a.hp = Math.min(a.maxHp, Math.max(1, Math.round(a.maxHp * hpRatio)));
              a.mp = Math.min(a.maxMp, Math.round(a.maxMp * mpRatio));
            } else {
              a.hp = Math.min(a.maxHp, a.hp);
              a.mp = Math.min(a.maxMp, a.mp);
            }
          }
          if (a.hp > 0 && recovRatio > 0) {
            a.hp = Math.min(a.maxHp, a.hp + Math.floor(a.maxHp * recovRatio));
            a.mp = Math.min(a.maxMp, a.mp + Math.floor(a.maxMp * recovRatio));
          }
          a.tension = 0;
          if (a.ref) {
            a.ref.hp = Math.max(0, a.hp);
            a.ref.mp = Math.max(0, a.mp);
          }
        });
        saveGame();
        openDojoInterRoundModal(xpGain, combat.wave, lvUps);
        return true;
      } else {
        // Expedition waves 1 & 2: escrow XP and Gold until wave 3 is cleared
        combat.pendingXp = (combat.pendingXp || 0) + xpGain;
        combat.pendingGold = (combat.pendingGold || 0) + goldGain;
        playSFX("heal");
        const isBoss = combat.wave === combat.totalWaves;
        const nextEn = generateEnemyGroup(combat.zone, isBoss);
        nextEn.forEach(e => discoverSpecies(e.speciesId));
        combat.isZoneBossWave = isBoss;
        combat.enemies = nextEn.map((e, idx) => {
          const hpM = isBoss ? (idx === 0 ? 1.85 : 1.15) : 1.0;
          const stM = isBoss ? (idx === 0 ? 1.18 : 1.06) : 1.0;
          const u = buildCombatUnit(e, true, null, 0, hpM, stM);
          if (isBoss && idx === 0) {
            u.isZoneBoss = true;
            u.isMiniboss = true;
          }
          return u;
        });
        combat.scoutedThisBattle = false;
        combat.logs.push(`✅ Vague terminée ! (+${xpGain} XP & +${goldGain} Or en attente) — ${isBoss ? "🔥 MINI-BOSS !" : `Vague ${combat.wave}/${combat.totalWaves}`}`);
        saveGame();
        resetAllyTurnActions(); advanceToNextLivingAlly(0);
        syncCombatMusic();
        renderCombat();
        if (state.autoBattle) setTimeout(runAutoInput, 350);
        return true;
      }
    }

    // === FINAL VICTORY (or full Metal Slime escape) ===
    const allEnemiesFled = combat.enemies.length > 0 && combat.enemies.every(e => Boolean(e.fled));
    if (typeof window !== "undefined" && typeof window.stopMusic === "function") window.stopMusic();
    playSFX(allEnemiesFled ? "click" : "victory");
    const totalWaveXp = allEnemiesFled ? 0 : (xpGain + (isExpedition ? (combat.pendingXp || 0) : 0));
    const totalWaveGold = allEnemiesFled ? 0 : (goldGain + (isExpedition ? (combat.pendingGold || 0) : 0));

    state.gold += totalWaveGold;
    let lvUps = [];
    const { campXp, reserveXp } = totalWaveXp > 0
      ? distributeWaveXpToPartyAndReserve(totalWaveXp, lvUps)
      : { campXp: 0, reserveXp: 0 };

    const hutGift = allEnemiesFled ? null : rollSlimeHutDrop(totalWaveGold);
    let extraMsg = combat.metalXp ? `<div class="text-slate-100 text-xs font-bold mt-1">✨ Bonus Métal ×${METAL_XP_MULT} : ${combat.metalXp} XP incluse</div>` : "";
    const replayZoneId = combat.mode === "adventure" ? combat.zone.id : null;
    const replaySubMode = combat.mode === "adventure" ? combat.subMode : null;

    if (combat.mode === "dojo") {
      combat.roundBanner = null;
      combat.tacticalOrderFlash = false;
      const dt = combat.dojoTourney;
      const bonusGold = Math.round(dt.gold * (1 + hutGoldPct / 100) * convMult);
      state.gold += bonusGold;
      const firstClear = !state.dojoClearedIds.includes(dt.idx);
      const pmaEarned = firstClear ? (dt.pmaFirst || 0) : 0;
      state.pma += pmaEarned;

      extraMsg += `<div class="text-amber-300 font-bold mt-2">🥋 ${dt.name} remporté ! (+${bonusGold} Or • +${pmaEarned} PMa 🎓)</div>`;
      if (firstClear) {
        state.dojoClearedIds.push(dt.idx);
        if (dt.idx > state.dojoCleared) state.dojoCleared = dt.idx;
        extraMsg += `<div class="text-emerald-400 text-xs mt-1">${dt.unlockText}</div>`;
        if (dt.rewardItem) {
          state.inventory[dt.rewardItem] = (state.inventory[dt.rewardItem] || 0) + 1;
        }
        if (dt.bonusMonster) {
          const bm = createMonsterInstance(dt.bonusMonster.id, dt.bonusMonster.lv, dt.bonusMonster.plus);
          if (state.reserve.length < 30) {
            state.reserve.push(bm);
            if (typeof registerOwnedSpecies === "function") registerOwnedSpecies(bm.speciesId);
            else discoverSpecies(bm.speciesId);
          } else {
            discoverSpecies(bm.speciesId);
          }
        }
      }
    } else if (isExpedition) {
      const zIdx = Array.isArray(ADVENTURE_ZONES) ? Math.max(0, ADVENTURE_ZONES.findIndex(z => z.id === combat.zone.id)) : 0;
      const tierGoldMult = 1 + zIdx * 0.20;
      const bonusGold = Math.max(1, Math.round(combat.zone.goldReward * tierGoldMult * (1 + (hutGoldPct + advGoldPct) / 100) * convMult));
      state.gold += bonusGold;
      extraMsg += `<div class="text-amber-300 font-bold mt-2">🧭 Expédition réussie ! Butin sécurisé + Bonus +${bonusGold} Or</div>`;
    }

    // Adventure-specific post-battle injury, KO & convalescence handling
    const koInjuredNames = [];
    if (combat.mode === "adventure") {
      // 1. Decrement existing injury counters for monsters that entered injured
      for (const m of state.party) {
        if ((m.injuredBattles || 0) > 0) {
          m.injuredBattles = Math.max(0, m.injuredBattles - 1);
        }
      }
      // 2. Apply KO penalty (xp = 0, injuredBattles = 2) to allies who finished at 0 HP
      for (const m of state.party) {
        if (m.hp <= 0) {
          m.xp = 0;
          m.injuredBattles = 2;
          m.hp = 1;
          m.mp = 0;
          koInjuredNames.push(getMonsterDisplayName(m.speciesId, m.evoStage || 0, false));
        }
      }
      if (koInjuredNames.length > 0) {
        extraMsg += `<div class="text-rose-300 text-xs font-bold mt-1">🩹 K.O. : ${koInjuredNames.join(", ")} (XP niveau perdue + Blessé 2 combats)</div>`;
      }
    }

    // Decrement Convalescence debuff on any completed battle
    if ((state.recoveryDebuffBattles || 0) > 0) {
      state.recoveryDebuffBattles = Math.max(0, state.recoveryDebuffBattles - 1);
      extraMsg += `<div class="text-amber-300 text-[11px] mt-1">🩹 Convalescence (-50% Or/XP) : ${state.recoveryDebuffBattles > 0 ? `${state.recoveryDebuffBattles} combat(s) restant(s)` : "terminée !"}</div>`;
    }

    if (hutGift) {
      extraMsg += hutGift.isGold
        ? `<div class="text-amber-300 text-xs font-bold mt-1">🛖 Cabane à Gluants : 🪙 +${hutGift.gold} Or offerts !</div>`
        : `<div class="text-sky-300 text-xs font-bold mt-1">🛖 Cabane à Gluants : ${hutGift.icon} ${hutGift.name} offert !</div>`;
    }

    const fromExplore = Boolean(combat.fromWorldExplore);
    const exploreEntityId = combat.worldEntityId;
    const exploreWasBoss = Boolean(combat.isWorldBoss);
    const exploreZoneIdx = (exploreWasBoss && Array.isArray(ADVENTURE_ZONES) && combat.zone)
      ? Math.max(0, ADVENTURE_ZONES.findIndex(z => z.id === combat.zone.id))
      : 0;
    const exploreBossTierMult = 1 + exploreZoneIdx * 0.22;
    const exploreBossGold = exploreWasBoss
      ? Math.max(1, Math.round(combat.zone.goldReward * exploreBossTierMult * (1 + (hutGoldPct + advGoldPct + exploreGoldPct) / 100) * convMult))
      : 0;

    if (fromExplore && exploreWasBoss && !combat._exploreBossRewardClaimed) {
      combat._exploreBossRewardClaimed = true;
      state.gold += exploreBossGold;
      if (!state.relics) state.relics = {};
      if (!state.inventory) state.inventory = {};
      if (!state.equipmentLevels) state.equipmentLevels = {};
      const zId = combat.zone && combat.zone.id ? combat.zone.id : null;
      const alreadyCleared = Boolean(zId && Array.isArray(state.clearedZoneBosses) && state.clearedZoneBosses.includes(zId));
      const iconicEqId = (typeof REGION_ICONIC_EQUIPMENT !== "undefined" && zId) ? REGION_ICONIC_EQUIPMENT[zId] : null;
      const iconicEqDef = (iconicEqId && typeof SHOP_ITEMS !== "undefined") ? SHOP_ITEMS[iconicEqId] : null;
      const zoneIdx = (typeof ADVENTURE_ZONES !== "undefined" && zId)
        ? ADVENTURE_ZONES.findIndex(z => z.id === zId)
        : -1;
      const zoneStartLv = zoneIdx >= 0
        ? Math.max(2, Math.min(10, zoneIdx + 2))
        : ((combat.zone && Array.isArray(combat.zone.lvRange) && typeof combat.zone.lvRange[0] === "number")
            ? Math.max(0, Math.min(10, combat.zone.lvRange[0]))
            : 0);

      const bossDropStartLv = zoneIdx >= 3 ? 1 : 0;
      if (!alreadyCleared) {
        if (zId) {
          if (!Array.isArray(state.clearedZoneBosses)) state.clearedZoneBosses = [];
          if (!state.clearedZoneBosses.includes(zId)) {
            state.clearedZoneBosses.push(zId);
          }
        }
        combat._bossWasFirstClear = true;
        extraMsg += `<div class="text-amber-300 font-bold mt-2">👑 Boss vaincu ! Prime +${exploreBossGold} Or & Butin sécurisé !</div>`;
        if (iconicEqId && iconicEqDef && Math.random() < 0.25) {
          state.inventory[iconicEqId] = (state.inventory[iconicEqId] || 0) + 1;
          const prevEqLv = state.equipmentLevels[iconicEqId] || 0;
          const nextEqLv = Math.max(prevEqLv, bossDropStartLv);
          state.equipmentLevels[iconicEqId] = nextEqLv;
          extraMsg += `<div class="text-emerald-300 text-xs font-bold mt-1">🏆 Pièce emblématique rare obtenue : ${iconicEqDef.icon || "⚔️"} ${iconicEqDef.name}${nextEqLv > 0 ? ` (+${nextEqLv})` : ""} !</div>`;
        }
      } else {
        extraMsg += `<div class="text-amber-300 font-bold mt-2">👑 Boss de région déjà vaincu ! Prime +${exploreBossGold} Or & Butin sécurisé !</div>`;
        const roll = Math.random();
        if (roll < 0.60) {
          state.relics.forge_shard = (state.relics.forge_shard || 0) + 1;
          extraMsg += `<div class="text-cyan-300 text-xs font-bold mt-1">🔩 Récompense de revanche : +1 Éclat de Forge !</div>`;
        } else if (roll < 0.88) {
          state.relics.forge_core = (state.relics.forge_core || 0) + 1;
          extraMsg += `<div class="text-cyan-300 text-xs font-bold mt-1">💠 Récompense de revanche : +1 Noyau de Forge !</div>`;
        } else {
          const awPool = ["evo_stone", "prism_essence"];
          const pickedAw = awPool[Math.floor(Math.random() * awPool.length)];
          state.relics[pickedAw] = (state.relics[pickedAw] || 0) + 1;
          const awDef = (typeof AWAKENING_RELICS !== "undefined" && AWAKENING_RELICS[pickedAw]) ? AWAKENING_RELICS[pickedAw] : null;
          const awLabel = awDef ? `${awDef.icon || "💠"} ${awDef.name}` : pickedAw;
          extraMsg += `<div class="text-purple-300 text-xs font-bold mt-1">✨ Récompense de revanche : +1 ${awLabel} !</div>`;
        }
        if (iconicEqId && iconicEqDef && Math.random() < 0.03) {
          state.inventory[iconicEqId] = (state.inventory[iconicEqId] || 0) + 1;
          const prevEqLv = state.equipmentLevels[iconicEqId] || 0;
          const nextEqLv = Math.max(prevEqLv, bossDropStartLv);
          state.equipmentLevels[iconicEqId] = nextEqLv;
          extraMsg += `<div class="text-emerald-300 text-xs font-bold mt-1">🏆 Butin très rare de Boss : ${iconicEqDef.icon || "⚔️"} ${iconicEqDef.name}${nextEqLv > 0 ? ` (+${nextEqLv})` : ""} !</div>`;
        }
      }
    }

    const activeExploreSectorIdx = (fromExplore && typeof window !== "undefined" && window._WE && window._WE.session)
      ? (window._WE.session.sectorIndex || 0)
      : -1;

    // Drop très rare d'Ensemble régional sur Miniboss (1,5 %, uniquement Secteur 3+ et après 1re victoire Boss)
    const isAdvMinibossBattle = Boolean(
      !allEnemiesFled &&
      !exploreWasBoss &&
      combat.mode === "adventure" &&
      combat.zone &&
      combat.zone.id &&
      (combat.isWorldMiniboss || combat.isMiniboss || String(exploreEntityId || "").toLowerCase().includes("miniboss"))
    );
    if (isAdvMinibossBattle && (!fromExplore || activeExploreSectorIdx >= 2)) {
      const mbZoneId = combat.zone.id;
      const mbBossCleared = Boolean(Array.isArray(state.clearedZoneBosses) && state.clearedZoneBosses.includes(mbZoneId));
      const mbIconicEqId = (typeof REGION_ICONIC_EQUIPMENT !== "undefined") ? REGION_ICONIC_EQUIPMENT[mbZoneId] : null;
      const mbIconicEqDef = (mbIconicEqId && typeof SHOP_ITEMS !== "undefined") ? SHOP_ITEMS[mbIconicEqId] : null;
      if (mbBossCleared && mbIconicEqId && mbIconicEqDef && Math.random() < 0.015) {
        if (!state.inventory) state.inventory = {};
        if (!state.equipmentLevels) state.equipmentLevels = {};
        const mbZoneIdx = (typeof ADVENTURE_ZONES !== "undefined")
          ? ADVENTURE_ZONES.findIndex(z => z.id === mbZoneId)
          : -1;
        const mbStartLv = mbZoneIdx >= 3 ? 1 : 0;
        state.inventory[mbIconicEqId] = (state.inventory[mbIconicEqId] || 0) + 1;
        const prevEqLv = state.equipmentLevels[mbIconicEqId] || 0;
        const nextEqLv = Math.max(prevEqLv, mbStartLv);
        state.equipmentLevels[mbIconicEqId] = nextEqLv;
        extraMsg += `<div class="text-emerald-300 text-xs font-bold mt-1">🏆 Butin très rare de Miniboss : ${mbIconicEqDef.icon || "⚔️"} ${mbIconicEqDef.name}${nextEqLv > 0 ? ` (+${nextEqLv})` : ""} !</div>`;
      }
    }

    // Drop exclusif du matériau régional (uniquement dès le Secteur 3 en Exploration, ou Boss régional)
    if (!allEnemiesFled && combat.mode === "adventure" && combat.zone && combat.zone.id && typeof getRegionalMaterialForRegion === "function") {
      const regMat = getRegionalMaterialForRegion(combat.zone.id);
      if (regMat) {
        if (!state.relics) state.relics = {};
        const isMinibossBattle = Boolean(combat.isWorldMiniboss || combat.isMiniboss || String(exploreEntityId || "").toLowerCase().includes("miniboss"));
        let regDropQty = 0;
        if (fromExplore && exploreWasBoss) {
          regDropQty = (combat._bossWasFirstClear || Math.random() < 0.45) ? 1 : 0;
        } else if (fromExplore) {
          if (activeExploreSectorIdx >= 2) {
            if (isMinibossBattle) {
              regDropQty = Math.random() < 0.12 ? 1 : 0;
            } else if (Math.random() < 0.015) {
              regDropQty = 1;
            }
          }
        } else if (isExpedition && Math.random() < 0.12) {
          regDropQty = 1;
        }
        if (regDropQty > 0) {
          state.relics[regMat.id] = (state.relics[regMat.id] || 0) + regDropQty;
          extraMsg += `<div class="text-amber-300 text-xs font-bold mt-1">${regMat.icon} Matériau régional : +${regDropQty} ${regMat.name} !</div>`;
        }
      }
    }

    // Conservation des PV/PM entre les combats d'Aventure (sauf soins explicites / objets / Infirmerie / Tour)

    saveGame();
    combat = null;

    const safeExploreEntityId = String(exploreEntityId || "").replace(/\\/g, "\\\\").replace(/'/g, "\\'");
    const exploreActionJs = allEnemiesFled
      ? `(WorldExplore.onEntityEscaped ? WorldExplore.onEntityEscaped('${safeExploreEntityId}') : WorldExplore.onBattleWon('${safeExploreEntityId}', false))`
      : `WorldExplore.onBattleWon('${safeExploreEntityId}', ${exploreWasBoss})`;
    const modalBtns = fromExplore ? `
      <button onclick="closeModal(); ${exploreActionJs};" class="rpg-btn rpg-btn-gold w-full py-2.5 text-sm mt-4">
        ${exploreWasBoss ? "🏆 Terminer l'Exploration" : "🧭 Poursuivre l'Exploration"}
      </button>
    ` : replayZoneId ? `
      <div class="grid grid-cols-2 gap-2 mt-4">
        <button onclick="closeModal(); renderCurrentTab();" class="rpg-btn py-2.5 text-xs">🗺️ Carte</button>
        <button onclick="closeModal(); startAdventure('${replayZoneId}', '${replaySubMode}');" class="rpg-btn rpg-btn-gold py-2.5 text-xs">🔄 Relancer</button>
      </div>
    ` : `
      <button onclick="closeModal(); renderCurrentTab();" class="rpg-btn rpg-btn-gold w-full py-2.5 text-sm mt-4">Continuer</button>
    `;

    openModal(allEnemiesFled ? `
      <div class="text-center">
        <div class="text-lg font-black text-slate-200 mb-2">💨 FUITE DES GLUANTS DE MÉTAL !</div>
        <div class="text-xs text-slate-300">Les Gluants de Métal ont pris la fuite avant d'être vaincus.</div>
        <div class="text-xs text-amber-300/90 font-semibold mt-1">Aucun XP, aucun Or ni butin obtenu — l'entité a disparu de la carte.</div>
        ${extraMsg}
        ${modalBtns}
      </div>
    ` : `
      <div class="text-center">
        <div class="text-lg font-black text-[#f5b942] mb-2">✨ VICTOIRE ! ✨</div>
        <div class="text-xs text-slate-200">+${totalWaveXp} XP (+${campXp} XP Camp / +${reserveXp} XP Réserve) • +${totalWaveGold} Or</div>
        ${lvUps.length > 0 ? `<div class="text-xs text-emerald-400 font-bold mt-1">⬆️ ${lvUps.join(", ")}</div>` : ""}
        ${extraMsg}
        ${modalBtns}
      </div>
    `);
    return true;
  }
  return false;
}
