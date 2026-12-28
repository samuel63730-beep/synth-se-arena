/* ============================================================================
   SYNTHÈSE ARENA — Module Infirmerie, HUD/Navigation, Boutique & Spawn Village
   Extrait modulaire de app_core.js (chargé après app_save_quests.js)
   ============================================================================ */

function hasAnyInjuredMonster() {
  return [...state.party, ...state.reserve].some(m => (m.injuredBattles || 0) > 0);
}

function partyNeedsCare() {
  if (!state) return false;
  if (state.needsRecovery || hasAnyInjuredMonster()) return true;
  return state.party.some(m => {
    const st = computeStats(m);
    return m.hp < st.maxHp || m.mp < st.maxMp;
  });
}

const INFIRMARY_RANK_MULT = { F: 1.0, E: 1.15, D: 1.32, C: 1.52, B: 1.75, A: 2.05, S: 2.40, SS: 2.85 };

function computeMonsterInfirmaryCare(mon, inParty = true, previewFull = false) {
  if (!mon) return { raw: 0, baseFull: 0, severity: 0, isInjured: false, missingHpRatio: 0, missingMpRatio: 0 };
  const sp = (typeof MONSTER_DB !== "undefined" && mon.speciesId) ? MONSTER_DB[mon.speciesId] : null;
  const rankKey = (sp && sp.rank && INFIRMARY_RANK_MULT[sp.rank] !== undefined) ? sp.rank : "F";
  const rankMult = INFIRMARY_RANK_MULT[rankKey] || 1.0;
  const lv = Math.max(1, Math.floor(Number(mon.level) || 1));
  const baseLvCost = 6 + lv * 2.8 + (lv > 15 ? Math.pow(lv - 15, 1.22) * 0.9 : 0);
  const evoMult = 1 + Math.max(0, Math.min(2, Number(mon.evoStage) || 0)) * 0.25;
  const plus = Math.max(0, Math.floor(Number(mon.plus) || 0));
  const plusMult = 1 + Math.min(1.20, plus * 0.015);
  const sealMult = mon.seal === "gold" ? 1.15 : (mon.seal === "silver" ? 1.07 : 1.0);
  const baseFull = baseLvCost * rankMult * evoMult * plusMult * sealMult;

  const isInjured = (Number(mon.injuredBattles) || 0) > 0;
  const st = computeStats(mon);
  const refMaxHp = Math.max(1, isInjured ? Math.round(st.maxHp / 0.75) : st.maxHp);
  const refMaxMp = Math.max(0, isInjured ? Math.round(st.maxMp / 0.75) : st.maxMp);
  const curHp = Math.max(0, Number(mon.hp) || 0);
  const curMp = Math.max(0, Number(mon.mp) || 0);

  const missingHpRatio = inParty ? Math.max(0, Math.min(1, (refMaxHp - Math.min(refMaxHp, curHp)) / refMaxHp)) : 0;
  const missingMpRatio = (inParty && refMaxMp > 0) ? Math.max(0, Math.min(1, (refMaxMp - Math.min(refMaxMp, curMp)) / refMaxMp)) : 0;
  const vitalsWeight = missingHpRatio * 0.65 + missingMpRatio * 0.35;

  let severity = 0;
  if (isInjured) {
    severity = 0.85 + 0.35 * vitalsWeight;
  } else if (inParty && (missingHpRatio > 0 || missingMpRatio > 0)) {
    severity = Math.max(0.15, vitalsWeight);
  } else if (inParty && previewFull) {
    severity = 0.20;
  }

  return {
    raw: baseFull * severity,
    baseFull,
    severity,
    isInjured,
    missingHpRatio,
    missingMpRatio
  };
}

function getInfirmaryCostDetails(opts = {}) {
  const o = (opts && typeof opts === "object") ? opts : {};
  const playerGold = o.goldOverride !== undefined && o.goldOverride !== null
    ? Math.max(0, Math.floor(Number(o.goldOverride) || 0))
    : Math.max(0, Math.floor((state && state.gold) || 0));

  if (!state || !Array.isArray(state.party) || state.party.length === 0) {
    const rawFallback = 15;
    const safeguardActive = playerGold < rawFallback;
    const cost = safeguardActive ? (playerGold === 0 ? 0 : Math.max(1, Math.min(playerGold, Math.floor(playerGold * 0.80)))) : rawFallback;
    return { cost, rawCost: rawFallback, safeguardActive, injuredCount: 0, partyBreakdown: [] };
  }

  let totalRaw = 0;
  let totalCheckupRef = 0;
  let injuredCount = 0;
  const partyBreakdown = [];

  for (const m of state.party) {
    if (!m) continue;
    const info = computeMonsterInfirmaryCare(m, true, false);
    if (info.isInjured) injuredCount++;
    totalRaw += info.raw;
    totalCheckupRef += info.baseFull * 0.20;
    partyBreakdown.push({
      uid: m.uid,
      rawCost: Math.round(info.raw),
      baseFull: Math.round(info.baseFull),
      isInjured: info.isInjured,
      missingHpRatio: info.missingHpRatio,
      missingMpRatio: info.missingMpRatio
    });
  }

  for (const rm of (state.reserve || [])) {
    if (!rm || (Number(rm.injuredBattles) || 0) <= 0) continue;
    injuredCount++;
    const info = computeMonsterInfirmaryCare(rm, false, false);
    totalRaw += info.raw;
  }

  let rawCost = 0;
  if (totalRaw > 0) {
    rawCost = Math.max(10, Math.round(totalRaw));
  } else if ((state.recoveryDebuffBattles || 0) > 0) {
    rawCost = Math.max(12, Math.round(totalCheckupRef * 1.4));
  } else {
    rawCost = Math.max(10, Math.round(totalCheckupRef));
  }

  // Garde-fou anti-blocage : si le joueur manque d'Or, le tarif s'adapte à sa bourse (0 Or si à sec, sinon max 80% de son Or disponible)
  const safeguardActive = playerGold < rawCost;
  const cost = safeguardActive
    ? (playerGold === 0 ? 0 : Math.max(1, Math.min(playerGold, Math.floor(playerGold * 0.80))))
    : rawCost;

  const scaleRatio = rawCost > 0 ? (cost / rawCost) : 1;
  partyBreakdown.forEach(item => {
    item.cost = item.rawCost > 0 ? Math.max(cost > 0 ? 1 : 0, Math.round(item.rawCost * scaleRatio)) : 0;
  });

  return { cost, rawCost, safeguardActive, injuredCount, partyBreakdown };
}

