/* État UX local de l'onglet Équipe : permutation guidée et cache de fiche. */
let teamSwapTargetUid = null;
let teamDetailHtmlCache = {};

function isTeamRosterLocked() {
  const inExplore = typeof WorldExplore !== "undefined" && WorldExplore && typeof WorldExplore.isActive === "function" && WorldExplore.isActive();
  const inCombat = typeof combat !== "undefined" && Boolean(combat);
  return Boolean(inExplore || inCombat);
}

function openTeamDetailModal(id) {
  selectedTeamMonsterUid = id;
  renderCurrentTab();
  const html = teamDetailHtmlCache[id];
  if (!html) return;
  openModal(`<div class="text-left"><div class="flex items-center justify-between gap-2 mb-2"><h3 class="text-sm font-black text-amber-300">📋 Fiche du monstre</h3><button onclick="closeModal()" class="rpg-btn px-2 py-1 text-[10px]">Fermer</button></div><div id="team-detail-modal-body" data-mon-uid="${id}">${html}</div></div>`);
}

function openTeamReplacePicker(partyUid) {
  if (isTeamRosterLocked()) {
    showToast("🔒 Impossible de changer vos monstres en expédition ! Retournez au Village.");
    return;
  }
  const options = state.reserve.map(mon => {
    const name = getMonsterDisplayName(mon.speciesId, mon.evoStage || 0, false);
    const pSize = MONSTER_DB[state.party.find(m => m.uid === partyUid)?.speciesId]?.size || 0;
    const rSize = MONSTER_DB[mon.speciesId]?.size || 1;
    const canSwap = partyUid
      ? getPartyUsedSlots() - pSize + rSize <= 3
      : getPartyUsedSlots() + rSize <= 3;
    const action = partyUid
      ? `quickSwapMonsters('${partyUid}','${mon.uid}')`
      : `closeModal(); moveToParty('${mon.uid}')`;
    return `<button onclick="${action}" ${canSwap ? "" : "disabled"} class="rpg-btn w-full text-left px-3 py-2 text-xs">${name} • N.${mon.level} • ${rSize} case${rSize > 1 ? "s" : ""}</button>`;
  }).join("");
  openModal(`<div class="text-left"><h3 class="text-sm font-black text-sky-300 mb-2">Remplacer cet équipier</h3><div class="space-y-2 max-h-[55vh] overflow-y-auto">${options || '<p class="text-xs text-slate-400">La réserve est vide.</p>'}</div><button onclick="closeModal()" class="rpg-btn w-full py-2 mt-3 text-xs">Annuler</button></div>`);
}

function openTeamSwapPicker(reserveUid, partyUid) {
  if (isTeamRosterLocked()) {
    showToast("🔒 Impossible de changer vos monstres en expédition ! Retournez au Village.");
    return;
  }
  const reserveMon = state.reserve.find(m => m.uid === reserveUid);
  if (!reserveMon) return;
  const reserveName = getMonsterDisplayName(reserveMon.speciesId, reserveMon.evoStage || 0, false);
  const candidates = state.party.map((mon, idx) => {
    const monSize = MONSTER_DB[mon.speciesId]?.size || 1;
    const reserveSize = MONSTER_DB[reserveMon.speciesId]?.size || 1;
    const canSwap = getPartyUsedSlots() - monSize + reserveSize <= 3;
    const name = getMonsterDisplayName(mon.speciesId, mon.evoStage || 0, false);
    return `<button onclick="quickSwapMonsters('${mon.uid}','${reserveUid}')" ${canSwap ? "" : "disabled"} class="rpg-btn w-full text-left px-3 py-2 text-xs ${partyUid === mon.uid ? "rpg-btn-gold border-amber-400" : "border-slate-700"}">⇄ ${idx === 0 ? "👑 " : ""}${name} <span class="text-slate-400">(${monSize} case${monSize > 1 ? "s" : ""})</span>${canSwap ? "" : " — place insuffisante"}</button>`;
  }).join("");
  openModal(`<div class="text-left"><h3 class="text-sm font-black text-sky-300 mb-1">🔄 Remplacer un équipier</h3><p class="text-[11px] text-slate-300 mb-3">Choisissez qui échanger contre <b class="text-amber-300">${reserveName}</b>.</p><div class="space-y-2">${candidates}</div><button onclick="closeModal()" class="rpg-btn w-full py-2 mt-3 text-xs">Annuler</button></div>`);
}

/* ============================================================================
   10. TAB 1: ADVENTURE — INTERACTIVE CLICKABLE SVG WORLD MAP (V3.1)
   ============================================================================ */
function getSafeDojoCleared() {
  const raw = state?.dojoCleared;
  if (typeof raw === "number" && Number.isFinite(raw)) return raw;
  if (raw !== null && raw !== undefined && raw !== "" && Number.isFinite(Number(raw))) return Number(raw);
  return -1;
}

function selectAdventureZone(zoneId) {
  if (!ADVENTURE_ZONES.some(z => z.id === zoneId)) return;
  selectedZoneId = zoneId;
  playSFX("click");
  renderCurrentTab();
}

function renderWorldMapSVG() {
  const routePts = ADVENTURE_ZONES.map(z => `${z.mapX},${z.mapY}`).join(" L ");
  const clearedBosses = Array.isArray(state.clearedZoneBosses) ? state.clearedZoneBosses : [];
  const dojoCleared = getSafeDojoCleared();
  const currentZoneId = ADVENTURE_ZONES.some(z => z.id === selectedZoneId) ? selectedZoneId : ADVENTURE_ZONES[0].id;

  const zoneIcons = {
    prairie: "🌿",
    foret: "🌲",
    marais: "🌫️",
    desert: "🏜️",
    volcan: "🌋",
    glacier: "❄️",
    ruines: "🏛️",
    sanctuaire: "✨",
    abime: "🕳️"
  };

  const nodesSvg = ADVENTURE_ZONES.map(z => {
    const unlocked = dojoCleared >= z.reqDojo;
    const isSelected = currentZoneId === z.id;
    const bossCleared = clearedBosses.includes(z.id);
    const fill = unlocked ? z.color : "#334155";
    const stroke = isSelected ? "#ffffff" : "#0f172a";
    const ring = isSelected
      ? `<circle cx="${z.mapX}" cy="${z.mapY}" r="16.5" fill="none" stroke="#fde047" stroke-width="2.2" stroke-dasharray="4 2" class="map-node-active"/>`
      : "";
    const crownTag = bossCleared
      ? `<text x="${z.mapX}" y="${z.mapY - 12.5}" text-anchor="middle" font-size="10">👑</text>`
      : "";
    const centerGlyph = unlocked ? (zoneIcons[z.id] || "📍") : "🔒";
    return `
      <g onclick="selectAdventureZone('${z.id}')" style="cursor:pointer;">
        <circle cx="${z.mapX}" cy="${z.mapY}" r="19" fill="transparent" />
        ${ring}
        <circle cx="${z.mapX}" cy="${z.mapY}" r="11.5" fill="${fill}" fill-opacity="${unlocked ? "0.92" : "0.75"}" stroke="${stroke}" stroke-width="${isSelected ? 2.4 : 1.6}" />
        <circle cx="${z.mapX}" cy="${z.mapY}" r="9.2" fill="#0b1324" fill-opacity="0.45" />
        <text x="${z.mapX}" y="${z.mapY + 3.8}" text-anchor="middle" font-size="10">${centerGlyph}</text>
        ${crownTag}
        <rect x="${z.mapX - 30}" y="${z.mapY + 13.5}" width="60" height="13" rx="3.5" fill="#0f172a" fill-opacity="0.92" stroke="${isSelected ? "#f5b942" : bossCleared ? "#10b981" : "#334155"}" stroke-width="1"/>
        <text x="${z.mapX}" y="${z.mapY + 22.5}" text-anchor="middle" font-size="8.5" font-weight="bold" fill="${isSelected ? "#fde047" : unlocked ? "#f8fafc" : "#94a3b8"}">${z.shortName}</text>
      </g>
    `;
  }).join("");

  const zoneChipsHtml = ADVENTURE_ZONES.map(z => {
    const unlocked = dojoCleared >= z.reqDojo;
    const isSelected = currentZoneId === z.id;
    const bossCleared = clearedBosses.includes(z.id);
    const icon = unlocked ? (zoneIcons[z.id] || "📍") : "🔒";
    const chipCls = isSelected
      ? "bg-amber-950/75 border-[#f5b942] text-amber-200"
      : unlocked
        ? "bg-slate-900/85 border-slate-700 text-slate-200"
        : "bg-[#0f131a] border-slate-800 text-slate-400";
    return `<button type="button" onclick="selectAdventureZone('${z.id}')" class="px-2 py-1 rounded-lg border text-[10px] font-bold inline-flex items-center gap-1 ${chipCls}" aria-pressed="${isSelected ? "true" : "false"}"><span>${icon}</span><span>${z.shortName}</span>${bossCleared ? `<span>👑</span>` : ""}</button>`;
  }).join("");

  return `
    <div class="rpg-panel overflow-hidden mb-3 relative shrink-0">
      <div class="flex items-center justify-between px-3 py-1.5 bg-[#131924] border-b border-slate-700 text-[10px]">
        <span class="font-black text-[#f5b942] uppercase">🌍 Carte du Monde d'Aethel (${ADVENTURE_ZONES.length} Régions)</span>
        <span class="text-slate-400">Touchez une région</span>
      </div>
      <svg viewBox="0 0 440 195" class="w-full h-auto block bg-[#0b172a]">
        <defs>
          <radialGradient id="oceanGrad" cx="50%" cy="50%" r="72%">
            <stop offset="0%" stop-color="#1e3a5f"/>
            <stop offset="100%" stop-color="#081020"/>
          </radialGradient>
          <linearGradient id="islandGrad" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#14532d"/>
            <stop offset="32%" stop-color="#065f46"/>
            <stop offset="56%" stop-color="#431407"/>
            <stop offset="82%" stop-color="#2e1065"/>
            <stop offset="100%" stop-color="#1e1b4b"/>
          </linearGradient>
          <radialGradient id="sanctHaloGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#fde047" stop-opacity="0.55"/>
            <stop offset="100%" stop-color="#eab308" stop-opacity="0"/>
          </radialGradient>
        </defs>

        <!-- Ocean & Subtle Waves -->
        <rect width="440" height="195" fill="url(#oceanGrad)"/>
        <g stroke="#38bdf8" stroke-width="1" fill="none" opacity="0.22">
          <path d="M 18,32 Q 26,28 34,32 T 50,32"/>
          <path d="M 278,24 Q 286,20 294,24 T 310,24"/>
          <path d="M 155,176 Q 163,172 171,176 T 187,176"/>
          <path d="M 326,178 Q 334,174 342,178 T 358,178"/>
          <path d="M 404,92 Q 412,88 420,92"/>
        </g>

        <!-- Main Continent & Satellite Islands -->
        <path d="M 32,148 Q 32,85 110,68 Q 165,30 225,45 Q 285,68 340,86 Q 355,138 315,162 Q 255,172 185,158 Q 110,174 48,166 Z"
              fill="url(#islandGrad)" stroke="#64748b" stroke-width="2"/>
        <ellipse cx="254" cy="138" rx="35" ry="21" fill="#0c4a6e" stroke="#38bdf8" stroke-width="1.5"/>
        <ellipse cx="376" cy="48" rx="40" ry="23" fill="#422006" stroke="#eab308" stroke-width="1.8"/>
        <circle cx="376" cy="46" r="24" fill="url(#sanctHaloGrad)"/>
        <ellipse cx="392" cy="140" rx="36" ry="22" fill="#2e0616" stroke="#f43f5e" stroke-width="1.8"/>

        <!-- Geographic Landmarks per Biome -->
        <g fill="#22c55e" opacity="0.65">
          <circle cx="48" cy="126" r="4"/>
          <circle cx="53" cy="125" r="3.2"/>
          <circle cx="86" cy="148" r="3.5"/>
          <path d="M 44,148 Q 52,141 60,148" fill="none" stroke="#4ade80" stroke-width="1.2"/>
        </g>
        <g fill="#10b981" opacity="0.72">
          <polygon points="104,84 100,93 108,93"/>
          <polygon points="104,79 101,86 107,86"/>
          <polygon points="142,80 138,89 146,89"/>
          <polygon points="142,75 139,82 145,82"/>
          <polygon points="116,112 112,120 120,120"/>
        </g>
        <g opacity="0.82">
          <polygon points="174,64 185,40 191,40 202,64" fill="#7c2d12" stroke="#fb923c" stroke-width="0.9"/>
          <ellipse cx="188" cy="40" rx="3.2" ry="1.3" fill="#f97316"/>
          <circle cx="187" cy="34" r="2.2" fill="#cbd5e1" opacity="0.55"/>
          <circle cx="191" cy="29" r="2.8" fill="#cbd5e1" opacity="0.38"/>
        </g>
        <g fill="#bae6fd" stroke="#38bdf8" stroke-width="0.7" opacity="0.8">
          <polygon points="233,134 236,124 239,134 236,138"/>
          <polygon points="272,132 275,122 278,132 275,136"/>
          <polygon points="266,148 268,141 270,148"/>
        </g>
        <g fill="#c4b5fd" opacity="0.72">
          <rect x="295" y="84" width="3.5" height="12" rx="0.5"/>
          <rect x="294" y="83" width="5.5" height="1.8"/>
          <rect x="331" y="88" width="3.5" height="9" rx="0.5"/>
          <polygon points="331,88 334.5,85 334.5,88"/>
        </g>
        <g stroke="#fde047" stroke-width="1.1" fill="none" opacity="0.8">
          <path d="M 356,50 L 356,38 M 396,50 L 396,38"/>
          <circle cx="356" cy="36" r="1.5" fill="#fde047"/>
          <circle cx="396" cy="36" r="1.5" fill="#fde047"/>
        </g>
        <g stroke="#fb7185" stroke-width="1.4" fill="none" opacity="0.85">
          <polyline points="373,128 377,135 374,142 378,149"/>
          <polyline points="410,127 406,134 409,141 405,148"/>
        </g>

        <!-- Progression Route -->
        <path d="M ${routePts}"
              fill="none" stroke="#fde047" stroke-width="1.6" stroke-dasharray="4 3" opacity="0.78"/>

        <!-- Interactive Region Nodes -->
        ${nodesSvg}

        <!-- Discreet Compass Rose -->
        <g transform="translate(24, 173)" opacity="0.68">
          <circle cx="0" cy="0" r="11" fill="#091120" stroke="#475569" stroke-width="0.9"/>
          <polygon points="0,-9 2.2,-2.2 9,0 2.2,2.2 0,9 -2.2,2.2 -9,0 -2.2,-2.2" fill="#94a3b8"/>
          <polygon points="0,-9 1.6,-1.6 0,0 -1.6,-1.6" fill="#f5b942"/>
          <text x="0" y="-12.5" text-anchor="middle" font-size="6" font-weight="bold" fill="#f5b942">N</text>
        </g>

        <!-- 2 Translucent Drifting Clouds -->
        <g class="map-cloud-drift" pointer-events="none">
          <ellipse cx="145" cy="34" rx="22" ry="6.5" fill="#e2e8f0" opacity="0.22"/>
          <ellipse cx="156" cy="32" rx="14" ry="5.5" fill="#f8fafc" opacity="0.26"/>
        </g>
        <g class="map-cloud-drift-slow" pointer-events="none">
          <ellipse cx="305" cy="158" rx="24" ry="6" fill="#e2e8f0" opacity="0.20"/>
          <ellipse cx="294" cy="156" rx="15" ry="5" fill="#f8fafc" opacity="0.24"/>
        </g>
      </svg>
      <div class="flex flex-wrap gap-1 px-2 py-2 bg-[#131924] border-t border-slate-700">
        ${zoneChipsHtml}
      </div>
    </div>
  `;
}

