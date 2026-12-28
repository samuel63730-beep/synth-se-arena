/* ============================================================================
   14. TAB 5: DOJO TACTIQUE, TOUR D'ÉVEIL & ARBRE DU DRESSEUR
   ============================================================================ */
function getSpentTrainerPma() {
  if (!state || !state.trainerTalents || typeof TRAINER_TALENTS !== "object") return 0;
  return Object.entries(state.trainerTalents).reduce((acc, [id, r]) => {
    const def = TRAINER_TALENTS[id];
    if (!def) return acc;
    const rank = Math.max(0, Math.min(def.maxRank || 0, Number(r) || 0));
    let s = 0;
    for (let i = 0; i < rank; i++) s += (def.costs && def.costs[i]) || 0;
    return acc + s;
  }, 0);
}

function getValidDiscoveredSet() {
  const raw = (state && Array.isArray(state.discovered)) ? state.discovered : [];
  const valid = new Set();
  for (let i = 0; i < raw.length; i++) {
    const id = raw[i];
    if (typeof id === "string" && MONSTER_DB[id]) valid.add(id);
  }
  return valid;
}

function getOwnedShinySpeciesSet() {
  const shinySet = new Set();
  const lists = [
    (state && Array.isArray(state.party)) ? state.party : [],
    (state && Array.isArray(state.reserve)) ? state.reserve : []
  ];
  for (const list of lists) {
    for (let i = 0; i < list.length; i++) {
      const m = list[i];
      if (m && m.shiny && typeof m.speciesId === "string" && MONSTER_DB[m.speciesId]) {
        shinySet.add(m.speciesId);
      }
    }
  }
  return shinySet;
}

function encodeSaveBase64Utf8(str) {
  if (typeof TextEncoder === "function") {
    const bytes = new TextEncoder().encode(str);
    let binary = "";
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
    }
    return btoa(binary);
  }
  const utf8 = encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, (_, p1) => String.fromCharCode(parseInt(p1, 16)));
  return btoa(utf8);
}

function decodeSaveBase64Utf8(b64) {
  const binary = atob(b64);
  if (typeof TextDecoder === "function") {
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  }
  let pct = "";
  for (let i = 0; i < binary.length; i++) {
    pct += "%" + ("00" + binary.charCodeAt(i).toString(16)).slice(-2);
  }
  return decodeURIComponent(pct);
}

function sanitizeImportedUids(saveObj) {
  const safeRe = /^[A-Za-z0-9_-]{1,64}$/;
  const used = new Set();
  const uidMap = new Map();
  let seq = 1;
  const makeCleanUid = () => {
    let candidate = "";
    do {
      const base = (typeof uid === "function") ? String(uid()).replace(/[^A-Za-z0-9_-]/g, "") : "";
      candidate = (base && base.length <= 56) ? base : ("imp_" + Date.now().toString(36) + "_" + (seq++));
      if (used.has(candidate)) candidate = "imp_" + Date.now().toString(36) + "_" + (seq++);
    } while (used.has(candidate) || !safeRe.test(candidate));
    return candidate;
  };

  const cleanList = (list) => {
    if (!Array.isArray(list)) return;
    for (let i = 0; i < list.length; i++) {
      const m = list[i];
      if (!m || typeof m !== "object") continue;
      const oldUid = typeof m.uid === "string" ? m.uid : "";
      let nextUid = oldUid;
      if (!safeRe.test(nextUid) || used.has(nextUid)) {
        nextUid = makeCleanUid();
      }
      used.add(nextUid);
      if (oldUid) uidMap.set(oldUid, nextUid);
      m.uid = nextUid;
    }
  };

  cleanList(saveObj.party);
  cleanList(saveObj.reserve);

  if (saveObj.hq && Array.isArray(saveObj.hq.trainingSlots)) {
    const reserveUids = new Set(Array.isArray(saveObj.reserve) ? saveObj.reserve.map(m => m && m.uid).filter(Boolean) : []);
    const seenSlots = new Set();
    saveObj.hq.trainingSlots = saveObj.hq.trainingSlots
      .map(slotUid => {
        if (typeof slotUid !== "string") return null;
        const mapped = uidMap.get(slotUid) || slotUid;
        if (!safeRe.test(mapped) || !reserveUids.has(mapped) || seenSlots.has(mapped)) return null;
        seenSlots.add(mapped);
        return mapped;
      })
      .filter(Boolean);
  }
}

let bestiaryVisibleLimit = 36;
const BESTIARY_PAGE_STEP = 36;
let bestiaryLastFilterKey = "";
let cachedTowerFloor1Level = null;

function getTowerFloor1Level() {
  if (cachedTowerFloor1Level !== null) return cachedTowerFloor1Level;
  let lv = 12;
  try {
    if (typeof generateTowerFloorEnemies === "function") {
      const sample = generateTowerFloorEnemies(1);
      if (Array.isArray(sample) && sample[0] && Number.isFinite(sample[0].level)) {
        lv = sample[0].level;
      }
    }
  } catch (_) {}
  cachedTowerFloor1Level = lv;
  return lv;
}

function checkPartyMeetsDojoRule(tourney) {
  if (!tourney) return { ok: false, reason: "Tournoi invalide" };
  if (!state.party || state.party.length === 0) return { ok: false, reason: "Équipe vide" };
  for (const m of state.party) {
    const sp = m && MONSTER_DB[m.speciesId];
    if (!sp) return { ok: false, reason: "Monstre invalide dans l'équipe." };
    const dispName = getMonsterDisplayName(m.speciesId, m.evoStage || 0, false);
    if (tourney.maxRank) {
      const monRankIdx = Array.isArray(RANK_ORDER) ? RANK_ORDER.indexOf(sp.rank) : -1;
      const maxRankIdx = Array.isArray(RANK_ORDER) ? RANK_ORDER.indexOf(tourney.maxRank) : -1;
      if (monRankIdx < 0 || maxRankIdx < 0) {
        return { ok: false, reason: `${dispName} : rang non reconnu (${sp.rank || "?"} / max ${tourney.maxRank}).` };
      }
      if (monRankIdx > maxRankIdx) {
        return { ok: false, reason: `${dispName} (Rang ${sp.rank}) dépasse le Rang ${tourney.maxRank} max.` };
      }
    }
    if (tourney.reqFamily) {
      if (sp.family !== tourney.reqFamily) {
        return { ok: false, reason: `${dispName} (${sp.family}) n'est pas de la famille ${tourney.reqFamily}.` };
      }
    }
  }
  return { ok: true, reason: "" };
}

