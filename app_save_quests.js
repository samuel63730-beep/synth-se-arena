/* ============================================================================
   SYNTHÈSE ARENA — Module Quêtes Village, Sauvegarde, Migration & Découvertes
   Extrait modulaire de app_core.js (chargé immédiatement après app_core.js)
   ============================================================================ */

const VILLAGE_QUEST_TEMPLATES = [
  {
    id: "discover_species",
    npcId: "scholar",
    icon: "📘",
    title: "Explorateur du Bestiaire",
    desc: "Découvrir ou dresser 2 nouvelles espèces de monstres.",
    metric: "discovered",
    mode: "delta",
    amount: 2,
    reward: { kind: "gold", amount: 260, label: "🪙 260 Or" },
    isAvailable: (s) => (Array.isArray(s.discovered) ? s.discovered.length : 0) <= 256
  },
  {
    id: "synthesize_monster",
    npcId: "scholar",
    icon: "🔮",
    title: "Alchimie des Lignées",
    desc: "Réaliser 1 synthèse au Sanctuaire.",
    metric: "syntheses",
    mode: "delta",
    amount: 1,
    reward: { kind: "awakeningShards", amount: 3, label: "💠 3 Éclats d'Éveil" }
  },
  {
    id: "evolve_monster",
    npcId: "scholar",
    icon: "✨",
    title: "Éveil Supérieur",
    desc: "Faire évoluer 1 monstre (Stade I ou II).",
    metric: "evolutions",
    mode: "delta",
    amount: 1,
    reward: { kind: "relic", itemId: "forge_core", amount: 1, label: "💠 1 Noyau de Forge" }
  },
  {
    id: "tower_climb",
    npcId: "tower_guard",
    icon: "🗼",
    title: "Ascension de la Tour",
    descForTarget: (t) => `Atteindre l'étage ${t} de la Tour d'Éveil.`,
    metric: "towerBestFloor",
    mode: "target",
    step: 4,
    reward: { kind: "awakeningShards", amount: 4, label: "💠 4 Éclats d'Éveil" }
  },
  {
    id: "forge_upgrade",
    npcId: "blacksmith",
    icon: "⚒️",
    title: "Trempe à l'Enclume",
    desc: "Renforcer un équipement d'un niveau à la Forge.",
    metric: "equipmentLevels",
    mode: "delta",
    amount: 1,
    reward: { kind: "relic", itemId: "forge_shard", amount: 2, label: "🔩 2 Éclats de Forge" },
    isAvailable: (s) => {
      if (!s || typeof SHOP_ITEMS === "undefined" || !SHOP_ITEMS) return false;
      const allMons = [...(Array.isArray(s.party) ? s.party : []), ...(Array.isArray(s.reserve) ? s.reserve : [])];
      const inv = s.inventory || {};
      const levels = s.equipmentLevels || {};
      return Object.values(SHOP_ITEMS).some(eq => {
        if (!eq || eq.category !== "equipment" || eq.legacyOnly) return false;
        const owned = (Number(inv[eq.id]) || 0) + allMons.filter(m => m && m.equipment === eq.id).length;
        const lv = Number(levels[eq.id]) || 0;
        return owned > 0 && lv < 10;
      });
    }
  },
  {
    id: "hq_develop",
    npcId: "blacksmith",
    icon: "🏛️",
    title: "Essor du Village",
    desc: "Améliorer un bâtiment du Camp à la Mairie.",
    metric: "hqLevels",
    mode: "delta",
    amount: 1,
    reward: { kind: "gold", amount: 320, label: "🪙 320 Or" },
    isAvailable: (s) => {
      const h = s.hq || {};
      return ((h.training || 1) + (h.forge || 1) + (h.slimeHut || 1) + (h.vault || 1)) < 40;
    }
  },
  {
    id: "dojo_victory",
    npcId: "veteran",
    icon: "⚔️",
    title: "Épreuve de l'Arène",
    desc: "Remporter 1 tournoi au Dojo.",
    metric: "dojoCleared",
    mode: "delta",
    amount: 1,
    reward: { kind: "consumable", itemId: "heal_elixir", amount: 2, label: "💉 2 Élixirs de Soin" },
    isAvailable: (s) => (Array.isArray(s.dojoClearedIds) ? s.dojoClearedIds.length : 0) < 9
  },
  {
    id: "region_boss",
    npcId: "veteran",
    icon: "👑",
    title: "Chasseur de Gardiens",
    desc: "Vaincre 1 Boss de région en Aventure.",
    metric: "clearedZoneBosses",
    mode: "delta",
    amount: 1,
    reward: { kind: "relic", itemId: "forge_shard", amount: 2, label: "🔩 2 Éclats de Forge" },
    isAvailable: (s) => (Array.isArray(s.clearedZoneBosses) ? s.clearedZoneBosses.length : 0) < 7
  },
  {
    id: "party_training",
    npcId: "nurse",
    icon: "💪",
    title: "Discipline d'Équipe",
    desc: "Gagner 3 niveaux cumulés dans l'équipe active.",
    metric: "levelsGained",
    mode: "delta",
    amount: 3,
    reward: { kind: "consumable", itemId: "potion", amount: 3, label: "🧪 3 Potions PV" }
  },
  {
    id: "gold_collector",
    npcId: "merchant",
    icon: "🪙",
    title: "Bourse Florissante",
    desc: "Accumuler +350 Or supplémentaires.",
    metric: "goldEarned",
    mode: "delta",
    amount: 350,
    reward: { kind: "consumable", itemId: "meat", amount: 2, label: "🍖 2× Viande Tendre" }
  }
];

