/* ============================================================================
   8. GAME STATE & MONSTER INSTANCE FACTORY
   ============================================================================ */
const SAVE_KEY = "synthese_arena_v32_save";
let state = null;
let currentTab = "hq";
let selectedZoneId = "prairie";
let selectedTeamMonsterUid = null;
let teamSortBy = "default"; // default | level | rank | evo
let teamRankFilter = "ALL"; // ALL | F | E | D | C | B | A | S | SS
let bestiaryRankFilter = "ALL"; // ALL | F | E | D | C | B | A | S | SS
const RANK_FILTER_LIST = ["ALL", "F", "E", "D", "C", "B", "A", "S", "SS"];
let synthSortBy = "default"; // default | level | rank | evo
let synthParentA = null;
let synthParentB = null;
let synthChosenResult = null;
let synthChosenTrees = [];
let synthUsePrismEssence = false;
let showGrimoire = false;
let grimoireFilter = "all"; // all | craftable | unlocked | locked
let synthRankFilter = "ALL";
let dojoSubTab = "tournaments";
let selectedHqBuilding = "training"; // training | forge | slimeHut | vault | infirmary
let teamDetailTab = "stats"; // stats | skills | gear
let shopModalTab = "consumables"; // consumables | equipment | relics
let bestiaryStatusFilter = "all"; // all | known | missing

function setTeamDetailTab(tab) {
  teamDetailTab = tab;
  playSFX("click");
  renderCurrentTab();
}

let combat = null;

function isCombatAnimating() {
  return Boolean(combat && combat.phase === "animating");
}

const pendingSynthesizedUids = new Set();

function recordVillageSynthesis(targetState = state) {
  if (!targetState || !targetState.villageQuests || !targetState.villageQuests.stats) return;
  targetState.villageQuests.stats.syntheses = (Number(targetState.villageQuests.stats.syntheses) || 0) + 1;
}

function flushPendingSynthesizedQuests(targetState = state) {
  if (!targetState || targetState !== state || pendingSynthesizedUids.size === 0) return;
  const allOwned = [...(Array.isArray(targetState.party) ? targetState.party : []), ...(Array.isArray(targetState.reserve) ? targetState.reserve : [])];
  if (allOwned.length === 0) return;
  const ownedUids = new Set(allOwned.map(m => m && m.uid).filter(Boolean));
  for (const candUid of Array.from(pendingSynthesizedUids)) {
    if (ownedUids.has(candUid)) {
      pendingSynthesizedUids.delete(candUid);
      recordVillageSynthesis(targetState);
    }
  }
}

function syncVillageQuestGoldStats(targetState = state) {
  if (!targetState || !targetState.villageQuests || !targetState.villageQuests.stats) return;
  const stats = targetState.villageQuests.stats;
  const curGold = Number.isFinite(Number(targetState.gold)) ? Math.max(0, Math.floor(Number(targetState.gold))) : 0;
  if (!Number.isFinite(Number(stats.lastGold))) {
    stats.lastGold = curGold;
    return;
  }
  const prevGold = Math.max(0, Math.floor(Number(stats.lastGold)));
  if (curGold > prevGold) {
    stats.goldEarned = (Number(stats.goldEarned) || 0) + (curGold - prevGold);
  }
  stats.lastGold = curGold;
}

function findOwnedMonsterByUid(uidMon, targetState = state) {
  if (!uidMon) return null;
  if (targetState) {
    if (Array.isArray(targetState.party)) {
      const inParty = targetState.party.find(m => m && m.uid === uidMon);
      if (inParty) return inParty;
    }
    if (Array.isArray(targetState.reserve)) {
      const inReserve = targetState.reserve.find(m => m && m.uid === uidMon);
      if (inReserve) return inReserve;
    }
  }
  if (targetState === state && typeof findMonsterByUid === "function") {
    return findMonsterByUid(uidMon);
  }
  return null;
}