function renderDojoBannerSVG(mode, info = {}) {
  if (mode === "tower") {
    const bestFloor = info.bestFloor || 0;
    return `
      <div class="relative rounded-xl overflow-hidden border border-cyan-400/50 mb-3 shadow-md">
        <svg viewBox="0 0 400 74" class="w-full h-[72px] block">
          <defs>
            <linearGradient id="towerBannerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#070d1f"/>
              <stop offset="55%" stop-color="#0c2d48"/>
              <stop offset="100%" stop-color="#1e1b4b"/>
            </linearGradient>
          </defs>
          <rect width="400" height="74" fill="url(#towerBannerGrad)"/>
          <g fill="#e0f2fe" opacity="0.7">
            <circle cx="38" cy="16" r="1.3"/><circle cx="95" cy="24" r="1"/><circle cx="152" cy="14" r="1.4"/>
            <circle cx="242" cy="18" r="1.2"/><circle cx="368" cy="20" r="1.3"/><circle cx="272" cy="48" r="1"/>
          </g>
          <g transform="translate(318, 0)">
            <ellipse cx="0" cy="24" rx="44" ry="9" fill="none" stroke="#38bdf8" stroke-width="1.3" stroke-dasharray="5 3" opacity="0.75"/>
            <ellipse cx="0" cy="40" rx="34" ry="7" fill="none" stroke="#c084fc" stroke-width="1.2" opacity="0.65"/>
            <polygon points="-16,74 -11,22 0,6 11,22 16,74" fill="#0f172a" stroke="#38bdf8" stroke-width="1.1"/>
            <polygon points="-6,22 0,6 6,22" fill="#38bdf8" opacity="0.75"/>
            <rect x="-3" y="28" width="6" height="8" rx="1" fill="#7dd3fc" opacity="0.8"/>
            <rect x="-3" y="44" width="6" height="8" rx="1" fill="#7dd3fc" opacity="0.6"/>
          </g>
        </svg>
        <div class="absolute inset-0 px-3 py-2 flex items-center justify-between gap-2 bg-gradient-to-r from-slate-950/80 via-slate-950/35 to-transparent">
          <div>
            <div class="text-[9.5px] font-extrabold text-cyan-300 uppercase tracking-wider">Ascension Astrale</div>
            <div class="text-sm font-black text-white leading-tight">🗼 Tour d'Éveil</div>
            <div class="text-[10px] text-slate-300 mt-0.5">Stop ou Encore • Éclats 💠 • Prisme-Arc (Étage 25+)</div>
          </div>
          <div class="px-2.5 py-1.5 rounded-xl bg-cyan-950/90 border border-cyan-300/80 text-right shadow-[0_0_12px_rgba(56,189,248,0.35)] shrink-0">
            <div class="text-[8.5px] font-bold text-cyan-200 uppercase">Record</div>
            <div class="font-stat text-xs font-black text-white">Étage ${bestFloor}</div>
          </div>
        </div>
      </div>
    `;
  }

  if (mode === "talents") {
    const pmaAvail = info.pma || 0;
    const spent = info.spent || 0;
    const total = info.total || 96;
    return `
      <div class="relative rounded-xl overflow-hidden border border-purple-400/50 mb-3 shadow-md">
        <svg viewBox="0 0 400 74" class="w-full h-[72px] block">
          <defs>
            <linearGradient id="talentBannerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#090717"/>
              <stop offset="55%" stop-color="#241042"/>
              <stop offset="100%" stop-color="#172554"/>
            </linearGradient>
          </defs>
          <rect width="400" height="74" fill="url(#talentBannerGrad)"/>
          <g fill="#f8fafc" opacity="0.55">
            <circle cx="28" cy="18" r="1"/><circle cx="84" cy="54" r="1.2"/><circle cx="148" cy="16" r="1"/>
            <circle cx="192" cy="58" r="1.1"/><circle cx="378" cy="15" r="1.3"/>
          </g>
          <g stroke="#c084fc" stroke-width="1.3" opacity="0.72">
            <line x1="238" y1="52" x2="274" y2="24"/>
            <line x1="274" y1="24" x2="314" y2="38"/>
            <line x1="314" y1="38" x2="352" y2="18"/>
            <line x1="274" y1="24" x2="296" y2="58"/>
          </g>
          <g>
            <circle cx="238" cy="52" r="3.5" fill="#34d399"/>
            <circle cx="274" cy="24" r="4.5" fill="#fbbf24"/>
            <circle cx="314" cy="38" r="3.8" fill="#c084fc"/>
            <circle cx="352" cy="18" r="4.2" fill="#38bdf8"/>
            <circle cx="296" cy="58" r="3.2" fill="#f0abfc"/>
          </g>
        </svg>
        <div class="absolute inset-0 px-3 py-2 flex items-center justify-between gap-2 bg-gradient-to-r from-slate-950/80 via-slate-950/35 to-transparent">
          <div>
            <div class="text-[9.5px] font-extrabold text-purple-300 uppercase tracking-wider">Constellation du Dresseur</div>
            <div class="text-sm font-black text-white leading-tight">🎓 Arbre des Talents</div>
            <div class="font-stat text-[10px] text-slate-300 mt-0.5">Investis : ${spent} / ${total} PMa</div>
          </div>
          <div class="px-2.5 py-1.5 rounded-xl bg-purple-950/90 border border-purple-300/80 text-right shadow-[0_0_12px_rgba(192,132,252,0.35)] shrink-0">
            <div class="text-[8.5px] font-bold text-purple-200 uppercase">Disponibles</div>
            <div class="font-stat text-xs font-black text-amber-300">🎓 ${pmaAvail} PMa</div>
          </div>
        </div>
      </div>
    `;
  }

  const rankLabel = info.rankLabel || "Aucun";
  return `
    <div class="relative rounded-xl overflow-hidden border border-amber-400/55 mb-3 shadow-md">
      <svg viewBox="0 0 400 74" class="w-full h-[72px] block">
        <defs>
          <linearGradient id="dojoBannerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#1c0a12"/>
            <stop offset="52%" stop-color="#450a1a"/>
            <stop offset="100%" stop-color="#78350f"/>
          </linearGradient>
        </defs>
        <rect width="400" height="74" fill="url(#dojoBannerGrad)"/>
        <path d="M0,60 Q200,48 400,60 L400,74 L0,74 Z" fill="#180c14" opacity="0.9"/>
        <g opacity="0.85">
          <rect x="275" y="18" width="6" height="52" fill="#991b1b"/>
          <rect x="345" y="18" width="6" height="52" fill="#991b1b"/>
          <path d="M262,16 Q313,22 364,16 L360,22 Q313,27 266,22 Z" fill="#dc2626" stroke="#fbbf24" stroke-width="0.8"/>
          <rect x="270" y="28" width="86" height="4" fill="#b91c1c"/>
          <polygon points="246,12 260,12 260,44 253,51 246,44" fill="#be123c" stroke="#f5b942" stroke-width="1"/>
          <polygon points="366,12 380,12 380,44 373,51 366,44" fill="#be123c" stroke="#f5b942" stroke-width="1"/>
        </g>
      </svg>
      <div class="absolute inset-0 px-3 py-2 flex items-center justify-between gap-2 bg-gradient-to-r from-slate-950/80 via-slate-950/35 to-transparent">
        <div>
          <div class="text-[9.5px] font-extrabold text-amber-300 uppercase tracking-wider">Arène des Maîtres</div>
          <div class="text-sm font-black text-white leading-tight">🥋 Dojo Tactique</div>
          <div class="text-[10px] text-slate-300 mt-0.5">3 manches sans soin auto • Sans objets</div>
        </div>
        <div class="px-2.5 py-1.5 rounded-xl bg-amber-950/90 border border-amber-400 text-right shadow-[0_0_12px_rgba(245,185,66,0.32)] shrink-0">
          <div class="text-[8.5px] font-bold text-amber-200 uppercase">Grade</div>
          <div class="font-stat text-xs font-black text-[#f5b942]">Rang ${rankLabel}</div>
        </div>
      </div>
    </div>
  `;
}