function getVillageQuestMetricValue(targetState, metric) {
  if (!targetState) return 0;
  const stats = (targetState.villageQuests && targetState.villageQuests.stats) || {};
  switch (metric) {
    case "discovered":
      return Array.isArray(targetState.discovered) ? targetState.discovered.length : 0;
    case "syntheses":
      return Number(stats.syntheses) || 0;
    case "evolutions":
      return Number(stats.evolutions) || 0;
    case "towerBestFloor":
      return Number(targetState.towerBestFloor) || 0;
    case "equipmentLevels":
      return targetState.equipmentLevels
        ? Object.values(targetState.equipmentLevels).reduce((sum, v) => sum + (Number(v) || 0), 0)
        : 0;
    case "hqLevels": {
      const h = targetState.hq || {};
      return (Number(h.training) || 1) + (Number(h.forge) || 1) + (Number(h.slimeHut) || 1) + (Number(h.vault) || 1);
    }
    case "dojoCleared":
      return Array.isArray(targetState.dojoClearedIds) ? targetState.dojoClearedIds.length : 0;
    case "clearedZoneBosses":
      return Array.isArray(targetState.clearedZoneBosses) ? targetState.clearedZoneBosses.length : 0;
    case "levelsGained":
    case "partyLevels":
      return Number(stats.levelsGained) || 0;
    case "goldEarned":
    case "gold":
      syncVillageQuestGoldStats(targetState);
      return Number(stats.goldEarned) || 0;
    default:
      return 0;
  }
}

function createVillageQuestInstance(targetState, excludedIds = []) {
  const isTemplateAvailable = (t) => typeof t.isAvailable !== "function" || Boolean(t.isAvailable(targetState));
  const candidates = VILLAGE_QUEST_TEMPLATES.filter(t => !excludedIds.includes(t.id) && isTemplateAvailable(t));
  const availableAll = VILLAGE_QUEST_TEMPLATES.filter(isTemplateAvailable);
  const repeatableFallback = VILLAGE_QUEST_TEMPLATES.filter(t => typeof t.isAvailable !== "function");
  const pool = candidates.length > 0
    ? candidates
    : (availableAll.length > 0 ? availableAll : repeatableFallback);
  const tpl = pool[Math.floor(Math.random() * pool.length)] || repeatableFallback[0] || VILLAGE_QUEST_TEMPLATES[0];
  const baseVal = getVillageQuestMetricValue(targetState, tpl.metric);
  const isTarget = tpl.mode === "target";
  const goal = isTarget ? (baseVal + (tpl.step || 4)) : (tpl.amount || 1);
  const desc = typeof tpl.descForTarget === "function" ? tpl.descForTarget(goal) : tpl.desc;

  return {
    uid: "vq_" + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4),
    templateId: tpl.id,
    npcId: tpl.npcId,
    icon: tpl.icon,
    title: tpl.title,
    desc,
    metric: tpl.metric,
    mode: tpl.mode || "delta",
    startVal: isTarget ? 0 : baseVal,
    goal,
    progress: 0,
    completed: false,
    claimed: false,
    reward: { ...tpl.reward }
  };
}

function refreshVillageQuestsProgress(targetState = state) {
  if (!targetState || !targetState.villageQuests || !Array.isArray(targetState.villageQuests.active)) return;
  flushPendingSynthesizedQuests(targetState);
  syncVillageQuestGoldStats(targetState);
  for (const q of targetState.villageQuests.active) {
    if (!q || q.claimed) continue;
    const curVal = getVillageQuestMetricValue(targetState, q.metric);
    const prog = q.mode === "target" ? curVal : Math.max(0, curVal - (Number(q.startVal) || 0));
    q.progress = Math.min(q.goal, Math.max(q.progress || 0, prog));
    if (q.progress >= q.goal) {
      q.completed = true;
    }
  }
}

function ensureVillageQuestsInitialized(targetState) {
  if (!targetState) return;
  const curGold = Number.isFinite(Number(targetState.gold)) ? Math.max(0, Math.floor(Number(targetState.gold))) : 0;
  if (!targetState.villageQuests || typeof targetState.villageQuests !== "object") {
    targetState.villageQuests = {
      active: [],
      completedCount: 0,
      stats: { syntheses: 0, evolutions: 0, levelsGained: 0, goldEarned: 0, lastGold: curGold }
    };
  }
  if (!Array.isArray(targetState.villageQuests.active)) targetState.villageQuests.active = [];
  if (!Number.isFinite(Number(targetState.villageQuests.completedCount))) targetState.villageQuests.completedCount = 0;
  if (!targetState.villageQuests.stats || typeof targetState.villageQuests.stats !== "object") {
    targetState.villageQuests.stats = { syntheses: 0, evolutions: 0, levelsGained: 0, goldEarned: 0, lastGold: curGold };
  }
  const stStats = targetState.villageQuests.stats;
  stStats.syntheses = Number.isFinite(Number(stStats.syntheses)) ? Math.max(0, Math.floor(Number(stStats.syntheses))) : 0;
  stStats.evolutions = Number.isFinite(Number(stStats.evolutions)) ? Math.max(0, Math.floor(Number(stStats.evolutions))) : 0;
  stStats.levelsGained = Number.isFinite(Number(stStats.levelsGained)) ? Math.max(0, Math.floor(Number(stStats.levelsGained))) : 0;
  stStats.goldEarned = Number.isFinite(Number(stStats.goldEarned)) ? Math.max(0, Math.floor(Number(stStats.goldEarned))) : 0;
  if (!Number.isFinite(Number(stStats.lastGold))) {
    stStats.lastGold = curGold;
  }

  targetState.villageQuests.active = targetState.villageQuests.active
    .filter(q => q && typeof q === "object" && q.uid && !q.claimed)
    .slice(0, 3);

  // Rétrocompatibilité des anciens contrats sur métriques instantanées + alignement des libellés
  for (const q of targetState.villageQuests.active) {
    if (q.metric === "partyLevels") {
      q.metric = "levelsGained";
      q.startVal = Math.max(0, stStats.levelsGained - (Number(q.progress) || 0));
    } else if (q.metric === "gold") {
      q.metric = "goldEarned";
      q.startVal = Math.max(0, stStats.goldEarned - (Number(q.progress) || 0));
    }
    if (q.reward && typeof q.reward.label === "string") {
      q.reward.label = q.reward.label
        .replace(/Cœur de Forge/g, "Noyau de Forge")
        .replace(/2 Viandes Fines/g, "2× Viande Tendre")
        .replace(/Viandes Fines/g, "Viande Tendre");
    }
  }

  while (targetState.villageQuests.active.length < 3) {
    const usedIds = targetState.villageQuests.active.map(q => q.templateId);
    targetState.villageQuests.active.push(createVillageQuestInstance(targetState, usedIds));
  }
  refreshVillageQuestsProgress(targetState);
}

