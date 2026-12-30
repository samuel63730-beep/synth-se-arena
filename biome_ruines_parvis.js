/* BIOME 7 — RUINES OUBLIÉES : Z7 PARVIS DE LA CITADELLE (v80i — Grand Arc 9/11 Cité Solaire)
   2 Tours-Portes de la Citadelle à coupoles dorées/turquoise, courtine crénelée en calcaire ivoire,
   Arche Triomphale médiane & Grand Portail de la Citadelle surplombants, Rosace Impériale (7×7),
   6 obélisques solaires, 8 déversoirs turquoise, bivouac lumineux, halos & poussières d'or/émeraude. */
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

  /* === 1. UTILITAIRES LOCAUX : BANNIÈRE ROYALE, PILASTRE & LANCETTE SOLAIRE === */
  function drawRoyalBanner(ctx, x, y, w, h, t, ph, pri, trim, emb) {
    const w1 = Math.sin((t || 0) * 2.3 + (ph || 0)) * 1.4;
    const w2 = Math.sin((t || 0) * 2.3 + (ph || 0) + 1.1) * 2.2;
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
    // Emblème solaire losangé en laiton clair
    const cx = x + w * 0.5 + w1 * 0.45, cy = y + h * 0.40;
    ctx.fillStyle = emb || P.brHi;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 3.2); ctx.lineTo(cx + 2.6, cy);
    ctx.lineTo(cx, cy + 3.2); ctx.lineTo(cx - 2.6, cy);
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

  function drawCitadelLancet(o, x, y, w, h, goldTone) {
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
    fr(o, "rgba(255,254,242,0.52)", x + 3, y + 5, 2, Math.max(4, h - 10));
    o.restore();
  }

  /* === 2. DÉVERSOIRS TURQUOISE DES BASSINS MIROIRS === */
  function drawMoatSpoutsInTile(ctx, sx, sy, r, c, t, spouts) {
    if (!spouts || !spouts.length) return;
    for (let i = 0; i < spouts.length; i++) {
      const sp = spouts[i];
      if (sp.x !== c || sp.y !== r) continue;
      const p = osc(t, 3.3, i * 1.05);
      const flow = ((t || 0) * 30 + i * 7) % 16;
      // Gargouille bronze & collerette calcaire ivoire
      fr(ctx, P.ivorySh, sx + 5, sy, 22, 9);
      fr(ctx, P.ivoryHi, sx + 6, sy, 20, 4);
      fr(ctx, P.brLt, sx + 9, sy + 1, 14, 6);
      fr(ctx, P.brDk, sx + 11, sy + 3, 10, 4);
      // Chute d'eau turquoise limpide
      fr(ctx, P.wat, sx + 11, sy + 5, 10, 19);
      fr(ctx, "rgba(168,240,247,0.86)", sx + 13, sy + 5, 6, 19);
      fr(ctx, "rgba(255,255,255,0.92)", sx + 14, sy + 5 + flow * 0.85, 4, 5);
      // Écume & ondes concentriques
      el(ctx, `rgba(224,252,255,${(0.65 + 0.25 * p).toFixed(2)})`, sx + 16, sy + 24, 9 + p * 2, 4 + p);
      el(ctx, "#ffffff", sx + 16, sy + 23, 4.5, 2.2);
      ctx.strokeStyle = `rgba(168,240,247,${(0.32 + 0.24 * p).toFixed(2)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(sx + 16, sy + 24, 12 + p * 3.2, 5.4 + p * 1.2, 0, 0, 6.2832); ctx.stroke();
    }
  }

  /* === 3. SOL : EAU TURQUOISE DES BASSINS MIROIRS & OMBRES SOUS PONTS === */
  function drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, th) {
    if (tile !== T_HAZARD) return false;
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    RS.drawSolarWater(ctx, sx, sy, r, c, t, nb, th, s);
    fr(ctx, "rgba(12,78,94,0.12)", sx, sy, T, T);
    const h = tileHash(r, c, 709);
    if ((r + c) % 2 === 0) {
      const drift = ((t || 0) * 14 + (h % 20)) % 32;
      const ly = sy + 7 + (h % 15);
      fr(ctx, "rgba(168,240,247,0.28)", sx + drift, ly, Math.min(10, T - drift), 1.5);
      if (h % 3 === 0) fr(ctx, "rgba(255,244,192,0.26)", sx + ((drift + 11) % 27), ly - 2, 4, 1);
    }
    // Ombre portée douce sous les ponts droits
    if (s && getCell(s, r - 1, c) === T_BRIDGE) {
      fr(ctx, "rgba(8,40,54,0.42)", sx, sy, T, 8);
      fr(ctx, "rgba(15,109,130,0.22)", sx, sy + 8, T, 4);
    }
    if (s && getCell(s, r, c - 1) === T_BRIDGE) {
      fr(ctx, "rgba(8,40,54,0.34)", sx, sy, 6, T);
      fr(ctx, "rgba(15,109,130,0.18)", sx + 6, sy, 4, T);
    }
    if (s && getCell(s, r, c + 1) === T_BRIDGE) {
      fr(ctx, "rgba(8,40,54,0.22)", sx + T - 5, sy, 5, T);
    }
    if (lm && lm.moatSpouts) drawMoatSpoutsInTile(ctx, sx, sy, r, c, t, lm.moatSpouts);
    return true;
  }

  /* === 4. ROSACE IMPÉRIALE DE LA CITADELLE (7×7) === */
  function drawCitadelPlazaInTile(ctx, sx, sy, r, c, t, cp) {
    const rPx = (cp.r || 3.3) * T;
    if (Math.hypot(c - cp.x, r - cp.y) * T > rPx + T) return;
    const cx = sx + (cp.x - c) * T + 16, cy = sy + (cp.y - r) * T + 16;
    const p = osc(t, 1.9, 0.25);
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    // Dalle circulaire calcaire ivoire + double anneau bronze/laiton
    el(ctx, P.ivoryHi, cx, cy, rPx, rPx);
    ctx.strokeStyle = P.ivoryDk; ctx.lineWidth = 4.6;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 2, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brDk; ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 7, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 7, 0, 6.2832); ctx.stroke();
    // Anneau incrusté turquoise lumineux
    ctx.strokeStyle = P.watDeep; ctx.lineWidth = 8.5;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.74, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = `rgba(66,198,217,${(0.58 + 0.26 * p).toFixed(2)})`; ctx.lineWidth = 4.8;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.74, 0, 6.2832); ctx.stroke();
    // Étoile impériale à 12 pointes alternées laiton/or
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.2832, maj = (i % 3 === 0);
      ctx.fillStyle = maj ? P.brHi : (i % 2 === 0 ? P.brLt : P.br);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * rPx * (maj ? 0.92 : 0.70), cy + Math.sin(a) * rPx * (maj ? 0.92 : 0.70));
      ctx.lineTo(cx + Math.cos(a + 0.19) * rPx * 0.28, cy + Math.sin(a + 0.19) * rPx * 0.28);
      ctx.lineTo(cx + Math.cos(a - 0.19) * rPx * 0.28, cy + Math.sin(a - 0.19) * rPx * 0.28);
      ctx.closePath(); ctx.fill();
    }
    // Bague d'astrolabe tournante en laiton avec 8 cabochons émeraude/or
    ctx.save(); ctx.translate(cx, cy); ctx.rotate((t || 0) * 0.20);
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 2.2;
    ctx.setLineDash([7, 5]);
    ctx.beginPath(); ctx.arc(0, 0, rPx * 0.50, 0, 6.2832); ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.2832, px = Math.cos(a) * rPx * 0.50, py = Math.sin(a) * rPx * 0.50;
      el(ctx, P.brDk, px, py, 3.8, 3.8);
      el(ctx, (i & 1) ? P.emLt : P.brHi, px, py, 2.0, 2.0);
    }
    ctx.restore();
    // Médaillon solaire émeraude & or au cœur de la Rosace
    el(ctx, P.ivory, cx, cy, rPx * 0.29, rPx * 0.29);
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.29, 0, 6.2832); ctx.stroke();
    el(ctx, P.emDk, cx, cy, rPx * 0.19, rPx * 0.19);
    el(ctx, P.em, cx, cy, rPx * 0.15, rPx * 0.15);
    el(ctx, `rgba(255,244,186,${(0.78 + 0.22 * p).toFixed(2)})`, cx, cy, rPx * 0.10, rPx * 0.10);
    drawGlow(ctx, cx, cy, rPx * 0.50, P.sunRgb, 0.14 + 0.06 * p);
    drawGlow(ctx, cx, cy, rPx * 0.34, "66,198,217", 0.10 + 0.04 * p);
    ctx.restore();
  }

  /* === 5. FOYER DU BIVOUAC & OBÉLISQUES SOLAIRES === */
  function drawBivouacHearth(ctx, sx, sy, t) {
    const p = osc(t, 4.0, 0.6);
    drawShadow(ctx, sx + 16, sy + 20, 18, 12, 0.22);
    // Couronne de pierres calcaires ivoire & laiton autour du campement
    el(ctx, P.ivorySh, sx + 16, sy + 20, 17, 11.5);
    el(ctx, P.ivoryHi, sx + 16, sy + 19, 15.5, 10.2);
    ctx.strokeStyle = P.br; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(sx + 16, sy + 19, 15.5, 10.2, 0, 0, 6.2832); ctx.stroke();
    // Foyer central doux et braises dorées (garde une excellente lisibilité joueur/UI)
    el(ctx, "rgba(122,90,43,0.45)", sx + 16, sy + 19, 8.5, 5.5);
    el(ctx, `rgba(255,204,96,${(0.45 + 0.28 * p).toFixed(2)})`, sx + 16, sy + 18, 6.2 + p * 0.8, 3.8 + p * 0.5);
    el(ctx, "rgba(255,248,214,0.88)", sx + 16, sy + 17, 2.8, 1.8);
    drawGlow(ctx, sx + 16, sy + 18, 32 + p * 5, "255,212,112", 0.20 + 0.08 * p);
  }

  function drawCitadelObelisk(ctx, sx, sy, r, c, t) {
    const p = osc(t, 2.8, c * 0.7 + r * 0.5);
    const fl = Math.sin((t || 0) * 3.1 + c + r) * 1.4;
    drawShadow(ctx, sx + 16, sy + 28, 11, 4.8, 0.30);
    // Socle étagé en calcaire ivoire & bronze
    fr(ctx, P.ivorySh, sx + 6, sy + 23, 20, 6);
    fr(ctx, P.ivoryDk, sx + 8, sy + 18, 16, 6);
    fr(ctx, P.ivoryHi, sx + 7, sy + 17, 18, 2);
    fr(ctx, P.br, sx + 9, sy + 15, 14, 3);
    // Fût effilé cannelé ivoire avec incrustations turquoise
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
    // Arête éclairée
    ctx.fillStyle = "#fbf6e6";
    ctx.beginPath();
    ctx.moveTo(sx + 11, sy + 15); ctx.lineTo(sx + 15, sy + 15);
    ctx.lineTo(sx + 15.5, sy - 5); ctx.lineTo(sx + 14, sy - 5);
    ctx.closePath(); ctx.fill();
    // Bandes laiton & cabochons turquoise
    fr(ctx, P.brLt, sx + 12, sy + 8, 8, 2);
    fr(ctx, P.brLt, sx + 13, sy + 1, 6, 2);
    el(ctx, `rgba(66,198,217,${(0.75 + 0.25 * p).toFixed(2)})`, sx + 16, sy + 5, 2.0, 2.4);
    el(ctx, `rgba(66,198,217,${(0.65 + 0.25 * p).toFixed(2)})`, sx + 16, sy + 12, 2.2, 2.0);
    // Pyramidion doré au sommet
    ctx.fillStyle = P.brDk;
    ctx.beginPath(); ctx.moveTo(sx + 12, sy - 5); ctx.lineTo(sx + 20, sy - 5); ctx.lineTo(sx + 16, sy - 14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.brLt;
    ctx.beginPath(); ctx.moveTo(sx + 13, sy - 6); ctx.lineTo(sx + 19, sy - 6); ctx.lineTo(sx + 16, sy - 13); ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.brHi;
    ctx.beginPath(); ctx.moveTo(sx + 13, sy - 6); ctx.lineTo(sx + 16, sy - 6); ctx.lineTo(sx + 16, sy - 13); ctx.closePath(); ctx.fill();
    ctx.restore();
    // Étincelle solaire flottante au-dessus du pyramidion
    el(ctx, `rgba(255,232,148,${(0.72 + 0.28 * p).toFixed(2)})`, sx + 16, sy - 16 + fl, 2.8 + p * 0.6, 2.8 + p * 0.6);
    el(ctx, "#fffbe6", sx + 16, sy - 16 + fl, 1.3, 1.3);
    drawGlow(ctx, sx + 16, sy - 14, 24 + p * 5, P.sunRgb, 0.20 + 0.08 * p);
  }

  function drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th) {
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    if (lm) {
      if (lm.citadelPlaza && isPathTile(tile)) drawCitadelPlazaInTile(ctx, sx, sy, r, c, t, lm.citadelPlaza);
      if (tile === T_CAMP && lm.bivouacSpot && lm.bivouacSpot.x === c && lm.bivouacSpot.y === r) {
        drawBivouacHearth(ctx, sx, sy, t);
      }
      if (lm.citadelObelisks) {
        for (let i = 0; i < lm.citadelObelisks.length; i++) {
          const ob = lm.citadelObelisks[i];
          if (ob && ob.x === c && ob.y === r) drawCitadelObelisk(ctx, sx, sy, r, c, t);
        }
      }
    }
    void th;
    // Laisse biome_ruines_solar.js dessiner arbres, DECAL_MAP, anneau camp et scatter
    return false;
  }

  /* === 6. TOURS-PORTES DE LA CITADELLE (OFFSCREEN 128×128) === */
  const _towerCache = Object.create(null);
  function getCitadelTowerCanvas(b, side) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const rdy = ready("r7.w_wall_f0") ? 1 : 0;
    const sig = `ct_${side}_${b.x0},${b.y0},${b.x1},${b.y1},${rdy}`;
    if (_towerCache[side] && _towerCache[side].sig === sig) return _towerCache[side].canvas;

    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5), rBot = 52, fTop = 62;
    const isWest = side === "west";

    // Corps maçonnerie calcaire ivoire
    fr(o, P.ivoryMid, 0, rBot, w, h - rBot);
    for (let ty = rBot; ty < h; ty += 32) {
      for (let tx = 0; tx < w; tx += 32) {
        const ki = ((tx / 32 | 0) + (ty / 32 | 0)) % 3;
        if (!spr(o, "r7.w_wall_f" + ki, tx, ty, 32, 32)) fr(o, ki & 1 ? P.ivory : P.ivoryHi, tx, ty, 32, 32);
      }
    }
    fr(o, "rgba(255,246,222,0.42)", 0, rBot, w, h - rBot);
    for (let ry = rBot + 10; ry < h; ry += 10) fr(o, "rgba(159,143,116,0.34)", 0, ry, w, 1);

    // Terrasse en tuiles terre cuite & créneaux ivoire/laiton
    fr(o, P.ivoryDk, 0, 14, w, rBot - 12);
    fr(o, P.terraDk, 2, 18, w - 4, rBot - 18);
    fr(o, P.terra, 4, 20, w - 8, rBot - 22);
    for (let ry = 23; ry < rBot - 4; ry += 7) {
      fr(o, ry % 14 === 0 ? "#cf8250" : P.terra, 4, ry, w - 8, 5);
      fr(o, P.terraDk, 4, ry + 5, w - 8, 2);
    }
    // Touches de mousse émeraude sur le toit
    fr(o, "rgba(45,138,94,0.44)", 10, 29, 20, 6); fr(o, "rgba(140,227,168,0.28)", 12, 30, 9, 3);
    fr(o, "rgba(45,138,94,0.40)", w - 30, 35, 18, 5);

    // Merlons crénelés coiffés de laiton
    for (let mx = 2; mx < w - 6; mx += 16) {
      fr(o, P.ivorySh, mx, 6, 12, 12);
      fr(o, P.ivoryHi, mx + 1, 7, 10, 8);
      fr(o, P.brLt, mx, 6, 12, 2);
    }
    fr(o, P.br, 0, 17, w, 3); fr(o, P.brHi, 0, 17, w, 1);
    fr(o, P.ivorySh, 0, rBot - 2, w, 4); fr(o, P.ivoryHi, 2, rBot - 1, w - 4, 2);
    fr(o, P.br, 0, rBot + 2, w, 3); fr(o, P.brHi, 0, rBot + 2, w, 1);

    // Grande coupole côtelée turquoise/émeraude (Ouest) ou turquoise/or (Est) à flèche solaire
    const dW = 72, dH = 38, dB = 47;
    o.save();
    o.fillStyle = P.brDk; o.beginPath(); o.ellipse(cx, dB, dW * 0.5 + 3, dH + 2, 0, Math.PI, 0); o.fill();
    const dg = o.createRadialGradient(cx - 10, dB - 20, 4, cx, dB - 6, 44);
    if (isWest) {
      dg.addColorStop(0, P.emHi); dg.addColorStop(0.32, P.watLt); dg.addColorStop(0.72, P.wat); dg.addColorStop(1, P.watDeep);
    } else {
      dg.addColorStop(0, "#fff2c2"); dg.addColorStop(0.30, P.watHi); dg.addColorStop(0.68, P.wat); dg.addColorStop(1, P.watDeep);
    }
    o.fillStyle = dg; o.beginPath(); o.ellipse(cx, dB, dW * 0.5, dH, 0, Math.PI, 0); o.fill();
    [-0.74, -0.38, 0, 0.38, 0.74].forEach(f => {
      o.strokeStyle = f === 0 ? P.brHi : P.brLt;
      o.lineWidth = f === 0 ? 2.4 : 1.5;
      o.beginPath(); o.moveTo(cx, dB - dH);
      o.quadraticCurveTo(cx + f * dW * 0.56, dB - dH * 0.50, cx + f * dW * 0.46, dB);
      o.stroke();
    });
    // Tambour de coupole en ivoire & anneau or
    fr(o, P.ivory, cx - dW * 0.5 - 3, dB - 2, dW + 6, 8);
    fr(o, P.br, cx - dW * 0.5 - 4, dB - 3, dW + 8, 2);
    fr(o, P.brLt, cx - dW * 0.5 - 4, dB + 5, dW + 8, 2);
    // Flèche & disque solaire dorés
    fr(o, P.brLt, cx - 2, dB - dH - 9, 4, 9);
    el(o, P.brDk, cx, dB - dH - 8, 5.2, 5.2);
    el(o, P.brHi, cx, dB - dH - 8, 3.0, 3.0);
    o.restore();

    // Frise géométrique, 4 pilastres cannelés & 2 lancettes vitrées
    fr(o, P.ivoryDk, 0, rBot + 5, w, 6);
    for (let gx = 6; gx < w - 8; gx += 14) {
      fr(o, isWest ? P.em : P.terra, gx, rBot + 6, 8, 4);
      fr(o, P.brHi, gx + 2, rBot + 7, 4, 2);
    }
    [4, 34, w - 44, w - 14].forEach(px => drawIvoryPilaster(o, px, fTop - 2, 10, h - fTop));
    drawCitadelLancet(o, 18, fTop + 10, 12, 26, true);
    drawCitadelLancet(o, w - 30, fTop + 10, 12, 26, false);

    // Niche centrale en bronze avec emblème solaire rayonnant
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
    el(o, P.brDk, cx, dy - 2, 6.2, 6.2);
    el(o, P.brHi, cx, dy - 2, 3.6, 3.6);
    o.restore();

    // Lierre émeraude tombant sur la maçonnerie
    [[12, rBot + 6, 7, 18], [w - 19, rBot + 6, 7, 21]].forEach(([vx, vy, vw, vh]) => {
      fr(o, P.emDk, vx, vy, vw, vh); fr(o, P.emLt, vx + 2, vy + 2, vw - 4, vh - 5);
    });
    fr(o, P.ivorySh, 0, h - 3, w, 3);
    _towerCache[side] = { sig, canvas: cv };
    return cv;
  }

  /* === 7. PILIERS D'ARCHE TRIOMPHALE & COURTINE CRÉNELÉE === */
  function findArchPier(s, r, c) {
    const ar = s && s.landmarks && s.landmarks.citadelArches;
    if (!ar) return null;
    for (let i = 0; i < ar.length; i++) {
      if (ar[i].leftPier && inBox(ar[i].leftPier, c, r, 0)) return { side: "L", box: ar[i].leftPier };
      if (ar[i].rightPier && inBox(ar[i].rightPier, c, r, 0)) return { side: "R", box: ar[i].rightPier };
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

  function drawCurtainWallTile(ctx, sx, sy, r, c, cw) {
    const h = tileHash(r, c, 859);
    if (r === cw.y0) {
      fr(ctx, P.ivoryMid, sx, sy, T, T);
      spr(ctx, "r7.w_ramp_t", sx, sy, T, T);
      fr(ctx, "rgba(255,246,222,0.34)", sx, sy, T, T);
      fr(ctx, "#fbf5e4", sx, sy, T, 2);
      // 2 merlons crénelés coiffés de laiton
      fr(ctx, P.ivorySh, sx + 2, sy + 3, 12, 10);
      fr(ctx, P.ivoryHi, sx + 3, sy + 4, 10, 7);
      fr(ctx, P.brLt, sx + 2, sy + 3, 12, 2);
      fr(ctx, P.ivorySh, sx + 18, sy + 3, 12, 10);
      fr(ctx, P.ivoryHi, sx + 19, sy + 4, 10, 7);
      fr(ctx, P.brLt, sx + 18, sy + 3, 12, 2);
      fr(ctx, P.br, sx, sy + T - 3, T, 3);
      fr(ctx, P.brHi, sx, sy + T - 3, T, 1);
      if (h % 5 === 0) sprClean(ctx, "r7.em_bush_0", sx + 6, sy + 10, 20, 16);
    } else {
      fr(ctx, P.ivorySh, sx, sy, T, T);
      if (!spr(ctx, "r7.w_wall_f" + (h % 3), sx, sy, T, T)) fr(ctx, P.ivoryMid, sx, sy, T, T);
      fr(ctx, "rgba(250,240,214,0.34)", sx, sy, T, T);
      fr(ctx, "rgba(92,80,64,0.22)", sx, sy + 10, T, 1);
      fr(ctx, "rgba(92,80,64,0.22)", sx, sy + 21, T, 1);
      fr(ctx, P.brLt, sx, sy, T, 2);
      fr(ctx, P.ivorySh, sx, sy + T - 3, T, 3);
      if (c % 2 === 0) {
        drawCitadelLancet(ctx, sx + 11, sy + 6, 10, 18, c % 4 === 0);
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
    const towers = [
      { b: lm.westCitadelTower, side: "west", pri: P.em },
      { b: lm.eastCitadelTower, side: "east", pri: P.terra }
    ];
    for (let i = 0; i < towers.length; i++) {
      const it = towers[i];
      if (it.b && inBox(it.b, c, r, 0)) {
        const b = it.b, cv = getCitadelTowerCanvas(b, it.side);
        if (cv) {
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(cv, (c - b.x0) * T, (r - b.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
        } else { fr(ctx, P.ivory, sx, sy, T, T); fr(ctx, P.brLt, sx, sy, T, 2); }
        // Bannières royales flottantes en temps réel sur les angles bas
        if (r === b.y1 - 1 && (c === b.x0 || c === b.x1)) {
          drawRoyalBanner(ctx, sx + 10, sy + 4, 12, 21, t, c * 0.7 + i, it.pri, P.brLt, P.brHi);
        }
        // Scintillement solaire vivant à la pointe de chaque coupole
        if (r === b.y0 && (c === b.x0 + 1 || c === b.x0 + 2)) {
          const p = osc(t, 4.2, i * 1.4 + c * 0.5), fx = c === b.x0 + 1 ? sx + 32 : sx;
          el(ctx, `rgba(255,232,148,${(0.45 + 0.30 * p).toFixed(2)})`, fx, sy + 4, 6 + p * 1.5, 6 + p * 1.5);
          el(ctx, "#fffbe6", fx, sy + 4, 2.5, 2.5);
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

  /* === 8. RELIEF : HALOS DISCRETS SUR LES PASSAGES & ESCALIERS === */
  function drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, ex) {
    if (tile === T_PASSAGE && ex && ex.psgInfo) {
      const t = (rc && rc.t) || 0, p = osc(t, 2.6, r * 0.5 + c * 0.6);
      if (ex.psgInfo.kind === "stair_up") drawGlow(ctx, sx + 16, sy + 16, 22, P.sunRgb, 0.16 + 0.06 * p);
      else drawGlow(ctx, sx + 16, sy + 16, 18, "66,198,217", 0.12 + 0.05 * p);
    }
    void th;
    return false; // Laisse biome_ruines_solar.js dessiner herbes interactives et chevrons dorés
  }

  /* === 9. ARCHES SURPLOMBANTES : ARCHE TRIOMPHALE & GRAND PORTAIL DE LA CITADELLE === */
  function drawCitadelArch(ctx, ar, camX, camY, t, viewW) {
    const x0 = ar.x0 * T - camX, x1 = (ar.x1 + 1) * T - camX, pw = x1 - x0;
    const isGate = ar.style === "citadel_gate";
    const ay = (ar.y0 - 1) * T - camY + (isGate ? 2 : 5);
    const ah = isGate ? 44 : 38, cx = (x0 + x1) * 0.5;
    if (x1 < -40 || x0 > (viewW || 448) + 40) return;

    // Ombre portée douce sous l'arche
    fr(ctx, "rgba(64,54,36,0.24)", x0 + 60, ay + ah + 14, pw - 120, 12);
    // Merlons crénelés couronnant l'arche
    for (let mx = x0 + 4; mx < x1 - 12; mx += 18) {
      fr(ctx, P.ivorySh, mx, ay - 9, 12, 10);
      fr(ctx, P.ivoryHi, mx + 1, ay - 8, 10, 7);
      fr(ctx, P.brLt, mx, ay - 9, 12, 2);
    }
    // Architrave calcaire ivoire & double corniche laiton
    fr(ctx, P.ivorySh, x0 - 4, ay - 2, pw + 8, ah + 4);
    fr(ctx, P.ivory, x0, ay, pw, ah - 2);
    fr(ctx, P.ivoryHi, x0, ay, pw, 6);
    fr(ctx, P.br, x0 - 3, ay - 2, pw + 6, 3);
    fr(ctx, P.brHi, x0, ay - 2, pw, 1);

    // Frise impériale terre cuite / turquoise / laiton
    fr(ctx, isGate ? P.watDeep : P.terra, x0 + 4, ay + 10, pw - 8, isGate ? 10 : 8);
    for (let x = x0 + 10; x < x1 - 12; x += 18) {
      fr(ctx, isGate ? P.watHi : P.emLt, x, ay + 12, 10, isGate ? 5 : 4);
      fr(ctx, P.brHi, x + 3, ay + 13, 4, 2);
    }
    fr(ctx, P.br, x0 - 2, ay + (isGate ? 22 : 19), pw + 4, 4);
    fr(ctx, P.brHi, x0, ay + (isGate ? 22 : 19), pw, 1);
    fr(ctx, P.ivoryDk, x0, ay + (isGate ? 26 : 23), pw, isGate ? 16 : 13);
    for (let x = x0 + 6; x < x1 - 8; x += 10) fr(ctx, P.ivoryHi, x, ay + (isGate ? 30 : 26), 5, 5);

    // Emblème central : Couronne solaire rayonnante (Portail) ou Bouclier solaire (Arche Triomphale)
    const p = osc(t, 1.9, isGate ? 0.6 : 0);
    const cy = ay + (isGate ? 11 : 13), rO = isGate ? 22 : 18;
    if (isGate) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((t || 0) * 0.16);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * 6.2832;
        ctx.fillStyle = (i & 1) ? P.brLt : P.brHi;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * (rO + 9), Math.sin(a) * (rO + 9));
        ctx.lineTo(Math.cos(a + 0.18) * (rO - 2), Math.sin(a + 0.18) * (rO - 2));
        ctx.lineTo(Math.cos(a - 0.18) * (rO - 2), Math.sin(a - 0.18) * (rO - 2));
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
    el(ctx, P.ivorySh, cx, cy, rO, rO);
    el(ctx, P.brDk, cx, cy, rO - 2.5, rO - 2.5);
    el(ctx, P.brLt, cx, cy, rO - 5.5, rO - 5.5);
    el(ctx, `rgba(255,232,148,${(0.76 + 0.24 * p).toFixed(2)})`, cx, cy, (isGate ? 11 : 8) + p, (isGate ? 11 : 8) + p);
    el(ctx, isGate ? P.watHi : "#fffbe6", cx, cy, isGate ? 5.2 : 3.6, isGate ? 5.2 : 3.6);
    drawGlow(ctx, cx, cy, (isGate ? 58 : 42) + p * 7, P.sunRgb, (isGate ? 0.24 : 0.18) + 0.06 * p);

    // Guirlandes de lierre émeraude & bannières royales flottantes
    [x0 + 14, x1 - 24].forEach((vx, i) => {
      const vh = 13 + i * 5;
      fr(ctx, P.emDk, vx, ay + ah - 2, 9, vh);
      fr(ctx, P.emLt, vx + 2, ay + ah, 5, vh - 4);
    });
    drawRoyalBanner(ctx, x0 + 38, ay + ah - 4, 10, 18, t, 0.2, P.em, P.brLt, P.brHi);
    drawRoyalBanner(ctx, x1 - 48, ay + ah - 4, 10, 18, t, 1.4, P.terra, P.brLt, P.brHi);
  }

  /* === 10. AMBIANCE : ARCHES, HALOS & POUSSIÈRES D'OR / ÉMERAUDE === */
  function drawAtmosphere(rc, th) {
    if (!rc || !rc.ctx) return;
    const ctx = rc.ctx, s = rc.session, lm = s && s.landmarks;
    const w = rc.viewW || rc.VIEW_W || 448, h = rc.viewH || rc.VIEW_H || 352;
    const cx = rc.camX || 0, cy = rc.camY || 0, t = rc.t || 0;
    const p = osc(t, 2.0, 0.3);
    // 1. Arche Triomphale & Grand Portail de la Citadelle
    if (lm && lm.citadelArches) {
      for (let i = 0; i < lm.citadelArches.length; i++) {
        drawCitadelArch(ctx, lm.citadelArches[i], cx, cy, t, w);
      }
    }
    // 2. Halos des 2 Tours-Portes de la Citadelle
    if (lm && lm.westCitadelTower) {
      const b = lm.westCitadelTower;
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y0 + 0.9) * T - cy, 86 + p * 8, "74,184,125", 0.16 + 0.05 * p);
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, b.y0 * T - cy, 46 + p * 5, P.sunRgb, 0.18 + 0.06 * p);
    }
    if (lm && lm.eastCitadelTower) {
      const b = lm.eastCitadelTower;
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y0 + 0.9) * T - cy, 86 + p * 8, "66,198,217", 0.16 + 0.05 * p);
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, b.y0 * T - cy, 46 + p * 5, P.sunRgb, 0.18 + 0.06 * p);
    }
    // 3. Rosace Impériale, foyer du Bivouac, 6 obélisques & 8 déversoirs
    if (lm && lm.citadelPlaza) {
      drawGlow(ctx, (lm.citadelPlaza.x + 0.5) * T - cx, (lm.citadelPlaza.y + 0.5) * T - cy, 84 + p * 8, P.sunRgb, 0.13 + 0.05 * p);
    }
    if (lm && lm.bivouacSpot) {
      drawGlow(ctx, (lm.bivouacSpot.x + 0.5) * T - cx, (lm.bivouacSpot.y + 0.5) * T - cy, 52 + p * 6, "255,204,102", 0.16 + 0.06 * p);
    }
    if (lm && lm.citadelObelisks) {
      for (let i = 0; i < lm.citadelObelisks.length; i++) {
        const ob = lm.citadelObelisks[i], po = osc(t, 3.0, i * 0.8);
        drawGlow(ctx, (ob.x + 0.5) * T - cx, (ob.y - 0.3) * T - cy, 38 + po * 5, P.sunRgb, 0.14 + 0.05 * po);
      }
    }
    if (lm && lm.moatSpouts) {
      for (let i = 0; i < lm.moatSpouts.length; i++) {
        const sp = lm.moatSpouts[i];
        drawGlow(ctx, (sp.x + 0.5) * T - cx, (sp.y + 0.7) * T - cy, 34 + p * 4, "168,240,247", 0.10 + 0.04 * p);
      }
    }
    // 4. 16 particules dérivantes (poussières d'or solaire & feuilles émeraude)
    for (let i = 0; i < 16; i++) {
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

  RS.registerZone("ruines_bastion", { drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere });

  WE.RUINES_PARVIS = {
    VERSION: "V8.0-v80i",
    drawMoatSpoutsInTile, drawCitadelPlazaInTile, drawBivouacHearth, drawCitadelObelisk,
    getCitadelTowerCanvas, drawArchPierTile, drawCurtainWallTile, drawCitadelArch,
    drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere
  };
})();