function renderDojo(el) {
  const subNav = `
    <div class="dojo-subnav grid grid-cols-3 gap-1.5">
      <button type="button" onclick="dojoSubTab='tournaments'; playSFX('click'); renderCurrentTab();" class="rpg-btn dojo-subnav-btn ${dojoSubTab === "tournaments" ? "rpg-btn-gold" : ""}">
        🥋 Tournois
      </button>
      <button type="button" onclick="dojoSubTab='tower'; playSFX('click'); renderCurrentTab();" class="rpg-btn dojo-subnav-btn ${dojoSubTab === "tower" ? "rpg-btn-cyan" : ""}">
        🗼 Tour d'Éveil
      </button>
      <button type="button" onclick="dojoSubTab='talents'; playSFX('click'); renderCurrentTab();" class="rpg-btn dojo-subnav-btn ${dojoSubTab === "talents" ? "rpg-btn-purple" : ""}">
        🎓 Talents (${state.pma})
      </button>
    </div>
  `;

  if (dojoSubTab === "tower") {
    const partyList = Array.isArray(state.party) ? state.party : [];
    const hasParty = partyList.length > 0;
    const leaderChoices = partyList.map((m, idx) => {
      const sp = m && MONSTER_DB[m.speciesId];
      if (!sp) return "";
      const arch = LEADER_ARCHETYPES[sp.archetype] || LEADER_ARCHETYPES.striker;
      const dispName = getMonsterDisplayName(m.speciesId, m.evoStage || 0, false);
      const isLeader = idx === 0;
      return `
        <button onclick="promoteToLeader('${m.uid}')" class="flex flex-col items-center p-2 rounded-lg border-2 ${isLeader ? "border-[#f5b942] bg-[#243044]" : "border-slate-700 bg-[#131924]"} text-center">
          <span class="text-[8px] px-1.5 py-0.5 rounded font-black mb-1 ${isLeader ? "bg-amber-500 text-slate-950" : "bg-slate-800 text-slate-400"}">
            ${isLeader ? "👑 CHEF D'ASCENSION" : "CHOISIR CHEF"}
          </span>
          ${renderMonsterSVG(m.speciesId, 38, false, m.shiny, m.evoStage || 0)}
          <span class="text-[10px] font-black text-white truncate w-full mt-1">${dispName}</span>
          <span class="text-[9px] text-amber-300">Niv.${m.level} • ${arch.icon} ${arch.name}</span>
        </button>
      `;
    }).join("");

    const curLeader = partyList[0];
    const curLeaderSp = curLeader ? MONSTER_DB[curLeader.speciesId] : null;
    const curLeaderArch = curLeaderSp ? (LEADER_ARCHETYPES[curLeaderSp.archetype] || LEADER_ARCHETYPES.striker) : null;
    const bestFloor = state.towerBestFloor || 0;
    const floor1Lv = getTowerFloor1Level();

    const relicList = (typeof AWAKENING_RELICS === "object" && AWAKENING_RELICS)
      ? Object.values(AWAKENING_RELICS).filter(Boolean)
      : [
          { icon: "💎", name: "Pierre d'Évolution", costShards: 50, desc: "Évolution I immédiate sans condition de niveau." },
          { icon: "🌟", name: "Essence Prismatique", costShards: 70, desc: "En Synthèse, garantit la transmission Shiny ✨ si un parent est Shiny." }
        ];
    const relicsHtml = relicList.map(rel => {
      const shardPrice = rel.costShards ?? rel.shardCost ?? rel.shards ?? rel.price ?? rel.cost ?? "?";
      return `<div>• <b>${rel.icon || "✨"} ${rel.name || "Relique"} (${shardPrice} 💠) :</b> ${rel.desc || ""}</div>`;
    }).join("");

    el.innerHTML = `<div class="dojo-view-wrap">
      ${subNav}
      ${renderDojoBannerSVG("tower", { bestFloor })}
      <div class="rpg-panel-gold p-3 mb-3">
        <p class="text-[11px] text-slate-300 leading-snug mb-2">
          Ascension infinie à risque isolé (aucune blessure ni perte d'Or personnel). À chaque étage vaincu : choisissez <b class="text-amber-300">Stop</b> pour sécuriser 100% du coffre + XP bonus du Chef, ou <b class="text-rose-400">Encore</b> (défaite = équipe soignée au retour, mais perte de 75% du coffre temporaire et de l'XP bonus du Chef — seuls 25% de l'Or et des Éclats sont conservés).
        </p>
        <div class="bg-[#131924] p-2 rounded border border-amber-400/40 text-[10px] text-amber-100 mb-2.5">
          🌈 <b>Joyaux d'Évolution :</b> Bleu (Étage 1+), Rouge (10+), Doré (20+) et <span class="prism-jewel-text">Joyaux Prisme-Arc</span> (Évo II SS) dès l'<b>étage 25</b> !
        </div>

        <div class="text-[11px] font-black text-amber-300 mb-1.5">1. Choisissez votre Chef d'ascension (1re place • +50% XP bonus) :</div>
        ${hasParty
          ? `<div class="grid grid-cols-3 gap-2 mb-2.5">${leaderChoices}</div>`
          : `<div class="text-[10px] text-rose-300 bg-rose-950/40 border border-rose-500/40 rounded p-2 mb-2.5">⚠️ Ajoutez au moins un monstre à votre équipe pour entrer dans la Tour.</div>`
        }

        ${curLeaderArch ? `
          <div class="bg-[#131924] p-2 rounded border border-cyan-500/40 text-[10px] text-cyan-100 mb-3">
            ${curLeaderArch.icon} <b>${curLeaderArch.desc}</b> • Le Chef recevra <b>+50% d'XP bonus</b> à l'encaissement !
          </div>
        ` : ""}

        <div class="flex gap-2">
          <button onclick="payFullInfirmary()" class="rpg-btn rpg-btn-emerald px-2.5 py-2.5 text-[10px]">🏥 Infirmerie (${getInfirmaryCost()}🪙)</button>
          <button onclick="startAwakeningTower(1)" ${hasParty ? "" : "disabled"} class="rpg-btn rpg-btn-cyan flex-1 py-2.5 text-xs">
            🗼 COMMENCER L'ASCENSION (Étage 1 • Niv. ${floor1Lv})
          </button>
        </div>
        ${(() => {
          const tpRank = getTalentRank("map_teleport");
          if (tpRank < 3) return "";
          const tiers = [
            { minRank: 3, ratio: 0.20, label: "20%", color: "rpg-btn-purple" },
            { minRank: 4, ratio: 0.40, label: "40%", color: "rpg-btn-gold" },
            { minRank: 5, ratio: 0.60, label: "60%", color: "rpg-btn-red" }
          ].filter(t => tpRank >= t.minRank);

          const gridColClass = tiers.length === 1 ? "grid-cols-1" : (tiers.length === 2 ? "grid-cols-2" : "grid-cols-3");
          const btns = tiers.map(t => {
            const cal = getCalibratedTowerFloor(t.ratio);
            return `
              <button onclick="startAwakeningTower(${cal.floor})" ${hasParty ? "" : "disabled"} class="rpg-btn ${t.color} py-2 px-2 text-[10px] leading-tight">
                🌀 Étage ${cal.floor} (~${t.label})<br/><span class="text-[9px] opacity-85">Ennemis Niv.${cal.enemyLevel}</span>
              </button>
            `;
          }).join("");

          return `
            <div class="mt-2 pt-2 border-t border-slate-700/80">
              <div class="text-[10px] font-black text-cyan-300 mb-1.5">🌀 Téléportation d'Éveil (Rang ${tpRank}/5) — Départ calibré :</div>
              <div class="grid ${gridColClass} gap-1.5">${btns}</div>
            </div>
          `;
        })()}
      </div>

      <div class="rpg-panel p-3">
        <div class="flex items-center justify-between mb-1.5">
          <span class="text-xs font-black text-cyan-300">💠 Éclats d'Éveil : ${state.awakeningShards || 0}</span>
          <button onclick="openShopModal()" class="rpg-btn rpg-btn-gold px-2.5 py-1 text-[10px]">🛒 Échanger Reliques</button>
        </div>
        <div class="text-[10px] text-slate-300 space-y-1">
          ${relicsHtml}
        </div>
      </div>
    </div>`;
    return;
  }

  if (dojoSubTab === "talents") {
    const branches = [
      { id: "breeding", name: "🌿 Élevage & Synthèse", color: "text-emerald-300" },
      { id: "exploration", name: "🧭 Dressage & Exploration", color: "text-amber-300" },
      { id: "command", name: "📯 Commandement Tactique", color: "text-purple-300" }
    ];

    const branchesHtml = branches.map(br => {
      const talents = Object.values(TRAINER_TALENTS).filter(t => t.branch === br.id);
      const cards = talents.map((t, idx) => {
        const curRank = getTalentRank(t.id);
        const maxed = curRank >= t.maxRank;
        const nextCost = maxed ? 0 : t.costs[curRank];
        const canBuy = !maxed && state.pma >= nextCost;
        const curEff = formatTalentRankEffect(t.id, curRank);
        const nextEff = !maxed ? formatTalentRankEffect(t.id, curRank + 1) : "Rang Max";
        const pips = Array.from({ length: t.maxRank }, (_, i) =>
          `<span class="inline-block w-2.5 h-2.5 rounded-full border ${i < curRank ? "bg-amber-400 border-amber-200 shadow-[0_0_6px_rgba(251,191,36,0.7)]" : "bg-slate-800 border-slate-600"}"></span>`
        ).join("");
        const connectorTop = idx > 0
          ? `<div class="h-2.5 flex justify-center"><div class="w-0.5 h-full ${curRank > 0 || getTalentRank(talents[idx - 1].id) > 0 ? "bg-amber-400/70" : "bg-slate-700"}"></div></div>`
          : "";

        return `
          ${connectorTop}
          <div class="bg-[#131924] border ${curRank > 0 ? "border-amber-400/55" : "border-slate-700"} rounded-xl p-2.5 flex items-center justify-between gap-2">
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between gap-1.5 mb-0.5">
                <div class="flex items-center gap-1.5 min-w-0">
                  <span class="w-6 h-6 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center text-sm shrink-0">${t.icon}</span>
                  <span class="text-xs font-black text-white truncate">${t.name}</span>
                </div>
                <div class="flex items-center gap-1 shrink-0">${pips}</div>
              </div>
              <div class="text-[10px] text-slate-300 leading-snug">${t.desc}</div>
              <div class="flex flex-wrap items-center gap-1.5 mt-1.5 text-[9.5px] font-stat">
                <span class="px-1.5 py-0.5 rounded bg-slate-900 text-emerald-300 border border-slate-700">Actuel : ${curEff}</span>
                ${!maxed ? `<span class="px-1.5 py-0.5 rounded bg-purple-950/80 text-purple-200 border border-purple-500/40">→ ${nextEff}</span>` : `<span class="px-1.5 py-0.5 rounded bg-emerald-950/80 text-emerald-300 border border-emerald-500/40">✦ Maîtrisé</span>`}
              </div>
            </div>
            ${maxed ? `<span class="text-[10px] font-black text-emerald-400 px-2 shrink-0">MAX</span>` : `
              <button onclick="unlockTrainerTalent('${t.id}')" ${canBuy ? "" : "disabled"} class="rpg-btn rpg-btn-purple px-2.5 py-2 text-[10px] shrink-0 text-center leading-tight">
                🎓 ${nextCost} PMa<br/><span class="text-[8.5px] opacity-85">Rang ${curRank + 1}/${t.maxRank}</span>
              </button>
            `}
          </div>
        `;
      }).join("");

      return `
        <div class="rpg-panel p-3 mb-3">
          <div class="flex items-center justify-between mb-2">
            <span class="text-xs font-black ${br.color}">${br.name}</span>
            <span class="text-[9px] text-slate-400 font-stat">${talents.length} nœuds</span>
          </div>
          <div class="flex flex-col">${cards}</div>
        </div>
      `;
    }).join("");

    const totalPool = typeof getTotalTrainerTalentCost === "function" ? getTotalTrainerTalentCost() : 96;
    const spentPma = getSpentTrainerPma();
    const canResetTalents = spentPma > 0;

    el.innerHTML = `<div class="dojo-view-wrap">
      ${subNav}
      ${renderDojoBannerSVG("talents", { pma: state.pma, spent: spentPma, total: totalPool })}
      <div class="rpg-panel p-2.5 mb-3 flex items-center justify-between gap-2 text-xs">
        <div>
          <div class="text-slate-300 font-semibold">Réinitialisation de l'arbre</div>
          <div class="text-[9.5px] text-slate-400 font-stat">Rembourse 100% des PMa investis (${spentPma} PMa) • Dojos conservés</div>
        </div>
        <button onclick="openResetTalentsModal()" ${canResetTalents ? "" : "disabled"} class="rpg-btn rpg-btn-red px-2.5 py-1.5 text-[10px] shrink-0">
          ♻️ Réinitialiser
        </button>
      </div>
      ${branchesHtml}
    </div>`;
    return;
  }

  const dojoRecovPct = getTalentValue("dojo_recovery");
  const clearedIds = Array.isArray(state.dojoClearedIds) ? state.dojoClearedIds : [];
  const dojoClearedVal = Number.isFinite(state.dojoCleared) ? state.dojoCleared : -1;
  const rankLabel = dojoClearedVal >= 0 ? DOJO_TOURNAMENTS[Math.min(dojoClearedVal, DOJO_TOURNAMENTS.length - 1)].rank : "Aucun";
  const nextAvailableIdx = DOJO_TOURNAMENTS.find(dt => dt.reqClear <= dojoClearedVal && !clearedIds.includes(dt.idx))?.idx ?? -1;
  if (typeof MonsterSprites !== "undefined" && typeof MonsterSprites.preloadCombat === "function") {
    const preloadTarget = DOJO_TOURNAMENTS[nextAvailableIdx >= 0 ? nextAvailableIdx : 0];
    if (preloadTarget && Array.isArray(preloadTarget.rounds)) {
      const dojoPreloadUnits = [...(Array.isArray(state.party) ? state.party : [])];
      preloadTarget.rounds.forEach(rd => {
        if (Array.isArray(rd)) {
          rd.forEach(e => {
            const e1 = typeof getEvo1RequiredLevel === "function" ? getEvo1RequiredLevel(e.id) : 25;
            const e2 = typeof getEvo2Requirement === "function" ? getEvo2Requirement(e.id).reqLv : 38;
            const stg = e.lv >= e2 ? 2 : (e.lv >= e1 ? 1 : 0);
            dojoPreloadUnits.push({ speciesId: e.id, evoStage: stg, isShiny: false });
          });
        }
      });
      MonsterSprites.preloadCombat(dojoPreloadUnits);
    }
  }

  const cards = DOJO_TOURNAMENTS.map(dt => {
    const unlocked = dt.reqClear <= dojoClearedVal;
    const cleared = clearedIds.includes(dt.idx);
    const isNextTarget = unlocked && !cleared && dt.idx === nextAvailableIdx;
    const ruleCheck = checkPartyMeetsDojoRule(dt);

    const cardFrameClass = cleared
      ? "border-2 border-emerald-400/80 bg-emerald-950/15"
      : isNextTarget
        ? "border-2 border-[#f5b942] shadow-[0_0_16px_rgba(245,185,66,0.24)]"
        : unlocked
          ? "border border-amber-400/50"
          : "opacity-55 border border-slate-800";

    const statusHeaderBadge = cleared
      ? `<span class="text-[10px] px-2 py-0.5 rounded bg-emerald-950/90 border border-emerald-400 text-emerald-300 font-black tracking-wide">✓ VALIDÉ</span>`
      : isNextTarget
        ? `<span class="text-[10px] px-2 py-0.5 rounded bg-amber-950/90 border border-amber-400 text-amber-200 font-black">${dt.lvLabel}</span>`
        : unlocked
          ? `<span class="text-[10px] px-2 py-0.5 rounded bg-slate-800 border border-amber-400/40 text-amber-300 font-bold">${dt.lvLabel}</span>`
          : `<span class="text-[10px] px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-400 font-bold">🔒 ${dt.lvLabel}</span>`;

    return `
      <div class="rpg-panel dojo-tourney-card p-3 ${cardFrameClass}">
        <div class="flex items-center justify-between gap-2 min-w-0">
          <div class="flex items-center gap-2 min-w-0 flex-1">
            <span class="text-xs px-2 py-0.5 rounded font-black shrink-0 rank-${dt.rank === "G" ? "F" : dt.rank}">${dt.rank}</span>
            <span class="text-sm font-black ${unlocked ? "text-white" : "text-slate-400"} truncate">${dt.name}</span>
          </div>
          <div class="shrink-0">${statusHeaderBadge}</div>
        </div>
        <div class="text-[10px] ${unlocked ? "text-sky-300" : "text-slate-400"} font-bold leading-snug">📜 ${dt.ruleText}</div>
        <div class="text-[11px] text-slate-300 leading-snug">
          <span class="text-[#f5b942] font-bold">Récompense :</span> ${dt.gold} Or • ${cleared ? `<span class="text-slate-400 font-bold">0 PMa en rejeu</span>` : dt.unlockText}
        </div>
        ${!unlocked ? `<div class="text-[11px] text-slate-400 bg-slate-900/80 border border-slate-700/80 rounded px-2.5 py-1.5 font-bold flex items-center gap-1.5"><span>🔒</span><span>Vaincre le tournoi précédent pour débloquer</span></div>` :
          !ruleCheck.ok ? `<div class="text-[10px] text-rose-300 bg-rose-950/40 border border-rose-500/40 rounded px-2 py-1.5 leading-snug">⚠️ Équipe non conforme : ${ruleCheck.reason}</div>` : `
          <button type="button" onclick="startDojo(${dt.idx})" class="rpg-btn dojo-tourney-btn ${cleared ? "" : "rpg-btn-gold"} py-2 text-xs">
            🥋 ${cleared ? "Rejouer le tournoi" : "Participer au tournoi"}
          </button>
        `}
      </div>
    `;
  }).join("");

  el.innerHTML = `<div class="dojo-view-wrap">
    ${subNav}
    ${renderDojoBannerSVG("tournaments", { rankLabel })}
    <div class="rpg-panel p-2.5 flex items-center justify-between gap-2">
      <div class="text-[10px] text-slate-300 leading-snug">
        Récupération entre manches : <b class="text-emerald-300">+${dojoRecovPct}% PV/PM</b>
      </div>
      <button type="button" onclick="payFullInfirmary()" class="rpg-btn rpg-btn-emerald px-2.5 py-2 text-[10px] shrink-0">🏥 Infirmerie (${getInfirmaryCost()}🪙)</button>
    </div>
    ${cards}
  </div>`;
}

