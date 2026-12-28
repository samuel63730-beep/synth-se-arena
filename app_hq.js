/* ============================================================================
   13. TAB 4: CAMP DE BASE / QG & EQUIPMENT FORGE HELPERS
   ============================================================================ */
function getEquipmentRankClass(lv) {
  const n = Math.max(0, Number(lv) || 0);
  if (n >= 10) return "eq-rank-max-rainbow";
  return `eq-rank-${Math.min(9, n)}`;
}

function renderEquipmentRankBadge(lv, includePlus = true) {
  const n = Math.max(0, Number(lv) || 0);
  const cls = getEquipmentRankClass(n);
  if (n >= 10) {
    return `<span class="${cls}">${includePlus ? "+10 MAX" : "MAX +10"}</span>`;
  }
  if (n <= 0) {
    return includePlus ? `<span class="${cls}">+0</span>` : `<span class="${cls}">Rang 0</span>`;
  }
  return `<span class="${cls}">${includePlus ? `+${n}` : `Rang +${n}`}</span>`;
}

function getForgeMaterialRequirement(currentEqLv, eqId = null) {
  const nextRank = Math.max(1, Math.min(10, (currentEqLv || 0) + 1));
  const step = (typeof FORGE_UPGRADE_CURVE !== "undefined" && FORGE_UPGRADE_CURVE[nextRank])
    ? FORGE_UPGRADE_CURVE[nextRank]
    : { rank: nextRank, gold: 260 + (nextRank - 1) * 450, regionalQty: Math.max(1, nextRank), extraKey: nextRank >= 7 ? "forge_core" : "forge_shard", extraQty: nextRank >= 7 ? 1 : Math.ceil(nextRank / 2) };
  const extraKey = step.extraKey || (nextRank >= 7 ? "forge_core" : "forge_shard");
  const extraDef = (typeof FORGE_MATERIALS !== "undefined" && FORGE_MATERIALS[extraKey]) ? FORGE_MATERIALS[extraKey] : null;
  const regMat = (eqId && typeof getRegionalMaterialForEquipment === "function") ? getRegionalMaterialForEquipment(eqId) : null;
  return {
    nextRank,
    goldBase: step.gold,
    matKey: extraKey,
    matName: extraDef ? extraDef.name : (extraKey === "forge_core" ? "Noyau de Forge" : "Éclat de Forge"),
    matIcon: extraDef ? extraDef.icon : (extraKey === "forge_core" ? "💠" : "🔩"),
    matCost: step.extraQty || 1,
    regionalKey: regMat ? regMat.id : null,
    regionalName: regMat ? regMat.name : null,
    regionalIcon: regMat ? regMat.icon : "",
    regionalCost: regMat ? (step.regionalQty || 1) : 0
  };
}

function canAffordForgeUpgrade(eqId, currentEqLv) {
  const goldCost = getForgeUpgradeCost(eqId, currentEqLv);
  const req = getForgeMaterialRequirement(currentEqLv, eqId);
  const relics = (state && state.relics) || {};
  const extraOwned = relics[req.matKey] || 0;
  const regOwned = req.regionalKey ? (relics[req.regionalKey] || 0) : 0;
  const hasRegional = !req.regionalKey || regOwned >= req.regionalCost;
  return (state.gold >= goldCost) && (extraOwned >= req.matCost) && hasRegional;
}

/* ============================================================================
   13. TAB 4: CAMP DE BASE / QG (TRAINING, FORGE & SLIME HUT)
   ============================================================================ */
function getHQUpgradeCost(buildingId, currentLv) {
  const b = HQ_BUILDINGS[buildingId];
  if (!b || currentLv >= b.maxLevel) return 0;
  const raw = b.baseCosts[currentLv] || 1000;
  const discountPct = getTalentValue("hq_discount");
  return Math.max(50, Math.round(raw * (1 - discountPct / 100)));
}

function getForgeUpgradeCost(eqId, currentEqLv) {
  const nextRank = Math.max(1, Math.min(10, (currentEqLv || 0) + 1));
  const step = (typeof FORGE_UPGRADE_CURVE !== "undefined" && FORGE_UPGRADE_CURVE[nextRank]) ? FORGE_UPGRADE_CURVE[nextRank] : null;
  const base = step ? step.gold : (260 + (currentEqLv || 0) * 450);
  const forgeLv = (state && state.hq && state.hq.forge) || 1;
  const discPct = (HQ_BUILDINGS.forge && HQ_BUILDINGS.forge.discountByLevel[forgeLv]) || 0;
  return Math.max(50, Math.round(base * (1 - discPct / 100)));
}

let hqViewMode = "village";

function selectHqBuilding(id) {
  const valid = ["training", "forge", "slimeHut", "vault", "infirmary"];
  selectedHqBuilding = valid.includes(id) ? id : "training";
  playSFX("click");
  renderCurrentTab();
}

function isVillage2DActiveView() {
  return typeof currentTab !== "undefined" &&
    currentTab === "hq" &&
    hqViewMode === "village" &&
    typeof Village2D !== "undefined" &&
    typeof Village2D.isActive === "function" &&
    Village2D.isActive();
}

function buildHqCareBannerHtml(needsCare) {
  const careBannerAction = hqViewMode === "village"
    ? "if(typeof Village2D!=='undefined'&&Village2D.enterBuilding)Village2D.enterBuilding('infirmary');else selectHqBuilding('infirmary')"
    : "selectHqBuilding('infirmary')";
  return needsCare && (hqViewMode === "village" || selectedHqBuilding !== "infirmary") ? `
    <button onclick="${careBannerAction}" class="w-full mb-2 px-2.5 py-1.5 rounded-lg bg-rose-950/75 border border-rose-500/80 text-rose-100 text-[10.5px] font-extrabold flex items-center justify-between gap-2 text-left hover:bg-rose-900/75 transition-colors">
      <span>🚨 Équipe blessée/affaiblie — Toucher pour aller à l'Infirmerie</span>
      <span class="text-xs shrink-0">➡️</span>
    </button>
  ` : "";
}

function refreshHqAfterAction() {
  if (isVillage2DActiveView()) {
    const careSlot = document.getElementById("hq-care-banner-slot");
    if (careSlot && typeof partyNeedsCare === "function") {
      careSlot.innerHTML = buildHqCareBannerHtml(partyNeedsCare());
    }
    const discSpan = document.getElementById("hq-discount-label");
    if (discSpan && typeof getTalentValue === "function") {
      discSpan.textContent = `Réduc. QG : -${getTalentValue("hq_discount")}%`;
    }
    if (typeof Village2D.invalidateCache === "function") Village2D.invalidateCache();
    if (typeof updateHUD === "function") updateHUD();
    if (typeof updateNavBadges === "function") updateNavBadges();
    return;
  }
  renderCurrentTab();
}