function cleanupActiveModesForResetOrImport() {
  pendingSynthesizedUids.clear();
  if (typeof Village2D !== "undefined" && Village2D && typeof Village2D.stopLoop === "function") Village2D.stopLoop();
  if (typeof WorldExplore !== "undefined" && typeof WorldExplore.isActive === "function" && WorldExplore.isActive()) {
    if (typeof WorldExplore.forceReset === "function") {
      try { WorldExplore.forceReset(); } catch (_) {}
    } else {
      if (typeof WorldExplore.stopLoop === "function") {
        try { WorldExplore.stopLoop(); } catch (_) {}
      }
      if (typeof WorldExplore.closeOnTowerDefeat === "function") {
        try { WorldExplore.closeOnTowerDefeat(); } catch (_) {}
      }
    }
  }
  if (combat) {
    if (Array.isArray(combat.allies)) {
      for (const a of combat.allies) {
        if (a) a.ref = null;
      }
      combat.allies.length = 0;
    }
    if (Array.isArray(combat.enemies)) {
      combat.enemies.length = 0;
    }
    if (Array.isArray(combat.queuedActions)) {
      combat.queuedActions.length = 0;
    }
    combat.pendingAction = null;
    combat.pendingSkill = null;
    combat.pendingItem = null;
    combat.phase = "ended";
    combat = null;
  }
  if (typeof window !== "undefined" && typeof window.stopMusic === "function") {
    try { window.stopMusic(); } catch (_) {}
  }
  selectedTeamMonsterUid = null;
  synthParentA = null;
  synthParentB = null;
  synthChosenResult = null;
  synthChosenTrees = [];
  synthUsePrismEssence = false;
  prepareInitialVillageEntry();
}

const justEvolvedToStage1Map = new WeakMap();

function consumeJustEvolvedFlag(mon) {
  if (!mon || (typeof mon !== "object" && typeof mon !== "function")) return false;
  if (!justEvolvedToStage1Map.has(mon)) return false;
  const val = Boolean(justEvolvedToStage1Map.get(mon));
  justEvolvedToStage1Map.delete(mon);
  return val;
}

function applyProportionalVitalsOnMaxIncrease(mon, prevMaxHp, prevMaxMp, nextStats) {
  if (!mon || !nextStats) return;
  if (mon.hp > 0) {
    if (prevMaxHp > 0 && nextStats.maxHp > prevMaxHp) {
      const ratioHp = Math.min(1, Math.max(0, mon.hp / prevMaxHp));
      mon.hp = Math.min(nextStats.maxHp, Math.max(1, Math.round(ratioHp * nextStats.maxHp)));
    } else {
      mon.hp = Math.min(nextStats.maxHp, Math.max(1, mon.hp));
    }
  } else {
    mon.hp = 0;
  }

  if (prevMaxMp > 0 && nextStats.maxMp > prevMaxMp) {
    const ratioMp = Math.min(1, Math.max(0, (mon.mp || 0) / prevMaxMp));
    mon.mp = Math.min(nextStats.maxMp, Math.max(0, Math.round(ratioMp * nextStats.maxMp)));
  } else {
    mon.mp = Math.min(nextStats.maxMp, Math.max(0, mon.mp || 0));
  }
}

function ensurePartySlotsAndLeaderConsistent(targetState = state) {
  if (!targetState || !Array.isArray(targetState.party)) return;
  if (!Array.isArray(targetState.reserve)) targetState.reserve = [];

  // Enforce max 3 party slots by moving trailing monsters back to reserve if over capacity
  let used = getPartyUsedSlots(targetState);
  while (used > 3 && targetState.party.length > 1) {
    const popped = targetState.party.pop();
    if (popped) {
      targetState.reserve.unshift(popped);
      if (targetState === state && targetState.reserve.length > 30 && typeof showToast === "function") {
        const popName = typeof getMonsterDisplayName === "function"
          ? getMonsterDisplayName(popped.speciesId, popped.evoStage || 0, false)
          : (MONSTER_DB[popped.speciesId]?.name || popped.speciesId);
        showToast(`⚠️ Réserve au-delà de 30 (${targetState.reserve.length}/30) : ${popName} conservé en réserve.`);
      }
      used = getPartyUsedSlots(targetState);
    } else {
      break;
    }
  }

  // Ensure party has at least one monster when reserve has candidates
  if (targetState.party.length === 0 && targetState.reserve.length > 0) {
    const fitIdx = targetState.reserve.findIndex(rm => rm && (MONSTER_DB[rm.speciesId]?.size || 1) <= 3);
    if (fitIdx >= 0) {
      targetState.party.push(targetState.reserve.splice(fitIdx, 1)[0]);
    }
  }

  // Remove any party member or orphan UID from trainingSlots
  if (targetState.hq && Array.isArray(targetState.hq.trainingSlots)) {
    const partyUids = new Set(targetState.party.map(m => m && m.uid).filter(Boolean));
    const reserveUids = new Set(targetState.reserve.map(m => m && m.uid).filter(Boolean));
    targetState.hq.trainingSlots = targetState.hq.trainingSlots.filter(uidVal => !partyUids.has(uidVal) && reserveUids.has(uidVal));
  }

  // Keep selectedTeamMonsterUid pointing to a valid monster (local lookup without unguarded cross-file dependency)
  if (targetState === state && selectedTeamMonsterUid && !findOwnedMonsterByUid(selectedTeamMonsterUid, targetState)) {
    selectedTeamMonsterUid = targetState.party[0]?.uid || targetState.reserve[0]?.uid || null;
  }
}

