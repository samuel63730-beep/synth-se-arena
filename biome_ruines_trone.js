/* BIOME 7 — RUINES OUBLIÉES : Z10 SALLE DU SOUVERAIN DÉCHU (v80k — Grand Arc 11/11 Cité Solaire)
   Grand Trône Solaire du Souverain Déchu (160×128), 4 Tours Solaires d'angle à coupoles turquoise/or,
   Arche du Seuil Royal surplombante, Grand Sceau Astrolabe (r=4.2), autel solaire du Boss unifié,
   4 Gardiens Solaires, 4 obélisques, 6 déversoirs turquoise et faisceaux solaires plongeants. */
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
  const isBossAlive = (s, ex) => (ex && ex.bossAlive !== undefined) ? Boolean(ex.bossAlive) : !(s && s.bossEntity && s.bossEntity.defeated);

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

  /* === 2. DÉVERSOIRS TURQUOISE DU BASSIN SACRÉ === */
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

  /* === 3. SOL : BASSIN SACRÉ TURQUOISE & OMBRES SOUS PONT SACRÉ === */
  function drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, th) {
    if (tile !== T_HAZARD) return false;
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    RS.drawSolarWater(ctx, sx, sy, r, c, t, nb, th, s);
    fr(ctx, "rgba(10,72,88,0.16)", sx, sy, T, T);
    const h = tileHash(r, c, 1013);
    if ((r + c) % 2 === 0) {
      const drift = ((t || 0) * 14 + (h % 20)) % 32;
      const ly = sy + 6 + (h % 16);
      fr(ctx, "rgba(168,240,247,0.32)", sx + drift, ly, Math.min(10, T - drift), 1.5);
      if (h % 3 === 0) fr(ctx, "rgba(255,242,184,0.30)", sx + ((drift + 12) % 27), ly - 2, 4, 1);
    }
    if (s && getCell(s, r - 1, c) === T_BRIDGE) {
      fr(ctx, "rgba(8,38,52,0.44)", sx, sy, T, 8);
      fr(ctx, "rgba(15,109,130,0.24)", sx, sy + 8, T, 4);
    }
    if (s && getCell(s, r, c - 1) === T_BRIDGE) {
      fr(ctx, "rgba(8,38,52,0.34)", sx, sy, 6, T);
      fr(ctx, "rgba(15,109,130,0.18)", sx + 6, sy, 4, T);
    }
    if (s && getCell(s, r, c + 1) === T_BRIDGE) {
      fr(ctx, "rgba(8,38,52,0.24)", sx + T - 5, sy, 5, T);
    }
    if (lm && lm.moatSpouts) drawMoatSpoutsInTile(ctx, sx, sy, r, c, t, lm.moatSpouts);
    return true;
  }

  /* === 4. GRAND SCEAU ASTROLABE DU SOUVERAIN (r=4.2) === */
  function drawArenaSealInTile(ctx, sx, sy, r, c, t, seal, alive) {
    const rPx = (seal.r || 4.2) * T;
    if (Math.hypot(c - seal.x, r - seal.y) * T > rPx + T) return;
    const cx = sx + (seal.x - c) * T + 16, cy = sy + (seal.y - r) * T + 16;
    const p = osc(t, alive ? 2.0 : 1.1, 0.35);
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    // Grand disque calcaire ivoire & double cerclage bronze/or
    el(ctx, P.ivoryHi, cx, cy, rPx, rPx);
    ctx.strokeStyle = P.ivoryDk; ctx.lineWidth = 5.2;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 2.5, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brDk; ctx.lineWidth = 4.6;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 8.5, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = alive ? P.brHi : P.brLt; ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 8.5, 0, 6.2832); ctx.stroke();
    // Anneau turquoise sacré
    ctx.strokeStyle = P.watDeep; ctx.lineWidth = 10.0;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.80, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = `rgba(66,198,217,${(alive ? 0.68 + 0.24 * p : 0.44 + 0.14 * p).toFixed(2)})`;
    ctx.lineWidth = 5.6;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.80, 0, 6.2832); ctx.stroke();
    // Étoile solaire à 16 rayons alternés or / laiton / bronze
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * 6.2832, maj = (i % 4 === 0), mid = (i % 2 === 0);
      ctx.fillStyle = maj ? P.brHi : (mid ? P.brLt : P.br);
      ctx.beginPath();
      const outR = rPx * (maj ? 0.94 : (mid ? 0.78 : 0.64));
      ctx.moveTo(cx + Math.cos(a) * outR, cy + Math.sin(a) * outR);
      ctx.lineTo(cx + Math.cos(a + 0.13) * rPx * 0.26, cy + Math.sin(a + 0.13) * rPx * 0.26);
      ctx.lineTo(cx + Math.cos(a - 0.13) * rPx * 0.26, cy + Math.sin(a - 0.13) * rPx * 0.26);
      ctx.closePath(); ctx.fill();
    }
    // Bague externe d'astrolabe (rotation horaire) + 8 cabochons émeraude/turquoise
    ctx.save(); ctx.translate(cx, cy); ctx.rotate((t || 0) * (alive ? 0.22 : 0.06));
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 2.4;
    ctx.setLineDash([9, 5]);
    ctx.beginPath(); ctx.arc(0, 0, rPx * 0.60, 0, 6.2832); ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.2832, px = Math.cos(a) * rPx * 0.60, py = Math.sin(a) * rPx * 0.60;
      el(ctx, P.brDk, px, py, 4.2, 4.2);
      el(ctx, (i & 1) ? P.emLt : P.watHi, px, py, 2.3, 2.3);
    }
    ctx.restore();
    // Bague interne contra-rotative (rotation anti-horaire) + 6 cabochons or
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-(t || 0) * (alive ? 0.30 : 0.08));
    ctx.strokeStyle = P.brHi; ctx.lineWidth = 1.8;
    ctx.setLineDash([6, 4]);
    ctx.beginPath(); ctx.arc(0, 0, rPx * 0.43, 0, 6.2832); ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 6.2832;
      el(ctx, P.brDk, Math.cos(a) * rPx * 0.43, Math.sin(a) * rPx * 0.43, 2.9, 2.9);
      el(ctx, alive ? P.brHi : P.brLt, Math.cos(a) * rPx * 0.43, Math.sin(a) * rPx * 0.43, 1.5, 1.5);
    }
    ctx.restore();
    // Halo discret d'or et turquoise au cœur du sceau
    el(ctx, P.ivory, cx, cy, rPx * 0.31, rPx * 0.31);
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.31, 0, 6.2832); ctx.stroke();
    drawGlow(ctx, cx, cy, rPx * 0.62, P.sunRgb, (alive ? 0.19 : 0.11) + 0.05 * p);
    drawGlow(ctx, cx, cy, rPx * 0.42, "66,198,217", (alive ? 0.15 : 0.08) + 0.04 * p);
    ctx.restore();
  }

  /* === 5. ESTRADE, ANNEAU D'ARÈNE, TAPIS ROYAL, GARDIENS & OBÉLISQUES === */
  function drawArenaFloorOrnament(ctx, sx, sy, r, c, tile, lm) {
    // Rebord doré & tapis royal de l'Estrade du Trône (y=6..8, x=11..19)
    if (lm.throneDais && inBox(lm.throneDais, c, r, 0)) {
      const d = lm.throneDais;
      fr(ctx, "rgba(255,244,212,0.16)", sx, sy, T, T);
      if (r === d.y1) { fr(ctx, P.brDk, sx, sy + T - 4, T, 2); fr(ctx, P.brLt, sx, sy + T - 6, T, 2); }
      if (c === d.x0) fr(ctx, P.brLt, sx + 1, sy, 2, T);
      if (c === d.x1) fr(ctx, P.brLt, sx + T - 3, sy, 2, T);
      if (c >= 14 && c <= 16) {
        fr(ctx, "rgba(45,138,94,0.34)", sx, sy, T, T);
        if (c === 14) fr(ctx, P.brLt, sx + 2, sy, 2, T);
        if (c === 16) fr(ctx, P.brLt, sx + T - 4, sy, 2, T);
        if (c === 15 && r === 7) {
          el(ctx, P.brDk, sx + 16, sy + 16, 7, 7);
          el(ctx, P.brHi, sx + 16, sy + 16, 4.5, 4.5);
          el(ctx, P.emLt, sx + 16, sy + 16, 2.2, 2.2);
        }
      }
    }
    // Tapis cérémoniel émeraude & or sur l'allée d'approche (x=15, y=18..22)
    if (tile === T_PATH && c === 15 && r >= 18 && r <= 22) {
      fr(ctx, "rgba(45,138,94,0.28)", sx + 3, sy, T - 6, T);
      fr(ctx, P.brLt, sx + 3, sy, 2, T);
      fr(ctx, P.brLt, sx + T - 5, sy, 2, T);
      if (r % 2 === 0) {
        fr(ctx, "rgba(255,240,184,0.52)", sx + 12, sy + 12, 8, 8);
        fr(ctx, P.watLt, sx + 14, sy + 14, 4, 4);
      }
    }
    // Anneau circulaire gravé en laiton/turquoise ceignant l'arène du Boss
    const dist = Math.hypot(c + 0.5 - 15.5, r + 0.5 - 13.5);
    if (r >= 8 && r <= 22 && Math.abs(dist - 7.7) < 0.34 && tile !== T_HAZARD) {
      fr(ctx, "rgba(184,137,61,0.34)", sx, sy, T, T);
      if (Math.abs(dist - 7.7) < 0.14) fr(ctx, "rgba(66,198,217,0.32)", sx + 8, sy + 8, 16, 16);
    }
  }

  function drawThroneGuard(ctx, sx, sy, r, c, t, side) {
    const p = osc(t, 2.4, c * 0.7 + r * 0.5);
    const flip = side === "R" ? -1 : 1;
    const cx = sx + 16;
    drawShadow(ctx, cx, sy + 28, 14, 6.2, 0.30);
    // Socle impérial à double degré (calcaire ivoire & laiton)
    fr(ctx, P.ivorySh, sx + 3, sy + 23, 26, 6);
    fr(ctx, P.ivoryDk, sx + 5, sy + 18, 22, 6);
    fr(ctx, P.ivoryHi, sx + 4, sy + 17, 24, 2);
    fr(ctx, P.brLt, sx + 6, sy + 19, 20, 2);
    // Hallebarde solaire dorée
    const hx = cx + flip * 10;
    fr(ctx, P.brDk, hx - 1, sy - 16, 3, 35);
    fr(ctx, P.brLt, hx - 1, sy - 15, 1.5, 33);
    ctx.save();
    ctx.fillStyle = P.brHi;
    ctx.beginPath();
    ctx.moveTo(hx, sy - 22); ctx.lineTo(hx + flip * 4.8, sy - 12);
    ctx.lineTo(hx, sy - 7); ctx.lineTo(hx - flip * 2.5, sy - 12);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = P.brDk; ctx.lineWidth = 1; ctx.stroke();
    ctx.restore();
    // Armure haute : cape émeraude, jambières ivoire, plastron & épaulières laiton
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
    fr(ctx, P.brHi, sx + 11, sy + 6 + oy, 10, 2);
    el(ctx, P.brDk, cx, sy + 11 + oy, 3.6, 3.6);
    el(ctx, `rgba(66,198,217,${(0.75 + 0.25 * p).toFixed(2)})`, cx, sy + 11 + oy, 2.3, 2.3);
    // Heaume à crête solaire dorée & visière lumineuse
    fr(ctx, P.ivoryHi, sx + 11, sy - 5 + oy, 10, 10);
    fr(ctx, P.brLt, sx + 10, sy - 7 + oy, 12, 2);
    fr(ctx, P.brHi, sx + 15, sy - 12 + oy, 2, 6);
    fr(ctx, P.terra, sx + 14, sy - 13 + oy, 4, 2);
    fr(ctx, `rgba(255,244,188,${(0.78 + 0.22 * p).toFixed(2)})`, sx + 13, sy - 1 + oy, 6, 2);
    drawGlow(ctx, cx, sy + 11 + oy, 16, "66,198,217", 0.14 + 0.08 * p);
  }

  function drawThroneObelisk(ctx, sx, sy, r, c, t) {
    const p = osc(t, 2.6, c * 0.9 + r * 0.6);
    const fl = Math.sin((t || 0) * 2.4 + c) * 2.0;
    drawShadow(ctx, sx + 16, sy + 28, 12, 5.2, 0.28);
    fr(ctx, P.ivorySh, sx + 5, sy + 22, 22, 7);
    fr(ctx, P.ivoryHi, sx + 6, sy + 18, 20, 5);
    fr(ctx, P.brLt, sx + 6, sy + 20, 20, 2);
    // Fût pyramidal en calcaire ivoire cerclé de laiton
    ctx.save();
    ctx.fillStyle = P.ivoryDk;
    ctx.beginPath();
    ctx.moveTo(sx + 9, sy + 18); ctx.lineTo(sx + 23, sy + 18);
    ctx.lineTo(sx + 20, sy - 7); ctx.lineTo(sx + 12, sy - 7);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.ivory;
    ctx.beginPath();
    ctx.moveTo(sx + 10, sy + 18); ctx.lineTo(sx + 20, sy + 18);
    ctx.lineTo(sx + 18, sy - 7); ctx.lineTo(sx + 12, sy - 7);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#fbf6e6";
    ctx.beginPath();
    ctx.moveTo(sx + 11, sy + 16); ctx.lineTo(sx + 15, sy + 16);
    ctx.lineTo(sx + 15.5, sy - 6); ctx.lineTo(sx + 13.5, sy - 6);
    ctx.closePath(); ctx.fill();
    fr(ctx, P.brLt, sx + 12, sy + 8, 8, 2);
    fr(ctx, P.brLt, sx + 13, sy + 1, 6, 2);
    el(ctx, `rgba(66,198,217,${(0.75 + 0.25 * p).toFixed(2)})`, sx + 16, sy + 5, 2.0, 2.4);
    el(ctx, `rgba(66,198,217,${(0.65 + 0.25 * p).toFixed(2)})`, sx + 16, sy + 12, 2.2, 2.0);
    // Pyramidion doré
    ctx.fillStyle = P.brDk;
    ctx.beginPath(); ctx.moveTo(sx + 12, sy - 6); ctx.lineTo(sx + 20, sy - 6); ctx.lineTo(sx + 16, sy - 16); ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.brLt;
    ctx.beginPath(); ctx.moveTo(sx + 13, sy - 7); ctx.lineTo(sx + 19, sy - 7); ctx.lineTo(sx + 16, sy - 15); ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.brHi;
    ctx.beginPath(); ctx.moveTo(sx + 13, sy - 7); ctx.lineTo(sx + 16, sy - 7); ctx.lineTo(sx + 16, sy - 15); ctx.closePath(); ctx.fill();
    ctx.restore();
    // Orbe solaire flottant
    el(ctx, `rgba(255,232,148,${(0.74 + 0.26 * p).toFixed(2)})`, sx + 16, sy - 19 + fl, 3.0 + p * 0.6, 3.0 + p * 0.6);
    el(ctx, "#fffbe6", sx + 16, sy - 19 + fl, 1.4, 1.4);
    drawGlow(ctx, sx + 16, sy - 17, 24 + p * 5, P.sunRgb, 0.20 + 0.08 * p);
  }

  function drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th) {
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    if (lm) {
      drawArenaFloorOrnament(ctx, sx, sy, r, c, tile, lm);
      if (lm.sovereignArenaSeal && isPathTile(tile)) {
        drawArenaSealInTile(ctx, sx, sy, r, c, t, lm.sovereignArenaSeal, isBossAlive(s, null));
      }
      if (lm.throneGuards) {
        for (let i = 0; i < lm.throneGuards.length; i++) {
          const gd = lm.throneGuards[i];
          if (gd && gd.x === c && gd.y === r) drawThroneGuard(ctx, sx, sy, r, c, t, gd.side);
        }
      }
      if (lm.throneObelisks) {
        for (let i = 0; i < lm.throneObelisks.length; i++) {
          const ob = lm.throneObelisks[i];
          if (ob && ob.x === c && ob.y === r) drawThroneObelisk(ctx, sx, sy, r, c, t);
        }
      }
    }
    void th;
    return false;
  }

  /* === 6. CACHE HORS-ÉCRAN : GRAND TRÔNE SOLAIRE DU SOUVERAIN DÉCHU (160×128) === */
  let _throneCache = null;
  function getThroneCanvas(th) {
    if (!th || typeof document === "undefined") return null;
    const w = (th.x1 - th.x0 + 1) * T, h = (th.y1 - th.y0 + 1) * T;
    const rdy = ready("r7.w_wall_f0") ? 1 : 0;
    const sig = `sol_tr_${th.x0},${th.y0},${th.x1},${th.y1},${rdy}`;
    if (_throneCache && _throneCache.sig === sig) return _throneCache.canvas;

    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5);

    // Mur du fond & dais monumental en calcaire ivoire
    fr(o, P.ivoryDk, 0, 8, w, h - 8);
    for (let ty = 12; ty < h; ty += 32) {
      for (let tx = 0; tx < w; tx += 32) {
        const ki = ((tx / 32 | 0) + (ty / 32 | 0)) % 3;
        if (!spr(o, "r7.w_wall_f" + ki, tx, ty, 32, 32)) fr(o, ki & 1 ? P.ivory : P.ivoryHi, tx, ty, 32, 32);
      }
    }
    fr(o, "rgba(255,248,224,0.38)", 0, 8, w, h - 8);
    // Double gradin d'estrade en calcaire ivoire bordé de laiton
    fr(o, P.ivorySh, 2, h - 22, w - 4, 22);
    fr(o, P.ivory, 6, h - 20, w - 12, 18);
    fr(o, P.brLt, 4, h - 22, w - 8, 2);
    fr(o, P.ivoryHi, 10, h - 14, w - 20, 4);
    fr(o, P.br, 10, h - 10, w - 20, 2);
    // Tapis royal central émeraude bordé d'or descendant du trône
    fr(o, P.emDk, cx - 22, h - 26, 44, 26);
    fr(o, P.em, cx - 18, h - 26, 36, 26);
    fr(o, P.brLt, cx - 22, h - 26, 2, 26);
    fr(o, P.brLt, cx + 20, h - 26, 2, 26);
    fr(o, P.brHi, cx - 17, h - 26, 1, 26);
    fr(o, P.brHi, cx + 16, h - 26, 1, 26);

    // Grand disque / auréole solaire monumentale en bronze & or derrière le dossier
    o.save();
    el(o, P.ivorySh, cx, 46, 48, 44);
    el(o, P.brDk, cx, 46, 45, 41);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * 6.2832, maj = (i % 2 === 0);
      o.fillStyle = maj ? P.brHi : P.brLt;
      o.beginPath();
      o.moveTo(cx + Math.cos(a) * (maj ? 56 : 48), 46 + Math.sin(a) * (maj ? 50 : 42));
      o.lineTo(cx + Math.cos(a + 0.14) * 32, 46 + Math.sin(a + 0.14) * 30);
      o.lineTo(cx + Math.cos(a - 0.14) * 32, 46 + Math.sin(a - 0.14) * 30);
      o.closePath(); o.fill();
    }
    el(o, P.watDeep, cx, 46, 34, 31);
    el(o, P.wat, cx, 46, 29, 26);
    o.strokeStyle = P.brLt; o.lineWidth = 2.4;
    o.beginPath(); o.ellipse(cx, 46, 31, 28, 0, 0, 6.2832); o.stroke();
    o.restore();

    // 4 Colonnes cannelées en calcaire ivoire soutenant le baldaquin
    drawIvoryPilaster(o, 6, 12, 14, h - 24);
    drawIvoryPilaster(o, 26, 18, 10, h - 34);
    drawIvoryPilaster(o, w - 36, 18, 10, h - 34);
    drawIvoryPilaster(o, w - 20, 12, 14, h - 24);

    // Baldaquin royal en calcaire, terre cuite & coupole turquoise
    fr(o, P.ivorySh, 2, 6, w - 4, 16);
    fr(o, P.ivoryHi, 4, 8, w - 8, 6);
    fr(o, P.terra, 6, 13, w - 12, 5);
    for (let x = 14; x < w - 16; x += 18) fr(o, P.brHi, x, 14, 10, 3);
    fr(o, P.brLt, 2, 4, w - 4, 3);
    fr(o, P.brHi, 4, 4, w - 8, 1);

    // Dossier du Trône Solaire (calcaire sculpté, draperie émeraude/terre cuite, couronne d'or)
    fr(o, P.ivorySh, cx - 26, 26, 52, 74);
    fr(o, P.ivory, cx - 23, 29, 46, 68);
    fr(o, P.ivoryHi, cx - 23, 29, 46, 4);
    fr(o, P.brLt, cx - 26, 26, 52, 3);
    fr(o, P.br, cx - 26, 26, 3, 74);
    fr(o, P.br, cx + 23, 26, 3, 74);
    // Draperie émeraude & emblème solaire fendu du Souverain Déchu
    fr(o, P.emDk, cx - 18, 34, 36, 44);
    fr(o, P.em, cx - 14, 37, 28, 38);
    fr(o, P.terra, cx - 8, 39, 16, 34);
    fr(o, P.brLt, cx - 18, 34, 36, 2);
    fr(o, P.brLt, cx - 18, 76, 36, 2);
    // Emblème solaire & couronne à 5 fleurons au sommet du dossier
    el(o, P.brDk, cx, 55, 10, 10);
    el(o, P.brHi, cx, 55, 7, 7);
    el(o, P.watHi, cx, 55, 3.6, 3.6);
    o.fillStyle = P.brDk; o.beginPath(); o.moveTo(cx - 2, 46); o.lineTo(cx + 1, 56); o.lineTo(cx - 3, 64); o.lineTo(cx, 56); o.closePath(); o.fill();
    fr(o, P.brDk, cx - 16, 16, 32, 12);
    fr(o, P.brLt, cx - 15, 22, 30, 5);
    [-14, -7, 0, 7, 14].forEach((ox, i) => {
      const sh = i === 2 ? 12 : (i === 1 || i === 3 ? 9 : 6);
      fr(o, P.brHi, cx + ox - 2, 22 - sh, 4, sh);
    });
    el(o, P.watHi, cx, 20, 3.8, 3.8);

    // Assise royale & accoudoirs massifs en bronze/laiton
    fr(o, P.ivorySh, cx - 32, 74, 64, 24);
    fr(o, P.ivoryHi, cx - 30, 76, 60, 16);
    fr(o, P.terra, cx - 20, 78, 40, 10);
    fr(o, P.brHi, cx - 20, 78, 40, 2);
    fr(o, P.brLt, cx - 32, 72, 12, 5);
    fr(o, P.brLt, cx + 20, 72, 12, 5);
    fr(o, P.brDk, cx - 30, 77, 8, 18);
    fr(o, P.brDk, cx + 22, 77, 8, 18);
    fr(o, P.brHi, cx - 28, 77, 4, 16);
    fr(o, P.brHi, cx + 24, 77, 4, 16);

    // Guirlandes de lierre émeraude sur les colonnes extérieures
    [10, w - 18].forEach((vx, i) => {
      fr(o, P.emDk, vx, 22, 8, 22 + i * 6);
      fr(o, P.emLt, vx + 2, 24, 4, 16 + i * 6);
      el(o, P.emHi, vx + 4, 44 + i * 6, 4, 3);
    });

    _throneCache = { sig, canvas: cv };
    return cv;
  }

  /* === 7. CACHE HORS-ÉCRAN : 4 TOURS SOLAIRES D'ANGLE (128×128) === */
  const _towerCache = Object.create(null);
  function getCornerTowerCanvas(b, variant, side) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const rdy = ready("r7.w_wall_f0") ? 1 : 0;
    const key = `${variant}_${side}`;
    const sig = `ct_${key}_${b.x0},${b.y0},${b.x1},${b.y1},${rdy}`;
    if (_towerCache[key] && _towerCache[key].sig === sig) return _towerCache[key].canvas;

    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5), rBot = 52, fTop = 62;
    const isNorth = variant === "north", isLeft = side === "L";

    // Maçonnerie calcaire ivoire
    fr(o, P.ivoryMid, 0, rBot, w, h - rBot);
    for (let ty = rBot; ty < h; ty += 32) {
      for (let tx = 0; tx < w; tx += 32) {
        const ki = ((tx / 32 | 0) + (ty / 32 | 0)) % 3;
        if (!spr(o, "r7.w_wall_f" + ki, tx, ty, 32, 32)) fr(o, ki & 1 ? P.ivory : P.ivoryHi, tx, ty, 32, 32);
      }
    }
    fr(o, "rgba(255,246,222,0.40)", 0, rBot, w, h - rBot);
    for (let ry = rBot + 10; ry < h; ry += 10) fr(o, "rgba(159,143,116,0.34)", 0, ry, w, 1);

    // Corniche & créneaux ivoire/laiton
    fr(o, P.ivorySh, 0, rBot - 4, w, 5);
    fr(o, P.ivoryHi, 0, rBot - 2, w, 2);
    fr(o, P.brLt, 0, rBot + 1, w, 3);
    fr(o, P.brHi, 0, rBot + 1, w, 1);
    for (let mx = 4; mx < w - 10; mx += 20) {
      fr(o, P.ivorySh, mx, rBot - 12, 13, 10);
      fr(o, P.ivoryHi, mx + 1, rBot - 11, 11, 7);
      fr(o, P.brLt, mx, rBot - 12, 13, 2);
    }

    // Coupole turquoise (Nord) ou tambour à fanal solaire/émeraude (Sud)
    o.save();
    o.fillStyle = P.ivorySh;
    o.beginPath(); o.ellipse(cx, rBot - 2, 46, 40, 0, Math.PI, 0); o.fill();
    const dg = o.createRadialGradient(cx - 12, rBot - 28, 4, cx, rBot - 10, 46);
    if (isNorth) {
      dg.addColorStop(0, P.watHi); dg.addColorStop(0.55, P.wat); dg.addColorStop(1, P.watDeep);
    } else {
      dg.addColorStop(0, P.emHi); dg.addColorStop(0.55, P.em); dg.addColorStop(1, P.emDk);
    }
    o.fillStyle = dg;
    o.beginPath(); o.ellipse(cx, rBot - 2, 43, 37, 0, Math.PI, 0); o.fill();
    [-0.72, -0.36, 0, 0.36, 0.72].forEach(f => {
      o.strokeStyle = Math.abs(f) < 0.1 ? P.brHi : P.brLt;
      o.lineWidth = Math.abs(f) < 0.1 ? 2.4 : 1.6;
      o.beginPath(); o.moveTo(cx, rBot - 39);
      o.quadraticCurveTo(cx + f * 48, rBot - 22, cx + f * 42, rBot - 2);
      o.stroke();
    });
    // Flèche & disque solaire en laiton poli
    fr(o, P.br, cx - 8, rBot - 41, 16, 4);
    fr(o, P.brLt, cx - 2, rBot - 52, 4, 12);
    el(o, P.brHi, cx, rBot - 53, 5, 5);
    o.restore();

    // Frise terre cuite / laiton & soubassement
    fr(o, P.terra, 0, rBot + 4, w, 6);
    for (let x = 8; x < w - 10; x += 16) fr(o, P.brLt, x, rBot + 6, 8, 2);
    fr(o, P.ivorySh, 0, h - 12, w, 12);
    fr(o, P.ivoryDk, 0, h - 10, w, 7);
    fr(o, P.br, 0, h - 12, w, 2);

    // 2 Pilastres d'angle & 2 lancettes solaires
    drawIvoryPilaster(o, 4, fTop - 2, 11, h - fTop - 4);
    drawIvoryPilaster(o, w - 15, fTop - 2, 11, h - fTop - 4);
    drawSolarLancet(o, 26, fTop + 4, 18, 34, isNorth);
    drawSolarLancet(o, w - 44, fTop + 4, 18, 34, !isLeft);

    // Touche de lierre émeraude sur le flanc extérieur
    const vx = isLeft ? 16 : w - 24;
    fr(o, P.emDk, vx, rBot + 8, 8, 26);
    fr(o, P.emLt, vx + 2, rBot + 10, 4, 20);
    el(o, P.emHi, vx + 4, rBot + 36, 4, 3);

    _towerCache[key] = { sig, canvas: cv };
    return cv;
  }

  /* === 8. PILIERS DE L'ARCHE DU SEUIL ROYAL & DISPATCH DES MURS === */
  function findEntryPier(s, r, c) {
    const ar = s && s.landmarks && s.landmarks.entryArch;
    if (!ar) return null;
    if (inBox(ar.leftPier, c, r, 0)) return { side: "L", box: ar.leftPier };
    if (inBox(ar.rightPier, c, r, 0)) return { side: "R", box: ar.rightPier };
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
    else fr(ctx, P.brLt, pr.side === "L" ? sx + T - 3 : sx, sy, 3, T);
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

  function drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) {
    const lm = s && s.landmarks;
    if (!lm) return false;
    // Préserver l'ouverture Sud vers Z8 (r=31, c=14..16)
    if (r === 31 && c >= 14 && c <= 16) return false;
    // Grand Trône Solaire du Souverain Déchu (5×4)
    if (lm.throne && inBox(lm.throne, c, r, 0)) {
      const tb = lm.throne, cv = getThroneCanvas(tb);
      if (cv) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(cv, (c - tb.x0) * T, (r - tb.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
      } else { fr(ctx, P.ivory, sx, sy, T, T); }
      // Bannières royales animées sur les flancs du Trône
      if (r === tb.y0 + 1 && (c === tb.x0 || c === tb.x1)) {
        drawRoyalBanner(ctx, c === tb.x0 ? sx + 4 : sx + 16, sy + 4, 12, 34, t, c * 0.7, c === tb.x0 ? P.em : P.terra, P.brLt, P.brHi);
      }
      // Orbe solaire pulsant sur le haut du dossier
      if (r === tb.y0 + 1 && c === tb.x0 + 2) {
        const p = osc(t, 2.0, 0.2);
        el(ctx, `rgba(255,244,188,${(0.45 + 0.30 * p).toFixed(2)})`, sx + 16, sy + 22, 6 + p * 1.4, 6 + p * 1.4);
        el(ctx, P.watHi, sx + 16, sy + 22, 3.0, 3.0);
      }
      return true;
    }
    // 4 Tours Solaires d'angle (4×4)
    if (lm.cornerTowers) {
      for (let i = 0; i < lm.cornerTowers.length; i++) {
        const tw = lm.cornerTowers[i];
        if (!inBox(tw, c, r, 0)) continue;
        const cv = getCornerTowerCanvas(tw, tw.variant, tw.side);
        if (cv) {
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(cv, (c - tw.x0) * T, (r - tw.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
        } else { fr(ctx, P.ivory, sx, sy, T, T); }
        if (r === tw.y1 - 1 && (c === tw.x0 || c === tw.x1)) {
          drawRoyalBanner(ctx, sx + 10, sy + 4, 12, 20, t, c * 0.6 + i, tw.side === "L" ? P.em : P.terra, P.brLt, P.brHi);
        }
        if (r === tw.y0 && (c === tw.x0 + 1 || c === tw.x0 + 2)) {
          const p = osc(t, 3.8, i * 1.3 + c * 0.5), fx = c === tw.x0 + 1 ? sx + 32 : sx;
          el(ctx, `rgba(255,232,148,${(0.48 + 0.30 * p).toFixed(2)})`, fx, sy + 2, 5.5 + p * 1.4, 5.5 + p * 1.4);
          el(ctx, "#fffbe6", fx, sy + 2, 2.4, 2.4);
        }
        return true;
      }
    }
    const pr = findEntryPier(s, r, c);
    if (pr) return drawArchPierTile(ctx, sx, sy, r, c, pr, t);
    void nW; void sW; void wW; void eW; void th;
    return false;
  }

  /* === 9. AUTEL SOLAIRE DU BOSS UNIFIÉ (Z10 — REMPLACE L'ANCIEN AUTEL VIOLET) === */
  function drawSolarBossAltar(ctx, sx, sy, t, ex) {
    const alive = !ex || ex.bossAlive !== false;
    const cx = sx + 16, cy = sy + 16;
    const p = osc(t, alive ? 2.2 : 1.2, 0.3);
    ctx.save();
    // Socle circulaire calcaire ivoire & aura turquoise
    el(ctx, "rgba(72,58,36,0.34)", cx, cy + 4, 48, 34);
    el(ctx, alive ? "rgba(24,154,180,0.28)" : "rgba(45,138,94,0.18)", cx, cy + 2, 42, 30);
    ctx.strokeStyle = alive ? `rgba(226,188,107,${(0.76 + 0.22 * p).toFixed(2)})` : "rgba(184,137,61,0.52)";
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.ellipse(cx, cy + 2, 41, 29, 0, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = alive ? `rgba(66,198,217,${(0.68 + 0.26 * p).toFixed(2)})` : "rgba(74,184,125,0.42)";
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(cx, cy + 2, 34, 24, 0, 0, 6.2832); ctx.stroke();

    // 12 cabochons solaires orbitant autour de l'autel
    const a1 = (t || 0) * (alive ? 0.42 : 0.08);
    for (let i = 0; i < 12; i++) {
      const a = a1 + i * 0.5236, rx = cx + Math.cos(a) * 38, ry = cy + 2 + Math.sin(a) * 26.8;
      fr(ctx, alive ? (i & 1 ? P.brHi : P.watHi) : P.brLt, rx - 2, ry - 2, 4, 4);
      if (alive && i % 3 === 0) fr(ctx, "#fffbe6", rx - 1, ry - 1, 2, 2);
    }

    // Hexagramme solaire en laiton poli au centre
    ctx.save();
    ctx.translate(cx, cy + 2);
    ctx.scale(1, 0.72);
    ctx.rotate((t || 0) * (alive ? 0.52 : 0.06));
    ctx.strokeStyle = alive ? P.brHi : P.brLt;
    ctx.lineWidth = 2.0;
    for (let st = 0; st < 2; st++) {
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = st * 1.0472 + i * 2.0944;
        if (i) ctx.lineTo(Math.cos(a) * 19, Math.sin(a) * 19);
        else ctx.moveTo(Math.cos(a) * 19, Math.sin(a) * 19);
      }
      ctx.closePath(); ctx.stroke();
    }
    el(ctx, P.brDk, 0, 0, 8.5, 8.5);
    el(ctx, alive ? P.watLt : P.emLt, 0, 0, 6.2, 6.2);
    el(ctx, alive ? "#fffbe6" : P.emHi, 0, 0, 2.8, 2.8);
    ctx.restore();

    // 4 prismes dorés orbitant si le Souverain Déchu est encore debout
    if (alive) {
      drawGlow(ctx, cx, cy, 66 + p * 8, P.sunRgb, 0.24 + 0.08 * p);
      drawGlow(ctx, cx, cy, 38 + p * 6, "66,198,217", 0.20 + 0.07 * p);
      for (let i = 0; i < 4; i++) {
        const oa = (t || 0) * 1.15 + i * 1.5708;
        const ox = cx + Math.cos(oa) * 32;
        const oy = cy - 4 + Math.sin(oa) * 20 + Math.sin((t || 0) * 3 + i) * 3;
        drawGlow(ctx, ox, oy, 14, P.sunRgb, 0.22);
        ctx.fillStyle = P.brLt;
        ctx.beginPath(); ctx.moveTo(ox, oy - 7); ctx.lineTo(ox + 4, oy); ctx.lineTo(ox, oy + 7); ctx.lineTo(ox - 4, oy); ctx.closePath(); ctx.fill();
        ctx.fillStyle = P.watHi;
        ctx.beginPath(); ctx.moveTo(ox, oy - 4); ctx.lineTo(ox + 2, oy); ctx.lineTo(ox, oy + 4); ctx.lineTo(ox - 2, oy); ctx.closePath(); ctx.fill();
      }
    } else {
      drawGlow(ctx, cx, cy, 42, P.sunRgb, 0.14 + 0.04 * p);
    }
    ctx.restore();
    return true;
  }

  function drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, ex) {
    if (tile === T_ALTAR) return drawSolarBossAltar(ctx, sx, sy, (rc && rc.t) || 0, ex);
    if (tile === T_PASSAGE) {
      const t = (rc && rc.t) || 0, p = osc(t, 2.4, r * 0.5 + c * 0.6);
      drawGlow(ctx, sx + 16, sy + 16, 24 + p * 4, P.sunRgb, 0.22 + 0.08 * p);
      drawGlow(ctx, sx + 16, sy + 16, 15, "66,198,217", 0.12 + 0.05 * p);
      return false; // laisse RS.drawSolarPassage tracer le chevron doré vers le Sud
    }
    void th;
    return false;
  }

  /* === 10. ARCHE DU SEUIL ROYAL SURPLOMBANTE (LE JOUEUR PASSE DESSOUS) === */
  function drawEntryArch(ctx, ar, camX, camY, t, viewW) {
    const x0 = ar.x0 * T - camX, x1 = (ar.x1 + 1) * T - camX, pw = x1 - x0;
    const ay = (ar.y0 - 1) * T - camY + 6, ah = 36, cx = (x0 + x1) * 0.5;
    if (x1 < -40 || x0 > (viewW || 448) + 40) return;

    fr(ctx, "rgba(64,54,36,0.22)", x0 + 56, ay + ah + 14, pw - 112, 12);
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

    fr(ctx, P.watDeep, x0 + 4, ay + 10, pw - 8, 9);
    for (let x = x0 + 10; x < x1 - 12; x += 18) {
      fr(ctx, P.watHi, x, ay + 12, 10, 4);
      fr(ctx, P.brHi, x + 3, ay + 13, 4, 2);
    }
    fr(ctx, P.br, x0 - 2, ay + 20, pw + 4, 4);
    fr(ctx, P.brHi, x0, ay + 20, pw, 1);
    fr(ctx, P.ivoryDk, x0, ay + 24, pw, 12);
    for (let x = x0 + 6; x < x1 - 8; x += 10) fr(ctx, P.ivoryHi, x, ay + 26, 5, 5);

    const p = osc(t, 1.9, 0.4), cy = ay + 10, rO = 19;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((t || 0) * 0.16);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.2832, maj = (i % 2 === 0);
      ctx.fillStyle = maj ? P.brHi : P.brLt;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (rO + (maj ? 9 : 5)), Math.sin(a) * (rO + (maj ? 9 : 5)));
      ctx.lineTo(Math.cos(a + 0.16) * (rO - 2), Math.sin(a + 0.16) * (rO - 2));
      ctx.lineTo(Math.cos(a - 0.16) * (rO - 2), Math.sin(a - 0.16) * (rO - 2));
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    el(ctx, P.ivorySh, cx, cy, rO, rO);
    el(ctx, P.brDk, cx, cy, rO - 2.5, rO - 2.5);
    el(ctx, P.brLt, cx, cy, rO - 5.2, rO - 5.2);
    el(ctx, `rgba(255,232,148,${(0.78 + 0.22 * p).toFixed(2)})`, cx, cy, 9 + p, 9 + p);
    el(ctx, P.watHi, cx, cy, 4.4, 4.4);
    drawGlow(ctx, cx, cy, 52 + p * 8, P.sunRgb, 0.24 + 0.07 * p);

    [x0 + 16, x1 - 25].forEach((vx, i) => {
      const vh = 12 + i * 5;
      fr(ctx, P.emDk, vx, ay + ah - 2, 9, vh);
      fr(ctx, P.emLt, vx + 2, ay + ah, 5, vh - 4);
    });
    drawRoyalBanner(ctx, x0 + 36, ay + ah - 4, 10, 18, t, 0.3, P.em, P.brLt, P.brHi);
    drawRoyalBanner(ctx, x1 - 46, ay + ah - 4, 10, 18, t, 1.5, P.terra, P.brLt, P.brHi);
  }

  /* === 11. AMBIANCE : ARCHE, FAISCEAUX SOLAIRES, HALOS & POUSSIÈRES D'OR === */
  function drawAtmosphere(rc, th) {
    if (!rc || !rc.ctx) return;
    const ctx = rc.ctx, s = rc.session, lm = s && s.landmarks;
    const w = rc.viewW || rc.VIEW_W || 448, h = rc.viewH || rc.VIEW_H || 352;
    const cx = rc.camX || 0, cy = rc.camY || 0, t = rc.t || 0;
    const p = osc(t, 2.0, 0.3), alive = isBossAlive(s, null);

    // Arche du Seuil Royal au Sud
    if (lm && lm.entryArch) drawEntryArch(ctx, lm.entryArch, cx, cy, t, w);

    // Faisceaux solaires plongeants sur le Trône & sur le Sceau du Boss
    const beams = [
      { bx: 15.5 * T - cx, by: 0, bw: 96, bh: 11 * T - cy, alpha: 0.16 + 0.05 * p },
      { bx: 15.5 * T - cx, by: 0, bw: 118, bh: 16 * T - cy, alpha: (alive ? 0.14 : 0.09) + 0.04 * p }
    ];
    for (let i = 0; i < beams.length; i++) {
      const bm = beams[i];
      if (bm.bh <= 20) continue;
      const g = ctx.createLinearGradient(bm.bx, bm.by, bm.bx, bm.bh);
      g.addColorStop(0, `rgba(255,244,196,${bm.alpha.toFixed(2)})`);
      g.addColorStop(0.65, `rgba(255,232,148,${(bm.alpha * 0.45).toFixed(2)})`);
      g.addColorStop(1, "rgba(255,232,148,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(bm.bx - bm.bw * 0.35, bm.by);
      ctx.lineTo(bm.bx + bm.bw * 0.35, bm.by);
      ctx.lineTo(bm.bx + bm.bw * 0.65, bm.bh);
      ctx.lineTo(bm.bx - bm.bw * 0.65, bm.bh);
      ctx.closePath(); ctx.fill();
    }

    // Halos du Grand Trône Solaire
    if (lm && lm.throne) {
      const tb = lm.throne, tx = ((tb.x0 + tb.x1 + 1) * 0.5) * T - cx, ty = (tb.y0 + 1.5) * T - cy;
      drawGlow(ctx, tx, ty, 118 + p * 12, P.sunRgb, (alive ? 0.22 : 0.14) + 0.06 * p);
      drawGlow(ctx, tx, ty + 6, 72 + p * 8, "66,198,217", (alive ? 0.16 : 0.09) + 0.05 * p);
    }
    // Halos des 4 Tours Solaires d'angle
    if (lm && lm.cornerTowers) {
      for (let i = 0; i < lm.cornerTowers.length; i++) {
        const tw = lm.cornerTowers[i];
        const rgb = tw.variant === "north" ? "66,198,217" : "74,184,125";
        drawGlow(ctx, ((tw.x0 + tw.x1 + 1) * 0.5) * T - cx, (tw.y0 + 0.9) * T - cy, 82 + p * 8, rgb, 0.15 + 0.05 * p);
        drawGlow(ctx, ((tw.x0 + tw.x1 + 1) * 0.5) * T - cx, tw.y0 * T - cy, 46 + p * 5, P.sunRgb, 0.18 + 0.05 * p);
      }
    }
    // Halo du Grand Sceau Astrolabe / Boss
    if (lm && lm.sovereignArenaSeal) {
      const sx0 = (lm.sovereignArenaSeal.x + 0.5) * T - cx, sy0 = (lm.sovereignArenaSeal.y + 0.5) * T - cy;
      drawGlow(ctx, sx0, sy0, 108 + p * 10, P.sunRgb, (alive ? 0.18 : 0.10) + 0.05 * p);
      if (alive) drawGlow(ctx, sx0, sy0, 72 + p * 8, "66,198,217", 0.14 + 0.05 * p);
    }
    if (lm && lm.throneGuards) {
      for (let i = 0; i < lm.throneGuards.length; i++) {
        const gd = lm.throneGuards[i], pg = osc(t, 2.6, i * 0.9);
        drawGlow(ctx, (gd.x + 0.5) * T - cx, (gd.y + 0.2) * T - cy, 34 + pg * 4, "66,198,217", 0.11 + 0.04 * pg);
      }
    }
    if (lm && lm.throneObelisks) {
      for (let i = 0; i < lm.throneObelisks.length; i++) {
        const ob = lm.throneObelisks[i], po = osc(t, 2.9, i * 0.8);
        drawGlow(ctx, (ob.x + 0.5) * T - cx, (ob.y - 0.3) * T - cy, 38 + po * 5, P.sunRgb, 0.14 + 0.05 * po);
      }
    }
    if (lm && lm.moatSpouts) {
      for (let i = 0; i < lm.moatSpouts.length; i++) {
        const sp = lm.moatSpouts[i];
        drawGlow(ctx, (sp.x + 0.5) * T - cx, (sp.y + 0.7) * T - cy, 34 + p * 4, "168,240,247", 0.11 + 0.04 * p);
      }
    }
    // 20 particules dérivantes (poussières d'or solaire & feuilles émeraude)
    for (let i = 0; i < 20; i++) {
      const sd = (i * 2654435761) >>> 0, tw = osc(t, 1.5 + (i % 4) * 0.35, sd & 63);
      if (tw < 0.24) continue;
      const x = (((sd % w) + t * (6 + (i % 3) * 2) + Math.sin(t * 1.2 + i) * 5 - cx * 0.30) % w + w) % w;
      const y = ((((sd >>> 10) % h) + t * (i % 3 === 0 ? 5 : -3.2) - cy * 0.30) % h + h) % h;
      ctx.fillStyle = (i % 3 === 0)
        ? `rgba(140,227,168,${Math.min(0.68, (tw - 0.2) * 0.82).toFixed(2)})`
        : `rgba(255,238,168,${Math.min(0.80, (tw - 0.2) * 0.86).toFixed(2)})`;
      ctx.fillRect(Math.round(x), Math.round(y), i % 3 === 0 ? 3 : 2, 2);
    }
    void th;
  }

  RS.registerZone("ruines_trone", { drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere });

  WE.RUINES_TRONE = {
    VERSION: "V8.0-v80k",
    drawMoatSpoutsInTile, drawArenaSealInTile, drawThroneGuard, drawThroneObelisk,
    getThroneCanvas, getCornerTowerCanvas, drawArchPierTile, drawSolarBossAltar, drawEntryArch,
    drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere
  };
})();
