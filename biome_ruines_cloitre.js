/* BIOME 7 — RUINES OUBLIÉES : Z3 CLOÎTRE DE JADE (v80e — Grand Arc 5/11 Cité Solaire)
   Pavillon de Jade NO, Pavillon des Carillons NE, 2 arches-pergolas émeraude surplombantes,
   4 bassins de lotus flottants, 4 déversoirs turquoise, mandala du Sanctuaire du Gardien,
   urnes de jade fleuries, arche Ouest des Cryptes & feuillage émeraude dérivant. */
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

  const { spr, ready, tileHash, drawGlow, drawShadow, getCell, osc } = RH;
  const P = RS.SOLAR_PAL;
  const fr = RS.fr || ((ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); });
  const el = RS.el || ((ctx, col, cx, cy, rx, ry) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(Math.round(cx), Math.round(cy), rx, ry, 0, 0, 6.2832); ctx.fill(); });
  const inBox = RS.inBox || ((b, c, r, pad) => Boolean(b && c >= b.x0 - (pad || 0) && c <= b.x1 + (pad || 0) && r >= b.y0 - (pad || 0) && r <= b.y1 + (pad || 0)));
  const isPathTile = t => t === T_PATH || t === T_CAMP || t === T_ALTAR || t === T_BRIDGE || t === T_FOUNTAIN || t === T_PASSAGE;

  /* === 1. UTILITAIRES LOCAUX : BANNIÈRE, PILASTRE IVOIRE & VITRAIL ÉMERAUDE === */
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

  function drawJadeWindow(o, x, y, w, h, emerald) {
    fr(o, P.ivorySh, x - 2, y + 3, w + 4, h - 1);
    fr(o, P.ivoryHi, x - 1, y + 2, w + 2, h - 1);
    fr(o, P.brLt, x - 2, y + h, w + 4, 3);
    o.save();
    o.fillStyle = P.brDk;
    o.beginPath(); o.arc(x + w * 0.5, y + w * 0.5, w * 0.5 + 1, Math.PI, 0);
    o.lineTo(x + w + 1, y + h); o.lineTo(x - 1, y + h); o.closePath(); o.fill();
    const g = o.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, emerald ? P.emHi : P.watHi);
    g.addColorStop(0.42, emerald ? P.emLt : P.wat);
    g.addColorStop(0.82, emerald ? P.em : P.brLt);
    g.addColorStop(1, P.brHi);
    o.fillStyle = g;
    o.beginPath(); o.arc(x + w * 0.5, y + w * 0.5, w * 0.5 - 1, Math.PI, 0);
    o.lineTo(x + w - 1, y + h - 1); o.lineTo(x + 1, y + h - 1); o.closePath(); o.fill();
    fr(o, P.brDk, x + Math.floor(w * 0.5) - 1, y + 2, 2, h - 2);
    fr(o, P.brDk, x + 1, y + Math.floor(h * 0.52), w - 2, 2);
    fr(o, "rgba(255,252,232,0.58)", x + 3, y + 6, 2, Math.max(4, h - 12));
    o.restore();
  }

  /* === 2. BASSINS DE LOTUS FLOTTANTS (CLIPPÉS PAR TUILE) === */
  function drawLotusBasinsInTile(ctx, sx, sy, r, c, t, basins) {
    if (!basins || !basins.length) return;
    for (let i = 0; i < basins.length; i++) {
      const lb = basins[i], rPx = (lb.r || 1.1) * T;
      if (Math.hypot(c - lb.x, r - lb.y) * T > rPx + T) continue;
      const cx = sx + (lb.x - c) * T + 16, cy = sy + (lb.y - r) * T + 16;
      const p = osc(t, 2.6, i * 1.3);
      ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
      // Ondes concentriques turquoise animées
      ctx.strokeStyle = `rgba(168,240,247,${(0.32 + 0.18 * p).toFixed(2)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(cx, cy, rPx + 2 + p * 3.5, (rPx + 2 + p * 3.5) * 0.84, 0, 0, 6.2832); ctx.stroke();
      el(ctx, "rgba(10,50,62,0.40)", cx + 2, cy + 4, rPx * 0.92, rPx * 0.82);
      // Socle octogonal en calcaire ivoire cerclé de laiton
      ctx.save(); ctx.translate(cx, cy);
      const oct = (rad, col) => {
        ctx.fillStyle = col; ctx.beginPath();
        for (let j = 0; j < 8; j++) {
          const a = (j / 8) * 6.2832 + Math.PI / 8;
          const px = Math.cos(a) * rad, py = Math.sin(a) * rad * 0.88;
          if (j === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath(); ctx.fill();
      };
      oct(rPx * 0.86, P.ivorySh);
      oct(rPx * 0.80, P.ivoryHi);
      oct(rPx * 0.68, P.brLt);
      oct(rPx * 0.62, P.watDeep);
      el(ctx, P.wat, 0, 0, rPx * 0.56, rPx * 0.49);
      // 4 feuilles de nénuphar / lotus émeraude
      for (let j = 0; j < 4; j++) {
        const a = (j / 4) * 6.2832 + Math.sin((t || 0) * 0.9 + i) * 0.08 + 0.35;
        const lx = Math.cos(a) * rPx * 0.30, ly = Math.sin(a) * rPx * 0.26;
        el(ctx, P.emDk, lx, ly + 1, 8.2, 6.0);
        el(ctx, j & 1 ? P.emLt : P.em, lx, ly, 7.2, 5.2);
        el(ctx, P.emHi, lx - 2, ly - 1.5, 2.8, 1.8);
      }
      // Fleur de lotus crème & or au cœur
      for (let j = 0; j < 6; j++) {
        const a = (j / 6) * 6.2832 + (t || 0) * 0.08;
        ctx.save(); ctx.rotate(a);
        el(ctx, j & 1 ? "#fff4cf" : "#fde3e8", 0, -6.5, 3.2, 5.8);
        ctx.restore();
      }
      el(ctx, P.br, 0, 0, 5.2, 4.4);
      el(ctx, `rgba(255,244,186,${(0.75 + 0.25 * p).toFixed(2)})`, 0, -0.5, 3.2, 2.8);
      ctx.restore();
      ctx.restore();
    }
  }

  /* === 3. DÉVERSOIRS TURQUOISE DU MUR NORD (y=13) === */
  function drawPoolSpoutsInTile(ctx, sx, sy, r, c, t, spouts) {
    if (!spouts || !spouts.length) return;
    for (let i = 0; i < spouts.length; i++) {
      const sp = spouts[i];
      if (sp.x !== c || sp.y !== r) continue;
      const p = osc(t, 3.8, i * 0.9);
      const flow = ((t || 0) * 28 + i * 7) % 16;
      // Bec de bronze incrusté sur la rive Nord
      fr(ctx, P.ivorySh, sx + 7, sy, 18, 8);
      fr(ctx, P.brLt, sx + 9, sy, 14, 6);
      fr(ctx, P.brDk, sx + 11, sy + 2, 10, 4);
      // Filet d'eau turquoise animé
      fr(ctx, P.wat, sx + 11, sy + 5, 10, 18);
      fr(ctx, "rgba(168,240,247,0.78)", sx + 13, sy + 5, 6, 18);
      fr(ctx, "rgba(255,255,255,0.85)", sx + 14, sy + 5 + flow * 0.8, 4, 5);
      // Écume et cercle à la retombée
      el(ctx, `rgba(224,252,255,${(0.62 + 0.26 * p).toFixed(2)})`, sx + 16, sy + 23, 9 + p * 2, 4 + p);
      el(ctx, "#ffffff", sx + 16, sy + 22, 4.5, 2);
      ctx.strokeStyle = `rgba(168,240,247,${(0.32 + 0.20 * p).toFixed(2)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(sx + 16, sy + 23, 12 + p * 3, 5.5 + p * 1.2, 0, 0, 6.2832); ctx.stroke();
    }
  }

  /* === 4. EAU ENRICHIE DU CLOÎTRE DE JADE === */
  function drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, th) {
    if (tile !== T_HAZARD) return false;
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    RS.drawSolarWater(ctx, sx, sy, r, c, t, nb, th, s);
    const h = tileHash(r, c, 577);
    if ((r + c) % 2 === 0) {
      const drift = ((t || 0) * 14 + (h % 20)) % 32;
      const ly = sy + 8 + (h % 14);
      fr(ctx, "rgba(168,240,247,0.20)", sx + drift, ly, Math.min(9, T - drift), 1.5);
      if (h % 5 === 0) fr(ctx, "rgba(255,240,184,0.16)", sx + ((drift + 8) % 28), ly - 2, 4, 1);
    }
    // Ombre douce sous les ponts cardinaux
    if (s && getCell(s, r - 1, c) === T_BRIDGE) {
      fr(ctx, "rgba(8,42,54,0.40)", sx, sy, T, 7);
      fr(ctx, "rgba(15,109,130,0.22)", sx, sy + 7, T, 4);
    }
    if (lm) {
      if (lm.lotusBasins) drawLotusBasinsInTile(ctx, sx, sy, r, c, t, lm.lotusBasins);
      if (lm.poolSpouts) drawPoolSpoutsInTile(ctx, sx, sy, r, c, t, lm.poolSpouts);
    }
    return true;
  }

  /* === 5. MANDALA DU SANCTUAIRE DE JADE (ÎLOT CENTRAL 20,20) === */
  function drawJadeSanctuaryInTile(ctx, sx, sy, r, c, t, js) {
    const rPx = (js.r || 3.7) * T;
    if (Math.hypot(c - js.x, r - js.y) * T > rPx + T) return;
    const cx = sx + (js.x - c) * T + 16, cy = sy + (js.y - r) * T + 16;
    const p = osc(t, 2.0, 0.25);
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    // Socle octogonal ivoire + bande mosaïque émeraude
    el(ctx, P.ivoryHi, cx, cy, rPx, rPx);
    ctx.strokeStyle = P.ivoryDk; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 2, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.em; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 11, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.emLt; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 11, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brDk; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 17, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 17, 0, 6.2832); ctx.stroke();
    // 8 pétales de lotus dorés & émeraude rayonnants
    for (let i = 0; i < 8; i++) {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate((i / 8) * 6.2832);
      ctx.fillStyle = (i & 1) ? "rgba(74,184,125,0.44)" : "rgba(226,188,107,0.52)";
      ctx.beginPath();
      ctx.moveTo(0, -rPx * 0.28);
      ctx.quadraticCurveTo(14, -rPx * 0.56, 0, -rPx * 0.80);
      ctx.quadraticCurveTo(-14, -rPx * 0.56, 0, -rPx * 0.28);
      ctx.fill();
      ctx.strokeStyle = P.brLt; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.restore();
    }
    // Anneau turquoise pulsant
    ctx.strokeStyle = `rgba(66,198,217,${(0.45 + 0.24 * p).toFixed(2)})`;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.58, 0, 6.2832); ctx.stroke();
    // Bague d'astrolabe tournante en laiton
    ctx.save(); ctx.translate(cx, cy); ctx.rotate((t || 0) * 0.22);
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 2;
    ctx.setLineDash([7, 5]);
    ctx.beginPath(); ctx.arc(0, 0, rPx * 0.44, 0, 6.2832); ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * 6.2832;
      el(ctx, P.brHi, Math.cos(a) * rPx * 0.44, Math.sin(a) * rPx * 0.44, 3.2, 3.2);
    }
    ctx.restore();
    // Cœur d'ivoire & jade
    el(ctx, P.ivory, cx, cy, rPx * 0.28, rPx * 0.28);
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.28, 0, 6.2832); ctx.stroke();
    el(ctx, `rgba(74,184,125,${(0.55 + 0.25 * p).toFixed(2)})`, cx, cy, rPx * 0.14, rPx * 0.14);
    drawGlow(ctx, cx, cy, rPx * 0.46, "74,184,125", 0.10 + 0.05 * p);
    drawGlow(ctx, cx, cy, rPx * 0.28, P.sunRgb, 0.10 + 0.05 * p);
    ctx.restore();
  }

  /* === 6. MÉDAILLONS DE CROISEMENT & URNES DE JADE FLEURIES === */
  function drawCloisterMedallionInTile(ctx, sx, sy, r, c, t, m) {
    const rPx = (m.r || 1.4) * T;
    if (Math.hypot(c - m.x, r - m.y) * T > rPx + T) return;
    const cx = sx + (m.x - c) * T + 16, cy = sy + (m.y - r) * T + 16;
    const p = osc(t, 2.2, m.x * 0.5 + m.y * 0.3);
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    el(ctx, "rgba(236,228,208,0.88)", cx, cy, rPx, rPx);
    ctx.strokeStyle = P.brDk; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 2, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 2, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = `rgba(45,138,94,${(0.45 + 0.18 * p).toFixed(2)})`;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.68, 0, 6.2832); ctx.stroke();
    // Étoile à 4 branches dorée
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * 6.2832;
      ctx.strokeStyle = P.brLt; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * rPx * 0.18, cy + Math.sin(a) * rPx * 0.18);
      ctx.lineTo(cx + Math.cos(a) * rPx * 0.82, cy + Math.sin(a) * rPx * 0.82);
      ctx.stroke();
    }
    el(ctx, P.watLt, cx, cy, 4.5, 4.5);
    el(ctx, P.brHi, cx, cy, 2.2, 2.2);
    ctx.restore();
  }

  function drawJadeUrn(ctx, sx, sy, r, c, t) {
    const sw = Math.sin((t || 0) * 1.9 + c * 0.7 + r * 0.5) * 1.2;
    drawShadow(ctx, sx + 16, sy + 27, 10, 4.5, 0.28);
    // Socle calcaire ivoire & panse de l'urne en jade/ivoire cerclée de laiton
    fr(ctx, P.ivorySh, sx + 9, sy + 24, 14, 4);
    fr(ctx, P.ivoryDk, sx + 10, sy + 18, 12, 7);
    el(ctx, P.ivory, sx + 16, sy + 18, 8.5, 6.5);
    el(ctx, P.ivoryHi, sx + 14, sy + 17, 4.5, 3.8);
    fr(ctx, P.em, sx + 10, sy + 17, 12, 2.5);
    fr(ctx, P.brLt, sx + 9, sy + 12, 14, 3);
    fr(ctx, P.brDk, sx + 10, sy + 14, 12, 1.5);
    // Fougères émeraude & fleur de lotus dorée
    ctx.save(); ctx.strokeStyle = P.emDk; ctx.lineWidth = 2.6; ctx.lineCap = "round";
    [[-7, -5], [-3, -9], [3, -9], [7, -5]].forEach(([dx, dy], i) => {
      ctx.beginPath(); ctx.moveTo(sx + 16, sy + 12);
      ctx.quadraticCurveTo(sx + 16 + dx * 0.6 + sw * 0.5, sy + 12 + dy * 0.5, sx + 16 + dx + sw, sy + 12 + dy);
      ctx.stroke();
      ctx.strokeStyle = i & 1 ? P.emHi : P.emLt; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.strokeStyle = P.emDk; ctx.lineWidth = 2.6;
    });
    ctx.restore();
    el(ctx, "#fff4cf", sx + 16 + sw * 0.4, sy + 7, 3.2, 2.8);
    el(ctx, P.brHi, sx + 16 + sw * 0.4, sy + 7, 1.5, 1.3);
  }

  function drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th) {
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    if (lm) {
      if (lm.jadeSanctuary && isPathTile(tile)) drawJadeSanctuaryInTile(ctx, sx, sy, r, c, t, lm.jadeSanctuary);
      if (lm.cloisterMedallions && isPathTile(tile)) {
        for (let i = 0; i < lm.cloisterMedallions.length; i++) {
          drawCloisterMedallionInTile(ctx, sx, sy, r, c, t, lm.cloisterMedallions[i]);
        }
      }
      if (lm.jadeUrns) {
        for (let i = 0; i < lm.jadeUrns.length; i++) {
          const u = lm.jadeUrns[i];
          if (u && u.x === c && u.y === r) drawJadeUrn(ctx, sx, sy, r, c, t);
        }
      }
    }
    void th;
    // Laisse biome_ruines_solar.js dessiner arbres, DECAL_MAP (piliers, statues, barrières, props...) et scatter
    return false;
  }

  /* === 7. PAVILLON DE JADE NO (OFFSCREEN 160×128) === */
  let _jadePavCache = null;
  function getJadePavilionCanvas(b) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const rdy = ready("r7.w_wall_f0") ? 1 : 0;
    const sig = `jp_${b.x0},${b.y0},${b.x1},${b.y1},${rdy}`;
    if (_jadePavCache && _jadePavCache.sig === sig) return _jadePavCache.canvas;

    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5), rBot = 60, fTop = 72;

    // Maçonnerie calcaire ivoire
    fr(o, P.ivoryMid, 0, rBot, w, h - rBot);
    for (let ty = rBot; ty < h; ty += 32) {
      for (let tx = 0; tx < w; tx += 32) {
        const ki = ((tx / 32 | 0) + (ty / 32 | 0)) % 3;
        if (!spr(o, "r7.w_wall_f" + ki, tx, ty, 32, 32)) fr(o, ki & 1 ? P.ivory : P.ivoryHi, tx, ty, 32, 32);
      }
    }
    fr(o, "rgba(255,246,220,0.42)", 0, rBot, w, h - rBot);
    for (let ry = rBot + 11; ry < h; ry += 11) fr(o, "rgba(159,143,116,0.34)", 0, ry, w, 1);

    // Toit terre cuite & mousse émeraude + corniches bronze
    fr(o, P.terraDk, 0, 20, w, rBot - 16);
    fr(o, P.terra, 2, 22, w - 4, rBot - 22);
    for (let ry = 26; ry < rBot - 4; ry += 7) {
      fr(o, ry % 14 === 0 ? "#cf8250" : P.terra, 4, ry, w - 8, 5);
      fr(o, P.terraDk, 4, ry + 5, w - 8, 2);
    }
    fr(o, "rgba(45,138,94,0.48)", 12, 36, 26, 6); fr(o, "rgba(140,227,168,0.30)", 14, 37, 12, 3);
    fr(o, "rgba(45,138,94,0.45)", w - 38, 44, 24, 6);
    fr(o, P.br, 0, 20, w, 4); fr(o, P.brHi, 0, 20, w, 1);
    fr(o, P.ivorySh, 0, rBot - 2, w, 4); fr(o, P.ivoryHi, 2, rBot - 1, w - 4, 2);
    fr(o, P.br, 0, rBot + 2, w, 3); fr(o, P.brHi, 0, rBot + 2, w, 1);

    // Coupole en cuivre turquoise & laiton avec flèche solaire
    const dW = 86, dH = 44, dB = 54;
    o.save();
    o.fillStyle = P.brDk; o.beginPath(); o.ellipse(cx, dB, dW * 0.5 + 3, dH + 2, 0, Math.PI, 0); o.fill();
    const dg = o.createRadialGradient(cx - 12, dB - 24, 5, cx, dB - 8, 50);
    dg.addColorStop(0, P.emHi); dg.addColorStop(0.32, P.watLt);
    dg.addColorStop(0.68, P.wat); dg.addColorStop(1, P.emDk);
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

    // Frise, pilastres cannelés, vitraux émeraude & portail de cèdre/jade
    fr(o, P.ivoryDk, 0, rBot + 5, w, 7);
    for (let gx = 8; gx < w - 8; gx += 14) {
      fr(o, P.em, gx, rBot + 6, 9, 4);
      fr(o, P.brHi, gx + 3, rBot + 7, 3, 2);
    }
    [4, 44, w - 54, w - 14].forEach(px => drawIvoryPilaster(o, px, fTop - 2, 10, h - fTop));
    drawJadeWindow(o, 20, fTop + 10, 14, 30, true);
    drawJadeWindow(o, w - 34, fTop + 10, 14, 30, true);
    // Double arcade centrale en cèdre & laiton
    const dx = cx - 18, dw = 36, dy = fTop + 16;
    o.save();
    o.fillStyle = P.ivorySh; o.beginPath(); o.arc(cx, dy + 12, dw * 0.5 + 4, Math.PI, 0);
    o.lineTo(dx + dw + 4, h); o.lineTo(dx - 4, h); o.closePath(); o.fill();
    o.fillStyle = P.brLt; o.beginPath(); o.arc(cx, dy + 12, dw * 0.5 + 1, Math.PI, 0);
    o.lineTo(dx + dw + 1, h); o.lineTo(dx - 1, h); o.closePath(); o.fill();
    o.fillStyle = "#5c3b28"; o.beginPath(); o.arc(cx, dy + 12, dw * 0.5 - 2, Math.PI, 0);
    o.lineTo(dx + dw - 2, h); o.lineTo(dx + 2, h); o.closePath(); o.fill();
    fr(o, "#7d5136", dx + 4, dy + 12, 12, h - dy - 12);
    fr(o, "#7d5136", cx + 2, dy + 12, 12, h - dy - 12);
    fr(o, P.brLt, cx - 1, dy + 2, 2, h - dy - 2);
    el(o, P.emLt, cx, dy - 2, 4.5, 4.5);
    o.restore();
    // Lierre émeraude tombant
    [[14, rBot + 6, 8, 18], [w - 22, rBot + 6, 8, 22]].forEach(([vx, vy, vw, vh]) => {
      fr(o, P.emDk, vx, vy, vw, vh); fr(o, P.emLt, vx + 2, vy + 2, vw - 4, vh - 5);
    });
    fr(o, P.ivorySh, 0, h - 3, w, 3);
    _jadePavCache = { sig, canvas: cv };
    return cv;
  }

  /* === 8. PAVILLON DES CARILLONS NE (OFFSCREEN 160×128) === */
  let _bellPavCache = null;
  function getBellPavilionCanvas(b) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const rdy = ready("r7.w_wall_f0") ? 1 : 0;
    const sig = `bp_${b.x0},${b.y0},${b.x1},${b.y1},${rdy}`;
    if (_bellPavCache && _bellPavCache.sig === sig) return _bellPavCache.canvas;

    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5), rBot = 60, fTop = 72;

    // Maçonnerie calcaire ivoire
    fr(o, P.ivoryMid, 0, rBot, w, h - rBot);
    for (let ty = rBot; ty < h; ty += 32) {
      for (let tx = 0; tx < w; tx += 32) {
        const ki = ((tx / 32 | 0) + (ty / 32 | 0)) % 3;
        if (!spr(o, "r7.w_wall_f" + ki, tx, ty, 32, 32)) fr(o, ki & 1 ? P.ivory : P.ivoryHi, tx, ty, 32, 32);
      }
    }
    fr(o, "rgba(255,246,220,0.42)", 0, rBot, w, h - rBot);
    for (let ry = rBot + 11; ry < h; ry += 11) fr(o, "rgba(159,143,116,0.34)", 0, ry, w, 1);

    // Toit terre cuite en bâtière avec clocheton-beffroi ouvert en laiton
    fr(o, P.terraDk, 0, 22, w, rBot - 18);
    fr(o, P.terra, 2, 24, w - 4, rBot - 24);
    for (let ry = 28; ry < rBot - 4; ry += 7) {
      fr(o, ry % 14 === 0 ? "#cf8250" : P.terra, 4, ry, w - 8, 5);
      fr(o, P.terraDk, 4, ry + 5, w - 8, 2);
    }
    fr(o, "rgba(45,138,94,0.42)", 18, 42, 20, 6);
    fr(o, P.br, 0, 22, w, 4); fr(o, P.brHi, 0, 22, w, 1);
    fr(o, P.ivorySh, 0, rBot - 2, w, 4); fr(o, P.ivoryHi, 2, rBot - 1, w - 4, 2);
    fr(o, P.br, 0, rBot + 2, w, 3); fr(o, P.brHi, 0, rBot + 2, w, 1);

    // Beffroi central ouvert abritant la cloche solaire dorée
    fr(o, P.ivorySh, cx - 26, 12, 52, 48);
    fr(o, P.ivoryHi, cx - 24, 14, 48, 44);
    fr(o, P.brLt, cx - 28, 10, 56, 4);
    fr(o, P.watDeep, cx - 16, 22, 32, 34);
    // Cloche solaire suspendue
    fr(o, P.brDk, cx - 2, 16, 4, 10);
    o.save();
    o.fillStyle = P.brDk; o.beginPath(); o.arc(cx, 32, 10, Math.PI, 0);
    o.lineTo(cx + 12, 48); o.lineTo(cx - 12, 48); o.closePath(); o.fill();
    o.fillStyle = P.brLt; o.beginPath(); o.arc(cx, 32, 8.5, Math.PI, 0);
    o.lineTo(cx + 10, 46); o.lineTo(cx - 10, 46); o.closePath(); o.fill();
    fr(o, P.brHi, cx - 5, 30, 3, 14);
    el(o, P.brHi, cx, 49, 3.2, 2.6);
    o.restore();
    // Astrolabe en crête du beffroi
    fr(o, P.brLt, cx - 2, 2, 4, 9);
    el(o, P.brDk, cx, 2, 4.5, 4.5);
    el(o, P.brHi, cx, 2, 2.5, 2.5);

    // Frise géométrique, pilastres & lancettes turquoise
    fr(o, P.ivoryDk, 0, rBot + 5, w, 7);
    for (let gx = 8; gx < w - 8; gx += 14) {
      fr(o, P.terra, gx, rBot + 6, 9, 4);
      fr(o, P.brHi, gx + 3, rBot + 7, 3, 2);
    }
    [4, 44, w - 54, w - 14].forEach(px => drawIvoryPilaster(o, px, fTop - 2, 10, h - fTop));
    drawJadeWindow(o, 20, fTop + 10, 14, 30, false);
    drawJadeWindow(o, w - 34, fTop + 10, 14, 30, false);
    // Grande rosace-horloge & niche arquée centrale
    el(o, P.ivorySh, cx, fTop + 14, 13, 13);
    el(o, P.brLt, cx, fTop + 14, 11, 11);
    el(o, P.watDeep, cx, fTop + 14, 8.5, 8.5);
    el(o, P.watLt, cx, fTop + 14, 5.5, 5.5);
    fr(o, P.brDk, cx - 1, fTop + 6, 2, 16);
    fr(o, P.brDk, cx - 8, fTop + 13, 16, 2);
    el(o, P.brHi, cx, fTop + 14, 2.4, 2.4);
    fr(o, P.ivorySh, cx - 16, fTop + 31, 32, h - fTop - 31);
    fr(o, P.brLt, cx - 14, fTop + 33, 28, 2);
    fr(o, "#5c3b28", cx - 12, fTop + 35, 24, h - fTop - 35);
    fr(o, P.ivorySh, 0, h - 3, w, 3);
    _bellPavCache = { sig, canvas: cv };
    return cv;
  }

  /* === 9. PILIERS D'ARCHES-PERGOLAS & MURS SPÉCIAUX === */
  function findArchPier(s, r, c) {
    const arches = s && s.landmarks && s.landmarks.cloisterArches;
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
        const p = osc(t, 2.2, pr.side === "L" ? 0 : 1.5);
        el(ctx, P.brDk, sx + 16, sy + 11, 7, 7);
        el(ctx, P.brLt, sx + 16, sy + 11, 5.2, 5.2);
        el(ctx, `rgba(74,184,125,${(0.72 + 0.26 * p).toFixed(2)})`, sx + 16, sy + 11, 3.0, 3.0);
      }
    }
    return true;
  }

  function drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) {
    const lm = s && s.landmarks;
    if (!lm) return false;
    if (lm.jadePavilion && inBox(lm.jadePavilion, c, r, 0)) {
      const b = lm.jadePavilion, cv = getJadePavilionCanvas(b);
      if (cv) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(cv, (c - b.x0) * T, (r - b.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
      } else { fr(ctx, P.ivory, sx, sy, T, T); fr(ctx, P.brLt, sx, sy, T, 2); }
      if (r === b.y1 - 1 && (c === b.x0 || c === b.x1)) {
        drawBannerCloth(ctx, sx + 10, sy + 4, 12, 20, t, c * 0.7, P.em, P.brLt, P.brHi);
      }
      return true;
    }
    if (lm.bellPavilion && inBox(lm.bellPavilion, c, r, 0)) {
      const b = lm.bellPavilion, cv = getBellPavilionCanvas(b);
      if (cv) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(cv, (c - b.x0) * T, (r - b.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
      } else { fr(ctx, P.ivory, sx, sy, T, T); fr(ctx, P.brLt, sx, sy, T, 2); }
      if (r === b.y1 - 1 && (c === b.x0 || c === b.x1)) {
        drawBannerCloth(ctx, sx + 10, sy + 4, 12, 20, t, c * 0.9, P.terra, P.brLt, P.brHi);
      }
      return true;
    }
    const pr = findArchPier(s, r, c);
    if (pr) return drawArchPierTile(ctx, sx, sy, r, c, pr, t);
    if (WE.RUINES_COUR && WE.RUINES_COUR.drawSolarCryptArchWall && WE.RUINES_COUR.drawSolarCryptArchWall(ctx, sx, sy, r, c, t, s)) return true;
    void nW; void sW; void wW; void eW; void th;
    return false;
  }

  /* === 10. RELIEF : PASSAGES CRYPTES, PONT & ESCALIER === */
  function drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, ex) {
    const s = rc && rc.session, t = (rc && rc.t) || 0;
    if (tile === T_PASSAGE) {
      if (WE.RUINES_COUR && WE.RUINES_COUR.drawSolarCryptPassage && WE.RUINES_COUR.drawSolarCryptPassage(ctx, sx, sy, r, c, t, s)) return true;
      const psg = ex && ex.psgInfo;
      if (psg && psg.kind === "bridge") {
        const p = osc(t, 2.8, r * 0.5 + c * 0.6);
        drawGlow(ctx, sx + 16, sy + 16, 18, "66,198,217", 0.11 + 0.06 * p);
      } else if (psg && psg.kind === "stair_up") {
        const p = osc(t, 2.5, r * 0.5 + c * 0.6);
        drawGlow(ctx, sx + 16, sy + 16, 18, "74,184,125", 0.12 + 0.06 * p);
      }
    }
    void th;
    return false; // Laisse biome_ruines_solar.js dessiner herbe interactive, fontaines et chevrons dorés
  }

  /* === 11. ARCHES-PERGOLAS ÉMERAUDE SURPLOMBANTES === */
  function drawCloisterArch(ctx, ar, camX, camY, t, viewW) {
    const x0 = ar.x0 * T - camX, x1 = (ar.x1 + 1) * T - camX, pw = x1 - x0;
    const ay = (ar.y0 - 1) * T - camY + 6, ah = 38, cx = (x0 + x1) * 0.5;
    if (x1 < -40 || x0 > (viewW || 448) + 40) return;
    // Ombre portée douce sous l'arche
    fr(ctx, "rgba(62,56,38,0.22)", x0 + 62, ay + ah + 14, pw - 124, 12);
    // Treille pergola émeraude & laiton en crête
    fr(ctx, P.brDk, x0 - 4, ay - 6, pw + 8, 9);
    fr(ctx, P.emDk, x0, ay - 4, pw, 7);
    for (let x = x0 + 8; x < x1 - 8; x += 14) {
      fr(ctx, P.emLt, x, ay - 5, 8, 6);
      fr(ctx, P.brLt, x + 10, ay - 6, 2, 9);
      if ((x | 0) % 28 < 14) el(ctx, P.emHi, x + 4, ay - 3, 2.8, 2.0);
    }
    // Architrave en calcaire ivoire
    fr(ctx, P.ivorySh, x0 - 4, ay + 2, pw + 8, ah);
    fr(ctx, P.ivory, x0, ay + 4, pw, ah - 4);
    fr(ctx, P.ivoryHi, x0, ay + 4, pw, 5);
    // Frise terre cuite, émeraude & laiton
    fr(ctx, P.terra, x0 + 4, ay + 12, pw - 8, 8);
    for (let x = x0 + 10; x < x1 - 12; x += 18) {
      fr(ctx, P.emLt, x, ay + 14, 10, 4);
      fr(ctx, P.brHi, x + 3, ay + 15, 4, 2);
    }
    fr(ctx, P.br, x0 - 2, ay + 22, pw + 4, 4);
    fr(ctx, P.brHi, x0, ay + 22, pw, 1);
    fr(ctx, P.ivoryDk, x0, ay + 26, pw, 12);
    for (let x = x0 + 6; x < x1 - 8; x += 10) fr(ctx, P.ivoryHi, x, ay + 29, 5, 5);
    // Médaillon central de Lotus de Jade & Or
    const p = osc(t, 2.1, ar.style === "north" ? 1.1 : 0);
    el(ctx, P.ivorySh, cx, ay + 13, 18, 18);
    el(ctx, P.brDk, cx, ay + 13, 15.5, 15.5);
    el(ctx, P.brLt, cx, ay + 13, 12.5, 12.5);
    el(ctx, `rgba(74,184,125,${(0.75 + 0.25 * p).toFixed(2)})`, cx, ay + 13, 8 + p, 8 + p);
    el(ctx, "#fff6d6", cx, ay + 13, 3.6, 3.6);
    drawGlow(ctx, cx, ay + 13, 40 + p * 6, "74,184,125", 0.16 + 0.06 * p);
    // Guirlandes de lierre émeraude & fleurs blanches pendantes
    [x0 + 16, x0 + 48, x1 - 58, x1 - 26].forEach((vx, i) => {
      const vh = 13 + (i % 2) * 8;
      fr(ctx, P.emDk, vx, ay + ah - 1, 9, vh);
      fr(ctx, P.emLt, vx + 2, ay + ah + 1, 5, vh - 4);
      el(ctx, "#fff4cf", vx + 4.5, ay + ah + vh - 2, 2.6, 2.2);
    });
  }

  /* === 12. AMBIANCE : ARCHES, HALOS & FEUILLES ÉMERAUDE DÉRIVANTES === */
  function drawAtmosphere(rc, th) {
    if (!rc || !rc.ctx) return;
    const ctx = rc.ctx, s = rc.session, lm = s && s.landmarks;
    const w = rc.viewW || rc.VIEW_W || 448, h = rc.viewH || rc.VIEW_H || 352;
    const cx = rc.camX || 0, cy = rc.camY || 0, t = rc.t || 0;
    const p = osc(t, 2.1, 0.4);
    if (lm && lm.cloisterArches) {
      for (let i = 0; i < lm.cloisterArches.length; i++) {
        drawCloisterArch(ctx, lm.cloisterArches[i], cx, cy, t, w);
      }
    }
    if (lm && lm.jadePavilion) {
      const b = lm.jadePavilion;
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y0 + 1.2) * T - cy, 80 + p * 7, "74,184,125", 0.14 + 0.05 * p);
    }
    if (lm && lm.bellPavilion) {
      const b = lm.bellPavilion;
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y0 + 1.2) * T - cy, 78 + p * 7, P.sunRgb, 0.14 + 0.05 * p);
    }
    if (lm && lm.jadeSanctuary) {
      drawGlow(ctx, (lm.jadeSanctuary.x + 0.5) * T - cx, (lm.jadeSanctuary.y + 0.5) * T - cy, 84 + p * 8, "74,184,125", 0.11 + 0.05 * p);
    }
    if (lm && lm.lotusBasins) {
      for (let i = 0; i < lm.lotusBasins.length; i++) {
        const lb = lm.lotusBasins[i];
        drawGlow(ctx, (lb.x + 0.5) * T - cx, (lb.y + 0.5) * T - cy, 42 + p * 4, "168,240,247", 0.10 + 0.04 * p);
      }
    }
    if (lm && lm.cryptEntries) {
      for (let i = 0; i < lm.cryptEntries.length; i++) {
        const ce = lm.cryptEntries[i];
        drawGlow(ctx, (ce.x + 0.5) * T - cx, (ce.y + 0.5) * T - cy, 52 + p * 5, "66,198,217", 0.11 + 0.04 * p);
      }
    }
    // Pétales crème & feuilles de jade dérivant doucement
    for (let i = 0; i < 14; i++) {
      const sd = (i * 2246822519) >>> 0, tw = osc(t, 1.7 + (i % 3) * 0.4, sd & 31);
      if (tw < 0.25) continue;
      const x = (((sd % w) + t * (7 + (i % 4) * 2) + Math.sin(t * 1.4 + i) * 6 - cx * 0.30) % w + w) % w;
      const y = ((((sd >>> 10) % h) + t * (5 + (i % 2) * 2) - cy * 0.30) % h + h) % h;
      ctx.fillStyle = (i % 3 === 0)
        ? `rgba(255,244,207,${Math.min(0.72, (tw - 0.2) * 0.85).toFixed(2)})`
        : `rgba(140,227,168,${Math.min(0.68, (tw - 0.2) * 0.82).toFixed(2)})`;
      ctx.fillRect(Math.round(x), Math.round(y), 3, 2);
    }
    void th;
  }

  RS.registerZone("ruines_cloitre", { drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere });

  WE.RUINES_CLOITRE = {
    VERSION: "V8.0-v80e",
    drawLotusBasinsInTile, drawPoolSpoutsInTile, drawJadeSanctuaryInTile,
    drawCloisterMedallionInTile, drawJadeUrn,
    getJadePavilionCanvas, getBellPavilionCanvas, drawCloisterArch,
    drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere
  };
})();
