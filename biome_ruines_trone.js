/* BIOME 7 — RUINES OUBLIÉES : Z10 SALLE DU SOUVERAIN DÉCHU (v81a — Vraies Tuiles 7/7)
   Grand Trône Solaire du Souverain Déchu (160×128), 4 Tours Solaires d'angle (128×128) &
   Arche du Seuil Royal en 100 % vraies tuiles r7.*, Grand Sceau Astrolabe (r=4.2),
   autel solaire du Boss unifié, 4 Gardiens Solaires, 4 obélisques, 6 déversoirs turquoise. */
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
  const isBossAlive = (s, ex) => (ex && ex.bossAlive !== undefined) ? Boolean(ex.bossAlive) : !(s && s.bossEntity && s.bossEntity.defeated);
  const watKey = t => "r7.cwat_l_c_" + (Math.floor((t || 0) * 4) & 3);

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

  /* === 1. DÉVERSOIRS TURQUOISE DU BASSIN SACRÉ (VRAIES TUILES) === */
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

  /* === 2. SOL : BASSIN SACRÉ TURQUOISE & OMBRES SOUS PONT SACRÉ === */
  function drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, th) {
    if (tile !== T_HAZARD) return false;
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    RS.drawSolarWater(ctx, sx, sy, r, c, t, nb, th, s);
    fr(ctx, "rgba(10,72,88,0.16)", sx, sy, T, T);
    const h = tileHash(r, c, 1013);
    if ((r + c) % 2 === 0) {
      const drift = ((t || 0) * 14 + (h % 20)) % 32;
      const ly = sy + 6 + (h % 16);
      fr(ctx, "rgba(168,240,247,0.32)", sx + drift, ly, Math.min(10, T - drift), 1.5);
      if (h % 3 === 0) fr(ctx, "rgba(255,242,184,0.30)", sx + ((drift + 12) % 27), ly - 2, 4, 1);
    }
    if (s && getCell(s, r - 1, c) === T_BRIDGE) {
      fr(ctx, "rgba(8,38,52,0.44)", sx, sy, T, 8);
      fr(ctx, "rgba(15,109,130,0.24)", sx, sy + 8, T, 4);
    }
    if (s && getCell(s, r, c - 1) === T_BRIDGE) {
      fr(ctx, "rgba(8,38,52,0.34)", sx, sy, 6, T);
      fr(ctx, "rgba(15,109,130,0.18)", sx + 6, sy, 4, T);
    }
    if (s && getCell(s, r, c + 1) === T_BRIDGE) {
      fr(ctx, "rgba(8,38,52,0.24)", sx + T - 5, sy, 5, T);
    }
    if (lm && lm.moatSpouts) drawMoatSpoutsInTile(ctx, sx, sy, r, c, t, lm.moatSpouts);
    return true;
  }

  /* === 3. GRAND SCEAU ASTROLABE DU SOUVERAIN (r=4.2, VRAIES TUILES) === */
  function drawArenaSealInTile(ctx, sx, sy, r, c, t, seal, alive) {
    const rPx = (seal.r || 4.2) * T;
    if (Math.hypot(c - seal.x, r - seal.y) * T > rPx + T) return;
    const cx = sx + (seal.x - c) * T + 16, cy = sy + (seal.y - r) * T + 16;
    const p = osc(t, alive ? 2.0 : 1.1, 0.35);
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    // Grand disque sculpté r7.sol_dais_lg clippé + lavis lumineux ivoire
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rPx, 0, 6.2832); ctx.clip();
    if (!sprClean(ctx, "r7.sol_dais_lg", cx - rPx, cy - rPx, rPx * 2, rPx * 2)) el(ctx, P.ivoryHi, cx, cy, rPx, rPx);
    fr(ctx, "rgba(255,244,212,0.16)", cx - rPx, cy - rPx, rPx * 2, rPx * 2);
    ctx.restore();
    // Double cerclage bronze & or
    ctx.strokeStyle = P.ivoryDk; ctx.lineWidth = 5.0;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 2.5, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brDk; ctx.lineWidth = 4.6;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 8.5, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = alive ? P.brHi : P.brLt; ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 8.5, 0, 6.2832); ctx.stroke();
    // Anneau turquoise sacré animé en vraie tuile
    ctx.strokeStyle = P.watDeep; ctx.lineWidth = 10.0;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.80, 0, 6.2832); ctx.stroke();
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.80 + 3.2, 0, 6.2832);
    ctx.arc(cx, cy, rPx * 0.80 - 3.2, 0, 6.2832, true);
    ctx.clip();
    const wk = watKey(t), off = ((t || 0) * 16) % T;
    spr(ctx, wk, sx, sy + off - T, T, T);
    spr(ctx, wk, sx, sy + off, T, T);
    ctx.restore();
    ctx.strokeStyle = `rgba(66,198,217,${(alive ? 0.60 + 0.24 * p : 0.40 + 0.14 * p).toFixed(2)})`;
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.80, 0, 6.2832); ctx.stroke();
    // 4 blasons cardinaux & 4 rosaces diagonales en vraies tuiles
    const card = [[0, -1, "r7.crest_w_0"], [1, 0, "r7.crest_w_1"], [0, 1, "r7.crest_w_2"], [-1, 0, "r7.crest_w_3"]];
    for (let i = 0; i < 4; i++) {
      sprClean(ctx, card[i][2], cx + card[i][0] * rPx * 0.80 - 12, cy + card[i][1] * rPx * 0.80 - 12, 24, 24);
    }
    const diag = [[1, -1], [1, 1], [-1, 1], [-1, -1]];
    for (let i = 0; i < 4; i++) {
      const dx = cx + diag[i][0] * rPx * 0.70 * 0.707, dy = cy + diag[i][1] * rPx * 0.70 * 0.707;
      sprClean(ctx, "r7.sol_win_r1", dx - 9, dy - 9, 18, 18);
    }
    // Bague externe d'astrolabe (horaire) + 8 cabochons émeraude/turquoise
    ctx.save(); ctx.translate(cx, cy); ctx.rotate((t || 0) * (alive ? 0.22 : 0.06));
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 2.4;
    ctx.setLineDash([9, 5]);
    ctx.beginPath(); ctx.arc(0, 0, rPx * 0.60, 0, 6.2832); ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.2832, px = Math.cos(a) * rPx * 0.60, py = Math.sin(a) * rPx * 0.60;
      el(ctx, P.brDk, px, py, 4.2, 4.2);
      el(ctx, (i & 1) ? P.emLt : P.watHi, px, py, 2.3, 2.3);
    }
    ctx.restore();
    // Bague interne contra-rotative (anti-horaire) + 6 cabochons or
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-(t || 0) * (alive ? 0.30 : 0.08));
    ctx.strokeStyle = P.brHi; ctx.lineWidth = 1.8;
    ctx.setLineDash([6, 4]);
    ctx.beginPath(); ctx.arc(0, 0, rPx * 0.43, 0, 6.2832); ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 6.2832;
      el(ctx, P.brDk, Math.cos(a) * rPx * 0.43, Math.sin(a) * rPx * 0.43, 2.9, 2.9);
      el(ctx, alive ? P.brHi : P.brLt, Math.cos(a) * rPx * 0.43, Math.sin(a) * rPx * 0.43, 1.5, 1.5);
    }
    ctx.restore();
    // Médaillon central clippé r7.sol_dais_sm + halos discrets
    const cr = rPx * 0.31;
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, cr, 0, 6.2832); ctx.clip();
    if (!sprClean(ctx, "r7.sol_dais_sm", cx - cr, cy - cr, cr * 2, cr * 2)) el(ctx, P.ivory, cx, cy, cr, cr);
    fr(ctx, "rgba(255,244,208,0.18)", cx - cr, cy - cr, cr * 2, cr * 2);
    ctx.restore();
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.arc(cx, cy, cr, 0, 6.2832); ctx.stroke();
    drawGlow(ctx, cx, cy, rPx * 0.62, P.sunRgb, (alive ? 0.19 : 0.11) + 0.05 * p);
    drawGlow(ctx, cx, cy, rPx * 0.42, "66,198,217", (alive ? 0.15 : 0.08) + 0.04 * p);
    ctx.restore();
  }

  /* === 4. ESTRADE, ANNEAU D'ARÈNE, TAPIS ROYAL EN VRAIES TUILES === */
  function drawArenaFloorOrnament(ctx, sx, sy, r, c, tile, lm) {
    if (lm.throneDais && inBox(lm.throneDais, c, r, 0)) {
      const d = lm.throneDais;
      fr(ctx, "rgba(255,244,212,0.16)", sx, sy, T, T);
      if (r === d.y1) { fr(ctx, P.brDk, sx, sy + T - 4, T, 2); fr(ctx, P.brLt, sx, sy + T - 6, T, 2); }
      if (c === d.x0) fr(ctx, P.brLt, sx + 1, sy, 2, T);
      if (c === d.x1) fr(ctx, P.brLt, sx + T - 3, sy, 2, T);
      // Tapis royal en vraies tuiles sur r=6..7 (laisse les marches en r=8 lisibles)
      if (c >= 14 && c <= 16 && (r === 6 || r === 7)) {
        const rk = r === 6
          ? (c === 14 ? "r7.rug_red_tl" : c === 15 ? "r7.rug_red_t" : "r7.rug_red_tr")
          : (c === 14 ? "r7.rug_red_bl" : c === 15 ? "r7.rug_red_b" : "r7.rug_red_br");
        if (!sprClean(ctx, rk, sx, sy, T, T)) fr(ctx, "rgba(168,52,48,0.48)", sx, sy, T, T);
        if (c === 14) fr(ctx, P.brLt, sx + 1, sy, 2, T);
        if (c === 16) fr(ctx, P.brLt, sx + T - 3, sy, 2, T);
        if (r === 7) fr(ctx, P.brLt, sx, sy + T - 3, T, 2);
        if (c === 15 && r === 7) {
          sprClean(ctx, "r7.crest_w_0", sx + 6, sy + 6, 20, 20);
          sprClean(ctx, "r7.sol_rose_win", sx + 9, sy + 9, 14, 14);
        }
      }
    }
    // Tapis cérémoniel en vraie tuile sur l'allée d'approche (x=15, y=18..22)
    if (tile === T_PATH && c === 15 && r >= 18 && r <= 22) {
      ctx.save(); ctx.beginPath(); ctx.rect(sx + 4, sy, T - 8, T); ctx.clip();
      if (!sprClean(ctx, "r7.rug_red_c", sx, sy, T, T)) fr(ctx, "rgba(168,52,48,0.42)", sx + 4, sy, T - 8, T);
      ctx.restore();
      fr(ctx, P.brLt, sx + 3, sy, 2, T);
      fr(ctx, P.brLt, sx + T - 5, sy, 2, T);
      if (r % 2 === 0) sprClean(ctx, "r7.sol_win_r1", sx + 9, sy + 9, 14, 14);
    }
    // Anneau circulaire gravé en laiton/turquoise ceignant l'arène du Boss
    const dist = Math.hypot(c + 0.5 - 15.5, r + 0.5 - 13.5);
    if (r >= 8 && r <= 22 && Math.abs(dist - 7.7) < 0.34 && tile !== T_HAZARD) {
      fr(ctx, "rgba(184,137,61,0.34)", sx, sy, T, T);
      if (Math.abs(dist - 7.7) < 0.14) fr(ctx, "rgba(66,198,217,0.32)", sx + 8, sy + 8, 16, 16);
    }
  }

  /* === 5. GARDIENS SOLAIRES & OBÉLISQUES (VRAIES TUILES) === */
  function drawThroneGuard(ctx, sx, sy, r, c, t, side) {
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

  function drawThroneObelisk(ctx, sx, sy, r, c, t) {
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
      drawArenaFloorOrnament(ctx, sx, sy, r, c, tile, lm);
      if (lm.sovereignArenaSeal && isPathTile(tile)) {
        drawArenaSealInTile(ctx, sx, sy, r, c, t, lm.sovereignArenaSeal, isBossAlive(s, null));
      }
      if (lm.throneGuards) {
        for (let i = 0; i < lm.throneGuards.length; i++) {
          const gd = lm.throneGuards[i];
          if (gd && gd.x === c && gd.y === r) { drawThroneGuard(ctx, sx, sy, r, c, t, gd.side); handled = true; }
        }
      }
      if (lm.throneObelisks) {
        for (let i = 0; i < lm.throneObelisks.length; i++) {
          const ob = lm.throneObelisks[i];
          if (ob && ob.x === c && ob.y === r) { drawThroneObelisk(ctx, sx, sy, r, c, t); handled = true; }
        }
      }
    }
    void th;
    return handled;
  }

  /* === 6. CACHE HORS-ÉCRAN : GRAND TRÔNE SOLAIRE (160×128, VRAIES TUILES) === */
  let _throneCache = null;
  function getThroneCanvas(th) {
    if (!th || typeof document === "undefined") return null;
    const w = (th.x1 - th.x0 + 1) * T, h = (th.y1 - th.y0 + 1) * T;
    const rdy = (ready("r7.w_wall_f0") && ready("r7.w_wall_b0") && ready("r7.w_ramp_t") && ready("r7.w_tower_rim") &&
      ready("r7.w_cpillar_v") && ready("r7.w_carch_wall") && ready("r7.sol_pav_red_sm") && ready("r7.sol_bal_t") &&
      ready("r7.sol_win_2") && ready("r7.sol_win_t0") && ready("r7.sol_win_r1") && ready("r7.sol_rose_win") &&
      ready("r7.crest_w_0") && ready("r7.crest_w_4") && ready("r7.sol_dais_sm") && ready("r7.stair_w") &&
      ready("r7.rug_red_c") && ready("r7.throne_gold") && ready("r7.throne_red") && ready("r7.em_vine_l")) ? 1 : 0;
    const sig = `sol_tr_vt_${th.x0},${th.y0},${th.x1},${th.y1},${rdy}`;
    if (_throneCache && _throneCache.sig === sig) return _throneCache.canvas;
    if (!rdy) return null;

    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5);

    // Mur du fond & dais monumental en calcaire ivoire
    for (let ty = 26; ty < h; ty += 32) {
      for (let tx = 0; tx < w; tx += 32) {
        const ki = ((tx / 32 | 0) + (ty / 32 | 0)) % 3;
        spr(o, ty < 58 ? "r7.w_wall_b" + ki : "r7.w_wall_f" + ki, tx, ty, 32, 32);
      }
    }
    fr(o, "rgba(255,246,220,0.16)", 0, 26, w, h - 26);

    // Couronnement : créneaux, balustrade, pavillon royal & coupole turquoise-or
    for (let tx = 0; tx < w; tx += 32) {
      const k = tx === 0 ? "r7.w_ramp_tl" : tx + 32 >= w ? "r7.w_ramp_tr" : "r7.w_ramp_t";
      spr(o, k, tx, 16, 32, 32);
      sprClean(o, "r7.sol_bal_t", tx, 6, 32, 14);
    }
    sprClean(o, "r7.sol_pav_red_sm", 6, 12, w - 12, 46);
    drawTintedTower(o, "r7.w_tower_rim", cx - 26, 0, 52, 54, "rgba(42,190,210,0.38)");
    sprClean(o, "r7.sol_win_r1", cx - 9, 14, 18, 18);
    sprClean(o, "r7.crest_w_4", cx - 9, 1, 18, 18);

    // Façade : 4 colonnes cannelées, 2 vitraux & grande arche centrale lumineuse
    [4, 28, w - 44, w - 20].forEach(px => sprClean(o, "r7.w_cpillar_v", px, 42, 16, h - 48));
    sprClean(o, "r7.sol_win_2", 18, 48, 14, 30);
    sprClean(o, "r7.sol_win_t0", w - 32, 48, 14, 30);
    sprClean(o, "r7.w_carch_wall", cx - 32, 34, 64, 74);
    drawGlow(o, cx, 64, 36, P.sunRgb, 0.24);
    sprClean(o, "r7.crest_w_0", cx - 12, 34, 24, 24);
    sprClean(o, "r7.sol_rose_win", cx - 8, 38, 16, 16);

    // Estrade sculptée, marches latérales & tapis royal central
    ctxDrawDais(o, cx, h);

    // Dossier & siège du Trône Solaire en vraies tuiles (throne_red + throne_gold)
    fr(o, P.brDk, cx - 22, 52, 44, 48);
    sprClean(o, "r7.throne_red", cx - 20, 53, 40, 22);
    sprClean(o, "r7.throne_red", cx - 20, 69, 40, 20);
    sprClean(o, "r7.throne_gold", cx - 22, 76, 44, 22);
    fr(o, P.brLt, cx - 22, 51, 44, 2);
    fr(o, P.brHi, cx - 18, 51, 36, 1);
    fr(o, P.brLt, cx - 24, 77, 4, 19);
    fr(o, P.brLt, cx + 20, 77, 4, 19);
    sprClean(o, "r7.sol_rose_win", cx - 7, 56, 14, 14);

    // Guirlandes de lierre émeraude sur les flancs
    sprClean(o, "r7.em_vine_l", 8, 42, 18, 22);
    sprClean(o, "r7.em_vine_d", w - 26, 42, 18, 22);
    fr(o, P.brLt, 0, h - 3, w, 1);
    fr(o, P.ivorySh, 0, h - 2, w, 2);

    _throneCache = { sig, canvas: cv };
    return cv;
  }

  function ctxDrawDais(o, cx, h) {
    const dw = 92, dh = 26, dx = cx - 46, dy = h - 26;
    o.save(); o.beginPath(); o.rect(dx, dy, dw, dh); o.clip();
    sprClean(o, "r7.sol_dais_sm", dx, dy - 10, dw, 48);
    o.restore();
    fr(o, P.brLt, dx, dy, dw, 2);
    fr(o, P.ivorySh, dx - 2, h - 4, dw + 4, 4);
    sprClean(o, "r7.stair_w", dx + 2, h - 22, 22, 22);
    sprClean(o, "r7.stair_w", dx + dw - 24, h - 22, 22, 22);
    o.save(); o.beginPath(); o.rect(cx - 18, h - 26, 36, 26); o.clip();
    sprClean(o, "r7.rug_red_c", cx - 18, h - 28, 36, 32);
    o.restore();
    fr(o, P.brLt, cx - 18, h - 26, 2, 26);
    fr(o, P.brLt, cx + 16, h - 26, 2, 26);
  }

  /* === 7. CACHE HORS-ÉCRAN : 4 TOURS SOLAIRES D'ANGLE (128×128, VRAIES TUILES) === */
  const _towerCache = Object.create(null);
  function getCornerTowerCanvas(b, variant, side) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const rdy = (ready("r7.w_wall_f0") && ready("r7.w_wall_b0") && ready("r7.w_ramp_t") && ready("r7.w_tower_full") &&
      ready("r7.w_cpillar_v") && ready("r7.darch_w") && ready("r7.sol_pav_red_sm") && ready("r7.sol_pav_blue_sm") &&
      ready("r7.sol_bal_t") && ready("r7.sol_win_2") && ready("r7.sol_win_t0") && ready("r7.sol_win_r1") &&
      ready("r7.sol_rose_win") && ready("r7.crest_w_0") && ready("r7.crest_w_4") && ready("r7.em_vine_l")) ? 1 : 0;
    const key = `${variant}_${side}`;
    const sig = `ct_vt_${key}_${b.x0},${b.y0},${b.x1},${b.y1},${rdy}`;
    if (_towerCache[key] && _towerCache[key].sig === sig) return _towerCache[key].canvas;
    if (!rdy) return null;

    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5), fTop = 62;
    const isNorth = variant === "north", isLeft = side === "L";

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
    sprClean(o, isNorth ? "r7.sol_pav_blue_sm" : "r7.sol_pav_red_sm", 4, 14, w - 8, 56);
    sprClean(o, "r7.em_bush_0", 8, 30, 18, 16);
    sprClean(o, "r7.em_bush_1", w - 26, 32, 18, 16);

    drawTintedTower(o, "r7.w_tower_full", cx - 32, 0, 64, 72,
      isNorth ? "rgba(42,190,210,0.36)" : "rgba(56,184,148,0.36)");
    sprClean(o, "r7.sol_win_r1", cx - 10, 20, 20, 20);
    sprClean(o, "r7.crest_w_4", cx - 9, 2, 18, 18);

    // Façade : 4 colonnes, 2 vitraux, arche centrale & blason
    [2, 34, w - 50, w - 18].forEach(px => sprClean(o, "r7.w_cpillar_v", px, fTop, 16, h - fTop));
    sprClean(o, isLeft ? "r7.sol_win_2" : "r7.sol_win_t0", 17, fTop + 12, 16, 30);
    sprClean(o, isLeft ? "r7.sol_win_t0" : "r7.sol_win_2", w - 33, fTop + 12, 16, 30);
    sprClean(o, "r7.darch_w", cx - 20, h - 50, 40, 50);
    sprClean(o, "r7.crest_w_0", cx - 11, h - 65, 22, 22);
    sprClean(o, "r7.sol_rose_win", cx - 7, h - 61, 14, 14);

    sprClean(o, "r7.em_vine_l", 10, 54, 18, 22);
    sprClean(o, "r7.em_vine_d", w - 28, 54, 18, 22);
    fr(o, P.brLt, 0, h - 3, w, 1);
    fr(o, P.ivorySh, 0, h - 2, w, 2);
    _towerCache[key] = { sig, canvas: cv };
    return cv;
  }

  /* === 8. PILIERS DE L'ARCHE DU SEUIL ROYAL & DISPATCH DES MURS === */
  function findEntryPier(s, r, c) {
    const ar = s && s.landmarks && s.landmarks.entryArch;
    if (!ar) return null;
    if (inBox(ar.leftPier, c, r, 0)) return { side: "L", box: ar.leftPier };
    if (inBox(ar.rightPier, c, r, 0)) return { side: "R", box: ar.rightPier };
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

  function drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) {
    const lm = s && s.landmarks;
    if (!lm) return false;
    // Préserver l'ouverture Sud vers Z8 (r=31, c=14..16)
    if (r === 31 && c >= 14 && c <= 16) return false;
    // Grand Trône Solaire du Souverain Déchu (5×4)
    if (lm.throne && inBox(lm.throne, c, r, 0)) {
      const tb = lm.throne, cv = getThroneCanvas(tb);
      if (cv) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(cv, (c - tb.x0) * T, (r - tb.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
      } else {
        spr(ctx, "r7.w_wall_f" + ((r + c) % 3), sx, sy, T, T);
        fr(ctx, "rgba(255,244,218,0.18)", sx, sy, T, T);
      }
      // Bannières royales animées en vraies tuiles sur les flancs du Trône
      if (r === tb.y0 + 1 && (c === tb.x0 || c === tb.x1)) {
        const sw = Math.round(Math.sin((t || 0) * 2.3 + c * 0.7) * 1.0);
        sprClean(ctx, c === tb.x0 ? "r7.rc_banner_g_2" : "r7.rc_banner_r_2", sx + 6 + sw, sy + 4, 20, 28);
      }
      // Orbe solaire pulsant au sommet du dossier royal
      if (r === tb.y0 + 1 && c === tb.x0 + 2) {
        const p = osc(t, 2.0, 0.2);
        el(ctx, `rgba(255,244,188,${(0.45 + 0.30 * p).toFixed(2)})`, sx + 16, sy + 14, 6 + p * 1.4, 6 + p * 1.4);
        el(ctx, P.watHi, sx + 16, sy + 14, 3.0, 3.0);
      }
      return true;
    }
    // 4 Tours Solaires d'angle (4×4)
    if (lm.cornerTowers) {
      for (let i = 0; i < lm.cornerTowers.length; i++) {
        const tw = lm.cornerTowers[i];
        if (!inBox(tw, c, r, 0)) continue;
        const cv = getCornerTowerCanvas(tw, tw.variant, tw.side);
        if (cv) {
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(cv, (c - tw.x0) * T, (r - tw.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
        } else {
          spr(ctx, "r7.w_wall_f" + ((r + c) % 3), sx, sy, T, T);
          fr(ctx, "rgba(255,244,218,0.18)", sx, sy, T, T);
        }
        if (r === tw.y1 - 1 && (c === tw.x0 || c === tw.x1)) {
          const sw = Math.round(Math.sin((t || 0) * 2.3 + c * 0.6 + i) * 1.0);
          sprClean(ctx, tw.side === "L" ? "r7.rc_banner_g_2" : "r7.rc_banner_r_2", sx + 6 + sw, sy + 4, 20, 28);
        }
        if (r === tw.y0 && (c === tw.x0 + 1 || c === tw.x0 + 2)) {
          const p = osc(t, 3.8, i * 1.3 + c * 0.5), fx = c === tw.x0 + 1 ? sx + 32 : sx;
          el(ctx, `rgba(255,232,148,${(0.48 + 0.30 * p).toFixed(2)})`, fx, sy + 2, 5.5 + p * 1.4, 5.5 + p * 1.4);
          el(ctx, "#fffbe6", fx, sy + 2, 2.4, 2.4);
        }
        return true;
      }
    }
    const pr = findEntryPier(s, r, c);
    if (pr) return drawArchPierTile(ctx, sx, sy, r, c, pr, t);
    void nW; void sW; void wW; void eW; void th;
    return false;
  }

  /* === 9. AUTEL SOLAIRE DU BOSS UNIFIÉ (Z10, VRAIES TUILES) === */
  function drawSolarBossAltar(ctx, sx, sy, t, ex) {
    const alive = !ex || ex.bossAlive !== false;
    const cx = sx + 16, cy = sy + 16;
    const p = osc(t, alive ? 2.2 : 1.2, 0.3), rf = Math.floor((t || 0) * 4) & 3;
    ctx.save();
    el(ctx, "rgba(72,58,36,0.34)", cx, cy + 4, 48, 34);
    el(ctx, alive ? "rgba(24,154,180,0.28)" : "rgba(45,138,94,0.18)", cx, cy + 2, 42, 30);
    // Médaillon pierre central en vraie tuile r7.sol_dais_sm + rune animée
    ctx.save();
    ctx.beginPath(); ctx.ellipse(cx, cy + 2, 26, 19, 0, 0, 6.2832); ctx.clip();
    if (!sprClean(ctx, "r7.sol_dais_sm", cx - 26, cy - 24, 52, 52)) el(ctx, P.ivory, cx, cy + 2, 26, 19);
    fr(ctx, "rgba(255,244,212,0.16)", cx - 26, cy - 18, 52, 40);
    ctx.restore();
    ctx.strokeStyle = alive ? `rgba(226,188,107,${(0.76 + 0.22 * p).toFixed(2)})` : "rgba(184,137,61,0.52)";
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.ellipse(cx, cy + 2, 41, 29, 0, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = alive ? `rgba(66,198,217,${(0.68 + 0.26 * p).toFixed(2)})` : "rgba(74,184,125,0.42)";
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(cx, cy + 2, 34, 24, 0, 0, 6.2832); ctx.stroke();

    // 12 cabochons solaires orbitant autour de l'autel
    const a1 = (t || 0) * (alive ? 0.42 : 0.08);
    for (let i = 0; i < 12; i++) {
      const a = a1 + i * 0.5236, rx = cx + Math.cos(a) * 38, ry = cy + 2 + Math.sin(a) * 26.8;
      fr(ctx, alive ? (i & 1 ? P.brHi : P.watHi) : P.brLt, rx - 2, ry - 2, 4, 4);
      if (alive && i % 3 === 0) fr(ctx, "#fffbe6", rx - 1, ry - 1, 2, 2);
    }

    // Hexagramme solaire en laiton poli & rune animée au cœur de l'autel
    ctx.save();
    ctx.translate(cx, cy + 2);
    ctx.scale(1, 0.72);
    ctx.rotate((t || 0) * (alive ? 0.52 : 0.06));
    ctx.strokeStyle = alive ? P.brHi : P.brLt;
    ctx.lineWidth = 2.0;
    for (let st = 0; st < 2; st++) {
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = st * 1.0472 + i * 2.0944;
        if (i) ctx.lineTo(Math.cos(a) * 19, Math.sin(a) * 19);
        else ctx.moveTo(Math.cos(a) * 19, Math.sin(a) * 19);
      }
      ctx.closePath(); ctx.stroke();
    }
    ctx.restore();
    if (!sprClean(ctx, "r7.rune_tri_lit_" + rf, cx - 13, cy - 11, 26, 26)) {
      sprClean(ctx, "r7.sol_rose_win", cx - 9, cy - 7, 18, 18);
    }

    if (alive) {
      drawGlow(ctx, cx, cy, 66 + p * 8, P.sunRgb, 0.24 + 0.08 * p);
      drawGlow(ctx, cx, cy, 38 + p * 6, "66,198,217", 0.20 + 0.07 * p);
      for (let i = 0; i < 4; i++) {
        const oa = (t || 0) * 1.15 + i * 1.5708;
        const ox = cx + Math.cos(oa) * 32;
        const oy = cy - 4 + Math.sin(oa) * 20 + Math.sin((t || 0) * 3 + i) * 3;
        drawGlow(ctx, ox, oy, 14, P.sunRgb, 0.22);
        ctx.fillStyle = P.brLt;
        ctx.beginPath(); ctx.moveTo(ox, oy - 7); ctx.lineTo(ox + 4, oy); ctx.lineTo(ox, oy + 7); ctx.lineTo(ox - 4, oy); ctx.closePath(); ctx.fill();
        ctx.fillStyle = P.watHi;
        ctx.beginPath(); ctx.moveTo(ox, oy - 4); ctx.lineTo(ox + 2, oy); ctx.lineTo(ox, oy + 4); ctx.lineTo(ox - 2, oy); ctx.closePath(); ctx.fill();
      }
    } else {
      drawGlow(ctx, cx, cy, 42, P.sunRgb, 0.14 + 0.04 * p);
    }
    ctx.restore();
    return true;
  }

  function drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, ex) {
    if (tile === T_ALTAR) return drawSolarBossAltar(ctx, sx, sy, (rc && rc.t) || 0, ex);
    if (tile === T_PASSAGE) {
      const t = (rc && rc.t) || 0, p = osc(t, 2.4, r * 0.5 + c * 0.6);
      drawGlow(ctx, sx + 16, sy + 16, 24 + p * 4, P.sunRgb, 0.22 + 0.08 * p);
      drawGlow(ctx, sx + 16, sy + 16, 15, "66,198,217", 0.12 + 0.05 * p);
      return false; // laisse RS.drawSolarPassage tracer le chevron doré vers le Sud
    }
    void th;
    return false;
  }

  /* === 10. ARCHE DU SEUIL ROYAL SURPLOMBANTE (VRAIES TUILES) === */
  function drawEntryArch(ctx, ar, camX, camY, t, viewW) {
    const x0 = ar.x0 * T - camX, x1 = (ar.x1 + 1) * T - camX, pw = x1 - x0;
    const ay = (ar.y0 - 1) * T - camY + 6, ah = 36, cx = (x0 + x1) * 0.5;
    if (x1 < -40 || x0 > (viewW || 448) + 40) return;

    fr(ctx, "rgba(64,54,36,0.22)", x0 + 56, ay + ah + 14, pw - 112, 12);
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
      if (Math.abs(bx + 10 - cx) < 30) continue;
      sprClean(ctx, (i & 1) ? "r7.em_bush_0" : "r7.em_bush_1", bx, ay - 8, 18, 14);
    }
    sprClean(ctx, "r7.crest_w_1", x0 + 30, ay + 8, 18, 18);
    sprClean(ctx, "r7.crest_w_1", x1 - 48, ay + 8, 18, 18);
    fr(ctx, P.brLt, x0, ay, pw, 2);
    fr(ctx, P.brHi, x0, ay, pw, 1);
    fr(ctx, P.br, x0, ay + ah - 3, pw, 2);
    fr(ctx, P.ivorySh, x0, ay + ah - 1, pw, 2);

    // Couronne solaire à 12 rayons + blason r7.crest_w_0 + rosace r7.sol_win_r1
    const p = osc(t, 1.9, 0.4), cy = ay + 12, rO = 19;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((t || 0) * 0.16);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.2832, maj = (i % 2 === 0);
      ctx.fillStyle = maj ? P.brHi : P.brLt;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (rO + (maj ? 9 : 5)), Math.sin(a) * (rO + (maj ? 9 : 5)));
      ctx.lineTo(Math.cos(a + 0.16) * (rO - 2), Math.sin(a + 0.16) * (rO - 2));
      ctx.lineTo(Math.cos(a - 0.16) * (rO - 2), Math.sin(a - 0.16) * (rO - 2));
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    if (!sprClean(ctx, "r7.crest_w_0", cx - 19, cy - 19, 38, 38)) el(ctx, P.brLt, cx, cy, 17, 17);
    sprClean(ctx, "r7.sol_win_r1", cx - 11, cy - 11, 22, 22);
    drawGlow(ctx, cx, cy, 52 + p * 8, P.sunRgb, 0.24 + 0.07 * p);

    [x0 + 14, x1 - 32].forEach((vx, i) => {
      sprClean(ctx, i & 1 ? "r7.em_vine_d" : "r7.em_vine_l", vx, ay + ah - 7, 20, 24);
    });
    const sw = Math.round(Math.sin((t || 0) * 2.4) * 1.0);
    sprClean(ctx, "r7.rc_banner_g_2", x0 + 36 + sw, ay + ah - 6, 18, 26);
    sprClean(ctx, "r7.rc_banner_r_2", x1 - 54 - sw, ay + ah - 6, 18, 26);
  }

  /* === 11. AMBIANCE : ARCHE, FAISCEAUX SOLAIRES, HALOS & POUSSIÈRES D'OR === */
  function drawAtmosphere(rc, th) {
    if (!rc || !rc.ctx) return;
    const ctx = rc.ctx, s = rc.session, lm = s && s.landmarks;
    const w = rc.viewW || rc.VIEW_W || 448, h = rc.viewH || rc.VIEW_H || 352;
    const cx = rc.camX || 0, cy = rc.camY || 0, t = rc.t || 0;
    const p = osc(t, 2.0, 0.3), alive = isBossAlive(s, null);

    if (lm && lm.entryArch) drawEntryArch(ctx, lm.entryArch, cx, cy, t, w);

    const beams = [
      { bx: 15.5 * T - cx, by: 0, bw: 96, bh: 11 * T - cy, alpha: 0.16 + 0.05 * p },
      { bx: 15.5 * T - cx, by: 0, bw: 118, bh: 16 * T - cy, alpha: (alive ? 0.14 : 0.09) + 0.04 * p }
    ];
    for (let i = 0; i < beams.length; i++) {
      const bm = beams[i];
      if (bm.bh <= 20) continue;
      const g = ctx.createLinearGradient(bm.bx, bm.by, bm.bx, bm.bh);
      g.addColorStop(0, `rgba(255,244,196,${bm.alpha.toFixed(2)})`);
      g.addColorStop(0.65, `rgba(255,232,148,${(bm.alpha * 0.45).toFixed(2)})`);
      g.addColorStop(1, "rgba(255,232,148,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(bm.bx - bm.bw * 0.35, bm.by);
      ctx.lineTo(bm.bx + bm.bw * 0.35, bm.by);
      ctx.lineTo(bm.bx + bm.bw * 0.65, bm.bh);
      ctx.lineTo(bm.bx - bm.bw * 0.65, bm.bh);
      ctx.closePath(); ctx.fill();
    }

    if (lm && lm.throne) {
      const tb = lm.throne, tx = ((tb.x0 + tb.x1 + 1) * 0.5) * T - cx, ty = (tb.y0 + 1.5) * T - cy;
      drawGlow(ctx, tx, ty, 118 + p * 12, P.sunRgb, (alive ? 0.22 : 0.14) + 0.06 * p);
      drawGlow(ctx, tx, ty + 6, 72 + p * 8, "66,198,217", (alive ? 0.16 : 0.09) + 0.05 * p);
    }
    if (lm && lm.cornerTowers) {
      for (let i = 0; i < lm.cornerTowers.length; i++) {
        const tw = lm.cornerTowers[i];
        const rgb = tw.variant === "north" ? "66,198,217" : "74,184,125";
        drawGlow(ctx, ((tw.x0 + tw.x1 + 1) * 0.5) * T - cx, (tw.y0 + 0.9) * T - cy, 82 + p * 8, rgb, 0.15 + 0.05 * p);
        drawGlow(ctx, ((tw.x0 + tw.x1 + 1) * 0.5) * T - cx, tw.y0 * T - cy, 46 + p * 5, P.sunRgb, 0.18 + 0.05 * p);
      }
    }
    if (lm && lm.sovereignArenaSeal) {
      const sx0 = (lm.sovereignArenaSeal.x + 0.5) * T - cx, sy0 = (lm.sovereignArenaSeal.y + 0.5) * T - cy;
      drawGlow(ctx, sx0, sy0, 108 + p * 10, P.sunRgb, (alive ? 0.18 : 0.10) + 0.05 * p);
      if (alive) drawGlow(ctx, sx0, sy0, 72 + p * 8, "66,198,217", 0.14 + 0.05 * p);
    }
    if (lm && lm.throneGuards) {
      for (let i = 0; i < lm.throneGuards.length; i++) {
        const gd = lm.throneGuards[i], pg = osc(t, 2.6, i * 0.9);
        drawGlow(ctx, (gd.x + 0.5) * T - cx, (gd.y + 0.2) * T - cy, 34 + pg * 4, "66,198,217", 0.11 + 0.04 * pg);
      }
    }
    if (lm && lm.throneObelisks) {
      for (let i = 0; i < lm.throneObelisks.length; i++) {
        const ob = lm.throneObelisks[i], po = osc(t, 2.9, i * 0.8);
        drawGlow(ctx, (ob.x + 0.5) * T - cx, (ob.y - 0.3) * T - cy, 38 + po * 5, P.sunRgb, 0.14 + 0.05 * po);
      }
    }
    if (lm && lm.moatSpouts) {
      for (let i = 0; i < lm.moatSpouts.length; i++) {
        const sp = lm.moatSpouts[i];
        drawGlow(ctx, (sp.x + 0.5) * T - cx, (sp.y + 0.7) * T - cy, 34 + p * 4, "168,240,247", 0.11 + 0.04 * p);
      }
    }
    for (let i = 0; i < 20; i++) {
      const sd = (i * 2654435761) >>> 0, tw = osc(t, 1.5 + (i % 4) * 0.35, sd & 63);
      if (tw < 0.24) continue;
      const x = (((sd % w) + t * (6 + (i % 3) * 2) + Math.sin(t * 1.2 + i) * 5 - cx * 0.30) % w + w) % w;
      const y = ((((sd >>> 10) % h) + t * (i % 3 === 0 ? 5 : -3.2) - cy * 0.30) % h + h) % h;
      ctx.fillStyle = (i % 3 === 0)
        ? `rgba(140,227,168,${Math.min(0.68, (tw - 0.2) * 0.82).toFixed(2)})`
        : `rgba(255,238,168,${Math.min(0.80, (tw - 0.2) * 0.86).toFixed(2)})`;
      ctx.fillRect(Math.round(x), Math.round(y), i % 3 === 0 ? 3 : 2, 2);
    }
    void th;
  }

  RS.registerZone("ruines_trone", { drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere });

  WE.RUINES_TRONE = {
    VERSION: "V8.0-v81a",
    drawMoatSpoutsInTile, drawArenaSealInTile, drawThroneGuard, drawThroneObelisk,
    getThroneCanvas, getCornerTowerCanvas, drawArchPierTile, drawSolarBossAltar, drawEntryArch,
    drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere
  };
})();
