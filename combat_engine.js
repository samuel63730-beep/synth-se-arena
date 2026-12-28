/* ============================================================================
   COMBAT ENGINE — TURN LOOP, DAMAGE, AI, INTER-ROUNDS & BATTLE END
   ============================================================================ */
function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

function spawnFloat(unitDomId, text, color = "#ffffff", isCritOrWeak = false) {
  if (typeof combat !== "undefined" && combat && typeof animHitEffect === "function") {
    const m = /^unit-([ae])-(\d+)$/.exec(unitDomId);
    if (m) {
      const pool = m[1] === "a" ? combat.allies : combat.enemies;
      const unit = pool[parseInt(m[2], 10)];
      if (unit) {
        animHitEffect(unit.uid, text, color, isCritOrWeak);
        return;
      }
    }
  }
  const host = document.getElementById(unitDomId);
  if (!host) return;
  host.classList.remove("anim-hit");
  void host.offsetWidth;
  host.classList.add("anim-hit");
  const span = document.createElement("div");
  span.className = "float-dmg";
  span.style.color = color;
  span.textContent = text;
  host.appendChild(span);
  setTimeout(() => span.remove(), 900);
}

function getElementLabelFr(elem) {
  if (!elem) return "";
  if (typeof ELEMENTS !== "undefined" && ELEMENTS[elem] && ELEMENTS[elem].name) {
    return ELEMENTS[elem].name;
  }
  return elem;
}

function finalizeCombatTurnState() {
  if (!combat) return;
  [...combat.allies, ...combat.enemies].forEach(u => {
    u.defending = false;
    if (u.hp > 0) {
      if (u.trait?.id === "regen") {
        const heal = Math.max(2, Math.floor(u.maxHp * 0.05));
        u.hp = Math.min(u.maxHp, u.hp + heal);
      }
      if (u.elitePassive?.id === "elite_vigor") {
        u.hp = Math.min(u.maxHp, u.hp + Math.max(2, Math.floor(u.maxHp * 0.08)));
        u.mp = Math.min(u.maxMp, u.mp + Math.max(1, Math.floor(u.maxMp * 0.08)));
      }
      if (u.equipment === "eq_sylvestre_bark") {
        const barkPct = getEquipmentBonuses("eq_sylvestre_bark", u.eqLv).passiveVal / 100;
        if (barkPct > 0) {
          u.hp = Math.min(u.maxHp, u.hp + Math.max(1, Math.floor(u.maxHp * barkPct * 0.5)));
        }
      }
      if (u.equipment === "eq_astral_halo") {
        const haloPct = getEquipmentBonuses("eq_astral_halo", u.eqLv).passiveVal / 100;
        if (haloPct > 0) {
          u.mp = Math.min(u.maxMp, u.mp + Math.max(1, Math.floor(u.maxMp * haloPct * 0.5)));
        }
      }
    }
  });

  combat.allies.forEach(u => {
    if ((u.scaleBrewTurns || 0) > 0) {
      u.scaleBrewTurns--;
      if (u.scaleBrewTurns <= 0 && (u.scaleBrewDelta || 0) > 0) {
        if (u.buffs && typeof u.buffs.def === "number") {
          u.buffs.def = Math.max(0.6, Number((u.buffs.def - u.scaleBrewDelta).toFixed(3)));
        }
        u.scaleBrewDelta = 0;
        if (u.hp > 0) combat.logs.push(`⌛ L'Infusion d'Écaille sur ${u.name} s'estompe.`);
      }
    }
  });

  combat.turnIndex = (combat.turnIndex || 0) + 1;
  if ((combat.teamPostureTurns || 0) > 0) {
    combat.teamPostureTurns--;
    if (combat.teamPostureTurns <= 0) {
      combat.teamPosture = null;
      combat.logs.push("⌛ La posture tactique d'équipe prend fin.");
    }
  }
  combat.guaranteedCritTurn = false;
  combat.queuedActions = [];
}

async function executeTurn() {
  if (!combat) return;
  combat.phase = "animating";
  [...combat.allies, ...combat.enemies].forEach(u => { u.bonusUsedThisTurn = false; });
  renderCombat();

  const allActions = [];
  for (const qa of combat.queuedActions) {
    const actor = combat.allies[qa.actorIdx];
    if (actor && actor.hp > 0) allActions.push({ ...qa, actor, isEnemy: false, agi: actor.agi * (actor.buffs?.agi || 1) });
  }
  combat.enemies.forEach((e, idx) => {
    if (e.hp > 0) {
      const actionCount = Math.max(1, e.actionsPerTurn || 1);
      for (let k = 0; k < actionCount; k++) {
        allActions.push({
          actorIdx: idx,
          actor: e,
          isEnemy: true,
          actionIdx: k,
          actionCount,
          type: "ai",
          agi: e.agi * (e.buffs?.agi || 1) * (1 - 0.12 * k)
        });
      }
    }
  });
  allActions.sort((a, b) => b.agi - a.agi);

  for (const act of allActions) {
    if (!combat) break;
    if (act.actor.hp <= 0) continue;
    if (combat.enemies.every(e => e.hp <= 0) || combat.allies.every(a => a.hp <= 0)) break;

    try {
      if (act.isEnemy) {
        await performEnemyAI(act.actor, act.actionIdx || 0, act.actionCount || 1);
      } else {
        await performAllyAction(act);
      }
    } catch (err) {
      console.error("Combat action error:", err);
      combat.logs.push(`⚠️ Action interrompue (${act.actor?.name || "Unité"}): ${err && err.message ? err.message : err}`);
      renderCombat();
    }
    await sleep(520 / (state.combatSpeed || 1));
  }

  if (!combat) return;
  finalizeCombatTurnState();
  if (!checkBattleEnd()) {
    resetAllyTurnActions(); advanceToNextLivingAlly(0);
    renderCombat();
    if (state.autoBattle) setTimeout(runAutoInput, 260 / (state.combatSpeed || 1));
  }
}

