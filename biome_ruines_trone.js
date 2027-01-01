/* BIOME 7 — RUINES OUBLIÉES : Z10 SALLE DU SOUVERAIN DÉCHU (v82a — Sanctuaire Royal)
   Trône Solaire Monumental (160×128, zéro canapé), 4 Tours à coupoles 3D (128×128),
   Arche du Seuil Royal alignée T=32, Grand Sceau Astrolabe lisse (r=4.2), tapis royal
   continu, colonnes cannelées, Sentinelles Solaires, obélisques, douves turquoise. */
(() => {
  "use strict";
  const WE = (window._WE = window._WE || {});
  const RH = WE._ruinesRenderHelpers;
  const RS = WE.RUINES_SOLAR;
  if (!RH || !RS) return;

  const T = (window.MapEngine && window.MapEngine.Config && window.MapEngine.Config.TILE_PX) || 32;
  const T_HAZARD = WE.T_HAZARD !== undefined ? WE.T_HAZARD : 4;
  const T_BRIDGE = WE.T_BRIDGE !== undefined ? WE.T_BRIDGE : 5;
  const T_PATH = WE.T_PATH !== undefined ? WE.T_PATH : 1;
  const T_CAMP = WE.T_CAMP !== undefined ? WE.T_CAMP : 6;
  const T_ALTAR = WE.T_ALTAR !== undefined ? WE.T_ALTAR : 7;
  const T_FOUNTAIN = WE.T_FOUNTAIN !== undefined ? WE.T_FOUNTAIN : 8;
  const T_PASSAGE = WE.T_PASSAGE !== undefined ? WE.T_PASSAGE : 9;

  const { spr, sprClean, ready, tileHash, drawGlow, drawShadow, getCell, osc, getLmIndex } = RH;
  const P = RS.SOLAR_PAL;
  const fr = RS.fr || ((ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); });
  const el = RS.el || ((ctx, col, cx, cy, rx, ry) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(Math.round(cx), Math.round(cy), rx, ry, 0, 0, 6.2832); ctx.fill(); });
  const inBox = RS.inBox || ((b, c, r, pad) => Boolean(b && c >= b.x0 - (pad || 0) && c <= b.x1 + (pad || 0) && r >= b.y0 - (pad || 0) && r <= b.y1 + (pad || 0)));
  const isPathTile = t => t === T_PATH || t === T_CAMP || t === T_ALTAR || t === T_BRIDGE || t === T_FOUNTAIN || t === T_PASSAGE;
  const isBossAlive = (s, ex) => (ex && ex.bossAlive !== undefined) ? Boolean(ex.bossAlive) : !(s && s.bossEntity && s.bossEntity.defeated);
  const isWaterAt = (s, r, c) => {
    if (!s || !s.grid || !s.grid[r]) return false;
    const v = s.grid[r][c];
    return v === T_HAZARD || v === T_BRIDGE;
  };
  const isWallAt = (s, r, c) => {
    if (!s || !s.grid || !s.grid[r]) return true;
    return s.grid[r][c] === 2;
  };

  /* Palette royale harmonisée (calcaire ivoire, ardoise douce, bronze/or, velours cramoisi, turquoise) */
  const RP = {
    marbleHi: "#f6f0e2", marble: "#eae1cc", marbleMid: "#d9ccb0", marbleDk: "#b3a384", marbleSh: "#70624c",
    slateHi: "#7d8294", slate: "#5c6173", slateDk: "#3d4152", slateDeep: "#252938",
    goldHi: "#fff2bd", goldLt: "#ebd07a", gold: "#c4943e", goldDk: "#7d5822",
    velvetHi: "#d44248", velvet: "#a82934", velvetDk: "#6e1722", velvetSh: "#450d16",
    tealHi: "#8cebf5", tealLt: "#39bfd4", teal: "#168ea8", tealDk: "#0d5a70", tealDeep: "#083a4c",
    emHi: "#70d6b2", em: "#1e7a62", emDk: "#124c40",
    roofBlueHi: "#3da4be", roofBlue: "#1c6d87", roofBlueDk: "#0f4256",
    roofRedHi: "#d0514a", roofRed: "#9c2d31", roofRedDk: "#62171e"
  };

  /* === UTILITAIRES DE DESSIN ARCHITECTURAL === */
  function drawRibbedDome(ctx, cx, baseY, rx, ry, pal, finialH) {
    // Tambour de coupole
    const drumH = Math.max(8, Math.round(ry * 0.28));
    fr(ctx, RP.marbleSh, cx - rx + 4, baseY - drumH, (rx - 4) * 2, drumH + 2);
    fr(ctx, RP.marbleMid, cx - rx + 6, baseY - drumH, (rx - 6) * 2, drumH);
    fr(ctx, RP.marbleHi, cx - rx + 8, baseY - drumH, Math.round((rx - 6) * 0.9), drumH);
    fr(ctx, RP.goldDk, cx - rx + 3, baseY - drumH - 2, (rx - 3) * 2, 3);
    fr(ctx, RP.goldLt, cx - rx + 3, baseY - drumH - 2, (rx - 3) * 2, 1.5);
    // Dôme principal ombré
    const dBase = baseY - drumH - 1;
    const g = ctx.createRadialGradient(cx - rx * 0.30, dBase - ry * 0.62, rx * 0.08, cx, dBase - ry * 0.22, rx * 1.15);
    g.addColorStop(0, pal.hi);
    g.addColorStop(0.55, pal.mid);
    g.addColorStop(1, pal.dk);
    ctx.save();
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(cx - rx + 2, dBase);
    ctx.bezierCurveTo(cx - rx + 2, dBase - ry * 0.78, cx - rx * 0.32, dBase - ry * 1.04, cx, dBase - ry);
    ctx.bezierCurveTo(cx + rx * 0.32, dBase - ry * 1.04, cx + rx - 2, dBase - ry * 0.78, cx + rx - 2, dBase);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = RP.goldDk;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    // Nervures méridiennes en bronze doré
    const ribs = [-0.62, -0.30, 0, 0.30, 0.62];
    for (let i = 0; i < ribs.length; i++) {
      const f = ribs[i];
      ctx.strokeStyle = f <= 0 ? RP.goldLt : RP.gold;
      ctx.lineWidth = f === 0 ? 1.8 : 1.3;
      ctx.beginPath();
      ctx.moveTo(cx + (rx - 3) * f, dBase);
      ctx.bezierCurveTo(
        cx + (rx - 2) * f * 0.96, dBase - ry * 0.68,
        cx + rx * f * 0.32, dBase - ry * 0.98,
        cx, dBase - ry
      );
      ctx.stroke();
    }
    // Anneau doré à la base du dôme
    fr(ctx, RP.goldDk, cx - rx, dBase - 1, rx * 2, 4);
    fr(ctx, RP.goldLt, cx - rx + 1, dBase - 1, rx * 2 - 2, 2);
    // Reflet spéculaire net
    ctx.strokeStyle = "rgba(255,250,232,0.42)";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(cx - rx * 0.48, dBase - ry * 0.16);
    ctx.quadraticCurveTo(cx - rx * 0.46, dBase - ry * 0.62, cx - rx * 0.14, dBase - ry * 0.84);
    ctx.stroke();
    ctx.restore();
    // Lanterneau / flèche dorée
    const tipY = dBase - ry, fh = finialH || 14;
    el(ctx, RP.goldDk, cx, tipY + 1, 5.5, 3.2);
    el(ctx, RP.goldLt, cx, tipY, 4.5, 2.5);
    fr(ctx, RP.goldDk, cx - 1.5, tipY - fh + 4, 3, fh - 4);
    fr(ctx, RP.goldHi, cx - 0.5, tipY - fh + 4, 1, fh - 5);
    el(ctx, RP.gold, cx, tipY - fh + 5, 3.2, 3.2);
    el(ctx, RP.goldHi, cx - 0.8, tipY - fh + 4.2, 1.4, 1.4);
  }

  function drawFlutedColumn(ctx, x, y, w, h) {
    // Chapiteau sculpté
    fr(ctx, RP.marbleSh, x - 3, y, w + 6, 4);
    fr(ctx, RP.gold, x - 3, y, w + 6, 2);
    fr(ctx, RP.goldHi, x - 2, y, w + 4, 1);
    fr(ctx, RP.marbleHi, x - 2, y + 4, w + 4, 4);
    fr(ctx, RP.goldDk, x - 1, y + 8, w + 2, 2);
    // Fût cannelé ivoire
    const bodyY = y + 10, bodyH = Math.max(8, h - 20);
    fr(ctx, RP.marbleSh, x, bodyY, w, bodyH);
    fr(ctx, RP.marbleMid, x + 1, bodyY, w - 2, bodyH);
    fr(ctx, RP.marbleHi, x + 2, bodyY, Math.max(2, Math.floor((w - 2) * 0.48)), bodyH);
    for (let fx = x + 4; fx < x + w - 2; fx += 4) {
      fr(ctx, "rgba(112,98,76,0.34)", fx, bodyY + 1, 1, bodyH - 2);
      fr(ctx, "rgba(255,252,240,0.40)", fx + 1, bodyY + 1, 1, bodyH - 2);
    }
    // Bague médiane dorée discrète
    if (bodyH > 22) {
      fr(ctx, RP.goldDk, x - 1, bodyY + Math.floor(bodyH * 0.5), w + 2, 3);
      fr(ctx, RP.goldLt, x - 1, bodyY + Math.floor(bodyH * 0.5), w + 2, 1);
    }
    // Base & plinthe
    const bY = y + h - 10;
    fr(ctx, RP.goldDk, x - 1, bY, w + 2, 2);
    fr(ctx, RP.goldLt, x - 1, bY, w + 2, 1);
    fr(ctx, RP.marbleHi, x - 2, bY + 2, w + 4, 3);
    fr(ctx, RP.marbleDk, x - 3, bY + 5, w + 6, 3);
    fr(ctx, RP.marbleSh, x - 3, bY + 8, w + 6, 2);
  }

  function drawStainedLancet(ctx, x, y, w, h, warm) {
    const r = Math.floor(w * 0.5), cy = y + r;
    ctx.save();
    // Cadre bronze sculpté
    ctx.fillStyle = RP.marbleSh;
    ctx.beginPath();
    ctx.arc(x + r, cy, r + 2, Math.PI, 0);
    ctx.lineTo(x + w + 2, y + h + 2);
    ctx.lineTo(x - 2, y + h + 2);
    ctx.closePath(); ctx.fill();
    // Vitrail lumineux ambre/turquoise
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    if (warm) {
      g.addColorStop(0, "#fff0ad");
      g.addColorStop(0.45, "#e0a54a");
      g.addColorStop(1, "#1e6e88");
    } else {
      g.addColorStop(0, "#a8f2fa");
      g.addColorStop(0.48, "#228ea8");
      g.addColorStop(1, "#183e58");
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x + r, cy, r, Math.PI, 0);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath(); ctx.fill();
    // Meneaux en bronze doré
    fr(ctx, RP.goldDk, x + r - 0.7, y + 1, 1.4, h - 1);
    fr(ctx, RP.goldDk, x, y + Math.round(h * 0.52), w, 1.6);
    fr(ctx, RP.goldLt, x + 1, y + Math.round(h * 0.52) - 0.8, w - 2, 0.8);
    // Appui de fenêtre ivoire
    fr(ctx, RP.marbleHi, x - 3, y + h, w + 6, 3);
    fr(ctx, RP.marbleSh, x - 3, y + h + 3, w + 6, 2);
    ctx.restore();
  }

  function drawRoyalVelvetBanner(ctx, cx, topY, w, h, variant, sway) {
    const sw = sway || 0;
    const isTeal = variant === "teal";
    const cHi = isTeal ? RP.emHi : RP.velvetHi;
    const cMid = isTeal ? RP.em : RP.velvet;
    const cDk = isTeal ? RP.emDk : RP.velvetDk;
    const hw = w * 0.5;
    // Barre & embouts dorés
    fr(ctx, RP.goldDk, cx - hw - 3, topY, w + 6, 3);
    fr(ctx, RP.goldLt, cx - hw - 2, topY, w + 4, 1.5);
    el(ctx, RP.goldHi, cx - hw - 3, topY + 1.5, 2.2, 2.2);
    el(ctx, RP.goldHi, cx + hw + 3, topY + 1.5, 2.2, 2.2);
    // Drapé en queue d'aronde
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - hw, topY + 3);
    ctx.lineTo(cx + hw, topY + 3);
    ctx.lineTo(cx + hw + sw, topY + h - 5);
    ctx.lineTo(cx + sw * 0.7, topY + h);
    ctx.lineTo(cx - hw + sw, topY + h - 5);
    ctx.closePath();
    const g = ctx.createLinearGradient(cx - hw, topY, cx + hw, topY + h);
    g.addColorStop(0, cHi);
    g.addColorStop(0.55, cMid);
    g.addColorStop(1, cDk);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = RP.goldLt;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    // Pli central & soleil doré
    fr(ctx, "rgba(255,244,210,0.16)", cx - hw * 0.45 + sw * 0.2, topY + 4, hw * 0.35, h - 12);
    const ey = topY + Math.round(h * 0.42), ex = cx + sw * 0.4;
    ctx.strokeStyle = RP.goldHi;
    ctx.lineWidth = 1.1;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.2832;
      ctx.beginPath();
      ctx.moveTo(ex + Math.cos(a) * 2.5, ey + Math.sin(a) * 2.5);
      ctx.lineTo(ex + Math.cos(a) * (i % 2 === 0 ? 5.2 : 3.8), ey + Math.sin(a) * (i % 2 === 0 ? 5.2 : 3.8));
      ctx.stroke();
    }
    el(ctx, RP.goldHi, ex, ey, 2.4, 2.4);
    el(ctx, isTeal ? RP.tealHi : RP.goldLt, ex, ey, 1.1, 1.1);
    // Gland doré en bas
    el(ctx, RP.goldLt, cx + sw * 0.7, topY + h + 1, 1.8, 2.4);
    ctx.restore();
  }

  /* === 1. DÉVERSOIRS TURQUOISE DU BASSIN SACRÉ === */
  function drawMoatSpoutsInTile(ctx, sx, sy, r, c, t, spouts) {
    if (!spouts || !spouts.length) return;
    for (let i = 0; i < spouts.length; i++) {
      const sp = spouts[i];
      if (sp.x !== c || sp.y !== r) continue;
      const p = osc(t, 3.0, i * 0.95);
      const flow = ((t || 0) * 30 + i * 7) % 16;
      // Bouche d'écoulement sculptée en ivoire et bronze
      fr(ctx, RP.marbleSh, sx + 5, sy, 22, 10);
      fr(ctx, RP.marbleHi, sx + 6, sy, 20, 4);
      fr(ctx, RP.gold, sx + 5, sy + 3, 22, 2);
      fr(ctx, RP.tealDeep, sx + 9, sy + 5, 14, 5);
      // Cascade turquoise cristalline
      ctx.save(); ctx.beginPath(); ctx.rect(sx + 10, sy + 5, 12, 19); ctx.clip();
      fr(ctx, RP.teal, sx + 10, sy + 5, 12, 19);
      fr(ctx, "rgba(140,235,245,0.62)", sx + 12, sy + 5, 8, 19);
      fr(ctx, "rgba(255,255,255,0.88)", sx + 14, sy + 5 + flow * 0.85, 4, 5);
      fr(ctx, "rgba(255,255,255,0.58)", sx + 12, sy + ((flow + 9) % 18), 2, 4);
      ctx.restore();
      el(ctx, `rgba(218,252,255,${(0.68 + 0.24 * p).toFixed(2)})`, sx + 16, sy + 24, 9 + p * 2, 4 + p);
      el(ctx, "#ffffff", sx + 16, sy + 23, 4.5, 2.2);
      ctx.strokeStyle = `rgba(140,235,245,${(0.32 + 0.24 * p).toFixed(2)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(sx + 16, sy + 24, 12.5 + p * 3.0, 5.4 + p * 1.1, 0, 0, 6.2832); ctx.stroke();
    }
  }

  /* === 2. DOUVES TURQUOISE ROYALES (0 nénuphar parasite) === */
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
    const n = isOpen(r - 1, c), sv = isOpen(r + 1, c);
    const w = isOpen(r, c - 1), e = isOpen(r, c + 1);
    if (!spr(ctx, `r7.cwat_l_c_${f}`, sx, sy, T, T)) fr(ctx, RP.teal, sx, sy, T, T);
    // Glacis turquoise profond & noble
    fr(ctx, "rgba(10,96,122,0.40)", sx, sy, T, T);
    // Engrenages de laiton immergés (reliquats de l'horlogerie royale)
    const sg = lm && lm.submergedGears;
    if (sg && sg.length) {
      for (let i = 0; i < sg.length; i++) {
        const g = sg[i], rPx = (g.r || 1.4) * T;
        if (Math.hypot(c - g.x, r - g.y) * T > rPx + T) continue;
        ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
        RS.drawBrassGear(ctx, sx + (g.x - c) * T + 16, sy + (g.y - r) * T + 16, rPx, (t || 0) * (i & 1 ? -0.26 : 0.24) + i, 0.50, osc(t, 1.8, i));
        ctx.restore();
      }
      fr(ctx, "rgba(14,116,142,0.22)", sx, sy, T, T);
    }
    // Fins reflets caustiques
    const h = tileHash(r, c, 1013);
    if ((r + c) % 2 === 0) {
      const drift = ((t || 0) * 12 + (h % 20)) % 32;
      const ly = sy + 7 + (h % 16);
      fr(ctx, "rgba(140,235,245,0.26)", sx + drift, ly, Math.min(9, T - drift), 1.5);
      if (h % 3 === 0) fr(ctx, "rgba(255,242,188,0.24)", sx + ((drift + 11) % 27), ly - 2, 4, 1);
    }
    // Margelles ivoire-et-bronze & ombres portées sur l'eau
    if (!n) {
      fr(ctx, RP.marbleDk, sx, sy, T, 4);
      fr(ctx, RP.gold, sx, sy + 4, T, 1);
      fr(ctx, "rgba(8,42,56,0.42)", sx, sy + 5, T, 5);
      fr(ctx, "rgba(8,42,56,0.18)", sx, sy + 10, T, 3);
    }
    if (!sv) {
      fr(ctx, RP.marbleDk, sx, sy + T - 3, T, 3);
      fr(ctx, RP.marbleHi, sx, sy + T - 2, T, 2);
      fr(ctx, "rgba(196,148,62,0.52)", sx, sy + T - 4, T, 1);
    }
    if (!w) {
      fr(ctx, RP.marbleDk, sx, sy, 3, T);
      fr(ctx, "rgba(8,42,56,0.30)", sx + 3, sy, 4, T);
    }
    if (!e) {
      fr(ctx, RP.marbleDk, sx + T - 3, sy, 3, T);
      fr(ctx, "rgba(8,42,56,0.22)", sx + T - 6, sy, 3, T);
    }
    if (s && getCell(s, r - 1, c) === T_BRIDGE) {
      fr(ctx, "rgba(8,38,52,0.44)", sx, sy, T, 8);
      fr(ctx, "rgba(15,109,130,0.24)", sx, sy + 8, T, 4);
    }
    if (s && getCell(s, r, c - 1) === T_BRIDGE) {
      fr(ctx, "rgba(8,38,52,0.34)", sx, sy, 6, T);
    }
    if (s && getCell(s, r, c + 1) === T_BRIDGE) {
      fr(ctx, "rgba(8,38,52,0.28)", sx + T - 6, sy, 6, T);
    }
    if (lm && lm.moatSpouts) drawMoatSpoutsInTile(ctx, sx, sy, r, c, t, lm.moatSpouts);
  }

  /* === 3. DALLAGE MARBRE IVOIRE, ESTRADE, TAPIS ROYAL & SCEAU ASTROLABE LISSE === */
  function drawRoyalMarbleBase(ctx, sx, sy, r, c, isPath, s) {
    const h = tileHash(r, c, 709);
    const wv = Math.sin(r * 0.25 + c * 0.21) * 0.5 + 0.5;
    if (!spr(ctx, isPath ? "r7.sol_light_c" : "r7.sol_warm_c", sx, sy, T, T)) {
      fr(ctx, isPath ? RP.marbleHi : RP.marble, sx, sy, T, T);
    }
    // Glacis marbre ivoire lisse unifiant le sanctuaire
    fr(ctx, isPath
      ? `rgba(255,249,232,${(0.24 + wv * 0.10).toFixed(2)})`
      : `rgba(246,238,218,${(0.18 + wv * 0.08).toFixed(2)})`, sx, sy, T, T);
    // Veine de marbre / incrustation damier très sobre
    if (((r + c) & 1) === 0 && !isPath) {
      fr(ctx, "rgba(255,250,236,0.12)", sx + 1, sy + 1, T - 2, T - 2);
    }
    if (h % 9 === 0 && !isPath) {
      fr(ctx, "rgba(179,163,132,0.14)", sx + 4, sy + 15, T - 8, 1);
    }
    // Margelles ivoire-et-bronze au ras des douves
    if (s) {
      const nW = isWallAt(s, r - 1, c), wW = isWallAt(s, r, c - 1), eW = isWallAt(s, r, c + 1);
      const nH = isWaterAt(s, r - 1, c), sH = isWaterAt(s, r + 1, c);
      const wH = isWaterAt(s, r, c - 1), eH = isWaterAt(s, r, c + 1);
      if (nW) { fr(ctx, "rgba(54,44,34,0.28)", sx, sy, T, 4); fr(ctx, "rgba(54,44,34,0.12)", sx, sy + 4, T, 5); }
      if (wW) { fr(ctx, "rgba(54,44,34,0.18)", sx, sy, 3, T); }
      if (eW) { fr(ctx, "rgba(54,44,34,0.10)", sx + T - 2, sy, 2, T); }
      if (nH) { fr(ctx, RP.marbleHi, sx, sy, T, 2); fr(ctx, RP.gold, sx, sy + 2, T, 1); }
      if (sH) { fr(ctx, RP.marbleHi, sx, sy + T - 3, T, 2); fr(ctx, RP.gold, sx, sy + T - 4, T, 1); fr(ctx, RP.marbleSh, sx, sy + T - 1, T, 1); }
      if (wH) { fr(ctx, RP.marbleHi, sx, sy, 2, T); fr(ctx, RP.gold, sx + 2, sy, 1, T); }
      if (eH) { fr(ctx, RP.marbleHi, sx + T - 2, sy, 2, T); fr(ctx, RP.gold, sx + T - 3, sy, 1, T); }
    }
  }

  function drawArenaRingInTile(ctx, sx, sy, r, c) {
    const cx = sx + (15 - c) * T + 16, cy = sy + (13 - r) * T + 16;
    const rad = 7.2 * T;
    if (Math.abs(Math.hypot(c - 15, r - 13) * T - rad) > T * 1.4) return;
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    ctx.strokeStyle = "rgba(125,88,34,0.34)"; ctx.lineWidth = 7.5;
    ctx.beginPath(); ctx.arc(cx, cy, rad, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = "rgba(235,208,122,0.52)"; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(cx, cy, rad, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = "rgba(22,142,168,0.44)"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(cx, cy, rad - 5.5, 0, 6.2832); ctx.stroke();
    ctx.restore();
  }

  function drawArenaSealInTile(ctx, sx, sy, r, c, t, seal, alive) {
    const rPx = (seal.r || 4.2) * T;
    if (Math.hypot(c - seal.x, r - seal.y) * T > rPx + T * 1.2) return;
    const cx = sx + (seal.x - c) * T + 16, cy = sy + (seal.y - r) * T + 16;
    const p = osc(t, alive ? 2.0 : 1.1, 0.35);
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();

    // Disque marbre ivoire poli parfaitement lisse (zéro sol_dais_lg pixelisé)
    el(ctx, "rgba(72,58,36,0.22)", cx, cy + 2, rPx + 4, rPx + 4);
    const dg = ctx.createRadialGradient(cx, cy, rPx * 0.12, cx, cy, rPx);
    dg.addColorStop(0, "#faf4e6");
    dg.addColorStop(0.58, "#ece3ce");
    dg.addColorStop(0.86, "#dfd2b4");
    dg.addColorStop(1, "#cbb992");
    el(ctx, dg, cx, cy, rPx, rPx);

    // Double lunette extérieure en marbre ombré & bronze doré
    ctx.strokeStyle = RP.marbleSh; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 2.5, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = RP.goldDk; ctx.lineWidth = 4.0;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 7.5, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = alive ? RP.goldHi : RP.goldLt; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 7.5, 0, 6.2832); ctx.stroke();

    // 24 graduations horaires gravées
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * 6.2832, maj = i % 6 === 0;
      ctx.strokeStyle = maj ? RP.goldHi : RP.goldDk;
      ctx.lineWidth = maj ? 2.2 : 1.1;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * rPx * (maj ? 0.85 : 0.89), cy + Math.sin(a) * rPx * (maj ? 0.85 : 0.89));
      ctx.lineTo(cx + Math.cos(a) * rPx * 0.94, cy + Math.sin(a) * rPx * 0.94);
      ctx.stroke();
    }

    // Canal circulaire turquoise sacré (lisse & lumineux)
    ctx.strokeStyle = RP.tealDeep; ctx.lineWidth = 12.0;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.78, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = RP.teal; ctx.lineWidth = 8.4;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.78, 0, 6.2832); ctx.stroke();
    ctx.save();
    ctx.translate(cx, cy); ctx.rotate((t || 0) * 0.14);
    ctx.strokeStyle = `rgba(140,235,245,${(alive ? 0.62 + 0.22 * p : 0.36 + 0.14 * p).toFixed(2)})`;
    ctx.lineWidth = 2.6;
    ctx.setLineDash([14, 18]);
    ctx.beginPath(); ctx.arc(0, 0, rPx * 0.78, 0, 6.2832); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    ctx.strokeStyle = RP.goldLt; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.78 + 5.8, 0, 6.2832); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.78 - 5.8, 0, 6.2832); ctx.stroke();

    // 8 branches d'étoile des vents ciselées en bronze & or
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.2832, maj = (i % 2 === 0);
      const rIn = rPx * 0.34, rOut = rPx * (maj ? 0.72 : 0.60), wAng = maj ? 0.09 : 0.055;
      ctx.fillStyle = maj ? "rgba(196,148,62,0.52)" : "rgba(196,148,62,0.30)";
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut);
      ctx.lineTo(cx + Math.cos(a + wAng) * rIn, cy + Math.sin(a + wAng) * rIn);
      ctx.lineTo(cx + Math.cos(a - wAng) * rIn, cy + Math.sin(a - wAng) * rIn);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = maj ? RP.goldDk : "rgba(125,88,34,0.45)";
      ctx.lineWidth = 1.0; ctx.stroke();
    }

    // 4 médaillons cardinaux en losange ivoire/or (zéro crest_w_* carré!)
    const card = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    for (let i = 0; i < 4; i++) {
      const mx = cx + card[i][0] * rPx * 0.78, my = cy + card[i][1] * rPx * 0.78;
      ctx.fillStyle = RP.goldDk;
      ctx.beginPath(); ctx.moveTo(mx, my - 10); ctx.lineTo(mx + 10, my); ctx.lineTo(mx, my + 10); ctx.lineTo(mx - 10, my); ctx.closePath(); ctx.fill();
      ctx.fillStyle = RP.marbleHi;
      ctx.beginPath(); ctx.moveTo(mx, my - 7.5); ctx.lineTo(mx + 7.5, my); ctx.lineTo(mx, my + 7.5); ctx.lineTo(mx - 7.5, my); ctx.closePath(); ctx.fill();
      el(ctx, alive ? RP.tealLt : RP.goldLt, mx, my, 3.0, 3.0);
      el(ctx, "#ffffff", mx - 0.8, my - 0.8, 1.1, 1.1);
    }

    // 4 fleurons diagonaux en bronze (zéro sol_win_r1!)
    const diag = [[1, -1], [1, 1], [-1, 1], [-1, -1]];
    for (let i = 0; i < 4; i++) {
      const dx = cx + diag[i][0] * rPx * 0.64 * 0.707, dy = cy + diag[i][1] * rPx * 0.64 * 0.707;
      el(ctx, RP.goldDk, dx, dy, 6.2, 6.2);
      el(ctx, RP.goldLt, dx, dy, 4.4, 4.4);
      el(ctx, RP.teal, dx, dy, 2.2, 2.2);
    }

    // Bague externe d'astrolabe (rotation horaire)
    ctx.save(); ctx.translate(cx, cy); ctx.rotate((t || 0) * (alive ? 0.18 : 0.05));
    ctx.strokeStyle = RP.gold; ctx.lineWidth = 2.2;
    ctx.setLineDash([10, 6]);
    ctx.beginPath(); ctx.arc(0, 0, rPx * 0.56, 0, 6.2832); ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.2832;
      el(ctx, RP.goldDk, Math.cos(a) * rPx * 0.56, Math.sin(a) * rPx * 0.56, 3.8, 3.8);
      el(ctx, (i & 1) ? RP.emHi : RP.tealHi, Math.cos(a) * rPx * 0.56, Math.sin(a) * rPx * 0.56, 2.0, 2.0);
    }
    ctx.restore();

    // Bague interne contra-rotative (anti-horaire)
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-(t || 0) * (alive ? 0.26 : 0.07));
    ctx.strokeStyle = RP.goldHi; ctx.lineWidth = 1.6;
    ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.arc(0, 0, rPx * 0.40, 0, 6.2832); ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 6.2832;
      el(ctx, RP.goldDk, Math.cos(a) * rPx * 0.40, Math.sin(a) * rPx * 0.40, 2.8, 2.8);
      el(ctx, RP.goldHi, Math.cos(a) * rPx * 0.40, Math.sin(a) * rPx * 0.40, 1.4, 1.4);
    }
    ctx.restore();

    // Médaillon central ivoire-or
    const cr = rPx * 0.30;
    el(ctx, "#f8f2e4", cx, cy, cr, cr);
    ctx.strokeStyle = RP.goldDk; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.arc(cx, cy, cr, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = RP.goldHi; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(cx, cy, cr - 1.5, 0, 6.2832); ctx.stroke();
    ctx.restore();
  }

  function drawCarpetRunner(ctx, sx, sy, r, isStair) {
    // Tapis royal continu cramoisi bordé de double galon or
    fr(ctx, RP.velvetSh, sx + 2, sy, T - 4, T);
    fr(ctx, RP.goldDk, sx + 3, sy, T - 6, T);
    fr(ctx, RP.goldLt, sx + 4, sy, T - 8, T);
    fr(ctx, RP.velvet, sx + 6, sy, T - 12, T);
    // Reflet velours & fin liseré or interne
    fr(ctx, RP.velvetHi, sx + 7, sy, 2, T);
    fr(ctx, "rgba(255,232,162,0.58)", sx + 8, sy, 1, T);
    fr(ctx, "rgba(255,232,162,0.58)", sx + T - 9, sy, 1, T);
    // Losanges solaires dorés rythmés le long de l'allée
    if ((r & 1) === 0 && !isStair) {
      const cx = sx + 16, cy = sy + 16;
      ctx.fillStyle = "rgba(235,208,122,0.72)";
      ctx.beginPath(); ctx.moveTo(cx, cy - 6); ctx.lineTo(cx + 6, cy); ctx.lineTo(cx, cy + 6); ctx.lineTo(cx - 6, cy); ctx.closePath(); ctx.fill();
      ctx.fillStyle = RP.velvetDk;
      ctx.beginPath(); ctx.moveTo(cx, cy - 3); ctx.lineTo(cx + 3, cy); ctx.lineTo(cx, cy + 3); ctx.lineTo(cx - 3, cy); ctx.closePath(); ctx.fill();
      el(ctx, RP.goldHi, cx, cy, 1.4, 1.4);
    }
    if (isStair) {
      // Ombres de plis sur les marches de marbre
      for (let py = 6; py < T; py += 10) {
        fr(ctx, "rgba(42,10,16,0.32)", sx + 4, sy + py, T - 8, 2);
        fr(ctx, "rgba(255,220,160,0.22)", sx + 4, sy + py - 1, T - 8, 1);
      }
    }
  }

  function drawDaisAndCarpets(ctx, sx, sy, r, c, lm) {
    // Estrade royale (x=11..19, y=6..8)
    if (lm.throneDais && inBox(lm.throneDais, c, r, 0)) {
      const d = lm.throneDais;
      fr(ctx, "rgba(255,248,228,0.22)", sx, sy, T, T);
      if (r === d.y0) fr(ctx, RP.gold, sx, sy, T, 2);
      if (r === d.y1) { fr(ctx, RP.marbleSh, sx, sy + T - 3, T, 3); fr(ctx, RP.goldLt, sx, sy + T - 5, T, 2); }
      if (c === d.x0) { fr(ctx, RP.goldDk, sx, sy, 3, T); fr(ctx, RP.goldLt, sx + 1, sy, 1.5, T); }
      if (c === d.x1) { fr(ctx, RP.goldDk, sx + T - 3, sy, 3, T); fr(ctx, RP.goldLt, sx + T - 2.5, sy, 1.5, T); }
      // Grand tapis royal d'estrade (r=6..7, c=14..16)
      if (c >= 14 && c <= 16 && (r === 6 || r === 7)) {
        const rk = r === 6
          ? (c === 14 ? "r7.rug_red_tl" : c === 15 ? "r7.rug_red_t" : "r7.rug_red_tr")
          : (c === 14 ? "r7.rug_red_bl" : c === 15 ? "r7.rug_red_b" : "r7.rug_red_br");
        if (!sprClean(ctx, rk, sx, sy, T, T)) fr(ctx, RP.velvet, sx, sy, T, T);
        // Enrichir la teinte en velours royal profond & liseré or net
        fr(ctx, "rgba(110,20,32,0.24)", sx, sy, T, T);
        if (c === 14) { fr(ctx, RP.goldDk, sx, sy, 2, T); fr(ctx, RP.goldLt, sx + 2, sy, 1.5, T); }
        if (c === 16) { fr(ctx, RP.goldDk, sx + T - 2, sy, 2, T); fr(ctx, RP.goldLt, sx + T - 3.5, sy, 1.5, T); }
        if (r === 7) { fr(ctx, RP.goldDk, sx, sy + T - 2, T, 2); fr(ctx, RP.goldLt, sx, sy + T - 4, T, 2); }
        // Médaillon solaire brodé au centre du tapis d'estrade (zéro sol_rose_win!)
        if (c === 15 && r === 7) {
          const mx = sx + 16, my = sy + 14;
          el(ctx, RP.goldDk, mx, my, 10, 10);
          el(ctx, RP.goldLt, mx, my, 8, 8);
          el(ctx, RP.velvetDk, mx, my, 5.5, 5.5);
          el(ctx, RP.goldHi, mx, my, 2.5, 2.5);
        }
        // Raccord continu sans barre horizontale coupant le tapis d'estrade
        if (c === 15 && r === 6) {
          fr(ctx, RP.goldDk, sx + 3, sy, T - 6, 12);
          fr(ctx, RP.goldLt, sx + 4, sy, T - 8, 11);
          fr(ctx, RP.velvet, sx + 6, sy, T - 12, 10);
          fr(ctx, RP.velvetHi, sx + 7, sy, 2, 10);
        }
      }
      // Marches d'estrade + tapis descendant en r=8, c=15
      if (r === 8 && c === 15) drawCarpetRunner(ctx, sx, sy, r, true);
    }
    // Allées vers les deux coffres rares (r=13, c=8..10 et c=20..22)
    if (r === 13 && ((c >= 8 && c <= 10) || (c >= 20 && c <= 22))) {
      fr(ctx, "rgba(196,148,62,0.22)", sx, sy + 5, T, T - 10);
      fr(ctx, RP.gold, sx, sy + 5, T, 1.5);
      fr(ctx, RP.gold, sx, sy + T - 6.5, T, 1.5);
      fr(ctx, "rgba(255,246,216,0.34)", sx, sy + 14, T, 4);
    }
    // Tapis royal continu du Nord de l'astrolabe (r=9) et du bord Sud du sceau (r=17) jusqu'à la porte Sud (r=29)
    if (c === 15 && ((r >= 17 && r <= 29) || r === 9)) {
      drawCarpetRunner(ctx, sx, sy, r, r === 29);
    }
  }

  function drawRoyalBridgeTile(ctx, sx, sy, r, c, t, s) {
    drawRoyalMoatTile(ctx, sx, sy, r, c, t, s);
    // Tablier lisse en marbre ivoire
    if (!spr(ctx, "r7.sol_light_c", sx, sy, T, T)) fr(ctx, RP.marbleHi, sx, sy, T, T);
    fr(ctx, "rgba(255,248,230,0.26)", sx, sy, T, T);
    // Joints de voussoirs fins
    fr(ctx, "rgba(128,110,82,0.22)", sx + 3, sy + 15, T - 6, 1);
    if (c === 15) drawCarpetRunner(ctx, sx, sy, r, false);
    // Balustrades latérales sculptées en ivoire & or
    const drawSideBal = (bx, isLeft) => {
      fr(ctx, RP.marbleSh, bx, sy, 6, T);
      fr(ctx, RP.marbleHi, bx + (isLeft ? 1 : 0), sy, 4, T);
      fr(ctx, RP.goldLt, bx + (isLeft ? 2 : 2), sy, 1.5, T);
      // Balustres espacés
      for (let by = sy + 4; by < sy + T - 2; by += 8) {
        fr(ctx, RP.marbleSh, bx + 1, by, 4, 2);
      }
      // Bornes aux extrémités du pont (r=23 et r=26)
      if (r === 23) { fr(ctx, RP.marbleSh, bx - 1, sy, 8, 7); fr(ctx, RP.goldLt, bx, sy + 1, 6, 5); fr(ctx, RP.goldHi, bx + 1, sy + 2, 4, 2); }
      if (r === 26) { fr(ctx, RP.marbleSh, bx - 1, sy + T - 7, 8, 7); fr(ctx, RP.goldLt, bx, sy + T - 6, 6, 5); fr(ctx, RP.goldHi, bx + 1, sy + T - 5, 4, 2); }
    };
    if (c === 14) drawSideBal(sx, true);
    if (c === 16) drawSideBal(sx + T - 6, false);
    // Raccord or aux entrées du pont (sans couper le tapis royal central c=15)
    if (c !== 15 && r === 23) fr(ctx, "rgba(196,148,62,0.55)", sx + (c === 14 ? 6 : 0), sy, T - 6, 2);
    if (c !== 15 && r === 26) fr(ctx, "rgba(196,148,62,0.55)", sx + (c === 14 ? 6 : 0), sy + T - 2, T - 6, 2);
  }

  function drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, th) {
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    if (tile === T_HAZARD) {
      drawRoyalMoatTile(ctx, sx, sy, r, c, t, s);
      return true;
    }
    if (tile === T_BRIDGE) {
      drawRoyalBridgeTile(ctx, sx, sy, r, c, t, s);
      return true;
    }
    // Escaliers monumentaux en marbre (r=8 et r=29)
    const isStair = lm && lm.stairs && RS.boxAt(lm.stairs, r, c);
    if (isStair) {
      RS.drawSolarStairs(ctx, sx, sy, r, c, isStair);
      if (c === 15) drawCarpetRunner(ctx, sx, sy, r, true);
      return true;
    }
    drawRoyalMarbleBase(ctx, sx, sy, r, c, isPathTile(tile), s);
    if (lm) {
      drawArenaRingInTile(ctx, sx, sy, r, c);
      drawDaisAndCarpets(ctx, sx, sy, r, c, lm);
      if (lm.sovereignArenaSeal) {
        drawArenaSealInTile(ctx, sx, sy, r, c, t, lm.sovereignArenaSeal, isBossAlive(s, null));
      }
    }
    void nb; void th;
    return true;
  }

  /* === 4. DÉCORS SOLENNELS DU SANCTUAIRE (0 végétation sauvage, 0 tuile blacklistée) === */
  function drawRoyalPillar(ctx, sx, sy, r, c) {
    drawShadow(ctx, sx + 16, sy + 28, 13, 5.5, 0.30);
    // Plinthe carrée étagée
    fr(ctx, RP.marbleSh, sx + 4, sy + 22, 24, 7);
    fr(ctx, RP.marbleMid, sx + 5, sy + 19, 22, 4);
    fr(ctx, RP.goldLt, sx + 5, sy + 18, 22, 1.5);
    // Colonne cannelée en marbre ivoire
    drawFlutedColumn(ctx, sx + 7, sy - 20, 18, 40);
    void r; void c;
  }

  function drawRoyalBrazier(ctx, sx, sy, r, c, t) {
    const f = (Math.floor((t || 0) * 8) + r * 3 + c) & 7;
    const p = osc(t, 4.8, r * 0.8 + c * 0.6);
    const cx = sx + 16;
    drawShadow(ctx, cx, sy + 28, 12, 5.0, 0.32);
    // Socle marbre & vasque en bronze doré
    fr(ctx, RP.marbleSh, sx + 7, sy + 23, 18, 6);
    fr(ctx, RP.marbleHi, sx + 8, sy + 20, 16, 4);
    fr(ctx, RP.goldDk, sx + 11, sy + 12, 10, 9);
    fr(ctx, RP.gold, sx + 12, sy + 12, 8, 8);
    fr(ctx, RP.goldHi, sx + 12, sy + 13, 2, 6);
    // Coupe large
    el(ctx, RP.goldDk, cx, sy + 11, 11.5, 5.0);
    el(ctx, RP.goldLt, cx, sy + 9.5, 11.0, 4.5);
    el(ctx, "#3d2212", cx, sy + 9, 8.2, 3.0);
    // Flamme réelle r7.brazier_l_* + lueur chaude
    if (!sprClean(ctx, "r7.brazier_l_" + f, sx + 5, sy - 16, 22, 34)) {
      el(ctx, `rgba(255,152,48,${(0.75 + 0.22 * p).toFixed(2)})`, cx, sy + 2, 6.5, 8.5);
    }
    el(ctx, `rgba(255,214,108,${(0.58 + 0.25 * p).toFixed(2)})`, cx, sy + 3, 5.2 + p, 6.8 + p);
    el(ctx, "#fffbe8", cx, sy + 5, 2.2, 2.8);
    drawGlow(ctx, cx, sy + 3, 28 + p * 5, "255,196,92", 0.22 + 0.08 * p);
  }

  function drawRoyalLantern(ctx, sx, sy, r, c, t) {
    const p = osc(t, 2.8, r * 0.9 + c * 0.7), cx = sx + 16;
    const low = r === 29;
    drawShadow(ctx, cx, sy + 28, 9, 3.8, 0.28);
    if (low) {
      // Lanterne-piédestal royale compacte (0 coupure sous les pylônes r=28)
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
    // Lampadaire royal en bronze doré & globe d'albâtre
    fr(ctx, RP.marbleSh, sx + 10, sy + 24, 12, 5);
    fr(ctx, RP.goldDk, sx + 11, sy + 22, 10, 3);
    fr(ctx, RP.goldDk, sx + 14, sy + 2, 4, 21);
    fr(ctx, RP.goldLt, sx + 15, sy + 2, 2, 20);
    // Bras croisé & couronne du globe
    fr(ctx, RP.goldDk, sx + 10, sy + 4, 12, 2);
    fr(ctx, RP.goldLt, sx + 11, sy + 4, 10, 1);
    el(ctx, RP.goldDk, cx, sy - 2, 6.2, 6.5);
    el(ctx, `rgba(255,232,148,${(0.86 + 0.14 * p).toFixed(2)})`, cx, sy - 2, 4.8, 5.2);
    el(ctx, "#ffffff", cx - 1, sy - 3, 2.0, 2.2);
    // Pointe dorée
    fr(ctx, RP.goldLt, cx - 1, sy - 11, 2, 4);
    el(ctx, RP.goldHi, cx, sy - 11, 1.8, 1.8);
    drawGlow(ctx, cx, sy - 2, 26 + p * 4, "255,222,128", 0.22 + 0.08 * p);
  }

  function drawStandingBanner(ctx, sx, sy, r, c, t, it) {
    const sw = Math.sin((t || 0) * 2.3 + c * 0.8 + r * 0.3) * 1.2;
    const isTeal = it && it.color === "emerald";
    const cx = sx + 16;
    drawShadow(ctx, cx, sy + 28, 9, 3.6, 0.28);
    // Socle marbre & hampe bronze doré
    fr(ctx, RP.marbleSh, sx + 10, sy + 24, 12, 5);
    fr(ctx, RP.goldLt, sx + 11, sy + 22, 10, 2.5);
    fr(ctx, RP.goldDk, sx + 14.5, sy - 15, 3, 39);
    fr(ctx, RP.goldHi, sx + 15.5, sy - 15, 1, 38);
    el(ctx, RP.goldHi, cx, sy - 16, 3.0, 3.0);
    // Drapé royal velours + soleil or (zéro rc_banner_g_* noire!)
    drawRoyalVelvetBanner(ctx, cx, sy - 12, 18, 30, isTeal ? "teal" : "crimson", sw);
  }

  function drawRoyalBalustrade(ctx, sx, sy, r, c, idx) {
    const fs = idx && idx.fenceSet;
    const wF = Boolean(fs && fs[(c - 1) + "," + r]);
    const eF = Boolean(fs && fs[(c + 1) + "," + r]);
    const x0 = wF ? sx : sx + 3, x1 = eF ? sx + T : sx + T - 3, bw = x1 - x0;
    drawShadow(ctx, x0 + bw * 0.5, sy + 25, bw * 0.52, 4.0, 0.24);
    // Socle bas en marbre
    fr(ctx, RP.marbleSh, x0, sy + 19, bw, 6);
    fr(ctx, RP.marbleHi, x0, sy + 17, bw, 3);
    // Balustres sculptés
    for (let bx = x0 + 5; bx < x1 - 4; bx += 7) {
      fr(ctx, RP.marbleSh, bx, sy + 9, 4, 8);
      fr(ctx, RP.marbleHi, bx, sy + 9, 2.5, 8);
      el(ctx, RP.marble, bx + 2, sy + 13, 2.4, 2.0);
    }
    // Main courante ivoire & bronze doré
    fr(ctx, RP.marbleSh, x0, sy + 7, bw, 3);
    fr(ctx, RP.marbleHi, x0, sy + 5, bw, 3);
    fr(ctx, RP.goldLt, x0, sy + 6, bw, 1);
    // Bornes aux extrémités
    if (!wF) {
      fr(ctx, RP.marbleSh, sx + 1, sy + 3, 7, 22);
      fr(ctx, RP.marbleHi, sx + 2, sy + 3, 4, 20);
      el(ctx, RP.goldLt, sx + 4.5, sy + 1, 3.0, 2.5);
    }
    if (!eF) {
      fr(ctx, RP.marbleSh, sx + T - 8, sy + 3, 7, 22);
      fr(ctx, RP.marbleHi, sx + T - 7, sy + 3, 4, 20);
      el(ctx, RP.goldLt, sx + T - 4.5, sy + 1, 3.0, 2.5);
    }
  }

  function drawThroneGuard(ctx, sx, sy, r, c, t, side) {
    const p = osc(t, 2.4, c * 0.7 + r * 0.5), cx = sx + 16;
    const spX = side === "R" ? cx - 9 : cx + 9;
    drawShadow(ctx, cx, sy + 28, 13, 5.8, 0.34);
    // Piédestal étagé en marbre ivoire & bronze
    fr(ctx, RP.marbleSh, sx + 3, sy + 22, 26, 7);
    fr(ctx, RP.marbleHi, sx + 4, sy + 16, 24, 6);
    fr(ctx, RP.goldLt, sx + 4, sy + 15, 24, 2);
    fr(ctx, RP.slateDk, sx + 7, sy + 18, 18, 4);
    fr(ctx, RP.gold, sx + 14, sy + 19, 4, 2);
    // Halo solaire derrière la tête de la Sentinelle
    el(ctx, RP.goldDk, cx, sy - 7, 9.5, 9.5);
    el(ctx, RP.goldLt, cx, sy - 7, 8.0, 8.0);
    el(ctx, RP.marbleMid, cx, sy - 7, 5.8, 5.8);
    // Cape royale cramoisie / turquoise
    fr(ctx, side === "R" ? RP.velvetDk : RP.tealDk, sx + 7, sy + 2, 18, 14);
    fr(ctx, side === "R" ? RP.velvet : RP.teal, sx + 9, sy + 3, 14, 12);
    // Armure sculptée ivoire & or
    fr(ctx, RP.slateDk, sx + 10, sy + 2, 12, 13);
    fr(ctx, RP.marbleHi, sx + 11, sy + 3, 10, 9);
    fr(ctx, RP.goldLt, sx + 11, sy + 6, 10, 2);
    fr(ctx, RP.goldLt, sx + 15, sy + 3, 2, 9);
    // Épaulières dorées
    el(ctx, RP.goldLt, sx + 9, sy + 3, 4.2, 3.2);
    el(ctx, RP.goldLt, sx + 23, sy + 3, 4.2, 3.2);
    // Heaume ailé couronné
    fr(ctx, RP.marbleHi, sx + 11, sy - 8, 10, 9);
    fr(ctx, RP.goldLt, sx + 10, sy - 10, 12, 3);
    fr(ctx, RP.goldHi, sx + 14.5, sy - 15, 3, 6);
    el(ctx, `rgba(140,235,245,${(0.76 + 0.24 * p).toFixed(2)})`, cx, sy - 4, 3.2, 1.3);
    // Hallebarde dorée à gemme lumineuse
    fr(ctx, RP.goldDk, spX - 1, sy - 16, 2.5, 34);
    fr(ctx, RP.goldHi, spX - 0.3, sy - 16, 1, 33);
    ctx.fillStyle = RP.goldLt;
    ctx.beginPath(); ctx.moveTo(spX, sy - 24); ctx.lineTo(spX + 3.8, sy - 17); ctx.lineTo(spX, sy - 14); ctx.lineTo(spX - 3.8, sy - 17); ctx.closePath(); ctx.fill();
    el(ctx, `rgba(140,235,245,${(0.75 + 0.25 * p).toFixed(2)})`, spX, sy - 17.5, 2.0, 2.6);
    drawGlow(ctx, spX, sy - 18, 16 + p * 4, "66,198,217", 0.16 + 0.08 * p);
  }

  function drawThroneObelisk(ctx, sx, sy, r, c, t) {
    const p = osc(t, 2.6, c * 0.7 + r * 0.5), cx = sx + 16;
    const fl = Math.sin((t || 0) * 2.8 + c + r) * 1.4;
    drawShadow(ctx, cx, sy + 28, 12, 5.0, 0.30);
    // Plinthe carrée en marbre & bronze
    fr(ctx, RP.marbleSh, sx + 6, sy + 22, 20, 7);
    fr(ctx, RP.marbleHi, sx + 7, sy + 18, 18, 5);
    fr(ctx, RP.goldLt, sx + 7, sy + 17, 18, 2);
    // Fût effilé d'obélisque ivoire
    ctx.fillStyle = RP.marbleMid;
    ctx.beginPath(); ctx.moveTo(cx - 7, sy + 17); ctx.lineTo(cx + 7, sy + 17); ctx.lineTo(cx + 4.5, sy - 14); ctx.lineTo(cx - 4.5, sy - 14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = RP.marbleHi;
    ctx.beginPath(); ctx.moveTo(cx - 6, sy + 17); ctx.lineTo(cx, sy + 17); ctx.lineTo(cx, sy - 14); ctx.lineTo(cx - 4, sy - 14); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = RP.marbleSh; ctx.lineWidth = 1.0; ctx.stroke();
    // Inlay runique turquoise & bague dorée
    fr(ctx, RP.teal, cx - 1.2, sy - 10, 2.4, 22);
    fr(ctx, `rgba(140,235,245,${(0.65 + 0.30 * p).toFixed(2)})`, cx - 0.6, sy - 9, 1.2, 20);
    fr(ctx, RP.goldLt, cx - 6, sy + 8, 12, 2);
    // Pyramidion doré
    ctx.fillStyle = RP.gold;
    ctx.beginPath(); ctx.moveTo(cx - 4.8, sy - 14); ctx.lineTo(cx + 4.8, sy - 14); ctx.lineTo(cx, sy - 24); ctx.closePath(); ctx.fill();
    ctx.fillStyle = RP.goldHi;
    ctx.beginPath(); ctx.moveTo(cx - 4.2, sy - 14); ctx.lineTo(cx, sy - 14); ctx.lineTo(cx, sy - 24); ctx.closePath(); ctx.fill();
    // Étincelle solaire en lévitation
    el(ctx, `rgba(255,232,148,${(0.75 + 0.25 * p).toFixed(2)})`, cx, sy - 28 + fl, 3.0 + p * 0.6, 3.0 + p * 0.6);
    el(ctx, "#fffbe8", cx, sy - 28 + fl, 1.4, 1.4);
    drawGlow(ctx, cx, sy - 22, 24 + p * 5, P.sunRgb, 0.20 + 0.08 * p);
  }

  function drawRoyalProp(ctx, sx, sy, r, c, t, it) {
    const kd = (it && it.kind) || "monolith", cx = sx + 16;
    const p = osc(t, 2.4, r * 0.6 + c * 0.9);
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
      // Vasque-reliquaire en marbre ivoire, bronze & cristal turquoise en lévitation
      const fl = Math.sin((t || 0) * 2.6 + c + r) * 1.5;
      fr(ctx, RP.marbleSh, sx + 7, sy + 22, 18, 6);
      fr(ctx, RP.marbleHi, sx + 8, sy + 16, 16, 7);
      fr(ctx, RP.goldLt, sx + 7, sy + 14, 18, 2.5);
      el(ctx, RP.goldDk, cx, sy + 13, 8.0, 3.5);
      el(ctx, RP.goldLt, cx, sy + 11.5, 7.0, 3.0);
      // Cristal turquoise flottant
      ctx.fillStyle = RP.tealDk;
      ctx.beginPath(); ctx.moveTo(cx, sy - 9 + fl); ctx.lineTo(cx + 5.5, sy + 1 + fl); ctx.lineTo(cx, sy + 8 + fl); ctx.lineTo(cx - 5.5, sy + 1 + fl); ctx.closePath(); ctx.fill();
      ctx.fillStyle = RP.tealLt;
      ctx.beginPath(); ctx.moveTo(cx, sy - 7.5 + fl); ctx.lineTo(cx + 4.0, sy + 1 + fl); ctx.lineTo(cx, sy + 6.5 + fl); ctx.lineTo(cx - 4.0, sy + 1 + fl); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#e8fdff";
      ctx.beginPath(); ctx.moveTo(cx, sy - 6.5 + fl); ctx.lineTo(cx - 1.8, sy + 0.5 + fl); ctx.lineTo(cx, sy + 2.5 + fl); ctx.closePath(); ctx.fill();
      drawGlow(ctx, cx, sy + fl, 20 + p * 4, "66,198,217", 0.18 + 0.08 * p);
    }
  }

  function drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th) {
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks, idx = getLmIndex(s);
    if (lm) {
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
    const list = idx && idx.byKey[c + "," + r];
    if (list) {
      for (let i = 0; i < list.length; i++) {
        const tp = list[i].type, it = list[i].item;
        if (tp === "pillars") drawRoyalPillar(ctx, sx, sy, r, c);
        else if (tp === "braziers") drawRoyalBrazier(ctx, sx, sy, r, c, t);
        else if (tp === "lanterns") drawRoyalLantern(ctx, sx, sy, r, c, t);
        else if (tp === "banners") drawStandingBanner(ctx, sx, sy, r, c, t, it);
        else if (tp === "fences") drawRoyalBalustrade(ctx, sx, sy, r, c, idx);
        else if (tp === "props") drawRoyalProp(ctx, sx, sy, r, c, t, it);
      }
    }
    // Retourne toujours true : 0 arbre, 0 fleur, 0 galet aléatoire, 0 c_brazier_w_*, 0 rc_banner_g_*
    void tile; void th;
    return true;
  }

  /* === 5. CACHE HORS-ÉCRAN : GRAND TRÔNE SOLAIRE MONUMENTAL (160×128, 0 canapé!) === */
  let _throneCache = null;
  function getThroneCanvas(th) {
    if (!th || typeof document === "undefined") return null;
    const w = (th.x1 - th.x0 + 1) * T, h = (th.y1 - th.y0 + 1) * T;
    const rdy = ready("r7.sol_warm_c") ? 1 : 0;
    const sig = `sol_tr_v82_${th.x0},${th.y0},${th.x1},${th.y1},${T},${rdy}`;
    if (_throneCache && _throneCache.sig === sig) return _throneCache.canvas;

    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5);

    // 1. Façade abside monumentale en calcaire ivoire & ardoise royale
    for (let ty = 34; ty < h; ty += 32) {
      for (let tx = 0; tx < w; tx += 32) {
        if (!spr(o, "r7.sol_warm_c", tx, ty, 32, 32)) fr(o, RP.marbleMid, tx, ty, 32, 32);
      }
    }
    fr(o, "rgba(248,240,220,0.28)", 0, 34, w, h - 34);
    // Soubassement ardoise-ivoire le long de la base
    fr(o, RP.marbleSh, 0, h - 18, w, 18);
    fr(o, RP.slateDk, 4, h - 16, w - 8, 12);
    fr(o, RP.goldDk, 0, h - 19, w, 2);
    fr(o, RP.goldLt, 0, h - 19, w, 1);

    // 2. Niche voûtée profonde derrière le Trône
    const nW = 68, nX = cx - 34, nTop = 38;
    const ng = o.createLinearGradient(0, nTop, 0, h - 16);
    ng.addColorStop(0, "#1d2438");
    ng.addColorStop(0.58, "#2a314c");
    ng.addColorStop(1, "#3d3345");
    o.save();
    o.fillStyle = ng;
    o.beginPath();
    o.arc(cx, nTop + 26, nW * 0.5, Math.PI, 0);
    o.lineTo(nX + nW, h - 16);
    o.lineTo(nX, h - 16);
    o.closePath(); o.fill();
    o.strokeStyle = RP.gold; o.lineWidth = 3.2; o.stroke();
    o.strokeStyle = RP.goldHi; o.lineWidth = 1.2; o.stroke();
    o.restore();

    // 3. Corniche royale, balustrade & ailes de façade
    fr(o, RP.marbleSh, 0, 32, w, 8);
    fr(o, RP.marbleHi, 0, 31, w, 5);
    fr(o, RP.goldLt, 0, 36, w, 2);
    for (let mx = 6; mx < w - 8; mx += 14) {
      if (Math.abs(mx + 4 - cx) < 42) continue;
      fr(o, RP.marbleSh, mx, 24, 9, 8);
      fr(o, RP.marbleHi, mx + 1, 24, 6, 6);
      fr(o, RP.goldLt, mx, 23, 9, 1.5);
    }

    // 4. Deux clochetons latéraux à coupole turquoise-or + GRANDE COUPOLE SOLAIRE CENTRALE 3D
    drawRibbedDome(o, 18, 34, 15, 22, { hi: RP.roofBlueHi, mid: RP.roofBlue, dk: RP.roofBlueDk }, 10);
    drawRibbedDome(o, w - 18, 34, 15, 22, { hi: RP.roofBlueHi, mid: RP.roofBlue, dk: RP.roofBlueDk }, 10);
    drawRibbedDome(o, cx, 38, 34, 30, { hi: RP.roofBlueHi, mid: RP.roofBlue, dk: RP.roofBlueDk }, 12);

    // 5. Colonnes cannelées en marbre ivoire & vitraux lancettes ambre-turquoise
    drawFlutedColumn(o, 6, 40, 12, 72);
    drawFlutedColumn(o, 34, 40, 12, 72);
    drawFlutedColumn(o, w - 46, 40, 12, 72);
    drawFlutedColumn(o, w - 18, 40, 12, 72);
    drawStainedLancet(o, 19, 49, 13, 38, true);
    drawStainedLancet(o, w - 32, 49, 13, 38, true);

    // 6. Estrade à 3 degrés & cascade de tapis royal descendant vers r=6
    const stTiers = [
      { w: 94, y: h - 10, hh: 10 },
      { w: 78, y: h - 20, hh: 10 },
      { w: 64, y: h - 28, hh: 8 }
    ];
    for (let i = 0; i < stTiers.length; i++) {
      const tr = stTiers[i];
      fr(o, RP.marbleSh, cx - tr.w * 0.5, tr.y, tr.w, tr.hh);
      fr(o, RP.marbleHi, cx - tr.w * 0.5 + 1, tr.y, tr.w - 2, 4);
      fr(o, RP.slate, cx - tr.w * 0.5 + 1, tr.y + 4, tr.w - 2, tr.hh - 5);
      fr(o, RP.goldLt, cx - tr.w * 0.5, tr.y, tr.w, 1.5);
    }
    // Tapis royal sur les marches (rejoint r=6, c=15)
    fr(o, RP.goldDk, cx - 13, h - 28, 26, 28);
    fr(o, RP.goldLt, cx - 12, h - 28, 24, 28);
    fr(o, RP.velvet, cx - 10, h - 28, 20, 28);
    fr(o, RP.velvetHi, cx - 8, h - 28, 2, 28);
    fr(o, "rgba(42,10,16,0.34)", cx - 12, h - 20, 24, 2);
    fr(o, "rgba(42,10,16,0.34)", cx - 12, h - 10, 24, 2);

    // 7. VÉRITABLE TRÔNE SOLAIRE ROYAL (100 % sculpté marbre, bronze doré & velours — ZERO canapé!)
    // Grand halo de 11 rayons solaires en or derrière le dossier
    o.save();
    o.translate(cx, 66);
    for (let i = -5; i <= 5; i++) {
      const a = -Math.PI * 0.5 + i * 0.21;
      const len = (i % 2 === 0) ? 28 : 22;
      o.fillStyle = (i % 2 === 0) ? RP.goldHi : RP.goldLt;
      o.beginPath();
      o.moveTo(0, 0);
      o.lineTo(Math.cos(a - 0.065) * 14, Math.sin(a - 0.065) * 14);
      o.lineTo(Math.cos(a) * len, Math.sin(a) * len);
      o.lineTo(Math.cos(a + 0.065) * 14, Math.sin(a + 0.065) * 14);
      o.closePath(); o.fill();
      o.strokeStyle = RP.goldDk; o.lineWidth = 0.7; o.stroke();
    }
    o.restore();

    // Haut dossier en marbre ivoire et or à couronnement ogival
    o.fillStyle = RP.marbleSh;
    o.beginPath();
    o.moveTo(cx - 19, 98); o.lineTo(cx - 19, 58); o.lineTo(cx, 44); o.lineTo(cx + 19, 58); o.lineTo(cx + 19, 98); o.closePath();
    o.fill();
    o.strokeStyle = RP.goldLt; o.lineWidth = 2.6; o.stroke();
    // Velours cramoisi matelassé du dossier
    o.fillStyle = RP.velvetDk;
    o.beginPath();
    o.moveTo(cx - 14, 90); o.lineTo(cx - 14, 62); o.lineTo(cx, 50); o.lineTo(cx + 14, 62); o.lineTo(cx + 14, 90); o.closePath();
    o.fill();
    o.fillStyle = RP.velvet;
    o.beginPath();
    o.moveTo(cx - 12, 88); o.lineTo(cx - 12, 63); o.lineTo(cx, 53); o.lineTo(cx + 12, 63); o.lineTo(cx + 12, 88); o.closePath();
    o.fill();
    // Capiton discret doré
    o.strokeStyle = "rgba(235,208,122,0.34)"; o.lineWidth = 1.0;
    for (let dy = 0; dy < 3; dy++) {
      o.beginPath(); o.moveTo(cx - 10, 66 + dy * 7); o.lineTo(cx, 71 + dy * 7); o.lineTo(cx + 10, 66 + dy * 7); o.stroke();
    }
    // Gemme royale turquoise enchâssée dans le fronton du dossier
    el(o, RP.goldDk, cx, 57, 6.0, 6.0);
    el(o, RP.goldHi, cx, 57, 4.6, 4.6);
    el(o, RP.teal, cx, 57, 3.2, 3.2);
    el(o, RP.tealHi, cx - 0.8, 56, 1.4, 1.4);

    // Assise monumentale & accoudoirs sculptés en bronze doré
    fr(o, RP.goldDk, cx - 22, 85, 44, 15);
    fr(o, RP.gold, cx - 21, 86, 42, 13);
    fr(o, RP.velvet, cx - 14, 87, 28, 9);
    fr(o, RP.velvetHi, cx - 12, 88, 24, 3);
    // Accoudoirs en saillie + têtes de lion dorées
    fr(o, RP.marbleSh, cx - 24, 78, 9, 22);
    fr(o, RP.goldLt, cx - 23, 76, 8, 6);
    el(o, RP.goldHi, cx - 19, 77, 3.2, 3.0);
    fr(o, RP.marbleSh, cx + 15, 78, 9, 22);
    fr(o, RP.goldLt, cx + 15, 76, 8, 6);
    el(o, RP.goldHi, cx + 19, 77, 3.2, 3.0);

    // Fin bordures d'ancrage bas
    fr(o, RP.goldDk, 0, h - 2, w, 2);

    _throneCache = { sig, canvas: cv };
    return cv;
  }

  /* === 6. CACHE HORS-ÉCRAN : 4 TOURS SOLAIRES D'ANGLE (128×128, coupoles 3D alignées T=32) === */
  const _towerCache = Object.create(null);
  function getCornerTowerCanvas(b, variant, side) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const rdy = ready("r7.sol_warm_c") ? 1 : 0;
    const key = `${variant}_${side}`;
    const sig = `ct_v82_${key}_${b.x0},${b.y0},${b.x1},${b.y1},${T},${rdy}`;
    if (_towerCache[key] && _towerCache[key].sig === sig) return _towerCache[key].canvas;

    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5), isNorth = variant === "north";

    // Corps de tour carré en calcaire ivoire lisse
    for (let ty = 44; ty < h; ty += 32) {
      for (let tx = 0; tx < w; tx += 32) {
        if (!spr(o, "r7.sol_warm_c", tx, ty, 32, 32)) fr(o, RP.marbleMid, tx, ty, 32, 32);
      }
    }
    fr(o, "rgba(248,240,220,0.22)", 0, 44, w, h - 44);
    // Ombrage architectural latéral (volume 3D)
    fr(o, "rgba(255,250,236,0.18)", 0, 44, 18, h - 44);
    fr(o, "rgba(56,46,34,0.22)", w - 16, 44, 16, h - 44);
    // Plinthe basse ardoise & or
    fr(o, RP.marbleSh, 0, h - 18, w, 18);
    fr(o, RP.slateDk, 4, h - 16, w - 8, 12);
    fr(o, RP.goldDk, 0, h - 19, w, 2);
    fr(o, RP.goldLt, 0, h - 19, w, 1);

    // Corniche & créneaux ivoire-bronze
    fr(o, RP.marbleSh, 0, 42, w, 9);
    fr(o, RP.marbleHi, 0, 40, w, 6);
    fr(o, RP.goldLt, 0, 47, w, 2);
    for (let mx = 4; mx < w - 8; mx += 16) {
      if (Math.abs(mx + 4 - cx) < 32) continue;
      fr(o, RP.marbleSh, mx, 31, 10, 9);
      fr(o, RP.marbleHi, mx + 1, 31, 7, 7);
      fr(o, RP.goldLt, mx, 30, 10, 1.5);
    }

    // Grande coupole 3D nervurée (NW/NE turquoise-or ; SW/SE cramoisi-or)
    drawRibbedDome(o, cx, 42, 35, 31, isNorth
      ? { hi: RP.roofBlueHi, mid: RP.roofBlue, dk: RP.roofBlueDk }
      : { hi: RP.roofRedHi, mid: RP.roofRed, dk: RP.roofRedDk }, 11);

    // Colonnes d'angle & centrales en marbre cannelé
    drawFlutedColumn(o, 4, 52, 12, 60);
    drawFlutedColumn(o, 32, 52, 10, 60);
    drawFlutedColumn(o, w - 42, 52, 10, 60);
    drawFlutedColumn(o, w - 16, 52, 12, 60);

    // Deux vitraux lancettes lumineux
    drawStainedLancet(o, 17, 58, 13, 30, !isNorth);
    drawStainedLancet(o, w - 30, 58, 13, 30, !isNorth);

    // Portail bronze scellé (zéro trou noir darch_w!)
    const px = cx - 16, py = h - 42, pw = 32, ph = 42;
    o.save();
    o.fillStyle = RP.marbleSh;
    o.beginPath(); o.arc(cx, py + 16, 18, Math.PI, 0); o.lineTo(px + pw + 2, h); o.lineTo(px - 2, h); o.closePath(); o.fill();
    o.fillStyle = RP.gold;
    o.beginPath(); o.arc(cx, py + 16, 16, Math.PI, 0); o.lineTo(px + pw, h); o.lineTo(px, h); o.closePath(); o.fill();
    o.fillStyle = RP.slateDeep;
    o.beginPath(); o.arc(cx, py + 16, 13, Math.PI, 0); o.lineTo(px + pw - 3, h); o.lineTo(px + 3, h); o.closePath(); o.fill();
    o.restore();
    // Vantaux bronze cloutés
    fr(o, "#3c2f26", cx - 11, h - 28, 22, 26);
    fr(o, "#544234", cx - 10, h - 27, 9, 24);
    fr(o, "#4a3a2d", cx + 1, h - 27, 9, 24);
    fr(o, RP.goldDk, cx - 1, h - 28, 2, 26);
    fr(o, RP.goldLt, cx - 11, h - 20, 22, 2);
    fr(o, RP.goldLt, cx - 11, h - 10, 22, 2);
    el(o, RP.goldHi, cx - 3, h - 14, 1.5, 1.5);
    el(o, RP.goldHi, cx + 3, h - 14, 1.5, 1.5);
    // Médaillon de porte doré
    el(o, RP.goldDk, cx, h - 52, 9, 9);
    el(o, RP.goldLt, cx, h - 52, 7, 7);
    el(o, isNorth ? RP.tealLt : RP.velvetHi, cx, h - 52, 4, 4);
    el(o, "#ffffff", cx - 1, h - 53, 1.5, 1.5);

    fr(o, RP.goldDk, 0, h - 2, w, 2);
    _towerCache[key] = { sig, canvas: cv };
    return cv;
  }

  /* === 7. PILIERS DE L'ARCHE DU SEUIL ROYAL & MURS DE REMPART HARMONISÉS === */
  function findEntryPier(s, r, c) {
    const ar = s && s.landmarks && s.landmarks.entryArch;
    if (!ar) return null;
    if (inBox(ar.leftPier, c, r, 0)) return { side: "L", box: ar.leftPier };
    if (inBox(ar.rightPier, c, r, 0)) return { side: "R", box: ar.rightPier };
    return null;
  }

  function drawArchPierTile(ctx, sx, sy, r, c, pr, t) {
    const b = pr.box, isBot = r === b.y1, isTop = r === b.y0;
    const isLeftCol = c === b.x0;
    if (!spr(ctx, "r7.sol_warm_c", sx, sy, T, T)) fr(ctx, RP.marbleMid, sx, sy, T, T);
    fr(ctx, "rgba(248,240,220,0.22)", sx, sy, T, T);
    // Ombre/lumière verticale sur la masse du pylône 2×2
    if (isLeftCol) fr(ctx, "rgba(255,250,236,0.20)", sx, sy, 6, T);
    else fr(ctx, "rgba(62,50,36,0.20)", sx + T - 6, sy, 6, T);
    // Pilastre cannelé sculpté sur la face frontale (r=b.y1)
    if (isBot) {
      drawFlutedColumn(ctx, sx + 9, sy - 6, 14, T + 4);
      fr(ctx, RP.goldDk, sx, sy + T - 3, T, 3);
      fr(ctx, RP.goldLt, sx, sy + T - 3, T, 1);
    } else if (isTop) {
      // Couronnement en marbre & bronze + brasier de sommet
      fr(ctx, RP.marbleSh, sx, sy, T, 4);
      fr(ctx, RP.marbleHi, sx, sy + 2, T, 8);
      fr(ctx, RP.goldLt, sx, sy + 10, T, 2);
      if ((pr.side === "L" && !isLeftCol) || (pr.side === "R" && isLeftCol)) {
        const p = osc(t, 2.4, pr.side === "L" ? 0 : 1.3);
        el(ctx, RP.goldDk, sx + 16, sy + 18, 6.5, 6.5);
        el(ctx, RP.goldLt, sx + 16, sy + 18, 4.8, 4.8);
        el(ctx, `rgba(255,232,148,${(0.75 + 0.25 * p).toFixed(2)})`, sx + 16, sy + 18, 2.6, 2.6);
      }
    }
    return true;
  }

  function drawOuterRampartTile(ctx, sx, sy, r, c, s) {
    const sW = isWallAt(s, r + 1, c), nW = isWallAt(s, r - 1, c);
    const wW = isWallAt(s, r, c - 1), eW = isWallAt(s, r, c + 1);
    const h = tileHash(r, c, 947);
    if (!spr(ctx, "r7.sol_warm_c", sx, sy, T, T)) fr(ctx, RP.marbleMid, sx, sy, T, T);
    if (!sW) {
      // Façade intérieure regardant vers le Sud (mur Nord du bassin sacré)
      fr(ctx, "rgba(110,96,76,0.22)", sx, sy, T, T);
      fr(ctx, RP.marbleHi, sx, sy, T, 3);
      fr(ctx, RP.goldLt, sx, sy + 3, T, 1.5);
      // Arcades aveugles rythmées sur la galerie Nord (r=1)
      if (r === 1 && c >= 6 && c <= 25 && (c % 2 === 0)) {
        ctx.fillStyle = "rgba(62,54,44,0.26)";
        ctx.beginPath(); ctx.arc(sx + 16, sy + 16, 10, Math.PI, 0); ctx.lineTo(sx + 26, sy + T - 3); ctx.lineTo(sx + 6, sy + T - 3); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "rgba(196,148,62,0.42)"; ctx.lineWidth = 1.2; ctx.stroke();
      }
      fr(ctx, RP.marbleSh, sx, sy + T - 3, T, 3);
    } else if (!nW || !wW || !eW) {
      // Margelle surplombant les douves Est / Ouest / Sud
      fr(ctx, "rgba(68,62,58,0.34)", sx, sy, T, T);
      if (!nW) { fr(ctx, RP.marbleHi, sx, sy, T, 3); fr(ctx, RP.goldLt, sx, sy + 3, T, 1.5); }
      if (!wW) { fr(ctx, RP.marbleHi, sx, sy, 3, T); fr(ctx, RP.goldLt, sx + 3, sy, 1.5, T); }
      if (!eW) { fr(ctx, RP.marbleHi, sx + T - 3, sy, 3, T); fr(ctx, RP.goldLt, sx + T - 4.5, sy, 1.5, T); }
    } else {
      // Rempart massif harmonisé (pierre ardoise-ivoire sobre, zéro brique brune criarde)
      fr(ctx, "rgba(44,42,50,0.52)", sx, sy, T, T);
      if (h % 5 === 0) fr(ctx, "rgba(140,132,120,0.12)", sx + 3, sy + 3, T - 6, T - 6);
    }
  }

  function drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) {
    const lm = s && s.landmarks;
    if (!lm) return false;
    // Préserver STRICTEMENT l'ouverture Sud vers Z8 (r=31, c=14..16)
    if (r === 31 && c >= 14 && c <= 16) return false;

    // 1. Grand Trône Solaire Monumental (5×4)
    if (lm.throne && inBox(lm.throne, c, r, 0)) {
      const tb = lm.throne, cv = getThroneCanvas(tb);
      if (r === tb.y0) drawRoyalMoatTile(ctx, sx, sy, r, c, t, s);
      if (cv) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(cv, (c - tb.x0) * T, (r - tb.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
      }
      // Bannières royales velours animées sur les flancs du Trône
      if (r === tb.y0 + 1 && (c === tb.x0 || c === tb.x1)) {
        const sw = Math.sin((t || 0) * 2.2 + c * 0.7) * 1.1;
        drawRoyalVelvetBanner(ctx, sx + 16, sy + 6, 15, 24, c === tb.x0 ? "teal" : "crimson", sw);
      }
      // Gemme solaire pulsante au sommet du dossier royal
      if (r === tb.y0 + 1 && c === tb.x0 + 2) {
        const p = osc(t, 2.0, 0.2);
        drawGlow(ctx, sx + 16, sy + 25, 16 + p * 4, "140,235,245", 0.24 + 0.10 * p);
        el(ctx, `rgba(255,244,188,${(0.42 + 0.34 * p).toFixed(2)})`, sx + 16, sy + 25, 4.5 + p, 4.5 + p);
      }
      return true;
    }

    // 2. 4 Tours Solaires d'angle à coupoles 3D (4×4)
    if (lm.cornerTowers) {
      for (let i = 0; i < lm.cornerTowers.length; i++) {
        const tw = lm.cornerTowers[i];
        if (!inBox(tw, c, r, 0)) continue;
        if (r === tw.y0) {
          if (tw.variant === "south") drawRoyalMoatTile(ctx, sx, sy, r, c, t, s);
          else {
            if (!spr(ctx, "r7.sol_warm_c", sx, sy, T, T)) fr(ctx, RP.marbleMid, sx, sy, T, T);
            fr(ctx, "rgba(44,42,50,0.52)", sx, sy, T, T);
          }
        }
        const cv = getCornerTowerCanvas(tw, tw.variant, tw.side);
        if (cv) {
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(cv, (c - tw.x0) * T, (r - tw.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
        }
        // Bannières royales velours animées sur les flancs des tours
        if (r === tw.y1 - 1 && (c === tw.x0 || c === tw.x1)) {
          const sw = Math.sin((t || 0) * 2.3 + c * 0.6 + i) * 1.0;
          drawRoyalVelvetBanner(ctx, sx + 16, sy - 6, 14, 24, tw.variant === "north" ? "teal" : "crimson", sw);
        }
        // Fanal solaire pulsant au sommet de la coupole
        if (r === tw.y0 && (c === tw.x0 + 1 || c === tw.x0 + 2)) {
          const p = osc(t, 3.4, i * 1.3 + c * 0.5), fx = c === tw.x0 + 1 ? sx + 32 : sx;
          el(ctx, `rgba(255,232,148,${(0.45 + 0.32 * p).toFixed(2)})`, fx, sy + 2, 5.2 + p * 1.4, 5.2 + p * 1.4);
          el(ctx, "#fffbe6", fx, sy + 2, 2.2, 2.2);
        }
        return true;
      }
    }

    // 3. Pylônes de l'Arche du Seuil Royal
    const pr = findEntryPier(s, r, c);
    if (pr) return drawArchPierTile(ctx, sx, sy, r, c, pr, t);

    // 4. Remparts extérieurs harmonisés
    drawOuterRampartTile(ctx, sx, sy, r, c, s);
    void nW; void sW; void wW; void eW; void th;
    return true;
  }

  /* === 8. AUTEL SOLAIRE DU BOSS UNIFIÉ (Z10 — 0 rune_tri_lit_* carré!) === */
  function drawSolarBossAltar(ctx, sx, sy, t, ex) {
    const alive = !ex || ex.bossAlive !== false;
    const cx = sx + 16, cy = sy + 16;
    const p = osc(t, alive ? 2.2 : 1.2, 0.3);
    ctx.save();
    // Double halo circulaire lisse
    el(ctx, alive ? "rgba(22,142,168,0.20)" : "rgba(30,122,98,0.16)", cx, cy, 34, 34);
    ctx.strokeStyle = alive ? `rgba(235,208,122,${(0.78 + 0.22 * p).toFixed(2)})` : "rgba(196,148,62,0.52)";
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(cx, cy, 31, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = alive ? `rgba(57,191,212,${(0.72 + 0.24 * p).toFixed(2)})` : "rgba(112,214,178,0.44)";
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(cx, cy, 25, 0, 6.2832); ctx.stroke();

    // Hexagramme solaire tournant en bronze doré
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((t || 0) * (alive ? 0.48 : 0.08));
    ctx.strokeStyle = alive ? RP.goldHi : RP.goldLt;
    ctx.lineWidth = 1.8;
    for (let st = 0; st < 2; st++) {
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = st * 1.0472 + i * 2.0944;
        if (i) ctx.lineTo(Math.cos(a) * 18, Math.sin(a) * 18);
        else ctx.moveTo(Math.cos(a) * 18, Math.sin(a) * 18);
      }
      ctx.closePath(); ctx.stroke();
    }
    ctx.restore();

    // Cœur solaire ciselé (losange or + gemme turquoise)
    ctx.fillStyle = RP.goldDk;
    ctx.beginPath(); ctx.moveTo(cx, cy - 10); ctx.lineTo(cx + 10, cy); ctx.lineTo(cx, cy + 10); ctx.lineTo(cx - 10, cy); ctx.closePath(); ctx.fill();
    ctx.fillStyle = alive ? RP.tealLt : RP.emHi;
    ctx.beginPath(); ctx.moveTo(cx, cy - 7); ctx.lineTo(cx + 7, cy); ctx.lineTo(cx, cy + 7); ctx.lineTo(cx - 7, cy); ctx.closePath(); ctx.fill();
    el(ctx, "#ffffff", cx, cy, 2.4, 2.4);

    if (alive) {
      drawGlow(ctx, cx, cy, 62 + p * 8, P.sunRgb, 0.24 + 0.08 * p);
      drawGlow(ctx, cx, cy, 36 + p * 6, "66,198,217", 0.20 + 0.07 * p);
      for (let i = 0; i < 4; i++) {
        const oa = (t || 0) * 1.15 + i * 1.5708;
        const ox = cx + Math.cos(oa) * 28, oy = cy - 2 + Math.sin(oa) * 20;
        drawGlow(ctx, ox, oy, 12, P.sunRgb, 0.20);
        ctx.fillStyle = RP.goldLt;
        ctx.beginPath(); ctx.moveTo(ox, oy - 6); ctx.lineTo(ox + 3.5, oy); ctx.lineTo(ox, oy + 6); ctx.lineTo(ox - 3.5, oy); ctx.closePath(); ctx.fill();
        ctx.fillStyle = RP.tealHi;
        ctx.beginPath(); ctx.moveTo(ox, oy - 3.2); ctx.lineTo(ox + 1.8, oy); ctx.lineTo(ox, oy + 3.2); ctx.lineTo(ox - 1.8, oy); ctx.closePath(); ctx.fill();
      }
    } else {
      drawGlow(ctx, cx, cy, 38, P.sunRgb, 0.14 + 0.04 * p);
    }
    ctx.restore();
    return true;
  }

  function drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, ex) {
    if (tile === T_ALTAR) return drawSolarBossAltar(ctx, sx, sy, (rc && rc.t) || 0, ex);
    if (tile === T_PASSAGE) {
      const t = (rc && rc.t) || 0, p = osc(t, 2.4, r * 0.5 + c * 0.6);
      drawGlow(ctx, sx + 16, sy + 16, 22 + p * 4, P.sunRgb, 0.24 + 0.08 * p);
      return false; // laisse RS.drawSolarPassage tracer le chevron doré vers le Sud
    }
    void th;
    return false;
  }

  /* === 9. ARCHE DU SEUIL ROYAL SURPLOMBANTE (ALIGNÉE T=32, 0 végétation!) === */
  function drawEntryArch(ctx, ar, camX, camY, t, viewW) {
    const x0 = ar.x0 * T - camX, x1 = (ar.x1 + 1) * T - camX, pw = x1 - x0;
    const ay = ar.y0 * T - camY - 14, ah = 36, cx = (x0 + x1) * 0.5;
    if (x1 < -40 || x0 > (viewW || 448) + 40) return;

    // Ombre portée douce sous l'arche
    const gSh = ctx.createLinearGradient(0, ay + ah, 0, ay + ah + 26);
    gSh.addColorStop(0, "rgba(42,34,26,0.34)");
    gSh.addColorStop(1, "rgba(42,34,26,0)");
    ctx.fillStyle = gSh;
    ctx.fillRect(Math.round(x0 + 64), Math.round(ay + ah), Math.round(pw - 128), 26);

    // Corbeaux d'arche reliant solidement les deux pylônes 2×2
    const drawCorbel = (edgeX, dir) => {
      ctx.save();
      ctx.fillStyle = RP.marbleSh;
      ctx.beginPath();
      ctx.moveTo(edgeX, ay + ah - 2);
      ctx.lineTo(edgeX + dir * 24, ay + ah - 2);
      ctx.quadraticCurveTo(edgeX + dir * 6, ay + ah + 6, edgeX, ay + ah + 24);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = RP.marbleMid;
      ctx.beginPath();
      ctx.moveTo(edgeX, ay + ah - 2);
      ctx.lineTo(edgeX + dir * 18, ay + ah - 2);
      ctx.quadraticCurveTo(edgeX + dir * 5, ay + ah + 4, edgeX, ay + ah + 18);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    };
    drawCorbel(x0 + 64, 1);
    drawCorbel(x1 - 64, -1);

    // Entablement en marbre ivoire lisse
    fr(ctx, RP.marbleSh, x0 - 4, ay - 2, pw + 8, ah + 4);
    fr(ctx, RP.marble, x0 - 2, ay, pw + 4, ah);
    fr(ctx, RP.marbleHi, x0 - 2, ay, pw + 4, 8);
    // Frise centrale ardoise-et-or ornée de rosaces de laiton
    fr(ctx, RP.slateDk, x0 + 6, ay + 12, pw - 12, 14);
    fr(ctx, RP.goldDk, x0 - 4, ay + 10, pw + 8, 2);
    fr(ctx, RP.goldLt, x0 - 4, ay + 10, pw + 8, 1);
    fr(ctx, RP.goldDk, x0 - 4, ay + 26, pw + 8, 2);
    fr(ctx, RP.goldLt, x0 - 4, ay + 26, pw + 8, 1);
    fr(ctx, RP.gold, x0 - 2, ay + ah - 3, pw + 4, 2);
    for (let rx = x0 + 18; rx < x1 - 14; rx += 22) {
      if (Math.abs(rx - cx) < 28) continue;
      ctx.fillStyle = RP.gold;
      ctx.beginPath(); ctx.moveTo(rx, ay + 15); ctx.lineTo(rx + 4, ay + 19); ctx.lineTo(rx, ay + 23); ctx.lineTo(rx - 4, ay + 19); ctx.closePath(); ctx.fill();
      el(ctx, RP.goldHi, rx, ay + 19, 1.3, 1.3);
      fr(ctx, "rgba(196,148,62,0.45)", rx + 10, ay + 14, 1.5, 10);
    }

    // Balustrade haute en marbre ivoire le long de l'arche
    for (let mx = x0 + 6; mx < x1 - 12; mx += 16) {
      if (Math.abs(mx + 4 - cx) < 32) continue;
      fr(ctx, RP.marbleSh, mx, ay - 8, 9, 7);
      fr(ctx, RP.marbleHi, mx + 1, ay - 8, 6, 5);
      fr(ctx, RP.goldLt, mx, ay - 9, 9, 1.5);
    }

    // Couronne solaire centrale à 12 rayons + gemme turquoise (zéro sol_win_r1!)
    const p = osc(t, 1.9, 0.4), mcy = ay + 18, rO = 18;
    ctx.save();
    ctx.translate(cx, mcy);
    ctx.rotate((t || 0) * 0.14);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.2832, maj = (i % 2 === 0);
      ctx.fillStyle = maj ? RP.goldHi : RP.goldLt;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (rO + (maj ? 8 : 4)), Math.sin(a) * (rO + (maj ? 8 : 4)));
      ctx.lineTo(Math.cos(a + 0.15) * (rO - 2), Math.sin(a + 0.15) * (rO - 2));
      ctx.lineTo(Math.cos(a - 0.15) * (rO - 2), Math.sin(a - 0.15) * (rO - 2));
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    el(ctx, RP.goldDk, cx, mcy, 15, 15);
    el(ctx, RP.goldLt, cx, mcy, 12.5, 12.5);
    el(ctx, RP.slateDeep, cx, mcy, 9.5, 9.5);
    el(ctx, RP.tealLt, cx, mcy, 6.2, 6.2);
    el(ctx, "#ffffff", cx - 1.8, mcy - 1.8, 2.2, 2.2);
    drawGlow(ctx, cx, mcy, 46 + p * 6, P.sunRgb, 0.24 + 0.07 * p);

    // Bannières royales velours suspendues sous les deux pylônes
    const sw = Math.sin((t || 0) * 2.4) * 1.1;
    drawRoyalVelvetBanner(ctx, x0 + 32, ay + ah - 4, 18, 28, "teal", sw);
    drawRoyalVelvetBanner(ctx, x1 - 32, ay + ah - 4, 18, 28, "crimson", -sw);
  }

  /* === 10. AMBIANCE SOLENNELLE : ARCHE, RAYONS DORÉS, HALOS & POUSSIÈRES D'OR === */
  function drawAtmosphere(rc, th) {
    if (!rc || !rc.ctx) return;
    const ctx = rc.ctx, s = rc.session, lm = s && s.landmarks;
    const w = rc.viewW || rc.VIEW_W || 448, h = rc.viewH || rc.VIEW_H || 352;
    const cx = rc.camX || 0, cy = rc.camY || 0, t = rc.t || 0;
    const p = osc(t, 2.0, 0.3), alive = isBossAlive(s, null);

    // Arche surplombante alignée T=32
    if (lm && lm.entryArch) drawEntryArch(ctx, lm.entryArch, cx, cy, t, w);

    // Faisceaux solaires descendus sur le Trône Solaire & le Boss
    const beams = [
      { bx: 15.5 * T - cx, by: 0, bw: 94, bh: 11 * T - cy, alpha: 0.14 + 0.04 * p },
      { bx: 15.5 * T - cx, by: 0, bw: 118, bh: 16 * T - cy, alpha: (alive ? 0.11 : 0.08) + 0.03 * p }
    ];
    for (let i = 0; i < beams.length; i++) {
      const bm = beams[i];
      if (bm.bh <= 20) continue;
      const g = ctx.createLinearGradient(bm.bx, bm.by, bm.bx, bm.bh);
      g.addColorStop(0, `rgba(255,246,204,${bm.alpha.toFixed(2)})`);
      g.addColorStop(0.65, `rgba(255,232,148,${(bm.alpha * 0.42).toFixed(2)})`);
      g.addColorStop(1, "rgba(255,232,148,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(bm.bx - bm.bw * 0.35, bm.by);
      ctx.lineTo(bm.bx + bm.bw * 0.35, bm.by);
      ctx.lineTo(bm.bx + bm.bw * 0.65, bm.bh);
      ctx.lineTo(bm.bx - bm.bw * 0.65, bm.bh);
      ctx.closePath(); ctx.fill();
    }

    if (lm && lm.throne) {
      const tb = lm.throne, tx = ((tb.x0 + tb.x1 + 1) * 0.5) * T - cx, ty = (tb.y0 + 1.6) * T - cy;
      drawGlow(ctx, tx, ty, 112 + p * 12, P.sunRgb, (alive ? 0.22 : 0.14) + 0.05 * p);
      drawGlow(ctx, tx, ty + 6, 68 + p * 8, "66,198,217", (alive ? 0.14 : 0.08) + 0.04 * p);
    }
    if (lm && lm.cornerTowers) {
      for (let i = 0; i < lm.cornerTowers.length; i++) {
        const tw = lm.cornerTowers[i];
        const rgb = tw.variant === "north" ? "66,198,217" : "235,112,96";
        drawGlow(ctx, ((tw.x0 + tw.x1 + 1) * 0.5) * T - cx, (tw.y0 + 1.0) * T - cy, 78 + p * 8, rgb, 0.14 + 0.04 * p);
        drawGlow(ctx, ((tw.x0 + tw.x1 + 1) * 0.5) * T - cx, tw.y0 * T - cy, 44 + p * 5, P.sunRgb, 0.18 + 0.05 * p);
      }
    }
    if (lm && lm.sovereignArenaSeal) {
      const sx0 = (lm.sovereignArenaSeal.x + 0.5) * T - cx, sy0 = (lm.sovereignArenaSeal.y + 0.5) * T - cy;
      drawGlow(ctx, sx0, sy0, 108 + p * 10, P.sunRgb, (alive ? 0.16 : 0.09) + 0.04 * p);
      if (alive) drawGlow(ctx, sx0, sy0, 72 + p * 8, "66,198,217", 0.12 + 0.04 * p);
    }
    if (lm && lm.moatSpouts) {
      for (let i = 0; i < lm.moatSpouts.length; i++) {
        const sp = lm.moatSpouts[i];
        drawGlow(ctx, (sp.x + 0.5) * T - cx, (sp.y + 0.7) * T - cy, 30 + p * 4, "168,240,247", 0.11 + 0.04 * p);
      }
    }
    // Poussières d'or & éclats turquoise flottants (zéro feuille verte!)
    for (let i = 0; i < 18; i++) {
      const sd = (i * 2654435761) >>> 0, tw = osc(t, 1.5 + (i % 4) * 0.35, sd & 63);
      if (tw < 0.28) continue;
      const x = (((sd % w) + t * (5 + (i % 3) * 2) + Math.sin(t * 1.1 + i) * 4 - cx * 0.28) % w + w) % w;
      const y = ((((sd >>> 10) % h) + t * (i % 3 === 0 ? 4 : -3.0) - cy * 0.28) % h + h) % h;
      ctx.fillStyle = (i % 4 === 0)
        ? `rgba(140,235,245,${Math.min(0.60, (tw - 0.24) * 0.78).toFixed(2)})`
        : `rgba(255,238,168,${Math.min(0.76, (tw - 0.24) * 0.84).toFixed(2)})`;
      ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
    }
    void th;
  }

  RS.registerZone("ruines_trone", {
    replaceAtmosphere: true,
    drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere
  });

  WE.RUINES_TRONE = {
    VERSION: "V8.0-v82a",
    drawMoatSpoutsInTile, drawArenaSealInTile, drawThroneGuard, drawThroneObelisk,
    getThroneCanvas, getCornerTowerCanvas, drawArchPierTile, drawSolarBossAltar, drawEntryArch,
    drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere
  };
})();