function formatGenericThresholdsCompact() {
  return "rang du meilleur parent (max A, hors géants 2 cases) — montez de rang via dressage ou Recettes Spéciales";
}

function uid() {
  return "m_" + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
}

function getTreeMaxPts(treeId) {
  const def = SKILL_TREES[treeId];
  if (!def) return 50;
  if (typeof def.maxPts === "number") return def.maxPts;
  return Math.max(...(def.nodes || []).map(n => n.cost), 50);
}

function createMonsterInstance(speciesId, level = 1, plus = 0, options = {}) {
  const sp = MONSTER_DB[speciesId];
  if (!sp) return null;
  const safeLv = Number.isFinite(Number(level)) ? Math.max(1, Math.floor(Number(level))) : 1;
  const safePlus = Number.isFinite(Number(plus)) ? Math.max(0, Math.floor(Number(plus))) : 0;
  const base = options.inheritedBase ? { ...options.inheritedBase } : { ...sp.base };
  const nativeCap = getTreeMaxPts(sp.nativeTree);
  const rawAutoPts = Math.max(0, (safeLv - 1) * 2);
  const overflowAutoPC = options.customTrees ? 0 : Math.max(0, rawAutoPts - nativeCap);
  const trees = options.customTrees || [{ id: sp.nativeTree, pts: Math.min(nativeCap, rawAutoPts) }];
  const defaultEvo = options.evoStage !== undefined
    ? options.evoStage
    : (options.autoEvo ? (() => {
        const e1 = typeof getEvo1RequiredLevel === "function" ? getEvo1RequiredLevel(speciesId) : 25;
        const e2 = typeof getEvo2Requirement === "function" ? getEvo2Requirement(speciesId).reqLv : 38;
        return safeLv >= e2 ? 2 : (safeLv >= e1 ? 1 : 0);
      })() : 0);
  const clampedEvo = Math.max(0, Math.min(2, Number(defaultEvo) || 0));
  let evoBonusPC = 0;
  if (options.unspentPC === undefined && clampedEvo >= 1) {
    if (clampedEvo >= 1) evoBonusPC += (EVO_CONFIG[1]?.pcBonus || 4);
    if (clampedEvo >= 2) evoBonusPC += (EVO_CONFIG[2]?.pcBonus || 8);
  }
  const initialUnspentPC = options.unspentPC !== undefined
    ? Math.max(0, Number(options.unspentPC) || 0)
    : (overflowAutoPC + evoBonusPC);

  const mon = {
    uid: uid(),
    speciesId,
    level: safeLv,
    xp: 0,
    plus: safePlus,
    injuredBattles: 0,
    evoStage: clampedEvo,
    baseStats: base,
    trees,
    unspentPC: initialUnspentPC,
    hp: 1,
    mp: 1,
    shiny: Boolean(options.shiny),
    seal: options.seal || "standard",
    elitePassive: options.elitePassive || null,
    equipment: options.equipment || null,
    locked: Boolean(options.locked)
  };
  if (options.countAsSynthesis === true) {
    recordVillageSynthesis(state);
  } else if (options.inheritedBase && options.countAsSynthesis !== false && !options.isPreview && !options.dryRun) {
    pendingSynthesizedUids.add(mon.uid);
    if (pendingSynthesizedUids.size > 32) {
      const oldest = pendingSynthesizedUids.values().next().value;
      if (oldest) pendingSynthesizedUids.delete(oldest);
    }
  }
  const stats = computeStats(mon);
  mon.hp = stats.maxHp;
  mon.mp = stats.maxMp;
  return mon;
}

const MAX_MONSTER_PLUS = 50;

