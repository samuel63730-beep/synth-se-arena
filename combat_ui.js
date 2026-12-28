/* ============================================================================
   16. TACTICAL 3v3 COMBAT ENGINE (V3.2 — PENALTIES, INJURY, VAULT & CONVALESCENCE)
   ============================================================================ */
function buildCombatUnit(mon, isEnemy, leaderArchetype = null, towerFloor = 0, hpMult = 1.0, statMult = 1.0) {
  const sp = MONSTER_DB[mon.speciesId] || { family: "???", weak: null, resist: null, trait: null, size: 1, actionsPerTurn: 1 };
  const st = computeStats(mon);
  const famTrait = FAMILY_TRAITS[sp.family] || FAMILY_TRAITS["???"];
  const evoStage = mon.evoStage || 0;

  let maxHp = st.maxHp;
  let maxMp = st.maxMp;
  let atk = st.atk;
  let def = st.def;
  let agi = st.agi;

  if (isEnemy && towerFloor > 1) {
    const hpScale = 1 + (towerFloor - 1) * 0.020;
    const statScale = 1 + (towerFloor - 1) * 0.011;
    const agiScale = 1 + (towerFloor - 1) * 0.010;
    maxHp = Math.floor(maxHp * hpScale);
    atk = Math.floor(atk * statScale);
    def = Math.floor(def * statScale);
    agi = Math.floor(agi * agiScale);
  }

  if (isEnemy && Number.isFinite(Number(hpMult)) && Number(hpMult) !== 1) {
    maxHp = Math.floor(maxHp * Number(hpMult));
  }

  if (isEnemy && Number.isFinite(Number(statMult)) && Number(statMult) !== 1) {
    const sm = Number(statMult);
    const agiMult = 1 + (sm - 1) * 0.6;
    atk = Math.floor(atk * sm);
    def = Math.floor(def * sm);
    agi = Math.floor(agi * agiMult);
    maxMp = Math.floor(maxMp * sm);
  }

  if (famTrait.id === "fam_void") {
    atk = Math.floor(atk * 1.08);
    def = Math.floor(def * 1.08);
    agi = Math.floor(agi * 1.08);
  }
  if (famTrait.id === "fam_bird") {
    agi = Math.floor(agi * 1.12);
  }

  if (!isEnemy && leaderArchetype) {
    if (leaderArchetype === "striker") atk = Math.floor(atk * 1.15);
    if (leaderArchetype === "guardian") def = Math.floor(def * 1.15);
    if (leaderArchetype === "swift") agi = Math.floor(agi * 1.15);
  }

  if (!isEnemy) {
    const cmdBonus = getTalentValue("combat_stats");
    if (cmdBonus > 0) {
      const mult = 1 + cmdBonus / 100;
      atk = Math.floor(atk * mult);
      def = Math.floor(def * mult);
      agi = Math.floor(agi * mult);
    }
  }

  const eqLv = (!isEnemy && mon.equipment) ? (state.equipmentLevels[mon.equipment] || 0) : 0;
  const safeMaxHp = Math.max(1, Math.round(Number(maxHp) || 1));
  const safeMaxMp = Math.max(0, Math.round(Number(maxMp) || 0));
  const rawMonHp = Number.isFinite(Number(mon.hp)) ? Math.round(Number(mon.hp)) : safeMaxHp;
  const rawMonMp = Number.isFinite(Number(mon.mp)) ? Math.round(Number(mon.mp)) : safeMaxMp;

  return {
    uid: mon.uid,
    ref: isEnemy ? null : mon,
    speciesId: mon.speciesId,
    evoStage,
    name: getMonsterDisplayName(mon.speciesId, evoStage, mon.shiny),
    level: mon.level,
    shiny: Boolean(mon.shiny),
    injuredBattles: !isEnemy ? (mon.injuredBattles || 0) : 0,
    seal: mon.seal || "standard",
    elitePassive: mon.elitePassive || null,
    equipment: mon.equipment || null,
    eqLv,
    weak: sp.weak,
    resist: sp.resist,
    hp: isEnemy ? safeMaxHp : Math.max(0, Math.min(safeMaxHp, rawMonHp)),
    maxHp: safeMaxHp,
    mp: isEnemy ? safeMaxMp : Math.max(0, Math.min(safeMaxMp, rawMonMp)),
    maxMp: safeMaxMp,
    atk,
    def,
    agi,
    tension: 0,
    defending: false,
    bonusUsedThisTurn: false,
    secondWindUsed: false,
    buffs: { atk: 1, def: 1, agi: 1 },
    skills: getUnlockedSkills(mon),
    trait: sp.trait,
    familyTrait: famTrait,
    size: sp.size || 1,
    actionsPerTurn: sp.actionsPerTurn || 1,
    actionsRemaining: sp.actionsPerTurn || 1,
    isEnemy
  };
}

function getShinyChance() {
  const mult = getTalentValue("shiny_hunter") || 1;
  return Math.min(0.25, 0.0065 * mult);
}

function getWildPatrolEvoStage(level) {
  if (!level || level < 20) return 0;
  // Progressive chance up to a stable cap of ~38% (35-40%), never Stage 2
  const progress = Math.min(1, Math.max(0, (level - 20) / 18));
  const chance = 0.12 + progress * 0.26; // 12% at Lv.20 -> 38% at Lv.38+
  return Math.random() < chance ? 1 : 0;
}

function getZoneBossEvoStage(zone, bossLv) {
  const lv = bossLv || (zone && zone.bossLv) || 1;
  const zId = zone && zone.id ? zone.id : "";
  if (lv >= 32 || zId === "sanctuaire" || zId === "abime") return 2;
  if (lv >= 15) return 1;
  return 0;
}

function getMinibossEvoStage(zone, lv) {
  const level = lv || 1;
  const zId = zone && zone.id ? zone.id : "";
  if (level >= 32 || zId === "sanctuaire" || zId === "abime") return 2;
  if (level >= 15) return 1;
  return 0;
}

function generateEnemyGroup(zone, isBossWave) {
  const shinyRate = getShinyChance();
  if (isBossWave) {
    const bossStage = getZoneBossEvoStage(zone, zone.bossLv);
    const side1Lv = Math.max(1, zone.bossLv - 1);
    const side1Stage = Math.min(bossStage, getMinibossEvoStage(zone, side1Lv));
    const guard1Id = zone.pool[Math.max(0, zone.pool.length - 2)] || zone.pool[0];
    const zoneBossPlus = Number.isFinite(Number(zone.bossPlus)) ? zone.bossPlus : 2;
    const guardPlus = Math.floor(zoneBossPlus * 0.5);
    const boss = createMonsterInstance(zone.boss, zone.bossLv, zoneBossPlus, { shiny: Math.random() < shinyRate, evoStage: bossStage });
    const side1 = createMonsterInstance(guard1Id, side1Lv, guardPlus, { shiny: Math.random() < shinyRate, evoStage: side1Stage });
    const list = [boss, side1];
    if (zone.id !== "prairie") {
      const side2Lv = Math.max(1, zone.bossLv - 2);
      const guard2Id = zone.pool[Math.max(0, zone.pool.length - 3)] || zone.pool[0];
      list.push(createMonsterInstance(guard2Id, side2Lv, Math.floor(zoneBossPlus * 0.35), { shiny: Math.random() < shinyRate, evoStage: Math.min(1, getWildPatrolEvoStage(side2Lv)) }));
    }
    return list;
  }
  const count = Math.random() < 0.45 ? 2 : 3;
  const group = [];
  for (let i = 0; i < count; i++) {
    let spId = zone.pool[Math.floor(Math.random() * zone.pool.length)];
    if (zone.rare && Math.random() < zone.rareChance && i === 0) {
      spId = zone.rare;
    }
    const lv = zone.lvRange[0] + Math.floor(Math.random() * (zone.lvRange[1] - zone.lvRange[0] + 1));
    const isShiny = Math.random() < shinyRate;
    const wildStage = getWildPatrolEvoStage(lv);
    group.push(createMonsterInstance(spId, lv, 0, { shiny: isShiny, evoStage: wildStage }));
  }
  return group;
}

function syncCombatMusic() {
  if (typeof window === "undefined" || typeof window.setMusicState !== "function") return;
  if (!combat) return;
  if (combat.mode === "dojo") {
    window.setMusicState({ mode: "dojo" });
  } else if (combat.mode === "tower") {
    window.setMusicState({ mode: "tower", floor: combat.wave || 1 });
  } else if (
    combat.isWorldBoss ||
    combat.subMode === "explore_boss" ||
    String(combat.worldEntityId || "").startsWith("miniboss_") ||
    (combat.subMode === "expedition" && combat.wave >= combat.totalWaves && combat.totalWaves > 1)
  ) {
    window.setMusicState({ boss: true });
  } else {
    const zoneId = combat.zone && combat.zone.id ? combat.zone.id : "prairie";
    window.setMusicState({ biome: zoneId });
  }
}

function startAdventure(zoneId, mode) {
  if (!Array.isArray(state.party) || state.party.length === 0 || state.party.every(m => m.hp <= 0)) {
    showToast("Soignez votre équipe avant de partir !");
    return;
  }
  const zone = ADVENTURE_ZONES.find(z => z.id === zoneId);
  if (!zone) {
    showToast("Zone d'aventure introuvable.");
    return;
  }
  playSFX("click");
  const totalWaves = mode === "expedition" ? 3 : 1;
  const enemies = generateEnemyGroup(zone, false);
  enemies.forEach(e => discoverSpecies(e.speciesId));

  const leaderArch = MONSTER_DB[state.party[0]?.speciesId]?.archetype || "striker";
  const hasShinyWild = enemies.some(e => e.shiny);

  combat = {
    mode: "adventure",
    zone,
    subMode: mode,
    isZoneBossWave: false,
    wave: 1,
    totalWaves,
    leaderArchetype: leaderArch,
    pendingXp: 0,
    pendingGold: 0,
    allies: state.party.map(m => buildCombatUnit(m, false, leaderArch)),
    enemies: enemies.map(e => buildCombatUnit(e, true, null)),
    phase: "input",
    activeAllyIdx: 0,
    queuedActions: [],
    pendingAction: null,
    logs: [
      `⚔️ Rencontre dans ${zone.name} (Vague 1/${totalWaves}) !`,
      ...(hasShinyWild ? ["✨ UN MONSTRE CHROMATIQUE (SHINY) APPARAÎT !"] : [])
    ],
    turnIndex: 0,
    teamPosture: null,
    teamPostureTurns: 0,
    teamGauge: 0,
    specialOrderUsed: false,
    guaranteedCritTurn: false,
    doubleScoutTurn: false,
    tamerScoutTurn: false,
    scoutedThisBattle: false,
    scoutGauge: null
  };
  resetAllyTurnActions(); advanceToNextLivingAlly(0);
  syncCombatMusic();
  renderCombat();
  if (state.autoBattle) setTimeout(runAutoInput, 300);
}