function renderZoneBannerSVG(zone, bossCleared) {
  const configs = {
    prairie: {
      c1: "#064e3b", c2: "#15803d", c3: "#84cc16",
      art: `
        <circle cx="348" cy="18" r="11" fill="#fef08a" opacity="0.35"/>
        <path d="M0,56 Q95,38 205,52 T400,44 L400,72 L0,72 Z" fill="#14532d" opacity="0.85"/>
        <path d="M0,62 Q130,48 265,60 T400,54 L400,72 L0,72 Z" fill="#166534"/>
        <g fill="#4ade80" opacity="0.45">
          <circle cx="42" cy="54" r="7"/><circle cx="51" cy="56" r="5"/>
          <circle cx="328" cy="49" r="8"/><circle cx="339" cy="51" r="6"/>
        </g>
      `
    },
    foret: {
      c1: "#022c22", c2: "#065f46", c3: "#10b981",
      art: `
        <g fill="#022c22" opacity="0.85">
          <polygon points="28,72 44,24 60,72"/>
          <polygon points="62,72 76,32 90,72"/>
          <polygon points="310,72 326,22 342,72"/>
          <polygon points="348,72 365,28 382,72"/>
        </g>
        <g fill="#6ee7b7" opacity="0.55">
          <circle cx="115" cy="24" r="2"/><circle cx="185" cy="18" r="1.5"/>
          <circle cx="255" cy="26" r="2.2"/><circle cx="290" cy="16" r="1.5"/>
        </g>
      `
    },
    volcan: {
      c1: "#270909", c2: "#7c2d12", c3: "#ea580c",
      art: `
        <polygon points="235,72 285,18 305,18 358,72" fill="#1c0a09"/>
        <path d="M287,18 L293,34 L297,26 L302,38 L304,18 Z" fill="#f97316"/>
        <path d="M0,64 Q110,54 220,64 T400,58 L400,72 L0,72 Z" fill="#431407"/>
        <g fill="#fb923c" opacity="0.65">
          <circle cx="272" cy="14" r="2"/><circle cx="312" cy="12" r="1.8"/><circle cx="295" cy="9" r="2.4"/>
        </g>
      `
    },
    glacier: {
      c1: "#082f49", c2: "#0369a1", c3: "#38bdf8",
      art: `
        <polygon points="0,72 35,34 68,58 105,26 145,72" fill="#0c4a6e" opacity="0.8"/>
        <polygon points="265,72 302,24 335,52 368,20 400,56 400,72" fill="#0284c7" opacity="0.7"/>
        <g fill="#e0f2fe" opacity="0.55">
          <polygon points="325,62 332,38 339,62"/>
          <polygon points="342,64 348,45 354,64"/>
        </g>
      `
    },
    ruines: {
      c1: "#1e1b4b", c2: "#4c1d95", c3: "#7c3aed",
      art: `
        <circle cx="345" cy="22" r="13" fill="#ddd6fe" opacity="0.22"/>
        <g fill="#2e1065" opacity="0.9">
          <rect x="34" y="28" width="9" height="44"/>
          <rect x="31" y="25" width="15" height="4"/>
          <rect x="64" y="38" width="9" height="34"/>
          <polygon points="64,38 73,32 73,38"/>
          <rect x="318" y="26" width="9" height="46"/>
          <rect x="348" y="34" width="9" height="38"/>
          <rect x="314" y="22" width="46" height="4" transform="rotate(6 314 22)"/>
        </g>
      `
    },
    sanctuaire: {
      c1: "#271a04", c2: "#713f12", c3: "#eab308",
      art: `
        <circle cx="295" cy="34" r="26" fill="none" stroke="#fde047" stroke-width="1.2" stroke-dasharray="4 3" opacity="0.5"/>
        <circle cx="295" cy="34" r="16" fill="#fef08a" opacity="0.2"/>
        <path d="M0,62 Q200,48 400,62 L400,72 L0,72 Z" fill="#422006" opacity="0.85"/>
        <g fill="#fde047" opacity="0.7">
          <circle cx="80" cy="18" r="1.6"/><circle cx="195" cy="14" r="1.8"/><circle cx="362" cy="20" r="1.6"/>
        </g>
      `
    },
    marais: {
      c1: "#111e14", c2: "#263f27", c3: "#4d7c0f",
      art: `
        <path d="M0,58 Q100,50 200,58 T400,54 L400,72 L0,72 Z" fill="#1b312d" opacity="0.9"/>
        <g fill="#2b211a" opacity="0.85">
          <rect x="44" y="24" width="6" height="40"/><rect x="336" y="20" width="7" height="44"/>
          <path d="M47,26 L36,14 M47,30 L58,18 M339,24 L326,12 M340,28 L354,16" stroke="#2b211a" stroke-width="2.5"/>
        </g>
        <g fill="#a3e635" opacity="0.55">
          <circle cx="120" cy="44" r="2"/><circle cx="215" cy="36" r="1.6"/><circle cx="290" cy="48" r="2.2"/>
        </g>
      `
    },
    desert: {
      c1: "#3b1d06", c2: "#92400e", c3: "#f59e0b",
      art: `
        <circle cx="332" cy="20" r="13" fill="#fde68a" opacity="0.42"/>
        <polygon points="262,58 286,24 310,58" fill="#78350f" opacity="0.72"/>
        <path d="M0,58 Q110,38 220,54 T400,46 L400,72 L0,72 Z" fill="#b45309" opacity="0.85"/>
        <path d="M0,64 Q145,50 285,62 T400,56 L400,72 L0,72 Z" fill="#78350f"/>
        <ellipse cx="76" cy="63" rx="26" ry="4.5" fill="#0ea5e9" opacity="0.65"/>
      `
    }
  };

  const cfg = configs[zone.id] || configs.prairie;
  const gradId = `zoneBannerGrad_${zone.id}`;

  return `
    <div class="relative rounded-xl overflow-hidden border border-slate-700/80 mb-2">
      <svg viewBox="0 0 400 72" class="w-full h-[68px] block">
        <defs>
          <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${cfg.c1}"/>
            <stop offset="55%" stop-color="${cfg.c2}"/>
            <stop offset="100%" stop-color="${cfg.c3}"/>
          </linearGradient>
        </defs>
        <rect width="400" height="72" fill="url(#${gradId})"/>
        ${cfg.art}
      </svg>
      <div class="absolute inset-0 px-3 py-2 flex flex-col justify-between bg-gradient-to-r from-slate-950/75 via-slate-950/35 to-transparent">
        <div class="flex items-center justify-between gap-1.5">
          <h3 class="text-sm font-black text-white drop-shadow">📍 ${zone.name}</h3>
          <span class="font-stat text-[10px] px-2 py-0.5 rounded-full bg-slate-950/85 border border-sky-400/50 text-sky-200 font-extrabold shrink-0">
            Niv. ${zone.lvRange[0]}-${zone.lvRange[1]}
          </span>
        </div>
        <div class="flex items-center justify-between gap-1.5">
          <span class="text-[10px] text-slate-200/90 font-semibold truncate">Boss : ${MONSTER_DB[zone.boss]?.name || "Gardien"} (Niv.${zone.bossLv})</span>
          ${bossCleared
            ? `<span class="text-[9.5px] px-2 py-0.5 rounded-full bg-amber-950/90 border border-amber-400 text-amber-200 font-black shrink-0">👑 Boss vaincu</span>`
            : `<span class="text-[9.5px] px-2 py-0.5 rounded-full bg-slate-950/75 border border-slate-600 text-slate-300 font-bold shrink-0">⚔️ Boss actif</span>`}
        </div>
      </div>
    </div>
  `;
}

