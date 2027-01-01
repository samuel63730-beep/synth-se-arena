/* BIOME 7 — RUINES OUBLIÉES : SOCLE CITÉ SOLAIRE & Z0 PORTIQUE SOLAIRE (v80u — Vraies Tuiles 1/7)
   Palette : calcaire ivoire, végétation émeraude, eau turquoise, laiton/bronze, lumière dorée.
   Expose WE.RUINES_SOLAR (registre extensible pour Z0..Z10 en vraies tuiles r7.*). */
(() => {
  "use strict";
  const WE = (window._WE = window._WE || {});
  const RH = WE._ruinesRenderHelpers;
  if (!RH) return;

  const T = (window.MapEngine && window.MapEngine.Config && window.MapEngine.Config.TILE_PX) || 32;
  const T_FLOOR = WE.T_FLOOR !== undefined ? WE.T_FLOOR : 0;
  const T_PATH = WE.T_PATH !== undefined ? WE.T_PATH : 1;
  const T_WALL = WE.T_WALL !== undefined ? WE.T_WALL : 2;
  const T_GRASS = WE.T_GRASS !== undefined ? WE.T_GRASS : 3;
  const T_HAZARD = WE.T_HAZARD !== undefined ? WE.T_HAZARD : 4;
  const T_BRIDGE = WE.T_BRIDGE !== undefined ? WE.T_BRIDGE : 5;
  const T_CAMP = WE.T_CAMP !== undefined ? WE.T_CAMP : 6;
  const T_ALTAR = WE.T_ALTAR !== undefined ? WE.T_ALTAR : 7;
  const T_FOUNTAIN = WE.T_FOUNTAIN !== undefined ? WE.T_FOUNTAIN : 8;
  const T_PASSAGE = WE.T_PASSAGE !== undefined ? WE.T_PASSAGE : 9;

  const { spr, sprClean, tileHash, drawGlow, drawShadow, getCell, isWall, isWater, isPath, getLmIndex, osc } = RH;

  /* === PALETTE PARTAGÉE « CITÉ SOLAIRE ENGLOUTIE » === */
  const SOLAR_PAL = Object.freeze({
    ivoryHi: "#ece4d0", ivory: "#dcd2bc", ivoryMid: "#c7b99e", ivoryDk: "#9f8f74", ivorySh: "#5c5040",
    sandHi: "#e6cf9b", sand: "#c9a45c",
    terra: "#b86b43", terraDk: "#8a4b2d",
    emDk: "#1e6b48", em: "#2d8a5e", emLt: "#4ab87d", emHi: "#8ce3a8",
    watDeep: "#0f6d82", wat: "#189ab4", watLt: "#42c6d9", watHi: "#a8f0f7",
    brDk: "#7a5a2b", br: "#b8893d", brLt: "#e2bc6b", brHi: "#fff0b8",
    sunRgb: "255,228,148"
  });

  const SOLAR_ZONES = Object.create(null);
  const CUSTOM_HANDLERS = Object.create(null);
  SOLAR_ZONES.ruines_portique = true;

  const handles = th => Boolean(th && SOLAR_ZONES[th]);
  function registerZone(id, handlers) {
    if (!id) return;
    SOLAR_ZONES[id] = true;
    if (handlers) CUSTOM_HANDLERS[id] = handlers;
  }

  /* === UTILITAIRES LOCAUX === */
  const fr = (ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const el = (ctx, col, cx, cy, rx, ry) => {
    ctx.fillStyle = col; ctx.beginPath();
    ctx.ellipse(Math.round(cx), Math.round(cy), rx, ry, 0, 0, 6.2832); ctx.fill();
  };
  const sprT = (ctx, k, x, y, fb) => { if (!spr(ctx, k, x, y, T, T)) fr(ctx, fb, x, y, T, T); };
  const p9 = (n, s, w, e) => (!n && !w ? "tl" : !n && !e ? "tr" : !s && !w ? "bl" : !s && !e ? "br" : !n ? "t" : !s ? "b" : !w ? "l" : !e ? "r" : "c");
  const inBox = (b, c, r, pad) => Boolean(b && c >= b.x0 - (pad || 0) && c <= b.x1 + (pad || 0) && r >= b.y0 - (pad || 0) && r <= b.y1 + (pad || 0));
  const boxAt = (ls, r, c) => { if (!ls) return null; for (let i = 0; i < ls.length; i++) if (inBox(ls[i], c, r, 0)) return ls[i]; return null; };
  const isPathTile = t => t === T_PATH || t === T_CAMP || t === T_ALTAR || t === T_BRIDGE || t === T_FOUNTAIN || t === T_PASSAGE;
  const seq = (p, n) => Array.from({ length: n }, (_, i) => "r7." + p + i);
  const rim = (ctx, col, x, y, n, s, w, e, k) => {
    ctx.fillStyle = col;
    if (!n) ctx.fillRect(x, y, T, k);
    if (!s) ctx.fillRect(x, y + T - k, T, k);
    if (!w) ctx.fillRect(x, y, k, T);
    if (!e) ctx.fillRect(x + T - k, y, k, T);
  };

  /* Clés atlas vérifiées (biome_ruines_atlas.js v79z) */
  const K_COBBLE = seq("sol_cobble_", 3);
  const K_WALL_F = seq("w_wall_f", 3), K_WALL_B = seq("w_wall_b", 3);
  const K_PEB = seq("pebble_", 6), K_RUB = seq("rubble_", 6), K_BOULD = seq("boulder_", 4);
  const K_FLW = seq("em_flw_", 3), K_RPIL = seq("sol_rpil_", 3), K_MONO = seq("sol_mono_", 4);
  const K_BRZ = seq("sol_braz_", 8), K_CBRZ = seq("c_brazier_w_", 8);
  const K_SIGN = seq("sign_", 3);

  function solarBorderExit(s, r, c) {
    if (!s || !s.grid || !Array.isArray(s.passages)) return null;
    const rows = s.grid.length, cols = s.grid[0].length;
    for (let i = 0; i < s.passages.length; i++) {
      const p = s.passages[i];
      if (!p || p.kind === "door_in" || p.kind === "door_exit" || p.kind === "crypt_entry" || p.kind === "crypt_exit") continue;
      if (p.y <= 2 && r < p.y && c === p.x) return { p, dir: "N" };
      if (p.y >= rows - 3 && r > p.y && c === p.x) return { p, dir: "S" };
      if (p.x <= 2 && c < p.x && r === p.y) return { p, dir: "W" };
      if (p.x >= cols - 3 && c > p.x && r === p.y) return { p, dir: "E" };
    }
    return null;
  }
  const sWall = (s, r, c) => isWall(s, r, c) && !solarBorderExit(s, r, c);

  /* === 1. ENGRENAGE LAITON (IMMERGÉ OU DÉCOR) === */
  function drawBrassGear(ctx, cx, cy, rPx, angle, alpha, pulse) {
    const inner = rPx * 0.80, teeth = Math.max(8, Math.round(rPx / 5) * 2);
    ctx.save();
    if (alpha !== undefined) ctx.globalAlpha = alpha;
    ctx.translate(cx, cy); ctx.rotate(angle);
    ctx.fillStyle = SOLAR_PAL.brDk;
    ctx.beginPath();
    for (let i = 0; i < teeth; i++) {
      const a0 = (i / teeth) * 6.2832, a1 = a0 + 0.14 / (teeth / 8);
      const a2 = ((i + 0.5) / teeth) * 6.2832, a3 = a2 + 0.14 / (teeth / 8);
      if (i === 0) ctx.moveTo(Math.cos(a0) * inner, Math.sin(a0) * inner);
      else ctx.lineTo(Math.cos(a0) * inner, Math.sin(a0) * inner);
      ctx.lineTo(Math.cos(a1) * rPx, Math.sin(a1) * rPx);
      ctx.lineTo(Math.cos(a2) * rPx, Math.sin(a2) * rPx);
      ctx.lineTo(Math.cos(a3) * inner, Math.sin(a3) * inner);
    }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = SOLAR_PAL.br;
    ctx.beginPath(); ctx.arc(0, 0, inner - 1, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = SOLAR_PAL.brLt; ctx.lineWidth = Math.max(1.4, rPx * 0.08);
    ctx.beginPath(); ctx.arc(0, 0, inner - 3, 0, 6.2832); ctx.stroke();
    ctx.fillStyle = "rgba(15,82,98,0.58)";
    ctx.beginPath(); ctx.arc(0, 0, inner * 0.58, 0, 6.2832); ctx.fill();
    const spokes = teeth >= 14 ? 6 : 4;
    ctx.strokeStyle = SOLAR_PAL.brLt; ctx.lineWidth = Math.max(2.4, rPx * 0.12);
    for (let i = 0; i < spokes; i++) {
      const a = (i / spokes) * 6.2832;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * (inner - 2), Math.sin(a) * (inner - 2)); ctx.stroke();
    }
    ctx.fillStyle = SOLAR_PAL.brDk; ctx.beginPath(); ctx.arc(0, 0, Math.max(4, rPx * 0.24) + 1.5, 0, 6.2832); ctx.fill();
    ctx.fillStyle = pulse > 0.5 ? SOLAR_PAL.brHi : SOLAR_PAL.brLt;
    ctx.beginPath(); ctx.arc(0, 0, Math.max(3, rPx * 0.18), 0, 6.2832); ctx.fill();
    ctx.restore();
  }

  /* === 2. SOLS CALCAIRE IVOIRE (dalles lisses sans joint noir ni cadre) === */
  function drawSolarFloor(ctx, sx, sy, r, c, th, s, t) {
    const h = tileHash(r, c, 701);
    const wv = Math.sin(r * 0.23 + c * 0.19) + Math.cos(r * 0.21 - c * 0.25);
    // sol_warm_c : appareil horizontal 100% continu (zéro bordure brune ni pointillé)
    sprT(ctx, "r7.sol_warm_c", sx, sy, SOLAR_PAL.ivory);
    // Voile ensoleillé doux en grandes nappes organiques (légèrement plus doux que les allées sol_light_c)
    const tintA = wv > 0.55 ? "rgba(255,244,212,0.22)" : wv < -0.55 ? "rgba(206,188,154,0.10)" : "rgba(244,230,198,0.14)";
    fr(ctx, tintA, sx, sy, T, T);
    // Légères usures antiques très subtiles
    if (h % 13 === 0) el(ctx, "rgba(255,246,216,0.14)", sx + 12 + (h % 8), sy + 12 + ((h >>> 3) % 8), 6, 4);
    if (h % 19 === 0) el(ctx, "rgba(130,112,84,0.10)", sx + 10 + (h % 10), sy + 10 + ((h >>> 3) % 10), 5, 3.5);
    // Mousse émeraude collée aux vrais bords d'eau/herbe + ombres de murs franches
    if (s) {
      const nW = sWall(s, r - 1, c), wW = sWall(s, r, c - 1), eW = sWall(s, r, c + 1);
      const nWat = isWater(s, r - 1, c), sWat = isWater(s, r + 1, c), wWat = isWater(s, r, c - 1), eWat = isWater(s, r, c + 1);
      const nGr = getCell(s, r - 1, c) === T_GRASS, sGr = getCell(s, r + 1, c) === T_GRASS;
      if (nWat && h % 2 === 0) el(ctx, "rgba(45,138,94,0.24)", sx + 8 + (h % 16), sy + 2, 7, 2.5);
      if (sWat && h % 2 === 0) el(ctx, "rgba(45,138,94,0.24)", sx + 8 + (h % 16), sy + T - 3, 7, 2.5);
      if (wWat && h % 3 === 0) el(ctx, "rgba(45,138,94,0.22)", sx + 2, sy + 8 + (h % 16), 2.5, 6);
      if (eWat && h % 3 === 0) el(ctx, "rgba(45,138,94,0.22)", sx + T - 3, sy + 8 + (h % 16), 2.5, 6);
      if (nGr) fr(ctx, "rgba(45,138,94,0.14)", sx, sy, T, 3);
      if (sGr) fr(ctx, "rgba(45,138,94,0.12)", sx, sy + T - 3, T, 3);
      if (nW) {
        fr(ctx, "rgba(64,50,36,0.30)", sx, sy, T, 4);
        fr(ctx, "rgba(64,50,36,0.15)", sx, sy + 4, T, 5);
        fr(ctx, "rgba(64,50,36,0.06)", sx, sy + 9, T, 4);
      }
      if (wW) {
        fr(ctx, "rgba(64,50,36,0.20)", sx, sy, 3, T);
        fr(ctx, "rgba(64,50,36,0.09)", sx + 3, sy, 3, T);
      }
      if (eW) fr(ctx, "rgba(64,50,36,0.08)", sx + T - 2, sy, 2, T);
      if (sWat) fr(ctx, "rgba(255,248,224,0.26)", sx, sy + T - 2, T, 2);
      if (nWat) fr(ctx, "rgba(15,109,130,0.14)", sx, sy, T, 2);
    }
    void th; void t;
  }

  /* === 3. ESCALIERS MONUMENTAUX IVOIRE & LAITON (marches ciselées nettes pleine largeur) === */
  function drawSolarStairs(ctx, sx, sy, r, c, st) {
    const bw = (st.x1 - st.x0 + 1) * T, bh = (st.y1 - st.y0 + 1) * T;
    const ox = sx - (c - st.x0) * T, oy = sy - (r - st.y0) * T;
    const steps = Math.max(6, (st.y1 - st.y0 + 1) * 3), sh = bh / steps;
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    // Fond pierre chaude puis marches nettes alignées de bord à bord
    fr(ctx, SOLAR_PAL.ivory, ox, oy, bw, bh);
    for (let i = 0; i < steps; i++) {
      const my = Math.round(oy + i * sh), mh = Math.max(4, Math.ceil(sh));
      // Giron en calcaire ivoire légèrement dégradé du haut (éclairé) vers le bas
      fr(ctx, i % 2 === 0 ? "#ebe2cc" : "#e2d7be", ox, my, bw, mh - 3);
      // Nez de marche lumineux
      fr(ctx, "#f8f2e2", ox, my, bw, 2);
      // Contremarche ombrée nette
      fr(ctx, "#9e8c70", ox, my + mh - 3, bw, 2);
      fr(ctx, "#6d5d46", ox, my + mh - 1, bw, 1);
      // Joints de dalles en quinconce
      const off = (i & 1) ? Math.round(bw / 4) : Math.round(bw / 2);
      fr(ctx, "rgba(110,94,70,0.22)", ox + off, my + 1, 1, mh - 2);
      if (i % 2 === 0 && bw >= 64) {
        fr(ctx, "rgba(110,94,70,0.20)", ox + Math.round(bw / 6), my + 1, 1, mh - 2);
        fr(ctx, "rgba(110,94,70,0.20)", ox + Math.round((bw * 5) / 6), my + 1, 1, mh - 2);
      }
    }
    ctx.restore();
    // Limons latéraux en pierre sculptée & liseré bronze antique
    if (c === st.x0) {
      fr(ctx, SOLAR_PAL.ivorySh, sx, sy, 3, T);
      fr(ctx, SOLAR_PAL.ivoryHi, sx + 3, sy, 3, T);
      fr(ctx, SOLAR_PAL.br, sx + 6, sy, 1, T);
      fr(ctx, "rgba(64,50,36,0.18)", sx + 7, sy, 2, T);
    }
    if (c === st.x1) {
      fr(ctx, SOLAR_PAL.ivorySh, sx + T - 3, sy, 3, T);
      fr(ctx, SOLAR_PAL.ivoryHi, sx + T - 6, sy, 3, T);
      fr(ctx, SOLAR_PAL.br, sx + T - 7, sy, 1, T);
      fr(ctx, "rgba(64,50,36,0.14)", sx + T - 9, sy, 2, T);
    }
    if (r === st.y0) fr(ctx, "rgba(68,52,36,0.22)", sx, sy, T, 3);
    if (r === st.y1) fr(ctx, "rgba(255,248,224,0.24)", sx, sy + T - 2, T, 2);
    return true;
  }

  /* === 4. CHEMINS, PLAZA CÉRÉMONIELLE & FILETS DE LAITON (sans pointillés jaunes) === */
  function drawSolarPath(ctx, sx, sy, r, c, nb, th, s, t) {
    const lm = s && s.landmarks, st = lm && boxAt(lm.stairs, r, c);
    if (st && drawSolarStairs(ctx, sx, sy, r, c, st)) return;
    const h = tileHash(r, c, 823);
    const nP = s ? isPath(s, r - 1, c) : Boolean(nb && isPathTile(nb[0]));
    const sP = s ? isPath(s, r + 1, c) : Boolean(nb && isPathTile(nb[1]));
    const wP = s ? isPath(s, r, c - 1) : Boolean(nb && isPathTile(nb[2]));
    const eP = s ? isPath(s, r, c + 1) : Boolean(nb && isPathTile(nb[3]));
    const isZ0Plaza = th === "ruines_portique" && c >= 17 && c <= 23 && r >= 17 && r <= 21;
    // Orientation unique horizontale claire (contraste net sur la cour sol_warm_c)
    sprT(ctx, "r7.sol_light_c", sx, sy, SOLAR_PAL.ivoryHi);
    fr(ctx, isZ0Plaza ? "rgba(255,240,188,0.26)" : "rgba(255,248,226,0.18)", sx, sy, T, T);
    if (!isZ0Plaza && h % 7 === 0) fr(ctx, "rgba(159,143,116,0.12)", sx + 2, sy + 15, T - 4, 1);
    // Bordures de pierre ciselée & fin filet de laiton continu sur les vrais bords
    rim(ctx, "rgba(128,110,82,0.72)", sx, sy, nP, sP, wP, eP, 2);
    if (!nP) { fr(ctx, "rgba(255,246,216,0.52)", sx + 2, sy + 2, T - 4, 1); fr(ctx, "rgba(206,166,86,0.62)", sx + 2, sy + 3, T - 4, 1); }
    if (!sP) { fr(ctx, "rgba(206,166,86,0.48)", sx + 2, sy + T - 3, T - 4, 1); }
    if (!wP) { fr(ctx, "rgba(255,246,216,0.46)", sx + 2, sy + 2, 1, T - 4); fr(ctx, "rgba(206,166,86,0.58)", sx + 3, sy + 2, 1, T - 4); }
    if (!eP) { fr(ctx, "rgba(206,166,86,0.48)", sx + T - 3, sy + 2, 1, T - 4); }
    // Clous de laiton discrets dans les angles externes de l'allée
    if (!nP && !wP) fr(ctx, SOLAR_PAL.brHi, sx + 2, sy + 2, 3, 3);
    if (!nP && !eP) fr(ctx, SOLAR_PAL.brHi, sx + T - 5, sy + 2, 3, 3);
    if (!sP && !wP) fr(ctx, SOLAR_PAL.brHi, sx + 2, sy + T - 5, 3, 3);
    if (!sP && !eP) fr(ctx, SOLAR_PAL.brHi, sx + T - 5, sy + T - 5, 3, 3);
    // Tapis de pierre doré continu sur l'axe solennel (col 20) en Z0 — zéro tiret jaune !
    if (th === "ruines_portique" && c === 20 && r >= 8 && r <= 36 && !(lm && lm.sundial && Math.hypot(c - lm.sundial.x, r - lm.sundial.y) <= lm.sundial.r)) {
      fr(ctx, "rgba(226,188,107,0.16)", sx + 7, sy, 18, T);
      fr(ctx, "rgba(184,137,61,0.42)", sx + 7, sy, 1, T);
      fr(ctx, "rgba(184,137,61,0.42)", sx + 24, sy, 1, T);
      if (r % 2 === 0) fr(ctx, "rgba(255,244,204,0.28)", sx + 12, sy + 14, 8, 4);
    }
    void t;
  }

  /* === 5. EAU TURQUOISE APAISÉE & ENGRENAGES IMMERGÉS === */
  function drawShore(ctx, x, y, n, sv, w, e) {
    if (!n) {
      fr(ctx, SOLAR_PAL.ivoryDk, x, y, T, 5);
      fr(ctx, SOLAR_PAL.ivoryHi, x, y, T, 2);
      fr(ctx, "rgba(184,137,61,0.65)", x, y + 4, T, 1);
      fr(ctx, "rgba(10,72,88,0.36)", x, y + 5, T, 4);
      fr(ctx, "rgba(10,72,88,0.16)", x, y + 9, T, 3);
    }
    if (!sv) {
      fr(ctx, SOLAR_PAL.ivoryDk, x, y + T - 3, T, 3);
      fr(ctx, SOLAR_PAL.ivoryHi, x, y + T - 2, T, 2);
      fr(ctx, "rgba(184,137,61,0.42)", x, y + T - 4, T, 1);
    }
    if (!w) {
      fr(ctx, SOLAR_PAL.ivoryDk, x, y, 4, T);
      fr(ctx, SOLAR_PAL.ivoryHi, x, y, 2, T);
      fr(ctx, "rgba(10,72,88,0.26)", x + 4, y, 3, T);
    }
    if (!e) {
      fr(ctx, SOLAR_PAL.ivoryDk, x + T - 3, y, 3, T);
      fr(ctx, SOLAR_PAL.ivoryHi, x + T - 2, y, 2, T);
    }
  }
  function drawSolarWater(ctx, sx, sy, r, c, t, nb, th, s) {
    const f = Math.floor((t || 0) * 2.2) & 3;
    const n = s ? isWater(s, r - 1, c) : Boolean(nb && (nb[0] === T_HAZARD || nb[0] === T_BRIDGE));
    const sv = s ? isWater(s, r + 1, c) : Boolean(nb && (nb[1] === T_HAZARD || nb[1] === T_BRIDGE));
    const w = s ? isWater(s, r, c - 1) : Boolean(nb && (nb[2] === T_HAZARD || nb[2] === T_BRIDGE));
    const e = s ? isWater(s, r, c + 1) : Boolean(nb && (nb[3] === T_HAZARD || nb[3] === T_BRIDGE));
    if (!spr(ctx, `r7.cwat_l_c_${f}`, sx, sy, T, T) && !spr(ctx, `r7.twat_p_c_${f}`, sx, sy, T, T)) {
      fr(ctx, SOLAR_PAL.wat, sx, sy, T, T);
    }
    // Glacis turquoise serein pour adoucir les rayures diagonales et révéler la profondeur
    fr(ctx, "rgba(16,136,162,0.34)", sx, sy, T, T);
    // Engrenages de laiton immergés (landmarks.submergedGears) clippés par tuile
    const lm = s && s.landmarks, sg = lm && lm.submergedGears;
    if (sg && sg.length) {
      for (let i = 0; i < sg.length; i++) {
        const g = sg[i], rPx = (g.r || 1.1) * T;
        if (Math.hypot(c - g.x, r - g.y) * T > rPx + T) continue;
        ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
        drawBrassGear(ctx, sx + (g.x - c) * T + 16, sy + (g.y - r) * T + 16, rPx, (t || 0) * (i & 1 ? -0.32 : 0.28) + i, 0.56, osc(t, 1.8, i));
        ctx.restore();
      }
      // Fin voile d'eau par-dessus les engrenages pour l'effet immergé
      fr(ctx, "rgba(24,154,180,0.16)", sx, sy, T, T);
    }
    // Reflets caustiques doux et rares nénuphars émeraude
    const h = tileHash(r, c, 317);
    if (n && sv && w && e && (r * 3 + c * 5) % 4 === 0) {
      const p = osc(t, 2.0, r * 0.9 + c * 1.1), gx = sx + 4 + (h % 14), gy = sy + 7 + ((h >>> 4) % 14);
      fr(ctx, `rgba(182,244,248,${(0.22 + 0.18 * p).toFixed(2)})`, gx, gy, 10, 2);
      if (h % 3 === 0) fr(ctx, `rgba(255,244,198,${(0.20 + 0.16 * p).toFixed(2)})`, gx + 3, gy - 1, 4, 1);
    }
    if (n && sv && w && e && h % 11 === 0) {
      el(ctx, SOLAR_PAL.emDk, sx + 16, sy + 18, 6.5, 4.5);
      el(ctx, SOLAR_PAL.emLt, sx + 15, sy + 17, 5.5, 3.6);
      fr(ctx, SOLAR_PAL.wat, sx + 16, sy + 16, 4, 2);
      if (h % 2 === 0) el(ctx, "#fff6d6", sx + 13, sy + 16, 2.2, 1.6);
    }
    drawShore(ctx, sx, sy, n, sv, w, e);
    void th;
  }

  /* === 6. PONTS CALCAIRE & LAITON (tablier lisse continu + balustrades) === */
  function brAxis(s, r, c) {
    if (!s) return { h: true, nB: false, sB: false, wB: false, eB: false, nH: true, sH: true, wH: false, eH: false };
    const nB = getCell(s, r - 1, c) === T_BRIDGE, sB = getCell(s, r + 1, c) === T_BRIDGE;
    const wB = getCell(s, r, c - 1) === T_BRIDGE, eB = getCell(s, r, c + 1) === T_BRIDGE;
    const nH = getCell(s, r - 1, c) === T_HAZARD, sH = getCell(s, r + 1, c) === T_HAZARD;
    const wH = getCell(s, r, c - 1) === T_HAZARD, eH = getCell(s, r, c + 1) === T_HAZARD;
    const meta = s.landmarks && boxAt(s.landmarks.bridges, r, c);
    let h;
    if (meta && meta.orient) h = meta.orient === "h";
    else if (!nB && !sB && (wB || eB)) h = true;
    else if (!wB && !eB && (nB || sB)) h = false;
    else h = wB || eB;
    return { h, nB, sB, wB, eB, nH, sH, wH, eH };
  }
  function drawSolarBridge(ctx, sx, sy, r, c, t, nb, th, s) {
    drawSolarWater(ctx, sx, sy, r, c, t, nb, th, s);
    const { h, nB, sB, wB, eB, nH, sH, wH, eH } = brAxis(s, r, c);
    // Dalles lisses orientées perpendiculairement au sens du pont (zéro marche cassée w_cbridge_d)
    sprT(ctx, h ? "r7.sol_plaza_c" : "r7.sol_light_c", sx, sy, SOLAR_PAL.ivoryHi);
    fr(ctx, "rgba(255,246,220,0.16)", sx, sy, T, T);
    // Joints de voussoirs discrets sur le tablier
    if (h) {
      fr(ctx, "rgba(130,112,86,0.20)", sx + 15, sy + 5, 1, T - 10);
    } else {
      fr(ctx, "rgba(130,112,86,0.20)", sx + 5, sy + 15, T - 10, 1);
    }
    // Légère ombre du pont sur l'eau vers le Sud
    if (sH) fr(ctx, "rgba(10,62,76,0.24)", sx, sy + T - 3, T, 3);
    const barH = (y, k) => {
      ctx.save(); ctx.beginPath(); ctx.rect(sx, y, T, 7); ctx.clip();
      const drew = sprClean(ctx, k, sx, y - 4, T, 14) || sprClean(ctx, "r7.sol_rwall_a", sx, y - 2, T, 11);
      ctx.restore();
      if (!drew) {
        fr(ctx, SOLAR_PAL.ivorySh, sx, y, T, 5);
        fr(ctx, SOLAR_PAL.ivoryHi, sx, y + 1, T, 2);
      }
      fr(ctx, "rgba(226,188,107,0.78)", sx + 1, y + 2, T - 2, 1);
    };
    const barV = (x, k) => {
      ctx.save(); ctx.beginPath(); ctx.rect(x, sy, 7, T); ctx.clip();
      const drew = sprClean(ctx, k, x - 3, sy, 14, T);
      ctx.restore();
      if (!drew) {
        fr(ctx, SOLAR_PAL.ivorySh, x, sy, 5, T);
        fr(ctx, SOLAR_PAL.ivoryHi, x + 1, sy, 2, T);
      }
      fr(ctx, "rgba(226,188,107,0.78)", x + 2, sy + 1, 1, T - 2);
    };
    if (nH) barH(sy, "r7.sol_bal_t"); if (sH) barH(sy + T - 7, "r7.sol_bal_b");
    if (wH) barV(sx, "r7.sol_bal_l"); if (eH) barV(sx + T - 7, "r7.sol_bal_r");
    // Raccord propre en bout de pont vers le chemin adjacent
    if (h) {
      if (!wB) fr(ctx, "rgba(184,137,61,0.48)", sx, sy + 7, 2, T - 14);
      if (!eB) fr(ctx, "rgba(184,137,61,0.48)", sx + T - 2, sy + 7, 2, T - 14);
    } else {
      if (!nB) fr(ctx, "rgba(184,137,61,0.48)", sx + 7, sy, T - 14, 2);
      if (!sB) fr(ctx, "rgba(184,137,61,0.48)", sx + 7, sy + T - 2, T - 14, 2);
    }
    const post = (x, y) => {
      fr(ctx, SOLAR_PAL.ivorySh, x - 1, y - 1, 8, 8);
      fr(ctx, SOLAR_PAL.ivoryHi, x, y, 6, 6);
      fr(ctx, SOLAR_PAL.brLt, x + 1, y + 1, 4, 4);
      fr(ctx, SOLAR_PAL.brHi, x + 1, y + 1, 2, 2);
    };
    if (h) {
      if (!wB && nH) post(sx, sy); if (!wB && sH) post(sx, sy + T - 6);
      if (!eB && nH) post(sx + T - 6, sy); if (!eB && sH) post(sx + T - 6, sy + T - 6);
    } else if (nB || sB) {
      if (!nB && wH) post(sx, sy); if (!nB && eH) post(sx + T - 6, sy);
      if (!sB && wH) post(sx, sy + T - 6); if (!sB && eH) post(sx + T - 6, sy + T - 6);
    }
  }

  /* === 7. MURAILES CALCAIRE IVOIRE & PILIERS MONOLITHIQUES DU PORTIQUE === */
  function isPorticoPier(s, r, c) {
    const pt = s && s.landmarks && s.landmarks.portico;
    if (!pt) return null;
    if (inBox(pt.leftPier, c, r, 0)) return { side: "L", box: pt.leftPier };
    if (inBox(pt.rightPier, c, r, 0)) return { side: "R", box: pt.rightPier };
    return null;
  }
  function drawPorticoPierTile(ctx, sx, sy, r, c, pr, t) {
    const b = pr.box, bw = (b.x1 - b.x0 + 1) * T, bh = (b.y1 - b.y0 + 1) * T;
    const ox = sx - (c - b.x0) * T, oy = sy - (r - b.y0) * T;
    const isBot = r === b.y1, isTop = r === b.y0, isLeft = c === b.x0, isRight = c === b.x1;
    // Fond maçonnerie pierre chaude cohérent (aucune bande noire w_cpillar_v)
    sprT(ctx, isTop ? "r7.w_wall_b1" : "r7.w_wall_f1", sx, sy, SOLAR_PAL.ivoryDk);
    fr(ctx, "rgba(252,240,212,0.16)", sx, sy, T, T);
    // Double pilastre monumental r7.w_pil_pair posé proprement AU-DESSUS du socle bronze
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    sprClean(ctx, "r7.w_pil_pair", ox + 2, oy + 4, bw - 4, bh - 12);
    fr(ctx, "rgba(255,244,214,0.12)", ox, oy, bw, bh);
    ctx.restore();
    // Arêtes latérales et socles ciselés ivoire & bronze
    if (isLeft) { fr(ctx, SOLAR_PAL.ivorySh, sx, sy, 2, T); fr(ctx, "rgba(255,246,218,0.28)", sx + 2, sy, 2, T); }
    if (isRight) { fr(ctx, SOLAR_PAL.ivorySh, sx + T - 2, sy, 2, T); fr(ctx, "rgba(184,137,61,0.52)", sx + T - 4, sy, 2, T); }
    // Face interne tournée vers le passage central : baguette bronze verticale
    if (pr.side === "L" && isRight) fr(ctx, SOLAR_PAL.brLt, sx + T - 3, sy, 2, T);
    if (pr.side === "R" && isLeft) fr(ctx, SOLAR_PAL.brLt, sx + 1, sy, 2, T);
    if (isTop) {
      fr(ctx, SOLAR_PAL.ivoryHi, sx, sy, T, 3);
      fr(ctx, SOLAR_PAL.br, sx, sy + 3, T, 2);
    }
    if (isBot) {
      fr(ctx, SOLAR_PAL.ivoryDk, sx, sy + T - 7, T, 4);
      fr(ctx, SOLAR_PAL.brLt, sx, sy + T - 8, T, 2);
      fr(ctx, SOLAR_PAL.ivorySh, sx, sy + T - 3, T, 3);
    }
    void t;
    return true;
  }
  function drawSolarWall(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) {
    const ch = CUSTOM_HANDLERS[th];
    if (ch && ch.drawWallTile && ch.drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s)) return true;
    if (s && solarBorderExit(s, r, c)) return true;
    const pr = s && isPorticoPier(s, r, c);
    if (pr) return drawPorticoPierTile(ctx, sx, sy, r, c, pr, t);
    if (s) { nW = sWall(s, r - 1, c); sW = sWall(s, r + 1, c); wW = sWall(s, r, c - 1); eW = sWall(s, r, c + 1); }
    const s2W = s ? sWall(s, r + 2, c) : sW, h = tileHash(r, c, 947);
    const wv = Math.sin(r * 0.16 + c * 0.14) * 0.5 + 0.5;
    fr(ctx, SOLAR_PAL.ivorySh, sx, sy, T, T);
    if (!sW) {
      // Façade maçonnée en pierre chaude + corniche ivoire propre (zéro barre jaune fluo)
      sprT(ctx, K_WALL_F[h % 3], sx, sy, SOLAR_PAL.ivoryMid);
      fr(ctx, "rgba(250,238,208,0.14)", sx, sy, T, T);
      fr(ctx, SOLAR_PAL.ivoryHi, sx, sy, T, 2);
      fr(ctx, "rgba(184,137,61,0.42)", sx, sy + 2, T, 1);
      fr(ctx, "rgba(58,46,34,0.42)", sx, sy + T - 3, T, 3);
      if (h % 5 === 0) {
        if (!sprClean(ctx, "r7.em_vine_d", sx + (h % 6), sy + 1, 20, 22)) {
          fr(ctx, SOLAR_PAL.emDk, sx + 9, sy + 1, 5, 14); fr(ctx, SOLAR_PAL.em, sx + 10, sy + 2, 3, 10);
        }
      }
      if (!wW) fr(ctx, "rgba(58,46,34,0.40)", sx, sy, 2, T);
      if (!eW) fr(ctx, "rgba(58,46,34,0.40)", sx + T - 2, sy, 2, T);
    } else if (!s2W) {
      // Parapet / assise supérieure sobre, raccord net sans double bande blanche
      sprT(ctx, K_WALL_B[h % 3], sx, sy, SOLAR_PAL.ivory);
      fr(ctx, "rgba(244,230,198,0.08)", sx, sy, T, T);
      fr(ctx, "rgba(74,60,44,0.22)", sx, sy, T, T);
      if (!wW) { fr(ctx, SOLAR_PAL.ivoryHi, sx, sy, 2, T); fr(ctx, "rgba(58,46,34,0.35)", sx + 2, sy, 1, T); }
      if (!eW) { fr(ctx, SOLAR_PAL.ivoryDk, sx + T - 2, sy, 2, T); }
    } else if (!nW || !wW || !eW) {
      // Bordures de terrasses extérieures en pierre assortie aux façades (w_wall_b*)
      sprT(ctx, K_WALL_B[h % 3], sx, sy, SOLAR_PAL.ivoryDk);
      fr(ctx, "rgba(42,32,24,0.28)", sx, sy, T, T);
      if (!nW) { fr(ctx, SOLAR_PAL.ivoryHi, sx, sy, T, 2); fr(ctx, "rgba(42,32,24,0.34)", sx, sy + 2, T, 2); }
      if (!wW) { fr(ctx, SOLAR_PAL.ivoryHi, sx, sy, 2, T); fr(ctx, "rgba(42,32,24,0.32)", sx + 2, sy, 1, T); }
      if (!eW) { fr(ctx, SOLAR_PAL.ivoryDk, sx + T - 3, sy, 3, T); fr(ctx, "rgba(42,32,24,0.38)", sx + T - 1, sy, 1, T); }
    } else {
      // Masse rocheuse / remparts extérieurs riches et continus (zéro pointillé ni quadrillage)
      sprT(ctx, K_WALL_B[h % 3], sx, sy, SOLAR_PAL.ivorySh);
      const shade = 0.24 + wv * 0.12 + (h % 5) * 0.015;
      fr(ctx, `rgba(38,28,20,${shade.toFixed(2)})`, sx, sy, T, T);
    }
    void th;
    return true;
  }

  /* === 8. CADRAN SOLAIRE / ASTROLABE INCRUSTÉ AU SOL (disque marbre ivoire & laiton, zéro marche parasite) === */
  function drawSundialInTile(ctx, sx, sy, r, c, t, sd) {
    const rPx = (sd.r || 2.6) * T;
    if (Math.hypot(c - sd.x, r - sd.y) * T > rPx + T) return;
    const cx = sx + (sd.x - c) * T + 16, cy = sy + (sd.y - r) * T + 16;
    const p = osc(t, 1.8, 0.4);
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    // Légère ombre d'encastrement & disque poli en calcaire ivoire clair
    el(ctx, "rgba(72,56,36,0.28)", cx, cy + 2, rPx + 2, rPx + 2);
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rPx, 0, 6.2832); ctx.clip();
    el(ctx, "#ece3cd", cx, cy, rPx, rPx);
    const ox0 = Math.floor((cx - rPx) / T) * T, oy0 = Math.floor((cy - rPx) / T) * T;
    ctx.globalAlpha = 0.26;
    for (let py = oy0; py < cy + rPx; py += T) {
      for (let px = ox0; px < cx + rPx; px += T) sprT(ctx, "r7.sol_light_c", px, py, SOLAR_PAL.ivoryHi);
    }
    ctx.globalAlpha = 1;
    el(ctx, "rgba(255,248,224,0.34)", cx, cy, rPx, rPx);
    // Couronne de pierre dorée concentrique
    el(ctx, "rgba(208,186,142,0.38)", cx, cy, rPx * 0.72, rPx * 0.72);
    el(ctx, "rgba(248,238,212,0.52)", cx, cy, rPx * 0.56, rPx * 0.56);
    ctx.restore();
    // Cadre extérieur bronze ciselé + double filet doré
    ctx.strokeStyle = SOLAR_PAL.ivorySh; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 2.5, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = SOLAR_PAL.brDk; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 2.5, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = SOLAR_PAL.brLt; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 2.5, 0, 6.2832); ctx.stroke();
    // 24 graduations horaires sur la couronne externe
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * 6.2832, maj = i % 6 === 0, mid = i % 3 === 0;
      const r0 = rPx * (maj ? 0.76 : mid ? 0.82 : 0.86), r1 = rPx * 0.93;
      ctx.strokeStyle = maj ? SOLAR_PAL.brHi : SOLAR_PAL.brDk;
      ctx.lineWidth = maj ? 2.4 : 1.2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.stroke();
    }
    // Anneau turquoise incrusté (éclat d'eau solaire)
    ctx.strokeStyle = `rgba(24,154,180,${(0.55 + 0.15 * p).toFixed(2)})`; ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.72, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = `rgba(128,228,242,${(0.45 + 0.25 * p).toFixed(2)})`; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.72, 0, 6.2832); ctx.stroke();
    // 8 rayons solaires dorés + étoile des vents
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.2832, maj = i % 2 === 0;
      ctx.strokeStyle = maj ? SOLAR_PAL.brDk : SOLAR_PAL.br;
      ctx.lineWidth = maj ? 3.2 : 1.8;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * rPx * 0.22, cy + Math.sin(a) * rPx * 0.22);
      ctx.lineTo(cx + Math.cos(a) * rPx * (maj ? 0.88 : 0.68), cy + Math.sin(a) * rPx * (maj ? 0.88 : 0.68));
      ctx.stroke();
      ctx.strokeStyle = maj ? SOLAR_PAL.brHi : SOLAR_PAL.brLt;
      ctx.lineWidth = maj ? 1.4 : 0.8;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * rPx * 0.22, cy + Math.sin(a) * rPx * 0.22);
      ctx.lineTo(cx + Math.cos(a) * rPx * (maj ? 0.86 : 0.66), cy + Math.sin(a) * rPx * (maj ? 0.86 : 0.66));
      ctx.stroke();
    }
    // Bague d'astrolabe tournant lentement
    ctx.save(); ctx.translate(cx, cy); ctx.rotate((t || 0) * 0.20);
    ctx.strokeStyle = SOLAR_PAL.br; ctx.lineWidth = 2.0;
    ctx.setLineDash([8, 5]);
    ctx.beginPath(); ctx.arc(0, 0, rPx * 0.46, 0, 6.2832); ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * 6.2832;
      el(ctx, SOLAR_PAL.brDk, Math.cos(a) * rPx * 0.46, Math.sin(a) * rPx * 0.46, 3.6, 3.6);
      el(ctx, SOLAR_PAL.brHi, Math.cos(a) * rPx * 0.46, Math.sin(a) * rPx * 0.46, 2.1, 2.1);
    }
    ctx.restore();
    // Disque solaire central en laiton poli
    el(ctx, SOLAR_PAL.brDk, cx, cy, rPx * 0.22, rPx * 0.22);
    el(ctx, SOLAR_PAL.br, cx, cy, rPx * 0.18, rPx * 0.18);
    el(ctx, SOLAR_PAL.brLt, cx, cy, rPx * 0.14, rPx * 0.14);
    el(ctx, `rgba(255,248,206,${(0.75 + 0.25 * p).toFixed(2)})`, cx, cy, rPx * 0.08, rPx * 0.08);
    drawGlow(ctx, cx, cy, rPx * 0.44, SOLAR_PAL.sunRgb, 0.14 + 0.08 * p);
    ctx.restore();
  }

  /* === 9. DÉCORS CITÉ SOLAIRE === */
  function drawSolarPillar(ctx, sx, sy, r, c, t) {
    const h = tileHash(r, c, 419), k = (h % 3 === 0) ? "r7.pil_w_md" : (h % 2 === 0 ? "r7.pil_w_3" : "r7.pil_w_sq");
    const dw = 22, dh = k.endsWith("_sq") ? 33 : 44, dx = sx + Math.round((T - dw) / 2), dy = sy + 29 - dh;
    drawShadow(ctx, sx + 16, sy + 28, 12, 5.5, 0.30);
    // Socle carré ajusté en calcaire ivoire
    fr(ctx, SOLAR_PAL.ivorySh, dx - 1, sy + 23, dw + 2, 5);
    fr(ctx, SOLAR_PAL.ivoryHi, dx, sy + 22, dw, 2);
    if (!sprClean(ctx, k, dx, dy, dw, dh)) {
      fr(ctx, SOLAR_PAL.ivoryDk, dx + 2, dy + 4, dw - 4, dh - 6);
      fr(ctx, SOLAR_PAL.ivoryHi, dx, dy, dw, 5);
    }
    fr(ctx, "rgba(255,246,216,0.16)", dx + 2, dy + 3, dw - 4, dh - 6);
    fr(ctx, SOLAR_PAL.brLt, dx, dy + 4, dw, 2);
    fr(ctx, SOLAR_PAL.br, dx - 1, sy + 23, dw + 2, 1);
    void t;
  }
  function drawSolarBrokenCol(ctx, sx, sy, r, c) {
    const h = tileHash(r, c, 331);
    drawShadow(ctx, sx + 15, sy + 26, 13, 5.5, 0.26);
    el(ctx, SOLAR_PAL.ivoryDk, sx + 22, sy + 26, 6.5, 4);
    el(ctx, SOLAR_PAL.ivoryHi, sx + 21, sy + 24, 5.5, 3);
    sprClean(ctx, K_RPIL[h % 3], sx + 2, sy + 1, 24, 27);
    sprClean(ctx, K_PEB[h % 6], sx + 3, sy + 20, 13, 11);
    el(ctx, "rgba(45,138,94,0.34)", sx + 7, sy + 24, 4, 2.5);
  }
  function drawSolarStatue(ctx, sx, sy, r, c, t) {
    const p = osc(t, 2.2, c * 0.8 + r * 0.5);
    // Monolithes solaires lumineux (remplace r7.sol_statue_x qui était une base cassée)
    const key = ((r + c) & 1) ? "r7.sol_mono_1" : "r7.sol_mono_2";
    drawShadow(ctx, sx + 16, sy + 28, 12, 5.5, 0.28);
    fr(ctx, SOLAR_PAL.ivorySh, sx + 5, sy + 23, 22, 6);
    fr(ctx, SOLAR_PAL.brLt, sx + 6, sy + 22, 20, 2);
    if (!sprClean(ctx, key, sx - 2, sy - 10, 36, 36)) {
      fr(ctx, SOLAR_PAL.ivoryDk, sx + 8, sy + 10, 16, 14);
      fr(ctx, SOLAR_PAL.brLt, sx + 10, sy - 2, 12, 14);
    }
    el(ctx, `rgba(128,236,248,${(0.68 + 0.30 * p).toFixed(2)})`, sx + 16, sy + 4, 2.5, 2.5);
    drawGlow(ctx, sx + 16, sy + 4, 18 + p * 3, "66,198,217", 0.18 + 0.08 * p);
  }
  function drawSolarBrazier(ctx, sx, sy, r, c, t) {
    const f = (Math.floor((t || 0) * 8) + r * 3 + c) & 7, p = osc(t, 5.2, r * 0.9 + c * 0.7);
    drawShadow(ctx, sx + 16, sy + 27, 11, 5, 0.28);
    if (!sprClean(ctx, K_CBRZ[f], sx + 2, sy - 14, 28, 44) && !sprClean(ctx, K_BRZ[f], sx + 4, sy - 4, 24, 32)) {
      fr(ctx, SOLAR_PAL.brDk, sx + 8, sy + 16, 16, 11);
      fr(ctx, SOLAR_PAL.brLt, sx + 6, sy + 12, 20, 5);
    }
    el(ctx, `rgba(255,196,76,${(0.55 + 0.25 * p).toFixed(2)})`, sx + 16, sy + 2, 6 + p, 8 + p);
    el(ctx, "rgba(255,248,214,0.85)", sx + 16, sy + 5, 2.5, 3);
    drawGlow(ctx, sx + 16, sy + 4, 26 + p * 5, "255,204,96", 0.20 + 0.08 * p);
  }
  function drawSolarLantern(ctx, sx, sy, r, c, t) {
    const p = osc(t, 3.0, r + c * 0.7);
    drawShadow(ctx, sx + 16, sy + 28, 8, 3.5, 0.25);
    const lk = (c % 2 === 0) ? "r7.sol_lantern_l" : "r7.sol_lantern_r";
    if (!sprClean(ctx, lk, sx, sy - 4, 32, 34)) {
      fr(ctx, SOLAR_PAL.brDk, sx + 13, sy + 24, 6, 5);
      fr(ctx, SOLAR_PAL.br, sx + 14, sy + 2, 4, 23);
      fr(ctx, SOLAR_PAL.brDk, sx + 11, sy + 2, 10, 10);
      fr(ctx, `rgba(255,232,148,${(0.84 + 0.16 * p).toFixed(2)})`, sx + 12, sy + 3, 8, 8);
    }
    drawGlow(ctx, sx + 16, sy + 8, 22 + p * 4, "255,220,128", 0.20 + 0.08 * p);
  }
  function drawSolarTree(ctx, sx, sy, r, c) {
    const h = tileHash(r, c, 509);
    drawShadow(ctx, sx + 16, sy + 27, 15, 6.5, 0.28);
    if (!sprClean(ctx, (h & 1) ? "r7.em_tree_a" : "r7.em_tree_b", sx - 6, sy - 28, 44, 58)) {
      fr(ctx, "#6b4c32", sx + 12, sy + 10, 8, 18);
      el(ctx, SOLAR_PAL.em, sx + 16, sy + 4, 15, 13);
      el(ctx, SOLAR_PAL.emLt, sx + 14, sy, 10, 8);
    }
  }
  function drawSolarBanner(ctx, sx, sy, r, c, t, it) {
    const sw = Math.round(Math.sin((t || 0) * 2.4 + c * 0.9) * 1.1);
    const isEm = it && it.color === "emerald";
    drawShadow(ctx, sx + 16, sy + 28, 8, 3, 0.26);
    fr(ctx, SOLAR_PAL.ivorySh, sx + 12, sy + 25, 8, 4);
    fr(ctx, SOLAR_PAL.brDk, sx + 15, sy - 10, 2, 36);
    fr(ctx, SOLAR_PAL.brLt, sx + 13, sy - 11, 6, 2);
    // Fanions propres sans icône d'épée (_0 : cramoisi bordé or / ivoire-or)
    if (!sprClean(ctx, isEm ? "r7.rc_banner_g_0" : "r7.rc_banner_r_0", sx + 6 + sw, sy - 7, 20, 32)) {
      fr(ctx, isEm ? SOLAR_PAL.em : SOLAR_PAL.terra, sx + 10 + sw, sy - 4, 12, 20);
      fr(ctx, SOLAR_PAL.brHi, sx + 14 + sw, sy + 2, 4, 5);
    }
    void r;
  }
  function drawSolarFountain(ctx, sx, sy, t) {
    const p = osc(t, 2.4, 0.2);
    drawShadow(ctx, sx + 16, sy + 25, 19, 10, 0.28);
    if (!sprClean(ctx, "r7.fnt_sm", sx - 8, sy - 14, 48, 46)) {
      el(ctx, SOLAR_PAL.ivoryDk, sx + 16, sy + 18, 16, 11);
      el(ctx, SOLAR_PAL.ivoryHi, sx + 16, sy + 16, 14, 9);
      el(ctx, SOLAR_PAL.wat, sx + 16, sy + 16, 11, 7);
    }
    el(ctx, `rgba(168,240,247,${(0.55 + 0.30 * p).toFixed(2)})`, sx + 16, sy + 4, 4 + p, 6 + p);
    drawGlow(ctx, sx + 16, sy + 10, 26, "66,198,217", 0.18 + 0.08 * p);
    return true;
  }
  function drawSolarProp(ctx, sx, sy, r, c, t, it) {
    const kd = (it && it.kind) || "rubble", h = tileHash(r, c, 877);
    if (kd === "crate_ruin" || kd === "crate") {
      drawShadow(ctx, sx + 16, sy + 27, 11, 4.5, 0.26);
      sprClean(ctx, h % 3 === 0 ? "r7.crate_o_0" : (h & 1 ? "r7.sol_crate_w0" : "r7.sol_crate_w1"), sx + 4, sy + 5, 24, 24);
    } else if (kd === "bench") {
      drawShadow(ctx, sx + 16, sy + 25, 15, 5, 0.24);
      sprClean(ctx, "r7.sol_bench_h", sx - 2, sy + 8, 36, 18);
    } else if (kd === "gear_heap") {
      // Rouages antiques en bronze posés sur pierre (remplace r7.clk_coil_3 jaune vif)
      drawShadow(ctx, sx + 16, sy + 26, 14, 5.5, 0.28);
      fr(ctx, SOLAR_PAL.ivorySh, sx + 5, sy + 21, 22, 6);
      fr(ctx, SOLAR_PAL.ivoryMid, sx + 6, sy + 20, 20, 5);
      drawBrassGear(ctx, sx + 12, sy + 18, 9.5, 0.25, 1, osc(t, 1.5, c));
      drawBrassGear(ctx, sx + 22, sy + 13, 7.5, -0.45, 1, osc(t, 1.5, r));
      el(ctx, SOLAR_PAL.brHi, sx + 12, sy + 18, 2.2, 2.2);
    } else if (kd === "tablet_stack") {
      drawShadow(ctx, sx + 16, sy + 26, 13, 5, 0.26);
      if (!sprClean(ctx, "r7.desk_o", sx + 1, sy + 4, 30, 26)) fr(ctx, SOLAR_PAL.ivoryDk, sx + 5, sy + 14, 22, 12);
      sprClean(ctx, "r7.int_scroll_a", sx + 3, sy + 8, 14, 14);
      sprClean(ctx, "r7.int_scroll_b", sx + 15, sy + 10, 14, 14);
    } else if (kd === "clock_bench") {
      drawShadow(ctx, sx + 16, sy + 26, 17, 5.5, 0.28);
      if (!sprClean(ctx, "r7.clk_bench", sx - 6, sy, 44, 30)) {
        fr(ctx, SOLAR_PAL.ivoryDk, sx + 2, sy + 14, 28, 12);
        fr(ctx, SOLAR_PAL.terra, sx + 1, sy + 10, 30, 5);
        fr(ctx, SOLAR_PAL.brLt, sx + 3, sy + 12, 26, 2);
      }
      fr(ctx, SOLAR_PAL.brHi, sx + 8, sy + 11, 5, 2);
      fr(ctx, SOLAR_PAL.watLt, sx + 18, sy + 10, 5, 3);
    } else if (kd === "clock_anvil") {
      drawShadow(ctx, sx + 16, sy + 26, 13, 4.5, 0.28);
      if (!sprClean(ctx, "r7.clk_anvil_0", sx + 1, sy + 9, 30, 18)) {
        fr(ctx, SOLAR_PAL.brDk, sx + 8, sy + 19, 16, 7);
        fr(ctx, SOLAR_PAL.br, sx + 5, sy + 14, 22, 6);
        fr(ctx, SOLAR_PAL.brHi, sx + 6, sy + 14, 20, 2);
      }
    } else if (kd === "clock_coil") {
      const p = osc(t, 2.6, r * 0.7 + c * 0.9);
      drawShadow(ctx, sx + 16, sy + 27, 10, 4.5, 0.26);
      if (!sprClean(ctx, "r7.rd_orb_b", sx + 6, sy - 6, 20, 34)) {
        fr(ctx, SOLAR_PAL.brDk, sx + 10, sy + 20, 12, 7);
        fr(ctx, SOLAR_PAL.br, sx + 12, sy + 2, 8, 19);
        el(ctx, SOLAR_PAL.watHi, sx + 16, sy + 1, 4, 3);
      }
      drawGlow(ctx, sx + 16, sy + 6, 18 + p * 4, "66,198,217", 0.16 + 0.08 * p);
    } else if (kd === "clock_console") {
      // Pupitre horloger antique (remplace la console sci-fi blacklistée r7.clk_cons_0)
      const p = osc(t, 2.2, c * 0.8);
      drawShadow(ctx, sx + 16, sy + 27, 12, 4.8, 0.28);
      if (!sprClean(ctx, "r7.sol_mono_3", sx + 1, sy - 6, 30, 32) && !sprClean(ctx, "r7.rd_orb_b", sx + 7, sy - 6, 18, 34)) {
        fr(ctx, SOLAR_PAL.ivoryDk, sx + 7, sy + 14, 18, 13);
        fr(ctx, SOLAR_PAL.brLt, sx + 6, sy + 12, 20, 3);
        el(ctx, SOLAR_PAL.watHi, sx + 16, sy + 6, 4.5, 4.5);
      }
      drawGlow(ctx, sx + 16, sy + 4, 18 + p * 4, "66,198,217", 0.18 + 0.08 * p);
    } else if (kd === "monolith") {
      drawShadow(ctx, sx + 16, sy + 27, 13, 5, 0.28);
      sprClean(ctx, K_MONO[h & 3], sx + 1, sy - 4, 30, 32);
    } else if (kd === "fountain") {
      drawSolarFountain(ctx, sx, sy, t);
    } else if (kd === "rock") {
      drawShadow(ctx, sx + 16, sy + 26, 13, 6, 0.26);
      sprClean(ctx, K_BOULD[h & 3], sx + 2, sy + 2, 28, 28);
    } else {
      drawShadow(ctx, sx + 16, sy + 25, 12, 4.5, 0.22);
      sprClean(ctx, K_RUB[h % 6], sx + 2, sy + 6, 28, 24);
    }
  }
  function drawSolarFence(ctx, sx, sy, r, c, idx) {
    const fs = idx && idx.fenceSet;
    const wF = Boolean(fs && fs[(c - 1) + "," + r]), eF = Boolean(fs && fs[(c + 1) + "," + r]);
    const nF = Boolean(fs && fs[c + "," + (r - 1)]), sF = Boolean(fs && fs[c + "," + (r + 1)]);
    drawShadow(ctx, sx + 16, sy + 26, 15, 3.5, 0.22);
    let key = "r7.sol_bal_t";
    if (!wF && eF && !nF && sF) key = "r7.sol_bal_tl";
    else if (wF && !eF && !nF && sF) key = "r7.sol_bal_tr";
    else if (!wF && eF && nF && !sF) key = "r7.sol_bal_bl";
    else if (wF && !eF && nF && !sF) key = "r7.sol_bal_br";
    else if (!wF && eF) key = "r7.sol_bal_tl";
    else if (wF && !eF) key = "r7.sol_bal_tr";
    else if ((nF || sF) && !wF && !eF) key = "r7.sol_bal_l";
    else if (!wF && !eF && !nF && !sF) key = "r7.sol_rwall_a";
    if (sprClean(ctx, key, sx, sy + (key === "r7.sol_rwall_a" ? 8 : 0), T, key === "r7.sol_rwall_a" ? 18 : T)) {
      return;
    }
    const x0 = wF ? sx : sx + 6, x1 = eF ? sx + T : sx + T - 6;
    fr(ctx, SOLAR_PAL.ivorySh, x0, sy + 18, x1 - x0, 8);
    fr(ctx, SOLAR_PAL.ivoryHi, x0, sy + 10, x1 - x0, 8);
    fr(ctx, SOLAR_PAL.brLt, x0, sy + 9, x1 - x0, 2);
  }
  function drawSolarSign(ctx, sx, sy, r, c) {
    drawShadow(ctx, sx + 16, sy + 27, 9, 3.5, 0.25);
    const h = tileHash(r, c, 211), k = h % 3 === 0 ? "r7.sign_dir_r" : h % 3 === 1 ? "r7.sign_dir_l" : K_SIGN[h % 3];
    if (!sprClean(ctx, k, sx + 2, sy + 1, 28, 28)) {
      fr(ctx, SOLAR_PAL.brDk, sx + 14, sy + 14, 4, 14);
      fr(ctx, SOLAR_PAL.ivoryHi, sx + 5, sy + 5, 22, 12);
    }
  }
  function drawSolarScatter(ctx, sx, sy, r, c, idx) {
    if (idx && idx.keepOut[c + "," + r]) return;
    const h = tileHash(r, c, 919);
    if (h % 23 === 0) sprClean(ctx, K_PEB[(h >>> 3) % 6], sx + 8 + (h % 6), sy + 9 + ((h >>> 4) % 6), 13, 13);
    else if (h % 31 === 0) sprClean(ctx, K_FLW[h % 3], sx + 9 + (h % 6), sy + 10 + ((h >>> 2) % 6), 13, 13);
  }

  /* === 10. HERBE ÉMERAUDE ORGANIQUE INTERACTIVE & PASSAGES DORÉS === */
  function drawSolarGrass(ctx, sx, sy, r, c, t, th, ex) {
    const pDx = (ex && ex.pDx) || 0, pDy = (ex && ex.pDy) || 0, dist = Math.hypot(pDx, pDy);
    const push = Math.max(0, 1 - dist / 1.15) * (ex && ex.mov ? 6.5 : 3);
    const h = tileHash(r, c, 647), wind = Math.sin((t || 0) * 2.0 + c * 0.7 + r * 0.5) * 1.6;
    // Touffes émeraude souples en petits groupes naturels
    for (let i = 0; i < 6; i++) {
      const grp = i < 3 ? 0 : 1, sub = i % 3;
      const gx = grp === 0 ? sx + 8 + (h % 5) : sx + 21 + ((h >>> 2) % 4);
      const gy = grp === 0 ? sy + 18 + (h % 6) : sy + 24 + ((h >>> 3) % 4);
      const bx = gx + (sub - 1) * 3.8, by = gy + (sub === 1 ? 1.5 : 0);
      const sway = wind + (bx >= sx + 16 + pDx * 16 ? 1 : -1) * push;
      const ht = 6.5 + (sub === 1 ? 3.2 : 1.4) + ((h + i) % 2);
      ctx.strokeStyle = sub === 0 ? "#18583c" : sub === 1 ? SOLAR_PAL.emLt : SOLAR_PAL.em;
      ctx.lineWidth = sub === 1 ? 2.2 : 1.8;
      ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx + sway * 0.45, by - ht * 0.5, bx + sway + (sub - 1) * 1.8, by - ht);
      ctx.stroke();
    }
    if (h % 3 === 0) {
      sprClean(ctx, K_FLW[h % 3], sx + 9 + (h % 10), sy + 9 + ((h >>> 2) % 8), 10, 10);
    }
    void th;
    return true;
  }
  function drawSolarGrassFg(ctx, sx, sy, r, c, t, pDx, pDy, mov) {
    const dist = Math.hypot(pDx || 0, pDy || 0), part = Math.max(0, 1 - dist / 0.92) * (mov ? 7 : 3.2);
    const wind = Math.sin((t || 0) * 2.2 + c * 0.8) * 1.3;
    for (let i = 0; i < 4; i++) {
      const bx = sx + 6 + i * 6.5;
      ctx.strokeStyle = (i & 1) ? SOLAR_PAL.emLt : SOLAR_PAL.em;
      ctx.globalAlpha = 0.80; ctx.lineWidth = 2; ctx.beginPath();
      ctx.moveTo(bx, sy + 28); ctx.lineTo(bx + wind + (bx < sx + 16 ? -1 : 1) * part, sy + 19 - (i & 1) * 3);
      ctx.stroke();
    }
    if (mov && dist < 0.72) {
      const a = Math.max(0, 0.60 - dist * 0.75), ph = (t || 0) * 6;
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = `rgba(255,232,148,${a.toFixed(2)})`;
        ctx.fillRect(Math.round(sx + 10 + i * 6 + Math.sin(ph + i * 2) * 3), Math.round(sy + 22 - ((ph * 2 + i * 4) % 9)), 2, 2);
      }
    }
    ctx.globalAlpha = 1;
    void r;
    return true;
  }
  function drawSolarPassage(ctx, sx, sy, r, c, t, s, ex) {
    const p = osc(t, 3.0, r * 0.7 + c * 0.9), psg = ex && ex.psgInfo;
    const arr = Boolean(psg && psg.id && (psg.id.endsWith("_1") || !/_\d+$/.test(psg.id)));
    const gr = ctx.createRadialGradient(sx + 16, sy + 16, 2, sx + 16, sy + 16, 15);
    gr.addColorStop(0, `rgba(255,224,132,${(arr ? 0.30 + 0.12 * p : 0.10).toFixed(2)})`);
    gr.addColorStop(1, "rgba(255,224,132,0)");
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(sx + 16, sy + 16, 15, 0, 6.2832); ctx.fill();
    if (arr) {
      const sz = (s && s.mapSize) || 40, oy = Math.sin((t || 0) * 3.8) * 1.6;
      const dir = r <= 2 ? "N" : r >= sz - 3 ? "S" : c <= 2 ? "W" : "E";
      const path = () => {
        ctx.beginPath();
        if (dir === "N") { ctx.moveTo(sx + 10, sy + 19 + oy); ctx.lineTo(sx + 16, sy + 12 + oy); ctx.lineTo(sx + 22, sy + 19 + oy); }
        else if (dir === "W") { ctx.moveTo(sx + 19 + oy, sy + 10); ctx.lineTo(sx + 12 + oy, sy + 16); ctx.lineTo(sx + 19 + oy, sy + 22); }
        else if (dir === "E") { ctx.moveTo(sx + 13 - oy, sy + 10); ctx.lineTo(sx + 20 - oy, sy + 16); ctx.lineTo(sx + 13 - oy, sy + 22); }
        else { ctx.moveTo(sx + 10, sy + 13 - oy); ctx.lineTo(sx + 16, sy + 20 - oy); ctx.lineTo(sx + 22, sy + 13 - oy); }
      };
      ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.strokeStyle = "rgba(92,64,28,0.72)"; ctx.lineWidth = 4.4; path(); ctx.stroke();
      ctx.strokeStyle = `rgba(255,244,196,${(0.86 + 0.14 * p).toFixed(2)})`; ctx.lineWidth = 2.2; path(); ctx.stroke();
      ctx.restore();
    }
    return true;
  }

  /* === 11. ARCHITRAVE SURPLOMBANTE DU GRAND PORTIQUE SOLAIRE (alignée sur les 2 pylônes) === */
  function drawPorticoArch(ctx, s, camX, camY, t, viewW) {
    const pt = s && s.landmarks && s.landmarks.portico;
    if (!pt) return;
    const x0 = pt.x0 * T - camX, x1 = (pt.x1 + 1) * T - camX, pw = x1 - x0;
    const pierW = ((pt.leftPier ? (pt.leftPier.x1 - pt.leftPier.x0 + 1) : 2)) * T;
    const ay = pt.y0 * T - camY - 18, ah = 40, cx = (x0 + x1) * 0.5;
    if (x1 < -40 || x0 > (viewW || 448) + 40) return;
    // Ombre portée douce au sol sous le passage de l'arche
    const gSh = ctx.createLinearGradient(0, ay + ah, 0, ay + ah + 28);
    gSh.addColorStop(0, "rgba(52,40,26,0.34)");
    gSh.addColorStop(1, "rgba(52,40,26,0)");
    ctx.fillStyle = gSh;
    ctx.fillRect(Math.round(x0 + pierW), Math.round(ay + ah), Math.round(pw - pierW * 2), 28);
    // Consoles / corbeaux de pierre reliant solidement le linteau aux 2 pylônes
    const drawCorbel = (edgeX, dir) => {
      ctx.save();
      ctx.fillStyle = SOLAR_PAL.ivorySh;
      ctx.beginPath();
      ctx.moveTo(edgeX, ay + ah - 2);
      ctx.lineTo(edgeX + dir * 24, ay + ah - 2);
      ctx.quadraticCurveTo(edgeX + dir * 6, ay + ah + 4, edgeX, ay + ah + 26);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = SOLAR_PAL.ivoryDk;
      ctx.beginPath();
      ctx.moveTo(edgeX, ay + ah - 2);
      ctx.lineTo(edgeX + dir * 18, ay + ah - 2);
      ctx.quadraticCurveTo(edgeX + dir * 5, ay + ah + 2, edgeX, ay + ah + 20);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    };
    drawCorbel(x0 + pierW, 1);
    drawCorbel(x1 - pierW, -1);
    // Entablement en vraies tuiles de calcaire chaud (zéro coupure ni tuile flottante)
    let drewAny = false;
    const bx0 = x0 - 4, bw = pw + 8;
    for (let tx = bx0, i = 0; tx < bx0 + bw; tx += T, i++) {
      const tw = Math.min(T, bx0 + bw - tx);
      ctx.save(); ctx.beginPath(); ctx.rect(tx, ay, tw, ah); ctx.clip();
      const topOk = spr(ctx, "r7.w_roof_t", tx, ay - 2, T, 13);
      const midOk = spr(ctx, K_WALL_F[i % 3], tx, ay + 10, T, 31);
      if (topOk || midOk) drewAny = true;
      ctx.restore();
    }
    if (!drewAny) {
      fr(ctx, SOLAR_PAL.ivorySh, bx0 - 2, ay - 2, bw + 4, ah + 4);
      fr(ctx, SOLAR_PAL.ivory, bx0, ay, bw, ah);
    } else {
      fr(ctx, "rgba(255,244,218,0.16)", bx0, ay, bw, ah);
    }
    // Corniche supérieure en saillie & filets de laiton antiques
    fr(ctx, SOLAR_PAL.ivorySh, bx0 - 2, ay - 3, bw + 4, 3);
    fr(ctx, SOLAR_PAL.ivoryHi, bx0 - 2, ay - 2, bw + 4, 3);
    fr(ctx, SOLAR_PAL.brLt, bx0, ay + 10, bw, 2);
    fr(ctx, SOLAR_PAL.br, bx0, ay + ah - 4, bw, 2);
    fr(ctx, SOLAR_PAL.ivorySh, bx0, ay + ah - 2, bw, 3);
    // Légers pilastres de corniche alignés au-dessus des 2 pylônes
    fr(ctx, "rgba(255,246,220,0.22)", x0 + 4, ay + 11, pierW - 8, ah - 15);
    fr(ctx, "rgba(255,246,220,0.22)", x1 - pierW + 4, ay + 11, pierW - 8, ah - 15);
    fr(ctx, SOLAR_PAL.ivorySh, bx0, ay, 2, ah);
    fr(ctx, SOLAR_PAL.ivorySh, bx0 + bw - 2, ay, 2, ah);
    // Médaillon central circulaire sculpté (r7.crest_w_0 clippé au disque bronze)
    const p = osc(t, 1.8, 0), mcy = ay + ah * 0.52;
    el(ctx, SOLAR_PAL.ivorySh, cx, mcy, 20, 19);
    el(ctx, SOLAR_PAL.brDk, cx, mcy, 18, 17);
    el(ctx, SOLAR_PAL.brLt, cx, mcy, 15.5, 14.5);
    ctx.save(); ctx.beginPath(); ctx.arc(cx, mcy, 13.5, 0, 6.2832); ctx.clip();
    if (!sprClean(ctx, "r7.crest_w_0", cx - 15, mcy - 15, 30, 30)) {
      el(ctx, SOLAR_PAL.ivoryHi, cx, mcy, 11, 11);
      el(ctx, SOLAR_PAL.brHi, cx, mcy, 5, 5);
    }
    ctx.restore();
    drawGlow(ctx, cx, mcy, 40 + p * 7, SOLAR_PAL.sunRgb, 0.22 + 0.08 * p);
    // Lierre sobre aux épaules externes & fanions propres (_0) sous chaque pylône
    sprClean(ctx, "r7.em_vine_d", bx0 + 2, ay + ah - 8, 20, 22);
    sprClean(ctx, "r7.em_vine_d", bx0 + bw - 22, ay + ah - 8, 20, 22);
    const sw = Math.round(Math.sin((t || 0) * 2.2) * 0.8);
    sprClean(ctx, "r7.rc_banner_r_0", x0 + 22 + sw, ay + ah - 4, 20, 30);
    sprClean(ctx, "r7.rc_banner_g_0", x1 - 42 - sw, ay + ah - 4, 20, 30);
  }

  /* === 12. AMBIANCE LUMINEUSE : RAYONS DORÉS, HALOS & FEUILLES ÉMERAUDE === */
  function drawSolarAtmosphere(rc, th) {
    if (!rc || !rc.ctx) return;
    const ctx = rc.ctx, w = rc.viewW || rc.VIEW_W || 448, h = rc.viewH || rc.VIEW_H || 352;
    const cx = rc.camX || 0, cy = rc.camY || 0, t = rc.t || 0, s = rc.session;
    const ch0 = CUSTOM_HANDLERS[th];
    if (ch0 && ch0.replaceAtmosphere && ch0.drawAtmosphere) {
      ctx.save();
      ch0.drawAtmosphere(rc, th);
      ctx.restore();
      return;
    }
    ctx.save();
    // 1. Linteau surplombant du Portique Solaire (le joueur passe sous l'arche)
    if (th === "ruines_portique") drawPorticoArch(ctx, s, cx, cy, t, w);
    // 2. Voile solaire très doux
    fr(ctx, "rgba(255,236,184,0.06)", 0, 0, w, h);
    // 3. Faisceaux diagonaux de soleil dérivant lentement
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const drift = Math.sin(t * 0.28 + i * 2.1) * 28;
      const bx = ((i * w * 0.42 + drift - cx * 0.08) % (w + 180) + (w + 180)) % (w + 180) - 90;
      const g = ctx.createLinearGradient(bx, 0, bx + 120, h * 0.85);
      g.addColorStop(0, "rgba(255,244,196,0.12)");
      g.addColorStop(0.55, "rgba(255,234,168,0.05)");
      g.addColorStop(1, "rgba(255,234,168,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(bx, 0); ctx.lineTo(bx + 72, 0);
      ctx.lineTo(bx + 210, h); ctx.lineTo(bx + 110, h);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    // 4. Halos chaleureux des points lumineux
    const idx = getLmIndex(s), L = idx ? idx.lights : [];
    for (let i = 0; i < L.length; i++) {
      const l = L[i], lx = l.x * T + 16 - cx, ly = l.y * T + 12 - cy;
      if (lx < -80 || lx > w + 80 || ly < -80 || ly > h + 80) continue;
      const p = osc(t, 3.2, l.x * 0.7 + l.y * 0.5);
      drawGlow(ctx, lx, ly, (l.k === "camp" ? 50 : 38) + p * 6, "255,216,120", 0.16 + 0.06 * p);
    }
    // 5. Poussières dorées & feuilles émeraude flottantes
    for (let i = 0; i < 18; i++) {
      const sd = (i * 1597334677) >>> 0, tw = osc(t, 1.4 + (i % 4) * 0.35, sd & 63);
      if (tw < 0.25) continue;
      const x = (((sd % w) + t * (i % 3 === 0 ? 11 : 5) - cx * 0.28) % w + w) % w;
      const y = ((((sd >>> 10) % h) + t * (i % 3 === 0 ? 6 : -3) - cy * 0.28) % h + h) % h;
      if (i % 4 === 0) {
        ctx.fillStyle = `rgba(74,184,125,${Math.min(0.68, (tw - 0.2) * 0.8).toFixed(2)})`;
        ctx.fillRect(Math.round(x), Math.round(y), 3, 2);
      } else {
        ctx.fillStyle = `rgba(255,238,168,${Math.min(0.75, (tw - 0.22) * 0.85).toFixed(2)})`;
        ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
      }
    }
    const ch = CUSTOM_HANDLERS[th];
    if (ch && ch.drawAtmosphere) ch.drawAtmosphere(rc, th);
    ctx.restore();
  }

  /* === 13. DISPATCH PRINCIPAL === */
  const DECAL_MAP = {
    pillars: (a) => drawSolarPillar(a.ctx, a.sx, a.sy, a.r, a.c, a.t),
    brokenColumns: (a) => drawSolarBrokenCol(a.ctx, a.sx, a.sy, a.r, a.c),
    statues: (a) => drawSolarStatue(a.ctx, a.sx, a.sy, a.r, a.c, a.t),
    braziers: (a) => drawSolarBrazier(a.ctx, a.sx, a.sy, a.r, a.c, a.t),
    lanterns: (a) => drawSolarLantern(a.ctx, a.sx, a.sy, a.r, a.c, a.t),
    banners: (a) => drawSolarBanner(a.ctx, a.sx, a.sy, a.r, a.c, a.t, a.it),
    fences: (a) => drawSolarFence(a.ctx, a.sx, a.sy, a.r, a.c, a.idx),
    trees: (a) => drawSolarTree(a.ctx, a.sx, a.sy, a.r, a.c),
    signs: (a) => drawSolarSign(a.ctx, a.sx, a.sy, a.r, a.c),
    props: (a) => drawSolarProp(a.ctx, a.sx, a.sy, a.r, a.c, a.t, a.it)
  };

  function drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, th) {
    const s = rc && rc.session, t = (rc && rc.t) || 0, ch = CUSTOM_HANDLERS[th];
    if (ch && ch.drawGroundTile && ch.drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, th)) return true;
    if (tile === T_WALL && s && solarBorderExit(s, r, c)) {
      drawSolarFloor(ctx, sx, sy, r, c, th, s, t);
      drawSolarPath(ctx, sx, sy, r, c, null, th, s, t);
      return true;
    }
    if (tile === T_HAZARD) { drawSolarWater(ctx, sx, sy, r, c, t, nb, th, s); return true; }
    if (tile === T_BRIDGE) { drawSolarBridge(ctx, sx, sy, r, c, t, nb, th, s); return true; }
    drawSolarFloor(ctx, sx, sy, r, c, th, s, t);
    if (tile === T_GRASS) {
      const nG = s ? getCell(s, r - 1, c) === T_GRASS : Boolean(nb && nb[0] === T_GRASS);
      const sG = s ? getCell(s, r + 1, c) === T_GRASS : Boolean(nb && nb[1] === T_GRASS);
      const wG = s ? getCell(s, r, c - 1) === T_GRASS : Boolean(nb && nb[2] === T_GRASS);
      const eG = s ? getCell(s, r, c + 1) === T_GRASS : Boolean(nb && nb[3] === T_GRASS);
      const x0 = sx + (wG ? 0 : 4), y0 = sy + (nG ? 0 : 4);
      const gw = T - (wG ? 0 : 4) - (eG ? 0 : 4), gh = T - (nG ? 0 : 4) - (sG ? 0 : 4);
      const rad = 8, h = tileHash(r, c, 613);
      const rRect = (rx, ry, rw, rh, rr) => {
        ctx.beginPath();
        if (ctx.roundRect) {
          ctx.roundRect(rx, ry, rw, rh, [
            !nG && !wG ? rr : 0, !nG && !eG ? rr : 0,
            !sG && !eG ? rr : 0, !sG && !wG ? rr : 0
          ]);
        } else ctx.rect(rx, ry, rw, rh);
        ctx.fill();
      };
      // Lisière mousse douce autour du massif émeraude (transition pierre -> herbe)
      ctx.fillStyle = "rgba(45,138,94,0.34)";
      rRect(x0 - (wG ? 0 : 2), y0 - (nG ? 0 : 2), gw + (wG ? 0 : 2) + (eG ? 0 : 2), gh + (nG ? 0 : 2) + (sG ? 0 : 2), rad + 2);
      ctx.fillStyle = SOLAR_PAL.emDk;
      rRect(x0, y0, gw, gh, rad);
      ctx.fillStyle = SOLAR_PAL.em;
      rRect(x0 + (wG ? 0 : 2), y0 + (nG ? 0 : 2), gw - (wG ? 0 : 2) - (eG ? 0 : 2), gh - (nG ? 0 : 2) - (sG ? 0 : 2), Math.max(0, rad - 2));
      // Touffes de lumière émeraude organiques
      el(ctx, "rgba(74,184,125,0.42)", sx + 11 + (h % 8), sy + 12 + ((h >>> 3) % 7), 8, 6);
      el(ctx, "rgba(140,227,168,0.22)", sx + 18 - (h % 6), sy + 19 - ((h >>> 4) % 5), 6, 4.5);
    } else if (isPathTile(tile)) {
      drawSolarPath(ctx, sx, sy, r, c, nb, th, s, t);
    }
    return true;
  }
  function drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th) {
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks, idx = getLmIndex(s);
    const ch = CUSTOM_HANDLERS[th];
    if (ch && ch.drawGroundDecal && ch.drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th)) return true;
    if (lm && lm.sundial && isPathTile(tile)) drawSundialInTile(ctx, sx, sy, r, c, t, lm.sundial);
    if (tile === T_CAMP) {
      drawShadow(ctx, sx + 16, sy + 21, 16, 10, 0.22);
      el(ctx, "rgba(218,194,142,0.52)", sx + 16, sy + 20, 15, 9.5);
      el(ctx, "rgba(159,134,96,0.34)", sx + 16, sy + 20, 10, 6.5);
      // Petits galets formant un foyer propre
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * 6.2832 + 0.3;
        el(ctx, i & 1 ? SOLAR_PAL.ivoryDk : SOLAR_PAL.ivorySh, sx + 16 + Math.cos(a) * 11, sy + 20 + Math.sin(a) * 6.5, 2.5, 1.8);
      }
      drawGlow(ctx, sx + 16, sy + 18, 28, "255,204,102", 0.20 + 0.06 * osc(t, 4.0, c));
    }
    // Arbres émeraude (tableau dédié landmarks.trees)
    if (lm && Array.isArray(lm.trees)) {
      for (let i = 0; i < lm.trees.length; i++) {
        const tr = lm.trees[i];
        if (tr && tr.x === c && tr.y === r) drawSolarTree(ctx, sx, sy, r, c);
      }
    }
    const list = idx && idx.byKey[c + "," + r];
    if (list) {
      for (let i = 0; i < list.length; i++) {
        const fn = DECAL_MAP[list[i].type];
        if (fn) fn({ ctx, sx, sy, r, c, t, it: list[i].item, idx, th });
      }
    } else if (tile === T_FLOOR && (!idx || !idx.keepOut[c + "," + r])) {
      drawSolarScatter(ctx, sx, sy, r, c, idx);
    }
    return true;
  }
  function drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, ex) {
    const s = rc && rc.session, t = (rc && rc.t) || 0, ch = CUSTOM_HANDLERS[th];
    if (ch && ch.drawReliefTile && ch.drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, ex)) return true;
    if (tile === T_GRASS) return drawSolarGrass(ctx, sx, sy, r, c, t, th, ex);
    if (tile === T_FOUNTAIN) return drawSolarFountain(ctx, sx, sy, t);
    if (tile === T_PASSAGE) return drawSolarPassage(ctx, sx, sy, r, c, t, s, ex);
    return false;
  }
  function drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) {
    const ch = CUSTOM_HANDLERS[th];
    if (ch && ch.drawWallCanopy) return ch.drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s);
    return true;
  }

  WE.RUINES_SOLAR = {
    VERSION: "V8.0-v80u",
    SOLAR_PAL, SOLAR_ZONES, handles, registerZone,
    fr, el, sprT, inBox, boxAt, rim, solarBorderExit,
    drawBrassGear, drawSolarFloor, drawSolarPath, drawSolarStairs, drawSolarWater, drawSolarBridge,
    drawSolarWall, drawSolarGrass, drawSolarGrassFg, drawSolarPassage, drawSolarFountain,
    drawSolarPillar, drawSolarBrokenCol, drawSolarStatue, drawSolarBrazier, drawSolarLantern,
    drawSolarTree, drawSolarBanner, drawSolarProp, drawSolarFence, drawSolarSign, drawSolarScatter,
    drawSundialInTile, drawPorticoArch,
    drawGroundTile, drawGroundDecal, drawReliefTile, drawTallGrassForeground: drawSolarGrassFg,
    drawWallTile: drawSolarWall, drawWallCanopy, drawAtmosphere: drawSolarAtmosphere
  };
})();