function startWorldEncounter(zoneId, enemyConfigs, isBoss, entityId) {
  if (!Array.isArray(state.party) || state.party.length === 0 || state.party.every(m => m.hp <= 0)) {
    showToast("Soignez votre équipe avant de combattre !");
    return;
  }
  const zone = ADVENTURE_ZONES.find(z => z.id === zoneId);
  if (!zone || !Array.isArray(enemyConfigs) || enemyConfigs.length === 0) {
    showToast("Rencontre introuvable.");
    return;
  }
  playSFX("click");
  const isMinibossEnc = !isBoss && String(entityId || "").startsWith("miniboss_");
  const enemies = enemyConfigs.map((cfg, idx) => {
    let resolvedEvo = cfg.evoStage;
    if (resolvedEvo === undefined) {
      if (isBoss) {
        resolvedEvo = idx === 0 ? getZoneBossEvoStage(zone, cfg.level) : Math.min(1, getWildPatrolEvoStage(cfg.level));
      } else if (isMinibossEnc) {
        resolvedEvo = idx === 0 ? getMinibossEvoStage(zone, cfg.level) : Math.min(1, getWildPatrolEvoStage(cfg.level));
      } else {
        resolvedEvo = getWildPatrolEvoStage(cfg.level);
      }
    }
    if (!isBoss && !isMinibossEnc) {
      resolvedEvo = Math.min(1, resolvedEvo);
    }
    const zBossPlus = Number.isFinite(Number(zone.bossPlus)) ? zone.bossPlus : 2;
    const plusBonus = isBoss ? (idx === 0 ? zBossPlus : Math.floor(zBossPlus * 0.5)) : (isMinibossEnc && idx === 0 ? Math.max(1, Math.floor(zBossPlus * 0.4)) : 0);
    return createMonsterInstance(cfg.speciesId, cfg.level, plusBonus, { shiny: cfg.shiny, evoStage: resolvedEvo });
  });
  enemies.forEach(e => discoverSpecies(e.speciesId));

  const leaderArch = MONSTER_DB[state.party[0]?.speciesId]?.archetype || "striker";
  const hasShinyWild = enemies.some(e => e.shiny);

  combat = {
    mode: "adventure",
    zone,
    subMode: isBoss ? "explore_boss" : "explore",
    fromWorldExplore: true,
    worldEntityId: entityId,
    isWorldBoss: Boolean(isBoss),
    isZoneBossWave: Boolean(isBoss),
    wave: 1,
    totalWaves: 1,
    leaderArchetype: leaderArch,
    pendingXp: 0,
    pendingGold: 0,
    allies: state.party.map(m => buildCombatUnit(m, false, leaderArch)),
    enemies: enemies.map((e, idx) => {
      let hpMult = 1.0;
      let statMult = 1.0;
      if (isBoss) {
        hpMult = idx === 0 ? 2.45 : 1.25;
        statMult = idx === 0 ? 1.28 : 1.10;
      } else if (isMinibossEnc) {
        hpMult = idx === 0 ? 1.85 : 1.15;
        statMult = idx === 0 ? 1.18 : 1.06;
      }
      const u = buildCombatUnit(e, true, null, 0, hpMult, statMult);
      if (idx === 0 && isBoss) {
        u.isZoneBoss = true;
        u.isWorldBoss = true;
      } else if (idx === 0 && isMinibossEnc) {
        u.isMiniboss = true;
      }
      return u;
    }),
    phase: "input",
    activeAllyIdx: 0,
    queuedActions: [],
    pendingAction: null,
    logs: [
      isBoss
        ? `👑 BOSS DE RÉGION : ${getMonsterDisplayName(enemies[0].speciesId, enemies[0].evoStage || 0, enemies[0].shiny)} vous barre la route !`
        : `⚔️ Embuscade dans ${zone.name} !`,
      ...(hasShinyWild ? ["✨ UN MONSTRE CHROMATIQUE (SHINY) APPARAÎT !"] : [])
    ],
    turnIndex: 0,
    teamPosture: null,
    teamPostureTurns: 0,
    teamGauge: 0,
    specialOrderUsed: false,
    guaranteedCritTurn: false,
    doubleScoutTurn: false,
    tamerScoutTurn: false,
    scoutedThisBattle: false,
    scoutGauge: null
  };

  resetAllyTurnActions(); advanceToNextLivingAlly(0);
  syncCombatMusic();
  renderCombat();
  if (state.autoBattle) setTimeout(runAutoInput, 300);
}

function startDojo(tourneyIdx) {
  const dt = DOJO_TOURNAMENTS[tourneyIdx];
  if (!dt) return;
  const check = checkPartyMeetsDojoRule(dt);
  if (!check.ok) {
    showToast(`⚠️ ${check.reason}`);
    return;
  }
  if (!Array.isArray(state.party) || state.party.length === 0 || state.party.every(m => m.hp <= 0)) {
    showToast("Soignez votre équipe avant le Dojo !");
    return;
  }
  playSFX("click");
  const dojoPlus = Number.isFinite(Number(dt.enemyPlus)) ? dt.enemyPlus : Math.floor(tourneyIdx / 2);
  const dojoSeal = dt.enemySeal || "standard";
  const roundEnemies = dt.rounds[0].map(e => {
    const e1 = typeof getEvo1RequiredLevel === "function" ? getEvo1RequiredLevel(e.id) : 25;
    const e2 = typeof getEvo2Requirement === "function" ? getEvo2Requirement(e.id).reqLv : 38;
    const stg = e.lv >= e2 ? 2 : (e.lv >= e1 ? 1 : 0);
    return createMonsterInstance(e.id, e.lv, dojoPlus, { evoStage: stg, seal: dojoSeal });
  });
  roundEnemies.forEach(e => discoverSpecies(e.speciesId));
  const leaderArch = MONSTER_DB[state.party[0]?.speciesId]?.archetype || "striker";

  combat = {
    mode: "dojo",
    dojoTourney: dt,
    wave: 1,
    totalWaves: 3,
    roundBanner: { round: 1, total: 3, ruleText: dt.ruleText || "", isFinal: false },
    tacticalOrderFlash: false,
    leaderArchetype: leaderArch,
    allies: state.party.map(m => buildCombatUnit(m, false, leaderArch)),
    enemies: roundEnemies.map(e => buildCombatUnit(e, true, null)),
    phase: "input",
    activeAllyIdx: 0,
    queuedActions: [],
    pendingAction: null,
    logs: [
      `🥋 ${dt.name} — Manche 1/3 !`,
      ...(dt.ruleText ? [`📜 Règle du tournoi : ${dt.ruleText}`] : [])
    ],
    turnIndex: 0,
    teamPosture: null,
    teamPostureTurns: 0,
    teamGauge: 0,
    specialOrderUsed: false,
    guaranteedCritTurn: false,
    doubleScoutTurn: false,
    tamerScoutTurn: false,
    scoutedThisBattle: false,
    scoutGauge: null
  };
  if (typeof MonsterSprites !== "undefined" && typeof MonsterSprites.preloadCombat === "function") {
    MonsterSprites.preloadCombat(combat);
  }
  resetAllyTurnActions(); advanceToNextLivingAlly(0);
  syncCombatMusic();
  renderCombat();
  if (state.autoBattle) setTimeout(runAutoInput, 300);
}

function startAwakeningTower(startFloor = 1) {
  if (!Array.isArray(state.party) || state.party.length === 0 || state.party.every(m => m.hp <= 0)) {
    showToast("Soignez votre équipe avant d'entrer dans la Tour !");
    return;
  }
  const targetFloor = Math.max(1, startFloor | 0);
  if (typeof WorldExplore !== "undefined" && WorldExplore.startTower) {
    WorldExplore.startTower(targetFloor);
    return;
  }
  playSFX("click");
  const enemies = generateTowerFloorEnemies(targetFloor);
  enemies.forEach(e => discoverSpecies(e.speciesId));
  startTowerFloorEncounter(targetFloor, enemies, true, `tower_guardian_${targetFloor}`, { gold: 0, shards: 0, xp: 0, jewels: {} }, state.party[0].uid);
}