function hasClaimableVillageQuest(targetState = state) {
  if (!targetState || !targetState.villageQuests || !Array.isArray(targetState.villageQuests.active)) return false;
  refreshVillageQuestsProgress(targetState);
  return targetState.villageQuests.active.some(q => q && q.completed && !q.claimed);
}

function claimVillageQuestReward(questUid) {
  if (!state || !state.villageQuests || !Array.isArray(state.villageQuests.active)) return null;
  refreshVillageQuestsProgress(state);
  const idx = state.villageQuests.active.findIndex(q => q && q.uid === questUid);
  if (idx < 0) return null;
  const q = state.villageQuests.active[idx];
  if (!q.completed || q.claimed) return null;

  const rw = q.reward || { kind: "gold", amount: 200, label: "🪙 200 Or" };
  if (rw.kind === "gold") {
    state.gold = (state.gold || 0) + (rw.amount || 0);
  } else if (rw.kind === "awakeningShards") {
    state.awakeningShards = (state.awakeningShards || 0) + (rw.amount || 0);
  } else if (rw.kind === "relic" && rw.itemId) {
    if (!state.relics) state.relics = {};
    state.relics[rw.itemId] = (state.relics[rw.itemId] || 0) + (rw.amount || 1);
  } else if (rw.kind === "consumable" && rw.itemId) {
    if (!state.inventory) state.inventory = {};
    state.inventory[rw.itemId] = (state.inventory[rw.itemId] || 0) + (rw.amount || 1);
  }

  q.claimed = true;
  state.villageQuests.completedCount = (state.villageQuests.completedCount || 0) + 1;
  const usedIds = state.villageQuests.active.filter((_, i) => i !== idx).map(item => item.templateId);
  state.villageQuests.active[idx] = createVillageQuestInstance(state, usedIds);

  if (typeof playSFX === "function") playSFX("heal");
  saveGame();
  if (typeof showToast === "function") {
    showToast(`🎁 Quête « ${q.title} » validée : ${rw.label} !`);
  }
  return q;
}

function initNewGame() {
  pendingSynthesizedUids.clear();
  const m1 = createMonsterInstance("blaze_kitten", 5, 0);
  const m2 = createMonsterInstance("leaf_sprout", 5, 0);
  const m3 = createMonsterInstance("aqua_slime", 5, 0);
  state = {
    gold: 350,
    awakeningShards: 0,
    towerBestFloor: 0,
    pma: 0,
    dojoCleared: -1,
    dojoClearedIds: [],
    clearedZoneBosses: [],
    party: [m1, m2, m3],
    reserve: [],
    discovered: ["blaze_kitten", "leaf_sprout", "aqua_slime"],
    ownedSpecies: ["blaze_kitten", "leaf_sprout", "aqua_slime"],
    discoveredRecipes: [],
    recipeHints: [],
    discoveredSteles: {},
    claimedBestiaryMilestones: [],
    inventory: {
      herb: 2,
      mana_dew: 1,
      camp_bandage: 0,
      smoke_bomb: 0,
      scale_brew: 0,
      fury_berry: 0,
      potion: 2,
      ether: 1,
      meat: 1,
      heal_elixir: 0,
      yggdrasil_leaf: 0,
      eq_griffon_plume: 0,
      eq_sylvestre_bark: 0,
      eq_cinder_core: 0,
      eq_glacier_shard: 0,
      eq_ruins_sigil: 0,
      eq_astral_halo: 0,
      eq_abyss_fang: 0
    },
    relics: {
      evo_stone: 0,
      prism_essence: 0,
      forge_shard: 0,
      forge_core: 0,
      mat_griffon_plume: 0,
      mat_sylvestre_bark: 0,
      mat_cinder_core: 0,
      mat_glacier_shard: 0,
      mat_ruins_sigil: 0,
      mat_astral_halo: 0,
      mat_abyss_fang: 0,
      evo_jewel_blue: 0,
      evo_jewel_red: 0,
      evo_jewel_gold: 0,
      evo_jewel_prism: 0
    },
    equipmentLevels: {
      eq_griffon_plume: 0,
      eq_sylvestre_bark: 0,
      eq_cinder_core: 0,
      eq_glacier_shard: 0,
      eq_ruins_sigil: 0,
      eq_astral_halo: 0,
      eq_abyss_fang: 0
    },
    hq: {
      training: 1,
      forge: 1,
      slimeHut: 1,
      vault: 1,
      trainingSlots: [],
      slimeHutWinCounter: 0
    },
    needsRecovery: false,
    recoveryDebuffBattles: 0,
    trainerTalents: {},
    villageQuests: {
      active: [],
      completedCount: 0,
      stats: { syntheses: 0, evolutions: 0, levelsGained: 0, goldEarned: 0, lastGold: 350 }
    },
    combatSpeed: 1,
    autoBattle: false,
    soundEnabled: true
  };
  ensureVillageQuestsInitialized(state);
  saveGame();
  prepareInitialVillageEntry();
}