function getInfirmaryCost(opts = {}) {
  return getInfirmaryCostDetails(opts).cost;
}

function getVaultProtectionInfo(goldAmount = null) {
  const total = goldAmount !== null ? goldAmount : (state ? state.gold : 0);
  const vaultLv = (state && state.hq && state.hq.vault) || 1;
  const pct = HQ_BUILDINGS.vault.protectedPctByLevel[vaultLv] || 10;
  const secured = Math.floor(total * (pct / 100));
  const exposed = Math.max(0, total - secured);
  return { vaultLv, pct, secured, exposed };
}

function healAllParty(silent = false) {
  for (const m of state.party) {
    const st = computeStats(m);
    m.hp = st.maxHp;
    m.mp = st.maxMp;
  }
  saveGame();
  if (!silent) {
    playSFX("heal");
    showToast("✨ Toute l'équipe a été soignée à 100% !");
    renderCurrentTab();
  }
}

function payFullInfirmary() {
  if (!state || !Array.isArray(state.party) || state.party.length === 0) return;
  const needsInfirmary = partyNeedsCare() || (state.recoveryDebuffBattles || 0) > 0 || hasAnyInjuredMonster();
  if (!needsInfirmary) {
    showToast("✅ Votre équipe est déjà en pleine forme et sans convalescence !");
    return;
  }
  const infDetails = getInfirmaryCostDetails();
  const cost = infDetails.cost;
  if (state.gold < cost) {
    showToast(`❌ Or insuffisant (${cost} Or requis) !`);
    return;
  }
  syncVillageQuestGoldStats(state);
  state.gold = Math.max(0, state.gold - cost);
  for (const m of [...state.party, ...(state.reserve || [])]) {
    if (!m) continue;
    const wasInjured = (m.injuredBattles || 0) > 0;
    m.injuredBattles = 0;
    if (wasInjured) {
      const st = computeStats(m);
      m.hp = st.maxHp;
      m.mp = st.maxMp;
    }
  }
  for (const m of state.party) {
    if (!m) continue;
    const st = computeStats(m);
    m.hp = st.maxHp;
    m.mp = st.maxMp;
  }
  state.needsRecovery = false;
  state.recoveryDebuffBattles = 0;
  playSFX("heal");
  saveGame();
  showToast(infDetails.safeguardActive ? `🏥 Équipe soignée (Tarif solidaire : -${cost} Or au lieu de ${infDetails.rawCost} Or) !` : `🏥 Équipe soignée à 100% et blessures guéries (-${cost} Or) !`);
  renderCurrentTab();
}

function useEmergencyRecovery() {
  if (!state || !Array.isArray(state.party) || state.party.length === 0) return;
  if (!partyNeedsCare()) {
    showToast("✅ Votre équipe est déjà soignée : aucun soin de secours nécessaire !");
    return;
  }

  // Guérit les blessures actives pour restaurer les PV/PM max réels avant le calcul des 75% / 50%
  for (const m of [...state.party, ...(state.reserve || [])]) {
    if (m && (m.injuredBattles || 0) > 0) {
      m.injuredBattles = 0;
    }
  }

  let healedCount = 0;
  for (const m of state.party) {
    const st = computeStats(m);
    const targetHp = Math.max(1, Math.ceil(st.maxHp * 0.75));
    const targetMp = Math.ceil(st.maxMp * 0.50);
    const prevHp = Number(m.hp) || 0;
    const prevMp = Number(m.mp) || 0;
    m.hp = Math.min(st.maxHp, Math.max(prevHp, targetHp));
    m.mp = Math.min(st.maxMp, Math.max(prevMp, targetMp));
    if (m.hp > prevHp || m.mp > prevMp) healedCount++;
  }

  state.needsRecovery = false;
  state.recoveryDebuffBattles = 2;
  playSFX("heal");
  saveGame();
  updateHUD();
  renderCurrentTab();
  showToast(
    healedCount > 0
      ? "🩹 Soin de Secours : 75% PV / 50% PM restaurés (Convalescence -50% Or/XP pendant 2 combats)"
      : "🩹 Soin de Secours : équipe déjà au-dessus de 75% PV / 50% PM (Convalescence activée)"
  );
}

function ensureEmergencyWakeupState(opts = {}) {
  if (!state || !Array.isArray(state.party) || !state.party.length) return false;
  let stabilized = false;
  for (const m of state.party) {
    if (m && (Number(m.hp) || 0) <= 0) { m.hp = 1; stabilized = true; }
  }
  if (opts?.reason === "defeat" && opts?.source !== "tower" && (stabilized || partyNeedsCare())) {
    state.needsRecovery = true;
  }
  return stabilized;
}