async function executeEnemyTurns() {
  if (!combat) return;
  for (const e of combat.enemies) {
    if (!combat) break;
    if (e.hp <= 0 || combat.allies.every(a => a.hp <= 0)) continue;
    const actionCount = Math.max(1, e.actionsPerTurn || 1);
    for (let k = 0; k < actionCount; k++) {
      if (!combat || e.hp <= 0 || combat.allies.every(a => a.hp <= 0)) break;
      try {
        await performEnemyAI(e, k, actionCount);
      } catch (err) {
        console.error("Enemy turn error:", err);
        if (combat) {
          combat.logs.push(`⚠️ Action ennemie interrompue (${e?.name || "Ennemi"}): ${err && err.message ? err.message : err}`);
          renderCombat();
        }
      }
      await sleep(480 / (state.combatSpeed || 1));
    }
  }
}

// P1B-6 — Fuite du joueur (distincte de la fuite des monstres métal : unit.fled).
function getFleeBlockReason() {
  if (!combat) return "Aucun combat en cours.";
  if (combat.mode === "dojo") return "Impossible de fuir un tournoi du Dojo.";
  if (combat.isWorldBoss || combat.isZoneBossWave) return "Impossible de fuir un Boss de région.";
  if (combat.mode === "tower" && combat.isTowerGuardian !== false) return "Impossible de fuir un Gardien d'étage.";
  return "";
}

function getFleeChance() {
  if (!combat || getFleeBlockReason()) return 0;
  const avgAgi = list => {
    const alive = list.filter(u => u.hp > 0);
    return alive.length ? alive.reduce((s, u) => s + u.agi * (u.buffs?.agi || 1), 0) / alive.length : 0;
  };
  const foeAgi = Math.max(1, avgAgi(combat.enemies));
  // +20 % maximum atteint à 1,5× l'AGL ennemie, -20 % à 0,5×.
  const agiMod = Math.max(-20, Math.min(20, (avgAgi(combat.allies) / foeAgi - 1) * 40));
  if (agiMod >= 20 && getTalentRank("tactical_escape") >= 3) return 100;
  const talent = Number(getTalentValue("tactical_escape")) || 0;
  const chance = 50 + agiMod + talent + 15 * (combat.fleeFails || 0);
  return Math.round(Math.max(25, Math.min(95, chance)));
}

async function attemptFlee(guaranteed = false) {
  if (!combat || (!guaranteed && combat.phase !== "input") || getFleeBlockReason()) return;
  const chance = guaranteed ? 100 : getFleeChance();
  combat.phase = "animating";
  combat.queuedActions = [];
  combat.pendingAction = null;
  combat.pendingSkill = null;
  combat.pendingItem = null;

  if (guaranteed || Math.random() * 100 < chance) {
    const fromExplore = Boolean(combat.fromWorldExplore);
    const entityId = combat.worldEntityId;
    const fledMetalSpecies = combat.enemies
      .filter(e => Boolean(e.fled) && e.trait?.id === "metal_body")
      .map(e => e.speciesId);
    syncAlliesToState();
    const fledKoNames = [];
    for (const a of combat.allies) {
      const targetRef = a.ref || (Array.isArray(state.party) ? state.party.find(pm => pm && pm.uid === a.uid) : null);
      if (targetRef && (Number(a.hp) || 0) <= 0) {
        targetRef.hp = 0;
        targetRef.mp = 0;
        fledKoNames.push(a.name || getMonsterDisplayName(targetRef.speciesId, targetRef.evoStage || 0, false));
      }
    }
    if (fledKoNames.length > 0 && combat.mode === "adventure") {
      state.needsRecovery = true;
    }
    if (typeof window !== "undefined" && typeof window.stopMusic === "function") window.stopMusic();
    if (typeof ArenaCanvas !== "undefined" && ArenaCanvas && typeof ArenaCanvas.unmount === "function") {
      try { ArenaCanvas.unmount(); } catch (_) {}
    }
    playSFX("click");
    saveGame();
    combat = null;
    showToast(
      fledKoNames.length > 0
        ? `${guaranteed ? "💨 Bombe Fumigène !" : "🏃 Fuite !"} K.O. conservé : ${fledKoNames.join(", ")} (0 PV).`
        : (guaranteed ? "💨 Bombe Fumigène ! Fuite garantie ! (PV/PM conservés)" : "🏃 Vous avez pris la fuite ! (PV/PM conservés)")
    );
    if (fromExplore && typeof WorldExplore !== "undefined" && WorldExplore.onBattleFled) {
      WorldExplore.onBattleFled(entityId, fledMetalSpecies.length ? { fledMetalSpecies } : null);
    } else {
      renderCurrentTab();
    }
    return;
  }

  combat.fleeFails = (combat.fleeFails || 0) + 1;
  playSFX("hit");
  combat.logs.push(`🚫 Fuite ratée (${chance}%) ! L'ennemi en profite.`);
  [...combat.allies, ...combat.enemies].forEach(u => { u.bonusUsedThisTurn = false; });
  renderCombat();
  await sleep(500 / (state.combatSpeed || 1));
  if (!combat) return;
  await executeEnemyTurns();
  if (!combat) return;
  finalizeCombatTurnState();
  if (!checkBattleEnd()) {
    resetAllyTurnActions(); advanceToNextLivingAlly(0);
    renderCombat();
    if (state.autoBattle) setTimeout(runAutoInput, 260 / (state.combatSpeed || 1));
  }
}

