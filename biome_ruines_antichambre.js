/* BIOME 7 — RUINES OUBLIÉES : Z8 ANTICHAMBRE DU SOUVERAIN (v80j — Grand Arc 10/11 Cité Solaire)
   2 Tours Souveraines du Portail à coupoles turquoise/or, 2 Chapelles-Reliquaires latérales,
   Grand Portail du Souverain à couronne solaire tournante, Arche d'Honneur de la Nef,
   Sceau Solaire du Souverain (7×7), 4 Gardiens Souverains, 6 obélisques, 8 déversoirs turquoise. */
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

  /* === 1. UTILITAIRES LOCAUX : BANNIÈRE ROYALE, PILASTRE & LANCETTE SOLAIRE === */
  function drawRoyalBanner(ctx, x, y, w, h, t, ph, pri, trim, emb) {
    const w1 = Math.sin((t || 0) * 2.2 + (ph || 0)) * 1.4;
    const w2 = Math.sin((t || 0) * 2.2 + (ph || 0) + 1.1) * 2.3;
    fr(ctx, P.brDk, x - 1, y - 1, w + 2, 2);
    fr(ctx, trim || P.brLt, x - 2, y - 1, 2, 2);
    fr(ctx, trim || P.brLt, x + w, y - 1, 2, 2);
    ctx.save();
    ctx.fillStyle = pri || P.em;
    ctx.beginPath();
    ctx.moveTo(x, y + 1); ctx.lineTo(x + w, y + 1);
    ctx.lineTo(x + w + w1, y + h * 0.60); ctx.lineTo(x + w + w2, y + h);
    ctx.lineTo(x + w * 0.5 + w2 * 0.72, y + h - 4);
    ctx.lineTo(x + w2, y + h); ctx.lineTo(x + w1, y + h * 0.60);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = trim || P.brLt; ctx.lineWidth = 1.1; ctx.stroke();
    const cx = x + w * 0.5 + w1 * 0.45, cy = y + h * 0.40;
    ctx.fillStyle = emb || P.brHi;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 3.4); ctx.lineTo(cx + 2.8, cy);
    ctx.lineTo(cx, cy + 3.4); ctx.lineTo(cx - 2.8, cy);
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
    fr(o, P.br, x - 1, y + Math.floor(h * 0.50), w + 2, 2);
    fr(o, P.brLt, x - 1, y + h - 5, w + 2, 2);
    fr(o, P.ivorySh, x - 2, y + h - 3, w + 4, 3);
  }

  function drawSolarLancet(o, x, y, w, h, goldTone) {
    fr(o, P.ivorySh, x - 2, y + 1, w + 4, h + 1);
    fr(o, P.ivoryHi, x - 1, y, w + 2, h);
    fr(o, P.brLt, x - 2, y + h, w + 4, 2);
    o.save();
    o.fillStyle = P.brDk;
    o.beginPath();
    o.arc(x + w * 0.5, y + w * 0.5, w * 0.5 + 1, Math.PI, 0);
    o.lineTo(x + w + 1, y + h); o.lineTo(x - 1, y + h); o.closePath(); o.fill();
    const g = o.createLinearGradient(x, y, x, y + h);
    if (goldTone) {
      g.addColorStop(0, "#fffbe0"); g.addColorStop(0.45, P.brHi); g.addColorStop(1, P.br);
    } else {
      g.addColorStop(0, P.watHi); g.addColorStop(0.48, P.watLt); g.addColorStop(1, P.watDeep);
    }
    o.fillStyle = g;
    o.beginPath();
    o.arc(x + w * 0.5, y + w * 0.5, Math.max(1, w * 0.5 - 1), Math.PI, 0);
    o.lineTo(x + w - 1, y + h - 1); o.lineTo(x + 1, y + h - 1); o.closePath(); o.fill();
    const mx = Math.round(x + w * 0.5);
    fr(o, P.brDk, mx - 1, y + 3, 2, Math.max(6, h - 5));
    fr(o, P.brDk, x + 2, y + Math.floor(h * 0.44), Math.max(4, w - 4), 2);
    fr(o, "rgba(255,254,242,0.55)", x + 3, y + 5, 2, Math.max(4, h - 10));
    o.restore();
  }

  /* === 2. DÉVERSOIRS TURQUOISE DES DOUVES SACRÉES === */
  function drawMoatSpoutsInTile(ctx, sx, sy, r, c, t, spouts) {
    if (!spouts || !spouts.length) return;
    for (let i = 0; i < spouts.length; i++) {
      const sp = spouts[i];
      if (sp.x !== c || sp.y !== r) continue;
      const p = osc(t, 3.2, i * 0.95);
      const flow = ((t || 0) * 32 + i * 7) % 16;
      fr(ctx, P.ivorySh, sx + 5, sy, 22, 9);
      fr(ctx, P.ivoryHi, sx + 6, sy, 20, 4);
      fr(ctx, P.brLt, sx + 9, sy + 1, 14, 6);
      fr(ctx, P.brDk, sx + 11, sy + 3, 10, 4);
      fr(ctx, P.wat, sx + 11, sy + 5, 10, 19);
      fr(ctx, "rgba(168,240,247,0.88)", sx + 13, sy + 5, 6, 19);
      fr(ctx, "rgba(255,255,255,0.92)", sx + 14, sy + 5 + flow * 0.85, 4, 5);
      el(ctx, `rgba(224,252,255,${(0.65 + 0.25 * p).toFixed(2)})`, sx + 16, sy + 24, 9 + p * 2, 4 + p);
      el(ctx, "#ffffff", sx + 16, sy + 23, 4.5, 2.2);
      ctx.strokeStyle = `rgba(168,240,247,${(0.32 + 0.24 * p).toFixed(2)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(sx + 16, sy + 24, 12 + p * 3.2, 5.4 + p * 1.2, 0, 0, 6.2832); ctx.stroke();
    }
  }

  /* === 3. SOL : DOUVES TURQUOISE SACRÉES & OMBRES SOUS PONTS === */
  function drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, th) {
    if (tile !== T_HAZARD) return false;
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    RS.drawSolarWater(ctx, sx, sy, r, c, t, nb, th, s);
    fr(ctx, "rgba(10,72,88,0.16)", sx, sy, T, T);
    const h = tileHash(r, c, 811);
    if ((r + c) % 2 === 0) {
      const drift = ((t || 0) * 14 + (h % 20)) % 32;
      const ly = sy + 6 + (h % 16);
      fr(ctx, "rgba(168,240,247,0.30)", sx + drift, ly, Math.min(10, T - drift), 1.5);
      if (h % 3 === 0) fr(ctx, "rgba(255,242,184,0.28)", sx + ((drift + 12) % 27), ly - 2, 4, 1);
    }
    if (s && getCell(s, r - 1, c) === T_BRIDGE) {
      fr(ctx, "rgba(8,38,52,0.44)", sx, sy, T, 8);
      fr(ctx, "rgba(15,109,130,0.24)", sx, sy + 8, T, 4);
    }
    if (s && getCell(s, r, c - 1) === T_BRIDGE) {
      fr(ctx, "rgba(8,38,52,0.36)", sx, sy, 6, T);
      fr(ctx, "rgba(15,109,130,0.18)", sx + 6, sy, 4, T);
    }
    if (s && getCell(s, r, c + 1) === T_BRIDGE) {
      fr(ctx, "rgba(8,38,52,0.24)", sx + T - 5, sy, 5, T);
    }
    if (lm && lm.moatSpouts) drawMoatSpoutsInTile(ctx, sx, sy, r, c, t, lm.moatSpouts);
    return true;
  }

  /* === 4. SCEAU SOLAIRE DU SOUVERAIN (7×7) === */
  function drawSovereignSealInTile(ctx, sx, sy, r, c, t, seal) {
    const rPx = (seal.r || 3.35) * T;
    if (Math.hypot(c - seal.x, r - seal.y) * T > rPx + T) return;
    const cx = sx + (seal.x - c) * T + 16, cy = sy + (seal.y - r) * T + 16;
    const p = osc(t, 1.8, 0.35);
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    // Grand disque calcaire ivoire & double cerclage bronze/laiton
    el(ctx, P.ivoryHi, cx, cy, rPx, rPx);
    ctx.strokeStyle = P.ivoryDk; ctx.lineWidth = 4.8;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 2, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brDk; ctx.lineWidth = 4.4;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 7.5, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 7.5, 0, 6.2832); ctx.stroke();
    // Anneau sacré turquoise pulsant
    ctx.strokeStyle = P.watDeep; ctx.lineWidth = 9.0;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.78, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = `rgba(66,198,217,${(0.60 + 0.28 * p).toFixed(2)})`; ctx.lineWidth = 5.0;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.78, 0, 6.2832); ctx.stroke();
    // Étoile solaire à 16 pointes alternées or / laiton / bronze
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * 6.2832, maj = (i % 4 === 0), mid = (i % 2 === 0);
      ctx.fillStyle = maj ? P.brHi : (mid ? P.brLt : P.br);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * rPx * (maj ? 0.93 : (mid ? 0.76 : 0.62)), cy + Math.sin(a) * rPx * (maj ? 0.93 : (mid ? 0.76 : 0.62)));
      ctx.lineTo(cx + Math.cos(a + 0.14) * rPx * 0.28, cy + Math.sin(a + 0.14) * rPx * 0.28);
      ctx.lineTo(cx + Math.cos(a - 0.14) * rPx * 0.28, cy + Math.sin(a - 0.14) * rPx * 0.28);
      ctx.closePath(); ctx.fill();
    }
    // Bague externe d'astrolabe (rotation horaire) + cabochons turquoise/émeraude
    ctx.save(); ctx.translate(cx, cy); ctx.rotate((t || 0) * 0.18);
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 2.2;
    ctx.setLineDash([8, 5]);
    ctx.beginPath(); ctx.arc(0, 0, rPx * 0.56, 0, 6.2832); ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.2832, px = Math.cos(a) * rPx * 0.56, py = Math.sin(a) * rPx * 0.56;
      el(ctx, P.brDk, px, py, 3.8, 3.8);
      el(ctx, (i & 1) ? P.emLt : P.watHi, px, py, 2.0, 2.0);
    }
    ctx.restore();
    // Bague interne contra-rotative (rotation anti-horaire) + cabochons or
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-(t || 0) * 0.26);
    ctx.strokeStyle = P.brHi; ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.arc(0, 0, rPx * 0.40, 0, 6.2832); ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 6.2832;
      el(ctx, P.brDk, Math.cos(a) * rPx * 0.40, Math.sin(a) * rPx * 0.40, 2.6, 2.6);
      el(ctx, P.brHi, Math.cos(a) * rPx * 0.40, Math.sin(a) * rPx * 0.40, 1.3, 1.3);
    }
    ctx.restore();
    // Médaillon central de la Couronne du Souverain (émeraude & or)
    el(ctx, P.ivory, cx, cy, rPx * 0.30, rPx * 0.30);
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.30, 0, 6.2832); ctx.stroke();
    el(ctx, P.emDk, cx, cy, rPx * 0.21, rPx * 0.21);
    el(ctx, P.em, cx, cy, rPx * 0.17, rPx * 0.17);
    // Couronne solaire dorée stylisée à 3 fleurons
    ctx.fillStyle = P.brHi;
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy + 5); ctx.lineTo(cx - 9, cy - 3);
    ctx.lineTo(cx - 4, cy + 1); ctx.lineTo(cx, cy - 7);
    ctx.lineTo(cx + 4, cy + 1); ctx.lineTo(cx + 9, cy - 3);
    ctx.lineTo(cx + 8, cy + 5); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = P.brDk; ctx.lineWidth = 1.0; ctx.stroke();
    el(ctx, `rgba(255,248,200,${(0.76 + 0.24 * p).toFixed(2)})`, cx, cy - 1, 2.4, 2.4);
    drawGlow(ctx, cx, cy, rPx * 0.56, P.sunRgb, 0.16 + 0.06 * p);
    drawGlow(ctx, cx, cy, rPx * 0.38, "66,198,217", 0.12 + 0.05 * p);
    ctx.restore();
  }

  /* === 5. GARDIENS SOUVERAINS & OBÉLISQUES SOLAIRES === */
  function drawSovereignGuard(ctx, sx, sy, r, c, t, side) {
    const p = osc(t, 2.4, c * 0.7 + r * 0.5);
    const flip = side === "R" ? -1 : 1;
    const cx = sx + 16;
    drawShadow(ctx, cx, sy + 28, 14, 6.2, 0.32);
    // Socle impérial à double degré (calcaire ivoire & laiton)
    fr(ctx, P.ivorySh, sx + 3, sy + 23, 26, 6);
    fr(ctx, P.ivoryDk, sx + 5, sy + 18, 22, 6);
    fr(ctx, P.ivoryHi, sx + 4, sy + 17, 24, 2);
    fr(ctx, P.brLt, sx + 6, sy + 19, 20, 2);
    // Hallebarde solaire dorée (flanc extérieur)
    const hx = cx + flip * 10;
    fr(ctx, P.brDk, hx - 1, sy - 16, 3, 35);
    fr(ctx, P.brLt, hx - 1, sy - 15, 1.5, 33);
    ctx.save();
    ctx.fillStyle = P.brHi;
    ctx.beginPath();
    ctx.moveTo(hx, sy - 21); ctx.lineTo(hx + flip * 4.5, sy - 12);
    ctx.lineTo(hx, sy - 7); ctx.lineTo(hx - flip * 2.5, sy - 12);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = P.brDk; ctx.lineWidth = 1; ctx.stroke();
    ctx.restore();
    // Armure haute : jambières, cape émeraude, plastron & épaulières laiton
    const oy = -15;
    fr(ctx, P.emDk, sx + 9, sy + 9 + oy, 14, 22);
    fr(ctx, P.ivory, sx + 10, sy + 18 + oy, 5, 14);
    fr(ctx, P.ivory, sx + 17, sy + 18 + oy, 5, 14);
    fr(ctx, P.ivoryDk, sx + 9, sy + 5 + oy, 14, 15);
    fr(ctx, P.br, sx + 5, sy + 3 + oy, 6, 9);
    fr(ctx, P.br, sx + 21, sy + 3 + oy, 6, 9);
    fr(ctx, P.brLt, sx + 6, sy + 4 + oy, 4, 3);
    fr(ctx, P.brLt, sx + 22, sy + 4 + oy, 4, 3);
    fr(ctx, P.brLt, sx + 10, sy + 6 + oy, 12, 9);
    // Heaume à crête solaire & visière turquoise brillante
    fr(ctx, P.ivoryHi, sx + 10, sy - 6 + oy, 12, 10);
    fr(ctx, P.brLt, sx + 9, sy - 8 + oy, 14, 3);
    ctx.save();
    ctx.fillStyle = P.brHi;
    ctx.beginPath();
    ctx.moveTo(cx, sy - 15 + oy); ctx.lineTo(cx + 3.5, sy - 8 + oy); ctx.lineTo(cx - 3.5, sy - 8 + oy);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    fr(ctx, `rgba(66,198,217,${(0.75 + 0.25 * p).toFixed(2)})`, sx + 12, sy - 2 + oy, 8, 2.5);
    // Cœur turquoise sur le plastron + bouclier solaire (flanc intérieur)
    el(ctx, `rgba(66,198,217,${(0.72 + 0.28 * p).toFixed(2)})`, cx, sy + 10 + oy, 2.6, 2.6);
    const shx = cx - flip * 8;
    el(ctx, P.brDk, shx, sy + 12 + oy, 6.2, 8.2);
    el(ctx, P.ivoryHi, shx, sy + 12 + oy, 4.6, 6.6);
    el(ctx, P.brHi, shx, sy + 12 + oy, 2.4, 3.0);
    drawGlow(ctx, cx, sy + 8 + oy, 20 + p * 4, "66,198,217", 0.14 + 0.08 * p);
    drawGlow(ctx, hx, sy - 14, 14 + p * 3, P.sunRgb, 0.14 + 0.06 * p);
  }

  function drawSovereignObelisk(ctx, sx, sy, r, c, t) {
    const p = osc(t, 2.7, c * 0.7 + r * 0.5);
    const fl = Math.sin((t || 0) * 3.0 + c + r) * 1.4;
    drawShadow(ctx, sx + 16, sy + 28, 11, 4.8, 0.30);
    fr(ctx, P.ivorySh, sx + 6, sy + 23, 20, 6);
    fr(ctx, P.ivoryDk, sx + 8, sy + 18, 16, 6);
    fr(ctx, P.ivoryHi, sx + 7, sy + 17, 18, 2);
    fr(ctx, P.br, sx + 9, sy + 15, 14, 3);
    ctx.save();
    ctx.fillStyle = P.ivorySh;
    ctx.beginPath();
    ctx.moveTo(sx + 10, sy + 16); ctx.lineTo(sx + 22, sy + 16);
    ctx.lineTo(sx + 19, sy - 6); ctx.lineTo(sx + 13, sy - 6);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.ivory;
    ctx.beginPath();
    ctx.moveTo(sx + 11, sy + 15); ctx.lineTo(sx + 21, sy + 15);
    ctx.lineTo(sx + 18, sy - 5); ctx.lineTo(sx + 14, sy - 5);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#fbf6e6";
    ctx.beginPath();
    ctx.moveTo(sx + 11, sy + 15); ctx.lineTo(sx + 15, sy + 15);
    ctx.lineTo(sx + 15.5, sy - 5); ctx.lineTo(sx + 14, sy - 5);
    ctx.closePath(); ctx.fill();
    fr(ctx, P.brLt, sx + 12, sy + 8, 8, 2);
    fr(ctx, P.brLt, sx + 13, sy + 1, 6, 2);
    el(ctx, `rgba(66,198,217,${(0.75 + 0.25 * p).toFixed(2)})`, sx + 16, sy + 5, 2.0, 2.4);
    el(ctx, `rgba(66,198,217,${(0.65 + 0.25 * p).toFixed(2)})`, sx + 16, sy + 12, 2.2, 2.0);
    ctx.fillStyle = P.brDk;
    ctx.beginPath(); ctx.moveTo(sx + 12, sy - 5); ctx.lineTo(sx + 20, sy - 5); ctx.lineTo(sx + 16, sy - 14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.brLt;
    ctx.beginPath(); ctx.moveTo(sx + 13, sy - 6); ctx.lineTo(sx + 19, sy - 6); ctx.lineTo(sx + 16, sy - 13); ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.brHi;
    ctx.beginPath(); ctx.moveTo(sx + 13, sy - 6); ctx.lineTo(sx + 16, sy - 6); ctx.lineTo(sx + 16, sy - 13); ctx.closePath(); ctx.fill();
    ctx.restore();
    el(ctx, `rgba(255,232,148,${(0.72 + 0.28 * p).toFixed(2)})`, sx + 16, sy - 16 + fl, 2.8 + p * 0.6, 2.8 + p * 0.6);
    el(ctx, "#fffbe6", sx + 16, sy - 16 + fl, 1.3, 1.3);
    drawGlow(ctx, sx + 16, sy - 14, 24 + p * 5, P.sunRgb, 0.20 + 0.08 * p);
  }

  function drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th) {
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    if (lm) {
      if (lm.sovereignSeal && isPathTile(tile)) drawSovereignSealInTile(ctx, sx, sy, r, c, t, lm.sovereignSeal);
      if (lm.sovereignGuards) {
        for (let i = 0; i < lm.sovereignGuards.length; i++) {
          const gd = lm.sovereignGuards[i];
          if (gd && gd.x === c && gd.y === r) drawSovereignGuard(ctx, sx, sy, r, c, t, gd.side);
        }
      }
      if (lm.sovereignObelisks) {
        for (let i = 0; i < lm.sovereignObelisks.length; i++) {
          const ob = lm.sovereignObelisks[i];
          if (ob && ob.x === c && ob.y === r) drawSovereignObelisk(ctx, sx, sy, r, c, t);
        }
      }
    }
    void th;
    return false;
  }

  /* === 6. TOURS SOUVERAINES DU PORTAIL (OFFSCREEN 128×128) === */
  const _towerCache = Object.create(null);
  function getSovereignTowerCanvas(b, side) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const rdy = ready("r7.w_wall_f0") ? 1 : 0;
    const sig = `st_${side}_${b.x0},${b.y0},${b.x1},${b.y1},${rdy}`;
    if (_towerCache[side] && _towerCache[side].sig === sig) return _towerCache[side].canvas;

    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5), rBot = 52, fTop = 62;
    const isWest = side === "west";

    fr(o, P.ivoryMid, 0, rBot, w, h - rBot);
    for (let ty = rBot; ty < h; ty += 32) {
      for (let tx = 0; tx < w; tx += 32) {
        const ki = ((tx / 32 | 0) + (ty / 32 | 0)) % 3;
        if (!spr(o, "r7.w_wall_f" + ki, tx, ty, 32, 32)) fr(o, ki & 1 ? P.ivory : P.ivoryHi, tx, ty, 32, 32);
      }
    }
    fr(o, "rgba(255,246,222,0.42)", 0, rBot, w, h - rBot);
    for (let ry = rBot + 10; ry < h; ry += 10) fr(o, "rgba(159,143,116,0.34)", 0, ry, w, 1);

    // Terrasse terre cuite & merlons crénelés coiffés de laiton
    fr(o, P.ivoryDk, 0, 14, w, rBot - 12);
    fr(o, P.terraDk, 2, 18, w - 4, rBot - 18);
    fr(o, P.terra, 4, 20, w - 8, rBot - 22);
    for (let ry = 23; ry < rBot - 4; ry += 7) {
      fr(o, ry % 14 === 0 ? "#cf8250" : P.terra, 4, ry, w - 8, 5);
      fr(o, P.terraDk, 4, ry + 5, w - 8, 2);
    }
    fr(o, "rgba(45,138,94,0.40)", 10, 30, 18, 5);
    fr(o, "rgba(45,138,94,0.38)", w - 28, 34, 16, 5);

    for (let mx = 2; mx < w - 6; mx += 16) {
      fr(o, P.ivorySh, mx, 6, 12, 12);
      fr(o, P.ivoryHi, mx + 1, 7, 10, 8);
      fr(o, P.brLt, mx, 6, 12, 2);
    }
    fr(o, P.br, 0, 17, w, 3); fr(o, P.brHi, 0, 17, w, 1);
    fr(o, P.ivorySh, 0, rBot - 2, w, 4); fr(o, P.ivoryHi, 2, rBot - 1, w - 4, 2);
    fr(o, P.br, 0, rBot + 2, w, 3); fr(o, P.brHi, 0, rBot + 2, w, 1);

    // Coupole côtelée turquoise/or & flèche solaire
    const dW = 74, dH = 38, dB = 47;
    o.save();
    o.fillStyle = P.brDk; o.beginPath(); o.ellipse(cx, dB, dW * 0.5 + 3, dH + 2, 0, Math.PI, 0); o.fill();
    const dg = o.createRadialGradient(cx - 10, dB - 20, 4, cx, dB - 6, 46);
    if (isWest) {
      dg.addColorStop(0, "#fff2c2"); dg.addColorStop(0.28, P.emHi); dg.addColorStop(0.68, P.wat); dg.addColorStop(1, P.watDeep);
    } else {
      dg.addColorStop(0, "#fff8d4"); dg.addColorStop(0.28, P.watHi); dg.addColorStop(0.68, P.wat); dg.addColorStop(1, P.watDeep);
    }
    o.fillStyle = dg; o.beginPath(); o.ellipse(cx, dB, dW * 0.5, dH, 0, Math.PI, 0); o.fill();
    [-0.76, -0.40, 0, 0.40, 0.76].forEach(f => {
      o.strokeStyle = f === 0 ? P.brHi : P.brLt;
      o.lineWidth = f === 0 ? 2.6 : 1.6;
      o.beginPath(); o.moveTo(cx, dB - dH);
      o.quadraticCurveTo(cx + f * dW * 0.56, dB - dH * 0.50, cx + f * dW * 0.46, dB);
      o.stroke();
    });
    fr(o, P.ivory, cx - dW * 0.5 - 3, dB - 2, dW + 6, 8);
    fr(o, P.br, cx - dW * 0.5 - 4, dB - 3, dW + 8, 2);
    fr(o, P.brLt, cx - dW * 0.5 - 4, dB + 5, dW + 8, 2);
    fr(o, P.brLt, cx - 2, dB - dH - 9, 4, 9);
    el(o, P.brDk, cx, dB - dH - 8, 5.4, 5.4);
    el(o, P.brHi, cx, dB - dH - 8, 3.2, 3.2);
    o.restore();

    // Frise impériale, 4 pilastres cannelés & 2 lancettes turquoise/or
    fr(o, P.ivoryDk, 0, rBot + 5, w, 6);
    for (let gx = 6; gx < w - 8; gx += 14) {
      fr(o, isWest ? P.em : P.terra, gx, rBot + 6, 8, 4);
      fr(o, P.brHi, gx + 2, rBot + 7, 4, 2);
    }
    [4, 34, w - 44, w - 14].forEach(px => drawIvoryPilaster(o, px, fTop - 2, 10, h - fTop));
    drawSolarLancet(o, 18, fTop + 10, 12, 26, !isWest);
    drawSolarLancet(o, w - 30, fTop + 10, 12, 26, isWest);

    // Niche centrale en bronze avec bouclier solaire doré
    const dx = cx - 14, dw = 28, dy = fTop + 18;
    o.save();
    o.fillStyle = P.ivorySh; o.beginPath(); o.arc(cx, dy + 10, dw * 0.5 + 3, Math.PI, 0);
    o.lineTo(dx + dw + 3, h); o.lineTo(dx - 3, h); o.closePath(); o.fill();
    o.fillStyle = P.brLt; o.beginPath(); o.arc(cx, dy + 10, dw * 0.5 + 1, Math.PI, 0);
    o.lineTo(dx + dw + 1, h); o.lineTo(dx - 1, h); o.closePath(); o.fill();
    o.fillStyle = "#3f2e22"; o.beginPath(); o.arc(cx, dy + 10, dw * 0.5 - 2, Math.PI, 0);
    o.lineTo(dx + dw - 2, h); o.lineTo(dx + 2, h); o.closePath(); o.fill();
    fr(o, P.br, cx - 1, dy + 2, 2, h - dy - 2);
    fr(o, P.brLt, dx + 4, dy + 19, dw - 8, 2);
    fr(o, P.brLt, dx + 4, dy + 30, dw - 8, 2);
    // Bouclier solaire central
    el(o, P.brDk, cx, dy - 1, 7.2, 7.2);
    el(o, P.brLt, cx, dy - 1, 5.2, 5.2);
    el(o, P.brHi, cx, dy - 1, 2.8, 2.8);
    o.restore();

    [[12, rBot + 6, 7, 18], [w - 19, rBot + 6, 7, 21]].forEach(([vx, vy, vw, vh]) => {
      fr(o, P.emDk, vx, vy, vw, vh); fr(o, P.emLt, vx + 2, vy + 2, vw - 4, vh - 5);
    });
    fr(o, P.ivorySh, 0, h - 3, w, 3);
    _towerCache[side] = { sig, canvas: cv };
    return cv;
  }

  /* === 7. CHAPELLES-RELIQUAIRES LATÉRALES (OFFSCREEN 128×96) === */
  const _relCache = Object.create(null);
  function getReliquaryCanvas(b, side) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const rdy = ready("r7.w_wall_f0") ? 1 : 0;
    const sig = `rel_${side}_${b.x0},${b.y0},${b.x1},${b.y1},${rdy}`;
    if (_relCache[side] && _relCache[side].sig === sig) return _relCache[side].canvas;

    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5), rBot = 40, isWest = side === "west";

    // Corps maçonnerie calcaire ivoire surgissant du bassin
    fr(o, P.ivoryMid, 0, rBot, w, h - rBot);
    for (let ty = rBot; ty < h; ty += 32) {
      for (let tx = 0; tx < w; tx += 32) {
        const ki = ((tx / 32 | 0) + (ty / 32 | 0)) % 3;
        if (!spr(o, "r7.w_wall_f" + ki, tx, ty, 32, 32)) fr(o, ki & 1 ? P.ivory : P.ivoryHi, tx, ty, 32, 32);
      }
    }
    fr(o, "rgba(255,246,222,0.40)", 0, rBot, w, h - rBot);
    for (let ry = rBot + 9; ry < h; ry += 9) fr(o, "rgba(159,143,116,0.32)", 0, ry, w, 1);

    // Toit à deux pans en tuiles terre cuite & faîtage laiton
    o.save();
    o.fillStyle = P.ivorySh;
    o.beginPath(); o.moveTo(4, rBot + 2); o.lineTo(w * 0.5, 10); o.lineTo(w - 4, rBot + 2); o.closePath(); o.fill();
    o.fillStyle = P.terraDk;
    o.beginPath(); o.moveTo(7, rBot); o.lineTo(w * 0.5, 13); o.lineTo(w - 7, rBot); o.closePath(); o.fill();
    o.fillStyle = P.terra;
    o.beginPath(); o.moveTo(10, rBot - 1); o.lineTo(w * 0.5, 16); o.lineTo(w - 10, rBot - 1); o.closePath(); o.fill();
    for (let ry = 20; ry < rBot - 2; ry += 6) {
      const f = (ry - 14) / (rBot - 14);
      const rx0 = cx - f * (w * 0.44), rw = f * (w * 0.88);
      fr(o, ry % 12 === 0 ? "#d28452" : P.terra, rx0, ry, rw, 3);
      fr(o, P.terraDk, rx0, ry + 3, rw, 2);
    }
    o.strokeStyle = P.brLt; o.lineWidth = 2.6;
    o.beginPath(); o.moveTo(4, rBot + 1); o.lineTo(cx, 11); o.lineTo(w - 4, rBot + 1); o.stroke();
    o.restore();

    // Lanterneau central turquoise / or
    fr(o, P.ivorySh, cx - 12, 5, 24, 15);
    fr(o, P.ivoryHi, cx - 10, 6, 20, 12);
    fr(o, isWest ? P.watLt : P.brHi, cx - 6, 9, 12, 7);
    fr(o, P.brDk, cx - 13, 3, 26, 4);
    fr(o, P.brLt, cx - 11, 2, 22, 2);
    el(o, P.brHi, cx, 2, 3.2, 3.2);

    // Corniche & frise de la façade
    fr(o, P.ivorySh, 0, rBot, w, 4);
    fr(o, P.ivoryHi, 2, rBot + 1, w - 4, 2);
    fr(o, P.br, 0, rBot + 4, w, 3); fr(o, P.brHi, 0, rBot + 4, w, 1);

    // 4 pilastres cannelés encadrant la grande baie-reliquaire vitrée
    [4, 28, w - 38, w - 14].forEach(px => drawIvoryPilaster(o, px, rBot + 6, 10, h - rBot - 6));

    // Grande baie-reliquaire cintrée (émeraude/turquoise à l'Ouest, or/ambre à l'Est)
    const wx = cx - 17, ww = 34, wy = rBot + 12, wh = h - wy - 4;
    o.save();
    o.fillStyle = P.ivorySh; o.beginPath(); o.arc(cx, wy + 13, ww * 0.5 + 3, Math.PI, 0);
    o.lineTo(wx + ww + 3, wy + wh); o.lineTo(wx - 3, wy + wh); o.closePath(); o.fill();
    o.fillStyle = P.brLt; o.beginPath(); o.arc(cx, wy + 13, ww * 0.5 + 1, Math.PI, 0);
    o.lineTo(wx + ww + 1, wy + wh); o.lineTo(wx - 1, wy + wh); o.closePath(); o.fill();
    const wg = o.createLinearGradient(wx, wy, wx, wy + wh);
    if (isWest) {
      wg.addColorStop(0, P.emHi); wg.addColorStop(0.45, P.watLt); wg.addColorStop(1, P.watDeep);
    } else {
      wg.addColorStop(0, "#fffbe0"); wg.addColorStop(0.45, P.brHi); wg.addColorStop(1, P.terra);
    }
    o.fillStyle = wg; o.beginPath(); o.arc(cx, wy + 13, ww * 0.5 - 2, Math.PI, 0);
    o.lineTo(wx + ww - 2, wy + wh - 2); o.lineTo(wx + 2, wy + wh - 2); o.closePath(); o.fill();
    fr(o, P.brDk, cx - 1, wy + 3, 2, wh - 5);
    fr(o, P.brDk, wx + 4, wy + 20, ww - 8, 2);
    fr(o, "rgba(255,255,244,0.48)", wx + 5, wy + 7, 3, wh - 16);
    o.restore();

    // Touches de lierre émeraude tombant sur la façade
    [[14, rBot + 6, 7, 16], [w - 21, rBot + 6, 7, 18]].forEach(([vx, vy, vw, vh]) => {
      fr(o, P.emDk, vx, vy, vw, vh); fr(o, P.emLt, vx + 2, vy + 2, vw - 4, vh - 5);
    });
    fr(o, P.ivorySh, 0, h - 3, w, 3);
    _relCache[side] = { sig, canvas: cv };
    return cv;
  }

  /* === 8. MONTANTS DU PORTAIL & PILIERS DE L'ARCHE D'HONNEUR === */
  function findNavePier(s, r, c) {
    const ar = s && s.landmarks && s.landmarks.sovereignArches;
    if (!ar) return null;
    for (let i = 0; i < ar.length; i++) {
      if (ar[i].leftPier && inBox(ar[i].leftPier, c, r, 0)) return { side: "L", box: ar[i].leftPier };
      if (ar[i].rightPier && inBox(ar[i].rightPier, c, r, 0)) return { side: "R", box: ar[i].rightPier };
    }
    return null;
  }

  function findGateJamb(s, r, c) {
    const jb = s && s.landmarks && s.landmarks.sovereignGateJambs;
    if (!jb) return null;
    for (let i = 0; i < jb.length; i++) {
      if (inBox(jb[i], c, r, 0)) return jb[i];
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
        const p = osc(t, 2.3, pr.side === "L" ? 0 : 1.5);
        el(ctx, P.brDk, sx + 16, sy + 11, 7, 7);
        el(ctx, P.brLt, sx + 16, sy + 11, 5.2, 5.2);
        el(ctx, `rgba(255,242,176,${(0.76 + 0.24 * p).toFixed(2)})`, sx + 16, sy + 11, 2.8, 2.8);
      }
    }
    return true;
  }

  function drawGateJambTile(ctx, sx, sy, r, c, jb, t) {
    const isBot = r === jb.y1, isL = jb.side === "L";
    fr(ctx, P.ivorySh, sx, sy, T, T);
    if (!spr(ctx, isBot ? "r7.w_wall_f0" : "r7.w_wall_b0", sx, sy, T, T)) fr(ctx, P.ivory, sx, sy, T, T);
    fr(ctx, "rgba(255,246,222,0.38)", sx, sy, T, T);
    for (let x = 4; x < T - 4; x += 6) {
      fr(ctx, "rgba(159,143,116,0.36)", sx + x, sy + 2, 2, T - 4);
      fr(ctx, "rgba(255,250,232,0.48)", sx + x + 2, sy + 2, 1, T - 4);
    }
    fr(ctx, P.brLt, isL ? sx + T - 4 : sx, sy, 4, T);
    fr(ctx, P.brHi, isL ? sx + T - 2 : sx + 1, sy, 1, T);
    if (isBot) {
      const p = osc(t, 2.0, isL ? 0 : 1.4);
      fr(ctx, P.br, sx, sy + 22, T, 3);
      fr(ctx, P.ivorySh, sx, sy + T - 4, T, 4);
      el(ctx, P.brDk, sx + 16, sy + 12, 6.5, 6.5);
      el(ctx, P.watDeep, sx + 16, sy + 12, 4.6, 4.6);
      el(ctx, `rgba(168,240,247,${(0.75 + 0.25 * p).toFixed(2)})`, sx + 16, sy + 12, 2.5, 2.5);
    }
    return true;
  }

  function drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) {
    const lm = s && s.landmarks;
    if (!lm) return false;
    // Ne jamais masquer l'ouverture Nord du Grand Portail (r=0, c=17..19)
    if (r === 0 && c >= 17 && c <= 19) return false;
    const towers = [
      { b: lm.westSovereignTower, side: "west", pri: P.em },
      { b: lm.eastSovereignTower, side: "east", pri: P.terra }
    ];
    for (let i = 0; i < towers.length; i++) {
      const it = towers[i];
      if (it.b && inBox(it.b, c, r, 0)) {
        const b = it.b, cv = getSovereignTowerCanvas(b, it.side);
        if (cv) {
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(cv, (c - b.x0) * T, (r - b.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
        } else { fr(ctx, P.ivory, sx, sy, T, T); fr(ctx, P.brLt, sx, sy, T, 2); }
        if (r === b.y1 - 1 && (c === b.x0 || c === b.x1)) {
          drawRoyalBanner(ctx, sx + 10, sy + 4, 12, 21, t, c * 0.7 + i, it.pri, P.brLt, P.brHi);
        }
        if (r === b.y0 && (c === b.x0 + 1 || c === b.x0 + 2)) {
          const p = osc(t, 4.0, i * 1.4 + c * 0.5), fx = c === b.x0 + 1 ? sx + 32 : sx;
          el(ctx, `rgba(255,232,148,${(0.48 + 0.30 * p).toFixed(2)})`, fx, sy + 4, 6 + p * 1.5, 6 + p * 1.5);
          el(ctx, "#fffbe6", fx, sy + 4, 2.6, 2.6);
        }
        return true;
      }
    }
    const rels = [
      { b: lm.westReliquary, side: "west" },
      { b: lm.eastReliquary, side: "east" }
    ];
    for (let i = 0; i < rels.length; i++) {
      const it = rels[i];
      if (it.b && inBox(it.b, c, r, 0)) {
        const b = it.b, cv = getReliquaryCanvas(b, it.side);
        if (cv) {
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(cv, (c - b.x0) * T, (r - b.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
        } else { fr(ctx, P.ivory, sx, sy, T, T); }
        // Lueur vivante du lanterneau sanctuaire
        if (r === b.y0 && (c === b.x0 + 1 || c === b.x0 + 2)) {
          const p = osc(t, 3.2, i * 1.9), fx = c === b.x0 + 1 ? sx + 32 : sx;
          el(ctx, it.side === "west"
            ? `rgba(168,240,247,${(0.42 + 0.28 * p).toFixed(2)})`
            : `rgba(255,236,152,${(0.44 + 0.28 * p).toFixed(2)})`, fx, sy + 12, 6 + p * 1.4, 4.5 + p);
        }
        return true;
      }
    }
    const jb = findGateJamb(s, r, c);
    if (jb) return drawGateJambTile(ctx, sx, sy, r, c, jb, t);
    const pr = findNavePier(s, r, c);
    if (pr) return drawArchPierTile(ctx, sx, sy, r, c, pr, t);
    void nW; void sW; void wW; void eW; void th;
    return false;
  }

  /* === 9. RELIEF : HALOS DORÉS DU PORTAIL DU BOSS & ESCALIERS === */
  function drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, ex) {
    if (tile === T_PASSAGE && ex && ex.psgInfo) {
      const t = (rc && rc.t) || 0, p = osc(t, 2.4, r * 0.5 + c * 0.6);
      if (ex.psgInfo.kind === "boss_gate") {
        drawGlow(ctx, sx + 16, sy + 16, 26 + p * 4, P.sunRgb, 0.24 + 0.08 * p);
        drawGlow(ctx, sx + 16, sy + 16, 16, "66,198,217", 0.14 + 0.05 * p);
      } else {
        drawGlow(ctx, sx + 16, sy + 16, 18, "66,198,217", 0.12 + 0.05 * p);
      }
    }
    void th;
    return false;
  }

  /* === 10. ARCHES SURPLOMBANTES : ARCHE D'HONNEUR & GRAND PORTAIL DU SOUVERAIN === */
  function drawSovereignArch(ctx, ar, camX, camY, t, viewW) {
    const x0 = ar.x0 * T - camX, x1 = (ar.x1 + 1) * T - camX, pw = x1 - x0;
    const isGate = ar.style === "sovereign_gate";
    const ay = (ar.y0 - 1) * T - camY + (isGate ? 6 : 4);
    const ah = isGate ? 42 : 36, cx = (x0 + x1) * 0.5;
    if (x1 < -40 || x0 > (viewW || 448) + 40) return;

    fr(ctx, "rgba(64,54,36,0.24)", x0 + 52, ay + ah + 14, pw - 104, 12);
    for (let mx = x0 + 4; mx < x1 - 12; mx += 18) {
      fr(ctx, P.ivorySh, mx, ay - 9, 12, 10);
      fr(ctx, P.ivoryHi, mx + 1, ay - 8, 10, 7);
      fr(ctx, P.brLt, mx, ay - 9, 12, 2);
    }
    fr(ctx, P.ivorySh, x0 - 4, ay - 2, pw + 8, ah + 4);
    fr(ctx, P.ivory, x0, ay, pw, ah - 2);
    fr(ctx, P.ivoryHi, x0, ay, pw, 6);
    fr(ctx, P.br, x0 - 3, ay - 2, pw + 6, 3);
    fr(ctx, P.brHi, x0, ay - 2, pw, 1);

    fr(ctx, isGate ? P.watDeep : P.terra, x0 + 4, ay + 10, pw - 8, isGate ? 10 : 8);
    for (let x = x0 + 10; x < x1 - 12; x += 18) {
      fr(ctx, isGate ? P.watHi : P.emLt, x, ay + 12, 10, isGate ? 5 : 4);
      fr(ctx, P.brHi, x + 3, ay + 13, 4, 2);
    }
    fr(ctx, P.br, x0 - 2, ay + (isGate ? 22 : 19), pw + 4, 4);
    fr(ctx, P.brHi, x0, ay + (isGate ? 22 : 19), pw, 1);
    fr(ctx, P.ivoryDk, x0, ay + (isGate ? 26 : 23), pw, isGate ? 14 : 11);
    for (let x = x0 + 6; x < x1 - 8; x += 10) fr(ctx, P.ivoryHi, x, ay + (isGate ? 29 : 25), 5, 5);

    const p = osc(t, 1.9, isGate ? 0.5 : 0);
    const cy = ay + (isGate ? 10 : 12), rO = isGate ? 23 : 17;
    if (isGate) {
      // Couronne solaire à 16 rayons en rotation lente + anneau céleste turquoise
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((t || 0) * 0.16);
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * 6.2832, maj = (i % 2 === 0);
        ctx.fillStyle = maj ? P.brHi : P.brLt;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * (rO + (maj ? 11 : 6)), Math.sin(a) * (rO + (maj ? 11 : 6)));
        ctx.lineTo(Math.cos(a + 0.15) * (rO - 2), Math.sin(a + 0.15) * (rO - 2));
        ctx.lineTo(Math.cos(a - 0.15) * (rO - 2), Math.sin(a - 0.15) * (rO - 2));
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = `rgba(66,198,217,${(0.65 + 0.25 * p).toFixed(2)})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(cx, cy, rO + 1.5, 0, 6.2832); ctx.stroke();
    }
    el(ctx, P.ivorySh, cx, cy, rO, rO);
    el(ctx, P.brDk, cx, cy, rO - 2.5, rO - 2.5);
    el(ctx, P.brLt, cx, cy, rO - 5.5, rO - 5.5);
    el(ctx, `rgba(255,232,148,${(0.78 + 0.22 * p).toFixed(2)})`, cx, cy, (isGate ? 11.5 : 8) + p, (isGate ? 11.5 : 8) + p);
    el(ctx, isGate ? P.watHi : "#fffbe6", cx, cy, isGate ? 5.6 : 3.6, isGate ? 5.6 : 3.6);
    drawGlow(ctx, cx, cy, (isGate ? 64 : 42) + p * 8, P.sunRgb, (isGate ? 0.26 : 0.18) + 0.06 * p);

    [x0 + 12, x1 - 21].forEach((vx, i) => {
      const vh = 12 + i * 5;
      fr(ctx, P.emDk, vx, ay + ah - 2, 9, vh);
      fr(ctx, P.emLt, vx + 2, ay + ah, 5, vh - 4);
    });
    drawRoyalBanner(ctx, x0 + 34, ay + ah - 4, 10, 18, t, 0.2, P.em, P.brLt, P.brHi);
    drawRoyalBanner(ctx, x1 - 44, ay + ah - 4, 10, 18, t, 1.4, P.terra, P.brLt, P.brHi);
  }

  /* === 11. AMBIANCE : ARCHES, HALOS & POUSSIÈRES D'OR / ÉMERAUDE === */
  function drawAtmosphere(rc, th) {
    if (!rc || !rc.ctx) return;
    const ctx = rc.ctx, s = rc.session, lm = s && s.landmarks;
    const w = rc.viewW || rc.VIEW_W || 448, h = rc.viewH || rc.VIEW_H || 352;
    const cx = rc.camX || 0, cy = rc.camY || 0, t = rc.t || 0;
    const p = osc(t, 2.0, 0.3);
    if (lm && lm.sovereignArches) {
      for (let i = 0; i < lm.sovereignArches.length; i++) {
        drawSovereignArch(ctx, lm.sovereignArches[i], cx, cy, t, w);
      }
    }
    if (lm && lm.westSovereignTower) {
      const b = lm.westSovereignTower;
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y0 + 0.9) * T - cy, 88 + p * 8, "74,184,125", 0.16 + 0.05 * p);
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, b.y0 * T - cy, 48 + p * 5, P.sunRgb, 0.19 + 0.06 * p);
    }
    if (lm && lm.eastSovereignTower) {
      const b = lm.eastSovereignTower;
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y0 + 0.9) * T - cy, 88 + p * 8, "66,198,217", 0.16 + 0.05 * p);
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, b.y0 * T - cy, 48 + p * 5, P.sunRgb, 0.19 + 0.06 * p);
    }
    if (lm && lm.westReliquary) {
      const b = lm.westReliquary;
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y0 + 1.2) * T - cy, 62 + p * 6, "66,198,217", 0.16 + 0.05 * p);
    }
    if (lm && lm.eastReliquary) {
      const b = lm.eastReliquary;
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y0 + 1.2) * T - cy, 62 + p * 6, P.sunRgb, 0.16 + 0.05 * p);
    }
    if (lm && lm.sovereignSeal) {
      drawGlow(ctx, (lm.sovereignSeal.x + 0.5) * T - cx, (lm.sovereignSeal.y + 0.5) * T - cy, 88 + p * 8, P.sunRgb, 0.14 + 0.05 * p);
    }
    if (lm && lm.sovereignGuards) {
      for (let i = 0; i < lm.sovereignGuards.length; i++) {
        const gd = lm.sovereignGuards[i], pg = osc(t, 2.6, i * 0.9);
        drawGlow(ctx, (gd.x + 0.5) * T - cx, (gd.y + 0.2) * T - cy, 34 + pg * 4, "66,198,217", 0.11 + 0.04 * pg);
      }
    }
    if (lm && lm.sovereignObelisks) {
      for (let i = 0; i < lm.sovereignObelisks.length; i++) {
        const ob = lm.sovereignObelisks[i], po = osc(t, 2.9, i * 0.8);
        drawGlow(ctx, (ob.x + 0.5) * T - cx, (ob.y - 0.3) * T - cy, 38 + po * 5, P.sunRgb, 0.14 + 0.05 * po);
      }
    }
    if (lm && lm.moatSpouts) {
      for (let i = 0; i < lm.moatSpouts.length; i++) {
        const sp = lm.moatSpouts[i];
        drawGlow(ctx, (sp.x + 0.5) * T - cx, (sp.y + 0.7) * T - cy, 34 + p * 4, "168,240,247", 0.11 + 0.04 * p);
      }
    }
    // 18 particules dérivantes (poussières d'or solaire & feuilles émeraude)
    for (let i = 0; i < 18; i++) {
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

  RS.registerZone("ruines_antichambre", { drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere });

  WE.RUINES_ANTICHAMBRE = {
    VERSION: "V8.0-v80j",
    drawMoatSpoutsInTile, drawSovereignSealInTile, drawSovereignGuard, drawSovereignObelisk,
    getSovereignTowerCanvas, getReliquaryCanvas, drawArchPierTile, drawGateJambTile, drawSovereignArch,
    drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere
  };
})();
