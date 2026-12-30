/* BIOME 7 — RUINES OUBLIÉES : Z2 AQUEDUC SOLAIRE (v80d — Grand Arc 4/11 Cité Solaire)
   Château d'Eau Solaire, Tour de Prise d'Eau NO, 2 arches surplombantes irriguées,
   roues à aubes en laiton & cèdre, cascades turquoise, rosace de l'Écluse & brume irisée. */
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

  const { spr, ready, tileHash, drawGlow, getCell, osc } = RH;
  const P = RS.SOLAR_PAL;
  const fr = RS.fr || ((ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); });
  const el = RS.el || ((ctx, col, cx, cy, rx, ry) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(Math.round(cx), Math.round(cy), rx, ry, 0, 0, 6.2832); ctx.fill(); });
  const inBox = RS.inBox || ((b, c, r, pad) => Boolean(b && c >= b.x0 - (pad || 0) && c <= b.x1 + (pad || 0) && r >= b.y0 - (pad || 0) && r <= b.y1 + (pad || 0)));
  const isPathTile = t => t === T_PATH || t === T_CAMP || t === T_ALTAR || t === T_BRIDGE || t === T_FOUNTAIN || t === T_PASSAGE;

  /* === 1. UTILITAIRES LOCAUX : BANNIÈRE FLOTTANTE & COLONNE IVOIRE === */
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

  /* === 2. ROUES À AUBES EN LAITON & CÈDRE (CLIPPÉES PAR TUILE) === */
  function drawWaterwheelsInTile(ctx, sx, sy, r, c, t, wheels) {
    if (!wheels || !wheels.length) return;
    for (let i = 0; i < wheels.length; i++) {
      const wh = wheels[i], rPx = (wh.r || 1.35) * T;
      if (Math.hypot(c - wh.x, r - wh.y) * T > rPx + T) continue;
      const cx = sx + (wh.x - c) * T + 16, cy = sy + (wh.y - r) * T + 16;
      const ang = (t || 0) * (wh.speed || 0.7) * (wh.dir || 1) + i * 0.9;
      const p = osc(t, 3.2, i * 1.4);
      ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
      // Sillage d'écume turquoise autour de la roue
      el(ctx, `rgba(168,240,247,${(0.24 + 0.14 * p).toFixed(2)})`, cx, cy + 4, rPx + 6, rPx * 0.72);
      ctx.strokeStyle = `rgba(255,255,255,${(0.30 + 0.22 * p).toFixed(2)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(cx, cy + 2, rPx + 2 + p * 2.5, 0.2, 2.94); ctx.stroke();
      // Ombre portée sur l'eau
      el(ctx, "rgba(10,48,60,0.44)", cx + 2, cy + 5, rPx * 0.92, rPx * 0.88);
      // Roue tournante
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
      const paddles = 12;
      for (let j = 0; j < paddles; j++) {
        const a = (j / paddles) * 6.2832;
        ctx.save(); ctx.rotate(a);
        // Rayon en cèdre + pale bordée de laiton
        fr(ctx, "#5c3b28", -2, 0, 4, rPx - 2);
        fr(ctx, "#8a5a3a", -1, 4, 2, rPx - 8);
        fr(ctx, P.brDk, -5, rPx - 8, 10, 7);
        fr(ctx, "#6f472d", -4, rPx - 7, 8, 5);
        fr(ctx, P.brLt, -5, rPx - 2, 10, 2);
        ctx.restore();
      }
      // Double jante en bronze / laiton poli
      ctx.strokeStyle = P.brDk; ctx.lineWidth = 6.5;
      ctx.beginPath(); ctx.arc(0, 0, rPx * 0.72, 0, 6.2832); ctx.stroke();
      ctx.strokeStyle = P.br; ctx.lineWidth = 4.2;
      ctx.beginPath(); ctx.arc(0, 0, rPx * 0.72, 0, 6.2832); ctx.stroke();
      ctx.strokeStyle = P.brLt; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(0, 0, rPx * 0.74, 0, 6.2832); ctx.stroke();
      // Moyeu solaire
      el(ctx, P.brDk, 0, 0, 9.5, 9.5);
      el(ctx, P.brLt, 0, 0, 7.2, 7.2);
      el(ctx, P.watLt, 0, 0, 4.2, 4.2);
      el(ctx, P.brHi, -1, -1, 2.0, 2.0);
      ctx.restore();
      // Gerbes d'écume animées aux flancs de la roue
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

  /* === 3. CASCADES & DÉVERSOIRS TURQUOISE ANIMÉS === */
  function drawCascadesInTile(ctx, sx, sy, r, c, t, cascades) {
    if (!cascades || !cascades.length) return;
    for (let i = 0; i < cascades.length; i++) {
      const cs = cascades[i];
      if (!inBox(cs, c, r, 0)) continue;
      const isTop = r === cs.y0, isBot = r === cs.y1;
      const flow = ((t || 0) * 34 + i * 11) % 16;
      // Nappe d'eau turquoise vive
      const g = ctx.createLinearGradient(sx, sy, sx, sy + T);
      g.addColorStop(0, isTop ? P.watHi : P.watLt);
      g.addColorStop(0.55, P.wat);
      g.addColorStop(1, isBot ? P.watLt : P.watDeep);
      ctx.fillStyle = g;
      ctx.fillRect(sx, sy, T, T);
      // Filets verticaux d'eau scintillante
      for (let x = 2; x < T - 1; x += 6) {
        const off = (flow + x * 1.7 + i * 5) % T;
        fr(ctx, "rgba(168,240,247,0.72)", sx + x, sy, 2, T);
        fr(ctx, "rgba(255,255,255,0.82)", sx + x, sy + off, 2, Math.min(8, T - off));
        if (off + 8 > T) fr(ctx, "rgba(255,255,255,0.72)", sx + x, sy, 2, off + 8 - T);
      }
      // Crête de chute en haut & écume bouillonnante à la base
      if (isTop) {
        fr(ctx, "rgba(255,255,255,0.78)", sx, sy, T, 4);
        for (let bx = 2; bx < T - 2; bx += 7) {
          const j = Math.round(Math.sin((t || 0) * 5.2 + bx) * 1.2);
          el(ctx, "#e8fcff", sx + bx + 2, sy + 5 + j, 3.2, 2.0);
        }
      }
      if (isBot) {
        const p = osc(t, 4.4, c * 0.8 + i);
        el(ctx, `rgba(220,252,255,${(0.68 + 0.24 * p).toFixed(2)})`, sx + 16, sy + T - 6, 18 + p * 2, 7 + p * 1.5);
        el(ctx, "#ffffff", sx + 10 + (c % 2) * 8, sy + T - 7, 7, 3.2);
        el(ctx, "#ffffff", sx + 22 - (c % 2) * 8, sy + T - 5, 6, 2.8);
      }
      // Bords en pierre ivoire humide sur les côtés extérieurs
      if (c === cs.x0) { fr(ctx, "rgba(255,255,255,0.35)", sx, sy, 2, T); }
      if (c === cs.x1) { fr(ctx, "rgba(255,255,255,0.35)", sx + T - 2, sy, 2, T); }
    }
  }

  /* === 4. EAU SOLAIRE ENRICHIE (COURANTS, OMBRES DE PONTS, ROUES, CASCADES) === */
  function drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, th) {
    if (tile !== T_HAZARD) return false;
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    RS.drawSolarWater(ctx, sx, sy, r, c, t, nb, th, s);
    // Courants directionnels fins turquoise & reflets dorés dans les bassins
    const h = tileHash(r, c, 613);
    if ((r + c) % 2 === 0) {
      const drift = ((t || 0) * 18 + (h % 20)) % 32;
      const ly = sy + 7 + (h % 16);
      fr(ctx, "rgba(168,240,247,0.22)", sx + drift, ly, Math.min(10, T - drift), 1.5);
      if (drift > 22) fr(ctx, "rgba(168,240,247,0.18)", sx, ly, drift - 22, 1.5);
    }
    // Ombre d'arche portée juste sous les ponts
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

  /* === 5. ROSACE DE L'ÉCLUSE SOLAIRE (PLACE DU BIVOUAC 20,20) === */
  function drawSluicePlazaInTile(ctx, sx, sy, r, c, t, sp) {
    const rPx = (sp.r || 3.1) * T;
    if (Math.hypot(c - sp.x, r - sp.y) * T > rPx + T) return;
    const cx = sx + (sp.x - c) * T + 16, cy = sy + (sp.y - r) * T + 16;
    const p = osc(t, 2.0, 0.5);
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    // Socle calcaire ivoire lumineux + anneau extérieur bronze/laiton
    el(ctx, P.ivoryHi, cx, cy, rPx, rPx);
    ctx.strokeStyle = P.ivoryDk; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 2, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brDk; ctx.lineWidth = 3.8;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 6, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 6, 0, 6.2832); ctx.stroke();
    // 4 rigoles hydrauliques turquoise cardinales animées
    for (let i = 0; i < 4; i++) {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate((i * Math.PI) / 2);
      fr(ctx, P.ivoryDk, -4.5, rPx * 0.28, 9, rPx * 0.64);
      fr(ctx, P.wat, -3, rPx * 0.28, 6, rPx * 0.64);
      const pulseY = rPx * 0.30 + (((t || 0) * 26 + i * 13) % (rPx * 0.56));
      fr(ctx, P.watHi, -1.5, pulseY, 3, 7);
      ctx.restore();
    }
    // 8 rayons solaires dorés + anneau turquoise pulsant
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.2832 + Math.PI / 8;
      ctx.strokeStyle = (i & 1) ? P.brLt : P.br;
      ctx.lineWidth = (i & 1) ? 1.5 : 2.6;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * rPx * 0.32, cy + Math.sin(a) * rPx * 0.32);
      ctx.lineTo(cx + Math.cos(a) * rPx * 0.84, cy + Math.sin(a) * rPx * 0.84);
      ctx.stroke();
    }
    ctx.strokeStyle = `rgba(66,198,217,${(0.45 + 0.22 * p).toFixed(2)})`;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.66, 0, 6.2832); ctx.stroke();
    el(ctx, P.ivory, cx, cy, rPx * 0.34, rPx * 0.34);
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.34, 0, 6.2832); ctx.stroke();
    drawGlow(ctx, cx, cy, rPx * 0.48, "66,198,217", 0.09 + 0.05 * p);
    drawGlow(ctx, cx, cy, rPx * 0.32, P.sunRgb, 0.09 + 0.05 * p);
    ctx.restore();
  }

  function drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th) {
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    if (lm && lm.sluicePlaza && isPathTile(tile)) drawSluicePlazaInTile(ctx, sx, sy, r, c, t, lm.sluicePlaza);
    void th;
    // Laisse biome_ruines_solar.js dessiner le bivouac, les arbres, DECAL_MAP et le scatter
    return false;
  }

  /* === 6. CHÂTEAU D'EAU SOLAIRE (OFFSCREEN 160×160) === */
  let _waterhouseCache = null;
  function getWaterhouseCanvas(b) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const rdy = ready("r7.w_wall_f0") ? 1 : 0;
    const sig = `wh_${b.x0},${b.y0},${b.x1},${b.y1},${rdy}`;
    if (_waterhouseCache && _waterhouseCache.sig === sig) return _waterhouseCache.canvas;

    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5), rBot = 74, fTop = 86;

    // 1. Maçonnerie en pierre calcaire ivoire lumineuse
    fr(o, P.ivoryMid, 0, rBot, w, h - rBot);
    for (let ty = rBot; ty < h; ty += 32) {
      for (let tx = 0; tx < w; tx += 32) {
        const ki = ((tx / 32 | 0) + (ty / 32 | 0)) % 3;
        if (!spr(o, "r7.w_wall_f" + ki, tx, ty, 32, 32)) fr(o, ki & 1 ? P.ivory : P.ivoryHi, tx, ty, 32, 32);
      }
    }
    fr(o, "rgba(255,246,220,0.42)", 0, rBot, w, h - rBot);
    for (let ry = rBot + 11; ry < h; ry += 11) fr(o, "rgba(159,143,116,0.34)", 0, ry, w, 1);

    // 2. Toiture terre cuite & mousse émeraude + corniches bronze
    fr(o, P.terraDk, 0, 26, w, rBot - 22);
    fr(o, P.terra, 2, 28, w - 4, rBot - 28);
    for (let ry = 32; ry < rBot - 4; ry += 8) {
      fr(o, ry % 16 === 0 ? "#cf8250" : P.terra, 4, ry, w - 8, 5);
      fr(o, P.terraDk, 4, ry + 5, w - 8, 2);
    }
    fr(o, "rgba(45,138,94,0.45)", 12, 46, 22, 6); fr(o, "rgba(140,227,168,0.28)", 14, 47, 10, 3);
    fr(o, "rgba(45,138,94,0.42)", w - 36, 56, 20, 6);
    fr(o, P.br, 0, 26, w, 4); fr(o, P.brHi, 0, 26, w, 1);
    fr(o, P.ivorySh, 0, rBot - 2, w, 4); fr(o, P.ivoryHi, 2, rBot - 1, w - 4, 2);
    fr(o, P.br, 0, rBot + 2, w, 3); fr(o, P.brHi, 0, rBot + 2, w, 1);

    // 3. Coupole en cuivre turquoise nervurée de laiton & épi astrolabe doré
    const dW = 92, dH = 52, dB = 68;
    o.save();
    o.fillStyle = P.brDk; o.beginPath(); o.ellipse(cx, dB, dW * 0.5 + 3, dH + 2, 0, Math.PI, 0); o.fill();
    const dg = o.createRadialGradient(cx - 14, dB - 30, 6, cx, dB - 10, 56);
    dg.addColorStop(0, P.watHi); dg.addColorStop(0.32, P.watLt);
    dg.addColorStop(0.70, P.wat); dg.addColorStop(1, P.watDeep);
    o.fillStyle = dg; o.beginPath(); o.ellipse(cx, dB, dW * 0.5, dH, 0, Math.PI, 0); o.fill();
    [-0.72, -0.36, 0, 0.36, 0.72].forEach(f => {
      o.strokeStyle = f === 0 ? P.brHi : P.brLt;
      o.lineWidth = f === 0 ? 2.5 : 1.6;
      o.beginPath(); o.moveTo(cx, dB - dH);
      o.quadraticCurveTo(cx + f * dW * 0.60, dB - dH * 0.52, cx + f * dW * 0.48, dB);
      o.stroke();
    });
    // Tambour & flèche astrolabe
    fr(o, P.ivory, cx - dW * 0.5 - 3, dB - 2, dW + 6, 10);
    fr(o, P.br, cx - dW * 0.5 - 4, dB - 3, dW + 8, 2);
    fr(o, P.brLt, cx - dW * 0.5 - 4, dB + 7, dW + 8, 2);
    fr(o, P.br, cx - 7, dB - dH - 3, 14, 4);
    fr(o, P.brLt, cx - 2, dB - dH - 14, 4, 12);
    el(o, P.brDk, cx, dB - dH - 15, 5.5, 5.5);
    el(o, P.brLt, cx, dB - dH - 15, 4.0, 4.0);
    el(o, P.brHi, cx - 1, dB - dH - 16, 1.8, 1.8);
    o.restore();

    // 4. Frise géométrique, pilastres cannelés & rosace-manomètre
    fr(o, P.ivoryDk, 0, rBot + 5, w, 8);
    for (let gx = 8; gx < w - 8; gx += 14) {
      fr(o, P.terra, gx, rBot + 6, 9, 5);
      fr(o, P.brHi, gx + 3, rBot + 7, 3, 3);
    }
    [4, 42, w - 52, w - 14].forEach(px => drawIvoryPilaster(o, px, fTop - 2, 10, h - fTop));
    // Rosace-manomètre en laiton & turquoise au centre de la façade
    el(o, P.ivorySh, cx, fTop + 17, 15, 15);
    el(o, P.brLt, cx, fTop + 17, 13, 13);
    el(o, P.watDeep, cx, fTop + 17, 10, 10);
    el(o, P.watLt, cx, fTop + 17, 7, 7);
    fr(o, P.brDk, cx - 1, fTop + 7, 2, 20);
    fr(o, P.brDk, cx - 10, fTop + 16, 20, 2);
    el(o, P.brHi, cx, fTop + 17, 3, 3);

    // 5. Double voûte de déversoir turquoise à la base
    [cx - 32, cx + 6].forEach(vx => {
      const vw = 26, vy = h - 38, vh = 38;
      o.save();
      o.fillStyle = P.ivorySh; o.beginPath(); o.arc(vx + vw * 0.5, vy + 10, vw * 0.5 + 3, Math.PI, 0);
      o.lineTo(vx + vw + 3, h); o.lineTo(vx - 3, h); o.closePath(); o.fill();
      o.fillStyle = P.brLt; o.beginPath(); o.arc(vx + vw * 0.5, vy + 10, vw * 0.5 + 1, Math.PI, 0);
      o.lineTo(vx + vw + 1, h); o.lineTo(vx - 1, h); o.closePath(); o.fill();
      const vg = o.createLinearGradient(vx, vy, vx, h);
      vg.addColorStop(0, P.watDeep); vg.addColorStop(0.45, P.wat); vg.addColorStop(1, P.watHi);
      o.fillStyle = vg; o.beginPath(); o.arc(vx + vw * 0.5, vy + 10, vw * 0.5 - 2, Math.PI, 0);
      o.lineTo(vx + vw - 2, h); o.lineTo(vx + 2, h); o.closePath(); o.fill();
      fr(o, "rgba(255,255,255,0.55)", vx + 6, vy + 10, 3, vh - 10);
      fr(o, "rgba(255,255,255,0.42)", vx + 15, vy + 14, 2, vh - 14);
      o.restore();
    });
    // Soubassement calcaire
    fr(o, P.ivorySh, 0, h - 3, w, 3);
    _waterhouseCache = { sig, canvas: cv };
    return cv;
  }

  /* === 7. TOUR DE PRISE D'EAU NO (OFFSCREEN 128×160) === */
  let _intakeCache = null;
  function getIntakeTowerCanvas(b) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const rdy = ready("r7.w_wall_f0") ? 1 : 0;
    const sig = `it_${b.x0},${b.y0},${b.x1},${b.y1},${rdy}`;
    if (_intakeCache && _intakeCache.sig === sig) return _intakeCache.canvas;

    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5);

    // 1. Parois calcaire ivoire
    fr(o, P.ivoryMid, 0, 0, w, h);
    for (let ty = 44; ty < h; ty += 32) {
      for (let tx = 0; tx < w; tx += 32) {
        const ki = ((tx / 32 | 0) + (ty / 32 | 0)) % 3;
        if (!spr(o, "r7.w_wall_f" + ki, tx, ty, 32, 32)) fr(o, P.ivory, tx, ty, 32, 32);
      }
    }
    fr(o, "rgba(255,246,220,0.38)", 0, 44, w, h - 44);
    for (let ry = 56; ry < h; ry += 12) fr(o, "rgba(159,143,116,0.34)", 0, ry, w, 1);

    // 2. Bassin supérieur turquoise visible en crête
    fr(o, P.ivorySh, 0, 0, w, 54);
    fr(o, P.ivoryHi, 4, 4, w - 8, 46);
    fr(o, P.brLt, 8, 8, w - 16, 38);
    const bg = o.createLinearGradient(0, 12, 0, 44);
    bg.addColorStop(0, P.watDeep); bg.addColorStop(0.5, P.wat); bg.addColorStop(1, P.watLt);
    o.fillStyle = bg; o.fillRect(11, 11, w - 22, 32);
    fr(o, "rgba(255,255,255,0.45)", 18, 17, 26, 3);
    fr(o, "rgba(168,240,247,0.52)", 54, 28, 32, 2);

    // 3. Corniche terre cuite & laiton
    fr(o, P.terra, 0, 52, w, 10);
    for (let gx = 6; gx < w - 6; gx += 14) fr(o, P.brLt, gx, 54, 8, 5);
    fr(o, P.br, 0, 62, w, 3); fr(o, P.brHi, 0, 62, w, 1);

    // 4. Pilastres, lierre émeraude & arche de vanne en bronze au Sud
    drawIvoryPilaster(o, 4, 65, 10, h - 65);
    drawIvoryPilaster(o, w - 14, 65, 10, h - 65);
    // Lierre émeraude
    [[18, 66, 12, 32], [w - 30, 66, 12, 26], [34, 66, 8, 18]].forEach(([vx, vy, vw, vh]) => {
      fr(o, P.emDk, vx, vy, vw, vh); fr(o, P.emLt, vx + 2, vy + 2, vw - 4, vh - 6);
    });
    // Arche de vanne bronze & chute turquoise
    const ax = cx - 22, aw = 44, ay = h - 54;
    o.save();
    o.fillStyle = P.ivorySh; o.beginPath(); o.arc(cx, ay + 16, aw * 0.5 + 4, Math.PI, 0);
    o.lineTo(ax + aw + 4, h); o.lineTo(ax - 4, h); o.closePath(); o.fill();
    o.fillStyle = P.brLt; o.beginPath(); o.arc(cx, ay + 16, aw * 0.5 + 1, Math.PI, 0);
    o.lineTo(ax + aw + 1, h); o.lineTo(ax - 1, h); o.closePath(); o.fill();
    const sg = o.createLinearGradient(cx, ay, cx, h);
    sg.addColorStop(0, P.watDeep); sg.addColorStop(0.5, P.wat); sg.addColorStop(1, P.watHi);
    o.fillStyle = sg; o.beginPath(); o.arc(cx, ay + 16, aw * 0.5 - 2, Math.PI, 0);
    o.lineTo(ax + aw - 2, h); o.lineTo(ax + 2, h); o.closePath(); o.fill();
    // Grille de vanne en bronze
    for (let gx = ax + 8; gx < ax + aw - 6; gx += 7) fr(o, P.brDk, gx, ay + 4, 2, 26);
    fr(o, P.brLt, ax + 2, ay + 16, aw - 4, 3);
    o.restore();

    _intakeCache = { sig, canvas: cv };
    return cv;
  }

  /* === 8. MURS SPÉCIAUX (CHÂTEAU D'EAU, PRISE D'EAU, PILIERS D'ARCHES, PILES) === */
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
    if (!spr(ctx, isBot ? "r7.w_wall_f1" : isTop ? "r7.w_ramp_t" : "r7.w_wall_b1", sx, sy, T, T)) {
      fr(ctx, P.ivory, sx, sy, T, T);
    }
    fr(ctx, "rgba(255,244,218,0.34)", sx, sy, T, T);
    for (let x = 5; x < T - 4; x += 6) {
      fr(ctx, "rgba(159,143,116,0.38)", sx + x, sy + 2, 2, T - 4);
      fr(ctx, "rgba(255,248,228,0.44)", sx + x + 2, sy + 2, 1, T - 4);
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
      if (isOut) {
        fr(ctx, P.emDk, sx + 8, sy + 2, 8, 16);
        fr(ctx, P.emLt, sx + 10, sy + 4, 4, 10);
      } else {
        const p = osc(t, 2.2, pr.side === "L" ? 0 : 1.5);
        el(ctx, P.brDk, sx + 16, sy + 11, 7, 7);
        el(ctx, P.brLt, sx + 16, sy + 11, 5.2, 5.2);
        el(ctx, `rgba(66,198,217,${(0.70 + 0.28 * p).toFixed(2)})`, sx + 16, sy + 11, 3.0, 3.0);
      }
    }
    return true;
  }

  function drawSpillwayPierTile(ctx, sx, sy, r, c, sp, t) {
    const isBot = r === sp.y1, isTop = r === sp.y0;
    const isMidX = c > sp.x0 && c < sp.x1;
    fr(ctx, P.ivoryDk, sx, sy, T, T);
    if (!spr(ctx, isBot ? "r7.w_wall_f0" : "r7.w_ramp_c", sx, sy, T, T)) fr(ctx, P.ivory, sx, sy, T, T);
    fr(ctx, "rgba(255,244,218,0.32)", sx, sy, T, T);
    if (isTop) {
      fr(ctx, "#fbf5e4", sx, sy, T, 3);
      fr(ctx, P.brLt, sx, sy + 3, T, 2);
      if (sp.kind === "south" && (c % 2 === 0)) {
        fr(ctx, P.ivoryHi, sx + 4, sy + 6, 24, 10);
        fr(ctx, P.br, sx + 4, sy + 15, 24, 2);
      }
    }
    if (c === sp.x0) fr(ctx, P.ivoryHi, sx, sy, 2, T);
    if (c === sp.x1) fr(ctx, P.ivorySh, sx + T - 3, sy, 3, T);
    if (isBot) {
      fr(ctx, P.br, sx, sy + 4, T, 3);
      fr(ctx, P.ivorySh, sx, sy + T - 3, T, 3);
      if (sp.kind === "east" && isMidX) {
        const p = osc(t, 3.4, c * 0.9);
        fr(ctx, P.brDk, sx + 2, sy + 8, T - 4, T - 8);
        fr(ctx, P.wat, sx + 4, sy + 10, T - 8, T - 10);
        fr(ctx, `rgba(168,240,247,${(0.55 + 0.30 * p).toFixed(2)})`, sx + 8, sy + 10, 6, T - 10);
        fr(ctx, "rgba(255,255,255,0.65)", sx + 18, sy + 12, 3, T - 12);
      } else if ((c + r) % 2 === 0) {
        fr(ctx, P.emDk, sx + 6, sy + 7, 10, 14);
        fr(ctx, P.emLt, sx + 8, sy + 9, 6, 9);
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
      } else { fr(ctx, P.ivory, sx, sy, T, T); fr(ctx, P.brLt, sx, sy, T, 2); }
      if (r === b.y1 - 2 && (c === b.x0 || c === b.x1)) {
        drawBannerCloth(ctx, sx + 10, sy + 8, 12, 20, t, c * 0.7, c === b.x0 ? P.em : P.terra, P.brLt, P.brHi);
      }
      return true;
    }
    if (lm.intakeTower && inBox(lm.intakeTower, c, r, 0)) {
      const b = lm.intakeTower, cv = getIntakeTowerCanvas(b);
      if (cv) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(cv, (c - b.x0) * T, (r - b.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
      } else { fr(ctx, P.ivory, sx, sy, T, T); }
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

  /* === 9. RELIEF : REFLET TURQUOISE DISCRET SUR LES PASSAGES PONT === */
  function drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, ex) {
    if (tile === T_PASSAGE && ex && ex.psgInfo && ex.psgInfo.kind === "bridge") {
      const p = osc((rc && rc.t) || 0, 2.8, r * 0.5 + c * 0.6);
      drawGlow(ctx, sx + 16, sy + 16, 18, "66,198,217", 0.10 + 0.06 * p);
    }
    void th;
    return false; // Laisse biome_ruines_solar.js dessiner herbes, fontaines et chevrons dorés
  }

  /* === 10. ARCHES SURPLOMBANTES IRRIGUÉES DE L'AQUEDUC SOLAIRE === */
  function drawAqueductArch(ctx, ar, camX, camY, t, viewW) {
    const x0 = ar.x0 * T - camX, x1 = (ar.x1 + 1) * T - camX, pw = x1 - x0;
    const ay = (ar.y0 - 1) * T - camY + 4, ah = 40, cx = (x0 + x1) * 0.5;
    if (x1 < -40 || x0 > (viewW || 448) + 40) return;
    // Ombre douce sur le passage marchable sous l'arche
    fr(ctx, "rgba(72,58,40,0.22)", x0 + 62, ay + ah + 14, pw - 124, 12);
    // Corps de l'arche en calcaire ivoire
    fr(ctx, P.ivorySh, x0 - 4, ay - 4, pw + 8, ah + 8);
    fr(ctx, P.ivory, x0, ay, pw, ah);
    fr(ctx, P.ivoryHi, x0, ay, pw, 4);
    // Canal d'eau turquoise animé qui coule au sommet de l'arche
    const chY = ay + 4, chH = 9;
    fr(ctx, P.brDk, x0 + 2, chY - 1, pw - 4, chH + 2);
    fr(ctx, P.wat, x0 + 2, chY, pw - 4, chH);
    const flow = ((t || 0) * 28) % 24;
    for (let x = x0 + 2 - 24 + flow; x < x1 - 4; x += 24) {
      const sx = Math.max(x0 + 2, x), sw = Math.min(12, x1 - 2 - sx);
      if (sw > 0) {
        fr(ctx, P.watLt, sx, chY + 2, sw, 3);
        fr(ctx, "rgba(255,255,255,0.68)", sx + 2, chY + 2, Math.min(5, sw - 2), 1.5);
      }
    }
    // Frise terre cuite & laiton
    fr(ctx, P.terra, x0 + 4, ay + 15, pw - 8, 8);
    for (let x = x0 + 10; x < x1 - 12; x += 18) {
      fr(ctx, P.brLt, x, ay + 17, 10, 4);
      fr(ctx, P.terraDk, x + 3, ay + 18, 4, 2);
    }
    fr(ctx, P.br, x0 - 2, ay + 25, pw + 4, 4);
    fr(ctx, P.brHi, x0, ay + 25, pw, 1);
    fr(ctx, P.ivoryDk, x0, ay + 29, pw, 11);
    for (let x = x0 + 6; x < x1 - 8; x += 10) fr(ctx, P.ivoryHi, x, ay + 31, 5, 5);
    // Médaillon solaire central turquoise & or
    const p = osc(t, 2.0, ar.style === "cloitre" ? 1.2 : 0);
    el(ctx, P.ivorySh, cx, ay + 14, 18, 18);
    el(ctx, P.brDk, cx, ay + 14, 15.5, 15.5);
    el(ctx, P.brLt, cx, ay + 14, 12.5, 12.5);
    el(ctx, `rgba(66,198,217,${(0.75 + 0.25 * p).toFixed(2)})`, cx, ay + 14, 7.5 + p, 7.5 + p);
    el(ctx, "#e8fcff", cx, ay + 14, 3.2, 3.2);
    drawGlow(ctx, cx, ay + 14, 40 + p * 6, "66,198,217", 0.16 + 0.06 * p);
    // Guirlandes de lierre émeraude & fines gouttelettes turquoise
    [x0 + 18, x0 + 50, x1 - 60, x1 - 28].forEach((vx, i) => {
      const vh = 12 + (i % 2) * 8;
      fr(ctx, P.emDk, vx, ay + ah - 2, 9, vh);
      fr(ctx, P.emLt, vx + 2, ay + ah, 5, vh - 4);
      el(ctx, P.emHi, vx + 4.5, ay + ah + vh - 2, 3.5, 2.5);
      const dy = ((t || 0) * 20 + i * 7) % 18;
      ctx.fillStyle = `rgba(168,240,247,${(1 - dy / 18).toFixed(2)})`;
      ctx.fillRect(Math.round(vx + 4), Math.round(ay + ah + vh + dy), 2, 3);
    });
  }

  /* === 11. AMBIANCE : ARCHES, HALOS & EMBRUNS IRISÉS === */
  function drawAtmosphere(rc, th) {
    if (!rc || !rc.ctx) return;
    const ctx = rc.ctx, s = rc.session, lm = s && s.landmarks;
    const w = rc.viewW || rc.VIEW_W || 448, h = rc.viewH || rc.VIEW_H || 352;
    const cx = rc.camX || 0, cy = rc.camY || 0, t = rc.t || 0;
    const p = osc(t, 2.1, 0.4);
    // 1. Arches surplombantes irriguées (le joueur passe dessous)
    if (lm && lm.aqueductArches) {
      for (let i = 0; i < lm.aqueductArches.length; i++) {
        drawAqueductArch(ctx, lm.aqueductArches[i], cx, cy, t, w);
      }
    }
    // 2. Halos dorés sur la coupole du Château d'Eau & le Bivouac de l'Écluse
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
    // 3. Halos turquoise cristallins sur les cascades et roues à aubes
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
    // 4. Embruns d'eau scintillants dérivant lentement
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
    VERSION: "V8.0-v80d",
    drawWaterwheelsInTile, drawCascadesInTile, drawSluicePlazaInTile,
    getWaterhouseCanvas, getIntakeTowerCanvas, drawAqueductArch,
    drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere
  };
})();