function useOutOfCombatItem(uidMon, itemId) {
  const m = findOwnedMonsterByUid(uidMon);
  if (!m || !state || !state.inventory || !state.inventory[itemId] || state.inventory[itemId] <= 0) return;
  const stBefore = computeStats(m);

  const monName = getMonsterDisplayName(m.speciesId, m.evoStage || 0, false);
  if (itemId === "yggdrasil_leaf") {
    if (m.hp > 0) {
      showToast("Ce monstre n'est pas K.O. !");
      return;
    }
    state.inventory.yggdrasil_leaf--;
    const revHp = Math.max(1, Math.floor(stBefore.maxHp * 0.50));
    m.hp = revHp;
    playSFX("heal");
    showToast(`🍃 Feuille d'Yggdrasil : ${monName} réanimé avec ${revHp} PV !`);
  } else if (m.hp <= 0) {
    showToast("Monstre K.O. : utilisez une 🍃 Feuille d'Yggdrasil ou l'Infirmerie !");
    return;
  } else if (itemId === "herb" || itemId === "potion") {
    if (m.hp >= stBefore.maxHp) {
      showToast("PV déjà au maximum !");
      return;
    }
    state.inventory[itemId]--;
    const heal = Math.max(1, Math.floor(stBefore.maxHp * (itemId === "herb" ? 0.20 : 0.60)));
    m.hp = Math.min(stBefore.maxHp, m.hp + heal);
    playSFX("heal");
    showToast(`${itemId === "herb" ? "🌿 Herbe Médicinale" : "🧪 Potion PV"} : +${heal} PV sur ${monName} !`);
  } else if (itemId === "mana_dew" || itemId === "ether") {
    if (m.mp >= stBefore.maxMp) {
      showToast("PM déjà au maximum !");
      return;
    }
    state.inventory[itemId]--;
    const mpHeal = Math.max(1, Math.floor(stBefore.maxMp * (itemId === "mana_dew" ? 0.20 : 0.60)));
    m.mp = Math.min(stBefore.maxMp, m.mp + mpHeal);
    playSFX("heal");
    showToast(`${itemId === "mana_dew" ? "🫐 Rosée de Mana" : "💧 Éther PM"} : +${mpHeal} PM sur ${monName} !`);
  } else if (itemId === "camp_bandage") {
    if ((m.injuredBattles || 0) <= 0) {
      showToast("Ce monstre n'est pas blessé !");
      return;
    }
    state.inventory.camp_bandage--;
    m.injuredBattles = 0;
    playSFX("heal");
    showToast(`🩹 Bandage de Camp : blessure de ${monName} guérie !`);
  } else if (itemId === "heal_elixir") {
    const isInjured = (m.injuredBattles || 0) > 0;
    if (!isInjured && m.hp >= stBefore.maxHp && m.mp >= stBefore.maxMp) {
      showToast("Ce monstre est déjà en pleine forme !");
      return;
    }
    state.inventory.heal_elixir--;
    m.injuredBattles = 0;
    const stClean = computeStats(m);
    m.hp = stClean.maxHp;
    m.mp = stClean.maxMp;
    playSFX("heal");
    showToast(`💉 Élixir de Soin : ${monName} guéri à 100% !`);
  } else {
    return;
  }

  if (!hasAnyInjuredMonster() && state.party.every(pm => {
    const s = computeStats(pm);
    return pm.hp >= s.maxHp && pm.mp >= s.maxMp;
  })) {
    state.needsRecovery = false;
  }

  saveGame();
  renderCurrentTab();
}

function renderRecoveryCareBanner(compact = false) {
  const needs = partyNeedsCare();
  const convLeft = state.recoveryDebuffBattles || 0;
  if (!needs && convLeft <= 0) return "";

  const infDetails = getInfirmaryCostDetails();
  const infCost = infDetails.cost;
  const canAffordInf = state.gold >= infCost;
  const injuredCount = infDetails.injuredCount;
  const infPriceLabel = infDetails.safeguardActive
    ? `🪙 ${infCost} Or <span class="text-[9px] font-normal opacity-90">(au lieu de ${infDetails.rawCost})</span>`
    : `🪙 ${infCost} Or`;

  return `
    <div class="rpg-panel border-rose-500/70 bg-rose-950/25 p-2.5 mb-3">
      ${convLeft > 0 ? `
        <div class="bg-amber-950/70 border border-amber-400/70 rounded px-2 py-1 mb-2 flex items-center justify-between text-[10px]">
          <span class="font-black text-amber-200">🩹 CONVALESCENCE ACTIVE (-50% Or & XP)</span>
          <span class="font-bold text-amber-300">${convLeft} combat(s) restant(s)</span>
        </div>
      ` : ""}
      ${needs ? `
        <div class="text-[11px] font-black text-rose-300 mb-1.5 flex items-center justify-between">
          <span>🚨 Équipe affaiblie ou blessée${injuredCount > 0 ? ` (${injuredCount} blessé(s))` : ""}</span>
          <span class="text-[9px] text-slate-300 font-normal">Soin gratuit bloqué</span>
        </div>
        <div class="grid grid-cols-2 gap-1.5">
          <button onclick="payFullInfirmary()" ${canAffordInf ? "" : "disabled"} class="rpg-btn rpg-btn-emerald min-h-[46px] py-2 px-2 text-[10.5px] leading-tight">
            🏥 Infirmerie Complète<br/><span class="font-black">${infPriceLabel}</span> (100% + Guérit)
          </button>
          <button onclick="useEmergencyRecovery()" class="rpg-btn rpg-btn-orange min-h-[46px] py-2 px-2 text-[10.5px] leading-tight">
            🩹 Soin de Secours<br/><span class="font-black">Gratuit</span> (75% PV/50% PM • Malus)
          </button>
        </div>
      ` : `
        <div class="flex items-center justify-between gap-2">
          <span class="text-[10px] text-amber-200/90">L'Infirmerie peut lever la Convalescence immédiatement.</span>
          <button onclick="payFullInfirmary()" ${canAffordInf ? "" : "disabled"} class="rpg-btn rpg-btn-emerald py-1.5 px-2.5 text-[10px] shrink-0">
            🏥 Lever (${infPriceLabel})
          </button>
        </div>
      `}
    </div>
  `;
}

/* ============================================================================
   9. UI HELPERS (HUD, NAV NOTIFICATION BADGES, TOAST, MODALS, SHOP & RELICS)
   ============================================================================ */
function updateNavBadges() {
  if (!state) return;
  const allMons = [...state.party, ...state.reserve];

  // Team badge: unspent PC or ready evolution
  const teamNotify = allMons.some(m => (m.unspentPC || 0) > 0 || canEvolveMonster(m));
  const bTeam = document.getElementById("badge-team");
  if (bTeam) bTeam.classList.toggle("hidden", !teamNotify);

  // HQ badge: any building upgradable or owned equipment forgeable
  let hqNotify = false;
  ["training", "forge", "slimeHut", "vault"].forEach(bId => {
    const cur = state.hq[bId] || 1;
    if (cur < HQ_BUILDINGS[bId].maxLevel && state.gold >= getHQUpgradeCost(bId, cur)) {
      hqNotify = true;
    }
  });
  if (!hqNotify && typeof SHOP_ITEMS !== "undefined" && SHOP_ITEMS) {
    Object.values(SHOP_ITEMS).forEach(eq => {
      if (!eq || eq.category !== "equipment" || eq.legacyOnly) return;
      const eqLv = (state.equipmentLevels && state.equipmentLevels[eq.id]) || 0;
      const owned = ((state.inventory && state.inventory[eq.id]) || 0) + allMons.filter(m => m && m.equipment === eq.id).length;
      if ((owned > 0 || eqLv > 0) && eqLv < ((state.hq && state.hq.forge) || 1) && eqLv < 10) {
        if (typeof canAffordForgeUpgrade === "function" && canAffordForgeUpgrade(eq.id, eqLv)) hqNotify = true;
      }
    });
  }
  if (!hqNotify && typeof hasClaimableVillageQuest === "function" && hasClaimableVillageQuest(state)) {
    hqNotify = true;
  }
  const bHq = document.getElementById("badge-hq");
  if (bHq) bHq.classList.toggle("hidden", !hqNotify);

  // Dojo badge: unspent PMa or relics redeemable
  const canBuyTalent = typeof TRAINER_TALENTS !== "undefined" && TRAINER_TALENTS && Object.values(TRAINER_TALENTS).some(t => {
    const r = getTalentRank(t.id);
    return r < t.maxRank && (state.pma || 0) >= t.costs[r];
  });
  const minRelicCost = (typeof AWAKENING_RELICS !== "undefined" && AWAKENING_RELICS)
    ? Math.min(...Object.values(AWAKENING_RELICS).map(r => Number(r?.shardCost) || Infinity))
    : 50;
  const canBuyRelic = (state.awakeningShards || 0) >= minRelicCost;
  const bDojo = document.getElementById("badge-dojo");
  if (bDojo) bDojo.classList.toggle("hidden", !(canBuyTalent || canBuyRelic));
}