function renderAdventure(el) {
  const leader = state.party[0];
  const leaderSp = leader ? MONSTER_DB[leader.speciesId] : null;
  const leaderArch = leaderSp ? (LEADER_ARCHETYPES[leaderSp.archetype] || null) : null;
  const hutGoldBonus = HQ_BUILDINGS.slimeHut.goldPctByLevel[state.hq.slimeHut];
  const talentGoldBonus = getTalentValue("gold_bonus");

  const partySummary = state.party.map((m, idx) => {
    const st = computeStats(m);
    const pct = Math.max(0, Math.min(100, Math.round((m.hp / Math.max(1, st.maxHp)) * 100)));
    const sealClass = m.seal === "gold" ? "seal-gold" : m.seal === "silver" ? "seal-silver" : "border-slate-700";
    const dispName = getMonsterDisplayName(m.speciesId, m.evoStage || 0, false);
    const canEvo = canEvolveMonster(m);
    const inj = m.injuredBattles || 0;
    return `
      <div class="flex flex-col items-center bg-[#131924] p-1.5 rounded-lg border-2 ${inj > 0 ? "border-rose-500/80" : sealClass} relative">
        ${idx === 0 ? `<span class="absolute -top-2 left-1 text-[8px] px-1 rounded bg-amber-500 text-slate-950 font-black">CHEF</span>` : ""}
        ${canEvo ? `<span class="absolute -top-2 right-1 text-[8px] px-1 rounded bg-sky-400 text-slate-950 font-black">✨ÉVO</span>` : (m.shiny ? `<span class="absolute top-0.5 right-1 text-[10px]">✨</span>` : "")}
        ${renderMonsterSVG(m.speciesId, 34, false, m.shiny, m.evoStage || 0)}
        <span class="text-[10px] font-bold truncate max-w-[85px] mt-0.5">${dispName}</span>
        ${inj > 0 ? `<span class="text-[8px] px-1 rounded bg-rose-950 border border-rose-500/70 text-rose-300 font-black">🩹 Blessé (${inj})</span>` : `<span class="text-[9px] text-slate-400">Niv.${m.level}${m.plus > 0 ? ` +${m.plus}` : ""}</span>`}
        <div class="w-full h-1.5 bg-slate-800 rounded mt-1 overflow-hidden">
          <div class="h-full ${inj > 0 ? "bg-rose-500" : "bg-emerald-500"}" style="width:${pct}%"></div>
        </div>
      </div>
    `;
  }).join("");

  const activeZone = ADVENTURE_ZONES.find(z => z.id === selectedZoneId) || ADVENTURE_ZONES[0];
  const zoneUnlocked = getSafeDojoCleared() >= activeZone.reqDojo;
  const bossCleared = Array.isArray(state.clearedZoneBosses) && state.clearedZoneBosses.includes(activeZone.id);
  const discoveredInZone = activeZone.pool.filter(spId => state.discovered.includes(spId)).length;

  const wildPreviewHtml = activeZone.pool.map(spId => {
    const known = state.discovered.includes(spId);
    const spName = MONSTER_DB[spId]?.name ? MONSTER_DB[spId].name.split(" ")[0] : "???";
    return `
      <div class="flex flex-col items-center bg-[#0f131a] px-1.5 py-1 rounded border ${known ? "border-slate-700/80" : "border-slate-800/70"} shrink-0">
        ${renderMonsterSVG(spId, 24, !known, false, 0)}
        <span class="text-[8px] ${known ? "text-slate-200 font-semibold" : "text-slate-500"} truncate max-w-[46px]">${known ? spName : "???"}</span>
      </div>
    `;
  }).join("");

  const selectedZonePanel = `
    <div class="rpg-panel-gold p-3 mb-3">
      ${renderZoneBannerSVG(activeZone, bossCleared)}
      <p class="text-[11px] text-slate-300 leading-snug">${activeZone.desc}</p>
      <div class="mt-2 p-2 rounded-lg bg-[#0e1422]/85 border border-amber-500/30">
        <div class="text-[10px] font-black text-amber-300 mb-1">🎁 BUTINS & UTILITÉ DE LA RÉGION</div>
        <div class="text-[10px] text-slate-300">${(() => {
          const lootLines = [];
          const iconicEqId = (typeof REGION_ICONIC_EQUIPMENT !== "undefined" && REGION_ICONIC_EQUIPMENT) ? REGION_ICONIC_EQUIPMENT[activeZone.id] : null;
          const iconicEq = iconicEqId && typeof SHOP_ITEMS !== "undefined" ? SHOP_ITEMS[iconicEqId] : null;
          if (iconicEq) {
            const eqLv = state.equipmentLevels?.[iconicEqId] || 0;
            const eqSummary = typeof formatEquipmentSummary === "function" ? formatEquipmentSummary(iconicEqId, eqLv) : "";
            lootLines.push(`<div class="py-0.5">• ${iconicEq.icon || "⚔️"} <b>${iconicEq.name}</b> — Ensemble régional exclusif${eqSummary ? ` (${eqSummary})` : ""}</div>`);
          }
          const forgeMats = (typeof FORGE_MATERIALS !== "undefined" && FORGE_MATERIALS)
            ? (Array.isArray(FORGE_MATERIALS) ? FORGE_MATERIALS : Object.values(FORGE_MATERIALS)).filter(Boolean)
            : [];
          const forgeMatText = forgeMats.length
            ? forgeMats.map(fm => `${fm.icon || "⚒️"} ${fm.name}`).join(", ")
            : "Éclats & Noyaux de Forge";
          lootLines.push(`<div class="py-0.5">• ⚒️ <b>Coffres & Forge</b> — ${forgeMatText}, Coffres du Gardien, consommables et or.</div>`);
          if (activeZone.rare) {
            const rareKnown = Array.isArray(state.discovered) && state.discovered.includes(activeZone.rare);
            const rareSp = typeof MONSTER_DB !== "undefined" ? MONSTER_DB[activeZone.rare] : null;
            const rareLabel = (rareKnown && rareSp)
              ? `${rareSp.name} (Rang ${rareSp.rank})`
              : "??? (non découverte)";
            lootLines.push(`<div class="py-0.5">• ✨ <b>Espèce rare :</b> ${rareLabel}</div>`);
          }
          if (activeZone.boss) {
            const bossSp = typeof MONSTER_DB !== "undefined" ? MONSTER_DB[activeZone.boss] : null;
            const bossName = bossSp?.name || "Gardien régional";
            const bossRank = bossSp?.rank ? ` • Rang ${bossSp.rank}` : "";
            lootLines.push(`<div class="py-0.5">• 👑 <b>Boss régional :</b> ${bossName} (Niv.${activeZone.bossLv || "?"}${bossRank}) — ${bossCleared ? "Vaincu ✓ (sortie au camp débloquée)" : "Débloque la sortie au camp & coffres majeurs"}</div>`);
          }
          const drops = activeZone.rewards || activeZone.rewardPool || activeZone.drops || activeZone.loot || activeZone.materials || [];
          const entries = Array.isArray(drops) ? drops : Object.entries(drops).map(([name, value]) => ({ name, value }));
          entries.forEach(d => {
            const name = typeof d === "string" ? d : (d.name || d.id || d.item || "Butin régional");
            const valStr = typeof d === "object" && d && d.value !== undefined && d.value !== null && d.value !== "" ? ` (${d.value})` : "";
            const detail = typeof d === "string" ? "" : (d.description || d.effect || d.purpose || "");
            lootLines.push(`<div class="py-0.5">• <b>${name}${valStr}</b>${detail ? ` — ${detail}` : ""}</div>`);
          });
          return lootLines.join("");
        })()}</div>
      </div>
      <div class="mt-2.5 bg-[#0e1422]/85 p-2 rounded-xl border border-slate-800">
        <div class="flex items-center justify-between mb-1.5">
          <span class="text-[9.5px] font-extrabold text-slate-300 uppercase tracking-wide">🐾 Faune locale</span>
          <span class="font-stat text-[9.5px] px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-emerald-300 font-bold">
            Découverts : ${discoveredInZone}/${activeZone.pool.length}
          </span>
        </div>
        <div class="flex gap-1.5 overflow-x-auto pb-1">${wildPreviewHtml}</div>
      </div>
      ${zoneUnlocked ? `
        <div class="mt-2.5">
          <button onclick="WorldExplore.start('${activeZone.id}')" class="rpg-btn rpg-btn-gold w-full py-2.5 text-xs">
            🧭 Explorer la Région (Carte)
          </button>
          <div class="text-[10px] text-slate-400 mt-1.5 text-center">
            ⛺ Sortie sécurisée au point de Campement (débloqué après victoire sur le Boss régional) ou via Téléportation de Dresseur.
          </div>
        </div>
      ` : `
        <div class="mt-2.5 p-2 rounded bg-rose-950/50 border border-rose-500/40 text-[11px] text-rose-300 font-bold text-center">
          🔒 Vaincre le Dojo "${DOJO_TOURNAMENTS[activeZone.reqDojo]?.name || `Dojo ${activeZone.reqDojo + 1}`}" pour débloquer cette région
        </div>
      `}
    </div>
  `;

  const freeHealActive = !state.needsRecovery && !hasAnyInjuredMonster();
  el.innerHTML = `
    <div class="adventure-tab-wrap shrink-0 w-full">
      ${renderRecoveryCareBanner(true)}
      <div class="flex justify-end mb-2"><button onclick="openAdventureInventory()" class="rpg-btn rpg-btn-gold px-3 py-2 text-xs font-black">🎒 Inventaire</button></div>
      <div class="rpg-panel p-3 mb-3">
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs font-bold text-slate-300">CAMPEMENT • ÉQUIPE (${getPartyUsedSlots()}/3 cases)</span>
          ${freeHealActive
            ? `<span class="text-[10px] text-emerald-400 font-bold">💚 Soin 100% actif</span>`
            : `<span class="text-[10px] text-rose-400 font-bold">⚠️ Soin auto suspendu</span>`}
        </div>
        <div class="grid grid-cols-3 gap-2">${partySummary}</div>
        ${leaderArch ? `
          <div class="mt-2 bg-[#131924] px-2.5 py-1.5 rounded border border-amber-500/40 text-[11px] flex items-center justify-between gap-1">
            <span>${leaderArch.icon} <b class="text-amber-200">${leaderArch.desc}</b></span>
            <span class="text-[10px] text-amber-300 font-bold shrink-0">Or +${hutGoldBonus + talentGoldBonus}%</span>
          </div>
        ` : ""}
      </div>
      ${renderWorldMapSVG()}
      ${selectedZonePanel}
    </div>
  `;
}

/* ============================================================================
   11. TAB 2: TEAM, RESERVE, GUIDED SWAP, DETAIL MODAL & EVOLUTION
   ============================================================================ */