function renderCampSceneSVG() {
  const trLv = (state.hq && state.hq.training) || 1;
  const fgLv = (state.hq && state.hq.forge) || 1;
  const hutLv = (state.hq && state.hq.slimeHut) || 1;
  const vaultLv = (state.hq && state.hq.vault) || 1;

  const trSlots = HQ_BUILDINGS.training.slotsByLevel[trLv] || 1;
  const trOccupied = (state.hq.trainingSlots || []).length;

  const canUpTr = trLv < 10 && state.gold >= getHQUpgradeCost("training", trLv);
  const canUpFg = fgLv < 10 && state.gold >= getHQUpgradeCost("forge", fgLv);
  const canUpHut = hutLv < 10 && state.gold >= getHQUpgradeCost("slimeHut", hutLv);
  const canUpVault = vaultLv < 10 && state.gold >= getHQUpgradeCost("vault", vaultLv);
  const needsCare = partyNeedsCare();

  const trTier = trLv >= 8 ? 3 : trLv >= 4 ? 2 : 1;
  const fgTier = fgLv >= 8 ? 3 : fgLv >= 4 ? 2 : 1;
  const hutTier = hutLv >= 8 ? 3 : hutLv >= 4 ? 2 : 1;
  const vaultTier = vaultLv >= 8 ? 3 : vaultLv >= 4 ? 2 : 1;

  const selHalo = (cx, cy, rx, ry) => `
    <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="rgba(251, 191, 36, 0.14)" stroke="#fbbf24" stroke-width="2" stroke-dasharray="5 3" class="camp-selected-halo" />
  `;

  const upBadge = (cx, cy) => `
    <g transform="translate(${cx}, ${cy})">
      <circle cx="0" cy="0" r="8" fill="#10b981" stroke="#fef08a" stroke-width="1.5" />
      <text x="0" y="3.2" text-anchor="middle" font-size="9" font-weight="900" fill="#ffffff">⬆</text>
    </g>
  `;

  const labelPill = (cx, cy, text, isSel, accentColor = "#94a3b8") => {
    const w = Math.max(66, text.length * 5.2 + 12);
    return `
      <g transform="translate(${cx}, ${cy})">
        <rect x="${-w / 2}" y="-8" width="${w}" height="15" rx="6" fill="${isSel ? "#1e1b0f" : "#0b1120"}" fill-opacity="0.92" stroke="${isSel ? "#fbbf24" : accentColor}" stroke-width="${isSel ? "1.4" : "0.9"}" />
        <text x="0" y="2.5" text-anchor="middle" font-size="8.2" font-weight="800" font-family="'Plus Jakarta Sans', sans-serif" fill="${isSel ? "#fde68a" : "#f1f5f9"}">${text}</text>
      </g>
    `;
  };

  // Training slot lanterns
  let slotOrbs = "";
  for (let i = 0; i < trSlots; i++) {
    const ox = 55 + i * 11 - ((trSlots - 1) * 5.5);
    const active = i < trOccupied;
    slotOrbs += `<circle cx="${ox}" cy="87" r="3" fill="${active ? "#38bdf8" : "#1e293b"}" stroke="${active ? "#bae6fd" : "#64748b"}" stroke-width="1" />`;
  }

  return `
    <div class="rounded-xl overflow-hidden border border-slate-700/90 shadow-lg mb-2 bg-[#090d18]">
      <svg viewBox="0 0 440 215" class="w-full h-auto block select-none" role="img" aria-label="Carte interactive du Camp de Base">
        <defs>
          <linearGradient id="campSkyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0b1226" />
            <stop offset="55%" stop-color="#1b1c3a" />
            <stop offset="100%" stop-color="#3b2645" />
          </linearGradient>
          <linearGradient id="campHillFar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1d2842" />
            <stop offset="100%" stop-color="#131c31" />
          </linearGradient>
          <linearGradient id="campMeadowGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#172a28" />
            <stop offset="50%" stop-color="#1b2622" />
            <stop offset="100%" stop-color="#141c1a" />
          </linearGradient>
          <radialGradient id="campFireGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.42" />
            <stop offset="55%" stop-color="#ea580c" stop-opacity="0.14" />
            <stop offset="100%" stop-color="#f59e0b" stop-opacity="0" />
          </radialGradient>
          <radialGradient id="campMoonGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#fef08a" stop-opacity="0.45" />
            <stop offset="100%" stop-color="#fef08a" stop-opacity="0" />
          </radialGradient>
        </defs>

        <!-- Twilight Sky & Stars -->
        <rect x="0" y="0" width="440" height="112" fill="url(#campSkyGrad)" />
        <circle cx="32" cy="18" r="1.1" fill="#fef9c3" opacity="0.85" />
        <circle cx="78" cy="12" r="1.4" fill="#e0f2fe" opacity="0.9" />
        <circle cx="132" cy="24" r="1" fill="#fef08a" opacity="0.7" />
        <circle cx="174" cy="11" r="1.3" fill="#ffffff" opacity="0.8" />
        <circle cx="268" cy="15" r="1.2" fill="#fde68a" opacity="0.85" />
        <circle cx="395" cy="19" r="1.4" fill="#e0f2fe" opacity="0.8" />
        <circle cx="418" cy="34" r="1" fill="#fef9c3" opacity="0.7" />

        <!-- Warm Twilight Moon -->
        <circle cx="326" cy="28" r="24" fill="url(#campMoonGlow)" />
        <circle cx="326" cy="28" r="10.5" fill="#fef3c7" />
        <circle cx="330" cy="25" r="9" fill="#181936" />

        <!-- Distant Hills & Pines -->
        <path d="M0,96 Q65,64 138,88 Q220,58 308,86 Q378,66 440,90 L440,118 L0,118 Z" fill="url(#campHillFar)" />
        <g fill="#0f1b24" opacity="0.9">
          <polygon points="18,98 25,77 32,98" />
          <polygon points="145,92 151,74 157,92" />
          <polygon points="286,91 292,73 298,91" />
          <polygon points="414,96 421,75 428,96" />
        </g>

        <!-- Meadow Clearing & Stone Paths -->
        <rect x="0" y="96" width="440" height="119" fill="url(#campMeadowGrad)" />
        <ellipse cx="220" cy="144" rx="195" ry="56" fill="#232922" opacity="0.55" />

        <!-- Radiating Stone Paths -->
        <g stroke="#475569" stroke-width="9" stroke-linecap="round" opacity="0.45">
          <line x1="220" y1="142" x2="220" y2="88" />
          <line x1="220" y1="142" x2="88" y2="102" />
          <line x1="220" y1="142" x2="352" y2="102" />
          <line x1="220" y1="142" x2="96" y2="170" />
          <line x1="220" y1="142" x2="344" y2="170" />
        </g>
        <g fill="#64748b" opacity="0.65">
          <ellipse cx="220" cy="112" rx="5" ry="2.5" />
          <ellipse cx="156" cy="121" rx="5" ry="2.5" />
          <ellipse cx="284" cy="121" rx="5" ry="2.5" />
          <ellipse cx="158" cy="156" rx="5" ry="2.5" />
          <ellipse cx="282" cy="156" rx="5" ry="2.5" />
        </g>

        <!-- Central Plaza & Animated Campfire -->
        <ellipse cx="220" cy="144" rx="52" ry="25" fill="url(#campFireGlow)" />
        <ellipse cx="220" cy="146" rx="22" ry="9" fill="#292524" stroke="#57534e" stroke-width="1" />
        <g fill="#78716c">
          <circle cx="204" cy="147" r="2.6" />
          <circle cx="211" cy="151" r="2.8" />
          <circle cx="220" cy="152" r="2.8" />
          <circle cx="229" cy="151" r="2.8" />
          <circle cx="236" cy="147" r="2.6" />
        </g>
        <!-- Logs -->
        <line x1="211" y1="147" x2="229" y2="142" stroke="#78350f" stroke-width="3.2" stroke-linecap="round" />
        <line x1="212" y1="142" x2="228" y2="148" stroke="#92400e" stroke-width="3.2" stroke-linecap="round" />
        <!-- Animated Flames -->
        <path d="M220,124 C226,131 229,138 225,144 C222,146 218,146 215,144 C211,138 214,131 220,124 Z" fill="#f97316" class="camp-flame" />
        <path d="M220,129 C223.5,134 225,139 222.5,143 C221,144.5 219,144.5 217.5,143 C215,139 216.5,134 220,129 Z" fill="#fde047" class="camp-flame-inner" />

        <!-- ============================================================
             1. INFIRMERIE (Top-Center: x=220, y=64)
             ============================================================ -->
        <g onclick="selectHqBuilding('infirmary')" style="cursor:pointer" class="camp-building-node">
          ${selectedHqBuilding === "infirmary" ? selHalo(220, 68, 42, 26) : ""}
          <!-- Medical Pavilion Tent -->
          <polygon points="188,78 220,46 252,78" fill="#ecfdf5" stroke="#10b981" stroke-width="1.5" />
          <polygon points="205,78 220,46 235,78" fill="#d1fae5" />
          <rect x="193" y="76" width="54" height="10" rx="2" fill="#065f46" />
          <!-- Emerald Cross Emblem -->
          <rect x="217.5" y="57" width="5" height="13" rx="1" fill="#10b981" />
          <rect x="213.5" y="61" width="13" height="5" rx="1" fill="#10b981" />
          <!-- Entrance Curtain -->
          <path d="M214,86 L214,76 Q220,73 226,76 L226,86 Z" fill="#047857" />
          ${needsCare ? `
            <g transform="translate(246, 50)" class="camp-selected-halo">
              <circle cx="0" cy="0" r="8.5" fill="#e11d48" stroke="#fecdd3" stroke-width="1.5" />
              <text x="0" y="3.5" text-anchor="middle" font-size="10" font-weight="900" fill="#ffffff">!</text>
            </g>
          ` : ""}
          ${labelPill(220, 96, needsCare ? "🏥 Soins !" : "🏥 Infirmerie", selectedHqBuilding === "infirmary", needsCare ? "#f43f5e" : "#10b981")}
        </g>

        <!-- ============================================================
             2. CAMP D'ENTRAÎNEMENT (Top-Left: x=74, y=88)
             ============================================================ -->
        <g onclick="selectHqBuilding('training')" style="cursor:pointer" class="camp-building-node">
          ${selectedHqBuilding === "training" ? selHalo(74, 88, 48, 30) : ""}
          ${trTier === 1 ? `
            <!-- Tier 1: Canvas Tent + Wooden Dummy -->
            <polygon points="36,102 64,66 92,102" fill="#1e3a5f" stroke="#38bdf8" stroke-width="1.4" />
            <polygon points="52,102 64,66 76,102" fill="#0f294a" />
            <line x1="64" y1="60" x2="64" y2="66" stroke="#cbd5e1" stroke-width="1.5" />
            <polygon points="64,60 73,63 64,66" fill="#38bdf8" />
          ` : trTier === 2 ? `
            <!-- Tier 2: Stone-base Barracks + Twin Banners -->
            <rect x="38" y="88" width="52" height="14" rx="2" fill="#334155" stroke="#64748b" stroke-width="1" />
            <polygon points="34,88 64,62 94,88" fill="#1d4ed8" stroke="#60a5fa" stroke-width="1.5" />
            <polygon points="50,88 64,62 78,88" fill="#1e40af" />
            <line x1="64" y1="54" x2="64" y2="62" stroke="#e2e8f0" stroke-width="1.6" />
            <polygon points="64,54 76,58 64,62" fill="#38bdf8" />
          ` : `
            <!-- Tier 3: Royal War Pavilion + Gilded Crest -->
            <rect x="36" y="87" width="56" height="15" rx="2" fill="#1e293b" stroke="#fbbf24" stroke-width="1.4" />
            <polygon points="32,87 64,58 96,87" fill="#0369a1" stroke="#fbbf24" stroke-width="1.6" />
            <polygon points="49,87 64,58 79,87" fill="#0c4a6e" />
            <circle cx="64" cy="72" r="4.5" fill="#fbbf24" />
            <line x1="64" y1="50" x2="64" y2="58" stroke="#fde047" stroke-width="1.8" />
            <polygon points="64,50 78,54.5 64,59" fill="#f59e0b" />
          `}
          <!-- Training Dummy -->
          <line x1="103" y1="84" x2="103" y2="102" stroke="#92400e" stroke-width="2.5" />
          <line x1="96" y1="90" x2="110" y2="90" stroke="#92400e" stroke-width="2.2" />
          <circle cx="103" cy="82" r="4" fill="${trTier === 3 ? "#fbbf24" : "#d97706"}" stroke="#fef3c7" stroke-width="0.8" />
          ${slotOrbs}
          ${canUpTr ? upBadge(109, 64) : ""}
          ${labelPill(74, 113, `⛺ Entraîn. N.${trLv}`, selectedHqBuilding === "training", "#38bdf8")}
        </g>

        <!-- ============================================================
             3. CAMP DES FORGERONS (Top-Right: x=366, y=88)
             ============================================================ -->
        <g onclick="selectHqBuilding('forge')" style="cursor:pointer" class="camp-building-node">
          ${selectedHqBuilding === "forge" ? selHalo(366, 88, 48, 30) : ""}
          <!-- Chimney & Animated Smoke -->
          <rect x="342" y="56" width="9" height="22" rx="1" fill="#475569" stroke="#94a3b8" stroke-width="1" />
          <circle cx="346.5" cy="51" r="3.5" fill="#cbd5e1" opacity="0.55" class="camp-smoke-1" />
          <circle cx="348" cy="48" r="4.2" fill="#94a3b8" opacity="0.45" class="camp-smoke-2" />

          ${fgTier === 1 ? `
            <!-- Tier 1: Timber Smithy -->
            <rect x="338" y="78" width="44" height="24" rx="2" fill="#451a03" stroke="#b45309" stroke-width="1.2" />
            <polygon points="333,79 360,62 387,79" fill="#78350f" stroke="#d97706" stroke-width="1.3" />
          ` : fgTier === 2 ? `
            <!-- Tier 2: Masonry & Slate Forge -->
            <rect x="336" y="77" width="48" height="25" rx="2" fill="#334155" stroke="#f59e0b" stroke-width="1.3" />
            <polygon points="331,78 360,59 389,78" fill="#9a3412" stroke="#fb923c" stroke-width="1.4" />
          ` : `
            <!-- Tier 3: Master Runic Golden Forge -->
            <rect x="335" y="76" width="50" height="26" rx="2" fill="#1e293b" stroke="#fbbf24" stroke-width="1.6" />
            <polygon points="330,77 360,56 390,77" fill="#b45309" stroke="#fde047" stroke-width="1.6" />
            <circle cx="360" cy="67" r="4" fill="#38bdf8" stroke="#fef08a" stroke-width="1" />
          `}
          <!-- Glowing Furnace Hearth -->
          <path d="M346,102 L346,88 Q355,83 364,88 L364,102 Z" fill="#1c1917" />
          <ellipse cx="355" cy="97" rx="6.5" ry="4.5" fill="#ea580c" class="camp-flame" />
          <ellipse cx="355" cy="98" rx="3.8" ry="2.6" fill="#fef08a" class="camp-flame-inner" />
          <!-- Anvil -->
          <path d="M386,98 L398,98 L396,93 L401,91 L385,91 L388,94 Z" fill="${fgTier === 3 ? "#fbbf24" : "#94a3b8"}" stroke="#e2e8f0" stroke-width="0.7" />
          <rect x="389" y="98" width="6" height="4" fill="#475569" />
          ${canUpFg ? upBadge(398, 64) : ""}
          ${labelPill(366, 113, `⚒️ Forge N.${fgLv}`, selectedHqBuilding === "forge", "#f59e0b")}
        </g>

        <!-- ============================================================
             4. CABANE À GLUANTS (Bottom-Left: x=82, y=168)
             ============================================================ -->
        <g onclick="selectHqBuilding('slimeHut')" style="cursor:pointer" class="camp-building-node">
          ${selectedHqBuilding === "slimeHut" ? selHalo(82, 168, 48, 28) : ""}
          ${hutTier === 1 ? `
            <!-- Tier 1: Cozy Organic Dome Hut -->
            <path d="M46,182 C46,154 102,154 102,182 Z" fill="#15803d" stroke="#4ade80" stroke-width="1.4" />
            <path d="M66,182 L66,169 Q74,164 82,169 L82,182 Z" fill="#451a03" stroke="#a16207" stroke-width="1" />
          ` : hutTier === 2 ? `
            <!-- Tier 2: Mossy Stone-Rimmed Slime Dome -->
            <path d="M44,182 C44,151 104,151 104,182 Z" fill="#0d9488" stroke="#5eead4" stroke-width="1.5" />
            <rect x="44" y="178" width="60" height="5" rx="2" fill="#475569" />
            <path d="M65,182 L65,168 Q74,162 83,168 L83,182 Z" fill="#1e293b" stroke="#34d399" stroke-width="1.2" />
            <circle cx="55" cy="169" r="3" fill="#fef08a" />
          ` : `
            <!-- Tier 3: Royal Emerald Slime Sanctuary -->
            <path d="M42,182 C42,148 106,148 106,182 Z" fill="#059669" stroke="#fbbf24" stroke-width="1.7" />
            <polygon points="68,153 71,146 74,151 77,146 80,153" fill="#fbbf24" />
            <path d="M65,182 L65,167 Q74,161 83,167 L83,182 Z" fill="#064e3b" stroke="#fde047" stroke-width="1.3" />
            <circle cx="54" cy="168" r="3.2" fill="#67e8f9" />
            <circle cx="94" cy="168" r="3.2" fill="#67e8f9" />
          `}
          <!-- Hopping Blue Slime Mascot -->
          <g class="camp-slime-hop">
            <path d="M107,182 C107,173 112,170 115,167 C118,170 123,173 123,182 Z" fill="#38bdf8" stroke="#bae6fd" stroke-width="1" />
            <circle cx="112.5" cy="176.5" r="1.2" fill="#0f172a" />
            <circle cx="117.5" cy="176.5" r="1.2" fill="#0f172a" />
            <ellipse cx="112" cy="173" rx="1.6" ry="0.9" fill="#ffffff" opacity="0.8" />
          </g>
          ${canUpHut ? upBadge(115, 149) : ""}
          ${labelPill(82, 194, `🛖 Gluants N.${hutLv}`, selectedHqBuilding === "slimeHut", "#10b981")}
        </g>

        <!-- ============================================================
             5. CHAMBRE FORTE (Bottom-Right: x=358, y=168)
             ============================================================ -->
        <g onclick="selectHqBuilding('vault')" style="cursor:pointer" class="camp-building-node">
          ${selectedHqBuilding === "vault" ? selHalo(358, 168, 48, 28) : ""}
          ${vaultTier === 1 ? `
            <!-- Tier 1: Stone Strongbox -->
            <rect x="334" y="156" width="48" height="26" rx="4" fill="#334155" stroke="#94a3b8" stroke-width="1.4" />
            <circle cx="358" cy="169" r="7.5" fill="#475569" stroke="#cbd5e1" stroke-width="1.4" />
            <line x1="354" y1="169" x2="362" y2="169" stroke="#f8fafc" stroke-width="1.4" />
          ` : vaultTier === 2 ? `
            <!-- Tier 2: Fortified Brass-Trimmed Vault -->
            <rect x="331" y="153" width="54" height="29" rx="5" fill="#1e293b" stroke="#f59e0b" stroke-width="1.5" />
            <rect x="336" y="158" width="44" height="24" rx="3" fill="#0f172a" />
            <circle cx="358" cy="170" r="8.5" fill="#b45309" stroke="#fde047" stroke-width="1.5" />
            <circle cx="358" cy="170" r="3" fill="#fef08a" />
          ` : `
            <!-- Tier 3: Gilded Royal Treasury -->
            <rect x="329" y="150" width="58" height="32" rx="5" fill="#1e1b4b" stroke="#fbbf24" stroke-width="1.8" />
            <polygon points="327,151 358,140 389,151" fill="#d97706" stroke="#fef08a" stroke-width="1.3" />
            <circle cx="358" cy="168" r="9.5" fill="#f59e0b" stroke="#fef9c3" stroke-width="1.6" />
            <polygon points="358,162 362,168 358,174 354,168" fill="#38bdf8" />
          `}
          ${canUpVault ? upBadge(392, 149) : ""}
          ${labelPill(358, 194, `🏦 Coffre N.${vaultLv}`, selectedHqBuilding === "vault", "#fbbf24")}
        </g>
      </svg>
    </div>
  `;
}

