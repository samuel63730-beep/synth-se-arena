/* ============================================================================
   12. TAB 3: SYNTHESIS SANCTUARY (DETAILED LV.1 STATS PREVIEW, CLEAR & SORT)
   ============================================================================ */
function escapeSynthHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

let synthHighlightedRecipeKey = null;

function getSynthRecipeKey(r) {
  return [r.p1, r.p2].sort().join("+") + "->" + r.result;
}

function getSynthRecipeByKey(recipeKey) {
  if (!recipeKey || !Array.isArray(SYNTHESIS_RECIPES)) return null;
  return SYNTHESIS_RECIPES.find(r => getSynthRecipeKey(r) === recipeKey) || null;
}

function isMonsterEligibleForRecipeParent(m, r, minLvReq = 10) {
  if (!m || !r || m.locked) return false;
  if (m.speciesId !== r.p1 && m.speciesId !== r.p2) return false;
  if ((m.level || 1) < Math.max(minLvReq, r.reqMinLevel || 0)) return false;
  if (r.reqEvoStage && (m.evoStage || 0) < r.reqEvoStage) return false;
  return true;
}

function getSpeciesEvoLineage(speciesId) {
  const sp = typeof MONSTER_DB !== "undefined" && MONSTER_DB ? MONSTER_DB[speciesId] : null;
  const fallback = sp ? sp.name : speciesId;
  const s0 = typeof getMonsterDisplayName === "function" ? getMonsterDisplayName(speciesId, 0, false) : fallback;
  const s1 = typeof getMonsterDisplayName === "function" ? getMonsterDisplayName(speciesId, 1, false) : fallback;
  const s2 = typeof getMonsterDisplayName === "function" ? getMonsterDisplayName(speciesId, 2, false) : fallback;
  return { s0, s1, s2 };
}

function collectUnlockedRecipeKeys() {
  const discovered = new Set();
  const hinted = new Set();
  const st = typeof state !== "undefined" && state ? state : null;
  if (!st) return { discovered, hinted, all: new Set() };

  const canonFromString = (raw) => {
    if (typeof raw !== "string") return null;
    const t = raw.trim();
    if (!t) return null;
    const m = t.match(/^([a-z0-9_]+)\s*\+\s*([a-z0-9_]+)\s*->\s*([a-z0-9_]+)$/i);
    if (m) return [m[1], m[2]].sort().join("+") + "->" + m[3];
    return t;
  };

  if (Array.isArray(st.discoveredRecipes)) {
    for (const k of st.discoveredRecipes) {
      const ck = canonFromString(k);
      if (ck) discovered.add(ck);
    }
  }

  const toArr = (src) => Array.isArray(src) ? src : (src && typeof src === "object" ? Object.values(src) : []);
  for (const rawEntry of [...toArr(st.recipeHints), ...toArr(st.fusionHints)]) {
    if (!rawEntry) continue;
    if (typeof rawEntry === "string") {
      const ck = canonFromString(rawEntry);
      if (ck) hinted.add(ck);
    } else if (typeof rawEntry === "object") {
      const recStr = typeof rawEntry.recipeKey === "string"
        ? rawEntry.recipeKey
        : (typeof rawEntry.recipe === "string" ? rawEntry.recipe : "");
      const ck = canonFromString(recStr);
      if (ck) hinted.add(ck);
    }
  }

  const all = new Set([...discovered, ...hinted]);
  return { discovered, hinted, all };
}

function evaluateRecipeFeasibility(r, minLvReq = 10) {
  const party = Array.isArray(state?.party) ? state.party : [];
  const reserve = Array.isArray(state?.reserve) ? state.reserve : [];
  const partyUids = new Set(party.map(m => m && m.uid));
  const allMons = [...party, ...reserve].filter(Boolean);
  const sealRank = { standard: 0, silver: 1, gold: 2 };
  const reqLv = Math.max(minLvReq, r.reqMinLevel || 0);
  const reqEvo = r.reqEvoStage || 0;
  const reqSealRank = r.reqSeal ? (sealRank[r.reqSeal] || 0) : 0;

  const mapOwned = (speciesId) => allMons
    .filter(m => m.speciesId === speciesId)
    .map(m => {
      const inParty = partyUids.has(m.uid);
      const lvOk = (m.level || 1) >= reqLv;
      const evoOk = !reqEvo || (m.evoStage || 0) >= reqEvo;
      const unlocked = !m.locked;
      return { mon: m, inParty, lvOk, evoOk, unlocked, ready: lvOk && evoOk && unlocked };
    })
    .sort((a, b) => (b.ready - a.ready) || ((b.mon.level || 0) - (a.mon.level || 0)) || ((b.mon.plus || 0) - (a.mon.plus || 0)));

  const p1Owned = mapOwned(r.p1);
  const p2Owned = mapOwned(r.p2);
  const p1Ready = p1Owned.filter(x => x.ready);
  const p2Ready = p2Owned.filter(x => x.ready);

  let bestPair = null;

  for (const a of p1Ready) {
    for (const b of p2Ready) {
      if (a.mon.uid === b.mon.uid) continue;
      if (!reqSealRank) {
        bestPair = [a, b];
        break;
      }
      const s1 = sealRank[a.mon.seal || "standard"] || 0;
      const s2 = sealRank[b.mon.seal || "standard"] || 0;
      const natural = computeLineageSeal(a.mon, b.mon);
      const metNaturally = (s1 >= reqSealRank && s2 >= reqSealRank) ||
        ((sealRank[natural.tier || "standard"] || 0) >= reqSealRank);
      if (metNaturally) {
        bestPair = [a, b];
        break;
      }
    }
    if (bestPair) break;
  }

  const craftable = Boolean(bestPair);
  let readyParentsCount = 0;
  if (bestPair) {
    readyParentsCount = 2;
  } else if (r.p1 === r.p2) {
    readyParentsCount = Math.min(2, p1Ready.length);
  } else {
    readyParentsCount = (p1Ready.length > 0 ? 1 : 0) + (p2Ready.length > 0 ? 1 : 0);
  }

  let missingReason = "";
  if (!craftable) {
    if (r.p1 === r.p2 && p1Owned.length < 2) {
      missingReason = `2 exemplaires de ${MONSTER_DB[r.p1]?.name || r.p1} requis (${p1Owned.length}/2 possédé).`;
    } else if (p1Owned.length === 0 || p2Owned.length === 0) {
      missingReason = "Un ou les deux parents manquent dans votre équipe/réserve.";
    } else if (p1Ready.length === 0 || p2Ready.length === 0 || (r.p1 === r.p2 && p1Ready.length < 2)) {
      const blockers = [...p1Owned, ...p2Owned].filter(x => !x.ready);
      if (blockers.some(x => !x.unlocked)) missingReason = "Un parent est verrouillé (🔒) dans l'Équipe.";
      else if (reqEvo && blockers.some(x => !x.evoOk)) missingReason = `Stade d'évolution S${reqEvo} requis sur les parents.`;
      else missingReason = `Niveau ${reqLv}+ requis sur les deux parents.`;
    } else if (reqSealRank > 0) {
      missingReason = r.reqSeal === "gold"
        ? "Sceau Doré requis (2× Évo II ou 2 parents Sceau Or)."
        : "Sceau Argenté requis (2× Évo I ou 2 parents Sceau Argent+).";
    }
  }

  return {
    craftable,
    pair: bestPair,
    p1Owned,
    p2Owned,
    p1Ready,
    p2Ready,
    readyParentsCount,
    reqLv,
    reqEvo,
    missingReason
  };
}

function getUnlockedGrimoireEntries() {
  if (!Array.isArray(SYNTHESIS_RECIPES)) return [];
  const { discovered, hinted, all } = collectUnlockedRecipeKeys();
  const rankWeight = { SS: 7, S: 6, A: 5, B: 4, C: 3, D: 2, E: 1, F: 0 };
  const entries = [];
  for (const r of SYNTHESIS_RECIPES) {
    if (!r || !MONSTER_DB[r.p1] || !MONSTER_DB[r.p2] || !MONSTER_DB[r.result]) continue;
    const key = getSynthRecipeKey(r);
    const revKey = `${r.p2}+${r.p1}->${r.result}`;
    const altKey = `${r.p1}+${r.p2}->${r.result}`;
    const isDiscovered = discovered.has(key) || discovered.has(revKey) || discovered.has(altKey);
    const isHint = hinted.has(key) || hinted.has(revKey) || hinted.has(altKey);
    if (!isDiscovered && !isHint && !all.has(key)) continue;
    const evalInfo = evaluateRecipeFeasibility(r, 10);
    entries.push({ r, key, isDiscovered, isHint, ...evalInfo });
  }
  entries.sort((a, b) => {
    if (a.craftable !== b.craftable) return a.craftable ? -1 : 1;
    if (a.readyParentsCount !== b.readyParentsCount) return b.readyParentsCount - a.readyParentsCount;
    const ra = rankWeight[MONSTER_DB[a.r.result]?.rank || "F"] || 0;
    const rb = rankWeight[MONSTER_DB[b.r.result]?.rank || "F"] || 0;
    if (ra !== rb) return rb - ra;
    return (MONSTER_DB[a.r.result]?.name || "").localeCompare(MONSTER_DB[b.r.result]?.name || "", "fr");
  });
  return entries;
}
window.getUnlockedGrimoireEntries = getUnlockedGrimoireEntries;

function isRecipeUnlockedInGrimoire(recipeKey) {
  if (!recipeKey) return false;
  const { all } = collectUnlockedRecipeKeys();
  if (all.has(recipeKey)) return true;
  const rec = getSynthRecipeByKey(recipeKey);
  if (!rec) return false;
  return all.has(getSynthRecipeKey(rec));
}