function updateHUD() {
  if (!state) return;
  syncVillageQuestGoldStats(state);
  const goldEl = document.getElementById("hud-gold");
  if (goldEl) goldEl.textContent = state.gold;
  const shardsEl = document.getElementById("hud-shards");
  if (shardsEl) shardsEl.textContent = state.awakeningShards || 0;
  const pmaEl = document.getElementById("hud-pma");
  if (pmaEl) pmaEl.textContent = state.pma;
  const rankEl = document.getElementById("hud-rank");
  if (rankEl) {
    const rankLabel = (state.dojoCleared >= 0 && Array.isArray(DOJO_TOURNAMENTS) && DOJO_TOURNAMENTS.length > 0)
      ? DOJO_TOURNAMENTS[Math.min(state.dojoCleared, DOJO_TOURNAMENTS.length - 1)].rank
      : "Aucun";
    rankEl.textContent = rankLabel;
  }
  const sndBtn = document.getElementById("btn-sound");
  if (sndBtn) sndBtn.textContent = state.soundEnabled === false ? "🔇" : "🔊";
  updateNavBadges();
  if (typeof PauseMenu !== "undefined" && PauseMenu && typeof PauseMenu.refreshStatusIfOpen === "function") {
    PauseMenu.refreshStatusIfOpen();
  }
}

let toastTimer = null;
function showToast(msg) {
  const box = document.getElementById("toast-box");
  if (!box) return;
  box.textContent = msg;
  box.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.add("hidden"), 2700);
}

function openModal(html, dismissible = false) {
  const overlay = document.getElementById("modal-overlay");
  const content = document.getElementById("modal-content");
  if (!overlay || !content) return;
  content.innerHTML = html;
  overlay.dataset.dismissible = dismissible ? "true" : "false";
  overlay.setAttribute("aria-hidden", "false");
  overlay.onclick = dismissible ? (e) => { if (e.target === overlay) closeModal(); } : null;
  overlay.classList.remove("hidden");
}

function closeModal() {
  const overlay = document.getElementById("modal-overlay");
  if (overlay) {
    overlay.onclick = null;
    overlay.dataset.dismissible = "false";
    overlay.setAttribute("aria-hidden", "true");
    overlay.classList.add("hidden");
  }
  if (typeof PauseMenu !== "undefined" && PauseMenu && typeof PauseMenu.isOpen === "function" && PauseMenu.isOpen()) {
    if (typeof PauseMenu.refreshIfOpen === "function") PauseMenu.refreshIfOpen();
    return;
  }
  if (typeof Village2D !== "undefined" && Village2D && typeof Village2D.onModalClosed === "function") {
    try { Village2D.onModalClosed(); } catch (_) {}
  }
  if (typeof combat !== "undefined" && combat) {
    if (typeof syncCombatMusic === "function") {
      syncCombatMusic();
    } else if (typeof window !== "undefined" && typeof window.setMusicState === "function") {
      if (combat.mode === "dojo") window.setMusicState({ mode: "dojo" });
      else if (combat.mode === "tower") window.setMusicState({ mode: "tower", floor: combat.wave || 1 });
      else if (combat.isWorldBoss || combat.subMode === "explore_boss") window.setMusicState({ boss: true });
      else if (combat.zone && combat.zone.id) window.setMusicState({ biome: combat.zone.id });
    }
  } else if (typeof WorldExplore !== "undefined" && WorldExplore && typeof WorldExplore.isActive === "function" && WorldExplore.isActive()) {
    if (typeof WorldExplore.syncMusic === "function") {
      WorldExplore.syncMusic();
    } else if (typeof window !== "undefined" && typeof window.setMusicState === "function") {
      const towerSess = typeof WorldExplore.getTowerSession === "function" ? WorldExplore.getTowerSession() : null;
      if (towerSess) window.setMusicState({ mode: "tower", floor: towerSess.floor || 1 });
    }
  } else if (currentTab === "hq") {
    const vi = (typeof VillageInteriors !== "undefined" && VillageInteriors) || window.VillageInteriors;
    window.setMusicState?.(vi?.isInside?.() ? "interior" : "village");
  }
}

const NAV_TABS = ["adventure", "team", "synthesis", "hq", "dojo", "bestiary"];

function syncNavActiveTab(activeTab = currentTab) {
  const target = NAV_TABS.includes(activeTab) ? activeTab : "hq";
  NAV_TABS.forEach(t => {
    const btn = document.getElementById("nav-" + t);
    if (!btn) return;
    if (t === target) {
      btn.classList.remove("text-slate-400");
      btn.classList.add("text-[#f5b942]", "bg-[#1a2230]", "nav-active-tab");
      btn.setAttribute("aria-current", "page");
    } else {
      btn.classList.add("text-slate-400");
      btn.classList.remove("text-[#f5b942]", "bg-[#1a2230]", "nav-active-tab");
      btn.removeAttribute("aria-current");
    }
  });
}