function sortMonstersList(list, sortMode) {
  const arr = [...list];
  if (sortMode === "level") {
    arr.sort((a, b) => b.level - a.level || b.plus - a.plus);
  } else if (sortMode === "rank") {
    arr.sort((a, b) => RANK_ORDER.indexOf(MONSTER_DB[b.speciesId]?.rank || "F") - RANK_ORDER.indexOf(MONSTER_DB[a.speciesId]?.rank || "F") || b.level - a.level);
  } else if (sortMode === "evo") {
    arr.sort((a, b) => (canEvolveMonster(b) ? 1 : 0) - (canEvolveMonster(a) ? 1 : 0) || b.level - a.level);
  }
  return arr;
}


function openAdventureInventory(targetUid) {
  const inventory = state.inventory || {};
  const relics = state.relics || {};
  const partyList = Array.isArray(state.party) ? state.party : [];
  const selected = (targetUid && partyList.find(m => m.uid === targetUid))
    || (selectedTeamMonsterUid && partyList.find(m => m.uid === selectedTeamMonsterUid))
    || partyList[0]
    || null;
  const selectedStats = selected ? computeStats(selected) : null;
  const selectedName = selected ? getMonsterDisplayName(selected.speciesId, selected.evoStage || 0, false) : "";

  const lookupCatalog = (catalog, id) => {
    if (!catalog) return null;
    if (!Array.isArray(catalog)) return catalog[id] || null;
    return catalog.find(entry => entry && entry.id === id) || null;
  };

  const fallbackMeta = {
    potion: { icon: "🧪", name: "Potion", desc: "Restaure des PV hors combat." },
    ether: { icon: "💧", name: "Éther", desc: "Restaure des PM hors combat." },
    heal_elixir: { icon: "💉", name: "Élixir de Soin", desc: "Soigne les PV/PM et les blessures." },
    meat: { icon: "🍖", name: "Viande de Dressage", desc: "Utilisable uniquement en combat pour faciliter le dressage." },
    evo_stone: { icon: "💎", name: "Pierre d'Évolution", desc: "Permet de déclencher l'Évolution Stade I d'un monstre." },
    prism_essence: { icon: "🌟", name: "Essence Prismatique", desc: "Utilisable en Synthèse : garantit la transmission Shiny ✨ si un parent est Shiny." },
    forge_shard: { icon: "🪨", name: "Éclat de Forge", desc: "Matériau de base utilisé à la Forge pour améliorer les équipements." },
    forge_core: { icon: "💠", name: "Noyau de Forge", desc: "Matériau rare utilisé à la Forge pour les paliers élevés." }
  };

  const rows = [];
  const addRows = (source, category) => Object.entries(source || {}).forEach(([id, qty]) => {
    const count = Number(qty) || 0;
    if (count <= 0) return;

    const eq = (typeof SHOP_ITEMS !== "undefined" && lookupCatalog(SHOP_ITEMS, id)) || null;
    const forgeMat = (typeof FORGE_MATERIALS !== "undefined" && lookupCatalog(FORGE_MATERIALS, id)) || null;
    const evoJewel = (typeof EVOLUTION_JEWELS !== "undefined" && lookupCatalog(EVOLUTION_JEWELS, id)) || null;
    const awakeRelic = (typeof AWAKENING_RELICS !== "undefined" && lookupCatalog(AWAKENING_RELICS, id)) || null;
    const meta = eq || forgeMat || evoJewel || awakeRelic || fallbackMeta[id] || null;

    const isEquipment = Boolean(eq && eq.category === "equipment");
    const isConsumable = !isEquipment && (
      Boolean(eq && eq.category === "consumable")
      || ["potion", "ether", "heal_elixir", "meat"].includes(id)
      || /potion|ether|elixir|food|bait|medicine|meat/i.test(id)
    );
    const isEvolution = !isEquipment && !isConsumable && (
      Boolean(evoJewel)
      || /evo|jewel|joyau|shard|éclat|eclat|prism/i.test(id)
    );
    const isForge = !isEquipment && !isConsumable && !isEvolution && (
      Boolean(forgeMat || awakeRelic)
      || /ore|metal|forge|relic|relique|material|matériau|core|noyau|scroll|parchemin/i.test(id)
    );
    const group = isEquipment
      ? "Équipements"
      : isConsumable
        ? "Consommables"
        : isEvolution
          ? "Joyaux d'Évolution & Éclats"
          : isForge
            ? "Matériaux de Forge & Reliques"
            : category;

    const eqLv = isEquipment ? (state.equipmentLevels?.[id] || 0) : 0;
    const eqLvTag = (isEquipment && eqLv > 0 && typeof renderEquipmentRankBadge === "function")
      ? ` ${renderEquipmentRankBadge(eqLv, true)}`
      : "";
    const name = meta?.name || id.replace(/[_-]/g, " ");
    const icon = meta?.icon || (isEquipment ? "⚔️" : isConsumable ? "🧪" : isEvolution ? "💎" : isForge ? "⚒️" : "📦");

    let effect = "";
    if (isEquipment) {
      const eqSummary = typeof formatEquipmentSummary === "function" ? formatEquipmentSummary(id, eqLv) : "";
      effect = eqSummary || eq?.desc || eq?.description || "Ensemble régional équipable sur un monstre.";
    } else {
      effect = meta?.desc || meta?.description || (
        id === "potion" ? "Restaure des PV hors combat." :
        id === "ether" ? "Restaure des PM hors combat." :
        id === "heal_elixir" ? "Soigne les PV/PM et les blessures." :
        isEvolution ? "Ressource utilisée pour l'évolution ou l'éveil." :
        isForge ? "Ressource destinée à la forge ou aux reliques." :
        "Objet conservé dans l'inventaire."
      );
    }

    let action = "";
    if (isEquipment && selected) {
      action = `<button onclick="equipMonster('${selected.uid}','${id}'); openAdventureInventory('${selected.uid}');" class="rpg-btn px-2 py-1 text-[9px] shrink-0">Équiper</button>`;
    } else if (isConsumable && selected && selectedStats && ["herb", "mana_dew", "potion", "ether", "camp_bandage", "heal_elixir", "yggdrasil_leaf"].includes(id)) {
      const dead = selected.hp <= 0;
      const inj = (selected.injuredBattles || 0) > 0;
      const noNeed = id === "yggdrasil_leaf" ? !dead
        : dead ? true
        : (id === "herb" || id === "potion") ? selected.hp >= selectedStats.maxHp
        : (id === "mana_dew" || id === "ether") ? selected.mp >= selectedStats.maxMp
        : id === "camp_bandage" ? !inj
        : (!inj && selected.hp >= selectedStats.maxHp && selected.mp >= selectedStats.maxMp);
      action = `<button onclick="useOutOfCombatItem('${selected.uid}','${id}'); openAdventureInventory('${selected.uid}');" ${noNeed ? "disabled" : ""} class="rpg-btn rpg-btn-emerald px-2 py-1 text-[9px] shrink-0">Utiliser</button>`;
    }

    rows.push({
      group,
      html: `<div class="flex items-start justify-between gap-2 py-2 border-b border-slate-800"><div class="min-w-0"><div class="text-[11px] font-black text-white">${icon} ${name}${eqLvTag} <span class="text-amber-300">×${count}</span></div><div class="text-[10px] text-slate-400">${effect}</div></div>${action}</div>`
    });
  });

  addRows(inventory, "Matériaux & Divers");
  addRows(relics, "Matériaux de Forge & Reliques");

  const awakeningShards = Number(state.awakeningShards) || 0;
  if (awakeningShards > 0) {
    rows.push({
      group: "Joyaux d'Évolution & Éclats",
      html: `<div class="flex items-start justify-between gap-2 py-2 border-b border-slate-800"><div class="min-w-0"><div class="text-[11px] font-black text-white">💠 Éclats d'Éveil <span class="text-amber-300">×${awakeningShards}</span></div><div class="text-[10px] text-slate-400">Obtenus dans la Tour d'Éveil. Échangeables au Comptoir d'Éveil contre des reliques et joyaux.</div></div></div>`
    });
  }

  const targetSelectorHtml = partyList.length > 0 ? `
    <div class="mb-2.5 p-2 rounded-lg bg-[#0e1422] border border-slate-700/80">
      <div class="text-[9.5px] font-black uppercase tracking-wide text-slate-300 mb-1.5">🎯 Cible des actions (Équipe active) : <span class="text-amber-300">${selectedName}</span></div>
      <div class="grid grid-cols-3 gap-1">
        ${partyList.map((pm, idx) => {
          const pst = computeStats(pm);
          const pName = getMonsterDisplayName(pm.speciesId, pm.evoStage || 0, false);
          const isActive = selected && pm.uid === selected.uid;
          const injuredTag = (pm.injuredBattles || 0) > 0 ? " 🩹" : "";
          return `
            <button onclick="playSFX('click'); openAdventureInventory('${pm.uid}');" class="rpg-btn min-h-[44px] px-2 py-1.5 text-[10px] text-left ${isActive ? "rpg-btn-gold" : ""}">
              <div class="font-black truncate">${idx === 0 ? "👑" : ""}${pName}${injuredTag}</div>
              <div class="text-[8.5px] opacity-85">PV ${pm.hp}/${pst.maxHp} • PM ${pm.mp}/${pst.maxMp}</div>
            </button>
          `;
        }).join("")}
      </div>
    </div>
  ` : `<div class="text-[10px] text-slate-400 mb-2">Aucun monstre actif dans l'équipe pour les actions rapides.</div>`;

  const groups = ["Équipements", "Consommables", "Matériaux de Forge & Reliques", "Joyaux d'Évolution & Éclats", "Matériaux & Divers"];
  const content = groups.map(group => {
    const items = rows.filter(r => r.group === group);
    return items.length ? `<section class="mb-3"><h4 class="text-[10px] font-black uppercase tracking-wide text-amber-300 mb-1">${group}</h4>${items.map(r => r.html).join("")}</section>` : "";
  }).join("");
  openModal(`<div class="text-left"><div class="flex items-center justify-between mb-2"><h3 class="text-sm font-black text-amber-300">🎒 Inventaire complet</h3><span class="text-[9px] text-slate-400">${rows.length} référence(s)</span></div>${targetSelectorHtml}<div class="max-h-[58vh] overflow-y-auto pr-1">${content || `<div class="text-xs text-slate-400 py-4 text-center">Inventaire vide.</div>`}</div><button onclick="closeModal()" class="rpg-btn w-full py-2 mt-2">Fermer</button></div>`);
}