function renderHQ(el) {
  const needsCare = partyNeedsCare();
  const careBannerHtml = buildHqCareBannerHtml(needsCare);
  if (hqViewMode === "village" && typeof Village2D !== "undefined" && typeof Village2D.mount === "function") {
    const existingCanvas = el ? el.querySelector("#village2d-canvas") : null;
    if (existingCanvas && typeof Village2D.isActive === "function" && Village2D.isActive()) {
      const careSlot = el.querySelector("#hq-care-banner-slot");
      if (careSlot) careSlot.innerHTML = careBannerHtml;
      const discSpan = el.querySelector("#hq-discount-label");
      if (discSpan) discSpan.textContent = `Réduc. QG : -${getTalentValue("hq_discount")}%`;
      if (typeof Village2D.invalidateCache === "function") Village2D.invalidateCache();
      return;
    }
    const isRpgFs = Boolean(document.getElementById("app-shell") && document.getElementById("app-shell").classList.contains("rpg-fullscreen-mode"));
    el.innerHTML = `
      <div class="flex flex-col h-full min-h-0">
        <div class="${isRpgFs ? "hidden " : ""}flex items-center justify-between mb-1.5 shrink-0">
          <h2 class="text-xs font-black tracking-widest text-slate-400 uppercase">🏰 Camp de Base / QG</h2>
          <span id="hq-discount-label" class="text-[10px] text-amber-300 font-bold">Réduc. QG : -${getTalentValue("hq_discount")}%</span>
        </div>
        <div id="hq-care-banner-slot" class="shrink-0">${careBannerHtml}</div>
        <div id="village2d-mount" class="flex-1 min-h-0 flex flex-col"></div>
      </div>
    `;
    const mountEl = document.getElementById("village2d-mount");
    if (mountEl) Village2D.mount(mountEl);
    return;
  }

  const trLv = state.hq.training;
  const trSlots = HQ_BUILDINGS.training.slotsByLevel[trLv];
  const trXpPct = HQ_BUILDINGS.training.xpPctByLevel[trLv];
  const trCost = getHQUpgradeCost("training", trLv);

  const fgLv = state.hq.forge;
  const fgDisc = HQ_BUILDINGS.forge.discountByLevel[fgLv];
  const fgCost = getHQUpgradeCost("forge", fgLv);

  const hutLv = state.hq.slimeHut;
  const hutGold = HQ_BUILDINGS.slimeHut.goldPctByLevel[hutLv];
  const hutWins = HQ_BUILDINGS.slimeHut.winsPerDropByLevel[hutLv];
  const hutCost = getHQUpgradeCost("slimeHut", hutLv);
  const hutProgress = state.hq.slimeHutWinCounter % hutWins;

  const vaultInfo = getVaultProtectionInfo();
  const vaultLv = vaultInfo.vaultLv;
  const vaultCost = getHQUpgradeCost("vault", vaultLv);
  const infDetails = typeof getInfirmaryCostDetails === "function"
    ? getInfirmaryCostDetails()
    : { cost: getInfirmaryCost(), rawCost: getInfirmaryCost(), safeguardActive: false, injuredCount: 0, partyBreakdown: [] };
  const infCost = infDetails.cost;

  state.hq.trainingSlots = state.hq.trainingSlots.filter(id => state.reserve.some(r => r.uid === id)).slice(0, trSlots);

  const canUpMap = {
    training: trLv < 10 && state.gold >= trCost,
    forge: fgLv < 10 && state.gold >= fgCost,
    slimeHut: hutLv < 10 && state.gold >= hutCost,
    vault: vaultLv < 10 && state.gold >= vaultCost,
    infirmary: false
  };

  const navTiles = [
    { id: "training", icon: "⛺", label: "Entraîn.", sub: `N.${trLv}` },
    { id: "forge", icon: "⚒️", label: "Forge", sub: `N.${fgLv}` },
    { id: "slimeHut", icon: "🛖", label: "Gluants", sub: `N.${hutLv}` },
    { id: "vault", icon: "🏦", label: "Coffre", sub: `N.${vaultLv}` },
    { id: "infirmary", icon: "🏥", label: "Soin", sub: needsCare ? "!" : "OK" }
  ];

  const shortcutBarHtml = `
    <div class="grid grid-cols-5 gap-1 mb-2.5">
      ${navTiles.map(t => {
        const active = selectedHqBuilding === t.id;
        const canUp = canUpMap[t.id];
        const infAlert = t.id === "infirmary" && needsCare;
        return `
          <button onclick="selectHqBuilding('${t.id}')" class="relative py-1.5 px-1 rounded-lg border text-center transition-all flex flex-col items-center justify-center ${
            active
              ? "bg-amber-500/20 border-amber-400 text-amber-200 shadow-[0_0_10px_rgba(251,191,36,0.22)]"
              : infAlert
              ? "bg-rose-950/50 border-rose-500/80 text-rose-200"
              : "bg-[#111827] border-slate-700/80 text-slate-300 hover:border-slate-500"
          }">
            ${canUp ? `<span class="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 border border-[#0b1120] shadow-[0_0_5px_#34d399]"></span>` : ""}
            ${infAlert ? `<span class="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-rose-500 border border-[#0b1120] animate-ping"></span>` : ""}
            <span class="text-sm leading-none">${t.icon}</span>
            <span class="text-[9.5px] font-extrabold leading-tight mt-0.5 truncate w-full">${t.label}</span>
            <span class="text-[9px] font-stat font-bold ${active ? "text-amber-300" : infAlert ? "text-rose-300" : "text-slate-400"}">${t.sub}</span>
          </button>
        `;
      }).join("")}
    </div>
  `;

  const renderLevelHeader = (icon, title, titleColor, lv, buildingKey, cost) => {
    const pct = Math.min(100, Math.round((lv / 10) * 100));
    return `
      <div class="flex items-start justify-between gap-2 mb-2">
        <div class="flex items-center gap-2 min-w-0 flex-1">
          <div class="w-9 h-9 rounded-xl bg-slate-900/90 border border-slate-700 flex items-center justify-center text-xl shrink-0">${icon}</div>
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="text-xs font-black ${titleColor}">${title}</span>
              <span class="font-stat text-[10px] px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-white font-bold">Niv.${lv}/10</span>
            </div>
            <div class="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden border border-slate-700/80 mt-1">
              <div class="h-full bg-gradient-to-r from-amber-500 to-yellow-300 rounded-full transition-all" style="width:${pct}%"></div>
            </div>
          </div>
        </div>
        ${lv < 10 ? `
          <button onclick="upgradeHQ('${buildingKey}')" ${state.gold < cost ? "disabled" : ""} class="rpg-btn rpg-btn-gold px-2.5 py-1.5 text-[10px] shrink-0">
            ⬆️ Niv.${lv + 1}<br/><span class="font-stat">🪙 ${cost}</span>
          </button>
        ` : `<span class="text-[10px] font-black text-emerald-400 px-2 py-1 rounded bg-emerald-950/60 border border-emerald-500/40 shrink-0">MAX</span>`}
      </div>
    `;
  };

  let detailPanelHtml = "";

  if (selectedHqBuilding === "training") {
    const slotCards = [];
    for (let i = 0; i < trSlots; i++) {
      const monUid = state.hq.trainingSlots[i];
      const mon = monUid ? state.reserve.find(r => r.uid === monUid) : null;
      if (mon) {
        const dispName = getMonsterDisplayName(mon.speciesId, mon.evoStage || 0, false);
        slotCards.push(`
          <div class="bg-[#131924] border border-sky-400/70 rounded-lg p-2 flex flex-col items-center text-center relative">
            <button onclick="removeTrainingSlot('${mon.uid}')" class="absolute top-1 right-1 text-[10px] text-rose-400 font-black px-1">✖</button>
            ${renderMonsterSVG(mon.speciesId, 34, false, mon.shiny, mon.evoStage || 0)}
            <span class="text-[10px] font-bold truncate w-full mt-1">${dispName}</span>
            <span class="text-[9px] text-amber-300">Niv.${mon.level} • ${trXpPct}% XP</span>
          </div>
        `);
      } else {
        slotCards.push(`
          <button onclick="openTrainingPicker()" class="bg-[#131924] border-2 border-dashed border-slate-600 rounded-lg p-2 flex flex-col items-center justify-center text-center min-h-[84px] hover:border-sky-400">
            <span class="text-base text-slate-400">➕</span>
            <span class="text-[10px] font-bold text-slate-400 mt-1">Assigner</span>
            <span class="text-[9px] text-sky-300">${trXpPct}% XP</span>
          </button>
        `);
      }
    }

    detailPanelHtml = `
      <div class="rpg-panel p-3">
        ${renderLevelHeader("⛺", "Camp d'Entraînement", "text-sky-300", trLv, "training", trCost)}
        <p class="text-[10px] text-slate-300 mb-2">
          <b>${trSlots} slot(s)</b> actif(s) • Chaque monstre assigné reçoit <b>${trXpPct}%</b> de l'XP de combat !
        </p>
        <div class="grid grid-cols-2 gap-2">${slotCards.join("")}</div>
      </div>
    `;
  } else if (selectedHqBuilding === "forge") {
    const maxEqRank = (HQ_BUILDINGS.forge && HQ_BUILDINGS.forge.maxLevel) || 10;
    const forgeEquipments = Object.values(SHOP_ITEMS).filter(it => {
      if (it.category !== "equipment") return false;
      const eqLv = state.equipmentLevels[it.id] || 0;
      const totalOwned = (state.inventory[it.id] || 0) + [...state.party, ...state.reserve].filter(m => m.equipment === it.id).length;
      if (it.dojoExclusive || it.legacyOnly) return totalOwned > 0 || eqLv > 0;
      return true;
    });

    const shardOwned = (state.relics && state.relics.forge_shard) || 0;
    const coreOwned = (state.relics && state.relics.forge_core) || 0;
    const regionalMatKeys = (typeof REGION_FORGE_MATERIAL !== "undefined") ? [...new Set(Object.values(REGION_FORGE_MATERIAL))] : [];
    const regionalStockPills = regionalMatKeys.map(mk => {
      const mDef = (typeof FORGE_MATERIALS !== "undefined" && FORGE_MATERIALS[mk]) ? FORGE_MATERIALS[mk] : null;
      if (!mDef) return "";
      const qty = (state.relics && state.relics[mk]) || 0;
      return `<span title="${mDef.name}" class="px-1.5 py-0.5 rounded bg-slate-900/90 border ${qty > 0 ? "border-amber-500/40 text-amber-100" : "border-slate-800 text-slate-500"} text-[10px] font-stat">${mDef.icon} <b>${qty}</b></span>`;
    }).join("");

    const eqListHtml = forgeEquipments.map(eq => {
      const eqLv = state.equipmentLevels[eq.id] || 0;
      const bagCount = (state.inventory && state.inventory[eq.id]) || 0;
      const equippedCount = [...state.party, ...state.reserve].filter(m => m.equipment === eq.id).length;
      const totalOwned = bagCount + equippedCount;
      const unlocked = totalOwned > 0 || eqLv > 0;
      const fCost = getForgeUpgradeCost(eq.id, eqLv);
      const reqMat = getForgeMaterialRequirement(eqLv, eq.id);
      const extraHave = (state.relics && state.relics[reqMat.matKey]) || 0;
      const regHave = (reqMat.regionalKey && state.relics) ? (state.relics[reqMat.regionalKey] || 0) : 0;
      const okGold = state.gold >= fCost;
      const okExtra = extraHave >= reqMat.matCost;
      const okReg = !reqMat.regionalKey || regHave >= reqMat.regionalCost;
      const canForge = okGold && okExtra && okReg;

      const reqLineHtml = (unlocked && eqLv < maxEqRank && eqLv < fgLv) ? `
        <div class="flex items-center flex-wrap gap-1.5 mt-1 text-[9px] font-stat">
          ${reqMat.regionalKey ? `<span class="${okReg ? "text-emerald-300" : "text-rose-300"}">${reqMat.regionalIcon} ${regHave}/${reqMat.regionalCost} ${reqMat.regionalName}</span>` : ""}
          <span class="${okExtra ? "text-emerald-300" : "text-rose-300"}">${reqMat.matIcon} ${extraHave}/${reqMat.matCost}</span>
          <span class="${okGold ? "text-amber-200" : "text-rose-300"}">🪙 ${fCost}</span>
        </div>
      ` : "";

      const dismantleBtnHtml = bagCount > 0 ? `
        <button onclick="promptDismantleEquipment('${eq.id}')" class="rpg-btn px-2 py-1 text-[9px] text-rose-200 border border-rose-500/50 bg-rose-950/50 hover:bg-rose-900/60 shrink-0 leading-tight" title="Démanteler 1 exemplaire non équipé">
          🔨 Démanteler (${bagCount})
        </button>
      ` : "";

      return `
        <div class="bg-[#131924] border ${eqLv >= maxEqRank ? "border-amber-400/80" : eq.dojoExclusive ? "border-purple-500/60" : "border-slate-700"} rounded-lg p-2 mb-1.5 flex items-center justify-between gap-2 ${unlocked ? "" : "opacity-45"}">
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="text-sm">${eq.icon}</span>
              <span class="text-xs font-black text-white">${eq.name}</span>
              <span class="text-[10px] px-1.5 py-0.5 rounded bg-slate-900/90 border border-slate-700">${renderEquipmentRankBadge(eqLv, true)} <span class="text-slate-400 font-bold">/ +${fgLv}</span></span>
              ${totalOwned > 0 ? `<span class="text-[9px] text-slate-400 font-bold">Sac:${bagCount}${equippedCount > 0 ? ` • Éq:${equippedCount}` : ""}</span>` : ""}
            </div>
            <div class="text-[10px] text-slate-300 mt-0.5">${formatEquipmentSummary(eq.id, eqLv)}</div>
            ${reqLineHtml}
          </div>
          <div class="flex flex-col items-end gap-1 shrink-0">
            ${eqLv >= maxEqRank ? `<span class="text-[11px] px-2 py-0.5 rounded bg-slate-950/90 border border-amber-400/70 shrink-0">${renderEquipmentRankBadge(maxEqRank, false)}</span>` :
              !unlocked ? `<span class="text-[10px] text-slate-500 shrink-0">Non possédé</span>` :
              eqLv >= fgLv ? `<span class="text-[10px] text-rose-300 shrink-0">Forge N.${eqLv + 1} req.</span>` :
              `<button onclick="upgradeEquipmentForge('${eq.id}')" ${canForge ? "" : "disabled"} class="rpg-btn rpg-btn-gold px-2 py-1 text-[10px] shrink-0 leading-tight text-center">
                ⚒️ ${renderEquipmentRankBadge(eqLv + 1, true)}
              </button>`}
            ${dismantleBtnHtml}
          </div>
        </div>
      `;
    }).join("");

    detailPanelHtml = `
      <div class="rpg-panel p-3">
        ${renderLevelHeader("⚒️", "Camp des Forgerons", "text-amber-300", fgLv, "forge", fgCost)}
        <p class="text-[10px] text-slate-300 mb-1.5">
          Forge jusqu'à <b>+${fgLv}</b> (max +10) • Réduction Or : <b>-${fgDisc}%</b> • Exige le <b>matériau exclusif</b> de la région de chaque Ensemble.
        </p>
        <div class="bg-[#0f1420] border border-slate-700/80 rounded-lg px-2.5 py-1.5 mb-2 text-[10px] font-bold">
          <div class="flex items-center justify-between mb-1">
            <span class="text-slate-300">Matériaux de Forge :</span>
            <div class="flex items-center gap-2.5 font-stat">
              <span class="text-amber-200">🔩 Éclats : <b class="text-white">${shardOwned}</b></span>
              <span class="text-cyan-300">💠 Noyaux : <b class="text-white">${coreOwned}</b></span>
            </div>
          </div>
          ${regionalStockPills ? `<div class="flex items-center flex-wrap gap-1 pt-1 border-t border-slate-800/80">${regionalStockPills}</div>` : ""}
        </div>
        ${eqListHtml}
      </div>
    `;
  } else if (selectedHqBuilding === "slimeHut") {
    const giftFillPct = hutWins <= 1 ? 100 : Math.min(100, Math.round((hutProgress / hutWins) * 100));
    detailPanelHtml = `
      <div class="rpg-panel p-3">
        ${renderLevelHeader("🛖", "Cabane à Gluants", "text-emerald-300", hutLv, "slimeHut", hutCost)}
        <p class="text-[10px] text-slate-300 mb-2">
          Bonus d'Or aux victoires : <b class="text-amber-300">+${hutGold}%</b> • Cadeau : <b>1 / ${hutWins} victoire(s)</b> (Or majoritaire ou consommable rare).
        </p>
        <div class="bg-[#131924] p-2.5 rounded-lg border border-slate-700">
          <div class="flex items-center justify-between text-[10px] mb-1.5">
            <span class="text-slate-300">🎁 Prochain cadeau gluant :</span>
            <span class="font-bold text-emerald-300">${hutWins === 1 ? "Garanti à chaque victoire !" : `${hutProgress} / ${hutWins} victoires`}</span>
          </div>
          <div class="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-700">
            <div class="h-full bg-gradient-to-r from-emerald-500 to-teal-300 rounded-full transition-all" style="width:${giftFillPct}%"></div>
          </div>
        </div>
      </div>
    `;
  } else if (selectedHqBuilding === "vault") {
    const secPct = Math.max(0, Math.min(100, vaultInfo.pct));
    const expPct = Math.max(0, 100 - secPct);
    detailPanelHtml = `
      <div class="rpg-panel p-3">
        ${renderLevelHeader("🏦", "Chambre Forte", "text-amber-300", vaultLv, "vault", vaultCost)}
        <p class="text-[10px] text-slate-300 mb-2">
          Protège <b class="text-emerald-300">${vaultInfo.pct}%</b> de votre Or total contre les défaites en Aventure.
        </p>
        <div class="bg-[#131924] p-2.5 rounded-lg border border-slate-700">
          <div class="w-full h-3 bg-slate-900 rounded-full overflow-hidden border border-slate-700 flex mb-2">
            <div class="h-full bg-emerald-500 transition-all" style="width:${secPct}%" title="Or Sécurisé (${secPct}%)"></div>
            <div class="h-full bg-amber-500 transition-all" style="width:${expPct}%" title="Or Exposé (${expPct}%)"></div>
          </div>
          <div class="grid grid-cols-2 gap-2 text-[10px]">
            <div class="bg-emerald-950/35 border border-emerald-500/30 rounded p-1.5">
              <div class="text-slate-300">🔒 Or Sécurisé (${secPct}%)</div>
              <div class="font-black text-emerald-300 text-xs font-stat">🪙 ${vaultInfo.secured} Or</div>
            </div>
            <div class="bg-amber-950/35 border border-amber-500/30 rounded p-1.5">
              <div class="text-slate-300">⚠️ Or Exposé (${expPct}%)</div>
              <div class="font-black text-amber-300 text-xs font-stat">🪙 ${vaultInfo.exposed} Or</div>
            </div>
          </div>
        </div>
      </div>
    `;
  } else {
    // INFIRMARY
    const partyStatusHtml = (state.party || []).map(m => {
      const st = computeStats(m);
      const hpPct = st.maxHp > 0 ? Math.max(0, Math.min(100, Math.round((m.hp / st.maxHp) * 100))) : 0;
      const mpPct = st.maxMp > 0 ? Math.max(0, Math.min(100, Math.round((m.mp / st.maxMp) * 100))) : 0;
      const inj = m.injuredBattles || 0;
      const dispName = getMonsterDisplayName(m.speciesId, m.evoStage || 0, false);
      const sp = (typeof MONSTER_DB !== "undefined" && m.speciesId) ? MONSTER_DB[m.speciesId] : null;
      const monCare = Array.isArray(infDetails.partyBreakdown) ? infDetails.partyBreakdown.find(b => b.uid === m.uid) : null;
      const monCareCost = monCare ? monCare.cost : 0;
      const plusTag = (m.plus || 0) > 0 ? ` +${m.plus}` : "";
      return `
        <div class="bg-[#131924] border ${inj > 0 ? "border-rose-500/70" : hpPct < 100 || mpPct < 100 ? "border-amber-500/50" : "border-slate-700/80"} rounded-lg p-1.5 flex flex-col items-center text-center">
          ${renderMonsterSVG(m.speciesId, 30, false, m.shiny, m.evoStage || 0)}
          <div class="text-[9.5px] font-bold text-white truncate w-full mt-0.5">${dispName}</div>
          <div class="text-[8px] text-amber-300/90 font-bold">Rang ${sp ? sp.rank : "F"} • N.${m.level}${plusTag}</div>
          ${inj > 0
            ? `<span class="text-[8.5px] px-1 rounded bg-rose-950 border border-rose-500 text-rose-200 font-bold mt-0.5">🤕 Blessé (${inj})</span>`
            : `<span class="text-[8px] text-slate-400 mt-0.5">${monCareCost > 0 ? `Soin : 🪙 ${monCareCost}` : "En forme"}</span>`}
          <div class="w-full mt-1 space-y-0.5 font-stat text-[8.5px]">
            <div class="flex justify-between text-emerald-300"><span>PV</span><span>${m.hp}/${st.maxHp}</span></div>
            <div class="w-full h-1 bg-slate-900 rounded-full overflow-hidden"><div class="h-full bg-emerald-400" style="width:${hpPct}%"></div></div>
            <div class="flex justify-between text-sky-300"><span>PM</span><span>${m.mp}/${st.maxMp}</span></div>
            <div class="w-full h-1 bg-slate-900 rounded-full overflow-hidden"><div class="h-full bg-sky-400" style="width:${mpPct}%"></div></div>
          </div>
        </div>
      `;
    }).join("");

    detailPanelHtml = `
      <div class="rpg-panel p-3">
        <div class="flex items-center justify-between gap-2 mb-2">
          <div class="flex items-center gap-2">
            <div class="w-9 h-9 rounded-xl bg-emerald-950/80 border border-emerald-500/50 flex items-center justify-center text-xl">🏥</div>
            <div>
              <div class="text-xs font-black text-rose-300">Infirmerie & Soins du Camp</div>
              <div class="text-[10px] text-slate-400">État actuel de l'équipe active</div>
            </div>
          </div>
          ${(state.recoveryDebuffBattles || 0) > 0 ? `<span class="text-[10px] px-1.5 py-0.5 rounded bg-amber-950 border border-amber-400 text-amber-200 font-bold shrink-0">🩹 Convalescence (${state.recoveryDebuffBattles})</span>` : ""}
        </div>

        <div class="grid grid-cols-3 gap-1.5 mb-2.5">${partyStatusHtml}</div>

        <p class="text-[10px] text-slate-300 mb-2">
          Tarif indexé sur la puissance de l'équipe (Rang, Niveau, Évo, +N &amp; blessures). Le Soin de Secours est gratuit mais réduit Or &amp; XP de 50% pendant 2 combats.
        </p>
        ${infDetails.safeguardActive ? `
          <div class="bg-emerald-950/60 border border-emerald-500/50 rounded-lg px-2 py-1.5 mb-2 text-[9.5px] text-emerald-200">
            🛡️ <b>Garde-fou trésorerie faible :</b> tarif normal <b>🪙 ${infDetails.rawCost} Or</b> plafonné à <b>🪙 ${infCost} Or</b> pour éviter tout blocage.
          </div>
        ` : ""}
        <div class="grid grid-cols-2 gap-2">
          <button onclick="payFullInfirmary()" ${((!needsCare && (state.recoveryDebuffBattles || 0) <= 0) || state.gold < infCost) ? "disabled" : ""} class="rpg-btn rpg-btn-emerald py-2 px-2 text-[10px] leading-tight">
            🏥 Infirmerie Complète<br/><span class="font-black">🪙 ${infCost} Or${infDetails.safeguardActive ? ` (plafonné)` : ""}</span>
          </button>
          <button onclick="useEmergencyRecovery()" ${!needsCare ? "disabled" : ""} class="rpg-btn rpg-btn-orange py-2 px-2 text-[10px] leading-tight">
            🩹 Soin de Secours (Gratuit)<br/><span class="font-normal">75% PV / 50% PM • Malus 2 combats</span>
          </button>
        </div>
      </div>
    `;
  }

  if (typeof Village2D !== "undefined" && typeof Village2D.stopLoop === "function") {
    Village2D.stopLoop();
  }

  el.innerHTML = `
    <div class="flex items-center justify-between mb-1.5">
      <h2 class="text-xs font-black tracking-widest text-slate-400 uppercase">🏰 Camp de Base / QG</h2>
      <span id="hq-discount-label" class="text-[10px] text-amber-300 font-bold">Réduc. QG : -${getTalentValue("hq_discount")}%</span>
    </div>
    <div id="hq-care-banner-slot">${careBannerHtml}</div>
    ${renderCampSceneSVG()}
    ${shortcutBarHtml}
    ${detailPanelHtml}
  `;
}