function startTowerFloorEncounter(floor, enemies, isFloorGuardian, entityId, towerChest, leaderUid) {
  if (!Array.isArray(state.party) || state.party.length === 0 || state.party.every(m => m.hp <= 0)) {
    showToast("Soignez votre équipe avant de combattre !");
    return;
  }
  if (!Array.isArray(enemies) || enemies.length === 0) return;
  playSFX("click");
  enemies.forEach(e => discoverSpecies(e.speciesId));
  const leaderArch = MONSTER_DB[state.party[0]?.speciesId]?.archetype || "striker";
  const leaderName = getMonsterDisplayName(state.party[0].speciesId, state.party[0].evoStage || 0, false);

  combat = {
    mode: "tower",
    wave: floor,
    totalWaves: 999,
    leaderUid: leaderUid || state.party[0].uid,
    leaderArchetype: leaderArch,
    towerChest: Object.assign({ gold: 0, shards: 0, xp: 0, jewels: {} }, towerChest || {}, { jewels: Object.assign({}, (towerChest && towerChest.jewels) || {}) }),
    fromWorldExplore: typeof WorldExplore !== "undefined" && WorldExplore.isActive(),
    worldEntityId: entityId,
    isTowerGuardian: Boolean(isFloorGuardian),
    allies: state.party.map(m => buildCombatUnit(m, false, leaderArch)),
    enemies: enemies.map((e, idx) => {
      const isBossFl = Boolean(isFloorGuardian) && floor % 5 === 0;
      let hpMult = 1.0;
      let statMult = 1.0;
      if (isBossFl) {
        hpMult = idx === 0 ? 2.05 : 1.20;
        statMult = idx === 0 ? 1.22 : 1.08;
      } else if (isFloorGuardian) {
        hpMult = idx === 0 ? 1.50 : 1.10;
        statMult = idx === 0 ? 1.12 : 1.05;
      }
      const u = buildCombatUnit(e, true, null, floor, hpMult, statMult);
      if (idx === 0 && isBossFl) u.isZoneBoss = true;
      else if (idx === 0 && isFloorGuardian) u.isMiniboss = true;
      return u;
    }),
    phase: "input",
    activeAllyIdx: 0,
    queuedActions: [],
    pendingAction: null,
    logs: [
      isFloorGuardian
        ? `🗼 Tour d'Éveil — Gardien de l'Étage ${floor} (Chef : ${leaderName}) !`
        : `⚔️ Patrouille Astrale — Étage ${floor} !`
    ],
    turnIndex: 0,
    teamPosture: null,
    teamPostureTurns: 0,
    teamGauge: 0,
    specialOrderUsed: false,
    guaranteedCritTurn: false,
    doubleScoutTurn: false,
    tamerScoutTurn: false,
    scoutedThisBattle: false,
    scoutGauge: null
  };
  resetAllyTurnActions(); advanceToNextLivingAlly(0);
  syncCombatMusic();
  renderCombat();
  if (state.autoBattle) setTimeout(runAutoInput, 300);
}

function getEvoStageGaugeBonusPct() {
  if (!combat || !Array.isArray(combat.allies)) return 0;
  let bonus = 0;
  for (const a of combat.allies) {
    if (!a || a.hp <= 0) continue;
    const cfg = (typeof EVO_CONFIG !== "undefined" && EVO_CONFIG[a.evoStage || 0]) || null;
    if (cfg && (cfg.gaugeGainBonus || 0) > bonus) {
      bonus = cfg.gaugeGainBonus;
    }
  }
  return bonus;
}

function addTeamGauge(amt) {
  if (!combat) return;
  let finalAmt = amt;
  if (amt > 0) {
    const evoBonusPct = getEvoStageGaugeBonusPct();
    if (evoBonusPct > 0) {
      finalAmt = amt * (1 + evoBonusPct / 100);
    }
  }
  combat.teamGauge = Math.min(100, Math.max(0, Math.round((combat.teamGauge + finalAmt) * 10) / 10));
}

function resetAllyTurnActions() {
  if (!combat || !combat.allies) return;
  combat.allies.forEach(a => {
    a.actionsRemaining = a.hp > 0 ? (a.actionsPerTurn || 1) : 0;
  });
}

function advanceToNextLivingAlly(startIdx) {
  if (!combat || !Array.isArray(combat.allies)) return;
  for (let i = startIdx; i < combat.allies.length; i++) {
    const a = combat.allies[i];
    if (a.hp > 0 && (a.actionsRemaining || 0) > 0) {
      combat.activeAllyIdx = i;
      combat.phase = "input";
      return;
    }
  }
  executeTurn();
}

function consumeActiveAllyActionAndAdvance() {
  if (!combat || !Array.isArray(combat.allies)) return;
  const act = combat.allies[combat.activeAllyIdx];
  if (act) {
    act.actionsRemaining = Math.max(0, (act.actionsRemaining || 1) - 1);
    if (act.hp > 0 && act.actionsRemaining > 0) {
      advanceToNextLivingAlly(combat.activeAllyIdx);
      return;
    }
  }
  advanceToNextLivingAlly((combat.activeAllyIdx || 0) + 1);
}

function getTensionMult(t) {
  if (t >= 100) return 2.6;
  if (t >= 50) return 2.0;
  if (t >= 20) return 1.55;
  if (t >= 5) return 1.25;
  return 1.0;
}

function nextTensionStep(t) {
  if (t === 0) return 5;
  if (t === 5) return 20;
  if (t === 20) return 50;
  return 100;
}

function getArenaBackdropClass() {
  if (!combat) return "";
  if (combat.mode === "tower") return "arena-bg-tower";
  if (combat.mode === "dojo") return "arena-bg-dojo";
  const zId = combat.zone?.id || "prairie";
  return `arena-bg-${zId}`;
}

function formatDojoRoundLabel(roundNum) {
  const r = Math.max(1, Math.min(3, Number(roundNum) || 1));
  if (r === 3) return "🔥 MANCHE FINALE 3/3";
  return `Manche ${r}/3`;
}

const COMBAT_ORDER_INPUT_PHASES = new Set([
  "input",
  "skill_select",
  "bag_select",
  "target",
  "target_ally",
  "item_target_ally",
  "impulse_target_ally",
  "scout_target"
]);

function getReservedMpForAlly(allyIdx) {
  if (!combat || !Array.isArray(combat.queuedActions)) return 0;
  // Pendant la résolution ("animating"), les PM sont déduits en direct dans u.mp : ne pas soustraire deux fois.
  if (!COMBAT_ORDER_INPUT_PHASES.has(combat.phase)) return 0;
  return combat.queuedActions
    .filter(qa => qa && qa.actorIdx === allyIdx && qa.type === "skill" && qa.skill)
    .reduce((sum, qa) => sum + Math.max(0, Math.round(Number(qa.skill.mp) || 0)), 0);
}

function getAllyMpDisplayState(allyIdx) {
  const u = combat && Array.isArray(combat.allies) ? combat.allies[allyIdx] : null;
  if (!u) return { curMp: 0, maxMp: 0, reservedMp: 0, availMp: 0 };
  const maxMp = Math.max(0, Math.round(Number(u.maxMp) || 0));
  const rawMp = Number.isFinite(Number(u.mp)) ? Math.round(Number(u.mp)) : 0;
  const curMp = Math.max(0, maxMp > 0 ? Math.min(maxMp, rawMp) : rawMp);
  const reservedMp = Math.min(curMp, Math.max(0, getReservedMpForAlly(allyIdx)));
  const availMp = Math.max(0, curMp - reservedMp);
  return { curMp, maxMp, reservedMp, availMp };
}

