/* BIOME 7 — RUINES OUBLIÉES : Z4 CRYPTES ENGLOUTIES (v80x — Vraies Tuiles 4/7)
   Chapelle du Reliquaire NO, Chambre de l'Écluse NE, 2 arches voûtées surplombantes,
   Puits des Rouages N (grilles mécaniques encastrées), 6 déversoirs turquoise,
   sceau hydro-astrolabe de la Rotonde, sarcophages-reliquaires & sorties solaires Est
   en 100 % vraies tuiles r7.*. */
(() => {
  "use strict";
  const WE = (window._WE = window._WE || {});
  const RH = WE._ruinesRenderHelpers;
  const RS = WE.RUINES_SOLAR;
  if (!RH || !RS) return;

  const T = WE.TILE_PX || 32;
  const T_FLOOR = WE.T_FLOOR !== undefined ? WE.T_FLOOR : 0;
  const T_HAZARD = WE.T_HAZARD !== undefined ? WE.T_HAZARD : 4;
  const T_BRIDGE = WE.T_BRIDGE !== undefined ? WE.T_BRIDGE : 5;
  const T_PATH = WE.T_PATH !== undefined ? WE.T_PATH : 1;
  const T_CAMP = WE.T_CAMP !== undefined ? WE.T_CAMP : 6;
  const T_ALTAR = WE.T_ALTAR !== undefined ? WE.T_ALTAR : 7;
  const T_FOUNTAIN = WE.T_FOUNTAIN !== undefined ? WE.T_FOUNTAIN : 8;
  const T_PASSAGE = WE.T_PASSAGE !== undefined ? WE.T_PASSAGE : 9;

  const { spr, sprClean, ready, tileHash, drawGlow, drawShadow, getCell, getLmIndex, osc } = RH;
  const P = RS.SOLAR_PAL;
  const fr = RS.fr || ((ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); });
  const el = RS.el || ((ctx, col, cx, cy, rx, ry) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(Math.round(cx), Math.round(cy), rx, ry, 0, 0, 6.2832); ctx.fill(); });
  const inBox = RS.inBox || ((b, c, r, pad) => Boolean(b && c >= b.x0 - (pad || 0) && c <= b.x1 + (pad || 0) && r >= b.y0 - (pad || 0) && r <= b.y1 + (pad || 0)));
  const isPathTile = t => t === T_PATH || t === T_CAMP || t === T_ALTAR || t === T_BRIDGE || t === T_FOUNTAIN || t === T_PASSAGE;
  const K_CBRZ = Array.from({ length: 8 }, (_, i) => "r7.c_brazier_w_" + i);
  const watKey = t => "r7.cwat_l_c_" + (Math.floor((t || 0) * 4) & 3);

  /* === 1. UTILITAIRE LOCAL : CHEVRON DIRECTIONNEL === */
  function drawChevron(ctx, sx, sy, dir, t, rgb, ph) {
    const p = osc(t, 3.4, ph || 0), mv = Math.sin((t || 0) * 3.8 + (ph || 0)) * 1.4;
    ctx.save();
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    const trace = () => {
      ctx.beginPath();
      if (dir === "N") { ctx.moveTo(sx + 10, sy + 20 + mv); ctx.lineTo(sx + 16, sy + 13 + mv); ctx.lineTo(sx + 22, sy + 20 + mv); }
      else if (dir === "E") { ctx.moveTo(sx + 12 - mv, sy + 10); ctx.lineTo(sx + 19 - mv, sy + 16); ctx.lineTo(sx + 12 - mv, sy + 22); }
      else { ctx.moveTo(sx + 20 + mv, sy + 10); ctx.lineTo(sx + 13 + mv, sy + 16); ctx.lineTo(sx + 20 + mv, sy + 22); }
    };
    ctx.strokeStyle = "rgba(38,54,48,0.70)"; ctx.lineWidth = 4.4; trace(); ctx.stroke();
    ctx.strokeStyle = `rgba(${rgb || "255,244,196"},${(0.78 + 0.22 * p).toFixed(2)})`; ctx.lineWidth = 2.2; trace(); ctx.stroke();
    ctx.restore();
  }

  /* === 2. DÉVERSOIRS TURQUOISE DES CITERNES SOUTERRAINES (VRAIES TUILES) === */
  function drawCryptSpoutsInTile(ctx, sx, sy, r, c, t, spouts) {
    if (!spouts || !spouts.length) return;
    for (let i = 0; i < spouts.length; i++) {
      const sp = spouts[i];
      if (sp.x !== c || sp.y !== r) continue;
      const p = osc(t, 3.6, i * 1.1);
      const flow = ((t || 0) * 34 + i * 7) % 16;
      // Bouche de déversoir sur la margelle Nord (grille sculptée + blason)
      ctx.save(); ctx.beginPath(); ctx.rect(sx + 4, sy, 24, 11); ctx.clip();
      if (!sprClean(ctx, "r7.cgrate_w_1", sx + 3, sy - 2, 26, 14)) {
        fr(ctx, P.ivorySh, sx + 6, sy, 20, 9);
        fr(ctx, P.brLt, sx + 8, sy, 16, 6);
      }
      sprClean(ctx, "r7.crest_w_1", sx + 10, sy - 1, 12, 10);
      ctx.restore();
      // Chute d'eau turquoise animée en vraie tuile d'eau défilante
      const wk = watKey(t);
      ctx.save(); ctx.beginPath(); ctx.rect(sx + 10, sy + 5, 12, 19); ctx.clip();
      if (!spr(ctx, wk, sx, sy + 5 + flow - 16, T, T)) fr(ctx, P.wat, sx + 10, sy + 5, 12, 19);
      spr(ctx, wk, sx, sy + 5 + flow, T, T);
      fr(ctx, "rgba(168,240,247,0.52)", sx + 12, sy + 5, 8, 19);
      fr(ctx, "rgba(255,255,255,0.86)", sx + 14, sy + 5 + flow * 0.80, 4, 6);
      ctx.restore();
      // Écume & ondes concentriques
      el(ctx, `rgba(224,252,255,${(0.65 + 0.25 * p).toFixed(2)})`, sx + 16, sy + 24, 9 + p * 2, 4 + p);
      el(ctx, "#ffffff", sx + 16, sy + 23, 4.5, 2.2);
      ctx.strokeStyle = `rgba(168,240,247,${(0.32 + 0.22 * p).toFixed(2)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(sx + 16, sy + 24, 12 + p * 3.2, 5.4 + p * 1.2, 0, 0, 6.2832); ctx.stroke();
    }
  }

  /* === 3. PUITS DES ROUAGES (GRILLES MÉCANIQUES) & CITERNES TURQUOISE === */
  function drawGearShaftGrate(ctx, sx, sy, c, t) {
    const p = osc(t, 2.2, c * 0.5);
    const dir = c === 16 ? 1 : -1;
    // Fosse mécanique sombre sous la grille
    fr(ctx, P.brDk, sx + 2, sy + 2, T - 4, T - 4);
    ctx.save(); ctx.beginPath(); ctx.rect(sx + 4, sy + 4, T - 8, T - 8); ctx.clip();
    fr(ctx, "rgba(8,40,52,0.92)", sx + 4, sy + 4, T - 8, T - 8);
    if (RS.drawBrassGear) RS.drawBrassGear(ctx, sx + 16, sy + 16, 11.5, (t || 0) * 0.55 * dir, 0.92, p);
    ctx.globalAlpha = 0.72;
    if (!sprClean(ctx, "r7.clk_grid", sx + 2, sy + 2, T - 4, T - 4)) {
      sprClean(ctx, "r7.floor_grate_1", sx + 4, sy + 4, T - 8, T - 8);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    // Cadre laiton de la trappe
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 1.4;
    ctx.strokeRect(Math.round(sx + 3) + 0.5, Math.round(sy + 3) + 0.5, T - 7, T - 7);
    fr(ctx, P.brHi, sx + 3, sy + 3, 2, 2);
    fr(ctx, P.brHi, sx + T - 5, sy + 3, 2, 2);
  }

  function drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, th) {
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    if (tile === T_FLOOR && r === 2 && (c === 16 || c === 20)) {
      RS.drawSolarFloor(ctx, sx, sy, r, c, th, s, t);
      drawGearShaftGrate(ctx, sx, sy, c, t);
      return true;
    }
    if (tile !== T_HAZARD) return false;
    RS.drawSolarWater(ctx, sx, sy, r, c, t, nb, th, s);
    // Légère profondeur turquoise des citernes souterraines
    fr(ctx, "rgba(8,52,66,0.20)", sx, sy, T, T);
    const h = tileHash(r, c, 613);
    if ((r + c) % 2 === 0) {
      const drift = ((t || 0) * 15 + (h % 18)) % 32;
      const ly = sy + 7 + (h % 15);
      fr(ctx, "rgba(168,240,247,0.22)", sx + drift, ly, Math.min(9, T - drift), 1.5);
      if (h % 4 === 0) fr(ctx, "rgba(255,238,176,0.18)", sx + ((drift + 9) % 28), ly - 2, 4, 1);
    }
    // Ombre douce sous les ponts enjambant les citernes
    if (s && getCell(s, r - 1, c) === T_BRIDGE) {
      fr(ctx, "rgba(6,34,46,0.46)", sx, sy, T, 8);
      fr(ctx, "rgba(15,109,130,0.24)", sx, sy + 8, T, 4);
    }
    if (lm && lm.cryptSpouts) drawCryptSpoutsInTile(ctx, sx, sy, r, c, t, lm.cryptSpouts);
    return true;
  }

  /* === 4. SCEAU HYDRO-ASTROLABE DE LA ROTONDE (18,18) — VRAIES TUILES === */
  function drawRotundaSealInTile(ctx, sx, sy, r, c, t, rs) {
    const rPx = (rs.r || 3.4) * T;
    if (Math.hypot(c - rs.x, r - rs.y) * T > rPx + T) return;
    const cx = sx + (rs.x - c) * T + 16, cy = sy + (rs.y - r) * T + 16;
    const p = osc(t, 2.0, 0.4), rf = Math.floor((t || 0) * 4) & 3;
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    // Disque principal en vraie dalle sculptée sol_dais_lg
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rPx, 0, 6.2832); ctx.clip();
    if (!sprClean(ctx, "r7.sol_dais_lg", cx - rPx, cy - rPx, rPx * 2, rPx * 2)) el(ctx, P.ivoryHi, cx, cy, rPx, rPx);
    fr(ctx, "rgba(218,248,252,0.16)", cx - rPx, cy - rPx, rPx * 2, rPx * 2);
    ctx.restore();
    // Double anneau bronze & laiton
    ctx.strokeStyle = P.brDk; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 4, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 4, 0, 6.2832); ctx.stroke();
    // Rigole circulaire turquoise luminescente
    ctx.strokeStyle = P.watDeep; ctx.lineWidth = 8.5;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.72, 0, 6.2832); ctx.stroke();
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.72 + 2.5, 0, 6.2832);
    ctx.arc(cx, cy, rPx * 0.72 - 2.5, 0, 6.2832, true);
    ctx.clip();
    const wk = watKey(t), off = ((t || 0) * 16) % T;
    spr(ctx, wk, sx, sy + off - T, T, T);
    spr(ctx, wk, sx, sy + off, T, T);
    ctx.restore();
    ctx.strokeStyle = `rgba(66,198,217,${(0.45 + 0.25 * p).toFixed(2)})`; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.72, 0, 6.2832); ctx.stroke();
    // 4 blasons cardinaux & 4 rosaces diagonales en vraies tuiles
    const card = [[0, -1, "r7.crest_w_0"], [1, 0, "r7.crest_w_1"], [0, 1, "r7.crest_w_2"], [-1, 0, "r7.crest_w_3"]];
    for (let i = 0; i < 4; i++) {
      sprClean(ctx, card[i][2], cx + card[i][0] * rPx * 0.72 - 11, cy + card[i][1] * rPx * 0.72 - 11, 22, 22);
    }
    const diag = [[1, -1], [1, 1], [-1, 1], [-1, -1]];
    for (let i = 0; i < 4; i++) {
      const dx = cx + diag[i][0] * rPx * 0.66 * 0.707, dy = cy + diag[i][1] * rPx * 0.66 * 0.707;
      sprClean(ctx, "r7.sol_rose_win", dx - 7, dy - 7, 14, 14);
    }
    // Bague dentée tournante lente en laiton
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-(t || 0) * 0.22);
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 2.0;
    ctx.setLineDash([7, 5]);
    ctx.beginPath(); ctx.arc(0, 0, rPx * 0.48, 0, 6.2832); ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 6.2832;
      el(ctx, P.brDk, Math.cos(a) * rPx * 0.48, Math.sin(a) * rPx * 0.48, 3.6, 3.6);
      el(ctx, P.brHi, Math.cos(a) * rPx * 0.48, Math.sin(a) * rPx * 0.48, 1.9, 1.9);
    }
    ctx.restore();
    // Cœur d'ivoire sculpté sol_dais_sm + rune animée
    const cr = rPx * 0.30;
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, cr, 0, 6.2832); ctx.clip();
    if (!sprClean(ctx, "r7.sol_dais_sm", cx - cr, cy - cr, cr * 2, cr * 2)) el(ctx, P.ivory, cx, cy, cr, cr);
    fr(ctx, "rgba(218,248,252,0.18)", cx - cr, cy - cr, cr * 2, cr * 2);
    ctx.restore();
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, cr, 0, 6.2832); ctx.stroke();
    if (!sprClean(ctx, "r7.rune_pa_" + rf, cx - 13, cy - 13, 26, 26)) {
      el(ctx, P.wat, cx, cy, rPx * 0.14, rPx * 0.14);
    }
    drawGlow(ctx, cx, cy, rPx * 0.48, "66,198,217", 0.12 + 0.05 * p);
    drawGlow(ctx, cx, cy, rPx * 0.30, P.sunRgb, 0.10 + 0.05 * p);
    ctx.restore();
  }

  /* === 5. SARCOPHAGES-RELIQUAIRES EN VRAIES TUILES === */
  function drawSarcophagus(ctx, sx, sy, r, c, t, it) {
    const p = osc(t, 2.0, c * 0.8 + r * 0.5);
    const hor = it && it.orient === "h";
    if (hor) {
      drawShadow(ctx, sx + 16, sy + 26, 15, 5, 0.30);
      if (!sprClean(ctx, "r7.sol_rwall_b", sx - 2, sy + 11, 36, 15)) {
        fr(ctx, P.ivorySh, sx + 2, sy + 14, 28, 12);
        fr(ctx, P.ivoryHi, sx + 4, sy + 11, 24, 5);
      }
      sprClean(ctx, "r7.crest_w_0", sx + 10, sy + 9, 12, 12);
      fr(ctx, P.brLt, sx + 7, sy + 11, 2, 12);
      fr(ctx, P.brLt, sx + 23, sy + 11, 2, 12);
      el(ctx, `rgba(66,198,217,${(0.70 + 0.26 * p).toFixed(2)})`, sx + 16, sy + 15, 2.4, 1.9);
      el(ctx, P.watHi, sx + 15.5, sy + 14.5, 1.1, 0.9);
      sprClean(ctx, "r7.em_bush_1", sx + 2, sy + 18, 10, 10);
    } else {
      drawShadow(ctx, sx + 16, sy + 27, 11, 5.5, 0.30);
      if (!sprClean(ctx, "r7.sol_dais_pl", sx + 4, sy - 6, 24, 36)) {
        fr(ctx, P.ivorySh, sx + 8, sy + 10, 16, 19);
        fr(ctx, P.ivoryHi, sx + 10, sy + 5, 12, 10);
      }
      sprClean(ctx, "r7.crest_w_1", sx + 10, sy + 9, 12, 12);
      fr(ctx, P.brLt, sx + 9, sy + 8, 14, 2);
      fr(ctx, P.brLt, sx + 9, sy + 21, 14, 2);
      el(ctx, `rgba(66,198,217,${(0.70 + 0.26 * p).toFixed(2)})`, sx + 16, sy + 15, 2.2, 2.6);
      el(ctx, P.watHi, sx + 15.5, sy + 14.5, 1.0, 1.2);
      sprClean(ctx, "r7.em_bush_0", sx + 18, sy + 20, 10, 10);
    }
  }

  function drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th) {
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    let drewSarcophagus = false;
    if (lm) {
      if (lm.rotundaSeal && isPathTile(tile)) drawRotundaSealInTile(ctx, sx, sy, r, c, t, lm.rotundaSeal);
      if (lm.sarcophagi) {
        for (let i = 0; i < lm.sarcophagi.length; i++) {
          const sa = lm.sarcophagi[i];
          if (sa && sa.x === c && sa.y === r) { drawSarcophagus(ctx, sx, sy, r, c, t, sa); drewSarcophagus = true; }
        }
      }
    }
    void th;
    // Retourne true si un sarcophage occupe la case (empêche le scatter de se poser dessus)
    return drewSarcophagus;
  }

  /* === 6. CHAPELLE DU RELIQUAIRE SOLAIRE NO — 100 % VRAIES TUILES (160×128) === */
  let _reliquaryCache = null;
  function getReliquaryChapelCanvas(b) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const rdy = (ready("r7.sol_pav_red") && ready("r7.w_wall_f0") && ready("r7.w_tower_full") && ready("r7.w_cpillar_v") && ready("r7.w_cgate_c") && ready("r7.sol_win_t0") && ready("r7.sol_rose_win") && ready("r7.em_vine_l")) ? 1 : 0;
    const sig = `rc_vt_${b.x0},${b.y0},${b.x1},${b.y1},${rdy}`;
    if (_reliquaryCache && _reliquaryCache.sig === sig) return _reliquaryCache.canvas;
    if (!rdy) return null;

    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5), fTop = 64;

    // 1. Maçonnerie basse calcaire ivoire
    for (let ty = 60; ty < h; ty += 32) {
      for (let tx = 0; tx < w; tx += 32) {
        const ki = ((tx / 32 | 0) + (ty / 32 | 0)) % 3;
        spr(o, ty < 96 ? "r7.w_wall_b" + ki : "r7.w_wall_f" + ki, tx, ty, 32, 32);
      }
    }
    fr(o, "rgba(255,246,220,0.20)", 0, 60, w, h - 60);

    // 2. Corps & toit terre cuite (r7.sol_pav_red) + mousse & lierres
    sprClean(o, "r7.sol_pav_red", 0, 14, w, 78);
    sprClean(o, "r7.em_bush_0", 10, 32, 20, 18);
    sprClean(o, "r7.em_bush_1", w - 30, 36, 20, 18);
    sprClean(o, "r7.em_vine_l", 12, 62, 18, 24);
    sprClean(o, "r7.em_vine_d", w - 30, 62, 18, 24);

    // 3. Coupole centrale isolée avec glacis turquoise sur le dôme
    const tc = document.createElement("canvas"); tc.width = 60; tc.height = 72;
    const to = tc.getContext("2d");
    if (to) {
      to.imageSmoothingEnabled = false;
      sprClean(to, "r7.w_tower_full", 0, 0, 60, 72);
      to.globalCompositeOperation = "source-atop";
      to.fillStyle = "rgba(24,168,196,0.36)";
      to.fillRect(0, 0, 60, 36);
      to.globalCompositeOperation = "source-over";
      o.drawImage(tc, cx - 30, 0);
    } else {
      sprClean(o, "r7.w_tower_full", cx - 30, 0, 60, 72);
    }
    sprClean(o, "r7.sol_rose_win", cx - 10, 22, 20, 20);

    // 4. 4 colonnes cannelées + 2 vitraux + portail sculpté & blason
    [4, 42, w - 60, w - 22].forEach(px => sprClean(o, "r7.w_cpillar_v", px, fTop, 18, h - fTop));
    sprClean(o, "r7.sol_win_t0", 22, fTop + 12, 16, 30);
    sprClean(o, "r7.sol_win_t1", w - 38, fTop + 12, 16, 30);
    sprClean(o, "r7.w_cgate_c", cx - 22, h - 54, 44, 54);
    sprClean(o, "r7.crest_w_0", cx - 11, h - 66, 22, 22);
    sprClean(o, "r7.sol_rose_win", cx - 7, h - 62, 14, 14);
    fr(o, P.brLt, 0, h - 3, w, 1);
    fr(o, P.ivorySh, 0, h - 2, w, 2);

    _reliquaryCache = { sig, canvas: cv };
    return cv;
  }

  /* === 7. CHAMBRE DE L'ÉCLUSE SOUTERRAINE NE — 100 % VRAIES TUILES (160×128) === */
  let _sluiceCache = null;
  function getSluiceChamberCanvas(b) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const rdy = (ready("r7.sol_pav_blue") && ready("r7.w_wall_f0") && ready("r7.w_tower_rim") && ready("r7.w_cpillar_v") && ready("r7.w_cgate_o") && ready("r7.wgrate_c") && ready("r7.sol_win_0") && ready("r7.clk_grid") && ready("r7.cwat_l_c_0")) ? 1 : 0;
    const sig = `sc_vt_${b.x0},${b.y0},${b.x1},${b.y1},${rdy}`;
    if (_sluiceCache && _sluiceCache.sig === sig) return _sluiceCache.canvas;
    if (!rdy) return null;

    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5), fTop = 64;

    // 1. Maçonnerie basse calcaire ivoire
    for (let ty = 60; ty < h; ty += 32) {
      for (let tx = 0; tx < w; tx += 32) {
        const ki = ((tx / 32 | 0) + (ty / 32 | 0)) % 3;
        spr(o, ty < 96 ? "r7.w_wall_b" + ki : "r7.w_wall_f" + ki, tx, ty, 32, 32);
      }
    }
    fr(o, "rgba(255,246,220,0.18)", 0, 60, w, h - 60);

    // 2. Toit ardoise-bleu hydraulique (r7.sol_pav_blue) + lierres
    sprClean(o, "r7.sol_pav_blue", 0, 16, w, 74);
    sprClean(o, "r7.em_vine_l", 12, 62, 18, 24);
    sprClean(o, "r7.em_vine_d", w - 30, 62, 18, 24);

    // 3. Tourelle-citerne centrale isolée avec glacis turquoise-laiton
    const tc = document.createElement("canvas"); tc.width = 60; tc.height = 68;
    const to = tc.getContext("2d");
    if (to) {
      to.imageSmoothingEnabled = false;
      sprClean(to, "r7.w_tower_rim", 0, 0, 60, 68);
      to.globalCompositeOperation = "source-atop";
      to.fillStyle = "rgba(36,160,184,0.28)";
      to.fillRect(0, 0, 60, 34);
      to.globalCompositeOperation = "source-over";
      o.drawImage(tc, cx - 30, 0);
    } else {
      sprClean(o, "r7.w_tower_rim", cx - 30, 0, 60, 68);
    }
    sprClean(o, "r7.clk_grid", cx - 12, 18, 24, 24);
    sprClean(o, "r7.crest_w_1", cx - 10, 4, 20, 20);

    // 4. 4 colonnes, 2 fenêtres, grande arche hydraulique + grille & roue d'écluse
    [4, 42, w - 60, w - 22].forEach(px => sprClean(o, "r7.w_cpillar_v", px, fTop, 18, h - fTop));
    sprClean(o, "r7.sol_win_0", 22, fTop + 12, 16, 30);
    sprClean(o, "r7.sol_win_1", w - 38, fTop + 12, 16, 30);
    sprClean(o, "r7.w_cgate_o", cx - 22, h - 54, 44, 54);
    o.save(); o.beginPath(); o.rect(cx - 18, h - 38, 36, 36); o.clip();
    spr(o, "r7.cwat_l_c_0", cx - 18, h - 38, 36, 36);
    o.restore();
    sprClean(o, "r7.wgrate_c", cx - 18, h - 38, 36, 36);
    if (RS.drawBrassGear) RS.drawBrassGear(o, cx, h - 24, 11, 0.28, 0.94, 0.8);
    sprClean(o, "r7.sol_rose_win", cx - 8, h - 65, 16, 16);
    fr(o, P.brLt, 0, h - 3, w, 1);
    fr(o, P.ivorySh, 0, h - 2, w, 2);

    _sluiceCache = { sig, canvas: cv };
    return cv;
  }

  /* === 8. PILIERS D'ARCHES VOÛTÉES & SORTIES SOLAIRES EST (VRAIES TUILES) === */
  function findArchPier(s, r, c) {
    const arches = s && s.landmarks && s.landmarks.cryptArches;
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
        const p = osc(t, 2.2, pr.side === "L" ? 0 : 1.4);
        sprClean(ctx, "r7.crest_w_2", sx + 6, sy + 2, 20, 20);
        drawGlow(ctx, sx + 16, sy + 12, 18 + p * 3, "66,198,217", 0.22 + 0.08 * p);
      }
    }
    return true;
  }

  function findEastExit(s, r, c, wall) {
    const list = s && s.landmarks && s.landmarks.cryptEntries;
    if (!list) return null;
    const tx = wall ? 35 : 34;
    for (let i = 0; i < list.length; i++) {
      const ce = list[i];
      if (ce.dir === "E" && c === tx && r >= ce.y - 1 && r <= ce.y + 1) return ce;
    }
    return null;
  }

  function drawSolarCryptExitWall(ctx, sx, sy, r, c, t, s) {
    const ce = findEastExit(s, r, c, true);
    if (!ce) return false;
    const p = osc(t, 2.4, r * 0.7), bf = (Math.floor((t || 0) * 8) + r * 3 + c) & 7;
    spr(ctx, "r7.w_wall_b" + ((c + r) % 3), sx, sy, T, T);
    fr(ctx, "rgba(255,244,212,0.22)", sx, sy, T, T);
    if (r === ce.y) {
      if (!sprClean(ctx, "r7.cave_arch_1", sx, sy, T, T)) {
        sprClean(ctx, "r7.w_carch_wall", sx - 8, sy - 16, 48, 48);
      }
      const g = ctx.createLinearGradient(sx, sy, sx + 22, sy);
      g.addColorStop(0, `rgba(255,242,192,${(0.76 + 0.14 * p).toFixed(2)})`);
      g.addColorStop(0.60, "rgba(255,222,128,0.34)");
      g.addColorStop(1, "rgba(255,222,128,0)");
      ctx.fillStyle = g; ctx.fillRect(sx, sy + 2, 22, T - 4);
      drawGlow(ctx, sx + 8, sy + 16, 22 + p * 4, "255,228,148", 0.24 + 0.08 * p);
    } else {
      if (!sprClean(ctx, K_CBRZ[bf], sx + 7, sy - 2, 18, 32)) {
        fr(ctx, P.brDk, sx + 10, sy + 14, 12, 12);
        fr(ctx, P.brLt, sx + 9, sy + 11, 14, 4);
      }
      drawGlow(ctx, sx + 16, sy + 8, 22, "255,216,120", 0.22 + 0.08 * p);
    }
    return true;
  }

  function drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) {
    const lm = s && s.landmarks;
    if (!lm) return false;
    if (lm.reliquaryChapel && inBox(lm.reliquaryChapel, c, r, 0)) {
      const b = lm.reliquaryChapel, cv = getReliquaryChapelCanvas(b);
      if (cv) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(cv, (c - b.x0) * T, (r - b.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
      } else {
        spr(ctx, "r7.w_wall_f" + ((r + c) % 3), sx, sy, T, T);
        fr(ctx, "rgba(255,244,218,0.18)", sx, sy, T, T);
      }
      if (r === b.y1 - 1 && (c === b.x0 || c === b.x1)) {
        const sw = Math.round(Math.sin((t || 0) * 2.3 + c * 0.8) * 1.0);
        sprClean(ctx, "r7.rc_banner_g_2", sx + 6 + sw, sy + 4, 20, 28);
      }
      return true;
    }
    if (lm.sluiceChamber && inBox(lm.sluiceChamber, c, r, 0)) {
      const b = lm.sluiceChamber, cv = getSluiceChamberCanvas(b);
      if (cv) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(cv, (c - b.x0) * T, (r - b.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
      } else {
        spr(ctx, "r7.w_wall_f" + ((r + c) % 3), sx, sy, T, T);
        fr(ctx, "rgba(255,244,218,0.18)", sx, sy, T, T);
      }
      if (r === b.y1 - 1 && (c === b.x0 || c === b.x1)) {
        const sw = Math.round(Math.sin((t || 0) * 2.3 + c * 1.1) * 1.0);
        sprClean(ctx, "r7.rc_banner_r_2", sx + 6 + sw, sy + 4, 20, 28);
      }
      return true;
    }
    const pr = findArchPier(s, r, c);
    if (pr) return drawArchPierTile(ctx, sx, sy, r, c, pr, t);
    if (drawSolarCryptExitWall(ctx, sx, sy, r, c, t, s)) return true;
    void nW; void sW; void wW; void eW; void th;
    // Retourne false pour laisser RS.drawSolarWall gérer les murs ordinaires (zéro récursion)
    return false;
  }

  /* === 9. RELIEF : SORTIES SOLAIRES EST & ESCALIER NORD === */
  function drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, ex) {
    const s = rc && rc.session, t = (rc && rc.t) || 0;
    if (tile === T_PASSAGE) {
      const ce = findEastExit(s, r, c, false);
      if (ce) {
        const p = osc(t, 2.6, r * 0.7);
        const g = ctx.createLinearGradient(sx, sy, sx + T, sy);
        g.addColorStop(0, "rgba(236,228,208,0.08)");
        g.addColorStop(0.45, `rgba(66,198,217,${(0.20 + 0.10 * p).toFixed(2)})`);
        g.addColorStop(1, `rgba(255,228,148,${(0.68 + 0.16 * p).toFixed(2)})`);
        ctx.fillStyle = g; ctx.fillRect(sx, sy, T, T);
        if (r === ce.y) {
          sprClean(ctx, "r7.grate_s_o", sx, sy, T, T);
          drawGlow(ctx, sx + 26, sy + 16, 28, "255,228,148", 0.24 + 0.10 * p);
          drawChevron(ctx, sx, sy, "E", t, "255,244,196", 0.4);
        }
        return true;
      }
      const psg = ex && ex.psgInfo;
      if (psg && psg.kind === "stair_up") {
        const p = osc(t, 2.4, c * 0.6);
        drawGlow(ctx, sx + 16, sy + 16, 20, "66,198,217", 0.14 + 0.06 * p);
      }
    }
    void th;
    return false;
  }

  /* === 10. ARCHES VOÛTÉES SURPLOMBANTES (VRAIES TUILES) === */
  function drawCryptVaultArch(ctx, ar, camX, camY, t, viewW) {
    const x0 = ar.x0 * T - camX, x1 = (ar.x1 + 1) * T - camX, pw = x1 - x0;
    const ay = (ar.y0 - 1) * T - camY + 6, ah = 38, cx = (x0 + x1) * 0.5;
    if (x1 < -40 || x0 > (viewW || 448) + 40) return;
    fr(ctx, "rgba(22,42,46,0.26)", x0 + 62, ay + ah + 14, pw - 124, 12);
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
    // Touches de mousse en crête & blasons latéraux
    for (let bx = x0 + 6, i = 0; bx < x1 - 18; bx += 28, i++) {
      if (Math.abs(bx + 10 - cx) < 28) continue;
      sprClean(ctx, (i & 1) ? "r7.em_bush_0" : "r7.em_bush_1", bx, ay - 9, 20, 14);
    }
    sprClean(ctx, "r7.crest_w_1", x0 + 36, ay + 8, 18, 18);
    sprClean(ctx, "r7.crest_w_1", x1 - 54, ay + 8, 18, 18);
    // Liserés laiton de finition
    fr(ctx, P.brLt, x0, ay, pw, 2);
    fr(ctx, P.brHi, x0, ay, pw, 1);
    fr(ctx, P.br, x0, ay + ah - 3, pw, 2);
    fr(ctx, P.ivorySh, x0, ay + ah - 1, pw, 2);
    // Médaillon central (rappel mécanique sur l'arche Nord vers le Puits des Rouages)
    const p = osc(t, 2.0, ar.style === "south" ? 1.2 : 0);
    if (ar.style === "north" && RS.drawBrassGear) {
      RS.drawBrassGear(ctx, cx, ay + 18, 20, (t || 0) * 0.25, 0.85, p);
    }
    if (!sprClean(ctx, "r7.crest_w_0", cx - 18, ay + 1, 36, 36)) {
      el(ctx, P.brDk, cx, ay + 16, 16, 16);
      el(ctx, P.brLt, cx, ay + 16, 13, 13);
    }
    sprClean(ctx, "r7.sol_rose_win", cx - 10, ay + 8, 20, 20);
    drawGlow(ctx, cx, ay + 16, 40 + p * 6, "66,198,217", 0.16 + 0.06 * p);
    // 4 guirlandes de lierre émeraude pendantes
    [x0 + 16, x0 + 48, x1 - 60, x1 - 28].forEach((vx, i) => {
      sprClean(ctx, i & 1 ? "r7.em_vine_d" : "r7.em_vine_l", vx - 5, ay + ah - 6, 20, 24);
    });
  }

  /* === 11. AMBIANCE : ARCHES, VOILE DOUX, 4 OCULI, HALOS & SPORES === */
  function drawAtmosphere(rc, th) {
    if (!rc || !rc.ctx) return;
    const ctx = rc.ctx, s = rc.session, lm = s && s.landmarks;
    const w = rc.viewW || rc.VIEW_W || 448, h = rc.viewH || rc.VIEW_H || 352;
    const cx = rc.camX || 0, cy = rc.camY || 0, t = rc.t || 0;
    const p = osc(t, 2.0, 0.3);
    ctx.save();
    // 1. Arches voûtées surplombantes
    if (lm && lm.cryptArches) {
      for (let i = 0; i < lm.cryptArches.length; i++) {
        drawCryptVaultArch(ctx, lm.cryptArches[i], cx, cy, t, w);
      }
    }
    // 2. Voile d'ambiance souterraine très doux (garde une excellente lisibilité mobile)
    fr(ctx, "rgba(12,48,64,0.12)", 0, 0, w, h);
    // 3. 4 faisceaux de puits de lumière solaires (oculi)
    if (lm && lm.oculi) {
      for (let i = 0; i < lm.oculi.length; i++) {
        const oc = lm.oculi[i], ox = (oc.x + 0.5) * T - cx, oy = (oc.y + 0.5) * T - cy;
        const rad = (oc.r || 2.5) * T, po = osc(t, 1.5, i * 1.1);
        if (ox < -rad - 120 || ox > w + rad + 120 || oy < -rad - 240 || oy > h + rad + 80) continue;
        const bg = ctx.createLinearGradient(ox - 54, oy - 220, ox + 16, oy + rad * 0.4);
        bg.addColorStop(0, `rgba(255,244,196,${(0.18 + 0.05 * po).toFixed(2)})`);
        bg.addColorStop(0.55, `rgba(168,240,247,${(0.08 + 0.03 * po).toFixed(2)})`);
        bg.addColorStop(1, "rgba(255,244,196,0)");
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.moveTo(ox - rad * 0.55 - 50, oy - 220);
        ctx.lineTo(ox + rad * 0.35 - 50, oy - 220);
        ctx.lineTo(ox + rad * 0.72, oy + rad * 0.35);
        ctx.lineTo(ox - rad * 0.72, oy + rad * 0.35);
        ctx.closePath(); ctx.fill();
        drawGlow(ctx, ox, oy, rad * 0.85, "255,236,168", 0.14 + 0.05 * po);
        drawGlow(ctx, ox, oy, rad * 0.52, "168,240,247", 0.10 + 0.04 * po);
      }
    }
    // 4. Halos chaleureux des braseros, lanternes & points clés
    const idx = getLmIndex(s), L = idx ? idx.lights : [];
    for (let i = 0; i < L.length; i++) {
      const l = L[i], lx = l.x * T + 16 - cx, ly = l.y * T + 12 - cy;
      if (lx < -80 || lx > w + 80 || ly < -80 || ly > h + 80) continue;
      const pl = osc(t, 3.0, l.x * 0.7 + l.y * 0.5);
      drawGlow(ctx, lx, ly, 40 + pl * 6, "255,216,120", 0.18 + 0.06 * pl);
    }
    if (lm && lm.reliquaryChapel) {
      const b = lm.reliquaryChapel;
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y0 + 1.2) * T - cy, 74 + p * 6, "66,198,217", 0.14 + 0.05 * p);
    }
    if (lm && lm.sluiceChamber) {
      const b = lm.sluiceChamber;
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y0 + 1.2) * T - cy, 74 + p * 6, "168,240,247", 0.14 + 0.05 * p);
    }
    if (lm && lm.rotundaSeal) {
      drawGlow(ctx, (lm.rotundaSeal.x + 0.5) * T - cx, (lm.rotundaSeal.y + 0.5) * T - cy, 80 + p * 7, "66,198,217", 0.10 + 0.05 * p);
    }
    if (lm && lm.cryptSpouts) {
      for (let i = 0; i < lm.cryptSpouts.length; i++) {
        const sp = lm.cryptSpouts[i];
        drawGlow(ctx, (sp.x + 0.5) * T - cx, (sp.y + 0.7) * T - cy, 36 + p * 4, "168,240,247", 0.11 + 0.04 * p);
      }
    }
    if (lm && lm.cryptEntries) {
      for (let i = 0; i < lm.cryptEntries.length; i++) {
        const ce = lm.cryptEntries[i];
        const rgb = ce.dir === "E" ? P.sunRgb : "66,198,217";
        drawGlow(ctx, (ce.x + 0.5) * T - cx, (ce.y + 0.5) * T - cy, 62 + p * 6, rgb, ce.dir === "E" ? 0.18 + 0.06 * p : 0.13 + 0.04 * p);
      }
    }
    // 5. 18 particules dérivantes (poussières d'or & spores turquoise/émeraude)
    for (let i = 0; i < 18; i++) {
      const sd = (i * 2654435761) >>> 0, tw = osc(t, 1.5 + (i % 4) * 0.35, sd & 63);
      if (tw < 0.24) continue;
      const x = (((sd % w) + t * (6 + (i % 3) * 2) + Math.sin(t * 1.2 + i) * 5 - cx * 0.28) % w + w) % w;
      const y = ((((sd >>> 10) % h) + t * (i % 3 === 0 ? 4 : -4) - cy * 0.28) % h + h) % h;
      if (i % 3 === 0) ctx.fillStyle = `rgba(255,238,168,${Math.min(0.76, (tw - 0.2) * 0.85).toFixed(2)})`;
      else if (i % 3 === 1) ctx.fillStyle = `rgba(168,240,247,${Math.min(0.68, (tw - 0.2) * 0.80).toFixed(2)})`;
      else ctx.fillStyle = `rgba(140,227,168,${Math.min(0.64, (tw - 0.2) * 0.78).toFixed(2)})`;
      ctx.fillRect(Math.round(x), Math.round(y), i % 3 === 0 ? 2 : 3, 2);
    }
    ctx.restore();
    void th;
  }

  RS.registerZone("ruines_cryptes", {
    drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere, replaceAtmosphere: true
  });

  WE.RUINES_CRYPTES = {
    VERSION: "V8.0-v80x",
    drawCryptSpoutsInTile, drawRotundaSealInTile, drawSarcophagus,
    getReliquaryChapelCanvas, getSluiceChamberCanvas, drawCryptVaultArch,
    drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere
  };
})();