function upgradeHQ(buildingId) {
  const b = HQ_BUILDINGS[buildingId];
  const cur = state.hq[buildingId] || 1;
  if (!b || cur >= b.maxLevel) return;
  const cost = getHQUpgradeCost(buildingId, cur);
  if (state.gold < cost) return;
  state.gold -= cost;
  state.hq[buildingId] = cur + 1;
  playSFX("heal");
  saveGame();
  showToast(`🏰 ${b.name} amélioré au Niv.${cur + 1} !`);
  refreshHqAfterAction();
}

function upgradeEquipmentForge(eqId) {
  const item = (typeof SHOP_ITEMS === "object" && SHOP_ITEMS) ? SHOP_ITEMS[eqId] : null;
  if (!item || item.category !== "equipment") return;
  if (!state.equipmentLevels) state.equipmentLevels = {};
  const curLv = state.equipmentLevels[eqId] || 0;
  const totalOwned = ((state.inventory && state.inventory[eqId]) || 0) +
    [...(state.party || []), ...(state.reserve || [])].filter(m => m && m.equipment === eqId).length;
  if (totalOwned <= 0 && curLv <= 0) return;

  const maxEqRank = (typeof HQ_BUILDINGS !== "undefined" && HQ_BUILDINGS.forge && HQ_BUILDINGS.forge.maxLevel) || 10;
  const maxForge = Math.min(maxEqRank, (state.hq && state.hq.forge) || 1);
  if (curLv >= maxForge || curLv >= maxEqRank) return;
  if (!state.relics) state.relics = {};
  const cost = getForgeUpgradeCost(eqId, curLv);
  const reqMat = getForgeMaterialRequirement(curLv, eqId);
  const extraHave = state.relics[reqMat.matKey] || 0;
  const regHave = reqMat.regionalKey ? (state.relics[reqMat.regionalKey] || 0) : 0;

  if (state.gold < cost || extraHave < reqMat.matCost || (reqMat.regionalKey && regHave < reqMat.regionalCost)) {
    showToast("❌ Or ou matériaux insuffisants pour forger ce rang !");
    return;
  }

  state.gold -= cost;
  state.relics[reqMat.matKey] = extraHave - reqMat.matCost;
  if (reqMat.regionalKey) {
    state.relics[reqMat.regionalKey] = regHave - reqMat.regionalCost;
  }

  state.equipmentLevels[eqId] = curLv + 1;
  [...(state.party || []), ...(state.reserve || [])].forEach(m => {
    if (m && m.equipment === eqId) {
      // Temporarily compute previous stats before rank increase by checking previous equipment level effect
      state.equipmentLevels[eqId] = curLv;
      const oldSt = computeStats(m);
      state.equipmentLevels[eqId] = curLv + 1;
      const nextSt = computeStats(m);
      applyProportionalVitalsOnMaxIncrease(m, oldSt.maxHp, oldSt.maxMp, nextSt);
    }
  });
  playSFX("crit");
  saveGame();
  const regNote = reqMat.regionalKey ? `${reqMat.regionalIcon} -${reqMat.regionalCost}, ` : "";
  showToast(`⚒️ ${item.name} forgé au rang +${curLv + 1} (${regNote}${reqMat.matIcon} -${reqMat.matCost}, 🪙 -${cost}) !`);
  refreshHqAfterAction();
}