function switchTab(tab, opts = null) {
  if (!NAV_TABS.includes(tab)) return;
  if (combat) {
    showToast("⚠️ Terminez le combat en cours !");
    return;
  }
  if (typeof WorldExplore !== "undefined" && WorldExplore && typeof WorldExplore.isActive === "function" && WorldExplore.isActive()) {
    showToast("⚠️ Sortez au campement avant de changer d'onglet !");
    return;
  }
  const leavingVillage = (currentTab === "hq" && tab !== "hq")
    || (tab !== "hq" && typeof Village2D !== "undefined" && Village2D && typeof Village2D.isActive === "function" && Village2D.isActive());
  if (leavingVillage && typeof Village2D !== "undefined" && Village2D && typeof Village2D.stopLoop === "function") {
    Village2D.stopLoop();
  }
  const modalOverlay = document.getElementById("modal-overlay");
  if (modalOverlay && !modalOverlay.classList.contains("hidden")) closeModal();
  if (tab !== "hq" && typeof window !== "undefined" && typeof window.stopMusic === "function") {
    window.stopMusic();
  }
  if (typeof PauseMenu !== "undefined" && PauseMenu && typeof PauseMenu.isOpen === "function" && PauseMenu.isOpen()) {
    PauseMenu.close(true);
  }
  if (!opts?.silent) playSFX("click");
  currentTab = tab;
  // Aucun soin gratuit automatique lors du changement d'onglet vers Aventure (préserve Infirmerie / Soin de Secours / Convalescence)
  syncNavActiveTab(tab);
  renderCurrentTab();
  if (typeof PauseMenu !== "undefined" && PauseMenu && typeof PauseMenu.syncShellMode === "function") {
    PauseMenu.syncShellMode();
  }
}

function getFamilyBgClass(family) {
  if (family === "???") return "family-bg-unknown";
  const known = ["Gluant", "Bête", "Dragon", "Démon", "Matière", "Oiseau", "Insecte"];
  return known.includes(family) ? `family-bg-${family}` : "family-bg-unknown";
}

function renderCurrentTab() {
  if (combat) {
    renderCombat();
    if (typeof PauseMenu !== "undefined" && PauseMenu && typeof PauseMenu.syncShellMode === "function") PauseMenu.syncShellMode();
    return;
  }
  if (typeof PauseMenu !== "undefined" && PauseMenu && typeof PauseMenu.isSubViewOpen === "function" && PauseMenu.isSubViewOpen()) {
    PauseMenu.refreshSubView();
    if (typeof PauseMenu.syncShellMode === "function") PauseMenu.syncShellMode();
    return;
  }
  if (typeof WorldExplore !== "undefined" && WorldExplore && typeof WorldExplore.isActive === "function" && WorldExplore.isActive()) {
    WorldExplore.renderView();
    if (typeof PauseMenu !== "undefined" && PauseMenu && typeof PauseMenu.syncShellMode === "function") PauseMenu.syncShellMode();
    return;
  }
  if (currentTab !== "hq") {
    if (typeof Village2D !== "undefined" && Village2D && typeof Village2D.stopLoop === "function") {
      Village2D.stopLoop();
    }
    if (typeof window !== "undefined" && typeof window.stopMusic === "function") {
      window.stopMusic();
    }
  }
  const el = document.getElementById("main-content");
  if (!el) return;
  el.scrollTop = 0;
  el.classList.remove("tab-enter");
  void el.offsetWidth;
  el.classList.add("tab-enter");
  if (currentTab === "adventure") renderAdventure(el);
  else if (currentTab === "team") renderTeam(el);
  else if (currentTab === "synthesis") renderSynthesis(el);
  else if (currentTab === "hq") renderHQ(el);
  else if (currentTab === "dojo") renderDojo(el);
  else if (currentTab === "bestiary") renderBestiary(el);
  if (typeof PauseMenu !== "undefined" && PauseMenu && typeof PauseMenu.syncShellMode === "function") {
    PauseMenu.syncShellMode();
  }
}

function renderShopBannerSVG() {
  return `
    <div class="relative rounded-xl overflow-hidden border border-amber-500/50 mb-2.5 shadow-md">
      <svg viewBox="0 0 400 64" class="w-full h-[64px] block">
        <defs>
          <linearGradient id="shopBgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#1e130c"/>
            <stop offset="55%" stop-color="#2c1810"/>
            <stop offset="100%" stop-color="#171926"/>
          </linearGradient>
          <radialGradient id="shopLanternGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#fde047" stop-opacity="0.65"/>
            <stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="400" height="64" fill="url(#shopBgGrad)"/>
        <g>
          <path d="M0,0 H400 V15 Q380,21 360,15 Q340,21 320,15 Q300,21 280,15 Q260,21 240,15 Q220,21 200,15 Q180,21 160,15 Q140,21 120,15 Q100,21 80,15 Q60,21 40,15 Q20,21 0,15 Z" fill="#991b1b"/>
          <path d="M20,0 H40 V15 Q30,21 20,15 Z M60,0 H80 V15 Q70,21 60,15 Z M100,0 H120 V15 Q110,21 100,15 Z M140,0 H160 V15 Q150,21 140,15 Z M180,0 H200 V15 Q190,21 180,15 Z M220,0 H240 V15 Q230,21 220,15 Z M260,0 H280 V15 Q270,21 260,15 Z M300,0 H320 V15 Q310,21 300,15 Z M340,0 H360 V15 Q350,21 340,15 Z M380,0 H400 V15 Q390,21 380,15 Z" fill="#d97706"/>
          <line x1="0" y1="15" x2="400" y2="15" stroke="#fbbf24" stroke-width="1" opacity="0.5"/>
        </g>
        <rect x="0" y="54" width="400" height="10" fill="#451a03"/>
        <line x1="0" y1="54" x2="400" y2="54" stroke="#b45309" stroke-width="1.2"/>
        <circle cx="24" cy="34" r="18" fill="url(#shopLanternGlow)"/>
        <line x1="24" y1="15" x2="24" y2="23" stroke="#fbbf24" stroke-width="1.4"/>
        <rect x="19" y="23" width="10" height="13" rx="2" fill="#fef08a" stroke="#d97706" stroke-width="1.3"/>
        <g transform="translate(342, 26)">
          <rect x="4" y="4" width="5" height="4" rx="1" fill="#cbd5e1"/>
          <circle cx="6.5" cy="16" r="8" fill="#10b981" stroke="#6ee7b7" stroke-width="1.2"/>
          <circle cx="4.5" cy="14" r="2" fill="#ffffff" opacity="0.55"/>
          <rect x="21" y="7" width="4" height="3" rx="1" fill="#cbd5e1"/>
          <circle cx="23" cy="17" r="6.5" fill="#0ea5e9" stroke="#7dd3fc" stroke-width="1.2"/>
          <polygon points="39,9 45,17 39,25 33,17" fill="#22d3ee" stroke="#cffafe" stroke-width="1.1"/>
        </g>
        <text x="44" y="34" font-size="13" font-weight="900" fill="#fef08a" letter-spacing="0.3">🛒 Échoppe du Campement</text>
        <text x="44" y="47" font-size="9.5" font-weight="700" fill="#fde68a" opacity="0.85">Provisions, équipements &amp; reliques d'éveil</text>
      </svg>
      <div class="bg-[#120e0b]/95 px-2.5 py-1.5 border-t border-amber-500/30 flex items-center justify-between gap-2">
        <span class="text-[10px] font-bold text-amber-200/80">Bourse du dresseur :</span>
        <div class="flex items-center gap-1.5 text-[11px] font-black">
          <span class="px-2 py-0.5 rounded-full bg-amber-950/90 border border-amber-500/50 text-amber-300">🪙 ${state.gold}</span>
          <span class="px-2 py-0.5 rounded-full bg-cyan-950/90 border border-cyan-500/50 text-cyan-300">💠 ${state.awakeningShards || 0}</span>
        </div>
      </div>
    </div>
  `;
}