function openGrimoireRecipeDetail(recipeKey, opts = {}) {
  const r = getSynthRecipeByKey(recipeKey);
  if (!r || !MONSTER_DB[r.p1] || !MONSTER_DB[r.p2] || !MONSTER_DB[r.result]) {
    showToast("Recette introuvable.");
    return;
  }
  const sp1 = MONSTER_DB[r.p1];
  const sp2 = MONSTER_DB[r.p2];
  const res = MONSTER_DB[r.result];
  const lin1 = getSpeciesEvoLineage(r.p1);
  const lin2 = getSpeciesEvoLineage(r.p2);
  const linRes = getSpeciesEvoLineage(r.result);
  const evalInfo = evaluateRecipeFeasibility(r, 10);
  const safeKey = escapeSynthHtml(getSynthRecipeKey(r));
  const source = opts && opts.source ? opts.source : "synthesis";
  const onSynthTab = typeof currentTab !== "undefined" && currentTab === "synthesis";

  const renderParentCard = (slotTitle, spId, sp, lin, ownedList, chosenSlot) => {
    const highlightMon = chosenSlot || ownedList.find(x => x.ready) || ownedList[0] || null;
    const isReady = Boolean(chosenSlot || (highlightMon && highlightMon.ready));
    const displayMon = highlightMon ? highlightMon.mon : null;
    const evoStage = displayMon ? (displayMon.evoStage || 0) : 0;
    const isShiny = Boolean(displayMon && displayMon.shiny);
    const borderCls = isReady
      ? "border-emerald-400/90 bg-emerald-950/30 shadow-[0_0_12px_rgba(16,185,129,0.22)]"
      : highlightMon
        ? "border-amber-400/70 bg-amber-950/20"
        : "border-slate-700/80 bg-slate-900/75";

    let statusHtml = `<div class="mt-1.5 text-[10px] font-bold text-slate-400 bg-slate-950/70 border border-slate-700/70 rounded-lg px-2 py-1">❌ Non possédé</div>`;
    if (isReady && displayMon) {
      const monName = getMonsterDisplayName(displayMon.speciesId, evoStage, false);
      const loc = (chosenSlot ? chosenSlot.inParty : highlightMon.inParty) ? "Équipe" : "Réserve";
      statusHtml = `
        <div class="mt-1.5 text-[10px] font-black text-emerald-200 bg-emerald-950/80 border border-emerald-400/70 rounded-lg px-2 py-1 leading-snug">
          ✅ Prêt : ${escapeSynthHtml(monName)}
          <div class="text-[9.5px] font-semibold text-emerald-300/90">N.${displayMon.level || 1} · S${evoStage}${displayMon.plus > 0 ? ` · +${displayMon.plus}` : ""} · ${loc}</div>
        </div>
      `;
    } else if (highlightMon && displayMon) {
      const monName = getMonsterDisplayName(displayMon.speciesId, evoStage, false);
      const loc = highlightMon.inParty ? "Équipe" : "Réserve";
      const why = !highlightMon.unlocked
        ? "🔒 Verrouillé"
        : (!highlightMon.evoOk ? `Stade S${evalInfo.reqEvo} requis` : `N.${displayMon.level || 1}/${evalInfo.reqLv} requis`);
      statusHtml = `
        <div class="mt-1.5 text-[10px] font-bold text-amber-200 bg-amber-950/60 border border-amber-400/60 rounded-lg px-2 py-1 leading-snug">
          ⏳ ${escapeSynthHtml(monName)} (${loc})
          <div class="text-[9.5px] text-amber-300/90">${why}</div>
        </div>
      `;
    }

    return `
      <div class="rounded-xl border-2 ${borderCls} p-2 flex flex-col items-center text-center min-w-0">
        <div class="flex items-center justify-between w-full mb-1 gap-1">
          <span class="text-[9px] font-black uppercase tracking-wider text-slate-300">${slotTitle}</span>
          <span class="font-stat text-[9.5px] px-1.5 py-0.5 rounded font-extrabold rank-${sp.rank}">${sp.rank}</span>
        </div>
        <div class="tcg-sprite-well w-full py-1.5 flex items-center justify-center relative">
          ${isShiny ? `<span class="absolute top-0.5 right-1 text-[10px]">✨</span>` : ""}
          ${renderMonsterSVG(spId, 44, false, isShiny, evoStage)}
        </div>
        <div class="text-[11px] font-black text-white mt-1 leading-tight truncate w-full">${escapeSynthHtml(sp.name)}</div>
        <div class="text-[9.5px] text-slate-300/90 mt-1 bg-slate-950/65 border border-slate-800 rounded-md px-1.5 py-1 w-full leading-tight">
          <span class="text-slate-400 font-bold">S0:</span> ${escapeSynthHtml(lin.s0)}<br/>
          <span class="text-sky-300 font-bold">S1:</span> ${escapeSynthHtml(lin.s1)}<br/>
          <span class="text-amber-300 font-bold">S2:</span> ${escapeSynthHtml(lin.s2)}
        </div>
        ${statusHtml}
      </div>
    `;
  };

  const p1Chosen = evalInfo.pair ? evalInfo.pair[0] : null;
  const p2Chosen = evalInfo.pair ? evalInfo.pair[1] : null;
  const reqBadges = typeof formatRecipeReqBadges === "function" ? formatRecipeReqBadges(r) : "";

  const statusBannerHtml = evalInfo.craftable
    ? `<div class="p-2.5 rounded-xl bg-emerald-950/60 border border-emerald-400/80 text-center mb-3">
         <div class="text-xs font-black text-emerald-200">✅ SYNTHÈSE FAISABLE AVEC VOS MONSTRES</div>
         <div class="text-[10px] text-emerald-100/90 mt-0.5">Les 2 parents prêts sont mis en évidence ci-dessus.</div>
       </div>`
    : `<div class="p-2.5 rounded-xl bg-slate-900/90 border border-amber-500/50 text-center mb-3">
         <div class="text-xs font-black text-amber-200">⏳ NON FAISABLE POUR L'INSTANT (${evalInfo.readyParentsCount}/2 prêt)</div>
         <div class="text-[10px] text-slate-300 mt-0.5">${escapeSynthHtml(evalInfo.missingReason)}</div>
       </div>`;

  let actionsHtml = "";
  if (source === "synthesis" || onSynthTab) {
    const closePauseCmd = source === "pause" ? "if(typeof PauseMenu!=='undefined'&&PauseMenu.close)PauseMenu.close();" : "";
    if (evalInfo.craftable) {
      actionsHtml = `
        <div class="flex flex-col gap-2">
          <button type="button" onclick="closeModal(); ${closePauseCmd} prefillSynthRecipe('${safeKey}');" class="rpg-btn rpg-btn-gold w-full min-h-[44px] text-xs font-black">
            🧬 Pré-remplir les 2 parents dans l'Autel
          </button>
          <button type="button" onclick="closeModal(); ${closePauseCmd} focusSynthRecipeParents('${safeKey}');" class="rpg-btn w-full min-h-[40px] text-[11px] font-bold">
            ✨ Mettre en avant dans la liste
          </button>
        </div>
      `;
    } else if (evalInfo.readyParentsCount > 0) {
      actionsHtml = `
        <button type="button" onclick="closeModal(); ${closePauseCmd} focusSynthRecipeParents('${safeKey}');" class="rpg-btn w-full min-h-[42px] text-xs font-bold mb-2">
          ✨ Mettre en avant les parents possédés
        </button>
      `;
    }
  } else {
    actionsHtml = `
      <div class="mb-2 px-3 py-2 rounded-xl bg-purple-500/15 border border-purple-400/45 text-[11px] text-purple-100 text-center font-semibold">
        🔮 Rendez-vous au Sanctuaire du Village pour pré-remplir et lancer cette synthèse.
      </div>
    `;
  }

  playSFX("click");
  openModal(`
    <div class="text-left">
      <div class="flex items-center gap-3 pb-2.5 mb-2.5 border-b border-slate-700/80">
        <div class="w-14 h-14 rounded-xl bg-slate-900 border-2 border-[#f5b942]/80 flex items-center justify-center shrink-0 relative">
          ${renderMonsterSVG(r.result, 44, false, false, 0)}
          <span class="font-stat absolute -top-1.5 -right-1.5 text-[9.5px] px-1.5 py-0.5 rounded font-black rank-${res.rank}">${res.rank}</span>
        </div>
        <div class="min-w-0 flex-1">
          <div class="text-[10px] font-black uppercase tracking-wider text-amber-300">📖 Fiche Synthèse Débloquée</div>
          <div class="text-sm font-black text-white truncate">${escapeSynthHtml(res.name)}</div>
          <div class="text-[10px] text-slate-300 leading-tight mt-0.5">
            ${escapeSynthHtml(linRes.s0)} → ${escapeSynthHtml(linRes.s1)} → ${escapeSynthHtml(linRes.s2)}
          </div>
          ${reqBadges ? `<div class="mt-1">${reqBadges}</div>` : ""}
        </div>
      </div>

      <div class="grid grid-cols-2 gap-2 mb-3">
        ${renderParentCard("Parent 1", r.p1, sp1, lin1, evalInfo.p1Owned, p1Chosen)}
        ${renderParentCard("Parent 2", r.p2, sp2, lin2, evalInfo.p2Owned, p2Chosen)}
      </div>

      ${statusBannerHtml}
      ${actionsHtml}

      <button type="button" onclick="closeModal();" class="rpg-btn w-full min-h-[42px] text-xs font-bold mt-2">Fermer</button>
    </div>
  `, true);
}
window.openGrimoireRecipeDetail = openGrimoireRecipeDetail;

