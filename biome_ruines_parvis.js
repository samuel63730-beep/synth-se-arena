/* BIOME 7 — RUINES OUBLIÉES : Z7 PARVIS DE LA CITADELLE (v80z — Vraies Tuiles 6/7)
   2 Tours-Portes de la Citadelle en 100 % vraies tuiles r7.*, courtine crénelée,
   Arche Triomphale médiane & Grand Portail de la Citadelle surplombants, Rosace Impériale (7×7),
   6 obélisques solaires, 8 déversoirs turquoise, bivouac lumineux, halos & poussières d'or/émeraude. */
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
  const K_CBRZ = Array.from({ length: 8 }, (_, i) => "r7.c_brazier_w_" + i);
  const watKey = t => "r7.cwat_l_c_" + (Math.floor((t || 0) * 4) & 3);

  /* === 1. DÉVERSOIRS TURQUOISE DES BASSINS MIROIRS (VRAIES TUILES) === */
  function drawMoatSpoutsInTile(ctx, sx, sy, r, c, t, spouts) {
    if (!spouts || !spouts.length) return;
    for (let i = 0; i < spouts.length; i++) {
      const sp = spouts[i];
      if (sp.x !== c || sp.y !== r) continue;
      const p = osc(t, 3.3, i * 1.05);
      const flow = ((t || 0) * 30 + i * 7) % 16;
      // Bouche de déversoir sur la margelle Nord (grille sculptée + blason)
      ctx.save(); ctx.beginPath(); ctx.rect(sx + 4, sy, 24, 11); ctx.clip();
      if (!sprClean(ctx, "r7.cgrate_w_1", sx + 3, sy - 2, 26, 14)) {
        fr(ctx, P.ivorySh, sx + 6, sy, 20, 9);
        fr(ctx, P.brLt, sx + 8, sy, 16, 6);
      }
      sprClean(ctx, "r7.crest_w_1", sx + 10, sy - 1, 12, 10);
      ctx.restore();
      // Chute d'eau turquoise animée en vraie tuile défilante
      const wk = watKey(t);
      ctx.save(); ctx.beginPath(); ctx.rect(sx + 10, sy + 5, 12, 19); ctx.clip();
      if (!spr(ctx, wk, sx, sy + 5 + flow - 16, T, T)) fr(ctx, P.wat, sx + 10, sy + 5, 12, 19);
      spr(ctx, wk, sx, sy + 5 + flow, T, T);
      fr(ctx, "rgba(168,240,247,0.52)", sx + 12, sy + 5, 8, 19);
      fr(ctx, "rgba(255,255,255,0.88)", sx + 14, sy + 5 + flow * 0.82, 4, 5);
      ctx.restore();
      // Écume & ondes concentriques
      el(ctx, `rgba(224,252,255,${(0.65 + 0.25 * p).toFixed(2)})`, sx + 16, sy + 24, 9 + p * 2, 4 + p);
      el(ctx, "#ffffff", sx + 16, sy + 23, 4.5, 2.2);
      ctx.strokeStyle = `rgba(168,240,247,${(0.32 + 0.24 * p).toFixed(2)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(sx + 16, sy + 24, 12 + p * 3.2, 5.4 + p * 1.2, 0, 0, 6.2832); ctx.stroke();
    }
  }

  /* === 2. SOL : EAU TURQUOISE DES BASSINS MIROIRS & OMBRES SOUS PONTS === */
  function drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, th) {
    if (tile !== T_HAZARD) return false;
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    RS.drawSolarWater(ctx, sx, sy, r, c, t, nb, th, s);
    fr(ctx, "rgba(12,78,94,0.12)", sx, sy, T, T);
    const h = tileHash(r, c, 709);
    if ((r + c) % 2 === 0) {
      const drift = ((t || 0) * 14 + (h % 20)) % 32;
      const ly = sy + 7 + (h % 15);
      fr(ctx, "rgba(168,240,247,0.28)", sx + drift, ly, Math.min(10, T - drift), 1.5);
      if (h % 3 === 0) fr(ctx, "rgba(255,244,192,0.26)", sx + ((drift + 11) % 27), ly - 2, 4, 1);
    }
    if (s && getCell(s, r - 1, c) === T_BRIDGE) {
      fr(ctx, "rgba(8,40,54,0.42)", sx, sy, T, 8);
      fr(ctx, "rgba(15,109,130,0.22)", sx, sy + 8, T, 4);
    }
    if (s && getCell(s, r, c - 1) === T_BRIDGE) {
      fr(ctx, "rgba(8,40,54,0.34)", sx, sy, 6, T);
      fr(ctx, "rgba(15,109,130,0.18)", sx + 6, sy, 4, T);
    }
    if (s && getCell(s, r, c + 1) === T_BRIDGE) {
      fr(ctx, "rgba(8,40,54,0.22)", sx + T - 5, sy, 5, T);
    }
    if (lm && lm.moatSpouts) drawMoatSpoutsInTile(ctx, sx, sy, r, c, t, lm.moatSpouts);
    return true;
  }

  /* === 3. ROSACE IMPÉRIALE DE LA CITADELLE (7×7, VRAIES TUILES) === */
  function drawCitadelPlazaInTile(ctx, sx, sy, r, c, t, cp) {
    const rPx = (cp.r || 3.3) * T;
    if (Math.hypot(c - cp.x, r - cp.y) * T > rPx + T) return;
    const cx = sx + (cp.x - c) * T + 16, cy = sy + (cp.y - r) * T + 16;
    const p = osc(t, 1.9, 0.25), rf = Math.floor((t || 0) * 4) & 3;
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    // Dalle sculptée r7.sol_dais_lg clippée sur le disque
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rPx, 0, 6.2832); ctx.clip();
    if (!sprClean(ctx, "r7.sol_dais_lg", cx - rPx, cy - rPx, rPx * 2, rPx * 2)) el(ctx, P.ivoryHi, cx, cy, rPx, rPx);
    fr(ctx, "rgba(255,244,212,0.16)", cx - rPx, cy - rPx, rPx * 2, rPx * 2);
    ctx.restore();
    // Double anneau bronze & laiton
    ctx.strokeStyle = P.brDk; ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 4, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 1.9;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 4, 0, 6.2832); ctx.stroke();
    // Rigole circulaire turquoise animée en vraie tuile
    ctx.strokeStyle = P.watDeep; ctx.lineWidth = 8.5;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.74, 0, 6.2832); ctx.stroke();
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.74 + 2.6, 0, 6.2832);
    ctx.arc(cx, cy, rPx * 0.74 - 2.6, 0, 6.2832, true);
    ctx.clip();
    const wk = watKey(t), off = ((t || 0) * 16) % T;
    spr(ctx, wk, sx, sy + off - T, T, T);
    spr(ctx, wk, sx, sy + off, T, T);
    ctx.restore();
    ctx.strokeStyle = `rgba(66,198,217,${(0.48 + 0.24 * p).toFixed(2)})`; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.74, 0, 6.2832); ctx.stroke();
    // 4 blasons cardinaux & 4 rosaces diagonales en vraies tuiles
    const card = [[0, -1, "r7.crest_w_0"], [1, 0, "r7.crest_w_1"], [0, 1, "r7.crest_w_2"], [-1, 0, "r7.crest_w_3"]];
    for (let i = 0; i < 4; i++) {
      sprClean(ctx, card[i][2], cx + card[i][0] * rPx * 0.74 - 11, cy + card[i][1] * rPx * 0.74 - 11, 22, 22);
    }
    const diag = [[1, -1], [1, 1], [-1, 1], [-1, -1]];
    for (let i = 0; i < 4; i++) {
      const dx = cx + diag[i][0] * rPx * 0.66 * 0.707, dy = cy + diag[i][1] * rPx * 0.66 * 0.707;
      sprClean(ctx, "r7.sol_rose_win", dx - 7, dy - 7, 14, 14);
    }
    // Fine bague d'astrolabe tournante en laiton avec 8 cabochons émeraude/or
    ctx.save(); ctx.translate(cx, cy); ctx.rotate((t || 0) * 0.20);
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 2.1;
    ctx.setLineDash([7, 5]);
    ctx.beginPath(); ctx.arc(0, 0, rPx * 0.50, 0, 6.2832); ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.2832, px = Math.cos(a) * rPx * 0.50, py = Math.sin(a) * rPx * 0.50;
      el(ctx, P.brDk, px, py, 3.8, 3.8);
      el(ctx, (i & 1) ? P.emLt : P.brHi, px, py, 2.0, 2.0);
    }
    ctx.restore();
    // Médaillon central clippé r7.sol_dais_sm + rune animée r7.rune_arch_lit_*
    const cr = rPx * 0.30;
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, cr, 0, 6.2832); ctx.clip();
    if (!sprClean(ctx, "r7.sol_dais_sm", cx - cr, cy - cr, cr * 2, cr * 2)) el(ctx, P.ivory, cx, cy, cr, cr);
    fr(ctx, "rgba(255,244,208,0.18)", cx - cr, cy - cr, cr * 2, cr * 2);
    ctx.restore();
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(cx, cy, cr, 0, 6.2832); ctx.stroke();
    if (!sprClean(ctx, "r7.rune_arch_lit_" + rf, cx - 14, cy - 14, 28, 28)) {
      el(ctx, P.em, cx, cy, rPx * 0.14, rPx * 0.14);
    }
    drawGlow(ctx, cx, cy, rPx * 0.50, P.sunRgb, 0.14 + 0.06 * p);
    drawGlow(ctx, cx, cy, rPx * 0.34, "66,198,217", 0.10 + 0.04 * p);
    ctx.restore();
  }

  /* === 4. FOYER DU BIVOUAC & OBÉLISQUES SOLAIRES (VRAIES TUILES) === */
  function drawBivouacHearth(ctx, sx, sy, t) {
    const p = osc(t, 4.0, 0.6);
    drawShadow(ctx, sx + 16, sy + 20, 18, 12, 0.22);
    ctx.save();
    ctx.beginPath(); ctx.ellipse(sx + 16, sy + 18, 17, 11.5, 0, 0, 6.2832); ctx.clip();
    if (!sprClean(ctx, "r7.sol_dais_sm", sx - 2, sy + 4, 36, 26)) el(ctx, P.ivoryHi, sx + 16, sy + 18, 17, 11.5);
    fr(ctx, "rgba(255,244,214,0.18)", sx - 2, sy + 4, 36, 26);
    ctx.restore();
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(sx + 16, sy + 18, 16.5, 11, 0, 0, 6.2832); ctx.stroke();
    el(ctx, "rgba(122,90,43,0.42)", sx + 16, sy + 19, 8.2, 5.2);
    el(ctx, `rgba(255,204,96,${(0.45 + 0.28 * p).toFixed(2)})`, sx + 16, sy + 18, 6 + p * 0.8, 3.6 + p * 0.5);
    el(ctx, "rgba(255,248,214,0.88)", sx + 16, sy + 17, 2.6, 1.7);
    drawGlow(ctx, sx + 16, sy + 18, 32 + p * 5, "255,212,112", 0.20 + 0.08 * p);
  }

  function drawCitadelObelisk(ctx, sx, sy, r, c, t) {
    const p = osc(t, 2.8, c * 0.7 + r * 0.5);
    const fl = Math.sin((t || 0) * 3.1 + c + r) * 1.4;
    drawShadow(ctx, sx + 16, sy + 28, 11, 4.8, 0.30);
    // Socle sculpté + fût cannelé + fleuron cristallin solaire en vraies tuiles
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
      if (lm.citadelPlaza && isPathTile(tile)) drawCitadelPlazaInTile(ctx, sx, sy, r, c, t, lm.citadelPlaza);
      if (tile === T_CAMP && lm.bivouacSpot && lm.bivouacSpot.x === c && lm.bivouacSpot.y === r) {
        drawBivouacHearth(ctx, sx, sy, t);
        handled = true;
      }
      if (lm.citadelObelisks) {
        for (let i = 0; i < lm.citadelObelisks.length; i++) {
          const ob = lm.citadelObelisks[i];
          if (ob && ob.x === c && ob.y === r) { drawCitadelObelisk(ctx, sx, sy, r, c, t); handled = true; }
        }
      }
    }
    void th;
    return handled;
  }

  /* === 5. TOURS-PORTES DE LA CITADELLE (OFFSCREEN 128×128, VRAIES TUILES) === */
  const _towerCache = Object.create(null);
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

  function getCitadelTowerCanvas(b, side) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const rdy = (ready("r7.w_wall_f0") && ready("r7.w_wall_b0") && ready("r7.w_ramp_t") && ready("r7.w_tower_full") &&
      ready("r7.w_cpillar_v") && ready("r7.w_cgate_c") && ready("r7.sol_pav_red_sm") && ready("r7.sol_pav_blue_sm") &&
      ready("r7.sol_bal_t") && ready("r7.sol_win_t0") && ready("r7.sol_rose_win") && ready("r7.em_vine_l")) ? 1 : 0;
    const sig = `ct_vt_${side}_${b.x0},${b.y0},${b.x1},${b.y1},${rdy}`;
    if (_towerCache[side] && _towerCache[side].sig === sig) return _towerCache[side].canvas;
    if (!rdy) return null;

    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5), fTop = 62;
    const isWest = side === "west";

    // 1. Maçonnerie basse calcaire ivoire
    for (let ty = 52; ty < h; ty += 32) {
      for (let tx = 0; tx < w; tx += 32) {
        const ki = ((tx / 32 | 0) + (ty / 32 | 0)) % 3;
        spr(o, ty < 84 ? "r7.w_wall_b" + ki : "r7.w_wall_f" + ki, tx, ty, 32, 32);
      }
    }
    fr(o, "rgba(255,246,220,0.18)", 0, 52, w, h - 52);

    // 2. Couronne crénelée & toiture pavillon réelle
    for (let tx = 0; tx < w; tx += 32) {
      const k = tx === 0 ? "r7.w_ramp_tl" : tx + 32 >= w ? "r7.w_ramp_tr" : "r7.w_ramp_t";
      spr(o, k, tx, 18, 32, 32);
      sprClean(o, "r7.sol_bal_t", tx, 6, 32, 16);
    }
    sprClean(o, isWest ? "r7.sol_pav_blue_sm" : "r7.sol_pav_red_sm", 4, 14, w - 8, 56);
    sprClean(o, "r7.em_bush_0", 8, 30, 18, 16);
    sprClean(o, "r7.em_bush_1", w - 26, 32, 18, 16);

    // 3. Tourelle-coupole centrale (glacis émeraude/turquoise Ouest ou or solaire Est)
    drawTintedTower(o, "r7.w_tower_full", cx - 30, 0, 60, 68,
      isWest ? "rgba(32,174,158,0.34)" : "rgba(232,196,88,0.32)");
    sprClean(o, "r7.sol_rose_win", cx - 9, 20, 18, 18);
    sprClean(o, "r7.crest_w_0", cx - 9, 2, 18, 18);

    // 4. Façade : 4 colonnes cannelées, 2 lancettes, portail fortifié & blason
    [2, 34, w - 50, w - 18].forEach(px => sprClean(o, "r7.w_cpillar_v", px, fTop, 16, h - fTop));
    sprClean(o, "r7.sol_win_t0", 17, fTop + 12, 16, 30);
    sprClean(o, "r7.sol_win_t1", w - 33, fTop + 12, 16, 30);
    sprClean(o, "r7.w_cgate_c", cx - 21, h - 52, 42, 52);
    sprClean(o, isWest ? "r7.crest_w_1" : "r7.crest_w_2", cx - 11, h - 65, 22, 22);
    sprClean(o, "r7.sol_rose_win", cx - 7, h - 61, 14, 14);

    // 5. Lierre émeraude tombant & filet laiton final
    sprClean(o, "r7.em_vine_l", 10, 54, 18, 22);
    sprClean(o, "r7.em_vine_d", w - 28, 54, 18, 22);
    fr(o, P.brLt, 0, h - 3, w, 1);
    fr(o, P.ivorySh, 0, h - 2, w, 2);
    _towerCache[side] = { sig, canvas: cv };
    return cv;
  }

  /* === 6. PILIERS D'ARCHE TRIOMPHALE & COURTINE CRÉNELÉE (VRAIES TUILES) === */
  function findArchPier(s, r, c) {
    const ar = s && s.landmarks && s.landmarks.citadelArches;
    if (!ar) return null;
    for (let i = 0; i < ar.length; i++) {
      if (ar[i].leftPier && inBox(ar[i].leftPier, c, r, 0)) return { side: "L", box: ar[i].leftPier };
      if (ar[i].rightPier && inBox(ar[i].rightPier, c, r, 0)) return { side: "R", box: ar[i].rightPier };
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

  function drawCurtainWallTile(ctx, sx, sy, r, c, cw) {
    const h = tileHash(r, c, 859);
    if (r === cw.y0) {
      fr(ctx, P.ivoryMid, sx, sy, T, T);
      spr(ctx, "r7.w_ramp_t", sx, sy, T, T);
      fr(ctx, "rgba(255,246,222,0.18)", sx, sy, T, T);
      if (!sprClean(ctx, "r7.sol_bal_t", sx, sy, T, 18)) {
        sprClean(ctx, "r7.sol_rwall_a", sx, sy + 2, T, 14);
      }
      fr(ctx, P.br, sx, sy + T - 3, T, 3);
      fr(ctx, P.brHi, sx, sy + T - 3, T, 1);
      if (h % 5 === 0) sprClean(ctx, (h & 1) ? "r7.em_bush_0" : "r7.em_bush_1", sx + 6, sy + 10, 20, 14);
    } else {
      fr(ctx, P.ivorySh, sx, sy, T, T);
      if (!spr(ctx, "r7.w_wall_f" + (h % 3), sx, sy, T, T)) fr(ctx, P.ivoryMid, sx, sy, T, T);
      fr(ctx, "rgba(250,240,214,0.18)", sx, sy, T, T);
      fr(ctx, P.brLt, sx, sy, T, 2);
      fr(ctx, P.ivorySh, sx, sy + T - 3, T, 3);
      if (c % 3 === 1) {
        sprClean(ctx, (c % 6 === 1) ? "r7.w_cwin_0" : "r7.w_cwin_2", sx + 8, sy + 3, 16, 24);
        if (c % 6 === 1) drawGlow(ctx, sx + 16, sy + 13, 14, P.sunRgb, 0.14);
      } else if (c % 6 === 4) {
        sprClean(ctx, "r7.crest_w_1", sx + 8, sy + 7, 16, 16);
      } else if (h % 3 === 0) {
        sprClean(ctx, (h & 1) ? "r7.em_vine_l" : "r7.em_vine_d", sx + (h % 6), sy - 2, 22, 26);
      }
    }
    return true;
  }

  function drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) {
    const lm = s && s.landmarks;
    if (!lm) return false;
    const towers = [
      { b: lm.westCitadelTower, side: "west", ban: "r7.rc_banner_g_2" },
      { b: lm.eastCitadelTower, side: "east", ban: "r7.rc_banner_r_2" }
    ];
    for (let i = 0; i < towers.length; i++) {
      const it = towers[i];
      if (it.b && inBox(it.b, c, r, 0)) {
        const b = it.b, cv = getCitadelTowerCanvas(b, it.side);
        if (cv) {
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(cv, (c - b.x0) * T, (r - b.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
        } else {
          spr(ctx, "r7.w_wall_f" + ((r + c) % 3), sx, sy, T, T);
          fr(ctx, "rgba(255,244,218,0.18)", sx, sy, T, T);
        }
        // Bannières réelles ondulantes sur les angles bas
        if (r === b.y1 - 1 && (c === b.x0 || c === b.x1)) {
          const sw = Math.round(Math.sin((t || 0) * 2.3 + c * 0.8 + i) * 1.0);
          sprClean(ctx, it.ban, sx + 6 + sw, sy + 4, 20, 28);
        }
        // Scintillement solaire vivant à la pointe de chaque coupole
        if (r === b.y0 && (c === b.x0 + 1 || c === b.x0 + 2)) {
          const p = osc(t, 4.2, i * 1.4 + c * 0.5), fx = c === b.x0 + 1 ? sx + 32 : sx;
          el(ctx, `rgba(255,232,148,${(0.45 + 0.30 * p).toFixed(2)})`, fx, sy + 4, 6 + p * 1.5, 6 + p * 1.5);
          el(ctx, "#fffbe6", fx, sy + 4, 2.5, 2.5);
        }
        return true;
      }
    }
    const pr = findArchPier(s, r, c);
    if (pr) return drawArchPierTile(ctx, sx, sy, r, c, pr, t);
    if (lm.curtainRows) {
      for (let i = 0; i < lm.curtainRows.length; i++) {
        const cw = lm.curtainRows[i];
        if (r >= cw.y0 && r <= cw.y1) return drawCurtainWallTile(ctx, sx, sy, r, c, cw);
      }
    }
    void nW; void sW; void wW; void eW; void th;
    // IMPORTANT : retourner false pour laisser RS.drawSolarWall gérer les murs ordinaires (zéro récursion)
    return false;
  }

  /* === 7. RELIEF : HALOS DISCRETS SUR LES PASSAGES & ESCALIERS === */
  function drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, ex) {
    if (tile === T_PASSAGE && ex && ex.psgInfo) {
      const t = (rc && rc.t) || 0, p = osc(t, 2.6, r * 0.5 + c * 0.6);
      if (ex.psgInfo.kind === "stair_up") drawGlow(ctx, sx + 16, sy + 16, 22, P.sunRgb, 0.16 + 0.06 * p);
      else drawGlow(ctx, sx + 16, sy + 16, 18, "66,198,217", 0.12 + 0.05 * p);
    }
    void th;
    return false;
  }

  /* === 8. ARCHES SURPLOMBANTES : ARCHE TRIOMPHALE & GRAND PORTAIL (VRAIES TUILES) === */
  function drawCitadelArch(ctx, ar, camX, camY, t, viewW) {
    const x0 = ar.x0 * T - camX, x1 = (ar.x1 + 1) * T - camX, pw = x1 - x0;
    const isGate = ar.style === "citadel_gate";
    const ay = (ar.y0 - 1) * T - camY + (isGate ? 2 : 5);
    const ah = isGate ? 44 : 38, cx = (x0 + x1) * 0.5;
    if (x1 < -40 || x0 > (viewW || 448) + 40) return;

    fr(ctx, "rgba(64,54,36,0.24)", x0 + 60, ay + ah + 14, pw - 120, 12);
    // Architrave tuile par tuile + parapet sculpté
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
    // Mousses & blasons latéraux
    for (let bx = x0 + 8, i = 0; bx < x1 - 18; bx += 30, i++) {
      if (Math.abs(bx + 10 - cx) < 30) continue;
      sprClean(ctx, (i & 1) ? "r7.em_bush_0" : "r7.em_bush_1", bx, ay - 8, 18, 14);
    }
    sprClean(ctx, "r7.crest_w_1", x0 + 36, ay + 9, 18, 18);
    sprClean(ctx, "r7.crest_w_1", x1 - 54, ay + 9, 18, 18);
    // Liserés laiton de finition
    fr(ctx, P.brLt, x0, ay, pw, 2);
    fr(ctx, P.brHi, x0, ay, pw, 1);
    fr(ctx, P.br, x0, ay + ah - 3, pw, 2);
    fr(ctx, P.ivorySh, x0, ay + ah - 1, pw, 2);

    // Médaillon solaire central : couronne dorée tournante sur citadel_gate + vraies tuiles
    const p = osc(t, 1.9, isGate ? 0.6 : 0), cy = ay + (isGate ? 16 : 15);
    if (isGate) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((t || 0) * 0.16);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * 6.2832;
        ctx.fillStyle = (i & 1) ? P.brLt : P.brHi;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 29, Math.sin(a) * 29);
        ctx.lineTo(Math.cos(a + 0.18) * 18, Math.sin(a + 0.18) * 18);
        ctx.lineTo(Math.cos(a - 0.18) * 18, Math.sin(a - 0.18) * 18);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
      if (!sprClean(ctx, "r7.crest_w_0", cx - 20, cy - 20, 40, 40)) el(ctx, P.brLt, cx, cy, 18, 18);
      sprClean(ctx, "r7.sol_win_r1", cx - 11, cy - 11, 22, 22);
      drawGlow(ctx, cx, cy, 58 + p * 7, P.sunRgb, 0.24 + 0.06 * p);
      drawGlow(ctx, cx, cy, 30 + p * 4, "66,198,217", 0.14 + 0.05 * p);
    } else {
      if (!sprClean(ctx, "r7.crest_w_0", cx - 18, cy - 18, 36, 36)) el(ctx, P.brLt, cx, cy, 16, 16);
      sprClean(ctx, "r7.sol_rose_win", cx - 10, cy - 10, 20, 20);
      drawGlow(ctx, cx, cy, 42 + p * 6, P.sunRgb, 0.18 + 0.06 * p);
    }

    // Lierres émeraude & bannières flottantes réelles
    [x0 + 12, x1 - 30].forEach((vx, i) => {
      sprClean(ctx, i & 1 ? "r7.em_vine_d" : "r7.em_vine_l", vx, ay + ah - 7, 20, 24);
    });
    const sw = Math.round(Math.sin((t || 0) * 2.4) * 1.0);
    sprClean(ctx, "r7.rc_banner_g_2", x0 + 36 + sw, ay + ah - 6, 18, 26);
    sprClean(ctx, "r7.rc_banner_r_2", x1 - 54 - sw, ay + ah - 6, 18, 26);
  }

  /* === 9. AMBIANCE : ARCHES, HALOS & POUSSIÈRES D'OR / ÉMERAUDE === */
  function drawAtmosphere(rc, th) {
    if (!rc || !rc.ctx) return;
    const ctx = rc.ctx, s = rc.session, lm = s && s.landmarks;
    const w = rc.viewW || rc.VIEW_W || 448, h = rc.viewH || rc.VIEW_H || 352;
    const cx = rc.camX || 0, cy = rc.camY || 0, t = rc.t || 0;
    const p = osc(t, 2.0, 0.3);
    if (lm && lm.citadelArches) {
      for (let i = 0; i < lm.citadelArches.length; i++) {
        drawCitadelArch(ctx, lm.citadelArches[i], cx, cy, t, w);
      }
    }
    if (lm && lm.westCitadelTower) {
      const b = lm.westCitadelTower;
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y0 + 0.9) * T - cy, 86 + p * 8, "74,184,125", 0.16 + 0.05 * p);
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, b.y0 * T - cy, 46 + p * 5, P.sunRgb, 0.18 + 0.06 * p);
    }
    if (lm && lm.eastCitadelTower) {
      const b = lm.eastCitadelTower;
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y0 + 0.9) * T - cy, 86 + p * 8, "66,198,217", 0.16 + 0.05 * p);
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, b.y0 * T - cy, 46 + p * 5, P.sunRgb, 0.18 + 0.06 * p);
    }
    if (lm && lm.citadelPlaza) {
      drawGlow(ctx, (lm.citadelPlaza.x + 0.5) * T - cx, (lm.citadelPlaza.y + 0.5) * T - cy, 84 + p * 8, P.sunRgb, 0.13 + 0.05 * p);
    }
    if (lm && lm.bivouacSpot) {
      drawGlow(ctx, (lm.bivouacSpot.x + 0.5) * T - cx, (lm.bivouacSpot.y + 0.5) * T - cy, 52 + p * 6, "255,204,102", 0.16 + 0.06 * p);
    }
    if (lm && lm.citadelObelisks) {
      for (let i = 0; i < lm.citadelObelisks.length; i++) {
        const ob = lm.citadelObelisks[i], po = osc(t, 3.0, i * 0.8);
        drawGlow(ctx, (ob.x + 0.5) * T - cx, (ob.y - 0.3) * T - cy, 38 + po * 5, P.sunRgb, 0.14 + 0.05 * po);
      }
    }
    if (lm && lm.moatSpouts) {
      for (let i = 0; i < lm.moatSpouts.length; i++) {
        const sp = lm.moatSpouts[i];
        drawGlow(ctx, (sp.x + 0.5) * T - cx, (sp.y + 0.7) * T - cy, 34 + p * 4, "168,240,247", 0.10 + 0.04 * p);
      }
    }
    for (let i = 0; i < 16; i++) {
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

  RS.registerZone("ruines_bastion", { drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere });

  WE.RUINES_PARVIS = {
    VERSION: "V8.0-v80z",
    drawMoatSpoutsInTile, drawCitadelPlazaInTile, drawBivouacHearth, drawCitadelObelisk,
    getCitadelTowerCanvas, drawArchPierTile, drawCurtainWallTile, drawCitadelArch,
    drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere
  };
})();