function renderCombat() {
  if (!combat) return;
  const el = document.getElementById("main-content");
  if (!el) return;
  const dojoRoundLabel = combat.mode === "dojo" ? formatDojoRoundLabel(combat.wave) : "";
  const title = combat.mode === "tower"
    ? `🗼 Tour d'Éveil — Étage ${combat.wave}`
    : combat.mode === "dojo"
      ? `🥋 ${combat.dojoTourney.name} • ${dojoRoundLabel}`
      : `🗺️ ${combat.zone.name} (${combat.wave}/${combat.totalWaves})`;

  const isDojoFinal = combat.mode === "dojo" && combat.wave === 3;
  const dojoRuleText = combat.mode === "dojo"
    ? ((combat.roundBanner && combat.roundBanner.ruleText) || (combat.dojoTourney && combat.dojoTourney.ruleText) || "")
    : "";
  const dojoRoundBannerHtml = combat.mode === "dojo" ? `
    <div class="dojo-round-banner ${isDojoFinal ? "dojo-finale-glow" : ""} rounded-lg px-2.5 py-1.5 mb-2 flex items-center justify-between gap-2 text-[10px]">
      <span class="font-black ${isDojoFinal ? "text-amber-200" : "text-[#f5b942]"} shrink-0">🥋 ${dojoRoundLabel}</span>
      ${dojoRuleText ? `<span class="text-slate-100 font-semibold truncate text-right">📜 ${dojoRuleText}</span>` : ""}
    </div>
  ` : "";

  const arenaClass = getArenaBackdropClass();

  const towerChestBanner = combat.mode === "tower" ? `
    <div class="bg-cyan-950/60 border border-cyan-500/50 rounded-lg px-2.5 py-1 mb-2 flex items-center justify-between text-[10px]">
      <span class="font-black text-cyan-200">📦 Coffre Temporaire :</span>
      <span class="font-bold text-amber-300">🪙 ${combat.towerChest.gold} • <span class="text-cyan-300">💠 ${combat.towerChest.shards}</span></span>
    </div>
  ` : "";

  const expeditionEscrowBanner = (combat.mode === "adventure" && combat.subMode === "expedition" && (combat.pendingGold > 0 || combat.pendingXp > 0)) ? `
    <div class="bg-amber-950/60 border border-amber-500/50 rounded-lg px-2.5 py-1 mb-2 flex items-center justify-between text-[10px]">
      <span class="font-black text-amber-200">🎒 Butin d'Expédition (acquis à la Vague 3) :</span>
      <span class="font-bold text-amber-300">🪙 ${combat.pendingGold} • <span class="text-emerald-300">+${combat.pendingXp} XP</span></span>
    </div>
  ` : "";

  const gaugeReady = combat.teamGauge >= 100;
  const orderRank = getTalentRank("special_order");
  const showOrderBtn = orderRank >= 1 && !combat.specialOrderUsed && combat.phase === "input";

  const orderFlashClass = combat.tacticalOrderFlash ? "tactical-order-active" : "";
  if (combat.tacticalOrderFlash) combat.tacticalOrderFlash = false;

  const teamGaugeHtml = `
    <div class="rpg-panel p-2 mb-2 ${orderFlashClass} ${gaugeReady ? "border-amber-400 team-gauge-ready collective-gauge-max" : ""}">
      <div class="flex items-center justify-between text-[10px] font-black mb-1">
        <span class="text-purple-300">⚡ JAUGE COLLECTIVE</span>
        <div class="flex items-center gap-2">
          ${showOrderBtn ? `<button onclick="openSpecialOrderModal()" class="rpg-btn rpg-btn-cyan px-2 py-0.5 text-[9px]">📯 Ordre Spécial</button>` : ""}
          <span class="${gaugeReady ? "text-amber-300" : "text-slate-300"}">${Math.floor(combat.teamGauge || 0)}%</span>
        </div>
      </div>
      <div class="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-700">
        <div class="h-full bg-gradient-to-r from-purple-500 via-pink-500 to-amber-400 transition-all duration-300 ${gaugeReady ? "collective-bar-ready" : ""}" style="width:${Math.min(100, Math.max(0, combat.teamGauge || 0))}%"></div>
      </div>
      ${gaugeReady && combat.phase === "input" ? `
        <button onclick="openTeamUltimateModal()" class="rpg-btn rpg-btn-purple w-full py-1.5 text-[11px] mt-1.5">
          🌟 DÉCLENCHER ACTION COLLECTIVE (100%)
        </button>
      ` : ""}
    </div>
  `;

  const postureLabels = {
    guard: "🛡️ Garde Rapprochée",
    assault: "⚔️ Assaut Coordonné",
    support: "💚 Soutien & Tempo"
  };
  const postureHtml = combat.teamPosture && (combat.teamPostureTurns || 0) > 0 ? `
    <div class="rounded-lg border border-sky-500/40 bg-sky-950/50 px-2 py-1 mb-2 flex items-center justify-between text-[10px]">
      <span class="font-black text-sky-200">${postureLabels[combat.teamPosture] || "Posture tactique"}</span>
      <span class="text-sky-300">${combat.teamPostureTurns} tour(s)</span>
    </div>
  ` : "";

  const scoutBarHtml = combat.scoutGauge !== null ? `
    <div class="rpg-panel-gold p-3 mb-2 text-center">
      <div class="text-xs font-black text-amber-300 mb-1">🎯 DRESSAGE EN COURS...</div>
      <div class="w-full h-4 bg-slate-900 rounded-full overflow-hidden border border-amber-400">
        <div class="h-full bg-gradient-to-r from-orange-500 to-amber-300 transition-all duration-300" style="width:${combat.scoutGauge}%"></div>
      </div>
      <div class="text-sm font-black text-white mt-1">${combat.scoutGauge}%</div>
    </div>
  ` : "";

  let controlsHtml = "";
  const act = combat.allies[combat.activeAllyIdx];
  const firstLivingIdx = combat.allies.findIndex(a => a.hp > 0);

  // V7.0-B: Bandeau d'instruction tactique clair et coloré au-dessus des commandes
  const livingAllies = combat.allies.filter(a => a.hp > 0);
  const totalTurnActions = livingAllies.reduce((sum, a) => sum + (a.actionsPerTurn || 1), 0);
  const completedTurnActions = combat.queuedActions.length;
  const currentActionNum = Math.min(totalTurnActions, completedTurnActions + 1);

  let phaseBannerHtml = "";
  if (combat.phase === "input" && act) {
    const mpInfo = getAllyMpDisplayState(combat.activeAllyIdx);
    const resTag = mpInfo.reservedMp > 0 ? ` <span class="text-amber-300">(disp. ${mpInfo.availMp})</span>` : "";
    phaseBannerHtml = `
      <div class="bg-amber-950/75 border border-amber-400/70 rounded-lg px-2.5 py-1.5 mb-2 flex items-center justify-between gap-2 text-[11px] shadow-sm">
        <span class="font-black text-amber-200 truncate">⚔️ Ordre pour <span class="text-white">${act.name}</span> <span class="text-amber-300">(Action ${currentActionNum}/${Math.max(1, totalTurnActions)})</span></span>
        <span class="shrink-0 text-[10px] font-bold text-slate-200 flex items-center gap-1.5"><span class="text-sky-300">💧 ${mpInfo.curMp}/${mpInfo.maxMp} PM${resTag}</span><span class="text-orange-300">🔥 ${act.tension}%</span></span>
      </div>
    `;
  } else if (combat.phase === "skill_select" && act) {
    const mpInfo = getAllyMpDisplayState(combat.activeAllyIdx);
    const resTag = mpInfo.reservedMp > 0 ? ` <span class="text-amber-300">(disp. ${mpInfo.availMp})</span>` : "";
    phaseBannerHtml = `
      <div class="bg-sky-950/75 border border-sky-400/70 rounded-lg px-2.5 py-1.5 mb-2 flex items-center justify-between gap-2 text-[11px] shadow-sm">
        <span class="font-black text-sky-200 truncate">✨ Compétence pour <span class="text-white">${act.name}</span> <span class="text-sky-300">(Action ${currentActionNum}/${Math.max(1, totalTurnActions)})</span></span>
        <span class="shrink-0 text-[10px] font-bold text-slate-200"><span class="text-sky-300">💧 ${mpInfo.curMp}/${mpInfo.maxMp} PM${resTag}</span></span>
      </div>
    `;
  } else if (combat.phase === "bag_select" && act) {
    phaseBannerHtml = `
      <div class="bg-amber-950/75 border border-amber-400/70 rounded-lg px-2.5 py-1.5 mb-2 flex items-center justify-between gap-2 text-[11px] shadow-sm">
        <span class="font-black text-amber-200 truncate">🎒 Sac d'objets — <span class="text-white">${act.name}</span> <span class="text-amber-300">(Action ${currentActionNum}/${Math.max(1, totalTurnActions)})</span></span>
        <span class="shrink-0 text-[10px] font-bold text-emerald-300">Action gratuite</span>
      </div>
    `;
  } else if (combat.phase === "target" || combat.phase === "scout_target") {
    const skInfo = combat.phase === "target" && combat.pendingSkill
      ? ` (${ELEMENTS[combat.pendingSkill.elem]?.icon || "✨"} ${combat.pendingSkill.name})`
      : (combat.phase === "scout_target" ? " (Dressage)" : "");
    phaseBannerHtml = `
      <div class="bg-rose-950/80 border border-rose-400/80 rounded-lg px-2.5 py-1.5 mb-2 flex items-center justify-between gap-2 text-[11px] shadow-sm">
        <span class="font-black text-rose-200 truncate">🎯 Touche un ennemi sur l'arène pour cibler${skInfo}</span>
        <button onclick="combat.pendingSkill=null; combat.pendingAction=null; combat.phase='input'; renderCombat();" class="rpg-btn bg-rose-800/90 hover:bg-rose-700 border-rose-300 text-white px-2 py-0.5 text-[10px] font-black shrink-0">✕ Annuler</button>
      </div>
    `;
  } else if (combat.phase === "target_ally" || combat.phase === "item_target_ally" || combat.phase === "impulse_target_ally") {
    const allyBannerTxt = (combat.phase === "item_target_ally" && combat.pendingItem === "yggdrasil_leaf")
      ? "🍃 Touche un allié K.O. à réanimer"
      : "💚 Touche un allié sur l'arène";
    phaseBannerHtml = `
      <div class="bg-emerald-950/80 border border-emerald-400/80 rounded-lg px-2.5 py-1.5 mb-2 flex items-center justify-between gap-2 text-[11px] shadow-sm">
        <span class="font-black text-emerald-200 truncate">${allyBannerTxt}</span>
        <button onclick="combat.pendingSkill=null; combat.pendingAction=null; combat.pendingItem=null; combat.phase='input'; renderCombat();" class="rpg-btn bg-emerald-800/90 hover:bg-emerald-700 border-emerald-300 text-white px-2 py-0.5 text-[10px] font-black shrink-0">✕ Annuler</button>
      </div>
    `;
  } else if (combat.phase === "animating") {
    phaseBannerHtml = `
      <div class="bg-purple-950/80 border border-purple-400/75 rounded-lg px-2.5 py-1.5 mb-2 flex items-center justify-center text-[11px] shadow-sm">
        <span class="font-black text-purple-200 animate-pulse">⚡ Résolution du tour en cours...</span>
      </div>
    `;
  }

  if (combat.phase === "input" && act) {
    const fleeBlock = getFleeBlockReason();
    const fleeHtml = fleeBlock
      ? `<button disabled class="rpg-btn combat-action-btn combat-action-btn-sm w-full mt-2">🏃 Fuir</button>
         <div class="text-[10px] text-slate-400 text-center mt-1">${fleeBlock}</div>`
      : `<button onclick="attemptFlee()" class="rpg-btn w-full py-1.5 text-xs mt-1.5">🏃 Fuir (${getFleeChance()}%)</button>`;
    const actCountTag = (act.actionsPerTurn || 1) > 1 ? ` <span class="text-[10px] text-cyan-300 font-black">(${act.actionsRemaining}/${act.actionsPerTurn})</span>` : "";
    controlsHtml = `
      <div class="flex items-center justify-between mb-1.5">
        <span class="text-[11px] font-bold text-[#f5b942]">Action de ${act.name}${actCountTag} :</span>
        ${combat.guaranteedCritTurn ? `<span class="text-[10px] text-amber-300 font-black">💥 Critique 100%</span>` : ""}
        ${combat.doubleScoutTurn ? `<span class="text-[10px] text-emerald-300 font-black">🍖 Dressage x2 (+12%)</span>` : (combat.tamerScoutTurn ? `<span class="text-[10px] text-amber-300 font-black">🎯 Dressage x1,5</span>` : "")}
      </div>
      <div class="grid grid-cols-2 gap-2">
        <button onclick="chooseAction('attack')" class="rpg-btn combat-action-btn combat-btn-atk">⚔️ Attaquer</button>
        <button onclick="chooseAction('skill')" class="rpg-btn combat-action-btn combat-btn-skill">✨ Compétences</button>
        <button onclick="chooseAction('tension')" ${act.tension >= 100 ? "disabled" : ""} class="rpg-btn rpg-btn-orange combat-action-btn combat-btn-tension">🔥 Tension <span class="combat-tension-pill">${act.tension}→${nextTensionStep(act.tension)}</span></button>
        ${combat.mode === "dojo"
          ? `<button disabled class="rpg-btn combat-action-btn combat-btn-bag opacity-45 cursor-not-allowed" title="Objets interdits dans l'Arène">🚫 Sac interdit</button>`
          : `<button onclick="chooseAction('bag')" class="rpg-btn combat-action-btn combat-btn-bag">🎒 Sac / Objets</button>`}
      </div>
      <div class="grid grid-cols-2 gap-2 mt-2">
        <button onclick="chooseAction('defend')" class="rpg-btn combat-action-btn combat-action-btn-sm combat-btn-defend">🛡️ Défense</button>
        ${combat.mode === "adventure" && combat.activeAllyIdx === firstLivingIdx ? `
          <button onclick="startScoutMode()" ${combat.scoutedThisBattle || combat.queuedActions.length > 0 ? "disabled" : ""} class="rpg-btn rpg-btn-gold combat-action-btn combat-action-btn-sm combat-btn-scout">
            🎯 Dresser
          </button>
        ` : `<div class="text-[10px] text-slate-400 flex items-center justify-center">Aura: ${(LEADER_ARCHETYPES[combat.leaderArchetype] || LEADER_ARCHETYPES.striker).icon} ${(LEADER_ARCHETYPES[combat.leaderArchetype] || LEADER_ARCHETYPES.striker).name}</div>`}
      </div>
      ${fleeHtml}
    `;
  } else if (combat.phase === "bag_select") {
    const inv = state.inventory || {};
    const hasDeadAlly = combat.allies.some(a => a.hp <= 0);
    const canTensionUp = combat.allies.some(a => a.hp > 0 && (a.tension || 0) < 100);
    const fleeBlocked = typeof getFleeBlockReason === "function" ? Boolean(getFleeBlockReason()) : false;
    const bagItems = [
      { id: "herb", label: "🌿 Herbe Médicinale (+20% PV max)", qty: inv.herb || 0, cls: "text-emerald-300", dis: (inv.herb || 0) <= 0 },
      { id: "potion", label: "🧪 Potion PV (+60% PV max)", qty: inv.potion || 0, cls: "text-emerald-300", dis: (inv.potion || 0) <= 0 },
      { id: "mana_dew", label: "🫐 Rosée de Mana (+20% PM max)", qty: inv.mana_dew || 0, cls: "text-sky-300", dis: (inv.mana_dew || 0) <= 0 },
      { id: "ether", label: "💧 Éther PM (+60% PM max)", qty: inv.ether || 0, cls: "text-sky-300", dis: (inv.ether || 0) <= 0 },
      { id: "yggdrasil_leaf", label: "🍃 Feuille d'Yggdrasil (Réanime K.O. 50% PV)", qty: inv.yggdrasil_leaf || 0, cls: "text-lime-300", border: "border-lime-400/50", dis: (inv.yggdrasil_leaf || 0) <= 0 || !hasDeadAlly },
      { id: "heal_elixir", label: "💉 Élixir de Soin (100% PV/PM + Blessure)", qty: inv.heal_elixir || 0, cls: "text-emerald-300", border: "border-emerald-500/50", dis: (inv.heal_elixir || 0) <= 0 },
      { id: "scale_brew", label: "🍵 Infusion d'Écaille (+35% DEF · 2 tours)", qty: inv.scale_brew || 0, cls: "text-cyan-300", dis: (inv.scale_brew || 0) <= 0 },
      { id: "fury_berry", label: `🌶️ Baie de Fougue (+1 Tension${combat.furyBerryUsed ? " · Utilisée" : " · 1×/combat"})`, qty: inv.fury_berry || 0, cls: "text-orange-300", dis: (inv.fury_berry || 0) <= 0 || Boolean(combat.furyBerryUsed) || !canTensionUp }
    ];
    if (combat.mode === "adventure") {
      bagItems.push({ id: "meat", label: "🍖 Viande Tendre (Dressage x2 + 12% ce tour)", qty: inv.meat || 0, cls: "text-amber-300", dis: (inv.meat || 0) <= 0 || Boolean(combat.doubleScoutTurn) });
    }
    if (!fleeBlocked) {
      bagItems.push({ id: "smoke_bomb", label: "💨 Bombe Fumigène (Fuite garantie 100%)", qty: inv.smoke_bomb || 0, cls: "text-slate-200", dis: (inv.smoke_bomb || 0) <= 0 });
    }
    controlsHtml = `
      <div class="text-[11px] font-bold text-amber-300 mb-1.5">🎒 Choisir un objet (Action gratuite) :</div>
      <div class="flex flex-col gap-1.5 mb-2 max-h-40 overflow-y-auto">
        ${bagItems.map(it => `
          <button onclick="useCombatItem('${it.id}')" ${it.dis ? "disabled" : ""} class="rpg-btn p-2 text-left text-xs flex justify-between ${it.border || ""}">
            <span>${it.label}</span><span class="font-bold ${it.cls}">x${it.qty}</span>
          </button>
        `).join("")}
      </div>
      <button onclick="combat.phase='input'; renderCombat();" class="rpg-btn w-full py-1.5 text-xs">Retour</button>
    `;
  } else if (combat.phase === "target") {
    controlsHtml = `
      <div class="text-xs font-bold text-amber-300 text-center py-2">👆 Touchez un ennemi ci-dessus pour cibler</div>
      <button onclick="combat.pendingSkill=null; combat.pendingAction=null; combat.phase='input'; renderCombat();" class="rpg-btn w-full py-1.5 text-xs">Annuler</button>
    `;
  } else if (combat.phase === "target_ally" || combat.phase === "item_target_ally" || combat.phase === "impulse_target_ally") {
    controlsHtml = `
      <div class="text-xs font-bold text-emerald-300 text-center py-2">👆 Touchez un allié ci-dessous à cibler</div>
      <button onclick="combat.pendingSkill=null; combat.pendingAction=null; combat.pendingItem=null; combat.phase='input'; renderCombat();" class="rpg-btn w-full py-1.5 text-xs">Annuler</button>
    `;
  } else if (combat.phase === "scout_target") {
    const enemyStatuses = combat.enemies.filter(e => e.hp > 0).map(e => {
      const isBossOrMini = isBossOrMinibossTarget(e);
      if (isBossOrMini) {
        return `<span class="inline-block px-1.5 py-0.5 rounded bg-[#131924] border border-rose-500/70 text-rose-300 text-[9px] font-bold">${e.name}: 🔒 Boss / Miniboss indressable</span>`;
      }
      const untame = isSpeciesUntameable(e.speciesId);
      return `<span class="inline-block px-1.5 py-0.5 rounded bg-[#131924] border ${untame ? "border-rose-500/60 text-rose-300" : "border-emerald-500/60 text-emerald-300"} text-[9px] font-bold">${e.name}: ${untame ? "🔒 Indressable (Synthèse requise)" : "🎯 Dressable"}</span>`;
    }).join(" ");
    controlsHtml = `
      <div class="text-xs font-bold text-amber-300 text-center pt-1 pb-1.5">🎯 Touchez le monstre sauvage à DRESSER !</div>
      <div class="flex flex-wrap justify-center gap-1 mb-2">${enemyStatuses}</div>
      <button onclick="combat.pendingSkill=null; combat.pendingAction=null; combat.phase='input'; renderCombat();" class="rpg-btn w-full py-1.5 text-xs">Annuler</button>
    `;
  } else if (combat.phase === "skill_select" && act) {
    const availMp = getAllyMpDisplayState(combat.activeAllyIdx).availMp;
    const targetLabels = {
      enemy: { text: "1 ennemi", cls: "bg-rose-950/80 text-rose-300 border-rose-500/50" },
      all_enemies: { text: "Tous", cls: "bg-amber-950/80 text-amber-300 border-amber-500/50" },
      ally: { text: "Allié", cls: "bg-emerald-950/80 text-emerald-300 border-emerald-500/50" },
      all_allies: { text: "Tous (Alliés)", cls: "bg-teal-950/80 text-teal-300 border-teal-500/50" },
      self: { text: "Soi", cls: "bg-indigo-950/80 text-indigo-300 border-indigo-500/50" }
    };
    const skButtons = act.skills.length > 0 ? act.skills.map((sk, idx) => {
      const elObj = sk.elem && ELEMENTS[sk.elem] ? ELEMENTS[sk.elem] : null;
      const elBadge = elObj
        ? `<span class="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-slate-900/90 border border-slate-700 text-[9px] font-bold ${elObj.color}">${elObj.icon} ${elObj.name}</span>`
        : "";
      const tgt = targetLabels[sk.target] || { text: "1 ennemi", cls: "bg-slate-800 text-slate-300 border-slate-600" };
      const tgtBadge = `<span class="inline-flex items-center px-1.5 py-0.5 rounded border text-[9px] font-bold ${tgt.cls}">🎯 ${tgt.text}</span>`;
      return `
        <button onclick="selectSkill(${idx})" ${availMp < (sk.mp || 0) ? "disabled" : ""} class="rpg-btn p-2 text-left text-[11px] flex justify-between items-start gap-2">
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-1.5 mb-0.5">
              <b class="text-slate-100">${sk.name}</b>
              ${elBadge}
              ${tgtBadge}
            </div>
            <div class="text-[9.5px] text-slate-300 leading-tight">${sk.desc}</div>
          </div>
          <span class="text-sky-300 font-black text-[11px] px-1.5 py-0.5 rounded bg-sky-950/70 border border-sky-500/40 shrink-0">${sk.mp} PM</span>
        </button>
      `;
    }).join("") : `<div class="text-xs text-slate-400 text-center py-2">Aucune compétence débloquée (investissez des PC dans Équipe !).</div>`;
    controlsHtml = `
      <div class="flex flex-col gap-1.5 max-h-36 overflow-y-auto mb-2">${skButtons}</div>
      <button onclick="combat.phase='input'; renderCombat();" class="rpg-btn w-full py-1.5 text-xs">Retour</button>
    `;
  } else {
    controlsHtml = `<div class="text-xs text-slate-400 text-center py-3">Exécution du tour...</div>`;
  }

  const topBannersHtml = [dojoRoundBannerHtml, towerChestBanner, expeditionEscrowBanner]
    .map(s => s.replace(/mb-2/g, "mb-1"))
    .join("");
  const midStatusHtml = [
    teamGaugeHtml.replace("p-2 mb-2", "px-2 py-1.5 mb-1").replace("mt-1.5", "mt-1 py-1"),
    postureHtml.replace("mb-2", "mb-1"),
    scoutBarHtml.replace("p-3 mb-2", "p-2 mb-1")
  ].join("");
  const compactPhaseBannerHtml = phaseBannerHtml.replace(/mb-2/g, "mb-1").replace(/py-1\.5/g, "py-1");

  el.innerHTML = `
    <div id="combat-screen">
      <div class="combat-hud-stack">
        <div class="flex items-center justify-between mb-1 pr-[82px]">
          <span class="text-xs font-black text-[#f5b942] truncate">${title}</span>
          <div class="flex gap-1 shrink-0">
            <button onclick="toggleSpeed()" class="rpg-btn px-2 py-0.5 text-[10px] ${(state.combatSpeed || 1) === 2 ? "border-amber-400 text-amber-300" : ""}">⏩ x${state.combatSpeed || 1}</button>
            <button onclick="toggleAuto()" class="rpg-btn ${state.autoBattle ? "rpg-btn-gold" : ""} px-2 py-0.5 text-[10px]">🤖 AUTO</button>
          </div>
        </div>
        ${topBannersHtml}
      </div>

      <!-- Dynamic 60 FPS Arena Canvas Stage (V4.0 + Lot D2) -->
      <div class="rpg-panel arena-stage-wrap ${arenaClass} transition-all duration-300 flex items-center justify-center overflow-hidden">
        <canvas id="battle-canvas" width="440" height="276" style="touch-action: manipulation;" class="block rounded-md pixel-art cursor-pointer"></canvas>
      </div>

      <div class="combat-hud-stack">
        ${midStatusHtml}
      </div>

      <div class="rpg-panel combat-log-box px-2 py-1.5 overflow-y-auto text-[11px] leading-snug text-slate-100" id="combat-log">
        ${combat.logs.slice(-6).map(l => `<div>${l}</div>`).join("")}
      </div>

      <div class="combat-controls-panel">
        ${compactPhaseBannerHtml}
        <div class="rpg-panel p-2">${controlsHtml}</div>
      </div>
    </div>
  `;
  const logEl = document.getElementById("combat-log");
  if (logEl) logEl.scrollTop = logEl.scrollHeight;
  if (typeof ArenaCanvas !== "undefined" && ArenaCanvas.mount) {
    ArenaCanvas.mount();
  }
}

