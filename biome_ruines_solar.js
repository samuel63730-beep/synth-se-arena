/* BIOME 7 — RUINES OUBLIÉES : SOCLE CITÉ SOLAIRE & Z0 PORTIQUE SOLAIRE (v80c — Grand Arc 3/11)
   Palette : calcaire ivoire, végétation émeraude, eau turquoise, laiton/bronze, lumière dorée.
   Expose WE.RUINES_SOLAR (registre extensible pour les étapes v80b..v80k). */
(() => {
  "use strict";
  const WE = (window._WE = window._WE || {});
  const RH = WE._ruinesRenderHelpers;
  if (!RH) return;

  const T = WE.TILE_PX || 32;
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

  /* === 2. SOLS CALCAIRE IVOIRE === */
  function drawSolarFloor(ctx, sx, sy, r, c, th, s, t) {
    const h = tileHash(r, c, 701);
    const wv = Math.sin(r * 0.24 + c * 0.21) + Math.cos(r * 0.22 - c * 0.27);
    const key = wv > 0.85 ? "r7.sol_warm_c" : wv < -0.75 ? "r7.sol_plaza_c" : (h % 5 === 0 ? "r7.sol_gnd_i0" : h % 7 === 0 ? "r7.sol_gnd_i1" : "r7.sol_light_c");
    sprT(ctx, key, sx, sy, wv > 0.85 ? SOLAR_PAL.ivoryMid : SOLAR_PAL.ivory);
    // Lavis calcaire ivoire lumineux pour harmoniser les textures
    fr(ctx, wv > 0.4 ? "rgba(255,244,214,0.14)" : "rgba(232,222,198,0.10)", sx, sy, T, T);
    // Joints fins discrets pour un dallage noble
    if (h % 4 === 0) fr(ctx, "rgba(159,143,116,0.18)", sx + 2, sy + 15, T - 4, 1);
    // Mousse émeraude le long des bassins et des bosquets
    if (s) {
      const nearW = isWater(s, r - 1, c) || isWater(s, r + 1, c) || isWater(s, r, c - 1) || isWater(s, r, c + 1);
      const nearG = getCell(s, r - 1, c) === T_GRASS || getCell(s, r + 1, c) === T_GRASS || getCell(s, r, c - 1) === T_GRASS || getCell(s, r, c + 1) === T_GRASS;
      if ((nearW || nearG) && h % 3 === 0) {
        fr(ctx, "rgba(45,138,94,0.28)", sx + (h % 14), sy + ((h >>> 3) % 16), 10, 6);
        fr(ctx, "rgba(140,227,168,0.22)", sx + 2 + (h % 12), sy + 1 + ((h >>> 3) % 14), 5, 3);
      }
      if (sWall(s, r - 1, c)) {
        fr(ctx, "rgba(92,80,64,0.22)", sx, sy, T, 5);
        fr(ctx, "rgba(92,80,64,0.10)", sx, sy + 5, T, 4);
      }
      if (sWall(s, r, c - 1)) fr(ctx, "rgba(92,80,64,0.10)", sx, sy, 3, T);
    }
    void th; void t;
  }

  /* === 3. ESCALIERS MONUMENTAUX IVOIRE & LAITON === */
  function drawSolarStairs(ctx, sx, sy, r, c, st) {
    const n = (st.y1 - st.y0 + 1) <= 2 ? 4 : 3, sh = T / n;
    fr(ctx, SOLAR_PAL.ivoryMid, sx, sy, T, T);
    for (let i = 0; i < n; i++) {
      const my = Math.round(sy + i * sh);
      fr(ctx, SOLAR_PAL.ivoryHi, sx, my, T, 2);
      fr(ctx, "#f8f2e0", sx + 1, my, T - 2, 1);
      fr(ctx, SOLAR_PAL.ivoryDk, sx, my + Math.floor(sh) - 3, T, 3);
      fr(ctx, "rgba(226,188,107,0.42)", sx + 2, my + Math.floor(sh) - 4, T - 4, 1);
    }
    if (c === st.x0) { fr(ctx, SOLAR_PAL.ivorySh, sx, sy, 3, T); fr(ctx, SOLAR_PAL.brLt, sx + 3, sy, 2, T); }
    if (c === st.x1) { fr(ctx, SOLAR_PAL.ivorySh, sx + T - 3, sy, 3, T); fr(ctx, SOLAR_PAL.brLt, sx + T - 5, sy, 2, T); }
    if (r === st.y0) fr(ctx, "rgba(92,80,64,0.22)", sx, sy, T, 2);
    return true;
  }

  /* === 4. CHEMINS, PLAZA CÉRÉMONIELLE & FILETS DE LAITON === */
  function drawSolarPath(ctx, sx, sy, r, c, nb, th, s, t) {
    const lm = s && s.landmarks, st = lm && boxAt(lm.stairs, r, c);
    if (st && drawSolarStairs(ctx, sx, sy, r, c, st)) return;
    const h = tileHash(r, c, 823);
    const nP = s ? isPath(s, r - 1, c) : Boolean(nb && isPathTile(nb[0]));
    const sP = s ? isPath(s, r + 1, c) : Boolean(nb && isPathTile(nb[1]));
    const wP = s ? isPath(s, r, c - 1) : Boolean(nb && isPathTile(nb[2]));
    const eP = s ? isPath(s, r, c + 1) : Boolean(nb && isPathTile(nb[3]));
    const pk = (h % 5 === 0) ? K_COBBLE[h % 3] : (c >= 17 && c <= 23 && r >= 17 && r <= 21) ? "r7.sol_plaza_c" : "r7.sol_brick_c";
    sprT(ctx, pk, sx, sy, SOLAR_PAL.ivoryHi);
    fr(ctx, "rgba(255,248,224,0.16)", sx, sy, T, T);
    // Filets de laiton cérémoniels le long des bordures d'allée
    rim(ctx, SOLAR_PAL.ivoryDk, sx, sy, nP, sP, wP, eP, 2);
    if (!nP) fr(ctx, "rgba(226,188,107,0.72)", sx + 2, sy + 2, T - 4, 1);
    if (!sP) fr(ctx, "rgba(226,188,107,0.52)", sx + 2, sy + T - 3, T - 4, 1);
    if (!wP) fr(ctx, "rgba(226,188,107,0.68)", sx + 2, sy + 2, 1, T - 4);
    if (!eP) fr(ctx, "rgba(226,188,107,0.52)", sx + T - 3, sy + 2, 1, T - 4);
    // Inlay doré discret sur l'axe central (col 20) en Z0
    if (th === "ruines_portique" && c === 20 && r >= 6 && r <= 36 && r % 2 === 0 && !(lm && lm.sundial && Math.hypot(c - lm.sundial.x, r - lm.sundial.y) <= lm.sundial.r)) {
      fr(ctx, "rgba(226,188,107,0.34)", sx + 14, sy + 4, 4, 24);
      fr(ctx, "rgba(255,240,184,0.45)", sx + 15, sy + 6, 2, 20);
    }
    void t;
  }

  /* === 5. EAU TURQUOISE ANIMÉE & ENGRENAGES IMMERGÉS === */
  function drawShore(ctx, x, y, n, sv, w, e) {
    if (!n) { fr(ctx, SOLAR_PAL.ivoryDk, x, y, T, 5); fr(ctx, SOLAR_PAL.ivoryHi, x, y, T, 2); fr(ctx, SOLAR_PAL.brLt, x, y + 4, T, 1); fr(ctx, "rgba(15,109,130,0.34)", x, y + 5, T, 3); }
    if (!sv) { fr(ctx, SOLAR_PAL.ivoryMid, x, y + T - 3, T, 3); fr(ctx, SOLAR_PAL.ivoryHi, x, y + T - 1, T, 1); }
    if (!w) { fr(ctx, SOLAR_PAL.ivoryDk, x, y, 4, T); fr(ctx, SOLAR_PAL.ivoryHi, x, y, 2, T); }
    if (!e) { fr(ctx, SOLAR_PAL.ivoryMid, x + T - 3, y, 3, T); fr(ctx, SOLAR_PAL.ivoryHi, x + T - 1, y, 1, T); }
  }
  function drawSolarWater(ctx, sx, sy, r, c, t, nb, th, s) {
    const f = Math.floor((t || 0) * 2.8) & 3;
    const n = s ? isWater(s, r - 1, c) : Boolean(nb && (nb[0] === T_HAZARD || nb[0] === T_BRIDGE));
    const sv = s ? isWater(s, r + 1, c) : Boolean(nb && (nb[1] === T_HAZARD || nb[1] === T_BRIDGE));
    const w = s ? isWater(s, r, c - 1) : Boolean(nb && (nb[2] === T_HAZARD || nb[2] === T_BRIDGE));
    const e = s ? isWater(s, r, c + 1) : Boolean(nb && (nb[3] === T_HAZARD || nb[3] === T_BRIDGE));
    const pos = ((!n && !sv) || (!w && !e)) ? "c" : p9(n, sv, w, e);
    if (!spr(ctx, `r7.cwat_l_${pos}_${f}`, sx, sy, T, T) && !spr(ctx, `r7.twat_s_${pos}_${f}`, sx, sy, T, T) && !spr(ctx, `r7.cwat_l_c_${f}`, sx, sy, T, T)) {
      fr(ctx, SOLAR_PAL.wat, sx, sy, T, T);
    }
    // Éclat turquoise lumineux
    fr(ctx, "rgba(66,198,217,0.16)", sx, sy, T, T);
    // Engrenages de laiton immergés (landmarks.submergedGears) clippés par tuile
    const lm = s && s.landmarks, sg = lm && lm.submergedGears;
    if (sg && sg.length) {
      for (let i = 0; i < sg.length; i++) {
        const g = sg[i], rPx = (g.r || 1.1) * T;
        if (Math.hypot(c - g.x, r - g.y) * T > rPx + T) continue;
        ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
        drawBrassGear(ctx, sx + (g.x - c) * T + 16, sy + (g.y - r) * T + 16, rPx, (t || 0) * (i & 1 ? -0.32 : 0.28) + i, 0.42, osc(t, 1.8, i));
        ctx.restore();
      }
    }
    // Reflets caustiques dorés et nénuphars émeraude
    const h = tileHash(r, c, 317);
    if (pos === "c" && (r * 3 + c * 5) % 4 === 0) {
      const p = osc(t, 2.2, r * 0.9 + c * 1.1), gx = sx + 4 + (h % 14), gy = sy + 6 + ((h >>> 4) % 14);
      fr(ctx, `rgba(168,240,247,${(0.24 + 0.22 * p).toFixed(2)})`, gx, gy, 10, 2);
      if (h % 3 === 0) fr(ctx, `rgba(255,240,184,${(0.22 + 0.20 * p).toFixed(2)})`, gx + 3, gy - 1, 4, 1);
    }
    if (pos === "c" && h % 11 === 0) {
      el(ctx, SOLAR_PAL.emDk, sx + 15, sy + 18, 6.5, 4.5);
      el(ctx, SOLAR_PAL.emLt, sx + 14, sy + 17, 5.5, 3.6);
      fr(ctx, SOLAR_PAL.wat, sx + 15, sy + 16, 4, 2);
      if (h % 2 === 0) el(ctx, "#fff6d6", sx + 12, sy + 16, 2.2, 1.6);
    }
    drawShore(ctx, sx, sy, n, sv, w, e);
    void th;
  }

  /* === 6. PONTS CALCAIRE & LAITON === */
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
    let ok = false;
    if (!h) ok = spr(ctx, `r7.w_cbridge_${!wB && eB ? "l" : !eB && wB ? "r" : "d"}`, sx, sy, T, T);
    if (!ok) sprT(ctx, "r7.sol_plaza_c", sx, sy, SOLAR_PAL.ivoryHi);
    fr(ctx, "rgba(255,244,214,0.20)", sx, sy, T, T);
    fr(ctx, "rgba(159,143,116,0.26)", sx, sy + 15, T, 1);
    fr(ctx, "rgba(159,143,116,0.20)", sx + 15, sy, 1, T);
    const barH = y => {
      fr(ctx, SOLAR_PAL.ivorySh, sx, y, T, 5);
      fr(ctx, SOLAR_PAL.ivoryHi, sx, y + 1, T, 2);
      fr(ctx, SOLAR_PAL.brLt, sx + 2, y + 2, T - 4, 1);
    };
    const barV = x => {
      fr(ctx, SOLAR_PAL.ivorySh, x, sy, 5, T);
      fr(ctx, SOLAR_PAL.ivoryHi, x + 1, sy, 2, T);
      fr(ctx, SOLAR_PAL.brLt, x + 2, sy + 2, 1, T - 4);
    };
    if (nH) barH(sy); if (sH) barH(sy + T - 5);
    if (wH) barV(sx); if (eH) barV(sx + T - 5);
    const post = (x, y) => {
      fr(ctx, SOLAR_PAL.ivorySh, x, y, 6, 6);
      fr(ctx, SOLAR_PAL.ivoryHi, x + 1, y + 1, 4, 4);
      fr(ctx, SOLAR_PAL.brLt, x + 1, y + 1, 4, 2);
      fr(ctx, SOLAR_PAL.brHi, x + 2, y + 1, 2, 1);
    };
    if (h) {
      if (!wB && nH) post(sx, sy); if (!wB && sH) post(sx, sy + T - 6);
      if (!eB && nH) post(sx + T - 6, sy); if (!eB && sH) post(sx + T - 6, sy + T - 6);
    } else if (nB || sB) {
      if (!nB && wH) post(sx, sy); if (!nB && eH) post(sx + T - 6, sy);
      if (!sB && wH) post(sx, sy + T - 6); if (!sB && eH) post(sx + T - 6, sy + T - 6);
    }
  }

  /* === 7. MURAILES CALCAIRE IVOIRE & PILIERS DU PORTIQUE SOLAIRE === */
  function isPorticoPier(s, r, c) {
    const pt = s && s.landmarks && s.landmarks.portico;
    if (!pt) return null;
    if (inBox(pt.leftPier, c, r, 0)) return { side: "L", box: pt.leftPier };
    if (inBox(pt.rightPier, c, r, 0)) return { side: "R", box: pt.rightPier };
    return null;
  }
  function drawPorticoPierTile(ctx, sx, sy, r, c, pr, t) {
    const b = pr.box, isBot = r === b.y1, isTop = r === b.y0, isOut = pr.side === "L" ? c === b.x0 : c === b.x1;
    fr(ctx, SOLAR_PAL.ivoryDk, sx, sy, T, T);
    sprT(ctx, isBot ? "r7.w_wall_f1" : isTop ? "r7.w_ramp_t" : "r7.w_wall_b1", sx, sy, SOLAR_PAL.ivory);
    fr(ctx, "rgba(255,244,218,0.34)", sx, sy, T, T);
    // Cannelures verticales ivoire + filet bronze
    for (let x = 5; x < T - 4; x += 6) {
      fr(ctx, "rgba(159,143,116,0.38)", sx + x, sy + 2, 2, T - 4);
      fr(ctx, "rgba(255,248,228,0.45)", sx + x + 2, sy + 2, 1, T - 4);
    }
    if (isOut) fr(ctx, SOLAR_PAL.ivorySh, pr.side === "L" ? sx : sx + T - 3, sy, 3, T);
    else fr(ctx, SOLAR_PAL.br, pr.side === "L" ? sx + T - 3 : sx, sy, 3, T);
    if (isTop) {
      fr(ctx, SOLAR_PAL.terra, sx, sy + 2, T, 5);
      fr(ctx, SOLAR_PAL.brLt, sx, sy + 7, T, 3);
      fr(ctx, SOLAR_PAL.brHi, sx, sy + 7, T, 1);
    } else if (isBot) {
      fr(ctx, SOLAR_PAL.br, sx, sy + 18, T, 3);
      fr(ctx, SOLAR_PAL.ivorySh, sx, sy + T - 4, T, 4);
      // Médaillon solaire sur la face interne
      if (!isOut) {
        const p = osc(t, 2.2, pr.side === "L" ? 0 : 1.5);
        el(ctx, SOLAR_PAL.brDk, sx + 16, sy + 11, 7, 7);
        el(ctx, SOLAR_PAL.brLt, sx + 16, sy + 11, 5.2, 5.2);
        el(ctx, `rgba(255,242,172,${(0.75 + 0.25 * p).toFixed(2)})`, sx + 16, sy + 11, 2.8, 2.8);
      }
    }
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
    fr(ctx, SOLAR_PAL.ivorySh, sx, sy, T, T);
    if (!sW) {
      sprT(ctx, K_WALL_F[h % 3], sx, sy, SOLAR_PAL.ivoryMid);
      fr(ctx, "rgba(250,240,214,0.34)", sx, sy, T, T);
      fr(ctx, "rgba(92,80,64,0.22)", sx, sy + 10, T, 1);
      fr(ctx, "rgba(92,80,64,0.22)", sx, sy + 21, T, 1);
      fr(ctx, SOLAR_PAL.brLt, sx, sy, T, 2);
      fr(ctx, SOLAR_PAL.ivorySh, sx, sy + T - 3, T, 3);
      // Lierre émeraude tombant sur les murs calcaire
      if (h % 3 === 0) {
        if (!sprClean(ctx, (h & 1) ? "r7.em_vine_l" : "r7.em_vine_d", sx + (h % 6), sy - 2, 22, 26)) {
          fr(ctx, SOLAR_PAL.em, sx + 8, sy, 6, 16); fr(ctx, SOLAR_PAL.emLt, sx + 9, sy + 2, 4, 10);
        }
      }
      // Touche terre cuite / bronze sur certains pans
      if (h % 11 === 0 && wW && eW) {
        fr(ctx, SOLAR_PAL.terra, sx + 6, sy + 5, 20, 6);
        fr(ctx, SOLAR_PAL.brLt, sx + 6, sy + 5, 20, 1);
      }
    } else if (!s2W) {
      sprT(ctx, K_WALL_B[h % 3], sx, sy, SOLAR_PAL.ivory);
      fr(ctx, "rgba(255,246,222,0.32)", sx, sy, T, T);
      fr(ctx, "#f8f2e0", sx, sy, T, 2);
      if (h % 4 === 0) sprClean(ctx, h % 8 === 0 ? "r7.em_bush_0" : "r7.em_bush_1", sx + 4, sy + 2, 24, 22);
    } else if (!nW || !wW || !eW) {
      sprT(ctx, "r7.w_ramp_" + p9(nW, sW, wW, eW), sx, sy, SOLAR_PAL.ivoryHi);
      fr(ctx, "rgba(252,244,224,0.28)", sx, sy, T, T);
      if (!nW) fr(ctx, "#fbf5e4", sx, sy, T, 2);
      if (!wW) fr(ctx, "#fbf5e4", sx, sy, 2, T);
      if (!eW) fr(ctx, SOLAR_PAL.ivoryDk, sx + T - 2, sy, 2, T);
      if (h % 5 === 0) sprClean(ctx, "r7.em_bush_0", sx + 6, sy + 6, 20, 18);
    } else {
      sprT(ctx, "r7.w_ramp_c", sx, sy, SOLAR_PAL.ivoryMid);
      fr(ctx, "rgba(232,222,196,0.22)", sx, sy, T, T);
      if (h % 7 === 0) fr(ctx, "rgba(45,138,94,0.26)", sx + 4, sy + 6, 18, 12);
    }
    void th;
    return true;
  }

  /* === 8. CADRAN SOLAIRE / ASTROLABE INCRUSTÉ AU SOL (CLIPPÉ PAR TUILE) === */
  function drawSundialInTile(ctx, sx, sy, r, c, t, sd) {
    const rPx = (sd.r || 2.6) * T;
    if (Math.hypot(c - sd.x, r - sd.y) * T > rPx + T) return;
    const cx = sx + (sd.x - c) * T + 16, cy = sy + (sd.y - r) * T + 16;
    const p = osc(t, 1.8, 0.4);
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    // Socle calcaire clair & anneau extérieur bronze/laiton
    el(ctx, SOLAR_PAL.ivoryHi, cx, cy, rPx, rPx);
    ctx.strokeStyle = SOLAR_PAL.brDk; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 3, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = SOLAR_PAL.brLt; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 3, 0, 6.2832); ctx.stroke();
    // Anneau turquoise fin incrusté
    ctx.strokeStyle = `rgba(66,198,217,${(0.45 + 0.20 * p).toFixed(2)})`; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.74, 0, 6.2832); ctx.stroke();
    // 8 rayons solaires dorés + rose des vents
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.2832, maj = (i % 2 === 0);
      ctx.strokeStyle = maj ? SOLAR_PAL.br : SOLAR_PAL.brLt;
      ctx.lineWidth = maj ? 3.2 : 1.6;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * rPx * 0.26, cy + Math.sin(a) * rPx * 0.26);
      ctx.lineTo(cx + Math.cos(a) * rPx * (maj ? 0.92 : 0.72), cy + Math.sin(a) * rPx * (maj ? 0.92 : 0.72));
      ctx.stroke();
    }
    // Bague d'astrolabe tournant lentement
    ctx.save(); ctx.translate(cx, cy); ctx.rotate((t || 0) * 0.22);
    ctx.strokeStyle = SOLAR_PAL.brLt; ctx.lineWidth = 2;
    ctx.setLineDash([7, 5]);
    ctx.beginPath(); ctx.arc(0, 0, rPx * 0.48, 0, 6.2832); ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * 6.2832;
      el(ctx, SOLAR_PAL.brHi, Math.cos(a) * rPx * 0.48, Math.sin(a) * rPx * 0.48, 3.2, 3.2);
    }
    ctx.restore();
    // Disque solaire central en laiton poli
    el(ctx, SOLAR_PAL.brDk, cx, cy, rPx * 0.24, rPx * 0.24);
    el(ctx, SOLAR_PAL.brLt, cx, cy, rPx * 0.20, rPx * 0.20);
    el(ctx, `rgba(255,246,196,${(0.70 + 0.28 * p).toFixed(2)})`, cx, cy, rPx * 0.11, rPx * 0.11);
    drawGlow(ctx, cx, cy, rPx * 0.48, SOLAR_PAL.sunRgb, 0.14 + 0.08 * p);
    ctx.restore();
  }

  /* === 9. DÉCORS CITÉ SOLAIRE === */
  function drawSolarPillar(ctx, sx, sy, r, c, t) {
    const h = tileHash(r, c, 419), k = (h % 3 === 0) ? "r7.pil_w_md" : (h % 2 === 0 ? "r7.pil_w_3" : "r7.pil_w_sq");
    const dh = k.endsWith("_sq") ? 40 : 50;
    drawShadow(ctx, sx + 16, sy + 27, 13, 6, 0.28);
    if (!sprClean(ctx, k, sx + 2, sy + 30 - dh, 28, dh)) {
      fr(ctx, SOLAR_PAL.ivoryDk, sx + 7, sy - 8, 18, 34);
      fr(ctx, SOLAR_PAL.ivoryHi, sx + 6, sy - 10, 20, 5);
    }
    fr(ctx, "rgba(255,246,216,0.22)", sx + 8, sy + 30 - dh + 3, 16, dh - 8);
    fr(ctx, SOLAR_PAL.brLt, sx + 7, sy + 30 - dh + 4, 18, 2);
    if (h % 2 === 0) fr(ctx, "rgba(45,138,94,0.42)", sx + 7, sy + 18, 5, 9);
    void t;
  }
  function drawSolarBrokenCol(ctx, sx, sy, r, c) {
    const h = tileHash(r, c, 331);
    drawShadow(ctx, sx + 14, sy + 26, 14, 6, 0.26);
    el(ctx, SOLAR_PAL.ivoryDk, sx + 23, sy + 26, 7, 4.5);
    el(ctx, SOLAR_PAL.ivoryHi, sx + 21, sy + 24, 6, 3.5);
    sprClean(ctx, K_RPIL[h % 3], sx + 1, sy - 2, 26, 30);
    sprClean(ctx, K_PEB[h % 6], sx + 2, sy + 20, 14, 12);
    fr(ctx, "rgba(45,138,94,0.38)", sx + 6, sy + 21, 5, 5);
  }
  function drawSolarStatue(ctx, sx, sy, r, c, t) {
    const p = osc(t, 2.2, c * 0.8 + r * 0.5);
    drawShadow(ctx, sx + 16, sy + 28, 13, 6, 0.30);
    // Socle calcaire ivoire + bande laiton
    fr(ctx, SOLAR_PAL.ivoryDk, sx + 4, sy + 17, 24, 12);
    fr(ctx, SOLAR_PAL.ivoryHi, sx + 4, sy + 15, 24, 3);
    fr(ctx, SOLAR_PAL.brLt, sx + 5, sy + 18, 22, 2);
    // Automate Solaire (corps ivoire, plastron & épaulières bronze, cœur turquoise)
    const oy = -14;
    fr(ctx, SOLAR_PAL.ivory, sx + 9, sy + 6 + oy, 14, 16);
    fr(ctx, SOLAR_PAL.br, sx + 6, sy + 5 + oy, 5, 8);
    fr(ctx, SOLAR_PAL.br, sx + 21, sy + 5 + oy, 5, 8);
    fr(ctx, SOLAR_PAL.brLt, sx + 10, sy + 6 + oy, 12, 8);
    fr(ctx, SOLAR_PAL.ivoryHi, sx + 11, sy - 3 + oy, 10, 9);
    fr(ctx, SOLAR_PAL.brLt, sx + 10, sy - 5 + oy, 12, 2);
    el(ctx, `rgba(66,198,217,${(0.70 + 0.30 * p).toFixed(2)})`, sx + 16, sy + 10 + oy, 2.8, 2.8);
    fr(ctx, `rgba(255,240,184,${(0.72 + 0.28 * p).toFixed(2)})`, sx + 13, sy + oy, 6, 2);
    drawGlow(ctx, sx + 16, sy + 10 + oy, 16, "66,198,217", 0.14 + 0.08 * p);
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
    fr(ctx, SOLAR_PAL.brDk, sx + 13, sy + 24, 6, 5);
    fr(ctx, SOLAR_PAL.br, sx + 14, sy + 2, 4, 23);
    fr(ctx, SOLAR_PAL.brLt, sx + 14, sy + 2, 1.5, 22);
    fr(ctx, SOLAR_PAL.brDk, sx + 11, sy + 2, 10, 10);
    fr(ctx, `rgba(255,232,148,${(0.84 + 0.16 * p).toFixed(2)})`, sx + 12, sy + 3, 8, 8);
    fr(ctx, "#fffbe6", sx + 14, sy + 5, 4, 4);
    fr(ctx, SOLAR_PAL.brLt, sx + 14, sy - 1, 4, 2);
    drawGlow(ctx, sx + 16, sy + 7, 20 + p * 4, "255,220,128", 0.18 + 0.07 * p);
  }
  function drawSolarTree(ctx, sx, sy, r, c) {
    const h = tileHash(r, c, 509);
    drawShadow(ctx, sx + 16, sy + 27, 15, 6.5, 0.26);
    if (!sprClean(ctx, (h & 1) ? "r7.em_tree_a" : "r7.em_tree_b", sx - 6, sy - 28, 44, 58)) {
      fr(ctx, "#6b4c32", sx + 12, sy + 10, 8, 18);
      el(ctx, SOLAR_PAL.em, sx + 16, sy + 4, 15, 13);
      el(ctx, SOLAR_PAL.emLt, sx + 14, sy, 10, 8);
    }
  }
  function drawSolarBanner(ctx, sx, sy, r, c, t, it) {
    const sw = Math.sin((t || 0) * 2.4 + c * 0.9) * 1.6;
    const isEm = it && it.color === "emerald";
    drawShadow(ctx, sx + 16, sy + 28, 8, 3, 0.24);
    fr(ctx, SOLAR_PAL.brDk, sx + 14, sy - 8, 3, 36);
    fr(ctx, SOLAR_PAL.brLt, sx + 12, sy - 10, 7, 3);
    ctx.fillStyle = isEm ? SOLAR_PAL.em : SOLAR_PAL.terra;
    ctx.beginPath();
    ctx.moveTo(sx + 16, sy - 5); ctx.lineTo(sx + 28 + sw, sy - 2);
    ctx.lineTo(sx + 26 + sw, sy + 10); ctx.lineTo(sx + 16, sy + 14);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = SOLAR_PAL.brLt; ctx.lineWidth = 1.2; ctx.stroke();
    fr(ctx, SOLAR_PAL.brHi, sx + 19 + sw * 0.3, sy + 2, 3, 4);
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
      sprClean(ctx, h % 3 === 0 ? "r7.sol_crate_s0" : (h & 1 ? "r7.sol_crate_w0" : "r7.sol_crate_w1"), sx + 3, sy + 3, 26, 26);
    } else if (kd === "bench") {
      drawShadow(ctx, sx + 16, sy + 25, 15, 5, 0.24);
      sprClean(ctx, "r7.sol_bench_h", sx - 2, sy + 8, 36, 18);
    } else if (kd === "gear_heap") {
      drawShadow(ctx, sx + 16, sy + 26, 13, 5.5, 0.26);
      drawBrassGear(ctx, sx + 12, sy + 21, 9, 0.3, 1, osc(t, 1.5, c));
      drawBrassGear(ctx, sx + 21, sy + 17, 7, -0.4, 1, osc(t, 1.5, r));
    } else if (kd === "tablet_stack") {
      drawShadow(ctx, sx + 16, sy + 26, 13, 5, 0.26);
      fr(ctx, SOLAR_PAL.ivoryDk, sx + 6, sy + 15, 14, 12);
      fr(ctx, SOLAR_PAL.ivoryHi, sx + 6, sy + 13, 14, 3);
      fr(ctx, SOLAR_PAL.ivoryMid, sx + 8, sy + 18, 12, 8);
      fr(ctx, SOLAR_PAL.br, sx + 9, sy + 20, 9, 1);
      fr(ctx, SOLAR_PAL.brLt, sx + 9, sy + 23, 7, 1);
      // Rouleau scellé terre cuite & laiton
      fr(ctx, SOLAR_PAL.ivoryHi, sx + 17, sy + 19, 10, 6);
      fr(ctx, SOLAR_PAL.terra, sx + 20, sy + 19, 3, 6);
      fr(ctx, SOLAR_PAL.brLt, sx + 16, sy + 19, 2, 6);
      fr(ctx, SOLAR_PAL.brLt, sx + 26, sy + 19, 2, 6);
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
      if (!sprClean(ctx, "r7.clk_coil_g", sx + 6, sy - 6, 20, 34)) {
        fr(ctx, SOLAR_PAL.brDk, sx + 10, sy + 20, 12, 7);
        fr(ctx, SOLAR_PAL.br, sx + 12, sy + 2, 8, 19);
        fr(ctx, SOLAR_PAL.brLt, sx + 10, sy + 6, 12, 3);
        fr(ctx, SOLAR_PAL.brLt, sx + 10, sy + 13, 12, 3);
        el(ctx, SOLAR_PAL.watHi, sx + 16, sy + 1, 4, 3);
      }
      drawGlow(ctx, sx + 16, sy + 6, 18 + p * 4, "66,198,217", 0.16 + 0.08 * p);
    } else if (kd === "clock_console") {
      const p = osc(t, 2.2, c * 0.8);
      drawShadow(ctx, sx + 16, sy + 26, 14, 4.5, 0.26);
      if (!sprClean(ctx, "r7.clk_cons_0", sx + 1, sy + 8, 30, 18)) {
        fr(ctx, SOLAR_PAL.ivoryDk, sx + 4, sy + 14, 24, 12);
        fr(ctx, SOLAR_PAL.brLt, sx + 4, sy + 12, 24, 3);
        fr(ctx, SOLAR_PAL.wat, sx + 8, sy + 16, 10, 4);
      }
      fr(ctx, `rgba(168,240,247,${(0.65 + 0.30 * p).toFixed(2)})`, sx + 10, sy + 13, 6, 2);
    } else if (kd === "monolith") {
      drawShadow(ctx, sx + 16, sy + 27, 13, 5, 0.28);
      sprClean(ctx, K_MONO[h & 3], sx + 2, sy - 6, 28, 34);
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
    const x0 = wF ? sx : sx + 6, x1 = eF ? sx + T : sx + T - 6;
    drawShadow(ctx, sx + 16, sy + 26, 15, 3.5, 0.22);
    // Lisse horizontale calcaire ivoire & main courante laiton
    if (wF || eF || (!nF && !sF)) {
      fr(ctx, SOLAR_PAL.ivorySh, x0, sy + 18, x1 - x0, 8);
      fr(ctx, SOLAR_PAL.ivory, x0, sy + 12, x1 - x0, 7);
      fr(ctx, SOLAR_PAL.ivoryHi, x0, sy + 10, x1 - x0, 3);
      fr(ctx, SOLAR_PAL.br, x0, sy + 9, x1 - x0, 2);
      fr(ctx, SOLAR_PAL.brHi, x0, sy + 9, x1 - x0, 1);
      // Balustres espacés
      for (let bx = x0 + 4; bx < x1 - 5; bx += 7) {
        fr(ctx, SOLAR_PAL.ivoryDk, bx, sy + 14, 3, 9);
        fr(ctx, SOLAR_PAL.ivoryHi, bx, sy + 14, 1, 8);
      }
    }
    if (nF || sF) {
      const y0 = nF ? sy : sy + 6, y1 = sF ? sy + T : sy + T - 6;
      fr(ctx, SOLAR_PAL.ivorySh, sx + 12, y0, 8, y1 - y0);
      fr(ctx, SOLAR_PAL.ivoryHi, sx + 13, y0, 6, y1 - y0);
      fr(ctx, SOLAR_PAL.brLt, sx + 15, y0, 2, y1 - y0);
    }
    // Pilastres d'extrémité ou d'angle en ivoire coiffés de bronze
    const endH = (wF ? 1 : 0) + (eF ? 1 : 0), endV = (nF ? 1 : 0) + (sF ? 1 : 0);
    const drawPost = (px) => {
      fr(ctx, SOLAR_PAL.ivorySh, px, sy + 6, 8, 21);
      fr(ctx, SOLAR_PAL.ivory, px + 1, sy + 7, 6, 18);
      fr(ctx, SOLAR_PAL.ivoryHi, px + 1, sy + 7, 2, 17);
      fr(ctx, SOLAR_PAL.brDk, px - 1, sy + 5, 10, 4);
      fr(ctx, SOLAR_PAL.brLt, px, sy + 5, 8, 2);
      fr(ctx, SOLAR_PAL.brHi, px + 2, sy + 5, 4, 1);
    };
    if (!wF && (eF || (!endV && !endH))) drawPost(sx + 2);
    if (!eF && wF) drawPost(sx + T - 10);
    if ((endH && endV) || (endV === 1 && !endH)) drawPost(sx + 12);
    if (!wF && !eF && !nF && !sF) drawPost(sx + 12);
    else if (wF && eF && (c % 4 === 0)) drawPost(sx + 12);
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
    if (h % 21 === 0) sprClean(ctx, K_PEB[(h >>> 3) % 6], sx + 6 + (h % 6), sy + 8 + ((h >>> 4) % 6), 14, 14);
    else if (h % 29 === 0) sprClean(ctx, K_FLW[h % 3], sx + 8 + (h % 8), sy + 10 + ((h >>> 2) % 8), 14, 14);
    else if (h % 37 === 0) {
      fr(ctx, "rgba(45,138,94,0.34)", sx + 9 + (h % 8), sy + 13, 5, 3);
      fr(ctx, "rgba(140,227,168,0.32)", sx + 10 + (h % 8), sy + 11, 3, 2);
    }
  }

  /* === 10. HERBE ÉMERAUDE INTERACTIVE & PASSAGES DORÉS === */
  function drawSolarGrass(ctx, sx, sy, r, c, t, th, ex) {
    const pDx = (ex && ex.pDx) || 0, pDy = (ex && ex.pDy) || 0, dist = Math.hypot(pDx, pDy);
    const push = Math.max(0, 1 - dist / 1.15) * (ex && ex.mov ? 6.5 : 3);
    const h = tileHash(r, c, 647), wind = Math.sin((t || 0) * 2.1 + c * 0.7 + r * 0.5) * 1.9;
    for (let i = 0; i < 5; i++) {
      const bx = sx + 5 + i * 5.5 + ((h + i * 7) % 3), by = sy + 23 + ((i + h) & 1) * 3;
      const sway = wind + (bx >= sx + 16 + pDx * 16 ? 1 : -1) * push;
      ctx.strokeStyle = (i & 1) ? SOLAR_PAL.em : SOLAR_PAL.emLt;
      ctx.lineWidth = i === 2 ? 2.4 : 1.9;
      ctx.beginPath(); ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx + sway * 0.45, by - 5, bx + sway, by - 9 - (i % 3) * 2.5);
      ctx.stroke();
    }
    if (h % 3 === 0) el(ctx, (h & 1) ? "#fff4c2" : "#ffffff", sx + 9 + (h % 14) + wind * 0.4, sy + 15 + ((h >>> 2) % 6), 1.8, 1.8);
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

  /* === 11. ARCHITRAVE SURPLOMBANTE DU GRAND PORTIQUE SOLAIRE === */
  function drawPorticoArch(ctx, s, camX, camY, t, viewW) {
    const pt = s && s.landmarks && s.landmarks.portico;
    if (!pt) return;
    const x0 = pt.x0 * T - camX, x1 = (pt.x1 + 1) * T - camX, pw = x1 - x0;
    const ay = (pt.y0 - 1) * T - camY + 6, ah = 38, cx = (x0 + x1) * 0.5;
    if (x1 < -40 || x0 > (viewW || 448) + 40) return;
    // Ombre portée douce sur l'arche marchable
    fr(ctx, "rgba(72,58,40,0.22)", x0 + 64, ay + ah + 14, pw - 128, 12);
    // Architrave en pierre calcaire ivoire
    fr(ctx, SOLAR_PAL.ivorySh, x0 - 4, ay - 4, pw + 8, ah + 8);
    fr(ctx, SOLAR_PAL.ivory, x0, ay, pw, ah);
    fr(ctx, SOLAR_PAL.ivoryHi, x0, ay, pw, 9);
    fr(ctx, "#fbf6e6", x0 + 2, ay + 1, pw - 4, 3);
    // Frise géométrique terre cuite & laiton
    fr(ctx, SOLAR_PAL.terra, x0 + 4, ay + 12, pw - 8, 9);
    for (let x = x0 + 12; x < x1 - 12; x += 18) {
      fr(ctx, SOLAR_PAL.brLt, x, ay + 14, 10, 5);
      fr(ctx, SOLAR_PAL.terraDk, x + 3, ay + 15, 4, 3);
    }
    fr(ctx, SOLAR_PAL.br, x0 - 2, ay + 24, pw + 4, 4);
    fr(ctx, SOLAR_PAL.brHi, x0, ay + 24, pw, 1);
    fr(ctx, SOLAR_PAL.ivoryDk, x0, ay + 28, pw, 10);
    // Denticules sous la corniche
    for (let x = x0 + 6; x < x1 - 8; x += 10) fr(ctx, SOLAR_PAL.ivoryHi, x, ay + 30, 5, 5);
    // Disque solaire central en bronze & or pulsant
    const p = osc(t, 1.8, 0);
    el(ctx, SOLAR_PAL.ivorySh, cx, ay + 10, 22, 22);
    el(ctx, SOLAR_PAL.brDk, cx, ay + 10, 19, 19);
    el(ctx, SOLAR_PAL.brLt, cx, ay + 10, 15, 15);
    el(ctx, `rgba(255,246,196,${(0.76 + 0.22 * p).toFixed(2)})`, cx, ay + 10, 9 + p * 1.5, 9 + p * 1.5);
    drawGlow(ctx, cx, ay + 10, 48 + p * 8, SOLAR_PAL.sunRgb, 0.22 + 0.08 * p);
    // Guirlandes de lierre émeraude pendantes
    [x0 + 20, x0 + 58, x1 - 76, x1 - 36].forEach((vx, i) => {
      const vh = 14 + (i % 2) * 8;
      fr(ctx, SOLAR_PAL.emDk, vx, ay + ah - 2, 10, vh);
      fr(ctx, SOLAR_PAL.emLt, vx + 2, ay + ah, 6, vh - 4);
      el(ctx, SOLAR_PAL.emHi, vx + 5, ay + ah + vh - 2, 4, 3);
    });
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
      spr(ctx, "r7.em_grass_c", sx, sy, T, T);
      fr(ctx, "rgba(45,138,94,0.34)", sx + 2, sy + 12, 28, 16);
      fr(ctx, "rgba(140,227,168,0.20)", sx + 6, sy + 14, 9, 5);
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
      drawShadow(ctx, sx + 16, sy + 21, 17, 11, 0.24);
      el(ctx, "rgba(230,207,155,0.68)", sx + 16, sy + 20, 15, 9.5);
      ctx.save(); ctx.strokeStyle = "rgba(184,137,61,0.72)"; ctx.lineWidth = 1.6; ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.ellipse(sx + 16, sy + 20, 15, 10, 0, 0, 6.2832); ctx.stroke(); ctx.restore();
      drawGlow(ctx, sx + 16, sy + 18, 28, "255,204,102", 0.18 + 0.06 * osc(t, 4.0, c));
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
    VERSION: "V8.0-v80c",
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