function unlockTrainerTalent(id) {
  const def = TRAINER_TALENTS[id];
  if (!def) return;
  const cur = getTalentRank(id);
  if (cur >= def.maxRank) return;
  const cost = def.costs[cur];
  if (state.pma < cost) return;
  state.pma -= cost;
  state.trainerTalents = state.trainerTalents || {};
  state.trainerTalents[id] = cur + 1;
  playSFX("heal");
  saveGame();
  updateHUD();
  showToast(`🎓 Talent "${def.name}" amélioré au Rang ${cur + 1} !`);
  renderCurrentTab();
}

function openResetTalentsModal() {
  if (isCombatAnimating()) {
    showToast("⏳ Résolution d'animation en cours : réinitialisation reportée.");
    return;
  }
  const spentPma = getSpentTrainerPma();
  if (spentPma <= 0) {
    showToast("ℹ️ Aucun talent investi à réinitialiser.");
    return;
  }
  playSFX("click");
  openModal(`
    <h3 class="text-sm font-black text-rose-400 mb-2">♻️ Réinitialiser l'Arbre du Dresseur ?</h3>
    <p class="text-xs text-slate-300 leading-relaxed mb-2">
      Cette action va <b class="text-white">effacer uniquement vos talents de Dresseur</b> et vous rembourser intégralement les <b class="text-purple-300">${spentPma} PMa</b> investis dans l'arbre.
    </p>
    <p class="text-[11px] text-emerald-200 bg-emerald-950/45 border border-emerald-500/40 rounded-lg p-2.5 mb-4">
      ✅ Votre progression dans l'<b>Arène (Dojo)</b> et vos tournois validés restent <b>intégralement conservés</b>. Vous pourrez redistribuer librement tous vos PMa.
    </p>
    <div class="flex gap-2">
      <button onclick="closeModal()" class="rpg-btn flex-1 py-2 text-xs">Annuler</button>
      <button onclick="executeResetTrainerTalents()" class="rpg-btn rpg-btn-red flex-1 py-2 text-xs">Confirmer le remboursement</button>
    </div>
  `);
}

function executeResetTrainerTalents() {
  if (isCombatAnimating()) {
    showToast("⏳ Résolution d'animation en cours : réinitialisation reportée.");
    return;
  }
  const spentPma = getSpentTrainerPma();
  if (spentPma <= 0) {
    closeModal();
    showToast("ℹ️ Aucun talent investi à réinitialiser.");
    return;
  }
  const currentPma = Math.max(0, Number(state.pma) || 0);
  state.trainerTalents = {};
  state.pma = currentPma + spentPma;
  playSFX("click");
  saveGame();
  updateHUD();
  closeModal();
  renderCurrentTab();
  showToast(`♻️ Talents réinitialisés : +${spentPma} PMa restitués (Dojos conservés) !`);
}

/* ============================================================================
   15. SYNTHESIS RECIPE BADGES & TAB HELPERS
   ============================================================================ */
function formatRecipeReqBadges(r) {
  const badges = [];
  if (r.reqEvoStage) {
    const roman = r.reqEvoStage === 2 ? "II" : "I";
    badges.push(`<span class="inline-block text-[9px] px-1.5 py-0.5 rounded bg-sky-950 border border-sky-400/60 text-sky-300 font-black">✨ Évo ${roman}</span>`);
  }
  if (r.reqMinLevel) {
    badges.push(`<span class="inline-block text-[9px] px-1.5 py-0.5 rounded bg-emerald-950 border border-emerald-400/60 text-emerald-300 font-black">Niv. ${r.reqMinLevel}+</span>`);
  }
  if (r.reqSeal === "gold") {
    badges.push(`<span class="inline-block text-[9px] px-1.5 py-0.5 rounded bg-amber-950 border border-amber-400 text-amber-300 font-black">👑 Sceau d'Or</span>`);
  } else if (r.reqSeal === "silver") {
    badges.push(`<span class="inline-block text-[9px] px-1.5 py-0.5 rounded bg-slate-800 border border-slate-300 text-slate-200 font-black">🥈 Sceau d'Argent</span>`);
  }
  return badges.length > 0 ? `<span class="inline-flex flex-wrap gap-1 ml-1 align-middle">${badges.join("")}</span>` : "";
}