function openSpecialOrderModal() {
  const rank = getTalentRank("special_order");
  if (!combat || combat.phase !== "input" || rank < 1 || combat.specialOrderUsed) return;
  const boostMult = rank >= 3 ? 1.4 : 1.0;
  const healPct = Math.round(25 * boostMult);
  openModal(`
    <h3 class="text-sm font-black text-sky-300 mb-1">📯 Ordre Tactique Spécial (1x / combat)</h3>
    <p class="text-[11px] text-slate-300 mb-3">Action gratuite du Dresseur sans consommer le tour d'un monstre :</p>
    <div class="flex flex-col gap-2">
      <button onclick="executeSpecialOrder('rally')" class="rpg-btn rpg-btn-emerald p-2.5 text-left">
        <div class="text-xs font-black">💚 Ralliement</div>
        <div class="text-[10px] text-emerald-100">Soigne ${healPct}% des PV max de toute l'équipe immédiatement !</div>
      </button>
      <button onclick="executeSpecialOrder('impulse')" ${rank < 2 ? "disabled" : ""} class="rpg-btn rpg-btn-orange p-2.5 text-left">
        <div class="text-xs font-black">🔥 Impulsion ${rank < 2 ? "(Requiert Rang 2)" : ""}</div>
        <div class="text-[10px] text-amber-100">Ajoute +1 cran de Tension à un allié ciblé !</div>
      </button>
    </div>
    <button onclick="closeModal()" class="rpg-btn w-full py-1.5 text-xs mt-3">Fermer</button>
  `);
}

