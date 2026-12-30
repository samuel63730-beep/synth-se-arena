/* BIOME 7 — RUINES OUBLIÉES : Z5 REMPARTS D'IVOIRE (v80g — Grand Arc 7/11 Cité Solaire)
   3 bastions monumentaux (SO, SE, Tour du Signal NE), 2 courtines crénelées en calcaire ivoire,
   2 arches fortifiées surplombantes, 6 déversoirs turquoise, Rose des Remparts (watchPlaza),
   6 fanaux solaires (signalBeacons), bannières flottantes, halos & poussières d'or/émeraude. */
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

  const { spr, sprClean, ready, tileHash, drawGlow, drawShadow, getCell, getLmIndex, osc } = RH;
  const P = RS.SOLAR_PAL;
  const fr = RS.fr || ((ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); });
  const el = RS.el || ((ctx, col, cx, cy, rx, ry) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(Math.round(cx), Math.round(cy), rx, ry, 0, 0, 6.2832); ctx.fill(); });
  const inBox = RS.inBox || ((b, c, r, pad) => Boolean(b && c >= b.x0 - (pad || 0) && c <= b.x1 + (pad || 0) && r >= b.y0 - (pad || 0) && r <= b.y1 + (pad || 0)));
  const isPathTile = t => t === T_PATH || t === T_CAMP || t === T_ALTAR || t === T_BRIDGE || t === T_FOUNTAIN || t === T_PASSAGE;

  /* === 1. UTILITAIRES LOCAUX : BANNIÈRE, PILASTRE, MEURTRIÈRE & DÉVERSOIR === */
  function drawBannerCloth(ctx, x, y, w, h, t, ph, pri, trim, emb) {
    const w1 = Math.sin((t || 0) * 2.4 + (ph || 0)) * 1.4;
    const w2 = Math.sin((t || 0) * 2.4 + (ph || 0) + 1.1) * 2.2;
    fr(ctx, P.brDk, x - 1, y - 1, w + 2, 2);
    fr(ctx, trim || P.brLt, x - 2, y - 1, 2, 2);
    fr(ctx, trim || P.brLt, x + w, y - 1, 2, 2);
    ctx.save();
    ctx.fillStyle = pri || P.em;
    ctx.beginPath();
    ctx.moveTo(x, y + 1); ctx.lineTo(x + w, y + 1);
    ctx.lineTo(x + w + w1, y + h * 0.62); ctx.lineTo(x + w + w2, y + h);
    ctx.lineTo(x + w * 0.5 + w2 * 0.72, y + h - 4);
    ctx.lineTo(x + w2, y + h); ctx.lineTo(x + w1, y + h * 0.62);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = trim || P.brLt; ctx.lineWidth = 1.1; ctx.stroke();
    const cx = x + w * 0.5 + w1 * 0.45, cy = y + h * 0.42;
    ctx.fillStyle = emb || P.brHi;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 3); ctx.lineTo(cx + 2.5, cy);
    ctx.lineTo(cx, cy + 3); ctx.lineTo(cx - 2.5, cy);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function drawIvoryPilaster(o, x, y, w, h) {
    fr(o, P.ivorySh, x - 1, y - 2, w + 2, 4);
    fr(o, P.ivoryHi, x - 1, y - 1, w + 2, 2);
    fr(o, P.brLt, x - 1, y + 2, w + 2, 2);
    fr(o, P.ivoryDk, x, y + 4, w, h - 8);
    fr(o, P.ivory, x + 1, y + 4, w - 2, h - 8);
    for (let fx = 2; fx < w - 2; fx += 3) fr(o, P.ivoryMid, x + fx, y + 5, 1, h - 10);
    fr(o, "#fbf6e6", x + 1, y + 4, 1, h - 9);
    fr(o, P.br, x - 1, y + Math.floor(h * 0.52), w + 2, 2);
    fr(o, P.brLt, x - 1, y + h - 5, w + 2, 2);
    fr(o, P.ivorySh, x - 2, y + h - 3, w + 4, 3);
  }

  function drawArrowSlitLancet(o, x, y, w, h, lit) {
    fr(o, P.ivorySh, x - 2, y + 1, w + 4, h + 1);
    fr(o, P.ivoryHi, x - 1, y, w + 2, h);
    fr(o, P.brLt, x - 2, y + h, w + 4, 2);
    o.save();
    o.fillStyle = P.brDk;
    o.beginPath();
    o.arc(x + w * 0.5, y + w * 0.5, w * 0.5 + 1, Math.PI, 0);
    o.lineTo(x + w + 1, y + h); o.lineTo(x - 1, y + h); o.closePath(); o.fill();
    if (lit) {
      const g = o.createLinearGradient(x, y, x, y + h);
      g.addColorStop(0, P.brHi); g.addColorStop(0.45, P.watLt); g.addColorStop(1, P.watDeep);
      o.fillStyle = g;
    } else {
      o.fillStyle = "#1d2a30";
    }
    o.beginPath();
    o.arc(x + w * 0.5, y + w * 0.5, Math.max(1, w * 0.5 - 1), Math.PI, 0);
    o.lineTo(x + w - 1, y + h - 1); o.lineTo(x + 1, y + h - 1); o.closePath(); o.fill();
    // Fente d'archer croisée discrète en laiton
    const mx = Math.round(x + w * 0.5);
    fr(o, lit ? P.brHi : "#0d161a", mx - 1, y + 4, 2, Math.max(6, h - 8));
    fr(o, lit ? P.brLt : "#0d161a", x + 2, y + Math.floor(h * 0.44), Math.max(4, w - 4), 2);
    o.restore();
  }

  /* === 2. DÉVERSOIRS TURQUOISE DES DOUVES D'IVOIRE === */
  function drawMoatSpoutsInTile(ctx, sx, sy, r, c, t, spouts) {
    if (!spouts || !spouts.length) return;
    for (let i = 0; i < spouts.length; i++) {
      const sp = spouts[i];
      if (sp.x !== c || sp.y !== r) continue;
      const p = osc(t, 3.4, i * 1.15);
      const flow = ((t || 0) * 32 + i * 7) % 16;
      // Gargouille en bronze & collerette calcaire ivoire
      fr(ctx, P.ivorySh, sx + 5, sy, 22, 9);
      fr(ctx, P.ivoryHi, sx + 6, sy, 20, 4);
      fr(ctx, P.brLt, sx + 9, sy + 1, 14, 6);
      fr(ctx, P.brDk, sx + 11, sy + 3, 10, 4);
      // Chute d'eau turquoise brillante
      fr(ctx, P.wat, sx + 11, sy + 5, 10, 19);
      fr(ctx, "rgba(168,240,247,0.84)", sx + 13, sy + 5, 6, 19);
      fr(ctx, "rgba(255,255,255,0.90)", sx + 14, sy + 5 + flow * 0.85, 4, 5);
      // Écume & ondes concentriques
      el(ctx, `rgba(224,252,255,${(0.65 + 0.25 * p).toFixed(2)})`, sx + 16, sy + 24, 9 + p * 2, 4 + p);
      el(ctx, "#ffffff", sx + 16, sy + 23, 4.5, 2.2);
      ctx.strokeStyle = `rgba(168,240,247,${(0.32 + 0.24 * p).toFixed(2)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(sx + 16, sy + 24, 12 + p * 3.2, 5.4 + p * 1.2, 0, 0, 6.2832); ctx.stroke();
    }
  }

  /* === 3. SOL : EAU TURQUOISE DES DOUVES & OMBRES SOUS PONTS === */
  function drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, th) {
    if (tile !== T_HAZARD) return false;
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    RS.drawSolarWater(ctx, sx, sy, r, c, t, nb, th, s);
    // Profondeur turquoise limpide des douves fortifiées
    fr(ctx, "rgba(10,72,88,0.14)", sx, sy, T, T);
    const h = tileHash(r, c, 541);
    if ((r + c) % 2 === 0) {
      const drift = ((t || 0) * 16 + (h % 20)) % 32;
      const ly = sy + 8 + (h % 14);
      fr(ctx, "rgba(168,240,247,0.24)", sx + drift, ly, Math.min(9, T - drift), 1.5);
      if (h % 3 === 0) fr(ctx, "rgba(255,240,184,0.20)", sx + ((drift + 11) % 28), ly - 2, 4, 1);
    }
    // Ombre portée douce sous les ponts droits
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

  /* === 4. ROSE DES REMPARTS (ESPLANADE DES GUETTEURS) === */
  function drawWatchPlazaInTile(ctx, sx, sy, r, c, t, wp) {
    const rPx = (wp.r || 3.1) * T;
    if (Math.hypot(c - wp.x, r - wp.y) * T > rPx + T) return;
    const cx = sx + (wp.x - c) * T + 16, cy = sy + (wp.y - r) * T + 16;
    const p = osc(t, 2.0, 0.2);
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    // Dalle circulaire calcaire ivoire + double anneau bronze/laiton
    el(ctx, P.ivoryHi, cx, cy, rPx, rPx);
    ctx.strokeStyle = P.ivoryDk; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 2, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brDk; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 7, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 7, 0, 6.2832); ctx.stroke();
    // Anneau incrusté turquoise lumineux
    ctx.strokeStyle = P.watDeep; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.72, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = `rgba(66,198,217,${(0.55 + 0.25 * p).toFixed(2)})`; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.72, 0, 6.2832); ctx.stroke();
    // Étoile solaire à 8 branches en laiton/bronze
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.2832, maj = (i % 2 === 0);
      ctx.fillStyle = maj ? P.brLt : P.br;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * rPx * (maj ? 0.90 : 0.70), cy + Math.sin(a) * rPx * (maj ? 0.90 : 0.70));
      ctx.lineTo(cx + Math.cos(a + 0.22) * rPx * 0.26, cy + Math.sin(a + 0.22) * rPx * 0.26);
      ctx.lineTo(cx + Math.cos(a - 0.22) * rPx * 0.26, cy + Math.sin(a - 0.22) * rPx * 0.26);
      ctx.closePath(); ctx.fill();
    }
    // Bague dentée tournante lente en laiton
    ctx.save(); ctx.translate(cx, cy); ctx.rotate((t || 0) * 0.24);
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 2.2;
    ctx.setLineDash([7, 5]);
    ctx.beginPath(); ctx.arc(0, 0, rPx * 0.48, 0, 6.2832); ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 6.2832;
      el(ctx, P.brDk, Math.cos(a) * rPx * 0.48, Math.sin(a) * rPx * 0.48, 3.6, 3.6);
      el(ctx, P.brHi, Math.cos(a) * rPx * 0.48, Math.sin(a) * rPx * 0.48, 1.9, 1.9);
    }
    ctx.restore();
    // Médaillon solaire central
    el(ctx, P.ivory, cx, cy, rPx * 0.28, rPx * 0.28);
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.28, 0, 6.2832); ctx.stroke();
    el(ctx, P.em, cx, cy, rPx * 0.16, rPx * 0.16);
    el(ctx, `rgba(255,244,186,${(0.76 + 0.24 * p).toFixed(2)})`, cx, cy, rPx * 0.10, rPx * 0.10);
    drawGlow(ctx, cx, cy, rPx * 0.48, P.sunRgb, 0.12 + 0.06 * p);
    drawGlow(ctx, cx, cy, rPx * 0.34, "66,198,217", 0.09 + 0.04 * p);
    ctx.restore();
  }

  /* === 5. FANAUX SOLAIRES EN CALCAIRE IVOIRE & CAGE DE LAITON === */
  function drawSignalBeacon(ctx, sx, sy, r, c, t) {
    const p = osc(t, 4.4, c * 0.9 + r * 0.6);
    const fl = Math.sin((t || 0) * 9.0 + c * 1.7 + r) * 1.2;
    drawShadow(ctx, sx + 16, sy + 27, 11, 5, 0.30);
    // Socle étagé calcaire ivoire & laiton
    fr(ctx, P.ivorySh, sx + 6, sy + 23, 20, 6);
    fr(ctx, P.ivoryDk, sx + 8, sy + 16, 16, 8);
    fr(ctx, P.ivoryHi, sx + 7, sy + 15, 18, 3);
    fr(ctx, P.br, sx + 9, sy + 12, 14, 4);
    fr(ctx, P.brLt, sx + 8, sy + 10, 16, 3);
    // Fût cannelé & cage de bronze du fanal
    fr(ctx, P.ivory, sx + 12, sy + 16, 8, 8);
    fr(ctx, P.brDk, sx + 9, sy - 6, 14, 17);
    fr(ctx, `rgba(255,214,108,${(0.66 + 0.28 * p).toFixed(2)})`, sx + 11, sy - 4, 10, 13);
    fr(ctx, P.brDk, sx + 15, sy - 6, 2, 17);
    fr(ctx, P.brDk, sx + 9, sy + 2, 14, 2);
    // Couronne dorée & flamme solaire animée
    fr(ctx, P.brLt, sx + 8, sy - 8, 16, 3);
    fr(ctx, P.brHi, sx + 10, sy - 10, 12, 2);
    el(ctx, `rgba(255,196,76,${(0.62 + 0.28 * p).toFixed(2)})`, sx + 16 + fl * 0.3, sy - 1, 5 + p, 7 + p);
    el(ctx, "#fff8d6", sx + 16 + fl * 0.2, sy + 1, 2.5, 3.6);
    drawGlow(ctx, sx + 16, sy - 1, 28 + p * 6, "255,220,124", 0.22 + 0.08 * p);
  }

  function drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th) {
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    if (lm) {
      if (lm.watchPlaza && isPathTile(tile)) drawWatchPlazaInTile(ctx, sx, sy, r, c, t, lm.watchPlaza);
      if (lm.signalBeacons) {
        for (let i = 0; i < lm.signalBeacons.length; i++) {
          const sb = lm.signalBeacons[i];
          if (sb && sb.x === c && sb.y === r) drawSignalBeacon(ctx, sx, sy, r, c, t);
        }
      }
    }
    void th;
    // Laisse biome_ruines_solar.js dessiner arbres, DECAL_MAP et scatter
    return false;
  }

  /* === 6. TOURS-BASTIONS EN CALCAIRE IVOIRE (OFFSCREEN 128×128) === */
  const _bastionCache = Object.create(null);
  function getBastionTowerCanvas(b, variant) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const rdy = ready("r7.w_wall_f0") ? 1 : 0;
    const sig = `bt_${variant}_${b.x0},${b.y0},${b.x1},${b.y1},${rdy}`;
    if (_bastionCache[variant] && _bastionCache[variant].sig === sig) return _bastionCache[variant].canvas;

    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5), rBot = 52, fTop = 62;
    const isSignal = variant === "ne";

    // Corps maçonnerie calcaire ivoire
    fr(o, P.ivoryMid, 0, rBot, w, h - rBot);
    for (let ty = rBot; ty < h; ty += 32) {
      for (let tx = 0; tx < w; tx += 32) {
        const ki = ((tx / 32 | 0) + (ty / 32 | 0)) % 3;
        if (!spr(o, "r7.w_wall_f" + ki, tx, ty, 32, 32)) fr(o, ki & 1 ? P.ivory : P.ivoryHi, tx, ty, 32, 32);
      }
    }
    fr(o, "rgba(255,246,222,0.40)", 0, rBot, w, h - rBot);
    for (let ry = rBot + 10; ry < h; ry += 10) fr(o, "rgba(159,143,116,0.34)", 0, ry, w, 1);

    // Créneaux supérieurs en calcaire ivoire & bordures bronze
    fr(o, P.ivoryDk, 0, 14, w, rBot - 12);
    fr(o, P.terraDk, 2, 18, w - 4, rBot - 18);
    fr(o, P.terra, 4, 20, w - 8, rBot - 22);
    for (let ry = 23; ry < rBot - 4; ry += 7) {
      fr(o, ry % 14 === 0 ? "#cf8250" : P.terra, 4, ry, w - 8, 5);
      fr(o, P.terraDk, 4, ry + 5, w - 8, 2);
    }
    // Touche de mousse émeraude sur le toit
    fr(o, "rgba(45,138,94,0.46)", 10, 28, 22, 6); fr(o, "rgba(140,227,168,0.28)", 12, 29, 10, 3);
    fr(o, "rgba(45,138,94,0.42)", w - 34, 34, 20, 6);

    // Merlons crénelés de couronne
    for (let mx = 2; mx < w - 6; mx += 16) {
      fr(o, P.ivorySh, mx, 6, 12, 12);
      fr(o, P.ivoryHi, mx + 1, 7, 10, 8);
      fr(o, P.brLt, mx, 6, 12, 2);
    }
    fr(o, P.br, 0, 17, w, 3); fr(o, P.brHi, 0, 17, w, 1);
    fr(o, P.ivorySh, 0, rBot - 2, w, 4); fr(o, P.ivoryHi, 2, rBot - 1, w - 4, 2);
    fr(o, P.br, 0, rBot + 2, w, 3); fr(o, P.brHi, 0, rBot + 2, w, 1);

    // Coupole cuivre turquoise (SO/SE) ou lanterne-fanal dorée ouverte (Tour du Signal NE)
    const dW = 68, dH = 36, dB = 46;
    o.save();
    if (isSignal) {
      // Plateforme octogonale du fanal doré
      fr(o, P.ivorySh, cx - 28, dB - 6, 56, 12);
      fr(o, P.ivoryHi, cx - 26, dB - 5, 52, 8);
      fr(o, P.br, cx - 28, dB + 4, 56, 3);
      // Cage ouverte de laiton pour le feu de signal
      fr(o, P.brDk, cx - 20, 16, 40, 26);
      const lg = o.createRadialGradient(cx, 28, 3, cx, 28, 22);
      lg.addColorStop(0, "#fffbe6"); lg.addColorStop(0.45, "#ffd875"); lg.addColorStop(1, "#b86b2d");
      o.fillStyle = lg; o.fillRect(cx - 17, 18, 34, 22);
      [cx - 19, cx - 7, cx + 5, cx + 17].forEach(bx => fr(o, P.brLt, bx, 14, 3, 28));
      fr(o, P.br, cx - 22, 12, 44, 4); fr(o, P.brHi, cx - 20, 12, 40, 1);
      // Petite coupole d'or au-dessus du brasier
      o.fillStyle = P.brDk; o.beginPath(); o.ellipse(cx, 12, 20, 10, 0, Math.PI, 0); o.fill();
      o.fillStyle = P.brLt; o.beginPath(); o.ellipse(cx, 12, 17, 8, 0, Math.PI, 0); o.fill();
      fr(o, P.brHi, cx - 2, 1, 4, 6);
    } else {
      o.fillStyle = P.brDk; o.beginPath(); o.ellipse(cx, dB, dW * 0.5 + 3, dH + 2, 0, Math.PI, 0); o.fill();
      const dg = o.createRadialGradient(cx - 10, dB - 20, 4, cx, dB - 6, 42);
      dg.addColorStop(0, variant === "se" ? P.watHi : P.emHi);
      dg.addColorStop(0.35, P.watLt); dg.addColorStop(0.72, P.wat); dg.addColorStop(1, P.watDeep);
      o.fillStyle = dg; o.beginPath(); o.ellipse(cx, dB, dW * 0.5, dH, 0, Math.PI, 0); o.fill();
      [-0.72, -0.36, 0, 0.36, 0.72].forEach(f => {
        o.strokeStyle = f === 0 ? P.brHi : P.brLt;
        o.lineWidth = f === 0 ? 2.2 : 1.4;
        o.beginPath(); o.moveTo(cx, dB - dH);
        o.quadraticCurveTo(cx + f * dW * 0.56, dB - dH * 0.50, cx + f * dW * 0.46, dB);
        o.stroke();
      });
      fr(o, P.ivory, cx - dW * 0.5 - 3, dB - 2, dW + 6, 8);
      fr(o, P.br, cx - dW * 0.5 - 4, dB - 3, dW + 8, 2);
      fr(o, P.brLt, cx - dW * 0.5 - 4, dB + 5, dW + 8, 2);
      fr(o, P.brLt, cx - 2, dB - dH - 8, 4, 8);
      el(o, P.brDk, cx, dB - dH - 9, 4.2, 4.2);
      el(o, P.brHi, cx - 0.5, dB - dH - 10, 2.0, 2.0);
    }
    o.restore();

    // Frise géométrique, pilastres cannelés & meurtrières-lancettes
    fr(o, P.ivoryDk, 0, rBot + 5, w, 6);
    for (let gx = 6; gx < w - 8; gx += 14) {
      fr(o, isSignal ? P.terra : P.em, gx, rBot + 6, 8, 4);
      fr(o, P.brHi, gx + 2, rBot + 7, 4, 2);
    }
    [4, 34, w - 44, w - 14].forEach(px => drawIvoryPilaster(o, px, fTop - 2, 10, h - fTop));
    drawArrowSlitLancet(o, 18, fTop + 10, 12, 26, true);
    drawArrowSlitLancet(o, w - 30, fTop + 10, 12, 26, true);
    // Arche-poterne aveugle ou meurtrière centrale
    const dx = cx - 13, dw = 26, dy = fTop + 20;
    o.save();
    o.fillStyle = P.ivorySh; o.beginPath(); o.arc(cx, dy + 10, dw * 0.5 + 3, Math.PI, 0);
    o.lineTo(dx + dw + 3, h); o.lineTo(dx - 3, h); o.closePath(); o.fill();
    o.fillStyle = P.brLt; o.beginPath(); o.arc(cx, dy + 10, dw * 0.5 + 1, Math.PI, 0);
    o.lineTo(dx + dw + 1, h); o.lineTo(dx - 1, h); o.closePath(); o.fill();
    o.fillStyle = "#4d3524"; o.beginPath(); o.arc(cx, dy + 10, dw * 0.5 - 2, Math.PI, 0);
    o.lineTo(dx + dw - 2, h); o.lineTo(dx + 2, h); o.closePath(); o.fill();
    fr(o, P.br, cx - 1, dy + 2, 2, h - dy - 2);
    fr(o, P.brLt, dx + 4, dy + 18, dw - 8, 2);
    fr(o, P.brLt, dx + 4, dy + 28, dw - 8, 2);
    el(o, isSignal ? P.brHi : P.watLt, cx, dy - 3, 4.2, 4.2);
    o.restore();

    // Lierre émeraude tombant sur la maçonnerie
    [[12, rBot + 6, 7, 17], [w - 19, rBot + 6, 7, 20]].forEach(([vx, vy, vw, vh]) => {
      fr(o, P.emDk, vx, vy, vw, vh); fr(o, P.emLt, vx + 2, vy + 2, vw - 4, vh - 5);
    });
    fr(o, P.ivorySh, 0, h - 3, w, 3);
    _bastionCache[variant] = { sig, canvas: cv };
    return cv;
  }

  /* === 7. PILIERS D'ARCHE FORTIFIÉE & COURTINES CRÉNELÉES === */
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
    fr(ctx, "rgba(255,244,218,0.34)", sx, sy, T, T);
    for (let x = 5; x < T - 4; x += 6) {
      fr(ctx, "rgba(159,143,116,0.38)", sx + x, sy + 2, 2, T - 4);
      fr(ctx, "rgba(255,248,228,0.45)", sx + x + 2, sy + 2, 1, T - 4);
    }
    if (isOut) fr(ctx, P.ivorySh, pr.side === "L" ? sx : sx + T - 3, sy, 3, T);
    else fr(ctx, P.br, pr.side === "L" ? sx + T - 3 : sx, sy, 3, T);
    if (isTop) {
      fr(ctx, P.terra, sx, sy + 2, T, 5);
      fr(ctx, P.brLt, sx, sy + 7, T, 3);
      fr(ctx, P.brHi, sx, sy + 7, T, 1);
    } else if (isBot) {
      fr(ctx, P.br, sx, sy + 18, T, 3);
      fr(ctx, P.ivorySh, sx, sy + T - 4, T, 4);
      if (!isOut) {
        const p = osc(t, 2.3, pr.side === "L" ? 0 : 1.4);
        el(ctx, P.brDk, sx + 16, sy + 11, 7, 7);
        el(ctx, P.brLt, sx + 16, sy + 11, 5.2, 5.2);
        el(ctx, `rgba(255,240,176,${(0.76 + 0.24 * p).toFixed(2)})`, sx + 16, sy + 11, 2.8, 2.8);
      }
    }
    return true;
  }

  function drawCurtainWallTile(ctx, sx, sy, r, c, cw) {
    const h = tileHash(r, c, 811);
    if (r === cw.y0) {
      // Rangée supérieure : chemin de ronde crénelé en calcaire ivoire & laiton
      fr(ctx, P.ivoryMid, sx, sy, T, T);
      spr(ctx, "r7.w_ramp_t", sx, sy, T, T);
      fr(ctx, "rgba(255,246,222,0.34)", sx, sy, T, T);
      fr(ctx, "#fbf5e4", sx, sy, T, 2);
      // 2 merlons crénelés avec chaperon bronze
      fr(ctx, P.ivorySh, sx + 2, sy + 3, 12, 10);
      fr(ctx, P.ivoryHi, sx + 3, sy + 4, 10, 7);
      fr(ctx, P.brLt, sx + 2, sy + 3, 12, 2);
      fr(ctx, P.ivorySh, sx + 18, sy + 3, 12, 10);
      fr(ctx, P.ivoryHi, sx + 19, sy + 4, 10, 7);
      fr(ctx, P.brLt, sx + 18, sy + 3, 12, 2);
      // Bandeau bas laiton
      fr(ctx, P.br, sx, sy + T - 3, T, 3);
      fr(ctx, P.brHi, sx, sy + T - 3, T, 1);
      if (h % 5 === 0) sprClean(ctx, "r7.em_bush_0", sx + 6, sy + 10, 20, 16);
    } else {
      // Face Sud : appareil ivoire, meurtrière bronze & lierre émeraude
      fr(ctx, P.ivorySh, sx, sy, T, T);
      if (!spr(ctx, "r7.w_wall_f" + (h % 3), sx, sy, T, T)) fr(ctx, P.ivoryMid, sx, sy, T, T);
      fr(ctx, "rgba(250,240,214,0.34)", sx, sy, T, T);
      fr(ctx, "rgba(92,80,64,0.22)", sx, sy + 10, T, 1);
      fr(ctx, "rgba(92,80,64,0.22)", sx, sy + 21, T, 1);
      fr(ctx, P.brLt, sx, sy, T, 2);
      fr(ctx, P.ivorySh, sx, sy + T - 3, T, 3);
      if (c % 3 === 1) {
        drawArrowSlitLancet(ctx, sx + 11, sy + 6, 10, 18, c % 6 === 1);
      } else if (h % 3 === 0) {
        if (!sprClean(ctx, (h & 1) ? "r7.em_vine_l" : "r7.em_vine_d", sx + (h % 6), sy - 2, 22, 26)) {
          fr(ctx, P.em, sx + 10, sy, 6, 17); fr(ctx, P.emLt, sx + 11, sy + 2, 4, 11);
        }
      }
    }
    return true;
  }

  function drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) {
    const lm = s && s.landmarks;
    if (!lm) return false;
    const bastions = [
      { b: lm.southWestBastion, v: "sw", pri: P.em },
      { b: lm.southEastBastion, v: "se", pri: P.wat },
      { b: lm.northEastBastion, v: "ne", pri: P.terra }
    ];
    for (let i = 0; i < bastions.length; i++) {
      const it = bastions[i];
      if (it.b && inBox(it.b, c, r, 0)) {
        const b = it.b, cv = getBastionTowerCanvas(b, it.v);
        if (cv) {
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(cv, (c - b.x0) * T, (r - b.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
        } else { fr(ctx, P.ivory, sx, sy, T, T); fr(ctx, P.brLt, sx, sy, T, 2); }
        // Bannières flottantes en temps réel sur les angles bas
        if (r === b.y1 - 1 && (c === b.x0 || c === b.x1)) {
          drawBannerCloth(ctx, sx + 10, sy + 4, 12, 21, t, c * 0.7 + i, it.pri, P.brLt, P.brHi);
        }
        // Flamme solaire vivante au sommet de la Tour du Signal NE
        if (it.v === "ne" && r === b.y0 && (c === b.x0 + 1 || c === b.x0 + 2)) {
          const p = osc(t, 5.2, c * 0.8), fx = c === b.x0 + 1 ? sx + 32 : sx;
          el(ctx, `rgba(255,214,108,${(0.60 + 0.30 * p).toFixed(2)})`, fx, sy + 26, 12 + p * 2, 10 + p * 2);
          el(ctx, "#fffbe6", fx, sy + 24, 5.5, 6.2);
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

  /* === 8. RELIEF : HALOS DISCRETS SUR LES ESCALIERS D'ACCÈS === */
  function drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, ex) {
    if (tile === T_PASSAGE && ex && ex.psgInfo) {
      const t = (rc && rc.t) || 0, p = osc(t, 2.6, r * 0.5 + c * 0.6);
      if (ex.psgInfo.kind === "stair_up") drawGlow(ctx, sx + 16, sy + 16, 20, P.sunRgb, 0.14 + 0.06 * p);
      else if (ex.psgInfo.kind === "stair_down") drawGlow(ctx, sx + 16, sy + 16, 18, "66,198,217", 0.12 + 0.05 * p);
    }
    void th;
    return false; // Laisse biome_ruines_solar.js dessiner herbes interactives et chevrons dorés
  }

  /* === 9. ARCHES FORTIFIÉES SURPLOMBANTES === */
  function drawRampartArch(ctx, ar, camX, camY, t, viewW) {
    const x0 = ar.x0 * T - camX, x1 = (ar.x1 + 1) * T - camX, pw = x1 - x0;
    const ay = (ar.y0 - 1) * T - camY + 5, ah = 38, cx = (x0 + x1) * 0.5;
    if (x1 < -40 || x0 > (viewW || 448) + 40) return;
    // Ombre portée douce sous l'arche
    fr(ctx, "rgba(64,54,36,0.24)", x0 + 62, ay + ah + 14, pw - 124, 12);
    // Merlons crénelés couronnant l'arche
    for (let mx = x0 + 4; mx < x1 - 12; mx += 18) {
      fr(ctx, P.ivorySh, mx, ay - 9, 12, 10);
      fr(ctx, P.ivoryHi, mx + 1, ay - 8, 10, 7);
      fr(ctx, P.brLt, mx, ay - 9, 12, 2);
    }
    // Architrave en calcaire ivoire & corniche bronze
    fr(ctx, P.ivorySh, x0 - 4, ay - 2, pw + 8, ah + 4);
    fr(ctx, P.ivory, x0, ay, pw, ah - 2);
    fr(ctx, P.ivoryHi, x0, ay, pw, 5);
    fr(ctx, P.br, x0 - 3, ay - 2, pw + 6, 3);
    fr(ctx, P.brHi, x0, ay - 2, pw, 1);
    // Frise terre cuite, émeraude & laiton
    fr(ctx, P.terra, x0 + 4, ay + 9, pw - 8, 8);
    for (let x = x0 + 10; x < x1 - 12; x += 18) {
      fr(ctx, ar.style === "north" ? P.watLt : P.emLt, x, ay + 11, 10, 4);
      fr(ctx, P.brHi, x + 3, ay + 12, 4, 2);
    }
    fr(ctx, P.br, x0 - 2, ay + 19, pw + 4, 4);
    fr(ctx, P.brHi, x0, ay + 19, pw, 1);
    fr(ctx, P.ivoryDk, x0, ay + 23, pw, 13);
    for (let x = x0 + 6; x < x1 - 8; x += 10) fr(ctx, P.ivoryHi, x, ay + 26, 5, 5);
    // Bouclier solaire central en bronze & or pulsant
    const p = osc(t, 2.0, ar.style === "north" ? 1.1 : 0);
    el(ctx, P.ivorySh, cx, ay + 13, 18, 18);
    el(ctx, P.brDk, cx, ay + 13, 15.5, 15.5);
    el(ctx, P.brLt, cx, ay + 13, 12.5, 12.5);
    el(ctx, `rgba(255,232,148,${(0.76 + 0.24 * p).toFixed(2)})`, cx, ay + 13, 8 + p, 8 + p);
    el(ctx, ar.style === "north" ? P.watHi : "#fffbe6", cx, ay + 13, 3.6, 3.6);
    drawGlow(ctx, cx, ay + 13, 42 + p * 6, P.sunRgb, 0.18 + 0.06 * p);
    // Guirlandes de lierre émeraude & fanions flottants
    [x0 + 14, x1 - 24].forEach((vx, i) => {
      const vh = 13 + i * 5;
      fr(ctx, P.emDk, vx, ay + ah - 2, 9, vh);
      fr(ctx, P.emLt, vx + 2, ay + ah, 5, vh - 4);
    });
    drawBannerCloth(ctx, x0 + 36, ay + ah - 4, 10, 18, t, 0.3, P.em, P.brLt, P.brHi);
    drawBannerCloth(ctx, x1 - 46, ay + ah - 4, 10, 18, t, 1.5, P.terra, P.brLt, P.brHi);
  }

  /* === 10. AMBIANCE : ARCHES, HALOS & POUSSIÈRES D'OR / ÉMERAUDE === */
  function drawAtmosphere(rc, th) {
    if (!rc || !rc.ctx) return;
    const ctx = rc.ctx, s = rc.session, lm = s && s.landmarks;
    const w = rc.viewW || rc.VIEW_W || 448, h = rc.viewH || rc.VIEW_H || 352;
    const cx = rc.camX || 0, cy = rc.camY || 0, t = rc.t || 0;
    const p = osc(t, 2.1, 0.3);
    // 1. Arches fortifiées surplombantes
    if (lm && lm.rampartArches) {
      for (let i = 0; i < lm.rampartArches.length; i++) {
        drawRampartArch(ctx, lm.rampartArches[i], cx, cy, t, w);
      }
    }
    // 2. Halos des 3 bastions (fanal doré plus vif sur la Tour du Signal NE)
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
    // 3. Rose des Remparts, déversoirs & fanaux solaires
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
    // 4. 14 particules dérivantes (poussières d'or & feuilles émeraude)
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
    VERSION: "V8.0-v80g",
    drawMoatSpoutsInTile, drawWatchPlazaInTile, drawSignalBeacon,
    getBastionTowerCanvas, drawArchPierTile, drawCurtainWallTile, drawRampartArch,
    drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere
  };
})();
