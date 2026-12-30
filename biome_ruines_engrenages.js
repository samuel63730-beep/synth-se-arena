/* BIOME 7 — RUINES OUBLIÉES : Z6 GALERIE DES ENGRENAGES (v80y — Vraies Tuiles 5/7)
   Pavillon du Balancier NO, Tour des Transmissions NE, 2 cloisons d'ivoire & laiton,
   2 arches horlogères surplombantes, Grand Mécanisme Solaire (7×7), 5 engrenages encastrés,
   arbres de transmission, 2 roues à aubes, 5 déversoirs turquoise & 4 oculi en vraies tuiles r7.*. */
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

  const { spr, sprClean, ready, tileHash, drawGlow, getCell, getLmIndex, osc } = RH;
  const P = RS.SOLAR_PAL;
  const fr = RS.fr || ((ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); });
  const el = RS.el || ((ctx, col, cx, cy, rx, ry) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(Math.round(cx), Math.round(cy), rx, ry, 0, 0, 6.2832); ctx.fill(); });
  const inBox = RS.inBox || ((b, c, r, pad) => Boolean(b && c >= b.x0 - (pad || 0) && c <= b.x1 + (pad || 0) && r >= b.y0 - (pad || 0) && r <= b.y1 + (pad || 0)));
  const isPathTile = t => t === T_PATH || t === T_CAMP || t === T_ALTAR || t === T_BRIDGE || t === T_FOUNTAIN || t === T_PASSAGE;
  const drawGear = RS.drawBrassGear || (() => {});
  const watKey = t => "r7.cwat_l_c_" + (Math.floor((t || 0) * 4) & 3);

  /* === 1. ROUES À AUBES & DÉVERSOIRS TURQUOISE (VRAIES TUILES) === */
  function drawWaterwheelsInTile(ctx, sx, sy, r, c, t, wheels) {
    if (!wheels || !wheels.length) return;
    for (let i = 0; i < wheels.length; i++) {
      const wh = wheels[i], rPx = (wh.r || 1.35) * T;
      if (Math.hypot(c - wh.x, r - wh.y) * T > rPx + T) continue;
      const cx = sx + (wh.x - c) * T + 16, cy = sy + (wh.y - r) * T + 16;
      const ang = (t || 0) * (wh.speed || 0.72) * (wh.dir || 1) + i * 0.9;
      const p = osc(t, 3.2, i * 1.4);
      ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
      el(ctx, `rgba(168,240,247,${(0.24 + 0.14 * p).toFixed(2)})`, cx, cy + 4, rPx + 6, rPx * 0.72);
      ctx.strokeStyle = `rgba(255,255,255,${(0.30 + 0.22 * p).toFixed(2)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(cx, cy + 2, rPx + 2 + p * 2.5, 0.2, 2.94); ctx.stroke();
      el(ctx, "rgba(10,48,60,0.44)", cx + 2, cy + 5, rPx * 0.92, rPx * 0.88);
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
      for (let j = 0; j < 12; j++) {
        ctx.save(); ctx.rotate((j / 12) * 6.2832);
        fr(ctx, "#5c3b28", -2, 0, 4, rPx - 2);
        fr(ctx, "#8a5a3a", -1, 4, 2, rPx - 8);
        fr(ctx, P.brDk, -5, rPx - 8, 10, 7);
        fr(ctx, "#6f472d", -4, rPx - 7, 8, 5);
        fr(ctx, P.brLt, -5, rPx - 2, 10, 2);
        ctx.restore();
      }
      ctx.strokeStyle = P.brDk; ctx.lineWidth = 6.5;
      ctx.beginPath(); ctx.arc(0, 0, rPx * 0.72, 0, 6.2832); ctx.stroke();
      ctx.strokeStyle = P.br; ctx.lineWidth = 4.2;
      ctx.beginPath(); ctx.arc(0, 0, rPx * 0.72, 0, 6.2832); ctx.stroke();
      ctx.strokeStyle = P.brLt; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(0, 0, rPx * 0.74, 0, 6.2832); ctx.stroke();
      el(ctx, P.brDk, 0, 0, 9.5, 9.5);
      el(ctx, P.brLt, 0, 0, 7.2, 7.2);
      if (!sprClean(ctx, "r7.crest_w_2", -6, -6, 12, 12)) {
        el(ctx, P.watLt, 0, 0, 4.2, 4.2);
      }
      el(ctx, P.brHi, -1, -1, 1.8, 1.8);
      ctx.restore();
      for (let k = 0; k < 4; k++) {
        const sp = ((t || 0) * 2.4 + k * 0.65 + i) % 1;
        const sx0 = cx + (k & 1 ? 1 : -1) * (rPx * 0.78 + sp * 7);
        const sy0 = cy + (k < 2 ? 1 : -0.4) * (4 + sp * 10);
        ctx.fillStyle = `rgba(232,252,255,${((1 - sp) * 0.75).toFixed(2)})`;
        ctx.fillRect(Math.round(sx0 - 1), Math.round(sy0 - 1), 3, 2);
      }
      ctx.restore();
    }
  }

  function drawTurbineSpoutsInTile(ctx, sx, sy, r, c, t, spouts) {
    if (!spouts || !spouts.length) return;
    for (let i = 0; i < spouts.length; i++) {
      const sp = spouts[i];
      if (sp.x !== c || sp.y !== r) continue;
      const p = osc(t, 3.6, i * 1.15);
      const flow = ((t || 0) * 32 + i * 7) % 16;
      // Bouche sculptée (grille + blason) sur la margelle Nord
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
      el(ctx, `rgba(224,252,255,${(0.65 + 0.25 * p).toFixed(2)})`, sx + 16, sy + 24, 9 + p * 2, 4 + p);
      el(ctx, "#ffffff", sx + 16, sy + 23, 4.5, 2.2);
      ctx.strokeStyle = `rgba(168,240,247,${(0.32 + 0.24 * p).toFixed(2)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(sx + 16, sy + 24, 12 + p * 3.2, 5.4 + p * 1.2, 0, 0, 6.2832); ctx.stroke();
    }
  }

  /* === 2. SOL : BASSINS DE TURBINES TURQUOISE & OMBRES SOUS PONTS === */
  function drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, th) {
    if (tile !== T_HAZARD) return false;
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    RS.drawSolarWater(ctx, sx, sy, r, c, t, nb, th, s);
    fr(ctx, "rgba(10,64,78,0.16)", sx, sy, T, T);
    const h = tileHash(r, c, 677);
    if ((r + c) % 2 === 0) {
      const drift = ((t || 0) * 18 + (h % 20)) % 32;
      const ly = sy + 8 + (h % 14);
      fr(ctx, "rgba(168,240,247,0.26)", sx + drift, ly, Math.min(9, T - drift), 1.5);
      if (h % 3 === 0) fr(ctx, "rgba(255,240,184,0.22)", sx + ((drift + 11) % 28), ly - 2, 4, 1);
    }
    if (s && getCell(s, r - 1, c) === T_BRIDGE) {
      fr(ctx, "rgba(8,40,54,0.44)", sx, sy, T, 8);
      fr(ctx, "rgba(15,109,130,0.24)", sx, sy + 8, T, 4);
    }
    if (s && getCell(s, r, c - 1) === T_BRIDGE) {
      fr(ctx, "rgba(8,40,54,0.34)", sx, sy, 6, T);
      fr(ctx, "rgba(15,109,130,0.18)", sx + 6, sy, 4, T);
    }
    if (lm && lm.waterwheels) drawWaterwheelsInTile(ctx, sx, sy, r, c, t, lm.waterwheels);
    if (lm && lm.turbineSpouts) drawTurbineSpoutsInTile(ctx, sx, sy, r, c, t, lm.turbineSpouts);
    return true;
  }

  /* === 3. ARBRES DE TRANSMISSION, ENGRENAGES ENCASTRÉS & GRAND MÉCANISME (VRAIES TUILES) === */
  function drawTransmissionShaftsInTile(ctx, sx, sy, r, c, t, shafts) {
    if (!shafts || !shafts.length) return false;
    let hit = false;
    for (let i = 0; i < shafts.length; i++) {
      const sh = shafts[i];
      if (!inBox(sh, c, r, 0)) continue;
      hit = true;
      const pulsePos = ((t || 0) * 42 + i * 17) % 32;
      if (sh.orient === "h") {
        ctx.save(); ctx.beginPath(); ctx.rect(sx, sy + 10, T, 12); ctx.clip();
        if (!sprClean(ctx, "r7.mech_s_" + ((c + i) % 3), sx, sy + 8, T, 16)) {
          fr(ctx, "#2b251c", sx, sy + 11, T, 10);
        }
        sprClean(ctx, "r7.clk_bframe_t", sx, sy + 9, T, 4);
        ctx.globalAlpha = 0.55;
        sprClean(ctx, "r7.floor_grate_1", sx, sy + 10, T, 12);
        ctx.globalAlpha = 1;
        ctx.restore();
        fr(ctx, P.brDk, sx, sy + 13, T, 6);
        fr(ctx, P.br, sx, sy + 14, T, 3);
        fr(ctx, P.brHi, sx, sy + 14, T, 1);
        fr(ctx, "rgba(66,198,217,0.82)", sx + pulsePos, sy + 15, Math.min(6, T - pulsePos), 2);
        fr(ctx, "#fff6d6", sx + ((pulsePos + 2) % 28), sy + 15, 2, 1);
      } else {
        ctx.save(); ctx.beginPath(); ctx.rect(sx + 10, sy, 12, T); ctx.clip();
        if (!sprClean(ctx, "r7.mech_s_" + ((r + i) % 3), sx + 8, sy, 16, T)) {
          fr(ctx, "#2b251c", sx + 11, sy, 10, T);
        }
        sprClean(ctx, "r7.clk_bframe_l", sx + 9, sy, 4, T);
        ctx.globalAlpha = 0.55;
        sprClean(ctx, "r7.floor_grate_1", sx + 10, sy, 12, T);
        ctx.globalAlpha = 1;
        ctx.restore();
        fr(ctx, P.brDk, sx + 13, sy, 6, T);
        fr(ctx, P.br, sx + 14, sy, 3, T);
        fr(ctx, P.brHi, sx + 14, sy, 1, T);
        fr(ctx, "rgba(66,198,217,0.82)", sx + 15, sy + pulsePos, 2, Math.min(6, T - pulsePos));
        fr(ctx, "#fff6d6", sx + 15, sy + ((pulsePos + 2) % 28), 1, 2);
      }
    }
    return hit;
  }

  function drawFloorGearsInTile(ctx, sx, sy, r, c, t, gears) {
    if (!gears || !gears.length) return false;
    let hit = false;
    for (let i = 0; i < gears.length; i++) {
      const g = gears[i], rPx = (g.r || 1.2) * T;
      if (Math.hypot(c - g.x, r - g.y) * T > rPx + T) continue;
      if (Math.hypot(c - g.x, r - g.y) <= (g.r || 1.2) + 0.15) hit = true;
      const cx = sx + (g.x - c) * T + 16, cy = sy + (g.y - r) * T + 16;
      const ang = (t || 0) * (g.speed || 0.44) * (g.dir || 1) + i * 0.7;
      ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
      // Fosse circulaire encastrée en pierre sombre + engrenage laiton + grille mécanique réelle
      el(ctx, P.ivorySh, cx, cy, rPx + 4, rPx + 4);
      el(ctx, "#162428", cx, cy, rPx + 1, rPx + 1);
      drawGear(ctx, cx, cy, rPx * 0.94, ang, 0.96, osc(t, 2.0, i));
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rPx, 0, 6.2832); ctx.clip();
      ctx.globalAlpha = 0.62;
      if (!sprClean(ctx, "r7.clk_grid", sx, sy, T, T)) {
        sprClean(ctx, "r7.floor_grate_0", sx, sy, T, T);
      }
      ctx.globalAlpha = 1;
      el(ctx, "rgba(66,198,217,0.14)", cx, cy, rPx * 0.88, rPx * 0.88);
      ctx.restore();
      ctx.strokeStyle = P.brDk; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx, cy, rPx + 2.5, 0, 6.2832); ctx.stroke();
      ctx.strokeStyle = P.brLt; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(cx, cy, rPx + 2.5, 0, 6.2832); ctx.stroke();
      ctx.restore();
    }
    return hit;
  }

  function drawHorologyPlazaInTile(ctx, sx, sy, r, c, t, hp) {
    const rPx = (hp.r || 3.15) * T;
    if (Math.hypot(c - hp.x, r - hp.y) * T > rPx + T) return;
    const cx = sx + (hp.x - c) * T + 16, cy = sy + (hp.y - r) * T + 16;
    const p = osc(t, 2.0, 0.35), rf = Math.floor((t || 0) * 4) & 3;
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    // Dalle principale sculptée r7.sol_dais_lg clippée sur le disque
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rPx, 0, 6.2832); ctx.clip();
    if (!sprClean(ctx, "r7.sol_dais_lg", cx - rPx, cy - rPx, rPx * 2, rPx * 2)) el(ctx, P.ivoryHi, cx, cy, rPx, rPx);
    fr(ctx, "rgba(255,244,212,0.16)", cx - rPx, cy - rPx, rPx * 2, rPx * 2);
    ctx.restore();
    ctx.strokeStyle = P.brDk; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 4, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 4, 0, 6.2832); ctx.stroke();
    // Anneau hydraulique turquoise animé en vraie tuile défilante
    ctx.strokeStyle = P.watDeep; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.74, 0, 6.2832); ctx.stroke();
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.74 + 2.8, 0, 6.2832);
    ctx.arc(cx, cy, rPx * 0.74 - 2.8, 0, 6.2832, true);
    ctx.clip();
    const wk = watKey(t), off = ((t || 0) * 16) % T;
    spr(ctx, wk, sx, sy + off - T, T, T);
    spr(ctx, wk, sx, sy + off, T, T);
    ctx.restore();
    ctx.strokeStyle = `rgba(66,198,217,${(0.45 + 0.25 * p).toFixed(2)})`; ctx.lineWidth = 2.4;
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
    // Double roue dentée contre-rotative visible sous un disque de grille fine
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.60, 0, 6.2832); ctx.clip();
    el(ctx, "rgba(22,36,40,0.72)", cx, cy, rPx * 0.60, rPx * 0.60);
    drawGear(ctx, cx, cy, rPx * 0.56, (t || 0) * 0.28, 0.94, p);
    drawGear(ctx, cx, cy, rPx * 0.36, -(t || 0) * 0.52, 0.96, 1 - p);
    ctx.globalAlpha = 0.44;
    sprClean(ctx, "r7.clk_grid", sx, sy, T, T);
    ctx.globalAlpha = 1;
    ctx.restore();
    // Cœur sculpté sol_dais_sm + rune d'arche animée
    const cr = rPx * 0.25;
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, cr, 0, 6.2832); ctx.clip();
    if (!sprClean(ctx, "r7.sol_dais_sm", cx - cr, cy - cr, cr * 2, cr * 2)) el(ctx, P.ivory, cx, cy, cr, cr);
    fr(ctx, "rgba(255,244,208,0.18)", cx - cr, cy - cr, cr * 2, cr * 2);
    ctx.restore();
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, cr, 0, 6.2832); ctx.stroke();
    if (!sprClean(ctx, "r7.rune_arch_lit_" + rf, cx - 12, cy - 12, 24, 24)) {
      el(ctx, P.em, cx, cy, rPx * 0.12, rPx * 0.12);
    }
    drawGlow(ctx, cx, cy, rPx * 0.52, P.sunRgb, 0.14 + 0.06 * p);
    drawGlow(ctx, cx, cy, rPx * 0.36, "66,198,217", 0.10 + 0.05 * p);
    ctx.restore();
  }

  function drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th) {
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    let onMech = false;
    if (lm) {
      if (lm.transmissionShafts && drawTransmissionShaftsInTile(ctx, sx, sy, r, c, t, lm.transmissionShafts)) onMech = true;
      if (lm.floorGears && drawFloorGearsInTile(ctx, sx, sy, r, c, t, lm.floorGears)) onMech = true;
      if (lm.horologyPlaza && isPathTile(tile)) drawHorologyPlazaInTile(ctx, sx, sy, r, c, t, lm.horologyPlaza);
    }
    void th;
    // Empêche drawSolarScatter de poser des cailloux/fleurs sur les engrenages/arbres sans décor standard
    const idx = getLmIndex(s);
    const hasDecor = Boolean(idx && idx.byKey && idx.byKey[c + "," + r]);
    return onMech && !hasDecor;
  }

  /* === 4. STRUCTURES MONUMENTALES EN 100 % VRAIES TUILES (OFFSCREEN 128×128) === */
  const _structCache = Object.create(null);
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

  function getPendulumPavilionCanvas(b) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const rdy = (ready("r7.w_wall_f0") && ready("r7.w_ramp_t") && ready("r7.sol_pav_blue_sm") && ready("r7.w_tower_full") &&
      ready("r7.w_cpillar_v") && ready("r7.w_cgate_o") && ready("r7.sol_win_t0") && ready("r7.clk_cons_0") && ready("r7.em_vine_l")) ? 1 : 0;
    const sig = `pp_vt_${b.x0},${b.y0},${b.x1},${b.y1},${rdy}`;
    if (_structCache.pend && _structCache.pend.sig === sig) return _structCache.pend.canvas;
    if (!rdy) return null;
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5), fTop = 62;
    for (let ty = 52; ty < h; ty += 32) {
      for (let tx = 0; tx < w; tx += 32) {
        const ki = ((tx / 32 | 0) + (ty / 32 | 0)) % 3;
        spr(o, ty < 84 ? "r7.w_wall_b" + ki : "r7.w_wall_f" + ki, tx, ty, 32, 32);
      }
    }
    fr(o, "rgba(255,246,220,0.18)", 0, 52, w, h - 52);
    for (let tx = 0; tx < w; tx += 32) {
      spr(o, tx === 0 ? "r7.w_ramp_tl" : tx + 32 >= w ? "r7.w_ramp_tr" : "r7.w_ramp_t", tx, 18, 32, 32);
    }
    sprClean(o, "r7.sol_pav_blue_sm", 4, 14, w - 8, 56);
    sprClean(o, "r7.em_bush_0", 8, 30, 18, 16);
    sprClean(o, "r7.em_bush_1", w - 26, 32, 18, 16);
    drawTintedTower(o, "r7.w_tower_full", cx - 29, 0, 58, 68, "rgba(24,168,196,0.34)");
    sprClean(o, "r7.sol_rose_win", cx - 9, 20, 18, 18);
    // Façade : 4 colonnes, 2 vitraux, grande arche ouverte pour le balancier oscillant
    [2, 34, w - 50, w - 18].forEach(px => sprClean(o, "r7.w_cpillar_v", px, fTop, 16, h - fTop));
    sprClean(o, "r7.sol_win_t0", 17, fTop + 12, 16, 30);
    sprClean(o, "r7.sol_win_t1", w - 33, fTop + 12, 16, 30);
    fr(o, "#16242a", cx - 18, fTop + 12, 36, h - fTop - 14);
    sprClean(o, "r7.w_cgate_o", cx - 21, h - 52, 42, 52);
    sprClean(o, "r7.crest_w_0", cx - 10, h - 66, 20, 20);
    sprClean(o, "r7.clk_cons_0", cx - 14, h - 18, 28, 14);
    sprClean(o, "r7.em_vine_l", 10, 54, 18, 22);
    sprClean(o, "r7.em_vine_d", w - 28, 54, 18, 22);
    fr(o, P.brLt, 0, h - 3, w, 1);
    fr(o, P.ivorySh, 0, h - 2, w, 2);
    _structCache.pend = { sig, canvas: cv };
    return cv;
  }

  function getTurbineTowerCanvas(b) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const rdy = (ready("r7.w_wall_f0") && ready("r7.w_ramp_t") && ready("r7.sol_pav_red_sm") && ready("r7.w_tower_rim") &&
      ready("r7.w_cpillar_v") && ready("r7.clk_pipe_v") && ready("r7.clk_cond_v") && ready("r7.clk_pipe_box") &&
      ready("r7.clk_vat_t") && ready("r7.clk_grid") && ready("r7.em_vine_l")) ? 1 : 0;
    const sig = `tt_vt_${b.x0},${b.y0},${b.x1},${b.y1},${rdy}`;
    if (_structCache.turb && _structCache.turb.sig === sig) return _structCache.turb.canvas;
    if (!rdy) return null;
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5), fTop = 62;
    for (let ty = 52; ty < h; ty += 32) {
      for (let tx = 0; tx < w; tx += 32) {
        const ki = ((tx / 32 | 0) + (ty / 32 | 0)) % 3;
        spr(o, ty < 84 ? "r7.w_wall_b" + ki : "r7.w_wall_f" + ki, tx, ty, 32, 32);
      }
    }
    fr(o, "rgba(255,246,220,0.18)", 0, 52, w, h - 52);
    for (let tx = 0; tx < w; tx += 32) {
      spr(o, tx === 0 ? "r7.w_ramp_tl" : tx + 32 >= w ? "r7.w_ramp_tr" : "r7.w_ramp_t", tx, 18, 32, 32);
    }
    sprClean(o, "r7.sol_pav_red_sm", 4, 14, w - 8, 56);
    drawTintedTower(o, "r7.w_tower_rim", cx - 29, 0, 58, 66, "rgba(226,178,66,0.34)");
    sprClean(o, "r7.clk_grid", cx - 12, 18, 24, 24);
    sprClean(o, "r7.crest_w_2", cx - 10, 4, 20, 20);
    // Façade : 2 colonnes externes, conduits, baie mécanique & cuves turquoise latérales
    [2, w - 18].forEach(px => sprClean(o, "r7.w_cpillar_v", px, fTop, 16, h - fTop));
    sprClean(o, "r7.clk_pipe_v", 15, fTop + 4, 14, h - fTop - 8);
    sprClean(o, "r7.clk_cond_v", w - 34, fTop + 4, 20, h - fTop - 8);
    sprClean(o, "r7.clk_pipe_box", cx - 28, fTop + 8, 56, h - fTop - 12);
    fr(o, "#15262e", 30, fTop + 12, w - 60, h - fTop - 18);
    sprClean(o, "r7.clk_vat_t", 28, fTop + 16, 16, 36);
    sprClean(o, "r7.clk_vat_t", w - 44, fTop + 16, 16, 36);
    sprClean(o, "r7.em_vine_l", 10, 54, 18, 22);
    sprClean(o, "r7.em_vine_d", w - 28, 54, 18, 22);
    fr(o, P.brLt, 0, h - 3, w, 1);
    fr(o, P.ivorySh, 0, h - 2, w, 2);
    _structCache.turb = { sig, canvas: cv };
    return cv;
  }

  /* === 5. PILIERS D'ARCHES & CLOISONS HORLOGÈRES (VRAIES TUILES) === */
  function findArchPier(s, r, c) {
    const ar = s && s.landmarks && s.landmarks.clockworkArches;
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
        const p = osc(t, 2.4, pr.side === "L" ? 0 : 1.5);
        sprClean(ctx, "r7.crest_w_2", sx + 6, sy + 2, 20, 20);
        drawGlow(ctx, sx + 16, sy + 12, 18 + p * 3, pr.style === "north" ? "66,198,217" : P.sunRgb, 0.22 + 0.08 * p);
      }
    }
    return true;
  }

  function drawDividerWallTile(ctx, sx, sy, r, c, dv) {
    const h = tileHash(r, c, 853);
    if (r === dv.y0) {
      fr(ctx, P.ivoryMid, sx, sy, T, T);
      spr(ctx, "r7.w_ramp_t", sx, sy, T, T);
      fr(ctx, "rgba(255,246,222,0.18)", sx, sy, T, T);
      sprClean(ctx, "r7.sol_bal_t", sx, sy, T, 16);
      sprClean(ctx, "r7.clk_bframe_t", sx, sy + 16, T, 10);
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
        sprClean(ctx, (c % 6 === 1) ? "r7.sol_win_0" : "r7.sol_win_t0", sx + 8, sy + 2, 16, 26);
      } else if (c % 3 === 2) {
        if (!sprClean(ctx, "r7.mech_w_" + (h % 6), sx + 6, sy + 6, 20, 20)) {
          sprClean(ctx, "r7.clk_grid", sx + 6, sy + 6, 20, 20);
        }
      } else if (h % 3 === 0) {
        sprClean(ctx, (h & 1) ? "r7.em_vine_l" : "r7.em_vine_d", sx + (h % 6), sy - 2, 22, 26);
      }
    }
    return true;
  }

  function drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) {
    const lm = s && s.landmarks;
    if (!lm) return false;
    // 1. Pavillon du Balancier (NO)
    if (lm.pendulumPavilion && inBox(lm.pendulumPavilion, c, r, 0)) {
      const b = lm.pendulumPavilion, cv = getPendulumPavilionCanvas(b);
      if (cv) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(cv, (c - b.x0) * T, (r - b.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
      } else {
        spr(ctx, "r7.w_wall_f" + ((r + c) % 3), sx, sy, T, T);
        fr(ctx, "rgba(255,244,218,0.18)", sx, sy, T, T);
      }
      if (r >= b.y0 + 2 && (c === b.x0 + 1 || c === b.x0 + 2)) {
        const px0 = (b.x0 + 2) * T, py0 = (b.y0 + 2) * T + 8;
        const originX = sx + (px0 - c * T), originY = sy + (py0 - r * T);
        const swing = Math.sin((t || 0) * 2.2) * 0.34;
        ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
        drawGear(ctx, originX, originY, 9, -(t || 0) * 0.8, 0.9, osc(t, 2.2, 0));
        ctx.translate(originX, originY); ctx.rotate(swing);
        fr(ctx, P.brDk, -2, 0, 4, 42);
        fr(ctx, P.brHi, -1, 0, 2, 42);
        el(ctx, P.brDk, 0, 42, 9.5, 9.5);
        el(ctx, P.brLt, 0, 42, 7.2, 7.2);
        el(ctx, P.watHi, -1, 41, 3.0, 3.0);
        ctx.restore();
      }
      if (r === b.y1 - 1 && (c === b.x0 || c === b.x1)) {
        const sw = Math.round(Math.sin((t || 0) * 2.3 + c * 0.7) * 1.0);
        sprClean(ctx, "r7.rc_banner_g_2", sx + 6 + sw, sy + 4, 20, 28);
      }
      return true;
    }
    // 2. Tour des Transmissions (NE)
    if (lm.turbineTower && inBox(lm.turbineTower, c, r, 0)) {
      const b = lm.turbineTower, cv = getTurbineTowerCanvas(b);
      if (cv) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(cv, (c - b.x0) * T, (r - b.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
      } else {
        spr(ctx, "r7.w_wall_f" + ((r + c) % 3), sx, sy, T, T);
        fr(ctx, "rgba(255,244,218,0.18)", sx, sy, T, T);
      }
      if (r >= b.y0 + 2 && (c === b.x0 + 1 || c === b.x0 + 2)) {
        const bx = sx + ((b.x0 + 2) * T - c * T), by = sy + ((b.y0 + 3) * T - r * T);
        ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
        drawGear(ctx, bx - 10, by - 4, 18, (t || 0) * 0.9, 1, osc(t, 2.2, 0));
        drawGear(ctx, bx + 11, by + 6, 13, -(t || 0) * 1.24, 1, osc(t, 2.2, 1.4));
        ctx.globalAlpha = 0.30;
        sprClean(ctx, "r7.clk_grid", sx, sy, T, T);
        ctx.globalAlpha = 1;
        ctx.restore();
      }
      if (r === b.y1 - 1 && (c === b.x0 || c === b.x1)) {
        const sw = Math.round(Math.sin((t || 0) * 2.3 + c * 0.7 + 1.2) * 1.0);
        sprClean(ctx, "r7.rc_banner_r_2", sx + 6 + sw, sy + 4, 20, 28);
      }
      return true;
    }
    const pr = findArchPier(s, r, c);
    if (pr) return drawArchPierTile(ctx, sx, sy, r, c, pr, t);
    if (lm.galleryDividers) {
      for (let i = 0; i < lm.galleryDividers.length; i++) {
        const dv = lm.galleryDividers[i];
        if (r >= dv.y0 && r <= dv.y1) return drawDividerWallTile(ctx, sx, sy, r, c, dv);
      }
    }
    void nW; void sW; void wW; void eW; void th;
    // IMPORTANT : retourner false pour laisser RS.drawSolarWall gérer les murs extérieurs (zéro récursion)
    return false;
  }

  /* === 6. RELIEF : HALOS DISCRETS SUR LES ESCALIERS === */
  function drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, ex) {
    if (tile === T_PASSAGE && ex && ex.psgInfo) {
      const t = (rc && rc.t) || 0, p = osc(t, 2.6, r * 0.5 + c * 0.6);
      if (ex.psgInfo.kind === "stair_up") drawGlow(ctx, sx + 16, sy + 16, 20, P.sunRgb, 0.14 + 0.06 * p);
      else if (ex.psgInfo.kind === "stair_down") drawGlow(ctx, sx + 16, sy + 16, 18, "66,198,217", 0.12 + 0.05 * p);
    }
    void th;
    return false;
  }

  /* === 7. ARCHES HORLOGÈRES SURPLOMBANTES (VRAIES TUILES) === */
  function drawClockworkArch(ctx, ar, camX, camY, t, viewW) {
    const x0 = ar.x0 * T - camX, x1 = (ar.x1 + 1) * T - camX, pw = x1 - x0;
    const ay = (ar.y0 - 1) * T - camY + 5, ah = 38, cx = (x0 + x1) * 0.5;
    if (x1 < -40 || x0 > (viewW || 448) + 40) return;
    fr(ctx, "rgba(48,44,32,0.24)", x0 + 62, ay + ah + 14, pw - 124, 12);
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
    for (let bx = x0 + 8, i = 0; bx < x1 - 18; bx += 30, i++) {
      if (Math.abs(bx + 10 - cx) < 28) continue;
      sprClean(ctx, (i & 1) ? "r7.em_bush_0" : "r7.em_bush_1", bx, ay - 8, 18, 14);
    }
    sprClean(ctx, "r7.crest_w_1", x0 + 36, ay + 8, 18, 18);
    sprClean(ctx, "r7.crest_w_1", x1 - 54, ay + 8, 18, 18);
    fr(ctx, P.brLt, x0, ay, pw, 2);
    fr(ctx, P.brHi, x0, ay, pw, 1);
    fr(ctx, P.br, x0, ay + ah - 3, pw, 2);
    fr(ctx, P.ivorySh, x0, ay + ah - 1, pw, 2);
    // Rosace d'horlogerie tournante + blason & rosace réels au sommet
    const p = osc(t, 2.0, ar.style === "north" ? 1.1 : 0);
    drawGear(ctx, cx, ay + 15, 20, (t || 0) * (ar.style === "north" ? -0.55 : 0.45), 0.94, p);
    sprClean(ctx, "r7.crest_w_0", cx - 14, ay + 1, 28, 28);
    sprClean(ctx, "r7.sol_rose_win", cx - 8, ay + 7, 16, 16);
    drawGlow(ctx, cx, ay + 15, 44 + p * 6, ar.style === "north" ? "66,198,217" : P.sunRgb, 0.19 + 0.06 * p);
    [x0 + 12, x1 - 30].forEach((vx, i) => {
      sprClean(ctx, i & 1 ? "r7.em_vine_d" : "r7.em_vine_l", vx, ay + ah - 7, 20, 24);
    });
    const sw = Math.round(Math.sin((t || 0) * 2.4 + 0.4) * 1.0);
    sprClean(ctx, "r7.rc_banner_g_2", x0 + 36 + sw, ay + ah - 6, 18, 26);
    sprClean(ctx, "r7.rc_banner_r_2", x1 - 54 - sw, ay + ah - 6, 18, 26);
  }

  /* === 8. AMBIANCE : ARCHES, VOILE DOUX, 4 OCULI, HALOS & POUSSIÈRES === */
  function drawAtmosphere(rc, th) {
    if (!rc || !rc.ctx) return;
    const ctx = rc.ctx, s = rc.session, lm = s && s.landmarks;
    const w = rc.viewW || rc.VIEW_W || 448, h = rc.viewH || rc.VIEW_H || 352;
    const cx = rc.camX || 0, cy = rc.camY || 0, t = rc.t || 0;
    const p = osc(t, 2.1, 0.3);
    ctx.save();
    if (lm && lm.clockworkArches) {
      for (let i = 0; i < lm.clockworkArches.length; i++) {
        drawClockworkArch(ctx, lm.clockworkArches[i], cx, cy, t, w);
      }
    }
    fr(ctx, "rgba(20,54,62,0.10)", 0, 0, w, h);
    if (lm && lm.oculi) {
      for (let i = 0; i < lm.oculi.length; i++) {
        const oc = lm.oculi[i], ox = (oc.x + 0.5) * T - cx, oy = (oc.y + 0.5) * T - cy;
        const rad = (oc.r || 2.4) * T, po = osc(t, 1.6, i * 1.1);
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
        drawGlow(ctx, ox, oy, rad * 0.50, "168,240,247", 0.10 + 0.04 * po);
      }
    }
    const idx = getLmIndex(s), L = idx ? idx.lights : [];
    for (let i = 0; i < L.length; i++) {
      const l = L[i], lx = l.x * T + 16 - cx, ly = l.y * T + 12 - cy;
      if (lx < -80 || lx > w + 80 || ly < -80 || ly > h + 80) continue;
      const pl = osc(t, 3.0, l.x * 0.7 + l.y * 0.5);
      drawGlow(ctx, lx, ly, 40 + pl * 6, "255,216,120", 0.18 + 0.06 * pl);
    }
    if (lm && lm.pendulumPavilion) {
      const b = lm.pendulumPavilion;
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y0 + 1.2) * T - cy, 74 + p * 6, "66,198,217", 0.14 + 0.05 * p);
    }
    if (lm && lm.turbineTower) {
      const b = lm.turbineTower;
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y0 + 1.2) * T - cy, 78 + p * 7, P.sunRgb, 0.18 + 0.06 * p);
    }
    if (lm && lm.horologyPlaza) {
      drawGlow(ctx, (lm.horologyPlaza.x + 0.5) * T - cx, (lm.horologyPlaza.y + 0.5) * T - cy, 82 + p * 7, P.sunRgb, 0.12 + 0.05 * p);
    }
    if (lm && lm.turbineSpouts) {
      for (let i = 0; i < lm.turbineSpouts.length; i++) {
        const sp = lm.turbineSpouts[i];
        drawGlow(ctx, (sp.x + 0.5) * T - cx, (sp.y + 0.7) * T - cy, 34 + p * 4, "168,240,247", 0.11 + 0.04 * p);
      }
    }
    for (let i = 0; i < 18; i++) {
      const sd = (i * 2654435761) >>> 0, tw = osc(t, 1.5 + (i % 4) * 0.35, sd & 63);
      if (tw < 0.24) continue;
      const x = (((sd % w) + t * (7 + (i % 3) * 2) + Math.sin(t * 1.2 + i) * 5 - cx * 0.28) % w + w) % w;
      const y = ((((sd >>> 10) % h) + t * (i % 3 === 0 ? 4 : -4) - cy * 0.28) % h + h) % h;
      if (i % 3 === 0) ctx.fillStyle = `rgba(255,238,168,${Math.min(0.76, (tw - 0.2) * 0.85).toFixed(2)})`;
      else if (i % 3 === 1) ctx.fillStyle = `rgba(168,240,247,${Math.min(0.68, (tw - 0.2) * 0.80).toFixed(2)})`;
      else ctx.fillStyle = `rgba(140,227,168,${Math.min(0.64, (tw - 0.2) * 0.78).toFixed(2)})`;
      ctx.fillRect(Math.round(x), Math.round(y), i % 3 === 0 ? 2 : 3, 2);
    }
    ctx.restore();
    void th;
  }

  RS.registerZone("ruines_engrenages", {
    drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere, replaceAtmosphere: true
  });

  WE.RUINES_ENGRENAGES = {
    VERSION: "V8.0-v80y",
    drawWaterwheelsInTile, drawTurbineSpoutsInTile, drawTransmissionShaftsInTile,
    drawFloorGearsInTile, drawHorologyPlazaInTile,
    getPendulumPavilionCanvas, getTurbineTowerCanvas,
    drawArchPierTile, drawDividerWallTile, drawClockworkArch,
    drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere
  };
})();