function executeSpecialOrder(type) {
  const rank = getTalentRank("special_order");
  if (!combat || combat.phase !== "input" || rank < 1 || combat.specialOrderUsed) return;
  closeModal();

  if (type === "rally") {
    combat.specialOrderUsed = true;
    combat.tacticalOrderFlash = true;
    const healRatio = (rank >= 3 ? 0.35 : 0.25);
    combat.allies.forEach((a, idx) => {
      if (a.hp > 0) {
        const heal = Math.max(5, Math.floor(a.maxHp * healRatio));
        a.hp = Math.min(a.maxHp, a.hp + heal);
        spawnFloat(`unit-a-${idx}`, `+${heal}`, "#4ade80");
      }
    });
    playSFX("heal");
    combat.logs.push(`📯 ORDRE SPÉCIAL : Ralliement (+${Math.round(healRatio * 100)}% PV équipe) !`);
    renderCombat();
  } else if (type === "impulse" && rank >= 2) {
    combat.phase = "impulse_target_ally";
    renderCombat();
  }
}

function openTeamUltimateModal() {
  if (!combat || combat.phase !== "input" || combat.teamGauge < 100) return;
  openModal(`
    <h3 class="text-sm font-black text-[#f5b942] mb-1">⚡ Action Collective d'Équipe (100%)</h3>
    <p class="text-[11px] text-slate-300 mb-3">Choisissez un ordre tactique gratuit immédiat :</p>
    <div class="flex flex-col gap-2">
      <button onclick="triggerTeamUltimate('crit')" class="rpg-btn rpg-btn-orange p-2.5 text-left">
        <div class="text-xs font-black">💥 Assaut Critique</div>
        <div class="text-[10px] text-amber-100">Coups critiques garantis (100%) pour toute l'équipe ce tour.</div>
      </button>
      <button onclick="triggerTeamUltimate('bastion')" class="rpg-btn rpg-btn-emerald p-2.5 text-left">
        <div class="text-xs font-black">🛡️ Rempart Collectif</div>
        <div class="text-[10px] text-emerald-100">Augmente fortement la DEF (+45%) de toute l'équipe !</div>
      </button>
      <button onclick="triggerTeamUltimate('tamer')" ${combat.mode !== "adventure" || combat.doubleScoutTurn || combat.tamerScoutTurn ? "disabled" : ""} class="rpg-btn rpg-btn-gold p-2.5 text-left">
        <div class="text-xs font-black">🎯 Appel du Dompteur</div>
        <div class="text-[10px] text-slate-900">Multiplie par 1,5 les chances de dressage sur le prochain essai !</div>
      </button>
      <div class="border-t border-slate-700 pt-2 mt-1 text-[10px] uppercase tracking-wide text-slate-400 font-bold">Postures d'équipe — 2 tours</div>
      <button onclick="triggerTeamUltimate('guard')" class="rpg-btn p-2.5 text-left">
        <div class="text-xs font-black">🛡️ Garde Rapprochée</div>
        <div class="text-[10px] text-slate-200">Réduit de 18% les dégâts reçus par l'équipe.</div>
      </button>
      <button onclick="triggerTeamUltimate('assault')" class="rpg-btn p-2.5 text-left">
        <div class="text-xs font-black">⚔️ Assaut Coordonné</div>
        <div class="text-[10px] text-slate-200">Renforce les combos élémentaires (+22% au lieu de +18%).</div>
      </button>
      <button onclick="triggerTeamUltimate('support')" class="rpg-btn p-2.5 text-left">
        <div class="text-xs font-black">💚 Soutien & Tempo</div>
        <div class="text-[10px] text-slate-200">Soins +20% et buffs renforcés pendant 2 tours.</div>
      </button>
    </div>
    <button onclick="closeModal()" class="rpg-btn w-full py-1.5 text-xs mt-3">Annuler</button>
  `);
}

function triggerTeamUltimate(choice) {
  const validChoices = ["crit", "bastion", "tamer", "guard", "assault", "support"];
  if (!combat || combat.phase !== "input" || combat.teamGauge < 100) return;
  if (!validChoices.includes(choice)) return;
  if (choice === "tamer" && (combat.mode !== "adventure" || combat.doubleScoutTurn || combat.tamerScoutTurn)) return;
  combat.teamGauge = 0;
  combat.tacticalOrderFlash = true;
  closeModal();

  if (choice === "crit") {
    combat.guaranteedCritTurn = true;
    playSFX("crit");
    combat.logs.push("🌟 ORDRE COLLECTIF : Assaut Critique ! Critiques garantis (100%) ce tour !");
  } else if (choice === "bastion") {
    combat.allies.forEach((a, idx) => {
      if (a.hp > 0) {
        if (a.buffs) a.buffs.def = Math.min(1.8, (a.buffs.def || 1) + 0.45);
        spawnFloat(`unit-a-${idx}`, `DEF+`, "#38bdf8");
      }
    });
    playSFX("heal");
    combat.logs.push("🌟 ORDRE COLLECTIF : Rempart Collectif ! DEF de l'équipe renforcée (+45%) !");
  } else if (choice === "tamer") {
    combat.tamerScoutTurn = true;
    playSFX("heal");
    combat.logs.push("🌟 ORDRE COLLECTIF : Appel du Dompteur ! Chances de dressage x1,5 !");
  } else if (["guard", "assault", "support"].includes(choice)) {
    combat.teamPosture = choice;
    combat.teamPostureTurns = 2;
    const postureNames = {
      guard: "Garde Rapprochée — dégâts reçus réduits de 18%",
      assault: "Assaut Coordonné — combos élémentaires renforcés",
      support: "Soutien & Tempo — soins +20%, buffs renforcés"
    };
    playSFX("heal");
    combat.logs.push(`🌟 POSTURE D'ÉQUIPE : ${postureNames[choice]} (2 tours) !`);
  }
  renderCombat();
}

function toggleSpeed() {
  state.combatSpeed = (state.combatSpeed || 1) === 1 ? 2 : 1;
  playSFX("click");
  saveGame();
  renderCombat();
}

function toggleAuto() {
  state.autoBattle = !state.autoBattle;
  playSFX("click");
  saveGame();
  renderCombat();
  if (state.autoBattle && combat && combat.phase === "input") runAutoInput();
}