function promptDismantleEquipment(eqId) {
  const item = (typeof SHOP_ITEMS === "object" && SHOP_ITEMS) ? SHOP_ITEMS[eqId] : null;
  if (!item || item.category !== "equipment") return;
  const bagCount = (state.inventory && state.inventory[eqId]) || 0;
  if (bagCount <= 0) {
    showToast("Aucun exemplaire non équipé en inventaire à démanteler.");
    return;
  }
  const curLv = (state.equipmentLevels && state.equipmentLevels[eqId]) || 0;
  const yieldInfo = typeof getEquipmentDismantleYield === "function"
    ? getEquipmentDismantleYield(eqId, curLv)
    : { regionalKey: null, regionalName: null, regionalIcon: "", regionalQty: 0, shardQty: 1 };

  const yieldHtml = `
    <div class="bg-[#0f1523] border border-amber-500/40 rounded-lg p-2.5 my-2.5 text-xs space-y-1">
      <div class="text-[10px] uppercase tracking-wide text-slate-400 font-bold">Matériaux récupérés (~35 %)</div>
      ${yieldInfo.regionalKey && yieldInfo.regionalQty > 0
        ? `<div class="text-amber-200 font-black">${yieldInfo.regionalIcon} +${yieldInfo.regionalQty} ${yieldInfo.regionalName}</div>`
        : ""}
      <div class="text-slate-200 font-bold">🔩 +${yieldInfo.shardQty} Éclat${yieldInfo.shardQty > 1 ? "s" : ""} de Forge</div>
    </div>
  `;

  openModal(`
    <div class="text-center">
      <div class="text-base font-black text-rose-300 mb-1">🔨 Démanteler un équipement</div>
      <div class="text-xs text-white font-bold">${item.icon} ${item.name} <span class="text-amber-300">(+${curLv})</span></div>
      <div class="text-[10px] text-slate-400 mt-0.5">Exemplaires non équipés en sac : <b>${bagCount}</b></div>
      ${yieldHtml}
      <p class="text-[10px] text-slate-300 mb-3">
        Seul <b>1 exemplaire non équipé</b> du sac sera détruit. Les exemplaires équipés et le rang de Forge (<b>+${curLv}</b>) restent intacts.
      </p>
      <div class="grid grid-cols-2 gap-2">
        <button onclick="closeModal()" class="rpg-btn py-2 text-xs">Annuler</button>
        <button onclick="confirmDismantleEquipment('${eqId}')" class="rpg-btn py-2 text-xs bg-rose-700/80 border border-rose-400/70 text-white font-black">🔨 Confirmer</button>
      </div>
    </div>
  `);
}