// Étape 4D — combos élémentaires : une amorce alliée reste disponible jusqu'au tour suivant.
function getElementalCombo(attacker, defender, elem) {
  if (!combat || !attacker || attacker.isEnemy || !defender || !defender.isEnemy || !elem || elem === "phys") {
    return { mult: 1, triggered: false, primerElem: null };
  }
  const compatible = {
    fire: ["ice", "thunder", "wind", "air"],
    ice: ["fire", "thunder", "lightning", "electric"],
    thunder: ["ice", "fire", "water"],
    light: ["dark", "earth"],
    dark: ["light", "earth"],
    water: ["thunder", "lightning", "electric"],
    lightning: ["ice", "fire", "water"],
    electric: ["ice", "fire", "water"],
    wind: ["fire"],
    air: ["fire"],
    earth: ["light", "dark"]
  };
  const turn = combat.turnIndex || 0;
  const primer = defender.elementalPrimer;
  const triggered = Boolean(primer && primer.expires >= turn &&
    (compatible[primer.elem] || []).includes(elem));
  return {
    mult: triggered ? (combat.teamPosture === "assault" ? 1.22 : 1.18) : 1,
    triggered,
    primerElem: triggered ? primer.elem : null
  };
}

function primeElementalTarget(attacker, defender, elem, comboTriggered = false, opts = null) {
  if (!combat || !attacker || attacker.isEnemy || !defender || !defender.isEnemy || !elem || elem === "phys") return;
  if (comboTriggered) {
    defender.elementalPrimer = null;
    if (!opts?.silent) {
      const trigLabel = getElementLabelFr(elem);
      const primerLabel = opts?.primerElem ? getElementLabelFr(opts.primerElem) : "";
      const detail = primerLabel ? `l'amorce ${primerLabel} avec ${trigLabel}` : `un enchaînement ${trigLabel}`;
      combat.logs.push(`⚡ COMBO ÉLÉMENTAIRE ! ${attacker.name} exploite ${detail} sur ${defender.name} : dégâts bonus !`);
    }
    return;
  }
  if (defender.hp <= 0) return;
  defender.elementalPrimer = { elem, expires: (combat.turnIndex || 0) + 1 };
  if (!opts?.silent) {
    const elemLabel = getElementLabelFr(elem);
    combat.logs.push(`🔹 Amorce ${elemLabel} posée sur ${defender.name} (enchaînement au prochain tour).`);
  }
}

function getCritChance(attacker) {
  let critChance = 0.08;
  if (attacker.familyTrait?.id === "fam_beast") critChance += 0.15;
  if (attacker.familyTrait?.id === "fam_bug") critChance += 0.10;
  critChance = Math.min(0.45, critChance);
  return critChance;
}

const METAL_FLEE_CHANCE = 0.48;
const METAL_XP_MULT = 9;

function tryMetalFlee(e) {
  if (!combat || !e.isEnemy || e.hp <= 0 || e.trait?.id !== "metal_body") return false;
  if (combat.mode === "dojo" || e.isZoneBoss || e.isMiniboss) return false;
  if (combat.isWorldBoss && e === combat.enemies[0]) return false;
  if (combat.mode === "tower" && combat.isTowerGuardian !== false) return false;
  if (e.fleeRolledTurn === (combat.turnIndex || 0)) return false;
  e.fleeRolledTurn = combat.turnIndex || 0;
  if (Math.random() >= METAL_FLEE_CHANCE) return false;
  e.fled = true;
  e.hp = 0;
  combat.logs.push(`✨ ${e.name} détale à toute vitesse !`);
  if (typeof animHitEffect === "function") animHitEffect(e.uid, "FUITE!", "#e2e8f0", false);
  renderCombat();
  return true;
}

// XP brute des monstres métal réellement vaincus (bonus Tour).
function getTowerMetalXp() {
  return combat.enemies.reduce((sum, e) => {
    const sp = MONSTER_DB[e.speciesId];
    if (e.fled || e.trait?.id !== "metal_body" || !sp) return sum;
    return sum + (sp.xpBonus || 0) * METAL_XP_MULT * (e.shiny ? 2 : 1);
  }, 0);
}