function runAutoInput() {
  if (!combat || !state.autoBattle || combat.phase !== "input") return;
  const aliveEnemies = combat.enemies.map((e, i) => ({ e, i })).filter(x => x.e.hp > 0);
  if (aliveEnemies.length === 0) return;

  for (let i = combat.activeAllyIdx; i < combat.allies.length; i++) {
    const a = combat.allies[i];
    if (a.hp <= 0) continue;
    const rem = Math.max(1, a.actionsRemaining || 1);
    let simMp = getAllyMpDisplayState(i).availMp;
    for (let step = 0; step < rem; step++) {
      const lowAllyIdx = combat.allies.findIndex(x => x.hp > 0 && x.hp / x.maxHp < 0.45);
      const healSk = a.skills.find(s => s.kind === "heal" && simMp >= (s.mp || 0) && (s.target !== "self" || lowAllyIdx === i));
      if (lowAllyIdx >= 0 && healSk) {
        simMp -= (healSk.mp || 0);
        combat.queuedActions.push({ actorIdx: i, type: "skill", skill: healSk, targetIdx: lowAllyIdx });
      } else {
        let chosenSk = null;
        let chosenTarget = aliveEnemies[Math.floor(Math.random() * aliveEnemies.length)].i;
        for (const sk of a.skills) {
          if ((sk.kind === "phys" || sk.kind === "magic" || sk.kind === "breath") && simMp >= (sk.mp || 0)) {
            const weakTarget = aliveEnemies.find(x => x.e.weak === sk.elem);
            if (weakTarget) {
              chosenSk = sk;
              chosenTarget = weakTarget.i;
              break;
            }
          }
        }
        if (chosenSk) {
          simMp -= (chosenSk.mp || 0);
          combat.queuedActions.push({ actorIdx: i, type: "skill", skill: chosenSk, targetIdx: chosenTarget });
        } else {
          combat.queuedActions.push({ actorIdx: i, type: "attack", targetIdx: chosenTarget });
        }
      }
    }
    a.actionsRemaining = 0;
  }
  executeTurn();
}

function chooseAction(type) {
  if (!combat || combat.phase !== "input") return;
  playSFX("click");
  if (type === "attack") {
    combat.pendingSkill = null;
    combat.pendingAction = { actorIdx: combat.activeAllyIdx, type: "attack" };
    combat.phase = "target";
    renderCombat();
  } else if (type === "skill") {
    combat.phase = "skill_select";
    renderCombat();
  } else if (type === "bag") {
    if (combat.mode === "dojo") {
      showToast("🚫 Les objets sont interdits dans l'Arène !");
      return;
    }
    combat.phase = "bag_select";
    renderCombat();
  } else if (type === "tension" || type === "defend") {
    combat.queuedActions.push({ actorIdx: combat.activeAllyIdx, type });
    consumeActiveAllyActionAndAdvance();
    if (combat && combat.phase === "input") renderCombat();
  }
}

function useCombatItem(itemId) {
  if (!combat || combat.phase !== "bag_select") return;
  if (combat.mode === "dojo") {
    showToast("🚫 Les objets sont interdits dans l'Arène !");
    combat.phase = "input";
    renderCombat();
    return;
  }
  if (!state.inventory[itemId] || state.inventory[itemId] <= 0) return;
  if (itemId === "meat") {
    if (combat.mode !== "adventure" || combat.doubleScoutTurn) return;
    state.inventory.meat--;
    combat.doubleScoutTurn = true;
    playSFX("heal");
    combat.logs.push("🍖 Viande Tendre utilisée ! Chances de dressage doublées (x2 + 12%) !");
    combat.phase = "input";
    saveGame();
    renderCombat();
    return;
  }
  if (itemId === "smoke_bomb") {
    const blockReason = typeof getFleeBlockReason === "function" ? getFleeBlockReason() : "";
    if (blockReason) {
      showToast(`🚫 ${blockReason}`);
      return;
    }
    state.inventory.smoke_bomb--;
    saveGame();
    attemptFlee(true);
    return;
  }
  if (itemId === "yggdrasil_leaf" && !combat.allies.some(a => a.hp <= 0)) {
    showToast("Aucun allié K.O. à réanimer !");
    return;
  }
  if (itemId === "fury_berry") {
    if (combat.furyBerryUsed) {
      showToast("Déjà utilisée dans ce combat (1× max) !");
      return;
    }
    if (!combat.allies.some(a => a.hp > 0 && (a.tension || 0) < 100)) {
      showToast("Tension déjà au maximum sur toute l'équipe !");
      return;
    }
  }
  playSFX("click");
  combat.pendingItem = itemId;
  combat.phase = "item_target_ally";
  renderCombat();
}

function selectSkill(skIdx) {
  if (!combat || combat.phase !== "skill_select") return;
  const act = combat.allies[combat.activeAllyIdx];
  if (!act) return;
  const sk = act.skills[skIdx];
  const availMp = getAllyMpDisplayState(combat.activeAllyIdx).availMp;
  if (!sk || availMp < (sk.mp || 0)) return;
  playSFX("click");
  if (sk.target === "enemy") {
    combat.pendingSkill = sk;
    combat.pendingAction = { actorIdx: combat.activeAllyIdx, type: "skill", skill: sk };
    combat.phase = "target";
    renderCombat();
  } else if (sk.target === "ally") {
    combat.pendingSkill = sk;
    combat.pendingAction = { actorIdx: combat.activeAllyIdx, type: "skill", skill: sk };
    combat.phase = "target_ally";
    renderCombat();
  } else {
    combat.pendingSkill = null;
    const defaultTargetIdx = sk.target === "self" ? combat.activeAllyIdx : 0;
    combat.queuedActions.push({ actorIdx: combat.activeAllyIdx, type: "skill", skill: sk, targetIdx: defaultTargetIdx });
    consumeActiveAllyActionAndAdvance();
    if (combat && combat.phase === "input") renderCombat();
  }
}

function confirmTarget(enemyIdx) {
  if (!combat) return;
  if (combat.phase === "scout_target") {
    const scoutTarget = combat.enemies[enemyIdx];
    if (!scoutTarget || scoutTarget.hp <= 0) return;
    playSFX("click");
    performScouting(enemyIdx);
    return;
  }
  if (combat.phase !== "target" || !combat.pendingAction) return;
  const target = combat.enemies[enemyIdx];
  if (!target || target.hp <= 0) return;
  playSFX("click");
  combat.pendingAction.targetIdx = enemyIdx;
  combat.queuedActions.push(combat.pendingAction);
  combat.pendingAction = null;
  combat.pendingSkill = null;
  consumeActiveAllyActionAndAdvance();
  if (combat && combat.phase === "input") renderCombat();
}

function confirmAllyTarget(allyIdx) {
  if (!combat) return;
  if (combat.phase === "impulse_target_ally") {
    const target = combat.allies[allyIdx];
    if (!target || target.hp <= 0) return;
    combat.specialOrderUsed = true;
    combat.tacticalOrderFlash = true;
    target.tension = nextTensionStep(target.tension);
    if (getTalentRank("special_order") >= 3) {
      target.tension = nextTensionStep(target.tension);
    }
    playSFX("heal");
    combat.logs.push(`🔥 ORDRE SPÉCIAL : Impulsion sur ${target.name} (Tension → ${target.tension}) !`);
    spawnFloat(`unit-a-${allyIdx}`, `TENSION ${target.tension}`, "#fb923c");
    combat.pendingAction = null;
    combat.pendingSkill = null;
    combat.pendingItem = null;
    combat.phase = "input";
    renderCombat();
    return;
  }

  if (combat.phase === "item_target_ally") {
    if (combat.mode === "dojo") {
      combat.pendingItem = null;
      combat.phase = "input";
      renderCombat();
      return;
    }
    const itemId = combat.pendingItem;
    const target = combat.allies[allyIdx];
    if (!itemId || !target || !state.inventory[itemId] || state.inventory[itemId] <= 0) return;
    if (itemId === "yggdrasil_leaf") {
      if (target.hp > 0) return;
    } else {
      if (target.hp <= 0) return;
    }
    if (itemId === "fury_berry" && (combat.furyBerryUsed || (target.tension || 0) >= 100)) return;
    state.inventory[itemId]--;
    playSFX("heal");
    if (itemId === "herb" || itemId === "potion") {
      const pct = itemId === "herb" ? 0.20 : 0.60;
      const heal = Math.max(1, Math.floor(target.maxHp * pct));
      target.hp = Math.min(target.maxHp, target.hp + heal);
      combat.logs.push(`${itemId === "herb" ? "🌿 Herbe Médicinale" : "🧪 Potion PV"} sur ${target.name} (+${heal} PV) !`);
      spawnFloat(`unit-a-${allyIdx}`, `+${heal} PV`, "#4ade80");
    } else if (itemId === "mana_dew" || itemId === "ether") {
      const pct = itemId === "mana_dew" ? 0.20 : 0.60;
      const safeMaxMp = Math.max(0, Math.round(Number(target.maxMp) || 0));
      const curMp = Math.max(0, Math.round(Number(target.mp) || 0));
      const mpHeal = Math.max(1, Math.floor(safeMaxMp * pct));
      target.maxMp = safeMaxMp;
      target.mp = Math.min(safeMaxMp, curMp + mpHeal);
      combat.logs.push(`${itemId === "mana_dew" ? "🫐 Rosée de Mana" : "💧 Éther PM"} sur ${target.name} (+${mpHeal} PM) !`);
      spawnFloat(`unit-a-${allyIdx}`, `+${mpHeal} PM`, "#38bdf8");
    } else if (itemId === "yggdrasil_leaf") {
      const revHp = Math.max(1, Math.floor(target.maxHp * 0.50));
      target.hp = revHp;
      target.defending = false;
      target.tension = 0;
      combat.logs.push(`🍃 Feuille d'Yggdrasil ! ${target.name} est réanimé avec ${revHp} PV !`);
      spawnFloat(`unit-a-${allyIdx}`, `RÉANIMÉ +${revHp}`, "#a3e635");
    } else if (itemId === "scale_brew") {
      if (!target.buffs) target.buffs = { atk: 1, def: 1, agi: 1 };
      const delta = Math.min(0.35, Math.max(0, 1.8 - (target.buffs.def || 1)));
      target.buffs.def = Number(((target.buffs.def || 1) + delta).toFixed(3));
      target.scaleBrewDelta = (target.scaleBrewDelta || 0) + delta;
      target.scaleBrewTurns = 2;
      combat.logs.push(`🍵 Infusion d'Écaille sur ${target.name} : DEF renforcée (+35%, 2 tours) !`);
      spawnFloat(`unit-a-${allyIdx}`, `DEF +35%`, "#22d3ee");
    } else if (itemId === "fury_berry") {
      target.tension = nextTensionStep(target.tension || 0);
      combat.furyBerryUsed = true;
      combat.logs.push(`🌶️ Baie de Fougue sur ${target.name} : Tension portée à ${target.tension} !`);
      spawnFloat(`unit-a-${allyIdx}`, `TENSION ${target.tension}`, "#fb923c");
    } else if (itemId === "heal_elixir") {
      if (target.ref && (target.ref.injuredBattles || 0) > 0) {
        target.ref.injuredBattles = 0;
        const rebuilt = buildCombatUnit(target.ref, false, combat.leaderArchetype);
        target.maxHp = rebuilt.maxHp;
        target.maxMp = rebuilt.maxMp;
        target.atk = rebuilt.atk;
        target.def = rebuilt.def;
        target.agi = rebuilt.agi;
      }
      target.injuredBattles = 0;
      target.hp = target.maxHp;
      target.mp = target.maxMp;
      combat.logs.push(`💉 Élixir de Soin sur ${target.name} : 100% PV/PM & Blessure guérie !`);
      spawnFloat(`unit-a-${allyIdx}`, `GUÉRI 100%`, "#34d399");
    }
    combat.pendingItem = null;
    combat.pendingSkill = null;
    combat.pendingAction = null;
    combat.phase = "input";
    saveGame();
    renderCombat();
    return;
  }

  if (combat.phase !== "target_ally" || !combat.pendingAction) return;
  const target = combat.allies[allyIdx];
  if (!target || target.hp <= 0) return;
  playSFX("click");
  combat.pendingAction.targetIdx = allyIdx;
  combat.queuedActions.push(combat.pendingAction);
  combat.pendingAction = null;
  combat.pendingSkill = null;
  combat.pendingItem = null;
  consumeActiveAllyActionAndAdvance();
  if (combat && combat.phase === "input") renderCombat();
}