function confirmDismantleEquipment(eqId) {
  const item = (typeof SHOP_ITEMS === "object" && SHOP_ITEMS) ? SHOP_ITEMS[eqId] : null;
  if (!item || item.category !== "equipment") { closeModal(); return; }
  if (!state.inventory) state.inventory = {};
  const bagCount = state.inventory[eqId] || 0;
  if (bagCount <= 0) {
    closeModal();
    showToast("Aucun exemplaire non équipé disponible.");
    return;
  }
  if (!state.relics) state.relics = {};
  const curLv = (state.equipmentLevels && state.equipmentLevels[eqId]) || 0;
  const yieldInfo = typeof getEquipmentDismantleYield === "function"
    ? getEquipmentDismantleYield(eqId, curLv)
    : { regionalKey: null, regionalName: null, regionalIcon: "", regionalQty: 0, shardQty: 1 };

  state.inventory[eqId] = Math.max(0, bagCount - 1);
  if (yieldInfo.regionalKey && yieldInfo.regionalQty > 0) {
    state.relics[yieldInfo.regionalKey] = (state.relics[yieldInfo.regionalKey] || 0) + yieldInfo.regionalQty;
  }
  if (yieldInfo.shardQty > 0) {
    state.relics.forge_shard = (state.relics.forge_shard || 0) + yieldInfo.shardQty;
  }

  playSFX("hit");
  saveGame();
  closeModal();
  const regMsg = (yieldInfo.regionalKey && yieldInfo.regionalQty > 0)
    ? `${yieldInfo.regionalIcon} +${yieldInfo.regionalQty} ${yieldInfo.regionalName}, `
    : "";
  showToast(`🔨 ${item.name} démantelé : ${regMsg}🔩 +${yieldInfo.shardQty} Éclat${yieldInfo.shardQty > 1 ? "s" : ""} !`);
  refreshHqAfterAction();
}