function getPlusStatMultiplier(plus) {
  const p = Math.min(Math.max(0, Number(plus) || 0), MAX_MONSTER_PLUS);
  if (p <= 10) return 1 + p * 0.0075;
  if (p <= 25) return 1.075 + (p - 10) * 0.005;
  return 1.15 + (p - 25) * 0.003;
}

function getPlusMpMultiplier(plus) {
  const p = Math.min(Math.max(0, Number(plus) || 0), MAX_MONSTER_PLUS);
  return 1 + p * 0.003;
}

function getPlusBirthBonusPC(plus) {
  const p = Math.min(Math.max(0, Number(plus) || 0), MAX_MONSTER_PLUS);
  return Math.floor(p / 5);
}

function getPlusXpMultiplier(plus) {
  const p = Math.min(Math.max(0, Number(plus) || 0), MAX_MONSTER_PLUS);
  return 1 + p * 0.005;
}

function computeStats(mon) {
  if (!mon || !mon.speciesId) return { maxHp: 1, maxMp: 0, atk: 1, def: 1, agi: 1 };
  const sp = MONSTER_DB[mon.speciesId];
  if (!sp) return { maxHp: 1, maxMp: 0, atk: 1, def: 1, agi: 1 };
  const safeBase = mon.baseStats || sp.base || { hp: 30, mp: 10, atk: 10, def: 10, agi: 10 };
  const safeGrowth = sp.growth || { hp: 1, mp: 1, atk: 1, def: 1, agi: 1 };
  const safeLevel = Number.isFinite(Number(mon.level)) ? Math.max(1, Number(mon.level)) : 1;
  const safePlus = Number.isFinite(Number(mon.plus)) ? Math.max(0, Number(mon.plus)) : 0;
  const isMetalBody = Boolean(sp.trait && sp.trait.id === "metal_body");
  const lvMult = safeLevel - 1;
  const plusMult = getPlusStatMultiplier(safePlus);
  const sealMult = mon.seal === "gold" ? 1.12 : mon.seal === "silver" ? 1.06 : 1.0;
  const evoMult = EVO_CONFIG[mon.evoStage || 0]?.mult || 1.0;

  // Flattened MP growth: preserves Lv.1-13 early comfort while keeping mid/late-game MP management tactical
  const mpLvMult = lvMult <= 12 ? lvMult : 12 + (lvMult - 12) * 0.62;
  const mpPlusMult = getPlusMpMultiplier(safePlus);
  const mpSealMult = mon.seal === "gold" ? 1.08 : mon.seal === "silver" ? 1.04 : 1.0;
  const mpEvoMult = 1 + (evoMult - 1) * 0.55;

  const baseHpForCalc = isMetalBody ? (sp.base?.hp || 5) : (safeBase.hp || 0);
  let maxHp = Math.floor((baseHpForCalc + (safeGrowth.hp || 0) * lvMult) * plusMult * sealMult * evoMult);
  if (isMetalBody) maxHp = Math.max(1, Math.min(35, maxHp));
  let maxMp = Math.floor(((safeBase.mp || 0) + (safeGrowth.mp || 0) * mpLvMult) * mpPlusMult * mpSealMult * mpEvoMult);
  let atk = Math.floor(((safeBase.atk || 0) + (safeGrowth.atk || 0) * lvMult) * plusMult * sealMult * evoMult);
  let def = Math.floor(((safeBase.def || 0) + (safeGrowth.def || 0) * lvMult) * plusMult * sealMult * evoMult);
  let agi = Math.floor(((safeBase.agi || 0) + (safeGrowth.agi || 0) * lvMult) * plusMult * sealMult * evoMult);

  if (mon.shiny) {
    if (sp.mainStat === "hp" && !isMetalBody) maxHp = Math.floor(maxHp * 1.10);
    else if (sp.mainStat === "mp") maxMp = Math.floor(maxMp * 1.10);
    else if (sp.mainStat === "atk") atk = Math.floor(atk * 1.10);
    else if (sp.mainStat === "def") def = Math.floor(def * 1.10);
    else if (sp.mainStat === "agi") agi = Math.floor(agi * 1.10);
  }

  const evoCfg = EVO_CONFIG[mon.evoStage || 0] || EVO_CONFIG[0];
  if ((mon.evoStage || 0) >= 1 && sp.mainStat) {
    const mainVal = sp.mainStat === "hp"
      ? (evoCfg.mainPoolBonus || 0)
      : sp.mainStat === "mp"
        ? Math.round((evoCfg.mainPoolBonus || 0) * 0.55)
        : (evoCfg.mainStatBonus || 0);
    if (mainVal > 0) {
      if (sp.mainStat === "hp" && !isMetalBody) maxHp += mainVal;
      else if (sp.mainStat === "mp") maxMp += mainVal;
      else if (sp.mainStat === "atk") atk += mainVal;
      else if (sp.mainStat === "def") def += mainVal;
      else if (sp.mainStat === "agi") agi += mainVal;
    }
  }

  const monTrees = Array.isArray(mon.trees) ? mon.trees : [];
  for (const t of monTrees) {
    if (!t) continue;
    const treeDef = SKILL_TREES[t.id];
    if (!treeDef || !Array.isArray(treeDef.nodes)) continue;
    for (const node of treeDef.nodes) {
      if (node.type === "passive" && (t.pts || 0) >= node.cost) {
        if (node.stat === "hp" && !isMetalBody) maxHp += node.val;
        if (node.stat === "mp") maxMp += node.val;
        if (node.stat === "atk") atk += node.val;
        if (node.stat === "def") def += node.val;
        if (node.stat === "agi") agi += node.val;
      }
    }
  }

  if (mon.equipment && SHOP_ITEMS && SHOP_ITEMS[mon.equipment] && SHOP_ITEMS[mon.equipment].category === "equipment") {
    const eqDef = SHOP_ITEMS[mon.equipment];
    const eqLv = (state && state.equipmentLevels && state.equipmentLevels[mon.equipment]) || 0;
    const eb = getEquipmentBonuses(mon.equipment, eqLv);
    if (!isMetalBody) maxHp += eb.hp;
    maxMp += eb.mp;
    atk += eb.atk;
    def += eb.def;
    agi += eb.agi;
    if (eb.scalePct > 0) {
      const eqScale = 1 + eb.scalePct / 100;
      const sb = eqDef.statBonus || {};
      if ((sb.hp || 0) > 0 && !isMetalBody) maxHp = Math.floor(maxHp * eqScale);
      if ((sb.mp || 0) > 0) maxMp = Math.floor(maxMp * eqScale);
      if ((sb.atk || 0) > 0) atk = Math.floor(atk * eqScale);
      if ((sb.def || 0) > 0) def = Math.floor(def * eqScale);
      if ((sb.agi || 0) > 0) agi = Math.floor(agi * eqScale);
    }
  }

  if (sp.trait && sp.trait.id === "royal_aura") {
    atk = Math.floor(atk * 1.1);
    def = Math.floor(def * 1.1);
  }

  if ((mon.injuredBattles || 0) > 0) {
    maxHp = Math.max(1, Math.floor(maxHp * 0.75));
    maxMp = Math.max(0, Math.floor(maxMp * 0.75));
    atk = Math.max(1, Math.floor(atk * 0.75));
    def = Math.max(1, Math.floor(def * 0.75));
    agi = Math.max(1, Math.floor(agi * 0.75));
  }

  return { maxHp, maxMp, atk, def, agi };
}