function migrateState(parsed) {
  if (!parsed || typeof parsed !== "object") return parsed;

  // Pont de migration douce des espèces historiques (LEGACY_SPECIES_BRIDGE -> 258 espèces V2)
  const resolveMigratedSpeciesId = (rawId) => {
    if (typeof rawId !== "string") return null;
    let id = rawId.trim();
    if (!id) return null;
    if (typeof LEGACY_SPECIES_BRIDGE !== "undefined" && LEGACY_SPECIES_BRIDGE && Object.prototype.hasOwnProperty.call(LEGACY_SPECIES_BRIDGE, id)) {
      id = LEGACY_SPECIES_BRIDGE[id];
    }
    if (typeof MONSTER_DB !== "undefined" && MONSTER_DB && Object.prototype.hasOwnProperty.call(MONSTER_DB, id)) {
      return id;
    }
    return null;
  };

  const migrateMonsterSpecies = (m) => {
    if (!m || typeof m !== "object" || typeof m.speciesId !== "string") return m;
    const mappedId = resolveMigratedSpeciesId(m.speciesId);
    if (mappedId && mappedId !== m.speciesId) {
      m.speciesId = mappedId;
      const newSp = MONSTER_DB[mappedId];
      if (newSp && newSp.nativeTree && (!Array.isArray(m.trees) || m.trees.length === 0)) {
        m.trees = [{ id: newSp.nativeTree, pts: 0 }];
      }
    }
    return m;
  };

  // Garantir party & reserve AVANT toute itération ou .some()
  if (!Array.isArray(parsed.party)) parsed.party = [];
  if (!Array.isArray(parsed.reserve)) parsed.reserve = [];
  parsed.party = parsed.party.map(migrateMonsterSpecies).filter(m => m && typeof m === "object" && typeof m.speciesId === "string" && Boolean(MONSTER_DB[m.speciesId]));
  parsed.reserve = parsed.reserve.map(migrateMonsterSpecies).filter(m => m && typeof m === "object" && typeof m.speciesId === "string" && Boolean(MONSTER_DB[m.speciesId]));

  // Scalaires racine garantis finis et bornés
  parsed.gold = Number.isFinite(Number(parsed.gold)) ? Math.max(0, Math.floor(Number(parsed.gold))) : 0;
  parsed.awakeningShards = Number.isFinite(Number(parsed.awakeningShards)) ? Math.max(0, Math.floor(Number(parsed.awakeningShards))) : 0;
  parsed.towerBestFloor = Number.isFinite(Number(parsed.towerBestFloor)) ? Math.max(0, Math.floor(Number(parsed.towerBestFloor))) : 0;
  parsed.pma = Number.isFinite(Number(parsed.pma)) ? Math.max(0, Math.floor(Number(parsed.pma))) : 0;
  parsed.combatSpeed = (Number.isFinite(Number(parsed.combatSpeed)) && Number(parsed.combatSpeed) >= 1) ? Number(parsed.combatSpeed) : 1;
  parsed.autoBattle = Boolean(parsed.autoBattle);
  parsed.soundEnabled = parsed.soundEnabled === undefined ? true : Boolean(parsed.soundEnabled);
  parsed.needsRecovery = Boolean(parsed.needsRecovery);
  parsed.recoveryDebuffBattles = Number.isFinite(Number(parsed.recoveryDebuffBattles)) ? Math.max(0, Math.floor(Number(parsed.recoveryDebuffBattles))) : 0;

  const legacyEqMap = (typeof LEGACY_EQUIPMENT_MIGRATION !== "undefined" && LEGACY_EQUIPMENT_MIGRATION)
    ? LEGACY_EQUIPMENT_MIGRATION
    : {
        eq_vampire: "eq_abyss_fang",
        eq_swift: "eq_griffon_plume",
        eq_fury: "eq_ruins_sigil",
        eq_guardian: "eq_sylvestre_bark",
        eq_astral: "eq_astral_halo"
      };

  const knownEquipmentKeys = Array.from(new Set([
    "eq_griffon_plume", "eq_sylvestre_bark", "eq_cinder_core", "eq_glacier_shard",
    "eq_ruins_sigil", "eq_astral_halo", "eq_abyss_fang",
    ...(typeof SHOP_ITEMS !== "undefined" && SHOP_ITEMS
      ? Object.values(SHOP_ITEMS).filter(it => it && it.category === "equipment").map(it => it.id)
      : [])
  ]));

  if (!parsed.inventory || typeof parsed.inventory !== "object" || Array.isArray(parsed.inventory)) {
    parsed.inventory = { potion: 3, ether: 1, meat: 1, heal_elixir: 0 };
  }
  Object.entries(legacyEqMap).forEach(([oldId, newId]) => {
    const legacyQty = Number(parsed.inventory[oldId]);
    if (Number.isFinite(legacyQty) && legacyQty > 0) {
      const curTarget = Number(parsed.inventory[newId]);
      parsed.inventory[newId] = (Number.isFinite(curTarget) ? Math.max(0, Math.floor(curTarget)) : 0) + Math.floor(legacyQty);
    }
    delete parsed.inventory[oldId];
  });
  ["herb", "mana_dew", "camp_bandage", "smoke_bomb", "scale_brew", "fury_berry", "potion", "ether", "meat", "heal_elixir", "yggdrasil_leaf"].forEach(k => {
    const v = Number(parsed.inventory[k]);
    parsed.inventory[k] = Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0;
  });
  knownEquipmentKeys.forEach(k => {
    const v = Number(parsed.inventory[k]);
    parsed.inventory[k] = Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0;
  });

  if (!parsed.relics || typeof parsed.relics !== "object" || Array.isArray(parsed.relics)) {
    parsed.relics = {};
  }
  if (parsed.relics.gold_seal_scroll !== undefined) {
    const legacyScrolls = Number(parsed.relics.gold_seal_scroll);
    if (Number.isFinite(legacyScrolls) && legacyScrolls > 0) {
      parsed.awakeningShards = (Number(parsed.awakeningShards) || 0) + Math.floor(legacyScrolls) * 50;
    }
    delete parsed.relics.gold_seal_scroll;
  }
  ["evo_stone", "prism_essence", "forge_shard", "forge_core",
    "mat_griffon_plume", "mat_sylvestre_bark", "mat_cinder_core", "mat_glacier_shard",
    "mat_ruins_sigil", "mat_astral_halo", "mat_abyss_fang",
    "evo_jewel_blue", "evo_jewel_red", "evo_jewel_gold", "evo_jewel_prism"].forEach(rk => {
    const v = Number(parsed.relics[rk]);
    parsed.relics[rk] = Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0;
  });

  if (!parsed.equipmentLevels || typeof parsed.equipmentLevels !== "object" || Array.isArray(parsed.equipmentLevels)) {
    parsed.equipmentLevels = {};
  }
  Object.entries(legacyEqMap).forEach(([oldId, newId]) => {
    const legacyLv = Number(parsed.equipmentLevels[oldId]);
    if (Number.isFinite(legacyLv) && legacyLv > 0) {
      const curTargetLv = Number(parsed.equipmentLevels[newId]);
      const safeTargetLv = Number.isFinite(curTargetLv) ? Math.max(0, Math.min(10, Math.floor(curTargetLv))) : 0;
      parsed.equipmentLevels[newId] = Math.max(safeTargetLv, Math.min(10, Math.floor(legacyLv)));
    }
    delete parsed.equipmentLevels[oldId];
  });
  knownEquipmentKeys.forEach(k => {
    const v = Number(parsed.equipmentLevels[k]);
    parsed.equipmentLevels[k] = Number.isFinite(v) ? Math.max(0, Math.min(10, Math.floor(v))) : 0;
  });

  if (parsed.dojoCleared === undefined) {
    parsed.dojoCleared = parsed.arenaCleared !== undefined ? parsed.arenaCleared : -1;
  }
  parsed.dojoCleared = Number.isFinite(Number(parsed.dojoCleared)) ? Math.max(-1, Math.floor(Number(parsed.dojoCleared))) : -1;
  if (!Array.isArray(parsed.dojoClearedIds)) {
    parsed.dojoClearedIds = [];
    for (let i = 0; i <= parsed.dojoCleared; i++) parsed.dojoClearedIds.push(i);
  } else {
    parsed.dojoClearedIds = Array.from(new Set(parsed.dojoClearedIds.map(Number).filter(n => Number.isFinite(n) && n >= 0)));
  }

  if (!parsed.hq || typeof parsed.hq !== "object" || Array.isArray(parsed.hq)) {
    parsed.hq = { training: 1, forge: 1, slimeHut: 1, vault: 1, trainingSlots: [], slimeHutWinCounter: 0 };
  }
  ["training", "forge", "slimeHut", "vault"].forEach(bk => {
    const v = Number(parsed.hq[bk]);
    parsed.hq[bk] = Number.isFinite(v) ? Math.max(1, Math.floor(v)) : 1;
  });
  if (!Array.isArray(parsed.hq.trainingSlots)) parsed.hq.trainingSlots = [];
  parsed.hq.slimeHutWinCounter = Number.isFinite(Number(parsed.hq.slimeHutWinCounter)) ? Math.max(0, Math.floor(Number(parsed.hq.slimeHutWinCounter))) : 0;

  if (!parsed.trainerTalents || typeof parsed.trainerTalents !== "object" || Array.isArray(parsed.trainerTalents)) {
    parsed.trainerTalents = {};
  } else {
    delete parsed.trainerTalents.synth_min_lv;
    Object.keys(parsed.trainerTalents).forEach(k => {
      if (!TRAINER_TALENTS[k]) {
        delete parsed.trainerTalents[k];
      } else {
        const maxR = TRAINER_TALENTS[k].maxRank || 1;
        const rVal = Math.max(0, Math.min(maxR, Number(parsed.trainerTalents[k]) || 0));
        if (rVal > 0) parsed.trainerTalents[k] = rVal;
        else delete parsed.trainerTalents[k];
      }
    });
  }

  const rawDisc = Array.isArray(parsed.discovered) ? parsed.discovered : [];
  const discSet = new Set();
  for (const rawId of rawDisc) {
    const mappedId = resolveMigratedSpeciesId(rawId);
    if (mappedId) discSet.add(mappedId);
  }
  for (const m of [...parsed.party, ...parsed.reserve]) {
    if (m && typeof m.speciesId === "string" && MONSTER_DB[m.speciesId]) {
      discSet.add(m.speciesId);
    }
  }
  parsed.discovered = Array.from(discSet);

  const migrateRecipeKey = (rawKey) => {
    if (typeof rawKey !== "string") return null;
    const trimmed = rawKey.trim();
    if (!trimmed) return null;
    const m = trimmed.match(/^([a-z0-9_]+)\+([a-z0-9_]+)->([a-z0-9_]+)$/i);
    if (!m) return trimmed;
    const p1 = resolveMigratedSpeciesId(m[1].toLowerCase());
    const p2 = resolveMigratedSpeciesId(m[2].toLowerCase());
    const res = resolveMigratedSpeciesId(m[3].toLowerCase());
    if (!p1 || !p2 || !res) return null;
    return [p1, p2].sort().join("+") + "->" + res;
  };

  parsed.discoveredRecipes = Array.isArray(parsed.discoveredRecipes)
    ? Array.from(new Set(parsed.discoveredRecipes.map(migrateRecipeKey).filter(r => typeof r === "string" && r.length > 0)))
    : [];

  const ownedSet = new Set();
  if (Array.isArray(parsed.ownedSpecies)) {
    for (const rawId of parsed.ownedSpecies) {
      const mappedId = resolveMigratedSpeciesId(rawId);
      if (mappedId) ownedSet.add(mappedId);
    }
  } else {
    // Migration douce des sauvegardes antérieures : starters découverts + résultats déjà synthétisés
    for (const starterId of ["blaze_kitten", "leaf_sprout", "aqua_slime"]) {
      if (discSet.has(starterId)) ownedSet.add(starterId);
    }
    for (const recKey of parsed.discoveredRecipes) {
      const parts = String(recKey).split("->");
      if (parts.length === 2) {
        const mappedRes = resolveMigratedSpeciesId(parts[1].trim());
        if (mappedRes) ownedSet.add(mappedRes);
      }
    }
  }
  for (const m of [...parsed.party, ...parsed.reserve]) {
    if (m && typeof m.speciesId === "string" && MONSTER_DB[m.speciesId]) {
      ownedSet.add(m.speciesId);
      discSet.add(m.speciesId);
    }
  }
  for (const oid of ownedSet) discSet.add(oid);
  parsed.ownedSpecies = Array.from(ownedSet);
  parsed.discovered = Array.from(discSet);

  const migrateHintEntry = (entry) => {
    if (typeof entry === "string") {
      return migrateRecipeKey(entry);
    }
    if (entry && typeof entry === "object") {
      const copy = { ...entry };
      if (typeof copy.recipeKey === "string") {
        const mk = migrateRecipeKey(copy.recipeKey);
        if (!mk) return null;
        copy.recipeKey = mk;
      }
      if (typeof copy.recipe === "string") {
        const mr = migrateRecipeKey(copy.recipe);
        if (!mr) return null;
        copy.recipe = mr;
      }
      return copy;
    }
    return null;
  };

  if (Array.isArray(parsed.recipeHints)) {
    const seenHints = new Set();
    const migratedHints = [];
    for (const h of parsed.recipeHints) {
      const mh = migrateHintEntry(h);
      if (!mh) continue;
      const dedup = typeof mh === "string" ? `s:${mh}` : `o:${mh.recipeKey || mh.recipe || mh.txt || mh.text || JSON.stringify(mh)}`;
      if (seenHints.has(dedup)) continue;
      seenHints.add(dedup);
      migratedHints.push(mh);
    }
    parsed.recipeHints = migratedHints;
  } else {
    parsed.recipeHints = [];
  }

  if (Array.isArray(parsed.fusionHints)) {
    parsed.fusionHints = parsed.fusionHints.map(migrateHintEntry).filter(Boolean);
  }
  if (parsed.discoveredSteles && typeof parsed.discoveredSteles === "object" && !Array.isArray(parsed.discoveredSteles)) {
    const cleanSteles = {};
    for (const [sk, sv] of Object.entries(parsed.discoveredSteles)) {
      if (typeof sk === "string" && sk && sv) cleanSteles[sk] = true;
    }
    parsed.discoveredSteles = cleanSteles;
  } else {
    parsed.discoveredSteles = {};
  }
  parsed.claimedBestiaryMilestones = Array.isArray(parsed.claimedBestiaryMilestones)
    ? Array.from(new Set(parsed.claimedBestiaryMilestones.map(Number).filter(n => Number.isFinite(n) && n > 0)))
    : [];
  parsed.clearedZoneBosses = Array.isArray(parsed.clearedZoneBosses)
    ? Array.from(new Set(parsed.clearedZoneBosses.filter(z => typeof z === "string" && z.length > 0)))
    : [];

  const normalizeMon = (m) => {
    const sp = MONSTER_DB[m.speciesId];
    if (!m.uid || typeof m.uid !== "string") m.uid = uid();
    m.plus = Number.isFinite(Number(m.plus)) ? Math.max(0, Math.floor(Number(m.plus))) : 0;
    const maxLv = maxLevelFor(m);
    m.level = Number.isFinite(Number(m.level)) ? Math.max(1, Math.min(maxLv, Math.floor(Number(m.level)))) : 1;
    m.xp = Number.isFinite(Number(m.xp)) ? Math.max(0, Math.floor(Number(m.xp))) : 0;
    if (m.level >= maxLv) m.xp = 0;
    m.unspentPC = Number.isFinite(Number(m.unspentPC)) ? Math.max(0, Math.floor(Number(m.unspentPC))) : 0;
    m.injuredBattles = Number.isFinite(Number(m.injuredBattles)) ? Math.max(0, Math.floor(Number(m.injuredBattles))) : 0;
    m.evoStage = Number.isFinite(Number(m.evoStage)) ? Math.max(0, Math.min(2, Math.floor(Number(m.evoStage)))) : 0;
    m.shiny = Boolean(m.shiny);
    if (m.seal !== "standard" && m.seal !== "silver" && m.seal !== "gold") m.seal = "standard";
    if (m.elitePassive === undefined) m.elitePassive = null;
    m.locked = Boolean(m.locked);

    const fallbackBase = (sp && sp.base) ? sp.base : { hp: 30, mp: 10, atk: 10, def: 10, agi: 10 };
    if (!m.baseStats || typeof m.baseStats !== "object") {
      m.baseStats = { ...fallbackBase };
    } else {
      ["hp", "mp", "atk", "def", "agi"].forEach(statKey => {
        const val = Number(m.baseStats[statKey]);
        m.baseStats[statKey] = Number.isFinite(val) && val >= 0 ? val : (fallbackBase[statKey] || 10);
      });
    }

    if (!Array.isArray(m.trees)) {
      const nativeId = sp && sp.nativeTree && SKILL_TREES && SKILL_TREES[sp.nativeTree] ? sp.nativeTree : null;
      m.trees = nativeId ? [{ id: nativeId, pts: 0 }] : [];
    } else {
      m.trees = m.trees
        .filter(t => t && typeof t === "object" && typeof t.id === "string" && Boolean(SKILL_TREES && SKILL_TREES[t.id]))
        .map(t => ({
          id: t.id,
          pts: Number.isFinite(Number(t.pts)) ? Math.max(0, Math.min(getTreeMaxPts(t.id), Math.floor(Number(t.pts)))) : 0
        }));
      if (m.trees.length === 0 && sp && sp.nativeTree && SKILL_TREES && SKILL_TREES[sp.nativeTree]) {
        m.trees = [{ id: sp.nativeTree, pts: 0 }];
      }
    }

    if (m.equipment !== null && m.equipment !== undefined) {
      if (typeof m.equipment === "string" && legacyEqMap[m.equipment]) {
        m.equipment = legacyEqMap[m.equipment];
      }
      const eqDef = typeof SHOP_ITEMS !== "undefined" && SHOP_ITEMS ? SHOP_ITEMS[m.equipment] : null;
      if (!eqDef || eqDef.category !== "equipment") {
        if (eqDef && eqDef.category === "consumable") {
          parsed.inventory[m.equipment] = (Number(parsed.inventory[m.equipment]) || 0) + 1;
        }
        m.equipment = null;
      }
    } else {
      m.equipment = null;
    }

    const stFallback = computeStats(m);
    m.hp = Number.isFinite(Number(m.hp)) ? Math.min(stFallback.maxHp, Math.max(0, Math.floor(Number(m.hp)))) : stFallback.maxHp;
    m.mp = Number.isFinite(Number(m.mp)) ? Math.min(stFallback.maxMp, Math.max(0, Math.floor(Number(m.mp)))) : stFallback.maxMp;
  };
  parsed.party.forEach(normalizeMon);
  parsed.reserve.forEach(normalizeMon);
  parsed.hq.trainingSlots = parsed.hq.trainingSlots.filter(id => parsed.reserve.some(r => r && r.uid === id));
  if (parsed.companionUid !== undefined && parsed.companionUid !== null) {
    const ownedUids = new Set([...parsed.party, ...parsed.reserve].map(m => m && m.uid).filter(Boolean));
    if (!ownedUids.has(parsed.companionUid)) {
      parsed.companionUid = parsed.party[0]?.uid || null;
    }
  }
  ensurePartySlotsAndLeaderConsistent(parsed);
  ensureVillageQuestsInitialized(parsed);
  return parsed;
}