function renderTeam(el) {
  if (!selectedTeamMonsterUid || !findMonsterByUid(selectedTeamMonsterUid)) {
    selectedTeamMonsterUid = state.party[0]?.uid || null;
  }

  const reservePassivePct = getTalentValue("reserve_xp");
  const campXpPct = HQ_BUILDINGS.training.xpPctByLevel[state.hq.training];
  const partyCards = state.party.map((m, idx) => renderMiniMonsterTile(m, true, idx === 0)).join("");
  const filteredReserve = teamRankFilter === "ALL"
    ? state.reserve
    : state.reserve.filter(m => MONSTER_DB[m.speciesId]?.rank === teamRankFilter);
  const sortedReserve = sortMonstersList(filteredReserve, teamSortBy);
  const reserveCards = sortedReserve.length > 0
    ? sortedReserve.map(m => renderMiniMonsterTile(m, false, false)).join("")
    : `<div class="col-span-3 text-center text-xs text-slate-500 py-3">${state.reserve.length === 0 ? `Aucun monstre en réserve (gagne ${reservePassivePct}% XP passif).` : `Aucun monstre de rang ${teamRankFilter} en réserve.`}</div>`;

  const sel = findMonsterByUid(selectedTeamMonsterUid);
  const selSp = sel ? MONSTER_DB[sel.speciesId] : null;
  let detailHtml = "";
  if (sel && selSp) {
    const sp = selSp;
    const st = computeStats(sel);
    const evoStage = sel.evoStage || 0;
    const dispName = getMonsterDisplayName(sel.speciesId, evoStage, false);
    const canEvo = canEvolveMonster(sel);
    const curEvoCfg = EVO_CONFIG[evoStage] || EVO_CONFIG[0] || { bonusPct: 0 };
    const nextEvoStage = Math.min(2, evoStage + 1);
    const nextEvoCfg = evoStage < 2 ? (EVO_CONFIG[nextEvoStage] || EVO_CONFIG[0]) : null;
    const nextEvoName = evoStage < 2 ? getMonsterDisplayName(sel.speciesId, nextEvoStage, false) : "";
    const evo1ReqLv = typeof getEvo1RequiredLevel === "function" ? getEvo1RequiredLevel(sel) : 25;
    const evo2Req = typeof getEvo2Requirement === "function" ? getEvo2Requirement(sel) : { reqLv: 38, jewelId: "evo_jewel_blue", jewelName: "Joyau Bleu", jewelIcon: "🔵", jewelQty: 15, isPrism: false };
    const nextEvoReqLv = nextEvoStage === 1 ? evo1ReqLv : (nextEvoStage === 2 ? evo2Req.reqLv : 0);
    const haveEvo2Jewel = (state.relics && state.relics[evo2Req.jewelId]) || 0;
    const jewelBadgeHtml = nextEvoStage === 2
      ? (evo2Req.isPrism
        ? `<span class="prism-jewel-anim text-[10px]">${evo2Req.jewelIcon} ${evo2Req.jewelName} : ${haveEvo2Jewel}/${evo2Req.jewelQty}</span>`
        : `<span class="font-bold ${haveEvo2Jewel >= evo2Req.jewelQty ? "text-emerald-300" : "text-amber-300"}">${evo2Req.jewelIcon} ${evo2Req.jewelName} : ${haveEvo2Jewel}/${evo2Req.jewelQty}</span>`)
      : "";
    const nextEvoPct = nextEvoCfg ? nextEvoCfg.bonusPct : 0;
    const statLabels = { hp: "PV", mp: "PM", atk: "ATK", def: "DEF", agi: "AGI" };
    const mainKey = sp.mainStat || "atk";
    const mainLabel = statLabels[mainKey] || mainKey.toUpperCase();
    const curMainBonus = evoStage >= 1
      ? ((mainKey === "hp" || mainKey === "mp") ? (curEvoCfg.mainPoolBonus || 0) : (curEvoCfg.mainStatBonus || 0))
      : 0;
    const nextMainBonus = nextEvoCfg
      ? ((mainKey === "hp" || mainKey === "mp") ? (nextEvoCfg.mainPoolBonus || 0) : (nextEvoCfg.mainStatBonus || 0))
      : 0;
    const nextPerkSummary = nextEvoCfg
      ? `+${nextEvoCfg.pcBonus || 0} PC • +${nextMainBonus} ${mainLabel}${nextEvoStage === 2 ? " • +5% Jauge & +8% Soin" : " • +2% Jauge"}`
      : "";
    const curStagePerkSummary = evoStage >= 1
      ? `+${curMainBonus} ${mainLabel} • +${curEvoCfg.gaugeGainBonus || 0}% Jauge${evoStage === 2 ? ` • +${Math.round((curEvoCfg.healEffBonus || 0) * 100)}% Soin` : ""}`
      : "";
    const evoStoneCount = state.relics.evo_stone || 0;

    const inPartyIdx = state.party.findIndex(m => m.uid === sel.uid);
    const inParty = inPartyIdx >= 0;
    const inCamp = state.hq.trainingSlots.includes(sel.uid);
    const xpNext = xpForNextLevel(sel.level);
    const xpPct = Math.min(100, Math.round((sel.xp / xpNext) * 100));
    const famTrait = FAMILY_TRAITS[sp.family] || FAMILY_TRAITS["???"] || { name: "Neutre", desc: "" };
    const weakEl = (sp.weak && ELEMENTS[sp.weak]) ? ELEMENTS[sp.weak] : { icon: "❓", name: sp.weak || "Aucune" };
    const resEl = (sp.resist && ELEMENTS[sp.resist]) ? ELEMENTS[sp.resist] : { icon: "❓", name: sp.resist || "Aucune" };
    const sealClass = sel.seal === "gold" ? "seal-gold" : sel.seal === "silver" ? "seal-silver" : "";
    const sealMention = sel.seal === "gold"
      ? `<div class="text-[10px] font-black text-seal-gold mt-0.5">👑 Lignée Dorée (+12% Stats, +2 Gén. + Passif Élite)</div>`
      : sel.seal === "silver"
        ? `<div class="text-[10px] font-black text-seal-silver mt-0.5">🥈 Lignée Argentée (+6% Stats, +1 Gén.)</div>`
        : "";

    const eqObj = sel.equipment ? SHOP_ITEMS[sel.equipment] : null;
    const eqLv = sel.equipment ? (state.equipmentLevels[sel.equipment] || 0) : 0;
    const availableEqs = Object.values(SHOP_ITEMS).filter(it => it.category === "equipment" && (state.inventory[it.id] || 0) > 0);

    const selSize = sp.size || 1;
    const usedSlots = getPartyUsedSlots();
    const isSelUntameable = sp.rank === "S" || sp.rank === "SS" || sp.untameable === true;
    const sizeBadgeHtml = selSize >= 2
      ? `<span class="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400 text-amber-300 font-black">[${selSize} Cases]</span>`
      : "";
    const untameableBadgeHtml = isSelUntameable
      ? `<div class="text-[10px] text-rose-300 font-black mt-0.5">🔒 Indressable (Synthèse requise)</div>`
      : "";

    const rosterLocked = isTeamRosterLocked();
    const quickSwapHtml = (!rosterLocked && !inParty && (usedSlots + selSize > 3)) ? `
      <div class="mt-2 bg-[#131924] p-2 rounded border border-sky-500/40">
        <div class="text-[10px] font-black text-sky-300 mb-1">🔄 Échange Rapide (1 clic) avec l'Équipe :</div>
        <div class="grid grid-cols-3 gap-1">
          ${state.party.map((pm, pIdx) => {
            const pName = getMonsterDisplayName(pm.speciesId, pm.evoStage || 0, false);
            const pmSize = MONSTER_DB[pm.speciesId]?.size || 1;
            const canSwap = (usedSlots - pmSize + selSize) <= 3;
            return `
              <button onclick="quickSwapMonsters('${pm.uid}', '${sel.uid}')" ${canSwap ? "" : "disabled"} class="rpg-btn py-1 px-1 text-[10px] truncate border-sky-500/50">
                ⇄ ${pIdx === 0 ? "👑" : ""}${pName}
              </button>
            `;
          }).join("")}
        </div>
      </div>
    ` : "";

    const treesHtml = (sel.trees || []).map((t, idx) => {
      const def = SKILL_TREES[t.id];
      if (!def) return "";
      const maxPts = getTreeMaxPts(t.id);
      const tierNum = def.tier || (maxPts >= 150 ? 3 : maxPts >= 100 ? 2 : 1);
      const tierRoman = tierNum === 3 ? "III" : tierNum === 2 ? "II" : "I";
      const remainingToCap = Math.max(0, maxPts - t.pts);
      const isMaxed = remainingToCap <= 0;
      const nodesHtml = (def.nodes || []).map(n => {
        const unlocked = t.pts >= n.cost;
        const elTag = n.elem && ELEMENTS[n.elem] ? `${ELEMENTS[n.elem].icon}` : "";
        return `
          <div class="flex items-center justify-between text-[11px] py-1 border-b border-slate-800 last:border-0 ${unlocked ? "text-emerald-300" : "text-slate-500"}">
            <span>${unlocked ? "✓" : "○"} ${elTag} <b>${n.name}</b> <span class="text-[10px] opacity-80">(${n.cost} PC)</span></span>
            <span class="text-[10px]">${n.type === "skill" ? `${n.mp} PM` : "Passif"}</span>
          </div>
        `;
      }).join("");

      return `
        <div class="bg-[#131924] border border-slate-700 rounded-lg p-2.5 mt-2">
          <div class="flex items-center justify-between gap-1 mb-1">
            <div class="min-w-0">
              <span class="text-xs font-black text-[#f5b942]">${def.icon} ${def.name} (${t.pts}/${maxPts} PC)</span>
              <span class="ml-1 inline-block text-[9px] px-1.5 py-0.2 rounded bg-slate-800 border border-slate-600 text-sky-300 font-bold">Palier ${tierRoman} • ${maxPts} PC</span>
            </div>
            <div class="flex gap-1 shrink-0">
              <button onclick="investPC('${sel.uid}', ${idx}, 1)" ${sel.unspentPC < 1 || isMaxed ? "disabled" : ""} class="rpg-btn px-2 py-0.5 text-[10px]">+1</button>
              <button onclick="investPC('${sel.uid}', ${idx}, 5)" ${sel.unspentPC < 1 || isMaxed ? "disabled" : ""} class="rpg-btn rpg-btn-gold px-2 py-0.5 text-[10px]">+5</button>
              <button onclick="investPC('${sel.uid}', ${idx}, ${remainingToCap})" ${sel.unspentPC < 1 || isMaxed ? "disabled" : ""} class="rpg-btn px-2 py-0.5 text-[10px] border-emerald-500/60 text-emerald-300">MAX</button>
            </div>
          </div>
          ${nodesHtml}
        </div>
      `;
    }).join("");

    const isInjured = (sel.injuredBattles || 0) > 0;
    const statMeters = [
      { label: "PV", valText: `${sel.hp}/${st.maxHp}`, pct: Math.min(100, Math.max(10, Math.round((st.maxHp / 500) * 100))), textCls: "text-emerald-400", fillCls: "bg-emerald-400" },
      { label: "PM", valText: `${sel.mp}/${st.maxMp}`, pct: Math.min(100, Math.max(10, Math.round((st.maxMp / 220) * 100))), textCls: "text-cyan-300", fillCls: "bg-cyan-400" },
      { label: "ATK", valText: `${st.atk}`, pct: Math.min(100, Math.max(10, Math.round((st.atk / 160) * 100))), textCls: isInjured ? "text-rose-300" : "text-rose-400", fillCls: "bg-rose-400" },
      { label: "DEF", valText: `${st.def}`, pct: Math.min(100, Math.max(10, Math.round((st.def / 160) * 100))), textCls: isInjured ? "text-rose-300" : "text-amber-300", fillCls: "bg-amber-400" },
      { label: "AGI", valText: `${st.agi}`, pct: Math.min(100, Math.max(10, Math.round((st.agi / 160) * 100))), textCls: isInjured ? "text-rose-300" : "text-purple-300", fillCls: "bg-purple-400" }
    ];

    const statsSubtabHtml = `
      <div class="bg-[#131924] p-2 rounded-lg border border-slate-800">
        <div class="grid grid-cols-5 gap-1.5 text-center text-[10px]">
          ${statMeters.map(sm => `
            <div>
              <div class="text-slate-400 font-bold">${sm.label}</div>
              <div class="font-extrabold ${sm.textCls} mb-1">${sm.valText}</div>
              <div class="stat-meter-track">
                <div class="stat-meter-fill ${sm.fillCls}" style="width:${sm.pct}%"></div>
              </div>
            </div>
          `).join("")}
        </div>
        <div class="flex items-center justify-center gap-2 mt-2 pt-1.5 border-t border-slate-800/90 text-[10px] font-bold flex-wrap">
          <span class="px-2 py-0.5 rounded-full bg-rose-950/85 border border-rose-500/50 text-rose-200">
            ⚠️ Faible : ${weakEl.icon} ${weakEl.name}
          </span>
          <span class="px-2 py-0.5 rounded-full bg-cyan-950/85 border border-cyan-500/50 text-cyan-200">
            🛡️ Résiste : ${resEl.icon} ${resEl.name}
          </span>
        </div>
      </div>

      ${evoStage < 2 ? `
        <div class="mt-2 space-y-1.5">
          ${canEvo ? `
            <div class="bg-[#131924]/90 border border-sky-500/35 rounded-lg px-2.5 py-1.5 text-[10px] text-amber-200 flex items-center justify-between gap-1 flex-wrap">
              <span>✨ Bonus Évolution : <b>${nextPerkSummary}</b></span>
              ${jewelBadgeHtml}
            </div>
          ` : `
            <div class="bg-[#131924] border border-slate-700 rounded-lg px-2.5 py-1.5 text-[10px] text-slate-400">
              <div class="flex items-center justify-between gap-1 flex-wrap">
                <span>Prochaine évolution : <b class="text-slate-200">${nextEvoName}</b> (+${nextEvoPct}%)</span>
                <span class="text-sky-300 font-bold">${evoStage === 0 && sel.level >= 20 ? `Chance Évo I : ${Math.round(getProgressiveEvo1Chance(sel.level) * 100)}% / niv. (Niv.${nextEvoReqLv})` : `Req. Niv. ${nextEvoReqLv}`}</span>
              </div>
              ${nextEvoStage === 2 ? `<div class="mt-1 flex items-center justify-between text-[10px]"><span>Joyau requis :</span>${jewelBadgeHtml}</div>` : ""}
              <div class="text-[10px] text-amber-200/90 mt-0.5">Débloque : <b>${nextPerkSummary}</b></div>
            </div>
            ${evoStage === 0 && evoStoneCount > 0 ? `
              <button onclick="evolveMonster('${sel.uid}', true)" class="rpg-btn rpg-btn-purple w-full py-1.5 text-xs">
                💎 Utiliser Pierre d'Évolution (${evoStoneCount} dispo) → ${nextEvoName}
              </button>
            ` : ""}
          `}
        </div>
      ` : `
        <div class="mt-2 bg-amber-950/35 border border-amber-500/45 rounded-lg px-2.5 py-1.5 text-[10px] text-amber-300 font-bold text-center">
          👑 Forme Ultime atteinte (Stade 2/2 • Stats +38% • ${curStagePerkSummary})
        </div>
      `}


      <div class="mt-2 bg-slate-950/75 px-2.5 py-2 rounded-xl border border-slate-700/80 text-[11px] space-y-1.5">
        <div><span class="text-[#f5b942] font-extrabold">✦ Trait inné (${sp.trait?.name || "Inné"}) :</span> <span class="text-slate-200">${sp.trait?.desc || ""}</span></div>
        <div><span class="text-sky-300 font-extrabold">🧬 Trait de famille — ${sp.family} (${famTrait.name}) :</span> <span class="text-slate-200">${famTrait.desc}</span></div>
        <div><span class="text-amber-300 font-extrabold">${(LEADER_ARCHETYPES[sp.archetype] || LEADER_ARCHETYPES.striker).icon} Archétype Chef (${(LEADER_ARCHETYPES[sp.archetype] || LEADER_ARCHETYPES.striker).name}) :</span> <span class="text-slate-200">${(LEADER_ARCHETYPES[sp.archetype] || LEADER_ARCHETYPES.striker).desc}</span></div>
        ${sel.elitePassive ? `<div><span class="text-seal-gold font-extrabold">👑 ${sel.elitePassive.name} :</span> <span class="text-amber-100">${sel.elitePassive.desc}</span></div>` : ""}
      </div>
    `;

    const skillsSubtabHtml = `
      <div>
        <div class="flex items-center justify-between text-[11px] font-black text-slate-300 uppercase px-0.5">
          <span>Arbres de Compétences</span>
          <span class="text-emerald-400">PC disponibles : ${sel.unspentPC}</span>
        </div>
        ${treesHtml}
      </div>
    `;

    const gearSubtabHtml = `
      <div class="bg-[#131924] px-2.5 py-2 rounded-lg border border-slate-700">
        <div class="flex items-center justify-between text-xs">
          <span class="font-bold text-slate-300">⚔️ Équipement : ${eqObj ? `<span class="text-amber-300">${eqObj.icon} ${eqObj.name}${eqLv > 0 ? ` ${renderEquipmentRankBadge(eqLv, true)}` : ""}</span>` : `<span class="text-slate-500">Aucun</span>`}</span>
          ${eqObj ? `<button onclick="unequipMonster('${sel.uid}')" class="rpg-btn px-2 py-0.5 text-[10px]">Retirer</button>` : ""}
        </div>
        ${eqObj ? `<div class="text-[10px] text-amber-200 mt-0.5">${formatEquipmentSummary(sel.equipment, eqLv)}</div>` : ""}
        ${availableEqs.length > 0 ? `
          <div class="flex flex-wrap gap-1 mt-1.5">
            ${availableEqs.map(eq => {
              const itemEqLv = state.equipmentLevels[eq.id] || 0;
              const lvTag = itemEqLv > 0 ? ` ${renderEquipmentRankBadge(itemEqLv, true)}` : "";
              return `
                <button onclick="equipMonster('${sel.uid}', '${eq.id}')" class="rpg-btn px-2 py-1 text-[10px] border-amber-500/50">
                  Équiper ${eq.icon} ${eq.name}${lvTag} (${state.inventory[eq.id]})
                </button>
              `;
            }).join("")}
          </div>
        ` : (!eqObj ? `<div class="text-[10px] text-slate-500 mt-0.5">Achetez des équipements dans la Boutique 🛒.</div>` : "")}
      </div>

      <div class="mt-2 bg-[#131924] px-2.5 py-2 rounded-lg border border-slate-700">
        <div class="text-[10px] font-black text-emerald-300 mb-1.5">🎒 Soins & Consommables hors combat :</div>
        <div class="grid grid-cols-3 gap-1.5">${[
          ["herb", "🌿 Herbe", sel.hp <= 0 || sel.hp >= st.maxHp, ""],
          ["potion", "🧪 Potion", sel.hp <= 0 || sel.hp >= st.maxHp, ""],
          ["mana_dew", "🫐 Rosée", sel.hp <= 0 || sel.mp >= st.maxMp, ""],
          ["ether", "💧 Éther", sel.hp <= 0 || sel.mp >= st.maxMp, ""],
          ["camp_bandage", "🩹 Bandage", sel.hp <= 0 || !isInjured, ""],
          ["heal_elixir", "💉 Élixir", sel.hp <= 0 || (!isInjured && sel.hp >= st.maxHp && sel.mp >= st.maxMp), "rpg-btn-emerald"],
          ["yggdrasil_leaf", "🍃 Feuille", sel.hp > 0, "border-lime-400/50"]
        ].map(([k, lb, dis, cls]) => `<button onclick="useOutOfCombatItem('${sel.uid}','${k}')" ${(state.inventory[k] || 0) <= 0 || dis ? "disabled" : ""} class="rpg-btn ${cls} py-1.5 px-1 text-[10px]">${lb} (${state.inventory[k] || 0})</button>`).join("")}</div>
      </div>
    `;

    const needsCareDot = isInjured || sel.hp < st.maxHp;
    const activeTabContent = teamDetailTab === "skills"
      ? skillsSubtabHtml
      : teamDetailTab === "gear"
        ? gearSubtabHtml
        : statsSubtabHtml;

    teamDetailHtmlCache = {};
    detailHtml = `
      <div class="rpg-panel-gold ${getFamilyBgClass(sp.family)} p-3 mb-3 ${sealClass}">
        <div class="flex items-center gap-3">
          <div class="tcg-sprite-well p-2.5 relative shrink-0">
            ${sel.shiny ? `<span class="absolute -top-1.5 -right-1.5 text-xs">✨</span>` : ""}
            ${evoStage === 2 ? `<span class="absolute -bottom-1.5 left-1/2 -translate-x-1/2 text-[10px] px-1 rounded bg-amber-400 text-slate-950 font-extrabold">👑 II</span>` : evoStage === 1 ? `<span class="absolute -bottom-1.5 left-1/2 -translate-x-1/2 text-[10px] px-1 rounded bg-sky-400 text-slate-950 font-extrabold">✦ I</span>` : ""}
            ${renderMonsterSVG(sel.speciesId, 54, false, sel.shiny, evoStage)}
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex items-center justify-between gap-1">
              <div class="flex items-center gap-1.5 min-w-0 flex-wrap">
                <span class="text-[10px] px-1.5 py-0.5 rounded font-black rank-${sp.rank}">${sp.rank}</span>
                ${sizeBadgeHtml}
                <span class="text-sm font-black truncate">${dispName}${sel.shiny ? " ✨" : ""}</span>
                ${sel.plus > 0 ? `<span class="text-xs font-black text-amber-400">+${sel.plus}</span>` : ""}
              </div>
              <button onclick="toggleMonsterLock('${sel.uid}')" class="rpg-btn px-2 py-1 text-xs ${sel.locked ? "border-amber-400 text-amber-300" : "text-slate-400"}" title="Verrouiller contre la synthèse/libération">
                ${sel.locked ? "🔒" : "🔓"}
              </button>
            </div>
            ${untameableBadgeHtml}
            ${sealMention}
            ${isInjured ? `
              <div class="inline-block text-[10px] px-1.5 py-0.5 rounded bg-rose-950 border border-rose-500 text-rose-300 font-black mt-0.5">
                🩹 Blessé (${sel.injuredBattles}) — Toutes les stats -25%
              </div>
            ` : ""}
            <div class="text-[11px] text-slate-400">
              ${sp.family} • <span class="text-sky-300 font-bold">Stade ${evoStage}/2 (+${curEvoCfg.bonusPct || 0}%)</span> • Niv. ${sel.level}/${maxLevelFor(sel)}
              ${inCamp ? `<span class="text-sky-300 font-bold">• ⛺ Camp (${campXpPct}% XP)</span>` : ""}
            </div>
            ${curStagePerkSummary ? `<div class="text-[10px] text-purple-300 font-semibold mt-0.5">✦ Bonus Stade ${evoStage} : ${curStagePerkSummary}</div>` : ""}
            <div class="w-full h-1.5 bg-slate-800 rounded mt-1 overflow-hidden">
              <div class="h-full bg-amber-400" style="width:${xpPct}%"></div>
            </div>
            <div class="text-[10px] text-amber-200 mt-0.5">XP: ${sel.xp}/${xpNext} • <b class="text-emerald-400">PC dispo: ${sel.unspentPC}</b></div>
          </div>
        </div>

        ${rosterLocked ? `
          <div class="mt-2.5 px-2.5 py-1.5 rounded-lg bg-slate-900/85 border border-amber-500/40 text-[10px] text-amber-200 font-bold text-center">
            🔒 Composition d'équipe verrouillée en expédition (modifiable au Village).
          </div>
        ` : `
          <div class="flex gap-2 mt-2.5">
            ${inParty ? `
              ${inPartyIdx > 0 ? `<button onclick="promoteToLeader('${sel.uid}')" class="rpg-btn rpg-btn-gold px-2.5 py-1.5 text-xs">👑 Chef</button>` : ""}
              <button onclick="moveToReserve('${sel.uid}')" ${state.party.length <= 1 ? "disabled" : ""} class="rpg-btn flex-1 py-1.5 text-xs">
                ⬇️ Réserve
              </button>
            ` : `
              <button onclick="moveToParty('${sel.uid}')" ${(usedSlots + selSize) > 3 ? "disabled" : ""} class="rpg-btn rpg-btn-emerald flex-1 py-1.5 text-xs">
                ⬆️ Mettre en Équipe (${selSize} case${selSize > 1 ? "s" : ""})
              </button>
              <button onclick="releaseMonsterConfirm('${sel.uid}')" ${sel.locked ? "disabled" : ""} class="rpg-btn rpg-btn-red px-3 py-1.5 text-xs">
                🗑️
              </button>
            `}
          </div>
          ${quickSwapHtml}
        `}

        ${canEvo ? `
          <button onclick="evolveMonster('${sel.uid}', false)" class="rpg-btn rpg-btn-cyan w-full py-2 text-xs mt-2">
            ✨ Évoluer en ${nextEvoName} (Stade ${nextEvoStage}/2 • Stats +${nextEvoPct}%)
          </button>
        ` : ""}

        <div class="grid grid-cols-3 gap-1.5 mt-2.5 mb-2">
          <button onclick="setTeamDetailTab('stats')" class="subtab-pill ${teamDetailTab === "stats" ? "subtab-pill-active" : ""}">
            📊 Stats & Traits
          </button>
          <button onclick="setTeamDetailTab('skills')" class="subtab-pill ${teamDetailTab === "skills" ? "subtab-pill-active" : ""}">
            ✨ Compétences ${sel.unspentPC > 0 ? `<span class="px-1.5 py-0.2 rounded-full bg-emerald-500 text-slate-950 font-black text-[9px]">+${sel.unspentPC}</span>` : ""}
          </button>
          <button onclick="setTeamDetailTab('gear')" class="subtab-pill ${teamDetailTab === "gear" ? "subtab-pill-active" : ""}">
            🎒 Équip. & Soins ${eqObj ? `<span>${eqObj.icon}</span>` : ""}${needsCareDot ? `<span class="w-1.5 h-1.5 rounded-full bg-rose-400"></span>` : ""}
          </button>
        </div>

        ${activeTabContent}
      </div>
    `;
    teamDetailHtmlCache[sel.uid] = detailHtml;
  }

  const isRosterLockedNow = isTeamRosterLocked();
  const activeTeamCards = state.party.length
    ? state.party.map((m, idx) => {
        const sp = MONSTER_DB[m.speciesId] || { rank: "F", size: 1 };
        const st = computeStats(m);
        const name = getMonsterDisplayName(m.speciesId, m.evoStage || 0, false);
        const size = sp.size || 1;
        const hpPct = Math.max(0, Math.min(100, Math.round(m.hp / Math.max(1, st.maxHp) * 100)));
        const mpPct = Math.max(0, Math.min(100, Math.round(m.mp / Math.max(1, st.maxMp) * 100)));
        return `<div class="bg-[#131924] border ${teamSwapTargetUid === m.uid ? "border-sky-400 ring-2 ring-sky-400/40" : "border-slate-700"} rounded-lg p-2 min-w-0">
          <div class="flex items-center gap-1.5">${renderMonsterSVG(m.speciesId, 34, false, m.shiny, m.evoStage || 0)}<div class="min-w-0 flex-1"><div class="text-[10px] font-black truncate">${idx === 0 ? "👑 " : ""}${name}${m.shiny ? " ✨" : ""}</div><div class="text-[9px] text-slate-400">N.${m.level} • ${sp.rank} • ${size}C</div></div></div>
          <div class="text-[9px] text-emerald-300 mt-1">PV ${m.hp}/${st.maxHp}</div><div class="h-1 bg-slate-800 rounded overflow-hidden"><div class="h-full bg-emerald-400" style="width:${hpPct}%"></div></div>
          <div class="text-[9px] text-sky-300">PM ${m.mp}/${st.maxMp}</div><div class="h-1 bg-slate-800 rounded overflow-hidden"><div class="h-full bg-sky-400" style="width:${mpPct}%"></div></div>
          ${isRosterLockedNow
            ? `<div class="mt-2"><button onclick="openTeamDetailModal('${m.uid}')" class="rpg-btn w-full px-1 py-1 text-[9px]">📋 Fiche</button></div>`
            : `<div class="grid grid-cols-2 gap-1 mt-2"><button onclick="openTeamDetailModal('${m.uid}')" class="rpg-btn px-1 py-1 text-[9px]">Fiche</button><button onclick="openTeamReplacePicker('${m.uid}')" class="rpg-btn px-1 py-1 text-[9px]">Remplacer</button></div>`}
        </div>`;
      }).join("")
    : `<div class="col-span-3 text-center text-xs text-slate-400 py-3">Aucun monstre actif.${isRosterLockedNow ? "" : `<button onclick="openTeamReplacePicker(null)" class="rpg-btn rpg-btn-emerald w-full mt-2 py-2 text-xs">＋ Ajouter un monstre</button>`}</div>`;

  const reserveActionCards = sortedReserve.length
    ? sortedReserve.map(m => {
        const canAdd = getPartyUsedSlots() + (MONSTER_DB[m.speciesId]?.size || 1) <= 3;
        return `<div class="min-w-0">${renderMiniMonsterTile(m, false, false)}
          ${isRosterLockedNow ? "" : `<button onclick="${canAdd ? `moveToParty('${m.uid}')` : `openTeamSwapPicker('${m.uid}')`}" class="rpg-btn ${canAdd ? "rpg-btn-emerald" : "border-sky-500/60 text-sky-300"} w-full mt-1 py-1.5 px-1 text-[10px]">${canAdd ? "＋ Mettre en équipe" : "⇄ Choisir remplaçant"}</button>`}
          <button onclick="openTeamDetailModal('${m.uid}')" class="rpg-btn w-full mt-1 py-1 px-1 text-[9px]">Fiche</button>
        </div>`;
      }).join("")
    : reserveCards;

  el.innerHTML = `
    <div class="ux-kpi-ribbon">
      <div class="flex flex-wrap gap-1.5">
        <span class="ux-kpi-pill text-amber-200">⚔️ Équipe ${getPartyUsedSlots()}/3</span>
        <span class="ux-kpi-pill text-slate-300">📦 Réserve ${state.reserve.length}/30</span>
      </div>
      <button onclick="openAdventureInventory()" class="rpg-btn rpg-btn-gold min-h-[38px] px-3 py-1.5 text-xs font-black">🎒 Inventaire</button>
    </div>
    <div class="rpg-panel p-3 mb-3">
      <div class="flex items-center justify-between gap-2 mb-2"><span class="text-xs font-black text-slate-200">ÉQUIPE ACTIVE (${getPartyUsedSlots()}/3)</span><span class="text-[10px] text-slate-400">Touchez un monstre</span></div>
      <div class="grid grid-cols-3 gap-2">${activeTeamCards}</div>
    </div>
    <div class="rpg-panel p-3">
      <div class="flex flex-wrap items-center justify-between gap-1.5 mb-2">
        <span class="text-xs font-black text-slate-200">RÉSERVE <span class="text-amber-300">${sortedReserve.length}/${state.reserve.length}</span> <span class="text-[10px] text-slate-400 font-normal">(max 30)</span></span>
        <div class="ux-chip-row">
          <button onclick="teamSortBy='default'; renderCurrentTab();" class="ux-chip ${teamSortBy === 'default' ? 'ux-chip-active' : ''}">Défaut</button>
          <button onclick="teamSortBy='level'; renderCurrentTab();" class="ux-chip ${teamSortBy === 'level' ? 'ux-chip-active' : ''}">Niv</button>
          <button onclick="teamSortBy='rank'; renderCurrentTab();" class="ux-chip ${teamSortBy === 'rank' ? 'ux-chip-active' : ''}">Rang</button>
          <button onclick="teamSortBy='evo'; renderCurrentTab();" class="ux-chip ${teamSortBy === 'evo' ? 'ux-chip-active' : ''}">Évo</button>
        </div>
      </div>
      <div class="ux-chip-row mb-2.5">
        ${RANK_FILTER_LIST.map(rk => `
          <button onclick="teamRankFilter='${rk}'; playSFX('click'); renderCurrentTab();" class="ux-chip ${teamRankFilter === rk ? "ux-chip-active" : ""}">
            ${rk === "ALL" ? "Tous" : rk}
          </button>
        `).join("")}
      </div>
      <div class="grid grid-cols-3 gap-2">${reserveActionCards}</div>
    </div>
  `;
  const openModalOv = typeof document !== "undefined" ? document.getElementById("modal-overlay") : null;
  const openDetailBody = (openModalOv && !openModalOv.classList.contains("hidden"))
    ? document.getElementById("team-detail-modal-body")
    : null;
  if (openDetailBody && sel && teamDetailHtmlCache[sel.uid]) {
    openDetailBody.setAttribute("data-mon-uid", sel.uid);
    openDetailBody.innerHTML = teamDetailHtmlCache[sel.uid];
  }
}