function getPartyAverageStatPower() {
  if (!state || !Array.isArray(state.party) || state.party.length === 0) return 100;
  let total = 0;
  for (const m of state.party) {
    const st = computeStats(m);
    total += (st.maxHp / 4 + st.atk + st.def + st.agi) / 4;
  }
  return Math.max(1, total / state.party.length);
}

function getCalibratedTowerFloor(ratio) {
  const partyPower = getPartyAverageStatPower();
  const targetPower = partyPower * ratio;

  let bestFloor = 1;
  let bestDiff = Infinity;

  for (let floor = 1; floor <= 120; floor++) {
    const lv = Math.min(99, Math.round(10 + (floor - 1) * 1.8));
    const plus = Math.floor((floor - 1) / 3);
    const hpScale = 1 + (floor - 1) * 0.020;
    const statScale = 1 + (floor - 1) * 0.011;
    const agiScale = 1 + (floor - 1) * 0.010;

    let allowedRanks = ["F", "E"];
    if (floor >= 33) allowedRanks = ["S", "SS"];
    else if (floor >= 25) allowedRanks = ["A", "S"];
    else if (floor >= 19) allowedRanks = ["B", "A"];
    else if (floor >= 13) allowedRanks = ["C", "B"];
    else if (floor >= 8) allowedRanks = ["D", "C"];
    else if (floor >= 4) allowedRanks = ["E", "D"];

    const pool = Object.values(MONSTER_DB).filter(sp => allowedRanks.includes(sp.rank) && (sp.size || 1) === 1);
    const sample = pool.length > 0 ? pool : Object.values(MONSTER_DB);

    let sumFloorPower = 0;
    for (const sp of sample) {
      const lvMult = lv - 1;
      const plusMult = getPlusStatMultiplier(plus);
      const evo1ReqLv = typeof getEvo1RequiredLevel === "function" ? getEvo1RequiredLevel(sp.id) : 25;
      const evo2ReqInfo = typeof getEvo2Requirement === "function" ? getEvo2Requirement(sp.id) : null;
      const evo2ReqLv = (evo2ReqInfo && typeof evo2ReqInfo.reqLv === "number") ? evo2ReqInfo.reqLv : 38;
      const evoStage = lv >= evo2ReqLv ? 2 : lv >= evo1ReqLv ? 1 : 0;
      const evoMult = EVO_CONFIG[evoStage]?.mult || 1.0;

      const maxHp = Math.floor((sp.base.hp + sp.growth.hp * lvMult) * plusMult * evoMult * hpScale);
      const atk = Math.floor((sp.base.atk + sp.growth.atk * lvMult) * plusMult * evoMult * statScale);
      const def = Math.floor((sp.base.def + sp.growth.def * lvMult) * plusMult * evoMult * statScale);
      const agi = Math.floor((sp.base.agi + sp.growth.agi * lvMult) * plusMult * evoMult * agiScale);

      sumFloorPower += (maxHp / 4 + atk + def + agi) / 4;
    }

    const avgEnemyPower = sumFloorPower / sample.length;
    const diff = Math.abs(avgEnemyPower - targetPower);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestFloor = floor;
    }
  }

  return {
    floor: bestFloor,
    enemyLevel: Math.min(99, Math.round(10 + (bestFloor - 1) * 1.8))
  };
}

