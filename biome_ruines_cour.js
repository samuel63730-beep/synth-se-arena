/* BIOME 7 — RUINES OUBLIÉES : Z1 COUR DES AUTOMATES (v80b — Grand Arc 2/11 Cité Solaire)
   Pavillon doré des Archives, Place des Automates & cadran mécanique, engrenages au sol,
   bassin curatif turquoise, arche Ouest des Cryptes et Veilleur Kael aux couleurs solaires. */
(() => {
  "use strict";
  const WE = (window._WE = window._WE || {});
  const RH = WE._ruinesRenderHelpers;
  const RS = WE.RUINES_SOLAR;
  if (!RH || !RS) return;

  const T = WE.TILE_PX || 32;
  const T_FLOOR = WE.T_FLOOR !== undefined ? WE.T_FLOOR : 0;
  const T_PATH = WE.T_PATH !== undefined ? WE.T_PATH : 1;
  const T_WALL = WE.T_WALL !== undefined ? WE.T_WALL : 2;
  const T_BRIDGE = WE.T_BRIDGE !== undefined ? WE.T_BRIDGE : 5;
  const T_CAMP = WE.T_CAMP !== undefined ? WE.T_CAMP : 6;
  const T_ALTAR = WE.T_ALTAR !== undefined ? WE.T_ALTAR : 7;
  const T_FOUNTAIN = WE.T_FOUNTAIN !== undefined ? WE.T_FOUNTAIN : 8;
  const T_PASSAGE = WE.T_PASSAGE !== undefined ? WE.T_PASSAGE : 9;

  const { spr, sprClean, ready, drawGlow, drawShadow, getCell, osc } = RH;
  const P = RS.SOLAR_PAL;
  const fr = RS.fr || ((ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); });
  const el = RS.el || ((ctx, col, cx, cy, rx, ry) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(Math.round(cx), Math.round(cy), rx, ry, 0, 0, 6.2832); ctx.fill(); });
  const inBox = RS.inBox || ((b, c, r, pad) => Boolean(b && c >= b.x0 - (pad || 0) && c <= b.x1 + (pad || 0) && r >= b.y0 - (pad || 0) && r <= b.y1 + (pad || 0)));
  const isPathTile = t => t === T_PATH || t === T_CAMP || t === T_ALTAR || t === T_BRIDGE || t === T_FOUNTAIN || t === T_PASSAGE;
  const seq = (p, n) => Array.from({ length: n }, (_, i) => "r7." + p + i);
  const K_CBRZ = seq("c_brazier_w_", 8);

  /* === 1. UTILITAIRES : CHEVRON DORÉ & BANNIÈRE FLOTTANTE === */
  function drawChevron(ctx, sx, sy, dir, t, rgb, ph) {
    const p = osc(t, 3.6, ph || 0), mv = Math.sin((t || 0) * 4.0 + (ph || 0)) * 1.4;
    ctx.save();
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    const trace = () => {
      ctx.beginPath();
      if (dir === "N") { ctx.moveTo(sx + 10, sy + 20 + mv); ctx.lineTo(sx + 16, sy + 13 + mv); ctx.lineTo(sx + 22, sy + 20 + mv); }
      else if (dir === "S") { ctx.moveTo(sx + 10, sy + 12 - mv); ctx.lineTo(sx + 16, sy + 19 - mv); ctx.lineTo(sx + 22, sy + 12 - mv); }
      else if (dir === "W") { ctx.moveTo(sx + 20 + mv, sy + 10); ctx.lineTo(sx + 13 + mv, sy + 16); ctx.lineTo(sx + 20 + mv, sy + 22); }
      else { ctx.moveTo(sx + 12 - mv, sy + 10); ctx.lineTo(sx + 19 - mv, sy + 16); ctx.lineTo(sx + 12 - mv, sy + 22); }
    };
    ctx.strokeStyle = "rgba(92,64,28,0.68)"; ctx.lineWidth = 4.2; trace(); ctx.stroke();
    ctx.strokeStyle = `rgba(${rgb || "255,242,188"},${(0.76 + 0.24 * p).toFixed(2)})`; ctx.lineWidth = 2.2; trace(); ctx.stroke();
    ctx.restore();
  }

  function drawBannerCloth(ctx, x, y, w, h, t, ph, pri, trim, emb) {
    const w1 = Math.sin((t || 0) * 2.5 + (ph || 0)) * 1.4;
    const w2 = Math.sin((t || 0) * 2.5 + (ph || 0) + 1.1) * 2.2;
    fr(ctx, P.brDk, x - 1, y - 1, w + 2, 2);
    fr(ctx, trim || P.brLt, x - 2, y - 1, 2, 2);
    fr(ctx, trim || P.brLt, x + w, y - 1, 2, 2);
    ctx.save();
    ctx.fillStyle = pri || P.em;
    ctx.beginPath();
    ctx.moveTo(x, y + 1); ctx.lineTo(x + w, y + 1);
    ctx.lineTo(x + w + w1, y + h * 0.62); ctx.lineTo(x + w + w2, y + h);
    ctx.lineTo(x + w * 0.5 + w2 * 0.75, y + h - 4);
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

  /* === 2. CADRAN MÉCANIQUE DE LA PLACE DES AUTOMATES === */
  function drawAutomatonPlazaInTile(ctx, sx, sy, r, c, t, ap) {
    const rPx = (ap.r || 3.5) * T;
    if (Math.hypot(c - ap.x, r - ap.y) * T > rPx + T) return;
    const cx = sx + (ap.x - c) * T + 16, cy = sy + (ap.y - r) * T + 16;
    const p = osc(t, 1.9, 0.3);
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    // Socle calcaire ivoire lumineux + double anneau bronze/laiton
    el(ctx, P.ivoryHi, cx, cy, rPx, rPx);
    ctx.strokeStyle = P.ivoryDk; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 2, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brDk; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 6, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 6, 0, 6.2832); ctx.stroke();
    // Anneau turquoise pulsant
    ctx.strokeStyle = `rgba(66,198,217,${(0.42 + 0.22 * p).toFixed(2)})`; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.78, 0, 6.2832); ctx.stroke();
    // 8 rayons solaires dorés + graduations d'horlogerie
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.2832, maj = (i % 2 === 0);
      ctx.strokeStyle = maj ? P.br : P.brLt;
      ctx.lineWidth = maj ? 3.2 : 1.6;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * rPx * 0.30, cy + Math.sin(a) * rPx * 0.30);
      ctx.lineTo(cx + Math.cos(a) * rPx * (maj ? 0.90 : 0.76), cy + Math.sin(a) * rPx * (maj ? 0.90 : 0.76));
      ctx.stroke();
    }
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * 6.2832;
      el(ctx, (i & 1) ? P.br : P.brHi, cx + Math.cos(a) * (rPx - 12), cy + Math.sin(a) * (rPx - 12), i & 1 ? 1.8 : 2.5, i & 1 ? 1.8 : 2.5);
    }
    // Bague dentée tournante lente en laiton
    ctx.save(); ctx.translate(cx, cy); ctx.rotate((t || 0) * 0.20);
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 2.4;
    ctx.setLineDash([8, 5]);
    ctx.beginPath(); ctx.arc(0, 0, rPx * 0.56, 0, 6.2832); ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 6.2832;
      el(ctx, P.brDk, Math.cos(a) * rPx * 0.56, Math.sin(a) * rPx * 0.56, 4.2, 4.2);
      el(ctx, P.brHi, Math.cos(a) * rPx * 0.56, Math.sin(a) * rPx * 0.56, 2.4, 2.4);
    }
    ctx.restore();
    // Rosace intérieure turquoise & or
    el(ctx, P.ivory, cx, cy, rPx * 0.36, rPx * 0.36);
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.36, 0, 6.2832); ctx.stroke();
    drawGlow(ctx, cx, cy, rPx * 0.52, "66,198,217", 0.10 + 0.06 * p);
    ctx.restore();
  }

  /* === 3. ENGRENAGES MÉCANIQUES ENCASTRÉS AU SOL === */
  function drawFloorGearsInTile(ctx, sx, sy, r, c, t, gears) {
    if (!gears || !gears.length) return;
    for (let i = 0; i < gears.length; i++) {
      const g = gears[i], rPx = (g.r || 1.0) * T;
      if (Math.hypot(c - g.x, r - g.y) * T > rPx + T) continue;
      const cx = sx + (g.x - c) * T + 16, cy = sy + (g.y - r) * T + 16;
      ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
      // Fosse circulaire sombre-turquoise cerclée de calcaire & laiton
      el(ctx, P.ivoryDk, cx, cy, rPx + 4, rPx + 4);
      el(ctx, P.ivoryHi, cx, cy, rPx + 2, rPx + 2);
      el(ctx, P.watDeep, cx, cy, rPx - 1, rPx - 1);
      el(ctx, "rgba(10,48,60,0.72)", cx, cy, rPx - 4, rPx - 4);
      RS.drawBrassGear(ctx, cx, cy, rPx - 2, (t || 0) * (i & 1 ? -0.42 : 0.38) + i * 0.6, 0.96, osc(t, 2.0, i));
      ctx.strokeStyle = P.brLt; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(cx, cy, rPx + 1, 0, 6.2832); ctx.stroke();
      ctx.restore();
    }
  }

  /* === 4. PAVILLON DES ARCHIVES — ARCHITECTURE CITÉ SOLAIRE (224×224) === */
  let _solarArchCache = null;

  function drawSolarWindow(o, x, y, w, h) {
    fr(o, P.ivorySh, x - 2, y + 4, w + 4, h - 2);
    fr(o, P.ivoryHi, x - 1, y + 3, w + 2, h - 2);
    fr(o, P.brLt, x - 2, y + h, w + 4, 3);
    o.save();
    o.fillStyle = P.brDk;
    o.beginPath(); o.arc(x + w * 0.5, y + w * 0.5, w * 0.5 + 1, Math.PI, 0);
    o.lineTo(x + w + 1, y + h); o.lineTo(x - 1, y + h); o.closePath(); o.fill();
    const g = o.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, P.watLt); g.addColorStop(0.38, P.wat);
    g.addColorStop(0.76, P.brLt); g.addColorStop(1, P.brHi);
    o.fillStyle = g;
    o.beginPath(); o.arc(x + w * 0.5, y + w * 0.5, w * 0.5 - 1, Math.PI, 0);
    o.lineTo(x + w - 1, y + h - 1); o.lineTo(x + 1, y + h - 1); o.closePath(); o.fill();
    fr(o, P.brDk, x + Math.floor(w * 0.5) - 1, y + 2, 2, h - 2);
    fr(o, P.brDk, x + 1, y + Math.floor(h * 0.52), w - 2, 2);
    fr(o, "rgba(255,252,232,0.55)", x + 3, y + 7, 2, h - 12);
    o.restore();
  }

  function drawIvoryColumn(o, x, y, w, h) {
    fr(o, P.ivorySh, x - 2, y - 2, w + 4, 5);
    fr(o, P.ivoryHi, x - 2, y - 1, w + 4, 3);
    fr(o, P.brLt, x - 1, y + 2, w + 2, 2);
    fr(o, P.ivoryDk, x, y + 4, w, h - 10);
    fr(o, P.ivory, x + 1, y + 4, w - 2, h - 10);
    for (let fx = 2; fx < w - 2; fx += 4) fr(o, P.ivoryMid, x + fx, y + 5, 2, h - 12);
    fr(o, "#fbf6e6", x + 1, y + 4, 1, h - 11);
    fr(o, P.br, x - 1, y + Math.floor(h * 0.54), w + 2, 2);
    fr(o, P.brLt, x - 1, y + h - 7, w + 2, 2);
    fr(o, P.ivoryMid, x - 2, y + h - 5, w + 4, 4);
    fr(o, P.ivorySh, x - 3, y + h - 2, w + 6, 3);
  }

  function getSolarArchivesCanvas(b) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const rdy = ready("r7.w_wall_f0") ? 1 : 0;
    const sig = `sol_${b.x0},${b.y0},${b.x1},${b.y1},${rdy}`;
    if (_solarArchCache && _solarArchCache.sig === sig) return _solarArchCache.canvas;

    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5), rBot = 104, eY = 108, fTop = eY + 15;

    // 1. Maçonnerie en pierre calcaire ivoire lumineuse
    fr(o, P.ivoryMid, 0, rBot, w, h - rBot);
    for (let ty = rBot; ty < h; ty += 32) {
      for (let tx = 0; tx < w; tx += 32) {
        const ki = ((tx / 32 | 0) + (ty / 32 | 0)) % 3;
        if (!spr(o, "r7.w_wall_f" + ki, tx, ty, 32, 32)) fr(o, ki & 1 ? P.ivory : P.ivoryHi, tx, ty, 32, 32);
      }
    }
    fr(o, "rgba(255,246,220,0.40)", 0, rBot, w, h - rBot);
    for (let ry = rBot + 12; ry < h; ry += 12) fr(o, "rgba(159,143,116,0.34)", 0, ry, w, 1);

    // 2. Toit à tuiles terre cuite & ocre solaire + mousse émeraude + corniches laiton
    fr(o, P.terraDk, 0, 26, w, rBot - 22);
    fr(o, P.terra, 2, 28, w - 4, rBot - 28);
    for (let ry = 32; ry < rBot - 4; ry += 8) {
      fr(o, ry % 16 === 0 ? "#cf8250" : P.terra, 4, ry, w - 8, 5);
      fr(o, P.terraDk, 4, ry + 5, w - 8, 2);
      for (let sx = (ry % 16 === 0 ? 10 : 2); sx < w - 6; sx += 14) fr(o, "rgba(104,52,28,0.40)", sx, ry, 1, 7);
    }
    // Touches de lierre/mousse émeraude sur le toit
    fr(o, "rgba(45,138,94,0.42)", 16, 52, 24, 6); fr(o, "rgba(140,227,168,0.28)", 18, 53, 12, 3);
    fr(o, "rgba(45,138,94,0.38)", w - 44, 72, 26, 6); fr(o, "rgba(140,227,168,0.26)", w - 40, 73, 12, 3);
    // Faîtage & corniche ivoire/laiton
    fr(o, P.br, 0, 26, w, 4); fr(o, P.brHi, 0, 26, w, 1);
    fr(o, P.ivorySh, 0, rBot - 4, w, 4); fr(o, P.ivoryHi, 2, rBot - 3, w - 4, 2);
    fr(o, P.br, 0, rBot, w, 3); fr(o, P.brHi, 0, rBot, w, 1);

    // 3. Grand dôme central en cuivre patiné turquoise nervuré de laiton
    const dW = 114, dH = 68, dB = 92;
    o.save();
    o.fillStyle = P.brDk; o.beginPath(); o.ellipse(cx, dB, dW * 0.5 + 4, dH + 2, 0, Math.PI, 0); o.fill();
    const dg = o.createRadialGradient(cx - 18, dB - 42, 8, cx, dB - 14, 70);
    dg.addColorStop(0, P.watHi); dg.addColorStop(0.32, P.watLt);
    dg.addColorStop(0.68, P.wat); dg.addColorStop(1, P.watDeep);
    o.fillStyle = dg; o.beginPath(); o.ellipse(cx, dB, dW * 0.5, dH, 0, Math.PI, 0); o.fill();
    [-0.78, -0.45, -0.15, 0.15, 0.45, 0.78].forEach(f => {
      o.strokeStyle = Math.abs(f) < 0.2 ? P.brHi : P.brLt;
      o.lineWidth = Math.abs(f) < 0.2 ? 2.8 : 1.9;
      o.beginPath(); o.moveTo(cx, dB - dH);
      o.quadraticCurveTo(cx + f * dW * 0.62, dB - dH * 0.55, cx + f * dW * 0.49, dB);
      o.stroke();
    });
    // Tambour en calcaire ivoire à lucarnes dorées
    fr(o, P.ivory, cx - dW * 0.5 - 4, dB - 2, dW + 8, 13);
    fr(o, P.br, cx - dW * 0.5 - 5, dB - 3, dW + 10, 3);
    fr(o, P.brLt, cx - dW * 0.5 - 5, dB + 10, dW + 10, 2);
    [-34, -12, 10, 32].forEach(dx => {
      fr(o, P.brDk, cx + dx - 3, dB + 1, 6, 8);
      fr(o, P.brHi, cx + dx - 2, dB + 2, 4, 6);
    });
    // Flèche astrolabe solaire en or
    fr(o, P.br, cx - 9, dB - dH - 3, 18, 4);
    fr(o, P.brLt, cx - 2, dB - dH - 18, 4, 16);
    el(o, P.brDk, cx, dB - dH - 20, 6.5, 6.5);
    el(o, P.brLt, cx, dB - dH - 20, 4.8, 4.8);
    el(o, P.brHi, cx - 1, dB - dH - 21, 2.2, 2.2);
    o.restore();

    // 4. Lucarnes latérales + frise géométrique + soubassement calcaire
    [32, w - 50].forEach(lx => {
      fr(o, P.ivorySh, lx - 2, 48, 22, 22);
      fr(o, P.ivoryHi, lx, 50, 18, 18);
      fr(o, P.brLt, lx - 2, 48, 22, 2);
      fr(o, P.wat, lx + 4, 54, 10, 10);
      fr(o, P.watHi, lx + 5, 55, 3, 4);
      fr(o, P.brDk, lx + 8, 54, 2, 10);
    });
    fr(o, P.ivoryDk, 0, eY, w, 12);
    fr(o, P.ivoryHi, 0, eY + 11, w, 2);
    fr(o, P.br, 0, eY + 13, w, 2);
    for (let gx = 10; gx < w - 10; gx += 16) {
      fr(o, P.terra, gx, eY + 2, 10, 7);
      fr(o, gx % 32 === 10 ? P.watLt : P.brHi, gx + 3, eY + 4, 4, 3);
    }
    fr(o, P.ivoryDk, 0, h - 18, w, 18);
    fr(o, P.ivoryHi, 0, h - 18, w, 3);
    fr(o, P.ivorySh, 0, h - 3, w, 3);

    // 5. 4 vitraux lancettes turquoise/or & 4 colonnes cannelées en ivoire
    drawSolarWindow(o, 18, fTop + 14, 16, 44);
    drawSolarWindow(o, 44, fTop + 18, 14, 38);
    drawSolarWindow(o, w - 58, fTop + 18, 14, 38);
    drawSolarWindow(o, w - 34, fTop + 14, 16, 44);
    [2, 62, w - 74, w - 14].forEach(colX => drawIvoryColumn(o, colX, fTop - 2, 12, h - fTop));

    // 6. Avant-corps central, rosace solaire & portail double en cèdre/laiton aligné sur doorX0..doorX1
    const pX0 = (b.doorX0 - b.x0) * T, pW = (b.doorX1 - b.doorX0 + 1) * T, pCx = pX0 + pW * 0.5;
    fr(o, P.ivory, pX0 + 8, fTop + 2, pW - 16, h - fTop - 2);
    el(o, P.ivorySh, pCx, fTop + 18, 13.5, 13.5);
    el(o, P.brLt, pCx, fTop + 18, 11.5, 11.5);
    el(o, P.wat, pCx, fTop + 18, 8.8, 8.8);
    el(o, P.brHi, pCx, fTop + 18, 4.6, 4.6);
    fr(o, P.brDk, pCx - 1, fTop + 8, 2, 20);
    fr(o, P.brDk, pCx - 10, fTop + 17, 20, 2);

    const dX = pX0 + 18, dW2 = pW - 36, dY = fTop + 34, dH2 = h - dY;
    const arc = (col, pad) => {
      o.fillStyle = col; o.beginPath(); o.arc(pCx, dY + 18, dW2 * 0.5 + pad, Math.PI, 0);
      o.lineTo(dX + dW2 + pad, h); o.lineTo(dX - pad, h); o.closePath(); o.fill();
    };
    o.save();
    arc(P.ivorySh, 8); arc(P.ivoryHi, 5); arc(P.brLt, 1);
    const ig = o.createLinearGradient(pCx, dY + 6, pCx, h);
    ig.addColorStop(0, P.brDk); ig.addColorStop(0.55, P.br); ig.addColorStop(1, P.brHi);
    arc(ig, -1);
    // Battants en cèdre sombre & pentures laiton
    fr(o, "#5c3b28", dX + 1, dY + 12, 16, dH2 - 12);
    fr(o, "#7d5136", dX + 3, dY + 14, 12, dH2 - 16);
    fr(o, P.brLt, dX + 13, dY + Math.floor(dH2 * 0.56), 3, 6);
    fr(o, "#5c3b28", dX + dW2 - 17, dY + 12, 16, dH2 - 12);
    fr(o, "#7d5136", dX + dW2 - 15, dY + 14, 12, dH2 - 16);
    fr(o, P.brLt, dX + dW2 - 16, dY + Math.floor(dH2 * 0.56), 3, 6);
    fr(o, P.brHi, pCx - 4, dY - 6, 8, 9);
    fr(o, P.watLt, pCx - 2, dY - 3, 4, 4);
    o.restore();

    _solarArchCache = { sig, canvas: cv };
    return cv;
  }

  function drawSolarArchivesWall(ctx, sx, sy, r, c, t, s) {
    const b = s && s.landmarks && s.landmarks.archivesBuilding;
    if (!inBox(b, c, r, 0)) return false;
    const cv = getSolarArchivesCanvas(b);
    if (!cv) {
      fr(ctx, P.ivory, sx, sy, T, T);
      fr(ctx, P.brLt, sx, sy, T, 2);
      return true;
    }
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(cv, (c - b.x0) * T, (r - b.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
    if (r === b.y1 - 2 && (c === b.doorX0 - 1 || c === b.doorX1 + 1)) {
      drawBannerCloth(ctx, sx + 10, sy + 13, 12, 20, t, c * 0.8, c < b.doorX0 ? P.em : P.terra, P.brLt, P.brHi);
    }
    return true;
  }

  function drawSolarArchivesDoorRelief(ctx, sx, sy, r, c, t, s) {
    const b = s && s.landmarks && s.landmarks.archivesBuilding;
    if (!b || r !== b.doorY || c < b.doorX0 || c > b.doorX1) return false;
    const mid = Math.floor((b.doorX0 + b.doorX1) / 2), p = osc(t, 2.6, c * 0.4);
    fr(ctx, "rgba(92,80,64,0.30)", sx, sy, T, 4);
    fr(ctx, P.ivoryHi, sx, sy + 4, T, 6);
    fr(ctx, P.ivoryDk, sx, sy + 10, T, 3);
    fr(ctx, P.brLt, sx + (c === b.doorX0 ? 4 : 0), sy + 10, T - (c === b.doorX0 || c === b.doorX1 ? 4 : 0), 2);
    if (c === mid) {
      fr(ctx, `rgba(255,224,148,${(0.28 + 0.14 * p).toFixed(2)})`, sx + 2, sy + 2, T - 4, T - 6);
      if (!sprClean(ctx, "r7.cdoor_w_o", sx - 6, sy - 6, T + 12, T)) {
        fr(ctx, P.brDk, sx + 6, sy, 20, 18);
        fr(ctx, P.brHi, sx + 9, sy + 2, 14, 14);
      }
      drawGlow(ctx, sx + 16, sy + 10, 30, "255,224,148", 0.24 + 0.10 * p);
      drawGlow(ctx, sx + 16, sy + 6, 18, "66,198,217", 0.14 + 0.06 * p);
      drawChevron(ctx, sx, sy + 4, "N", t, "255,244,196", 0.2);
    } else {
      fr(ctx, `rgba(255,224,148,${(0.14 + 0.08 * p).toFixed(2)})`, sx + 4, sy + 4, T - 8, 12);
    }
    return true;
  }

  /* === 5. ARCHE OUEST DES CRYPTES (CALCAIRE IVOIRE, BRONZE & TURQUOISE) === */
  function findSolarCrypt(s, r, c, wall) {
    const list = s && s.landmarks && s.landmarks.cryptEntries;
    if (!list) return null;
    const d = wall ? 1 : 0;
    for (let i = 0; i < list.length; i++) {
      const ce = list[i];
      if (ce.dir === "W" && c === ce.x - d && r >= ce.y - 1 && r <= ce.y + 1) return ce;
      if (ce.dir === "E" && c === ce.x + d && r >= ce.y - 1 && r <= ce.y + 1) return ce;
    }
    return null;
  }

  function drawSolarCryptArchWall(ctx, sx, sy, r, c, t, s) {
    const ce = findSolarCrypt(s, r, c, true);
    if (!ce) return false;
    const p = osc(t, 2.4, r * 0.8), bf = (Math.floor((t || 0) * 8) + r * 3 + c) & 7;
    const isW = ce.dir === "W", eX = isW ? sx + T - 12 : sx;
    fr(ctx, P.ivoryDk, sx, sy, T, T);
    spr(ctx, "r7.w_wall_b" + ((c + r) % 3), sx, sy, T, T);
    fr(ctx, "rgba(236,228,208,0.28)", sx, sy, T, T);
    if (r === ce.y) {
      fr(ctx, P.watDeep, eX, sy + 2, 12, T - 4);
      fr(ctx, "rgba(10,36,48,0.78)", eX, sy + 4, 10, T - 8);
      fr(ctx, P.br, eX + (isW ? -3 : 12), sy, 3, T);
      fr(ctx, P.brLt, eX + (isW ? -1 : 10), sy + 2, 2, T - 4);
      // Clé de voûte turquoise lumineuse
      el(ctx, `rgba(66,198,217,${(0.55 + 0.30 * p).toFixed(2)})`, eX + 5, sy + 16, 4.2, 5.2);
      el(ctx, P.watHi, eX + 5, sy + 16, 2.0, 2.8);
    } else {
      const bx = isW ? sx + 4 : sx + 10;
      fr(ctx, P.ivoryMid, eX, sy, 12, T);
      fr(ctx, P.ivoryHi, eX + (isW ? 1 : 8), sy + 2, 3, T - 4);
      fr(ctx, P.brLt, eX + (isW ? 9 : 0), sy + (r < ce.y ? T - 3 : 0), 3, 3);
      if (!sprClean(ctx, K_CBRZ[bf], bx, sy, 18, 30)) {
        fr(ctx, P.brDk, bx + 3, sy + 14, 12, 12);
        fr(ctx, P.brLt, bx + 2, sy + 11, 14, 4);
      }
      el(ctx, `rgba(255,204,96,${(0.65 + 0.25 * p).toFixed(2)})`, bx + 9, sy + 7, 4.5 + p, 5.5 + p);
      drawGlow(ctx, bx + 9, sy + 8, 20, "255,208,108", 0.20 + 0.08 * p);
    }
    return true;
  }

  function drawSolarCryptPassage(ctx, sx, sy, r, c, t, s) {
    const ce = findSolarCrypt(s, r, c, false);
    if (!ce) return false;
    const p = osc(t, 2.6, r * 0.7), isW = ce.dir === "W";
    const g = ctx.createLinearGradient(isW ? sx : sx + T, sy, isW ? sx + T : sx, sy);
    g.addColorStop(0, "rgba(15,82,98,0.82)");
    g.addColorStop(0.58, `rgba(66,198,217,${(0.24 + 0.12 * p).toFixed(2)})`);
    g.addColorStop(1, "rgba(236,228,208,0.08)");
    ctx.fillStyle = g; ctx.fillRect(sx, sy, T, T);
    if (r === ce.y) {
      if (!sprClean(ctx, isW ? "r7.cgrate_w_o" : "r7.grate_s_o", sx, sy, T, T)) {
        sprClean(ctx, "r7.grate_s_o", sx, sy, T, T);
      }
      drawGlow(ctx, sx + (isW ? 6 : 26), sy + 16, 26, "66,198,217", 0.22 + 0.10 * p);
      drawChevron(ctx, sx, sy, ce.dir, t, "168,240,247", 0.4);
    }
    return true;
  }

  /* === 6. GRAND BASSIN CURATIF DES AUTOMATES === */
  function drawSolarAutomatonFountain(ctx, sx, sy, t) {
    const p = osc(t, 2.6, 0.1), p2 = osc(t, 4.2, 1.3);
    drawShadow(ctx, sx + 16, sy + 24, 24, 13, 0.28);
    if (!sprClean(ctx, "r7.fnt_lg", sx - 16, sy - 22, 64, 58)) {
      el(ctx, P.ivorySh, sx + 16, sy + 18, 22, 14);
      el(ctx, P.ivoryHi, sx + 16, sy + 15, 20, 12);
      el(ctx, P.brLt, sx + 16, sy + 15, 17, 10);
      el(ctx, P.wat, sx + 16, sy + 15, 15, 8.5);
      el(ctx, P.ivoryHi, sx + 16, sy + 8, 7, 5);
    }
    // Anneau turquoise animé et gerbe d'eau cristalline
    ctx.save();
    ctx.strokeStyle = `rgba(168,240,247,${(0.45 + 0.28 * p).toFixed(2)})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(sx + 16, sy + 15, 10 + p * 3, 5.5 + p * 1.5, 0, 0, 6.2832); ctx.stroke();
    ctx.restore();
    el(ctx, `rgba(168,240,247,${(0.68 + 0.28 * p2).toFixed(2)})`, sx + 16, sy - 2, 4.2 + p2, 7.5 + p2);
    el(ctx, "#ffffff", sx + 16, sy - 5, 2.2, 3.0);
    el(ctx, P.brHi, sx + 16, sy + 8, 3.2, 2.2);
    drawGlow(ctx, sx + 16, sy + 8, 34 + p * 5, "66,198,217", 0.22 + 0.08 * p);
    drawGlow(ctx, sx + 16, sy + 4, 18 + p2 * 3, "255,232,148", 0.14 + 0.06 * p2);
    return true;
  }

  /* === 7. VEILLEUR KAEL (TENUE CITÉ SOLAIRE : ÉMERAUDE, IVOIRE & LAITON) === */
  function drawSolarKaelNpc(ctx, sx, sy, npc, t) {
    if (!npc) return;
    const ph = npc.x * 1.7 + npc.y * 0.9;
    const bob = Math.sin((t || 0) * 2.6 + ph) > 0.35 ? -1 : 0;
    const p = osc(t, 2.4, ph);
    const x = Math.round(sx + 6), y = Math.round(sy - 4 + bob);
    const ex = npc.dir === "right" ? 1 : npc.dir === "left" ? -1 : 0;
    const sw = Math.round(Math.sin((t || 0) * 2.2) * 0.6);
    drawShadow(ctx, sx + 16, sy + 27, 9, 3.8, 0.30);
    const f = (col, ox, oy, w, h) => fr(ctx, col, x + ox, y + oy, w, h);
    // Bottes cuir sombre
    f("#4a3626", 3, 25, 5, 5); f("#4a3626", 12, 25, 5, 5);
    // Manteau émeraude & tabard ivoire bordé de laiton doré
    f(P.emDk, 2, 12, 16, 14);
    f(P.em, 4, 13, 12, 11);
    f(P.ivoryHi, 7, 13, 6, 11);
    f(P.brLt, 2, 11, 16, 2);
    f(P.brHi, 9, 11, 2, 3);
    f("#5c442c", 2, 20, 16, 2);
    f(P.brLt, 8, 20, 4, 2);
    f(P.br, 3, 24, 14, 1);
    // Visage
    f("#f2d2b6", 5, 4, 10, 8);
    f("#242b26", 6 + ex, 7, 2, 2); f("#242b26", 12 + ex, 7, 2, 2);
    // Capuche émeraude-bronze
    f(P.emDk, 3, 0, 14, 5);
    f(P.emLt, 4, 1, 12, 3);
    f(P.emDk, 3, 4, 3, 6); f(P.emDk, 14, 4, 3, 6);
    f(P.brLt, 5, 3, 10, 1);
    // Bâton-lanterne en laiton avec cœur or/turquoise
    f(P.brDk, 18, 6, 2, 23);
    f(P.brLt, 17, 4, 4, 2);
    f(P.brDk, 16 + sw, 5, 6, 5);
    f(p > 0.45 ? P.brHi : P.watHi, 17 + sw, 6, 4, 3);
    drawGlow(ctx, x + 19 + sw, y + 7, 14, p > 0.45 ? "255,224,132" : "66,198,217", 0.22 + 0.10 * p);
  }

  /* === 8. HOOKS ENREGISTRÉS POUR ruines_cour === */
  function findKaelNpc(s, r, c) {
    const list = s && s.landmarks && s.landmarks.npcSpots;
    if (!list) return null;
    for (let i = 0; i < list.length; i++) {
      const npc = list[i];
      if (npc && npc.x === c && npc.y === r) return npc;
    }
    return null;
  }

  function drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, th) {
    const s = rc && rc.session;
    if (tile === T_WALL && findKaelNpc(s, r, c)) {
      RS.drawSolarFloor(ctx, sx, sy, r, c, th, s, (rc && rc.t) || 0);
      return true;
    }
    void nb;
    return false;
  }

  function drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th) {
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    if (lm) {
      if (lm.automatonPlaza && isPathTile(tile)) drawAutomatonPlazaInTile(ctx, sx, sy, r, c, t, lm.automatonPlaza);
      if (lm.gears && (tile === T_FLOOR || isPathTile(tile))) drawFloorGearsInTile(ctx, sx, sy, r, c, t, lm.gears);
    }
    void th;
    // Retourne false pour laisser biome_ruines_solar.js dessiner arbres, DECAL_MAP (piliers, statues, barrières, props...) et scatter
    return false;
  }

  function drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) {
    if (drawSolarArchivesWall(ctx, sx, sy, r, c, t, s)) return true;
    if (drawSolarCryptArchWall(ctx, sx, sy, r, c, t, s)) return true;
    const npc = findKaelNpc(s, r, c);
    if (npc) { drawSolarKaelNpc(ctx, sx, sy, npc, t); return true; }
    void nW; void sW; void wW; void eW; void th;
    return false;
  }

  function drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, ex) {
    const s = rc && rc.session, t = (rc && rc.t) || 0;
    if (tile === T_FOUNTAIN) return drawSolarAutomatonFountain(ctx, sx, sy, t);
    if (tile === T_PASSAGE) {
      if (drawSolarArchivesDoorRelief(ctx, sx, sy, r, c, t, s)) return true;
      if (drawSolarCryptPassage(ctx, sx, sy, r, c, t, s)) return true;
    }
    void th; void ex;
    return false;
  }

  function drawAtmosphere(rc, th) {
    if (!rc || !rc.ctx) return;
    const ctx = rc.ctx, s = rc.session, lm = s && s.landmarks;
    const cx = rc.camX || 0, cy = rc.camY || 0, t = rc.t || 0;
    const p = osc(t, 2.0, 0.3);
    // Halo solaire au-dessus du dôme et du parvis des Archives
    if (lm && lm.archivesBuilding) {
      const b = lm.archivesBuilding;
      const dx = ((b.x0 + b.x1 + 1) * 0.5) * T - cx, dy = (b.y0 + 1.2) * T - cy;
      drawGlow(ctx, dx, dy, 88 + p * 8, P.sunRgb, 0.14 + 0.05 * p);
      drawGlow(ctx, ((b.doorX0 + b.doorX1 + 1) * 0.5) * T - cx, (b.doorY + 0.5) * T - cy, 46, "255,224,148", 0.12 + 0.04 * p);
    }
    // Lueur turquoise cristalline sur la Place des Automates & le bassin NE
    if (lm && lm.automatonPlaza) {
      drawGlow(ctx, (lm.automatonPlaza.x + 0.5) * T - cx, (lm.automatonPlaza.y + 0.5) * T - cy, 78 + p * 8, "66,198,217", 0.10 + 0.04 * p);
    }
    drawGlow(ctx, 31.5 * T - cx, 10 * T - cy, 68 + p * 6, "66,198,217", 0.08 + 0.03 * p);
    // Léger reflet ambré/turquoise devant l'arche Ouest des Cryptes
    if (lm && lm.cryptEntries) {
      for (let i = 0; i < lm.cryptEntries.length; i++) {
        const ce = lm.cryptEntries[i];
        drawGlow(ctx, (ce.x + 0.5) * T - cx, (ce.y + 0.5) * T - cy, 52 + p * 5, "66,198,217", 0.11 + 0.04 * p);
      }
    }
    void th;
  }

  RS.registerZone("ruines_cour", { drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere });

  WE.RUINES_COUR = {
    VERSION: "V8.0-v80b",
    drawAutomatonPlazaInTile, drawFloorGearsInTile, getSolarArchivesCanvas,
    drawSolarArchivesWall, drawSolarArchivesDoorRelief,
    drawSolarCryptArchWall, drawSolarCryptPassage,
    drawSolarAutomatonFountain, drawSolarKaelNpc,
    drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere
  };
})();