function startScoutMode() {
  if (!combat || combat.mode !== "adventure" || combat.phase !== "input" || combat.scoutedThisBattle) return;
  if (Array.isArray(combat.queuedActions) && combat.queuedActions.length > 0) return;
  playSFX("click");
  combat.phase = "scout_target";
  renderCombat();
}

function isSpeciesUntameable(speciesId) {
  const sp = MONSTER_DB[speciesId];
  if (!sp) return true;
  if (sp.rank === "S" || sp.rank === "SS") return true;
  if (sp.untameable === true) return true;
  return false;
}

function isBossOrMinibossTarget(target = null) {
  if (!combat) return false;
  if (combat.isWorldBoss) return true;
  if (combat.fromWorldExplore && String(combat.worldEntityId || "").startsWith("miniboss_")) return true;
  if (target && (target.isWorldBoss || target.isMiniboss || target.isZoneBoss)) return true;
  if (!target && combat.isZoneBossWave) return true;
  return false;
}

async function performScouting(enemyIdx) {
  if (!combat || combat.mode !== "adventure" || combat.scoutedThisBattle || combat.phase === "animating") return;
  const target = combat.enemies[enemyIdx];
  if (!target || target.hp <= 0) return;
  if (isBossOrMinibossTarget(target)) {
    playSFX("hit");
    showToast("🔒 Boss / Miniboss indressable !");
    combat.logs.push("🔒 Boss / Miniboss indressable !");
    combat.phase = "input";
    renderCombat();
    return;
  }
  if ((target.evoStage || 0) >= 2) {
    playSFX("hit");
    showToast("🔒 Les monstres en Évo II sont indressables !");
    combat.logs.push(`🔒 ${target.name} (Évo II) est indressable en combat !`);
    combat.phase = "input";
    renderCombat();
    return;
  }
  if ((target.evoStage || 0) >= 1 && getTalentRank("evo_tamer") < 1) {
    playSFX("hit");
    showToast("🔒 Talent 'Dompteur d'Évolués' requis pour dresser un monstre en Évo I !");
    combat.logs.push(`🔒 ${target.name} (Évo I) est indressable sans le talent de Dresseur "Dompteur d'Évolués" (Dojo → Talents) !`);
    combat.phase = "input";
    renderCombat();
    return;
  }
  if (isSpeciesUntameable(target.speciesId)) {
    playSFX("hit");
    showToast("🔒 Indressable (Synthèse requise)");
    combat.logs.push(`🔒 ${target.name} : Indressable (Synthèse requise) !`);
    combat.phase = "input";
    renderCombat();
    return;
  }
  const sp = MONSTER_DB[target.speciesId];
  if (!sp) return;
  combat.phase = "animating";
  combat.scoutedThisBattle = true;
  const rankDiff = Math.max(0, RANK_ORDER.indexOf(sp.rank));

  let totalPower = 0;
  let apexMult = 1.0;
  for (const a of combat.allies) {
    if (a.hp <= 0) continue;
    totalPower += a.atk * (a.buffs?.atk || 1) * getTensionMult(a.tension);
    if (a.elitePassive?.id === "elite_apex") apexMult = 1.15;
    a.tension = 0;
  }
  const rankPenalties = [0, 12, 28, 48, 72, 110];
  const rankPenalty = rankPenalties[Math.min(rankPenalties.length - 1, rankDiff)] || 0;
  const evo1ResistMult = (target.evoStage || 0) === 1 ? 1.25 : 1.0;
  const resistance = Math.max(35, (target.def * 1.75 + rankDiff * 24 + target.level * 2.8 + rankPenalty) * evo1ResistMult);
  const targetHpRatio = Math.max(0, Math.min(1, (target.hp || 0) / Math.max(1, target.maxHp || 1)));
  const hpWeakMult = 1.0 + (1.0 - targetHpRatio) * 0.25;
  const usedMeat = Boolean(combat.doubleScoutTurn);
  const scoutMult = (usedMeat ? 2.0 : (combat.tamerScoutTurn ? 1.5 : 1.0)) * apexMult * hpWeakMult;
  const exploreBonus = (combat.fromWorldExplore && typeof WorldExplore !== "undefined" && WorldExplore.getExploreBonus) ? WorldExplore.getExploreBonus() : null;
  const flatScoutBonus = getTalentValue("scout_bonus") + (exploreBonus ? (exploreBonus.scoutPct || 0) : 0) + (usedMeat ? 12 : 0);
  const finalPct = Math.min(95, Math.max(3, Math.round((totalPower / resistance) * 18 * scoutMult + flatScoutBonus)));
  combat.doubleScoutTurn = false;
  combat.tamerScoutTurn = false;

  combat.logs.push(`🎯 L'équipe tente de dresser ${target.name} !`);
  combat.scoutGauge = 0;
  renderCombat();

  for (let step = 1; step <= 4; step++) {
    await sleep(220 / (state.combatSpeed || 1));
    if (!combat) return;
    combat.scoutGauge = Math.round((finalPct * step) / 4);
    playTone(320 + step * 90, 0.06, "square", 0, 0.05);
    renderCombat();
  }
  await sleep(450 / (state.combatSpeed || 1));
  if (!combat) return;

  const roll = Math.random() * 100;
  combat.scoutGauge = null;
  if (roll <= finalPct) {
    playSFX("evo");
    const recruited = createMonsterInstance(target.speciesId, target.level, 0, { shiny: target.shiny, evoStage: target.evoStage || 0 });
    const recSize = (MONSTER_DB[recruited.speciesId]?.size || 1);
    const usedSlots = typeof getPartyUsedSlots === "function" ? getPartyUsedSlots() : state.party.reduce((s, m) => s + ((MONSTER_DB[m.speciesId]?.size) || 1), 0);
    if (recSize <= 3 && usedSlots + recSize <= 3) {
      state.party.push(recruited);
      if (typeof registerOwnedSpecies === "function") registerOwnedSpecies(recruited.speciesId);
      combat.logs.push(`🎉 SUCCÈS (${finalPct}%) ! ${target.name} rejoint l'<b>Équipe active</b> !`);
    } else if (state.reserve.length < 30) {
      state.reserve.push(recruited);
      if (typeof registerOwnedSpecies === "function") registerOwnedSpecies(recruited.speciesId);
      combat.logs.push(`🎉 SUCCÈS (${finalPct}%) ! ${target.name} rejoint la <b>Réserve</b> !`);
    } else {
      combat.logs.push(`🎉 SUCCÈS (${finalPct}%) ! ⚠️ La Réserve est pleine : ${target.name} n'a pas pu être conservé.`);
    }
    target.hp = 0;
    addTeamGauge(12);
    if (typeof ensurePartySlotsAndLeaderConsistent === "function") ensurePartySlotsAndLeaderConsistent();
    saveGame();
    renderCombat();
    await sleep(600 / (state.combatSpeed || 1));
    if (!combat) return;
    if (combat.enemies.every(e => e.hp <= 0)) {
      if (typeof finalizeCombatTurnState === "function") finalizeCombatTurnState();
      if (checkBattleEnd()) return;
    }
  } else {
    playSFX("hit");
    combat.logs.push(`💢 ÉCHEC (${finalPct}%) ! ${target.name} s'énerve (ATK+) !`);
    if (target.buffs) target.buffs.atk = Math.min(2.0, (target.buffs.atk || 1) + 0.35);
    addTeamGauge(5);
    renderCombat();
    await sleep(500 / (state.combatSpeed || 1));
    if (!combat) return;
  }

  combat.queuedActions = [];
  [...combat.allies, ...combat.enemies].forEach(u => { u.bonusUsedThisTurn = false; });
  await executeEnemyTurns();
  if (!combat) return;
  if (typeof finalizeCombatTurnState === "function") finalizeCombatTurnState();
  if (!checkBattleEnd()) {
    resetAllyTurnActions(); advanceToNextLivingAlly(0);
    renderCombat();
    if (state.autoBattle) setTimeout(runAutoInput, 260 / (state.combatSpeed || 1));
  }
}