function renderBestiaryBannerSVG(count, total, shinyCount = 0, seenCount = null) {
  const safeTotal = Math.max(1, Number(total) || 1);
  const safeCount = Math.max(0, Math.min(safeTotal, Number(count) || 0));
  const safeShiny = Math.max(0, Math.min(safeTotal, Number(shinyCount) || 0));
  const safeSeen = seenCount === null ? null : Math.max(safeCount, Math.min(safeTotal, Number(seenCount) || 0));
  const pct = Math.max(0, Math.min(100, Math.round((safeCount / safeTotal) * 100)));
  const barWidth = Math.max(0, Math.min(246, Math.round((safeCount / safeTotal) * 246)));
  return `
    <div class="relative rounded-xl overflow-hidden border border-amber-500/45 mb-2.5 shadow-md">
      <svg viewBox="0 0 400 64" class="w-full h-[64px] block">
        <defs>
          <linearGradient id="grimoireBgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#131024"/>
            <stop offset="55%" stop-color="#1e1b38"/>
            <stop offset="100%" stop-color="#111827"/>
          </linearGradient>
          <linearGradient id="grimoireGoldBar" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#f59e0b"/>
            <stop offset="50%" stop-color="#fde047"/>
            <stop offset="100%" stop-color="#34d399"/>
          </linearGradient>
        </defs>
        <rect width="400" height="64" fill="url(#grimoireBgGrad)"/>
        <g fill="#fde047" opacity="0.65">
          <circle cx="88" cy="12" r="1.4"/><circle cx="195" cy="10" r="1.1"/><circle cx="315" cy="14" r="1.5"/>
          <circle cx="368" cy="22" r="1.2"/><circle cx="348" cy="48" r="1.4"/><circle cx="382" cy="42" r="1"/>
        </g>
        <g transform="translate(14, 11)">
          <rect x="0" y="4" width="54" height="38" rx="4" fill="#78350f" stroke="#f5b942" stroke-width="1.4"/>
          <path d="M4,6 Q16,3 27,7 V40 Q16,36 4,39 Z" fill="#fef3c7"/>
          <path d="M50,6 Q38,3 27,7 V40 Q38,36 50,39 Z" fill="#fde68a"/>
          <line x1="27" y1="6" x2="27" y2="41" stroke="#b45309" stroke-width="1.5"/>
          <line x1="8" y1="14" x2="22" y2="14" stroke="#92400e" stroke-width="1.2"/>
          <line x1="8" y1="20" x2="21" y2="20" stroke="#92400e" stroke-width="1.2"/>
          <line x1="8" y1="26" x2="19" y2="26" stroke="#92400e" stroke-width="1.2"/>
          <polygon points="38,14 40,19 45,19 41,22 42,27 38,24 34,27 35,22 31,19 36,19" fill="#d97706"/>
        </g>
        <text x="80" y="23" font-size="12.5" font-weight="900" fill="#f5b942" letter-spacing="0.4">📖 GRIMOIRE DU BESTIAIRE</text>
        <text x="80" y="37" font-size="9.5" font-weight="800" fill="#e2e8f0">${safeCount}/${safeTotal} possédés${safeSeen !== null ? ` • 👁️ ${safeSeen} vus` : ""} • ✨ ${safeShiny} Shiny • ${pct}%</text>
        <rect x="80" y="44" width="246" height="7" rx="3.5" fill="#0f172a" stroke="#475569" stroke-width="0.9"/>
        ${barWidth > 0 ? `<rect x="80" y="44" width="${barWidth}" height="7" rx="3.5" fill="url(#grimoireGoldBar)"/>` : ""}
      </svg>
    </div>
  `;
}

function renderBestiary(el) {
  const all = Object.values(MONSTER_DB);
  const discoveredSet = getValidDiscoveredSet();
  const ownedSet = typeof getValidOwnedSpeciesSet === "function" ? getValidOwnedSpeciesSet() : discoveredSet;
  const shinySet = getOwnedShinySpeciesSet();
  const count = discoveredSet.size;
  const ownedCount = ownedSet.size;
  const seenOnlyCount = all.filter(sp => discoveredSet.has(sp.id) && !ownedSet.has(sp.id)).length;
  const unseenCount = Math.max(0, all.length - count);
  const shinyCount = shinySet.size;

  const filterKey = `${bestiaryStatusFilter}|${bestiaryRankFilter}`;
  if (filterKey !== bestiaryLastFilterKey) {
    bestiaryLastFilterKey = filterKey;
    bestiaryVisibleLimit = BESTIARY_PAGE_STEP;
  }

  const statusFiltered = all.filter(sp => {
    const owned = ownedSet.has(sp.id);
    const seen = discoveredSet.has(sp.id);
    if (bestiaryStatusFilter === "known") return owned;
    if (bestiaryStatusFilter === "seen") return seen && !owned;
    if (bestiaryStatusFilter === "missing") return !seen;
    if (bestiaryStatusFilter === "shiny") return shinySet.has(sp.id);
    return true;
  });

  const filtered = bestiaryRankFilter === "ALL"
    ? statusFiltered
    : statusFiltered.filter(sp => sp.rank === bestiaryRankFilter);

  const visibleList = filtered.slice(0, bestiaryVisibleLimit);
  const remainingCount = Math.max(0, filtered.length - visibleList.length);

  const grid = visibleList.length > 0
    ? visibleList.map(sp => {
        const owned = ownedSet.has(sp.id);
        const seen = discoveredSet.has(sp.id);
        const seenOnly = seen && !owned;
        const hasShiny = shinySet.has(sp.id);
        const showShinyCard = bestiaryStatusFilter === "shiny" && hasShiny && owned;
        const resEl = ELEMENTS[sp.resist];
        const foilClass = (owned && (sp.rank === "S" || sp.rank === "SS")) ? "tcg-foil-legend" : "";
        const cardBg = owned ? getFamilyBgClass(sp.family) : (seenOnly ? "bg-[#101829]" : "bg-[#0e1422]");
        const cardBorder = hasShiny && owned ? "border-amber-400/70" : (seenOnly ? "border-sky-800/75" : "border-slate-700/80");
        const topRight = owned
          ? `${hasShiny ? `<span title="Forme Shiny possédée">✨</span>` : ""}${resEl ? `<span>${resEl.icon}</span>` : `<span class="text-slate-400">${sp.family}</span>`}`
          : (seenOnly ? `<span class="text-sky-400/90" title="Croisé mais jamais possédé">👁️</span>` : `<span class="text-slate-600">🔒</span>`);
        const titleCls = owned ? "text-white" : (seenOnly ? "text-slate-200" : "text-slate-600");
        const titleText = (owned || seenOnly) ? sp.name : "???";
        const subCls = owned ? (hasShiny ? "text-amber-300" : "text-sky-300") : (seenOnly ? "text-sky-400/90" : "text-slate-600");
        const subText = owned
          ? (hasShiny ? `${sp.family} • ✨ Shiny` : `${sp.family} • 3 stades`)
          : (seenOnly ? "👁️ Croisé" : "Non découvert");
        return `
          <button onclick="openBestiaryDetail('${sp.id}', ${showShinyCard ? "true" : "false"})" class="tcg-card ${cardBg} ${foilClass} border ${cardBorder} p-2 flex flex-col items-center text-center">
            <div class="flex justify-between items-center w-full font-stat text-[10px] font-extrabold mb-1">
              <span class="px-1.5 py-0.5 rounded rank-${sp.rank}">${sp.rank}</span>
              <span class="inline-flex items-center gap-0.5">${topRight}</span>
            </div>
            <div class="tcg-sprite-well w-full py-1.5 flex items-center justify-center ${seenOnly ? "opacity-90" : ""}">
              ${renderMonsterSVG(sp.id, 42, !seen, showShinyCard, 0)}
            </div>
            <span class="text-[10px] font-extrabold mt-1.5 truncate w-full ${titleCls}">
              ${titleText}
            </span>
            <span class="text-[10px] ${subCls} mt-0.5">${subText}</span>
          </button>
        `;
      }).join("")
    : `<div class="col-span-3 text-center text-xs text-slate-400 py-5 bg-[#0f1624] rounded-xl border border-slate-800">Aucune espèce ne correspond à ces filtres.</div>`;

  const paginationHtml = remainingCount > 0
    ? `<div class="mt-2.5 flex items-center justify-center gap-2">
         <button onclick="bestiaryVisibleLimit += ${BESTIARY_PAGE_STEP}; playSFX('click'); renderCurrentTab();" class="rpg-btn rpg-btn-gold px-3 py-1.5 text-[11px]">
           Afficher +${Math.min(BESTIARY_PAGE_STEP, remainingCount)} (${visibleList.length}/${filtered.length})
         </button>
         <button onclick="bestiaryVisibleLimit = ${filtered.length}; playSFX('click'); renderCurrentTab();" class="rpg-btn px-3 py-1.5 text-[11px]">
           Tout afficher (${filtered.length})
         </button>
       </div>`
    : (filtered.length > BESTIARY_PAGE_STEP
        ? `<div class="mt-2 text-center text-[10px] text-slate-400 font-stat">${filtered.length}/${filtered.length} espèces affichées</div>`
        : "");

  const claimedMilestones = Array.isArray(state.claimedBestiaryMilestones) ? state.claimedBestiaryMilestones : [];
  const nextMilestone = BESTIARY_MILESTONES.find(m => !claimedMilestones.includes(m.count));
  const milestoneCalloutHtml = nextMilestone
    ? `<div class="mb-2.5 px-2.5 py-1.5 rounded-lg bg-amber-950/45 border border-amber-500/40 text-[10px] text-amber-100 flex items-center justify-between gap-1.5 flex-wrap">
         <span>🏆 Prochain palier (<b class="text-[#f5b942]">${nextMilestone.label}</b> • ${count}/${nextMilestone.count}) :</span>
         <span class="font-extrabold text-emerald-300">${nextMilestone.rewardText}</span>
       </div>`
    : `<div class="mb-2.5 px-2.5 py-1.5 rounded-lg bg-emerald-950/45 border border-emerald-500/40 text-[10px] text-emerald-200 font-bold text-center">
         🏆 Tous les paliers de collection du Bestiaire (${BESTIARY_MILESTONES.length}/${BESTIARY_MILESTONES.length}) sont débloqués !
       </div>`;

  const statusTabsHtml = `
    <div class="grid grid-cols-5 gap-1 mb-2">
      <button onclick="bestiaryStatusFilter='all'; playSFX('click'); renderCurrentTab();" class="subtab-pill !px-1 text-[9.5px] ${bestiaryStatusFilter === "all" ? "subtab-pill-active" : ""}">
        Tous
      </button>
      <button onclick="bestiaryStatusFilter='known'; playSFX('click'); renderCurrentTab();" class="subtab-pill !px-1 text-[9.5px] ${bestiaryStatusFilter === "known" ? "subtab-pill-active" : ""}" title="Monstres possédés (fiche débloquée)">
        ✓ ${ownedCount}
      </button>
      <button onclick="bestiaryStatusFilter='seen'; playSFX('click'); renderCurrentTab();" class="subtab-pill !px-1 text-[9.5px] ${bestiaryStatusFilter === "seen" ? "subtab-pill-active" : ""}" title="Monstres croisés uniquement">
        👁️ ${seenOnlyCount}
      </button>
      <button onclick="bestiaryStatusFilter='missing'; playSFX('click'); renderCurrentTab();" class="subtab-pill !px-1 text-[9.5px] ${bestiaryStatusFilter === "missing" ? "subtab-pill-active" : ""}" title="Monstres non découverts">
        ❓ ${unseenCount}
      </button>
      <button onclick="bestiaryStatusFilter='shiny'; playSFX('click'); renderCurrentTab();" class="subtab-pill !px-1 text-[9.5px] ${bestiaryStatusFilter === "shiny" ? "subtab-pill-active" : ""}" title="Formes Shiny possédées">
        ✨ ${shinyCount}
      </button>
    </div>
  `;

  const filterBar = RANK_FILTER_LIST.map(rk => {
    const active = bestiaryRankFilter === rk;
    const subAll = rk === "ALL" ? all : all.filter(s => s.rank === rk);
    const subOwned = subAll.filter(s => ownedSet.has(s.id)).length;
    return `
      <button onclick="bestiaryRankFilter='${rk}'; playSFX('click'); renderCurrentTab();" class="rpg-btn px-2 py-1 text-[10px] ${active ? "rpg-btn-gold font-black" : "text-slate-300"}">
        ${rk === "ALL" ? "Tous" : rk} <span class="text-[10px] opacity-80">(${subOwned}/${subAll.length})</span>
      </button>
    `;
  }).join("");

  el.innerHTML = `
    <div class="rpg-panel p-3 mb-2.5">
      ${renderBestiaryBannerSVG(ownedCount, all.length, shinyCount, count)}
      ${milestoneCalloutHtml}
      ${statusTabsHtml}
      <div class="flex flex-wrap gap-1">${filterBar}</div>
    </div>
    <div class="grid grid-cols-3 gap-2">${grid}</div>
    ${paginationHtml}
  `;
}

