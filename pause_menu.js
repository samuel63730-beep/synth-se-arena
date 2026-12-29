/* ==========================================================================
   SYNTHÈSE ARENA — MENU PAUSE & MODE PLEIN ÉCRAN RPG (Lot 8.0-6A)
   Module autonome window.PauseMenu (0 chiffre à l'écran de jeu)
   ========================================================================== */
(function () {
  "use strict";

  const CLASSIC_HUD_KEY = "synthese_arena_classic_hud_v1";

  const INTERIOR_LABELS = {
    infirmary: { label: "Infirmerie", icon: "🏥" },
    shop: { label: "Boutique", icon: "🛒" },
    enclosure: { label: "Enclos à Monstres", icon: "🐾" },
    synthesis: { label: "Sanctuaire", icon: "🔮" },
    forge: { label: "Forge & Camp", icon: "⚒️" },
    training: { label: "Camp d'Entraînement", icon: "⛺" },
    hq: { label: "Mairie QG", icon: "🏛️" },
    dojo: { label: "Dojo", icon: "⚔️" },
    tower: { label: "Tour d'Éveil", icon: "🗼" }
  };

  const TAB_RETURN_META = {
    adventure: { label: "Carte du Monde", icon: "🗺️" },
    team: { label: "Équipe & Réserve", icon: "⚔️" },
    synthesis: { label: "Sanctuaire · Synthèse", icon: "🔮" },
    dojo: { label: "Dojo & Tour d'Éveil", icon: "🥋" },
    bestiary: { label: "Bestiaire", icon: "📖" }
  };

  const pmState = {
    open: false,
    section: "menu", // menu | team | grimoire | bestiary | talents_quests | status | system
    grimoireFilter: "all", // all | discovered | hints
    grimoireQuery: "",
    lastZoneKey: "",
    bannerTimer: null,
    manualBannerUntil: 0,
    pollTimer: null
  };

  function escHtml(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function stripNumbers(text) {
    return String(text || "")
      .replace(/\s*\([^)]*\d+[^)]*\)/g, "")
      .replace(/\s*[-–·:]\s*(?:secteur|étage|niveau|niv\.?|vague)\s*\d+.*$/i, "")
      .trim();
  }

  function isClassicHudEnabled() {
    try { return localStorage.getItem(CLASSIC_HUD_KEY) === "1"; } catch (_) { return false; }
  }

  function setClassicHudEnabled(flag) {
    try {
      if (flag) localStorage.setItem(CLASSIC_HUD_KEY, "1");
      else localStorage.removeItem(CLASSIC_HUD_KEY);
    } catch (_) {}
  }

  function inCombat() { return typeof combat !== "undefined" && !!combat; }
  function inExplore() { return typeof WorldExplore !== "undefined" && WorldExplore && typeof WorldExplore.isActive === "function" && WorldExplore.isActive(); }
  function inInterior() { return typeof VillageInteriors !== "undefined" && VillageInteriors && typeof VillageInteriors.isInside === "function" && VillageInteriors.isInside(); }

  function resolveCurrentZoneInfo() {
    if (inExplore()) {
      const sess = typeof window !== "undefined" && window._WE && window._WE.session ? window._WE.session : null;
      if (sess && (sess.isTower || sess.mode === "tower" || sess.towerFloor)) {
        return { key: "explore:tower", label: "Tour d'Éveil", icon: "🗼" };
      }
      const zid = (sess && (sess.zoneId || (sess.zone && sess.zone.id))) || (typeof selectedZoneId !== "undefined" ? selectedZoneId : "");
      let zObj = sess && sess.zone ? sess.zone : null;
      if (!zObj && zid && typeof ADVENTURE_ZONES !== "undefined" && Array.isArray(ADVENTURE_ZONES)) {
        zObj = ADVENTURE_ZONES.find(z => z && z.id === zid) || null;
      }
      const label = (zObj && zObj.name ? stripNumbers(zObj.name) : "") || "Terres d'Aventure";
      return { key: "explore:" + (zid || label), label, icon: (zObj && zObj.icon) || "🧭" };
    }
    const tab = typeof currentTab !== "undefined" ? currentTab : "hq";
    if (tab === "hq") {
      if (inInterior()) {
        const rid = typeof VillageInteriors.getCurrentId === "function" ? VillageInteriors.getCurrentId() : "";
        const meta = INTERIOR_LABELS[rid] || { label: "Bâtiment du Village", icon: "🏠" };
        return { key: "interior:" + (rid || "room"), label: meta.label, icon: meta.icon };
      }
      if (typeof window !== "undefined" && window.VillageHub && typeof window.VillageHub.isInside === "function" && window.VillageHub.isInside()) {
        return { key: "village:hub", label: "Carrefour des Horizons", icon: "🧭" };
      }
      return { key: "village:central", label: "Village Central", icon: "🏘️" };
    }
    const meta = TAB_RETURN_META[tab] || { label: "Village Central", icon: "🏘️" };
    return { key: "tab:" + tab, label: meta.label, icon: meta.icon };
  }

  function renderZoneBanner(label, icon) {
    const el = document.getElementById("zone-banner");
    if (!el) return;
    if (inCombat() || pmState.open) {
      el.classList.add("hidden");
      el.classList.remove("zone-banner-visible");
      return;
    }
    const clean = stripNumbers(label) || "Village Central";
    const glyph = icon ? String(icon).trim() : "📍";
    el.innerHTML = `<span class="zone-banner-icon" aria-hidden="true">${escHtml(glyph)}</span><span class="zone-banner-text">${escHtml(clean)}</span>`;
    el.classList.remove("hidden");
    void el.offsetWidth;
    el.classList.add("zone-banner-visible");
    clearTimeout(pmState.bannerTimer);
    pmState.bannerTimer = setTimeout(() => {
      el.classList.remove("zone-banner-visible");
      setTimeout(() => {
        if (!el.classList.contains("zone-banner-visible")) el.classList.add("hidden");
      }, 260);
    }, 2200);
  }

  function showZoneBanner(label, icon) {
    pmState.manualBannerUntil = Date.now() + 2600;
    const info = resolveCurrentZoneInfo();
    if (info && info.key) pmState.lastZoneKey = info.key;
    renderZoneBanner(label, icon);
  }

  function updatePauseButtonDot() {
    const btn = document.getElementById("btn-pause-menu");
    if (!btn) return;
    const claimable = typeof state !== "undefined" && state && typeof hasClaimableVillageQuest === "function" && hasClaimableVillageQuest(state);
    btn.classList.toggle("pause-has-dot", !!claimable);
  }

  function syncShellMode() {
    const shell = document.getElementById("app-shell");
    const classic = isClassicHudEnabled();
    if (shell) shell.classList.toggle("rpg-fullscreen-mode", !classic);

    const fight = inCombat();
    const explore = inExplore();
    const tab = typeof currentTab !== "undefined" ? currentTab : "hq";

    const btn = document.getElementById("btn-pause-menu");
    if (btn) {
      const hidden = fight || pmState.open;
      btn.classList.toggle("hidden", hidden);
      btn.setAttribute("aria-hidden", hidden ? "true" : "false");
      btn.setAttribute("aria-expanded", pmState.open ? "true" : "false");
      updatePauseButtonDot();
    }

    const retBar = document.getElementById("rpg-return-bar");
    if (retBar) {
      const showRet = !classic && !fight && !explore && tab !== "hq";
      retBar.classList.toggle("hidden", !showRet);
      retBar.setAttribute("aria-hidden", showRet ? "false" : "true");
      if (showRet) {
        const meta = TAB_RETURN_META[tab] || { label: "Service", icon: "🧭" };
        const tEl = document.getElementById("rpg-return-title");
        if (tEl) tEl.textContent = `${meta.icon} ${meta.label}`;
      }
    }

    if (fight) {
      const banner = document.getElementById("zone-banner");
      if (banner) {
        banner.classList.add("hidden");
        banner.classList.remove("zone-banner-visible");
      }
    }
  }

  function isOpen() { return pmState.open; }
  function isSubViewOpen() { return pmState.open && pmState.section !== "menu"; }
  function getActiveSection() { return pmState.section; }

  function open(section) {
    if (inCombat()) return false;
    const overlay = document.getElementById("pause-overlay");
    if (!overlay) return false;
    const wasOpen = pmState.open;
    pmState.open = true;
    pmState.section = section && typeof section === "string" ? section : "menu";
    overlay.classList.remove("hidden");
    overlay.setAttribute("aria-hidden", "false");
    const banner = document.getElementById("zone-banner");
    if (banner) {
      banner.classList.add("hidden");
      banner.classList.remove("zone-banner-visible");
    }
    if (!wasOpen) {
      if (typeof playSFX === "function") { try { playSFX("pause_open"); } catch (_) {} }
      if (typeof window !== "undefined" && typeof window.setMusicDucked === "function") {
        try { window.setMusicDucked(true); } catch (_) {}
      }
    }
    syncShellMode();
    refresh();
    return true;
  }

  function close(silent) {
    const overlay = document.getElementById("pause-overlay");
    const wasOpen = pmState.open;
    pmState.open = false;
    pmState.section = "menu";
    if (overlay) {
      overlay.classList.add("hidden");
      overlay.setAttribute("aria-hidden", "true");
    }
    if (typeof window !== "undefined" && typeof window.setMusicDucked === "function") {
      try { window.setMusicDucked(false); } catch (_) {}
    }
    if (wasOpen && !silent && typeof playSFX === "function") { try { playSFX("pause_close"); } catch (_) {} }
    syncShellMode();
  }

  function toggle() {
    if (pmState.open) close();
    else open("menu");
  }

  function openSection(section) {
    if (section === "inventory") {
      if (typeof openAdventureInventory === "function") openAdventureInventory();
      return;
    }
    if (!pmState.open) {
      open(section || "menu");
      return;
    }
    pmState.section = section || "menu";
    if (typeof playSFX === "function") { try { playSFX("click"); } catch (_) {} }
    refresh();
  }

  function returnToVillage() {
    if (inCombat()) {
      if (typeof showToast === "function") showToast("⚠️ Terminez le combat en cours !");
      return;
    }
    if (inExplore()) {
      if (typeof showToast === "function") showToast("⚠️ Extrayez-vous d'abord de la zone d'exploration !");
      return;
    }
    if (pmState.open) close(true);
    else if (typeof window !== "undefined" && typeof window.setMusicDucked === "function") {
      try { window.setMusicDucked(false); } catch (_) {}
    }
    if (typeof window !== "undefined" && typeof window.returnToVillageSpawn === "function") {
      window.returnToVillageSpawn("plaza", { source: "pause_menu" });
      return;
    }
    if (typeof switchTab === "function") switchTab("hq");
    syncShellMode();
    if (!inInterior() && typeof window !== "undefined" && typeof window.setMusicState === "function") {
      try { window.setMusicState("village"); } catch (_) {}
    }
  }

  function debugUnstuckToVillage() {
    if (inCombat()) {
      if (typeof showToast === "function") showToast("⚠️ Terminez le combat en cours avant d'utiliser le déblocage !");
      return;
    }
    if (inExplore()) {
      const ok = typeof window !== "undefined" && typeof window.confirm === "function"
        ? window.confirm("Déblocage : quitter l'exploration en cours et revenir au centre du village ?")
        : true;
      if (!ok) return;
    }
    const st = typeof state !== "undefined" && state ? state : null;
    const party = st && Array.isArray(st.party) ? st.party : [];
    const allKo = party.length > 0 && party.every((m) => !m || (Number(m.hp) || 0) <= 0);
    const spawnMode = allKo ? "infirmary_wakeup" : "plaza";
    if (pmState.open) close(true);
    else if (typeof window !== "undefined" && typeof window.setMusicDucked === "function") {
      try { window.setMusicDucked(false); } catch (_) {}
    }
    if (typeof window !== "undefined" && typeof window.returnToVillageSpawn === "function") {
      window.returnToVillageSpawn(spawnMode, { source: "debug_unstuck" });
    } else {
      if (typeof switchTab === "function") switchTab("hq");
      syncShellMode();
    }
    if (typeof showToast === "function") {
      showToast(allKo
        ? "🏥 Équipe KO : réveil d'urgence à l'Infirmerie."
        : "🛟 Déblocage effectué : retour au centre du village.");
    }
  }

  function toggleClassicHud() {
    const next = !isClassicHudEnabled();
    setClassicHudEnabled(next);
    syncShellMode();
    if (pmState.open) refresh();
    if (typeof showToast === "function") {
      showToast(next ? "📟 Barre classique activée" : "🖥️ Mode Plein Écran RPG activé");
    }
  }

  function isNativeFullscreen() {
    if (typeof document === "undefined") return false;
    return !!(document.fullscreenElement || document.webkitFullscreenElement || document.msFullscreenElement);
  }

  function toggleNativeFullscreen() {
    if (typeof document === "undefined") return;
    if (isNativeFullscreen()) {
      const exitFn = document.exitFullscreen || document.webkitExitFullscreen || document.msExitFullscreen;
      if (typeof exitFn === "function") {
        try {
          const p = exitFn.call(document);
          if (p && typeof p.then === "function") {
            p.then(() => { if (pmState.open) refresh(); }).catch(() => { if (pmState.open) refresh(); });
          } else if (pmState.open) {
            refresh();
          }
        } catch (_) {
          if (pmState.open) refresh();
        }
      }
      if (typeof showToast === "function") showToast("↙️ Mode fenêtre restauré");
      return;
    }
    const el = document.documentElement;
    const reqFn = el && (el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen);
    if (typeof reqFn !== "function") {
      if (typeof showToast === "function") showToast("⚠️ Plein écran non supporté par ce navigateur");
      return;
    }
    const onFail = () => {
      if (typeof showToast === "function") showToast("⚠️ Plein écran refusé par le navigateur (utilise http://localhost si besoin)");
      if (pmState.open) refresh();
    };
    const onOk = () => {
      if (typeof showToast === "function") showToast("⛶ Plein écran activé");
      if (pmState.open) refresh();
    };
    try {
      const res = reqFn === el.requestFullscreen
        ? reqFn.call(el, { navigationUI: "hide" })
        : reqFn.call(el);
      if (res && typeof res.then === "function") {
        res.then(onOk).catch(() => {
          // Fallback without options object for older mobile browsers
          try {
            const res2 = reqFn.call(el);
            if (res2 && typeof res2.then === "function") res2.then(onOk).catch(onFail);
            else onOk();
          } catch (_) { onFail(); }
        });
      } else {
        onOk();
      }
    } catch (_) {
      onFail();
    }
  }

  function headerHtml(title, isSub) {
    const z = resolveCurrentZoneInfo();
    return `<div class="pause-header flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-slate-700/80"><div class="flex items-center gap-2 min-w-0">${isSub ? `<button type="button" onclick="PauseMenu.openSection('menu')" class="rpg-btn px-2.5 py-1.5 text-xs font-extrabold border-slate-500/70 text-slate-100 shrink-0">← Menu</button>` : `<span class="text-base" aria-hidden="true">☰</span>`}<div class="min-w-0"><h2 class="text-sm font-extrabold tracking-wide text-[#f5b942] truncate">${escHtml(title)}</h2><div class="text-[11px] text-slate-300 truncate">${escHtml(z.icon)} ${escHtml(z.label)}</div></div></div><button type="button" onclick="PauseMenu.close()" aria-label="Fermer le menu" class="rpg-btn px-2.5 py-1.5 text-xs font-extrabold border-rose-400/60 text-rose-200 shrink-0">✕</button></div>`;
  }

  function injectMenuUxStyles() {
    if (typeof document === "undefined" || document.getElementById("ux-2b5-menus-style")) return;
    const st = document.createElement("style");
    st.id = "ux-2b5-menus-style";
    st.textContent = [
      ".ux-chip-row{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px;scrollbar-width:none;-webkit-overflow-scrolling:touch;}",
      ".ux-chip-row::-webkit-scrollbar{display:none;}",
      ".ux-chip{flex:0 0 auto;min-height:34px;padding:4px 10px;border-radius:9999px;font-size:11px;font-weight:800;border:1px solid rgba(100,116,139,.5);background:rgba(15,23,42,.82);color:#cbd5e1;transition:transform .1s,border-color .15s,background .15s;}",
      ".ux-chip:active{transform:scale(.97);}",
      ".ux-chip-active{border-color:rgba(251,191,36,.85)!important;background:rgba(245,158,11,.22)!important;color:#fef3c7!important;box-shadow:0 0 0 1px rgba(251,191,36,.25);}",
      ".ux-kpi-ribbon{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;padding:8px 10px;border-radius:12px;background:rgba(15,23,42,.86);border:1px solid rgba(71,85,105,.7);margin-bottom:10px;}",
      ".ux-kpi-pill{display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border-radius:9999px;font-size:10.5px;font-weight:800;background:rgba(30,41,59,.9);border:1px solid rgba(100,116,139,.45);color:#e2e8f0;}",
      ".ux-sticky-bar{position:sticky;top:0;z-index:8;background:rgba(11,17,30,.95);backdrop-filter:blur(6px);padding:6px 0 8px;margin-bottom:6px;border-bottom:1px solid rgba(51,65,85,.7);}",
      ".ux-step-bar{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-bottom:8px;}",
      ".ux-step{border-radius:10px;padding:6px 6px;text-align:center;border:1px solid rgba(51,65,85,.8);background:rgba(15,23,42,.72);color:#94a3b8;}",
      ".ux-step-on{border-color:rgba(56,189,248,.75);background:rgba(14,116,144,.22);color:#e0f2fe;}",
      ".ux-step-done{border-color:rgba(52,211,153,.7);background:rgba(6,95,70,.24);color:#d1fae5;}",
      "#pause-overlay .rpg-btn,#modal-overlay .rpg-btn{transition:transform .1s ease;}",
      "#pause-overlay .rpg-btn:active,#modal-overlay .rpg-btn:active{transform:scale(.98);}"
    ].join("");
    document.head.appendChild(st);
  }

  function renderMainMenu(box) {
    const st = typeof state !== "undefined" && state ? state : null;
    const hasQuest = !!(st && typeof hasClaimableVillageQuest === "function" && hasClaimableVillageQuest());
    const partyCnt = st && Array.isArray(st.party) ? st.party.length : 0;
    const resCnt = st && Array.isArray(st.reserve) ? st.reserve.length : 0;
    const goldVal = st ? (st.gold || 0) : 0;
    const discRec = typeof window.getUnlockedGrimoireEntries === "function"
      ? window.getUnlockedGrimoireEntries().length
      : (st && Array.isArray(st.discoveredRecipes) ? st.discoveredRecipes.length : 0);
    const discSp = st && Array.isArray(st.discovered) ? st.discovered.length : 0;
    const invCnt = st && st.inventory ? Object.values(st.inventory).reduce((a, b) => a + (Number(b) || 0), 0) : 0;
    const needsCare = typeof partyNeedsCare === "function" && partyNeedsCare();
    const ribbon = `<div class="ux-kpi-ribbon">
      <div class="flex flex-wrap gap-1.5">
        <span class="ux-kpi-pill ${needsCare ? "border-rose-400/70 text-rose-200" : "border-emerald-500/50 text-emerald-200"}">${needsCare ? "🚨 Soin requis" : "💚 Équipe prête"}</span>
        <span class="ux-kpi-pill text-amber-200">🪙 ${goldVal} Or</span>
      </div>
      <span class="ux-kpi-pill text-slate-300">🐾 ${partyCnt}/3 · Réserve ${resCnt}/30</span>
    </div>`;
    box.innerHTML = `${headerHtml("MENU", false)}${ribbon}<div class="grid grid-cols-2 gap-2.5">
      <button type="button" onclick="PauseMenu.openSection('team')" class="rpg-btn p-3 rounded-xl flex flex-col items-center justify-center gap-0.5 min-h-[80px]"><span class="text-xl">🐾</span><span class="text-xs font-black text-white">Équipe</span><span class="text-[10px] text-slate-400 font-semibold">${partyCnt} actifs · ${resCnt}/30</span></button>
      <button type="button" onclick="PauseMenu.openSection('inventory')" class="rpg-btn p-3 rounded-xl flex flex-col items-center justify-center gap-0.5 min-h-[80px]"><span class="text-xl">🎒</span><span class="text-xs font-black text-white">Inventaire</span><span class="text-[10px] text-slate-400 font-semibold">${invCnt} objet(s)</span></button>
      <button type="button" onclick="PauseMenu.openSection('grimoire')" class="rpg-btn p-3 rounded-xl flex flex-col items-center justify-center gap-0.5 min-h-[80px]"><span class="text-xl">📖</span><span class="text-xs font-black text-white">Grimoire</span><span class="text-[10px] text-slate-400 font-semibold">${discRec} découvertes</span></button>
      <button type="button" onclick="PauseMenu.openSection('bestiary')" class="rpg-btn p-3 rounded-xl flex flex-col items-center justify-center gap-0.5 min-h-[80px]"><span class="text-xl">📚</span><span class="text-xs font-black text-white">Bestiaire</span><span class="text-[10px] text-slate-400 font-semibold">${discSp} espèces</span></button>
      <button type="button" onclick="PauseMenu.openSection('talents_quests')" class="rpg-btn p-3 rounded-xl flex flex-col items-center justify-center gap-0.5 min-h-[80px] relative">${hasQuest ? `<span class="pause-dot-indicator"></span>` : ""}<span class="text-xl">⭐</span><span class="text-xs font-black text-white">Talents & Quêtes</span><span class="text-[10px] ${hasQuest ? "text-amber-300 font-black" : "text-slate-400 font-semibold"}">${hasQuest ? "🎁 Récompense !" : "Progression"}</span></button>
      <button type="button" onclick="PauseMenu.openSection('status')" class="rpg-btn p-3 rounded-xl flex flex-col items-center justify-center gap-0.5 min-h-[80px]"><span class="text-xl">📊</span><span class="text-xs font-black text-white">Statut</span><span class="text-[10px] text-slate-400 font-semibold">Bilan & Records</span></button>
      <button type="button" onclick="PauseMenu.toggleNativeFullscreen()" class="rpg-btn p-3 rounded-xl flex items-center justify-center gap-1.5 min-h-[54px] ${isNativeFullscreen() ? "border-emerald-400/70 bg-emerald-950/35" : "border-sky-400/60"}"><span class="text-base">${isNativeFullscreen() ? "↙️" : "⛶"}</span><span class="text-xs font-black ${isNativeFullscreen() ? "text-emerald-200" : "text-white"}">${isNativeFullscreen() ? "Quitter plein écran" : "Plein écran"}</span></button>
      <button type="button" onclick="PauseMenu.openSection('system')" class="rpg-btn p-3 rounded-xl flex items-center justify-center gap-1.5 min-h-[54px]"><span class="text-base">⚙️</span><span class="text-xs font-black text-white">Système</span></button>
    </div>`;
  }

  function renderTeamView(box) {
    const info = inExplore() ? `<div class="mb-2.5 px-3 py-2 rounded-lg bg-amber-500/15 border border-amber-400/45 text-[11px] text-amber-200">🔒 Expédition en cours : soins, PC et équipement disponibles — changement de monstres verrouillé jusqu'au retour au Village.</div>` : "";
    box.innerHTML = `${headerHtml("ÉQUIPE & RÉSERVE", true)}${info}<div id="pause-subview-body" class="space-y-2"></div>`;
    const body = document.getElementById("pause-subview-body");
    if (body && typeof renderTeam === "function") renderTeam(body);
  }

  function renderBestiaryView(box) {
    box.innerHTML = `${headerHtml("BESTIAIRE", true)}<div id="pause-subview-body" class="space-y-2"></div>`;
    const body = document.getElementById("pause-subview-body");
    if (body && typeof renderBestiary === "function") renderBestiary(body);
  }

  function speciesName(id) { return typeof MONSTER_DB !== "undefined" && MONSTER_DB && MONSTER_DB[id] ? MONSTER_DB[id].name || id : id || "???"; }
  function speciesRank(id) { return typeof MONSTER_DB !== "undefined" && MONSTER_DB && MONSTER_DB[id] ? MONSTER_DB[id].rank || "F" : "F"; }

  function renderGrimoireView(box) {
    const entries = typeof window.getUnlockedGrimoireEntries === "function"
      ? window.getUnlockedGrimoireEntries()
      : [];
    const totalRecipes = typeof SYNTHESIS_RECIPES !== "undefined" && Array.isArray(SYNTHESIS_RECIPES) ? SYNTHESIS_RECIPES.length : 0;
    const craftableCount = entries.filter(e => e.craftable).length;
    const q = pmState.grimoireQuery.trim().toLowerCase();

    const list = entries.filter(e => {
      if (!q) return true;
      const n1 = speciesName(e.r.p1);
      const n2 = speciesName(e.r.p2);
      const nr = speciesName(e.r.result);
      return `${n1} ${n2} ${nr}`.toLowerCase().includes(q);
    });

    const cards = list.length
      ? list.map(e => {
          const rk = speciesRank(e.r.result);
          const safeKey = escHtml(e.key);
          const sprite = typeof renderMonsterSVG === "function" ? renderMonsterSVG(e.r.result, 30, false, false, 0) : "";
          const borderCls = e.craftable
            ? "border-emerald-500/75 bg-emerald-950/25"
            : "border-slate-700/80 bg-slate-900/85";
          const statusBadge = e.craftable
            ? `<span class="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/60 text-emerald-200 font-black whitespace-nowrap">✅ Faisable</span>`
            : e.readyParentsCount === 1
              ? `<span class="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-amber-200 font-bold whitespace-nowrap">1/2 prêt</span>`
              : `<span class="text-[10px] px-1.5 py-0.5 rounded bg-slate-950/80 border border-slate-700 text-slate-400 font-semibold whitespace-nowrap">0/2</span>`;
          const srcLabel = e.isDiscovered
            ? `<span class="text-[9px] text-emerald-300/90 font-bold">Acquise</span>`
            : `<span class="text-[9px] text-cyan-300/90 font-bold">Stèle</span>`;
          const seal = e.r.reqSeal === "gold" ? `<span class="text-[9.5px] text-amber-300 font-bold">👑 Or</span>`
            : e.r.reqSeal === "silver" ? `<span class="text-[9.5px] text-slate-200 font-bold">🥈 Argent</span>` : "";
          return `<button type="button" onclick="if(typeof window.openGrimoireRecipeDetail==='function')window.openGrimoireRecipeDetail('${safeKey}',{source:'pause'})" class="grimoire-card-btn border ${borderCls}"><div class="flex items-center gap-2 min-w-0 flex-1"><div class="w-9 h-9 rounded-lg bg-slate-950/90 border border-slate-700/80 flex items-center justify-center shrink-0">${sprite}</div><div class="min-w-0 flex-1"><div class="flex items-center gap-1.5 min-w-0"><span class="rank-${escHtml(rk)} text-[10px] font-extrabold px-1.5 py-0.5 rounded shrink-0">${escHtml(rk)}</span><span class="text-xs font-extrabold text-slate-100 truncate">${escHtml(speciesName(e.r.result))}</span>${seal}</div><div class="text-[11px] text-slate-300 truncate mt-0.5">${escHtml(speciesName(e.r.p1))} <span class="text-[#f5b942] font-bold">+</span> ${escHtml(speciesName(e.r.p2))}</div></div></div><div class="flex flex-col items-end gap-0.5 shrink-0">${statusBadge}${srcLabel}</div></button>`;
        }).join("")
      : `<div class="p-4 rounded-xl bg-slate-900/70 border border-slate-700/70 text-center text-xs text-slate-400">Aucune synthèse débloquée correspondante pour le moment.</div>`;

    box.innerHTML = `${headerHtml("GRIMOIRE", true)}<div class="ux-kpi-ribbon mb-2.5"><div class="flex items-center gap-1.5"><span class="text-xs font-black text-amber-200">📖 Synthèses débloquées</span><span class="ux-kpi-pill text-[10px] text-slate-200">${entries.length}/${totalRecipes}</span></div>${craftableCount > 0 ? `<span class="ux-kpi-pill border-emerald-400/70 text-emerald-200">✅ ${craftableCount} faisable(s)</span>` : `<span class="text-[10px] text-slate-400 font-semibold">Touchez pour détails</span>`}</div><input id="pause-grimoire-search" type="search" value="${escHtml(pmState.grimoireQuery)}" oninput="PauseMenu._setGrimoireQuery(this.value)" placeholder="Rechercher un monstre ou un parent..." class="w-full mb-2.5 px-3 py-2.5 rounded-xl bg-slate-950/90 border border-slate-600/80 text-xs text-slate-100 placeholder-slate-400" /><div class="space-y-2">${cards}</div>`;
  }

  function renderTalentsQuestsView(box) {
    if (typeof state !== "undefined" && state) {
      if (typeof ensureVillageQuestsInitialized === "function") ensureVillageQuestsInitialized(state);
      if (typeof refreshVillageQuestsProgress === "function") refreshVillageQuestsProgress(state);
    }
    const quests = typeof state !== "undefined" && state && state.villageQuests && Array.isArray(state.villageQuests.active) ? state.villageQuests.active : [];
    const pma = typeof state !== "undefined" && state ? Number(state.pma) || 0 : 0;
    const unlocked = typeof state !== "undefined" && state && state.trainerTalents && typeof state.trainerTalents === "object" ? state.trainerTalents : {};
    const talents = typeof TRAINER_TALENTS !== "undefined" && TRAINER_TALENTS ? (Array.isArray(TRAINER_TALENTS) ? TRAINER_TALENTS : Object.values(TRAINER_TALENTS)) : [];

    const questsHtml = quests.length
      ? quests.map(q => {
          const done = !!q.completed && !q.claimed;
          const pct = q.goal > 0 ? Math.min(100, Math.round(((q.progress || 0) / q.goal) * 100)) : 0;
          return `<div class="p-2.5 rounded-xl bg-slate-900/85 border ${done ? "border-amber-400/70" : "border-slate-700/80"} flex flex-col gap-1.5"><div class="flex items-start justify-between gap-2"><div class="min-w-0"><div class="text-xs font-extrabold text-slate-100">${escHtml(q.title || "Contrat")}</div><div class="text-[11px] text-slate-300">${escHtml(q.desc || "")}</div></div><span class="font-stat text-[11px] font-bold text-amber-300 shrink-0">${q.progress || 0}/${q.goal || 1}</span></div><div class="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden"><div class="h-full bg-amber-400" style="width:${pct}%"></div></div><div class="flex items-center justify-between gap-2"><span class="text-[11px] text-slate-400">Récompense : <strong class="text-amber-200">${escHtml((q.reward && q.reward.label) || "")}</strong></span>${done ? `<button type="button" onclick="PauseMenu._claimQuest('${escHtml(q.uid)}')" class="rpg-btn rpg-btn-gold px-2.5 py-1 text-[11px] font-extrabold">Réclamer</button>` : `<span class="text-[10px] text-slate-500 font-semibold">En cours</span>`}</div></div>`;
        }).join("")
      : `<div class="text-xs text-slate-400">Aucun contrat actif.</div>`;

    const talentsHtml = talents.map(t => {
      if (!t) return "";
      const maxR = Number(t.maxRank) || 1;
      const curR = typeof getTalentRank === "function" ? getTalentRank(t.id) : (Number(unlocked[t.id]) || 0);
      const maxed = curR >= maxR;
      const cost = Array.isArray(t.costs) ? (Number(t.costs[curR]) || 0) : (Number(t.cost) || 0);
      const ok = !maxed && pma >= cost;
      return `<div class="p-2.5 rounded-xl bg-slate-900/85 border ${curR > 0 ? "border-emerald-400/60" : "border-slate-700/80"} flex items-center justify-between gap-2"><div class="min-w-0"><div class="text-xs font-extrabold ${curR > 0 ? "text-emerald-200" : "text-slate-100"}">${escHtml(t.icon || "🎓")} ${escHtml(t.name || t.id)} <span class="text-[10px] text-amber-300 font-stat">(${curR}/${maxR})</span></div><div class="text-[11px] text-slate-300">${escHtml(t.desc || "")}</div></div><div class="shrink-0">${maxed ? `<span class="text-[11px] px-2 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 font-bold">MAX</span>` : `<button type="button" ${ok ? "" : "disabled"} onclick="PauseMenu._unlockTalent('${escHtml(t.id)}')" class="rpg-btn ${ok ? "rpg-btn-purple" : ""} px-2.5 py-1 text-[11px] font-extrabold font-stat">${cost} PMa</button>`}</div></div>`;
    }).join("");

    const hasResettable = Object.keys(unlocked).some(k => !!unlocked[k]);
    box.innerHTML = `${headerHtml("TALENTS & QUÊTES", true)}<div class="space-y-3"><div><h3 class="text-xs font-extrabold uppercase tracking-wider text-amber-300 mb-1.5">📜 Quêtes du Village</h3><div class="space-y-2">${questsHtml}</div></div><div class="pt-2 border-t border-slate-700/80"><div class="flex items-center justify-between gap-2 mb-2"><h3 class="text-xs font-extrabold uppercase tracking-wider text-purple-300">🎓 Talents de Dresseur</h3><div class="flex items-center gap-2"><span class="font-stat text-xs font-extrabold px-2 py-0.5 rounded-md bg-purple-500/20 border border-purple-400/50 text-purple-200">🎓 ${pma} PMa</span>${hasResettable && typeof openResetTalentsModal === "function" ? `<button type="button" onclick="openResetTalentsModal()" class="rpg-btn px-2 py-1 text-[10px] font-bold border-rose-400/50 text-rose-200">Réinitialiser</button>` : ""}</div></div><div class="space-y-2">${talentsHtml}</div></div></div>`;
  }

  function renderStatusView(box) {
    const st = typeof state !== "undefined" && state ? state : {};
    const gold = Number(st.gold) || 0, shards = Number(st.awakeningShards) || 0, pma = Number(st.pma) || 0;
    const dIdx = Number.isFinite(Number(st.dojoCleared)) ? Number(st.dojoCleared) : -1;
    const dojoRank = dIdx >= 0 && typeof DOJO_TOURNAMENTS !== "undefined" && Array.isArray(DOJO_TOURNAMENTS) && DOJO_TOURNAMENTS.length
      ? DOJO_TOURNAMENTS[Math.min(dIdx, DOJO_TOURNAMENTS.length - 1)].rank : "Aucun";
    const totalSp = typeof MONSTER_DB !== "undefined" && MONSTER_DB ? Object.keys(MONSTER_DB).length : 258;
    const seenSp = Array.isArray(st.discovered) ? st.discovered.length : (Array.isArray(st.seenSpecies) ? st.seenSpecies.length : 0);
    const party = Array.isArray(st.party) ? st.party : [];
    const reserve = Array.isArray(st.reserve) ? st.reserve : [];
    const shinyOwned = [...party, ...reserve].filter(m => m && (m.shiny || m.isShiny)).length;
    const shinySeen = Array.isArray(st.seenShinies) ? st.seenShinies.length : shinyOwned;
    const totalRec = typeof SYNTHESIS_RECIPES !== "undefined" && Array.isArray(SYNTHESIS_RECIPES) ? SYNTHESIS_RECIPES.length : 215;
    const discRec = Array.isArray(st.discoveredRecipes) ? st.discoveredRecipes.length : 0;
    const doneQuests = st.villageQuests && Number.isFinite(Number(st.villageQuests.completedCount)) ? st.villageQuests.completedCount : 0;
    const bestTower = Number(st.bestTowerFloor || st.towerBestFloor || 0);

    const partyHtml = party.length
      ? party.map(mon => {
          if (!mon) return "";
          const evo = Number(mon.evoStage) || 0;
          const nm = mon.nickname || (typeof EVO_NAMES !== "undefined" && EVO_NAMES && EVO_NAMES[mon.speciesId] && EVO_NAMES[mon.speciesId][evo]) || speciesName(mon.speciesId);
          const stats = typeof computeStats === "function" ? computeStats(mon) : { maxHp: mon.hp || 1, maxMp: mon.mp || 0 };
          const hp = Math.max(0, Math.min(stats.maxHp || 1, Number(mon.hp) || 0));
          const mp = Math.max(0, Math.min(stats.maxMp || 0, Number(mon.mp) || 0));
          const isSh = !!(mon.shiny || mon.isShiny);
          const svg = typeof renderMonsterSVG === "function" ? renderMonsterSVG(mon.speciesId, 36, false, isSh, evo) : "";
          return `<div class="p-2 rounded-xl bg-slate-900/85 border border-slate-700/80 flex items-center justify-between gap-2"><div class="flex items-center gap-2 min-w-0"><div class="w-9 h-9 rounded-lg bg-slate-950/90 border border-slate-700/70 flex items-center justify-center shrink-0">${svg}</div><div class="min-w-0"><div class="text-xs font-extrabold text-slate-100 truncate">${isSh ? "✨ " : ""}${escHtml(nm)}</div><div class="font-stat text-[10px] text-slate-400">Niv. ${mon.level || 1}${mon.plus ? ` (+${mon.plus})` : ""}</div></div></div><div class="font-stat text-[11px] text-right shrink-0"><div class="text-emerald-300 font-bold">PV ${hp}/${stats.maxHp || 1}</div><div class="text-sky-300">PM ${mp}/${stats.maxMp || 0}</div></div></div>`;
        }).join("")
      : `<div class="text-xs text-slate-400">Aucun compagnon actif.</div>`;

    let exploreBannerHtml = "";
    if (inExplore() && typeof window !== "undefined" && window._WE && window._WE.session) {
      const sess = window._WE.session;
      const canExtract = Boolean(typeof window._WE.isExtractionAllowed === "function" && window._WE.isExtractionAllowed());
      if (sess.mode === "tower") {
        const chest = sess.towerChest || {};
        const tGold = Number(chest.gold) || 0;
        const tShards = Number(chest.shards) || 0;
        const jewelsObj = chest.jewels && typeof chest.jewels === "object" ? chest.jewels : null;
        const tJewels = jewelsObj ? Object.values(jewelsObj).reduce((acc, v) => acc + (Number(v) > 0 ? Number(v) : 0), 0) : 0;
        const extractLabel = canExtract ? "✅ Portail de sortie disponible" : "🔒 Sortie au palier ×5 ou après Gardien";
        exploreBannerHtml = `<div class="p-3 rounded-xl bg-slate-900/90 border border-cyan-400/60 mb-3 space-y-1.5 text-xs"><div class="text-xs font-extrabold text-cyan-300">🗼 Tour d'Éveil en cours</div><div class="flex items-center justify-between"><span class="text-slate-300">Étage actuel</span><span class="font-stat font-bold text-slate-100">${escHtml(`Étage ${sess.floor || 1}`)}</span></div><div class="flex items-center justify-between"><span class="text-slate-300">Coffre temporaire</span><span class="font-stat font-bold text-amber-300">${escHtml(`🪙 ${tGold} · 💠 ${tShards}${tJewels > 0 ? ` · 💎 ${tJewels}` : ""}`)}</span></div><div class="text-[11px] font-bold ${canExtract ? "text-emerald-300" : "text-amber-200"}">${escHtml(extractLabel)}</div></div>`;
      } else {
        const zName = (sess.zone && sess.zone.name) || "Zone d'exploration";
        const secLabel = `${(Number(sess.sectorIndex) || 0) + 1} / ${Number(sess.sectorCount) || 1}`;
        const loot = sess.loot || {};
        const lGold = Number(loot.gold) || 0;
        const itemCount = Object.values(loot.items || {}).reduce((acc, v) => acc + (Number(v) > 0 ? Number(v) : 0), 0);
        const relicCount = Object.values(loot.relics || {}).reduce((acc, v) => acc + (Number(v) > 0 ? Number(v) : 0), 0);
        const totalLootItems = itemCount + relicCount;
        const extractLabel = canExtract ? "✅ Extraction autorisée" : "🔒 Retour Secteur 1 ou Boss requis";
        exploreBannerHtml = `<div class="p-3 rounded-xl bg-slate-900/90 border border-emerald-400/60 mb-3 space-y-1.5 text-xs"><div class="text-xs font-extrabold text-emerald-300">🧭 Expédition en cours</div><div class="flex items-center justify-between gap-2"><span class="text-slate-300 truncate">${escHtml(zName)}</span><span class="font-stat font-bold text-slate-100 shrink-0">${escHtml(`Secteur ${secLabel}`)}</span></div><div class="flex items-center justify-between"><span class="text-slate-300">Butin non sécurisé</span><span class="font-stat font-bold text-amber-300">${escHtml(`🪙 ${lGold} · 🎒 ${totalLootItems}`)}</span></div><div class="text-[11px] font-bold ${canExtract ? "text-emerald-300" : "text-amber-200"}">${escHtml(extractLabel)}</div></div>`;
      }
    }

    box.innerHTML = `${headerHtml("STATUT DU DRESSEUR", true)}${exploreBannerHtml}<div class="grid grid-cols-2 gap-2 mb-3 font-stat"><div class="p-2.5 rounded-xl bg-slate-900/90 border border-amber-400/50"><div class="text-[10px] text-slate-400">Or disponible</div><div class="text-sm font-extrabold text-amber-300">🪙 ${gold}</div></div><div class="p-2.5 rounded-xl bg-slate-900/90 border border-cyan-400/50"><div class="text-[10px] text-slate-400">Éclats d'Éveil</div><div class="text-sm font-extrabold text-cyan-300">💠 ${shards}</div></div><div class="p-2.5 rounded-xl bg-slate-900/90 border border-purple-400/50"><div class="text-[10px] text-slate-400">Points de Maîtrise</div><div class="text-sm font-extrabold text-purple-300">🎓 ${pma} PMa</div></div><div class="p-2.5 rounded-xl bg-slate-900/90 border border-sky-400/50"><div class="text-[10px] text-slate-400">Rang Dojo</div><div class="text-sm font-extrabold text-sky-300">🥋 ${escHtml(dojoRank)}</div></div></div><div class="p-3 rounded-xl bg-slate-900/85 border border-slate-700/80 mb-3 space-y-1.5 text-xs"><div class="flex items-center justify-between"><span class="text-slate-300">📚 Espèces découvertes</span><span class="font-stat font-bold text-slate-100">${seenSp} / ${totalSp}</span></div><div class="flex items-center justify-between"><span class="text-slate-300">✨ Formes Shiny</span><span class="font-stat font-bold text-amber-300">${shinyOwned} poss. / ${shinySeen} vues</span></div><div class="flex items-center justify-between"><span class="text-slate-300">📖 Recettes découvertes</span><span class="font-stat font-bold text-purple-200">${discRec} / ${totalRec}</span></div><div class="flex items-center justify-between"><span class="text-slate-300">📜 Quêtes accomplies</span><span class="font-stat font-bold text-emerald-300">${doneQuests}</span></div><div class="flex items-center justify-between"><span class="text-slate-300">🗼 Meilleur étage Tour</span><span class="font-stat font-bold text-cyan-200">${bestTower > 0 ? `Étage ${bestTower}` : "Aucun"}</span></div><div class="flex items-center justify-between"><span class="text-slate-300">🐾 Réserve PC</span><span class="font-stat font-bold text-slate-100">${reserve.length} / 30</span></div></div><div><h3 class="text-xs font-extrabold uppercase tracking-wider text-slate-300 mb-1.5">⚔️ Équipe Active (${party.length})</h3><div class="space-y-1.5">${partyHtml}</div></div>`;
  }

  function renderSystemView(box) {
    const soundOn = !(typeof state !== "undefined" && state && state.soundEnabled === false);
    const classic = isClassicHudEnabled();
    const nativeFs = isNativeFullscreen();
    const tab = typeof currentTab !== "undefined" ? currentTab : "hq";
    const canRet = tab !== "hq" && !inExplore() && !inCombat();

    box.innerHTML = `${headerHtml("SYSTÈME", true)}<div class="space-y-2.5"><button type="button" onclick="PauseMenu.toggleNativeFullscreen()" class="rpg-btn w-full p-3 rounded-xl flex items-center justify-between text-left ${nativeFs ? "border-emerald-400/70 bg-emerald-950/35" : "border-sky-400/60 bg-slate-900/85"}"><div><div class="text-xs font-extrabold ${nativeFs ? "text-emerald-200" : "text-sky-200"}">${nativeFs ? "↙️ Quitter le plein écran" : "⛶ Plein écran navigateur"}</div><div class="text-[10px] text-slate-400">${nativeFs ? "Plein écran actif (barre masquée)" : "Masque la barre d'adresse et les boutons"}</div></div><span class="text-[11px] text-slate-300 font-bold shrink-0">${nativeFs ? "Actif" : "Activer"}</span></button><button type="button" onclick="PauseMenu._toggleAudio()" class="rpg-btn w-full p-3 rounded-xl flex items-center justify-between text-left border-slate-500/60 bg-slate-900/85"><span class="text-xs font-extrabold text-slate-100">${soundOn ? "🔊 Audio activé" : "🔇 Audio coupé"}</span><span class="text-[11px] text-slate-400">Basculer</span></button><button type="button" onclick="if (typeof openSaveModal === 'function') openSaveModal();" class="rpg-btn w-full p-3 rounded-xl flex items-center justify-between text-left border-amber-400/50 bg-slate-900/85"><span class="text-xs font-extrabold text-amber-200">💾 Sauvegarde / Import-Export</span><span class="text-[11px] text-slate-400">Ouvrir</span></button><button type="button" onclick="if (typeof openHelpModal === 'function') openHelpModal();" class="rpg-btn w-full p-3 rounded-xl flex items-center justify-between text-left border-sky-400/50 bg-slate-900/85"><span class="text-xs font-extrabold text-sky-200">❓ Guide &amp; Encyclopédie</span><span class="text-[11px] text-slate-400">Consulter</span></button>${canRet ? `<button type="button" onclick="PauseMenu.returnToVillage()" class="rpg-btn rpg-btn-emerald w-full p-3 rounded-xl flex items-center justify-between text-left"><span class="text-xs font-extrabold">🏠 Retour au Village</span><span class="text-[11px] opacity-85">Quitter le service</span></button>` : ""}<button type="button" onclick="PauseMenu.debugUnstuckToVillage()" class="rpg-btn w-full p-3 rounded-xl flex items-center justify-between text-left border-amber-500/60 bg-amber-950/35"><span class="text-xs font-extrabold text-amber-200">🛟 Déblocage : Centre du village</span><span class="text-[11px] text-amber-300/80">Si bloqué</span></button><div class="p-3 rounded-xl bg-slate-900/85 border border-slate-700/80 flex items-center justify-between gap-2"><div><div class="text-xs font-extrabold text-slate-100">🖥️ Mode Interface</div><div class="text-[10px] text-slate-400">${classic ? "Barre classique (secours actif)" : "Plein écran RPG (0 chiffre, défaut)"}</div></div><button type="button" onclick="PauseMenu.toggleClassicHud()" class="rpg-btn px-2.5 py-1.5 text-[11px] font-extrabold border-slate-400/60 text-slate-100 shrink-0">${classic ? "Plein écran" : "Barre classique"}</button></div></div>`;
  }

  function refresh() {
    if (!pmState.open) return;
    const box = document.getElementById("pause-content");
    if (!box) return;
    if (pmState.section === "team") renderTeamView(box);
    else if (pmState.section === "bestiary") renderBestiaryView(box);
    else if (pmState.section === "grimoire") renderGrimoireView(box);
    else if (pmState.section === "talents_quests") renderTalentsQuestsView(box);
    else if (pmState.section === "status") renderStatusView(box);
    else if (pmState.section === "system") renderSystemView(box);
    else { pmState.section = "menu"; renderMainMenu(box); }
    updatePauseButtonDot();
  }

  function refreshIfOpen() {
    if (pmState.open) refresh();
    else updatePauseButtonDot();
  }

  function refreshSubView() {
    if (isSubViewOpen()) refresh();
  }

  function refreshStatusIfOpen() {
    updatePauseButtonDot();
    if (pmState.open && (pmState.section === "status" || pmState.section === "talents_quests" || pmState.section === "menu")) {
      refresh();
    }
  }

  function isModalOpen() {
    const m = document.getElementById("modal-overlay");
    return !!(m && !m.classList.contains("hidden"));
  }

  function isDialogueOrTransitionActive() {
    const dlg = document.getElementById("village2d-dialogue-box");
    if (dlg && dlg.style.display !== "none") return true;
    return typeof VillageInteriors !== "undefined" && VillageInteriors && typeof VillageInteriors.isTransitioning === "function" && VillageInteriors.isTransitioning();
  }

  function onKeyDown(e) {
    if (!e) return;
    if (e.key === "Escape") {
      if (inCombat()) return;
      if (isModalOpen()) {
        const modal = document.getElementById("modal-overlay");
        if (modal && modal.dataset.dismissible === "true" && typeof closeModal === "function") {
          e.preventDefault();
          e.stopPropagation();
          closeModal();
        }
        return;
      }
      if (pmState.open) {
        e.preventDefault();
        e.stopPropagation();
        if (pmState.section !== "menu") openSection("menu");
        else close();
        return;
      }
      if (isDialogueOrTransitionActive()) return;
      e.preventDefault();
      e.stopPropagation();
      open("menu");
      return;
    }

    if (pmState.open && !isModalOpen()) {
      const tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
        e.stopPropagation();
        return;
      }
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "z", "Z", "q", "Q", "s", "S", "d", "D", "w", "W", "a", "A", " ", "Enter"].includes(e.key)) {
        e.stopPropagation();
      }
    }
  }

  function startZoneWatcher() {
    if (pmState.pollTimer) clearInterval(pmState.pollTimer);
    pmState.lastZoneKey = resolveCurrentZoneInfo().key;
    pmState.pollTimer = setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      if (inCombat() || pmState.open) return;
      const info = resolveCurrentZoneInfo();
      if (info && info.key && info.key !== pmState.lastZoneKey) {
        pmState.lastZoneKey = info.key;
        if (Date.now() >= pmState.manualBannerUntil) {
          renderZoneBanner(info.label, info.icon);
        }
      }
      updatePauseButtonDot();
    }, 400);
  }

  function init() {
    injectMenuUxStyles();
    window.addEventListener("keydown", onKeyDown, true);
    const onFsChange = () => { if (pmState.open) refresh(); };
    document.addEventListener("fullscreenchange", onFsChange);
    document.addEventListener("webkitfullscreenchange", onFsChange);
    const overlay = document.getElementById("pause-overlay");
    if (overlay) {
      overlay.addEventListener("click", (e) => {
        if (e.target === overlay) close();
      });
    }
    syncShellMode();
    startZoneWatcher();
    const initial = resolveCurrentZoneInfo();
    if (!inCombat() && initial && initial.label) {
      setTimeout(() => {
        if (!inCombat() && !pmState.open && Date.now() >= pmState.manualBannerUntil) {
          renderZoneBanner(initial.label, initial.icon);
        }
      }, 250);
    }
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();
  }

  window.PauseMenu = {
    open, close, toggle, isOpen, isSubViewOpen, getActiveSection, openSection,
    refresh, refreshIfOpen, refreshSubView, refreshStatusIfOpen,
    showZoneBanner, syncShellMode, returnToVillage, debugUnstuckToVillage, toggleClassicHud, isClassicHudEnabled, isNativeFullscreen, toggleNativeFullscreen,
    _setGrimoireFilter(f) { pmState.grimoireFilter = f || "all"; refresh(); },
    setGrimoireFilter(f) { pmState.grimoireFilter = f || "all"; refresh(); },
    _setGrimoireQuery(val) {
      pmState.grimoireQuery = String(val || "");
      const el = document.activeElement;
      const pos = el && typeof el.selectionStart === "number" ? el.selectionStart : null;
      refresh();
      const inp = document.getElementById("pause-grimoire-search");
      if (inp) { inp.focus(); if (pos !== null) { try { inp.setSelectionRange(pos, pos); } catch (_) {} } }
    },
    _claimQuest(questUid) {
      if (typeof claimVillageQuestReward === "function") claimVillageQuestReward(questUid);
      if (typeof updateHUD === "function") updateHUD();
      refresh();
    },
    _unlockTalent(talentId) {
      if (typeof unlockTrainerTalent === "function") unlockTrainerTalent(talentId);
      if (typeof updateHUD === "function") updateHUD();
      refresh();
    },
    _toggleAudio() { if (typeof toggleSound === "function") toggleSound(); refresh(); }
  };
})();
