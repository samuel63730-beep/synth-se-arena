/* BIOME 7 — RUINES OUBLIÉES : Z4 CRYPTES ENGLOUTIES (v82e — Refonte souterraine)
   Architecture ardoise & laiton strictement souterraine (zéro flore/toiture extérieure),
   Chapelle du Reliquaire NO & Chambre de l'Écluse NE encastrées dans la roche,
   citernes turquoise à bords ardoise (cwat_d_*), 2 arches voûtées alignées (T=32),
   Puits des Rouages N (floor_grate_*), sceau hydro-astrolabe, sarcophages-reliquaires,
   braseros chauds, cristaux ambre/violet, stalagmites & sorties solaires Est. */
(() => {
  "use strict";
  const WE = (window._WE = window._WE || {});
  const RH = WE._ruinesRenderHelpers;
  const RS = WE.RUINES_SOLAR;
  if (!RH || !RS) return;

  const T = (window.MapEngine && window.MapEngine.Config && window.MapEngine.Config.TILE_PX) || 32;
  const T_WALL = WE.T_WALL !== undefined ? WE.T_WALL : 2;
  const T_FLOOR = WE.T_FLOOR !== undefined ? WE.T_FLOOR : 0;
  const T_HAZARD = WE.T_HAZARD !== undefined ? WE.T_HAZARD : 4;
  const T_BRIDGE = WE.T_BRIDGE !== undefined ? WE.T_BRIDGE : 5;
  const T_PATH = WE.T_PATH !== undefined ? WE.T_PATH : 1;
  const T_CAMP = WE.T_CAMP !== undefined ? WE.T_CAMP : 6;
  const T_ALTAR = WE.T_ALTAR !== undefined ? WE.T_ALTAR : 7;
  const T_FOUNTAIN = WE.T_FOUNTAIN !== undefined ? WE.T_FOUNTAIN : 8;
  const T_PASSAGE = WE.T_PASSAGE !== undefined ? WE.T_PASSAGE : 9;

  const { spr, sprClean, ready, tileHash, drawGlow, drawShadow, getCell, getLmIndex, osc } = RH;
  const fr = RS.fr || ((ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); });
  const el = RS.el || ((ctx, col, cx, cy, rx, ry) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(Math.round(cx), Math.round(cy), rx, ry, 0, 0, 6.2832); ctx.fill(); });
  const inBox = RS.inBox || ((b, c, r, pad) => Boolean(b && c >= b.x0 - (pad || 0) && c <= b.x1 + (pad || 0) && r >= b.y0 - (pad || 0) && r <= b.y1 + (pad || 0)));
  const isPathTile = t => t === T_PATH || t === T_CAMP || t === T_ALTAR || t === T_BRIDGE || t === T_FOUNTAIN || t === T_PASSAGE;
  const isWall = (s, r, c) => !s || getCell(s, r, c) === T_WALL;
  const isWat = (s, r, c) => { const v = getCell(s, r, c); return v === T_HAZARD || v === T_BRIDGE; };

  // Palette souterraine ardoise, laiton antique, turquoise profond & flamme ambre
  const CP = {
    abyss: "#141a28",
    slSh: "#1c2436",
    slDk: "#2a354d",
    slMid: "#43526e",
    slLt: "#6e7f9c",
    slHi: "#a2b2ca",
    brDk: "#6c4d22",
    br: "#b8893d",
    brLt: "#e2bc6b",
    brHi: "#fff0bf",
    watDeep: "#072f3e",
    wat: "#106f85",
    watLt: "#42c6d9",
    watHi: "#baf6fc",
    sunRgb: "255,222,138",
    fireRgb: "255,196,96",
    cyanRgb: "66,206,226",
    amRgb: "194,132,248"
  };

  const K_CBRZ = Array.from({ length: 8 }, (_, i) => "r7.brazier_c_" + i);
  const K_CRYS = Array.from({ length: 8 }, (_, i) => "r7.crystal_" + i);
  const K_RUB = ["r7.rubble_0", "r7.rubble_1", "r7.rubble_2", "r7.rubble_3", "r7.rubble_4", "r7.rubble_5"];
  const K_PEB = ["r7.pebble_0", "r7.pebble_1", "r7.pebble_2", "r7.pebble_3", "r7.pebble_4", "r7.pebble_5"];
  const watKey = t => "r7.cwat_d_c_" + (Math.floor((t || 0) * 3.0) & 3);

  /* === 1. CACHE TEXTURES ARDOISE (zéro quadrillage, 100% cohérent crypte) === */
  const _tintCache = {};
  function getTintedCanvas(id, key, w, h, mulCol, washCol) {
    if (typeof document === "undefined" || !ready(key)) return null;
    const c = _tintCache[id];
    if (c) return c;
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    if (!spr(o, key, 0, 0, w, h)) return null;
    if (mulCol) {
      const msk = document.createElement("canvas"); msk.width = w; msk.height = h;
      const mo = msk.getContext("2d");
      if (mo) {
        mo.imageSmoothingEnabled = false;
        mo.drawImage(cv, 0, 0);
        o.globalCompositeOperation = "multiply";
        o.fillStyle = mulCol;
        o.fillRect(0, 0, w, h);
        o.globalCompositeOperation = "destination-in";
        o.drawImage(msk, 0, 0);
      }
    }
    if (washCol) {
      o.globalCompositeOperation = "source-atop";
      o.fillStyle = washCol;
      o.fillRect(0, 0, w, h);
    }
    o.globalCompositeOperation = "source-over";
    _tintCache[id] = cv;
    return cv;
  }
  function drawTinted(ctx, id, key, sx, sy, w, h, mulCol, washCol, fallback) {
    const cv = getTintedCanvas(id, key, w, h, mulCol, washCol);
    if (cv) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(cv, Math.round(sx), Math.round(sy), w, h);
      return true;
    }
    if (fallback) fr(ctx, fallback, sx, sy, w, h);
    return false;
  }

  function drawChevron(ctx, sx, sy, dir, t, rgb, ph) {
    const p = osc(t, 3.2, ph || 0), mv = Math.sin((t || 0) * 3.6 + (ph || 0)) * 1.4;
    ctx.save();
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    const trace = () => {
      ctx.beginPath();
      if (dir === "N") { ctx.moveTo(sx + 10, sy + 20 + mv); ctx.lineTo(sx + 16, sy + 13 + mv); ctx.lineTo(sx + 22, sy + 20 + mv); }
      else if (dir === "E") { ctx.moveTo(sx + 12 - mv, sy + 10); ctx.lineTo(sx + 19 - mv, sy + 16); ctx.lineTo(sx + 12 - mv, sy + 22); }
      else { ctx.moveTo(sx + 20 + mv, sy + 10); ctx.lineTo(sx + 13 + mv, sy + 16); ctx.lineTo(sx + 20 + mv, sy + 22); }
    };
    ctx.strokeStyle = "rgba(14,20,34,0.82)"; ctx.lineWidth = 4.6; trace(); ctx.stroke();
    ctx.strokeStyle = `rgba(${rgb || "255,242,196"},${(0.82 + 0.18 * p).toFixed(2)})`; ctx.lineWidth = 2.2; trace(); ctx.stroke();
    ctx.restore();
  }

  /* === 2. SOLS ARDOISE, ALLÉES CÉRÉMONIELLES, ESCALIERS, CITERNES & PONTS === */
  function drawCryptFloor(ctx, sx, sy, r, c, s) {
    const h = tileHash(r, c, 701);
    const wv = Math.sin(r * 0.25 + c * 0.21) + Math.cos(r * 0.19 - c * 0.27);
    drawTinted(ctx, "fl", "r7.sol_warm_c", sx, sy, T, T, "#6d7d99", "rgba(38,52,78,0.22)", CP.slMid);
    // Variations organiques douces de pierre humide (zéro mousse verte d'extérieur)
    const tint = wv > 0.5 ? "rgba(156,178,208,0.10)" : wv < -0.5 ? "rgba(18,26,42,0.18)" : "rgba(24,36,56,0.06)";
    fr(ctx, tint, sx, sy, T, T);
    if (h % 13 === 0) el(ctx, "rgba(18,28,46,0.16)", sx + 10 + (h % 10), sy + 12 + ((h >>> 3) % 8), 6, 3.8);
    if (h % 17 === 0) el(ctx, "rgba(130,180,204,0.08)", sx + 12 + (h % 8), sy + 10 + ((h >>> 2) % 9), 5, 3);
    if (s) {
      const nW = isWall(s, r - 1, c), wW = isWall(s, r, c - 1), eW = isWall(s, r, c + 1);
      const nWat = isWat(s, r - 1, c), sWat = isWat(s, r + 1, c), wWat = isWat(s, r, c - 1), eWat = isWat(s, r, c + 1);
      // Ombres franches projetées par les murs & reflets humides près des citernes
      if (nW) { fr(ctx, "rgba(10,14,26,0.44)", sx, sy, T, 5); fr(ctx, "rgba(10,14,26,0.20)", sx, sy + 5, T, 5); }
      if (wW) { fr(ctx, "rgba(10,14,26,0.28)", sx, sy, 4, T); fr(ctx, "rgba(10,14,26,0.10)", sx + 4, sy, 3, T); }
      if (eW) fr(ctx, "rgba(10,14,26,0.16)", sx + T - 3, sy, 3, T);
      if (nWat) fr(ctx, "rgba(12,68,88,0.24)", sx, sy, T, 3);
      if (sWat) fr(ctx, "rgba(86,188,210,0.16)", sx, sy + T - 2, T, 2);
      if (wWat) fr(ctx, "rgba(12,68,88,0.18)", sx, sy, 2, T);
      if (eWat) fr(ctx, "rgba(12,68,88,0.14)", sx + T - 2, sy, 2, T);
    }
  }

  function drawCryptStairs(ctx, sx, sy, r, c, st) {
    const bw = (st.x1 - st.x0 + 1) * T, bh = (st.y1 - st.y0 + 1) * T;
    const ox = sx - (c - st.x0) * T, oy = sy - (r - st.y0) * T;
    const steps = Math.max(6, (st.y1 - st.y0 + 1) * 3), sh = bh / steps;
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    fr(ctx, CP.slDk, ox, oy, bw, bh);
    for (let i = 0; i < steps; i++) {
      const my = Math.round(oy + i * sh), mh = Math.max(4, Math.ceil(sh));
      fr(ctx, i % 2 === 0 ? "#5c6d88" : "#51617c", ox, my, bw, mh - 3);
      fr(ctx, "#8fa2be", ox, my, bw, 2);
      fr(ctx, "#2c384f", ox, my + mh - 3, bw, 2);
      fr(ctx, "#161e2e", ox, my + mh - 1, bw, 1);
      const off = (i & 1) ? Math.round(bw / 4) : Math.round(bw / 2);
      fr(ctx, "rgba(16,22,36,0.28)", ox + off, my + 1, 1, mh - 2);
      if (i % 2 === 0 && bw >= 64) {
        fr(ctx, "rgba(16,22,36,0.24)", ox + Math.round(bw / 6), my + 1, 1, mh - 2);
        fr(ctx, "rgba(16,22,36,0.24)", ox + Math.round((bw * 5) / 6), my + 1, 1, mh - 2);
      }
    }
    ctx.restore();
    // Limons ardoise & baguette laiton
    if (c === st.x0) { fr(ctx, CP.slSh, sx, sy, 3, T); fr(ctx, CP.slHi, sx + 3, sy, 2, T); fr(ctx, CP.br, sx + 5, sy, 2, T); }
    if (c === st.x1) { fr(ctx, CP.slSh, sx + T - 3, sy, 3, T); fr(ctx, CP.slHi, sx + T - 5, sy, 2, T); fr(ctx, CP.br, sx + T - 7, sy, 2, T); }
    if (r === st.y0) fr(ctx, "rgba(10,16,28,0.34)", sx, sy, T, 4);
    if (r === st.y1) fr(ctx, "rgba(156,184,218,0.24)", sx, sy + T - 2, T, 2);
  }

  function drawCryptPath(ctx, sx, sy, r, c, nb, s) {
    const lm = s && s.landmarks, st = lm && RS.boxAt ? RS.boxAt(lm.stairs, r, c) : null;
    if (st) { drawCryptStairs(ctx, sx, sy, r, c, st); return; }
    const h = tileHash(r, c, 823);
    const isP = (rr, cc) => isPathTile(getCell(s, rr, cc));
    const nP = s ? isP(r - 1, c) : Boolean(nb && isPathTile(nb[0]));
    const sP = s ? isP(r + 1, c) : Boolean(nb && isPathTile(nb[1]));
    const wP = s ? isP(r, c - 1) : Boolean(nb && isPathTile(nb[2]));
    const eP = s ? isP(r, c + 1) : Boolean(nb && isPathTile(nb[3]));
    drawTinted(ctx, "pt", "r7.sol_light_c", sx, sy, T, T, "#aab8ce", "rgba(72,88,116,0.14)", CP.slLt);
    if (h % 9 === 0) fr(ctx, "rgba(24,34,54,0.10)", sx + 3, sy + 15, T - 6, 1);
    if (h % 13 === 0) fr(ctx, "rgba(202,222,246,0.10)", sx + 6, sy + 6, 8, 2);
    // Bordures ardoise foncée & filet laiton antique sur les vrais bords d'allée
    if (RS.rim) RS.rim(ctx, "rgba(28,36,54,0.78)", sx, sy, nP, sP, wP, eP, 2);
    if (!nP) { fr(ctx, "rgba(196,214,238,0.40)", sx + 2, sy + 2, T - 4, 1); fr(ctx, "rgba(194,154,78,0.68)", sx + 2, sy + 3, T - 4, 1); }
    if (!sP) fr(ctx, "rgba(194,154,78,0.52)", sx + 2, sy + T - 3, T - 4, 1);
    if (!wP) { fr(ctx, "rgba(196,214,238,0.36)", sx + 2, sy + 2, 1, T - 4); fr(ctx, "rgba(194,154,78,0.60)", sx + 3, sy + 2, 1, T - 4); }
    if (!eP) fr(ctx, "rgba(194,154,78,0.52)", sx + T - 3, sy + 2, 1, T - 4);
    if (!nP && !wP) fr(ctx, CP.brHi, sx + 2, sy + 2, 3, 3);
    if (!nP && !eP) fr(ctx, CP.brHi, sx + T - 5, sy + 2, 3, 3);
    if (!sP && !wP) fr(ctx, CP.brHi, sx + 2, sy + T - 5, 3, 3);
    if (!sP && !eP) fr(ctx, CP.brHi, sx + T - 5, sy + T - 5, 3, 3);
  }

  function drawCryptShore(ctx, x, y, n, sv, w, e) {
    if (!n) {
      fr(ctx, CP.slSh, x, y, T, 5);
      fr(ctx, CP.slHi, x, y, T, 2);
      fr(ctx, "rgba(184,137,61,0.65)", x, y + 4, T, 1);
      fr(ctx, "rgba(4,28,40,0.48)", x, y + 5, T, 5);
      fr(ctx, "rgba(4,28,40,0.20)", x, y + 10, T, 3);
    }
    if (!sv) {
      fr(ctx, CP.slSh, x, y + T - 3, T, 3);
      fr(ctx, CP.slHi, x, y + T - 2, T, 2);
      fr(ctx, "rgba(184,137,61,0.48)", x, y + T - 4, T, 1);
    }
    if (!w) {
      fr(ctx, CP.slSh, x, y, 4, T);
      fr(ctx, CP.slHi, x, y, 2, T);
      fr(ctx, "rgba(4,28,40,0.34)", x + 4, y, 3, T);
    }
    if (!e) {
      fr(ctx, CP.slSh, x + T - 3, y, 3, T);
      fr(ctx, CP.slHi, x + T - 2, y, 2, T);
    }
  }

  function drawCryptWater(ctx, sx, sy, r, c, t, nb, s) {
    const f = Math.floor((t || 0) * 2.4) & 3;
    const n = s ? isWat(s, r - 1, c) : Boolean(nb && (nb[0] === T_HAZARD || nb[0] === T_BRIDGE));
    const sv = s ? isWat(s, r + 1, c) : Boolean(nb && (nb[1] === T_HAZARD || nb[1] === T_BRIDGE));
    const w = s ? isWat(s, r, c - 1) : Boolean(nb && (nb[2] === T_HAZARD || nb[2] === T_BRIDGE));
    const e = s ? isWat(s, r, c + 1) : Boolean(nb && (nb[3] === T_HAZARD || nb[3] === T_BRIDGE));
    if (!spr(ctx, `r7.cwat_d_c_${f}`, sx, sy, T, T)) fr(ctx, CP.wat, sx, sy, T, T);
    // Glacis turquoise profond de citerne souterraine (zéro nénuphar ni fleur !)
    fr(ctx, "rgba(8,66,86,0.44)", sx, sy, T, T);
    // Engrenages de laiton immergés bien visibles
    const lm = s && s.landmarks, sg = lm && lm.submergedGears;
    if (sg && sg.length && RS.drawBrassGear) {
      for (let i = 0; i < sg.length; i++) {
        const g = sg[i], rPx = (g.r || 1.1) * T;
        if (Math.hypot(c - g.x, r - g.y) * T > rPx + T) continue;
        ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
        RS.drawBrassGear(ctx, sx + (g.x - c) * T + 16, sy + (g.y - r) * T + 16, rPx, (t || 0) * (i & 1 ? -0.30 : 0.26) + i, 0.62, osc(t, 1.8, i));
        ctx.restore();
      }
      fr(ctx, "rgba(18,128,154,0.18)", sx, sy, T, T);
    }
    const h = tileHash(r, c, 613);
    if ((r + c) % 2 === 0) {
      const drift = ((t || 0) * 14 + (h % 18)) % 32, ly = sy + 7 + (h % 15);
      fr(ctx, "rgba(156,238,248,0.22)", sx + drift, ly, Math.min(9, T - drift), 1.5);
      if (h % 4 === 0) fr(ctx, "rgba(255,232,164,0.18)", sx + ((drift + 9) % 28), ly - 2, 4, 1);
    }
    // Ombre sous le tablier des ponts
    if (s && getCell(s, r - 1, c) === T_BRIDGE) {
      fr(ctx, "rgba(4,24,36,0.52)", sx, sy, T, 8);
      fr(ctx, "rgba(12,86,108,0.24)", sx, sy + 8, T, 4);
    }
    drawCryptShore(ctx, sx, sy, n, sv, w, e);
  }

  function drawCryptBridge(ctx, sx, sy, r, c, t, nb, s) {
    drawCryptWater(ctx, sx, sy, r, c, t, nb, s);
    const nB = getCell(s, r - 1, c) === T_BRIDGE, sB = getCell(s, r + 1, c) === T_BRIDGE;
    const wB = getCell(s, r, c - 1) === T_BRIDGE, eB = getCell(s, r, c + 1) === T_BRIDGE;
    const nH = getCell(s, r - 1, c) === T_HAZARD, sH = getCell(s, r + 1, c) === T_HAZARD;
    const wH = getCell(s, r, c - 1) === T_HAZARD, eH = getCell(s, r, c + 1) === T_HAZARD;
    const meta = s && s.landmarks && RS.boxAt ? RS.boxAt(s.landmarks.bridges, r, c) : null;
    const hor = meta && meta.orient ? meta.orient === "h" : (wB || eB) && !(nB || sB);
    drawTinted(ctx, "br", "r7.sol_plaza_c", sx, sy, T, T, "#b0bfd4", "rgba(62,76,102,0.14)", CP.slLt);
    if (hor) fr(ctx, "rgba(22,32,50,0.24)", sx + 15, sy + 5, 1, T - 10);
    else fr(ctx, "rgba(22,32,50,0.24)", sx + 5, sy + 15, T - 10, 1);
    if (sH) fr(ctx, "rgba(4,24,36,0.34)", sx, sy + T - 3, T, 3);
    // Parapets en ardoise taillée & main courante laiton (zéro balustrade beige extérieure)
    const railH = (y) => {
      fr(ctx, CP.slSh, sx, y, T, 6);
      fr(ctx, CP.slMid, sx, y + 1, T, 4);
      fr(ctx, CP.slHi, sx, y + 1, T, 1);
      fr(ctx, CP.brLt, sx + 1, y + 2, T - 2, 1);
      for (let bx = sx + 6; bx < sx + T - 4; bx += 10) fr(ctx, CP.slDk, bx, y + 3, 2, 2);
    };
    const railV = (x) => {
      fr(ctx, CP.slSh, x, sy, 6, T);
      fr(ctx, CP.slMid, x + 1, sy, 4, T);
      fr(ctx, CP.slHi, x + 1, sy, 1, T);
      fr(ctx, CP.brLt, x + 2, sy + 1, 1, T - 2);
      for (let by = sy + 6; by < sy + T - 4; by += 10) fr(ctx, CP.slDk, x + 3, by, 2, 2);
    };
    if (nH) railH(sy); if (sH) railH(sy + T - 6);
    if (wH) railV(sx); if (eH) railV(sx + T - 6);
    // Seuils laiton continus aux extrémités du pont (zéro tiret)
    if (hor) {
      const yA = nH ? 6 : 0, yB = sH ? T - 6 : T;
      if (!wB) fr(ctx, "rgba(226,188,107,0.42)", sx, sy + yA, 2, yB - yA);
      if (!eB) fr(ctx, "rgba(226,188,107,0.42)", sx + T - 2, sy + yA, 2, yB - yA);
    } else {
      const xA = wH ? 6 : 0, xB = eH ? T - 6 : T;
      if (!nB) fr(ctx, "rgba(226,188,107,0.42)", sx + xA, sy, xB - xA, 2);
      if (!sB) fr(ctx, "rgba(226,188,107,0.42)", sx + xA, sy + T - 2, xB - xA, 2);
    }
    const post = (x, y) => {
      fr(ctx, CP.slSh, x - 1, y - 1, 8, 8);
      fr(ctx, CP.slHi, x, y, 6, 6);
      fr(ctx, CP.brLt, x + 1, y + 1, 4, 4);
      fr(ctx, CP.brHi, x + 1, y + 1, 2, 2);
    };
    if (hor) {
      if (!wB && nH) post(sx, sy); if (!wB && sH) post(sx, sy + T - 6);
      if (!eB && nH) post(sx + T - 6, sy); if (!eB && sH) post(sx + T - 6, sy + T - 6);
    } else if (nB || sB) {
      if (!nB && wH) post(sx, sy); if (!nB && eH) post(sx + T - 6, sy);
      if (!sB && wH) post(sx, sy + T - 6); if (!sB && eH) post(sx + T - 6, sy + T - 6);
    }
  }

  /* === 3. DÉVERSOIRS TURQUOISE & PUITS DES ROUAGES === */
  function drawCryptSpoutsInTile(ctx, sx, sy, r, c, t, spouts) {
    if (!spouts || !spouts.length) return;
    for (let i = 0; i < spouts.length; i++) {
      const sp = spouts[i];
      if (sp.x !== c || sp.y !== r) continue;
      const p = osc(t, 3.6, i * 1.1), flow = ((t || 0) * 34 + i * 7) % 16;
      // Bouche de déversoir ardoise (cgrate_s_1 + crest_s_1)
      ctx.save(); ctx.beginPath(); ctx.rect(sx + 3, sy, 26, 12); ctx.clip();
      if (!sprClean(ctx, "r7.cgrate_s_1", sx + 1, sy - 4, 30, 18)) {
        fr(ctx, CP.slDk, sx + 5, sy, 22, 10);
        fr(ctx, CP.br, sx + 7, sy, 18, 6);
      }
      sprClean(ctx, "r7.crest_s_1", sx + 10, sy - 1, 12, 10);
      ctx.restore();
      const wk = watKey(t);
      ctx.save(); ctx.beginPath(); ctx.rect(sx + 10, sy + 5, 12, 19); ctx.clip();
      if (!spr(ctx, wk, sx, sy + 5 + flow - 16, T, T)) fr(ctx, CP.wat, sx + 10, sy + 5, 12, 19);
      spr(ctx, wk, sx, sy + 5 + flow, T, T);
      fr(ctx, "rgba(154,240,250,0.52)", sx + 12, sy + 5, 8, 19);
      fr(ctx, "rgba(255,255,255,0.88)", sx + 14, sy + 5 + flow * 0.80, 4, 6);
      ctx.restore();
      el(ctx, `rgba(218,252,255,${(0.68 + 0.24 * p).toFixed(2)})`, sx + 16, sy + 24, 9 + p * 2, 4 + p);
      el(ctx, "#ffffff", sx + 16, sy + 23, 4.5, 2.2);
      ctx.strokeStyle = `rgba(148,238,248,${(0.36 + 0.22 * p).toFixed(2)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(sx + 16, sy + 24, 12 + p * 3.2, 5.4 + p * 1.2, 0, 0, 6.2832); ctx.stroke();
    }
  }

  function drawGearShaftGrate(ctx, sx, sy, c, t) {
    const p = osc(t, 2.2, c * 0.5), dir = c === 16 ? 1 : -1;
    // Fosse mécanique symétrique (remplace clk_grid asymétrique par floor_grate_0)
    fr(ctx, CP.slSh, sx + 1, sy + 1, T - 2, T - 2);
    fr(ctx, CP.brDk, sx + 2, sy + 2, T - 4, T - 4);
    ctx.save(); ctx.beginPath(); ctx.rect(sx + 4, sy + 4, T - 8, T - 8); ctx.clip();
    fr(ctx, "rgba(6,24,36,0.95)", sx + 4, sy + 4, T - 8, T - 8);
    if (RS.drawBrassGear) RS.drawBrassGear(ctx, sx + 16, sy + 16, 11.5, (t || 0) * 0.55 * dir, 0.94, p);
    ctx.globalAlpha = 0.80;
    sprClean(ctx, "r7.floor_grate_0", sx + 3, sy + 3, T - 6, T - 6);
    ctx.globalAlpha = 1;
    ctx.restore();
    ctx.strokeStyle = CP.brLt; ctx.lineWidth = 1.5;
    ctx.strokeRect(Math.round(sx + 3) + 0.5, Math.round(sy + 3) + 0.5, T - 7, T - 7);
    fr(ctx, CP.brHi, sx + 3, sy + 3, 2, 2);
    fr(ctx, CP.brHi, sx + T - 5, sy + 3, 2, 2);
    fr(ctx, CP.brHi, sx + 3, sy + T - 5, 2, 2);
    fr(ctx, CP.brHi, sx + T - 5, sy + T - 5, 2, 2);
  }

  function drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc) {
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    if (tile === T_WALL && s && RS.solarBorderExit && RS.solarBorderExit(s, r, c)) {
      drawCryptFloor(ctx, sx, sy, r, c, s);
      drawCryptPath(ctx, sx, sy, r, c, null, s);
      return true;
    }
    if (tile === T_FLOOR && r === 2 && (c === 16 || c === 20)) {
      drawCryptFloor(ctx, sx, sy, r, c, s);
      drawGearShaftGrate(ctx, sx, sy, c, t);
      return true;
    }
    if (tile === T_HAZARD) {
      drawCryptWater(ctx, sx, sy, r, c, t, nb, s);
      if (lm && lm.cryptSpouts) drawCryptSpoutsInTile(ctx, sx, sy, r, c, t, lm.cryptSpouts);
      return true;
    }
    if (tile === T_BRIDGE) {
      drawCryptBridge(ctx, sx, sy, r, c, t, nb, s);
      return true;
    }
    drawCryptFloor(ctx, sx, sy, r, c, s);
    if (isPathTile(tile)) drawCryptPath(ctx, sx, sy, r, c, nb, s);
    return true;
  }

  /* === 4. SCEAU HYDRO-ASTROLABE DE LA ROTONDE (18,18) — ARDOISE & TURQUOISE === */
  function drawRotundaSealInTile(ctx, sx, sy, r, c, t, rs) {
    const rPx = (rs.r || 3.4) * T;
    if (Math.hypot(c - rs.x, r - rs.y) * T > rPx + T) return;
    const cx = sx + (rs.x - c) * T + 16, cy = sy + (rs.y - r) * T + 16;
    const p = osc(t, 2.0, 0.4), rf = Math.floor((t || 0) * 3.2) & 3;
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    // Disque principal en dalle sculptée sol_dais_lg teintée ardoise-marbre
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rPx, 0, 6.2832); ctx.clip();
    if (!drawTinted(ctx, "daisL", "r7.sol_dais_lg", cx - rPx, cy - rPx, rPx * 2, rPx * 2, "#8f9eb8", "rgba(42,56,82,0.22)", CP.slMid)) {
      el(ctx, CP.slLt, cx, cy, rPx, rPx);
    }
    ctx.restore();
    // Double anneau bronze & laiton
    ctx.strokeStyle = CP.brDk; ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 4, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = CP.brLt; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 4, 0, 6.2832); ctx.stroke();
    // Rigole circulaire turquoise animée
    ctx.strokeStyle = CP.watDeep; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.72, 0, 6.2832); ctx.stroke();
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.72 + 2.8, 0, 6.2832);
    ctx.arc(cx, cy, rPx * 0.72 - 2.8, 0, 6.2832, true);
    ctx.clip();
    const wk = watKey(t), off = ((t || 0) * 14) % T;
    spr(ctx, wk, sx, sy + off - T, T, T);
    spr(ctx, wk, sx, sy + off, T, T);
    fr(ctx, "rgba(18,136,162,0.22)", sx, sy, T, T);
    ctx.restore();
    ctx.strokeStyle = `rgba(66,206,226,${(0.48 + 0.24 * p).toFixed(2)})`; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.72, 0, 6.2832); ctx.stroke();
    // 4 blasons ardoise cardinaux sertis dans des cadres bronze/ardoise & 4 cabochons turquoise
    const card = [[0, -1, "r7.crest_s_0"], [1, 0, "r7.crest_s_1"], [0, 1, "r7.crest_s_2"], [-1, 0, "r7.crest_s_3"]];
    for (let i = 0; i < 4; i++) {
      const bx = cx + card[i][0] * rPx * 0.72, by = cy + card[i][1] * rPx * 0.72;
      fr(ctx, CP.slSh, bx - 12, by - 12, 24, 24);
      fr(ctx, CP.brDk, bx - 11, by - 11, 22, 22);
      sprClean(ctx, card[i][2], bx - 10, by - 10, 20, 20);
    }
    const diag = [[1, -1], [1, 1], [-1, 1], [-1, -1]];
    for (let i = 0; i < 4; i++) {
      const dx = cx + diag[i][0] * rPx * 0.66 * 0.707, dy = cy + diag[i][1] * rPx * 0.66 * 0.707;
      el(ctx, CP.brDk, dx, dy, 6.2, 6.2);
      el(ctx, CP.brLt, dx, dy, 4.6, 4.6);
      el(ctx, CP.watLt, dx, dy, 2.8, 2.8);
      el(ctx, CP.watHi, dx - 0.8, dy - 0.8, 1.2, 1.2);
    }
    // Bague dentée tournante lente en laiton
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-(t || 0) * 0.22);
    ctx.strokeStyle = CP.brLt; ctx.lineWidth = 2.0;
    ctx.setLineDash([7, 5]);
    ctx.beginPath(); ctx.arc(0, 0, rPx * 0.48, 0, 6.2832); ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 6.2832;
      el(ctx, CP.brDk, Math.cos(a) * rPx * 0.48, Math.sin(a) * rPx * 0.48, 3.6, 3.6);
      el(ctx, CP.brHi, Math.cos(a) * rPx * 0.48, Math.sin(a) * rPx * 0.48, 1.9, 1.9);
    }
    ctx.restore();
    // Cœur d'ardoise sculptée & rune animée lumineuse sertie
    const cr = rPx * 0.30;
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, cr, 0, 6.2832); ctx.clip();
    if (!drawTinted(ctx, "daisS", "r7.sol_dais_sm", cx - cr, cy - cr, cr * 2, cr * 2, "#9aa9c4", "rgba(42,56,82,0.18)", CP.slLt)) {
      el(ctx, CP.slLt, cx, cy, cr, cr);
    }
    ctx.restore();
    ctx.strokeStyle = CP.brLt; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, cr, 0, 6.2832); ctx.stroke();
    el(ctx, CP.slSh, cx, cy, 14, 14);
    el(ctx, CP.brDk, cx, cy, 12.5, 12.5);
    if (!sprClean(ctx, "r7.rune_glow_" + rf, cx - 11, cy - 11, 22, 22)) el(ctx, CP.watLt, cx, cy, 8, 8);
    drawGlow(ctx, cx, cy, rPx * 0.50, CP.cyanRgb, 0.14 + 0.06 * p);
    drawGlow(ctx, cx, cy, rPx * 0.28, CP.sunRgb, 0.12 + 0.05 * p);
    ctx.restore();
  }

  /* === 5. DÉCORS SOUTERRAINS (sarcophages, piliers, statues, lumières, balustrades, cristaux) === */
  function drawSarcophagus(ctx, sx, sy, r, c, t, it) {
    const p = osc(t, 2.0, c * 0.8 + r * 0.5);
    if (it && it.orient === "h") {
      drawShadow(ctx, sx + 16, sy + 26, 15, 5, 0.38);
      fr(ctx, CP.slSh, sx + 2, sy + 12, 28, 14);
      fr(ctx, CP.slDk, sx + 3, sy + 10, 26, 14);
      fr(ctx, CP.slMid, sx + 4, sy + 9, 24, 9);
      fr(ctx, CP.slHi, sx + 5, sy + 9, 22, 2);
      fr(ctx, CP.brLt, sx + 7, sy + 10, 2, 13);
      fr(ctx, CP.brLt, sx + 23, sy + 10, 2, 13);
      sprClean(ctx, "r7.crest_s_0", sx + 11, sy + 9, 10, 10);
      el(ctx, `rgba(66,206,226,${(0.76 + 0.22 * p).toFixed(2)})`, sx + 16, sy + 14, 2.2, 1.8);
      el(ctx, CP.watHi, sx + 15.4, sy + 13.4, 1.0, 0.8);
    } else {
      drawShadow(ctx, sx + 16, sy + 27, 11, 5.5, 0.38);
      fr(ctx, CP.slSh, sx + 7, sy + 5, 18, 24);
      fr(ctx, CP.slDk, sx + 8, sy + 3, 16, 24);
      fr(ctx, CP.slMid, sx + 9, sy + 2, 14, 20);
      fr(ctx, CP.slHi, sx + 10, sy + 2, 12, 2);
      fr(ctx, CP.brLt, sx + 8, sy + 7, 16, 2);
      fr(ctx, CP.brLt, sx + 8, sy + 20, 16, 2);
      sprClean(ctx, "r7.crest_s_1", sx + 10, sy + 9, 12, 11);
      el(ctx, `rgba(66,206,226,${(0.76 + 0.22 * p).toFixed(2)})`, sx + 16, sy + 14.5, 2.1, 2.5);
      el(ctx, CP.watHi, sx + 15.5, sy + 13.8, 0.9, 1.1);
    }
  }

  function drawCryptPillar(ctx, sx, sy, r, c) {
    const h = tileHash(r, c, 419);
    const k = (h % 3 === 0) ? "r7.pil_s_md" : (h % 2 === 0 ? "r7.pil_b_md" : "r7.pil_s_3");
    const dw = 22, dh = 42, dx = sx + 5, dy = sy + 28 - dh;
    drawShadow(ctx, sx + 16, sy + 28, 12, 5.5, 0.40);
    fr(ctx, CP.slSh, dx - 1, sy + 22, dw + 2, 6);
    fr(ctx, CP.slHi, dx, sy + 21, dw, 2);
    if (!sprClean(ctx, k, dx, dy, dw, dh)) {
      fr(ctx, CP.slDk, dx + 2, dy + 4, dw - 4, dh - 6);
      fr(ctx, CP.slHi, dx, dy, dw, 5);
    }
    fr(ctx, CP.brLt, dx, dy + 4, dw, 2);
    fr(ctx, CP.br, dx - 1, sy + 22, dw + 2, 1);
  }

  function drawCryptBrokenCol(ctx, sx, sy, r, c) {
    const h = tileHash(r, c, 331);
    drawShadow(ctx, sx + 16, sy + 26, 13, 5.5, 0.36);
    sprClean(ctx, "r7.pil_s_sq", sx + 6, sy + 2, 20, 26);
    drawTinted(ctx, "peb" + (h % 3), K_PEB[h % 3], sx + 2, sy + 18, 13, 12, "#8c9cb6");
    drawTinted(ctx, "peb" + ((h + 2) % 3), K_PEB[(h + 2) % 3], sx + 19, sy + 20, 11, 10, "#8c9cb6");
  }

  function drawCryptStatue(ctx, sx, sy, r, c, t) {
    const p = osc(t, 2.2, c * 0.8 + r * 0.5);
    const key = ((r + c) & 1) ? "r7.sol_mono_1" : "r7.sol_mono_2";
    drawShadow(ctx, sx + 16, sy + 28, 12, 5.5, 0.38);
    fr(ctx, CP.slSh, sx + 5, sy + 23, 22, 6);
    fr(ctx, CP.brLt, sx + 6, sy + 22, 20, 2);
    if (!drawTinted(ctx, "mono" + ((r + c) & 1), key, sx - 1, sy - 8, 34, 34, "#9cb0ce", "rgba(44,62,92,0.18)")) {
      fr(ctx, CP.slDk, sx + 8, sy + 8, 16, 16);
      fr(ctx, CP.brLt, sx + 10, sy - 2, 12, 12);
    }
    el(ctx, `rgba(128,236,248,${(0.72 + 0.26 * p).toFixed(2)})`, sx + 16, sy + 5, 2.4, 2.4);
    drawGlow(ctx, sx + 16, sy + 5, 18 + p * 3, CP.cyanRgb, 0.22 + 0.08 * p);
  }

  function drawCryptBrazier(ctx, sx, sy, r, c, t) {
    const f = (Math.floor((t || 0) * 8) + r * 3 + c) & 7, p = osc(t, 5.0, r * 0.9 + c * 0.7);
    drawShadow(ctx, sx + 16, sy + 27, 9.5, 4.2, 0.40);
    el(ctx, CP.slSh, sx + 16, sy + 25, 8.5, 3.6);
    el(ctx, CP.slDk, sx + 16, sy + 24, 7.2, 2.8);
    if (!sprClean(ctx, K_CBRZ[f], sx + 4, sy - 6, 24, 32)) {
      fr(ctx, CP.brDk, sx + 9, sy + 15, 14, 8);
      fr(ctx, CP.brLt, sx + 7, sy + 12, 18, 4);
    }
    drawGlow(ctx, sx + 16, sy + 8, 30 + p * 6, CP.fireRgb, 0.24 + 0.08 * p);
  }

  function drawCryptLantern(ctx, sx, sy, r, c, t) {
    const p = osc(t, 3.0, r + c * 0.7);
    drawShadow(ctx, sx + 16, sy + 28, 7.5, 3.2, 0.36);
    // Lampadaire forgé en fer sombre & laiton (style crypte)
    fr(ctx, CP.slSh, sx + 11, sy + 24, 10, 4);
    fr(ctx, CP.slDk, sx + 13, sy + 22, 6, 3);
    fr(ctx, "#2b3242", sx + 14, sy + 6, 4, 17);
    fr(ctx, CP.br, sx + 14, sy + 14, 4, 2);
    fr(ctx, CP.brDk, sx + 10, sy + 0, 12, 9);
    fr(ctx, `rgba(255,216,120,${(0.86 + 0.14 * p).toFixed(2)})`, sx + 12, sy + 2, 8, 6);
    fr(ctx, "rgba(255,250,224,0.90)", sx + 14, sy + 3, 4, 3);
    fr(ctx, CP.brLt, sx + 11, sy - 1, 10, 2);
    drawGlow(ctx, sx + 16, sy + 5, 26 + p * 4, CP.fireRgb, 0.22 + 0.08 * p);
  }

  function drawCryptBanner(ctx, sx, sy, r, c, t, it) {
    const sw = Math.round(Math.sin((t || 0) * 2.2 + c * 0.9) * 0.9);
    const isTeal = it && it.color === "emerald";
    drawShadow(ctx, sx + 16, sy + 28, 8, 3, 0.36);
    fr(ctx, CP.slSh, sx + 12, sy + 25, 8, 4);
    fr(ctx, CP.brDk, sx + 15, sy - 10, 2, 36);
    fr(ctx, CP.brLt, sx + 13, sy - 11, 6, 2);
    if (!isTeal && sprClean(ctx, "r7.rc_sbanner_r_0", sx + 6 + sw, sy - 7, 20, 32)) return;
    // Fanion royal bleu-sarcelle & or (en harmonie avec les citernes souterraines)
    const x = sx + 10 + sw, y = sy - 6;
    fr(ctx, CP.brDk, x - 1, y - 1, 14, 21);
    fr(ctx, CP.brLt, x, y, 12, 19);
    fr(ctx, isTeal ? "#125c73" : "#7c1f2e", x + 1, y + 1, 10, 16);
    fr(ctx, isTeal ? "#2ba2ba" : "#b83044", x + 2, y + 2, 8, 12);
    fr(ctx, CP.brHi, x + 5, y + 5, 2, 5);
    fr(ctx, CP.brHi, x + 4, y + 6, 4, 2);
    fr(ctx, CP.brDk, x + 3, y + 18, 6, 2);
    void r;
  }

  function drawCryptFence(ctx, sx, sy, r, c, idx) {
    const fs = idx && idx.fenceSet;
    const wF = Boolean(fs && fs[(c - 1) + "," + r]), eF = Boolean(fs && fs[(c + 1) + "," + r]);
    drawShadow(ctx, sx + 16, sy + 25, 15, 3.5, 0.32);
    const x0 = wF ? sx : sx + 3, x1 = eF ? sx + T : sx + T - 3, rw = x1 - x0;
    // Balustrade basse ardoise & laiton nette
    fr(ctx, CP.slSh, x0, sy + 18, rw, 8);
    fr(ctx, CP.slMid, x0, sy + 12, rw, 7);
    fr(ctx, CP.slHi, x0, sy + 11, rw, 2);
    fr(ctx, CP.brLt, x0 + 1, sy + 13, rw - 2, 1);
    for (let bx = x0 + 5; bx < x1 - 4; bx += 8) fr(ctx, CP.slDk, bx, sy + 16, 3, 7);
    if (!wF) { fr(ctx, CP.slSh, x0 - 1, sy + 9, 6, 17); fr(ctx, CP.brLt, x0, sy + 9, 4, 3); }
    if (!eF) { fr(ctx, CP.slSh, x1 - 5, sy + 9, 6, 17); fr(ctx, CP.brLt, x1 - 4, sy + 9, 4, 3); }
  }

  function drawCryptSign(ctx, sx, sy) {
    drawShadow(ctx, sx + 16, sy + 27, 9, 3.5, 0.34);
    fr(ctx, CP.slSh, sx + 13, sy + 16, 6, 11);
    fr(ctx, CP.slDk, sx + 6, sy + 6, 20, 13);
    fr(ctx, CP.slMid, sx + 7, sy + 7, 18, 10);
    fr(ctx, CP.brLt, sx + 6, sy + 6, 20, 1);
    fr(ctx, CP.br, sx + 6, sy + 18, 20, 1);
    fr(ctx, CP.watHi, sx + 10, sy + 10, 12, 1);
    fr(ctx, CP.slHi, sx + 10, sy + 13, 9, 1);
  }

  function drawCryptProp(ctx, sx, sy, r, c, t, it) {
    const kd = (it && it.kind) || "rubble", h = tileHash(r, c, 877);
    if (kd === "crate_ruin" || kd === "crate") {
      drawShadow(ctx, sx + 16, sy + 27, 11, 4.5, 0.34);
      sprClean(ctx, (h & 1) ? "r7.crate_m_0" : "r7.crate_o_0", sx + 4, sy + 5, 24, 24);
    } else if (kd === "bench") {
      // Banc de pierre ardoise taillée (plus cohérent qu'un banc de jardin bois)
      drawShadow(ctx, sx + 16, sy + 25, 15, 5, 0.34);
      fr(ctx, CP.slSh, sx + 4, sy + 17, 5, 8);
      fr(ctx, CP.slSh, sx + 23, sy + 17, 5, 8);
      fr(ctx, CP.slDk, sx + 2, sy + 12, 28, 7);
      fr(ctx, CP.slMid, sx + 3, sy + 11, 26, 4);
      fr(ctx, CP.slHi, sx + 3, sy + 11, 26, 1);
      fr(ctx, CP.br, sx + 4, sy + 16, 24, 1);
    } else if (kd === "gear_heap") {
      drawShadow(ctx, sx + 16, sy + 26, 14, 5.5, 0.36);
      fr(ctx, CP.slSh, sx + 5, sy + 21, 22, 6);
      fr(ctx, CP.slMid, sx + 6, sy + 20, 20, 5);
      if (RS.drawBrassGear) {
        RS.drawBrassGear(ctx, sx + 12, sy + 18, 9.5, 0.25, 1, osc(t, 1.5, c));
        RS.drawBrassGear(ctx, sx + 22, sy + 13, 7.5, -0.45, 1, osc(t, 1.5, r));
      }
      el(ctx, CP.brHi, sx + 12, sy + 18, 2.2, 2.2);
    } else if (kd === "tablet_stack") {
      drawShadow(ctx, sx + 16, sy + 26, 13, 5, 0.34);
      if (!sprClean(ctx, "r7.desk_m", sx + 1, sy + 4, 30, 26)) fr(ctx, CP.slDk, sx + 5, sy + 14, 22, 12);
      sprClean(ctx, "r7.int_scroll_a", sx + 3, sy + 8, 14, 14);
      sprClean(ctx, "r7.int_scroll_b", sx + 15, sy + 10, 14, 14);
    } else if (kd === "clock_coil") {
      const p = osc(t, 2.6, r * 0.7 + c * 0.9);
      drawShadow(ctx, sx + 16, sy + 27, 10, 4.5, 0.34);
      sprClean(ctx, "r7.rd_orb_b", sx + 6, sy - 6, 20, 34);
      drawGlow(ctx, sx + 16, sy + 6, 20 + p * 4, CP.cyanRgb, 0.20 + 0.08 * p);
    } else if (kd === "clock_console") {
      const p = osc(t, 2.2, c * 0.8);
      drawShadow(ctx, sx + 16, sy + 27, 12, 4.8, 0.36);
      drawTinted(ctx, "cons", "r7.sol_mono_3", sx + 1, sy - 6, 30, 32, "#a2b4d0");
      drawGlow(ctx, sx + 16, sy + 4, 20 + p * 4, CP.cyanRgb, 0.22 + 0.08 * p);
    } else if (kd === "monolith") {
      const p = osc(t, 2.0, c);
      drawShadow(ctx, sx + 16, sy + 27, 13, 5, 0.36);
      drawTinted(ctx, "monoP" + (h & 3), "r7.sol_mono_" + (h & 3), sx + 1, sy - 4, 30, 32, "#9cb0ce");
      drawGlow(ctx, sx + 16, sy + 6, 16 + p * 3, CP.amRgb, 0.16 + 0.06 * p);
    } else {
      drawShadow(ctx, sx + 16, sy + 25, 12, 4.5, 0.30);
      drawTinted(ctx, "rub" + (h % 6), K_RUB[h % 6], sx + 2, sy + 6, 28, 24, "#8c9cb6");
    }
  }

  function drawCryptScatter(ctx, sx, sy, r, c, t, s, idx) {
    if (idx && idx.keepOut[c + "," + r]) return;
    const h = tileHash(r, c, 919);
    // Cristaux ambre/violet & stalagmites uniquement contre les parois rocheuses (jamais alignés en file)
    const adjW = s && (isWall(s, r - 1, c) || isWall(s, r, c - 1) || isWall(s, r, c + 1));
    if (adjW && ((r + c) & 1) === 0 && (h + r * 5 + c * 3) % 9 === 0) {
      const cf = (Math.floor((t || 0) * 3.0) + h) & 7, sh = (h % 3) * 2;
      drawShadow(ctx, sx + 16, sy + 26, 8.5, 3.5, 0.34);
      sprClean(ctx, K_CRYS[cf], sx + 8, sy + sh - 2, 16, 28 - sh);
      drawGlow(ctx, sx + 16, sy + 13, 18, (h & 1) ? CP.fireRgb : CP.amRgb, 0.16 + 0.06 * osc(t, 2.6, h));
      return;
    }
    if (adjW && ((r + c) & 1) === 1 && (h + r * 3 + c * 7) % 11 === 0) {
      drawShadow(ctx, sx + 16, sy + 26, 8.5, 3.4, 0.34);
      sprClean(ctx, (h & 1) ? "r7.stala_0" : "r7.stala_1", sx + 8, sy - 1, 16, 29);
      return;
    }
    if (h % 19 === 0) drawTinted(ctx, "peb" + (h % 6), K_PEB[h % 6], sx + 8 + (h % 6), sy + 9 + ((h >>> 4) % 6), 13, 13, "#8a9ab6");
    else if (h % 37 === 0) drawTinted(ctx, "rub1", K_RUB[1], sx + 7, sy + 8, 18, 16, "#8898b4");
  }

  function drawGroundDecal(ctx, sx, sy, r, c, tile, rc) {
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks, idx = getLmIndex(s);
    if (lm && lm.rotundaSeal && isPathTile(tile)) drawRotundaSealInTile(ctx, sx, sy, r, c, t, lm.rotundaSeal);
    if (tile === T_CAMP) {
      drawShadow(ctx, sx + 16, sy + 21, 15, 9, 0.32);
      el(ctx, "rgba(110,126,154,0.44)", sx + 16, sy + 20, 14, 9);
      drawGlow(ctx, sx + 16, sy + 18, 28, CP.fireRgb, 0.22 + 0.06 * osc(t, 4.0, c));
    }
    if (lm && lm.sarcophagi) {
      for (let i = 0; i < lm.sarcophagi.length; i++) {
        const sa = lm.sarcophagi[i];
        if (sa && sa.x === c && sa.y === r) { drawSarcophagus(ctx, sx, sy, r, c, t, sa); return true; }
      }
    }
    const list = idx && idx.byKey[c + "," + r];
    if (list) {
      for (let i = 0; i < list.length; i++) {
        const tp = list[i].type, it = list[i].item;
        if (tp === "pillars") drawCryptPillar(ctx, sx, sy, r, c);
        else if (tp === "brokenColumns") drawCryptBrokenCol(ctx, sx, sy, r, c);
        else if (tp === "statues") drawCryptStatue(ctx, sx, sy, r, c, t);
        else if (tp === "braziers") drawCryptBrazier(ctx, sx, sy, r, c, t);
        else if (tp === "lanterns") drawCryptLantern(ctx, sx, sy, r, c, t);
        else if (tp === "banners") drawCryptBanner(ctx, sx, sy, r, c, t, it);
        else if (tp === "fences") drawCryptFence(ctx, sx, sy, r, c, idx);
        else if (tp === "signs") drawCryptSign(ctx, sx, sy);
        else if (tp === "props") drawCryptProp(ctx, sx, sy, r, c, t, it);
      }
    } else if (tile === T_FLOOR) {
      drawCryptScatter(ctx, sx, sy, r, c, t, s, idx);
    }
    // Toujours retourner true pour bloquer toute fleur/herbe de biome_ruines_solar.js
    return true;
  }

  /* === 6. CHAPELLE DU RELIQUAIRE NO & CHAMBRE DE L'ÉCLUSE NE (voûtes ardoise intégrées) === */
  function fillCliffBackdrop(o, w, h) {
    for (let ty = 0; ty < h; ty += T) {
      for (let tx = 0; tx < w; tx += T) {
        const ki = ((tx / T | 0) + (ty / T | 0)) % 3;
        spr(o, "r7.s_wall_b" + ki, tx, ty, T, T);
      }
    }
    fr(o, "rgba(12,18,32,0.34)", 0, 0, w, h);
  }

  let _reliquaryCache = null;
  function getReliquaryChapelCanvas(b) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const rdy = (ready("r7.s_wall_f0") && ready("r7.s_pil_pair2") && ready("r7.cdoor_s_c") && ready("r7.s_bwin_0") && ready("r7.crest_s_0") && ready("r7.s_ramp_t")) ? 1 : 0;
    const sig = `rc_v2_${b.x0},${b.y0},${b.x1},${b.y1},${w},${h},${rdy}`;
    if (_reliquaryCache && _reliquaryCache.sig === sig) return _reliquaryCache.canvas;
    if (!rdy) return null;

    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5), fTop = 44;

    fillCliffBackdrop(o, w, h);
    // Fronton / voûte de crypte en gradins d'ardoise taillée
    fr(o, CP.slSh, 8, fTop - 16, w - 16, h - fTop + 16);
    fr(o, CP.slSh, 34, fTop - 31, w - 68, 19);
    fr(o, CP.slDk, 36, fTop - 29, w - 72, 16);
    fr(o, CP.slMid, 42, fTop - 27, w - 84, 12);
    fr(o, CP.brLt, 38, fTop - 30, w - 76, 2);
    for (let tx = 10; tx < w - 10; tx += T) {
      const tw = Math.min(T, w - 10 - tx);
      o.save(); o.beginPath(); o.rect(tx, fTop - 14, tw, 15); o.clip();
      spr(o, "r7.s_ramp_t", tx, fTop - 16, T, 22);
      o.restore();
    }
    fr(o, CP.brLt, 10, fTop, w - 20, 1);
    for (let ty = fTop + 1; ty < h; ty += T) {
      for (let tx = 10; tx < w - 10; tx += T) {
        const ki = ((tx / T | 0) + (ty / T | 0)) % 3, tw = Math.min(T, w - 10 - tx);
        o.save(); o.beginPath(); o.rect(tx, ty, tw, T); o.clip();
        spr(o, "r7.s_wall_f" + ki, tx, ty, T, T);
        o.restore();
      }
    }
    // Doubles pilastres d'ardoise sur les ailes externes
    sprClean(o, "r7.s_pil_pair2", 10, fTop + 2, 32, h - fTop - 4);
    sprClean(o, "r7.s_pil_pair2", w - 42, fTop + 2, 32, h - fTop - 4);
    // Deux lancettes à barreaux placées proprement au-dessus/entre les pilastres et le portail (zéro chevauchement bannière)
    fr(o, CP.slSh, 42, fTop + 10, 16, 24);
    fr(o, "rgba(255,196,96,0.58)", 44, fTop + 12, 12, 20);
    sprClean(o, "r7.s_bwin_0", 42, fTop + 10, 16, 24);
    fr(o, CP.slSh, w - 58, fTop + 10, 16, 24);
    fr(o, "rgba(255,196,96,0.58)", w - 56, fTop + 12, 12, 20);
    sprClean(o, "r7.s_bwin_1", w - 58, fTop + 10, 16, 24);
    // Grand portail scellé du Reliquaire & tympan serti
    sprClean(o, "r7.cdoor_s_c", cx - 34, h - 46, 68, 46);
    fr(o, CP.brLt, cx - 34, h - 48, 68, 2);
    fr(o, CP.slSh, cx - 15, fTop - 25, 30, 30);
    fr(o, CP.brDk, cx - 14, fTop - 24, 28, 28);
    sprClean(o, "r7.crest_s_0", cx - 12, fTop - 22, 24, 24);
    el(o, CP.slSh, cx, fTop + 16, 12, 12);
    el(o, CP.brDk, cx, fTop + 16, 10.5, 10.5);
    el(o, CP.brLt, cx, fTop + 16, 9, 9);
    sprClean(o, "r7.rune_glow_0", cx - 8, fTop + 8, 16, 16);
    fr(o, CP.brLt, 8, h - 3, w - 16, 1);
    fr(o, CP.slSh, 8, h - 2, w - 16, 2);

    _reliquaryCache = { sig, canvas: cv };
    return cv;
  }

  let _sluiceCache = null;
  function getSluiceChamberCanvas(b) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const rdy = (ready("r7.s_wall_f0") && ready("r7.s_pil_pair2") && ready("r7.cgrate_s_c") && ready("r7.s_bwin_2") && ready("r7.crest_s_1") && ready("r7.cwat_d_c_0") && ready("r7.s_ramp_t")) ? 1 : 0;
    const sig = `sc_v2_${b.x0},${b.y0},${b.x1},${b.y1},${w},${h},${rdy}`;
    if (_sluiceCache && _sluiceCache.sig === sig) return _sluiceCache.canvas;
    if (!rdy) return null;

    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5), fTop = 44;

    fillCliffBackdrop(o, w, h);
    fr(o, CP.slSh, 8, fTop - 16, w - 16, h - fTop + 16);
    fr(o, CP.slSh, 34, fTop - 31, w - 68, 19);
    fr(o, CP.slDk, 36, fTop - 29, w - 72, 16);
    fr(o, CP.slMid, 42, fTop - 27, w - 84, 12);
    fr(o, CP.brLt, 38, fTop - 30, w - 76, 2);
    for (let tx = 10; tx < w - 10; tx += T) {
      const tw = Math.min(T, w - 10 - tx);
      o.save(); o.beginPath(); o.rect(tx, fTop - 14, tw, 15); o.clip();
      spr(o, "r7.s_ramp_t", tx, fTop - 16, T, 22);
      o.restore();
    }
    fr(o, CP.brLt, 10, fTop, w - 20, 1);
    for (let ty = fTop + 1; ty < h; ty += T) {
      for (let tx = 10; tx < w - 10; tx += T) {
        const ki = ((tx / T | 0) + (ty / T | 0)) % 3, tw = Math.min(T, w - 10 - tx);
        o.save(); o.beginPath(); o.rect(tx, ty, tw, T); o.clip();
        spr(o, "r7.s_wall_f" + ki, tx, ty, T, T);
        o.restore();
      }
    }
    sprClean(o, "r7.s_pil_pair2", 10, fTop + 2, 32, h - fTop - 4);
    sprClean(o, "r7.s_pil_pair2", w - 42, fTop + 2, 32, h - fTop - 4);
    // Lancettes turquoise placées proprement sans chevaucher les bannières
    fr(o, CP.slSh, 42, fTop + 10, 16, 24);
    fr(o, "rgba(66,206,226,0.58)", 44, fTop + 12, 12, 20);
    sprClean(o, "r7.s_bwin_2", 42, fTop + 10, 16, 24);
    fr(o, CP.slSh, w - 58, fTop + 10, 16, 24);
    fr(o, "rgba(66,206,226,0.58)", w - 56, fTop + 12, 12, 20);
    sprClean(o, "r7.s_bwin_3", w - 58, fTop + 10, 16, 24);
    // Grande grille d'écluse montrant l'eau turquoise animée derrière les barreaux
    o.save(); o.beginPath(); o.rect(cx - 24, h - 36, 48, 34); o.clip();
    spr(o, "r7.cwat_d_c_0", cx - 24, h - 36, 48, 34);
    fr(o, "rgba(8,64,84,0.40)", cx - 24, h - 36, 48, 34);
    o.restore();
    sprClean(o, "r7.cgrate_s_c", cx - 34, h - 46, 68, 46);
    if (RS.drawBrassGear) RS.drawBrassGear(o, cx, h - 22, 12, 0.25, 0.94, 0.8);
    fr(o, CP.brLt, cx - 34, h - 48, 68, 2);
    fr(o, CP.slSh, cx - 15, fTop - 25, 30, 30);
    fr(o, CP.brDk, cx - 14, fTop - 24, 28, 28);
    sprClean(o, "r7.crest_s_1", cx - 12, fTop - 22, 24, 24);
    el(o, CP.slSh, cx, fTop + 16, 11.5, 11.5);
    el(o, CP.brDk, cx, fTop + 16, 10, 10);
    el(o, CP.watLt, cx, fTop + 16, 6.5, 6.5);
    el(o, CP.watHi, cx - 2, fTop + 14, 2.2, 2.2);
    fr(o, CP.brLt, 8, h - 3, w - 16, 1);
    fr(o, CP.slSh, 8, h - 2, w - 16, 2);

    _sluiceCache = { sig, canvas: cv };
    return cv;
  }

  /* === 7. MURS ARDOISE, PILIERS D'ARCHES & SORTIES SOLAIRES EST === */
  function findArchPier(s, r, c) {
    const arches = s && s.landmarks && s.landmarks.cryptArches;
    if (!arches) return null;
    for (let i = 0; i < arches.length; i++) {
      const ar = arches[i];
      if (inBox(ar.leftPier, c, r, 0)) return { side: "L", box: ar.leftPier };
      if (inBox(ar.rightPier, c, r, 0)) return { side: "R", box: ar.rightPier };
    }
    return null;
  }

  function drawArchPierTile(ctx, sx, sy, r, c, pr, t) {
    const b = pr.box, bw = (b.x1 - b.x0 + 1) * T, bh = (b.y1 - b.y0 + 1) * T;
    const ox = sx - (c - b.x0) * T, oy = sy - (r - b.y0) * T;
    const isBot = r === b.y1, isTop = r === b.y0;
    const isOut = pr.side === "L" ? c === b.x0 : c === b.x1;
    spr(ctx, isBot ? "r7.s_wall_f1" : "r7.s_wall_b1", sx, sy, T, T);
    // Double pilastre d'ardoise symétrique continu sur le pylône 2×2
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    sprClean(ctx, "r7.s_pil_pair2", ox + 2, oy + 4, bw - 4, bh - 10);
    ctx.restore();
    if (isOut) fr(ctx, CP.slSh, pr.side === "L" ? sx : sx + T - 2, sy, 2, T);
    else fr(ctx, CP.brLt, pr.side === "L" ? sx + T - 3 : sx + 1, sy, 2, T);
    if (isTop) { fr(ctx, CP.slHi, sx, sy, T, 2); fr(ctx, CP.br, sx, sy + 2, T, 2); }
    if (isBot) {
      fr(ctx, CP.brLt, sx, sy + T - 7, T, 2);
      fr(ctx, CP.slSh, sx, sy + T - 5, T, 5);
      // Petite gemme cyan sertie symétriquement sur l'arête intérieure
      if (!isOut) {
        const p = osc(t, 2.2, pr.side === "L" ? 0 : 1.4);
        const gx = pr.side === "L" ? sx + T - 6 : sx + 6;
        el(ctx, CP.brDk, gx, sy + 14, 3.8, 3.8);
        el(ctx, CP.watLt, gx, sy + 14, 2.2, 2.2);
        el(ctx, CP.watHi, gx - 0.6, sy + 13.4, 0.9, 0.9);
        drawGlow(ctx, gx, sy + 14, 15 + p * 3, CP.cyanRgb, 0.22 + 0.08 * p);
      }
    }
    return true;
  }

  function findEastExit(s, r, c, wall) {
    const list = s && s.landmarks && s.landmarks.cryptEntries;
    if (!list) return null;
    const tx = wall ? 35 : 34;
    for (let i = 0; i < list.length; i++) {
      const ce = list[i];
      if (ce.dir === "E" && c === tx && r >= ce.y - 1 && r <= ce.y + 1) return ce;
    }
    return null;
  }

  function drawSolarCryptExitWall(ctx, sx, sy, r, c, t, s) {
    const ce = findEastExit(s, r, c, true);
    if (!ce) return false;
    const p = osc(t, 2.4, r * 0.7), bf = (Math.floor((t || 0) * 8) + r * 3 + c) & 7;
    spr(ctx, "r7.s_wall_f" + ((c + r) % 3), sx, sy, T, T);
    if (r === ce.y) {
      sprClean(ctx, "r7.sol_slate_arch", sx, sy, T, T);
      const g = ctx.createLinearGradient(sx, sy, sx + 28, sy);
      g.addColorStop(0, `rgba(255,238,176,${(0.84 + 0.14 * p).toFixed(2)})`);
      g.addColorStop(0.55, "rgba(255,216,120,0.40)");
      g.addColorStop(1, "rgba(255,216,120,0)");
      ctx.fillStyle = g; ctx.fillRect(sx, sy + 4, 28, T - 8);
      drawGlow(ctx, sx + 8, sy + 16, 26 + p * 5, CP.sunRgb, 0.28 + 0.10 * p);
    } else {
      sprClean(ctx, K_CBRZ[bf], sx + 6, sy + 1, 20, 28);
      drawGlow(ctx, sx + 16, sy + 10, 22, CP.fireRgb, 0.24 + 0.08 * p);
    }
    return true;
  }

  function drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) {
    const lm = s && s.landmarks;
    if (lm && lm.reliquaryChapel && inBox(lm.reliquaryChapel, c, r, 0)) {
      const b = lm.reliquaryChapel, cv = getReliquaryChapelCanvas(b);
      if (cv) { ctx.imageSmoothingEnabled = false; ctx.drawImage(cv, (c - b.x0) * T, (r - b.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T); }
      else spr(ctx, "r7.s_wall_f" + ((r + c) % 3), sx, sy, T, T);
      if (r === b.y1 - 1 && (c === b.x0 || c === b.x1)) {
        const sw = Math.round(Math.sin((t || 0) * 2.2 + c * 0.8) * 0.8);
        const bx = c === b.x0 ? sx + 1 + sw : sx + 13 + sw;
        sprClean(ctx, "r7.rc_sbanner_r_0", bx, sy + 1, 18, 28);
      }
      return true;
    }
    if (lm && lm.sluiceChamber && inBox(lm.sluiceChamber, c, r, 0)) {
      const b = lm.sluiceChamber, cv = getSluiceChamberCanvas(b);
      if (cv) { ctx.imageSmoothingEnabled = false; ctx.drawImage(cv, (c - b.x0) * T, (r - b.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T); }
      else spr(ctx, "r7.s_wall_f" + ((r + c) % 3), sx, sy, T, T);
      if (r === b.y1 - 1 && (c === b.x0 || c === b.x1)) {
        const sw = Math.round(Math.sin((t || 0) * 2.2 + c * 1.1) * 0.8);
        const bx = c === b.x0 ? sx + 1 + sw : sx + 13 + sw;
        sprClean(ctx, "r7.rc_sbanner_r_0", bx, sy + 1, 18, 28);
      }
      return true;
    }
    const pr = findArchPier(s, r, c);
    if (pr) return drawArchPierTile(ctx, sx, sy, r, c, pr, t);
    if (drawSolarCryptExitWall(ctx, sx, sy, r, c, t, s)) return true;
    // TOUS les murs ordinaires de Z4 rendus ici en ardoise pure (zéro lierre extérieur !)
    if (s) { nW = isWall(s, r - 1, c); sW = isWall(s, r + 1, c); wW = isWall(s, r, c - 1); eW = isWall(s, r, c + 1); }
    const s2W = s ? isWall(s, r + 2, c) : sW, h = tileHash(r, c, 947);
    const wv = Math.sin(r * 0.17 + c * 0.15) * 0.5 + 0.5;
    fr(ctx, CP.abyss, sx, sy, T, T);
    if (!sW) {
      spr(ctx, "r7.s_wall_f" + (h % 3), sx, sy, T, T);
      fr(ctx, "rgba(18,24,42,0.10)", sx, sy, T, T);
      fr(ctx, CP.slHi, sx, sy, T, 2);
      fr(ctx, "rgba(184,137,61,0.44)", sx, sy + 2, T, 1);
      fr(ctx, "rgba(8,12,24,0.52)", sx, sy + T - 3, T, 3);
      if (!wW) fr(ctx, "rgba(8,12,24,0.44)", sx, sy, 2, T);
      if (!eW) fr(ctx, "rgba(8,12,24,0.44)", sx + T - 2, sy, 2, T);
    } else if (!s2W) {
      spr(ctx, "r7.s_wall_b" + (h % 3), sx, sy, T, T);
      fr(ctx, "rgba(14,20,36,0.28)", sx, sy, T, T);
      if (!wW) { fr(ctx, CP.slHi, sx, sy, 2, T); fr(ctx, "rgba(8,12,24,0.36)", sx + 2, sy, 1, T); }
      if (!eW) fr(ctx, CP.slDk, sx + T - 2, sy, 2, T);
    } else if (!nW || !wW || !eW) {
      spr(ctx, "r7.s_wall_b" + (h % 3), sx, sy, T, T);
      fr(ctx, "rgba(12,16,30,0.42)", sx, sy, T, T);
      if (!nW) { fr(ctx, CP.slLt, sx, sy, T, 2); fr(ctx, "rgba(8,12,24,0.40)", sx, sy + 2, T, 2); }
      if (!wW) { fr(ctx, CP.slLt, sx, sy, 2, T); fr(ctx, "rgba(8,12,24,0.36)", sx + 2, sy, 1, T); }
      if (!eW) { fr(ctx, CP.slDk, sx + T - 3, sy, 3, T); fr(ctx, "rgba(8,12,24,0.42)", sx + T - 1, sy, 1, T); }
    } else {
      spr(ctx, "r7.s_wall_b" + (h % 3), sx, sy, T, T);
      fr(ctx, `rgba(10,14,28,${(0.36 + wv * 0.14 + (h % 4) * 0.02).toFixed(2)})`, sx, sy, T, T);
    }
    void th;
    return true;
  }

  /* === 8. RELIEF : SORTIES SOLAIRES EST & ESCALIER NORD === */
  function drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, ex) {
    const s = rc && rc.session, t = (rc && rc.t) || 0;
    if (tile === T_PASSAGE) {
      const ce = findEastExit(s, r, c, false);
      if (ce) {
        const p = osc(t, 2.6, r * 0.7);
        if (r === ce.y) {
          drawGlow(ctx, sx + T, sy + 16, 38 + p * 4, CP.sunRgb, 0.34 + 0.10 * p);
          drawChevron(ctx, sx, sy, "E", t, "255,244,196", 0.4);
        }
        return true;
      }
      const psg = ex && ex.psgInfo;
      if (psg && psg.kind === "stair_up") {
        const p = osc(t, 2.4, c * 0.6);
        drawGlow(ctx, sx + 16, sy + 16, 22, CP.cyanRgb, 0.18 + 0.08 * p);
        if (c === 18) drawChevron(ctx, sx, sy, "N", t, "220,250,255", 0.8);
        return true;
      }
    }
    void th;
    return false;
  }

  /* === 9. ARCHES VOÛTÉES SURPLOMBANTES (alignées T=32, zéro végétation) === */
  function drawCryptVaultArch(ctx, ar, camX, camY, t, viewW) {
    const x0 = ar.x0 * T - camX, x1 = (ar.x1 + 1) * T - camX, pw = x1 - x0;
    const pierW = (ar.leftPier ? (ar.leftPier.x1 - ar.leftPier.x0 + 1) : 2) * T;
    const ay = ar.y0 * T - camY - 6, ah = 34, cx = (x0 + x1) * 0.5;
    if (x1 < -40 || x0 > (viewW || 448) + 40) return;
    // Ombre portée douce sous la travée centrale
    const gSh = ctx.createLinearGradient(0, ay + ah, 0, ay + ah + 20);
    gSh.addColorStop(0, "rgba(8,14,26,0.44)");
    gSh.addColorStop(1, "rgba(8,14,26,0)");
    ctx.fillStyle = gSh;
    ctx.fillRect(Math.round(x0 + pierW), Math.round(ay + ah), Math.round(pw - pierW * 2), 20);
    // Corbeaux d'ardoise reliant solidement l'architrave aux 2 pylônes
    const corbel = (ex, dir) => {
      ctx.fillStyle = CP.slSh;
      ctx.beginPath();
      ctx.moveTo(ex, ay + ah - 2);
      ctx.lineTo(ex + dir * 20, ay + ah - 2);
      ctx.quadraticCurveTo(ex + dir * 5, ay + ah + 3, ex, ay + ah + 18);
      ctx.closePath(); ctx.fill();
    };
    corbel(x0 + pierW, 1); corbel(x1 - pierW, -1);
    // Entablement en vraies tuiles ardoise
    for (let tx = x0, i = 0; tx < x1; tx += T, i++) {
      const tw = Math.min(T, x1 - tx);
      ctx.save(); ctx.beginPath(); ctx.rect(tx, ay, tw, ah); ctx.clip();
      spr(ctx, "r7.s_ramp_t", tx, ay - 2, T, 14);
      spr(ctx, "r7.s_wall_f" + (i % 3), tx, ay + 10, T, 26);
      ctx.restore();
    }
    fr(ctx, CP.slHi, x0 - 1, ay, pw + 2, 2);
    fr(ctx, CP.brLt, x0, ay + 10, pw, 2);
    fr(ctx, CP.br, x0, ay + ah - 3, pw, 2);
    fr(ctx, CP.slSh, x0, ay + ah - 1, pw, 2);
    sprClean(ctx, "r7.crest_s_1", x0 + 24, ay + 10, 18, 18);
    sprClean(ctx, "r7.crest_s_1", x1 - 42, ay + 10, 18, 18);
    // Médaillon central (engrenage laiton sur l'arche Nord, blason runique sur l'arche Sud)
    const p = osc(t, 2.0, ar.style === "south" ? 1.2 : 0), mcy = ay + ah * 0.52;
    if (ar.style === "north" && RS.drawBrassGear) RS.drawBrassGear(ctx, cx, mcy, 17, (t || 0) * 0.25, 0.90, p);
    el(ctx, CP.slSh, cx, mcy, 16, 15);
    el(ctx, CP.brDk, cx, mcy, 14.5, 13.5);
    el(ctx, CP.brLt, cx, mcy, 12.5, 11.5);
    sprClean(ctx, ar.style === "north" ? "r7.crest_s_0" : "r7.crest_s_3", cx - 10, mcy - 10, 20, 20);
    el(ctx, `rgba(66,206,226,${(0.75 + 0.22 * p).toFixed(2)})`, cx, mcy, 3.2, 3.2);
    el(ctx, CP.watHi, cx - 0.8, mcy - 0.8, 1.3, 1.3);
    drawGlow(ctx, cx, mcy, 36 + p * 6, CP.cyanRgb, 0.18 + 0.06 * p);
  }

  /* === 10. AMBIANCE SOUTERRAINE : ARCHES, VOILE, 4 OCULI, HALOS & POUSSIÈRES === */
  function drawAtmosphere(rc) {
    if (!rc || !rc.ctx) return;
    const ctx = rc.ctx, s = rc.session, lm = s && s.landmarks;
    const w = rc.viewW || rc.VIEW_W || 448, h = rc.viewH || rc.VIEW_H || 352;
    const cx = rc.camX || 0, cy = rc.camY || 0, t = rc.t || 0;
    const p = osc(t, 2.0, 0.3);
    ctx.save();
    // 1. Arches voûtées surplombantes alignées
    if (lm && lm.cryptArches) {
      for (let i = 0; i < lm.cryptArches.length; i++) drawCryptVaultArch(ctx, lm.cryptArches[i], cx, cy, t, w);
    }
    // 2. Voile d'ambiance souterraine frais & lisible sur mobile
    fr(ctx, "rgba(10,20,38,0.16)", 0, 0, w, h);
    // 3. 4 halos doux de puits de lumière (oculi — zéro trapèze à bord dur)
    if (lm && lm.oculi) {
      for (let i = 0; i < lm.oculi.length; i++) {
        const oc = lm.oculi[i], ox = (oc.x + 0.5) * T - cx, oy = (oc.y + 0.5) * T - cy;
        const rad = (oc.r || 2.5) * T, po = osc(t, 1.5, i * 1.1);
        if (ox < -rad - 120 || ox > w + rad + 120 || oy < -rad - 160 || oy > h + rad + 80) continue;
        const bg = ctx.createLinearGradient(ox - 42, oy - rad * 1.45, ox + 10, oy + rad * 0.45);
        bg.addColorStop(0, "rgba(255,244,200,0)");
        bg.addColorStop(0.32, `rgba(255,244,200,${(0.11 + 0.04 * po).toFixed(2)})`);
        bg.addColorStop(0.72, `rgba(148,236,248,${(0.06 + 0.03 * po).toFixed(2)})`);
        bg.addColorStop(1, "rgba(148,236,248,0)");
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.moveTo(ox - rad * 0.42 - 36, oy - rad * 1.45);
        ctx.lineTo(ox + rad * 0.30 - 36, oy - rad * 1.45);
        ctx.lineTo(ox + rad * 0.62, oy + rad * 0.45);
        ctx.lineTo(ox - rad * 0.62, oy + rad * 0.45);
        ctx.closePath(); ctx.fill();
        drawGlow(ctx, ox, oy, rad * 0.85, CP.sunRgb, 0.14 + 0.05 * po);
        drawGlow(ctx, ox, oy, rad * 0.50, CP.cyanRgb, 0.09 + 0.04 * po);
      }
    }
    // 4. Halos chaleureux des braseros, lanternes & monuments
    const idx = getLmIndex(s), L = idx ? idx.lights : [];
    for (let i = 0; i < L.length; i++) {
      const l = L[i], lx = l.x * T + 16 - cx, ly = l.y * T + 12 - cy;
      if (lx < -80 || lx > w + 80 || ly < -80 || ly > h + 80) continue;
      const pl = osc(t, 3.0, l.x * 0.7 + l.y * 0.5);
      drawGlow(ctx, lx, ly, 44 + pl * 7, CP.fireRgb, 0.22 + 0.07 * pl);
    }
    if (lm && lm.reliquaryChapel) {
      const b = lm.reliquaryChapel;
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y0 + 2.4) * T - cy, 68 + p * 6, CP.fireRgb, 0.18 + 0.06 * p);
    }
    if (lm && lm.sluiceChamber) {
      const b = lm.sluiceChamber;
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y0 + 2.5) * T - cy, 68 + p * 6, CP.cyanRgb, 0.20 + 0.06 * p);
    }
    if (lm && lm.rotundaSeal) {
      drawGlow(ctx, (lm.rotundaSeal.x + 0.5) * T - cx, (lm.rotundaSeal.y + 0.5) * T - cy, 84 + p * 8, CP.cyanRgb, 0.13 + 0.05 * p);
    }
    if (lm && lm.cryptSpouts) {
      for (let i = 0; i < lm.cryptSpouts.length; i++) {
        const sp = lm.cryptSpouts[i];
        drawGlow(ctx, (sp.x + 0.5) * T - cx, (sp.y + 0.7) * T - cy, 38 + p * 4, CP.cyanRgb, 0.13 + 0.04 * p);
      }
    }
    if (lm && lm.cryptEntries) {
      for (let i = 0; i < lm.cryptEntries.length; i++) {
        const ce = lm.cryptEntries[i];
        const rgb = ce.dir === "E" ? CP.sunRgb : CP.cyanRgb;
        const ex = (ce.dir === "E" ? 35 : ce.x + 0.5) * T - cx, ey = (ce.y + 0.5) * T - cy;
        drawGlow(ctx, ex, ey, ce.dir === "E" ? 96 + p * 8 : 66 + p * 6, rgb, ce.dir === "E" ? 0.30 + 0.08 * p : 0.15 + 0.04 * p);
      }
    }
    // 5. Poussières d'or, étincelles turquoise & spores améthyste (zéro feuille verte)
    for (let i = 0; i < 20; i++) {
      const sd = (i * 2654435761) >>> 0, tw = osc(t, 1.5 + (i % 4) * 0.35, sd & 63);
      if (tw < 0.24) continue;
      const x = (((sd % w) + t * (5 + (i % 3) * 2) + Math.sin(t * 1.2 + i) * 5 - cx * 0.28) % w + w) % w;
      const y = ((((sd >>> 10) % h) + t * (i % 3 === 0 ? 4 : -4) - cy * 0.28) % h + h) % h;
      if (i % 3 === 0) ctx.fillStyle = `rgba(255,232,160,${Math.min(0.78, (tw - 0.2) * 0.85).toFixed(2)})`;
      else if (i % 3 === 1) ctx.fillStyle = `rgba(148,238,248,${Math.min(0.70, (tw - 0.2) * 0.80).toFixed(2)})`;
      else ctx.fillStyle = `rgba(202,154,252,${Math.min(0.64, (tw - 0.2) * 0.78).toFixed(2)})`;
      ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
    }
    ctx.restore();
  }

  RS.registerZone("ruines_cryptes", {
    drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere, replaceAtmosphere: true
  });

  WE.RUINES_CRYPTES = {
    VERSION: "V8.2-v82e",
    drawCryptSpoutsInTile, drawRotundaSealInTile, drawSarcophagus,
    getReliquaryChapelCanvas, getSluiceChamberCanvas, drawCryptVaultArch,
    drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere
  };
})();