function quickSwapMonsters(partyUid, reserveUid) {
  if (isTeamRosterLocked()) {
    showToast("🔒 Impossible de changer vos monstres en expédition ! Retournez au Village.");
    return;
  }
  const pIdx = state.party.findIndex(m => m.uid === partyUid);
  const rIdx = state.reserve.findIndex(m => m.uid === reserveUid);
  if (pIdx < 0 || rIdx < 0) return;

  const partyMon = state.party[pIdx];
  const reserveMon = state.reserve[rIdx];
  const pSize = MONSTER_DB[partyMon.speciesId]?.size || 1;
  const rSize = MONSTER_DB[reserveMon.speciesId]?.size || 1;
  const projectedUsed = getPartyUsedSlots() - pSize + rSize;
  if (projectedUsed > 3) {
    showToast(`⚠️ Place insuffisante (${rSize} cases requises, ${projectedUsed}/3 cases) !`);
    return;
  }
  state.hq.trainingSlots = state.hq.trainingSlots.filter(id => id !== reserveUid && id !== partyUid);
  state.party[pIdx] = reserveMon;
  state.reserve[rIdx] = partyMon;
  teamSwapTargetUid = null;
  ensurePartySlotsAndLeaderConsistent();
  closeModal();

  playSFX("click");
  saveGame();
  showToast(`🔄 ${getMonsterDisplayName(reserveMon.speciesId, reserveMon.evoStage || 0, false)} rejoint l'équipe !`);
  renderCurrentTab();
}