function canEvolveMonster(mon) {
  if (!mon || !MONSTER_DB[mon.speciesId]) return false;
  const curStage = mon.evoStage || 0;
  if (curStage >= 2) return false;
  if (curStage === 0) {
    const req1 = typeof getEvo1RequiredLevel === "function" ? getEvo1RequiredLevel(mon) : 25;
    return mon.level >= req1;
  }
  const req2 = typeof getEvo2Requirement === "function" ? getEvo2Requirement(mon) : { reqLv: 38, jewelId: "evo_jewel_blue", jewelQty: 15 };
  if (mon.level < req2.reqLv) return false;
  const haveJewels = (state && state.relics && state.relics[req2.jewelId]) || 0;
  return haveJewels >= req2.jewelQty;
}

function getProgressiveEvo1Chance(level, reqLv = 20) {
  const minLv = Number.isFinite(Number(reqLv)) ? Math.max(1, Math.floor(Number(reqLv))) : 20;
  if (level < minLv) return 0;
  const guaranteedLv = minLv + 15;
  if (level >= guaranteedLv) return 1.0;
  // 10% at reqLv -> 100% at reqLv + 15 across 15 level-up steps
  const progress = (level - minLv) / 15;
  return Math.min(1.0, Math.max(0.10, 0.10 + progress * 0.90));
}