function openShopModal(tab = null) {
  if (tab) shopModalTab = tab;
  if (shopModalTab === "equipment") shopModalTab = "consumables";
  playSFX("click");

  const shards = state.awakeningShards || 0;

  const consumablesHtml = Object.values(SHOP_ITEMS)
    .filter(it => it.category === "consumable")
    .map(it => {
      const owned = (state.inventory && state.inventory[it.id]) || 0;
      const canBuy = state.gold >= it.price;
      return `
        <div class="bg-[#131924] border border-slate-700 rounded-lg p-2.5 mb-2 flex items-center justify-between gap-2">
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="text-sm">${it.icon}</span>
              <span class="text-xs font-black text-white">${it.name}</span>
              <span class="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-emerald-300 font-bold">Sac: ${owned}</span>
            </div>
            <div class="text-[10px] text-slate-300 mt-0.5 leading-snug">${it.desc || ""}</div>
          </div>
          <button onclick="buyItem('${it.id}')" ${canBuy ? "" : "disabled"} class="rpg-btn rpg-btn-gold px-2.5 py-1.5 text-xs shrink-0">
            🪙 ${it.price}
          </button>
        </div>
      `;
    }).join("");

  const relicsHtml = Object.values(AWAKENING_RELICS).map(rel => {
    const owned = (state.relics && state.relics[rel.id]) || 0;
    const canBuy = shards >= rel.shardCost;
    return `
      <div class="bg-[#131924] border border-cyan-500/50 rounded-lg p-2.5 mb-2 flex items-center justify-between gap-2">
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="text-sm">${rel.icon}</span>
            <span class="text-xs font-black text-cyan-200">${rel.name}</span>
            <span class="text-[10px] px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 font-bold">Sac: ${owned}</span>
          </div>
          <div class="text-[10px] text-slate-300 mt-0.5 leading-snug">${rel.desc}</div>
        </div>
        <button onclick="buyRelic('${rel.id}')" ${canBuy ? "" : "disabled"} class="rpg-btn rpg-btn-cyan px-2.5 py-1.5 text-xs shrink-0">
          💠 ${rel.shardCost}
        </button>
      </div>
    `;
  }).join("");

  const scrollsList = (typeof MYSTERY_RECIPE_SCROLLS !== "undefined" && Array.isArray(MYSTERY_RECIPE_SCROLLS))
    ? MYSTERY_RECIPE_SCROLLS
    : [];
  let totalRemainingScrollRecipes = 0;
  const scrollsHtml = scrollsList.map(sc => {
    const totalInTier = typeof getRecipePoolByRanks === "function" ? getRecipePoolByRanks(sc.ranks).length : 0;
    const unrevealed = typeof getUnrevealedRecipesByRanks === "function" ? getUnrevealedRecipesByRanks(sc.ranks) : [];
    const remaining = unrevealed.length;
    totalRemainingScrollRecipes += remaining;
    const shardCost = Math.max(0, Math.floor(Number(sc.shardPrice) || 0));
    const hasGold = state.gold >= sc.price;
    const hasShards = shards >= shardCost;
    const isSoldOut = remaining <= 0;
    const canBuy = !isSoldOut && hasGold && hasShards;
    const statusBadge = isSoldOut
      ? `<span class="text-[10px] px-1.5 py-0.5 rounded bg-emerald-950 border border-emerald-500/40 text-emerald-300 font-bold">Complet ✅</span>`
      : `<span class="text-[10px] px-1.5 py-0.5 rounded bg-fuchsia-950/90 border border-fuchsia-500/45 text-fuchsia-200 font-bold">Inédites : ${remaining}/${totalInTier}</span>`;
    const priceBreakdownHtml = (!isSoldOut && shardCost > 0)
      ? `<div class="flex items-center gap-1.5 flex-wrap mt-1 text-[10px] font-bold">
          <span class="${hasGold ? "text-amber-300" : "text-rose-400"}">🪙 ${sc.price} Or</span>
          <span class="text-slate-500">+</span>
          <span class="${hasShards ? "text-cyan-300" : "text-rose-400"}">💠 ${shardCost} Éclats</span>
        </div>`
      : "";
    const btnInner = isSoldOut
      ? `<div class="text-[10px] font-black text-emerald-300">Complet</div>`
      : `<div>🪙 ${sc.price}</div>${shardCost > 0 ? `<div class="text-[10px] text-cyan-200 font-black">+ 💠 ${shardCost}</div>` : ""}`;
    return `
      <div class="bg-[#131924] border border-fuchsia-500/40 rounded-lg p-2.5 mb-2 flex items-center justify-between gap-2">
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="text-sm">${sc.icon}</span>
            <span class="text-xs font-black text-white">${sc.name}</span>
            ${statusBadge}
          </div>
          <div class="text-[10px] text-slate-300 mt-0.5 leading-snug">${sc.desc}</div>
          ${priceBreakdownHtml}
        </div>
        <button onclick="buyMysteryScroll('${sc.id}')" ${canBuy ? "" : "disabled"} class="rpg-btn rpg-btn-gold px-2.5 py-1.5 text-[11px] leading-tight text-right shrink-0">
          ${btnInner}
        </button>
      </div>
    `;
  }).join("");

  const activeShelfHtml = shopModalTab === "scrolls"
    ? scrollsHtml
    : shopModalTab === "relics"
      ? relicsHtml
      : consumablesHtml;

  openModal(`
    ${renderShopBannerSVG()}
    <div class="ux-kpi-ribbon">
      <span class="ux-kpi-pill text-amber-200">🪙 ${state.gold || 0} Or</span>
      <span class="ux-kpi-pill text-cyan-200">💎 ${shards} Éclats d'Éveil</span>
    </div>
    <div class="ux-sticky-bar">
      <div class="grid grid-cols-3 gap-1.5">
        <button onclick="openShopModal('consumables')" class="subtab-pill min-h-[40px] ${shopModalTab === "consumables" ? "subtab-pill-active" : ""}">
          🧪 Objets
        </button>
        <button onclick="openShopModal('scrolls')" class="subtab-pill min-h-[40px] ${shopModalTab === "scrolls" ? "subtab-pill-active" : ""}">
          📜 Parchemins ${totalRemainingScrollRecipes > 0 ? `<span class="px-1.5 py-0.5 rounded-full bg-fuchsia-400 text-slate-950 font-black text-[9px]">${totalRemainingScrollRecipes}</span>` : ""}
        </button>
        <button onclick="openShopModal('relics')" class="subtab-pill min-h-[40px] ${shopModalTab === "relics" ? "subtab-pill-active" : ""}">
          🗼 Reliques ${shards >= 25 ? `<span class="px-1.5 py-0.5 rounded-full bg-cyan-400 text-slate-950 font-black text-[9px]">${shards}</span>` : ""}
        </button>
      </div>
    </div>
    <div class="max-h-[52dvh] overflow-y-auto pr-0.5">
      ${activeShelfHtml}
    </div>
    <button onclick="closeModal()" class="rpg-btn w-full min-h-[42px] py-2 text-xs font-black mt-3">Fermer</button>
  `, true);
}