function saveGame() {
  try {
    refreshVillageQuestsProgress(state);
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error("Save error:", e);
  }
  updateHUD();
}

function loadGame() {
  pendingSynthesizedUids.clear();
  try {
    const raw = localStorage.getItem(SAVE_KEY) || localStorage.getItem("synthese_arena_v31_save") || localStorage.getItem("synthese_arena_v30_save") || localStorage.getItem("synthese_arena_v28_save") || localStorage.getItem("synthese_arena_v25_save") || localStorage.getItem("synthese_arena_v2_save") || localStorage.getItem("synthese_arena_v1_save");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.party) && parsed.party.length > 0) {
        const migrated = migrateState(parsed);
        if (migrated && Array.isArray(migrated.party) && migrated.party.length > 0) {
          state = migrated;
          ensurePartySlotsAndLeaderConsistent(state);
          saveGame();
          prepareInitialVillageEntry();
          return;
        }
      }
    }
  } catch (e) {
    console.error("Load error:", e);
  }
  initNewGame();
}

const BESTIARY_MILESTONES = [
  { count: 25, label: "25 espèces possédées", rewardText: "+400 Or & +3 Éclats 💠", apply: () => { state.gold = (state.gold || 0) + 400; state.awakeningShards = (state.awakeningShards || 0) + 3; } },
  { count: 50, label: "50 espèces possédées", rewardText: "+1 Pierre d'Évolution 💎 & +6 Éclats 💠", apply: () => { if (!state.relics) state.relics = {}; state.relics.evo_stone = (state.relics.evo_stone || 0) + 1; state.awakeningShards = (state.awakeningShards || 0) + 6; } },
  { count: 100, label: "100 espèces possédées", rewardText: "+1 Pierre d'Évolution 💎 & +12 Éclats 💠", apply: () => { if (!state.relics) state.relics = {}; state.relics.evo_stone = (state.relics.evo_stone || 0) + 1; state.awakeningShards = (state.awakeningShards || 0) + 12; } },
  { count: 150, label: "150 espèces possédées", rewardText: "+1 Essence Prismatique 🌟 & +15 Éclats 💠", apply: () => { if (!state.relics) state.relics = {}; state.relics.prism_essence = (state.relics.prism_essence || 0) + 1; state.awakeningShards = (state.awakeningShards || 0) + 15; } },
  { count: 200, label: "200 espèces possédées", rewardText: "+3 000 Or & +25 Éclats 💠", apply: () => { state.gold = (state.gold || 0) + 3000; state.awakeningShards = (state.awakeningShards || 0) + 25; } },
  { count: 258, label: "258 espèces (100%)", rewardText: "+8 000 Or & +1 Relique de chaque !", apply: () => { if (!state.relics) state.relics = {}; state.gold = (state.gold || 0) + 8000; state.relics.evo_stone = (state.relics.evo_stone || 0) + 1; state.relics.prism_essence = (state.relics.prism_essence || 0) + 1; } }
];