function focusSynthRecipeParents(recipeKey) {
  const recipe = getSynthRecipeByKey(recipeKey);
  if (!recipe) {
    showToast("Recette introuvable.");
    return;
  }
  if (!isRecipeUnlockedInGrimoire(recipeKey)) {
    showToast("🔒 Débloquez d'abord cette recette dans le Grimoire.");
    return;
  }
  synthHighlightedRecipeKey = getSynthRecipeKey(recipe);
  showGrimoire = false;
  playSFX("click");
  renderCurrentTab();
  if (typeof requestAnimationFrame === "function") {
    requestAnimationFrame(() => {
      const target = document.getElementById("synth-eligible-panel");
      if (target && typeof target.scrollIntoView === "function") {
        target.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });
  }
}

function clearSynthRecipeHighlight() {
  synthHighlightedRecipeKey = null;
  playSFX("click");
  renderCurrentTab();
}

function clearSynthParents() {
  synthParentA = null;
  synthParentB = null;
  synthChosenResult = null;
  synthChosenTrees = [];
  synthUsePrismEssence = false;
  synthHighlightedRecipeKey = null;
  playSFX("click");
  renderCurrentTab();
}

const SYNTH_RANK_CAP_MULTIPLIERS = {
  F: 1.50,
  E: 1.55,
  D: 1.60,
  C: 1.65,
  B: 1.70,
  A: 1.75,
  S: 1.80,
  SS: 1.85
};

const SYNTH_BIRTH_PC_CAP = 260;

function computeSynthesisNewPlus(pA, pB, sealInfo) {
  const plusCap = (typeof MAX_MONSTER_PLUS === "number") ? MAX_MONSTER_PLUS : 50;
  const basePlus = Math.max(Number(pA?.plus) || 0, Number(pB?.plus) || 0);
  const lvGain = Math.max(1, Math.floor(((Number(pA?.level) || 1) + (Number(pB?.level) || 1)) / 16));
  return Math.min(plusCap, basePlus + lvGain + (Number(sealInfo?.genBonus) || 0));
}

function computeInheritedBaseStats(pA, pB, childSp, sealInfo, transferRatio) {
  const stA = computeStats(pA);
  const stB = computeStats(pB);
  const sealMult = sealInfo?.statMult || 1;
  const baseCapMult = SYNTH_RANK_CAP_MULTIPLIERS[childSp?.rank] || 1.65;
  const sealCapBonus = sealInfo?.tier === "gold" ? 0.08 : (sealInfo?.tier === "silver" ? 0.04 : 0);
  const rankCapMult = baseCapMult + sealCapBonus;
  const isChildMetal = Boolean(childSp?.trait?.id === "metal_body");

  const statMap = [
    ["hp", "maxHp"],
    ["mp", "maxMp"],
    ["atk", "atk"],
    ["def", "def"],
    ["agi", "agi"]
  ];

  const inheritedBase = {};
  for (const [statKey, parentStatKey] of statMap) {
    const spBase = Number(childSp?.base?.[statKey]) || 0;
    if (isChildMetal && statKey === "hp") {
      inheritedBase[statKey] = spBase;
      continue;
    }
    const maxInheritedStat = Math.max(spBase + 4, Math.round(spBase * rankCapMult));
    const rawInherited = Math.floor((((Number(stA[parentStatKey]) || 0) + (Number(stB[parentStatKey]) || 0)) / 2) * transferRatio * sealMult);
    inheritedBase[statKey] = Math.min(maxInheritedStat, Math.max(spBase, rawInherited));
  }
  return inheritedBase;
}

function computeSynthesisSkillInheritance(pA, pB, chosenTrees) {
  const evoA = pA?.evoStage || 0;
  const evoB = pB?.evoStage || 0;
  const evoCfgMap = (typeof EVO_CONFIG !== "undefined" && EVO_CONFIG) ? EVO_CONFIG : {};
  const cfgA = evoCfgMap[evoA] || evoCfgMap[0] || {};
  const cfgB = evoCfgMap[evoB] || evoCfgMap[0] || {};
  const inheritBonusA = Math.min(cfgA.synthInheritBonusCap || 0.08, evoA * (cfgA.synthInheritBonusPerStage || 0.04));
  const inheritBonusB = Math.min(cfgB.synthInheritBonusCap || 0.08, evoB * (cfgB.synthInheritBonusPerStage || 0.04));

  const effMapA = new Map();
  const effMapB = new Map();
  let totalEffParentPts = 0;

  (pA.trees || []).forEach(t => {
    const eff = (t.pts || 0) * (1 + inheritBonusA);
    effMapA.set(t.id, (effMapA.get(t.id) || 0) + eff);
    totalEffParentPts += eff;
  });
  (pB.trees || []).forEach(t => {
    const eff = (t.pts || 0) * (1 + inheritBonusB);
    effMapB.set(t.id, (effMapB.get(t.id) || 0) + eff);
    totalEffParentPts += eff;
  });

  const trees = chosenTrees.map(tid => {
    const effA = effMapA.get(tid) || 0;
    const effB = effMapB.get(tid) || 0;
    const pts = Math.min(getTreeMaxPts(tid), Math.floor((effA + effB) * 0.5));
    return { id: tid, pts };
  });

  const usedInChosenTrees = trees.reduce((sum, t) => sum + t.pts, 0);
  const cappedTotalBirthPC = Math.min(SYNTH_BIRTH_PC_CAP, Math.floor(totalEffParentPts * 0.5));
  const inheritedFreePC = Math.max(0, cappedTotalBirthPC - usedInChosenTrees);

  return { trees, inheritedFreePC, effMapA, effMapB };
}

function computeChildPreviewStats(pA, pB, childSpeciesId, sealInfo, chosenTrees) {
  const childSp = MONSTER_DB[childSpeciesId];
  if (!childSp) return { maxHp: 0, maxMp: 0, atk: 0, def: 0, agi: 0 };
  const transferRatio = getTalentValue("synth_transfer") / 100;
  const inheritedBase = computeInheritedBaseStats(pA, pB, childSp, sealInfo, transferRatio);
  const newPlus = computeSynthesisNewPlus(pA, pB, sealInfo);
  const { trees: treesPreview } = computeSynthesisSkillInheritance(pA, pB, chosenTrees);

  const dummyChild = {
    speciesId: childSpeciesId,
    level: 1,
    plus: newPlus,
    evoStage: 0,
    baseStats: inheritedBase,
    trees: treesPreview,
    shiny: false,
    seal: sealInfo.tier,
    equipment: null
  };
  return computeStats(dummyChild);
}

function getSynthesisPedagogicalAdvice(pA, pB) {
  if (!pA || !pB) return "";
  const sealRank = { standard: 0, silver: 1, gold: 2 };
  const lineageSeal = computeLineageSeal(pA, pB);
  const lineageSealRank = sealRank[lineageSeal?.tier || "standard"] || 0;
  const matching = SYNTHESIS_RECIPES.filter(r =>
    (r.p1 === pA.speciesId && r.p2 === pB.speciesId) ||
    (r.p1 === pB.speciesId && r.p2 === pA.speciesId)
  );

  const tips = [];
  for (const r of matching) {
    const targetName = escapeSynthHtml(MONSTER_DB[r.result]?.name || r.result);
    const missing = [];
    if (r.reqEvoStage && ((pA.evoStage || 0) < r.reqEvoStage || (pB.evoStage || 0) < r.reqEvoStage)) {
      const reqStr = r.reqEvoStage === 2 ? "Évo II (Niv. 35-45 + Joyaux)" : "Évo I (Niv. 22-28)";
      missing.push(`Évolution ${reqStr} sur les 2 parents`);
    }
    if (r.reqMinLevel && ((pA.level || 1) < r.reqMinLevel || (pB.level || 1) < r.reqMinLevel)) {
      missing.push(`Niveau ${r.reqMinLevel}+ requis sur les 2 parents`);
    }
    if (r.reqSeal) {
      const reqS = sealRank[r.reqSeal] || 0;
      const parentsHaveSeal = (sealRank[pA.seal || "standard"] || 0) >= reqS && (sealRank[pB.seal || "standard"] || 0) >= reqS;
      const lineageHasSeal = (lineageSealRank >= reqS);
      if (!parentsHaveSeal && !lineageHasSeal) {
        missing.push(r.reqSeal === "gold" ? "Sceau d'Or (2 parents Évo II ou 2 parents Or)" : "Sceau d'Argent+ (2 parents Évo I+ ou 2 parents Argent+)");
      }
    }
    if (missing.length > 0) {
      tips.push(`<span class="text-fuchsia-300 font-black">RECETTE SPÉCIALE</span> · <b>${targetName}</b> : il manque <span class="text-amber-200 font-bold">${escapeSynthHtml(missing.join(" • "))}</span>.`);
    } else {
      tips.push(`✨ <span class="text-fuchsia-300 font-black">RECETTE SPÉCIALE</span> : <b>${targetName}</b> est disponible ci-dessous !`);
    }
  }

  if (tips.length === 0) {
    const mA = MONSTER_DB[pA.speciesId];
    const mB = MONSTER_DB[pB.speciesId];
    if (!mA || !mB) return "";
    const maxIdx = Math.min(RANK_ORDER.indexOf("A"), Math.max(RANK_ORDER.indexOf(mA.rank), RANK_ORDER.indexOf(mB.rank)));
    const targetRank = RANK_ORDER[Math.max(0, maxIdx)];
    tips.push(`💡 <span class="text-cyan-300 font-black">SYNTHÈSE GÉNÉRIQUE</span> : résultat au <b>Rang ${escapeSynthHtml(targetRank)}</b> (rang du meilleur parent, hors géants 2 cases). Montez de rang via <b>dressage</b> ou <b>Recettes Spéciales</b>.`);
  }

  if (tips.length === 0) return "";
  return `
    <div class="mb-3 p-2.5 rounded-xl bg-sky-950/65 border border-sky-400/50 text-[11px] text-sky-100 space-y-1">
      <div class="font-extrabold text-sky-300">🧭 Guide du Sanctuaire</div>
      ${tips.map(t => `<div>${t}</div>`).join("")}
    </div>
  `;
}

function prefillSynthRecipe(recipeKey) {
  const recipe = Array.isArray(SYNTHESIS_RECIPES)
    ? SYNTHESIS_RECIPES.find(r => [r.p1, r.p2].sort().join("+") + "->" + r.result === recipeKey)
    : null;
  if (!recipe) {
    showToast("Recette introuvable.");
    return;
  }
  const candidatesA = [...(state.party || []), ...(state.reserve || [])].filter(m =>
    m && !m.locked && m.speciesId === recipe.p1 && (m.level || 1) >= Math.max(10, recipe.reqMinLevel || 0) &&
    (!recipe.reqEvoStage || (m.evoStage || 0) >= recipe.reqEvoStage)
  );
  const candidatesB = [...(state.party || []), ...(state.reserve || [])].filter(m =>
    m && !m.locked && m.speciesId === recipe.p2 && (m.level || 1) >= Math.max(10, recipe.reqMinLevel || 0) &&
    (!recipe.reqEvoStage || (m.evoStage || 0) >= recipe.reqEvoStage)
  );
  const allPairs = candidatesA.flatMap(a => candidatesB.filter(b => b.uid !== a.uid).map(b => [a, b]));
  if (allPairs.length === 0) {
    showToast("Aucun duo de parents déverrouillés ne satisfait les prérequis.");
    return;
  }
  const sealRank = { standard: 0, silver: 1, gold: 2 };
  const reqRank = sealRank[recipe.reqSeal || "standard"] || 0;
  let chosenPair = null;
  if (reqRank > 0) {
    for (const [a, b] of allPairs) {
      const aRank = sealRank[a.seal || "standard"] || 0;
      const bRank = sealRank[b.seal || "standard"] || 0;
      const natural = computeLineageSeal(a, b);
      const alreadyMet = (aRank >= reqRank && bRank >= reqRank) ||
        ((sealRank[natural.tier] || 0) >= reqRank);
      if (alreadyMet) {
        chosenPair = [a, b];
        break;
      }
    }
    if (!chosenPair) {
      showToast("Aucun duo ne possède encore le sceau requis pour cette recette.");
      return;
    }
  } else {
    chosenPair = allPairs[0];
  }
  synthUsePrismEssence = false;
  synthParentA = chosenPair[0].uid;
  synthParentB = chosenPair[1].uid;
  synthChosenResult = recipe.result;
  synthChosenTrees = [];
  synthHighlightedRecipeKey = null;
  showGrimoire = false;
  playSFX("click");
  renderCurrentTab();
}

function renderSynthesis(el) {
  const allMons = [...state.party, ...state.reserve];
  const minLvReq = 10;
  const transferPct = getTalentValue("synth_transfer");
  if (synthHighlightedRecipeKey && (!isRecipeUnlockedInGrimoire(synthHighlightedRecipeKey) || !getSynthRecipeByKey(synthHighlightedRecipeKey))) {
    synthHighlightedRecipeKey = null;
  }
  const highlightedRecipe = synthHighlightedRecipeKey ? getSynthRecipeByKey(synthHighlightedRecipeKey) : null;

  const baseEligible = sortMonstersList(
    allMons.filter(m => m.level >= minLvReq && (synthRankFilter === "ALL" || MONSTER_DB[m.speciesId]?.rank === synthRankFilter)),
    synthSortBy
  );

  const highlightedParentRoleByUid = new Map();
  let eligible = baseEligible;
  if (highlightedRecipe) {
    const p1Matches = [];
    const p2Matches = [];
    const rest = [];
    for (const m of baseEligible) {
      if (isMonsterEligibleForRecipeParent(m, highlightedRecipe, minLvReq)) {
        if (m.speciesId === highlightedRecipe.p1) {
          p1Matches.push(m);
        } else if (m.speciesId === highlightedRecipe.p2) {
          p2Matches.push(m);
        } else {
          rest.push(m);
        }
      } else {
        rest.push(m);
      }
    }
    const promoted = [];
    if (p1Matches.length > 0) {
      promoted.push(p1Matches[0]);
      highlightedParentRoleByUid.set(p1Matches[0].uid, "PARENT 1");
    }
    if (p2Matches.length > 0) {
      const secondP2 = p2Matches.find(m => !promoted.some(x => x.uid === m.uid));
      if (secondP2) {
        promoted.push(secondP2);
        highlightedParentRoleByUid.set(secondP2.uid, "PARENT 2");
      }
    }
    for (const m of p1Matches) {
      if (!promoted.some(x => x.uid === m.uid)) {
        promoted.push(m);
        highlightedParentRoleByUid.set(m.uid, "PARENT 1");
      }
    }
    for (const m of p2Matches) {
      if (!promoted.some(x => x.uid === m.uid)) {
        promoted.push(m);
        highlightedParentRoleByUid.set(m.uid, "PARENT 2");
      }
    }
    eligible = [...promoted, ...rest];
  }
  const prismCount = state.relics?.prism_essence || 0;
  if (prismCount <= 0) synthUsePrismEssence = false;

  if (synthParentA && !allMons.some(m => m.uid === synthParentA && !m.locked)) synthParentA = null;
  if (synthParentB && !allMons.some(m => m.uid === synthParentB && !m.locked)) synthParentB = null;

  const pA = synthParentA ? findMonsterByUid(synthParentA) : null;
  const pB = synthParentB ? findMonsterByUid(synthParentB) : null;

  let previewHtml = "";
  let currentSealTier = "idle";
  let chosenSp = null;

  if (pA && pB && pA.uid !== pB.uid) {
    const hadShinyParent = Boolean(pA.shiny || pB.shiny);
    const canUsePrismEssence = hadShinyParent && prismCount > 0;
    if (!canUsePrismEssence && synthUsePrismEssence) synthUsePrismEssence = false;
    const effectiveUsePrism = Boolean(synthUsePrismEssence && canUsePrismEssence);

    const results = getSynthesisResults(pA, pB).filter(rid => Boolean(MONSTER_DB[rid]));
    if (!synthChosenResult || !results.includes(synthChosenResult)) {
      synthChosenResult = results[0] || null;
      synthChosenTrees = [];
    }

    const childSp = synthChosenResult ? MONSTER_DB[synthChosenResult] : null;
    chosenSp = childSp;
    if (childSp) {
    const sealInfo = computeLineageSeal(pA, pB);
    currentSealTier = sealInfo.tier;
    const newPlus = computeSynthesisNewPlus(pA, pB, sealInfo);

    const allCandidateIds = new Set();
    if (childSp.nativeTree && typeof SKILL_TREES !== "undefined" && SKILL_TREES[childSp.nativeTree]) {
      allCandidateIds.add(childSp.nativeTree);
    }
    (pA.trees || []).forEach(t => { if (t?.id && typeof SKILL_TREES !== "undefined" && SKILL_TREES[t.id]) allCandidateIds.add(t.id); });
    (pB.trees || []).forEach(t => { if (t?.id && typeof SKILL_TREES !== "undefined" && SKILL_TREES[t.id]) allCandidateIds.add(t.id); });

    const { effMapA, effMapB } = computeSynthesisSkillInheritance(pA, pB, []);
    const poolArr = Array.from(allCandidateIds).map(id => {
      const effA = effMapA.get(id) || 0;
      const effB = effMapB.get(id) || 0;
      const pts = Math.min(getTreeMaxPts(id), Math.floor((effA + effB) * 0.5));
      return { id, pts };
    });

    synthChosenTrees = (Array.isArray(synthChosenTrees) ? synthChosenTrees : []).filter(id => allCandidateIds.has(id));
    if (synthChosenTrees.length === 0) {
      const orderedIds = [];
      if (childSp.nativeTree && allCandidateIds.has(childSp.nativeTree)) {
        orderedIds.push(childSp.nativeTree);
      }
      for (const item of poolArr) {
        if (!orderedIds.includes(item.id)) orderedIds.push(item.id);
        if (orderedIds.length >= 3) break;
      }
      synthChosenTrees = orderedIds;
    }

    const plusBirthPC = typeof getPlusBirthBonusPC === "function" ? getPlusBirthBonusPC(newPlus) : 0;
    const plusStatPct = Math.round(((typeof getPlusStatMultiplier === "function" ? getPlusStatMultiplier(newPlus) : 1) - 1) * 1000) / 10;
    const plusXpPct = Math.round(((typeof getPlusXpMultiplier === "function" ? getPlusXpMultiplier(newPlus) : 1) - 1) * 1000) / 10;
    const { inheritedFreePC } = computeSynthesisSkillInheritance(pA, pB, synthChosenTrees);
    const totalBirthFreePC = inheritedFreePC + plusBirthPC;
    const previewStats = computeChildPreviewStats(pA, pB, synthChosenResult, sealInfo, synthChosenTrees);

    const sealStripHtml = `
      <div class="synth-seal-strip" aria-label="Paliers de Sceaux">
        <div class="synth-seal-pill ${sealInfo.tier === "standard" ? "is-std" : ""}">
          <span class="text-[10px] font-black leading-tight">⚪ Standard</span>
          <span class="text-[9px] opacity-80 leading-tight mt-0.5">Base</span>
        </div>
        <div class="synth-seal-pill ${sealInfo.tier === "silver" ? "is-silver" : ""}">
          <span class="text-[10px] font-black leading-tight">🥈 Argent</span>
          <span class="text-[9px] opacity-80 leading-tight mt-0.5">2× Évo I</span>
        </div>
        <div class="synth-seal-pill ${sealInfo.tier === "gold" ? "is-gold" : ""}">
          <span class="text-[10px] font-black leading-tight">👑 Or</span>
          <span class="text-[9px] opacity-80 leading-tight mt-0.5">2× Évo II</span>
        </div>
      </div>
    `;
    const sealDetailHtml = sealInfo.tier === "gold"
      ? `<div class="p-2 rounded-xl bg-amber-950/60 border border-amber-400 mb-2.5 text-center">
           <div class="text-xs font-black text-seal-gold">👑 SCEAU ACTIF : ${sealInfo.label.toUpperCase()}</div>
           <div class="text-[10.5px] font-bold text-seal-gold">${sealInfo.mention}</div>
         </div>`
      : sealInfo.tier === "silver"
        ? `<div class="p-2 rounded-xl bg-slate-800/80 border border-slate-300 mb-2.5 text-center">
             <div class="text-xs font-black text-seal-silver">🥈 SCEAU ACTIF : LIGNÉE ARGENTÉE</div>
             <div class="text-[10.5px] font-bold text-seal-silver">${sealInfo.mention}</div>
           </div>`
        : "";
    const sealBanner = sealStripHtml + sealDetailHtml;

    const prismToggleHtml = canUsePrismEssence
      ? `<button type="button" onclick="synthUsePrismEssence = !synthUsePrismEssence; playSFX('click'); renderCurrentTab();" class="w-full min-w-0 min-h-[44px] px-3 py-2 rounded-xl border-2 text-xs mb-2.5 flex flex-wrap items-center justify-between gap-1.5 transition-colors ${effectiveUsePrism ? "border-fuchsia-400 bg-fuchsia-950/65 text-amber-100 font-black shadow-[0_0_12px_rgba(232,121,249,0.28)]" : "border-slate-600 bg-[#131924] text-slate-200 font-bold"}">
           <span>${effectiveUsePrism ? "☑" : "☐"} 🌟 Essence Prismatique <span class="font-normal text-[11px] opacity-85">(garantit transmission Shiny ✨)</span></span>
           <span class="text-[10px] px-2 py-0.5 rounded-full bg-fuchsia-950/80 border border-fuchsia-400/50 text-fuchsia-200 font-black">Stock : ${prismCount}</span>
         </button>`
      : (prismCount > 0
        ? `<div class="w-full px-3 py-2 rounded-xl border border-slate-700/80 bg-slate-900/65 text-[10.5px] text-slate-400 mb-2.5 flex flex-wrap items-center justify-between gap-1">
             <span>🌟 Essence Prismatique — nécessite au moins un parent Shiny ✨</span>
             <span class="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 border border-slate-600 text-slate-300 font-bold">Stock : ${prismCount}</span>
           </div>`
        : "");

    const adviceHtml = getSynthesisPedagogicalAdvice(pA, pB);
    const selectedIsSpecialRecipe = SYNTHESIS_RECIPES.some(r =>
      r.result === synthChosenResult &&
      ((r.p1 === pA.speciesId && r.p2 === pB.speciesId) || (r.p1 === pB.speciesId && r.p2 === pA.speciesId))
    );
    const synthesisTypeBadge = selectedIsSpecialRecipe
      ? `<div class="mb-2 rounded-lg border border-fuchsia-400/50 bg-fuchsia-950/30 px-2 py-1.5 text-[10px] font-black text-fuchsia-200">✦ RECETTE SPÉCIALE — combinaison précise</div>`
      : `<div class="mb-2 rounded-lg border border-cyan-400/40 bg-cyan-950/25 px-2 py-1.5 text-[10px] font-black text-cyan-200">⚗️ SYNTHÈSE GÉNÉRIQUE — rang du meilleur parent (max A, hors géants 2 cases)</div>`;

    const ownedSpeciesSet = typeof getValidOwnedSpeciesSet === "function" ? getValidOwnedSpeciesSet() : new Set();
    const chosenAlreadyOwned = ownedSpeciesSet.has(synthChosenResult);
    const chosenObt = typeof getSpeciesObtainability === "function"
      ? getSpeciesObtainability(synthChosenResult)
      : { wild: false, biomes: [], shortLabel: "Synthèse uniq.", fullLabel: "Synthèse uniquement" };

    const resultChoices = results.map(rid => {
      const rsp = MONSTER_DB[rid];
      if (!rsp) return "";
      const active = rid === synthChosenResult;
      const resEl = (typeof ELEMENTS !== "undefined" && rsp.resist) ? ELEMENTS[rsp.resist] : null;
      const alreadyOwned = ownedSpeciesSet.has(rid);
      const obt = typeof getSpeciesObtainability === "function"
        ? getSpeciesObtainability(rid)
        : { wild: false, biomes: [], shortLabel: "Synthèse uniq.", fullLabel: "Synthèse uniquement" };
      const ownedBadge = alreadyOwned
        ? `<span class="text-[9px] px-1.5 py-0.5 rounded-full bg-emerald-950/85 border border-emerald-500/55 text-emerald-300 font-bold leading-none">✓ Déjà eu</span>`
        : `<span class="text-[9px] px-1.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/80 text-amber-200 font-black leading-none">✨ Nouveau</span>`;
      const sourceBadge = obt.wild
        ? `<span class="text-[9px] px-1.5 py-0.5 rounded bg-sky-950/85 border border-sky-400/55 text-sky-200 font-bold leading-tight max-w-full truncate" title="Aventure : ${escapeSynthHtml(obt.fullLabel)}">🗺️ ${escapeSynthHtml(obt.shortLabel)}</span>`
        : `<span class="text-[9px] px-1.5 py-0.5 rounded bg-fuchsia-950/80 border border-fuchsia-400/60 text-fuchsia-200 font-bold leading-tight">🧬 Synthèse uniq.</span>`;
      return `
        <button onclick="selectSynthResult('${rid}')" class="tcg-card ${getFamilyBgClass(rsp.family)} flex flex-col items-center p-2 rounded-xl border-2 ${active ? "border-[#f5b942] shadow-[0_0_14px_rgba(245,185,66,0.3)]" : "border-slate-700/80"}">
          <div class="flex items-center justify-between w-full mb-1">
            <span class="font-stat text-[10px] px-1.5 py-0.5 rounded font-extrabold rank-${rsp.rank}">${rsp.rank}</span>
            ${resEl ? `<span class="text-[10px]">${resEl.icon}</span>` : ""}
          </div>
          <div class="tcg-sprite-well w-full py-1.5 flex items-center justify-center">
            ${renderMonsterSVG(rid, 42)}
          </div>
          <span class="text-[10px] font-extrabold text-center mt-1.5 leading-tight text-white">${escapeSynthHtml(rsp.name)}</span>
          <span class="text-[10px] text-slate-400">${escapeSynthHtml(rsp.family)}</span>
          <div class="flex flex-col items-center gap-1 mt-1.5 w-full">
            ${ownedBadge}
            ${sourceBadge}
          </div>
        </button>
      `;
    }).join("");

    const treeToggles = poolArr.map(item => {
      const def = typeof SKILL_TREES !== "undefined" ? SKILL_TREES[item.id] : null;
      if (!def) return "";
      const maxPts = getTreeMaxPts(item.id);
      const checked = synthChosenTrees.includes(item.id);
      return `
        <button type="button" onclick="toggleSynthTree('${item.id}')" class="flex flex-wrap items-center justify-between gap-1 w-full min-w-0 min-h-[42px] px-2.5 py-2 rounded-xl border text-xs mb-1.5 text-left ${checked ? "border-emerald-400 bg-emerald-950/50 text-emerald-200" : "border-slate-700 bg-[#131924] text-slate-400"}">
          <span>${checked ? "☑" : "☐"} ${def.icon} <b>${escapeSynthHtml(def.name)}</b> <span class="text-[9px] text-slate-400">(${item.pts}/${maxPts})</span></span>
          <span class="text-[10px] text-amber-300">Hérite ${item.pts} PC (50% A + 50% B)</span>
        </button>
      `;
    }).join("");

    const panelSealClass = sealInfo.tier === "gold" ? "seal-gold" : sealInfo.tier === "silver" ? "seal-silver" : "";

    previewHtml = `
      <div class="rpg-panel-gold min-w-0 p-3 mb-3 ${panelSealClass}">
        <div class="flex flex-wrap items-center justify-between gap-1 mb-2">
          <span class="text-xs font-extrabold text-[#f5b942] tracking-wide">3. RÉSULTAT & HÉRITAGE</span>
          <span class="text-[10px] text-slate-300">Espèce + compétences</span>
        </div>
        ${synthesisTypeBadge}
        ${adviceHtml}
        ${sealBanner}
        ${prismToggleHtml}
        <div class="grid grid-cols-[repeat(auto-fit,minmax(112px,1fr))] gap-2 mb-3">${resultChoices}</div>

        <div class="bg-emerald-950/45 p-2 rounded border border-emerald-500/60 mb-2 text-center">
          <div class="text-sm font-black text-emerald-300">✓ RÉUSSITE GARANTIE : 100 %</div>
          <div class="text-[10px] text-emerald-100">Aucun échec et aucune perte aléatoire des parents.</div>
        </div>
        <div class="bg-[#131924] p-2.5 rounded border border-slate-700 mb-3 text-xs">
          <div class="flex items-center justify-between gap-1">
            <span class="font-black text-white">${childSp.name} <span class="text-amber-400">+${newPlus}</span></span>
            <span class="text-emerald-400 font-bold">Reset Niv. 1 (Stade 0)</span>
          </div>
          <div class="flex flex-wrap items-center gap-1.5 mt-1.5">
            ${chosenAlreadyOwned
              ? `<span class="text-[10px] px-2 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-500/60 text-emerald-300 font-bold">✓ Déjà possédé</span>`
              : `<span class="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/80 text-amber-200 font-black">✨ Nouveau (jamais obtenu)</span>`}
            ${chosenObt.wild
              ? `<span class="text-[10px] px-2 py-0.5 rounded-full bg-sky-950/80 border border-sky-400/60 text-sky-200 font-bold">🗺️ Aventure : ${escapeSynthHtml(chosenObt.fullLabel)}</span>`
              : `<span class="text-[10px] px-2 py-0.5 rounded-full bg-fuchsia-950/80 border border-fuchsia-400/60 text-fuchsia-200 font-bold">🧬 Uniquement via Synthèse</span>`}
          </div>
          <div class="text-[10px] text-slate-400 mt-1">
            Stats héritées (${transferPct}% parents + Sceau) • Niveau max : ${maxLevelFor({ plus: newPlus })}
          </div>
          <div class="text-[10px] text-amber-200/90 mt-0.5">
            🎖️ Vétéran +${newPlus} : +${plusStatPct}% stats • +${plusXpPct}% XP${plusBirthPC > 0 ? ` • +${plusBirthPC} PC naissance` : ""}
          </div>
          <div class="text-[11px] font-bold text-emerald-300 mt-1">
            ✨ PC libres à la naissance : +${totalBirthFreePC} PC${plusBirthPC > 0 ? ` <span class="text-[10px] font-normal text-amber-200">(dont +${plusBirthPC} bonus +${newPlus})</span>` : ""}
          </div>
          <div class="text-[10px] text-emerald-100/80 mt-0.5">Répartition des arbres : 50 % Parent A + 50 % Parent B, dans la limite de 3 arbres.</div>
          <div class="text-[11px] font-bold ${effectiveUsePrism ? "text-amber-300" : hadShinyParent ? "text-fuchsia-300" : "text-slate-400"} mt-1">
            ${effectiveUsePrism ? "🌟 Essence Prismatique active : transmission Shiny garantie (100 %) ✨" : (pA.shiny && pB.shiny) ? "✨ Double héritage chromatique : 60 % de chance Shiny" : hadShinyParent ? "✨ Héritage chromatique : 25 % de chance Shiny" : "Chance Shiny naturelle : 0,65 %"}
          </div>
          <div class="grid grid-cols-5 gap-1 mt-2 text-center bg-[#0f131a] p-1.5 rounded border border-slate-800 text-[10px]">
            <div><div class="text-slate-500">PV</div><div class="font-black text-emerald-400">${previewStats.maxHp}</div></div>
            <div><div class="text-slate-500">PM</div><div class="font-black text-sky-400">${previewStats.maxMp}</div></div>
            <div><div class="text-slate-500">ATK</div><div class="font-black text-rose-400">${previewStats.atk}</div></div>
            <div><div class="text-slate-500">DEF</div><div class="font-black text-amber-300">${previewStats.def}</div></div>
            <div><div class="text-slate-500">AGI</div><div class="font-black text-purple-300">${previewStats.agi}</div></div>
          </div>
        </div>

        <div class="text-[11px] font-bold text-slate-300 mb-1.5">Arbres à hériter (${synthChosenTrees.length}/3 max) :</div>
        ${treeToggles}

        <button onclick="executeSynthesis()" class="rpg-btn rpg-btn-gold w-full min-h-[46px] py-3 px-2 text-sm leading-tight mt-2 whitespace-normal">
          🧬 Lancer la Synthèse (100 % garantie)
        </button>
      </div>
    `;
    }
  }

  const altarTheme = currentSealTier === "gold"
    ? {
        runeStroke: "#fbbf24",
        runeInner: "#fef08a",
        auraFill: "rgba(251, 191, 36, 0.36)",
        borderClass: "border-amber-400 shadow-[0_0_22px_rgba(251,191,36,0.28)]",
        orbBorder: "border-amber-300 bg-amber-950/85 shadow-[0_0_16px_rgba(251,191,36,0.55)]",
        beamColor: "#fbbf24",
        statusTag: `<span class="text-[9px] px-2 py-0.5 rounded-full bg-amber-950/90 border border-amber-400 text-amber-200 font-black">👑 LIGNÉE DORÉE</span>`
      }
    : currentSealTier === "silver"
      ? {
          runeStroke: "#e2e8f0",
          runeInner: "#f8fafc",
          auraFill: "rgba(226, 232, 240, 0.30)",
          borderClass: "border-slate-300 shadow-[0_0_20px_rgba(226,232,240,0.24)]",
          orbBorder: "border-slate-200 bg-slate-800/90 shadow-[0_0_15px_rgba(226,232,240,0.45)]",
          beamColor: "#e2e8f0",
          statusTag: `<span class="text-[9px] px-2 py-0.5 rounded-full bg-slate-800/90 border border-slate-300 text-slate-100 font-black">🥈 LIGNÉE ARGENTÉE</span>`
        }
      : currentSealTier === "standard"
        ? {
            runeStroke: "#22d3ee",
            runeInner: "#34d399",
            auraFill: "rgba(34, 211, 238, 0.28)",
            borderClass: "border-cyan-400/80 shadow-[0_0_18px_rgba(34,211,238,0.22)]",
            orbBorder: "border-cyan-300 bg-cyan-950/85 shadow-[0_0_14px_rgba(34,211,238,0.45)]",
            beamColor: "#34d399",
            statusTag: `<span class="text-[9px] px-2 py-0.5 rounded-full bg-cyan-950/90 border border-cyan-400/70 text-cyan-200 font-bold">✦ SCEAU PRÊT</span>`
          }
        : {
            runeStroke: "#818cf8",
            runeInner: "#a855f7",
            auraFill: "rgba(139, 92, 246, 0.24)",
            borderClass: "border-indigo-400/50",
            orbBorder: "border-purple-400/70 bg-indigo-950/85 shadow-[0_0_12px_rgba(168,85,247,0.35)]",
            beamColor: "#818cf8",
            statusTag: `<span class="text-[9px] px-2 py-0.5 rounded-full bg-slate-900/85 border border-indigo-400/40 text-indigo-200 font-semibold">${pA || pB ? "1/2 Parent prêt" : "Autel en attente"}</span>`
          };

  const renderAltarPedestal = (mon, slotLabel, accentText, activeBorder, emptyHint) => {
    if (mon && MONSTER_DB[mon.speciesId]) {
      const sp = MONSTER_DB[mon.speciesId];
      const evoStage = mon.evoStage || 0;
      const dispName = getMonsterDisplayName(mon.speciesId, evoStage, Boolean(mon.shiny));
      const lineageLine = evoStage > 0
        ? `<div class="text-[9px] text-amber-200/90 font-semibold truncate w-full leading-tight">Lignée : ${escapeSynthHtml(sp.name)}</div>`
        : "";
      return `
        <button type="button" onclick="pickSynthParent('${mon.uid}')" title="Touchez pour retirer"
          class="relative z-10 w-full min-w-0 min-h-[118px] flex flex-col items-center justify-between p-2 rounded-xl border-2 ${activeBorder} ${getFamilyBgClass(sp.family)} backdrop-blur-md transition-transform active:scale-95 cursor-pointer text-center overflow-hidden">
          <div class="flex items-center justify-between gap-1 w-full min-w-0 mb-1">
            <span class="text-[8.5px] font-black ${accentText} tracking-wider truncate">${slotLabel}</span>
            <span class="text-[8.5px] px-1.5 rounded bg-slate-950/80 text-rose-300 border border-rose-500/40 font-bold shrink-0" aria-label="Retirer">✕</span>
          </div>
          <div class="tcg-sprite-well w-full py-1.5 flex items-center justify-center relative">
            ${mon.shiny ? `<span class="absolute top-0.5 right-1 text-[9px]">✨</span>` : ""}
            ${renderMonsterSVG(mon.speciesId, 40, false, mon.shiny, evoStage)}
          </div>
          <div class="text-[11px] font-extrabold text-white truncate w-full mt-1">${escapeSynthHtml(dispName)}</div>
          ${lineageLine}
          <div class="font-stat text-[9.5px] text-slate-300">N.${mon.level || 1} (+${mon.plus || 0}) • S${evoStage}</div>
        </button>
      `;
    }
    return `
      <div class="relative z-10 w-full min-w-0 flex flex-col items-center justify-center p-2 rounded-xl border border-dashed border-slate-600/80 bg-slate-950/55 backdrop-blur-xs min-h-[118px] text-center">
        <span class="text-[9px] font-black ${accentText} tracking-wider mb-1.5">${slotLabel}</span>
        <div class="w-10 h-10 rounded-full border border-dashed border-slate-600 flex items-center justify-center text-slate-500 text-base mb-1">+</div>
        <span class="text-[10px] text-slate-400 leading-tight">${emptyHint}</span>
      </div>
    `;
  };

  const centerOrbHtml = (pA && pB && chosenSp)
    ? `
      <div class="relative z-10 flex flex-col items-center shrink-0">
        <div class="w-12 h-12 sm:w-14 sm:h-14 rounded-full border-2 ${altarTheme.orbBorder} flex items-center justify-center relative">
          ${renderMonsterSVG(synthChosenResult, 34)}
          <span class="font-stat absolute -top-1.5 -right-1 text-[9px] px-1.5 py-0.2 rounded font-black rank-${chosenSp.rank}">${chosenSp.rank}</span>
        </div>
        <span class="text-[9.5px] font-black text-white bg-slate-950/90 border border-slate-700 px-1.5 py-0.5 rounded-md mt-1 max-w-[66px] sm:max-w-[76px] truncate text-center">
          ${escapeSynthHtml(chosenSp.name)}
        </span>
      </div>
    `
    : `
      <div class="relative z-10 flex flex-col items-center shrink-0">
        <div class="w-11 h-11 sm:w-12 sm:h-12 p-2 rounded-full border-2 ${altarTheme.orbBorder} synth-pulse-aura flex items-center justify-center">
          <span class="text-lg leading-none">🧬</span>
        </div>
        <span class="text-[9px] font-bold text-slate-400 mt-1">Fusion</span>
      </div>
    `;

  const synthesisAltarHtml = `
    <div class="relative overflow-hidden rounded-2xl border-2 ${altarTheme.borderClass} bg-[#090d1a] p-3 mb-3">
      <svg viewBox="0 0 360 170" class="absolute inset-0 w-full h-full pointer-events-none" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="altarBgGrad" cx="50%" cy="50%" r="65%">
            <stop offset="0%" stop-color="#171e38"/>
            <stop offset="65%" stop-color="#0c1122"/>
            <stop offset="100%" stop-color="#070a14"/>
          </radialGradient>
        </defs>
        <rect width="360" height="170" fill="url(#altarBgGrad)"/>
        <g fill="#f8fafc" opacity="0.55">
          <circle cx="24" cy="22" r="1.1"/><circle cx="66" cy="14" r="0.9"/><circle cx="118" cy="26" r="1.2"/>
          <circle cx="245" cy="18" r="1.1"/><circle cx="305" cy="28" r="1.3"/><circle cx="338" cy="16" r="0.9"/>
          <circle cx="32" cy="148" r="1.1"/><circle cx="95" cy="154" r="0.9"/><circle cx="272" cy="152" r="1.2"/>
          <circle cx="332" cy="144" r="1"/>
        </g>
        <line x1="78" y1="88" x2="282" y2="88" stroke="${altarTheme.beamColor}" stroke-width="1.5" stroke-dasharray="4 3" opacity="0.55"/>
        <circle cx="180" cy="88" r="46" fill="${altarTheme.auraFill}" class="synth-pulse-aura"/>
        <g class="synth-rune-spin" opacity="0.62">
          <circle cx="180" cy="88" r="68" fill="none" stroke="${altarTheme.runeStroke}" stroke-width="1.4" stroke-dasharray="8 4 2 4"/>
          <circle cx="180" cy="88" r="56" fill="none" stroke="${altarTheme.runeInner}" stroke-width="1" stroke-dasharray="3 3"/>
          <polygon points="180,22 237,121 123,121" fill="none" stroke="${altarTheme.runeStroke}" stroke-width="1" opacity="0.75"/>
          <polygon points="180,154 237,55 123,55" fill="none" stroke="${altarTheme.runeInner}" stroke-width="1" opacity="0.75"/>
          <circle cx="180" cy="20" r="2.5" fill="${altarTheme.runeInner}"/>
          <circle cx="180" cy="156" r="2.5" fill="${altarTheme.runeInner}"/>
          <circle cx="112" cy="88" r="2.5" fill="${altarTheme.runeStroke}"/>
          <circle cx="248" cy="88" r="2.5" fill="${altarTheme.runeStroke}"/>
        </g>
      </svg>

      <div class="relative z-10 flex items-center justify-between mb-2">
        <span class="text-[10px] font-black tracking-wider text-slate-200 uppercase">🔮 Autel Runique</span>
        <div class="flex items-center gap-1">
          ${pA && pB && (pA.shiny || pB.shiny) ? `<span class="text-[9px] px-2 py-0.5 rounded-full bg-fuchsia-950/90 border border-fuchsia-400 text-fuchsia-200 font-black">✨ HÉRITAGE CHROMATIQUE ${pA.shiny && pB.shiny ? "60 %" : "25 %"}</span>` : ""}
          ${altarTheme.statusTag}
        </div>
      </div>

      <div class="relative z-10 synth-altar-grid">
        ${renderAltarPedestal(pA, "1. PARENT A", "text-sky-300", "border-sky-400 shadow-[0_0_14px_rgba(56,189,248,0.3)]", "Choisir ci-dessous")}
        ${centerOrbHtml}
        ${renderAltarPedestal(pB, "2. PARENT B", "text-orange-300", "border-orange-400 shadow-[0_0_14px_rgba(251,146,60,0.3)]", "Choisir ci-dessous")}
      </div>
    </div>
  `;

  const grimoireHtml = showGrimoire ? (() => {
    const unlockedEntries = getUnlockedGrimoireEntries();
    const craftableCount = unlockedEntries.filter(x => x.craftable).length;
    const totalRecipes = Array.isArray(SYNTHESIS_RECIPES) ? SYNTHESIS_RECIPES.length : 0;

    const cardsHtml = unlockedEntries.length > 0 ? unlockedEntries.map(entry => {
      const { r, key, isDiscovered, craftable, readyParentsCount } = entry;
      const sp1 = MONSTER_DB[r.p1];
      const sp2 = MONSTER_DB[r.p2];
      const res = MONSTER_DB[r.result];
      const safeKey = escapeSynthHtml(key);
      const isFocused = synthHighlightedRecipeKey === key;
      const borderCls = isFocused
        ? "border-amber-400 bg-amber-950/40 shadow-[0_0_12px_rgba(251,191,36,0.25)]"
        : craftable
          ? "border-emerald-500/75 bg-emerald-950/25 hover:bg-emerald-950/40"
          : "border-slate-700/80 bg-slate-900/80 hover:bg-slate-800/70";
      const statusPill = craftable
        ? `<span class="text-[10px] px-1.5 py-0.5 rounded-md bg-emerald-950/90 border border-emerald-400/80 text-emerald-200 font-black whitespace-nowrap">✅ Faisable</span>`
        : readyParentsCount === 1
          ? `<span class="text-[10px] px-1.5 py-0.5 rounded-md bg-amber-950/80 border border-amber-400/60 text-amber-200 font-bold whitespace-nowrap">1/2 prêt</span>`
          : `<span class="text-[10px] px-1.5 py-0.5 rounded-md bg-slate-950/80 border border-slate-700 text-slate-400 font-semibold whitespace-nowrap">0/2</span>`;
      const sourceTag = isDiscovered
        ? `<span class="text-[9px] text-emerald-300/90 font-bold">Acquise</span>`
        : `<span class="text-[9px] text-cyan-300/90 font-bold">Stèle</span>`;
      const sealTag = r.reqSeal === "gold"
        ? `<span class="text-[9px] text-amber-300 font-bold">👑 Or</span>`
        : r.reqSeal === "silver"
          ? `<span class="text-[9px] text-slate-200 font-bold">🥈 Argent</span>`
          : "";
      return `
        <button type="button" onclick="openGrimoireRecipeDetail('${safeKey}', { source: 'synthesis' })" class="grimoire-card-btn border ${borderCls}">
          <div class="flex items-center gap-2 min-w-0 flex-1">
            <div class="w-9 h-9 rounded-lg bg-slate-950/90 border border-slate-700/80 flex items-center justify-center shrink-0">
              ${renderMonsterSVG(r.result, 28, false, false, 0)}
            </div>
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-1.5 min-w-0">
                <span class="font-stat text-[9.5px] px-1.5 py-0.2 rounded font-black rank-${res.rank} shrink-0">${res.rank}</span>
                <span class="text-[11.5px] font-black text-white truncate">${escapeSynthHtml(res.name)}</span>
                ${sealTag}
              </div>
              <div class="text-[10px] text-slate-300 truncate mt-0.5">
                ${escapeSynthHtml(sp1.name)} <span class="text-[#f5b942] font-bold">+</span> ${escapeSynthHtml(sp2.name)}
              </div>
            </div>
          </div>
          <div class="flex flex-col items-end gap-0.5 shrink-0">
            ${statusPill}
            ${sourceTag}
          </div>
        </button>
      `;
    }).join("") : `<div class="text-center text-xs text-slate-400 py-4 px-2">Aucune synthèse débloquée pour le moment.<br/>Explorez les Stèles du Grimoire ou réussissez des fusions spéciales !</div>`;

    return `
      <div class="rpg-panel min-w-0 p-3 max-h-[340px] overflow-y-auto overscroll-contain">
        <div class="flex flex-wrap items-center justify-between gap-1.5 mb-2.5 pb-2 border-b border-slate-700/80">
          <div class="flex items-center gap-1.5 min-w-0">
            <span class="text-xs font-black text-[#f5b942] uppercase tracking-wide">📖 Synthèses débloquées</span>
            <span class="ux-kpi-pill text-[10px] text-amber-200">${unlockedEntries.length}/${totalRecipes}</span>
          </div>
          ${craftableCount > 0 ? `<span class="text-[10px] px-2 py-0.5 rounded-full bg-emerald-950/90 border border-emerald-400/70 text-emerald-200 font-black">✅ ${craftableCount} faisable(s)</span>` : `<span class="text-[9.5px] text-slate-400">Touchez une fiche</span>`}
        </div>
        <div class="flex flex-col gap-2">${cardsHtml}</div>
      </div>
    `;
  })() : "";

  const eligibleHtml = eligible.length > 0 ? eligible.map(m => {
    const sp = MONSTER_DB[m.speciesId];
    if (!sp) return "";
    const isA = synthParentA === m.uid;
    const isB = synthParentB === m.uid;
    const highlightedRole = highlightedParentRoleByUid.get(m.uid) || null;
    const sealClass = m.seal === "gold" ? "seal-gold" : m.seal === "silver" ? "seal-silver" : "";
    const evoStage = m.evoStage || 0;
    const dispName = getMonsterDisplayName(m.speciesId, evoStage, false);
    const lineageHtml = evoStage > 0
      ? `<span class="text-[8.5px] text-amber-200/90 font-semibold truncate w-full text-center leading-tight">Lignée : ${escapeSynthHtml(sp.name)}</span>`
      : "";
    const sealBadge = m.seal === "gold" ? "👑" : m.seal === "silver" ? "🥈" : "";
    const cardHighlightClass = m.locked
      ? "opacity-45 border-slate-800"
      : isA
        ? `border-sky-400 shadow-[0_0_12px_rgba(56,189,248,0.35)] ${highlightedRole ? "ring-2 ring-amber-400/85" : ""}`
        : isB
          ? `border-orange-400 shadow-[0_0_12px_rgba(251,146,60,0.35)] ${highlightedRole ? "ring-2 ring-amber-400/85" : ""}`
          : highlightedRole
            ? "border-amber-400 bg-amber-950/35 ring-2 ring-amber-300/80 shadow-[0_0_16px_rgba(251,191,36,0.45)]"
            : `border-slate-700/80 ${sealClass}`;
    const roleTagHtml = isA
      ? `<span class="text-[10px] text-sky-300 font-extrabold mt-0.5">1. PARENT A</span>`
      : isB
        ? `<span class="text-[10px] text-orange-300 font-extrabold mt-0.5">2. PARENT B</span>`
        : highlightedRole
          ? `<span class="text-[9.5px] px-1.5 py-0.2 rounded bg-amber-950/90 border border-amber-400/80 text-amber-200 font-black mt-0.5">✨ ${highlightedRole}</span>`
          : "";
    return `
      <button onclick="pickSynthParent('${m.uid}')" class="tcg-card ${getFamilyBgClass(sp.family)} flex flex-col items-center p-2 border-2 ${cardHighlightClass}">
        <div class="flex justify-between items-center w-full font-stat text-[10px] font-extrabold mb-1">
          <span class="px-1.5 py-0.5 rounded rank-${sp.rank}">${sp.rank}</span>
          ${sealBadge ? `<span>${sealBadge}</span>` : ""}
          <span class="text-amber-300">N.${m.level}</span>
        </div>
        <div class="tcg-sprite-well relative w-full py-1.5 flex items-center justify-center">
          ${m.locked ? `<span class="absolute top-1 left-1 text-xs">🔒</span>` : ""}
          ${m.shiny ? `<span class="absolute top-1 right-1 text-[10px]">✨</span>` : ""}
          ${renderMonsterSVG(m.speciesId, 36, false, m.shiny, evoStage)}
        </div>
        <span class="text-[10px] font-extrabold truncate w-full text-center mt-1.5 text-slate-100">${escapeSynthHtml(dispName)}</span>
        ${lineageHtml}
        <div class="flex items-center gap-1 font-stat text-[10px]">
          ${evoStage > 0 ? `<span class="text-sky-300 font-bold">S${evoStage}</span>` : ""}
          ${m.plus > 0 ? `<span class="text-amber-400 font-bold">+${m.plus}</span>` : ""}
        </div>
        ${roleTagHtml}
      </button>
    `;
  }).join("") : `<div class="col-span-3 text-center text-xs text-slate-400 py-4">Aucun monstre Niv. ${minLvReq}+ disponible.<br/>Entraînez vos monstres en Aventure ou au Camp !</div>`;

  const recipeFocusBannerHtml = (() => {
    if (!highlightedRecipe) return "";
    const sp1 = MONSTER_DB[highlightedRecipe.p1];
    const sp2 = MONSTER_DB[highlightedRecipe.p2];
    const res = MONSTER_DB[highlightedRecipe.result];
    if (!sp1 || !sp2 || !res) return "";
    const hasP1 = baseEligible.some(m => m.speciesId === highlightedRecipe.p1 && isMonsterEligibleForRecipeParent(m, highlightedRecipe, minLvReq));
    const hasP2 = baseEligible.some(m => m.speciesId === highlightedRecipe.p2 && isMonsterEligibleForRecipeParent(m, highlightedRecipe, minLvReq));
    const readyCount = (hasP1 ? 1 : 0) + (hasP2 ? 1 : 0);
    const filterWarning = synthRankFilter !== "ALL"
      ? `<span class="text-[9.5px] text-amber-300/90">(Filtre rang ${escapeSynthHtml(synthRankFilter)} actif)</span>`
      : "";
    return `
      <div class="mb-2.5 p-2 rounded-xl border border-amber-400/80 bg-amber-950/45 flex flex-wrap items-center justify-between gap-1.5 text-[10.5px]">
        <div class="min-w-0">
          <div class="font-black text-amber-200">✨ Recette ciblée : ${escapeSynthHtml(sp1.name)} + ${escapeSynthHtml(sp2.name)} → ${escapeSynthHtml(res.name)}</div>
          <div class="text-[9.5px] text-amber-100/85">${readyCount}/2 parent(s) éligible(s) remonté(s) en tête ${filterWarning}</div>
        </div>
        <button type="button" onclick="clearSynthRecipeHighlight()" class="rpg-btn px-2 py-1 text-[9.5px] text-amber-200 border border-amber-400/60 shrink-0">✖ Retirer</button>
      </div>
    `;
  })();

  const step1Done = !!(pA && pB);
  const step1Half = !!(pA || pB) && !step1Done;
  el.innerHTML = `
    <div class="synth-view-wrap">
    <div class="ux-kpi-ribbon">
      <div class="flex items-center gap-2">
        <h2 class="text-xs font-black tracking-widest text-amber-200 uppercase">⚗️ Synthèse</h2>
        <span class="ux-kpi-pill text-[10px] text-slate-300">${eligible.length} éligible(s)</span>
      </div>
      <div class="flex gap-1.5">
        ${(pA || pB) ? `<button onclick="clearSynthParents()" class="rpg-btn rpg-btn-red min-h-[38px] px-2.5 py-1 text-[11px] font-bold">✖ Vider</button>` : ""}
        <button type="button" onclick="toggleGrimoire()" class="rpg-btn ${showGrimoire ? "rpg-btn-gold" : ""} min-h-[38px] px-3 py-1 text-[11px] font-bold">
          ${showGrimoire ? "✖ Fermer" : "📖 Grimoire"}
        </button>
      </div>
    </div>
    <div class="ux-step-bar">
      <div class="ux-step ${step1Done ? "ux-step-done" : "ux-step-on"}">
        <div class="text-[10px] font-black">${step1Done ? "✓" : "1"} · Parents</div>
        <div class="text-[9px] opacity-80">${step1Done ? "A + B prêts" : step1Half ? "1/2 choisi" : "Choisir A + B"}</div>
      </div>
      <div class="ux-step ${step1Done ? "ux-step-on" : ""}">
        <div class="text-[10px] font-black">2 · Sceau</div>
        <div class="text-[9px] opacity-80">${step1Done ? "Résultat prêt" : "Aperçu & Arbres"}</div>
      </div>
      <div class="ux-step ${step1Done ? "ux-step-on" : ""}">
        <div class="text-[10px] font-black">3 · Fusion</div>
        <div class="text-[9px] opacity-80">100 % garantie</div>
      </div>
    </div>
    <div class="text-[10px] text-slate-400 bg-[#131924]/80 border border-slate-800 rounded px-2 py-1 mb-2.5 break-words">
      <span class="text-cyan-300 font-bold">Synthèse générique :</span> ${formatGenericThresholdsCompact()}
    </div>
    ${grimoireHtml}

    ${synthesisAltarHtml}

    ${previewHtml}

    <div id="synth-eligible-panel" class="rpg-panel p-3">
      ${recipeFocusBannerHtml}
      <div class="flex flex-wrap items-center justify-between gap-1.5 mb-2">
        <span class="text-[11px] font-black text-slate-200">ÉLIGIBLES (N.${minLvReq}+) <span class="text-amber-300">${eligible.length}/${allMons.filter(m => m.level >= minLvReq).length}</span></span>
        <div class="ux-chip-row">
          <button onclick="synthSortBy='default'; renderCurrentTab();" class="ux-chip ${synthSortBy === 'default' ? 'ux-chip-active' : ''}">Défaut</button>
          <button onclick="synthSortBy='level'; renderCurrentTab();" class="ux-chip ${synthSortBy === 'level' ? 'ux-chip-active' : ''}">Niv</button>
          <button onclick="synthSortBy='rank'; renderCurrentTab();" class="ux-chip ${synthSortBy === 'rank' ? 'ux-chip-active' : ''}">Rang</button>
          <button onclick="synthSortBy='evo'; renderCurrentTab();" class="ux-chip ${synthSortBy === 'evo' ? 'ux-chip-active' : ''}">Évo</button>
        </div>
      </div>
      <div class="ux-chip-row mb-2.5">
        ${RANK_FILTER_LIST.map(rk => `
          <button onclick="synthRankFilter='${rk}'; playSFX('click'); renderCurrentTab();" class="ux-chip ${synthRankFilter === rk ? "ux-chip-active" : ""}">
            ${rk === "ALL" ? "Tous" : rk}
          </button>
        `).join("")}
      </div>
      <div class="grid grid-cols-[repeat(auto-fit,minmax(88px,1fr))] gap-2 min-w-0">${eligibleHtml}</div>
    </div>
    </div>
  `;
}

function toggleGrimoire() {
  showGrimoire = !showGrimoire;
  playSFX("click");
  renderCurrentTab();
}

function pickSynthParent(id) {
  const m = findMonsterByUid(id);
  if (!m) return;
  if (m.locked) {
    showToast("🔒 Ce monstre est verrouillé ! Déverrouillez-le dans Équipe.");
    return;
  }
  playSFX("click");
  if (synthParentA === id) { synthParentA = null; synthChosenResult = null; synthChosenTrees = []; }
  else if (synthParentB === id) { synthParentB = null; synthChosenResult = null; synthChosenTrees = []; }
  else if (!synthParentA) { synthParentA = id; synthChosenResult = null; synthChosenTrees = []; }
  else if (!synthParentB) { synthParentB = id; synthChosenResult = null; synthChosenTrees = []; }
  else { synthParentB = id; synthChosenResult = null; synthChosenTrees = []; }
  renderCurrentTab();
}

function selectSynthResult(rid) {
  synthChosenResult = rid;
  synthChosenTrees = [];
  playSFX("click");
  renderCurrentTab();
}

function toggleSynthTree(tid) {
  if (synthChosenTrees.includes(tid)) {
    if (synthChosenTrees.length > 1) synthChosenTrees = synthChosenTrees.filter(x => x !== tid);
  } else {
    if (synthChosenTrees.length < 3) synthChosenTrees.push(tid);
    else showToast("Maximum 3 arbres de compétences !");
  }
  playSFX("click");
  renderCurrentTab();
}

function executeSynthesis() {
  const pA = findMonsterByUid(synthParentA);
  const pB = findMonsterByUid(synthParentB);
  if (!pA || !pB || pA.uid === pB.uid || !synthChosenResult || pA.locked || pB.locked) {
    showToast("Sélectionnez deux parents distincts et déverrouillés.");
    return;
  }
  if ((pA.level || 1) < 10 || (pB.level || 1) < 10) {
    showToast("Les deux parents doivent être au moins Niveau 10 !");
    return;
  }

  const childSp = MONSTER_DB[synthChosenResult];
  if (!childSp) {
    showToast("Espèce de synthèse invalide.");
    return;
  }

  state.relics = state.relics || {};
  state.inventory = state.inventory || {};
  const hadShinyParent = Boolean(pA.shiny || pB.shiny);
  const usedPrismEssence = Boolean(synthUsePrismEssence && hadShinyParent && (state.relics.prism_essence || 0) > 0);

  const validResults = getSynthesisResults(pA, pB);
  if (!validResults.includes(synthChosenResult)) {
    showToast("Ce résultat de synthèse n'est plus disponible pour ces parents.");
    renderCurrentTab();
    return;
  }

  const chosenTreesValid = (Array.isArray(synthChosenTrees) ? synthChosenTrees : [])
    .filter(tid => typeof SKILL_TREES !== "undefined" && SKILL_TREES[tid])
    .slice(0, 3);
  if (chosenTreesValid.length === 0) {
    if (childSp.nativeTree && typeof SKILL_TREES !== "undefined" && SKILL_TREES[childSp.nativeTree]) {
      chosenTreesValid.push(childSp.nativeTree);
    } else {
      showToast("Choisissez au moins un arbre de compétences à hériter !");
      return;
    }
  }

  const partyAfterRemoval = (state.party || []).filter(m => m.uid !== pA.uid && m.uid !== pB.uid);
  const reserveAfterRemoval = (state.reserve || []).filter(m => m.uid !== pA.uid && m.uid !== pB.uid);
  const usedSlotsAfterRemoval = partyAfterRemoval.reduce((sum, m) => sum + (MONSTER_DB[m.speciesId]?.size || 1), 0);
  const childSize = childSp.size || 1;
  const willPlaceInParty = (childSize <= 3 && usedSlotsAfterRemoval + childSize <= 3);
  const RESERVE_CAP = 30;
  if (!willPlaceInParty && reserveAfterRemoval.length >= RESERVE_CAP) {
    showToast(`🎒 Réserve pleine (${RESERVE_CAP}/${RESERVE_CAP}) ! Libérez un monstre avant de synthétiser.`);
    return;
  }

  if (usedPrismEssence) {
    state.relics.prism_essence = Math.max(0, (state.relics.prism_essence || 0) - 1);
  }

  if (pA.equipment) {
    state.inventory[pA.equipment] = (state.inventory[pA.equipment] || 0) + 1;
    pA.equipment = null;
  }
  if (pB.equipment) {
    state.inventory[pB.equipment] = (state.inventory[pB.equipment] || 0) + 1;
    pB.equipment = null;
  }

  const sealInfo = computeLineageSeal(pA, pB);
  const newPlus = computeSynthesisNewPlus(pA, pB, sealInfo);
  const transferRatio = getTalentValue("synth_transfer") / 100;
  const inheritedBase = computeInheritedBaseStats(pA, pB, childSp, sealInfo, transferRatio);

  const plusBirthPC = typeof getPlusBirthBonusPC === "function" ? getPlusBirthBonusPC(newPlus) : 0;
  const { trees: finalTrees, inheritedFreePC } = computeSynthesisSkillInheritance(pA, pB, chosenTreesValid);
  const totalBirthFreePC = inheritedFreePC + plusBirthPC;

  const shinyChance = usedPrismEssence ? 1.0 : (pA.shiny && pB.shiny) ? 0.60 : hadShinyParent ? 0.25 : 0.0065;
  const childShiny = usedPrismEssence ? true : (Math.random() < shinyChance);
  const elitePassive = (sealInfo.tier === "gold" && Array.isArray(ELITE_PASSIVES) && ELITE_PASSIVES.length > 0)
    ? ELITE_PASSIVES[Math.floor(Math.random() * ELITE_PASSIVES.length)]
    : null;

  const child = createMonsterInstance(synthChosenResult, 1, newPlus, {
    evoStage: 0,
    inheritedBase,
    customTrees: finalTrees,
    unspentPC: totalBirthFreePC,
    shiny: childShiny,
    seal: sealInfo.tier,
    elitePassive
  });

  if (typeof registerOwnedSpecies === "function") registerOwnedSpecies(synthChosenResult);
  else discoverSpecies(synthChosenResult);
  recordDiscoveredRecipe(pA.speciesId, pB.speciesId, synthChosenResult);

  if (state.hq && Array.isArray(state.hq.trainingSlots)) {
    state.hq.trainingSlots = state.hq.trainingSlots.filter(id => id !== pA.uid && id !== pB.uid);
  }
  state.party = partyAfterRemoval;
  state.reserve = reserveAfterRemoval;

  const placedInParty = (childSize <= 3 && getPartyUsedSlots() + childSize <= 3);
  if (placedInParty) state.party.push(child);
  else state.reserve.push(child);

  ensurePartySlotsAndLeaderConsistent();

  synthParentA = null;
  synthParentB = null;
  synthChosenResult = null;
  synthChosenTrees = [];
  synthUsePrismEssence = false;
  synthHighlightedRecipeKey = null;
  playSFX("evo");
  saveGame();

  const destBadgeHtml = placedInParty
    ? `<div class="mt-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-950/70 border border-emerald-400/60 text-[11px] font-extrabold text-emerald-300">⚔️ A rejoint l'Équipe active</div>`
    : `<div class="mt-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sky-950/70 border border-sky-400/60 text-[11px] font-extrabold text-sky-300">🎒 A rejoint la Réserve</div>`;

  const sealModalHtml = sealInfo.tier === "gold"
    ? `<div class="mt-2 p-2 rounded border border-amber-400 bg-amber-950/50">
         <div class="text-xs font-black text-seal-gold">👑 ${sealInfo.label.toUpperCase()} ${sealInfo.mention}</div>
         ${elitePassive ? `<div class="text-[11px] text-amber-200 mt-0.5">${elitePassive.name} : ${elitePassive.desc}</div>` : ""}
       </div>`
    : sealInfo.tier === "silver"
      ? `<div class="mt-2 p-2 rounded border border-slate-300 bg-slate-800/70">
           <div class="text-xs font-black text-seal-silver">🥈 LIGNÉE ARGENTÉE ${sealInfo.mention}</div>
         </div>`
      : "";

  const shinyOutcomeText = usedPrismEssence
    ? "🌟 Transmission chromatique garantie par l'Essence Prismatique !"
    : child.shiny
      ? "🌟 Naissance chromatique !"
      : hadShinyParent
        ? "Naissance normale — l'héritage chromatique n'a pas été transmis."
        : "Naissance standard.";

  openModal(`
    <div class="text-center">
      <div class="text-xs font-black text-[#f5b942] uppercase mb-2">✨ Synthèse Réussie — 100 % garantie ! ✨</div>
      <div class="flex justify-center my-3">${renderMonsterSVG(child.speciesId, 80, false, child.shiny, 0)}</div>
      <div class="text-base font-black text-white">${childSp.name}${child.shiny ? " ✨ SHINY !" : ""} <span class="text-amber-400">+${child.plus}</span></div>
      <div class="text-[11px] font-bold ${child.shiny ? "text-fuchsia-300" : "text-slate-400"} mt-1">${shinyOutcomeText}</div>
      <div class="text-xs text-slate-300 mt-1">Rang ${childSp.rank} • Niveau 1 (Stade 0) • ${child.trees.length} arbre(s) hérité(s)</div>
      ${totalBirthFreePC > 0 ? `<div class="text-xs font-black text-emerald-300 mt-1">✨ +${totalBirthFreePC} PC libres à la naissance${plusBirthPC > 0 ? ` (dont +${plusBirthPC} bonus +${newPlus})` : ""}</div>` : ""}
      <div>${destBadgeHtml}</div>
      ${sealModalHtml}
      <button onclick="closeModal(); renderCurrentTab();" class="rpg-btn rpg-btn-gold w-full py-2.5 text-sm mt-4">Génial !</button>
    </div>
  `);
}


