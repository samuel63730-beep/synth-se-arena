/* ============================================================================
   BIOME 7 — RUINES OUBLIÉES : Z9 SALLE DES ARCHIVES & HORLOGERIE (v81)
   Intérieur fermé « Cité Solaire Engloutie » (22×22), T = 32 px strict :
   - Zéro tuile sci-fi / blacklistée / végétation extérieure
   - Parquet cèdre uniforme (Ouest), nef calcaire & rails laiton (Centre),
     dallage calcaire chaud d'atelier (Est)
   - Mur Nord symétrique : pilastres ivoire sans creux noir, 4 vitraux solaires
     identiques, bannières émeraude & or recolorées, grande rosace-horloge dorée
   - Astrolabe solaire gravé net & fosse d'engrenages vitrée à grille symétrique
   - Mobilier 100 % antique (tables bois/ardoise, établi chêne, moteurs laiton,
     bibliothèques garnies, braseros posés, plantes en pot recadrées sans bavure)
   - Archiviste Solène (npc_enclosure) & Mécanicien Orin (npc_forge) lisibles
   ============================================================================ */
(() => {
  "use strict";
  const WE = (window._WE = window._WE || {});
  const RH = WE._ruinesRenderHelpers;
  const RS = WE.RUINES_SOLAR;
  if (!RH || !RS) return;

  const T = (window.MapEngine && window.MapEngine.Config && window.MapEngine.Config.TILE_PX) || 32;
  const T_PASSAGE = WE.T_PASSAGE !== undefined ? WE.T_PASSAGE : 9;
  const { spr, sprClean, drawGlow, drawShadow, osc, tileHash } = RH;
  const S = RS.SOLAR_PAL;
  const fr = RS.fr || ((ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); });
  const el = RS.el || ((ctx, col, cx, cy, rx, ry) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(Math.round(cx), Math.round(cy), rx, ry, 0, 0, 6.2832); ctx.fill(); });
  const drawBrassGear = RS.drawBrassGear;

  const P = Object.assign({}, S, {
    void: "#16120e",
    w0: "#3a2417", w1: "#583823", w2: "#7a4f32", w3: "#996945",
    em0: "#124c34", em1: "#1c724d", em2: "#288f62",
    teal0: "#0c4b5a", teal1: "#136f82",
    ink: "#261b12",
    stoneDk: "#7a6e5c", stoneMid: "#b5a68c", stoneLt: "#d9cdb5", stoneHi: "#efe6d2",
    slateDk: "#2f3033", slateMid: "#474a4f",
    goldDk: "#8f6520", goldMid: "#c9963b", goldLt: "#e9c46a", goldHi: "#fff0b8"
  });

  const inRect = (c, r, b) => Boolean(b && c >= b.x0 && c <= b.x1 && r >= b.y0 && r <= b.y1);
  const put = (ctx, key, x, y, w, h, fb) => {
    if (!spr(ctx, key, x, y, w, h) && fb) fr(ctx, fb, x, y, w, h);
  };
  const putC = (ctx, key, x, y, w, h, fb) => {
    if (!sprClean(ctx, key, x, y, w, h) && fb) fr(ctx, fb, x, y, w, h);
  };
  const torchKey = (t, seed) => "r7.torch_l_" + (Math.floor((t || 0) * 7 + seed) & 7);
  const brazKey = (t, seed) => "r7.brazier_l_" + (Math.floor((t || 0) * 7 + seed) & 7);

  const _idxCache = typeof WeakMap === "function" ? new WeakMap() : null;
  const _emeraldBannerCache = Object.create(null);

  function getAtlas() {
    return window.MapEngine && window.MapEngine.SpriteAtlas ? window.MapEngine.SpriteAtlas : null;
  }

  /* Recoloration cachee des bannieres rc_banner_g_* (tissu gris/noir -> emeraude, jaune vif -> or antique) */
  function drawEmeraldBanner(ctx, frameIdx, x, y, w, h) {
    const key = "r7.rc_banner_g_" + (frameIdx % 5);
    const a = getAtlas();
    if (!a || !a.isReady || !a.isReady(key) || typeof document === "undefined") {
      fr(ctx, P.goldMid, x + 1, y, w - 2, 3);
      fr(ctx, P.em1, x + 3, y + 3, w - 6, h - 7);
      fr(ctx, P.goldLt, x + 3, y + 3, 1, h - 7);
      fr(ctx, P.goldLt, x + w - 4, y + 3, 1, h - 7);
      return;
    }
    let cv = _emeraldBannerCache[key];
    if (!cv) {
      cv = document.createElement("canvas");
      cv.width = 16; cv.height = 32;
      const o = cv.getContext("2d");
      if (o) {
        o.imageSmoothingEnabled = false;
        a.drawTile(o, key, 0, 0, 16, 32);
        try {
          const img = o.getImageData(0, 0, 16, 32);
          const d = img.data;
          for (let py = 0; py < 32; py++) {
            for (let px = 0; px < 16; px++) {
              const i = (py * 16 + px) * 4;
              if (d[i + 3] < 20) continue;
              const r = d[i], g = d[i + 1], b = d[i + 2];
              if (r >= 35 && r <= 78 && Math.abs(r - g) < 12 && Math.abs(g - b) < 12) {
                const edge = px <= 4 || px >= 11 || py >= 19;
                const shine = !edge && py >= 6 && py <= 11 && px >= 6 && px <= 9;
                d[i] = edge ? 16 : shine ? 40 : 25;
                d[i + 1] = edge ? 74 : shine ? 142 : 112;
                d[i + 2] = edge ? 50 : shine ? 98 : 74;
              } else if (r > 220 && g > 220 && b < 60) {
                d[i] = 238; d[i + 1] = 200; d[i + 2] = 108;
              } else if (r > 220 && g > 140 && g < 200 && b < 60) {
                d[i] = 198; d[i + 1] = 148; d[i + 2] = 56;
              }
            }
          }
          o.putImageData(img, 0, 0);
        } catch (err) { /* ignore security taint */ }
        _emeraldBannerCache[key] = cv;
      }
    }
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(cv, 0, 0, 16, 32, Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  /* Plante en pot interieure recadree (y=13..31 uniquement, supprime le residu y=0..6 de la planche) */
  function drawCleanPottedPlant(ctx, key, sx, sy) {
    drawShadow(ctx, sx + 16, sy + 27, 10, 3.8, 0.28);
    ctx.save();
    ctx.beginPath();
    ctx.rect(Math.round(sx + 2), Math.round(sy - 2), 28, 32);
    ctx.clip();
    if (!sprClean(ctx, key, sx + 3, sy - 23, 26, 52)) {
      fr(ctx, P.w2, sx + 10, sy + 20, 12, 8);
      el(ctx, P.em2, sx + 16, sy + 14, 9, 8);
    }
    ctx.globalCompositeOperation = "source-atop";
    fr(ctx, "rgba(28,54,36,0.20)", sx + 2, sy - 2, 28, 32);
    ctx.restore();
  }

  /* Petite roue dentee laiton legere pour fenetres d'horlogerie */
  function drawMiniGear(ctx, cx, cy, rPx, angle, teeth, colOuter, colInner) {
    const inner = rPx * 0.78;
    ctx.save();
    ctx.translate(cx, cy); ctx.rotate(angle);
    ctx.fillStyle = colOuter || P.goldDk;
    ctx.beginPath();
    for (let i = 0; i < teeth; i++) {
      const a0 = (i / teeth) * 6.2832;
      const a1 = a0 + 0.16 / (teeth / 8);
      const a2 = ((i + 0.5) / teeth) * 6.2832;
      const a3 = a2 + 0.16 / (teeth / 8);
      if (i === 0) ctx.moveTo(Math.cos(a0) * inner, Math.sin(a0) * inner);
      else ctx.lineTo(Math.cos(a0) * inner, Math.sin(a0) * inner);
      ctx.lineTo(Math.cos(a1) * rPx, Math.sin(a1) * rPx);
      ctx.lineTo(Math.cos(a2) * rPx, Math.sin(a2) * rPx);
      ctx.lineTo(Math.cos(a3) * inner, Math.sin(a3) * inner);
    }
    ctx.closePath(); ctx.fill();
    el(ctx, colInner || P.goldLt, 0, 0, inner - 0.8, inner - 0.8);
    el(ctx, colOuter || P.goldDk, 0, 0, Math.max(2, rPx * 0.34), Math.max(2, rPx * 0.34));
    el(ctx, P.slateDk, 0, 0, Math.max(1.2, rPx * 0.16), Math.max(1.2, rPx * 0.16));
    ctx.restore();
  }

  function drawClippedFull(ctx, key, sx, sy, dx, dy, wTiles, hTiles, fb) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(Math.round(sx), Math.round(sy), T, T);
    ctx.clip();
    putC(ctx, key, sx - dx * T, sy - dy * T, wTiles * T, hTiles * T, fb);
    ctx.restore();
  }

  function getArchIdx(lm) {
    if (!lm) return null;
    if (_idxCache && _idxCache.has(lm)) return _idxCache.get(lm);
    const props = Object.create(null), npcs = Object.create(null);
    const arr = lm.interiorProps || [];
    for (let i = 0; i < arr.length; i++) {
      const it = arr[i], w = it.w || 1, h = it.h || 1;
      for (let oy = 0; oy < h; oy++) for (let ox = 0; ox < w; ox++)
        props[(it.x + ox) + "," + (it.y + oy)] = { it, dx: ox, dy: oy, w, h };
    }
    const ns = lm.npcSpots || [];
    for (let i = 0; i < ns.length; i++) npcs[ns[i].x + "," + ns[i].y] = ns[i];
    const out = { props, npcs };
    if (_idxCache) _idxCache.set(lm, out);
    return out;
  }

  /* === 1. TAPIS 9-SLICE PROPRES (EMERAUDE/OR & TURQUOISE/LAITON) === */
  function drawRugTile(ctx, sx, sy, r, c, rg) {
    const isT = r === rg.y0, isB = r === rg.y1, isL = c === rg.x0, isR = c === rg.x1;
    const turq = rg.style === "turquoise_brass";
    const ry = isT ? "t" : isB ? "b" : "";
    const rx = isL ? "l" : isR ? "r" : "";
    const pos = (ry + rx) || "m";
    const pre = turq ? "r7.rug_blue_" : "r7.rug_dark_";
    put(ctx, pre + pos, sx, sy, T, T, turq ? P.teal1 : P.em1);
    fr(ctx, turq ? "rgba(19,122,146,0.22)" : "rgba(22,102,68,0.28)", sx, sy, T, T);
    // Frange & liseré or discret et net
    if (isT) fr(ctx, "rgba(233,196,106,0.52)", sx, sy, T, 1);
    if (isB) fr(ctx, "rgba(233,196,106,0.46)", sx, sy + T - 1, T, 1);
    if (isL) fr(ctx, "rgba(233,196,106,0.42)", sx, sy, 1, T);
    if (isR) fr(ctx, "rgba(233,196,106,0.42)", sx + T - 1, sy, 1, T);
    // Doux halo ivoire/or discret sous Solène (6,11) et Orin (15,10) pour leur contraste
    if (c === 6 && r === 11) drawGlow(ctx, sx + 16, sy + 16, 26, "245,226,176", 0.24);
    if (c === 15 && r === 10) drawGlow(ctx, sx + 16, sy + 14, 24, "255,232,188", 0.20);
  }

  /* === 2. ASTROLABE SOLAIRE GRAVE NET & FOSSE D'ENGRENAGES VITREE === */
  function drawAstrolabeInTile(ctx, sx, sy, r, c, t, ast) {
    const rPx = (ast.r || 2.35) * T;
    if (Math.hypot(c + 0.5 - ast.x, r + 0.5 - ast.y) * T > rPx + T) return;
    const cx = sx + (ast.x - c) * T, cy = sy + (ast.y - r) * T;
    const p = osc(t, 1.9, 0.2);

    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    // Ombre fine encastrée
    el(ctx, "rgba(42,30,18,0.28)", cx, cy, rPx + 2.5, rPx + 2.5);
    // Disque marbre calcaire ivoire lisse
    el(ctx, P.stoneMid, cx, cy, rPx + 0.5, rPx + 0.5);
    el(ctx, P.stoneLt, cx, cy, rPx - 2.5, rPx - 2.5);
    el(ctx, P.stoneHi, cx, cy, rPx * 0.84, rPx * 0.84);
    // Bande email ardoise/turquoise douce
    ctx.strokeStyle = "#195c6c"; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.72, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = `rgba(74,208,224,${(0.45 + 0.22 * p).toFixed(2)})`; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.72, 0, 6.2832); ctx.stroke();
    // Cercles laiton concentriques
    ctx.strokeStyle = P.goldDk; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 1.5, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.goldLt; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 1.5, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.goldMid; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.62, 0, 6.2832); ctx.stroke();
    // 12 graduations horaires solaires
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.2832;
      const major = (i % 3) === 0;
      const r0 = rPx * (major ? 0.62 : 0.78), r1 = rPx * 0.90;
      ctx.strokeStyle = major ? P.goldDk : P.stoneDk;
      ctx.lineWidth = major ? 2.4 : 1.2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.stroke();
    }
    // 4 pointeurs cardinaux en losange laiton (sans tampons gris carrés)
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * 6.2832;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
      ctx.fillStyle = P.goldDk;
      ctx.beginPath();
      ctx.moveTo(rPx * 0.93, 0); ctx.lineTo(rPx * 0.80, -6.5);
      ctx.lineTo(rPx * 0.71, 0); ctx.lineTo(rPx * 0.80, 6.5);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = P.goldLt;
      ctx.beginPath();
      ctx.moveTo(rPx * 0.90, 0); ctx.lineTo(rPx * 0.80, -4);
      ctx.lineTo(rPx * 0.74, 0); ctx.lineTo(rPx * 0.80, 4);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    // 8 rayons fins d'astrolabe
    ctx.strokeStyle = "rgba(186,142,60,0.42)"; ctx.lineWidth = 1.1;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.2832;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * rPx * 0.24, cy + Math.sin(a) * rPx * 0.24);
      ctx.lineTo(cx + Math.cos(a) * rPx * 0.62, cy + Math.sin(a) * rPx * 0.62);
      ctx.stroke();
    }
    // Bague d'astrolabe tournante en laiton
    ctx.save(); ctx.translate(cx, cy); ctx.rotate((t || 0) * 0.22);
    ctx.strokeStyle = P.goldMid; ctx.lineWidth = 2.0; ctx.setLineDash([8, 5]);
    ctx.beginPath(); ctx.arc(0, 0, rPx * 0.48, 0, 6.2832); ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * 6.2832;
      el(ctx, P.goldDk, Math.cos(a) * rPx * 0.48, Math.sin(a) * rPx * 0.48, 3.8, 3.8);
      el(ctx, "#8de7f2", Math.cos(a) * rPx * 0.48, Math.sin(a) * rPx * 0.48, 2.0, 2.0);
    }
    ctx.restore();
    // Médaillon solaire central net
    el(ctx, P.goldDk, cx, cy, rPx * 0.23, rPx * 0.23);
    el(ctx, P.goldLt, cx, cy, rPx * 0.19, rPx * 0.19);
    el(ctx, "#147287", cx, cy, rPx * 0.125, rPx * 0.125);
    el(ctx, "#46cde0", cx, cy, rPx * 0.085, rPx * 0.085);
    el(ctx, `rgba(255,248,214,${(0.75 + 0.22 * p).toFixed(2)})`, cx, cy, rPx * 0.045, rPx * 0.045);
    drawGlow(ctx, cx, cy, rPx * 0.56, "66,198,217", 0.11 + 0.05 * p);
    ctx.restore();
  }

  function drawGearPitInTile(ctx, sx, sy, r, c, t, gp) {
    // Rayon visuel resserré (1.30) pour garder un espace net avec le tapis d'Orin et l'orrery
    const rPx = Math.min(gp.r || 1.30, 1.30) * T;
    if (Math.hypot(c + 0.5 - gp.x, r + 0.5 - gp.y) * T > rPx + T) return;
    const cx = sx + (gp.x - c) * T, cy = sy + (gp.y - r) * T;
    const p = osc(t, 2.2, 0.7);
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    // Margelle pierre encastrée
    el(ctx, "rgba(38,28,18,0.28)", cx, cy, rPx + 4.5, rPx + 4.5);
    el(ctx, P.stoneDk, cx, cy, rPx + 3, rPx + 3);
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rPx, 0, 6.2832); ctx.clip();
    el(ctx, "#092b36", cx, cy, rPx, rPx);
    el(ctx, "rgba(12,68,84,0.68)", cx, cy, rPx - 2, rPx - 2);
    // 3 engrenages laiton imbriqués nets
    if (drawBrassGear) {
      drawBrassGear(ctx, cx - 11, cy - 5, rPx * 0.56, (t || 0) * 0.48, 0.96, p);
      drawBrassGear(ctx, cx + 14, cy + 11, rPx * 0.42, -(t || 0) * 0.64 + 0.35, 0.95, 1 - p);
      drawBrassGear(ctx, cx + 16, cy - 15, rPx * 0.28, -(t || 0) * 0.92 + 0.15, 0.92, p);
    } else {
      drawMiniGear(ctx, cx - 10, cy - 4, rPx * 0.52, (t || 0) * 0.48, 12);
      drawMiniGear(ctx, cx + 14, cy + 10, rPx * 0.38, -(t || 0) * 0.64, 10);
    }
    // Grille de sol symétrique sombre (remplace clk_grid asymétrique)
    ctx.globalAlpha = 0.36;
    const gx0 = Math.floor(cx - rPx), gy0 = Math.floor(cy - rPx);
    for (let gy = gy0; gy < cx + rPx + 24; gy += 24) {
      for (let gx = gx0; gx < cx + rPx + 24; gx += 24) {
        if (!sprClean(ctx, "r7.floor_grate_0", gx, gy, 24, 24)) {
          ctx.strokeStyle = "#162026"; ctx.lineWidth = 1.5;
          ctx.strokeRect(gx + 0.5, gy + 0.5, 23, 23);
        }
      }
    }
    ctx.globalAlpha = 1;
    // Reflet diagonal de la dalle de verre trempé
    ctx.fillStyle = "rgba(180,244,250,0.14)";
    ctx.beginPath(); ctx.moveTo(cx - rPx * 0.85, cy + rPx * 0.25); ctx.lineTo(cx + rPx * 0.25, cy - rPx * 0.85);
    ctx.lineTo(cx + rPx * 0.55, cy - rPx * 0.55); ctx.lineTo(cx - rPx * 0.55, cy + rPx * 0.55);
    ctx.closePath(); ctx.fill();
    // Ombre interne de la margelle (profondeur)
    ctx.strokeStyle = "rgba(0,0,0,0.45)"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 1, 0, 6.2832); ctx.stroke();
    ctx.restore();
    // Double cerclage laiton
    ctx.strokeStyle = P.goldDk; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.arc(cx, cy, rPx + 0.5, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.goldLt; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(cx, cy, rPx + 0.5, 0, 6.2832); ctx.stroke();
    ctx.restore();
  }

  /* === 3. SOLS HARMONIEUX (PARQUET CÈDRE UNIFORME, CALCAIRE IVOIRE, ATELIER CALCAIRE) === */
  function drawGroundTile(ctx, sx, sy, r, c, tile, nb, rcArg, th) {
    const s = rcArg && rcArg.session, t = (rcArg && rcArg.t) || 0, lm = s && s.landmarks;
    const room = (lm && lm.room) || { x0: 2, y0: 3, x1: 19, y1: 19 };
    const h = tileHash(r, c, 709);
    void nb; void th;

    if (!inRect(c, r, room)) {
      if (r === 20 && (c === 10 || c === 11)) {
        put(ctx, "r7.sol_plaza_c", sx, sy, T, T, P.stoneHi);
        fr(ctx, "rgba(255,248,224,0.22)", sx, sy, T, T);
        fr(ctx, P.goldLt, sx, sy, T, 2);
      } else {
        fr(ctx, P.void, sx, sy, T, T);
      }
      return true;
    }

    if (c <= 8) {
      // Aile des Archives (Ouest) : parquet cèdre chaud et uniforme (int_wood_0 uniquement)
      put(ctx, "r7.int_wood_0", sx, sy, T, T, P.w2);
      fr(ctx, (r + c) & 1 ? "rgba(68,42,24,0.08)" : "rgba(218,170,118,0.05)", sx, sy, T, T);
      if (c === 2) { fr(ctx, P.w0, sx, sy, 3, T); fr(ctx, P.goldMid, sx + 3, sy, 1, T); }
      if (c === 8) { fr(ctx, P.stoneDk, sx + T - 3, sy, 3, T); fr(ctx, P.goldLt, sx + T - 4, sy, 1, T); }
    } else if (c <= 12) {
      // Nef centrale : calcaire ivoire sobre & rails de laiton
      put(ctx, ((r + c) & 1) ? "r7.sol_plaza_c" : "r7.sol_light_c", sx, sy, T, T, P.stoneHi);
      fr(ctx, "rgba(255,248,228,0.16)", sx, sy, T, T);
      if (c === 9) { fr(ctx, P.goldDk, sx + 1, sy, 3, T); fr(ctx, P.goldLt, sx + 2, sy, 1, T); }
      if (c === 12) { fr(ctx, P.goldDk, sx + T - 4, sy, 3, T); fr(ctx, P.goldLt, sx + T - 3, sy, 1, T); }
    } else {
      // Atelier d'Horlogerie (Est) : dallage calcaire chaud sans bordure noire (sol_warm_c / sol_light_c)
      put(ctx, ((r + c) & 1) ? "r7.sol_warm_c" : "r7.sol_light_c", sx, sy, T, T, P.stoneLt);
      fr(ctx, (r + c) & 1 ? "rgba(218,196,158,0.10)" : "rgba(255,248,228,0.14)", sx, sy, T, T);
      if (c === 13) { fr(ctx, P.goldLt, sx, sy, 1, T); fr(ctx, P.stoneDk, sx + 1, sy, 2, T); }
      if (c === 19) { fr(ctx, P.stoneDk, sx + T - 3, sy, 3, T); fr(ctx, P.goldMid, sx + T - 4, sy, 1, T); }
    }

    // Faisceaux de lumière douce au pied des 4 vitraux & rosace
    if ((c === 4 || c === 6 || c === 15 || c === 17) && r >= 3 && r <= 4) {
      fr(ctx, r === 3 ? "rgba(255,232,168,0.16)" : "rgba(168,240,247,0.07)", sx + 3, sy, T - 6, T);
    } else if ((c === 10 || c === 11) && r >= 3 && r <= 5) {
      fr(ctx, r === 3 ? "rgba(255,240,180,0.18)" : "rgba(255,228,150,0.08)", sx, sy, T, T);
    }

    // Inlay rond discret sous le sanctuaire POI (14, 6)
    if (c === 14 && r === 6) {
      el(ctx, "rgba(143,101,32,0.34)", sx + 16, sy + 18, 14, 11);
      el(ctx, "rgba(233,196,106,0.28)", sx + 16, sy + 18, 11, 8.5);
      el(ctx, "rgba(255,244,200,0.26)", sx + 16, sy + 18, 7.5, 5.5);
    }

    // Tapis 9-slice propres
    if (lm && Array.isArray(lm.rugs)) {
      for (let i = 0; i < lm.rugs.length; i++) {
        if (inRect(c, r, lm.rugs[i])) { drawRugTile(ctx, sx, sy, r, c, lm.rugs[i]); break; }
      }
    }

    // Astrolabe solaire & fosse d'engrenages vitrée
    if (lm && lm.astrolabe) drawAstrolabeInTile(ctx, sx, sy, r, c, t, lm.astrolabe);
    if (lm && lm.gearPit) drawGearPitInTile(ctx, sx, sy, r, c, t, lm.gearPit);

    // Paillasson d'entrée symétrique rouge & or devant la sortie Sud (r=19, c=10..11)
    if (r === 19 && (c === 10 || c === 11)) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(Math.round(sx), Math.round(sy + 12), T, 20);
      ctx.clip();
      putC(ctx, c === 10 ? "r7.rug_red_l" : "r7.rug_red_r", sx, sy + 10, T, 24, P.terra);
      fr(ctx, "rgba(233,196,106,0.55)", sx, sy + 12, T, 1);
      fr(ctx, "rgba(233,196,106,0.55)", sx, sy + 30, T, 1);
      ctx.restore();
    }

    // Ombres de contact au pied des murs périphériques
    if (r === room.y0) fr(ctx, "rgba(38,24,14,0.26)", sx, sy, T, 5);
    if (c === room.x0) fr(ctx, "rgba(38,24,14,0.16)", sx, sy, 4, T);
    if (c === room.x1) fr(ctx, "rgba(38,24,14,0.16)", sx + T - 4, sy, 4, T);
    void tile;
    return true;
  }

  /* === 4. HABITANTS : SOLÈNE & ORIN (VRAIS SPRITES RPG char.*) === */
  const ARCH_CHAR_IDS = { scholar: "npc_enclosure", mechanic: "npc_forge" };
  function drawNpc(ctx, sx, sy, np, t) {
    if (!np) return;
    const MR = window.MapRenderer, TA = window.TileAtlas;
    const charId = ARCH_CHAR_IDS[np.role] || "scholar";
    const dir = np.dir || "down";
    const p = osc(t, 2.3, np.x * 1.7 + np.y * 0.9);
    if (MR && typeof MR.drawNpc === "function") {
      const atlasKey = (TA && typeof TA.getCharKey === "function") ? TA.getCharKey(charId, dir, 1) : ("char." + charId + "." + dir + ".1");
      MR.drawNpc(ctx, sx + T * 0.5, sy + T * 0.5, np, {
        coordMode: "center", tilePx: T, atlasKey, t: t || 0, idleBob: true
      });
    } else {
      drawShadow(ctx, sx + 16, sy + 27, 9, 3.8, 0.30);
      fr(ctx, np.role === "mechanic" ? P.w2 : P.em1, sx + 10, sy + 10, 12, 16);
      fr(ctx, "#f2d2b6", sx + 11, sy + 2, 10, 8);
    }
    if (np.role === "mechanic") drawGlow(ctx, sx + 16, sy + 14, 18 + p * 3, "66,198,217", 0.16 + 0.06 * p);
    else drawGlow(ctx, sx + 16, sy + 14, 18 + p * 3, "255,224,132", 0.18 + 0.06 * p);
  }

  /* === 5. MOBILIER 100 % ANTIQUE, Y-SORTÉ PAR (dx, dy), ZÉRO SCI-FI === */
  function drawPropSlice(ctx, sx, sy, cell, t) {
    const { it, dx, dy, w, h } = cell, k = it.kind;

    if (k === "reading_table") {
      if (dy === 1) {
        drawShadow(ctx, sx + 16, sy + 28, 16, 4.2, 0.26);
        fr(ctx, P.w0, sx + (dx === 0 ? 2 : 0), sy + T - 9, T - (dx === 0 || dx === 2 ? 2 : 0), 9);
        fr(ctx, P.w1, sx + (dx === 0 ? 3 : 0), sy + T - 8, T - (dx === 0 || dx === 2 ? 3 : 0), 5);
        if (dx === 0) fr(ctx, "#2e1a10", sx + 3, sy + T - 5, 5, 6);
        if (dx === 2) fr(ctx, "#2e1a10", sx + T - 8, sy + T - 5, 5, 6);
      }
      ctx.save(); ctx.beginPath(); ctx.rect(Math.round(sx), Math.round(sy), T, dy === 1 ? T - 6 : T); ctx.clip();
      putC(ctx, "r7.int_table_wood", sx - dx * T, sy - dy * T, w * T, h * T, P.w2);
      ctx.restore();
      // Coins & filet laiton sobres
      if (dy === 0 && dx === 0) fr(ctx, P.goldMid, sx + 2, sy + 2, 3, 2);
      if (dy === 0 && dx === 2) fr(ctx, P.goldMid, sx + T - 5, sy + 2, 3, 2);
      // Accessoires d'érudition propres posés à plat
      if (dy === 0) {
        if (dx === 0) putC(ctx, "r7.int_scroll_a", sx + 7, sy + 11, 18, 16);
        else if (dx === 1) putC(ctx, "r7.int_scroll_b", sx + 5, sy + 9, 22, 18);
        else {
          // Boussole / encrier laiton & bougie de lecture
          el(ctx, P.goldDk, sx + 12, sy + 18, 5, 4.5);
          el(ctx, P.goldLt, sx + 12, sy + 18, 3.2, 3);
          el(ctx, P.ivoryHi, sx + 22, sy + 14, 2.8, 2.8);
          fr(ctx, "#e8e0cc", sx + 21, sy + 8, 2.5, 6);
          el(ctx, "#ffcf5a", sx + 22, sy + 6, 1.8, 2.4);
          drawGlow(ctx, sx + 22, sy + 8, 18, "255,214,120", 0.22 + 0.06 * osc(t, 3.4, 0));
        }
      } else if (dx === 1) {
        putC(ctx, "r7.int_scroll_a", sx + 8, sy + 2, 16, 14);
      }
      return true;
    }

    if (k === "blueprint_table") {
      if (dy === 1) {
        drawShadow(ctx, sx + 16, sy + 28, 16, 4.2, 0.28);
        fr(ctx, P.ink, sx + (dx === 0 ? 2 : 0), sy + T - 9, T - (dx === 0 || dx === 2 ? 2 : 0), 9);
        fr(ctx, P.slateDk, sx + (dx === 0 ? 3 : 0), sy + T - 8, T - (dx === 0 || dx === 2 ? 3 : 0), 5);
        if (dx === 0) fr(ctx, "#201a16", sx + 3, sy + T - 5, 5, 6);
        if (dx === 2) fr(ctx, "#201a16", sx + T - 8, sy + T - 5, 5, 6);
      }
      ctx.save(); ctx.beginPath(); ctx.rect(Math.round(sx), Math.round(sy), T, dy === 1 ? T - 6 : T); ctx.clip();
      putC(ctx, "r7.int_table_dark", sx - dx * T, sy - dy * T, w * T, h * T, P.slateMid);
      // Calmer le jaune trop vif du bord de int_table_dark vers un laiton antique
      fr(ctx, "rgba(72,56,42,0.22)", sx, sy, T, T);
      ctx.restore();
      if (dy === 0) {
        if (dx === 0) putC(ctx, "r7.int_scroll_a", sx + 6, sy + 10, 20, 17);
        else if (dx === 1) {
          putC(ctx, "r7.int_scroll_b", sx + 3, sy + 8, 25, 20);
          // Compas d'horloger posé sur le plan
          el(ctx, P.goldDk, sx + 22, sy + 20, 3.6, 3.6);
          el(ctx, P.goldLt, sx + 22, sy + 20, 2.0, 2.0);
        } else {
          // Petite lampe d'architecte en laiton
          el(ctx, P.goldDk, sx + 17, sy + 18, 4.5, 4);
          el(ctx, "#66d2e4", sx + 17, sy + 14, 3.0, 3.0);
          drawGlow(ctx, sx + 17, sy + 14, 18, "96,214,230", 0.18 + 0.06 * osc(t, 2.6, 0.5));
        }
      } else if (dx === 0) {
        putC(ctx, "r7.int_scroll_b", sx + 8, sy + 2, 18, 14);
      }
      return true;
    }

    if (k === "clockwork_bench") {
      // Établi chêne authentique — PURGE TOTALE de clk_cons_0 / clk_grid / int_at_*
      if (dy === 0) {
        ctx.save(); ctx.beginPath(); ctx.rect(Math.round(sx), Math.round(sy), T, T); ctx.clip();
        putC(ctx, "r7.clk_bench", sx - dx * T, sy, w * T, 42, P.w2);
        ctx.restore();
        if (dx === 0) {
          putC(ctx, "r7.clk_anvil_0", sx + 2, sy + 9, 28, 16);
        } else if (dx === 1) {
          fr(ctx, P.ink, sx + 2, sy + 4, 28, 22);
          fr(ctx, "#2e241b", sx + 4, sy + 6, 24, 18);
          fr(ctx, P.goldMid, sx + 3, sy + 5, 26, 1);
          drawMiniGear(ctx, sx + 12, sy + 14, 7.5, (t || 0) * 0.95, 10);
          drawMiniGear(ctx, sx + 22, sy + 17, 5.2, -(t || 0) * 1.35 + 0.3, 8);
        } else {
          const p = osc(t, 2.4, 0.8);
          putC(ctx, "r7.clk_coil_3", sx + 3, sy - 6, 26, 28);
          drawGlow(ctx, sx + 16, sy + 10, 18, "255,212,118", 0.18 + 0.06 * p);
        }
      } else {
        // Façade menuisée chêne : 3 tiroirs encadrés à poignées laiton + pieds solides + ombre
        drawShadow(ctx, sx + 16, sy + 28, 16, 4.4, 0.28);
        fr(ctx, P.w0, sx + (dx === 0 ? 1 : 0), sy, T - (dx === 0 || dx === 2 ? 1 : 0), 26);
        fr(ctx, P.w2, sx + (dx === 0 ? 2 : 0), sy + 1, T - (dx === 0 || dx === 2 ? 2 : 0), 20);
        // Rebords & ombre sous plateau
        fr(ctx, P.w0, sx + (dx === 0 ? 1 : 0), sy, T - (dx === 0 || dx === 2 ? 1 : 0), 3);
        fr(ctx, P.goldMid, sx + (dx === 0 ? 2 : 0), sy + 3, T - (dx === 0 || dx === 2 ? 2 : 0), 1);
        // Tiroir encadré avec poignée en laiton
        fr(ctx, P.w0, sx + 4, sy + 6, 24, 11);
        fr(ctx, P.w1, sx + 5, sy + 7, 22, 9);
        fr(ctx, P.w3, sx + 5, sy + 7, 22, 1);
        fr(ctx, P.goldDk, sx + 12, sy + 10, 8, 3);
        fr(ctx, P.goldLt, sx + 13, sy + 11, 6, 1);
        // Traverse basse & pieds d'angle
        fr(ctx, P.w0, sx + (dx === 0 ? 1 : 0), sy + 20, T - (dx === 0 || dx === 2 ? 1 : 0), 3);
        if (dx === 0) { fr(ctx, "#2b190f", sx + 2, sy + 21, 5, 7); fr(ctx, P.w1, sx + 3, sy + 21, 3, 5); }
        if (dx === 2) { fr(ctx, "#2b190f", sx + T - 7, sy + 21, 5, 7); fr(ctx, P.w1, sx + T - 6, sy + 21, 3, 5); }
        if (dx === 1) { fr(ctx, P.goldMid, sx + 4, sy + 21, 24, 1); }
      }
      return true;
    }

    if (k === "solar_clock_altar") {
      // Grande horloge solaire antique (4×1) — PURGE de clk_cons_0 et clk_grid
      drawShadow(ctx, sx + 16, sy + 29, 16, 4.0, 0.28);
      // Socle calcaire sculpté & corniche laiton
      fr(ctx, P.stoneDk, sx, sy, T, T);
      fr(ctx, P.stoneLt, sx, sy + 2, T, T - 5);
      fr(ctx, P.stoneHi, sx, sy + 2, T, 4);
      fr(ctx, P.goldMid, sx, sy, T, 2);
      fr(ctx, P.goldDk, sx, sy + T - 4, T, 2);
      fr(ctx, P.stoneDk, sx, sy + T - 2, T, 2);
      if (dx === 0 || dx === 3) {
        putC(ctx, dx === 0 ? "r7.crest_w_0" : "r7.crest_w_2", sx + 4, sy + 4, 24, 24);
      } else {
        // Vitrine d'horlogerie vitrée avec engrenages tournants & balancier doré
        fr(ctx, P.goldDk, sx + (dx === 1 ? 1 : 0), sy + 3, T - (dx === 1 ? 1 : 1), T - 8);
        fr(ctx, "#102830", sx + (dx === 1 ? 3 : 0), sy + 5, T - (dx === 1 ? 3 : 3), T - 12);
        if (dx === 1) {
          drawMiniGear(ctx, sx + 14, sy + 15, 8.5, (t || 0) * 0.55, 10);
          drawMiniGear(ctx, sx + 26, sy + 13, 6.0, -(t || 0) * 0.8 + 0.3, 8);
        } else {
          drawMiniGear(ctx, sx + 12, sy + 16, 7.5, (t || 0) * 0.65, 10);
          drawMiniGear(ctx, sx + 23, sy + 12, 5.0, -(t || 0) * 1.0, 8);
        }
        // Balancier doré centré sur la jointure dx=1 / dx=2
        if (dx === 1) {
          const sw = Math.sin((t || 0) * 2.1) * 9;
          ctx.save();
          ctx.strokeStyle = P.goldLt; ctx.lineWidth = 2.0;
          ctx.beginPath(); ctx.moveTo(sx + T, sy + 5); ctx.lineTo(sx + T + sw, sy + 21); ctx.stroke();
          el(ctx, P.goldDk, sx + T + sw, sy + 21, 4.4, 4.4);
          el(ctx, P.goldLt, sx + T + sw, sy + 21, 3.0, 3.0);
          el(ctx, "#58dce8", sx + T + sw, sy + 21, 1.5, 1.5);
          ctx.restore();
        }
        fr(ctx, "rgba(180,242,248,0.12)", sx + 5, sy + 6, 4, T - 14);
      }
      return true;
    }

    if (k === "tall_bookshelf_w" || k === "tall_bookshelf_e") {
      // Bibliothèques chêne chaudes (alternance int_book_0 / int_book_1, zéro tiroir bleu vif)
      drawShadow(ctx, sx + 16, sy + 28, 16, 4.2, 0.28);
      putC(ctx, (dx & 1) ? "r7.int_book_1" : "r7.int_book_0", sx, sy - 14, T, 46, P.w1);
      fr(ctx, P.w0, sx, sy - 15, T, 3);
      fr(ctx, P.goldMid, sx, sy - 13, T, 1);
      return true;
    }

    if (k === "low_bookshelf_sw") {
      // Bibliothèques basses toutes garnies (arch_shelf_o0 / o1, silhouette nette sans parchemin flottant)
      drawShadow(ctx, sx + 16, sy + 28, 16, 4.2, 0.26);
      putC(ctx, (dx & 1) ? "r7.arch_shelf_o1" : "r7.arch_shelf_o0", sx, sy - 2, T, 34, P.w1);
      if (dx === 1) putC(ctx, "r7.int_scroll_a", sx + 8, sy + 1, 16, 11);
      return true;
    }

    if (k === "scroll_rack") {
      // Rayonnages chêne propres (shelf_o_0 / shelf_o_1, zéro résidu bleu ni parchemin flottant)
      drawShadow(ctx, sx + 16, sy + 27, 14, 4.2, 0.26);
      putC(ctx, dy === 0 ? "r7.shelf_o_0" : "r7.shelf_o_1", sx, dy === 0 ? sy - 2 : sy, T, dy === 0 ? 34 : T, P.w1);
      return true;
    }

    if (k === "study_lectern") {
      // Pupitre de lecture en chêne sculpté et laiton avec parchemin éclairé
      drawShadow(ctx, sx + 16, sy + 27, 11, 3.8, 0.28);
      fr(ctx, P.w0, sx + 8, sy + 22, 16, 6);
      fr(ctx, P.w1, sx + 9, sy + 23, 14, 3);
      fr(ctx, P.w0, sx + 12, sy + 10, 8, 13);
      fr(ctx, P.w2, sx + 13, sy + 10, 6, 12);
      fr(ctx, P.goldMid, sx + 11, sy + 21, 10, 2);
      fr(ctx, P.w0, sx + 4, sy + 4, 24, 12);
      fr(ctx, P.w3, sx + 5, sy + 5, 22, 10);
      fr(ctx, P.goldLt, sx + 4, sy + 14, 24, 2);
      putC(ctx, "r7.int_scroll_a", sx + 7, sy + 4, 18, 12);
      drawGlow(ctx, sx + 16, sy + 9, 16, "255,228,152", 0.16 + 0.05 * osc(t, 2.2, it.x));
      return true;
    }

    if (k === "reading_bench") {
      // Banc chêne/noyer chaud (atténue le ton saumon de int_bench_l/r)
      drawShadow(ctx, sx + 16, sy + 26, 15, 3.8, 0.24);
      ctx.save();
      ctx.beginPath(); ctx.rect(Math.round(sx), Math.round(sy - 4), T, 34); ctx.clip();
      putC(ctx, dx === 0 ? "r7.int_bench_l" : "r7.int_bench_r", sx, sy - 6, T, 34, P.w2);
      fr(ctx, "rgba(72,42,20,0.28)", sx, sy + 4, T, 22);
      ctx.restore();
      return true;
    }

    if (k === "tool_cabinet" || k === "gear_rack") {
      // Machines d'horlogerie laiton cohérentes (clk_eng_a / clk_eng_b 32×48 tranchées 1×2 sur socle)
      const isMain = k === "tool_cabinet";
      if (dy === 1) drawShadow(ctx, sx + 16, sy + 28, 15, 4.2, 0.28);
      ctx.save(); ctx.beginPath(); ctx.rect(Math.round(sx), Math.round(sy - 2), T, T + 2); ctx.clip();
      putC(ctx, isMain ? "r7.clk_eng_a" : "r7.clk_eng_b", sx + 1, sy - dy * T - 2, T - 2, 2 * T, P.goldDk);
      ctx.restore();
      if (dy === 0) {
        drawGlow(ctx, sx + 16, sy + 18, 15, "255,208,108", 0.14 + 0.05 * osc(t, 2.7, isMain ? 0.2 : 0.7));
      } else {
        fr(ctx, P.stoneDk, sx + 2, sy + 25, 28, 4);
        fr(ctx, P.goldMid, sx + 3, sy + 25, 26, 1);
      }
      return true;
    }

    if (k === "solar_orrery") {
      // Sphère armillaire solaire unifiée 1×2 (socle calcaire + colonne laiton continue + orbe céleste)
      const p = osc(t, 2.0, 0.4);
      if (dy === 1) {
        drawShadow(ctx, sx + 16, sy + 27, 13, 4.2, 0.28);
        putC(ctx, "r7.ped_l_0", sx + 2, sy + 2, 28, 28, P.stoneMid);
        // Colonne laiton continue s'élevant du centre du socle vers la sphère armillaire (dy=0)
        fr(ctx, P.goldDk, sx + 10, sy + 13, 12, 4);
        fr(ctx, P.goldLt, sx + 11, sy + 14, 10, 2);
        fr(ctx, P.goldDk, sx + 13, sy, 6, 14);
        fr(ctx, P.goldLt, sx + 14, sy, 3, 14);
        fr(ctx, P.goldHi, sx + 14, sy, 1, 14);
      } else {
        const cx = sx + 16, cy = sy + 11;
        // Tige continue + fourche berceau en laiton
        fr(ctx, P.goldDk, sx + 13, sy + 22, 6, 10);
        fr(ctx, P.goldLt, sx + 14, sy + 22, 3, 10);
        fr(ctx, P.goldDk, sx + 10, sy + 23, 12, 3);
        fr(ctx, P.goldLt, sx + 11, sy + 24, 10, 1);
        ctx.save(); ctx.strokeStyle = P.goldDk; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.arc(cx, cy, 12.5, 0.28, Math.PI - 0.28); ctx.stroke();
        ctx.strokeStyle = P.goldLt; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(cx, cy, 12.5, 0.28, Math.PI - 0.28); ctx.stroke();
        ctx.restore();
        // Anneau méridien fixe en laiton
        ctx.save(); ctx.translate(cx, cy);
        ctx.strokeStyle = P.goldDk; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.ellipse(0, 0, 12, 12, 0, 0, 6.2832); ctx.stroke();
        ctx.strokeStyle = P.goldLt; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.ellipse(0, 0, 12, 12, 0, 0, 6.2832); ctx.stroke();
        // Anneau écliptique inclinable tournant
        ctx.rotate((t || 0) * 0.72);
        ctx.strokeStyle = P.goldHi; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.ellipse(0, 0, 12.5, 5.2, 0, 0, 6.2832); ctx.stroke();
        el(ctx, P.goldHi, 12.5, 0, 2.2, 2.2);
        el(ctx, "#8cf0f8", -12.5, 0, 1.8, 1.8);
        ctx.restore();
        // Cœur solaire turquoise facetté
        el(ctx, "#0e4d60", cx, cy, 7.2, 7.2);
        el(ctx, "#2cb4cc", cx, cy, 6.0, 6.0);
        el(ctx, "#7ae8f5", cx - 1.2, cy - 1.2, 3.6, 3.6);
        el(ctx, `rgba(255,250,218,${(0.75 + 0.22 * p).toFixed(2)})`, cx - 2.0, cy - 2.0, 1.8, 1.8);
        drawGlow(ctx, cx, cy, 24, "66,198,217", 0.24 + 0.08 * p);
      }
      return true;
    }

    if (k === "ivory_lantern_pil") {
      // Colonne ivoire cannelée & lanterne à cage laiton (nette, sans collage flou)
      const p = osc(t, 3.0, it.x + it.y);
      drawShadow(ctx, sx + 16, sy + 28, 12, 4.2, 0.28);
      // Base & fût calcaire ivoire net
      fr(ctx, P.stoneDk, sx + 5, sy + 23, 22, 6);
      fr(ctx, P.stoneLt, sx + 6, sy + 24, 20, 4);
      fr(ctx, P.stoneDk, sx + 9, sy + 1, 14, 23);
      fr(ctx, P.stoneLt, sx + 10, sy + 1, 12, 22);
      fr(ctx, P.stoneHi, sx + 12, sy + 1, 3, 22);
      fr(ctx, P.stoneMid, sx + 17, sy + 1, 2, 22);
      // Chapiteau laiton
      fr(ctx, P.goldDk, sx + 6, sy - 2, 20, 4);
      fr(ctx, P.goldLt, sx + 7, sy - 1, 18, 2);
      // Lanterne hexagonale en laiton & verre chaud
      fr(ctx, P.goldDk, sx + 10, sy - 15, 12, 13);
      fr(ctx, "#ffdc88", sx + 12, sy - 13, 8, 9);
      fr(ctx, `rgba(255,250,224,${(0.75 + 0.2 * p).toFixed(2)})`, sx + 14, sy - 11, 4, 5);
      // Barreau fin + chapeau pointu
      fr(ctx, P.goldDk, sx + 15, sy - 13, 1, 9);
      fr(ctx, P.goldDk, sx + 8, sy - 17, 16, 3);
      fr(ctx, P.goldLt, sx + 10, sy - 18, 12, 2);
      fr(ctx, P.goldMid, sx + 13, sy - 20, 6, 2);
      drawGlow(ctx, sx + 16, sy - 9, 26, "255,216,120", 0.22 + 0.08 * p);
      return true;
    }

    if (k === "emerald_planter") {
      // Plante en pot intérieure recadrée sans résidu supérieur
      drawCleanPottedPlant(ctx, (it.x + it.y) & 1 ? "r7.int_plant_0" : "r7.int_plant_1", sx, sy);
      return true;
    }

    if (k === "brass_brazier") {
      // Brasero posé solide (r7.brazier_l_* — remplace c_brazier_w_* flottant)
      const p = osc(t, 5.2, it.x * 0.7 + it.y);
      drawShadow(ctx, sx + 16, sy + 27, 10, 4.0, 0.30);
      putC(ctx, brazKey(t, it.x + it.y), sx + 2, sy - 10, 28, 42, P.goldDk);
      drawGlow(ctx, sx + 16, sy + 6, 26, "255,204,104", 0.24 + 0.08 * p);
      return true;
    }

    return false;
  }

  /* === 6. VITRAUX SOLAIRES SYMETRIQUES, ROSACE-HORLOGE & MURS === */
  function drawLancetWindow(ctx, sx, sy, isTop, t, ph) {
    // 4 vitraux lancettes 100 % symétriques (r7.sol_win_2 harmonisé haut/bas)
    const p = osc(t, 1.8, ph);
    if (isTop) {
      fr(ctx, P.goldDk, sx + 4, sy + 7, 24, 25);
      fr(ctx, P.w1, sx + 5, sy + 8, 22, 24);
      fr(ctx, "#2c7fa0", sx + 7, sy + 10, 18, 22);
      fr(ctx, `rgba(148,228,244,${(0.55 + 0.16 * p).toFixed(2)})`, sx + 8, sy + 11, 7, 21);
      fr(ctx, `rgba(255,244,196,${(0.28 + 0.10 * p).toFixed(2)})`, sx + 17, sy + 11, 7, 21);
      // Meneaux laiton en arc
      fr(ctx, P.goldLt, sx + 15, sy + 10, 2, 22);
      fr(ctx, P.goldMid, sx + 6, sy + 20, 20, 2);
      fr(ctx, P.goldLt, sx + 4, sy + 7, 24, 2);
    } else {
      fr(ctx, P.goldDk, sx + 4, sy, 24, 20);
      fr(ctx, P.w1, sx + 5, sy, 22, 18);
      fr(ctx, "#358fae", sx + 7, sy, 18, 16);
      fr(ctx, `rgba(156,232,248,${(0.45 + 0.14 * p).toFixed(2)})`, sx + 8, sy, 7, 15);
      fr(ctx, `rgba(255,240,186,${(0.22 + 0.08 * p).toFixed(2)})`, sx + 17, sy, 7, 15);
      fr(ctx, P.goldLt, sx + 15, sy, 2, 16);
      // Allège sculptée
      fr(ctx, P.stoneHi, sx + 2, sy + 16, 28, 3);
      fr(ctx, P.goldDk, sx + 2, sy + 19, 28, 2);
      drawGlow(ctx, sx + 16, sy + 10, 26, "255,228,148", 0.20 + 0.07 * p);
    }
  }

  function drawRoseClock(ctx, sx, sy, c, isTop, t) {
    // Grande rosace-horloge solaire dorée centrée sur (c=10|11, r=1|2)
    const rx = c === 10 ? sx + T : sx, ry = isTop ? sy + T : sy;
    const p = osc(t, 1.9, 0.2);
    ctx.save(); ctx.beginPath(); ctx.rect(Math.round(sx), Math.round(sy), T, T); ctx.clip();
    // Couronne calcaire sculptée
    el(ctx, P.stoneDk, rx, ry, 25, 25);
    el(ctx, P.stoneHi, rx, ry, 23, 23);
    // Double lunette laiton
    el(ctx, P.goldDk, rx, ry, 20.5, 20.5);
    el(ctx, P.goldLt, rx, ry, 18.5, 18.5);
    // Cadran émail bleu nuit solaire
    el(ctx, "#103242", rx, ry, 16, 16);
    el(ctx, "#184f66", rx, ry, 13.5, 13.5);
    // Rouage miniature lent visible sous le verre
    drawMiniGear(ctx, rx, ry, 11.5, (t || 0) * 0.12, 12, "rgba(180,136,52,0.45)", "rgba(24,79,102,0.85)");
    // 12 index dorés
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.2832;
      const maj = (i % 3) === 0;
      const r0 = maj ? 11.5 : 13.2, r1 = 15.6;
      ctx.strokeStyle = maj ? P.goldHi : P.goldLt;
      ctx.lineWidth = maj ? 2.0 : 1.0;
      ctx.beginPath();
      ctx.moveTo(rx + Math.cos(a) * r0, ry + Math.sin(a) * r0);
      ctx.lineTo(rx + Math.cos(a) * r1, ry + Math.sin(a) * r1);
      ctx.stroke();
    }
    // Aiguilles dorées tournantes
    ctx.save(); ctx.translate(rx, ry); ctx.rotate((t || 0) * 0.22);
    ctx.strokeStyle = P.goldHi; ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.moveTo(0, 1.5); ctx.lineTo(0, -12); ctx.stroke();
    ctx.restore();
    ctx.save(); ctx.translate(rx, ry); ctx.rotate((t || 0) * 0.05 + 1.05);
    ctx.strokeStyle = P.goldLt; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(0, 1.2); ctx.lineTo(0, -8.5); ctx.stroke();
    ctx.restore();
    el(ctx, P.goldDk, rx, ry, 2.8, 2.8);
    el(ctx, P.goldHi, rx, ry, 1.3, 1.3);
    ctx.restore();
    if (!isTop && c === 10) drawGlow(ctx, rx, ry, 46, "255,232,156", 0.22 + 0.07 * p);
  }

  function drawWallPilaster(ctx, sx, sy, isTop) {
    // Pilastre calcaire ivoire propre (sans le carré noir du haut de w_cpillar_v)
    fr(ctx, P.stoneDk, sx + 6, sy, 20, T);
    fr(ctx, P.stoneLt, sx + 7, sy, 18, T);
    fr(ctx, P.stoneHi, sx + 9, sy, 4, T);
    fr(ctx, P.stoneMid, sx + 19, sy, 3, T);
    if (isTop) {
      fr(ctx, P.goldDk, sx + 4, sy + 2, 24, 5);
      fr(ctx, P.goldLt, sx + 5, sy + 3, 22, 3);
      fr(ctx, P.stoneHi, sx + 3, sy, 26, 2);
    } else {
      fr(ctx, P.goldMid, sx + 5, sy + 22, 22, 2);
      fr(ctx, P.w0, sx + 5, sy + 24, 22, 8);
      fr(ctx, P.w2, sx + 6, sy + 25, 20, 6);
    }
  }

  function drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) {
    const lm = s && s.landmarks;
    const room = (lm && lm.room) || { x0: 2, y0: 3, x1: 19, y1: 19 };
    void nW; void sW; void wW; void eW; void th;

    // 1. Intérieur : PNJ solides & mobilier tranché
    if (inRect(c, r, room)) {
      const idx = getArchIdx(lm), key = c + "," + r;
      if (idx && idx.npcs[key]) { drawNpc(ctx, sx, sy, idx.npcs[key], t); return true; }
      if (idx && idx.props[key]) { drawPropSlice(ctx, sx, sy, idx.props[key], t); return true; }
      return true;
    }

    // 2. Angles du cadre périphérique en bois/ivoire
    if (r === 0 && (c === 1 || c === 20)) {
      put(ctx, c === 1 ? "r7.int_iwf_tl" : "r7.int_iwf_tr", sx, sy, T, T, P.stoneMid);
      return true;
    }
    if (r === 20 && (c === 1 || c === 20)) {
      put(ctx, c === 1 ? "r7.int_iwf_bl" : "r7.int_iwf_br", sx, sy, T, T, P.stoneMid);
      return true;
    }

    // 3. Mur Nord (corniche, pierre chaude, lambris cèdre, pilastres propres, rosace, 4 vitraux, bannières émeraude)
    if (c >= room.x0 && c <= room.x1 && r >= 0 && r <= 2) {
      if (r === 0) {
        fr(ctx, P.void, sx, sy, T, T);
        put(ctx, "r7.int_iwf_t", sx, sy, T, T, P.stoneMid);
        return true;
      }
      const v = c % 3;
      put(ctx, (r === 1 ? "r7.w_wall_b" : "r7.w_wall_f") + v, sx, sy, T, T, P.stoneMid);
      fr(ctx, "rgba(255,244,218,0.16)", sx, sy, T, T);
      // Pilastres ivoire propres
      if (c === 2 || c === 8 || c === 13 || c === 19) drawWallPilaster(ctx, sx, sy, r === 1);
      // Lambris cèdre & rail laiton au pied du mur Nord
      if (r === 2) {
        ctx.save(); ctx.beginPath(); ctx.rect(Math.round(sx), Math.round(sy + 24), T, 8); ctx.clip();
        put(ctx, "r7.int_wood_0", sx, sy, T, T, P.w1);
        ctx.restore();
        fr(ctx, P.goldLt, sx, sy + 23, T, 1);
      }
      // Grande rosace-horloge & 4 vitraux symétriques
      if (c === 10 || c === 11) drawRoseClock(ctx, sx, sy, c, r === 1, t);
      else if (c === 4 || c === 6 || c === 15 || c === 17) drawLancetWindow(ctx, sx, sy, r === 1, t, c * 0.6);
      else if (r === 2 && (c === 8 || c === 13)) {
        const sw = Math.round(Math.sin((t || 0) * 2.2 + c * 0.5) * 0.8);
        drawEmeraldBanner(ctx, 2, sx + 6 + sw, sy - 6, 20, 34);
      } else if (r === 2 && (c === 3 || c === 7 || c === 14 || c === 18)) {
        putC(ctx, torchKey(t, c * 0.7), sx + 6, sy - 4, 20, 32);
        drawGlow(ctx, sx + 16, sy + 8, 18, "255,216,120", 0.18 + 0.08 * osc(t, 4.4, c));
      }
      return true;
    }

    // 4. Murs latéraux Ouest (c=1) & Est (c=20) + appliques murales fixées au cadre
    if ((c === 1 || c === 20) && r >= 1 && r <= 19) {
      const isW = c === 1;
      put(ctx, isW ? "r7.int_iwf_l" : "r7.int_iwf_r", sx, sy, T, T, P.stoneMid);
      if (r === 6 || r === 11 || r === 16) {
        const bx = isW ? sx + 16 : sx + 4;
        const tx = isW ? sx + 14 : sx - 2;
        // Patère/applique en laiton fixée à la paroi intérieure
        fr(ctx, P.goldDk, bx, sy + 14, 12, 5);
        fr(ctx, P.goldLt, bx + 1, sy + 15, 10, 2);
        putC(ctx, torchKey(t, r * 0.9), tx, sy - 2, 20, 30);
        drawGlow(ctx, tx + 10, sy + 8, 20, "255,220,140", 0.16 + 0.06 * osc(t, 3.4, r));
      }
      return true;
    }

    // 5. Mur Sud (r=20) encadrant la sortie vers la Cour des Automates
    if (r === 20 && c >= 2 && c <= 19) {
      if (c === 10 || c === 11) return true;
      put(ctx, "r7.int_iwf_b", sx, sy, T, T, P.stoneDk);
      if (c === 9 || c === 12) {
        // Braseros posés solides encadrant la double porte
        drawShadow(ctx, sx + 16, sy + 20, 9, 3.5, 0.28);
        putC(ctx, brazKey(t, c * 0.9), sx + 4, sy - 12, 24, 34);
        drawGlow(ctx, sx + 16, sy + 4, 22, "255,220,128", 0.20 + 0.06 * osc(t, 4.6, c));
      }
      return true;
    }

    fr(ctx, P.void, sx, sy, T, T);
    return true;
  }

  /* === 7. SORTIE SUD & AMBIANCE INTERIEURE SOLAIRE === */
  function drawReliefTile(ctx, sx, sy, r, c, tile, rcArg) {
    if (tile !== T_PASSAGE || r !== 20 || (c !== 10 && c !== 11)) return false;
    const t = (rcArg && rcArg.t) || 0, p = osc(t, 3.2, c * 0.4);
    const g = ctx.createLinearGradient(sx, sy, sx, sy + T);
    g.addColorStop(0, `rgba(255,232,164,${(0.32 + 0.14 * p).toFixed(2)})`);
    g.addColorStop(1, "rgba(255,244,200,0.88)");
    ctx.fillStyle = g; ctx.fillRect(sx, sy, T, T);
    fr(ctx, P.goldLt, sx, sy + 1, T, 2);
    fr(ctx, P.w1, c === 10 ? sx : sx + T - 3, sy, 3, T);
    if (c === 10) {
      const oy = Math.sin(t * 4.0) * 1.4;
      ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.strokeStyle = "rgba(92,64,28,0.68)"; ctx.lineWidth = 4.2;
      ctx.beginPath(); ctx.moveTo(sx + 24, sy + 9 + oy); ctx.lineTo(sx + 32, sy + 17 + oy); ctx.lineTo(sx + 40, sy + 9 + oy); ctx.stroke();
      ctx.strokeStyle = `rgba(255,250,224,${(0.88 + 0.12 * p).toFixed(2)})`; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(sx + 24, sy + 9 + oy); ctx.lineTo(sx + 32, sy + 17 + oy); ctx.lineTo(sx + 40, sy + 9 + oy); ctx.stroke();
      ctx.restore();
    }
    return true;
  }

  function drawAtmosphere(rcArg) {
    if (!rcArg || !rcArg.ctx) return;
    const ctx = rcArg.ctx, t = rcArg.t || 0, cx = rcArg.camX || 0, cy = rcArg.camY || 0;
    ctx.save();
    ctx.beginPath();
    ctx.rect(2 * T - cx, 2.1 * T - cy, 18 * T, 18.0 * T);
    ctx.clip();

    // Faisceaux de lumière douce des 4 vitraux & rosace
    [4, 6, 15, 17].forEach((col, i) => {
      const lx = (col + 0.5) * T - cx, ly = 2.3 * T - cy, p = osc(t, 1.5, i * 0.9);
      const bg = ctx.createLinearGradient(lx, ly, lx + 28, ly + 175);
      bg.addColorStop(0, `rgba(255,232,164,${(0.14 + 0.04 * p).toFixed(2)})`);
      bg.addColorStop(0.55, "rgba(168,240,247,0.06)");
      bg.addColorStop(1, "rgba(255,232,164,0)");
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.moveTo(lx - 10, ly); ctx.lineTo(lx + 10, ly);
      ctx.lineTo(lx + 42, ly + 175); ctx.lineTo(lx - 2, ly + 175); ctx.closePath(); ctx.fill();
    });
    const rx = 11 * T - cx, ry = 2.2 * T - cy;
    const rg = ctx.createLinearGradient(rx, ry, rx, ry + 205);
    rg.addColorStop(0, "rgba(255,240,180,0.18)"); rg.addColorStop(0.6, "rgba(66,198,217,0.05)"); rg.addColorStop(1, "rgba(255,240,180,0)");
    ctx.fillStyle = rg;
    ctx.beginPath(); ctx.moveTo(rx - 22, ry); ctx.lineTo(rx + 22, ry);
    ctx.lineTo(rx + 54, ry + 205); ctx.lineTo(rx - 54, ry + 205); ctx.closePath(); ctx.fill();

    // Halos doux : lanternes, brasiers, orrery, astrolabe, fosse, sortie
    const glows = [
      [8.5, 4.0, 44, "255,216,120", 0.16], [13.5, 4.0, 44, "255,216,120", 0.16],
      [8.5, 14.0, 44, "255,216,120", 0.15], [13.5, 14.0, 44, "255,216,120", 0.15],
      [7.5, 18.2, 42, "255,204,104", 0.16], [14.5, 18.2, 42, "255,204,104", 0.16],
      [18.5, 18.2, 42, "255,204,104", 0.16], [11.0, 20.1, 64, "255,230,154", 0.18],
      [10.5, 11.5, 72, "66,198,217", 0.11],  [16.5, 12.5, 46, "66,198,217", 0.12],
      [18.5, 11.4, 38, "66,198,217", 0.14],  [17.5, 15.3, 28, "255,212,118", 0.12],
      [6.5, 11.4, 30, "255,228,152", 0.14]
    ];
    for (let i = 0; i < glows.length; i++) {
      const [gx, gy, rad, rgb, a] = glows[i];
      drawGlow(ctx, gx * T - cx, gy * T - cy, rad, rgb, a + 0.04 * osc(t, 2.8, i * 0.7));
    }

    // 14 poussières d'or flottantes
    for (let i = 0; i < 14; i++) {
      const l = (t * 0.14 + i * 0.071) % 1;
      const mx = 2.5 * T + ((i * 47 + 60) % (17 * T)) + Math.sin(t * 0.9 + i) * 10 - cx;
      const my = 3.5 * T + l * 15 * T - cy;
      fr(ctx, `rgba(255,240,184,${(Math.sin(l * Math.PI) * 0.62).toFixed(2)})`, mx, my, 2, 2);
    }
    ctx.restore();
  }

  /* === 8. ENREGISTREMENT & EXPORT === */
  RS.registerZone("ruines_archives", {
    drawGroundTile,
    drawGroundDecal() { return true; },
    drawWallTile,
    drawWallCanopy() { return true; },
    drawReliefTile,
    drawAtmosphere,
    replaceAtmosphere: true
  });

  WE.RUINES_ARCHIVES = {
    VERSION: "V8.1-v81",
    drawGroundTile,
    drawGroundDecal() { return true; },
    drawWallTile,
    drawWallCanopy() { return true; },
    drawReliefTile,
    drawAtmosphere
  };
})();
