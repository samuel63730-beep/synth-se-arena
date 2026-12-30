/* BIOME 7 — RUINES OUBLIÉES : Z5 REMPARTS D'IVOIRE (v80y — Vraies Tuiles 5/7)
   3 bastions monumentaux (SO, SE, Tour du Signal NE), 2 courtines crénelées,
   2 arches fortifiées surplombantes, 6 déversoirs turquoise, Rose des Remparts (watchPlaza),
   6 fanaux solaires (signalBeacons) & bannières flottantes en 100 % vraies tuiles r7.*. */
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

  /* === 1. DÉVERSOIRS TURQUOISE DES DOUVES D'IVOIRE (VRAIES TUILES) === */
  function drawMoatSpoutsInTile(ctx, sx, sy, r, c, t, spouts) {
    if (!spouts || !spouts.length) return;
    for (let i = 0; i < spouts.length; i++) {
      const sp = spouts[i];
      if (sp.x !== c || sp.y !== r) continue;
      const p = osc(t, 3.4, i * 1.15);
      const flow = ((t || 0) * 32 + i * 7) % 16;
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

  /* === 2. SOL : EAU TURQUOISE DES DOUVES & OMBRES SOUS PONTS === */
  function drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, th) {
    if (tile !== T_HAZARD) return false;
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    RS.drawSolarWater(ctx, sx, sy, r, c, t, nb, th, s);
    fr(ctx, "rgba(10,72,88,0.14)", sx, sy, T, T);
    const h = tileHash(r, c, 541);
    if ((r + c) % 2 === 0) {
      const drift = ((t || 0) * 16 + (h % 20)) % 32;
      const ly = sy + 8 + (h % 14);
      fr(ctx, "rgba(168,240,247,0.24)", sx + drift, ly, Math.min(9, T - drift), 1.5);
      if (h % 3 === 0) fr(ctx, "rgba(255,240,184,0.20)", sx + ((drift + 11) % 28), ly - 2, 4, 1);
    }
    if (s && getCell(s, r - 1, c) === T_BRIDGE) {
      fr(ctx, "rgba(8,40,54,0.44)", sx, sy, T, 8);
      fr(ctx, "rgba(15,109,130,0.24)", sx, sy + 8, T, 4);
    }
    if (s && getCell(s, r, c - 1) === T_BRIDGE) {
      fr(ctx, "rgba(8,40,54,0.34)", sx, sy, 6, T);
      fr(ctx, "rgba(15,109,130,0.18)", sx + 6, sy, 4, T);
    }
    if (lm && lm.moatSpouts) drawMoatSpoutsInTile(ctx, sx, sy, r, c, t, lm.moatSpouts);
    return true;
  }

  /* === 3. ROSE DES REMPARTS (ESPLANADE DES GUETTEURS) — VRAIES TUILES === */
  function drawWatchPlazaInTile(ctx, sx, sy, r, c, t, wp) {
    const rPx = (wp.r || 3.1) * T;
    if (Math.hypot(c - wp.x, r - wp.y) * T > rPx + T) return;
    const cx = sx + (wp.x - c) * T + 16, cy = sy + (wp.y - r) * T + 16;
    const p = osc(t, 2.0, 0.2), rf = Math.floor((t || 0) * 4) & 3;
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    // Dalle sculptée r7.sol_dais_lg clippée sur le disque
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rPx, 0, 6.2832); ctx.clip();
    if (!sprClean(ctx, "r7.sol_dais_lg", cx - rPx, cy - rPx, rPx * 2, rPx * 2)) el(ctx, P.ivoryHi, cx, cy, rPx, rPx);
    fr(ctx, "rgba(255,244,212,0.16)", cx - rPx, cy - rPx, rPx * 2, rPx * 2);
    ctx.restore();
    // Double anneau bronze & laiton
    ctx.strokeStyle = P.brDk; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 4, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 4, 0, 6.2832); ctx.stroke();
    // Rigole circulaire animée turquoise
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
    ctx.strokeStyle = `rgba(66,198,217,${(0.45 + 0.25 * p).toFixed(2)})`; ctx.lineWidth = 2.4;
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
    // Bague dentée tournante fine en laiton
    ctx.save(); ctx.translate(cx, cy); ctx.rotate((t || 0) * 0.24);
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
    // Médaillon solaire central sol_dais_sm + rune ailée animée
    const cr = rPx * 0.30;
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, cr, 0, 6.2832); ctx.clip();
    if (!sprClean(ctx, "r7.sol_dais_sm", cx - cr, cy - cr, cr * 2, cr * 2)) el(ctx, P.ivory, cx, cy, cr, cr);
    fr(ctx, "rgba(255,244,208,0.18)", cx - cr, cy - cr, cr * 2, cr * 2);
    ctx.restore();
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, cr, 0, 6.2832); ctx.stroke();
    if (!sprClean(ctx, "r7.rune_wing_lit_" + rf, cx - 13, cy - 13, 26, 26)) {
      el(ctx, P.em, cx, cy, rPx * 0.14, rPx * 0.14);
    }
    drawGlow(ctx, cx, cy, rPx * 0.48, P.sunRgb, 0.12 + 0.06 * p);
    drawGlow(ctx, cx, cy, rPx * 0.32, "66,198,217", 0.09 + 0.04 * p);
    ctx.restore();
  }

  /* === 4. FANAUX SOLAIRES EN VRAIES TUILES === */
  function drawSignalBeacon(ctx, sx, sy, r, c, t) {
    const p = osc(t, 4.4, c * 0.9 + r * 0.6);
    const bf = (Math.floor((t || 0) * 8) + r * 3 + c) & 7;
    drawShadow(ctx, sx + 16, sy + 27, 11, 5, 0.30);
    // Socle pierre sculpté (pil_w_1 / ped_l_0)
    if (!sprClean(ctx, "r7.pil_w_1", sx + 4, sy + 12, 24, 18)) {
      sprClean(ctx, "r7.ped_l_0", sx + 4, sy + 12, 24, 18);
    }
    // Grand brasero animé 8 frames au sommet
    if (!sprClean(ctx, K_CBRZ[bf], sx + 4, sy - 18, 24, 38)) {
      fr(ctx, P.brDk, sx + 9, sy - 4, 14, 15);
      fr(ctx, P.brLt, sx + 8, sy - 6, 16, 3);
    }
    el(ctx, `rgba(255,214,108,${(0.55 + 0.28 * p).toFixed(2)})`, sx + 16, sy - 4, 5.5 + p, 7 + p);
    el(ctx, "#fff8d6", sx + 16, sy - 2, 2.5, 3.4);
    drawGlow(ctx, sx + 16, sy - 2, 28 + p * 6, "255,220,124", 0.22 + 0.08 * p);
  }

  function drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th) {
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    let drewBeacon = false;
    if (lm) {
      if (lm.watchPlaza && isPathTile(tile)) drawWatchPlazaInTile(ctx, sx, sy, r, c, t, lm.watchPlaza);
      if (lm.signalBeacons) {
        for (let i = 0; i < lm.signalBeacons.length; i++) {
          const sb = lm.signalBeacons[i];
          if (sb && sb.x === c && sb.y === r) { drawSignalBeacon(ctx, sx, sy, r, c, t); drewBeacon = true; }
        }
      }
    }
    void th;
    // Empêche le scatter de se poser sur un fanal solaire
    return drewBeacon;
  }

  /* === 5. TOURS-BASTIONS EN 100 % VRAIES TUILES (OFFSCREEN 128×128) === */
  const _bastionCache = Object.create(null);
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

  function getBastionTowerCanvas(b, variant) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const rdy = (ready("r7.w_wall_f0") && ready("r7.w_ramp_t") && ready("r7.w_tower_full") && ready("r7.w_tower_rim") &&
      ready("r7.w_cpillar_v") && ready("r7.w_cgate_c") && ready("r7.sol_pav_red_sm") && ready("r7.sol_pav_blue_sm") &&
      ready("r7.sol_bal_t") && ready("r7.sol_rose_win") && ready("r7.em_vine_l")) ? 1 : 0;
    const sig = `bt_vt_${variant}_${b.x0},${b.y0},${b.x1},${b.y1},${rdy}`;
    if (_bastionCache[variant] && _bastionCache[variant].sig === sig) return _bastionCache[variant].canvas;
    if (!rdy) return null;

    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5), fTop = 62;
    const isSignal = variant === "ne";

    // 1. Maçonnerie basse calcaire ivoire
    for (let ty = 52; ty < h; ty += 32) {
      for (let tx = 0; tx < w; tx += 32) {
        const ki = ((tx / 32 | 0) + (ty / 32 | 0)) % 3;
        spr(o, ty < 84 ? "r7.w_wall_b" + ki : "r7.w_wall_f" + ki, tx, ty, 32, 32);
      }
    }
    fr(o, "rgba(255,246,220,0.18)", 0, 52, w, h - 52);

    // 2. Couronne crénelée & toiture réelle selon la variante
    for (let tx = 0; tx < w; tx += 32) {
      const k = tx === 0 ? "r7.w_ramp_tl" : tx + 32 >= w ? "r7.w_ramp_tr" : "r7.w_ramp_t";
      spr(o, k, tx, 18, 32, 32);
      sprClean(o, "r7.sol_bal_t", tx, 6, 32, 16);
    }
    if (variant === "sw") {
      sprClean(o, "r7.sol_pav_red_sm", 4, 14, w - 8, 56);
    } else if (variant === "se") {
      sprClean(o, "r7.sol_pav_blue_sm", 4, 14, w - 8, 56);
    }
    sprClean(o, "r7.em_bush_0", 8, 30, 18, 16);
    sprClean(o, "r7.em_bush_1", w - 26, 32, 18, 16);

    // 3. Tourelle centrale isolée (glacis émeraude/turquoise SO/SE ou doré signal NE)
    if (isSignal) {
      drawTintedTower(o, "r7.w_tower_rim", cx - 29, 0, 58, 66, "rgba(232,184,72,0.34)");
      sprClean(o, "r7.clk_grid", cx - 12, 18, 24, 24);
      sprClean(o, "r7.crest_w_2", cx - 10, 4, 20, 20);
    } else {
      const tint = variant === "se" ? "rgba(24,168,196,0.36)" : "rgba(45,158,108,0.34)";
      drawTintedTower(o, "r7.w_tower_full", cx - 29, 0, 58, 68, tint);
      sprClean(o, "r7.sol_rose_win", cx - 9, 20, 18, 18);
    }

    // 4. Façade : 4 colonnes cannelées, 2 meurtrières/vitraux, portail fortifié & blason
    [2, 34, w - 50, w - 18].forEach(px => sprClean(o, "r7.w_cpillar_v", px, fTop, 16, h - fTop));
    sprClean(o, isSignal ? "r7.sol_win_t0" : "r7.w_cwin_0", 17, fTop + 12, 16, 30);
    sprClean(o, isSignal ? "r7.sol_win_t1" : "r7.w_cwin_1", w - 33, fTop + 12, 16, 30);
    sprClean(o, "r7.w_cgate_c", cx - 21, h - 52, 42, 52);
    sprClean(o, variant === "sw" ? "r7.crest_w_0" : variant === "se" ? "r7.crest_w_1" : "r7.crest_w_2", cx - 11, h - 65, 22, 22);
    sprClean(o, "r7.sol_rose_win", cx - 7, h - 61, 14, 14);

    // 5. Lierre émeraude tombant & filet laiton final
    sprClean(o, "r7.em_vine_l", 10, 54, 18, 22);
    sprClean(o, "r7.em_vine_d", w - 28, 54, 18, 22);
    fr(o, P.brLt, 0, h - 3, w, 1);
    fr(o, P.ivorySh, 0, h - 2, w, 2);
    _bastionCache[variant] = { sig, canvas: cv };
    return cv;
  }

  /* === 6. PILIERS D'ARCHE FORTIFIÉE & COURTINES CRÉNELÉES (VRAIES TUILES) === */
  function findArchPier(s, r, c) {
    const ar = s && s.landmarks && s.landmarks.rampartArches;
    if (!ar) return null;
    for (let i = 0; i < ar.length; i++) {
      if (inBox(ar[i].leftPier, c, r, 0)) return { side: "L", box: ar[i].leftPier, style: ar[i].style };
      if (inBox(ar[i].rightPier, c, r, 0)) return { side: "R", box: ar[i].rightPier, style: ar[i].style };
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
        const p = osc(t, 2.3, pr.side === "L" ? 0 : 1.4);
        sprClean(ctx, "r7.crest_w_2", sx + 6, sy + 2, 20, 20);
        drawGlow(ctx, sx + 16, sy + 12, 18 + p * 3, pr.style === "north" ? "66,198,217" : P.sunRgb, 0.22 + 0.08 * p);
      }
    }
    return true;
  }

  function drawCurtainWallTile(ctx, sx, sy, r, c, cw) {
    const h = tileHash(r, c, 811);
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
    const bastions = [
      { b: lm.southWestBastion, v: "sw", ban: "r7.rc_banner_g_2" },
      { b: lm.southEastBastion, v: "se", ban: "r7.rc_sbanner_g_2" },
      { b: lm.northEastBastion, v: "ne", ban: "r7.rc_banner_r_2" }
    ];
    for (let i = 0; i < bastions.length; i++) {
      const it = bastions[i];
      if (it.b && inBox(it.b, c, r, 0)) {
        const b = it.b, cv = getBastionTowerCanvas(b, it.v);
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
        // Brasero de signal animé au sommet de la Tour NE
        if (it.v === "ne" && r === b.y0 && (c === b.x0 + 1 || c === b.x0 + 2)) {
          const bf = (Math.floor((t || 0) * 8) + c * 3) & 7, p = osc(t, 5.2, c * 0.8);
          const fx = c === b.x0 + 1 ? sx + 22 : sx - 10;
          sprClean(ctx, K_CBRZ[bf], fx, sy - 6, 20, 34);
          drawGlow(ctx, fx + 10, sy + 12, 22 + p * 4, P.sunRgb, 0.24 + 0.08 * p);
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

  /* === 7. RELIEF : HALOS DISCRETS SUR LES ESCALIERS D'ACCÈS === */
  function drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, ex) {
    if (tile === T_PASSAGE && ex && ex.psgInfo) {
      const t = (rc && rc.t) || 0, p = osc(t, 2.6, r * 0.5 + c * 0.6);
      if (ex.psgInfo.kind === "stair_up") drawGlow(ctx, sx + 16, sy + 16, 20, P.sunRgb, 0.14 + 0.06 * p);
      else if (ex.psgInfo.kind === "stair_down") drawGlow(ctx, sx + 16, sy + 16, 18, "66,198,217", 0.12 + 0.05 * p);
    }
    void th;
    return false;
  }

  /* === 8. ARCHES FORTIFIÉES SURPLOMBANTES (VRAIES TUILES) === */
  function drawRampartArch(ctx, ar, camX, camY, t, viewW) {
    const x0 = ar.x0 * T - camX, x1 = (ar.x1 + 1) * T - camX, pw = x1 - x0;
    const ay = (ar.y0 - 1) * T - camY + 5, ah = 38, cx = (x0 + x1) * 0.5;
    if (x1 < -40 || x0 > (viewW || 448) + 40) return;
    fr(ctx, "rgba(64,54,36,0.24)", x0 + 62, ay + ah + 14, pw - 124, 12);
    // Architrave tuile par tuile + parapet sculpté
    let drewAny = false;
    for (let tx = x0, i = 0; tx < x1; tx += T, i++) {
      const tw = Math.min(T, x1 - tx);
      ctx.save(); ctx.beginPath(); ctx.rect(tx, ay, tw, ah); ctx.clip();
      const topOk = spr(ctx, "r7.w_ramp_t", tx, ay - 2, T, 16);
      const midOk = spr(ctx, "r7.w_wall_f" + (i % 3), tx, ay + 10, T, 28);
      if (topOk || midOk) drewAny = true;
      ctx.restore();
      sprClean(ctx, "r7.sol_bal_t", tx, ay - 10, tw, 14);
    }
    if (!drewAny) fr(ctx, P.ivory, x0, ay, pw, ah);
    else fr(ctx, "rgba(255,244,218,0.16)", x0, ay, pw, ah);
    // Mousses & blasons latéraux
    for (let bx = x0 + 8, i = 0; bx < x1 - 18; bx += 30, i++) {
      if (Math.abs(bx + 10 - cx) < 28) continue;
      sprClean(ctx, (i & 1) ? "r7.em_bush_0" : "r7.em_bush_1", bx, ay - 8, 18, 14);
    }
    sprClean(ctx, "r7.crest_w_1", x0 + 36, ay + 8, 18, 18);
    sprClean(ctx, "r7.crest_w_1", x1 - 54, ay + 8, 18, 18);
    // Liserés laiton de finition
    fr(ctx, P.brLt, x0, ay, pw, 2);
    fr(ctx, P.brHi, x0, ay, pw, 1);
    fr(ctx, P.br, x0, ay + ah - 3, pw, 2);
    fr(ctx, P.ivorySh, x0, ay + ah - 1, pw, 2);
    // Médaillon solaire central en vraies tuiles
    const p = osc(t, 2.0, ar.style === "north" ? 1.1 : 0);
    if (!sprClean(ctx, "r7.crest_w_0", cx - 18, ay + 1, 36, 36)) {
      el(ctx, P.brDk, cx, ay + 15, 16, 16);
      el(ctx, P.brLt, cx, ay + 15, 13, 13);
    }
    sprClean(ctx, ar.style === "north" ? "r7.sol_win_r1" : "r7.sol_rose_win", cx - 10, ay + 7, 20, 20);
    drawGlow(ctx, cx, ay + 15, 42 + p * 6, ar.style === "north" ? "66,198,217" : P.sunRgb, 0.18 + 0.06 * p);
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
    const p = osc(t, 2.1, 0.3);
    if (lm && lm.rampartArches) {
      for (let i = 0; i < lm.rampartArches.length; i++) {
        drawRampartArch(ctx, lm.rampartArches[i], cx, cy, t, w);
      }
    }
    if (lm && lm.southWestBastion) {
      const b = lm.southWestBastion;
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y0 + 1.1) * T - cy, 70 + p * 6, "74,184,125", 0.12 + 0.04 * p);
    }
    if (lm && lm.southEastBastion) {
      const b = lm.southEastBastion;
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y0 + 1.1) * T - cy, 70 + p * 6, "66,198,217", 0.12 + 0.04 * p);
    }
    if (lm && lm.northEastBastion) {
      const b = lm.northEastBastion;
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y0 + 0.8) * T - cy, 94 + p * 9, P.sunRgb, 0.24 + 0.08 * p);
    }
    if (lm && lm.watchPlaza) {
      drawGlow(ctx, (lm.watchPlaza.x + 0.5) * T - cx, (lm.watchPlaza.y + 0.5) * T - cy, 78 + p * 7, P.sunRgb, 0.11 + 0.05 * p);
    }
    if (lm && lm.moatSpouts) {
      for (let i = 0; i < lm.moatSpouts.length; i++) {
        const sp = lm.moatSpouts[i];
        drawGlow(ctx, (sp.x + 0.5) * T - cx, (sp.y + 0.7) * T - cy, 34 + p * 4, "168,240,247", 0.10 + 0.04 * p);
      }
    }
    if (lm && lm.signalBeacons) {
      for (let i = 0; i < lm.signalBeacons.length; i++) {
        const sb = lm.signalBeacons[i], ps = osc(t, 3.6, i * 0.9);
        drawGlow(ctx, (sb.x + 0.5) * T - cx, sb.y * T - cy, 46 + ps * 6, P.sunRgb, 0.14 + 0.06 * ps);
      }
    }
    for (let i = 0; i < 14; i++) {
      const sd = (i * 2654435761) >>> 0, tw = osc(t, 1.6 + (i % 4) * 0.35, sd & 63);
      if (tw < 0.26) continue;
      const x = (((sd % w) + t * (7 + (i % 3) * 2) + Math.sin(t * 1.3 + i) * 5 - cx * 0.30) % w + w) % w;
      const y = ((((sd >>> 10) % h) + t * (i % 3 === 0 ? 5 : -3) - cy * 0.30) % h + h) % h;
      ctx.fillStyle = (i % 3 === 0)
        ? `rgba(140,227,168,${Math.min(0.68, (tw - 0.2) * 0.80).toFixed(2)})`
        : `rgba(255,238,168,${Math.min(0.76, (tw - 0.2) * 0.85).toFixed(2)})`;
      ctx.fillRect(Math.round(x), Math.round(y), i % 3 === 0 ? 3 : 2, 2);
    }
    void th;
  }

  RS.registerZone("ruines_remparts", { drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere });

  WE.RUINES_REMPARTS = {
    VERSION: "V8.0-v80y",
    drawMoatSpoutsInTile, drawWatchPlazaInTile, drawSignalBeacon,
    getBastionTowerCanvas, drawArchPierTile, drawCurtainWallTile, drawRampartArch,
    drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere
  };
})();