function renderMiniMonsterTile(m, isParty, isLeader) {
  const sp = MONSTER_DB[m.speciesId] || { rank: "F", family: "???", resist: null, size: 1 };
  const st = computeStats(m);
  const isSel = selectedTeamMonsterUid === m.uid;
  const inCamp = !isParty && state.hq.trainingSlots.includes(m.uid);
  const sealBorder = m.seal === "gold" ? "seal-gold" : m.seal === "silver" ? "seal-silver" : "";
  const foilClass = (sp.rank === "S" || sp.rank === "SS") ? "tcg-foil-legend" : "";
  const famBg = getFamilyBgClass(sp.family);
  const evoStage = m.evoStage || 0;
  const dispName = getMonsterDisplayName(m.speciesId, evoStage, false);
  const canEvo = canEvolveMonster(m);
  const hpPct = Math.max(0, Math.min(100, Math.round((m.hp / Math.max(1, st.maxHp)) * 100)));
  const mpPct = Math.max(0, Math.min(100, Math.round((m.mp / Math.max(1, st.maxMp)) * 100)));
  const sealBadge = m.seal === "gold" ? "👑" : m.seal === "silver" ? "🥈" : "";
  const resEl = (sp.resist && ELEMENTS[sp.resist]) ? ELEMENTS[sp.resist] : null;
  const eqDef = m.equipment && typeof SHOP_ITEMS !== "undefined" ? SHOP_ITEMS[m.equipment] : null;

  return `
    <button onclick="selectTeamMonster('${m.uid}')" class="tcg-card ${famBg} ${foilClass} flex flex-col items-center p-2 border-2 ${isSel ? "border-[#f5b942] shadow-[0_0_16px_rgba(245,185,66,0.35)]" : `border-slate-700/80 ${sealBorder}`} text-left">
      <div class="flex items-center justify-between w-full mb-1 gap-0.5">
        <span class="font-stat text-[10px] px-1.5 py-0.5 rounded font-extrabold rank-${sp.rank}">${sp.rank}</span>
        ${sealBadge ? `<span class="text-[10px]">${sealBadge}</span>` : ""}
        ${resEl ? `<span class="text-[10px]" title="Affinité ${resEl.name}">${resEl.icon}</span>` : ""}
        ${(sp.size || 1) >= 2 ? `<span class="font-stat text-[10px] px-1 rounded bg-amber-500/25 border border-amber-400 text-amber-300 font-extrabold">${sp.size}C</span>` : ""}
        <span class="font-stat text-[10px] text-amber-300 font-bold ml-auto">N.${m.level}</span>
      </div>

      ${isLeader ? `<span class="w-full text-center text-[10px] py-0.5 mb-1 rounded bg-amber-400 text-slate-950 font-extrabold tracking-wider">👑 CHEF</span>` : ""}
      ${inCamp ? `<span class="w-full text-center text-[10px] py-0.5 mb-1 rounded bg-sky-400 text-slate-950 font-extrabold tracking-wider">⛺ CAMP</span>` : ""}

      <div class="tcg-sprite-well relative w-full py-1.5 flex items-center justify-center">
        ${m.locked ? `<span class="absolute top-1 left-1 text-[10px]">🔒</span>` : ""}
        ${canEvo ? `<span class="absolute top-1 right-1 text-[10px] px-1 rounded bg-sky-400 text-slate-950 font-extrabold">ÉVO</span>` : (m.shiny ? `<span class="absolute top-1 right-1 text-[11px]">✨</span>` : "")}
        ${evoStage > 0 ? `<span class="absolute bottom-1 left-1 font-stat text-[10px] px-1 rounded bg-slate-900/85 text-sky-300 border border-sky-500/40 font-bold">${evoStage === 2 ? "👑II" : "✦I"}</span>` : ""}
        ${eqDef ? `<span class="absolute bottom-1 right-1 text-[10px]">${eqDef.icon || "⚔️"}</span>` : ""}
        ${renderMonsterSVG(m.speciesId, 38, false, m.shiny, evoStage)}
      </div>

      <span class="text-[10px] font-extrabold truncate w-full text-center mt-1.5 text-slate-100">${dispName}${m.plus > 0 ? ` <span class="font-stat text-amber-400">+${m.plus}</span>` : ""}</span>

      <div class="w-full mt-1 space-y-0.5">
        <div class="w-full h-1 bg-slate-900/90 rounded-full overflow-hidden">
          <div class="h-full bg-emerald-400" style="width:${hpPct}%"></div>
        </div>
        <div class="w-full h-1 bg-slate-900/90 rounded-full overflow-hidden">
          <div class="h-full bg-sky-400" style="width:${mpPct}%"></div>
        </div>
      </div>

      ${(m.injuredBattles || 0) > 0 ? `<span class="text-[10px] px-1.5 py-0.5 rounded bg-rose-950 border border-rose-500/80 text-rose-300 font-extrabold mt-1">🩹 Blessé (${m.injuredBattles})</span>` : ""}
      ${m.unspentPC > 0 ? `<span class="font-stat text-[10px] text-emerald-400 font-extrabold mt-0.5">+${m.unspentPC} PC</span>` : ""}
    </button>
  `;
}