function buyMysteryScroll(scrollId) {
  const list = (typeof MYSTERY_RECIPE_SCROLLS !== "undefined" && Array.isArray(MYSTERY_RECIPE_SCROLLS))
    ? MYSTERY_RECIPE_SCROLLS
    : [];
  const sc = list.find(s => s.id === scrollId);
  if (!sc) return;

  const unrevealed = typeof getUnrevealedRecipesByRanks === "function" ? getUnrevealedRecipesByRanks(sc.ranks) : [];
  if (unrevealed.length === 0) {
    showToast("✅ Toutes les recettes de ce rang sont déjà révélées !");
    return;
  }

  const shardCost = Math.max(0, Math.floor(Number(sc.shardPrice) || 0));
  if (state.gold < sc.price) {
    showToast(`❌ Or insuffisant (${sc.price} Or requis) !`);
    return;
  }
  if ((state.awakeningShards || 0) < shardCost) {
    showToast(`❌ Éclats d'Éveil insuffisants (${shardCost} 💠 requis) !`);
    return;
  }

  const unlockedRes = typeof unlockMysteryRecipeHint === "function"
    ? unlockMysteryRecipeHint({ ranks: sc.ranks })
    : { recipe: null };
  if (!unlockedRes || !unlockedRes.recipe) {
    showToast("✅ Aucune recette inédite restante dans ce palier !");
    return;
  }

  syncVillageQuestGoldStats(state);
  state.gold -= sc.price;
  if (shardCost > 0) {
    state.awakeningShards = Math.max(0, (state.awakeningShards || 0) - shardCost);
  }
  playSFX("heal");
  saveGame();
  updateHUD();

  const pick = unlockedRes.recipe;
  const resMon = typeof MONSTER_DB !== "undefined" ? MONSTER_DB[pick.result] : null;
  const p1Mon = typeof MONSTER_DB !== "undefined" ? MONSTER_DB[pick.p1] : null;
  const p2Mon = typeof MONSTER_DB !== "undefined" ? MONSTER_DB[pick.p2] : null;
  const reqBadges = typeof formatRecipeReqBadges === "function" ? formatRecipeReqBadges(pick) : "";
  const targetLabel = resMon ? `${resMon.name} (Rang ${resMon.rank})` : pick.result;
  const parentsLabel = (p1Mon && p2Mon) ? `${p1Mon.name} + ${p2Mon.name}` : `${pick.p1} + ${pick.p2}`;

  openModal(`
    <div class="text-center">
      <div class="text-base font-black text-fuchsia-300 mb-1">${sc.icon} ${sc.name}</div>
      <p class="text-xs text-slate-300 mb-3">Le parchemin se déroule et révèle une combinaison secrète :</p>
      <div class="bg-[#131924] p-3 rounded-lg border border-fuchsia-400/60 text-left space-y-1.5 mb-3">
        <div class="text-xs font-black text-amber-300">🎯 Résultat : ${targetLabel}</div>
        <div class="text-[11px] text-emerald-300 font-bold">🧬 Formule : ${parentsLabel} ${reqBadges}</div>
        <div class="text-[11px] text-slate-300 italic pt-1 border-t border-slate-800">« ${pick.hint || "Recette consignée par les maîtres synthétiseurs."} »</div>
      </div>
      <div class="text-[10px] text-fuchsia-300/90 font-bold mb-3">📖 Ajoutée au Grimoire (recettes inédites restantes : ${unlockedRes.remainingAfter})</div>
      <div class="grid grid-cols-2 gap-2">
        <button onclick="openShopModal('scrolls')" class="rpg-btn rpg-btn-gold py-2 text-xs">🛒 Boutique</button>
        <button onclick="closeModal()" class="rpg-btn py-2 text-xs">Fermer</button>
      </div>
    </div>
  `, true);
}

function buyItem(itemId) {
  const it = SHOP_ITEMS[itemId];
  if (!it || it.dojoExclusive || it.legacyOnly || it.category === "equipment") return;
  const shardCost = Math.max(0, Math.floor(Number(it.shardPrice) || 0));
  if (state.gold < it.price) {
    showToast(`❌ Or insuffisant (${it.price} Or requis) !`);
    return;
  }
  if ((state.awakeningShards || 0) < shardCost) {
    showToast(`❌ Éclats d'Éveil insuffisants (${shardCost} 💠 requis) !`);
    return;
  }
  syncVillageQuestGoldStats(state);
  state.gold -= it.price;
  if (shardCost > 0) {
    state.awakeningShards = Math.max(0, (state.awakeningShards || 0) - shardCost);
  }
  if (!state.inventory) state.inventory = {};
  state.inventory[itemId] = (state.inventory[itemId] || 0) + 1;
  playSFX("click");
  saveGame();
  updateHUD();
  showToast(shardCost > 0 ? `✅ ${it.name} acheté (-${it.price} Or, -${shardCost} 💠) !` : `✅ ${it.name} acheté !`);
  openShopModal();
}