function applyEvolutionStageUpgrade(mon, useRelicStone = false, showPopup = true) {
  if (!mon) return false;
  const curStage = mon.evoStage || 0;
  if (curStage >= 2) return false;

  const sp = MONSTER_DB[mon.speciesId];
  const prevName = getMonsterDisplayName(mon.speciesId, curStage, false);
  mon.evoStage = curStage + 1;
  const nextName = getMonsterDisplayName(mon.speciesId, mon.evoStage, false);
  const nextCfg = EVO_CONFIG[mon.evoStage] || EVO_CONFIG[0];
  const bonusPct = nextCfg.bonusPct;
  const pcGained = nextCfg.pcBonus || 0;
  if (pcGained > 0) {
    mon.unspentPC = (mon.unspentPC || 0) + pcGained;
  }

  const statLabels = { hp: "PV", mp: "PM", atk: "ATK", def: "DEF", agi: "AGI" };
  const mainKey = sp?.mainStat || "atk";
  const mainGain = (mainKey === "hp" || mainKey === "mp") ? (nextCfg.mainPoolBonus || 0) : (nextCfg.mainStatBonus || 0);
  const mainLine = mainGain > 0 ? `+${mainGain} ${statLabels[mainKey] || mainKey.toUpperCase()} (stat princ.)` : "";

  const tacticalParts = [];
  if ((nextCfg.gaugeGainBonus || 0) > 0) tacticalParts.push(`+${nextCfg.gaugeGainBonus}% Jauge Collective`);
  if ((nextCfg.healEffBonus || 0) > 0) tacticalParts.push(`+${Math.round(nextCfg.healEffBonus * 100)}% Soin/Soutien`);
  const tacticalLine = tacticalParts.join(" • ");

  const wasKo = (mon.hp || 0) <= 0;
  if (typeof state !== "undefined" && state && state.villageQuests && state.villageQuests.stats) {
    state.villageQuests.stats.evolutions = (state.villageQuests.stats.evolutions || 0) + 1;
  }
  const st = computeStats(mon);
  if (wasKo) {
    mon.hp = 0;
    mon.mp = Math.min(st.maxMp, Math.max(0, Number(mon.mp) || 0));
  } else {
    mon.hp = st.maxHp;
    mon.mp = st.maxMp;
  }
  playSFX("evo");

  if (showPopup && typeof openModal === "function" && typeof renderCurrentTab === "function") {
    saveGame();
    renderCurrentTab();
    openModal(`
      <div class="text-center">
        <div class="text-xs font-black text-sky-300 uppercase mb-2">${useRelicStone ? "💎 ÉVOLUTION PAR RELIQUE ! 💎" : "✨ ÉVOLUTION ACCOMPLIE ! ✨"}</div>
        <div class="flex justify-center my-3">${renderMonsterSVG(mon.speciesId, 76, false, mon.shiny, mon.evoStage)}</div>
        <div class="text-xs text-slate-400 line-through">${prevName}</div>
        <div class="text-base font-black text-[#f5b942] mt-0.5">${nextName}${mon.shiny ? " ✨" : ""}</div>
        <div class="text-xs text-emerald-400 font-bold mt-1">Stade ${mon.evoStage}/2 • Stats globales +${bonusPct}% ${wasKo ? "(K.O. maintenu)" : "& PV/PM restaurés !"}</div>
        <div class="mt-2 bg-[#131924] border border-sky-500/40 rounded-lg p-2 text-left space-y-1 text-[11px]">
          ${pcGained > 0 ? `<div class="text-amber-300 font-bold">⚡ +${pcGained} PC immédiats <span class="text-slate-400 font-normal">(Total dispo : ${mon.unspentPC} PC)</span></div>` : ""}
          ${mainLine ? `<div class="text-sky-300 font-bold">🎯 ${mainLine}</div>` : ""}
          ${tacticalLine ? `<div class="text-purple-300 font-bold">🛡️ Avantage stade : ${tacticalLine}</div>` : ""}
        </div>
        <button onclick="closeModal()" class="rpg-btn rpg-btn-gold w-full py-2.5 text-sm mt-4">Magnifique !</button>
      </div>
    `);
  }
  return true;
}

function evolveMonster(uidMon, useRelicStone = false) {
  const m = findOwnedMonsterByUid(uidMon);
  if (!m) return;
  const curStage = m.evoStage || 0;
  if (curStage >= 2) return;

  if (useRelicStone) {
    if (curStage >= 1) {
      const req2 = typeof getEvo2Requirement === "function" ? getEvo2Requirement(m) : null;
      const reqTxt = req2
        ? ` (Niv.${req2.reqLv} + ${req2.jewelQty} ${req2.jewelName})`
        : " (niveau et Joyaux d'Évolution requis)";
      showToast(`❌ La Pierre d'Évolution est réservée à l'Évo I ! L'Évo II exige ses Joyaux${reqTxt}.`);
      return;
    }
    if (!state.relics || (state.relics.evo_stone || 0) <= 0) {
      showToast("❌ Aucune Pierre d'Évolution disponible !");
      return;
    }
    state.relics.evo_stone--;
  } else {
    if (!canEvolveMonster(m)) {
      if (curStage === 1 && typeof getEvo2Requirement === "function") {
        const req2 = getEvo2Requirement(m);
        const have = (state.relics && state.relics[req2.jewelId]) || 0;
        if (have < req2.jewelQty) {
          showToast(`❌ Il manque ${req2.jewelQty - have} ${req2.jewelName} (${have}/${req2.jewelQty}) pour l'Évo II !`);
        } else if (m.level < req2.reqLv) {
          showToast(`❌ Niveau ${req2.reqLv} requis pour l'Évo II (actuel : Niv.${m.level}) !`);
        }
      }
      return;
    }
    if (curStage === 1 && typeof getEvo2Requirement === "function") {
      const req2 = getEvo2Requirement(m);
      if (!state.relics) state.relics = {};
      const have = state.relics[req2.jewelId] || 0;
      if (have < req2.jewelQty) {
        showToast(`❌ Il manque ${req2.jewelQty - have} ${req2.jewelName} (${have}/${req2.jewelQty}) pour l'Évo II !`);
        return;
      }
      state.relics[req2.jewelId] = Math.max(0, have - req2.jewelQty);
    }
  }

  applyEvolutionStageUpgrade(m, useRelicStone, true);
}