function discoverSpecies(id) {
  if (!state || !id || !MONSTER_DB[id]) return;
  if (!Array.isArray(state.discovered)) state.discovered = [];
  if (!state.discovered.includes(id)) {
    state.discovered.push(id);
  }
}

function recordDiscoveredRecipe(p1, p2, result) {
  if (!state) return;
  if (!Array.isArray(state.discoveredRecipes)) state.discoveredRecipes = [];
  const key = [p1, p2].sort().join("+") + "->" + result;
  if (!state.discoveredRecipes.includes(key)) {
    state.discoveredRecipes.push(key);
  }
}

function registerOwnedSpecies(id) {
  if (!state || !id || !MONSTER_DB[id]) return;
  if (!Array.isArray(state.ownedSpecies)) state.ownedSpecies = [];
  if (!state.ownedSpecies.includes(id)) {
    state.ownedSpecies.push(id);
    if (!Array.isArray(state.claimedBestiaryMilestones)) state.claimedBestiaryMilestones = [];
    const totalOwned = getValidOwnedSpeciesSet().size;
    for (const m of BESTIARY_MILESTONES) {
      if (totalOwned >= m.count && !state.claimedBestiaryMilestones.includes(m.count)) {
        state.claimedBestiaryMilestones.push(m.count);
        m.apply();
        if (typeof showToast === "function") {
          showToast(`🏆 Palier Bestiaire (${m.label}) : ${m.rewardText} !`);
        }
      }
    }
  }
  discoverSpecies(id);
}