function findMonsterByUid(id) {
  return state.party.find(m => m.uid === id) || state.reserve.find(m => m.uid === id);
}

function selectTeamMonster(id) {
  selectedTeamMonsterUid = id;
  playSFX("click");
  renderCurrentTab();
}

function toggleMonsterLock(id) {
  const m = findMonsterByUid(id);
  if (!m) return;
  m.locked = !m.locked;
  playSFX("click");
  saveGame();
  showToast(m.locked ? "🔒 Monstre verrouillé (protégé contre la synthèse)." : "🔓 Monstre déverrouillé.");
  renderCurrentTab();
}

function promoteToLeader(id) {
  if (isTeamRosterLocked()) {
    showToast("🔒 Impossible de changer de chef en expédition ! Retournez au Village.");
    return;
  }
  const idx = state.party.findIndex(m => m.uid === id);
  if (idx > 0) {
    const [mon] = state.party.splice(idx, 1);
    state.party.unshift(mon);
    playSFX("click");
    saveGame();
    showToast(`👑 ${getMonsterDisplayName(mon.speciesId, mon.evoStage || 0, false)} est maintenant Chef d'Équipe !`);
    renderCurrentTab();
  }
}

function equipMonster(uidMon, eqId) {
  const eqDef = typeof SHOP_ITEMS !== "undefined" ? SHOP_ITEMS[eqId] : null;
  if (!eqDef || eqDef.category !== "equipment") {
    showToast("Objet non équipable.");
    return;
  }
  const m = findMonsterByUid(uidMon);
  if (!m || !state.inventory[eqId] || state.inventory[eqId] <= 0) return;
  if (m.equipment) {
    state.inventory[m.equipment] = (state.inventory[m.equipment] || 0) + 1;
  }
  state.inventory[eqId]--;
  m.equipment = eqId;
  const st = computeStats(m);
  m.hp = Math.min(st.maxHp, m.hp);
  m.mp = Math.min(st.maxMp, m.mp);
  playSFX("click");
  saveGame();
  showToast(`⚔️ ${eqDef.name} équipé !`);
  renderCurrentTab();
}

function unequipMonster(uidMon) {
  const m = findMonsterByUid(uidMon);
  if (!m || !m.equipment) return;
  state.inventory[m.equipment] = (state.inventory[m.equipment] || 0) + 1;
  m.equipment = null;
  const st = computeStats(m);
  m.hp = Math.min(st.maxHp, m.hp);
  m.mp = Math.min(st.maxMp, m.mp);
  playSFX("click");
  saveGame();
  showToast("Équipement retiré et rangé dans le sac.");
  renderCurrentTab();
}

function moveToReserve(id) {
  if (isTeamRosterLocked()) {
    showToast("🔒 Impossible de changer vos monstres en expédition ! Retournez au Village.");
    return;
  }
  if (state.party.length <= 1) {
    showToast("⚠️ Gardez au moins 1 monstre dans l'équipe active !");
    return;
  }
  if (state.reserve.length >= 30) { showToast("Réserve pleine (30/30) !"); return; }
  const idx = state.party.findIndex(m => m.uid === id);
  if (idx >= 0) {
    const [removed] = state.party.splice(idx, 1);
    state.reserve.push(removed);
    ensurePartySlotsAndLeaderConsistent();
    if (!selectedTeamMonsterUid) selectedTeamMonsterUid = state.party[0]?.uid || removed.uid;
    playSFX("click");
    saveGame();
    renderCurrentTab();
  }
}

function moveToParty(id) {
  if (isTeamRosterLocked()) {
    showToast("🔒 Impossible de changer vos monstres en expédition ! Retournez au Village.");
    return;
  }
  const idx = state.reserve.findIndex(m => m.uid === id);
  if (idx < 0) return;
  const mon = state.reserve[idx];
  const monSize = MONSTER_DB[mon.speciesId]?.size || 1;
  const curUsed = getPartyUsedSlots();
  if (curUsed + monSize > 3) {
    showToast(`⚠️ Équipe pleine (${curUsed}/3 cases utilisées, requiert ${monSize} case${monSize > 1 ? "s" : ""}) !`);
    return;
  }
  state.hq.trainingSlots = state.hq.trainingSlots.filter(x => x !== id);
  const [moved] = state.reserve.splice(idx, 1);
  state.party.push(moved);
  ensurePartySlotsAndLeaderConsistent();
  playSFX("click");
  saveGame();
  renderCurrentTab();
}

function investPC(id, treeIdx, amt) {
  const m = findMonsterByUid(id);
  if (!m || !m.trees[treeIdx] || m.unspentPC <= 0) return;
  const tree = m.trees[treeIdx];
  const maxPts = getTreeMaxPts(tree.id);
  const actualAmt = Math.min(amt, m.unspentPC, Math.max(0, maxPts - tree.pts));
  if (actualAmt <= 0) return;
  const prevStats = computeStats(m);
  m.unspentPC -= actualAmt;
  tree.pts += actualAmt;
  const nextStats = computeStats(m);
  applyProportionalVitalsOnMaxIncrease(m, prevStats.maxHp, prevStats.maxMp, nextStats);
  playSFX("click");
  saveGame();
  renderCurrentTab();
}

function releaseMonsterConfirm(id) {
  const m = state.reserve.find(x => x.uid === id);
  if (!m || m.locked) return;
  const dispName = getMonsterDisplayName(m.speciesId, m.evoStage || 0, false);
  openModal(`
    <h3 class="text-sm font-black text-rose-400 mb-2">Relâcher ${dispName} ?</h3>
    <p class="text-xs text-slate-300 mb-4">Ce monstre (Niv.${m.level}) sera définitivement libéré.</p>
    <div class="flex gap-2">
      <button onclick="closeModal()" class="rpg-btn flex-1 py-2 text-xs">Annuler</button>
      <button onclick="doReleaseMonster('${id}')" class="rpg-btn rpg-btn-red flex-1 py-2 text-xs">Relâcher</button>
    </div>
  `);
}

function doReleaseMonster(id) {
  const rIdx = state.reserve.findIndex(x => x.uid === id);
  if (rIdx < 0) {
    closeModal();
    showToast("⚠️ Seul un monstre en Réserve peut être relâché.");
    return;
  }
  const m = state.reserve[rIdx];
  if (!m || m.locked) {
    closeModal();
    showToast("🔒 Ce monstre est verrouillé et ne peut pas être relâché.");
    return;
  }
  if (m.equipment) {
    state.inventory[m.equipment] = (state.inventory[m.equipment] || 0) + 1;
    m.equipment = null;
  }
  state.hq.trainingSlots = state.hq.trainingSlots.filter(x => x !== id);
  state.reserve.splice(rIdx, 1);
  if (selectedTeamMonsterUid === id) {
    selectedTeamMonsterUid = state.party[0]?.uid || state.reserve[0]?.uid || null;
  }
  closeModal();
  saveGame();
  renderCurrentTab();
  showToast("Monstre relâché.");
}

