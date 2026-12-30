/* BIOME 7 — RUINES OUBLIÉES : Z8 ANTICHAMBRE DU SOUVERAIN (v80z — Vraies Tuiles 6/7)
   2 Tours Souveraines du Portail & 2 Chapelles-Reliquaires en 100 % vraies tuiles r7.*,
   Grand Portail du Souverain à couronne solaire tournante, Arche d'Honneur de la Nef,
   Sceau Solaire du Souverain (7×7), 4 Gardiens Souverains, 6 obélisques, 8 déversoirs turquoise. */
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

  /* === 1. DÉVERSOIRS TURQUOISE DES DOUVES SACRÉES (VRAIES TUILES) === */
  function drawMoatSpoutsInTile(ctx, sx, sy, r, c, t, spouts) {
    if (!spouts || !spouts.length) return;
    for (let i = 0; i < spouts.length; i++) {
      const sp = spouts[i];
      if (sp.x !== c || sp.y !== r) continue;
      const p = osc(t, 3.2, i * 0.95);
      const flow = ((t || 0) * 32 + i * 7) % 16;
      ctx.save(); ctx.beginPath(); ctx.rect(sx + 4, sy, 24, 11); ctx.clip();
      if (!sprClean(ctx, "r7.cgrate_w_1", sx + 3, sy - 2, 26, 14)) {
        fr(ctx, P.ivorySh, sx + 6, sy, 20, 9);
        fr(ctx, P.brLt, sx + 8, sy, 16, 6);
      }
      sprClean(ctx, "r7.crest_w_1", sx + 10, sy - 1, 12, 10);
      ctx.restore();
      const wk = watKey(t);
      ctx.save(); ctx.beginPath(); ctx.rect(sx + 10, sy + 5, 12, 19); ctx.clip();
      if (!spr(ctx, wk, sx, sy + 5 + flow - 16, T, T)) fr(ctx, P.wat, sx + 10, sy + 5, 12, 19);
      spr(ctx, wk, sx, sy + 5 + flow, T, T);
      fr(ctx, "rgba(168,240,247,0.52)", sx + 12, sy + 5, 8, 19);
      fr(ctx, "rgba(255,255,255,0.88)", sx + 14, sy + 5 + flow * 0.82, 4, 5);
      ctx.restore();
      el(ctx, `rgba(224,252,255,${(0.65 + 0.25 * p).toFixed(2)})`, sx + 16, sy + 24, 9 + p * 2, 4 + p);
      el(ctx, "#ffffff", sx + 16, sy + 23, 4.5, 2.2);
      ctx.strokeStyle = `rgba(168,240,247,${(0.32 + 0.24 * p).toFixed(2)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(sx + 16, sy + 24, 12 + p * 3.2, 5.4 + p * 1.2, 0, 0, 6.2832); ctx.stroke();
    }
  }

  /* === 2. SOL : DOUVES TURQUOISE SACRÉES & OMBRES SOUS PONTS === */
  function drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, th) {
    if (tile !== T_HAZARD) return false;
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    RS.drawSolarWater(ctx, sx, sy, r, c, t, nb, th, s);
    fr(ctx, "rgba(10,72,88,0.16)", sx, sy, T, T);
    const h = tileHash(r, c, 811);
    if ((r + c) % 2 === 0) {
      const drift = ((t || 0) * 14 + (h % 20)) % 32;
      const ly = sy + 6 + (h % 16);
      fr(ctx, "rgba(168,240,247,0.30)", sx + drift, ly, Math.min(10, T - drift), 1.5);
      if (h % 3 === 0) fr(ctx, "rgba(255,242,184,0.28)", sx + ((drift + 12) % 27), ly - 2, 4, 1);
    }
    if (s && getCell(s, r - 1, c) === T_BRIDGE) {
      fr(ctx, "rgba(8,38,52,0.44)", sx, sy, T, 8);
      fr(ctx, "rgba(15,109,130,0.24)", sx, sy + 8, T, 4);
    }
    if (s && getCell(s, r, c - 1) === T_BRIDGE) {
      fr(ctx, "rgba(8,38,52,0.36)", sx, sy, 6, T);
      fr(ctx, "rgba(15,109,130,0.18)", sx + 6, sy, 4, T);
    }
    if (s && getCell(s, r, c + 1) === T_BRIDGE) {
      fr(ctx, "rgba(8,38,52,0.24)", sx + T - 5, sy, 5, T);
    }
    if (lm && lm.moatSpouts) drawMoatSpoutsInTile(ctx, sx, sy, r, c, t, lm.moatSpouts);
    return true;
  }

  /* === 3. SCEAU SOLAIRE DU SOUVERAIN (7×7, VRAIES TUILES) === */
  function drawSovereignSealInTile(ctx, sx, sy, r, c, t, seal) {
    const rPx = (seal.r || 3.35) * T;
    if (Math.hypot(c - seal.x, r - seal.y) * T > rPx + T) return;
    const cx = sx + (seal.x - c) * T + 16, cy = sy + (seal.y - r) * T + 16;
    const p = osc(t, 1.8, 0.35), rf = Math.floor((t || 0) * 4) & 3;
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    // Grand disque sculpté r7.sol_dais_lg clippé
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rPx, 0, 6.2832); ctx.clip();
    if (!sprClean(ctx, "r7.sol_dais_lg", cx - rPx, cy - rPx, rPx * 2, rPx * 2)) el(ctx, P.ivoryHi, cx, cy, rPx, rPx);
    fr(ctx, "rgba(255,244,212,0.16)", cx - rPx, cy - rPx, rPx * 2, rPx * 2);
    ctx.restore();
    // Double cerclage bronze & laiton
    ctx.strokeStyle = P.brDk; ctx.lineWidth = 4.4;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 4, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 4, 0, 6.2832); ctx.stroke();
    // Anneau d'eau turquoise sacré animé en vraie tuile
    ctx.strokeStyle = P.watDeep; ctx.lineWidth = 9.0;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.78, 0, 6.2832); ctx.stroke();
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.78 + 2.8, 0, 6.2832);
    ctx.arc(cx, cy, rPx * 0.78 - 2.8, 0, 6.2832, true);
    ctx.clip();
    const wk = watKey(t), off = ((t || 0) * 16) % T;
    spr(ctx, wk, sx, sy + off - T, T, T);
    spr(ctx, wk, sx, sy + off, T, T);
    ctx.restore();
    ctx.strokeStyle = `rgba(66,198,217,${(0.50 + 0.25 * p).toFixed(2)})`; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.78, 0, 6.2832); ctx.stroke();
    // 4 blasons cardinaux & 4 rosaces diagonales en vraies tuiles
    const card = [[0, -1, "r7.crest_w_0"], [1, 0, "r7.crest_w_1"], [0, 1, "r7.crest_w_2"], [-1, 0, "r7.crest_w_3"]];
    for (let i = 0; i < 4; i++) {
      sprClean(ctx, card[i][2], cx + card[i][0] * rPx * 0.78 - 11, cy + card[i][1] * rPx * 0.78 - 11, 22, 22);
    }
    const diag = [[1, -1], [1, 1], [-1, 1], [-1, -1]];
    for (let i = 0; i < 4; i++) {
      const dx = cx + diag[i][0] * rPx * 0.68 * 0.707, dy = cy + diag[i][1] * rPx * 0.68 * 0.707;
      sprClean(ctx, "r7.sol_win_r1", dx - 8, dy - 8, 16, 16);
    }
    // Bague externe d'astrolabe (horaire) + cabochons émeraude/turquoise
    ctx.save(); ctx.translate(cx, cy); ctx.rotate((t || 0) * 0.18);
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 2.2;
    ctx.setLineDash([8, 5]);
    ctx.beginPath(); ctx.arc(0, 0, rPx * 0.56, 0, 6.2832); ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.2832, px = Math.cos(a) * rPx * 0.56, py = Math.sin(a) * rPx * 0.56;
      el(ctx, P.brDk, px, py, 3.8, 3.8);
      el(ctx, (i & 1) ? P.emLt : P.watHi, px, py, 2.0, 2.0);
    }
    ctx.restore();
    // Bague interne contra-rotative (anti-horaire) + cabochons or
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-(t || 0) * 0.26);
    ctx.strokeStyle = P.brHi; ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.arc(0, 0, rPx * 0.40, 0, 6.2832); ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 6.2832;
      el(ctx, P.brDk, Math.cos(a) * rPx * 0.40, Math.sin(a) * rPx * 0.40, 2.6, 2.6);
      el(ctx, P.brHi, Math.cos(a) * rPx * 0.40, Math.sin(a) * rPx * 0.40, 1.3, 1.3);
    }
    ctx.restore();
    // Médaillon central clippé r7.sol_dais_sm + rune animée r7.rune_tri_lit_*
    const cr = rPx * 0.30;
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, cr, 0, 6.2832); ctx.clip();
    if (!sprClean(ctx, "r7.sol_dais_sm", cx - cr, cy - cr, cr * 2, cr * 2)) el(ctx, P.ivory, cx, cy, cr, cr);
    fr(ctx, "rgba(255,244,208,0.18)", cx - cr, cy - cr, cr * 2, cr * 2);
    ctx.restore();
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(cx, cy, cr, 0, 6.2832); ctx.stroke();
    if (!sprClean(ctx, "r7.rune_tri_lit_" + rf, cx - 15, cy - 15, 30, 30)) {
      sprClean(ctx, "r7.sol_rose_win", cx - 10, cy - 10, 20, 20);
    }
    drawGlow(ctx, cx, cy, rPx * 0.56, P.sunRgb, 0.16 + 0.06 * p);
    drawGlow(ctx, cx, cy, rPx * 0.38, "66,198,217", 0.12 + 0.05 * p);
    ctx.restore();
  }

  /* === 4. GARDIENS SOUVERAINS & OBÉLISQUES SOLAIRES (VRAIES TUILES) === */
  function drawSovereignGuard(ctx, sx, sy, r, c, t, side) {
    const p = osc(t, 2.4, c * 0.7 + r * 0.5);
    const cx = sx + 16;
    drawShadow(ctx, cx, sy + 28, 14, 6.2, 0.32);
    if (!sprClean(ctx, "r7.ped_l_0", sx + 3, sy + 14, 26, 16)) {
      fr(ctx, P.ivorySh, sx + 3, sy + 23, 26, 6);
      fr(ctx, P.ivoryHi, sx + 4, sy + 17, 24, 6);
    }
    ctx.save();
    if (side === "R") {
      ctx.translate(cx, 0); ctx.scale(-1, 1);
      if (!sprClean(ctx, "r7.sol_statue_x", -16, sy - 20, 32, 48)) {
        fr(ctx, P.ivoryDk, -7, sy - 10, 14, 28);
        fr(ctx, P.brLt, -6, sy - 16, 12, 8);
      }
    } else if (!sprClean(ctx, "r7.sol_statue_x", sx, sy - 20, 32, 48)) {
      fr(ctx, P.ivoryDk, sx + 9, sy - 10, 14, 28);
      fr(ctx, P.brLt, sx + 10, sy - 16, 12, 8);
    }
    ctx.restore();
    el(ctx, `rgba(66,198,217,${(0.72 + 0.28 * p).toFixed(2)})`, cx, sy + 2, 2.8, 2.8);
    el(ctx, "#e8fcff", cx, sy + 2, 1.3, 1.3);
    drawGlow(ctx, cx, sy + 2, 20 + p * 4, "66,198,217", 0.16 + 0.08 * p);
    drawGlow(ctx, cx, sy - 12, 14 + p * 3, P.sunRgb, 0.14 + 0.06 * p);
  }

  function drawSovereignObelisk(ctx, sx, sy, r, c, t) {
    const p = osc(t, 2.7, c * 0.7 + r * 0.5);
    const fl = Math.sin((t || 0) * 3.0 + c + r) * 1.4;
    drawShadow(ctx, sx + 16, sy + 28, 11, 4.8, 0.30);
    if (!sprClean(ctx, "r7.pil_w_1", sx + 4, sy + 14, 24, 16)) {
      fr(ctx, P.ivorySh, sx + 6, sy + 22, 20, 7);
      fr(ctx, P.ivoryHi, sx + 7, sy + 17, 18, 5);
    }
    if (!sprClean(ctx, "r7.pil_w_5", sx + 6, sy - 14, 20, 38)) {
      fr(ctx, P.ivory, sx + 11, sy - 6, 10, 24);
      fr(ctx, P.brLt, sx + 11, sy + 6, 10, 2);
    }
    if (!sprClean(ctx, "r7.rd_orb_b", sx + 9, sy - 22, 14, 18)) {
      el(ctx, P.watHi, sx + 16, sy - 12, 4, 5);
    }
    el(ctx, `rgba(255,232,148,${(0.72 + 0.28 * p).toFixed(2)})`, sx + 16, sy - 19 + fl, 2.8 + p * 0.6, 2.8 + p * 0.6);
    el(ctx, "#fffbe6", sx + 16, sy - 19 + fl, 1.3, 1.3);
    drawGlow(ctx, sx + 16, sy - 14, 24 + p * 5, P.sunRgb, 0.20 + 0.08 * p);
  }

  function drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th) {
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    let handled = false;
    if (lm) {
      if (lm.sovereignSeal && isPathTile(tile)) drawSovereignSealInTile(ctx, sx, sy, r, c, t, lm.sovereignSeal);
      if (lm.sovereignGuards) {
        for (let i = 0; i < lm.sovereignGuards.length; i++) {
          const gd = lm.sovereignGuards[i];
          if (gd && gd.x === c && gd.y === r) { drawSovereignGuard(ctx, sx, sy, r, c, t, gd.side); handled = true; }
        }
      }
      if (lm.sovereignObelisks) {
        for (let i = 0; i < lm.sovereignObelisks.length; i++) {
          const ob = lm.sovereignObelisks[i];
          if (ob && ob.x === c && ob.y === r) { drawSovereignObelisk(ctx, sx, sy, r, c, t); handled = true; }
        }
      }
    }
    void th;
    return handled;
  }

  /* === 5. TOURS SOUVERAINES & CHAPELLES-RELIQUAIRES (VRAIES TUILES) === */
  function drawTintedTower(o, key, x, y, tw, th, tint) {
    const tc = document.createElement("canvas"); tc.width = tw; tc.height = th;
    const to = tc.getContext("2d");
    if (to) {
      to.imageSmoothingEnabled = false;
      sprClean(to, key, 0, 0, tw, th);
      if (tint) {
        to.globalCompositeOperation = "source-atop";
        to.fillStyle = tint;
        to.fillRect(0, 0, tw, Math.floor(th * 0.52));
        to.globalCompositeOperation = "source-over";
      }
      o.drawImage(tc, x, y);
    } else {
      sprClean(o, key, x, y, tw, th);
    }
  }

  const _towerCache = Object.create(null);
  function getSovereignTowerCanvas(b, side) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const rdy = (ready("r7.w_wall_f0") && ready("r7.w_wall_b0") && ready("r7.w_ramp_t") && ready("r7.w_tower_full") &&
      ready("r7.w_cpillar_v") && ready("r7.w_cgate_c") && ready("r7.sol_pav_red_sm") && ready("r7.sol_pav_blue_sm") &&
      ready("r7.sol_bal_t") && ready("r7.sol_win_2") && ready("r7.sol_win_t0") && ready("r7.sol_win_r1") &&
      ready("r7.sol_rose_win") && ready("r7.em_vine_l")) ? 1 : 0;
    const sig = `st_vt_${side}_${b.x0},${b.y0},${b.x1},${b.y1},${rdy}`;
    if (_towerCache[side] && _towerCache[side].sig === sig) return _towerCache[side].canvas;
    if (!rdy) return null;

    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5), fTop = 62;
    const isWest = side === "west";

    for (let ty = 52; ty < h; ty += 32) {
      for (let tx = 0; tx < w; tx += 32) {
        const ki = ((tx / 32 | 0) + (ty / 32 | 0)) % 3;
        spr(o, ty < 84 ? "r7.w_wall_b" + ki : "r7.w_wall_f" + ki, tx, ty, 32, 32);
      }
    }
    fr(o, "rgba(255,246,220,0.18)", 0, 52, w, h - 52);

    for (let tx = 0; tx < w; tx += 32) {
      const k = tx === 0 ? "r7.w_ramp_tl" : tx + 32 >= w ? "r7.w_ramp_tr" : "r7.w_ramp_t";
      spr(o, k, tx, 18, 32, 32);
      sprClean(o, "r7.sol_bal_t", tx, 6, 32, 16);
    }
    sprClean(o, isWest ? "r7.sol_pav_blue_sm" : "r7.sol_pav_red_sm", 4, 14, w - 8, 56);
    sprClean(o, "r7.em_bush_0", 8, 30, 18, 16);
    sprClean(o, "r7.em_bush_1", w - 26, 32, 18, 16);

    // Tourelle-coupole centrale (glacis émeraude-or Ouest ou turquoise-or Est)
    drawTintedTower(o, "r7.w_tower_full", cx - 32, 0, 64, 72,
      isWest ? "rgba(56,184,148,0.34)" : "rgba(42,190,210,0.34)");
    sprClean(o, "r7.sol_win_r1", cx - 10, 20, 20, 20);
    sprClean(o, "r7.crest_w_4", cx - 9, 2, 18, 18);

    // Façade : 4 colonnes, 2 vitraux, portail & blason
    [2, 34, w - 50, w - 18].forEach(px => sprClean(o, "r7.w_cpillar_v", px, fTop, 16, h - fTop));
    sprClean(o, isWest ? "r7.sol_win_2" : "r7.sol_win_t0", 17, fTop + 12, 16, 30);
    sprClean(o, isWest ? "r7.sol_win_t0" : "r7.sol_win_2", w - 33, fTop + 12, 16, 30);
    sprClean(o, "r7.w_cgate_c", cx - 21, h - 52, 42, 52);
    sprClean(o, "r7.crest_w_0", cx - 11, h - 65, 22, 22);
    sprClean(o, "r7.sol_rose_win", cx - 7, h - 61, 14, 14);

    sprClean(o, "r7.em_vine_l", 10, 54, 18, 22);
    sprClean(o, "r7.em_vine_d", w - 28, 54, 18, 22);
    fr(o, P.brLt, 0, h - 3, w, 1);
    fr(o, P.ivorySh, 0, h - 2, w, 2);
    _towerCache[side] = { sig, canvas: cv };
    return cv;
  }

  const _relCache = Object.create(null);
  function getReliquaryCanvas(b, side) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const rdy = (ready("r7.w_wall_f0") && ready("r7.w_wall_b0") && ready("r7.w_tower_rim") && ready("r7.w_cpillar_v") &&
      ready("r7.sol_pav_red_sm") && ready("r7.sol_pav_blue_sm") && ready("r7.sol_bal_t") && ready("r7.darch_w") &&
      ready("r7.sol_win_2") && ready("r7.sol_win_3") && ready("r7.sol_rose_win") && ready("r7.em_vine_l")) ? 1 : 0;
    const sig = `rel_vt_${side}_${b.x0},${b.y0},${b.x1},${b.y1},${rdy}`;
    if (_relCache[side] && _relCache[side].sig === sig) return _relCache[side].canvas;
    if (!rdy) return null;

    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5), isWest = side === "west";

    // Maçonnerie basse calcaire ivoire
    for (let ty = 40; ty < h; ty += 32) {
      for (let tx = 0; tx < w; tx += 32) {
        const ki = ((tx / 32 | 0) + (ty / 32 | 0)) % 3;
        spr(o, ty < 68 ? "r7.w_wall_b" + ki : "r7.w_wall_f" + ki, tx, ty, 32, 32);
      }
    }
    fr(o, "rgba(255,246,220,0.18)", 0, 40, w, h - 40);

    // Toiture pavillon + balustrade + lanterneau central
    sprClean(o, isWest ? "r7.sol_pav_blue_sm" : "r7.sol_pav_red_sm", 2, 8, w - 4, 46);
    for (let tx = 0; tx < w; tx += 32) sprClean(o, "r7.sol_bal_t", tx, 36, 32, 14);
    drawTintedTower(o, "r7.w_tower_rim", cx - 19, 0, 38, 36,
      isWest ? "rgba(42,190,210,0.38)" : "rgba(232,196,88,0.38)");
    sprClean(o, "r7.sol_rose_win", cx - 7, 10, 14, 14);

    // Façade : 4 colonnes, baie centrale en arche + vitrail + blason
    [2, 26, w - 42, w - 18].forEach(px => sprClean(o, "r7.w_cpillar_v", px, 44, 16, h - 44));
    sprClean(o, "r7.darch_w", cx - 19, 46, 38, 46);
    sprClean(o, isWest ? "r7.sol_win_2" : "r7.sol_win_3", cx - 11, 52, 22, 36);
    sprClean(o, isWest ? "r7.crest_w_1" : "r7.crest_w_2", cx - 9, 36, 18, 18);

    sprClean(o, "r7.em_vine_l", 12, 46, 18, 22);
    sprClean(o, "r7.em_vine_d", w - 30, 46, 18, 22);
    fr(o, P.brLt, 0, h - 3, w, 1);
    fr(o, P.ivorySh, 0, h - 2, w, 2);
    _relCache[side] = { sig, canvas: cv };
    return cv;
  }

  /* === 6. MONTANTS DU PORTAIL & PILIERS DE L'ARCHE D'HONNEUR (VRAIES TUILES) === */
  function findNavePier(s, r, c) {
    const ar = s && s.landmarks && s.landmarks.sovereignArches;
    if (!ar) return null;
    for (let i = 0; i < ar.length; i++) {
      if (ar[i].leftPier && inBox(ar[i].leftPier, c, r, 0)) return { side: "L", box: ar[i].leftPier };
      if (ar[i].rightPier && inBox(ar[i].rightPier, c, r, 0)) return { side: "R", box: ar[i].rightPier };
    }
    return null;
  }

  function findGateJamb(s, r, c) {
    const jb = s && s.landmarks && s.landmarks.sovereignGateJambs;
    if (!jb) return null;
    for (let i = 0; i < jb.length; i++) {
      if (inBox(jb[i], c, r, 0)) return jb[i];
    }
    return null;
  }

  function drawArchPierTile(ctx, sx, sy, r, c, pr, t) {
    const b = pr.box, isBot = r === b.y1, isTop = r === b.y0, isOut = pr.side === "L" ? c === b.x0 : c === b.x1;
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
        const p = osc(t, 2.3, pr.side === "L" ? 0 : 1.5);
        sprClean(ctx, "r7.crest_w_2", sx + 6, sy + 2, 20, 20);
        drawGlow(ctx, sx + 16, sy + 12, 18 + p * 3, P.sunRgb, 0.22 + 0.08 * p);
      }
    }
    return true;
  }

  function drawGateJambTile(ctx, sx, sy, r, c, jb, t) {
    const isBot = r === jb.y1, isL = jb.side === "L";
    fr(ctx, P.ivorySh, sx, sy, T, T);
    if (!spr(ctx, isBot ? "r7.w_wall_f0" : "r7.w_wall_b0", sx, sy, T, T)) fr(ctx, P.ivory, sx, sy, T, T);
    fr(ctx, "rgba(255,246,222,0.18)", sx, sy, T, T);
    sprClean(ctx, "r7.w_cpillar_v", isL ? sx + 4 : sx + 8, sy, 20, T);
    fr(ctx, P.brLt, isL ? sx + T - 4 : sx, sy, 4, T);
    fr(ctx, P.brHi, isL ? sx + T - 2 : sx + 1, sy, 1, T);
    if (isBot) {
      const p = osc(t, 2.0, isL ? 0 : 1.4);
      sprClean(ctx, "r7.crest_w_3", sx + 6, sy + 3, 20, 20);
      sprClean(ctx, "r7.orb_b", sx + 9, sy + 6, 14, 14);
      fr(ctx, P.br, sx, sy + T - 5, T, 2);
      fr(ctx, P.ivorySh, sx, sy + T - 3, T, 3);
      drawGlow(ctx, sx + 16, sy + 13, 18 + p * 3, "66,198,217", 0.22 + 0.08 * p);
    }
    return true;
  }

  function drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) {
    const lm = s && s.landmarks;
    if (!lm) return false;
    // CRITIQUE : ne jamais masquer l'ouverture Nord du Grand Portail (r=0, c=17..19)
    if (r === 0 && c >= 17 && c <= 19) return false;
    const towers = [
      { b: lm.westSovereignTower, side: "west", ban: "r7.rc_banner_g_2" },
      { b: lm.eastSovereignTower, side: "east", ban: "r7.rc_banner_r_2" }
    ];
    for (let i = 0; i < towers.length; i++) {
      const it = towers[i];
      if (it.b && inBox(it.b, c, r, 0)) {
        const b = it.b, cv = getSovereignTowerCanvas(b, it.side);
        if (cv) {
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(cv, (c - b.x0) * T, (r - b.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
        } else {
          spr(ctx, "r7.w_wall_f" + ((r + c) % 3), sx, sy, T, T);
          fr(ctx, "rgba(255,244,218,0.18)", sx, sy, T, T);
        }
        if (r === b.y1 - 1 && (c === b.x0 || c === b.x1)) {
          const sw = Math.round(Math.sin((t || 0) * 2.3 + c * 0.8 + i) * 1.0);
          sprClean(ctx, it.ban, sx + 6 + sw, sy + 4, 20, 28);
        }
        if (r === b.y0 && (c === b.x0 + 1 || c === b.x0 + 2)) {
          const p = osc(t, 4.0, i * 1.4 + c * 0.5), fx = c === b.x0 + 1 ? sx + 32 : sx;
          el(ctx, `rgba(255,232,148,${(0.48 + 0.30 * p).toFixed(2)})`, fx, sy + 4, 6 + p * 1.5, 6 + p * 1.5);
          el(ctx, "#fffbe6", fx, sy + 4, 2.6, 2.6);
        }
        return true;
      }
    }
    const rels = [
      { b: lm.westReliquary, side: "west" },
      { b: lm.eastReliquary, side: "east" }
    ];
    for (let i = 0; i < rels.length; i++) {
      const it = rels[i];
      if (it.b && inBox(it.b, c, r, 0)) {
        const b = it.b, cv = getReliquaryCanvas(b, it.side);
        if (cv) {
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(cv, (c - b.x0) * T, (r - b.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
        } else {
          spr(ctx, "r7.w_wall_f" + ((r + c) % 3), sx, sy, T, T);
          fr(ctx, "rgba(255,244,218,0.18)", sx, sy, T, T);
        }
        if (r === b.y0 && (c === b.x0 + 1 || c === b.x0 + 2)) {
          const p = osc(t, 3.2, i * 1.9), fx = c === b.x0 + 1 ? sx + 32 : sx;
          el(ctx, it.side === "west"
            ? `rgba(168,240,247,${(0.42 + 0.28 * p).toFixed(2)})`
            : `rgba(255,236,152,${(0.44 + 0.28 * p).toFixed(2)})`, fx, sy + 12, 6 + p * 1.4, 4.5 + p);
        }
        return true;
      }
    }
    const jb = findGateJamb(s, r, c);
    if (jb) return drawGateJambTile(ctx, sx, sy, r, c, jb, t);
    const pr = findNavePier(s, r, c);
    if (pr) return drawArchPierTile(ctx, sx, sy, r, c, pr, t);
    void nW; void sW; void wW; void eW; void th;
    return false;
  }

  /* === 7. RELIEF : HALOS DORÉS DU PORTAIL DU BOSS & ESCALIERS === */
  function drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, ex) {
    if (tile === T_PASSAGE && ex && ex.psgInfo) {
      const t = (rc && rc.t) || 0, p = osc(t, 2.4, r * 0.5 + c * 0.6);
      if (ex.psgInfo.kind === "boss_gate") {
        drawGlow(ctx, sx + 16, sy + 16, 26 + p * 4, P.sunRgb, 0.24 + 0.08 * p);
        drawGlow(ctx, sx + 16, sy + 16, 16, "66,198,217", 0.14 + 0.05 * p);
      } else {
        drawGlow(ctx, sx + 16, sy + 16, 18, "66,198,217", 0.12 + 0.05 * p);
      }
    }
    void th;
    return false;
  }

  /* === 8. ARCHES SURPLOMBANTES : ARCHE D'HONNEUR & GRAND PORTAIL DU SOUVERAIN === */
  function drawSovereignArch(ctx, ar, camX, camY, t, viewW) {
    const x0 = ar.x0 * T - camX, x1 = (ar.x1 + 1) * T - camX, pw = x1 - x0;
    const isGate = ar.style === "sovereign_gate";
    const ay = (ar.y0 - 1) * T - camY + (isGate ? 6 : 4);
    const ah = isGate ? 42 : 36, cx = (x0 + x1) * 0.5;
    if (x1 < -40 || x0 > (viewW || 448) + 40) return;

    fr(ctx, "rgba(64,54,36,0.24)", x0 + 52, ay + ah + 14, pw - 104, 12);
    let drewAny = false;
    for (let tx = x0, i = 0; tx < x1; tx += T, i++) {
      const tw = Math.min(T, x1 - tx);
      ctx.save(); ctx.beginPath(); ctx.rect(tx, ay, tw, ah); ctx.clip();
      const topOk = spr(ctx, "r7.w_ramp_t", tx, ay - 2, T, 16);
      const midOk = spr(ctx, "r7.w_wall_f" + (i % 3), tx, ay + 10, T, ah - 8);
      if (topOk || midOk) drewAny = true;
      ctx.restore();
      sprClean(ctx, "r7.sol_bal_t", tx, ay - 10, tw, 14);
    }
    if (!drewAny) fr(ctx, P.ivory, x0, ay, pw, ah);
    else fr(ctx, "rgba(255,244,218,0.16)", x0, ay, pw, ah);
    for (let bx = x0 + 8, i = 0; bx < x1 - 18; bx += 30, i++) {
      if (Math.abs(bx + 10 - cx) < 32) continue;
      sprClean(ctx, (i & 1) ? "r7.em_bush_0" : "r7.em_bush_1", bx, ay - 8, 18, 14);
    }
    sprClean(ctx, "r7.crest_w_1", x0 + 30, ay + 8, 18, 18);
    sprClean(ctx, "r7.crest_w_1", x1 - 48, ay + 8, 18, 18);
    fr(ctx, P.brLt, x0, ay, pw, 2);
    fr(ctx, P.brHi, x0, ay, pw, 1);
    fr(ctx, P.br, x0, ay + ah - 3, pw, 2);
    fr(ctx, P.ivorySh, x0, ay + ah - 1, pw, 2);

    const p = osc(t, 1.9, isGate ? 0.5 : 0), cy = ay + (isGate ? 15 : 14);
    if (isGate) {
      // Couronne solaire à 16 rayons en rotation lente + anneau turquoise pulsant
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((t || 0) * 0.16);
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * 6.2832, maj = (i % 2 === 0);
        ctx.fillStyle = maj ? P.brHi : P.brLt;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * (maj ? 34 : 29), Math.sin(a) * (maj ? 34 : 29));
        ctx.lineTo(Math.cos(a + 0.15) * 19, Math.sin(a + 0.15) * 19);
        ctx.lineTo(Math.cos(a - 0.15) * 19, Math.sin(a - 0.15) * 19);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = `rgba(66,198,217,${(0.65 + 0.25 * p).toFixed(2)})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(cx, cy, 24.5, 0, 6.2832); ctx.stroke();
      if (!sprClean(ctx, "r7.crest_w_0", cx - 21, cy - 21, 42, 42)) el(ctx, P.brLt, cx, cy, 19, 19);
      sprClean(ctx, "r7.sol_win_r1", cx - 12, cy - 12, 24, 24);
      drawGlow(ctx, cx, cy, 64 + p * 8, P.sunRgb, 0.26 + 0.06 * p);
      drawGlow(ctx, cx, cy, 34 + p * 5, "66,198,217", 0.16 + 0.05 * p);
    } else {
      if (!sprClean(ctx, "r7.crest_w_0", cx - 18, cy - 18, 36, 36)) el(ctx, P.brLt, cx, cy, 16, 16);
      sprClean(ctx, "r7.sol_rose_win", cx - 10, cy - 10, 20, 20);
      drawGlow(ctx, cx, cy, 42 + p * 6, P.sunRgb, 0.18 + 0.06 * p);
    }

    [x0 + 10, x1 - 28].forEach((vx, i) => {
      sprClean(ctx, i & 1 ? "r7.em_vine_d" : "r7.em_vine_l", vx, ay + ah - 7, 20, 24);
    });
    const sw = Math.round(Math.sin((t || 0) * 2.4) * 1.0);
    sprClean(ctx, "r7.rc_banner_g_2", x0 + 32 + sw, ay + ah - 6, 18, 26);
    sprClean(ctx, "r7.rc_banner_r_2", x1 - 50 - sw, ay + ah - 6, 18, 26);
  }

  /* === 9. AMBIANCE : ARCHES, HALOS & POUSSIÈRES D'OR / ÉMERAUDE === */
  function drawAtmosphere(rc, th) {
    if (!rc || !rc.ctx) return;
    const ctx = rc.ctx, s = rc.session, lm = s && s.landmarks;
    const w = rc.viewW || rc.VIEW_W || 448, h = rc.viewH || rc.VIEW_H || 352;
    const cx = rc.camX || 0, cy = rc.camY || 0, t = rc.t || 0;
    const p = osc(t, 2.0, 0.3);
    if (lm && lm.sovereignArches) {
      for (let i = 0; i < lm.sovereignArches.length; i++) {
        drawSovereignArch(ctx, lm.sovereignArches[i], cx, cy, t, w);
      }
    }
    if (lm && lm.westSovereignTower) {
      const b = lm.westSovereignTower;
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y0 + 0.9) * T - cy, 88 + p * 8, "74,184,125", 0.16 + 0.05 * p);
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, b.y0 * T - cy, 48 + p * 5, P.sunRgb, 0.19 + 0.06 * p);
    }
    if (lm && lm.eastSovereignTower) {
      const b = lm.eastSovereignTower;
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y0 + 0.9) * T - cy, 88 + p * 8, "66,198,217", 0.16 + 0.05 * p);
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, b.y0 * T - cy, 48 + p * 5, P.sunRgb, 0.19 + 0.06 * p);
    }
    if (lm && lm.westReliquary) {
      const b = lm.westReliquary;
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y0 + 1.2) * T - cy, 62 + p * 6, "66,198,217", 0.16 + 0.05 * p);
    }
    if (lm && lm.eastReliquary) {
      const b = lm.eastReliquary;
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y0 + 1.2) * T - cy, 62 + p * 6, P.sunRgb, 0.16 + 0.05 * p);
    }
    if (lm && lm.sovereignSeal) {
      drawGlow(ctx, (lm.sovereignSeal.x + 0.5) * T - cx, (lm.sovereignSeal.y + 0.5) * T - cy, 88 + p * 8, P.sunRgb, 0.14 + 0.05 * p);
    }
    if (lm && lm.sovereignGuards) {
      for (let i = 0; i < lm.sovereignGuards.length; i++) {
        const gd = lm.sovereignGuards[i], pg = osc(t, 2.6, i * 0.9);
        drawGlow(ctx, (gd.x + 0.5) * T - cx, (gd.y + 0.2) * T - cy, 34 + pg * 4, "66,198,217", 0.11 + 0.04 * pg);
      }
    }
    if (lm && lm.sovereignObelisks) {
      for (let i = 0; i < lm.sovereignObelisks.length; i++) {
        const ob = lm.sovereignObelisks[i], po = osc(t, 2.9, i * 0.8);
        drawGlow(ctx, (ob.x + 0.5) * T - cx, (ob.y - 0.3) * T - cy, 38 + po * 5, P.sunRgb, 0.14 + 0.05 * po);
      }
    }
    if (lm && lm.moatSpouts) {
      for (let i = 0; i < lm.moatSpouts.length; i++) {
        const sp = lm.moatSpouts[i];
        drawGlow(ctx, (sp.x + 0.5) * T - cx, (sp.y + 0.7) * T - cy, 34 + p * 4, "168,240,247", 0.11 + 0.04 * p);
      }
    }
    for (let i = 0; i < 18; i++) {
      const sd = (i * 2654435761) >>> 0, tw = osc(t, 1.5 + (i % 4) * 0.35, sd & 63);
      if (tw < 0.24) continue;
      const x = (((sd % w) + t * (6 + (i % 3) * 2) + Math.sin(t * 1.2 + i) * 5 - cx * 0.30) % w + w) % w;
      const y = ((((sd >>> 10) % h) + t * (i % 3 === 0 ? 5 : -3) - cy * 0.30) % h + h) % h;
      ctx.fillStyle = (i % 3 === 0)
        ? `rgba(140,227,168,${Math.min(0.68, (tw - 0.2) * 0.82).toFixed(2)})`
        : `rgba(255,238,168,${Math.min(0.78, (tw - 0.2) * 0.86).toFixed(2)})`;
      ctx.fillRect(Math.round(x), Math.round(y), i % 3 === 0 ? 3 : 2, 2);
    }
    void th;
  }

  RS.registerZone("ruines_antichambre", { drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere });

  WE.RUINES_ANTICHAMBRE = {
    VERSION: "V8.0-v80z",
    drawMoatSpoutsInTile, drawSovereignSealInTile, drawSovereignGuard, drawSovereignObelisk,
    getSovereignTowerCanvas, getReliquaryCanvas, drawArchPierTile, drawGateJambTile, drawSovereignArch,
    drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere
  };
})();