function getUnlockedSkills(mon) {
  const skills = [];
  for (const t of mon.trees) {
    const treeDef = SKILL_TREES[t.id];
    if (!treeDef) continue;
    for (const node of treeDef.nodes) {
      if (node.type === "skill" && t.pts >= node.cost) {
        skills.push(node);
      }
    }
  }
  return skills;
}

function xpForNextLevel(level) {
  const lv = Math.max(1, level | 0);
  return Math.floor(20 * Math.pow(lv, 1.56));
}

function maxLevelFor(mon) {
  const p = Math.min(Math.max(0, Number(mon?.plus) || 0), MAX_MONSTER_PLUS);
  return Math.min(99, 50 + p);
}

function getPartyUsedSlots(targetState = state) {
  if (!targetState || !Array.isArray(targetState.party)) return 0;
  return targetState.party.reduce((s, m) => s + ((m && MONSTER_DB[m.speciesId]?.size) || 1), 0);
}

function grantXP(mon, amount) {
  if (!mon || !Number.isFinite(Number(amount)) || amount <= 0) return 0;
  const maxLv = maxLevelFor(mon);
  if ((mon.level || 1) >= maxLv) {
    mon.xp = 0;
    return 0;
  }
  const prevStats = computeStats(mon);
  const prevMaxHp = prevStats.maxHp;
  const prevMaxMp = prevStats.maxMp;
  const evo1ReqLv = typeof getEvo1RequiredLevel === "function" ? getEvo1RequiredLevel(mon) : 25;
  const plusXpMult = getPlusXpMultiplier(mon.plus);
  mon.xp = Math.max(0, Number(mon.xp) || 0) + Math.floor(Number(amount) * plusXpMult);
  let levelsGained = 0;
  let evolvedDuringGain = false;
  while (mon.level < maxLv && mon.xp >= xpForNextLevel(mon.level)) {
    mon.xp -= xpForNextLevel(mon.level);
    mon.level++;
    mon.unspentPC = (Number(mon.unspentPC) || 0) + 2;
    levelsGained++;

    if ((mon.evoStage || 0) === 0 && mon.level >= evo1ReqLv) {
      const evoChance = getProgressiveEvo1Chance(mon.level, evo1ReqLv);
      if (Math.random() < evoChance) {
        const prevName = getMonsterDisplayName(mon.speciesId, 0, false);
        if (applyEvolutionStageUpgrade(mon, false, false)) {
          evolvedDuringGain = true;
          const newName = getMonsterDisplayName(mon.speciesId, mon.evoStage, false);
          if (typeof showToast === "function") {
            showToast(`✨ Évolution spontanée : ${prevName} → ${newName} (Évo I) !`);
          }
        }
      }
    }
  }
  if (mon.level >= maxLv) {
    mon.xp = 0;
  }
  if (levelsGained > 0) {
    if (typeof state !== "undefined" && state && state.villageQuests && state.villageQuests.stats) {
      const inParty = Array.isArray(state.party) && state.party.some(pm => pm === mon || (pm && pm.uid && pm.uid === mon.uid));
      if (inParty) {
        state.villageQuests.stats.levelsGained = (Number(state.villageQuests.stats.levelsGained) || 0) + levelsGained;
      }
    }
    const st = computeStats(mon);
    applyProportionalVitalsOnMaxIncrease(mon, prevMaxHp, prevMaxMp, st);
    if (evolvedDuringGain && (typeof mon === "object" || typeof mon === "function")) {
      justEvolvedToStage1Map.set(mon, true);
    }
  }
  return levelsGained;
}