function openBestiaryDetail(id, previewShiny = false, previewStage = 0) {
  const sp = MONSTER_DB[id];
  if (!sp) return;
  playSFX("click");
  const discoveredSet = getValidDiscoveredSet();
  const ownedSet = typeof getValidOwnedSpeciesSet === "function" ? getValidOwnedSpeciesSet() : discoveredSet;
  const shinySet = getOwnedShinySpeciesSet();
  const owned = ownedSet.has(id);
  const seen = discoveredSet.has(id);
  const hasShiny = shinySet.has(id) && owned;
  const showShiny = Boolean(previewShiny) && owned;
  const activeStage = owned ? Math.max(0, Math.min(2, Number(previewStage) || 0)) : 0;

  if (!owned) {
    const titleText = seen ? sp.name : "Espèce Inconnue";
    const statusBadge = seen
      ? `<span class="text-[10px] px-2 py-0.5 rounded bg-sky-950/90 border border-sky-400/60 text-sky-200 font-bold">👁️ Croisé</span>`
      : `<span class="text-[10px] px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-400 font-bold">🔒 Non découvert</span>`;
    const lockMsg = seen
      ? "Vous avez déjà croisé ce monstre, mais vous ne l'avez encore jamais possédé. Dressez-le ou obtenez-le par Synthèse pour débloquer sa fiche complète."
      : "Espèce encore jamais rencontrée. Explorez l'Aventure ou expérimentez la Synthèse pour la découvrir.";
    openModal(`
      <div class="text-center">
        <div class="flex justify-center mb-2">${renderMonsterSVG(id, 64, !seen, false, 0)}</div>
        <div class="flex items-center justify-center flex-wrap gap-1">
          <span class="text-[10px] px-2 py-0.5 rounded font-black rank-${sp.rank}">Rang ${sp.rank}</span>
          ${statusBadge}
        </div>
        <h3 class="text-base font-black ${seen ? "text-white" : "text-slate-400"} mt-1.5">${titleText}</h3>
      </div>
      <div class="mt-3 bg-[#131924] p-3 rounded-xl border border-slate-700/90 text-center">
        <div class="text-xs font-black text-amber-300 mb-1">🔒 Fiche verrouillée</div>
        <p class="text-[11px] text-slate-300 leading-snug">${lockMsg}</p>
      </div>
      <button onclick="closeModal()" class="rpg-btn w-full py-2 text-xs mt-3">Fermer</button>
    `, true);
    return;
  }

  const famTrait = FAMILY_TRAITS[sp.family] || FAMILY_TRAITS["???"] || { name: "Aucun", desc: "—" };
  const discoveredRecipes = Array.isArray(state.discoveredRecipes) ? state.discoveredRecipes : [];
  const recipes = Array.isArray(SYNTHESIS_RECIPES) ? SYNTHESIS_RECIPES.filter(r => r && r.result === id) : [];
  const recHtml = recipes.length > 0
    ? recipes.map(r => {
        const key = [r.p1, r.p2].sort().join("+") + "->" + r.result;
        const unlocked = discoveredRecipes.includes(key);
        const reqBadges = unlocked ? formatRecipeReqBadges(r) : "";
        const p1Name = (MONSTER_DB[r.p1] && MONSTER_DB[r.p1].name) || r.p1 || "???";
        const p2Name = (MONSTER_DB[r.p2] && MONSTER_DB[r.p2].name) || r.p2 || "???";
        return unlocked
          ? `<div class="text-[11px] text-amber-200 py-0.5">• ${p1Name} + ${p2Name}${reqBadges}</div>`
          : `<div class="text-[11px] text-slate-400 italic py-0.5">• Indice : ${r.hint || "Recette secrète à découvrir."}</div>`;
      }).join("")
    : `<div class="text-[11px] text-slate-400">Aucune recette unique (sauvage ou synthèse générique).</div>`;

  const weakEl = ELEMENTS[sp.weak] || { icon: "❔", name: sp.weak || "Inconnu" };
  const resEl = ELEMENTS[sp.resist] || { icon: "❔", name: sp.resist || "Inconnu" };
  const traitInfo = sp.trait || { name: "Aucun", desc: "Aucun trait particulier." };
  const archInfo = LEADER_ARCHETYPES[sp.archetype] || LEADER_ARCHETYPES.striker || { icon: "⚔️", name: "Assaut", desc: "" };
  const nativeTreeInfo = SKILL_TREES[sp.nativeTree] || { name: sp.nativeTree || "Inconnu" };
  const obt = typeof getSpeciesObtainability === "function"
    ? getSpeciesObtainability(id)
    : { wild: false, fullLabel: "Synthèse uniquement" };

  const stagesHtml = `
    <div class="mt-3 bg-[#131924] p-2.5 rounded border border-slate-700">
      <div class="text-[10px] font-black text-sky-300 uppercase mb-2 text-center">Lignée Évolutive (3 Stades${showShiny ? " • ✨ Shiny" : ""})</div>
      <div class="grid grid-cols-3 gap-1.5 text-center">
        ${[0, 1, 2].map(stg => {
          const cfg = EVO_CONFIG[stg] || { label: `Stade ${stg}`, reqLv: 0, bonusPct: 0 };
          const sName = getMonsterDisplayName(id, stg, false);
          return `
            <div onclick="openBestiaryDetail('${id}', ${showShiny ? "true" : "false"}, ${stg})" role="button" tabindex="0" class="cursor-pointer bg-[#0f131a] p-1.5 rounded border ${activeStage === stg ? "ring-1 ring-amber-400 border-amber-400" : (stg === 2 ? "border-amber-500/60" : stg === 1 ? "border-sky-500/50" : "border-slate-800")} flex flex-col items-center transition-all">
              <span class="text-[9px] font-black ${stg === 2 ? "text-amber-300" : stg === 1 ? "text-sky-300" : "text-slate-400"}">${cfg.label}</span>
              <div class="my-1">${renderMonsterSVG(id, 38, false, showShiny, stg)}</div>
              <div class="text-[9px] font-bold text-white leading-tight">${sName}</div>
              <div class="text-[8px] text-emerald-400 mt-0.5">${stg === 0 ? "Base" : (stg === 1 ? `Niv.${typeof getEvo1RequiredLevel === "function" ? getEvo1RequiredLevel(id) : cfg.reqLv} (+${cfg.bonusPct}%)` : `Niv.${typeof getEvo2Requirement === "function" ? getEvo2Requirement(id).reqLv : cfg.reqLv} (+${cfg.bonusPct}%)`)}</div>
            </div>
          `;
        }).join("")}
      </div>
    </div>
  `;

  const activeStageLabel = (EVO_CONFIG[activeStage] && EVO_CONFIG[activeStage].label) || (activeStage === 0 ? "Base" : `Évo ${activeStage}`);
  const activeStageName = getMonsterDisplayName(id, activeStage, false);

  openModal(`
    <div class="text-center">
      <div class="flex justify-center mb-2">${renderMonsterSVG(id, 64, false, showShiny, activeStage)}</div>
      <div class="flex items-center justify-center flex-wrap gap-1">
        <span class="text-[10px] px-2 py-0.5 rounded font-black rank-${sp.rank}">Rang ${sp.rank}</span>
        <span class="text-[10px] px-2 py-0.5 rounded bg-sky-500/20 border border-sky-400/60 text-sky-200 font-bold">${activeStageLabel}</span>
        ${(sp.size || 1) >= 2 ? `<span class="text-[10px] px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400 text-amber-300 font-black">[${sp.size} Cases]</span>` : ""}
        ${hasShiny ? `<span class="text-[10px] px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400 text-amber-200 font-black">✨ Shiny possédé</span>` : ""}
      </div>
      <h3 class="text-base font-black text-white mt-1">${activeStageName}</h3>
      ${activeStage > 0 ? `<div class="text-[10px] text-slate-400">Espèce de base : <span class="text-slate-200 font-semibold">${sp.name}</span></div>` : ""}
      <div class="text-xs text-slate-400">${sp.family} • ${obt.wild ? `🗺️ Aventure : ${obt.fullLabel}` : "🧬 Synthèse uniquement"}</div>
      <div class="mt-2 flex items-center justify-center flex-wrap gap-1">
        ${[0, 1, 2].map(stg => {
          const lbl = stg === 0 ? "Base" : (stg === 1 ? "Évo I" : "Évo II");
          return `<button onclick="openBestiaryDetail('${id}', ${showShiny ? "true" : "false"}, ${stg})" class="rpg-btn ${activeStage === stg ? "rpg-btn-gold font-black" : "text-slate-300"} px-2 py-1 text-[10px]">${lbl}</button>`;
        }).join("")}
        <button onclick="openBestiaryDetail('${id}', ${showShiny ? "false" : "true"}, ${activeStage})" class="rpg-btn ${showShiny ? "rpg-btn-gold" : ""} px-2.5 py-1 text-[10px]">
          ${showShiny ? "🎨 Normale" : "✨ Shiny"}
        </button>
      </div>
      ${(sp.rank === "S" || sp.rank === "SS" || sp.untameable === true) ? `<div class="text-[11px] text-rose-300 font-black mt-1">🔒 Indressable (Synthèse requise)</div>` : ""}
    </div>
    ${stagesHtml}
    <div class="mt-2.5 bg-[#131924] p-2.5 rounded border border-slate-700 text-xs space-y-1">
      <div class="flex justify-between text-[11px] pb-1 border-b border-slate-800">
        <span class="text-rose-300">Faiblesse : ${weakEl.icon} ${weakEl.name}</span>
        <span class="text-sky-300">Résistance : ${resEl.icon} ${resEl.name}</span>
      </div>
      <div><span class="text-[#f5b942] font-extrabold">✦ Trait inné : ${traitInfo.name}</span> — <span class="text-slate-200 text-[11px]">${traitInfo.desc}</span></div>
      <div><span class="text-sky-300 font-extrabold">🧬 Trait de famille (${sp.family}) : ${famTrait.name}</span> — <span class="text-slate-200 text-[11px]">${famTrait.desc}</span></div>
      <div><span class="text-amber-300 font-extrabold">${archInfo.icon} Archétype Chef : ${archInfo.name}</span> — <span class="text-slate-200 text-[11px]">${archInfo.desc}</span></div>
      <div class="text-emerald-300 text-[11px]">Arbre natif : ${nativeTreeInfo.name}</div>
    </div>
    <div class="mt-2.5 bg-[#131924] p-2.5 rounded border border-slate-700">
      <div class="text-xs font-bold text-slate-300 mb-1">Recettes de Synthèse :</div>
      ${recHtml}
    </div>
    <button onclick="closeModal()" class="rpg-btn w-full py-2 text-xs mt-3">Fermer</button>
  `, true);
}