function buyRelic(relicId) {
  const rel = AWAKENING_RELICS[relicId];
  if (!rel || (state.awakeningShards || 0) < rel.shardCost) return;
  state.awakeningShards -= rel.shardCost;
  if (!state.relics) state.relics = {};
  state.relics[relicId] = (state.relics[relicId] || 0) + 1;
  playSFX("heal");
  saveGame();
  updateHUD();
  showToast(`💠 ${rel.name} obtenue !`);
  openShopModal();
}


function isExplicitClassicHqMode() {
  return Boolean(
    state?.hqViewMode === "classic" || state?.villageViewMode === "classic" ||
    (typeof hqViewMode !== "undefined" && hqViewMode === "classic")
  );
}

function getRpgGlobals() {
  const w = typeof window !== "undefined" ? window : {};
  return {
    v2d: (typeof Village2D !== "undefined" && Village2D) || w.Village2D || null,
    vi: (typeof VillageInteriors !== "undefined" && VillageInteriors) || w.VillageInteriors || null,
    pm: (typeof PauseMenu !== "undefined" && PauseMenu) || w.PauseMenu || null,
    we: (typeof WorldExplore !== "undefined" && WorldExplore) || w.WorldExplore || null,
    ac: (typeof ArenaCanvas !== "undefined" && ArenaCanvas) || w.ArenaCanvas || null
  };
}

function prepareInitialVillageEntry() {
  const { v2d, we } = getRpgGlobals();
  if (combat || we?.isActive?.()) return;
  currentTab = "hq";
  if (!isExplicitClassicHqMode() && v2d?.enterWithSpawn && !v2d.isActive?.() && !window._pendingVillageSpawn) {
    try { v2d.enterWithSpawn("plaza", { boot: true }); } catch (_) {}
  }
}

function returnToVillageSpawn(spawnMode = "plaza", opts = {}) {
  const mode = spawnMode || "plaza";
  const o = (opts && typeof opts === "object") ? opts : {};
  const { v2d, vi, pm, we, ac } = getRpgGlobals();
  try { pm?.close?.(true); } catch (_) {}
  try { window.setMusicDucked?.(false); } catch (_) {}
  const ov = typeof document !== "undefined" ? document.getElementById("modal-overlay") : null;
  if (ov && !ov.classList.contains("hidden")) {
    ov.onclick = null;
    ov.dataset.dismissible = "false";
    ov.setAttribute("aria-hidden", "true");
    ov.classList.add("hidden");
  }
  if (mode === "infirmary_wakeup") ensureEmergencyWakeupState(o);

  if (we?.isActive?.()) {
    try { we.forceReset ? we.forceReset() : (we.stopLoop?.(), we.closeOnTowerDefeat?.()); } catch (_) {}
  } else if (typeof we?.stopLoop === "function") {
    try { we.stopLoop({ keepMusic: true }); } catch (_) {}
  }
  if (combat && o.forceClearCombat) {
    try { ac?.unmount?.(); } catch (_) {}
    combat = null;
  }
  if (combat) return false;
  try { ac?.unmount?.(); } catch (_) {}

  const silent = Boolean(o.boot || mode === "infirmary_wakeup" || o.silent);
  const useV2d = !isExplicitClassicHqMode() && typeof v2d?.enterWithSpawn === "function";
  const wasActive = Boolean(useV2d && v2d.isActive?.());

  if (useV2d && !wasActive) {
    try { v2d.enterWithSpawn(mode, o); } catch (_) {}
    if (currentTab !== "hq") switchTab("hq", { silent });
    else { syncNavActiveTab("hq"); renderCurrentTab(); }
  } else if (useV2d) {
    if (currentTab !== "hq") switchTab("hq", { silent });
    else syncNavActiveTab("hq");
    try { v2d.enterWithSpawn(mode, o); } catch (_) {}
  } else {
    if (currentTab !== "hq") switchTab("hq", { silent });
    else { syncNavActiveTab("hq"); renderCurrentTab(); }
    window.setMusicState?.(vi?.isInside?.() ? "interior" : "village");
  }

  try { pm?.syncShellMode?.(); } catch (_) {}
  try { updateHUD(); } catch (_) {}
  return true;
}

let _initialVillageBootDone = false;
function runInitialVillageBootGuard() {
  if (_initialVillageBootDone) return;
  _initialVillageBootDone = true;
  const { v2d, pm, we } = getRpgGlobals();
  if (combat || we?.isActive?.()) return;
  const vActive = Boolean(v2d?.isActive?.());
  if (currentTab !== "hq" || (!isExplicitClassicHqMode() && !vActive) || window._pendingVillageSpawn) {
    returnToVillageSpawn("plaza", { boot: true });
  } else {
    syncNavActiveTab("hq");
    try { pm?.syncShellMode?.(); } catch (_) {}
  }
}

if (typeof window !== "undefined") {
  window.returnToVillageSpawn = returnToVillageSpawn;
  window.ensureEmergencyWakeupState = ensureEmergencyWakeupState;
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => setTimeout(runInitialVillageBootGuard, 50), { once: true });
    } else {
      setTimeout(runInitialVillageBootGuard, 50);
    }
  }
  window.addEventListener?.("load", () => setTimeout(runInitialVillageBootGuard, 0), { once: true });
}

/* Village2D lifecycle bridges: combat and exploration entry points. */
(function installVillage2DLifecycleHooks() {
  if (typeof window === "undefined") return;
  const stopVillage = () => {
    if (typeof Village2D !== "undefined" && Village2D && typeof Village2D.stopLoop === "function") Village2D.stopLoop();
  };
  ["startAdventure", "startWorldEncounter", "startDojo", "startAwakeningTower", "startTowerFloorEncounter"].forEach(name => {
    const original = window[name];
    if (typeof original !== "function" || original.__village2dWrapped) return;
    const wrapped = function(...args) { stopVillage(); return original.apply(this, args); };
    wrapped.__village2dWrapped = true;
    window[name] = wrapped;
  });
  if (typeof WorldExplore !== "undefined") {
    ["start", "startTower"].forEach(name => {
      const original = WorldExplore[name];
      if (typeof original !== "function" || original.__village2dWrapped) return;
      WorldExplore[name] = function(...args) { stopVillage(); return original.apply(this, args); };
      WorldExplore[name].__village2dWrapped = true;
    });
  }
})();