function openTrainingPicker() {
  const trSlots = HQ_BUILDINGS.training.slotsByLevel[state.hq.training];
  if (state.hq.trainingSlots.length >= trSlots) return;
  const candidates = state.reserve.filter(m => !state.hq.trainingSlots.includes(m.uid));
  if (candidates.length === 0) {
    showToast("Aucun monstre libre en réserve !");
    return;
  }
  const listHtml = candidates.map(m => {
    const sp = MONSTER_DB[m.speciesId];
    const dispName = getMonsterDisplayName(m.speciesId, m.evoStage || 0, m.shiny);
    return `
      <button onclick="assignTrainingSlot('${m.uid}')" class="rpg-btn p-2 flex items-center gap-2 text-left w-full mb-1.5">
        ${renderMonsterSVG(m.speciesId, 32, false, m.shiny, m.evoStage || 0)}
        <div class="flex-1">
          <div class="text-xs font-black text-white">${dispName}</div>
          <div class="text-[10px] text-slate-400">Rang ${sp.rank} • Stade ${m.evoStage || 0} • Niv.${m.level} (+${m.plus})</div>
        </div>
        <span class="text-[10px] text-sky-300 font-bold">Assigner</span>
      </button>
    `;
  }).join("");

  openModal(`
    <h3 class="text-sm font-black text-sky-300 mb-2">⛺ Choisir un monstre à entraîner</h3>
    <div class="max-h-[55dvh] overflow-y-auto">${listHtml}</div>
    <button onclick="closeModal()" class="rpg-btn w-full py-2 text-xs mt-2">Fermer</button>
  `);
}

function assignTrainingSlot(monUid) {
  if (!monUid || !Array.isArray(state.reserve) || !state.reserve.some(m => m && m.uid === monUid)) return;
  if (!Array.isArray(state.hq.trainingSlots)) state.hq.trainingSlots = [];
  const trSlots = HQ_BUILDINGS.training.slotsByLevel[state.hq.training] || 1;
  if (state.hq.trainingSlots.length < trSlots && !state.hq.trainingSlots.includes(monUid)) {
    state.hq.trainingSlots.push(monUid);
    playSFX("click");
    saveGame();
    if (!isVillage2DActiveView()) {
      closeModal();
    }
    refreshHqAfterAction();
    showToast("⛺ Monstre assigné au Camp d'Entraînement !");
  }
}

function removeTrainingSlot(monUid) {
  if (!Array.isArray(state.hq.trainingSlots)) state.hq.trainingSlots = [];
  state.hq.trainingSlots = state.hq.trainingSlots.filter(id => id !== monUid);
  playSFX("click");
  saveGame();
  refreshHqAfterAction();
}

