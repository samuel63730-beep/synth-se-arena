/* ============================================================================
   BIOME 5 — VOLCAN CENDRÉ : CHÂTEAU FORT Z5 & SALLE INTÉRIEURE Z9 (v78o)
   Pierre brune volcanique (fd_castle + fdr_castle + fdr_interior + fdr_blacksmith) :
   - Z5 Citadelle d'Obsidienne : 4 tours rondes d'angle, 8 courtines crénelées,
     4 portes fortifiées à herse, 4 ponts sur douves de lave, Grand Donjon visitable
   - Z9 Salle du Château d'Obsidienne : 2 canaux de lave intérieurs, estrade du trône,
     tapis royal, colonnade, braseros animés, mobilier & 2 PNJ animés
   ============================================================================ */
(() => {
  "use strict";
  const WE = (window._WE = window._WE || {});
  const VH = WE._volcanRenderHelpers;
  if (!VH) return;

  const T_FLOOR   = WE.T_FLOOR   !== undefined ? WE.T_FLOOR   : 0;
  const T_PATH    = WE.T_PATH    !== undefined ? WE.T_PATH    : 1;
  const T_WALL    = WE.T_WALL    !== undefined ? WE.T_WALL    : 2;
  const T_HAZARD  = WE.T_HAZARD  !== undefined ? WE.T_HAZARD  : 4;
  const T_BRIDGE  = WE.T_BRIDGE  !== undefined ? WE.T_BRIDGE  : 5;
  const T_PASSAGE = WE.T_PASSAGE !== undefined ? WE.T_PASSAGE : 9;
  const T = 32;
  const { spr, sprClean, ready, drawGlow, drawShadow, osc, getCell, tileHash, drawVolcanLava } = VH;

  const CW_FLOOR = ["v5.rc_fw_0", "v5.rc_fw_1", "v5.rc_fw_2", "v5.rc_fw_3", "v5.rc_fw_4"];
  const CW_ALT   = ["v5.cw_cf_0", "v5.cw_cf_1", "v5.cw_cf_2", "v5.cw_cf_3", "v5.cw_cf_4", "v5.cw_cf_5", "v5.cw_cf_6", "v5.cw_cf_7"];
  const CW_WALLF = ["v5.cw_wall_f0", "v5.cw_wall_f1", "v5.cw_wall_f2"];
  const CW_WALLB = ["v5.cw_wall_b0", "v5.cw_wall_b1", "v5.cw_wall_b2"];
  const CW_CREST = ["v5.rc_crest_0", "v5.rc_crest_1", "v5.rc_crest_2", "v5.rc_crest_3", "v5.rc_crest_4"];

  const inRect = (c, r, b) => Boolean(b && c >= b.x0 && c <= b.x1 && r >= b.y0 && r <= b.y1);
  const fr = (ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const getBrazF = t => Math.floor((t || 0) * 7.5) & 7;
  const isWallAt = (s, r, c) => getCell(s, r, c) === T_WALL;
  const isSolidOuterWall = (s, r, c) => isWallAt(s, r, c) && !(VH.isBorderExitOpening && VH.isBorderExitOpening(s, r, c));

  let _towerCache = null;
  let _keepCache = null;
  let _throneCache = null;
  let _gateArchCache = null;

  /* 1. DÉTECTION D'EMPREINTE CHÂTEAU (Z5) */
  function findTower(cf, r, c) {
    if (!cf || !cf.towers) return null;
    for (let i = 0; i < cf.towers.length; i++) if (inRect(c, r, cf.towers[i])) return cf.towers[i];
    return null;
  }
  function findRampart(cf, r, c) {
    if (!cf || !cf.ramparts) return null;
    for (let i = 0; i < cf.ramparts.length; i++) if (inRect(c, r, cf.ramparts[i])) return cf.ramparts[i];
    return null;
  }
  function isCastleFootprint(session, r, c) {
    const cf = session && session.landmarks && session.landmarks.castleFortress;
    if (!cf) return false;
    return Boolean((cf.keep && inRect(c, r, cf.keep)) || findTower(cf, r, c) || findRampart(cf, r, c));
  }

  /* 2. UTILITAIRES VISUELS : SOLS, CHEVRON, FENÊTRES */
  function drawWarmFlagstone(ctx, sx, sy, r, c, isPath) {
    const h = tileHash(r, c, 313);
    const arr = isPath ? CW_FLOOR : CW_ALT;
    if (!spr(ctx, arr[h % arr.length], sx, sy, T, T)) {
      fr(ctx, isPath ? "#8a6d56" : "#6c5240", sx, sy, T, T);
    }
    // Patine volcanique chaude très légère pour fondre la pierre avec la lave
    fr(ctx, isPath ? "rgba(62,34,20,0.08)" : "rgba(44,24,18,0.16)", sx, sy, T, T);
    if ((h % 7) === 0 && !isPath) {
      fr(ctx, "rgba(28,16,12,0.18)", sx + 6, sy + 14, 10, 1);
      fr(ctx, "rgba(28,16,12,0.16)", sx + 14, sy + 15, 4, 1);
    }
  }

  function drawChevron(ctx, sx, sy, dir, t, rgb) {
    const p = osc(t, 4.0, 0.3), mv = Math.sin((t || 0) * 4.2) * 1.4;
    const path = () => {
      ctx.beginPath();
      if (dir === "N") { ctx.moveTo(sx + 10, sy + 20 + mv); ctx.lineTo(sx + 16, sy + 13 + mv); ctx.lineTo(sx + 22, sy + 20 + mv); }
      else { ctx.moveTo(sx + 10, sy + 12 - mv); ctx.lineTo(sx + 16, sy + 19 - mv); ctx.lineTo(sx + 22, sy + 12 - mv); }
    };
    ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.strokeStyle = "rgba(24,10,8,0.58)"; ctx.lineWidth = 4; path(); ctx.stroke();
    ctx.strokeStyle = `rgba(${rgb || "254,240,138"},${(0.78 + 0.20 * p).toFixed(2)})`; ctx.lineWidth = 2.2; path(); ctx.stroke();
    ctx.restore();
  }

  function drawWarmWindow(ctx, sx, sy, w, h, t, ph) {
    const p = osc(t, 3.4, ph || 0);
    fr(ctx, "#231512", sx - 1, sy, w + 2, h);
    ctx.fillStyle = "#3a221c";
    ctx.beginPath();
    ctx.arc(sx + w * 0.5, sy + w * 0.5, w * 0.5, Math.PI, 0);
    ctx.lineTo(sx + w, sy + h); ctx.lineTo(sx, sy + h); ctx.closePath(); ctx.fill();
    const g = ctx.createLinearGradient(sx, sy, sx, sy + h);
    g.addColorStop(0, `rgba(255,214,120,${(0.78 + 0.16 * p).toFixed(2)})`);
    g.addColorStop(0.55, `rgba(242,126,38,${(0.84 + 0.12 * p).toFixed(2)})`);
    g.addColorStop(1, "rgba(168,54,22,0.92)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sx + w * 0.5, sy + w * 0.5, w * 0.5 - 2, Math.PI, 0);
    ctx.lineTo(sx + w - 2, sy + h - 2); ctx.lineTo(sx + 2, sy + h - 2); ctx.closePath(); ctx.fill();
    fr(ctx, "#2d1b16", sx + Math.floor(w * 0.5) - 1, sy + 2, 2, h - 4);
    fr(ctx, "#2d1b16", sx + 2, sy + Math.floor(h * 0.52), w - 4, 2);
    fr(ctx, "#c8964e", sx - 2, sy + h - 1, w + 4, 3);
  }

  function drawWarmBrazier(ctx, sx, sy, t, ph) {
    const f = getBrazF(t + (ph || 0));
    drawShadow(ctx, sx + 16, sy + 27, 9.5, 4, 0.38);
    // Socle en pierre brune volcanique + bordure bronze pour ancrer le brasero au sol
    fr(ctx, "#2c1b15", sx + 8, sy + 20, 16, 9);
    fr(ctx, "#6d4e3b", sx + 9, sy + 20, 14, 7);
    fr(ctx, "#9c785c", sx + 9, sy + 20, 14, 2);
    fr(ctx, "#4a3225", sx + 10, sy + 11, 12, 10);
    fr(ctx, "#8c6b53", sx + 11, sy + 11, 10, 8);
    fr(ctx, "#c8964e", sx + 9, sy + 10, 14, 2);
    if (!sprClean(ctx, "v5.rc_braz_" + f, sx + 4, sy - 11, 24, 34)) {
      fr(ctx, "#ff9c2a", sx + 11, sy - 2, 10, 12);
      fr(ctx, "#fff08a", sx + 13, sy + 1, 6, 7);
    }
  }

  function drawCastlePillar(ctx, sx, sy) {
    drawShadow(ctx, sx + 16, sy + 28, 13, 5, 0.42);
    // Base étagée en pierre brune + liseré or
    fr(ctx, "#261612", sx + 2, sy + 18, 28, 13);
    fr(ctx, "#583d2e", sx + 4, sy + 19, 24, 10);
    fr(ctx, "#8c6b53", sx + 4, sy + 19, 24, 3);
    fr(ctx, "#c8964e", sx + 4, sy + 17, 24, 2);
    // Fût cannelé warm-brown
    fr(ctx, "#261612", sx + 6, sy - 26, 20, 44);
    fr(ctx, "#6e4f3b", sx + 8, sy - 26, 16, 43);
    fr(ctx, "#9c785c", sx + 9, sy - 26, 4, 43);
    fr(ctx, "#4c3428", sx + 14, sy - 26, 2, 43);
    fr(ctx, "#4c3428", sx + 19, sy - 26, 2, 43);
    fr(ctx, "#b89272", sx + 9, sy - 26, 2, 43);
    // Collier central or
    fr(ctx, "#c8964e", sx + 6, sy - 4, 20, 3);
    fr(ctx, "#f0ce82", sx + 7, sy - 4, 18, 1);
    // Chapiteau sculpté
    fr(ctx, "#261612", sx + 2, sy - 38, 28, 14);
    fr(ctx, "#7e5c45", sx + 4, sy - 36, 24, 10);
    fr(ctx, "#a88468", sx + 3, sy - 37, 26, 4);
    fr(ctx, "#d9b48e", sx + 4, sy - 37, 24, 2);
    fr(ctx, "#c8964e", sx + 4, sy - 26, 24, 2);
  }

  /* 3. CACHES HORS-ÉCRAN : TOURS RONDES (96×128), GRAND DONJON (288×180), TRÔNE (64×76) */
  function getTowerCanvas() {
    if (typeof document === "undefined") return null;
    const rdy = ready("v5.cw_tower_full") ? 1 : 0;
    if (_towerCache && _towerCache.rdy === rdy) return _towerCache.canvas;
    const cv = document.createElement("canvas");
    cv.width = 96; cv.height = 128;
    const o = cv.getContext("2d"); if (!o) return null; o.imageSmoothingEnabled = false;
    // Ombre douce au pied de la tour ronde
    o.fillStyle = "rgba(22,10,8,0.40)";
    o.beginPath(); o.ellipse(48, 121, 44, 9, 0, 0, 6.2832); o.fill();
    // Sprite officiel 3×5 tour ronde pierre brune (48×80 -> 96×128 pour silhouette élancée)
    if (!sprClean(o, "v5.cw_tower_full", 0, 0, 96, 128)) {
      fr(o, "#5d4334", 8, 16, 80, 108);
      fr(o, "#8c6b53", 12, 18, 72, 26);
      fr(o, "#3d2a21", 8, 108, 80, 16);
    }
    // Légère patine volcanique chaude & liseré d'ombre au pied
    fr(o, "rgba(42,18,12,0.12)", 8, 8, 80, 114);
    fr(o, "rgba(255,140,48,0.14)", 14, 112, 68, 8);
    // Petite meurtrière ambrée au milieu du fût
    fr(o, "#231512", 44, 70, 8, 16);
    fr(o, "#d97828", 46, 72, 4, 12);
    fr(o, "#ffe082", 47, 74, 2, 6);
    _towerCache = { rdy, canvas: cv };
    return cv;
  }

  function getKeepCanvas() {
    if (typeof document === "undefined") return null;
    const rdy = (ready("v5.cw_wall_f0") && ready("v5.cw_ramp_t") && ready("v5.rc_door_o") && ready("v5.rc_grate_o")) ? 1 : 0;
    if (_keepCache && _keepCache.rdy === rdy) return _keepCache.canvas;
    const cv = document.createElement("canvas");
    cv.width = 288; cv.height = 180;
    const o = cv.getContext("2d"); if (!o) return null; o.imageSmoothingEnabled = false;
    const w = 288, h = 180, roofBot = 58, wallTop = 58;

    // 1. Maçonnerie de façade en pierre brune volcanique (y=58..180)
    for (let ry = wallTop; ry < h; ry += 32) {
      for (let rx = 0; rx < w; rx += 32) {
        const isBase = ry + 32 >= h;
        const ki = ((rx / 32 | 0) + (ry / 32 | 0)) % 3;
        const key = (isBase ? CW_WALLB : CW_WALLF)[ki];
        if (!spr(o, key, rx, ry, 32, 32)) fr(o, isBase ? "#583d2f" : "#6e4e3b", rx, ry, 32, 32);
      }
    }
    // Ombre sous la corniche & assise de soubassement
    fr(o, "rgba(28,12,8,0.34)", 0, wallTop, w, 6);
    fr(o, "#3b261d", 0, h - 10, w, 10);
    fr(o, "#8e6a4f", 0, h - 11, w, 2);

    // 2. Toiture-terrasse crénelée du Donjon (y=12..60)
    for (let rx = 16; rx < w - 16; rx += 32) {
      if (!spr(o, "v5.cw_roof_c", rx, 20, 32, 32)) fr(o, "#8b6d54", rx, 20, 32, 32);
    }
    // Créneaux supérieurs Nord et parapet frontal Sud
    for (let rx = 0; rx < w; rx += 32) {
      const k = rx === 0 ? "v5.cw_ramp_tl" : (rx + 32 >= w ? "v5.cw_ramp_tr" : "v5.cw_ramp_t");
      if (!spr(o, k, rx, 6, 32, 32)) fr(o, "#a48266", rx, 6, 32, 24);
      const kb = rx === 0 ? "v5.cw_ramp_bl" : (rx + 32 >= w ? "v5.cw_ramp_br" : "v5.cw_ramp_b");
      if (!spr(o, kb, rx, 34, 32, 32)) fr(o, "#7e5e46", rx, 34, 32, 24);
    }

    // 3. Tourelles jumelles encadrant l'avant-corps central (x=0..44 et x=244..288)
    [0, w - 46].forEach((tx, idx) => {
      fr(o, "#231511", tx, 0, 46, h);
      for (let ty = 18; ty < h - 10; ty += 32) {
        if (!spr(o, CW_WALLF[(ty / 32 | 0) % 3], tx + 2, ty, 42, 32)) fr(o, "#6e4e3c", tx + 2, ty, 42, 32);
      }
      if (!spr(o, idx === 0 ? "v5.cw_ramp_tl" : "v5.cw_ramp_tr", tx, 0, 46, 30)) fr(o, "#a48266", tx, 0, 46, 26);
      fr(o, "#c8964e", tx + 1, 28, 44, 3);
      fr(o, "#f0ce82", tx + 2, 28, 42, 1);
      // Petite fenêtre verticale ambrée dans chaque tourelle
      drawWarmWindow(o, tx + 16, 76, 14, 34, 0, idx);
      drawWarmWindow(o, tx + 16, 122, 14, 30, 0, idx + 1.5);
    });

    // 4. Avant-corps central surélevé + blason royal (x=88..200)
    fr(o, "#2c1b15", 86, 16, 116, h - 16);
    for (let ty = 42; ty < h; ty += 32) {
      for (let tx = 88; tx < 200; tx += 32) {
        spr(o, CW_WALLF[((tx + ty) / 32 | 0) % 3], tx, ty, Math.min(32, 200 - tx), 32);
      }
    }
    fr(o, "#9e7a5a", 86, 18, 116, 28);
    for (let mx = 90; mx < 194; mx += 22) {
      fr(o, "#3b261d", mx, 10, 14, 14);
      fr(o, "#b59070", mx + 2, 12, 10, 10);
      fr(o, "#d9b896", mx + 2, 12, 10, 2);
    }
    fr(o, "#c8964e", 86, 44, 116, 3);
    fr(o, "#f0ce82", 86, 44, 116, 1);
    // Grande rosace de feu au-dessus du portail
    o.fillStyle = "#2b1913"; o.beginPath(); o.arc(144, 72, 16, 0, 6.2832); o.fill();
    o.fillStyle = "#c8964e"; o.beginPath(); o.arc(144, 72, 14, 0, 6.2832); o.fill();
    o.fillStyle = "#d9561e"; o.beginPath(); o.arc(144, 72, 11, 0, 6.2832); o.fill();
    o.fillStyle = "#ffd670"; o.beginPath(); o.arc(144, 72, 6, 0, 6.2832); o.fill();
    fr(o, "#2b1913", 143, 60, 2, 24); fr(o, "#2b1913", 132, 71, 24, 2);

    // 5. Fenêtres latérales, blasons & bannières
    drawWarmWindow(o, 56, 86, 20, 42, 0, 0.4);
    drawWarmWindow(o, 212, 86, 20, 42, 0, 1.8);
    sprClean(o, "v5.rc_crest_0", 54, 140, 24, 24);
    sprClean(o, "v5.rc_crest_2", 210, 140, 24, 24);
    sprClean(o, "v5.rc_ban_r2", 90, 96, 22, 32);
    sprClean(o, "v5.rc_ban_r2", 176, 96, 22, 32);
    sprClean(o, "v5.rc_ban_k1", 90, 134, 22, 28);
    sprClean(o, "v5.rc_ban_k2", 176, 134, 22, 28);

    // 6. Grand Portail ouvert centré sur x=96..192 (aligné avec doorX0=18..doorX1=20)
    fr(o, "#231410", 92, 102, 104, 78);
    fr(o, "#9e7a5a", 96, 106, 96, 74);
    fr(o, "#c8964e", 94, 104, 100, 3);
    // Double porte ouverte + herse levée + lueur chaleureuse intérieure
    const dg = o.createLinearGradient(144, 118, 144, 180);
    dg.addColorStop(0, "#4a1b10"); dg.addColorStop(0.5, "#b84618"); dg.addColorStop(1, "#ffbc54");
    o.fillStyle = dg; o.fillRect(108, 116, 72, 64);
    sprClean(o, "v5.rc_door_o", 96, 116, 96, 64);
    sprClean(o, "v5.rc_grate_o", 96, 104, 96, 48);
    // Seuil en pierre dorée
    fr(o, "#c8964e", 96, 177, 96, 3);

    void roofBot;
    _keepCache = { rdy, canvas: cv };
    return cv;
  }

  function getThroneCanvas() {
    if (typeof document === "undefined") return null;
    if (_throneCache) return _throneCache;
    const cv = document.createElement("canvas");
    cv.width = 64; cv.height = 76;
    const o = cv.getContext("2d"); if (!o) return null; o.imageSmoothingEnabled = false;
    // Socle massif basalte + bordure or
    fr(o, "#1e1210", 4, 54, 56, 22);
    fr(o, "#4c3529", 6, 56, 52, 18);
    fr(o, "#c8964e", 4, 54, 56, 2);
    fr(o, "#f0ce82", 6, 54, 52, 1);
    // Grand dossier obsidienne-bronze à flèches
    fr(o, "#1c1315", 10, 8, 44, 50);
    fr(o, "#3d2a24", 13, 12, 38, 44);
    fr(o, "#5c3f34", 16, 16, 32, 38);
    [10, 20, 40, 48].forEach((px, i) => {
      const top = (i === 1 || i === 2) ? 2 : 10;
      fr(o, "#261816", px, top, 6, 52 - top);
      fr(o, "#8a664b", px + 1, top + 2, 2, 46 - top);
      fr(o, "#e6b85c", px + 1, top - 2, 4, 4);
    });
    // Couronne solaire / gemme de lave
    fr(o, "#c8964e", 22, 6, 20, 6);
    fr(o, "#f0ce82", 24, 2, 4, 6); fr(o, "#f0ce82", 30, 0, 4, 8); fr(o, "#f0ce82", 36, 2, 4, 6);
    fr(o, "#d94a1c", 29, 10, 6, 6); fr(o, "#ffe082", 31, 12, 2, 2);
    // Tenture velours cramoisi & coussin royal
    fr(o, "#5c1418", 18, 20, 28, 34);
    fr(o, "#8f1d24", 21, 22, 22, 30);
    fr(o, "#b82d32", 24, 24, 16, 24);
    fr(o, "#e6b85c", 29, 30, 6, 8); fr(o, "#ff8c2a", 31, 32, 2, 4);
    // Assise & accoudoirs or
    fr(o, "#2b1c18", 10, 46, 44, 14);
    fr(o, "#8f1d24", 16, 48, 32, 10);
    fr(o, "#e6b85c", 10, 44, 10, 4); fr(o, "#e6b85c", 44, 44, 10, 4);
    fr(o, "#c8964e", 12, 56, 6, 6); fr(o, "#c8964e", 46, 56, 6, 6);
    _throneCache = cv;
    return cv;
  }

  function getGateArchCanvas() {
    if (typeof document === "undefined") return null;
    const rdy = (ready("v5.cw_ramp_t") && ready("v5.cw_wall_f0")) ? 1 : 0;
    if (_gateArchCache && _gateArchCache.rdy === rdy) return _gateArchCache.canvas;
    const w = 112, h = 64;
    const cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null; o.imageSmoothingEnabled = false;

    // 1. Bande inférieure (y=32..64) : maçonnerie de linteau & piédroits avec voûte 100 % transparente
    const lc = document.createElement("canvas");
    lc.width = w; lc.height = 32;
    const lo = lc.getContext("2d"); lo.imageSmoothingEnabled = false;
    for (let rx = 0; rx < w; rx += 32) {
      const k = CW_WALLF[Math.floor(rx / 32) % CW_WALLF.length];
      if (!spr(lo, k, rx, 0, Math.min(32, w - rx), 32)) fr(lo, "#6d4e3a", rx, 0, Math.min(32, w - rx), 32);
    }
    fr(lo, "rgba(28,12,8,0.28)", 0, 0, w, 4);
    // Évidement propre de la voûte (ellipse centrée sur x=56, y=34, rx=38, ry=24 -> sommet y=10 -> y_cv=42)
    lo.save();
    lo.globalCompositeOperation = "destination-out";
    lo.beginPath();
    lo.ellipse(56, 34, 38, 24, 0, Math.PI, 0);
    lo.lineTo(94, 32); lo.lineTo(18, 32); lo.closePath();
    lo.fill();
    lo.restore();
    o.drawImage(lc, 0, 32);

    // 2. Piédroits latéraux en pierre brune fusionnant dans les courtines adjacentes
    [6, 94].forEach((px, idx) => {
      fr(o, "#231511", px, 32, 12, 32);
      fr(o, idx === 0 ? "#5a3e2e" : "#4a3225", px + 2, 32, 8, 32);
      fr(o, "#9c785c", idx === 0 ? px + 8 : px + 2, 32, 2, 32);
      fr(o, "#c8964e", px + 1, 60, 10, 2);
    });

    // 3. Bandeau de claveaux taillés autour de l'arc + clef de voûte en bronze doré
    o.save();
    o.strokeStyle = "#261612";
    o.lineWidth = 7;
    o.beginPath();
    o.ellipse(56, 66, 38, 24, 0, Math.PI, 0);
    o.stroke();
    o.strokeStyle = "#9c785c";
    o.lineWidth = 4;
    o.beginPath();
    o.ellipse(56, 66, 38, 24, 0, Math.PI, 0);
    o.stroke();
    o.strokeStyle = "#c9a582";
    o.lineWidth = 1.5;
    o.beginPath();
    o.ellipse(56, 66, 39.2, 25.2, 0, Math.PI + 0.12, -0.12);
    o.stroke();
    // Joints de claveaux radiaux discrets
    o.strokeStyle = "rgba(38,22,18,0.68)";
    o.lineWidth = 1.2;
    for (let i = 1; i <= 7; i++) {
      const a = Math.PI + (Math.PI * i) / 8;
      const x1 = 56 + Math.cos(a) * 34.5, y1 = 66 + Math.sin(a) * 20.5;
      const x2 = 56 + Math.cos(a) * 41.5, y2 = 66 + Math.sin(a) * 27.5;
      o.beginPath(); o.moveTo(x1, y1); o.lineTo(x2, y2); o.stroke();
    }
    o.restore();

    // 6 petites pointes de herse relevée suspendues sous le haut de l'arc (sans aucun fond noir)
    for (let i = 0; i < 6; i++) {
      const gx = 32 + i * 9;
      const dx = (gx + 1.5 - 56) / 38;
      const arcY = 66 - Math.sqrt(Math.max(0, 1 - dx * dx)) * 24;
      const tipH = (i === 2 || i === 3) ? 5 : 4;
      fr(o, "#231512", gx, Math.round(arcY), 3, tipH);
      fr(o, "#6e584a", gx + 1, Math.round(arcY), 1, tipH - 1);
    }

    // 4. Bande supérieure (y=0..32) : parapet crénelé aligné exactement aux courtines adjacentes
    if (!spr(o, "v5.cw_ramp_t", 0, 0, 8, 32)) fr(o, "#9e7a5a", 0, 0, 8, 32);
    for (let rx = 8; rx < 104; rx += 32) {
      if (!spr(o, "v5.cw_ramp_t", rx, 0, 32, 32)) fr(o, "#9e7a5a", rx, 0, 32, 32);
    }
    if (!spr(o, "v5.cw_ramp_t", 104, 0, 8, 32)) fr(o, "#9e7a5a", 104, 0, 8, 32);
    fr(o, "rgba(255,214,160,0.08)", 0, 0, w, 4);
    // Entablement bronze & clef de voûte dorée centrée
    fr(o, "#2b1913", 0, 30, w, 3);
    fr(o, "#c8964e", 0, 30, w, 2);
    fr(o, "#f0ce82", 12, 30, w - 24, 1);
    fr(o, "#261612", 50, 33, 12, 10);
    fr(o, "#c8964e", 51, 34, 10, 8);
    fr(o, "#f0ce82", 53, 35, 6, 3);
    fr(o, "#9c6d32", 53, 39, 6, 2);

    _gateArchCache = { rdy, canvas: cv };
    return cv;
  }

  /* 4. PNJ DU CHÂTEAU (Z9) : COMMANDANT KAELEN & ÉRUDITE BRASA */
  function drawCastleNpc(ctx, sx, sy, npc, t) {
    if (!npc) return;
    const ph = npc.x * 1.5 + npc.y * 0.8;
    const bob = Math.sin((t || 0) * 2.8 + ph) > 0.35 ? -1 : 0;
    const x = Math.round(sx + 6), y = Math.round(sy - 4 + bob);
    drawShadow(ctx, sx + 16, sy + 27, 9.5, 4, 0.40);
    const f = (col, ox, oy, w, h) => fr(ctx, col, x + ox, y + oy, w, h);
    f("#1c1110", 3, 25, 5, 5); f("#1c1110", 12, 25, 5, 5);
    if (npc.role === "castellan") {
      // Commandant Kaelen : armure bronze/obsidienne, cape rouge, hallebarde
      f("#7f1d1d", 1, 13, 18, 13); f("#b91c1c", 2, 14, 16, 10);
      f("#4a3326", 3, 12, 14, 12); f("#6e4d3a", 5, 13, 10, 10);
      f("#e6b85c", 1, 11, 5, 4); f("#e6b85c", 14, 11, 5, 4); f("#e6b85c", 3, 19, 14, 2);
      f("#f2c8a2", 5, 4, 10, 8); f("#1c1110", 6, 7, 2, 2); f("#1c1110", 12, 7, 2, 2);
      f("#4a291a", 4, 9, 12, 3); // barbe courte
      f("#5c3d2d", 3, 0, 14, 5); f("#e6b85c", 4, 3, 12, 2); f("#b91c1c", 8, -3, 4, 4); // heaume + cimier
      // Hallebarde tenue à droite
      f("#6e4422", 19, 2, 2, 26); f("#cbd5e1", 17, 1, 6, 6); f("#f8fafc", 18, 1, 3, 4);
    } else {
      // Érudite Brasa : robe bordeaux-or, diadème bronze, grimoire flottant ambré
      const gb = Math.round(Math.sin((t || 0) * 3.2) * 0.9);
      f("#451520", 2, 12, 16, 15); f("#782230", 4, 13, 12, 13); f("#a83842", 8, 13, 4, 13);
      f("#e6b85c", 2, 11, 16, 2); f("#e6b85c", 3, 25, 14, 1); f("#f5d890", 9, 12, 2, 12);
      f("#f3d2b8", 5, 4, 10, 8); f("#261414", 6, 7, 2, 2); f("#261414", 12, 7, 2, 2);
      f("#3d1f1b", 3, 1, 14, 5); f("#2b1512", 2, 3, 3, 6); f("#2b1512", 15, 3, 3, 6);
      f("#e6b85c", 4, 3, 12, 1); f("#ff9c2a", 9, 2, 2, 2);
      // Grimoire ambré
      f("#4a2016", -5, 13 + gb, 8, 6); f("#fcf2d4", -4, 14 + gb, 6, 4);
      f("#ff9c2a", -3, 15 + gb, 2, 1);
      drawGlow(ctx, x - 1, y + 16 + gb, 12, "255,176,72", 0.22 + 0.08 * osc(t, 3.0, ph));
    }
  }

  /* 5. RENDU Z5 — CITADELLE D'OBSIDIENNE (EXTÉRIEUR CHÂTEAU FORT) */
  function drawZ5GroundTile(ctx, sx, sy, r, c, tile, rc, session) {
    const cf = session && session.landmarks && session.landmarks.castleFortress;
    if (!cf) return false;
    if (tile === T_HAZARD) return false; // Lave + arches gérées par biome_volcan_render/buildings

    // Ponts en pierre brune solides harmonisés avec le château
    if (tile === T_BRIDGE) {
      if (!spr(ctx, CW_FLOOR[(r + c) % CW_FLOOR.length], sx, sy, T, T)) fr(ctx, "#7e5e46", sx, sy, T, T);
      fr(ctx, "rgba(44,24,14,0.14)", sx, sy, T, T);
      fr(ctx, "rgba(32,16,10,0.28)", sx, sy + 15, T, 1);
      fr(ctx, "rgba(32,16,10,0.24)", sx + ((r & 1) ? 16 : 8), sy, 1, 15);
      const nHaz = getCell(session, r - 1, c) === T_HAZARD;
      const sHaz = getCell(session, r + 1, c) === T_HAZARD;
      const wHaz = getCell(session, r, c - 1) === T_HAZARD;
      const eHaz = getCell(session, r, c + 1) === T_HAZARD;
      const glow = "rgba(255,148,48,0.26)";
      if (wHaz) {
        fr(ctx, "#3d291e", sx, sy, 6, T);
        fr(ctx, "#8c6b53", sx + 1, sy, 4, T);
        if ((r % 2) === 0) fr(ctx, "#b59172", sx + 1, sy + 4, 4, 14);
        fr(ctx, glow, sx, sy, 1, T);
      }
      if (eHaz) {
        fr(ctx, "#3d291e", sx + T - 6, sy, 6, T);
        fr(ctx, "#8c6b53", sx + T - 5, sy, 4, T);
        if ((r % 2) === 0) fr(ctx, "#b59172", sx + T - 5, sy + 4, 4, 14);
        fr(ctx, glow, sx + T - 1, sy, 1, T);
      }
      if (nHaz) {
        fr(ctx, "#3d291e", sx, sy, T, 7);
        fr(ctx, "#8c6b53", sx, sy + 1, T, 4);
        if ((c % 2) === 0) fr(ctx, "#b59172", sx + 4, sy + 1, 14, 4);
        fr(ctx, "#c8964e", sx, sy + 5, T, 1);
        fr(ctx, glow, sx, sy, T, 1);
      }
      if (sHaz) {
        fr(ctx, "#3d291e", sx, sy + T - 7, T, 7);
        fr(ctx, "#8c6b53", sx, sy + T - 5, T, 4);
        if ((c % 2) === 0) fr(ctx, "#b59172", sx + 4, sy + T - 5, 14, 4);
        fr(ctx, "#c8964e", sx, sy + T - 6, T, 1);
        fr(ctx, glow, sx, sy + T - 1, T, 1);
      }
      return true;
    }

    const inKeep = cf.keep && inRect(c, r, cf.keep);
    const inIsland = inRect(c, r, cf.bounds);
    const isWall = tile === T_WALL;

    // Sol de base pierre brune sous les murs du château et dans l'îlot
    if (isWall && isCastleFootprint(session, r, c)) {
      drawWarmFlagstone(ctx, sx, sy, r, c, true);
      return true;
    }
    if (inIsland || tile === T_PATH || tile === T_PASSAGE) {
      if (r === 36 && c >= 30 && c <= 32) {
        if (!spr(ctx, "v5.cave_dark_" + ((r + c) % 3), sx, sy, T, T)) fr(ctx, "#3a2c24", sx, sy, T, T);
        if (c === 30) fr(ctx, "rgba(10,6,10,0.45)", sx, sy, 6, T);
        if (c === 32) fr(ctx, "rgba(10,6,10,0.45)", sx + T - 6, sy, 6, T);
        return true;
      }
      drawWarmFlagstone(ctx, sx, sy, r, c, tile === T_PATH || tile === T_PASSAGE || inIsland);
      if (r === 35 && c >= 30 && c <= 32) {
        const g = ctx.createLinearGradient(sx, sy + 14, sx, sy + T);
        g.addColorStop(0, "rgba(58,44,36,0)");
        g.addColorStop(1, "rgba(44,32,26,0.78)");
        ctx.fillStyle = g;
        ctx.fillRect(sx, sy + 14, T, T - 14);
        fr(ctx, "#3a2c24", sx + 4 + (c % 2) * 3, sy + 19, 4, 2);
        fr(ctx, "#523f34", sx + 18 - (c % 2) * 4, sy + 23, 5, 2);
        fr(ctx, "#3a2c24", sx + 11, sy + 26, 3, 2);
      }
      // Bordure de pierre sombre sur le rebord des douves de lave
      if (getCell(session, r - 1, c) === T_HAZARD) { fr(ctx, "#4a3225", sx, sy, T, 3); fr(ctx, "rgba(255,132,38,0.22)", sx, sy, T, 1); }
      if (getCell(session, r + 1, c) === T_HAZARD) { fr(ctx, "#4a3225", sx, sy + T - 3, T, 3); fr(ctx, "rgba(255,132,38,0.22)", sx, sy + T - 1, T, 1); }
      if (getCell(session, r, c - 1) === T_HAZARD) { fr(ctx, "#4a3225", sx, sy, 3, T); fr(ctx, "rgba(255,132,38,0.22)", sx, sy, 1, T); }
      if (getCell(session, r, c + 1) === T_HAZARD) { fr(ctx, "#4a3225", sx + T - 3, sy, 3, T); fr(ctx, "rgba(255,132,38,0.22)", sx + T - 1, sy, 1, T); }
      // Blasons héraldiques sur les grands axes de la cour
      if (inIsland && ((c === 19 && (r === 21 || r === 24 || r === 12)) || (r === 19 && (c === 12 || c === 26)))) {
        sprClean(ctx, CW_CREST[(r + c) % CW_CREST.length], sx + 4, sy + 4, 24, 24);
      }
      // Grand escalier royal devant la porte du Donjon (x=18..20, y=19)
      const kp = cf.keep;
      if (kp && r === kp.doorY && c >= kp.doorX0 && c <= kp.doorX1) {
        const dx = c - kp.doorX0;
        fr(ctx, "rgba(18,8,6,0.38)", sx, sy, T, 5);
        fr(ctx, "#7c5c44", sx, sy + 5, T, 10);
        fr(ctx, "#a88468", sx, sy + 5, T, 2);
        fr(ctx, "#c8964e", sx, sy + 15, T, 2);
        if (dx === 1) sprClean(ctx, "v5.rc_crest_2", sx + 6, sy + 16, 20, 14);
      }
      // Ombre portée du Donjon & des courtines Nord sur la cour
      if (!isWall && isCastleFootprint(session, r - 1, c)) {
        fr(ctx, "rgba(22,10,8,0.38)", sx, sy, T, 7);
        fr(ctx, "rgba(22,10,8,0.16)", sx, sy + 7, T, 5);
      }
      void inKeep; void rc;
      return true;
    }
    return false;
  }

  function drawZ5WallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, session) {
    const cf = session && session.landmarks && session.landmarks.castleFortress;
    if (!cf) return false;

    // 1. Les 4 Tours rondes d'angle (96×128, découpées Y-sorted)
    const tw = findTower(cf, r, c);
    if (tw) {
      const cv = getTowerCanvas();
      const dx = c - tw.x0, dy = r - tw.y0;
      if (cv) {
        ctx.imageSmoothingEnabled = false;
        if (dy === 0) {
          ctx.drawImage(cv, dx * 32, 0, 32, 64, Math.round(sx), Math.round(sy - 32), 32, 64);
          if (dx === 1) drawWarmBrazier(ctx, sx, sy - 20, t, tw.x0 + tw.y0);
        } else {
          ctx.drawImage(cv, dx * 32, 64 + (dy - 1) * 32, 32, 32, Math.round(sx), Math.round(sy), 32, 32);
        }
      }
      return true;
    }

    // 2. Le Grand Donjon central visitable (288×180, découpé Y-sorted)
    const kp = cf.keep;
    if (kp && inRect(c, r, kp)) {
      const cv = getKeepCanvas();
      const dx = c - kp.x0, dy = r - kp.y0;
      if (cv) {
        ctx.imageSmoothingEnabled = false;
        if (dy === 0) {
          ctx.drawImage(cv, dx * 32, 0, 32, 52, Math.round(sx), Math.round(sy - 20), 32, 52);
          if (dx === 0 || dx === 8) drawWarmBrazier(ctx, sx, sy - 22, t, dx * 0.7);
        } else {
          ctx.drawImage(cv, dx * 32, 52 + (dy - 1) * 32, 32, 32, Math.round(sx), Math.round(sy), 32, 32);
        }
        // Lueur vivante dans l'encadrement du portail
        if (dy === 4 && dx >= 3 && dx <= 5) {
          const p = osc(t, 4.2, dx * 0.8);
          fr(ctx, `rgba(255,168,56,${(0.14 + 0.08 * p).toFixed(2)})`, sx, sy + 6, T, T - 6);
        }
      }
      return true;
    }

    // 3. Les 8 Courtines crénelées (pierre brune volcanique)
    const rm = findRampart(cf, r, c);
    if (rm) {
      if (rm.dir === "h") {
        if (r === rm.y0) {
          if (!spr(ctx, "v5.cw_ramp_t", sx, sy, T, T)) fr(ctx, "#9e7a5a", sx, sy, T, T);
          fr(ctx, "rgba(255,214,160,0.08)", sx, sy, T, 4);
        } else {
          const ki = (c + r) % 3;
          if (!spr(ctx, CW_WALLF[ki], sx, sy, T, T)) fr(ctx, "#6d4e3a", sx, sy, T, T);
          if (c === rm.x0 + 2 || c === rm.x1 - 2) drawWarmWindow(ctx, sx + 9, sy + 6, 14, 18, t, c * 0.5);
          if (c === Math.floor((rm.x0 + rm.x1) / 2)) sprClean(ctx, rm.y0 < 15 ? "v5.rc_ban_r2" : "v5.rc_ban_k1", sx + 8, sy + 4, 16, 22);
          fr(ctx, "rgba(28,12,8,0.28)", sx, sy + T - 4, T, 4);
        }
        if (rm.y0 === 10 && (r === rm.y0 || r === rm.y1)) {
          if (c === rm.x1) {
            fr(ctx, "#231511", sx + T - 3, sy, 3, T);
            fr(ctx, "#9c785c", sx + T - 5, sy, 2, T);
            if (r === 10) fr(ctx, "#c8964e", sx + T - 5, sy + T - 3, 4, 2);
          } else if (c === rm.x0) {
            fr(ctx, "#231511", sx, sy, 3, T);
            fr(ctx, "#9c785c", sx + 3, sy, 2, T);
            if (r === 10) fr(ctx, "#c8964e", sx + 1, sy + T - 3, 4, 2);
          }
        }
      } else {
        const isW = c < 19;
        if (!spr(ctx, isW ? "v5.cw_ramp_l" : "v5.cw_ramp_r", sx, sy, T, T)) fr(ctx, "#8c6b53", sx, sy, T, T);
        fr(ctx, "#3d291e", isW ? sx : sx + T - 3, sy, 3, T);
        if ((r % 2) === 0) fr(ctx, "#b59172", isW ? sx + 4 : sx + T - 10, sy + 6, 6, 12);
      }
      return true;
    }

    // 4. Murs extérieurs & bastions d'angle NO/NE en pierre brune crénelée harmonisée
    const h = tileHash(r, c, 409);
    const nS = isSolidOuterWall(session, r - 1, c);
    const sS = isSolidOuterWall(session, r + 1, c);
    const wS = isSolidOuterWall(session, r, c - 1);
    const eS = isSolidOuterWall(session, r, c + 1);
    const s2S = isSolidOuterWall(session, r + 2, c);
    const s3S = isSolidOuterWall(session, r + 3, c);
    const TINT_RAMP = "rgba(60,36,22,0.28)";
    const TINT_SIDE = "rgba(68,40,24,0.34)";
    const TINT_BACK = "rgba(44,24,16,0.42)";

    // Coins extérieurs 2x2 de la carte : raccords exacts pierre brune sans répétition
    if ((c <= 1 || c >= 36) && (r <= 1 || r >= 36)) {
      let ck = null;
      if (r === 0 && c === 0) ck = "v5.cw_ramp_tl";
      else if (r === 0 && c === 1) ck = "v5.cw_ramp_t";
      else if (r === 1 && c === 0) ck = "v5.cw_ramp_l";
      else if (r === 0 && c === 37) ck = "v5.cw_ramp_tr";
      else if (r === 0 && c === 36) ck = "v5.cw_ramp_t";
      else if (r === 1 && c === 37) ck = "v5.cw_ramp_r";
      else if (r === 36 && c === 0) ck = "v5.cw_ramp_l";
      else if (r === 37 && c === 0) ck = "v5.cw_ramp_bl";
      else if (r === 37 && c === 1) ck = "v5.cw_ramp_b";
      else if (r === 36 && c === 37) ck = "v5.cw_ramp_r";
      else if (r === 37 && c === 37) ck = "v5.cw_ramp_br";
      else if (r === 37 && c === 36) ck = "v5.cw_ramp_b";
      if (ck) {
        if (!spr(ctx, ck, sx, sy, T, T)) fr(ctx, "#6d4e3a", sx, sy, T, T);
        fr(ctx, TINT_RAMP, sx, sy, T, T);
      } else {
        if (!spr(ctx, CW_WALLF[h % 3], sx, sy, T, T)) fr(ctx, "#5a4031", sx, sy, T, T);
        fr(ctx, "rgba(38,22,16,0.28)", sx, sy, T, T);
        if (r === 1) fr(ctx, "rgba(28,12,8,0.28)", sx, sy + T - 4, T, 4);
      }
      if (c === 1 && !eS) fr(ctx, "#3a251b", sx + T - 3, sy, 3, T);
      if (c === 36 && !wS) fr(ctx, "#3a251b", sx, sy, 3, T);
      return true;
    }

    // Façade Sud (au-dessus d'un sol ou d'une ouverture de passage Ouest, sur c=0 et c=1)
    if (!sS) {
      if (!spr(ctx, CW_WALLB[h % 3], sx, sy, T, T)) fr(ctx, "#5a4031", sx, sy, T, T);
      if (r <= 6 && c >= 2 && c <= 35 && (h % 4) === 0) drawWarmWindow(ctx, sx + 9, sy + 4, 14, 20, t, c * 0.6);
      fr(ctx, "rgba(28,12,8,0.28)", sx, sy + T - 4, T, 4);
      if (!eS) fr(ctx, "#2a1812", sx + T - 2, sy, 2, T);
      if (!wS) fr(ctx, "#2a1812", sx, sy, 2, T);
      return true;
    }
    if (!s2S) {
      if (!spr(ctx, CW_WALLF[h % 3], sx, sy, T, T)) fr(ctx, "#6e4e3a", sx, sy, T, T);
      if ((r <= 5 && c >= 2 && c <= 35 && (h % 5) === 0) || (c === 1 && r > 6)) {
        sprClean(ctx, "v5.rc_ban_r2", sx + 8, sy + 6, 16, 20);
      }
      if (r === 0) {
        fr(ctx, "#3b261d", sx, sy, T, 5);
        fr(ctx, "#8c6b53", sx + 2, sy + 1, 10, 3);
        fr(ctx, "#8c6b53", sx + 18, sy + 1, 10, 3);
      }
      if (!eS) fr(ctx, "#2a1812", sx + T - 2, sy, 2, T);
      if (!wS) fr(ctx, "#2a1812", sx, sy, 2, T);
      return true;
    }
    if (!s3S) {
      const kb = (!wS && c > 0) ? "v5.cw_ramp_bl" : (!eS ? "v5.cw_ramp_br" : "v5.cw_ramp_b");
      if (!spr(ctx, kb, sx, sy, T, T)) fr(ctx, "#7e5e46", sx, sy, T, T);
      fr(ctx, TINT_RAMP, sx, sy, T, T);
      return true;
    }

    // Bord Nord d'un mur (bastions NO/NE, mur Sud, et reprise sous les passages Ouest)
    if (!nS) {
      const kt = (!wS && c > 0) ? "v5.cw_ramp_tl" : (!eS ? "v5.cw_ramp_tr" : "v5.cw_ramp_t");
      if (!spr(ctx, kt, sx, sy, T, T)) fr(ctx, "#9e7a5a", sx, sy, T, T);
      fr(ctx, TINT_RAMP, sx, sy, T, T);
      fr(ctx, "rgba(28,12,8,0.22)", sx, sy, T, 2);
      if (!eS) fr(ctx, "#3a251b", sx + T - 2, sy, 2, T);
      if (!wS) fr(ctx, "#3a251b", sx, sy, 2, T);
      return true;
    }

    // Mur Ouest face intérieure (créneaux orientés Est)
    if (!eS) {
      if (!spr(ctx, "v5.cw_ramp_r", sx, sy, T, T)) fr(ctx, "#8c6b53", sx, sy, T, T);
      fr(ctx, TINT_SIDE, sx, sy, T, T);
      fr(ctx, "#3a251b", sx + T - 3, sy, 3, T);
      if ((r % 2) === 0) fr(ctx, "#9c785c", sx + T - 5, sy + 6, 2, 14);
      return true;
    }

    // Mur Est face intérieure (créneaux orientés Ouest)
    if (!wS) {
      if (!spr(ctx, "v5.cw_ramp_l", sx, sy, T, T)) fr(ctx, "#8c6b53", sx, sy, T, T);
      fr(ctx, TINT_SIDE, sx, sy, T, T);
      fr(ctx, "#3a251b", sx, sy, 3, T);
      if ((r % 2) === 0) fr(ctx, "#9c785c", sx + 3, sy + 6, 2, 14);
      return true;
    }

    // Rangée/colonne arrière du rempart extérieur ou cœur de bastion
    if (c === 0) {
      if (!spr(ctx, "v5.cw_ramp_l", sx, sy, T, T)) fr(ctx, "#6d4e3a", sx, sy, T, T);
      fr(ctx, TINT_BACK, sx, sy, T, T);
    } else if (c === 37) {
      if (!spr(ctx, "v5.cw_ramp_r", sx, sy, T, T)) fr(ctx, "#6d4e3a", sx, sy, T, T);
      fr(ctx, TINT_BACK, sx, sy, T, T);
    } else if (r === 37) {
      if (!spr(ctx, "v5.cw_ramp_b", sx, sy, T, T)) fr(ctx, "#6d4e3a", sx, sy, T, T);
      fr(ctx, TINT_BACK, sx, sy, T, T);
    } else {
      if (!spr(ctx, CW_WALLF[h % 3], sx, sy, T, T)) fr(ctx, "#6d4e3a", sx, sy, T, T);
      fr(ctx, "rgba(42,24,16,0.30)", sx, sy, T, T);
    }
    return true;
  }

  function drawZ5Decal(ctx, sx, sy, r, c, t, session) {
    const cf = session && session.landmarks && session.landmarks.castleFortress;
    if (!cf || !cf.gates) return;
    // Ombre douce projetée au sol sous les arches voûtées Nord & Sud
    for (let i = 0; i < cf.gates.length; i++) {
      const gt = cf.gates[i];
      if ((gt.dir === "N" || gt.dir === "S") && gt.x === c && gt.y === r) {
        const sg = ctx.createLinearGradient(sx, sy + 24, sx, sy + 60);
        sg.addColorStop(0, "rgba(18,8,6,0.24)");
        sg.addColorStop(1, "rgba(18,8,6,0)");
        ctx.fillStyle = sg;
        ctx.fillRect(Math.round(sx - 32), Math.round(sy + 24), 96, 36);
      }
    }
    void t;
  }

  /* 6. RENDU Z9 — SALLE DU CHÂTEAU D'OBSIDIENNE (INTÉRIEUR VISITABLE) */
  function drawZ9GroundTile(ctx, sx, sy, r, c, tile, rc, session) {
    const lm = session && session.landmarks;
    if (!lm) return false;
    const t = (rc && rc.t) || 0;

    // Canaux de lave intérieurs symétriques + margelles en pierre chaude
    if (tile === T_HAZARD) {
      drawVolcanLava(ctx, sx, sy, r, c, t, null, "volcan_chateau", session);
      const wF = getCell(session, r, c - 1) !== T_HAZARD;
      const eF = getCell(session, r, c + 1) !== T_HAZARD;
      const nF = getCell(session, r - 1, c) !== T_HAZARD;
      const sF = getCell(session, r + 1, c) !== T_HAZARD;
      if (nF) { fr(ctx, "#3d281e", sx, sy, T, 5); fr(ctx, "rgba(255,148,48,0.28)", sx, sy + 5, T, 2); }
      if (sF) { fr(ctx, "#3d281e", sx, sy + T - 4, T, 4); fr(ctx, "rgba(255,148,48,0.24)", sx, sy + T - 6, T, 2); }
      if (wF) { fr(ctx, "#3d281e", sx, sy, 4, T); fr(ctx, "rgba(255,148,48,0.24)", sx + 4, sy, 2, T); }
      if (eF) { fr(ctx, "#3d281e", sx + T - 4, sy, 4, T); fr(ctx, "rgba(255,148,48,0.24)", sx + T - 6, sy, 2, T); }
      return true;
    }

    // Dalles pierre brune propres (y compris sous les piliers/braseros/meubles/PNJ)
    const isCarpet = lm.rugs && lm.rugs.some(rg => inRect(c, r, rg));
    const isDais = lm.dais && inRect(c, r, lm.dais);
    drawWarmFlagstone(ctx, sx, sy, r, c, true);
    fr(ctx, ((r + c) & 1) ? "rgba(42,20,12,0.06)" : "rgba(255,214,170,0.04)", sx, sy, T, T);

    if (isDais) {
      fr(ctx, "rgba(92,38,24,0.24)", sx, sy, T, T);
      if (r === lm.dais.y1) { fr(ctx, "#c8964e", sx, sy + T - 4, T, 2); fr(ctx, "#2b1812", sx, sy + T - 2, T, 2); }
      if (c === lm.dais.x0) fr(ctx, "#c8964e", sx + 1, sy, 2, T);
      if (c === lm.dais.x1) fr(ctx, "#c8964e", sx + T - 3, sy, 2, T);
      if ((c === 9 || c === 14) && r === 5) sprClean(ctx, "v5.rc_crest_2", sx + 4, sy + 4, 24, 24);
    }
    if (isCarpet) {
      const rg = lm.rugs[0];
      const ry = r === rg.y0 ? "t" : (r === rg.y1 ? "b" : "m");
      const rx = c === rg.x0 ? "l" : (c === rg.x1 ? "r" : "m");
      if (!sprClean(ctx, `v5.int_rug_${ry}${rx}`, sx, sy, T, T)) fr(ctx, "#7f1d1d", sx, sy, T, T);
      if (c === rg.x0) fr(ctx, "#d9a952", sx + 1, sy, 2, T);
      if (c === rg.x1) fr(ctx, "#d9a952", sx + T - 3, sy, 2, T);
    }
    // Grand escalier royal montant vers l'estrade du Trône (x=10..13, y=7)
    if (lm.stairs && inRect(c, r, lm.stairs)) {
      fr(ctx, "#6b4c38", sx, sy, T, T);
      for (let st = 0; st < 4; st++) {
        fr(ctx, st % 2 === 0 ? "#9c785c" : "#805e46", sx, sy + st * 8, T, 7);
        fr(ctx, "#4a3225", sx, sy + st * 8 + 7, T, 1);
      }
      if (c === lm.stairs.x0) fr(ctx, "#c8964e", sx, sy, 3, T);
      if (c === lm.stairs.x1) fr(ctx, "#c8964e", sx + T - 3, sy, 3, T);
    }
    // Reflet orangé près des canaux de lave intérieurs
    if (getCell(session, r, c - 1) === T_HAZARD || getCell(session, r, c + 1) === T_HAZARD ||
        getCell(session, r - 1, c) === T_HAZARD || getCell(session, r + 1, c) === T_HAZARD) {
      fr(ctx, "rgba(255,120,36,0.12)", sx, sy, T, T);
    }
    if (r === 3 && tile !== T_WALL) {
      fr(ctx, "rgba(22,10,8,0.34)", sx, sy, T, 6);
    }
    return true;
  }

  function drawZ9Prop(ctx, sx, sy, r, c, prop) {
    const k = prop.kind;
    if (k === "shelves_nw") {
      if (c === prop.x || c === prop.x + 1) {
        // Bibliothèque médiévale en noyer chaud & livres reliés cuir/or
        const w = 32, ox = sx, oy = sy - 18;
        fr(ctx, "#1e120c", ox, oy, w, 46);
        fr(ctx, "#4a2c1d", ox + 2, oy + 2, w - 4, 42);
        fr(ctx, "#6e4429", ox + 1, oy, w - 2, 3);
        fr(ctx, "#c8964e", ox + 2, oy + 1, w - 4, 1);
        const bookCols = ["#8f1d24", "#c87d2e", "#5b2c4e", "#a84a28", "#d4a654", "#3d4c2c", "#7c2620"];
        for (let row = 0; row < 3; row++) {
          const ry = oy + 5 + row * 12;
          fr(ctx, "#23140d", ox + 3, ry, w - 6, 9);
          for (let bx = 0; bx < 6; bx++) {
            const bi = (row * 5 + bx + (c & 1) * 3) % bookCols.length;
            const bh = (bx % 3 === 0) ? 8 : 7;
            fr(ctx, bookCols[bi], ox + 4 + bx * 4, ry + (9 - bh), 3, bh);
            fr(ctx, "rgba(255,232,168,0.45)", ox + 4 + bx * 4, ry + (9 - bh) + 2, 3, 1);
          }
          fr(ctx, "#5c3822", ox + 2, ry + 9, w - 4, 2);
        }
        fr(ctx, "#2d1a11", ox + 2, oy + 44, w - 4, 3);
      } else {
        drawShadow(ctx, sx + 16, sy + 27, 11, 4, 0.34);
        if (!sprClean(ctx, "v5.crate", sx + 4, sy + 4, 24, 24)) {
          fr(ctx, "#5c3822", sx + 5, sy + 6, 22, 20);
          fr(ctx, "#8c5b36", sx + 7, sy + 8, 18, 16);
        }
      }
    } else if (k === "war_table") {
      if (c === prop.x) {
        sprClean(ctx, "v5.int_table_wood", sx, sy - 4, 64, 42);
        sprClean(ctx, "v5.int_scroll_a", sx + 10, sy + 4, 18, 18);
        sprClean(ctx, "v5.int_scroll_b", sx + 34, sy + 6, 18, 18);
      }
    } else if (k === "armory_cases") {
      if (c === prop.x) sprClean(ctx, "v5.case_armor", sx - 2, sy - 18, 36, 48);
      else sprClean(ctx, "v5.case_shield", sx - 2, sy - 18, 36, 48);
    } else if (k === "armory_racks") {
      if (c === prop.x) sprClean(ctx, "v5.sword_rack", sx, sy - 2, 48, 32);
      else if (c === prop.x + 2) sprClean(ctx, "v5.crates_sm", sx - 4, sy + 6, 36, 20);
    } else if (k === "banquet_sw" || k === "banquet_se") {
      if (c === prop.x) {
        sprClean(ctx, "v5.int_table_red", sx, sy - 6, 96, 42);
        sprClean(ctx, "v5.int_scroll_a", sx + 16, sy + 4, 16, 16);
        sprClean(ctx, "v5.int_scroll_b", sx + 62, sy + 6, 16, 16);
      }
    }
    void r;
  }

  function drawZ9WallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, session) {
    const lm = session && session.landmarks;
    if (!lm) return false;
    const room = lm.room || { x0: 2, y0: 3, x1: 21, y1: 21 };

    // 1. Intérieur : Trône, piliers, braseros & mobilier
    if (inRect(c, r, room)) {
      if (lm.throne && inRect(c, r, lm.throne)) {
        const cv = getThroneCanvas();
        if (cv) {
          const dx = c - lm.throne.x0, dy = r - lm.throne.y0;
          if (dy === 0) ctx.drawImage(cv, dx * 32, 0, 32, 44, Math.round(sx), Math.round(sy - 12), 32, 44);
          else ctx.drawImage(cv, dx * 32, 44, 32, 32, Math.round(sx), Math.round(sy), 32, 32);
        }
        return true;
      }
      if (lm.castlePillars) {
        for (let i = 0; i < lm.castlePillars.length; i++) {
          const pl = lm.castlePillars[i];
          if (pl.x === c && pl.y === r) {
            drawCastlePillar(ctx, sx, sy);
            return true;
          }
        }
      }
      if (lm.castleBraziers) {
        for (let i = 0; i < lm.castleBraziers.length; i++) {
          const bz = lm.castleBraziers[i];
          if (bz.x === c && bz.y === r) {
            drawWarmBrazier(ctx, sx, sy, t, i * 0.9);
            return true;
          }
        }
      }
      if (lm.castleProps) {
        for (let i = 0; i < lm.castleProps.length; i++) {
          const pr = lm.castleProps[i];
          if (r === pr.y && c >= pr.x && c <= pr.x + 2) {
            if (pr.kind === "war_table" && c > pr.x + 1) continue;
            if (pr.kind === "armory_cases" && c > pr.x + 1) continue;
            drawZ9Prop(ctx, sx, sy, r, c, pr);
            return true;
          }
        }
      }
      return true;
    }

    // 2. Murs périphériques pierre brune volcanique + fenêtres Nord + bannières
    const h = tileHash(r, c, 701);
    if (r === 2) {
      if (!spr(ctx, CW_WALLB[h % 3], sx, sy, T, T)) fr(ctx, "#583d2e", sx, sy, T, T);
      fr(ctx, "#c8964e", sx, sy + T - 3, T, 2);
      if (c === 4 || c === 8 || c === 15 || c === 19) drawWarmWindow(ctx, sx + 6, sy - 16, 20, 38, t, c * 0.7);
      if (c === 6 || c === 10 || c === 13 || c === 17) sprClean(ctx, (c === 10 || c === 13) ? "v5.rc_ban_k2" : "v5.rc_ban_r2", sx + 6, sy - 14, 20, 36);
    } else if (r === 1) {
      if (!spr(ctx, CW_WALLF[h % 3], sx, sy, T, T)) fr(ctx, "#6d4e3b", sx, sy, T, T);
    } else if (r === 0) {
      if (!spr(ctx, "v5.cw_ramp_t", sx, sy, T, T)) fr(ctx, "#9e7a5a", sx, sy, T, T);
    } else {
      if (!spr(ctx, CW_WALLF[h % 3], sx, sy, T, T)) fr(ctx, "#4a3327", sx, sy, T, T);
      fr(ctx, "rgba(22,10,8,0.28)", sx, sy, T, T);
    }
    void nW; void sW; void wW; void eW;
    return true;
  }

  /* 7. RELIEFS DE PASSAGE & ATMOSPHÈRE (Z5 & Z9) */
  function drawReliefTile(ctx, sx, sy, r, c, tile, rc, theme) {
    const s = rc && rc.session, t = (rc && rc.t) || 0;
    if (theme === "volcan_citadelle" && tile === T_PASSAGE && s && s.landmarks && s.landmarks.castleFortress) {
      const kp = s.landmarks.castleFortress.keep;
      if (kp && r === kp.doorY && c >= kp.doorX0 && c <= kp.doorX1) {
        const p = osc(t, 3.8, c * 0.5);
        fr(ctx, `rgba(255,180,68,${(0.14 + 0.10 * p).toFixed(2)})`, sx + 2, sy + 14, T - 4, T - 14);
        if (c === kp.doorX0 + 1) {
          drawGlow(ctx, sx + 16, sy + 18, 26, "255,160,52", 0.22 + 0.08 * p);
          drawChevron(ctx, sx, sy + 4, "N", t, "255,238,160");
        }
        return true;
      }
    }
    if (theme === "volcan_chateau" && tile === T_PASSAGE && r === 22) {
      const p = osc(t, 3.4, 0.2);
      // Encadrement de porte en pierre brune + ventaux bois ouverts sur les côtés
      fr(ctx, "#231410", sx, sy, T, T);
      const sg = ctx.createLinearGradient(sx, sy + 2, sx, sy + T);
      sg.addColorStop(0, `rgba(255,214,126,${(0.46 + 0.18 * p).toFixed(2)})`);
      sg.addColorStop(0.65, `rgba(242,148,54,${(0.28 + 0.10 * p).toFixed(2)})`);
      sg.addColorStop(1, "rgba(180,82,28,0.18)");
      ctx.fillStyle = sg;
      if (c === 11) {
        ctx.fillRect(sx + 9, sy + 4, T - 9, T - 6);
        fr(ctx, "#5c3f2e", sx, sy, 5, T);
        fr(ctx, "#c8964e", sx + 4, sy, 2, T);
        // Ventail gauche ouvert
        fr(ctx, "#2b1812", sx + 5, sy + 3, 5, T - 5);
        fr(ctx, "#6e4427", sx + 6, sy + 4, 3, T - 7);
        fr(ctx, "#c8964e", sx, sy + 2, T, 2);
      } else {
        ctx.fillRect(sx, sy + 4, T - 9, T - 6);
        fr(ctx, "#5c3f2e", sx + T - 5, sy, 5, T);
        fr(ctx, "#c8964e", sx + T - 6, sy, 2, T);
        // Ventail droit ouvert
        fr(ctx, "#2b1812", sx + T - 10, sy + 3, 5, T - 5);
        fr(ctx, "#6e4427", sx + T - 9, sy + 4, 3, T - 7);
        fr(ctx, "#c8964e", sx, sy + 2, T, 2);
        // Halo et chevron centrés (dessinés sur c===12 pour ne jamais être coupés)
        drawGlow(ctx, sx, sy + 16, 46, "255,196,92", 0.28 + 0.10 * p);
        drawChevron(ctx, sx - 16, sy + 4, "S", t, "255,244,186");
      }
      return true;
    }
    return false;
  }

  function drawAtmosphere(rc, theme) {
    const ctx = rc && rc.ctx, s = rc && rc.session;
    if (!ctx || !s) return;
    const camX = rc.camX || 0, camY = rc.camY || 0, t = rc.t || 0;
    const lm = s.landmarks || {};
    if (theme === "volcan_citadelle" && lm.castleFortress) {
      const cf = lm.castleFortress;
      // Arches voûtées crénelées dessinées au-dessus du joueur (passage dessous réel)
      if (cf.gates) {
        const archCv = getGateArchCanvas();
        if (archCv) {
          ctx.imageSmoothingEnabled = false;
          for (let i = 0; i < cf.gates.length; i++) {
            const gt = cf.gates[i];
            if (gt.dir === "N" || gt.dir === "S") {
              const ax = Math.round((gt.x - 1) * T - 8 - camX);
              const ay = Math.round(gt.y * T - camY);
              ctx.drawImage(archCv, ax, ay);
              const gp = osc(t, 3.6, i * 1.4);
              drawGlow(ctx, ax + 12, ay + 48, 22, "255,158,56", 0.14 + 0.05 * gp);
              drawGlow(ctx, ax + 100, ay + 48, 22, "255,158,56", 0.14 + 0.05 * gp);
            }
          }
        }
      }
      for (let i = 0; i < cf.towers.length; i++) {
        const tw = cf.towers[i];
        drawGlow(ctx, (tw.x0 + 1.5) * T - camX, (tw.y0 + 0.1) * T - camY, 54, "255,148,48", 0.24 + 0.08 * osc(t, 4.4, i * 1.1));
      }
      if (cf.keep) {
        drawGlow(ctx, (cf.keep.x0 + 4.5) * T - camX, (cf.keep.y1 + 0.8) * T - camY, 78, "255,152,44", 0.26 + 0.08 * osc(t, 4.2, 0.4));
        drawGlow(ctx, (cf.keep.x0 + 4.5) * T - camX, (cf.keep.y0 + 2.0) * T - camY, 44, "255,180,68", 0.18 + 0.06 * osc(t, 3.6, 1.8));
      }
    } else if (theme === "volcan_chateau") {
      // Faisceaux dorés depuis les 4 hautes fenêtres Nord
      ctx.save();
      [4, 8, 15, 19].forEach((col, i) => {
        const lx = (col + 0.5) * T - camX, ly = 2.6 * T - camY;
        const bg = ctx.createLinearGradient(lx, ly, lx + 20, ly + 150);
        bg.addColorStop(0, `rgba(255,212,126,${(0.16 + 0.05 * osc(t, 1.8, i)).toFixed(2)})`);
        bg.addColorStop(1, "rgba(255,160,64,0)");
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.moveTo(lx - 10, ly); ctx.lineTo(lx + 10, ly); ctx.lineTo(lx + 38, ly + 150); ctx.lineTo(lx - 6, ly + 150); ctx.closePath(); ctx.fill();
      });
      ctx.restore();
      // Lueurs chaudes des 2 canaux de lave intérieurs & de l'estrade
      drawGlow(ctx, 3.5 * T - camX, 12.5 * T - camY, 150, "255,96,24", 0.18 + 0.06 * osc(t, 2.4, 0));
      drawGlow(ctx, 20.5 * T - camX, 12.5 * T - camY, 150, "255,96,24", 0.18 + 0.06 * osc(t, 2.4, 1.4));
      drawGlow(ctx, 12 * T - camX, 5.2 * T - camY, 120, "255,180,72", 0.18 + 0.06 * osc(t, 2.0, 0.5));
      if (lm.castleBraziers) {
        for (let i = 0; i < lm.castleBraziers.length; i++) {
          const bz = lm.castleBraziers[i];
          drawGlow(ctx, bz.x * T + 16 - camX, bz.y * T - 2 - camY, 44, "255,148,48", 0.22 + 0.08 * osc(t, 4.8, i));
        }
      }
    }
  }

  /* 8. EXPORT PUBLIC BRANCHÉ SUR biome_volcan_buildings.js */
  WE.VOLCAN_CASTLE = {
    VERSION: "V8.0-v79k",
    isCastleFootprint,
    drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, theme) {
      const s = rc && rc.session; void nb;
      if (theme === "volcan_citadelle") return drawZ5GroundTile(ctx, sx, sy, r, c, tile, rc, s);
      if (theme === "volcan_chateau") return drawZ9GroundTile(ctx, sx, sy, r, c, tile, rc, s);
      return false;
    },
    drawGroundDecal(ctx, sx, sy, r, c, tile, rc, theme) {
      const s = rc && rc.session, t = (rc && rc.t) || 0; void tile;
      if (theme === "volcan_citadelle") drawZ5Decal(ctx, sx, sy, r, c, t, s);
    },
    drawNpcAt(ctx, sx, sy, r, c, t, session) {
      const lm = session && session.landmarks;
      if (!lm || !lm.npcSpots) return false;
      for (let i = 0; i < lm.npcSpots.length; i++) {
        const np = lm.npcSpots[i];
        if (np.x === c && np.y === r && (np.role === "castellan" || np.role === "archivist")) {
          drawCastleNpc(ctx, sx, sy, np, t);
          return true;
        }
      }
      return false;
    },
    drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, theme, session) {
      if (theme === "volcan_citadelle") return drawZ5WallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, session);
      if (theme === "volcan_chateau") return drawZ9WallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, session);
      return false;
    },
    drawReliefTile,
    drawAtmosphere
  };
})();