function calcDamage(attacker, defender, mult = 1.0, kind = "phys", elem = "phys", metalDmg = 0, isAoe = false) {
  let evadeChance = 0.03;
  if (defender.familyTrait?.id === "fam_slime") evadeChance += 0.10;
  if (defender.familyTrait?.id === "fam_bird") evadeChance += 0.10;
  if (defender.elitePassive?.id === "elite_master") evadeChance += 0.10;
  evadeChance = Math.min(0.35, evadeChance);
  if (Math.random() < evadeChance) {
    return { dmg: 0, evaded: true, isWeak: false, isResist: false, isCrit: false };
  }

  // Métal façon DQ : seul un critique physique perce la réduction (et ignore la DEF).
  const isMetal = defender.trait?.id === "metal_body";
  let metalCrit = false;
  if (isMetal) {
    const res = (dmg, isResist = false) => ({ dmg, evaded: false, isWeak: false, isResist, isCrit: false });
    if (kind === "magic" || kind === "breath") return res(0, true);
    metalCrit = (!attacker.isEnemy && combat?.guaranteedCritTurn) || Math.random() < getCritChance(attacker);
    if (!metalCrit) {
      if (kind === "metal") return res(metalDmg);
      if (attacker.trait?.id === "metal_killer") return res(2 + Math.floor(Math.random() * 2));
      if (attacker.atk * (attacker.buffs?.atk || 1) >= 150) return res(1 + Math.floor(Math.random() * 2));
      return res(Math.random() < 0.7 ? 1 : 0);
    }
  }

  let raw = 0;
  if (kind === "phys" || kind === "metal") {
    const effAtk = (attacker.atk || 1) * (attacker.buffs?.atk || 1);
    const effDef = metalCrit ? 0 : (defender.def || 0) * (defender.buffs?.def || 1);
    const physFloor = Math.max(2, effAtk * 0.22);
    raw = Math.max(physFloor, effAtk * 1.15 - effDef * 0.5) * mult;
  } else {
    const atkPower = (attacker.atk || 10) * (attacker.buffs?.atk || 1);
    const mpPower = (attacker.maxMp || 20) * 0.95;
    const spellBase = atkPower * 0.58 + mpPower + (attacker.level || 1) * 1.2;
    const defMitigation = (defender.def || 0) * (defender.buffs?.def || 1) * 0.35;
    const kindMult = kind === "breath" ? 1.05 : 1.0;
    const skillCoeff = 0.62 + (mult / 90);
    const spellGross = spellBase * skillCoeff * kindMult;
    const magicFloor = Math.max(3, spellGross * 0.28);
    raw = Math.max(magicFloor, spellGross - defMitigation);
  }

  if (isAoe) {
    raw *= 0.82;
  }

  if (attacker.familyTrait?.id === "fam_bug" && (kind === "phys" || kind === "metal")) {
    raw *= 1.15;
  }
  if (attacker.familyTrait?.id === "fam_dragon" && (kind === "breath" || elem !== "phys")) {
    raw *= 1.12;
  }
  if (attacker.equipment === "eq_griffon_plume" && kind === "phys") {
    raw *= 1 + getEquipmentBonuses("eq_griffon_plume", attacker.eqLv).passiveVal / 100;
  }
  if (attacker.equipment === "eq_cinder_core" && (elem === "fire" || kind === "phys" || kind === "breath")) {
    raw *= 1 + getEquipmentBonuses("eq_cinder_core", attacker.eqLv).passiveVal / 100;
  }
  if (attacker.equipment === "eq_ruins_sigil" && (kind === "magic" || elem === "light" || elem === "dark")) {
    raw *= 1 + getEquipmentBonuses("eq_ruins_sigil", attacker.eqLv).passiveVal / 100;
  }
  if (attacker.equipment === "eq_abyss_fang" && (elem === "dark" || kind === "phys")) {
    raw *= 1 + getEquipmentBonuses("eq_abyss_fang", attacker.eqLv).passiveVal / 100;
  }
  if (attacker.elitePassive?.id === "elite_master") {
    raw *= 1.12;
  }

  const isWeak = elem && defender.weak === elem;
  const isResist = elem && defender.resist === elem && !isWeak;
  if (isWeak) {
    let weakMult = 1.5;
    if (attacker.familyTrait?.id === "fam_demon") weakMult *= 1.15;
    raw *= weakMult;
  } else if (isResist) {
    raw *= 0.5;
  }

  let critChance = getCritChance(attacker);
  if (!attacker.isEnemy && combat?.guaranteedCritTurn) critChance = 1.0;

  const isCrit = isMetal ? metalCrit : Math.random() < critChance;
  if (isCrit) {
    let critMult = 1.65;
    if (attacker.elitePassive?.id === "elite_apex") critMult *= 1.20;
    raw *= critMult;
  }

  let tMult = getTensionMult(attacker.tension);
  if (attacker.tension > 0 && attacker.trait?.id === "fast_tension") tMult *= 1.15;
  raw *= tMult;

  // Étape 4D : ralentissement modéré des échanges, sans toucher aux coefficients
  // Magie/Souffle, à la Tension ni aux plafonds d'esquive/critique.
  raw *= 0.90;

  if (defender.trait?.id === "metal_armor") raw *= 0.75;
  if (defender.trait?.id === "dragon_skin") raw *= 0.85;
  if (defender.familyTrait?.id === "fam_matter" && kind === "phys") raw *= 0.88;
  if (defender.equipment === "eq_glacier_shard" && (elem === "ice" || kind === "magic" || kind === "breath")) {
    const iceRed = getEquipmentBonuses("eq_glacier_shard", defender.eqLv).passiveVal / 100;
    raw *= Math.max(0.70, 1 - iceRed);
  }
  if (!defender.isEnemy && combat?.teamPosture === "guard") raw *= 0.82;
  if (defender.defending) raw *= 0.5;

  const variance = 0.92 + Math.random() * 0.16;
  return {
    dmg: Math.max(1, Math.round(raw * variance)),
    evaded: false,
    isWeak,
    isResist,
    isCrit
  };
}

function applyLifestealIfAny(attacker, dmg) {
  if (dmg <= 0) return;
  let stealPct = 0;
  if (attacker.trait?.id === "lifesteal") stealPct += 0.15;
  if (attacker.equipment === "eq_abyss_fang") {
    stealPct += getEquipmentBonuses("eq_abyss_fang", attacker.eqLv).passiveVal / 100;
  }
  if (stealPct > 0) {
    const heal = Math.max(1, Math.floor(dmg * stealPct));
    attacker.hp = Math.min(attacker.maxHp, attacker.hp + heal);
  }
}

function applyDamageWithSecondWind(target, dmg) {
  if (!target || target.hp <= 0) return;
  target.hp = Math.max(0, target.hp - dmg);
  if (target.hp === 0 && target.trait?.id === "second_wind" && !target.secondWindUsed) {
    target.secondWindUsed = true;
    target.hp = Math.max(1, Math.floor(target.maxHp * 0.15));
    playSFX("heal");
    combat.logs.push(`🔥 SECOND SOUFFLE ! ${target.name} survit au coup fatal avec ${target.hp} PV !`);
    if (typeof animHitEffect === "function") {
      animHitEffect(target.uid, "SECOND SOUFFLE!", "#facc15", true);
    }
  }
}