function getValidOwnedSpeciesSet() {
  const valid = new Set();
  const raw = (state && Array.isArray(state.ownedSpecies)) ? state.ownedSpecies : [];
  for (let i = 0; i < raw.length; i++) {
    const id = raw[i];
    if (typeof id === "string" && MONSTER_DB[id]) valid.add(id);
  }
  const lists = [
    (state && Array.isArray(state.party)) ? state.party : [],
    (state && Array.isArray(state.reserve)) ? state.reserve : []
  ];
  for (const list of lists) {
    for (let i = 0; i < list.length; i++) {
      const m = list[i];
      if (m && typeof m.speciesId === "string" && MONSTER_DB[m.speciesId]) {
        valid.add(m.speciesId);
      }
    }
  }
  return valid;
}

function getSpeciesObtainability(speciesId) {
  const sp = (typeof MONSTER_DB !== "undefined" && MONSTER_DB) ? MONSTER_DB[speciesId] : null;
  if (!sp || sp.untameable === true || sp.rank === "S" || sp.rank === "SS") {
    return { wild: false, biomes: [], shortLabel: "Synthèse uniq.", fullLabel: "Synthèse uniquement" };
  }
  const biomes = [];
  if (typeof ADVENTURE_ZONES !== "undefined" && Array.isArray(ADVENTURE_ZONES)) {
    for (let i = 0; i < ADVENTURE_ZONES.length; i++) {
      const z = ADVENTURE_ZONES[i];
      if (!z) continue;
      const inPool = Array.isArray(z.pool) && z.pool.includes(speciesId);
      const isRare = z.rare === speciesId;
      if (inPool || isRare) {
        biomes.push({
          id: z.id,
          name: z.name || z.shortName || z.id,
          shortName: z.shortName || z.name || z.id,
          color: z.color || "#38bdf8",
          rare: !inPool && isRare
        });
      }
    }
  }
  if (biomes.length > 0) {
    return {
      wild: true,
      biomes,
      shortLabel: biomes.map(b => b.rare ? `${b.shortName} (Rare)` : b.shortName).join(", "),
      fullLabel: biomes.map(b => b.rare ? `${b.name} (Rare)` : b.name).join(", ")
    };
  }
  return { wild: false, biomes: [], shortLabel: "Synthèse uniq.", fullLabel: "Synthèse uniquement" };
}
