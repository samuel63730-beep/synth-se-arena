/* BIOME 7 — RUINES OUBLIÉES : Z4 CRYPTES ENGLOUTIES (v80f — Grand Arc 6/11 Cité Solaire)
   Chapelle du Reliquaire NO, Chambre de l'Écluse NE, 2 arches voûtées surplombantes,
   6 déversoirs turquoise, grand sceau hydro-astrolabe de la Rotonde, sarcophages-reliquaires,
   arches solaires de sortie Est, 4 puits de lumière (oculi) & poussières d'or dérivantes. */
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
  const K_CBRZ = Array.from({ length: 8 }, (_, i) => "r7.c_brazier_w_" + i);

  /* === 1. UTILITAIRES LOCAUX : BANNIÈRE, PILASTRE, LANCETTE & CHEVRON === */
  function drawBannerCloth(ctx, x, y, w, h, t, ph, pri, trim, emb) {
    const w1 = Math.sin((t || 0) * 2.2 + (ph || 0)) * 1.3;
    const w2 = Math.sin((t || 0) * 2.2 + (ph || 0) + 1.1) * 2.0;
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

  function drawVaultLancet(o, x, y, w, h, emerald) {
    fr(o, P.ivorySh, x - 2, y + 3, w + 4, h - 1);
    fr(o, P.ivoryHi, x - 1, y + 2, w + 2, h - 1);
    fr(o, P.brLt, x - 2, y + h, w + 4, 3);
    o.save();
    o.fillStyle = P.brDk;
    o.beginPath(); o.arc(x + w * 0.5, y + w * 0.5, w * 0.5 + 1, Math.PI, 0);
    o.lineTo(x + w + 1, y + h); o.lineTo(x - 1, y + h); o.closePath(); o.fill();
    const g = o.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, emerald ? P.emHi : P.watHi);
    g.addColorStop(0.45, emerald ? P.emLt : P.wat);
    g.addColorStop(0.84, emerald ? P.em : P.watDeep);
    g.addColorStop(1, P.brLt);
    o.fillStyle = g;
    o.beginPath(); o.arc(x + w * 0.5, y + w * 0.5, w * 0.5 - 1, Math.PI, 0);
    o.lineTo(x + w - 1, y + h - 1); o.lineTo(x + 1, y + h - 1); o.closePath(); o.fill();
    fr(o, P.brDk, x + Math.floor(w * 0.5) - 1, y + 2, 2, h - 2);
    fr(o, P.brDk, x + 1, y + Math.floor(h * 0.52), w - 2, 2);
    fr(o, "rgba(255,252,232,0.52)", x + 3, y + 6, 2, Math.max(4, h - 12));
    o.restore();
  }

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

  /* === 2. DÉVERSOIRS TURQUOISE DES CITERNES SOUTERRAINES === */
  function drawCryptSpoutsInTile(ctx, sx, sy, r, c, t, spouts) {
    if (!spouts || !spouts.length) return;
    for (let i = 0; i < spouts.length; i++) {
      const sp = spouts[i];
      if (sp.x !== c || sp.y !== r) continue;
      const p = osc(t, 3.6, i * 1.1);
      const flow = ((t || 0) * 30 + i * 7) % 16;
      // Gargouille/bec en laiton incrusté dans la margelle Nord
      fr(ctx, P.ivorySh, sx + 6, sy, 20, 9);
      fr(ctx, P.ivoryHi, sx + 7, sy, 18, 4);
      fr(ctx, P.brLt, sx + 9, sy + 1, 14, 6);
      fr(ctx, P.brDk, sx + 11, sy + 3, 10, 4);
      // Chute d'eau turquoise brillante
      fr(ctx, P.wat, sx + 11, sy + 5, 10, 19);
      fr(ctx, "rgba(168,240,247,0.82)", sx + 13, sy + 5, 6, 19);
      fr(ctx, "rgba(255,255,255,0.88)", sx + 14, sy + 5 + flow * 0.85, 4, 5);
      // Écume & ondes concentriques
      el(ctx, `rgba(224,252,255,${(0.65 + 0.25 * p).toFixed(2)})`, sx + 16, sy + 24, 9 + p * 2, 4 + p);
      el(ctx, "#ffffff", sx + 16, sy + 23, 4.5, 2.2);
      ctx.strokeStyle = `rgba(168,240,247,${(0.32 + 0.22 * p).toFixed(2)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(sx + 16, sy + 24, 12 + p * 3.2, 5.4 + p * 1.2, 0, 0, 6.2832); ctx.stroke();
    }
  }

  /* === 3. EAU TURQUOISE SOUTERRAINE ENRICHIE === */
  function drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, th) {
    if (tile !== T_HAZARD) return false;
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    RS.drawSolarWater(ctx, sx, sy, r, c, t, nb, th, s);
    // Légère profondeur turquoise des citernes souterraines
    fr(ctx, "rgba(8,52,66,0.22)", sx, sy, T, T);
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

  /* === 4. SCEAU HYDRO-ASTROLABE DE LA ROTONDE (18,18) === */
  function drawRotundaSealInTile(ctx, sx, sy, r, c, t, rs) {
    const rPx = (rs.r || 3.4) * T;
    if (Math.hypot(c - rs.x, r - rs.y) * T > rPx + T) return;
    const cx = sx + (rs.x - c) * T + 16, cy = sy + (rs.y - r) * T + 16;
    const p = osc(t, 2.0, 0.4);
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    // Dalle circulaire calcaire ivoire + double anneau bronze/laiton
    el(ctx, P.ivoryHi, cx, cy, rPx, rPx);
    ctx.strokeStyle = P.ivoryDk; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 2, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brDk; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 7, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 7, 0, 6.2832); ctx.stroke();
    // Rigole circulaire turquoise luminescente
    ctx.strokeStyle = P.watDeep; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.72, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = `rgba(66,198,217,${(0.55 + 0.25 * p).toFixed(2)})`; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.72, 0, 6.2832); ctx.stroke();
    // 8 rayons solaires dorés
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.2832, maj = (i % 2 === 0);
      ctx.strokeStyle = maj ? P.br : P.brLt;
      ctx.lineWidth = maj ? 3.0 : 1.5;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * rPx * 0.24, cy + Math.sin(a) * rPx * 0.24);
      ctx.lineTo(cx + Math.cos(a) * rPx * (maj ? 0.90 : 0.78), cy + Math.sin(a) * rPx * (maj ? 0.90 : 0.78));
      ctx.stroke();
    }
    // Bague dentée tournante lente en laiton
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-(t || 0) * 0.22);
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 2.2;
    ctx.setLineDash([7, 5]);
    ctx.beginPath(); ctx.arc(0, 0, rPx * 0.48, 0, 6.2832); ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 6.2832;
      el(ctx, P.brDk, Math.cos(a) * rPx * 0.48, Math.sin(a) * rPx * 0.48, 3.8, 3.8);
      el(ctx, P.brHi, Math.cos(a) * rPx * 0.48, Math.sin(a) * rPx * 0.48, 2.0, 2.0);
    }
    ctx.restore();
    // Cœur d'ivoire, émeraude & soleil
    el(ctx, P.ivory, cx, cy, rPx * 0.28, rPx * 0.28);
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.28, 0, 6.2832); ctx.stroke();
    el(ctx, P.wat, cx, cy, rPx * 0.16, rPx * 0.16);
    el(ctx, `rgba(255,244,186,${(0.70 + 0.25 * p).toFixed(2)})`, cx, cy, rPx * 0.09, rPx * 0.09);
    drawGlow(ctx, cx, cy, rPx * 0.48, "66,198,217", 0.12 + 0.05 * p);
    drawGlow(ctx, cx, cy, rPx * 0.30, P.sunRgb, 0.10 + 0.05 * p);
    ctx.restore();
  }

  /* === 5. SARCOPHAGES-RELIQUAIRES EN CALCAIRE IVOIRE & BRONZE === */
  function drawSarcophagus(ctx, sx, sy, r, c, t, it) {
    const p = osc(t, 2.0, c * 0.8 + r * 0.5);
    const hor = it && it.orient === "h";
    if (hor) {
      drawShadow(ctx, sx + 16, sy + 26, 14, 5, 0.30);
      fr(ctx, P.ivorySh, sx + 2, sy + 14, 28, 12);
      fr(ctx, P.ivoryDk, sx + 3, sy + 11, 26, 12);
      fr(ctx, P.ivory, sx + 3, sy + 9, 26, 8);
      fr(ctx, P.ivoryHi, sx + 4, sy + 9, 24, 3);
      // Sangles de bronze & médaillon central turquoise
      fr(ctx, P.br, sx + 8, sy + 9, 2, 14);
      fr(ctx, P.br, sx + 22, sy + 9, 2, 14);
      fr(ctx, P.brLt, sx + 12, sy + 11, 8, 5);
      el(ctx, `rgba(66,198,217,${(0.68 + 0.28 * p).toFixed(2)})`, sx + 16, sy + 13.5, 2.6, 2.0);
      el(ctx, P.watHi, sx + 15.5, sy + 13, 1.2, 1.0);
      // Touche de mousse émeraude
      fr(ctx, P.emDk, sx + 3, sy + 19, 5, 4);
      fr(ctx, P.emLt, sx + 4, sy + 20, 3, 2);
    } else {
      drawShadow(ctx, sx + 16, sy + 27, 10, 5.5, 0.30);
      fr(ctx, P.ivorySh, sx + 8, sy + 10, 16, 19);
      fr(ctx, P.ivoryDk, sx + 9, sy + 6, 14, 20);
      fr(ctx, P.ivory, sx + 9, sy + 5, 14, 15);
      fr(ctx, P.ivoryHi, sx + 10, sy + 5, 12, 4);
      // Sangles de bronze & glyphe solaire turquoise
      fr(ctx, P.br, sx + 9, sy + 10, 14, 2);
      fr(ctx, P.br, sx + 9, sy + 19, 14, 2);
      fr(ctx, P.brLt, sx + 13, sy + 12, 6, 7);
      el(ctx, `rgba(66,198,217,${(0.68 + 0.28 * p).toFixed(2)})`, sx + 16, sy + 15.5, 2.2, 2.8);
      el(ctx, P.watHi, sx + 15.5, sy + 15, 1.0, 1.4);
      // Touche de mousse émeraude
      fr(ctx, P.emDk, sx + 18, sy + 22, 5, 4);
      fr(ctx, P.emLt, sx + 19, sy + 22, 3, 2);
    }
  }

  function drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th) {
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    if (lm) {
      if (lm.rotundaSeal && isPathTile(tile)) drawRotundaSealInTile(ctx, sx, sy, r, c, t, lm.rotundaSeal);
      if (lm.sarcophagi) {
        for (let i = 0; i < lm.sarcophagi.length; i++) {
          const sa = lm.sarcophagi[i];
          if (sa && sa.x === c && sa.y === r) drawSarcophagus(ctx, sx, sy, r, c, t, sa);
        }
      }
    }
    void th;
    // Laisse biome_ruines_solar.js dessiner DECAL_MAP (piliers, statues, braseros, lanternes, bannières, fences, props...) et scatter
    return false;
  }

  /* === 6. CHAPELLE DU RELIQUAIRE SOLAIRE NO (OFFSCREEN 160×128) === */
  let _reliquaryCache = null;
  function getReliquaryChapelCanvas(b) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const rdy = ready("r7.w_wall_f0") ? 1 : 0;
    const sig = `rc_${b.x0},${b.y0},${b.x1},${b.y1},${rdy}`;
    if (_reliquaryCache && _reliquaryCache.sig === sig) return _reliquaryCache.canvas;

    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5), rBot = 58, fTop = 70;

    // Maçonnerie calcaire ivoire
    fr(o, P.ivoryMid, 0, rBot, w, h - rBot);
    for (let ty = rBot; ty < h; ty += 32) {
      for (let tx = 0; tx < w; tx += 32) {
        const ki = ((tx / 32 | 0) + (ty / 32 | 0)) % 3;
        if (!spr(o, "r7.w_wall_f" + ki, tx, ty, 32, 32)) fr(o, ki & 1 ? P.ivory : P.ivoryHi, tx, ty, 32, 32);
      }
    }
    fr(o, "rgba(255,246,220,0.40)", 0, rBot, w, h - rBot);
    for (let ry = rBot + 11; ry < h; ry += 11) fr(o, "rgba(159,143,116,0.34)", 0, ry, w, 1);

    // Toit terre cuite & mousse émeraude + corniches bronze
    fr(o, P.terraDk, 0, 20, w, rBot - 16);
    fr(o, P.terra, 2, 22, w - 4, rBot - 22);
    for (let ry = 26; ry < rBot - 4; ry += 7) {
      fr(o, ry % 14 === 0 ? "#cf8250" : P.terra, 4, ry, w - 8, 5);
      fr(o, P.terraDk, 4, ry + 5, w - 8, 2);
    }
    fr(o, "rgba(45,138,94,0.48)", 12, 34, 24, 6); fr(o, "rgba(140,227,168,0.28)", 14, 35, 12, 3);
    fr(o, "rgba(45,138,94,0.44)", w - 38, 42, 26, 6);
    fr(o, P.br, 0, 20, w, 4); fr(o, P.brHi, 0, 20, w, 1);
    fr(o, P.ivorySh, 0, rBot - 2, w, 4); fr(o, P.ivoryHi, 2, rBot - 1, w - 4, 2);
    fr(o, P.br, 0, rBot + 2, w, 3); fr(o, P.brHi, 0, rBot + 2, w, 1);

    // Fronton triangulaire & coupole turquoise nervurée de bronze
    const dW = 82, dH = 42, dB = 52;
    o.save();
    o.fillStyle = P.brDk; o.beginPath(); o.ellipse(cx, dB, dW * 0.5 + 3, dH + 2, 0, Math.PI, 0); o.fill();
    const dg = o.createRadialGradient(cx - 12, dB - 22, 5, cx, dB - 8, 48);
    dg.addColorStop(0, P.watHi); dg.addColorStop(0.34, P.watLt);
    dg.addColorStop(0.70, P.wat); dg.addColorStop(1, P.watDeep);
    o.fillStyle = dg; o.beginPath(); o.ellipse(cx, dB, dW * 0.5, dH, 0, Math.PI, 0); o.fill();
    [-0.72, -0.36, 0, 0.36, 0.72].forEach(f => {
      o.strokeStyle = f === 0 ? P.brHi : P.brLt;
      o.lineWidth = f === 0 ? 2.4 : 1.5;
      o.beginPath(); o.moveTo(cx, dB - dH);
      o.quadraticCurveTo(cx + f * dW * 0.58, dB - dH * 0.50, cx + f * dW * 0.47, dB);
      o.stroke();
    });
    fr(o, P.ivory, cx - dW * 0.5 - 3, dB - 2, dW + 6, 9);
    fr(o, P.br, cx - dW * 0.5 - 4, dB - 3, dW + 8, 2);
    fr(o, P.brLt, cx - dW * 0.5 - 4, dB + 6, dW + 8, 2);
    fr(o, P.br, cx - 6, dB - dH - 2, 12, 3);
    fr(o, P.brLt, cx - 2, dB - dH - 11, 4, 10);
    el(o, P.brDk, cx, dB - dH - 12, 4.8, 4.8);
    el(o, P.brHi, cx - 0.5, dB - dH - 13, 2.2, 2.2);
    o.restore();

    // Frise, 4 pilastres cannelés, 2 lancettes émeraude & portail double cèdre/bronze
    fr(o, P.ivoryDk, 0, rBot + 5, w, 7);
    for (let gx = 8; gx < w - 8; gx += 14) {
      fr(o, P.em, gx, rBot + 6, 9, 4);
      fr(o, P.brHi, gx + 3, rBot + 7, 3, 2);
    }
    [4, 44, w - 54, w - 14].forEach(px => drawIvoryPilaster(o, px, fTop - 2, 10, h - fTop));
    drawVaultLancet(o, 20, fTop + 10, 14, 30, true);
    drawVaultLancet(o, w - 34, fTop + 10, 14, 30, true);
    // Rosace solaire turquoise au-dessus du portail
    el(o, P.ivorySh, cx, fTop + 9, 10.5, 10.5);
    el(o, P.brLt, cx, fTop + 9, 8.8, 8.8);
    el(o, P.wat, cx, fTop + 9, 6.2, 6.2);
    el(o, P.brHi, cx, fTop + 9, 2.8, 2.8);
    // Double arcade en cèdre & bronze
    const dx = cx - 18, dw = 36, dy = fTop + 20;
    o.save();
    o.fillStyle = P.ivorySh; o.beginPath(); o.arc(cx, dy + 11, dw * 0.5 + 4, Math.PI, 0);
    o.lineTo(dx + dw + 4, h); o.lineTo(dx - 4, h); o.closePath(); o.fill();
    o.fillStyle = P.brLt; o.beginPath(); o.arc(cx, dy + 11, dw * 0.5 + 1, Math.PI, 0);
    o.lineTo(dx + dw + 1, h); o.lineTo(dx - 1, h); o.closePath(); o.fill();
    o.fillStyle = "#5c3b28"; o.beginPath(); o.arc(cx, dy + 11, dw * 0.5 - 2, Math.PI, 0);
    o.lineTo(dx + dw - 2, h); o.lineTo(dx + 2, h); o.closePath(); o.fill();
    fr(o, "#7d5136", dx + 4, dy + 11, 12, h - dy - 11);
    fr(o, "#7d5136", cx + 2, dy + 11, 12, h - dy - 11);
    fr(o, P.brLt, cx - 1, dy + 2, 2, h - dy - 2);
    el(o, P.watHi, cx, dy - 1, 3.8, 3.8);
    o.restore();
    // Lierre émeraude tombant
    [[14, rBot + 6, 8, 20], [w - 22, rBot + 6, 8, 18]].forEach(([vx, vy, vw, vh]) => {
      fr(o, P.emDk, vx, vy, vw, vh); fr(o, P.emLt, vx + 2, vy + 2, vw - 4, vh - 5);
    });
    fr(o, P.ivorySh, 0, h - 3, w, 3);
    _reliquaryCache = { sig, canvas: cv };
    return cv;
  }

  /* === 7. CHAMBRE DE L'ÉCLUSE SOUTERRAINE NE (OFFSCREEN 160×128) === */
  let _sluiceCache = null;
  function getSluiceChamberCanvas(b) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const rdy = ready("r7.w_wall_f0") ? 1 : 0;
    const sig = `sc_${b.x0},${b.y0},${b.x1},${b.y1},${rdy}`;
    if (_sluiceCache && _sluiceCache.sig === sig) return _sluiceCache.canvas;

    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5), rBot = 58, fTop = 70;

    // Maçonnerie calcaire ivoire
    fr(o, P.ivoryMid, 0, rBot, w, h - rBot);
    for (let ty = rBot; ty < h; ty += 32) {
      for (let tx = 0; tx < w; tx += 32) {
        const ki = ((tx / 32 | 0) + (ty / 32 | 0)) % 3;
        if (!spr(o, "r7.w_wall_f" + ki, tx, ty, 32, 32)) fr(o, ki & 1 ? P.ivory : P.ivoryHi, tx, ty, 32, 32);
      }
    }
    fr(o, "rgba(255,246,220,0.38)", 0, rBot, w, h - rBot);
    for (let ry = rBot + 11; ry < h; ry += 11) fr(o, "rgba(159,143,116,0.34)", 0, ry, w, 1);

    // Toit plat-terrasse à parapets & dôme-citerne bronze/turquoise
    fr(o, P.ivoryDk, 0, 18, w, rBot - 16);
    fr(o, P.ivoryHi, 4, 20, w - 8, 8);
    for (let mx = 6; mx < w - 10; mx += 16) {
      fr(o, P.ivorySh, mx, 12, 10, 8);
      fr(o, P.ivoryHi, mx + 1, 13, 8, 5);
      fr(o, P.brLt, mx, 12, 10, 2);
    }
    // Cuve d'écluse turquoise sur le toit
    fr(o, P.brDk, cx - 34, 24, 68, 28);
    fr(o, P.watDeep, cx - 30, 27, 60, 22);
    fr(o, P.wat, cx - 28, 29, 56, 16);
    fr(o, P.watHi, cx - 22, 31, 24, 4);
    fr(o, P.brLt, cx - 36, 22, 72, 4);
    fr(o, P.br, cx - 36, 51, 72, 3);
    // Bandeau bronze & frise terre cuite
    fr(o, P.ivorySh, 0, rBot - 2, w, 4); fr(o, P.ivoryHi, 2, rBot - 1, w - 4, 2);
    fr(o, P.br, 0, rBot + 2, w, 3); fr(o, P.brHi, 0, rBot + 2, w, 1);
    fr(o, P.ivoryDk, 0, rBot + 5, w, 7);
    for (let gx = 8; gx < w - 8; gx += 14) {
      fr(o, P.terra, gx, rBot + 6, 9, 4);
      fr(o, P.watLt, gx + 3, rBot + 7, 3, 2);
    }
    // 4 pilastres cannelés & 2 lancettes turquoise
    [4, 44, w - 54, w - 14].forEach(px => drawIvoryPilaster(o, px, fTop - 2, 10, h - fTop));
    drawVaultLancet(o, 20, fTop + 10, 14, 30, false);
    drawVaultLancet(o, w - 34, fTop + 10, 14, 30, false);
    // Arche hydraulique centrale : grille de retenue & roue d'écluse en laiton
    o.save();
    o.fillStyle = P.ivorySh; o.beginPath(); o.arc(cx, fTop + 26, 24, Math.PI, 0);
    o.lineTo(cx + 24, h); o.lineTo(cx - 24, h); o.closePath(); o.fill();
    o.fillStyle = P.brLt; o.beginPath(); o.arc(cx, fTop + 26, 21, Math.PI, 0);
    o.lineTo(cx + 21, h); o.lineTo(cx - 21, h); o.closePath(); o.fill();
    o.fillStyle = P.watDeep; o.beginPath(); o.arc(cx, fTop + 26, 18, Math.PI, 0);
    o.lineTo(cx + 18, h); o.lineTo(cx - 18, h); o.closePath(); o.fill();
    // Barreaux de la grille de retenue
    for (let gx = cx - 12; gx <= cx + 12; gx += 6) fr(o, P.brDk, gx, fTop + 12, 2, h - fTop - 16);
    // Roue d'écluse en laiton
    if (RS.drawBrassGear) RS.drawBrassGear(o, cx, fTop + 26, 14, 0.25, 0.96, 0.8);
    // Rigole d'écoulement turquoise au pied de la façade
    fr(o, P.wat, cx - 16, h - 10, 32, 8);
    fr(o, P.watHi, cx - 10, h - 8, 20, 3);
    o.restore();
    fr(o, P.emDk, 14, rBot + 6, 7, 16); fr(o, P.emLt, 16, rBot + 8, 3, 10);
    fr(o, P.ivorySh, 0, h - 3, w, 3);
    _sluiceCache = { sig, canvas: cv };
    return cv;
  }

  /* === 8. PILIERS D'ARCHES VOÛTÉES & SORTIES SOLAIRES EST === */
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
    if (!spr(ctx, isBot ? "r7.w_wall_f1" : isTop ? "r7.w_ramp_t" : "r7.w_wall_b1", sx, sy, T, T)) {
      fr(ctx, P.ivory, sx, sy, T, T);
    }
    fr(ctx, "rgba(255,244,218,0.30)", sx, sy, T, T);
    for (let x = 5; x < T - 4; x += 6) {
      fr(ctx, "rgba(159,143,116,0.38)", sx + x, sy + 2, 2, T - 4);
      fr(ctx, "rgba(255,248,228,0.40)", sx + x + 2, sy + 2, 1, T - 4);
    }
    if (isOut) fr(ctx, P.ivorySh, pr.side === "L" ? sx : sx + T - 3, sy, 3, T);
    else fr(ctx, P.br, pr.side === "L" ? sx + T - 3 : sx, sy, 3, T);
    if (isTop) {
      fr(ctx, P.em, sx, sy + 2, T, 5);
      fr(ctx, P.brLt, sx, sy + 7, T, 3);
      fr(ctx, P.brHi, sx, sy + 7, T, 1);
    } else if (isBot) {
      fr(ctx, P.br, sx, sy + 18, T, 3);
      fr(ctx, P.ivorySh, sx, sy + T - 4, T, 4);
      if (isOut) {
        fr(ctx, P.emDk, sx + 8, sy + 2, 8, 16);
        fr(ctx, P.emLt, sx + 10, sy + 4, 4, 10);
      } else {
        const p = osc(t, 2.2, pr.side === "L" ? 0 : 1.4);
        el(ctx, P.brDk, sx + 16, sy + 11, 7, 7);
        el(ctx, P.brLt, sx + 16, sy + 11, 5.2, 5.2);
        el(ctx, `rgba(66,198,217,${(0.75 + 0.25 * p).toFixed(2)})`, sx + 16, sy + 11, 3.0, 3.0);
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
    fr(ctx, P.ivoryDk, sx, sy, T, T);
    spr(ctx, "r7.w_wall_b" + ((c + r) % 3), sx, sy, T, T);
    fr(ctx, "rgba(255,244,212,0.34)", sx, sy, T, T);
    if (r === ce.y) {
      // Arche ouverte vers le jour doré de la Cour / du Cloître
      fr(ctx, P.brDk, sx, sy, 3, T);
      const g = ctx.createLinearGradient(sx, sy, sx + 18, sy);
      g.addColorStop(0, "rgba(255,242,192,0.92)");
      g.addColorStop(0.55, `rgba(255,222,128,${(0.68 + 0.16 * p).toFixed(2)})`);
      g.addColorStop(1, "rgba(184,137,61,0.35)");
      ctx.fillStyle = g; ctx.fillRect(sx + 2, sy + 2, 16, T - 4);
      fr(ctx, P.brLt, sx + 2, sy + 2, 16, 2);
      fr(ctx, P.brLt, sx + 2, sy + T - 4, 16, 2);
      el(ctx, `rgba(255,250,224,${(0.75 + 0.25 * p).toFixed(2)})`, sx + 8, sy + 16, 4.5, 6.2);
    } else {
      fr(ctx, P.ivoryMid, sx, sy, 12, T);
      fr(ctx, P.ivoryHi, sx + 1, sy + 2, 3, T - 4);
      fr(ctx, P.brLt, sx + 10, sy + (r < ce.y ? T - 3 : 0), 3, 3);
      if (!sprClean(ctx, K_CBRZ[bf], sx + 10, sy, 18, 30)) {
        fr(ctx, P.brDk, sx + 13, sy + 14, 12, 12);
        fr(ctx, P.brLt, sx + 12, sy + 11, 14, 4);
      }
      el(ctx, `rgba(255,212,108,${(0.68 + 0.24 * p).toFixed(2)})`, sx + 19, sy + 7, 4.5 + p, 5.5 + p);
      drawGlow(ctx, sx + 19, sy + 8, 22, "255,216,120", 0.22 + 0.08 * p);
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
      } else { fr(ctx, P.ivory, sx, sy, T, T); fr(ctx, P.brLt, sx, sy, T, 2); }
      if (r === b.y1 - 1 && (c === b.x0 || c === b.x1)) {
        drawBannerCloth(ctx, sx + 10, sy + 4, 12, 20, t, c * 0.8, P.em, P.brLt, P.brHi);
      }
      return true;
    }
    if (lm.sluiceChamber && inBox(lm.sluiceChamber, c, r, 0)) {
      const b = lm.sluiceChamber, cv = getSluiceChamberCanvas(b);
      if (cv) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(cv, (c - b.x0) * T, (r - b.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
      } else { fr(ctx, P.ivory, sx, sy, T, T); fr(ctx, P.brLt, sx, sy, T, 2); }
      if (r === b.y1 - 1 && (c === b.x0 || c === b.x1)) {
        drawBannerCloth(ctx, sx + 10, sy + 4, 12, 20, t, c * 1.1, P.terra, P.brLt, P.brHi);
      }
      return true;
    }
    const pr = findArchPier(s, r, c);
    if (pr) return drawArchPierTile(ctx, sx, sy, r, c, pr, t);
    if (drawSolarCryptExitWall(ctx, sx, sy, r, c, t, s)) return true;
    void nW; void sW; void wW; void eW; void th;
    // IMPORTANT : retourner false pour laisser RS.drawSolarWall gérer les murs ordinaires (zéro récursion)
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

  /* === 10. ARCHES VOÛTÉES SURPLOMBANTES === */
  function drawCryptVaultArch(ctx, ar, camX, camY, t, viewW) {
    const x0 = ar.x0 * T - camX, x1 = (ar.x1 + 1) * T - camX, pw = x1 - x0;
    const ay = (ar.y0 - 1) * T - camY + 6, ah = 36, cx = (x0 + x1) * 0.5;
    if (x1 < -40 || x0 > (viewW || 448) + 40) return;
    fr(ctx, "rgba(22,42,46,0.28)", x0 + 62, ay + ah + 14, pw - 124, 12);
    // Architrave en calcaire ivoire & corniche bronze
    fr(ctx, P.ivorySh, x0 - 4, ay - 3, pw + 8, ah + 5);
    fr(ctx, P.ivory, x0, ay, pw, ah - 2);
    fr(ctx, P.ivoryHi, x0, ay, pw, 5);
    fr(ctx, P.br, x0 - 3, ay - 4, pw + 6, 4);
    fr(ctx, P.brHi, x0, ay - 4, pw, 1);
    // Frise terre cuite, émeraude & laiton
    fr(ctx, P.terra, x0 + 4, ay + 9, pw - 8, 8);
    for (let x = x0 + 10; x < x1 - 12; x += 18) {
      fr(ctx, P.emLt, x, ay + 11, 10, 4);
      fr(ctx, P.brHi, x + 3, ay + 12, 4, 2);
    }
    fr(ctx, P.br, x0 - 2, ay + 19, pw + 4, 4);
    fr(ctx, P.brHi, x0, ay + 19, pw, 1);
    fr(ctx, P.ivoryDk, x0, ay + 23, pw, 11);
    for (let x = x0 + 6; x < x1 - 8; x += 10) fr(ctx, P.ivoryHi, x, ay + 26, 5, 5);
    // Médaillon central turquoise & or pulsant
    const p = osc(t, 2.0, ar.style === "south" ? 1.2 : 0);
    el(ctx, P.ivorySh, cx, ay + 12, 17, 17);
    el(ctx, P.brDk, cx, ay + 12, 14.5, 14.5);
    el(ctx, P.brLt, cx, ay + 12, 11.5, 11.5);
    el(ctx, `rgba(66,198,217,${(0.75 + 0.25 * p).toFixed(2)})`, cx, ay + 12, 7.6 + p, 7.6 + p);
    el(ctx, "#fff6d6", cx, ay + 12, 3.4, 3.4);
    drawGlow(ctx, cx, ay + 12, 38 + p * 6, "66,198,217", 0.16 + 0.06 * p);
    // Guirlandes de lierre émeraude pendantes
    [x0 + 14, x0 + 44, x1 - 54, x1 - 24].forEach((vx, i) => {
      const vh = 12 + (i % 2) * 8;
      fr(ctx, P.emDk, vx, ay + ah - 2, 9, vh);
      fr(ctx, P.emLt, vx + 2, ay + ah, 5, vh - 4);
      el(ctx, P.emHi, vx + 4.5, ay + ah + vh - 2, 2.8, 2.2);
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
    fr(ctx, "rgba(12,48,64,0.14)", 0, 0, w, h);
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
    VERSION: "V8.0-v80f",
    drawCryptSpoutsInTile, drawRotundaSealInTile, drawSarcophagus,
    getReliquaryChapelCanvas, getSluiceChamberCanvas, drawCryptVaultArch,
    drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere
  };
})();
