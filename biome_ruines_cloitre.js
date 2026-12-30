/* BIOME 7 — RUINES OUBLIÉES : Z3 CLOÎTRE DE JADE (v80w — Vraies Tuiles 3/7)
   Pavillon de Jade NO, Pavillon des Carillons/Sages NE, 2 arches-pergolas émeraude surplombantes,
   4 bassins de lotus flottants, 4 déversoirs turquoise, mandala du Sanctuaire du Gardien,
   urnes de jade fleuries & arche Ouest des Cryptes en vraies tuiles r7.*. */
(() => {
  "use strict";
  const WE = (window._WE = window._WE || {});
  const RH = WE._ruinesRenderHelpers;
  const RS = WE.RUINES_SOLAR;
  if (!RH || !RS) return;

  const T = WE.TILE_PX || 32;
  const T_HAZARD = WE.T_HAZARD !== undefined ? WE.T_HAZARD : 4;
  const T_BRIDGE = WE.T_BRIDGE !== undefined ? WE.T_BRIDGE : 5;
  const T_PATH = WE.T_PATH !== undefined ? WE.T_PATH : 1;
  const T_CAMP = WE.T_CAMP !== undefined ? WE.T_CAMP : 6;
  const T_ALTAR = WE.T_ALTAR !== undefined ? WE.T_ALTAR : 7;
  const T_FOUNTAIN = WE.T_FOUNTAIN !== undefined ? WE.T_FOUNTAIN : 8;
  const T_PASSAGE = WE.T_PASSAGE !== undefined ? WE.T_PASSAGE : 9;

  const { spr, sprClean, ready, tileHash, drawGlow, drawShadow, getCell, osc } = RH;
  const P = RS.SOLAR_PAL;
  const fr = RS.fr || ((ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); });
  const el = RS.el || ((ctx, col, cx, cy, rx, ry) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(Math.round(cx), Math.round(cy), rx, ry, 0, 0, 6.2832); ctx.fill(); });
  const inBox = RS.inBox || ((b, c, r, pad) => Boolean(b && c >= b.x0 - (pad || 0) && c <= b.x1 + (pad || 0) && r >= b.y0 - (pad || 0) && r <= b.y1 + (pad || 0)));
  const isPathTile = t => t === T_PATH || t === T_CAMP || t === T_ALTAR || t === T_BRIDGE || t === T_FOUNTAIN || t === T_PASSAGE;
  const watKey = t => "r7.cwat_l_c_" + (Math.floor((t || 0) * 4) & 3);
  const FLW = ["r7.em_flw_0", "r7.em_flw_1", "r7.em_flw_2"];

  /* === 1. BASSINS DE LOTUS FLOTTANTS EN VRAIES TUILES (CLIPPÉS PAR TUILE) === */
  function drawLotusBasinsInTile(ctx, sx, sy, r, c, t, basins) {
    if (!basins || !basins.length) return;
    for (let i = 0; i < basins.length; i++) {
      const lb = basins[i], rPx = (lb.r || 1.1) * T;
      if (Math.hypot(c - lb.x, r - lb.y) * T > rPx + T) continue;
      const cx = sx + (lb.x - c) * T + 16, cy = sy + (lb.y - r) * T + 16;
      const p = osc(t, 2.6, i * 1.3);
      const sw = Math.sin((t || 0) * 1.2 + i * 1.7) * 1.1;
      ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
      // Ondes concentriques turquoise animées & ombre douce sur l'eau
      ctx.strokeStyle = `rgba(168,240,247,${(0.32 + 0.18 * p).toFixed(2)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(cx, cy, rPx + 2 + p * 3.5, (rPx + 2 + p * 3.5) * 0.84, 0, 0, 6.2832); ctx.stroke();
      el(ctx, "rgba(10,50,62,0.40)", cx + 2, cy + 4, rPx * 0.90, rPx * 0.78);
      // Vasque sculptée en vraie tuile (fnt_sm / fnt_md, repli sol_well)
      const fKey = (i & 1) ? "r7.fnt_md" : "r7.fnt_sm";
      if (!sprClean(ctx, fKey, cx - rPx * 0.88, cy - rPx * 0.88, rPx * 1.76, rPx * 1.76) &&
          !sprClean(ctx, "r7.sol_well", cx - rPx * 0.78, cy - rPx * 0.78, rPx * 1.56, rPx * 1.56)) {
        el(ctx, P.ivorySh, cx, cy, rPx * 0.82, rPx * 0.72);
        el(ctx, P.ivoryHi, cx, cy - 1, rPx * 0.74, rPx * 0.64);
        el(ctx, P.wat, cx, cy, rPx * 0.56, rPx * 0.48);
      }
      // 2 touffes feuillues réelles sur la couronne + 3 fleurs de lotus au cœur
      sprClean(ctx, (i & 1) ? "r7.em_bush_0" : "r7.em_bush_1", cx - rPx * 0.46 + sw * 0.4, cy - 4, 14, 14);
      sprClean(ctx, (i & 1) ? "r7.em_bush_1" : "r7.em_bush_0", cx + rPx * 0.10 - sw * 0.4, cy - 10, 14, 14);
      sprClean(ctx, FLW[i % 3], cx - 14 + sw * 0.6, cy - 9, 16, 16);
      sprClean(ctx, FLW[(i + 1) % 3], cx - 2 - sw * 0.5, cy - 6, 16, 16);
      sprClean(ctx, FLW[(i + 2) % 3], cx - 8, cy - 13 + sw * 0.3, 16, 16);
      el(ctx, `rgba(255,244,186,${(0.75 + 0.25 * p).toFixed(2)})`, cx, cy - 1, 2.5, 2.2);
      ctx.restore();
    }
  }

  /* === 2. DÉVERSOIRS TURQUOISE DU MUR NORD (y=13) === */
  function drawPoolSpoutsInTile(ctx, sx, sy, r, c, t, spouts) {
    if (!spouts || !spouts.length) return;
    for (let i = 0; i < spouts.length; i++) {
      const sp = spouts[i];
      if (sp.x !== c || sp.y !== r) continue;
      const p = osc(t, 3.8, i * 0.9);
      const flow = ((t || 0) * 36 + i * 7) % 16;
      // Bouche de déversoir sur la rive Nord en vraies tuiles (grille + blason)
      ctx.save(); ctx.beginPath(); ctx.rect(sx + 4, sy, 24, 11); ctx.clip();
      if (!sprClean(ctx, "r7.cgrate_w_1", sx + 3, sy - 2, 26, 14)) {
        fr(ctx, P.ivorySh, sx + 6, sy, 20, 9);
        fr(ctx, P.brLt, sx + 8, sy, 16, 6);
      }
      sprClean(ctx, "r7.crest_w_1", sx + 10, sy - 1, 12, 10);
      ctx.restore();
      // Filet d'eau turquoise animé en vraie tuile d'eau défilante
      const wk = watKey(t);
      ctx.save(); ctx.beginPath(); ctx.rect(sx + 10, sy + 5, 12, 18); ctx.clip();
      if (!spr(ctx, wk, sx, sy + 5 + flow - 16, T, T)) fr(ctx, P.wat, sx + 10, sy + 5, 12, 18);
      spr(ctx, wk, sx, sy + 5 + flow, T, T);
      fr(ctx, "rgba(168,240,247,0.52)", sx + 12, sy + 5, 8, 18);
      fr(ctx, "rgba(255,255,255,0.82)", sx + 14, sy + 5 + flow * 0.75, 4, 6);
      ctx.restore();
      // Écume et cercle à la retombée
      el(ctx, `rgba(224,252,255,${(0.62 + 0.26 * p).toFixed(2)})`, sx + 16, sy + 23, 9 + p * 2, 4 + p);
      el(ctx, "#ffffff", sx + 16, sy + 22, 4.5, 2);
      ctx.strokeStyle = `rgba(168,240,247,${(0.32 + 0.20 * p).toFixed(2)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(sx + 16, sy + 23, 12 + p * 3, 5.5 + p * 1.2, 0, 0, 6.2832); ctx.stroke();
    }
  }

  /* === 3. EAU MIROIR ENRICHIE DU CLOÎTRE DE JADE === */
  function drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, th) {
    if (tile !== T_HAZARD) return false;
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    RS.drawSolarWater(ctx, sx, sy, r, c, t, nb, th, s);
    const h = tileHash(r, c, 577);
    if ((r + c) % 2 === 0) {
      const drift = ((t || 0) * 14 + (h % 20)) % 32;
      const ly = sy + 8 + (h % 14);
      fr(ctx, "rgba(168,240,247,0.20)", sx + drift, ly, Math.min(9, T - drift), 1.5);
      if (h % 5 === 0) fr(ctx, "rgba(255,240,184,0.16)", sx + ((drift + 8) % 28), ly - 2, 4, 1);
    }
    if (s && getCell(s, r - 1, c) === T_BRIDGE) {
      fr(ctx, "rgba(8,42,54,0.40)", sx, sy, T, 7);
      fr(ctx, "rgba(15,109,130,0.22)", sx, sy + 7, T, 4);
    }
    if (lm) {
      if (lm.lotusBasins) drawLotusBasinsInTile(ctx, sx, sy, r, c, t, lm.lotusBasins);
      if (lm.poolSpouts) drawPoolSpoutsInTile(ctx, sx, sy, r, c, t, lm.poolSpouts);
    }
    return true;
  }

  /* === 4. MANDALA DU SANCTUAIRE DE JADE (ÎLOT CENTRAL 20,20) === */
  function drawJadeSanctuaryInTile(ctx, sx, sy, r, c, t, js) {
    const rPx = (js.r || 3.7) * T;
    if (Math.hypot(c - js.x, r - js.y) * T > rPx + T) return;
    const cx = sx + (js.x - c) * T + 16, cy = sy + (js.y - r) * T + 16;
    const p = osc(t, 2.0, 0.25), rf = Math.floor((t || 0) * 4) & 3;
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    // Disque principal en vraie dalle sculptée sol_dais_lg
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rPx, 0, 6.2832); ctx.clip();
    if (!sprClean(ctx, "r7.sol_dais_lg", cx - rPx, cy - rPx, rPx * 2, rPx * 2)) el(ctx, P.ivoryHi, cx, cy, rPx, rPx);
    fr(ctx, "rgba(232,250,236,0.16)", cx - rPx, cy - rPx, rPx * 2, rPx * 2);
    ctx.restore();
    // Anneaux bronze, bande émeraude translucide & onde turquoise
    ctx.strokeStyle = P.brDk; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 4, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 4, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = "rgba(45,138,94,0.48)"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 11, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = `rgba(66,198,217,${(0.45 + 0.24 * p).toFixed(2)})`; ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.62, 0, 6.2832); ctx.stroke();
    // 4 blasons cardinaux & 4 motifs floraux diagonaux en vraies tuiles
    const card = [[0, -1, "r7.crest_w_0"], [1, 0, "r7.crest_w_1"], [0, 1, "r7.crest_w_2"], [-1, 0, "r7.crest_w_3"]];
    for (let i = 0; i < 4; i++) {
      sprClean(ctx, card[i][2], cx + card[i][0] * rPx * 0.70 - 11, cy + card[i][1] * rPx * 0.70 - 11, 22, 22);
    }
    const diag = [[1, -1, FLW[0]], [1, 1, FLW[1]], [-1, 1, FLW[2]], [-1, -1, "r7.em_bush_0"]];
    for (let i = 0; i < 4; i++) {
      const dx = cx + diag[i][0] * rPx * 0.66 * 0.707, dy = cy + diag[i][1] * rPx * 0.66 * 0.707;
      sprClean(ctx, diag[i][2], dx - 9, dy - 9, 18, 18);
    }
    // Bague d'astrolabe tournante en laiton
    ctx.save(); ctx.translate(cx, cy); ctx.rotate((t || 0) * 0.22);
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 2;
    ctx.setLineDash([7, 5]);
    ctx.beginPath(); ctx.arc(0, 0, rPx * 0.44, 0, 6.2832); ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * 6.2832;
      el(ctx, P.brHi, Math.cos(a) * rPx * 0.44, Math.sin(a) * rPx * 0.44, 3.0, 3.0);
    }
    ctx.restore();
    // Cœur d'ivoire sculpté sol_dais_sm + rune animée
    const cr = rPx * 0.34;
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, cr, 0, 6.2832); ctx.clip();
    if (!sprClean(ctx, "r7.sol_dais_sm", cx - cr, cy - cr, cr * 2, cr * 2)) el(ctx, P.ivory, cx, cy, cr, cr);
    fr(ctx, "rgba(232,250,236,0.16)", cx - cr, cy - cr, cr * 2, cr * 2);
    ctx.restore();
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, cr, 0, 6.2832); ctx.stroke();
    if (!sprClean(ctx, "r7.rune_pa_" + rf, cx - 13, cy - 13, 26, 26)) {
      el(ctx, `rgba(74,184,125,${(0.55 + 0.25 * p).toFixed(2)})`, cx, cy, rPx * 0.14, rPx * 0.14);
    }
    drawGlow(ctx, cx, cy, rPx * 0.46, "74,184,125", 0.11 + 0.05 * p);
    drawGlow(ctx, cx, cy, rPx * 0.28, P.sunRgb, 0.10 + 0.05 * p);
    ctx.restore();
  }

  /* === 5. MÉDAILLONS DE CROISEMENT & URNES DE JADE FLEURIES === */
  function drawCloisterMedallionInTile(ctx, sx, sy, r, c, t, m) {
    const rPx = (m.r || 1.4) * T;
    if (Math.hypot(c - m.x, r - m.y) * T > rPx + T) return;
    const cx = sx + (m.x - c) * T + 16, cy = sy + (m.y - r) * T + 16;
    const p = osc(t, 2.2, m.x * 0.5 + m.y * 0.3);
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rPx, 0, 6.2832); ctx.clip();
    if (!sprClean(ctx, "r7.sol_dais_sm", cx - rPx, cy - rPx, rPx * 2, rPx * 2)) el(ctx, "rgba(236,228,208,0.88)", cx, cy, rPx, rPx);
    fr(ctx, "rgba(232,250,236,0.16)", cx - rPx, cy - rPx, rPx * 2, rPx * 2);
    ctx.restore();
    ctx.strokeStyle = P.brDk; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 2, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 2, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = `rgba(45,138,94,${(0.45 + 0.18 * p).toFixed(2)})`;
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.68, 0, 6.2832); ctx.stroke();
    sprClean(ctx, "r7.crest_w_0", cx - 12, cy - 12, 24, 24);
    sprClean(ctx, "r7.sol_rose_win", cx - 7, cy - 7, 14, 14);
    ctx.restore();
  }

  function drawJadeUrn(ctx, sx, sy, r, c, t) {
    const sw = Math.sin((t || 0) * 1.9 + c * 0.7 + r * 0.5) * 1.0;
    const pk = ((r + c) & 1) ? "r7.int_plant_1" : "r7.int_plant_0";
    drawShadow(ctx, sx + 16, sy + 27, 9.5, 4, 0.25);
    if (!sprClean(ctx, pk, sx + 7, sy - 2, 18, 30)) {
      fr(ctx, P.ivorySh, sx + 9, sy + 24, 14, 4);
      fr(ctx, P.em, sx + 10, sy + 14, 12, 10);
    }
    fr(ctx, P.brLt, sx + 11, sy + 18, 10, 1.5);
    sprClean(ctx, FLW[(r + c) % 3], sx + 9 + sw * 0.5, sy - 3, 14, 14);
  }

  function drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th) {
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    if (lm) {
      if (lm.jadeSanctuary && isPathTile(tile)) drawJadeSanctuaryInTile(ctx, sx, sy, r, c, t, lm.jadeSanctuary);
      if (lm.cloisterMedallions && isPathTile(tile)) {
        for (let i = 0; i < lm.cloisterMedallions.length; i++) {
          drawCloisterMedallionInTile(ctx, sx, sy, r, c, t, lm.cloisterMedallions[i]);
        }
      }
      if (lm.jadeUrns) {
        for (let i = 0; i < lm.jadeUrns.length; i++) {
          const u = lm.jadeUrns[i];
          if (u && u.x === c && u.y === r) drawJadeUrn(ctx, sx, sy, r, c, t);
        }
      }
    }
    void th;
    return false;
  }

  /* === 6. PAVILLON DE JADE NO — 100 % VRAIES TUILES (160×128) === */
  let _jadePavCache = null;
  function getJadePavilionCanvas(b) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const rdy = (ready("r7.sol_pav_red") && ready("r7.w_wall_f0") && ready("r7.w_tower_full") && ready("r7.w_cpillar_v") && ready("r7.w_cgate_c") && ready("r7.sol_win_t0") && ready("r7.sol_rose_win") && ready("r7.em_vine_l")) ? 1 : 0;
    const sig = `jp_vt_${b.x0},${b.y0},${b.x1},${b.y1},${rdy}`;
    if (_jadePavCache && _jadePavCache.sig === sig) return _jadePavCache.canvas;
    if (!rdy) return null;

    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5), fTop = 64;

    // 1. Soubassement maçonné calcaire ivoire
    for (let ty = 60; ty < h; ty += 32) {
      for (let tx = 0; tx < w; tx += 32) {
        const ki = ((tx / 32 | 0) + (ty / 32 | 0)) % 3;
        spr(o, ty < 96 ? "r7.w_wall_b" + ki : "r7.w_wall_f" + ki, tx, ty, 32, 32);
      }
    }
    fr(o, "rgba(255,246,220,0.18)", 0, 60, w, h - 60);

    // 2. Toit terre cuite & corps principal (r7.sol_pav_red) + lierre émeraude
    sprClean(o, "r7.sol_pav_red", 0, 14, w, 80);
    sprClean(o, "r7.em_bush_0", 10, 32, 20, 18);
    sprClean(o, "r7.em_bush_1", w - 30, 38, 20, 18);
    sprClean(o, "r7.em_vine_l", 12, 62, 18, 24);
    sprClean(o, "r7.em_vine_d", w - 30, 62, 18, 24);

    // 3. Coupole centrale isolée avec glacis jade-émeraude sur le dôme
    const tc = document.createElement("canvas"); tc.width = 60; tc.height = 72;
    const to = tc.getContext("2d");
    if (to) {
      to.imageSmoothingEnabled = false;
      sprClean(to, "r7.w_tower_full", 0, 0, 60, 72);
      to.globalCompositeOperation = "source-atop";
      to.fillStyle = "rgba(45,172,118,0.36)";
      to.fillRect(0, 0, 60, 36);
      to.globalCompositeOperation = "source-over";
      o.drawImage(tc, cx - 30, 0);
    } else {
      sprClean(o, "r7.w_tower_full", cx - 30, 0, 60, 72);
    }
    sprClean(o, "r7.sol_rose_win", cx - 10, 22, 20, 20);

    // 4. 4 colonnes cannelées + 2 vitraux + portail sculpté
    [4, 42, w - 60, w - 22].forEach(px => sprClean(o, "r7.w_cpillar_v", px, fTop, 18, h - fTop));
    sprClean(o, "r7.sol_win_t0", 22, fTop + 12, 16, 30);
    sprClean(o, "r7.sol_win_t1", w - 38, fTop + 12, 16, 30);
    sprClean(o, "r7.w_cgate_c", cx - 22, h - 54, 44, 54);
    sprClean(o, "r7.crest_w_0", cx - 11, h - 66, 22, 22);
    sprClean(o, "r7.sol_rose_win", cx - 7, h - 62, 14, 14);
    fr(o, P.brLt, 0, h - 3, w, 1);
    fr(o, P.ivorySh, 0, h - 2, w, 2);

    _jadePavCache = { sig, canvas: cv };
    return cv;
  }

  /* === 7. PAVILLON DES CARILLONS / DES SAGES NE — 100 % VRAIES TUILES (160×128) === */
  let _bellPavCache = null;
  function getBellPavilionCanvas(b) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const rdy = (ready("r7.sol_pav_blue") && ready("r7.w_wall_f0") && ready("r7.w_tower_rim") && ready("r7.w_cpillar_v") && ready("r7.w_colonnade") && ready("r7.w_cgate_o") && ready("r7.sol_win_0") && ready("r7.sol_rose_win")) ? 1 : 0;
    const sig = `bp_vt_${b.x0},${b.y0},${b.x1},${b.y1},${rdy}`;
    if (_bellPavCache && _bellPavCache.sig === sig) return _bellPavCache.canvas;
    if (!rdy) return null;

    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5), fTop = 64;

    // 1. Soubassement maçonné calcaire ivoire
    for (let ty = 60; ty < h; ty += 32) {
      for (let tx = 0; tx < w; tx += 32) {
        const ki = ((tx / 32 | 0) + (ty / 32 | 0)) % 3;
        spr(o, ty < 96 ? "r7.w_wall_b" + ki : "r7.w_wall_f" + ki, tx, ty, 32, 32);
      }
    }
    fr(o, "rgba(255,246,220,0.18)", 0, 60, w, h - 60);

    // 2. Toiture bleue-ardoise (r7.sol_pav_blue — silhouette distincte du Pavillon NO)
    sprClean(o, "r7.sol_pav_blue", 0, 16, w, 74);
    sprClean(o, "r7.em_vine_l", 12, 62, 18, 24);
    sprClean(o, "r7.em_vine_d", w - 30, 62, 18, 24);

    // 3. Beffroi central ouvert avec léger glacis doré
    const tc = document.createElement("canvas"); tc.width = 58; tc.height = 68;
    const to = tc.getContext("2d");
    if (to) {
      to.imageSmoothingEnabled = false;
      sprClean(to, "r7.w_tower_rim", 0, 0, 58, 68);
      to.globalCompositeOperation = "source-atop";
      to.fillStyle = "rgba(226,188,107,0.22)";
      to.fillRect(0, 0, 58, 34);
      to.globalCompositeOperation = "source-over";
      o.drawImage(tc, cx - 29, 0);
    } else {
      sprClean(o, "r7.w_tower_rim", cx - 29, 0, 58, 68);
    }
    sprClean(o, "r7.w_cgate_o", cx - 14, 16, 28, 36);
    sprClean(o, "r7.crest_w_1", cx - 10, 22, 20, 20);
    sprClean(o, "r7.sol_rose_win", cx - 7, 25, 14, 14);

    // 4. 4 colonnes, 2 vitraux & colonnade centrale + rosace
    [4, 42, w - 60, w - 22].forEach(px => sprClean(o, "r7.w_cpillar_v", px, fTop, 18, h - fTop));
    sprClean(o, "r7.sol_win_0", 22, fTop + 12, 16, 30);
    sprClean(o, "r7.sol_win_1", w - 38, fTop + 12, 16, 30);
    sprClean(o, "r7.w_colonnade", cx - 24, h - 54, 48, 54);
    sprClean(o, "r7.sol_rose_win", cx - 9, h - 66, 18, 18);
    fr(o, P.brLt, 0, h - 3, w, 1);
    fr(o, P.ivorySh, 0, h - 2, w, 2);

    _bellPavCache = { sig, canvas: cv };
    return cv;
  }

  /* === 8. PILIERS D'ARCHES-PERGOLAS & MURS SPÉCIAUX === */
  function findArchPier(s, r, c) {
    const arches = s && s.landmarks && s.landmarks.cloisterArches;
    if (!arches) return null;
    for (let i = 0; i < arches.length; i++) {
      const ar = arches[i];
      if (inBox(ar.leftPier, c, r, 0)) return { side: "L", box: ar.leftPier };
      if (inBox(ar.rightPier, c, r, 0)) return { side: "R", box: ar.rightPier };
    }
    return null;
  }

  function drawArchPierTile(ctx, sx, sy, r, c, pr, t) {
    const b = pr.box, isBot = r === b.y1, isTop = r === b.y0;
    const isOut = pr.side === "L" ? c === b.x0 : c === b.x1;
    fr(ctx, P.ivoryDk, sx, sy, T, T);
    if (!spr(ctx, isBot ? "r7.w_wall_f1" : isTop ? "r7.w_ramp_t" : "r7.w_wall_b1", sx, sy, T, T)) fr(ctx, P.ivory, sx, sy, T, T);
    fr(ctx, "rgba(255,244,218,0.18)", sx, sy, T, T);
    if (!isTop) {
      const colX = isOut ? (pr.side === "L" ? sx + 2 : sx + 10) : (pr.side === "L" ? sx + 10 : sx + 2);
      sprClean(ctx, "r7.w_cpillar_v", colX, sy - (isBot ? 6 : 0), 20, T + (isBot ? 6 : 2));
    }
    if (isOut) fr(ctx, P.ivorySh, pr.side === "L" ? sx : sx + T - 3, sy, 3, T);
    else fr(ctx, P.br, pr.side === "L" ? sx + T - 3 : sx, sy, 3, T);
    if (isTop) {
      sprClean(ctx, (c & 1) ? "r7.em_bush_0" : "r7.em_bush_1", sx + 4, sy + 2, 24, 18);
      fr(ctx, P.brLt, sx, sy + T - 3, T, 2);
      fr(ctx, P.brHi, sx, sy + T - 3, T, 1);
    } else if (isBot) {
      fr(ctx, P.ivorySh, sx, sy + T - 3, T, 3);
      if (isOut) {
        sprClean(ctx, pr.side === "L" ? "r7.em_vine_l" : "r7.em_vine_d", sx + 5, sy + 2, 22, 26);
      } else {
        const p = osc(t, 2.2, pr.side === "L" ? 0 : 1.5);
        sprClean(ctx, "r7.crest_w_2", sx + 6, sy + 2, 20, 20);
        drawGlow(ctx, sx + 16, sy + 12, 18 + p * 3, "74,184,125", 0.22 + 0.08 * p);
      }
    }
    return true;
  }

  function drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) {
    const lm = s && s.landmarks;
    if (!lm) return false;
    if (lm.jadePavilion && inBox(lm.jadePavilion, c, r, 0)) {
      const b = lm.jadePavilion, cv = getJadePavilionCanvas(b);
      if (cv) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(cv, (c - b.x0) * T, (r - b.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
      } else {
        spr(ctx, "r7.w_wall_f" + ((r + c) % 3), sx, sy, T, T);
        fr(ctx, "rgba(255,244,218,0.18)", sx, sy, T, T);
      }
      if (r === b.y1 - 1 && (c === b.x0 || c === b.x1)) {
        const sw = Math.round(Math.sin((t || 0) * 2.3 + c * 0.7) * 1.0);
        sprClean(ctx, "r7.rc_banner_g_2", sx + 6 + sw, sy + 4, 20, 28);
      }
      return true;
    }
    if (lm.bellPavilion && inBox(lm.bellPavilion, c, r, 0)) {
      const b = lm.bellPavilion, cv = getBellPavilionCanvas(b);
      if (cv) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(cv, (c - b.x0) * T, (r - b.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
      } else {
        spr(ctx, "r7.w_wall_f" + ((r + c) % 3), sx, sy, T, T);
        fr(ctx, "rgba(255,244,218,0.18)", sx, sy, T, T);
      }
      if (r === b.y1 - 1 && (c === b.x0 || c === b.x1)) {
        const sw = Math.round(Math.sin((t || 0) * 2.3 + c * 0.9) * 1.0);
        sprClean(ctx, "r7.rc_banner_r_2", sx + 6 + sw, sy + 4, 20, 28);
      }
      return true;
    }
    const pr = findArchPier(s, r, c);
    if (pr) return drawArchPierTile(ctx, sx, sy, r, c, pr, t);
    if (WE.RUINES_COUR && WE.RUINES_COUR.drawSolarCryptArchWall && WE.RUINES_COUR.drawSolarCryptArchWall(ctx, sx, sy, r, c, t, s)) return true;
    void nW; void sW; void wW; void eW; void th;
    return false;
  }

  /* === 9. RELIEF : PASSAGES CRYPTES, PONT & ESCALIER === */
  function drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, ex) {
    const s = rc && rc.session, t = (rc && rc.t) || 0;
    if (tile === T_PASSAGE) {
      if (WE.RUINES_COUR && WE.RUINES_COUR.drawSolarCryptPassage && WE.RUINES_COUR.drawSolarCryptPassage(ctx, sx, sy, r, c, t, s)) return true;
      const psg = ex && ex.psgInfo;
      if (psg && psg.kind === "bridge") {
        const p = osc(t, 2.8, r * 0.5 + c * 0.6);
        drawGlow(ctx, sx + 16, sy + 16, 18, "66,198,217", 0.11 + 0.06 * p);
      } else if (psg && psg.kind === "stair_up") {
        const p = osc(t, 2.5, r * 0.5 + c * 0.6);
        drawGlow(ctx, sx + 16, sy + 16, 18, "74,184,125", 0.12 + 0.06 * p);
      }
    }
    void th;
    return false;
  }

  /* === 10. ARCHES-PERGOLAS ÉMERAUDE SURPLOMBANTES (VRAIES TUILES) === */
  function drawCloisterArch(ctx, ar, camX, camY, t, viewW) {
    const x0 = ar.x0 * T - camX, x1 = (ar.x1 + 1) * T - camX, pw = x1 - x0;
    const ay = (ar.y0 - 1) * T - camY + 6, ah = 38, cx = (x0 + x1) * 0.5;
    if (x1 < -40 || x0 > (viewW || 448) + 40) return;
    fr(ctx, "rgba(62,56,38,0.22)", x0 + 62, ay + ah + 14, pw - 124, 12);
    // Architrave en vraies tuiles calcaire ivoire
    let drewAny = false;
    for (let tx = x0, i = 0; tx < x1; tx += T, i++) {
      const tw = Math.min(T, x1 - tx);
      ctx.save(); ctx.beginPath(); ctx.rect(tx, ay, tw, ah); ctx.clip();
      const topOk = spr(ctx, "r7.w_ramp_t", tx, ay - 2, T, 16);
      const midOk = spr(ctx, "r7.w_wall_f" + (i % 3), tx, ay + 10, T, 28);
      if (topOk || midOk) drewAny = true;
      ctx.restore();
    }
    if (!drewAny) fr(ctx, P.ivory, x0, ay, pw, ah);
    else fr(ctx, "rgba(255,244,218,0.16)", x0, ay, pw, ah);
    // Treille pergola émeraude & fleurie en crête
    for (let bx = x0 + 2, i = 0; bx < x1 - 12; bx += 22, i++) {
      sprClean(ctx, (i & 1) ? "r7.em_bush_0" : "r7.em_bush_1", bx, ay - 10, 22, 16);
      if (i % 2 === 0) sprClean(ctx, FLW[i % 3], bx + 4, ay - 12, 14, 14);
    }
    // Liserés laiton de finition
    fr(ctx, P.brLt, x0, ay, pw, 2);
    fr(ctx, P.brHi, x0, ay, pw, 1);
    fr(ctx, P.br, x0, ay + ah - 3, pw, 2);
    fr(ctx, P.ivorySh, x0, ay + ah - 1, pw, 2);
    // Médaillon central (crest_w_0 + sol_rose_win + halo émeraude)
    const p = osc(t, 2.1, ar.style === "north" ? 1.1 : 0);
    if (!sprClean(ctx, "r7.crest_w_0", cx - 18, ay + 1, 36, 36)) {
      el(ctx, P.brDk, cx, ay + 14, 16, 16);
      el(ctx, P.brLt, cx, ay + 14, 13, 13);
    }
    sprClean(ctx, "r7.sol_rose_win", cx - 10, ay + 6, 20, 20);
    drawGlow(ctx, cx, ay + 14, 40 + p * 6, "74,184,125", 0.16 + 0.06 * p);
    // 4 guirlandes de lierre émeraude & fleurs pendantes
    [x0 + 16, x0 + 48, x1 - 60, x1 - 28].forEach((vx, i) => {
      sprClean(ctx, i & 1 ? "r7.em_vine_d" : "r7.em_vine_l", vx - 5, ay + ah - 6, 20, 24);
      sprClean(ctx, FLW[i & 1], vx - 2, ay + ah + 8, 14, 14);
    });
  }

  /* === 11. AMBIANCE : ARCHES, HALOS & FEUILLES ÉMERAUDE DÉRIVANTES === */
  function drawAtmosphere(rc, th) {
    if (!rc || !rc.ctx) return;
    const ctx = rc.ctx, s = rc.session, lm = s && s.landmarks;
    const w = rc.viewW || rc.VIEW_W || 448, h = rc.viewH || rc.VIEW_H || 352;
    const cx = rc.camX || 0, cy = rc.camY || 0, t = rc.t || 0;
    const p = osc(t, 2.1, 0.4);
    if (lm && lm.cloisterArches) {
      for (let i = 0; i < lm.cloisterArches.length; i++) drawCloisterArch(ctx, lm.cloisterArches[i], cx, cy, t, w);
    }
    if (lm && lm.jadePavilion) {
      const b = lm.jadePavilion;
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y0 + 1.2) * T - cy, 80 + p * 7, "74,184,125", 0.14 + 0.05 * p);
    }
    if (lm && lm.bellPavilion) {
      const b = lm.bellPavilion;
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y0 + 1.2) * T - cy, 78 + p * 7, P.sunRgb, 0.14 + 0.05 * p);
    }
    if (lm && lm.jadeSanctuary) {
      drawGlow(ctx, (lm.jadeSanctuary.x + 0.5) * T - cx, (lm.jadeSanctuary.y + 0.5) * T - cy, 84 + p * 8, "74,184,125", 0.11 + 0.05 * p);
    }
    if (lm && lm.lotusBasins) {
      for (let i = 0; i < lm.lotusBasins.length; i++) {
        const lb = lm.lotusBasins[i];
        drawGlow(ctx, (lb.x + 0.5) * T - cx, (lb.y + 0.5) * T - cy, 42 + p * 4, "168,240,247", 0.10 + 0.04 * p);
      }
    }
    if (lm && lm.cryptEntries) {
      for (let i = 0; i < lm.cryptEntries.length; i++) {
        const ce = lm.cryptEntries[i];
        drawGlow(ctx, (ce.x + 0.5) * T - cx, (ce.y + 0.5) * T - cy, 52 + p * 5, "66,198,217", 0.11 + 0.04 * p);
      }
    }
    for (let i = 0; i < 14; i++) {
      const sd = (i * 2246822519) >>> 0, tw = osc(t, 1.7 + (i % 3) * 0.4, sd & 31);
      if (tw < 0.25) continue;
      const x = (((sd % w) + t * (7 + (i % 4) * 2) + Math.sin(t * 1.4 + i) * 6 - cx * 0.30) % w + w) % w;
      const y = ((((sd >>> 10) % h) + t * (5 + (i % 2) * 2) - cy * 0.30) % h + h) % h;
      ctx.fillStyle = (i % 3 === 0)
        ? `rgba(255,244,207,${Math.min(0.72, (tw - 0.2) * 0.85).toFixed(2)})`
        : `rgba(140,227,168,${Math.min(0.68, (tw - 0.2) * 0.82).toFixed(2)})`;
      ctx.fillRect(Math.round(x), Math.round(y), 3, 2);
    }
    void th;
  }

  RS.registerZone("ruines_cloitre", { drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere });

  WE.RUINES_CLOITRE = {
    VERSION: "V8.0-v80w",
    drawLotusBasinsInTile, drawPoolSpoutsInTile, drawJadeSanctuaryInTile,
    drawCloisterMedallionInTile, drawJadeUrn,
    getJadePavilionCanvas, getBellPavilionCanvas, drawCloisterArch,
    drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere
  };
})();
