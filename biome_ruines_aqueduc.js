/* BIOME 7 — RUINES OUBLIÉES : Z2 AQUEDUC SOLAIRE (v80v — Vraies Tuiles 2/7)
   Château d'Eau Solaire, Tour de Prise d'Eau NO, 2 arches surplombantes irriguées,
   piliers & déversoirs, roues à aubes, cascades turquoise & rosace de l'Écluse en vraies tuiles r7.*. */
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

  const { spr, sprClean, ready, tileHash, drawGlow, getCell, osc } = RH;
  const P = RS.SOLAR_PAL;
  const fr = RS.fr || ((ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); });
  const el = RS.el || ((ctx, col, cx, cy, rx, ry) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(Math.round(cx), Math.round(cy), rx, ry, 0, 0, 6.2832); ctx.fill(); });
  const inBox = RS.inBox || ((b, c, r, pad) => Boolean(b && c >= b.x0 - (pad || 0) && c <= b.x1 + (pad || 0) && r >= b.y0 - (pad || 0) && r <= b.y1 + (pad || 0)));
  const isPathTile = t => t === T_PATH || t === T_CAMP || t === T_ALTAR || t === T_BRIDGE || t === T_FOUNTAIN || t === T_PASSAGE;
  const watKey = t => "r7.cwat_l_c_" + (Math.floor((t || 0) * 3) & 3);

  /* === 1. ROUES À AUBES EN LAITON & GRILLE MÉCANIQUE (CLIPPÉES PAR TUILE) === */
  function drawWaterwheelsInTile(ctx, sx, sy, r, c, t, wheels) {
    if (!wheels || !wheels.length) return;
    for (let i = 0; i < wheels.length; i++) {
      const wh = wheels[i], rPx = (wh.r || 1.35) * T;
      if (Math.hypot(c - wh.x, r - wh.y) * T > rPx + T) continue;
      const cx = sx + (wh.x - c) * T + 16, cy = sy + (wh.y - r) * T + 16;
      const ang = (t || 0) * (wh.speed || 0.7) * (wh.dir || 1) + i * 0.9;
      const p = osc(t, 3.2, i * 1.4);
      ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
      // Sillage d'écume turquoise & ombre sur l'eau
      el(ctx, `rgba(168,240,247,${(0.24 + 0.14 * p).toFixed(2)})`, cx, cy + 4, rPx + 6, rPx * 0.72);
      ctx.strokeStyle = `rgba(255,255,255,${(0.30 + 0.22 * p).toFixed(2)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(cx, cy + 2, rPx + 2 + p * 2.5, 0.2, 2.94); ctx.stroke();
      el(ctx, "rgba(10,48,60,0.42)", cx + 2, cy + 5, rPx * 0.92, rPx * 0.88);
      // Corps tournant : pales + engrenage laiton + vraie grille clk_grid + moyeu crest_w_0
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
      for (let j = 0; j < 12; j++) {
        ctx.save(); ctx.rotate((j / 12) * 6.2832);
        fr(ctx, "#5c3b28", -2, 0, 4, rPx - 2);
        fr(ctx, P.brDk, -5, rPx - 8, 10, 7);
        fr(ctx, "#6f472d", -4, rPx - 7, 8, 5);
        fr(ctx, P.brLt, -5, rPx - 2, 10, 2);
        ctx.restore();
      }
      if (RS.drawBrassGear) RS.drawBrassGear(ctx, 0, 0, rPx * 0.80, 0, 0.96, p);
      ctx.save(); ctx.beginPath(); ctx.arc(0, 0, rPx * 0.66, 0, 6.2832); ctx.clip();
      ctx.globalAlpha = 0.62;
      sprClean(ctx, "r7.clk_grid", -rPx * 0.66, -rPx * 0.66, rPx * 1.32, rPx * 1.32);
      ctx.globalAlpha = 1;
      ctx.restore();
      ctx.strokeStyle = P.brLt; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(0, 0, rPx * 0.72, 0, 6.2832); ctx.stroke();
      if (!sprClean(ctx, "r7.crest_w_0", -12, -12, 24, 24)) el(ctx, P.brDk, 0, 0, 9.5, 9.5);
      sprClean(ctx, "r7.sol_rose_win", -8, -8, 16, 16);
      ctx.restore();
      // Gerbes d'écume animées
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

  /* === 2. CASCADES EN VRAIES TUILES D'EAU ANIMÉE DÉFILANTES === */
  function drawCascadesInTile(ctx, sx, sy, r, c, t, cascades) {
    if (!cascades || !cascades.length) return;
    const f = Math.floor((t || 0) * 4) & 3;
    for (let i = 0; i < cascades.length; i++) {
      const cs = cascades[i];
      if (!inBox(cs, c, r, 0)) continue;
      const isTop = r === cs.y0, isBot = r === cs.y1;
      const flow = ((t || 0) * 42 + i * 11) % T;
      ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
      const wk = "r7.cwat_l_c_" + f;
      if (!spr(ctx, wk, sx, sy + flow - T, T, T)) fr(ctx, P.wat, sx, sy, T, T);
      spr(ctx, wk, sx, sy + flow, T, T);
      fr(ctx, "rgba(66,198,217,0.20)", sx, sy, T, T);
      // Filets verticaux d'écume blanche scintillante
      for (let x = 2; x < T - 1; x += 6) {
        const off = (flow + x * 1.7 + i * 5) % T;
        fr(ctx, "rgba(168,240,247,0.58)", sx + x, sy, 2, T);
        fr(ctx, "rgba(255,255,255,0.82)", sx + x, sy + off, 2, Math.min(8, T - off));
        if (off + 8 > T) fr(ctx, "rgba(255,255,255,0.72)", sx + x, sy, 2, off + 8 - T);
      }
      // Crête de chute en haut & écume bouillonnante en bas
      if (isTop) {
        fr(ctx, "rgba(255,255,255,0.80)", sx, sy, T, 4);
        for (let bx = 2; bx < T - 2; bx += 7) {
          el(ctx, "#e8fcff", sx + bx + 2, sy + 5 + Math.round(Math.sin((t || 0) * 5.2 + bx) * 1.2), 3.2, 2.0);
        }
      }
      if (isBot) {
        const p = osc(t, 4.4, c * 0.8 + i);
        el(ctx, `rgba(220,252,255,${(0.68 + 0.24 * p).toFixed(2)})`, sx + 16, sy + T - 6, 18 + p * 2, 7 + p * 1.5);
        el(ctx, "#ffffff", sx + 10 + (c % 2) * 8, sy + T - 7, 7, 3.2);
        el(ctx, "#ffffff", sx + 22 - (c % 2) * 8, sy + T - 5, 6, 2.8);
      }
      // Bordures latérales en pierre (vraies tuiles sol_bal_l / sol_bal_r)
      if (c === cs.x0) {
        ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, 4, T); ctx.clip();
        if (!sprClean(ctx, "r7.sol_bal_l", sx - 2, sy, 12, T)) fr(ctx, P.ivoryHi, sx, sy, 3, T);
        ctx.restore();
      }
      if (c === cs.x1) {
        ctx.save(); ctx.beginPath(); ctx.rect(sx + T - 4, sy, 4, T); ctx.clip();
        if (!sprClean(ctx, "r7.sol_bal_r", sx + T - 10, sy, 12, T)) fr(ctx, P.ivoryHi, sx + T - 3, sy, 3, T);
        ctx.restore();
      }
      ctx.restore();
    }
  }

  /* === 3. EAU SOLAIRE ENRICHIE (COURANTS, OMBRES, ROUES, CASCADES) === */
  function drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, th) {
    if (tile !== T_HAZARD) return false;
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    RS.drawSolarWater(ctx, sx, sy, r, c, t, nb, th, s);
    const h = tileHash(r, c, 613);
    if ((r + c) % 2 === 0) {
      const drift = ((t || 0) * 18 + (h % 20)) % 32;
      const ly = sy + 7 + (h % 16);
      fr(ctx, "rgba(168,240,247,0.22)", sx + drift, ly, Math.min(10, T - drift), 1.5);
      if (drift > 22) fr(ctx, "rgba(168,240,247,0.18)", sx, ly, drift - 22, 1.5);
    }
    if (s && getCell(s, r - 1, c) === T_BRIDGE) {
      fr(ctx, "rgba(8,42,54,0.42)", sx, sy, T, 7);
      fr(ctx, "rgba(15,109,130,0.24)", sx, sy + 7, T, 5);
    }
    if (lm) {
      if (lm.waterwheels) drawWaterwheelsInTile(ctx, sx, sy, r, c, t, lm.waterwheels);
      if (lm.cascades) drawCascadesInTile(ctx, sx, sy, r, c, t, lm.cascades);
    }
    return true;
  }

  /* === 4. ROSACE DE L'ÉCLUSE SOLAIRE (sol_dais_lg + rigoles + crests) === */
  function drawSluicePlazaInTile(ctx, sx, sy, r, c, t, sp) {
    const rPx = (sp.r || 3.1) * T;
    if (Math.hypot(c - sp.x, r - sp.y) * T > rPx + T) return;
    const cx = sx + (sp.x - c) * T + 16, cy = sy + (sp.y - r) * T + 16;
    const p = osc(t, 2.0, 0.5), wk = watKey(t);
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    // Socle calcaire réel clippé sur le disque
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rPx, 0, 6.2832); ctx.clip();
    if (!sprClean(ctx, "r7.sol_dais_lg", cx - rPx, cy - rPx, rPx * 2, rPx * 2)) el(ctx, P.ivoryHi, cx, cy, rPx, rPx);
    fr(ctx, "rgba(255,246,218,0.20)", cx - rPx, cy - rPx, rPx * 2, rPx * 2);
    ctx.restore();
    ctx.strokeStyle = P.brDk; ctx.lineWidth = 3.8;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 5, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 5, 0, 6.2832); ctx.stroke();
    // 4 rigoles hydrauliques cardinales remplies de vraie eau animée
    for (let i = 0; i < 4; i++) {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate((i * Math.PI) / 2);
      fr(ctx, P.brDk, -5, rPx * 0.28, 10, rPx * 0.64);
      ctx.save(); ctx.beginPath(); ctx.rect(-3.5, rPx * 0.28, 7, rPx * 0.64); ctx.clip();
      const syOff = ((t || 0) * 26 + i * 13) % T;
      spr(ctx, wk, -16, rPx * 0.28 + syOff - T, T, T);
      spr(ctx, wk, -16, rPx * 0.28 + syOff, T, T);
      spr(ctx, wk, -16, rPx * 0.28 + syOff + T, T, T);
      fr(ctx, "rgba(168,240,247,0.45)", -1.5, rPx * 0.30 + (((t || 0) * 26 + i * 13) % (rPx * 0.56)), 3, 7);
      ctx.restore();
      ctx.restore();
    }
    // 4 blasons sculptés aux diagonales NE/SE/SO/NO
    const diag = [[1, -1, "r7.crest_w_0"], [1, 1, "r7.crest_w_1"], [-1, 1, "r7.crest_w_2"], [-1, -1, "r7.crest_w_3"]];
    for (let i = 0; i < 4; i++) {
      sprClean(ctx, diag[i][2], cx + diag[i][0] * rPx * 0.50 - 11, cy + diag[i][1] * rPx * 0.50 - 11, 22, 22);
    }
    // Anneau turquoise & médaillon central en vraie dalle sol_dais_sm
    ctx.strokeStyle = `rgba(66,198,217,${(0.45 + 0.22 * p).toFixed(2)})`;
    ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.66, 0, 6.2832); ctx.stroke();
    const cr = rPx * 0.34;
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, cr, 0, 6.2832); ctx.clip();
    if (!sprClean(ctx, "r7.sol_dais_sm", cx - cr, cy - cr, cr * 2, cr * 2)) el(ctx, P.ivory, cx, cy, cr, cr);
    fr(ctx, "rgba(255,244,218,0.16)", cx - cr, cy - cr, cr * 2, cr * 2);
    ctx.restore();
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, cr, 0, 6.2832); ctx.stroke();
    drawGlow(ctx, cx, cy, rPx * 0.48, "66,198,217", 0.09 + 0.05 * p);
    drawGlow(ctx, cx, cy, rPx * 0.32, P.sunRgb, 0.09 + 0.05 * p);
    ctx.restore();
  }

  function drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th) {
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    if (lm && lm.sluicePlaza && isPathTile(tile)) drawSluicePlazaInTile(ctx, sx, sy, r, c, t, lm.sluicePlaza);
    void th;
    return false;
  }

  /* === 5. CHÂTEAU D'EAU SOLAIRE — 100 % VRAIES TUILES (160×160) === */
  let _waterhouseCache = null;
  function getWaterhouseCanvas(b) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const rdy = (ready("r7.sol_pav_blue") && ready("r7.w_wall_f0") && ready("r7.w_tower_full") && ready("r7.w_cpillar_v") && ready("r7.w_cgate_o") && ready("r7.sol_rose_win") && ready("r7.cwat_l_c_0")) ? 1 : 0;
    const sig = `wh_vt_${b.x0},${b.y0},${b.x1},${b.y1},${rdy}`;
    if (_waterhouseCache && _waterhouseCache.sig === sig) return _waterhouseCache.canvas;
    if (!rdy) return null;

    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5), fTop = 82;

    // 1. Soubassement maçonné calcaire ivoire (y=76..160)
    for (let ty = 76; ty < h; ty += 32) {
      for (let tx = 0; tx < w; tx += 32) {
        const ki = ((tx / 32 | 0) + (ty / 32 | 0)) % 3;
        spr(o, ty < 112 ? "r7.w_wall_b" + ki : "r7.w_wall_f" + ki, tx, ty, 32, 32);
      }
    }
    fr(o, "rgba(255,246,220,0.20)", 0, 76, w, h - 76);

    // 2. Toiture & corps principal bleu hydraulique + lierre
    sprClean(o, "r7.sol_pav_blue", 0, 22, w, 86);
    sprClean(o, "r7.em_vine_l", 10, 80, 22, 26);
    sprClean(o, "r7.em_vine_d", w - 32, 82, 22, 26);

    // 3. Coupole-tourelle centrale avec glacis turquoise sur la moitié haute
    const tc = document.createElement("canvas"); tc.width = 64; tc.height = 80;
    const to = tc.getContext("2d");
    if (to) {
      to.imageSmoothingEnabled = false;
      sprClean(to, "r7.w_tower_full", 0, 0, 64, 80);
      to.globalCompositeOperation = "source-atop";
      to.fillStyle = "rgba(42,190,210,0.34)";
      to.fillRect(0, 0, 64, 40);
      to.globalCompositeOperation = "source-over";
      o.drawImage(tc, cx - 32, 0);
    } else {
      sprClean(o, "r7.w_tower_full", cx - 32, 0, 64, 80);
    }
    sprClean(o, "r7.sol_rose_win", cx - 11, 28, 22, 22);

    // 4. 4 colonnes cannelées + rosace-manomètre + fenêtres turquoise
    [4, 38, w - 58, w - 24].forEach(px => sprClean(o, "r7.w_cpillar_v", px, fTop, 20, h - fTop));
    sprClean(o, "r7.sol_win_t0", 22, fTop + 10, 16, 30);
    sprClean(o, "r7.sol_win_t1", w - 38, fTop + 10, 16, 30);
    sprClean(o, "r7.crest_w_0", cx - 14, fTop + 2, 28, 28);
    sprClean(o, "r7.sol_rose_win", cx - 9, fTop + 6, 18, 18);

    // 5. Double voûte de déversoir turquoise à la base
    [cx - 34, cx + 6].forEach(vx => {
      o.save(); o.beginPath(); o.rect(vx + 4, h - 38, 20, 38); o.clip();
      spr(o, "r7.cwat_l_c_0", vx - 2, h - 40, 32, 40);
      fr(o, "rgba(255,255,255,0.48)", vx + 9, h - 34, 3, 34);
      fr(o, "rgba(255,255,255,0.36)", vx + 17, h - 28, 2, 28);
      o.restore();
      sprClean(o, "r7.w_cgate_o", vx - 2, h - 48, 32, 48);
    });
    fr(o, P.brLt, 0, h - 3, w, 1);
    fr(o, P.ivorySh, 0, h - 2, w, 2);

    _waterhouseCache = { sig, canvas: cv };
    return cv;
  }

  /* === 6. TOUR DE PRISE D'EAU NO — 100 % VRAIES TUILES (128×160) === */
  let _intakeCache = null;
  function getIntakeTowerCanvas(b) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const rdy = (ready("r7.w_wall_f0") && ready("r7.w_ramp_t") && ready("r7.w_cpillar_v") && ready("r7.cgrate_w_1") && ready("r7.cwat_l_c_0") && ready("r7.sol_well")) ? 1 : 0;
    const sig = `it_vt_${b.x0},${b.y0},${b.x1},${b.y1},${rdy}`;
    if (_intakeCache && _intakeCache.sig === sig) return _intakeCache.canvas;
    if (!rdy) return null;

    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5);

    // 1. Parois calcaire ivoire (y=48..160)
    for (let ty = 48; ty < h; ty += 32) {
      for (let tx = 0; tx < w; tx += 32) {
        const ki = ((tx / 32 | 0) + (ty / 32 | 0)) % 3;
        spr(o, ty < 96 ? "r7.w_wall_b" + ki : "r7.w_wall_f" + ki, tx, ty, 32, 32);
      }
    }
    fr(o, "rgba(255,246,220,0.20)", 0, 48, w, h - 48);

    // 2. Bassin réservoir en crête (parapet w_ramp_* + eau + sol_well)
    for (let ry = 0; ry < 2; ry++) for (let rx = 0; rx < 4; rx++) {
      const k = ry === 0 ? (rx === 0 ? "tl" : rx === 3 ? "tr" : "t") : (rx === 0 ? "bl" : rx === 3 ? "br" : "b");
      spr(o, "r7.w_ramp_" + k, rx * T, ry * 28, T, 28);
    }
    o.save(); o.beginPath(); o.rect(14, 12, w - 28, 32); o.clip();
    for (let wx = 0; wx < w; wx += 32) spr(o, "r7.cwat_l_c_0", wx, 12, 32, 32);
    o.restore();
    sprClean(o, "r7.sol_well", cx - 16, 12, 32, 32);
    fr(o, P.brLt, 0, 56, w, 2);

    // 3. 2 pilastres d'angle, lierre & blason central
    sprClean(o, "r7.w_cpillar_v", 4, 58, 22, h - 58);
    sprClean(o, "r7.w_cpillar_v", w - 26, 58, 22, h - 58);
    sprClean(o, "r7.em_vine_l", 22, 60, 20, 26);
    sprClean(o, "r7.em_vine_d", w - 42, 60, 20, 26);
    sprClean(o, "r7.crest_w_1", cx - 14, 68, 28, 28);

    // 4. Arche de vanne au Sud (alignée sur la cascade [2..3, 6..7])
    o.save(); o.beginPath(); o.rect(cx - 22, h - 46, 44, 46); o.clip();
    spr(o, "r7.cwat_l_c_0", cx - 22, h - 46, 32, 46);
    spr(o, "r7.cwat_l_c_0", cx + 2, h - 46, 32, 46);
    o.restore();
    sprClean(o, "r7.w_cgate_o", cx - 26, h - 56, 52, 56);
    sprClean(o, "r7.cgrate_w_1", cx - 24, h - 44, 48, 36);
    fr(o, P.ivorySh, 0, h - 2, w, 2);

    _intakeCache = { sig, canvas: cv };
    return cv;
  }

  /* === 7. PILIERS D'ARCHES & PILES DE DÉVERSOIR (VRAIES TUILES) === */
  function findArchPier(s, r, c) {
    const arches = s && s.landmarks && s.landmarks.aqueductArches;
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
      fr(ctx, P.brLt, sx, sy + T - 3, T, 2);
      fr(ctx, P.brHi, sx, sy + T - 3, T, 1);
    } else if (isBot) {
      fr(ctx, P.ivorySh, sx, sy + T - 3, T, 3);
      if (isOut) {
        sprClean(ctx, pr.side === "L" ? "r7.em_vine_l" : "r7.em_vine_d", sx + 5, sy + 2, 22, 26);
      } else {
        const p = osc(t, 2.2, pr.side === "L" ? 0 : 1.5);
        sprClean(ctx, "r7.crest_w_2", sx + 6, sy + 2, 20, 20);
        drawGlow(ctx, sx + 16, sy + 12, 18 + p * 3, "66,198,217", 0.22 + 0.08 * p);
      }
    }
    return true;
  }

  function drawSpillwayPierTile(ctx, sx, sy, r, c, sp, t) {
    const isBot = r === sp.y1, isTop = r === sp.y0;
    const isMidX = c > sp.x0 && c < sp.x1;
    fr(ctx, P.ivoryDk, sx, sy, T, T);
    const baseKey = isTop ? "r7.w_ramp_t" : (isBot ? "r7.w_wall_f0" : "r7.w_ramp_c");
    if (!spr(ctx, baseKey, sx, sy, T, T)) fr(ctx, P.ivory, sx, sy, T, T);
    fr(ctx, "rgba(255,244,218,0.18)", sx, sy, T, T);
    if (isTop) {
      fr(ctx, "#fbf5e4", sx, sy, T, 2);
      fr(ctx, P.brLt, sx, sy + 2, T, 2);
    }
    if (c === sp.x0) fr(ctx, P.ivoryHi, sx, sy, 2, T);
    if (c === sp.x1) fr(ctx, P.ivorySh, sx + T - 3, sy, 3, T);
    if (isBot) {
      fr(ctx, P.ivorySh, sx, sy + T - 3, T, 3);
      if (sp.kind === "east" && isMidX) {
        const p = osc(t, 3.4, c * 0.9);
        ctx.save(); ctx.beginPath(); ctx.rect(sx + 2, sy + 4, T - 4, T - 4); ctx.clip();
        spr(ctx, watKey(t), sx, sy + 4, T, T);
        fr(ctx, `rgba(168,240,247,${(0.45 + 0.25 * p).toFixed(2)})`, sx + 8, sy + 8, 6, T - 8);
        ctx.restore();
        sprClean(ctx, "r7.cgrate_w_1", sx + 1, sy + 2, T - 2, T - 2);
      } else if ((c + r) % 2 === 0) {
        sprClean(ctx, c & 1 ? "r7.em_vine_l" : "r7.em_bush_0", sx + 4, sy + 4, 24, 24);
      }
    }
    return true;
  }

  function drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) {
    const lm = s && s.landmarks;
    if (!lm) return false;
    if (lm.waterhouse && inBox(lm.waterhouse, c, r, 0)) {
      const b = lm.waterhouse, cv = getWaterhouseCanvas(b);
      if (cv) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(cv, (c - b.x0) * T, (r - b.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
      } else {
        spr(ctx, "r7.w_wall_f" + ((r + c) % 3), sx, sy, T, T);
        fr(ctx, "rgba(255,244,218,0.18)", sx, sy, T, T);
      }
      if (r === b.y1 - 2 && (c === b.x0 || c === b.x1)) {
        const sw = Math.round(Math.sin((t || 0) * 2.4 + c * 0.7) * 1.1);
        sprClean(ctx, c === b.x0 ? "r7.rc_banner_g_2" : "r7.rc_banner_r_2", sx + 6 + sw, sy + 4, 20, 28);
      }
      return true;
    }
    if (lm.intakeTower && inBox(lm.intakeTower, c, r, 0)) {
      const b = lm.intakeTower, cv = getIntakeTowerCanvas(b);
      if (cv) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(cv, (c - b.x0) * T, (r - b.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
      } else {
        spr(ctx, "r7.w_wall_f" + ((r + c) % 3), sx, sy, T, T);
      }
      return true;
    }
    const pr = findArchPier(s, r, c);
    if (pr) return drawArchPierTile(ctx, sx, sy, r, c, pr, t);
    if (lm.spillwayPiers) {
      for (let i = 0; i < lm.spillwayPiers.length; i++) {
        if (inBox(lm.spillwayPiers[i], c, r, 0)) return drawSpillwayPierTile(ctx, sx, sy, r, c, lm.spillwayPiers[i], t);
      }
    }
    void nW; void sW; void wW; void eW; void th;
    return false;
  }

  /* === 8. RELIEF : REFLET TURQUOISE DISCRET SUR LES PASSAGES PONT === */
  function drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, ex) {
    if (tile === T_PASSAGE && ex && ex.psgInfo && ex.psgInfo.kind === "bridge") {
      const p = osc((rc && rc.t) || 0, 2.8, r * 0.5 + c * 0.6);
      drawGlow(ctx, sx + 16, sy + 16, 18, "66,198,217", 0.10 + 0.06 * p);
    }
    void th;
    return false;
  }

  /* === 9. ARCHES SURPLOMBANTES IRRIGUÉES (VRAIES TUILES) === */
  function drawAqueductArch(ctx, ar, camX, camY, t, viewW) {
    const x0 = ar.x0 * T - camX, x1 = (ar.x1 + 1) * T - camX, pw = x1 - x0;
    const ay = (ar.y0 - 1) * T - camY + 4, ah = 40, cx = (x0 + x1) * 0.5;
    if (x1 < -40 || x0 > (viewW || 448) + 40) return;
    fr(ctx, "rgba(72,58,40,0.22)", x0 + 62, ay + ah + 14, pw - 124, 12);
    // Architrave en vraies tuiles calcaire ivoire
    let drewAny = false;
    for (let tx = x0, i = 0; tx < x1; tx += T, i++) {
      const tw = Math.min(T, x1 - tx);
      ctx.save(); ctx.beginPath(); ctx.rect(tx, ay, tw, ah); ctx.clip();
      const topOk = spr(ctx, "r7.w_ramp_t", tx, ay - 2, T, 16);
      const midOk = spr(ctx, "r7.w_wall_f" + (i % 3), tx, ay + 12, T, 28);
      if (topOk || midOk) drewAny = true;
      ctx.restore();
    }
    if (!drewAny) fr(ctx, P.ivory, x0, ay, pw, ah);
    else fr(ctx, "rgba(255,244,218,0.16)", x0, ay, pw, ah);
    // Canal d'eau turquoise animé en vraies tuiles au sommet
    const chY = ay + 4, chH = 10, wk = watKey(t), flow = ((t || 0) * 28) % T;
    fr(ctx, P.brDk, x0 + 2, chY - 1, pw - 4, chH + 2);
    ctx.save(); ctx.beginPath(); ctx.rect(x0 + 2, chY, pw - 4, chH); ctx.clip();
    for (let wx = x0 + 2 - T + flow; wx < x1; wx += T) {
      if (!spr(ctx, wk, wx, chY - 8, T, T)) fr(ctx, P.wat, wx, chY, T, chH);
    }
    fr(ctx, "rgba(255,255,255,0.28)", x0 + 2, chY + 2, pw - 4, 2);
    ctx.restore();
    // Filets laiton de finition
    fr(ctx, P.brLt, x0, ay, pw, 2);
    fr(ctx, P.brHi, x0, ay, pw, 1);
    fr(ctx, P.br, x0, ay + ah - 3, pw, 2);
    fr(ctx, P.ivorySh, x0, ay + ah - 1, pw, 2);
    // Médaillon central (crest_w_0 + sol_rose_win + halo turquoise)
    const p = osc(t, 2.0, ar.style === "cloitre" ? 1.2 : 0);
    if (!sprClean(ctx, "r7.crest_w_0", cx - 18, ay + 1, 36, 36)) {
      el(ctx, P.brDk, cx, ay + 15, 16, 16);
      el(ctx, P.brLt, cx, ay + 15, 13, 13);
    }
    sprClean(ctx, "r7.sol_rose_win", cx - 10, ay + 6, 20, 20);
    drawGlow(ctx, cx, ay + 15, 40 + p * 6, "66,198,217", 0.16 + 0.06 * p);
    // Guirlandes de lierre émeraude réelles & fines gouttelettes
    [x0 + 18, x0 + 50, x1 - 60, x1 - 28].forEach((vx, i) => {
      sprClean(ctx, i & 1 ? "r7.em_vine_d" : "r7.em_vine_l", vx - 5, ay + ah - 6, 20, 26);
      const dy = ((t || 0) * 20 + i * 7) % 18;
      ctx.fillStyle = `rgba(168,240,247,${(1 - dy / 18).toFixed(2)})`;
      ctx.fillRect(Math.round(vx + 4), Math.round(ay + ah + 14 + dy), 2, 3);
    });
  }

  /* === 10. AMBIANCE : ARCHES, HALOS & EMBRUNS IRISÉS === */
  function drawAtmosphere(rc, th) {
    if (!rc || !rc.ctx) return;
    const ctx = rc.ctx, s = rc.session, lm = s && s.landmarks;
    const w = rc.viewW || rc.VIEW_W || 448, h = rc.viewH || rc.VIEW_H || 352;
    const cx = rc.camX || 0, cy = rc.camY || 0, t = rc.t || 0;
    const p = osc(t, 2.1, 0.4);
    if (lm && lm.aqueductArches) {
      for (let i = 0; i < lm.aqueductArches.length; i++) drawAqueductArch(ctx, lm.aqueductArches[i], cx, cy, t, w);
    }
    if (lm && lm.waterhouse) {
      const b = lm.waterhouse;
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y0 + 1.4) * T - cy, 82 + p * 7, P.sunRgb, 0.14 + 0.05 * p);
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y1 + 0.5) * T - cy, 52, "66,198,217", 0.12 + 0.05 * p);
    }
    if (lm && lm.intakeTower) {
      const b = lm.intakeTower;
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y0 + 1.2) * T - cy, 62 + p * 5, "66,198,217", 0.12 + 0.04 * p);
    }
    if (lm && lm.sluicePlaza) {
      drawGlow(ctx, (lm.sluicePlaza.x + 0.5) * T - cx, (lm.sluicePlaza.y + 0.5) * T - cy, 72 + p * 6, "66,198,217", 0.09 + 0.04 * p);
    }
    if (lm && lm.cascades) {
      for (let i = 0; i < lm.cascades.length; i++) {
        const cs = lm.cascades[i];
        drawGlow(ctx, ((cs.x0 + cs.x1 + 1) * 0.5) * T - cx, (cs.y1 + 0.4) * T - cy, 48 + p * 5, "168,240,247", 0.13 + 0.05 * p);
      }
    }
    if (lm && lm.waterwheels) {
      for (let i = 0; i < lm.waterwheels.length; i++) {
        const wh = lm.waterwheels[i];
        drawGlow(ctx, (wh.x + 0.5) * T - cx, (wh.y + 0.5) * T - cy, 44 + p * 4, "168,240,247", 0.09 + 0.04 * p);
      }
    }
    for (let i = 0; i < 14; i++) {
      const sd = (i * 1103515245) >>> 0, tw = osc(t, 1.8 + (i % 3) * 0.4, sd & 31);
      if (tw < 0.3) continue;
      const x = (((sd % w) + t * (9 + (i % 4) * 2) - cx * 0.32) % w + w) % w;
      const y = ((((sd >>> 10) % h) + t * 5 - cy * 0.32) % h + h) % h;
      ctx.fillStyle = `rgba(168,240,247,${Math.min(0.62, (tw - 0.25) * 0.85).toFixed(2)})`;
      ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
    }
    void th;
  }

  RS.registerZone("ruines_aqueduc", { drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere });

  WE.RUINES_AQUEDUC = {
    VERSION: "V8.0-v80v",
    drawWaterwheelsInTile, drawCascadesInTile, drawSluicePlazaInTile,
    getWaterhouseCanvas, getIntakeTowerCanvas, drawAqueductArch,
    drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere
  };
})();
