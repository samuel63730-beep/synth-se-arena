/* BIOME 7 — RUINES OUBLIÉES : Z6 GALERIE DES ENGRENAGES (v80h — Grand Arc 8/11 Cité Solaire)
   Pavillon du Balancier NO (balancier animé), Tour des Transmissions NE (engrenages couplés),
   2 cloisons d'ivoire & laiton, 2 arches horlogères surplombantes, Grand Mécanisme Solaire (7×7),
   5 engrenages encastrés, arbres de transmission, 2 roues à aubes, 5 déversoirs turquoise,
   4 puits de lumière (oculi), halos & poussières d'or / turquoise / émeraude. */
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
  const drawGear = RS.drawBrassGear || (() => {});

  /* === 1. UTILITAIRES LOCAUX : BANNIÈRE, PILASTRE & LANCETTE HORLOGÈRE === */
  function drawBannerCloth(ctx, x, y, w, h, t, ph, pri, trim, emb) {
    const w1 = Math.sin((t || 0) * 2.4 + (ph || 0)) * 1.3;
    const w2 = Math.sin((t || 0) * 2.4 + (ph || 0) + 1.1) * 2.1;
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

  function drawClockworkLancet(o, x, y, w, h, turquoise) {
    fr(o, P.ivorySh, x - 2, y + 2, w + 4, h);
    fr(o, P.ivoryHi, x - 1, y + 1, w + 2, h);
    fr(o, P.brLt, x - 2, y + h, w + 4, 3);
    o.save();
    o.fillStyle = P.brDk;
    o.beginPath(); o.arc(x + w * 0.5, y + w * 0.5, w * 0.5 + 1, Math.PI, 0);
    o.lineTo(x + w + 1, y + h); o.lineTo(x - 1, y + h); o.closePath(); o.fill();
    const g = o.createLinearGradient(x, y, x, y + h);
    if (turquoise) {
      g.addColorStop(0, P.watHi); g.addColorStop(0.45, P.watLt); g.addColorStop(1, P.watDeep);
    } else {
      g.addColorStop(0, "#fffbe0"); g.addColorStop(0.45, P.brHi); g.addColorStop(1, P.br);
    }
    o.fillStyle = g;
    o.beginPath(); o.arc(x + w * 0.5, y + w * 0.5, Math.max(1, w * 0.5 - 1), Math.PI, 0);
    o.lineTo(x + w - 1, y + h - 1); o.lineTo(x + 1, y + h - 1); o.closePath(); o.fill();
    const mx = Math.round(x + w * 0.5);
    fr(o, P.brDk, mx - 1, y + 2, 2, h - 2);
    fr(o, P.brDk, x + 1, y + Math.floor(h * 0.48), w - 2, 2);
    fr(o, "rgba(255,254,240,0.52)", x + 3, y + 5, 2, Math.max(4, h - 10));
    o.restore();
  }

  /* === 2. ROUES À AUBES EN LAITON & CÈDRE + DÉVERSOIRS TURQUOISE === */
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
      el(ctx, P.watLt, 0, 0, 4.2, 4.2);
      el(ctx, P.brHi, -1, -1, 2.0, 2.0);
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
      fr(ctx, P.ivorySh, sx + 5, sy, 22, 9);
      fr(ctx, P.ivoryHi, sx + 6, sy, 20, 4);
      fr(ctx, P.brLt, sx + 9, sy + 1, 14, 6);
      fr(ctx, P.brDk, sx + 11, sy + 3, 10, 4);
      fr(ctx, P.wat, sx + 11, sy + 5, 10, 19);
      fr(ctx, "rgba(168,240,247,0.84)", sx + 13, sy + 5, 6, 19);
      fr(ctx, "rgba(255,255,255,0.90)", sx + 14, sy + 5 + flow * 0.85, 4, 5);
      el(ctx, `rgba(224,252,255,${(0.65 + 0.25 * p).toFixed(2)})`, sx + 16, sy + 24, 9 + p * 2, 4 + p);
      el(ctx, "#ffffff", sx + 16, sy + 23, 4.5, 2.2);
      ctx.strokeStyle = `rgba(168,240,247,${(0.32 + 0.24 * p).toFixed(2)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(sx + 16, sy + 24, 12 + p * 3.2, 5.4 + p * 1.2, 0, 0, 6.2832); ctx.stroke();
    }
  }

  /* === 3. SOL : BASSINS DE TURBINES TURQUOISE & OMBRES SOUS PONTS === */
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

  /* === 4. ARBRES DE TRANSMISSION, ENGRENAGES ENCASTRÉS & GRAND MÉCANISME === */
  function drawTransmissionShaftsInTile(ctx, sx, sy, r, c, t, shafts) {
    if (!shafts || !shafts.length) return;
    for (let i = 0; i < shafts.length; i++) {
      const sh = shafts[i];
      if (!inBox(sh, c, r, 0)) continue;
      const pulsePos = (((t || 0) * 42 + i * 17) % 32);
      if (sh.orient === "h") {
        fr(ctx, P.ivorySh, sx, sy + 10, T, 12);
        fr(ctx, "#2b251c", sx, sy + 12, T, 8);
        fr(ctx, P.brDk, sx, sy + 13, T, 6);
        fr(ctx, P.br, sx, sy + 14, T, 3);
        fr(ctx, P.brHi, sx, sy + 14, T, 1);
        for (let cx0 = 4; cx0 < T; cx0 += 12) {
          fr(ctx, P.ivoryDk, sx + cx0, sy + 11, 3, 10);
          fr(ctx, P.brLt, sx + cx0 + 1, sy + 12, 1, 8);
        }
        fr(ctx, "rgba(66,198,217,0.82)", sx + pulsePos, sy + 15, Math.min(6, T - pulsePos), 2);
        fr(ctx, "#fff6d6", sx + ((pulsePos + 2) % 28), sy + 15, 2, 1);
      } else {
        fr(ctx, P.ivorySh, sx + 10, sy, 12, T);
        fr(ctx, "#2b251c", sx + 12, sy, 8, T);
        fr(ctx, P.brDk, sx + 13, sy, 6, T);
        fr(ctx, P.br, sx + 14, sy, 3, T);
        fr(ctx, P.brHi, sx + 14, sy, 1, T);
        for (let cy0 = 4; cy0 < T; cy0 += 12) {
          fr(ctx, P.ivoryDk, sx + 11, sy + cy0, 10, 3);
          fr(ctx, P.brLt, sx + 12, sy + cy0 + 1, 8, 1);
        }
        fr(ctx, "rgba(66,198,217,0.82)", sx + 15, sy + pulsePos, 2, Math.min(6, T - pulsePos));
        fr(ctx, "#fff6d6", sx + 15, sy + ((pulsePos + 2) % 28), 1, 2);
      }
    }
  }

  function drawFloorGearsInTile(ctx, sx, sy, r, c, t, gears) {
    if (!gears || !gears.length) return;
    for (let i = 0; i < gears.length; i++) {
      const g = gears[i], rPx = (g.r || 1.2) * T;
      if (Math.hypot(c - g.x, r - g.y) * T > rPx + T) continue;
      const cx = sx + (g.x - c) * T + 16, cy = sy + (g.y - r) * T + 16;
      const ang = (t || 0) * (g.speed || 0.44) * (g.dir || 1) + i * 0.7;
      ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
      // Fosse circulaire encastrée en pierre sombre & anneau laiton
      el(ctx, P.ivorySh, cx, cy, rPx + 4, rPx + 4);
      el(ctx, "#202b2e", cx, cy, rPx + 1, rPx + 1);
      ctx.strokeStyle = P.brDk; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx, cy, rPx + 2.5, 0, 6.2832); ctx.stroke();
      ctx.strokeStyle = P.brLt; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(cx, cy, rPx + 2.5, 0, 6.2832); ctx.stroke();
      drawGear(ctx, cx, cy, rPx * 0.94, ang, 0.96, osc(t, 2.0, i));
      // Fin disque de verre turquoise translucide au-dessus du cœur
      el(ctx, "rgba(66,198,217,0.16)", cx, cy, rPx * 0.88, rPx * 0.88);
      el(ctx, "rgba(255,248,216,0.22)", cx - rPx * 0.25, cy - rPx * 0.25, rPx * 0.22, rPx * 0.14);
      ctx.restore();
    }
  }

  function drawHorologyPlazaInTile(ctx, sx, sy, r, c, t, hp) {
    const rPx = (hp.r || 3.15) * T;
    if (Math.hypot(c - hp.x, r - hp.y) * T > rPx + T) return;
    const cx = sx + (hp.x - c) * T + 16, cy = sy + (hp.y - r) * T + 16;
    const p = osc(t, 2.0, 0.35);
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    // Grande dalle circulaire en calcaire ivoire & double cerclage bronze/laiton
    el(ctx, P.ivoryHi, cx, cy, rPx, rPx);
    ctx.strokeStyle = P.ivoryDk; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 2, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brDk; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 7, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 7, 0, 6.2832); ctx.stroke();
    // Anneau hydraulique turquoise lumineux
    ctx.strokeStyle = P.watDeep; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.74, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = `rgba(66,198,217,${(0.58 + 0.24 * p).toFixed(2)})`; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.74, 0, 6.2832); ctx.stroke();
    // Étoile solaire à 8 branches en laiton/bronze
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.2832, maj = (i % 2 === 0);
      ctx.fillStyle = maj ? P.brLt : P.br;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * rPx * (maj ? 0.91 : 0.71), cy + Math.sin(a) * rPx * (maj ? 0.91 : 0.71));
      ctx.lineTo(cx + Math.cos(a + 0.22) * rPx * 0.28, cy + Math.sin(a + 0.22) * rPx * 0.28);
      ctx.lineTo(cx + Math.cos(a - 0.22) * rPx * 0.28, cy + Math.sin(a - 0.22) * rPx * 0.28);
      ctx.closePath(); ctx.fill();
    }
    // Grand engrenage solaire tournant + contre-roue interne inverse
    drawGear(ctx, cx, cy, rPx * 0.56, (t || 0) * 0.28, 0.94, p);
    drawGear(ctx, cx, cy, rPx * 0.34, -(t || 0) * 0.52, 0.96, 1 - p);
    // Bague d'échappement extérieure en laiton avec 6 rivets d'or
    ctx.save(); ctx.translate(cx, cy); ctx.rotate((t || 0) * 0.20);
    ctx.strokeStyle = P.brHi; ctx.lineWidth = 1.6;
    ctx.setLineDash([6, 6]);
    ctx.beginPath(); ctx.arc(0, 0, rPx * 0.65, 0, 6.2832); ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 6.2832;
      el(ctx, P.brDk, Math.cos(a) * rPx * 0.65, Math.sin(a) * rPx * 0.65, 3.6, 3.6);
      el(ctx, P.brHi, Math.cos(a) * rPx * 0.65, Math.sin(a) * rPx * 0.65, 1.9, 1.9);
    }
    ctx.restore();
    // Cœur émeraude & or pulsant
    el(ctx, P.ivory, cx, cy, rPx * 0.22, rPx * 0.22);
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.22, 0, 6.2832); ctx.stroke();
    el(ctx, P.em, cx, cy, rPx * 0.14, rPx * 0.14);
    el(ctx, `rgba(255,246,192,${(0.76 + 0.24 * p).toFixed(2)})`, cx, cy, rPx * 0.09, rPx * 0.09);
    drawGlow(ctx, cx, cy, rPx * 0.52, P.sunRgb, 0.14 + 0.06 * p);
    drawGlow(ctx, cx, cy, rPx * 0.36, "66,198,217", 0.10 + 0.05 * p);
    ctx.restore();
  }

  function drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th) {
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    if (lm) {
      if (lm.transmissionShafts) drawTransmissionShaftsInTile(ctx, sx, sy, r, c, t, lm.transmissionShafts);
      if (lm.floorGears) drawFloorGearsInTile(ctx, sx, sy, r, c, t, lm.floorGears);
      if (lm.horologyPlaza && isPathTile(tile)) drawHorologyPlazaInTile(ctx, sx, sy, r, c, t, lm.horologyPlaza);
    }
    void th;
    // Laisse biome_ruines_solar.js dessiner tous les décors standards
    return false;
  }

  /* === 5. STRUCTURES MONUMENTALES (OFFSCREEN 128×128) === */
  const _structCache = Object.create(null);

  function paintTowerBase(o, w, h, rBot) {
    fr(o, P.ivoryMid, 0, rBot, w, h - rBot);
    for (let ty = rBot; ty < h; ty += 32) {
      for (let tx = 0; tx < w; tx += 32) {
        const ki = ((tx / 32 | 0) + (ty / 32 | 0)) % 3;
        if (!spr(o, "r7.w_wall_f" + ki, tx, ty, 32, 32)) fr(o, ki & 1 ? P.ivory : P.ivoryHi, tx, ty, 32, 32);
      }
    }
    fr(o, "rgba(255,246,222,0.40)", 0, rBot, w, h - rBot);
    for (let ry = rBot + 10; ry < h; ry += 10) fr(o, "rgba(159,143,116,0.34)", 0, ry, w, 1);
    fr(o, P.ivoryDk, 0, 14, w, rBot - 12);
    fr(o, P.terraDk, 2, 18, w - 4, rBot - 18);
    fr(o, P.terra, 4, 20, w - 8, rBot - 22);
    for (let ry = 23; ry < rBot - 4; ry += 7) {
      fr(o, ry % 14 === 0 ? "#cf8250" : P.terra, 4, ry, w - 8, 5);
      fr(o, P.terraDk, 4, ry + 5, w - 8, 2);
    }
    fr(o, "rgba(45,138,94,0.44)", 10, 29, 20, 6);
    fr(o, "rgba(140,227,168,0.28)", 12, 30, 10, 3);
    fr(o, "rgba(45,138,94,0.40)", w - 32, 35, 18, 5);
    for (let mx = 2; mx < w - 6; mx += 16) {
      fr(o, P.ivorySh, mx, 6, 12, 12);
      fr(o, P.ivoryHi, mx + 1, 7, 10, 8);
      fr(o, P.brLt, mx, 6, 12, 2);
    }
    fr(o, P.br, 0, 17, w, 3); fr(o, P.brHi, 0, 17, w, 1);
    fr(o, P.ivorySh, 0, rBot - 2, w, 4); fr(o, P.ivoryHi, 2, rBot - 1, w - 4, 2);
    fr(o, P.br, 0, rBot + 2, w, 3); fr(o, P.brHi, 0, rBot + 2, w, 1);
  }

  function getPendulumPavilionCanvas(b) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const sig = `pp_${b.x0},${b.y0},${b.x1},${b.y1},${ready("r7.w_wall_f0") ? 1 : 0}`;
    if (_structCache.pend && _structCache.pend.sig === sig) return _structCache.pend.canvas;
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5), rBot = 52, fTop = 62;
    paintTowerBase(o, w, h, rBot);
    // Coupole turquoise-laiton nervurée du Pavillon du Balancier
    const dW = 68, dH = 36, dB = 46;
    o.save();
    o.fillStyle = P.brDk; o.beginPath(); o.ellipse(cx, dB, dW * 0.5 + 3, dH + 2, 0, Math.PI, 0); o.fill();
    const dg = o.createRadialGradient(cx - 10, dB - 20, 4, cx, dB - 6, 42);
    dg.addColorStop(0, P.emHi); dg.addColorStop(0.35, P.watLt); dg.addColorStop(0.72, P.wat); dg.addColorStop(1, P.watDeep);
    o.fillStyle = dg; o.beginPath(); o.ellipse(cx, dB, dW * 0.5, dH, 0, Math.PI, 0); o.fill();
    [-0.72, -0.36, 0, 0.36, 0.72].forEach(f => {
      o.strokeStyle = f === 0 ? P.brHi : P.brLt; o.lineWidth = f === 0 ? 2.2 : 1.4;
      o.beginPath(); o.moveTo(cx, dB - dH);
      o.quadraticCurveTo(cx + f * dW * 0.56, dB - dH * 0.50, cx + f * dW * 0.46, dB); o.stroke();
    });
    fr(o, P.ivory, cx - dW * 0.5 - 3, dB - 2, dW + 6, 8);
    fr(o, P.br, cx - dW * 0.5 - 4, dB - 3, dW + 8, 2);
    fr(o, P.brLt, cx - dW * 0.5 - 4, dB + 5, dW + 8, 2);
    fr(o, P.brLt, cx - 2, dB - dH - 8, 4, 8);
    el(o, P.brDk, cx, dB - dH - 9, 4.4, 4.4);
    el(o, P.brHi, cx - 0.5, dB - dH - 10, 2.1, 2.1);
    o.restore();
    // Frise horlogère, pilastres cannelés & lancettes
    fr(o, P.ivoryDk, 0, rBot + 5, w, 6);
    for (let gx = 6; gx < w - 8; gx += 14) { fr(o, P.em, gx, rBot + 6, 8, 4); fr(o, P.brHi, gx + 2, rBot + 7, 4, 2); }
    [4, 34, w - 44, w - 14].forEach(px => drawIvoryPilaster(o, px, fTop - 2, 10, h - fTop));
    drawClockworkLancet(o, 18, fTop + 10, 12, 26, true);
    drawClockworkLancet(o, w - 30, fTop + 10, 12, 26, true);
    // Arche profonde d'échappement (le balancier doré y oscille en temps réel)
    const dx = cx - 18, dw = 36, dy = fTop + 10;
    o.save();
    o.fillStyle = P.ivorySh; o.beginPath(); o.arc(cx, dy + 16, dw * 0.5 + 3, Math.PI, 0);
    o.lineTo(dx + dw + 3, h); o.lineTo(dx - 3, h); o.closePath(); o.fill();
    o.fillStyle = P.brLt; o.beginPath(); o.arc(cx, dy + 16, dw * 0.5 + 1, Math.PI, 0);
    o.lineTo(dx + dw + 1, h); o.lineTo(dx - 1, h); o.closePath(); o.fill();
    o.fillStyle = "#19242a"; o.beginPath(); o.arc(cx, dy + 16, dw * 0.5 - 2, Math.PI, 0);
    o.lineTo(dx + dw - 2, h); o.lineTo(dx + 2, h); o.closePath(); o.fill();
    // Cadran supérieur de l'échappement
    el(o, P.brDk, cx, dy + 10, 8, 8);
    el(o, P.brLt, cx, dy + 10, 5.8, 5.8);
    el(o, P.watLt, cx, dy + 10, 3.0, 3.0);
    o.restore();
    // Lierre émeraude tombant
    [[12, rBot + 6, 7, 18], [w - 19, rBot + 6, 7, 21]].forEach(([vx, vy, vw, vh]) => {
      fr(o, P.emDk, vx, vy, vw, vh); fr(o, P.emLt, vx + 2, vy + 2, vw - 4, vh - 5);
    });
    fr(o, P.ivorySh, 0, h - 3, w, 3);
    _structCache.pend = { sig, canvas: cv };
    return cv;
  }

  function getTurbineTowerCanvas(b) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const sig = `tt_${b.x0},${b.y0},${b.x1},${b.y1},${ready("r7.w_wall_f0") ? 1 : 0}`;
    if (_structCache.turb && _structCache.turb.sig === sig) return _structCache.turb.canvas;
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5), rBot = 52, fTop = 62;
    paintTowerBase(o, w, h, rBot);
    // Coupole bronze dorée nervurée & lanterne de pression turquoise
    const dW = 66, dH = 34, dB = 46;
    o.save();
    o.fillStyle = P.brDk; o.beginPath(); o.ellipse(cx, dB, dW * 0.5 + 3, dH + 2, 0, Math.PI, 0); o.fill();
    const dg = o.createRadialGradient(cx - 8, dB - 18, 4, cx, dB - 6, 40);
    dg.addColorStop(0, "#fff8d6"); dg.addColorStop(0.32, P.brHi); dg.addColorStop(0.70, P.br); dg.addColorStop(1, P.brDk);
    o.fillStyle = dg; o.beginPath(); o.ellipse(cx, dB, dW * 0.5, dH, 0, Math.PI, 0); o.fill();
    [-0.70, -0.35, 0, 0.35, 0.70].forEach(f => {
      o.strokeStyle = f === 0 ? "#fffbe6" : P.brDk; o.lineWidth = f === 0 ? 2.0 : 1.4;
      o.beginPath(); o.moveTo(cx, dB - dH);
      o.quadraticCurveTo(cx + f * dW * 0.56, dB - dH * 0.50, cx + f * dW * 0.46, dB); o.stroke();
    });
    // Oculus turquoise central sur la coupole
    el(o, P.brDk, cx, dB - 14, 9.5, 9.5);
    el(o, P.wat, cx, dB - 14, 7.2, 7.2);
    el(o, P.watHi, cx - 2, dB - 16, 3.0, 3.0);
    fr(o, P.ivory, cx - dW * 0.5 - 3, dB - 2, dW + 6, 8);
    fr(o, P.br, cx - dW * 0.5 - 4, dB - 3, dW + 8, 2);
    fr(o, P.brLt, cx - dW * 0.5 - 4, dB + 5, dW + 8, 2);
    fr(o, P.brLt, cx - 2, dB - dH - 10, 4, 10);
    el(o, P.brDk, cx, dB - dH - 11, 4.4, 4.4);
    el(o, P.watHi, cx - 0.5, dB - dH - 12, 2.2, 2.2);
    o.restore();
    // Frise & conduits verticaux de laiton encadrant le foyer mécanique
    fr(o, P.ivoryDk, 0, rBot + 5, w, 6);
    for (let gx = 6; gx < w - 8; gx += 14) { fr(o, P.wat, gx, rBot + 6, 8, 4); fr(o, P.brHi, gx + 2, rBot + 7, 4, 2); }
    [4, w - 14].forEach(px => drawIvoryPilaster(o, px, fTop - 2, 10, h - fTop));
    [17, w - 24].forEach(px => {
      fr(o, P.brDk, px, fTop + 2, 7, h - fTop - 5);
      fr(o, P.br, px + 1, fTop + 2, 5, h - fTop - 5);
      fr(o, P.brHi, px + 2, fTop + 2, 1, h - fTop - 5);
      fr(o, P.watLt, px + 2, fTop + 14, 3, 18);
      fr(o, P.ivorySh, px - 1, fTop + 34, 9, 3);
    });
    // Baie technique vitrée (les engrenages couplés y tournent en temps réel)
    fr(o, P.ivorySh, 27, fTop + 8, w - 54, h - fTop - 11);
    fr(o, P.brLt, 28, fTop + 9, w - 56, h - fTop - 13);
    fr(o, "#15262e", 30, fTop + 11, w - 60, h - fTop - 17);
    // Tubes turquoise verticaux en fond de baie
    fr(o, "rgba(66,198,217,0.32)", 34, fTop + 13, 6, h - fTop - 21);
    fr(o, "rgba(66,198,217,0.32)", w - 40, fTop + 13, 6, h - fTop - 21);
    // Lierre émeraude
    [[11, rBot + 6, 7, 16], [w - 18, rBot + 6, 7, 19]].forEach(([vx, vy, vw, vh]) => {
      fr(o, P.emDk, vx, vy, vw, vh); fr(o, P.emLt, vx + 2, vy + 2, vw - 4, vh - 5);
    });
    fr(o, P.ivorySh, 0, h - 3, w, 3);
    _structCache.turb = { sig, canvas: cv };
    return cv;
  }

  /* === 6. PILIERS D'ARCHES & CLOISONS HORLOGÈRES === */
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
        const p = osc(t, 2.4, pr.side === "L" ? 0 : 1.5);
        el(ctx, P.brDk, sx + 16, sy + 11, 7, 7);
        el(ctx, P.brLt, sx + 16, sy + 11, 5.2, 5.2);
        el(ctx, pr.style === "north" ? `rgba(168,240,247,${(0.76 + 0.24 * p).toFixed(2)})` : `rgba(255,240,176,${(0.76 + 0.24 * p).toFixed(2)})`, sx + 16, sy + 11, 2.8, 2.8);
      }
    }
    return true;
  }

  function drawDividerWallTile(ctx, sx, sy, r, c, dv) {
    const h = tileHash(r, c, 853);
    if (r === dv.y0) {
      fr(ctx, P.ivoryMid, sx, sy, T, T);
      spr(ctx, "r7.w_ramp_t", sx, sy, T, T);
      fr(ctx, "rgba(255,246,222,0.34)", sx, sy, T, T);
      fr(ctx, "#fbf5e4", sx, sy, T, 2);
      // Conduite horizontale en laiton & merlons bas
      fr(ctx, P.ivorySh, sx + 2, sy + 4, 12, 9);
      fr(ctx, P.ivoryHi, sx + 3, sy + 5, 10, 6);
      fr(ctx, P.brLt, sx + 2, sy + 4, 12, 2);
      fr(ctx, P.ivorySh, sx + 18, sy + 4, 12, 9);
      fr(ctx, P.ivoryHi, sx + 19, sy + 5, 10, 6);
      fr(ctx, P.brLt, sx + 18, sy + 4, 12, 2);
      fr(ctx, P.brDk, sx, sy + 18, T, 6);
      fr(ctx, P.br, sx, sy + 19, T, 3);
      fr(ctx, P.brHi, sx, sy + 19, T, 1);
      fr(ctx, P.br, sx, sy + T - 3, T, 3);
      fr(ctx, P.brHi, sx, sy + T - 3, T, 1);
      if (h % 5 === 0) sprClean(ctx, "r7.em_bush_0", sx + 6, sy + 10, 20, 14);
    } else {
      fr(ctx, P.ivorySh, sx, sy, T, T);
      if (!spr(ctx, "r7.w_wall_f" + (h % 3), sx, sy, T, T)) fr(ctx, P.ivoryMid, sx, sy, T, T);
      fr(ctx, "rgba(250,240,214,0.34)", sx, sy, T, T);
      fr(ctx, "rgba(92,80,64,0.22)", sx, sy + 10, T, 1);
      fr(ctx, "rgba(92,80,64,0.22)", sx, sy + 21, T, 1);
      fr(ctx, P.brLt, sx, sy, T, 2);
      fr(ctx, P.ivorySh, sx, sy + T - 3, T, 3);
      if (c % 3 === 1) {
        drawClockworkLancet(ctx, sx + 10, sy + 6, 12, 18, c % 6 === 1);
      } else if (c % 3 === 2) {
        // Petite roue de bronze ornementale sertie dans la paroi
        el(ctx, P.brDk, sx + 16, sy + 15, 7.5, 7.5);
        el(ctx, P.br, sx + 16, sy + 15, 5.5, 5.5);
        el(ctx, P.watLt, sx + 16, sy + 15, 2.4, 2.4);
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
    // 1. Pavillon du Balancier (NO) avec balancier doré oscillant en temps réel
    if (lm.pendulumPavilion && inBox(lm.pendulumPavilion, c, r, 0)) {
      const b = lm.pendulumPavilion, cv = getPendulumPavilionCanvas(b);
      if (cv) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(cv, (c - b.x0) * T, (r - b.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
      } else { fr(ctx, P.ivory, sx, sy, T, T); fr(ctx, P.brLt, sx, sy, T, 2); }
      if (r >= b.y0 + 2 && (c === b.x0 + 1 || c === b.x0 + 2)) {
        const px0 = (b.x0 + 2) * T, py0 = (b.y0 + 2) * T + 8;
        const originX = sx + (px0 - c * T), originY = sy + (py0 - r * T);
        const swing = Math.sin((t || 0) * 2.2) * 0.34;
        ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
        ctx.translate(originX, originY); ctx.rotate(swing);
        fr(ctx, P.brDk, -2, 0, 4, 42);
        fr(ctx, P.brHi, -1, 0, 2, 42);
        el(ctx, P.brDk, 0, 42, 9.5, 9.5);
        el(ctx, P.brLt, 0, 42, 7.2, 7.2);
        el(ctx, P.watHi, -1, 41, 3.0, 3.0);
        ctx.restore();
      }
      if (r === b.y1 - 1 && (c === b.x0 || c === b.x1)) {
        drawBannerCloth(ctx, sx + 10, sy + 4, 12, 21, t, c * 0.7, P.em, P.brLt, P.brHi);
      }
      return true;
    }
    // 2. Tour des Transmissions (NE) avec engrenages couplés tournant en temps réel
    if (lm.turbineTower && inBox(lm.turbineTower, c, r, 0)) {
      const b = lm.turbineTower, cv = getTurbineTowerCanvas(b);
      if (cv) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(cv, (c - b.x0) * T, (r - b.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
      } else { fr(ctx, P.ivory, sx, sy, T, T); fr(ctx, P.brLt, sx, sy, T, 2); }
      if (r >= b.y0 + 2 && (c === b.x0 + 1 || c === b.x0 + 2)) {
        const bx = sx + ((b.x0 + 2) * T - c * T), by = sy + ((b.y0 + 3) * T - r * T);
        ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
        drawGear(ctx, bx - 10, by - 4, 18, (t || 0) * 0.9, 1, osc(t, 2.2, 0));
        drawGear(ctx, bx + 11, by + 6, 13, -(t || 0) * 1.24, 1, osc(t, 2.2, 1.4));
        ctx.restore();
      }
      if (r === b.y1 - 1 && (c === b.x0 || c === b.x1)) {
        drawBannerCloth(ctx, sx + 10, sy + 4, 12, 21, t, c * 0.7 + 1.2, P.wat, P.brLt, P.brHi);
      }
      return true;
    }
    // 3. Piliers d'arches & cloisons horlogères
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

  /* === 7. RELIEF : HALOS DISCRETS SUR LES ESCALIERS === */
  function drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, ex) {
    if (tile === T_PASSAGE && ex && ex.psgInfo) {
      const t = (rc && rc.t) || 0, p = osc(t, 2.6, r * 0.5 + c * 0.6);
      if (ex.psgInfo.kind === "stair_up") drawGlow(ctx, sx + 16, sy + 16, 20, P.sunRgb, 0.14 + 0.06 * p);
      else if (ex.psgInfo.kind === "stair_down") drawGlow(ctx, sx + 16, sy + 16, 18, "66,198,217", 0.12 + 0.05 * p);
    }
    void th;
    return false;
  }

  /* === 8. ARCHES HORLOGÈRES SURPLOMBANTES === */
  function drawClockworkArch(ctx, ar, camX, camY, t, viewW) {
    const x0 = ar.x0 * T - camX, x1 = (ar.x1 + 1) * T - camX, pw = x1 - x0;
    const ay = (ar.y0 - 1) * T - camY + 5, ah = 38, cx = (x0 + x1) * 0.5;
    if (x1 < -40 || x0 > (viewW || 448) + 40) return;
    fr(ctx, "rgba(48,44,32,0.24)", x0 + 62, ay + ah + 14, pw - 124, 12);
    // Merlons crénelés couronnant l'arche
    for (let mx = x0 + 4; mx < x1 - 12; mx += 18) {
      fr(ctx, P.ivorySh, mx, ay - 9, 12, 10);
      fr(ctx, P.ivoryHi, mx + 1, ay - 8, 10, 7);
      fr(ctx, P.brLt, mx, ay - 9, 12, 2);
    }
    // Architrave calcaire ivoire & corniche bronze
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
    // Rosace d'horlogerie tournante en bronze, laiton & turquoise au sommet
    const p = osc(t, 2.0, ar.style === "north" ? 1.1 : 0);
    el(ctx, P.ivorySh, cx, ay + 13, 19, 19);
    drawGear(ctx, cx, ay + 13, 18, (t || 0) * (ar.style === "north" ? -0.55 : 0.45), 1, p);
    el(ctx, P.brDk, cx, ay + 13, 9, 9);
    el(ctx, ar.style === "north" ? P.watLt : P.emLt, cx, ay + 13, 6.2, 6.2);
    el(ctx, "#fffbe6", cx, ay + 13, 2.8, 2.8);
    drawGlow(ctx, cx, ay + 13, 44 + p * 6, ar.style === "north" ? "66,198,217" : P.sunRgb, 0.19 + 0.06 * p);
    // Lierre émeraude & fanions flottants
    [x0 + 14, x1 - 24].forEach((vx, i) => {
      const vh = 13 + i * 5;
      fr(ctx, P.emDk, vx, ay + ah - 2, 9, vh);
      fr(ctx, P.emLt, vx + 2, ay + ah, 5, vh - 4);
    });
    drawBannerCloth(ctx, x0 + 36, ay + ah - 4, 10, 18, t, 0.4, P.em, P.brLt, P.brHi);
    drawBannerCloth(ctx, x1 - 46, ay + ah - 4, 10, 18, t, 1.6, P.terra, P.brLt, P.brHi);
  }

  /* === 9. AMBIANCE : ARCHES, VOILE DOUX, 4 OCULI, HALOS & POUSSIÈRES === */
  function drawAtmosphere(rc, th) {
    if (!rc || !rc.ctx) return;
    const ctx = rc.ctx, s = rc.session, lm = s && s.landmarks;
    const w = rc.viewW || rc.VIEW_W || 448, h = rc.viewH || rc.VIEW_H || 352;
    const cx = rc.camX || 0, cy = rc.camY || 0, t = rc.t || 0;
    const p = osc(t, 2.1, 0.3);
    ctx.save();
    // 1. Arches horlogères surplombantes
    if (lm && lm.clockworkArches) {
      for (let i = 0; i < lm.clockworkArches.length; i++) {
        drawClockworkArch(ctx, lm.clockworkArches[i], cx, cy, t, w);
      }
    }
    // 2. Voile galerie doux (garde une excellente lisibilité sur mobile)
    fr(ctx, "rgba(20,54,62,0.10)", 0, 0, w, h);
    // 3. 4 faisceaux de puits de lumière solaires (oculi)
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
    // 4. Halos chaleureux des points lumineux, structures, plaza & déversoirs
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
    // 5. 18 particules dérivantes (poussières d'or, turquoise & émeraude)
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
    VERSION: "V8.0-v80h",
    drawWaterwheelsInTile, drawTurbineSpoutsInTile, drawTransmissionShaftsInTile,
    drawFloorGearsInTile, drawHorologyPlazaInTile,
    getPendulumPavilionCanvas, getTurbineTowerCanvas,
    drawArchPierTile, drawDividerWallTile, drawClockworkArch,
    drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere
  };
})();