/* ============================================================================
   18. SAVE / EXPORT / IMPORT MODAL
   ============================================================================ */
function openSaveModal() {
  playSFX("click");
  let code = "";
  try {
    code = encodeSaveBase64Utf8(JSON.stringify(state));
  } catch (e) {
    showToast("❌ Impossible de générer le code de sauvegarde.");
    return;
  }
  openModal(`
    <h3 class="text-sm font-black text-[#f5b942] mb-2">💾 Sauvegarde & Transfert (V7.8)</h3>
    <p class="text-[11px] text-slate-300 mb-2">La partie est sauvegardée automatiquement sur cet appareil. Copiez ce code pour la transférer ailleurs :</p>
    <textarea id="save-code-box" class="w-full h-20 bg-[#0f131a] border border-slate-700 rounded p-2 text-[10px] text-emerald-300 font-mono" readonly>${code}</textarea>
    <button onclick="copySaveCode()" class="rpg-btn rpg-btn-gold w-full py-1.5 text-xs mt-1.5 mb-3">📋 Copier le code</button>

    <div class="text-[11px] font-bold text-slate-300 mb-1">Importer un code de sauvegarde :</div>
    <textarea id="import-code-box" placeholder="Collez votre code ici..." class="w-full h-16 bg-[#0f131a] border border-slate-700 rounded p-2 text-[10px] text-white font-mono"></textarea>
    <button onclick="importSaveCode()" class="rpg-btn rpg-btn-emerald w-full py-1.5 text-xs mt-1.5 mb-3">📥 Importer</button>

    <div class="mb-3 pt-2 border-t border-slate-700">
      <button type="button" onclick="const p=document.getElementById('danger-zone-panel');if(p){p.classList.toggle('hidden');}" class="rpg-btn w-full py-1.5 text-xs text-amber-300 flex items-center justify-between px-3">
        <span>⚙️ Options avancées / Zone dangereuse</span>
        <span class="text-[10px]">▼</span>
      </button>
      <div id="danger-zone-panel" class="hidden mt-2 p-2.5 rounded bg-rose-950/40 border border-rose-800/60">
        <p class="text-[10px] text-rose-200 mb-2">Action irréversible : efface la progression en cours et démarre une nouvelle partie.</p>
        <button type="button" onclick="confirmResetGame()" class="rpg-btn rpg-btn-red w-full py-1.5 text-xs">🗑️ Réinitialiser la sauvegarde (Nouvelle partie)</button>
      </div>
    </div>

    <div class="flex gap-2">
      <button onclick="closeModal()" class="rpg-btn flex-1 py-1.5 text-xs">Fermer</button>
    </div>
  `);
}

async function copySaveCode() {
  const box = document.getElementById("save-code-box");
  if (!box) return;
  box.focus();
  box.select();
  try {
    box.setSelectionRange(0, box.value.length);
  } catch (_) {}

  let copied = false;
  try {
    copied = Boolean(document.execCommand("copy"));
  } catch (_) {
    copied = false;
  }

  if (!copied && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    try {
      await navigator.clipboard.writeText(box.value);
      copied = true;
    } catch (_) {
      copied = false;
    }
  }

  playSFX("click");
  showToast(copied ? "📋 Code de sauvegarde copié !" : "📋 Code sélectionné : utilisez le menu Copier.");
}

function importSaveCode() {
  if (isCombatAnimating()) {
    showToast("⏳ Résolution d'animation en cours : import reporté.");
    return;
  }
  try {
    const box = document.getElementById("import-code-box");
    const raw = (box ? box.value : "").trim();
    if (!raw) throw new Error("Empty");
    const parsed = JSON.parse(decodeSaveBase64Utf8(raw));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Invalid");
    if (!Array.isArray(parsed.party) || parsed.party.length === 0) throw new Error("InvalidParty");
    const validSpecies = (list) => Array.isArray(list) && list.every(m => m && typeof m === "object" && typeof m.speciesId === "string" && Boolean(MONSTER_DB[m.speciesId]));
    if (!validSpecies(parsed.party)) throw new Error("InvalidPartySpecies");
    if (parsed.reserve !== undefined && (!Array.isArray(parsed.reserve) || !validSpecies(parsed.reserve))) throw new Error("InvalidReserve");
    sanitizeImportedUids(parsed);
    cleanupActiveModesForResetOrImport();
    state = migrateState(parsed);
    ensurePartySlotsAndLeaderConsistent();
    saveGame();
    updateHUD();
    closeModal();
    if (typeof window.returnToVillageSpawn === "function") window.returnToVillageSpawn("plaza", { silent: true });
    else switchTab("hq");
    playSFX("heal");
    showToast("✅ Sauvegarde V8.0 importée !");
  } catch (e) {
    showToast("❌ Code de sauvegarde invalide.");
  }
}

function executeResetGameConfirmed() {
  if (isCombatAnimating()) {
    showToast("⏳ Résolution d'animation en cours : réinitialisation reportée.");
    return;
  }
  cleanupActiveModesForResetOrImport();
  initNewGame();
  ensurePartySlotsAndLeaderConsistent();
  saveGame();
  closeModal();
  if (typeof window.returnToVillageSpawn === "function") window.returnToVillageSpawn("plaza", { silent: true });
  else switchTab("hq");
  showToast("Nouvelle partie lancée !");
}

function confirmResetGame() {
  if (isCombatAnimating()) {
    showToast("⏳ Résolution d'animation en cours : réinitialisation bloquée.");
    return;
  }
  openModal(`
    <h3 class="text-sm font-black text-rose-400 mb-2">⚠️ Réinitialiser la partie ?</h3>
    <p class="text-xs text-slate-300 mb-4">Toute votre progression actuelle sera effacée.</p>
    <div class="flex gap-2">
      <button onclick="closeModal()" class="rpg-btn flex-1 py-2 text-xs">Annuler</button>
      <button onclick="executeResetGameConfirmed()" class="rpg-btn rpg-btn-red flex-1 py-2 text-xs">Confirmer</button>
    </div>
  `);
}

/* ============================================================================
   19. BOOTSTRAP
   ============================================================================ */
let _saBootDone = false;
function _saRunInitialBoot() {
  if (_saBootDone) return;
  _saBootDone = true;
  loadGame();
  updateHUD();
  if (typeof window.returnToVillageSpawn === "function") {
    window.returnToVillageSpawn("plaza", { boot: true, silent: true });
  } else {
    switchTab("hq", { silent: true });
  }
}
if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", _saRunInitialBoot, { once: true });
  } else {
    setTimeout(_saRunInitialBoot, 0);
  }
}
window.addEventListener("load", _saRunInitialBoot, { once: true });


/* ============================================================================
   20. HELP & QUICK ENCYCLOPEDIA MODAL (4 VISUAL TABS)
   ============================================================================ */
let helpModalTab = "combat";