async function tryTriggerCounter(attacker, defender, kind, isAllTarget = false) {
  if (
    !defender || defender.hp <= 0 ||
    !attacker || attacker.hp <= 0 ||
    defender.trait?.id !== "counter" ||
    kind !== "phys" || isAllTarget
  ) return;

  if (Math.random() < 0.30) {
    await sleep(240 / (state.combatSpeed || 1));
    if (typeof animMeleeDash === "function") await animMeleeDash(defender.uid, attacker.uid);
    const res = calcDamage(defender, attacker, 0.70, "phys", "phys");
    if (res.evaded) {
      combat.logs.push(`↩️ ${defender.name} tente une Contre-Attaque mais ${attacker.name} esquive !`);
      if (typeof animHitEffect === "function") animHitEffect(attacker.uid, "ESQUIVE", "#cbd5e1", false);
    } else {
      applyDamageWithSecondWind(attacker, res.dmg);
      playSFX("crit");
      combat.logs.push(`⚡ CONTRE-ATTAQUE ! ${defender.name} riposte sur ${attacker.name} : -${res.dmg} PV !`);
      if (typeof animHitEffect === "function") {
        animHitEffect(attacker.uid, `RIPOSTE -${res.dmg}`, "#fb923c", true);
      }
    }
    renderCombat();
  }
}

async function triggerBonusActionIfEligible(unit, triggeredByWeakOrCrit) {
  if (!triggeredByWeakOrCrit || unit.bonusUsedThisTurn || unit.hp <= 0) return;
  unit.bonusUsedThisTurn = true;
  unit.tension = nextTensionStep(unit.tension);
  if (!unit.isEnemy) addTeamGauge(6);

  combat.logs.push(`⚡ ACTION BONUS pour ${unit.name} (Faiblesse/Critique) ! Tension → ${unit.tension} !`);
  renderCombat();
  await sleep(320 / (state.combatSpeed || 1));

  if (unit.isEnemy) {
    const living = combat.allies.map((a, i) => ({ a, i })).filter(x => x.a.hp > 0);
    if (living.length === 0) return;
    const pick = living[Math.floor(Math.random() * living.length)];
    if (typeof animMeleeDash === "function") await animMeleeDash(unit.uid, pick.a.uid);
    const res = calcDamage(unit, pick.a, 0.85, "phys", "phys");
    if (!res.evaded) {
      applyDamageWithSecondWind(pick.a, res.dmg);
      playSFX("hit");
      if (typeof animHitEffect === "function") animHitEffect(pick.a.uid, `-${res.dmg}`, "#fb923c", res.isWeak || res.isCrit);
    } else if (typeof animHitEffect === "function") {
      animHitEffect(pick.a.uid, "ESQUIVE", "#cbd5e1", false);
    }
    combat.logs.push(`↪️ ${unit.name} enchaîne sur ${pick.a.name} (${res.evaded ? "Esquivé" : `-${res.dmg} PV`}) !`);
  } else {
    const aliveEnemies = combat.enemies.map((e, i) => ({ e, i })).filter(x => x.e.hp > 0);
    if (aliveEnemies.length === 0) return;
    const pick = aliveEnemies[0];
    if (typeof animMeleeDash === "function") await animMeleeDash(unit.uid, pick.e.uid);
    const res = calcDamage(unit, pick.e, 0.85, "phys", "phys");
    if (!res.evaded) {
      applyDamageWithSecondWind(pick.e, res.dmg);
      applyLifestealIfAny(unit, res.dmg);
      playSFX("hit");
      if (typeof animHitEffect === "function") animHitEffect(pick.e.uid, `-${res.dmg}`, "#fde047", res.isWeak || res.isCrit);
    } else if (typeof animHitEffect === "function") {
      animHitEffect(pick.e.uid, "ESQUIVE", "#cbd5e1", false);
    }
    combat.logs.push(`↪️ ${unit.name} enchaîne sur ${pick.e.name} (${res.evaded ? "Esquivé" : `-${res.dmg} PV`}) !`);
  }
  renderCombat();
}

