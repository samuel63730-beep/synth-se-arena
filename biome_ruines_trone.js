/* BIOME 7 — RUINES OUBLIÉES : Z10 SALLE DU SOUVERAIN DÉCHU (v83t — Refonte Sanctuaire Royal)
   Trône Solaire Monumental (160×128), 4 Tours à coupoles 3D (baies vitrées + bouches d'aqueduc),
   Arche du Seuil Royal voûtée alignée T=32, douves avec soubassements immergés 3D, tapis royal
   continu 60px, Grand Sceau Astrolabe à cœur lapis-ardoise contrasté, Sentinelles Solaires affinées,
   alcôves de coffres ornées et faisceaux solaires obliques de cathédrale. */
(() => {
  "use strict";
  const WE = (window._WE = window._WE || {});
  const RH = WE._ruinesRenderHelpers;
  const RS = WE.RUINES_SOLAR;
  if (!RH || !RS) return;

  const T = (window.MapEngine && window.MapEngine.Config && window.MapEngine.Config.TILE_PX) || 32;
  const T_HAZARD = WE.T_HAZARD !== undefined ? WE.T_HAZARD : 4;
  const T_BRIDGE = WE.T_BRIDGE !== undefined ? WE.T_BRIDGE : 5;
  const T_ALTAR = WE.T_ALTAR !== undefined ? WE.T_ALTAR : 7;
  const T_PASSAGE = WE.T_PASSAGE !== undefined ? WE.T_PASSAGE : 9;

  const { spr, sprClean, ready, tileHash, drawGlow, drawShadow, getCell, osc, getLmIndex } = RH;
  const P = RS.SOLAR_PAL;
  const TAU = 6.2831853;
  const fr = RS.fr || ((ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); });
  const el = RS.el || ((ctx, col, cx, cy, rx, ry) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(Math.round(cx), Math.round(cy), rx, ry, 0, 0, TAU); ctx.fill(); });
  const inBox = RS.inBox || ((b, c, r, pad) => Boolean(b && c >= b.x0 - (pad || 0) && c <= b.x1 + (pad || 0) && r >= b.y0 - (pad || 0) && r <= b.y1 + (pad || 0)));
  const isBossAlive = (s, ex) => (ex && ex.bossAlive !== undefined) ? Boolean(ex.bossAlive) : !(s && s.bossEntity && s.bossEntity.defeated);
  const isWaterAt = (s, r, c) => {
    if (!s || !s.grid || !s.grid[r] || c < 0 || c >= s.grid[r].length) return false;
    const v = s.grid[r][c];
    return v === T_HAZARD || v === T_BRIDGE;
  };
  const isWallAt = (s, r, c) => {
    if (!s || !s.grid || !s.grid[r] || c < 0 || c >= s.grid[r].length) return true;
    return s.grid[r][c] === 2;
  };

  /* Helpers géométriques compacts */
  const ring = (ctx, cx, cy, rad, col, lw, dash) => {
    ctx.strokeStyle = col; ctx.lineWidth = lw;
    if (dash) ctx.setLineDash(dash);
    ctx.beginPath(); ctx.arc(cx, cy, rad, 0, TAU); ctx.stroke();
    if (dash) ctx.setLineDash([]);
  };
  const poly = (ctx, pts, fill, stroke, lw) => {
    ctx.beginPath();
    ctx.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1; ctx.stroke(); }
  };
  const line = (ctx, x0, y0, x1, y1, col, lw) => {
    ctx.strokeStyle = col; ctx.lineWidth = lw || 1;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  };

  /* Palette royale harmonisée */
  const RP = {
    marbleHi: "#f7f1e3", marble: "#eae1cc", marbleMid: "#d9ccb0", marbleDk: "#b3a282", marbleSh: "#6c5e48",
    slateHi: "#7d8396", slate: "#595f72", slateDk: "#393e50", slateDeep: "#222738",
    lapisDeep: "#101f34", lapisMid: "#18314c", lapisHi: "#234766",
    goldHi: "#fff3c2", goldLt: "#ebd07a", gold: "#c4943e", goldDk: "#7a5520",
    velvetHi: "#d4454b", velvet: "#a42632", velvetDk: "#691520", velvetSh: "#3e0b13",
    tealHi: "#94eef7", tealLt: "#39bfd4", teal: "#158ca6", tealDk: "#0c566b", tealDeep: "#073445",
    emHi: "#72dab5", em: "#1d7c63", emDk: "#114a3e",
    roofBlueHi: "#3fa8c2", roofBlue: "#1b6c86", roofBlueDk: "#0d3e52",
    roofRedHi: "#d2544d", roofRed: "#9a2b30", roofRedDk: "#5d151c"
  };
  const DOME_BLUE = { hi: RP.roofBlueHi, mid: RP.roofBlue, dk: RP.roofBlueDk };
  const DOME_RED = { hi: RP.roofRedHi, mid: RP.roofRed, dk: RP.roofRedDk };

  /* === UTILITAIRES ARCHITECTURAUX === */
  function drawRibbedDome(ctx, cx, baseY, rx, ry, pal, finialH) {
    const drumH = Math.max(8, Math.round(ry * 0.28));
    fr(ctx, RP.marbleSh, cx - rx + 4, baseY - drumH, (rx - 4) * 2, drumH + 2);
    fr(ctx, RP.marbleMid, cx - rx + 6, baseY - drumH, (rx - 6) * 2, drumH);
    fr(ctx, RP.marbleHi, cx - rx + 8, baseY - drumH, Math.round((rx - 6) * 0.85), drumH);
    for (let dx = -rx + 10; dx <= rx - 12; dx += 8) fr(ctx, RP.slateDk, cx + dx, baseY - drumH + 3, 3, drumH - 5);
    fr(ctx, RP.goldDk, cx - rx + 3, baseY - drumH - 2, (rx - 3) * 2, 3);
    fr(ctx, RP.goldLt, cx - rx + 3, baseY - drumH - 2, (rx - 3) * 2, 1.5);
    const dBase = baseY - drumH - 1;
    const g = ctx.createRadialGradient(cx - rx * 0.30, dBase - ry * 0.62, rx * 0.08, cx, dBase - ry * 0.22, rx * 1.15);
    g.addColorStop(0, pal.hi); g.addColorStop(0.55, pal.mid); g.addColorStop(1, pal.dk);
    ctx.save();
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(cx - rx + 2, dBase);
    ctx.bezierCurveTo(cx - rx + 2, dBase - ry * 0.78, cx - rx * 0.32, dBase - ry * 1.04, cx, dBase - ry);
    ctx.bezierCurveTo(cx + rx * 0.32, dBase - ry * 1.04, cx + rx - 2, dBase - ry * 0.78, cx + rx - 2, dBase);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = RP.goldDk; ctx.lineWidth = 1.4; ctx.stroke();
    [-0.62, -0.30, 0, 0.30, 0.62].forEach(f => {
      ctx.strokeStyle = f <= 0 ? RP.goldLt : RP.gold;
      ctx.lineWidth = f === 0 ? 1.8 : 1.25;
      ctx.beginPath();
      ctx.moveTo(cx + (rx - 3) * f, dBase);
      ctx.bezierCurveTo(cx + (rx - 2) * f * 0.96, dBase - ry * 0.68, cx + rx * f * 0.32, dBase - ry * 0.98, cx, dBase - ry);
      ctx.stroke();
    });
    fr(ctx, RP.goldDk, cx - rx, dBase - 1, rx * 2, 4);
    fr(ctx, RP.goldLt, cx - rx + 1, dBase - 1, rx * 2 - 2, 2);
    ctx.strokeStyle = "rgba(255,250,232,0.42)"; ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(cx - rx * 0.48, dBase - ry * 0.16);
    ctx.quadraticCurveTo(cx - rx * 0.46, dBase - ry * 0.62, cx - rx * 0.14, dBase - ry * 0.84);
    ctx.stroke();
    ctx.restore();
    const tipY = dBase - ry, fh = finialH || 13;
    el(ctx, RP.goldDk, cx, tipY + 1, 5.5, 3.2);
    el(ctx, RP.goldLt, cx, tipY, 4.5, 2.5);
    fr(ctx, RP.goldDk, cx - 1.5, tipY - fh + 4, 3, fh - 4);
    fr(ctx, RP.goldHi, cx - 0.5, tipY - fh + 4, 1, fh - 5);
    el(ctx, RP.gold, cx, tipY - fh + 5, 3.2, 3.2);
    el(ctx, RP.goldHi, cx - 0.8, tipY - fh + 4.2, 1.4, 1.4);
  }

  function drawFlutedColumn(ctx, x, y, w, h) {
    fr(ctx, RP.marbleSh, x - 3, y, w + 6, 4);
    fr(ctx, RP.gold, x - 3, y, w + 6, 2);
    fr(ctx, RP.goldHi, x - 2, y, w + 4, 1);
    fr(ctx, RP.marbleHi, x - 2, y + 4, w + 4, 4);
    fr(ctx, RP.goldDk, x - 1, y + 8, w + 2, 2);
    const bodyY = y + 10, bodyH = Math.max(8, h - 20);
    fr(ctx, RP.marbleSh, x, bodyY, w, bodyH);
    fr(ctx, RP.marbleMid, x + 1, bodyY, w - 2, bodyH);
    fr(ctx, RP.marbleHi, x + 2, bodyY, Math.max(2, Math.floor((w - 2) * 0.48)), bodyH);
    for (let fx = x + 4; fx < x + w - 2; fx += 4) {
      fr(ctx, "rgba(108,94,72,0.34)", fx, bodyY + 1, 1, bodyH - 2);
      fr(ctx, "rgba(255,252,240,0.42)", fx + 1, bodyY + 1, 1, bodyH - 2);
    }
    if (bodyH > 22) {
      fr(ctx, RP.goldDk, x - 1, bodyY + Math.floor(bodyH * 0.5), w + 2, 3);
      fr(ctx, RP.goldLt, x - 1, bodyY + Math.floor(bodyH * 0.5), w + 2, 1);
    }
    const bY = y + h - 10;
    fr(ctx, RP.goldDk, x - 1, bY, w + 2, 2);
    fr(ctx, RP.goldLt, x - 1, bY, w + 2, 1);
    fr(ctx, RP.marbleHi, x - 2, bY + 2, w + 4, 3);
    fr(ctx, RP.marbleDk, x - 3, bY + 5, w + 6, 3);
    fr(ctx, RP.marbleSh, x - 3, bY + 8, w + 6, 2);
  }

  function drawStainedLancet(ctx, x, y, w, h, warm) {
    const r = w * 0.5, cy = y + r;
    ctx.save();
    ctx.fillStyle = RP.marbleSh;
    ctx.beginPath(); ctx.arc(x + r, cy, r + 2, Math.PI, 0); ctx.lineTo(x + w + 2, y + h + 2); ctx.lineTo(x - 2, y + h + 2); ctx.closePath(); ctx.fill();
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    if (warm) { g.addColorStop(0, "#fff2b5"); g.addColorStop(0.45, "#e0a54a"); g.addColorStop(1, "#1e6e88"); }
    else { g.addColorStop(0, "#b0f5fc"); g.addColorStop(0.48, "#228ea8"); g.addColorStop(1, "#183e58"); }
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x + r, cy, r, Math.PI, 0); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
    fr(ctx, RP.goldDk, x + r - 0.7, y + 1, 1.4, h - 1);
    fr(ctx, RP.goldDk, x, y + Math.round(h * 0.52), w, 1.6);
    fr(ctx, RP.goldLt, x + 1, y + Math.round(h * 0.52) - 0.8, w - 2, 0.8);
    // Reflet diagonal lumineux
    line(ctx, x + 2, y + h * 0.72, x + w - 3, y + r + 2, "rgba(255,255,240,0.34)", 1.3);
    fr(ctx, RP.marbleHi, x - 3, y + h, w + 6, 3);
    fr(ctx, RP.marbleSh, x - 3, y + h + 3, w + 6, 2);
    ctx.restore();
  }

  function drawRoyalVelvetBanner(ctx, cx, topY, w, h, variant, sway) {
    const sw = sway || 0, isTeal = variant === "teal", hw = w * 0.5;
    fr(ctx, RP.goldDk, cx - hw - 3, topY, w + 6, 3);
    fr(ctx, RP.goldLt, cx - hw - 2, topY, w + 4, 1.5);
    el(ctx, RP.goldHi, cx - hw - 3, topY + 1.5, 2.1, 2.1);
    el(ctx, RP.goldHi, cx + hw + 3, topY + 1.5, 2.1, 2.1);
    ctx.save();
    const g = ctx.createLinearGradient(cx - hw, topY, cx + hw, topY + h);
    g.addColorStop(0, isTeal ? RP.emHi : RP.velvetHi);
    g.addColorStop(0.55, isTeal ? RP.em : RP.velvet);
    g.addColorStop(1, isTeal ? RP.emDk : RP.velvetDk);
    poly(ctx, [cx - hw, topY + 3, cx + hw, topY + 3, cx + hw + sw, topY + h - 5, cx + sw * 0.7, topY + h, cx - hw + sw, topY + h - 5], g, RP.goldLt, 1.6);
    fr(ctx, "rgba(255,244,210,0.16)", cx - hw * 0.45 + sw * 0.2, topY + 4, hw * 0.34, h - 12);
    const ey = topY + Math.round(h * 0.42), ex = cx + sw * 0.4;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU, r2 = (i & 1) ? 3.8 : 5.2;
      line(ctx, ex + Math.cos(a) * 2.4, ey + Math.sin(a) * 2.4, ex + Math.cos(a) * r2, ey + Math.sin(a) * r2, RP.goldHi, 1.1);
    }
    el(ctx, RP.goldHi, ex, ey, 2.4, 2.4);
    el(ctx, isTeal ? RP.tealHi : RP.goldLt, ex, ey, 1.1, 1.1);
    el(ctx, RP.goldLt, cx + sw * 0.7, topY + h + 1, 1.8, 2.4);
    ctx.restore();
  }

  /* === 1. DÉVERSOIRS TURQUOISE & DOUVES À SOUBASSEMENTS IMMERGÉS 3D === */
  function drawMoatSpoutsInTile(ctx, sx, sy, r, c, t, spouts) {
    if (!spouts || !spouts.length) return;
    for (let i = 0; i < spouts.length; i++) {
      const sp = spouts[i];
      if (sp.x !== c || sp.y !== r) continue;
      const p = osc(t, 3.0, i * 0.95);
      const flow = ((t || 0) * 32 + i * 7) % 16;
      // Gueule d'aqueduc en bronze doré ancrée dans le soubassement
      fr(ctx, RP.marbleSh, sx + 5, sy, 22, 11);
      fr(ctx, RP.goldDk, sx + 6, sy + 1, 20, 9);
      fr(ctx, RP.goldLt, sx + 6, sy + 1, 20, 3);
      fr(ctx, RP.tealDeep, sx + 9, sy + 4, 14, 7);
      // Cascade turquoise cristalline animée
      ctx.save(); ctx.beginPath(); ctx.rect(sx + 10, sy + 5, 12, 20); ctx.clip();
      fr(ctx, RP.teal, sx + 10, sy + 5, 12, 20);
      fr(ctx, "rgba(148,238,247,0.68)", sx + 12, sy + 5, 8, 20);
      fr(ctx, "rgba(255,255,255,0.90)", sx + 14, sy + 5 + flow * 0.9, 4, 5);
      fr(ctx, "rgba(255,255,255,0.58)", sx + 12, sy + ((flow + 9) % 18), 2, 4);
      ctx.restore();
      el(ctx, `rgba(218,252,255,${(0.70 + 0.24 * p).toFixed(2)})`, sx + 16, sy + 25, 9 + p * 2, 4 + p);
      el(ctx, "#ffffff", sx + 16, sy + 24, 4.5, 2.2);
      ctx.strokeStyle = `rgba(148,238,247,${(0.36 + 0.24 * p).toFixed(2)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(sx + 16, sy + 25, 12.5 + p * 3.0, 5.2 + p * 1.1, 0, 0, TAU); ctx.stroke();
      ctx.strokeStyle = `rgba(220,252,255,${(0.20 + 0.16 * p).toFixed(2)})`;
      ctx.beginPath(); ctx.ellipse(sx + 16, sy + 25, 16.0 + p * 2.6, 6.8 + p * 1.0, 0, 0, TAU); ctx.stroke();
    }
  }

  function drawRoyalMoatTile(ctx, sx, sy, r, c, t, s) {
    const f = Math.floor((t || 0) * 2.2) & 3;
    const lm = s && s.landmarks;
    const isDomeWater = (rr, cc) => {
      if (!lm) return false;
      if (lm.throne && rr === lm.throne.y0 && cc >= lm.throne.x0 && cc <= lm.throne.x1) return true;
      if (lm.cornerTowers) {
        for (let i = 0; i < lm.cornerTowers.length; i++) {
          const tw = lm.cornerTowers[i];
          if (tw.variant === "south" && rr === tw.y0 && cc >= tw.x0 && cc <= tw.x1) return true;
        }
      }
      return false;
    };
    const isOpen = (rr, cc) => isWaterAt(s, rr, cc) || isDomeWater(rr, cc);
    const n = isOpen(r - 1, c), sv = isOpen(r + 1, c), w = isOpen(r, c - 1), e = isOpen(r, c + 1);
    const onBridge = s && getCell(s, r, c) === T_BRIDGE;

    if (!spr(ctx, `r7.cwat_l_c_${f}`, sx, sy, T, T)) fr(ctx, RP.teal, sx, sy, T, T);
    // Glacis turquoise-saphir profond réduisant la grille répétitive
    fr(ctx, "rgba(8,66,92,0.52)", sx, sy, T, T);
    const wv = Math.sin(r * 0.42 + c * 0.35 + (t || 0) * 0.6) * 0.5 + 0.5;
    fr(ctx, `rgba(22,126,154,${(0.08 + wv * 0.08).toFixed(2)})`, sx, sy, T, T);

    // Engrenages de laiton immergés
    const sg = lm && lm.submergedGears;
    if (sg && sg.length) {
      for (let i = 0; i < sg.length; i++) {
        const g = sg[i], rPx = (g.r || 1.4) * T;
        if (Math.hypot(c - g.x, r - g.y) * T > rPx + T) continue;
        ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
        RS.drawBrassGear(ctx, sx + (g.x - c) * T + 16, sy + (g.y - r) * T + 16, rPx, (t || 0) * (i & 1 ? -0.24 : 0.22) + i, 0.56, osc(t, 1.8, i));
        ctx.restore();
      }
      fr(ctx, "rgba(10,88,116,0.22)", sx, sy, T, T);
    }

    // Reflets caustiques doux dorés & cyan
    const h = tileHash(r, c, 1013);
    if ((r + c) % 2 === 0 && !onBridge) {
      const drift = ((t || 0) * 10 + (h % 20)) % 32, ly = sy + 8 + (h % 14);
      fr(ctx, "rgba(148,238,247,0.20)", sx + drift, ly, Math.min(8, T - drift), 1.5);
      if (h % 3 === 0) fr(ctx, "rgba(255,240,180,0.22)", sx + ((drift + 11) % 27), ly - 2, 4, 1);
    }

    // Soubassement architectural immergé 3D (14px) sur tout bord Nord (!n)
    if (!n && !onBridge) {
      fr(ctx, RP.marbleSh, sx, sy, T, 3);
      fr(ctx, RP.gold, sx, sy + 2, T, 1);
      // Parement d'ardoise sombre humide + joints d'assises
      fr(ctx, "#232d3d", sx, sy + 3, T, 11);
      fr(ctx, "#324054", sx, sy + 3, T, 4);
      fr(ctx, "rgba(18,24,34,0.62)", sx, sy + 7, T, 1);
      fr(ctx, "rgba(18,24,34,0.62)", sx, sy + 11, T, 1);
      fr(ctx, "rgba(18,24,34,0.52)", sx + ((c & 1) ? 8 : 16), sy + 3, 1, 4);
      fr(ctx, "rgba(18,24,34,0.52)", sx + ((c & 1) ? 24 : 8), sy + 7, 1, 4);
      // Ombre d'arcade immergée discrète
      if ((c & 1) === 0) fr(ctx, "rgba(10,18,30,0.38)", sx + 9, sy + 7, 14, 7);
      // Ligne d'eau sombre & remous animés
      fr(ctx, "rgba(5,28,42,0.72)", sx, sy + 14, T, 3);
      const foam = Math.sin((t || 0) * 2.6 + c * 1.1) * 0.5 + 0.5;
      fr(ctx, `rgba(176,244,252,${(0.32 + foam * 0.24).toFixed(2)})`, sx + 2, sy + 14, T - 4, 1.5);
      fr(ctx, `rgba(255,255,255,${(0.18 + foam * 0.20).toFixed(2)})`, sx + ((c * 7) % 14), sy + 15, 8, 1);
      fr(ctx, "rgba(6,34,50,0.30)", sx, sy + 17, T, 4);
    }
    // Ombres & margelles latérales / Sud
    if (!sv && !onBridge) {
      fr(ctx, RP.marbleDk, sx, sy + T - 3, T, 3);
      fr(ctx, RP.marbleHi, sx, sy + T - 2, T, 2);
      fr(ctx, "rgba(196,148,62,0.55)", sx, sy + T - 4, T, 1);
      fr(ctx, "rgba(148,238,247,0.22)", sx, sy + T - 5, T, 1);
    }
    if (!w && !onBridge) {
      fr(ctx, RP.marbleDk, sx, sy, 3, T);
      fr(ctx, "rgba(6,32,48,0.42)", sx + 3, sy, 5, T);
      fr(ctx, "rgba(6,32,48,0.18)", sx + 8, sy, 4, T);
    }
    if (!e && !onBridge) {
      fr(ctx, RP.marbleDk, sx + T - 3, sy, 3, T);
      fr(ctx, "rgba(6,32,48,0.32)", sx + T - 7, sy, 4, T);
      fr(ctx, "rgba(6,32,48,0.14)", sx + T - 11, sy, 4, T);
    }
    if (s && !onBridge) {
      if (getCell(s, r - 1, c) === T_BRIDGE) {
        fr(ctx, "rgba(6,30,44,0.52)", sx, sy, T, 10);
        fr(ctx, "rgba(10,64,86,0.26)", sx, sy + 10, T, 5);
      }
      if (getCell(s, r, c - 1) === T_BRIDGE) { fr(ctx, "rgba(6,30,44,0.42)", sx, sy, 7, T); fr(ctx, "rgba(6,30,44,0.18)", sx + 7, sy, 5, T); }
      if (getCell(s, r, c + 1) === T_BRIDGE) { fr(ctx, "rgba(6,30,44,0.34)", sx + T - 7, sy, 7, T); }
    }
    if (lm && lm.moatSpouts) drawMoatSpoutsInTile(ctx, sx, sy, r, c, t, lm.moatSpouts);
  }

  /* === 2. DALLAGE MARBRE UNIFIÉ, ANNEAU D'ARÈNE, TAPIS ROYAL 60PX & SCEAU CONTRASTÉ === */
  function drawRoyalMarbleBase(ctx, sx, sy, r, c, s) {
    const h = tileHash(r, c, 709);
    const wv = Math.sin(r * 0.24 + c * 0.20) * 0.5 + 0.5;
    if (!spr(ctx, "r7.sol_warm_c", sx, sy, T, T)) fr(ctx, RP.marble, sx, sy, T, T);
    // Glacis travertin ivoire unifié (zéro bande blanche T_PATH!)
    fr(ctx, `rgba(248,240,222,${(0.22 + wv * 0.08).toFixed(2)})`, sx, sy, T, T);
    if (((r + c) & 1) === 0) fr(ctx, "rgba(255,250,236,0.10)", sx + 1, sy + 1, T - 2, T - 2);
    else fr(ctx, "rgba(138,118,86,0.06)", sx + 1, sy + 1, T - 2, T - 2);
    if (h % 8 === 0) fr(ctx, "rgba(168,150,120,0.14)", sx + 4, sy + 15, T - 8, 1);
    if (h % 11 === 0) fr(ctx, "rgba(168,150,120,0.12)", sx + 15, sy + 4, 1, T - 8);
    if (s) {
      const nW = isWallAt(s, r - 1, c), wW = isWallAt(s, r, c - 1), eW = isWallAt(s, r, c + 1);
      const nH = isWaterAt(s, r - 1, c), sH = isWaterAt(s, r + 1, c), wH = isWaterAt(s, r, c - 1), eH = isWaterAt(s, r, c + 1);
      if (nW) { fr(ctx, "rgba(48,38,28,0.28)", sx, sy, T, 4); fr(ctx, "rgba(48,38,28,0.12)", sx, sy + 4, T, 5); }
      if (wW) fr(ctx, "rgba(48,38,28,0.18)", sx, sy, 3, T);
      if (eW) fr(ctx, "rgba(48,38,28,0.12)", sx + T - 3, sy, 3, T);
      if (nH) { fr(ctx, RP.marbleHi, sx, sy, T, 2); fr(ctx, RP.gold, sx, sy + 2, T, 1); }
      if (sH) { fr(ctx, RP.marbleHi, sx, sy + T - 3, T, 2); fr(ctx, RP.gold, sx, sy + T - 4, T, 1); fr(ctx, RP.marbleSh, sx, sy + T - 1, T, 1); }
      if (wH) { fr(ctx, RP.marbleHi, sx, sy, 2, T); fr(ctx, RP.gold, sx + 2, sy, 1, T); }
      if (eH) { fr(ctx, RP.marbleHi, sx + T - 2, sy, 2, T); fr(ctx, RP.gold, sx + T - 3, sy, 1, T); }
    }
  }

  function drawArenaRingInTile(ctx, sx, sy, r, c) {
    // Ne jamais couper l'estrade royale (r <= 8)
    if (r <= 8) return;
    const cx = sx + (15 - c) * T + 16, cy = sy + (13 - r) * T + 16, rad = 7.2 * T;
    if (Math.abs(Math.hypot(c - 15, r - 13) * T - rad) > T * 1.4) return;
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    ring(ctx, cx, cy, rad, "rgba(122,85,32,0.34)", 7.5);
    ring(ctx, cx, cy, rad, "rgba(235,208,122,0.52)", 3.0);
    ring(ctx, cx, cy, rad - 5.5, "rgba(21,140,166,0.46)", 1.6);
    ctx.restore();
  }

  /* Tapis royal continu de 60px de large centré sur c=15 (c=14: sx+18..32, c=15: sx..32, c=16: sx..14) */
  function drawWideCarpetSegment(ctx, sx, sy, r, c, isStair) {
    if (c === 14) {
      fr(ctx, RP.velvetSh, sx + 18, sy, 14, T);
      fr(ctx, RP.goldDk, sx + 19, sy, 13, T);
      fr(ctx, RP.goldLt, sx + 20, sy, 12, T);
      fr(ctx, RP.velvet, sx + 23, sy, 9, T);
      fr(ctx, RP.velvetHi, sx + 24, sy, 2, T);
      fr(ctx, "rgba(255,232,162,0.62)", sx + 26, sy, 1, T);
    } else if (c === 15) {
      fr(ctx, RP.velvet, sx, sy, T, T);
      fr(ctx, "rgba(105,21,32,0.22)", sx + 4, sy, T - 8, T);
      // Losanges solaires dorés rythmés au centre
      if ((r & 1) === 0 && !isStair) {
        const cx = sx + 16, cy = sy + 16;
        poly(ctx, [cx, cy - 8, cx + 8, cy, cx, cy + 8, cx - 8, cy], "rgba(235,208,122,0.78)");
        poly(ctx, [cx, cy - 4.5, cx + 4.5, cy, cx, cy + 4.5, cx - 4.5, cy], RP.velvetDk);
        el(ctx, RP.goldHi, cx, cy, 1.8, 1.8);
      } else if (!isStair) {
        fr(ctx, "rgba(235,208,122,0.28)", sx + 15.5, sy, 1, T);
      }
    } else if (c === 16) {
      fr(ctx, RP.velvetSh, sx, sy, 14, T);
      fr(ctx, RP.goldDk, sx, sy, 13, T);
      fr(ctx, RP.goldLt, sx, sy, 12, T);
      fr(ctx, RP.velvet, sx, sy, 9, T);
      fr(ctx, "rgba(255,232,162,0.62)", sx + 5, sy, 1, T);
    }
    if (isStair) {
      const x0 = c === 14 ? sx + 20 : sx, w = c === 14 ? 12 : c === 16 ? 12 : T;
      for (let py = 7; py < T; py += 10) {
        fr(ctx, "rgba(38,8,14,0.34)", x0, sy + py, w, 2);
        fr(ctx, "rgba(255,222,164,0.24)", x0, sy + py - 1, w, 1);
      }
    }
  }

  function drawChestAlcoveTile(ctx, sx, sy, c, targetC) {
    const isEnd = c === targetC;
    fr(ctx, "rgba(196,148,62,0.22)", sx, sy + 3, T, T - 6);
    fr(ctx, RP.goldDk, sx, sy + 3, T, 1.5);
    fr(ctx, RP.goldLt, sx, sy + 4.5, T, 1);
    fr(ctx, RP.goldDk, sx, sy + T - 4.5, T, 1.5);
    fr(ctx, RP.goldLt, sx, sy + T - 5.5, T, 1);
    fr(ctx, "rgba(21,140,166,0.28)", sx, sy + 11, T, 10);
    fr(ctx, "rgba(235,208,122,0.52)", sx, sy + 11, T, 1);
    fr(ctx, "rgba(235,208,122,0.52)", sx, sy + 20, T, 1);
    if (isEnd) {
      const cx = sx + 16, cy = sy + 16;
      poly(ctx, [cx - 6, cy - 13, cx + 6, cy - 13, cx + 13, cy - 6, cx + 13, cy + 6, cx + 6, cy + 13, cx - 6, cy + 13, cx - 13, cy + 6, cx - 13, cy - 6], RP.goldDk, RP.goldLt, 1.4);
      poly(ctx, [cx - 4.5, cy - 10, cx + 4.5, cy - 10, cx + 10, cy - 4.5, cx + 10, cy + 4.5, cx + 4.5, cy + 10, cx - 4.5, cy + 10, cx - 10, cy + 4.5, cx - 10, cy - 4.5], RP.lapisMid, RP.tealLt, 1.0);
    }
  }

  function drawDaisAndCarpets(ctx, sx, sy, r, c, lm) {
    // Estrade royale (x=11..19, y=6..8)
    if (lm.throneDais && inBox(lm.throneDais, c, r, 0)) {
      const d = lm.throneDais;
      fr(ctx, "rgba(255,248,228,0.24)", sx, sy, T, T);
      if (r === d.y0) fr(ctx, RP.gold, sx, sy, T, 2);
      if (r === d.y1) { fr(ctx, RP.marbleSh, sx, sy + T - 3, T, 3); fr(ctx, RP.goldLt, sx, sy + T - 5, T, 2); }
      if (c === d.x0) { fr(ctx, RP.goldDk, sx, sy, 3, T); fr(ctx, RP.goldLt, sx + 1, sy, 1.5, T); }
      if (c === d.x1) { fr(ctx, RP.goldDk, sx + T - 3, sy, 3, T); fr(ctx, RP.goldLt, sx + T - 2.5, sy, 1.5, T); }
      // Tapis royal d'estrade élargi (84px) relié en douceur au tapis 60px Nord & Sud
      if (c >= 14 && c <= 16 && (r === 6 || r === 7)) {
        const xL = c === 14 ? sx + 6 : sx;
        const wT = c === 14 ? 26 : c === 16 ? 26 : T;
        fr(ctx, RP.velvet, xL, sy, wT, T);
        fr(ctx, "rgba(105,21,32,0.18)", xL, sy, wT, T);
        if (c === 14) { fr(ctx, RP.velvetSh, sx + 4, sy, 2, T); fr(ctx, RP.goldDk, sx + 6, sy, 2, T); fr(ctx, RP.goldLt, sx + 8, sy, 2, T); fr(ctx, "rgba(255,232,162,0.55)", sx + 12, sy, 1, T); }
        if (c === 16) { fr(ctx, RP.velvetSh, sx + 26, sy, 2, T); fr(ctx, RP.goldDk, sx + 24, sy, 2, T); fr(ctx, RP.goldLt, sx + 22, sy, 2, T); fr(ctx, "rgba(255,232,162,0.55)", sx + 19, sy, 1, T); }
        if (r === 6) {
          if (c === 14) { fr(ctx, RP.goldDk, sx + 6, sy, 12, 2); fr(ctx, RP.goldLt, sx + 8, sy + 2, 10, 2); }
          if (c === 16) { fr(ctx, RP.goldDk, sx + 14, sy, 12, 2); fr(ctx, RP.goldLt, sx + 14, sy + 2, 10, 2); }
        }
        if (r === 7) {
          if (c === 14) { fr(ctx, RP.goldDk, sx + 6, sy + T - 2, 12, 2); fr(ctx, RP.goldLt, sx + 8, sy + T - 4, 10, 2); }
          if (c === 16) { fr(ctx, RP.goldDk, sx + 14, sy + T - 2, 12, 2); fr(ctx, RP.goldLt, sx + 14, sy + T - 4, 10, 2); }
        }
        // Raccord continu 60px vers le Trône (Nord r=6) et les marches (Sud r=7)
        if (c === 14 && (r === 6 || r === 7)) { fr(ctx, RP.goldLt, sx + 20, r === 6 ? sy : sy + T - 4, 1.5, 4); }
        if (c === 16 && (r === 6 || r === 7)) { fr(ctx, RP.goldLt, sx + 10.5, r === 6 ? sy : sy + T - 4, 1.5, 4); }
        // Coins brodés or & médaillon solaire central
        if ((c === 14 && r === 6) || (c === 16 && r === 6)) {
          const ex = c === 14 ? sx + 14 : sx + 18;
          el(ctx, RP.goldLt, ex, sy + 9, 2.5, 2.5);
        }
        if ((c === 14 && r === 7) || (c === 16 && r === 7)) {
          const ex = c === 14 ? sx + 14 : sx + 18;
          el(ctx, RP.goldLt, ex, sy + 23, 2.5, 2.5);
        }
        if (c === 15 && r === 7) {
          el(ctx, RP.goldDk, sx + 16, sy + 6, 11.5, 11.5);
          el(ctx, RP.goldLt, sx + 16, sy + 6, 9.2, 9.2);
          el(ctx, RP.velvetDk, sx + 16, sy + 6, 6.2, 6.2);
          el(ctx, RP.tealLt, sx + 16, sy + 6, 3.0, 3.0);
          el(ctx, "#ffffff", sx + 15.2, sy + 5.2, 1.2, 1.2);
        }
        if (c === 15 && r === 6) {
          el(ctx, RP.goldDk, sx + 16, sy + 38, 11.5, 11.5);
          el(ctx, RP.goldLt, sx + 16, sy + 38, 9.2, 9.2);
          el(ctx, RP.velvetDk, sx + 16, sy + 38, 6.2, 6.2);
        }
      }
      if (r === 8 && c >= 14 && c <= 16) drawWideCarpetSegment(ctx, sx, sy, r, c, true);
    }
    // Alcôves ornées vers les 2 coffres rares (r=13)
    if (r === 13 && c >= 8 && c <= 10) drawChestAlcoveTile(ctx, sx, sy, c, 8);
    if (r === 13 && c >= 20 && c <= 22) drawChestAlcoveTile(ctx, sx, sy, c, 22);
    // Tapis royal large 60px continu (r=17..29 et r=9, c=14..16)
    if (c >= 14 && c <= 16 && ((r >= 17 && r <= 29) || r === 9)) {
      drawWideCarpetSegment(ctx, sx, sy, r, c, r === 29);
    }
  }

  function drawArenaSealInTile(ctx, sx, sy, r, c, t, seal, alive) {
    const rPx = (seal.r || 4.2) * T;
    if (Math.hypot(c - seal.x, r - seal.y) * T > rPx + T * 1.2) return;
    const cx = sx + (seal.x - c) * T + 16, cy = sy + (seal.y - r) * T + 16;
    const p = osc(t, alive ? 2.0 : 1.1, 0.35);
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();

    // Couronne externe en marbre ivoire poli
    el(ctx, "rgba(62,48,28,0.24)", cx, cy + 2, rPx + 4, rPx + 4);
    const dg = ctx.createRadialGradient(cx, cy, rPx * 0.25, cx, cy, rPx);
    dg.addColorStop(0, "#f5ecd8"); dg.addColorStop(0.65, "#e6dabd"); dg.addColorStop(1, "#c8b58d");
    el(ctx, dg, cx, cy, rPx, rPx);
    ring(ctx, cx, cy, rPx - 2.5, RP.marbleSh, 5.5);
    ring(ctx, cx, cy, rPx - 7.5, RP.goldDk, 4.0);
    ring(ctx, cx, cy, rPx - 7.5, alive ? RP.goldHi : RP.goldLt, 1.8);

    // 24 graduations horaires gravées
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * TAU, maj = i % 6 === 0;
      line(ctx, cx + Math.cos(a) * rPx * (maj ? 0.85 : 0.89), cy + Math.sin(a) * rPx * (maj ? 0.85 : 0.89), cx + Math.cos(a) * rPx * 0.94, cy + Math.sin(a) * rPx * 0.94, maj ? RP.goldHi : RP.goldDk, maj ? 2.2 : 1.1);
    }

    // Canal circulaire turquoise sacré
    ring(ctx, cx, cy, rPx * 0.78, RP.tealDeep, 12.0);
    ring(ctx, cx, cy, rPx * 0.78, RP.teal, 8.4);
    ctx.save(); ctx.translate(cx, cy); ctx.rotate((t || 0) * 0.14);
    ring(ctx, 0, 0, rPx * 0.78, `rgba(148,238,247,${(alive ? 0.65 + 0.22 * p : 0.36 + 0.14 * p).toFixed(2)})`, 2.6, [14, 18]);
    ctx.restore();
    ring(ctx, cx, cy, rPx * 0.78 + 5.8, RP.goldLt, 1.6);
    ring(ctx, cx, cy, rPx * 0.78 - 5.8, RP.goldLt, 1.6);

    // 8 pointes d'étoile des vents ciselées
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU, maj = (i % 2 === 0);
      const rIn = rPx * 0.36, rOut = rPx * (maj ? 0.72 : 0.60), wA = maj ? 0.09 : 0.055;
      poly(ctx, [cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut, cx + Math.cos(a + wA) * rIn, cy + Math.sin(a + wA) * rIn, cx + Math.cos(a - wA) * rIn, cy + Math.sin(a - wA) * rIn], maj ? "rgba(196,148,62,0.54)" : "rgba(196,148,62,0.30)", maj ? RP.goldDk : "rgba(122,85,32,0.45)", 1.0);
      // Conduits d'énergie cardinaux turquoise/or
      if (maj) {
        line(ctx, cx + Math.cos(a) * rPx * 0.37, cy + Math.sin(a) * rPx * 0.37, cx + Math.cos(a) * rPx * 0.72, cy + Math.sin(a) * rPx * 0.72, `rgba(57,191,212,${(alive ? 0.55 + 0.28 * p : 0.28).toFixed(2)})`, 2.0);
      }
    }

    // 4 médaillons cardinaux losanges ivoire/or
    [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([dx, dy]) => {
      const mx = cx + dx * rPx * 0.78, my = cy + dy * rPx * 0.78;
      poly(ctx, [mx, my - 10, mx + 10, my, mx, my + 10, mx - 10, my], RP.goldDk);
      poly(ctx, [mx, my - 7.5, mx + 7.5, my, mx, my + 7.5, mx - 7.5, my], RP.marbleHi);
      el(ctx, alive ? RP.tealLt : RP.goldLt, mx, my, 3.0, 3.0);
      el(ctx, "#ffffff", mx - 0.8, my - 0.8, 1.1, 1.1);
    });

    // 4 fleurons diagonaux en bronze
    [[1, -1], [1, 1], [-1, 1], [-1, -1]].forEach(([dx, dy]) => {
      const mx = cx + dx * rPx * 0.64 * 0.707, my = cy + dy * rPx * 0.64 * 0.707;
      el(ctx, RP.goldDk, mx, my, 6.2, 6.2); el(ctx, RP.goldLt, mx, my, 4.4, 4.4); el(ctx, RP.teal, mx, my, 2.2, 2.2);
    });

    // Bague externe d'astrolabe (horaire)
    ctx.save(); ctx.translate(cx, cy); ctx.rotate((t || 0) * (alive ? 0.18 : 0.05));
    ring(ctx, 0, 0, rPx * 0.56, RP.gold, 2.2, [10, 6]);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU, x0 = Math.cos(a) * rPx * 0.56, y0 = Math.sin(a) * rPx * 0.56;
      el(ctx, RP.goldDk, x0, y0, 3.8, 3.8); el(ctx, (i & 1) ? RP.emHi : RP.tealHi, x0, y0, 2.0, 2.0);
    }
    ctx.restore();

    // Cœur central LAPIS-ARDOISE profond (contraste maximal pour steel_brute !)
    const cr = rPx * 0.36;
    const cg = ctx.createRadialGradient(cx, cy, cr * 0.1, cx, cy, cr);
    cg.addColorStop(0, RP.lapisHi); cg.addColorStop(0.58, RP.lapisMid); cg.addColorStop(1, RP.lapisDeep);
    el(ctx, cg, cx, cy, cr, cr);
    // Fins rayons solaires dorés gravés sur le lapis
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU, r0 = cr * ((i & 1) ? 0.70 : 0.52);
      line(ctx, cx + Math.cos(a) * r0, cy + Math.sin(a) * r0, cx + Math.cos(a) * (cr - 4), cy + Math.sin(a) * (cr - 4), (i & 1) ? "rgba(235,208,122,0.22)" : "rgba(235,208,122,0.42)", (i & 1) ? 1.0 : 1.5);
    }
    // Anneau turquoise palpitant incrusté
    ring(ctx, cx, cy, cr * 0.80, `rgba(57,191,212,${(alive ? 0.38 + 0.24 * p : 0.22).toFixed(2)})`, 1.8);
    // Bague interne contra-rotative sur le lapis
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-(t || 0) * (alive ? 0.24 : 0.06));
    ring(ctx, 0, 0, cr * 0.66, "rgba(255,243,194,0.58)", 1.3, [7, 6]);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      el(ctx, RP.goldLt, Math.cos(a) * cr * 0.66, Math.sin(a) * cr * 0.66, 2.0, 2.0);
    }
    ctx.restore();
    ring(ctx, cx, cy, cr, RP.goldDk, 4.4);
    ring(ctx, cx, cy, cr - 1.2, RP.goldHi, 1.8);
    ring(ctx, cx, cy, cr + 2.8, "rgba(122,85,32,0.42)", 1.4);
    ctx.restore();
  }

  function drawRoyalBridgeTile(ctx, sx, sy, r, c, t, s) {
    drawRoyalMoatTile(ctx, sx, sy, r, c, t, s);
    if (!spr(ctx, "r7.sol_warm_c", sx, sy, T, T)) fr(ctx, RP.marble, sx, sy, T, T);
    fr(ctx, "rgba(248,240,222,0.22)", sx, sy, T, T);
    fr(ctx, "rgba(128,110,82,0.20)", sx + 3, sy + 15, T - 6, 1);
    // Tapis royal large 60px continu sur le pont (12px de marbre entre balustrade & tapis)
    drawWideCarpetSegment(ctx, sx, sy, r, c, false);
    const drawSideBal = (bx, isLeft) => {
      fr(ctx, RP.marbleSh, bx, sy, 6, T);
      fr(ctx, RP.marbleHi, bx + (isLeft ? 1 : 0), sy, 4, T);
      fr(ctx, RP.goldLt, bx + 2, sy, 1.5, T);
      for (let by = sy + 4; by < sy + T - 2; by += 8) fr(ctx, RP.marbleSh, bx + 1, by, 4, 2);
      if (r === 23) { fr(ctx, RP.marbleSh, bx - 1, sy, 8, 7); fr(ctx, RP.goldLt, bx, sy + 1, 6, 5); fr(ctx, RP.goldHi, bx + 1, sy + 2, 4, 2); }
      if (r === 26) { fr(ctx, RP.marbleSh, bx - 1, sy + T - 7, 8, 7); fr(ctx, RP.goldLt, bx, sy + T - 6, 6, 5); fr(ctx, RP.goldHi, bx + 1, sy + T - 5, 4, 2); }
    };
    if (c === 14) drawSideBal(sx, true);
    if (c === 16) drawSideBal(sx + T - 6, false);
    if (r === 23 && c === 14) fr(ctx, "rgba(196,148,62,0.55)", sx + 6, sy, 12, 2);
    if (r === 23 && c === 16) fr(ctx, "rgba(196,148,62,0.55)", sx + 14, sy, 12, 2);
    if (r === 26 && c === 14) fr(ctx, "rgba(196,148,62,0.55)", sx + 6, sy + T - 2, 12, 2);
    if (r === 26 && c === 16) fr(ctx, "rgba(196,148,62,0.55)", sx + 14, sy + T - 2, 12, 2);
  }

  function drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, th) {
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    if (tile === T_HAZARD) { drawRoyalMoatTile(ctx, sx, sy, r, c, t, s); return true; }
    if (tile === T_BRIDGE) { drawRoyalBridgeTile(ctx, sx, sy, r, c, t, s); return true; }
    const isStair = lm && lm.stairs && RS.boxAt(lm.stairs, r, c);
    if (isStair) {
      RS.drawSolarStairs(ctx, sx, sy, r, c, isStair);
      if (c >= 14 && c <= 16) drawWideCarpetSegment(ctx, sx, sy, r, c, true);
      return true;
    }
    drawRoyalMarbleBase(ctx, sx, sy, r, c, s);
    if (lm) {
      drawArenaRingInTile(ctx, sx, sy, r, c);
      drawDaisAndCarpets(ctx, sx, sy, r, c, lm);
      if (lm.sovereignArenaSeal) drawArenaSealInTile(ctx, sx, sy, r, c, t, lm.sovereignArenaSeal, isBossAlive(s, null));
    }
    void nb; void th;
    return true;
  }

  /* === 3. DÉCORS SOLENNELS Y-SORTED === */
  function drawRoyalPillar(ctx, sx, sy) {
    drawShadow(ctx, sx + 16, sy + 28, 13, 5.5, 0.30);
    fr(ctx, RP.marbleSh, sx + 4, sy + 22, 24, 7);
    fr(ctx, RP.marbleMid, sx + 5, sy + 19, 22, 4);
    fr(ctx, RP.goldLt, sx + 5, sy + 18, 22, 1.5);
    drawFlutedColumn(ctx, sx + 7, sy - 20, 18, 40);
  }

  function drawRoyalBrazier(ctx, sx, sy, r, c, t) {
    const f = (Math.floor((t || 0) * 8) + r * 3 + c) & 7;
    const p = osc(t, 4.8, r * 0.8 + c * 0.6), cx = sx + 16;
    drawShadow(ctx, cx, sy + 28, 12, 5.0, 0.32);
    fr(ctx, RP.marbleSh, sx + 7, sy + 23, 18, 6);
    fr(ctx, RP.marbleHi, sx + 8, sy + 20, 16, 4);
    fr(ctx, RP.goldDk, sx + 11, sy + 12, 10, 9);
    fr(ctx, RP.gold, sx + 12, sy + 12, 8, 8);
    fr(ctx, RP.goldHi, sx + 12, sy + 13, 2, 6);
    el(ctx, RP.goldDk, cx, sy + 11, 11.5, 5.0);
    el(ctx, RP.goldLt, cx, sy + 9.5, 11.0, 4.5);
    el(ctx, "#3d2212", cx, sy + 9, 8.2, 3.0);
    if (!sprClean(ctx, "r7.brazier_l_" + f, sx + 5, sy - 16, 22, 34)) {
      el(ctx, `rgba(255,152,48,${(0.76 + 0.22 * p).toFixed(2)})`, cx, sy + 2, 6.5, 8.5);
    }
    el(ctx, `rgba(255,214,108,${(0.58 + 0.24 * p).toFixed(2)})`, cx, sy + 3, 5.2 + p, 6.8 + p);
    el(ctx, "#fffbe8", cx, sy + 5, 2.2, 2.8);
    drawGlow(ctx, cx, sy + 3, 28 + p * 5, "255,196,92", 0.22 + 0.08 * p);
  }

  function drawRoyalLantern(ctx, sx, sy, r, c, t) {
    const p = osc(t, 2.8, r * 0.9 + c * 0.7), cx = sx + 16;
    drawShadow(ctx, cx, sy + 28, 9, 3.8, 0.28);
    if (r === 29) {
      fr(ctx, RP.marbleSh, sx + 9, sy + 23, 14, 5);
      fr(ctx, RP.goldLt, sx + 10, sy + 21, 12, 2.5);
      fr(ctx, RP.goldDk, sx + 13.5, sy + 14, 5, 8);
      fr(ctx, RP.goldLt, sx + 14.5, sy + 14, 2, 7);
      el(ctx, RP.goldDk, cx, sy + 10, 6.2, 6.0);
      el(ctx, `rgba(255,232,148,${(0.88 + 0.12 * p).toFixed(2)})`, cx, sy + 10, 4.8, 4.6);
      el(ctx, "#ffffff", cx - 1, sy + 9, 2.0, 2.0);
      el(ctx, RP.goldHi, cx, sy + 3.5, 2.0, 2.0);
      drawGlow(ctx, cx, sy + 10, 24 + p * 4, "255,222,128", 0.24 + 0.08 * p);
      return;
    }
    fr(ctx, RP.marbleSh, sx + 10, sy + 24, 12, 5);
    fr(ctx, RP.goldDk, sx + 11, sy + 22, 10, 3);
    fr(ctx, RP.goldDk, sx + 14, sy + 2, 4, 21);
    fr(ctx, RP.goldLt, sx + 15, sy + 2, 2, 20);
    fr(ctx, RP.goldDk, sx + 10, sy + 4, 12, 2);
    fr(ctx, RP.goldLt, sx + 11, sy + 4, 10, 1);
    el(ctx, RP.goldDk, cx, sy - 2, 6.2, 6.5);
    el(ctx, `rgba(255,232,148,${(0.86 + 0.14 * p).toFixed(2)})`, cx, sy - 2, 4.8, 5.2);
    el(ctx, "#ffffff", cx - 1, sy - 3, 2.0, 2.2);
    fr(ctx, RP.goldLt, cx - 1, sy - 11, 2, 4);
    el(ctx, RP.goldHi, cx, sy - 11, 1.8, 1.8);
    drawGlow(ctx, cx, sy - 2, 26 + p * 4, "255,222,128", 0.22 + 0.08 * p);
  }

  function drawStandingBanner(ctx, sx, sy, r, c, t, it) {
    const sw = Math.sin((t || 0) * 2.3 + c * 0.8 + r * 0.3) * 1.2, cx = sx + 16;
    drawShadow(ctx, cx, sy + 28, 9, 3.6, 0.28);
    fr(ctx, RP.marbleSh, sx + 10, sy + 24, 12, 5);
    fr(ctx, RP.goldLt, sx + 11, sy + 22, 10, 2.5);
    fr(ctx, RP.goldDk, sx + 14.5, sy - 15, 3, 39);
    fr(ctx, RP.goldHi, sx + 15.5, sy - 15, 1, 38);
    el(ctx, RP.goldHi, cx, sy - 16, 3.0, 3.0);
    drawRoyalVelvetBanner(ctx, cx, sy - 12, 18, 30, (it && it.color === "emerald") ? "teal" : "crimson", sw);
  }

  function drawRoyalBalustrade(ctx, sx, sy, r, c, idx) {
    const fs = idx && idx.fenceSet;
    const wF = Boolean(fs && fs[(c - 1) + "," + r]), eF = Boolean(fs && fs[(c + 1) + "," + r]);
    const x0 = wF ? sx : sx + 3, x1 = eF ? sx + T : sx + T - 3, bw = x1 - x0;
    drawShadow(ctx, x0 + bw * 0.5, sy + 25, bw * 0.52, 4.0, 0.24);
    fr(ctx, RP.marbleSh, x0, sy + 19, bw, 6);
    fr(ctx, RP.marbleHi, x0, sy + 17, bw, 3);
    for (let bx = x0 + 5; bx < x1 - 4; bx += 7) {
      fr(ctx, RP.marbleSh, bx, sy + 9, 4, 8);
      fr(ctx, RP.marbleHi, bx, sy + 9, 2.5, 8);
      el(ctx, RP.marble, bx + 2, sy + 13, 2.4, 2.0);
    }
    fr(ctx, RP.marbleSh, x0, sy + 7, bw, 3);
    fr(ctx, RP.marbleHi, x0, sy + 5, bw, 3);
    fr(ctx, RP.goldLt, x0, sy + 6, bw, 1);
    if (!wF) { fr(ctx, RP.marbleSh, sx + 1, sy + 3, 7, 22); fr(ctx, RP.marbleHi, sx + 2, sy + 3, 4, 20); el(ctx, RP.goldLt, sx + 4.5, sy + 1, 3.0, 2.5); }
    if (!eF) { fr(ctx, RP.marbleSh, sx + T - 8, sy + 3, 7, 22); fr(ctx, RP.marbleHi, sx + T - 7, sy + 3, 4, 20); el(ctx, RP.goldLt, sx + T - 4.5, sy + 1, 3.0, 2.5); }
  }

  /* Sentinelle Automate Solaire raffinée (heaume doré ailé + visière ardoise + fente turquoise) */
  function drawThroneGuard(ctx, sx, sy, r, c, t, side) {
    const p = osc(t, 2.4, c * 0.7 + r * 0.5), cx = sx + 16;
    const isR = side === "R", spX = isR ? cx - 10 : cx + 10;
    drawShadow(ctx, cx, sy + 28, 13, 5.5, 0.34);
    // Piédestal étagé marbre & bronze
    fr(ctx, RP.marbleSh, sx + 3, sy + 22, 26, 7);
    fr(ctx, RP.marbleHi, sx + 4, sy + 16, 24, 6);
    fr(ctx, RP.goldLt, sx + 4, sy + 15, 24, 2);
    fr(ctx, RP.slateDk, sx + 7, sy + 18, 18, 4);
    fr(ctx, RP.gold, sx + 13, sy + 19, 6, 2);
    // Halo solaire derrière la Sentinelle
    ring(ctx, cx, sy - 6, 10.5, RP.goldDk, 2.6);
    ring(ctx, cx, sy - 6, 9.5, RP.goldLt, 1.3);
    // Cape royale drapé cramoisi / turquoise
    poly(ctx, [cx - 8, sy + 2, cx + 8, sy + 2, cx + 10, sy + 16, cx - 10, sy + 16], isR ? RP.velvetDk : RP.tealDk);
    poly(ctx, [cx - 6.5, sy + 3, cx + 6.5, sy + 3, cx + 8, sy + 15, cx - 8, sy + 15], isR ? RP.velvet : RP.teal);
    // Jambières & plastron sculpté ivoire/or
    fr(ctx, RP.slateDk, sx + 10, sy + 11, 5, 5);
    fr(ctx, RP.slateDk, sx + 17, sy + 11, 5, 5);
    poly(ctx, [cx - 6.5, sy + 1, cx + 6.5, sy + 1, cx + 5, sy + 12, cx - 5, sy + 12], RP.marbleHi, RP.slateDk, 1.0);
    fr(ctx, RP.gold, cx - 5, sy + 5, 10, 1.8);
    fr(ctx, RP.goldLt, cx - 1, sy + 2, 2, 9);
    // Épaulières ciselées
    el(ctx, RP.goldDk, sx + 8.5, sy + 2.5, 4.4, 3.4);
    el(ctx, RP.goldLt, sx + 8.5, sy + 2, 3.6, 2.6);
    el(ctx, RP.goldDk, sx + 23.5, sy + 2.5, 4.4, 3.4);
    el(ctx, RP.goldLt, sx + 23.5, sy + 2, 3.6, 2.6);
    // Heaume doré ailé + visière sombre ardoise + fente turquoise fine
    poly(ctx, [cx - 5, sy - 10, cx - 9.5, sy - 14, cx - 6, sy - 5], RP.goldLt, RP.goldDk, 0.7);
    poly(ctx, [cx + 5, sy - 10, cx + 9.5, sy - 14, cx + 6, sy - 5], RP.goldLt, RP.goldDk, 0.7);
    poly(ctx, [cx - 5, sy - 9, cx, sy - 12.5, cx + 5, sy - 9, cx + 4.5, sy + 0.5, cx, sy + 2, cx - 4.5, sy + 0.5], RP.gold, RP.goldDk, 1.0);
    fr(ctx, RP.goldHi, cx - 3.5, sy - 9, 2.5, 7);
    // Visière T sombre & lueur oculaire turquoise
    fr(ctx, RP.slateDeep, cx - 3.5, sy - 6.5, 7, 2.6);
    fr(ctx, RP.slateDeep, cx - 1.1, sy - 6.5, 2.2, 6.2);
    fr(ctx, `rgba(148,238,247,${(0.76 + 0.24 * p).toFixed(2)})`, cx - 3, sy - 5.6, 6, 1.1);
    // Panache royal au cimier
    poly(ctx, [cx - 1.5, sy - 12, cx, sy - 18, cx + 1.5, sy - 12], isR ? RP.velvetHi : RP.tealLt);
    // Hallebarde dorée à gemme turquoise
    fr(ctx, RP.goldDk, spX - 1.2, sy - 16, 2.4, 34);
    fr(ctx, RP.goldHi, spX - 0.3, sy - 16, 0.9, 33);
    poly(ctx, [spX, sy - 25, spX + 3.8, sy - 17, spX, sy - 13.5, spX - 3.8, sy - 17], RP.goldLt, RP.goldDk, 0.8);
    el(ctx, `rgba(148,238,247,${(0.78 + 0.22 * p).toFixed(2)})`, spX, sy - 17.5, 1.9, 2.6);
    drawGlow(ctx, spX, sy - 18, 16 + p * 4, "66,198,217", 0.16 + 0.08 * p);
  }

  function drawThroneObelisk(ctx, sx, sy, r, c, t) {
    const p = osc(t, 2.6, c * 0.7 + r * 0.5), cx = sx + 16, fl = Math.sin((t || 0) * 2.8 + c + r) * 1.4;
    drawShadow(ctx, cx, sy + 28, 12, 5.0, 0.30);
    fr(ctx, RP.marbleSh, sx + 6, sy + 22, 20, 7);
    fr(ctx, RP.marbleHi, sx + 7, sy + 18, 18, 5);
    fr(ctx, RP.goldLt, sx + 7, sy + 17, 18, 2);
    poly(ctx, [cx - 7, sy + 17, cx + 7, sy + 17, cx + 4.5, sy - 14, cx - 4.5, sy - 14], RP.marbleMid, RP.marbleSh, 1.0);
    poly(ctx, [cx - 6, sy + 17, cx, sy + 17, cx, sy - 14, cx - 4, sy - 14], RP.marbleHi);
    fr(ctx, RP.teal, cx - 1.2, sy - 10, 2.4, 22);
    fr(ctx, `rgba(148,238,247,${(0.68 + 0.28 * p).toFixed(2)})`, cx - 0.6, sy - 9, 1.2, 20);
    fr(ctx, RP.goldLt, cx - 6, sy + 8, 12, 2);
    poly(ctx, [cx - 4.8, sy - 14, cx + 4.8, sy - 14, cx, sy - 24], RP.gold);
    poly(ctx, [cx - 4.2, sy - 14, cx, sy - 14, cx, sy - 24], RP.goldHi);
    el(ctx, `rgba(255,232,148,${(0.76 + 0.24 * p).toFixed(2)})`, cx, sy - 28 + fl, 3.0 + p * 0.6, 3.0 + p * 0.6);
    el(ctx, "#fffbe8", cx, sy - 28 + fl, 1.4, 1.4);
    drawGlow(ctx, cx, sy - 22, 24 + p * 5, P.sunRgb, 0.20 + 0.08 * p);
  }

  function drawRoyalProp(ctx, sx, sy, r, c, t, it) {
    const kd = (it && it.kind) || "monolith", cx = sx + 16, p = osc(t, 2.4, r * 0.6 + c * 0.9);
    drawShadow(ctx, cx, sy + 27, 11, 4.5, 0.28);
    if (kd === "royal_urn") {
      fr(ctx, RP.marbleSh, sx + 6, sy + 22, 20, 6);
      fr(ctx, RP.marbleHi, sx + 7, sy + 19, 18, 4);
      fr(ctx, RP.goldLt, sx + 8, sy + 18, 16, 2);
      ctx.strokeStyle = RP.goldLt; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.arc(cx - 7, sy + 10, 4.0, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx + 7, sy + 10, 4.0, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
      el(ctx, RP.goldDk, cx, sy + 12, 8.0, 8.4);
      el(ctx, RP.gold, cx, sy + 11.5, 6.8, 7.2);
      el(ctx, RP.goldHi, cx - 2.0, sy + 9.5, 2.3, 3.8);
      fr(ctx, RP.goldLt, cx - 5, sy + 1, 10, 3);
      el(ctx, RP.tealLt, cx, sy + 11, 2.2, 2.2);
      drawGlow(ctx, cx, sy + 1, 14 + p * 3, P.sunRgb, 0.14 + 0.05 * p);
    } else {
      const fl = Math.sin((t || 0) * 2.6 + c + r) * 1.5;
      fr(ctx, RP.marbleSh, sx + 7, sy + 22, 18, 6);
      fr(ctx, RP.marbleHi, sx + 8, sy + 16, 16, 7);
      fr(ctx, RP.goldLt, sx + 7, sy + 14, 18, 2.5);
      el(ctx, RP.goldDk, cx, sy + 13, 8.0, 3.5);
      el(ctx, RP.goldLt, cx, sy + 11.5, 7.0, 3.0);
      poly(ctx, [cx, sy - 9 + fl, cx + 5.5, sy + 1 + fl, cx, sy + 8 + fl, cx - 5.5, sy + 1 + fl], RP.tealDk);
      poly(ctx, [cx, sy - 7.5 + fl, cx + 4.0, sy + 1 + fl, cx, sy + 6.5 + fl, cx - 4.0, sy + 1 + fl], RP.tealLt);
      poly(ctx, [cx, sy - 6.5 + fl, cx - 1.8, sy + 0.5 + fl, cx, sy + 2.5 + fl], "#e8fdff");
      drawGlow(ctx, cx, sy + fl, 20 + p * 4, "66,198,217", 0.18 + 0.08 * p);
    }
  }

  function drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th) {
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks, idx = getLmIndex(s);
    if (lm) {
      if (lm.throneGuards) for (let i = 0; i < lm.throneGuards.length; i++) {
        const gd = lm.throneGuards[i];
        if (gd && gd.x === c && gd.y === r) drawThroneGuard(ctx, sx, sy, r, c, t, gd.side);
      }
      if (lm.throneObelisks) for (let i = 0; i < lm.throneObelisks.length; i++) {
        const ob = lm.throneObelisks[i];
        if (ob && ob.x === c && ob.y === r) drawThroneObelisk(ctx, sx, sy, r, c, t);
      }
    }
    const list = idx && idx.byKey[c + "," + r];
    if (list) for (let i = 0; i < list.length; i++) {
      const tp = list[i].type, it = list[i].item;
      if (tp === "pillars") drawRoyalPillar(ctx, sx, sy);
      else if (tp === "braziers") drawRoyalBrazier(ctx, sx, sy, r, c, t);
      else if (tp === "lanterns") drawRoyalLantern(ctx, sx, sy, r, c, t);
      else if (tp === "banners") drawStandingBanner(ctx, sx, sy, r, c, t, it);
      else if (tp === "fences") drawRoyalBalustrade(ctx, sx, sy, r, c, idx);
      else if (tp === "props") drawRoyalProp(ctx, sx, sy, r, c, t, it);
    }
    void tile; void th;
    return true;
  }

  /* === 4. CACHE HORS-ÉCRAN : GRAND TRÔNE SOLAIRE MONUMENTAL (160×128) === */
  let _throneCache = null;
  function getThroneCanvas(th) {
    if (!th || typeof document === "undefined") return null;
    const w = (th.x1 - th.x0 + 1) * T, h = (th.y1 - th.y0 + 1) * T;
    const rdy = ready("r7.sol_warm_c") ? 1 : 0;
    const sig = `sol_tr_v83t_${th.x0},${th.y0},${th.x1},${th.y1},${T},${rdy}`;
    if (_throneCache && _throneCache.sig === sig) return _throneCache.canvas;

    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5);

    // Façade abside calcaire ivoire & soubassement ardoise-or
    for (let ty = 34; ty < h; ty += 32) for (let tx = 0; tx < w; tx += 32) {
      if (!spr(o, "r7.sol_warm_c", tx, ty, 32, 32)) fr(o, RP.marbleMid, tx, ty, 32, 32);
    }
    fr(o, "rgba(248,240,220,0.28)", 0, 34, w, h - 34);
    fr(o, RP.marbleSh, 0, h - 18, w, 18);
    fr(o, RP.slateDk, 4, h - 16, w - 8, 12);
    fr(o, RP.goldDk, 0, h - 19, w, 2); fr(o, RP.goldLt, 0, h - 19, w, 1);

    // Niche voûtée profonde encadrée de draperies royales cramoisies
    const nW = 72, nX = cx - 36, nTop = 36;
    const ng = o.createLinearGradient(0, nTop, 0, h - 16);
    ng.addColorStop(0, RP.lapisDeep); ng.addColorStop(0.58, "#252f4a"); ng.addColorStop(1, "#3b2c40");
    o.save(); o.fillStyle = ng;
    o.beginPath(); o.arc(cx, nTop + 28, nW * 0.5, Math.PI, 0); o.lineTo(nX + nW, h - 16); o.lineTo(nX, h - 16); o.closePath(); o.fill();
    o.strokeStyle = RP.gold; o.lineWidth = 3.2; o.stroke();
    o.strokeStyle = RP.goldHi; o.lineWidth = 1.2; o.stroke();
    o.restore();
    // Draperies velours latérales dans l'abside
    poly(o, [nX + 3, nTop + 18, nX + 16, nTop + 14, nX + 12, h - 22, nX + 3, h - 22], RP.velvetDk, RP.goldLt, 1.0);
    poly(o, [nX + 5, nTop + 18, nX + 13, nTop + 16, nX + 9, h - 24, nX + 5, h - 24], RP.velvet);
    poly(o, [nX + nW - 3, nTop + 18, nX + nW - 16, nTop + 14, nX + nW - 12, h - 22, nX + nW - 3, h - 22], RP.velvetDk, RP.goldLt, 1.0);
    poly(o, [nX + nW - 5, nTop + 18, nX + nW - 13, nTop + 16, nX + nW - 9, h - 24, nX + nW - 5, h - 24], RP.velvet);

    // Corniche & balustrade royale
    fr(o, RP.marbleSh, 0, 32, w, 8); fr(o, RP.marbleHi, 0, 31, w, 5); fr(o, RP.goldLt, 0, 36, w, 2);
    for (let mx = 6; mx < w - 8; mx += 14) {
      if (Math.abs(mx + 4 - cx) < 42) continue;
      fr(o, RP.marbleSh, mx, 24, 9, 8); fr(o, RP.marbleHi, mx + 1, 24, 6, 6); fr(o, RP.goldLt, mx, 23, 9, 1.5);
    }
    // 3 coupoles nervurées 3D
    drawRibbedDome(o, 18, 34, 15, 22, DOME_BLUE, 10);
    drawRibbedDome(o, w - 18, 34, 15, 22, DOME_BLUE, 10);
    drawRibbedDome(o, cx, 38, 34, 30, DOME_BLUE, 12);

    // 4 colonnes cannelées & 2 vitraux lancettes
    drawFlutedColumn(o, 6, 40, 12, 72); drawFlutedColumn(o, 34, 40, 12, 72);
    drawFlutedColumn(o, w - 46, 40, 12, 72); drawFlutedColumn(o, w - 18, 40, 12, 72);
    drawStainedLancet(o, 19, 49, 13, 38, true); drawStainedLancet(o, w - 32, 49, 13, 38, true);

    // Estrade à 3 degrés + tapis royal continu 60px (cx-30 .. cx+30, aligné sur c=14..16 r=6!)
    [{ w: 102, y: h - 10, hh: 10 }, { w: 86, y: h - 20, hh: 10 }, { w: 72, y: h - 28, hh: 8 }].forEach(tr => {
      fr(o, RP.marbleSh, cx - tr.w * 0.5, tr.y, tr.w, tr.hh);
      fr(o, RP.marbleHi, cx - tr.w * 0.5 + 1, tr.y, tr.w - 2, 4);
      fr(o, RP.slate, cx - tr.w * 0.5 + 1, tr.y + 4, tr.w - 2, tr.hh - 5);
      fr(o, RP.goldLt, cx - tr.w * 0.5, tr.y, tr.w, 1.5);
    });
    fr(o, RP.velvetSh, cx - 30, h - 28, 60, 28);
    fr(o, RP.goldDk, cx - 29, h - 28, 58, 28);
    fr(o, RP.goldLt, cx - 28, h - 28, 56, 28);
    fr(o, RP.velvet, cx - 25, h - 28, 50, 28);
    fr(o, RP.velvetHi, cx - 23, h - 28, 2, 28);
    fr(o, "rgba(255,232,162,0.55)", cx - 21, h - 28, 1, 28);
    fr(o, "rgba(255,232,162,0.55)", cx + 20, h - 28, 1, 28);
    fr(o, "rgba(38,8,14,0.34)", cx - 28, h - 20, 56, 2);
    fr(o, "rgba(38,8,14,0.34)", cx - 28, h - 10, 56, 2);

    // Grand halo solaire à 13 rayons ciselés + gemmes turquoise
    o.save(); o.translate(cx, 66);
    for (let i = -6; i <= 6; i++) {
      const a = -Math.PI * 0.5 + i * 0.19, len = (i & 1) ? 23 : 30;
      poly(o, [0, 0, Math.cos(a - 0.06) * 14, Math.sin(a - 0.06) * 14, Math.cos(a) * len, Math.sin(a) * len, Math.cos(a + 0.06) * 14, Math.sin(a + 0.06) * 14], (i & 1) ? RP.goldLt : RP.goldHi, RP.goldDk, 0.7);
      if (i % 2 === 0) el(o, RP.tealLt, Math.cos(a) * 19, Math.sin(a) * 19, 1.8, 1.8);
    }
    o.restore();

    // Haut dossier ogival marbre/or + velours capitonné + couronne solaire
    poly(o, [cx - 20, 98, cx - 20, 58, cx, 43, cx + 20, 58, cx + 20, 98], RP.marbleSh, RP.goldLt, 2.6);
    poly(o, [cx - 15, 90, cx - 15, 62, cx, 49, cx + 15, 62, cx + 15, 90], RP.velvetDk);
    poly(o, [cx - 13, 88, cx - 13, 63, cx, 52, cx + 13, 63, cx + 13, 88], RP.velvet);
    for (let dy = 0; dy < 3; dy++) {
      line(o, cx - 11, 66 + dy * 7, cx, 71 + dy * 7, "rgba(235,208,122,0.38)", 1.0);
      line(o, cx, 71 + dy * 7, cx + 11, 66 + dy * 7, "rgba(235,208,122,0.38)", 1.0);
    }
    // Couronne dorée au sommet du dossier
    poly(o, [cx - 9, 44, cx - 10, 38, cx - 5, 41, cx, 35, cx + 5, 41, cx + 10, 38, cx + 9, 44], RP.goldLt, RP.goldDk, 0.9);
    // Gemme turquoise royale dans le fronton
    el(o, RP.goldDk, cx, 58, 6.2, 6.2); el(o, RP.goldHi, cx, 58, 4.8, 4.8);
    el(o, RP.teal, cx, 58, 3.3, 3.3); el(o, RP.tealHi, cx - 0.9, 57, 1.4, 1.4);

    // Assise monumentale & accoudoirs à têtes de lion dorées
    fr(o, RP.goldDk, cx - 23, 85, 46, 15); fr(o, RP.gold, cx - 22, 86, 44, 13);
    fr(o, RP.velvet, cx - 15, 87, 30, 9); fr(o, RP.velvetHi, cx - 13, 88, 26, 3);
    [-1, 1].forEach(sd => {
      const ax = sd < 0 ? cx - 25 : cx + 16;
      fr(o, RP.marbleSh, ax, 77, 9, 23); fr(o, RP.goldLt, ax + (sd < 0 ? 1 : 0), 75, 8, 6);
      el(o, RP.goldHi, ax + 4.5, 76.5, 3.4, 3.2); el(o, RP.teal, ax + 4.5, 76.5, 1.4, 1.4);
    });
    fr(o, RP.goldDk, 0, h - 2, w, 2);
    _throneCache = { sig, canvas: cv };
    return cv;
  }

  /* === 5. CACHE HORS-ÉCRAN : 4 TOURS SOLAIRES (baies vitrées + bouches d'aqueduc Nord) === */
  const _towerCache = Object.create(null);
  function getCornerTowerCanvas(b, variant, side) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const rdy = ready("r7.sol_warm_c") ? 1 : 0;
    const key = `${variant}_${side}`;
    const sig = `ct_v83t_${key}_${b.x0},${b.y0},${b.x1},${b.y1},${T},${rdy}`;
    if (_towerCache[key] && _towerCache[key].sig === sig) return _towerCache[key].canvas;

    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5), isNorth = variant === "north";

    for (let ty = 44; ty < h; ty += 32) for (let tx = 0; tx < w; tx += 32) {
      if (!spr(o, "r7.sol_warm_c", tx, ty, 32, 32)) fr(o, RP.marbleMid, tx, ty, 32, 32);
    }
    fr(o, "rgba(248,240,220,0.22)", 0, 44, w, h - 44);
    fr(o, "rgba(255,250,236,0.18)", 0, 44, 18, h - 44);
    fr(o, "rgba(54,44,32,0.22)", w - 16, 44, 16, h - 44);
    // Plinthe basse ardoise & or
    fr(o, RP.marbleSh, 0, h - 18, w, 18); fr(o, RP.slateDk, 4, h - 16, w - 8, 12);
    fr(o, RP.goldDk, 0, h - 19, w, 2); fr(o, RP.goldLt, 0, h - 19, w, 1);

    // Corniche & créneaux ivoire-bronze
    fr(o, RP.marbleSh, 0, 42, w, 9); fr(o, RP.marbleHi, 0, 40, w, 6); fr(o, RP.goldLt, 0, 47, w, 2);
    for (let mx = 4; mx < w - 8; mx += 16) {
      if (Math.abs(mx + 4 - cx) < 32) continue;
      fr(o, RP.marbleSh, mx, 31, 10, 9); fr(o, RP.marbleHi, mx + 1, 31, 7, 7); fr(o, RP.goldLt, mx, 30, 10, 1.5);
    }
    drawRibbedDome(o, cx, 42, 35, 31, isNorth ? DOME_BLUE : DOME_RED, 11);

    // Colonnes cannelées & 2 vitraux latéraux
    drawFlutedColumn(o, 4, 52, 12, 60); drawFlutedColumn(o, 32, 52, 10, 60);
    drawFlutedColumn(o, w - 42, 52, 10, 60); drawFlutedColumn(o, w - 16, 52, 12, 60);
    drawStainedLancet(o, 17, 58, 13, 30, !isNorth); drawStainedLancet(o, w - 30, 58, 13, 30, !isNorth);

    // Haute baie vitrée ogivale royale + balconnet balustré (ZERO porte donnant dans l'eau!)
    const bx = cx - 16, by = 52, bw = 32, bh = 48;
    drawStainedLancet(o, bx + 2, by + 2, bw - 4, bh - 8, !isNorth);
    // Rosace solaire centrale en bronze doré dans l'ogive
    ring(o, cx, by + 16, 7.5, RP.goldDk, 2.2);
    ring(o, cx, by + 16, 6.2, RP.goldHi, 1.2);
    el(o, isNorth ? RP.tealHi : "#fff2b5", cx, by + 16, 3.0, 3.0);
    // Balconnet à balustrade ivoire & or sous la baie
    const balY = by + bh - 4;
    fr(o, RP.marbleSh, cx - 20, balY + 9, 40, 5);
    fr(o, RP.marbleHi, cx - 19, balY + 7, 38, 3);
    fr(o, RP.goldLt, cx - 20, balY + 6, 40, 1.5);
    for (let lx = cx - 16; lx <= cx + 14; lx += 6) {
      fr(o, RP.marbleSh, lx, balY - 1, 3, 7); fr(o, RP.marbleHi, lx, balY - 1, 2, 7);
    }
    fr(o, RP.marbleHi, cx - 20, balY - 3, 40, 3);
    fr(o, RP.goldLt, cx - 20, balY - 3, 40, 1);

    // Gueule d'aqueduc en bronze doré sur les tours Nord (alignée sur moatSpouts c=4 NW & c=27 NE!)
    if (isNorth) {
      const sx0 = side === "L" ? 64 : 32;
      fr(o, RP.marbleSh, sx0 + 4, h - 18, 24, 18);
      fr(o, RP.goldDk, sx0 + 6, h - 16, 20, 16);
      fr(o, RP.goldLt, sx0 + 6, h - 16, 20, 3);
      fr(o, RP.tealDeep, sx0 + 9, h - 11, 14, 11);
      fr(o, RP.teal, sx0 + 10, h - 8, 12, 8);
      fr(o, "rgba(148,238,247,0.65)", sx0 + 12, h - 8, 8, 8);
    }
    fr(o, RP.goldDk, 0, h - 2, w, 2);
    _towerCache[key] = { sig, canvas: cv };
    return cv;
  }

  /* === 6. PILIERS D'ARCHE & REMPARTS EXTÉRIEURS (SEAM OUTER CORRIGÉ!) === */
  function findEntryPier(s, r, c) {
    const ar = s && s.landmarks && s.landmarks.entryArch;
    if (!ar) return null;
    if (inBox(ar.leftPier, c, r, 0)) return { side: "L", box: ar.leftPier };
    if (inBox(ar.rightPier, c, r, 0)) return { side: "R", box: ar.rightPier };
    return null;
  }

  function drawArchPierTile(ctx, sx, sy, r, c, pr, t) {
    const b = pr.box, isBot = r === b.y1, isTop = r === b.y0, isLeftCol = c === b.x0;
    if (!spr(ctx, "r7.sol_warm_c", sx, sy, T, T)) fr(ctx, RP.marbleMid, sx, sy, T, T);
    fr(ctx, "rgba(248,240,220,0.22)", sx, sy, T, T);
    if (isLeftCol) fr(ctx, "rgba(255,250,236,0.20)", sx, sy, 6, T);
    else fr(ctx, "rgba(62,50,36,0.20)", sx + T - 6, sy, 6, T);
    if (isBot) {
      drawFlutedColumn(ctx, sx + 9, sy - 6, 14, T + 4);
      fr(ctx, RP.goldDk, sx, sy + T - 3, T, 3); fr(ctx, RP.goldLt, sx, sy + T - 3, T, 1);
    } else if (isTop) {
      fr(ctx, RP.marbleSh, sx, sy, T, 4); fr(ctx, RP.marbleHi, sx, sy + 2, T, 8); fr(ctx, RP.goldLt, sx, sy + 10, T, 2);
      if ((pr.side === "L" && !isLeftCol) || (pr.side === "R" && isLeftCol)) {
        const p = osc(t, 2.4, pr.side === "L" ? 0 : 1.3);
        el(ctx, RP.goldDk, sx + 16, sy + 18, 6.2, 6.2); el(ctx, RP.goldLt, sx + 16, sy + 18, 4.6, 4.6);
        el(ctx, `rgba(255,232,148,${(0.75 + 0.25 * p).toFixed(2)})`, sx + 16, sy + 18, 2.5, 2.5);
      }
    }
    return true;
  }

  function drawRampartTopBase(ctx, sx, sy) {
    if (!spr(ctx, "r7.sol_warm_c", sx, sy, T, T)) fr(ctx, RP.marbleMid, sx, sy, T, T);
    fr(ctx, "rgba(44,42,50,0.52)", sx, sy, T, T);
  }

  function drawOuterRampartTile(ctx, sx, sy, r, c, s) {
    const sW = isWallAt(s, r + 1, c), nW = isWallAt(s, r - 1, c), wW = isWallAt(s, r, c - 1), eW = isWallAt(s, r, c + 1);
    if (!sW) {
      if (!spr(ctx, "r7.sol_warm_c", sx, sy, T, T)) fr(ctx, RP.marbleMid, sx, sy, T, T);
      fr(ctx, "rgba(104,90,72,0.22)", sx, sy, T, T);
      fr(ctx, RP.marbleHi, sx, sy, T, 3); fr(ctx, RP.goldLt, sx, sy + 3, T, 1.5);
      // Arcades sculptées sur la galerie Nord (r=1) + niches d'aqueduc en bronze alignées sur c=8,10,20,22
      if (r === 1 && c >= 6 && c <= 25) {
        const isSpout = c === 8 || c === 10 || c === 20 || c === 22;
        if (isSpout) {
          ctx.fillStyle = "rgba(38,44,58,0.48)";
          ctx.beginPath(); ctx.arc(sx + 16, sy + 16, 10.5, Math.PI, 0); ctx.lineTo(sx + 26.5, sy + T - 3); ctx.lineTo(sx + 5.5, sy + T - 3); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = RP.goldLt; ctx.lineWidth = 1.4; ctx.stroke();
          fr(ctx, RP.goldDk, sx + 9, sy + 20, 14, 9);
          fr(ctx, RP.tealDeep, sx + 11, sy + 23, 10, 6);
        } else if ((c & 1) === 0) {
          ctx.fillStyle = "rgba(62,54,44,0.26)";
          ctx.beginPath(); ctx.arc(sx + 16, sy + 16, 10, Math.PI, 0); ctx.lineTo(sx + 26, sy + T - 3); ctx.lineTo(sx + 6, sy + T - 3); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = "rgba(196,148,62,0.42)"; ctx.lineWidth = 1.2; ctx.stroke();
        }
      }
      fr(ctx, RP.marbleSh, sx, sy + T - 3, T, 3);
    } else if (!nW || !wW || !eW) {
      if (!spr(ctx, "r7.sol_warm_c", sx, sy, T, T)) fr(ctx, RP.marbleMid, sx, sy, T, T);
      fr(ctx, "rgba(68,62,58,0.34)", sx, sy, T, T);
      if (!nW) { fr(ctx, RP.marbleHi, sx, sy, T, 3); fr(ctx, RP.goldLt, sx, sy + 3, T, 1.5); }
      if (!wW) { fr(ctx, RP.marbleHi, sx, sy, 3, T); fr(ctx, RP.goldLt, sx + 3, sy, 1.5, T); }
      if (!eW) { fr(ctx, RP.marbleHi, sx + T - 3, sy, 3, T); fr(ctx, RP.goldLt, sx + T - 4.5, sy, 1.5, T); }
    } else {
      drawRampartTopBase(ctx, sx, sy);
    }
  }

  function drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) {
    const lm = s && s.landmarks;
    if (!lm) return false;
    if (r === 31 && c >= 14 && c <= 16) return false;

    // 1. Grand Trône Solaire Monumental (5×4) + Couronne Solaire animée
    if (lm.throne && inBox(lm.throne, c, r, 0)) {
      const tb = lm.throne, cv = getThroneCanvas(tb);
      if (r === tb.y0) drawRoyalMoatTile(ctx, sx, sy, r, c, t, s);
      if (cv) { ctx.imageSmoothingEnabled = false; ctx.drawImage(cv, (c - tb.x0) * T, (r - tb.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T); }
      if (r === tb.y0 + 1 && (c === tb.x0 || c === tb.x1)) {
        drawRoyalVelvetBanner(ctx, sx + 16, sy + 6, 15, 24, c === tb.x0 ? "teal" : "crimson", Math.sin((t || 0) * 2.2 + c * 0.7) * 1.1);
      }
      if (r === tb.y0 + 1 && c === tb.x0 + 2) {
        const p = osc(t, 2.0, 0.2), alive = isBossAlive(s, null);
        // Halo de Couronne Solaire flottante au-dessus du dossier
        drawGlow(ctx, sx + 16, sy + 7, 15 + p * 3, P.sunRgb, (alive ? 0.22 : 0.14) + 0.08 * p);
        drawGlow(ctx, sx + 16, sy + 26, 16 + p * 4, alive ? "140,235,245" : "114,218,181", 0.22 + 0.10 * p);
        el(ctx, `rgba(255,244,188,${(0.40 + 0.32 * p).toFixed(2)})`, sx + 16, sy + 26, 4.4 + p, 4.4 + p);
      }
      return true;
    }

    // 2. 4 Tours Solaires d'angle à coupoles 3D (zéro couture sombre sur tw.y0!)
    if (lm.cornerTowers) {
      for (let i = 0; i < lm.cornerTowers.length; i++) {
        const tw = lm.cornerTowers[i];
        if (!inBox(tw, c, r, 0)) continue;
        if (r === tw.y0) {
          if (tw.variant === "south") drawRoyalMoatTile(ctx, sx, sy, r, c, t, s);
          else drawRampartTopBase(ctx, sx, sy);
        }
        const cv = getCornerTowerCanvas(tw, tw.variant, tw.side);
        if (cv) { ctx.imageSmoothingEnabled = false; ctx.drawImage(cv, (c - tw.x0) * T, (r - tw.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T); }
        if (r === tw.y1 - 1 && (c === tw.x0 || c === tw.x1)) {
          drawRoyalVelvetBanner(ctx, sx + 16, sy - 6, 14, 24, tw.variant === "north" ? "teal" : "crimson", Math.sin((t || 0) * 2.3 + c * 0.6 + i) * 1.0);
        }
        if (r === tw.y0 && (c === tw.x0 + 1 || c === tw.x0 + 2)) {
          const p = osc(t, 3.4, i * 1.3 + c * 0.5), fx = c === tw.x0 + 1 ? sx + 32 : sx;
          el(ctx, `rgba(255,232,148,${(0.46 + 0.32 * p).toFixed(2)})`, fx, sy + 2, 5.4 + p * 1.4, 5.4 + p * 1.4);
          el(ctx, "#fffbe6", fx, sy + 2, 2.2, 2.2);
        }
        return true;
      }
    }

    const pr = findEntryPier(s, r, c);
    if (pr) return drawArchPierTile(ctx, sx, sy, r, c, pr, t);
    drawOuterRampartTile(ctx, sx, sy, r, c, s);
    void nW; void sW; void wW; void eW; void th;
    return true;
  }

  /* === 7. AUTEL SOLAIRE DU BOSS HAUTE-LISIBILITÉ === */
  function drawSolarBossAltar(ctx, sx, sy, t, ex) {
    const alive = !ex || ex.bossAlive !== false;
    const cx = sx + 16, cy = sy + 16, p = osc(t, alive ? 2.2 : 1.2, 0.3);
    ctx.save();
    el(ctx, alive ? "rgba(16,44,72,0.28)" : "rgba(24,78,66,0.18)", cx, cy, 32, 32);
    ring(ctx, cx, cy, 30, alive ? `rgba(235,208,122,${(0.76 + 0.22 * p).toFixed(2)})` : "rgba(196,148,62,0.52)", 2.2);
    ring(ctx, cx, cy, 24, alive ? `rgba(57,191,212,${(0.72 + 0.24 * p).toFixed(2)})` : "rgba(114,218,181,0.44)", 1.5);
    ctx.save(); ctx.translate(cx, cy); ctx.rotate((t || 0) * (alive ? 0.44 : 0.08));
    ctx.strokeStyle = alive ? RP.goldHi : RP.goldLt; ctx.lineWidth = 1.6;
    for (let st = 0; st < 2; st++) {
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = st * 1.0472 + i * 2.0944;
        if (i) ctx.lineTo(Math.cos(a) * 18, Math.sin(a) * 18); else ctx.moveTo(Math.cos(a) * 18, Math.sin(a) * 18);
      }
      ctx.closePath(); ctx.stroke();
    }
    ctx.restore();
    poly(ctx, [cx, cy - 9, cx + 9, cy, cx, cy + 9, cx - 9, cy], RP.goldDk);
    poly(ctx, [cx, cy - 6.5, cx + 6.5, cy, cx, cy + 6.5, cx - 6.5, cy], alive ? RP.tealLt : RP.emHi);
    el(ctx, "#ffffff", cx, cy, 2.2, 2.2);
    if (alive) {
      // Halo équilibré qui souligne steel_brute sans le noyer
      drawGlow(ctx, cx, cy, 52 + p * 6, "66,198,217", 0.16 + 0.06 * p);
      drawGlow(ctx, cx, cy, 38 + p * 5, P.sunRgb, 0.14 + 0.05 * p);
      for (let i = 0; i < 4; i++) {
        const oa = (t || 0) * 1.15 + i * 1.5708;
        const ox = cx + Math.cos(oa) * 28, oy = cy - 2 + Math.sin(oa) * 20;
        drawGlow(ctx, ox, oy, 11, P.sunRgb, 0.18);
        poly(ctx, [ox, oy - 6, ox + 3.5, oy, ox, oy + 6, ox - 3.5, oy], RP.goldLt);
        poly(ctx, [ox, oy - 3.2, ox + 1.8, oy, ox, oy + 3.2, ox - 1.8, oy], RP.tealHi);
      }
    } else drawGlow(ctx, cx, cy, 36, P.sunRgb, 0.12 + 0.04 * p);
    ctx.restore();
    return true;
  }

  function drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, ex) {
    if (tile === T_ALTAR) return drawSolarBossAltar(ctx, sx, sy, (rc && rc.t) || 0, ex);
    if (tile === T_PASSAGE) {
      const p = osc((rc && rc.t) || 0, 2.4, r * 0.5 + c * 0.6);
      drawGlow(ctx, sx + 16, sy + 16, 22 + p * 4, P.sunRgb, 0.24 + 0.08 * p);
      return false;
    }
    void th;
    return false;
  }

  /* === 8. ARCHE DU SEUIL ROYAL VOÛTÉE (NE DÉBORDE PLUS DANS r=26!) === */
  function drawEntryArch(ctx, ar, camX, camY, t, viewW) {
    const x0 = ar.x0 * T - camX, x1 = (ar.x1 + 1) * T - camX, pw = x1 - x0;
    const ay = ar.y0 * T - camY - 4, ah = 32, cx = (x0 + x1) * 0.5;
    if (x1 < -40 || x0 > (viewW || 448) + 40) return;

    // Ombre douce portée sur le tapis royal
    const gSh = ctx.createLinearGradient(0, ay + ah, 0, ay + ah + 22);
    gSh.addColorStop(0, "rgba(38,30,22,0.34)"); gSh.addColorStop(1, "rgba(38,30,22,0)");
    ctx.fillStyle = gSh;
    ctx.fillRect(Math.round(x0 + 64), Math.round(ay + ah), Math.round(pw - 128), 22);

    // Arc surbaissé voûté reliant solidement les deux pylônes 2×2 + clé de voûte dorée
    const spanX0 = x0 + 64, spanX1 = x1 - 64;
    [1, -1].forEach(dir => {
      const ex = dir > 0 ? spanX0 : spanX1;
      ctx.save(); ctx.fillStyle = RP.marbleSh;
      ctx.beginPath(); ctx.moveTo(ex, ay + ah - 2); ctx.lineTo(ex + dir * 32, ay + ah - 2); ctx.quadraticCurveTo(ex + dir * 8, ay + ah + 8, ex, ay + ah + 26); ctx.closePath(); ctx.fill();
      ctx.fillStyle = RP.marbleMid;
      ctx.beginPath(); ctx.moveTo(ex, ay + ah - 2); ctx.lineTo(ex + dir * 24, ay + ah - 2); ctx.quadraticCurveTo(ex + dir * 6, ay + ah + 5, ex, ay + ah + 20); ctx.closePath(); ctx.fill();
      ctx.restore();
    });
    // Voussoirs & bordure d'arc dorée
    fr(ctx, RP.goldDk, spanX0, ay + ah - 2, spanX1 - spanX0, 3);
    fr(ctx, RP.goldLt, spanX0, ay + ah - 1, spanX1 - spanX0, 1.2);
    // Entablement lisse en marbre ivoire
    fr(ctx, RP.marbleSh, x0 - 4, ay - 1, pw + 8, ah + 2);
    fr(ctx, RP.marble, x0 - 2, ay, pw + 4, ah);
    fr(ctx, RP.marbleHi, x0 - 2, ay, pw + 4, 7);
    fr(ctx, RP.goldLt, x0 - 4, ay, pw + 8, 1.5);
    // Frise ardoise-et-or ornée de losanges de laiton
    fr(ctx, RP.slateDk, x0 + 6, ay + 10, pw - 12, 13);
    fr(ctx, RP.goldDk, x0 - 4, ay + 8, pw + 8, 2); fr(ctx, RP.goldLt, x0 - 4, ay + 8, pw + 8, 1);
    fr(ctx, RP.goldDk, x0 - 4, ay + 23, pw + 8, 2); fr(ctx, RP.goldLt, x0 - 4, ay + 23, pw + 8, 1);
    for (let rx = x0 + 18; rx < x1 - 14; rx += 22) {
      if (Math.abs(rx - cx) < 28) continue;
      poly(ctx, [rx, ay + 13, rx + 4, ay + 16.5, rx, ay + 20, rx - 4, ay + 16.5], RP.gold);
      el(ctx, RP.goldHi, rx, ay + 16.5, 1.3, 1.3);
      fr(ctx, "rgba(196,148,62,0.45)", rx + 10, ay + 12, 1.5, 9);
    }
    // Couronne solaire centrale tournante à 12 rayons + gemme turquoise
    const p = osc(t, 1.9, 0.4), mcy = ay + 16, rO = 16;
    ctx.save(); ctx.translate(cx, mcy); ctx.rotate((t || 0) * 0.14);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU, maj = (i % 2 === 0);
      poly(ctx, [Math.cos(a) * (rO + (maj ? 7 : 4)), Math.sin(a) * (rO + (maj ? 7 : 4)), Math.cos(a + 0.15) * (rO - 2), Math.sin(a + 0.15) * (rO - 2), Math.cos(a - 0.15) * (rO - 2), Math.sin(a - 0.15) * (rO - 2)], maj ? RP.goldHi : RP.goldLt);
    }
    ctx.restore();
    el(ctx, RP.goldDk, cx, mcy, 14, 14); el(ctx, RP.goldLt, cx, mcy, 11.5, 11.5);
    el(ctx, RP.slateDeep, cx, mcy, 8.8, 8.8); el(ctx, RP.tealLt, cx, mcy, 5.8, 5.8);
    el(ctx, "#ffffff", cx - 1.6, mcy - 1.6, 2.0, 2.0);
    drawGlow(ctx, cx, mcy, 44 + p * 6, P.sunRgb, 0.24 + 0.07 * p);
    // Bannières velours royales suspendues sous les deux pylônes
    const sw = Math.sin((t || 0) * 2.4) * 1.1;
    drawRoyalVelvetBanner(ctx, x0 + 32, ay + ah - 2, 18, 28, "teal", sw);
    drawRoyalVelvetBanner(ctx, x1 - 32, ay + ah - 2, 18, 28, "crimson", -sw);
  }

  /* === 9. AMBIANCE CATHÉDRALE : ARCHE, FAISCEAUX OBLIQUES, HALOS & POUSSIÈRES D'OR === */
  function drawAtmosphere(rc, th) {
    if (!rc || !rc.ctx) return;
    const ctx = rc.ctx, s = rc.session, lm = s && s.landmarks;
    const w = rc.viewW || rc.VIEW_W || 448, h = rc.viewH || rc.VIEW_H || 352;
    const cx = rc.camX || 0, cy = rc.camY || 0, t = rc.t || 0;
    const p = osc(t, 2.0, 0.3), alive = isBossAlive(s, null);

    if (lm && lm.entryArch) drawEntryArch(ctx, lm.entryArch, cx, cy, t, w);

    // 2 faisceaux solaires obliques (~18°) de cathédrale, dissipés avant r=18
    const beams = [
      { tx: 15.5 * T - cx, y1: 11.5 * T - cy, bw: 92, alpha: 0.13 + 0.04 * p },
      { tx: 15.5 * T - cx, y1: 17.2 * T - cy, bw: 112, alpha: (alive ? 0.11 : 0.08) + 0.03 * p }
    ];
    for (let i = 0; i < beams.length; i++) {
      const bm = beams[i];
      if (bm.y1 <= 16) continue;
      const sxTop = bm.tx - bm.y1 * 0.32;
      const g = ctx.createLinearGradient(sxTop, 0, bm.tx, bm.y1);
      g.addColorStop(0, `rgba(255,248,210,${bm.alpha.toFixed(2)})`);
      g.addColorStop(0.62, `rgba(255,232,148,${(bm.alpha * 0.38).toFixed(2)})`);
      g.addColorStop(1, "rgba(255,232,148,0)");
      poly(ctx, [sxTop - bm.bw * 0.32, 0, sxTop + bm.bw * 0.32, 0, bm.tx + bm.bw * 0.62, bm.y1, bm.tx - bm.bw * 0.56, bm.y1], g);
    }

    if (lm && lm.throne) {
      const tb = lm.throne, tx = ((tb.x0 + tb.x1 + 1) * 0.5) * T - cx, ty = (tb.y0 + 1.6) * T - cy;
      drawGlow(ctx, tx, ty, 112 + p * 12, P.sunRgb, (alive ? 0.22 : 0.14) + 0.05 * p);
      drawGlow(ctx, tx, ty + 6, 68 + p * 8, "66,198,217", (alive ? 0.14 : 0.08) + 0.04 * p);
    }
    if (lm && lm.cornerTowers) {
      for (let i = 0; i < lm.cornerTowers.length; i++) {
        const tw = lm.cornerTowers[i], mx = ((tw.x0 + tw.x1 + 1) * 0.5) * T - cx;
        drawGlow(ctx, mx, (tw.y0 + 1.0) * T - cy, 76 + p * 8, tw.variant === "north" ? "66,198,217" : "235,112,96", 0.14 + 0.04 * p);
        drawGlow(ctx, mx, tw.y0 * T - cy, 42 + p * 5, P.sunRgb, 0.17 + 0.05 * p);
        // Reflet doux sur les douves sous la tour
        drawGlow(ctx, mx, (tw.y1 + 1.6) * T - cy, 48 + p * 5, "148,238,247", 0.09 + 0.03 * p);
      }
    }
    if (lm && lm.sovereignArenaSeal) {
      const sx0 = (lm.sovereignArenaSeal.x + 0.5) * T - cx, sy0 = (lm.sovereignArenaSeal.y + 0.5) * T - cy;
      drawGlow(ctx, sx0, sy0, 108 + p * 10, P.sunRgb, (alive ? 0.14 : 0.08) + 0.04 * p);
      if (alive) drawGlow(ctx, sx0, sy0, 68 + p * 7, "66,198,217", 0.10 + 0.04 * p);
    }
    if (lm && lm.moatSpouts) {
      for (let i = 0; i < lm.moatSpouts.length; i++) {
        const sp = lm.moatSpouts[i];
        drawGlow(ctx, (sp.x + 0.5) * T - cx, (sp.y + 0.7) * T - cy, 32 + p * 4, "168,240,247", 0.12 + 0.04 * p);
      }
    }
    for (let i = 0; i < 18; i++) {
      const sd = (i * 2654435761) >>> 0, tw = osc(t, 1.5 + (i % 4) * 0.35, sd & 63);
      if (tw < 0.28) continue;
      const x = (((sd % w) + t * (5 + (i % 3) * 2) + Math.sin(t * 1.1 + i) * 4 - cx * 0.28) % w + w) % w;
      const y = ((((sd >>> 10) % h) + t * (i % 3 === 0 ? 4 : -3.0) - cy * 0.28) % h + h) % h;
      ctx.fillStyle = (i % 4 === 0) ? `rgba(148,238,247,${Math.min(0.60, (tw - 0.24) * 0.78).toFixed(2)})` : `rgba(255,238,168,${Math.min(0.76, (tw - 0.24) * 0.84).toFixed(2)})`;
      ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
    }
    void th;
  }

  RS.registerZone("ruines_trone", { replaceAtmosphere: true, drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere });

  WE.RUINES_TRONE = {
    VERSION: "V8.0-v83t",
    drawMoatSpoutsInTile, drawArenaSealInTile, drawThroneGuard, drawThroneObelisk,
    getThroneCanvas, getCornerTowerCanvas, drawArchPierTile, drawSolarBossAltar, drawEntryArch,
    drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere
  };
})();