function openHelpModal(tab = null) {
  if (tab) helpModalTab = tab;
  playSFX("click");

  const tabs = [
    { id: "combat", label: "⚔️ Combat" },
    { id: "synth", label: "🧬 Synthèse" },
    { id: "camp", label: "🏥 Camp" },
    { id: "explore", label: "🗺️ Exploration" }
  ];

  const evo1Pct = (typeof EVO_CONFIG === "object" && EVO_CONFIG[1] && Number.isFinite(EVO_CONFIG[1].bonusPct)) ? EVO_CONFIG[1].bonusPct : 18;
  const evo2Pct = (typeof EVO_CONFIG === "object" && EVO_CONFIG[2] && Number.isFinite(EVO_CONFIG[2].bonusPct)) ? EVO_CONFIG[2].bonusPct : 38;

  let bodyHtml = "";
  if (helpModalTab === "combat") {
    bodyHtml = `
      <div class="space-y-2.5 text-xs text-slate-200">
        <div class="bg-[#0e1422] p-2.5 rounded-xl border border-slate-700/80">
          <div class="font-extrabold text-[#f5b942] mb-1">⚡ Ordre des tours & Chef d'équipe</div>
          <p class="text-[11px] text-slate-300 leading-relaxed">L'ordre d'action dépend de la statistique <b>AGI</b> de chaque combattant. Le monstre placé en <b>position 1</b> est le <b>Chef d'équipe</b> et diffuse son aura d'archétype (Assaut, Bastion ou Célérité) à tout le groupe.</p>
        </div>
        <div class="bg-[#0e1422] p-2.5 rounded-xl border border-slate-700/80">
          <div class="font-extrabold text-sky-300 mb-1">🎯 Faiblesses, Combos & Postures Tactiques</div>
          <p class="text-[11px] text-slate-300 leading-relaxed">Frapper la <b>Faiblesse élémentaire</b> d'un ennemi ou réussir un <b>Coup Critique</b> inflige des dégâts accrus et déclenche une <b>Action Bonus</b> (1 fois par tour). Enchaînez deux éléments complémentaires sur une cible pour déclencher un <b>Combo Élémentaire</b>, et adaptez votre <b>Posture Tactique</b> (Assaut, Équilibrée, Bastion) selon le duel.</p>
        </div>
        <div class="bg-[#0e1422] p-2.5 rounded-xl border border-slate-700/80">
          <div class="font-extrabold text-orange-300 mb-1">🔥 Tension & Jauge d'Équipe</div>
          <p class="text-[11px] text-slate-300 leading-relaxed">L'action <b>Tension</b> augmente la puissance de la prochaine attaque (5 → 20 → 50 → 100) et renforce fortement le <b>Dressage</b>. Chaque tour charge la <b>Jauge Collective (100%)</b> permettant un Ordre Collectif gratuit (Assaut Critique, Bastion Vital ou Appel du Dompteur).</p>
        </div>
      </div>
    `;
  } else if (helpModalTab === "synth") {
    bodyHtml = `
      <div class="space-y-2.5 text-xs text-slate-200">
        <div class="bg-[#0e1422] p-2.5 rounded-xl border border-slate-700/80">
          <div class="font-extrabold text-[#f5b942] mb-1">🧬 Montée de rang, Recettes & Hérédité Shiny</div>
          <p class="text-[11px] text-slate-300 leading-relaxed">Fusionnez 2 parents (Niv. 10+) pour obtenir un enfant Niv. 1 avec un bonus <b>+Génération</b> (jusqu'à <b>+50</b> : stats jusqu'à +22,5%, Niv. max 99, +25% XP et +10 PC naissance) et une part des stats et PC parentaux (50% par parent sur les arbres retenus). La <b>Synthèse générique</b> suit le <b>rang du meilleur parent</b> (max A, hors géants 2 cases) ; montez de rang via <b>dressage</b> ou <b>Recettes Spéciales</b>. Un parent <b>Shiny ✨</b> transmet une chance accrue d'<b>Hérédité Shiny</b>.</p>
        </div>
        <div class="bg-[#0e1422] p-2.5 rounded-xl border border-slate-700/80">
          <div class="font-extrabold text-sky-300 mb-1">✨ Évolution (Évo I & Évo II)</div>
          <p class="text-[11px] text-slate-300 leading-relaxed">L'<b>Évo I (+${evo1Pct}% stats)</b> se débloque selon un seuil de niveau propre au rang et à l'espèce, et l'<b>Évo II (+${evo2Pct}% stats)</b> exige d'atteindre le niveau requis ainsi que les <b>Joyaux d'Évolution</b> correspondants (<b>Bleu</b>, <b>Rouge</b>, <b>Doré</b> ou <b>Prisme-Arc</b> dès l'étage 25 de la Tour).</p>
        </div>
        <div class="bg-[#0e1422] p-2.5 rounded-xl border border-slate-700/80">
          <div class="font-extrabold text-amber-300 mb-1">👑 Sceaux Argent/Or & Monstres Multi-cases</div>
          <p class="text-[11px] text-slate-300 leading-relaxed">Fusionner deux parents en <b>Évo I</b> confère un <b>Sceau Argent (+6% stats, +1 Gén.)</b> ; deux parents en <b>Évo II</b> confèrent un <b>Sceau Or (+12% stats, +2 Gén. + Passif Élite)</b>. L'<b>Essence Prismatique</b> garantit la transmission Shiny en Synthèse (avec au moins un parent Shiny). Certains géants (A/S/SS) occupent <b>2 ou 3 cases</b> d'équipe et jouent autant d'actions par tour.</p>
        </div>
      </div>
    `;
  } else if (helpModalTab === "camp") {
    bodyHtml = `
      <div class="space-y-2.5 text-xs text-slate-200">
        <div class="bg-[#0e1422] p-2.5 rounded-xl border border-slate-700/80">
          <div class="font-extrabold text-amber-300 mb-1">🏡 Village Central 2D & Panneau des Quêtes</div>
          <p class="text-[11px] text-slate-300 leading-relaxed">Promenez-vous librement dans le <b>Village 2D</b> pour visiter les 8 lieux interactifs, dialoguer avec les <b>PNJ résidents</b> et réclamer vos 3 contrats actifs au <b>Panneau des Quêtes</b> (Or, Éclats d'Éveil et objets).</p>
        </div>
        <div class="bg-[#0e1422] p-2.5 rounded-xl border border-slate-700/80">
          <div class="font-extrabold text-rose-300 mb-1">🏥 Blessures, Convalescence & Chambre Forte</div>
          <p class="text-[11px] text-slate-300 leading-relaxed">En cas de défaite en Aventure, vos monstres K.O. subissent une <b>Blessure (-25% toutes stats pendant 2 combats)</b> et vous perdez 50% de l'Or non sécurisé (jusqu'à <b>82%</b> protégé par la <b>Chambre Forte</b>). L'<b>Infirmerie</b> restaure 100% et lève la Convalescence ; le <b>Soin de Secours</b> est gratuit mais applique -50% Or/XP pendant 2 combats.</p>
        </div>
        <div class="bg-[#0e1422] p-2.5 rounded-xl border border-slate-700/80">
          <div class="font-extrabold text-emerald-300 mb-1">🏰 Bâtiments du QG</div>
          <p class="text-[11px] text-slate-300 leading-relaxed">Améliorez le <b>Camp d'Entraînement</b> (XP passif de réserve), la <b>Forge</b> (renforcement d'équipements jusqu'à +10) et la <b>Cabane à Gluants</b> (bonus d'Or et objets gratuits).</p>
        </div>
      </div>
    `;
  } else {
    bodyHtml = `
      <div class="space-y-2.5 text-xs text-slate-200">
        <div class="bg-[#0e1422] p-2.5 rounded-xl border border-slate-700/80">
          <div class="font-extrabold text-amber-300 mb-1">📦 Exploration & Coffres à sécuriser</div>
          <p class="text-[11px] text-slate-300 leading-relaxed">Explorez les 7 régions multi-secteurs sur la carte 2D pour ouvrir des coffres, activer des points d'intérêt et dresser des monstres sauvages. Revenez au <b>Campement</b> (ou battez le Boss régional pour débloquer la sortie directe) ou utilisez <b>Téléportation de Carte</b> (Dojo → Talents) pour sécuriser votre butin.</p>
        </div>
        <div class="bg-[#0e1422] p-2.5 rounded-xl border border-slate-700/80">
          <div class="font-extrabold text-cyan-300 mb-1">🗼 Tour d'Éveil (Stop ou Encore) & Prisme-Arc</div>
          <p class="text-[11px] text-slate-300 leading-relaxed">Accessible depuis le <b>Dojo</b> : gravissez des donjons générés aléatoirement pour récolter des <b>Éclats d'Éveil 💠</b> et des Joyaux d'Évolution — dont les rares <b>Joyaux Prisme-Arc dès l'étage 25</b> (requis pour l'Évo II des Rangs SS). Choisissez <b>STOP</b> pour encaisser 100% du coffre + XP Chef, ou <b>ENCORE</b> au risque d'en perdre 75% en cas de chute.</p>
        </div>
      </div>
    `;
  }

  openModal(`
    <div class="flex items-center justify-between mb-2.5">
      <div class="flex items-center gap-1.5">
        <span class="text-base">📘</span>
        <h3 class="text-sm font-extrabold text-[#f5b942]">Encyclopédie & Guide Rapide</h3>
      </div>
      <button onclick="closeModal()" class="rpg-btn px-2 py-0.5 text-xs">✖</button>
    </div>
    <div class="grid grid-cols-4 gap-1 mb-3">
      ${tabs.map(t => `
        <button onclick="openHelpModal('${t.id}')" class="rpg-btn py-1.5 px-1 text-[10px] ${helpModalTab === t.id ? "rpg-btn-gold font-extrabold" : "text-slate-300"}">
          ${t.label}
        </button>
      `).join("")}
    </div>
    ${bodyHtml}
    <button onclick="closeModal()" class="rpg-btn rpg-btn-gold w-full py-2 text-xs mt-3.5">Fermer le Guide</button>
  `, true);
}