async function performAllyAction(act) {
  const a = act.actor;
  if (act.type === "defend") {
    a.defending = true;
    addTeamGauge(4);
    combat.logs.push(`🛡️ ${a.name} se met en garde.`);
    renderCombat();
    return;
  }
  if (act.type === "tension") {
    a.tension = nextTensionStep(a.tension);
    addTeamGauge(5);
    playSFX("heal");
    combat.logs.push(`🔥 ${a.name} concentre sa Tension (${a.tension}) !`);
    renderCombat();
    return;
  }
  if (act.type === "attack") {
    let target = combat.enemies[act.targetIdx];
    if (!target || target.hp <= 0) {
      act.targetIdx = combat.enemies.findIndex(e => e.hp > 0);
      target = combat.enemies[act.targetIdx];
    }
    if (!target) return;
    const hits = (a.trait?.id === "double" && Math.random() < 0.25) ? 2 : 1;
    let bonusTrigger = false;
    for (let h = 0; h < hits; h++) {
      if (target.hp <= 0) break;
      if (typeof animMeleeDash === "function") await animMeleeDash(a.uid, target.uid);
      const res = calcDamage(a, target, 1.0, "phys", "phys");
      if (res.evaded) {
        combat.logs.push(`💨 ${target.name} esquive l'attaque de ${a.name} !`);
        if (typeof animHitEffect === "function") animHitEffect(target.uid, `ESQUIVE`, "#cbd5e1", false);
        continue;
      }
      applyDamageWithSecondWind(target, res.dmg);
      applyLifestealIfAny(a, res.dmg);
      addTeamGauge(res.isWeak || res.isCrit ? 8 : 4);
      if (res.isWeak || res.isCrit) {
        bonusTrigger = true;
        playSFX("crit");
      } else {
        playSFX("hit");
      }
      const tag = res.isWeak ? " FAIBLESSE!" : res.isCrit ? " CRITIQUE!" : res.isResist ? " (Résisté)" : "";
      combat.logs.push(`⚔️ ${a.name} attaque ${target.name} : -${res.dmg} PV${tag}`);
      renderCombat();
      if (typeof animHitEffect === "function") {
        animHitEffect(target.uid, `-${res.dmg}${res.isCrit ? "!" : ""}`, res.isWeak ? "#fb923c" : "#fde047", res.isWeak || res.isCrit);
      }
      await tryTriggerCounter(a, target, "phys", false);
      if (a.hp <= 0) break;
    }
    a.tension = 0;
    await triggerBonusActionIfEligible(a, bonusTrigger);
    return;
  }
  if (act.type === "skill") {
    const sk = act.skill;
    const skMp = sk.mp || 0;
    if (a.mp < skMp) { combat.logs.push(`${a.name} manque de PM !`); renderCombat(); return; }
    a.mp -= skMp;
    if (sk.kind === "heal") {
      const castCount = (a.trait?.id === "double_cast" && Math.random() < 0.25) ? 2 : 1;
      for (let c = 0; c < castCount; c++) {
        const powerMult = c === 0 ? 1.0 : 0.60;
        if (c === 1) {
          await sleep(240 / (state.combatSpeed || 1));
          combat.logs.push(`🔮 DOUBLE INCANTATION ! ${a.name} réincante ${sk.name} (60% puissance) !`);
        }
        playSFX("heal");
        const targets = sk.target === "all_allies"
          ? combat.allies.filter(x => x.hp > 0)
          : (sk.target === "self" ? [a] : [combat.allies[act.targetIdx]]).filter(x => x && x.hp > 0);
        if (targets.length > 0 && typeof animProjectile === "function") {
          await animProjectile(a.uid, targets[0].uid, "heal", sk.target === "all_allies");
        }
        const casterEvoCfg = (typeof EVO_CONFIG !== "undefined" && EVO_CONFIG[a.evoStage || 0]) || null;
        const casterHealBonus = casterEvoCfg ? (casterEvoCfg.healEffBonus || 0) : 0;
        const mpScale = Math.max(0, ((a.maxMp || 20) - 20) * 0.25);
        const lvScale = 1 + ((a.level || 1) - 1) * 0.02;
        targets.forEach(t => {
          const hpRatio = sk.target === "all_allies" ? 0.16 : (sk.power >= 100 ? 0.28 : 0.20);
          const baseHeal = (sk.power * 0.72 + mpScale) * lvScale;
          const pctHeal = (t.maxHp || 0) * hpRatio;
          let heal = Math.max(1, Math.round((baseHeal + pctHeal) * powerMult * getTensionMult(a.tension)));
          if (combat.teamPosture === "support") heal = Math.round(heal * 1.20);
          if (combat.leaderArchetype === "guardian") heal = Math.round(heal * 1.15);
          if (t.familyTrait?.id === "fam_slime") heal = Math.round(heal * 1.15);
          if (casterHealBonus > 0) heal = Math.round(heal * (1 + casterHealBonus));
          t.hp = Math.min(t.maxHp, t.hp + heal);
          if (typeof animHitEffect === "function") animHitEffect(t.uid, `+${heal}`, "#4ade80", false);
        });
        if (c === 0) {
          addTeamGauge(5);
          combat.logs.push(`💚 ${a.name} lance ${sk.name} !`);
        }
        a.tension = 0;
      }
    } else if (sk.kind === "buff") {
      playSFX("heal");
      const targets = sk.target === "all_allies"
        ? combat.allies.filter(x => x.hp > 0)
        : (sk.target === "self" ? [a] : [combat.allies[act.targetIdx]]).filter(x => x && x.hp > 0);
      if (targets.length > 0 && typeof animProjectile === "function") {
        await animProjectile(a.uid, targets[0].uid, "light", sk.target === "all_allies");
      }
      targets.forEach(t => {
        if (sk.buff === "tension") t.tension = nextTensionStep(t.tension);
        else if (sk.buff && t.buffs && typeof t.buffs[sk.buff] === "number") {
          t.buffs[sk.buff] = Math.min(1.8, t.buffs[sk.buff] + (combat.teamPosture === "support" ? 0.42 : 0.35));
        }
        if (typeof animHitEffect === "function") animHitEffect(t.uid, "BUFF+", "#fde047", false);
      });
      addTeamGauge(4);
      a.tension = 0;
      combat.logs.push(`✨ ${a.name} utilise ${sk.name} !`);
    } else {
      const castCount = (sk.kind === "magic" && a.trait?.id === "double_cast" && Math.random() < 0.25) ? 2 : 1;
      let bonusTrigger = false;
      for (let c = 0; c < castCount; c++) {
        const powerMult = c === 0 ? 1.0 : 0.60;
        let targets = sk.target === "all_enemies"
          ? combat.enemies.map((e, i) => ({ e, i })).filter(x => x.e.hp > 0)
          : [{ e: combat.enemies[act.targetIdx], i: act.targetIdx }].filter(x => x.e && x.e.hp > 0);
        if (targets.length === 0) {
          const fi = combat.enemies.findIndex(e => e.hp > 0);
          if (fi >= 0) targets.push({ e: combat.enemies[fi], i: fi });
        }
        if (targets.length === 0) break;
        if (c === 0) {
          combat.logs.push(`✨ ${a.name} lance ${sk.name} !`);
        } else {
          await sleep(240 / (state.combatSpeed || 1));
          combat.logs.push(`🔮 DOUBLE INCANTATION ! ${a.name} réincante ${sk.name} (60% puissance) !`);
        }
        const isAll = sk.target === "all_enemies";
        const firstTgt = targets[0]?.e;
        if (firstTgt) {
          if (sk.kind === "phys" && !isAll && typeof animMeleeDash === "function") {
            await animMeleeDash(a.uid, firstTgt.uid);
          } else if (typeof animProjectile === "function") {
            await animProjectile(a.uid, firstTgt.uid, sk.elem || "fire", isAll);
          }
        }
        let hitAny = false;
        let hitCount = 0;
        let hitWeakOrCrit = false;
        const skillElem = sk.elem || "phys";
        const comboEvents = [];
        const primedNames = [];
        targets.forEach(({ e }) => {
          const combo = getElementalCombo(a, e, skillElem);
          const res = calcDamage(a, e, sk.power * powerMult, sk.kind, skillElem, sk.metalDmg || 0, isAll);
          const comboHit = Boolean(!res.evaded && res.dmg > 0 && combo.triggered);
          if (comboHit) {
            res.dmg = Math.max(1, Math.round(res.dmg * combo.mult));
            e.elementalPrimer = null;
          }
          if (res.evaded) {
            if (typeof animHitEffect === "function") animHitEffect(e.uid, `ESQUIVE`, "#cbd5e1", false);
            return;
          }
          hitAny = true;
          hitCount++;
          applyDamageWithSecondWind(e, res.dmg);
          if (comboHit) {
            comboEvents.push({
              targetName: e.name,
              primerElem: combo.primerElem,
              triggerElem: skillElem,
              mult: combo.mult
            });
          } else if (res.dmg > 0 && e.hp > 0 && skillElem !== "phys") {
            primeElementalTarget(a, e, skillElem, false, { silent: isAll });
            if (isAll) primedNames.push(e.name);
          }
          applyLifestealIfAny(a, res.dmg);
          if (sk.drain) a.hp = Math.min(a.maxHp, a.hp + Math.max(1, Math.floor(res.dmg * sk.drain)));
          if (sk.debuff && e.buffs && typeof e.buffs[sk.debuff] === "number") {
            e.buffs[sk.debuff] = Math.max(0.6, e.buffs[sk.debuff] - 0.25);
          }
          if (res.isWeak || res.isCrit) { bonusTrigger = true; hitWeakOrCrit = true; }
          const tag = res.isWeak ? " FAIBLESSE!" : res.isResist ? " (Résisté)" : (res.isCrit && e.trait?.id === "metal_body" ? " CRITIQUE!" : "");
          if (tag) combat.logs.push(`→ ${e.name} : -${res.dmg} PV${tag}`);
          if (typeof animHitEffect === "function") {
            animHitEffect(e.uid, `-${res.dmg}`, res.isWeak ? "#fb923c" : "#38bdf8", res.isWeak || res.isCrit);
          }
        });
        if (hitCount > 0) {
          addTeamGauge((hitWeakOrCrit ? 7 : 4) + Math.max(0, hitCount - 1));
        }
        if (comboEvents.length === 1) {
          const ce = comboEvents[0];
          const pct = Math.round((ce.mult - 1) * 100);
          combat.logs.push(`⚡ COMBO ÉLÉMENTAIRE ! ${a.name} déclenche ${getElementLabelFr(ce.triggerElem)} sur l'amorce ${getElementLabelFr(ce.primerElem)} de ${ce.targetName} (+${pct}% dégâts) !`);
        } else if (comboEvents.length > 1) {
          const pct = Math.round((comboEvents[0].mult - 1) * 100);
          const primers = [...new Set(comboEvents.map(ce => getElementLabelFr(ce.primerElem)))].join("/");
          combat.logs.push(`⚡ COMBO ÉLÉMENTAIRE ! ${a.name} déclenche ${getElementLabelFr(skillElem)} sur ${comboEvents.length} amorces (${primers}) (+${pct}% dégâts) !`);
        }
        if (isAll && primedNames.length === 1) {
          combat.logs.push(`🔹 Amorce ${getElementLabelFr(skillElem)} posée sur ${primedNames[0]} (enchaînement au prochain tour).`);
        } else if (isAll && primedNames.length > 1) {
          combat.logs.push(`🔹 Amorce ${getElementLabelFr(skillElem)} posée sur ${primedNames.length} cibles (${primedNames.join(", ")}).`);
        }
        playSFX(bonusTrigger ? "crit" : "hit");
        a.tension = 0;
        if (sk.kind === "phys" && !isAll && hitAny && firstTgt && firstTgt.hp > 0) {
          await tryTriggerCounter(a, firstTgt, "phys", false);
        }
      }
      await triggerBonusActionIfEligible(a, bonusTrigger);
    }
    renderCombat();
  }
}

async function performEnemyAI(e, actionIdx = 0, actionCount = 1) {
  if (tryMetalFlee(e)) return;
  const living = combat.allies.map((a, i) => ({ a, i })).filter(x => x.a.hp > 0);
  if (living.length === 0) return;

  const offSkills = e.skills.filter(s => (s.kind === "phys" || s.kind === "magic" || s.kind === "breath") && e.mp >= s.mp);
  let bonusTrigger = false;

  const isBossAi = Boolean(e.isZoneBoss || e.isWorldBoss);
  const isMiniAi = Boolean(e.isMiniboss);
  const skillChance = isBossAi ? 0.70 : (isMiniAi ? 0.55 : 0.35);
  const smartFocusChance = isBossAi ? 0.60 : (isMiniAi ? 0.45 : 0);

  if (offSkills.length > 0 && Math.random() < skillChance) {
    const remainingActions = Math.max(0, (Number(actionCount) || 1) - 1 - (Number(actionIdx) || 0));
    let candidateSkills = offSkills;
    if (remainingActions > 0 && offSkills.length > 1) {
      const minCheapestMp = Math.min(...offSkills.map(s => Math.max(0, Number(s.mp) || 0)));
      const reservedPool = offSkills.filter(s => (e.mp - (Number(s.mp) || 0)) >= minCheapestMp * remainingActions);
      if (reservedPool.length > 0) candidateSkills = reservedPool;
    }
    let sk = null;
    if (smartFocusChance > 0 && Math.random() < smartFocusChance) {
      const weakSkills = candidateSkills.filter(s => s.elem && living.some(x => x.a.weak === s.elem));
      if (weakSkills.length > 0) {
        weakSkills.sort((a, b) => (b.power || 1) - (a.power || 1));
        sk = weakSkills[0];
      } else {
        const sorted = [...candidateSkills].sort((a, b) => ((b.target === "all_enemies" ? 1.25 : 1) * (b.power || 1)) - ((a.target === "all_enemies" ? 1.25 : 1) * (a.power || 1)));
        sk = sorted[0];
      }
    }
    if (!sk) sk = candidateSkills[Math.floor(Math.random() * candidateSkills.length)];
    e.mp = Math.max(0, Math.min(Number(e.maxMp) || e.mp, (Number(e.mp) || 0) - (Number(sk.mp) || 0)));
    const isAll = sk.target === "all_enemies";
    const castCount = (sk.kind === "magic" && e.trait?.id === "double_cast" && Math.random() < 0.25) ? 2 : 1;
    for (let c = 0; c < castCount; c++) {
      const powerMult = c === 0 ? 1.0 : 0.60;
      const aliveNow = combat.allies.map((a, i) => ({ a, i })).filter(x => x.a.hp > 0);
      if (aliveNow.length === 0) break;
      let singleTarget = aliveNow[Math.floor(Math.random() * aliveNow.length)];
      if (!isAll && smartFocusChance > 0 && Math.random() < smartFocusChance) {
        const weakTargets = sk.elem ? aliveNow.filter(x => x.a.weak === sk.elem) : [];
        if (weakTargets.length > 0) {
          singleTarget = weakTargets[Math.floor(Math.random() * weakTargets.length)];
        } else {
          const sortedLow = [...aliveNow].sort((x, y) => (x.a.hp / Math.max(1, x.a.maxHp)) - (y.a.hp / Math.max(1, y.a.maxHp)));
          singleTarget = sortedLow[0];
        }
      }
      const targets = isAll ? aliveNow : [singleTarget];
      if (c === 0) {
        combat.logs.push(`💥 ${e.name} utilise ${sk.name} !`);
      } else {
        await sleep(240 / (state.combatSpeed || 1));
        combat.logs.push(`🔮 DOUBLE INCANTATION ! ${e.name} réincante ${sk.name} (60% puissance) !`);
      }
      const firstTgt = targets[0]?.a;
      if (firstTgt) {
        if (sk.kind === "phys" && !isAll && typeof animMeleeDash === "function") {
          await animMeleeDash(e.uid, firstTgt.uid);
        } else if (typeof animProjectile === "function") {
          await animProjectile(e.uid, firstTgt.uid, sk.elem || "fire", isAll);
        }
      }
      playSFX("hit");
      let hitAny = false;
      targets.forEach(({ a }) => {
        const res = calcDamage(e, a, sk.power * powerMult, sk.kind, sk.elem || "phys", 0, isAll);
        if (res.evaded) {
          if (typeof animHitEffect === "function") animHitEffect(a.uid, `ESQUIVE`, "#cbd5e1", false);
          return;
        }
        hitAny = true;
        applyDamageWithSecondWind(a, res.dmg);
        addTeamGauge(isAll ? 2 : 3);
        if (res.isWeak || res.isCrit) bonusTrigger = true;
        if (typeof animHitEffect === "function") {
          animHitEffect(a.uid, `-${res.dmg}`, "#f87171", res.isWeak || res.isCrit);
        }
      });
      if (sk.kind === "phys" && !isAll && hitAny && firstTgt && firstTgt.hp > 0) {
        await tryTriggerCounter(e, firstTgt, "phys", false);
      }
    }
  } else {
    const pick = living[Math.floor(Math.random() * living.length)];
    if (typeof animMeleeDash === "function") await animMeleeDash(e.uid, pick.a.uid);
    const res = calcDamage(e, pick.a, 1.0, "phys", "phys");
    if (res.evaded) {
      combat.logs.push(`💨 ${pick.a.name} esquive ${e.name} !`);
      if (typeof animHitEffect === "function") animHitEffect(pick.a.uid, `ESQUIVE`, "#cbd5e1", false);
    } else {
      applyDamageWithSecondWind(pick.a, res.dmg);
      addTeamGauge(3);
      if (res.isWeak || res.isCrit) {
        bonusTrigger = true;
        playSFX("crit");
      } else {
        playSFX("hit");
      }
      combat.logs.push(`💢 ${e.name} attaque ${pick.a.name} : -${res.dmg} PV`);
      renderCombat();
      if (typeof animHitEffect === "function") {
        animHitEffect(pick.a.uid, `-${res.dmg}`, "#f87171", res.isWeak || res.isCrit);
      }
      await tryTriggerCounter(e, pick.a, "phys", false);
    }
  }
  renderCombat();
  await triggerBonusActionIfEligible(e, bonusTrigger);
}

