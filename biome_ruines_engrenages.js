/* BIOME 7 — RUINES OUBLIÉES : Z6 GALERIE DES ENGRENAGES (v82g — Refonte mécanique antique)
   Galerie couverte d'ivoire, d'ardoise et de laiton (0 végétation, 0 tuile sci-fi).
   Pavillon du Balancier NO, Tour des Transmissions NE, 2 cloisons d'ardoise & laiton,
   2 arches horlogères ancrées sur doubles pilastres, Grand Mécanisme Solaire (7×7),
   5 engrenages encastrés sous grille fine, arbres de transmission, 2 turbines turquoise,
   5 déversoirs, passerelles rivetées & 4 oculi lumineux. */
(() => {
  "use strict";
  const WE = (window._WE = window._WE || {});
  const RH = WE._ruinesRenderHelpers;
  const RS = WE.RUINES_SOLAR;
  if (!RH || !RS) return;

  const T = (window.MapEngine && window.MapEngine.Config && window.MapEngine.Config.TILE_PX) || 32;
  const T_WALL = WE.T_WALL !== undefined ? WE.T_WALL : 2;
  const T_HAZARD = WE.T_HAZARD !== undefined ? WE.T_HAZARD : 4;
  const T_BRIDGE = WE.T_BRIDGE !== undefined ? WE.T_BRIDGE : 5;
  const T_CAMP = WE.T_CAMP !== undefined ? WE.T_CAMP : 6;
  const T_ALTAR = WE.T_ALTAR !== undefined ? WE.T_ALTAR : 7;
  const T_FOUNTAIN = WE.T_FOUNTAIN !== undefined ? WE.T_FOUNTAIN : 8;
  const T_PASSAGE = WE.T_PASSAGE !== undefined ? WE.T_PASSAGE : 9;
  const T_PATH = WE.T_PATH !== undefined ? WE.T_PATH : 1;

  const { spr, sprClean, ready, tileHash, drawGlow, drawShadow, getCell, getLmIndex, osc } = RH;
  const P = RS.SOLAR_PAL;
  const fr = RS.fr || ((ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); });
  const el = RS.el || ((ctx, col, cx, cy, rx, ry) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(Math.round(cx), Math.round(cy), rx, ry, 0, 0, 6.2832); ctx.fill(); });
  const inBox = RS.inBox || ((b, c, r, pad) => Boolean(b && c >= b.x0 - (pad || 0) && c <= b.x1 + (pad || 0) && r >= b.y0 - (pad || 0) && r <= b.y1 + (pad || 0)));
  const isPathTile = t => t === T_PATH || t === T_CAMP || t === T_ALTAR || t === T_BRIDGE || t === T_FOUNTAIN || t === T_PASSAGE;
  const drawGear = RS.drawBrassGear || (() => {});
  const watKey = t => "r7.cwat_l_c_" + (Math.floor((t || 0) * 2.5) & 3);
  const isWater = (s, r, c) => { const v = getCell(s, r, c); return v === T_HAZARD || v === T_BRIDGE; };
  const isWall = (s, r, c) => getCell(s, r, c) === T_WALL;

  const SLATE_DK = "#1c222b";
  const SLATE_MID = "#2f3846";
  const SLATE_LT = "#4a566a";
  const SLATE_HI = "#708096";
  const BR_RIM = "#8f6928";

  function boxAt(arr, r, c) {
    if (!arr) return null;
    for (let i = 0; i < arr.length; i++) if (inBox(arr[i], c, r, 0)) return arr[i];
    return null;
  }

  function isBorderExit(s, r, c) {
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
  const solidWall = (s, r, c) => isWall(s, r, c) && !isBorderExit(s, r, c);

  /* === 1. ROUES À AUBES & DÉVERSOIRS TURQUOISE === */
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
      ctx.strokeStyle = `rgba(255,255,255,${(0.32 + 0.22 * p).toFixed(2)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(cx, cy + 2, rPx + 2 + p * 2.4, 0.2, 2.94); ctx.stroke();
      el(ctx, "rgba(10,42,54,0.48)", cx + 2, cy + 5, rPx * 0.92, rPx * 0.88);
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
      for (let j = 0; j < 12; j++) {
        ctx.save(); ctx.rotate((j / 12) * 6.2832);
        fr(ctx, "#563722", -2, 0, 4, rPx - 2);
        fr(ctx, "#8c5c36", -1, 4, 2, rPx - 8);
        fr(ctx, P.brDk, -5, rPx - 8, 10, 7);
        fr(ctx, "#6d482b", -4, rPx - 7, 8, 5);
        fr(ctx, P.brLt, -5, rPx - 2, 10, 2);
        ctx.restore();
      }
      ctx.strokeStyle = P.brDk; ctx.lineWidth = 6.5;
      ctx.beginPath(); ctx.arc(0, 0, rPx * 0.72, 0, 6.2832); ctx.stroke();
      ctx.strokeStyle = P.br; ctx.lineWidth = 4.0;
      ctx.beginPath(); ctx.arc(0, 0, rPx * 0.72, 0, 6.2832); ctx.stroke();
      ctx.strokeStyle = P.brLt; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(0, 0, rPx * 0.74, 0, 6.2832); ctx.stroke();
      el(ctx, P.brDk, 0, 0, 9.5, 9.5);
      el(ctx, P.brLt, 0, 0, 7.0, 7.0);
      if (!sprClean(ctx, "r7.crest_w_2", -6, -6, 12, 12)) {
        el(ctx, P.watLt, 0, 0, 4.2, 4.2);
      }
      el(ctx, P.brHi, -1, -1, 1.8, 1.8);
      ctx.restore();
      for (let k = 0; k < 4; k++) {
        const sp = ((t || 0) * 2.4 + k * 0.65 + i) % 1;
        const sx0 = cx + (k & 1 ? 1 : -1) * (rPx * 0.78 + sp * 7);
        const sy0 = cy + (k < 2 ? 1 : -0.4) * (4 + sp * 10);
        ctx.fillStyle = `rgba(232,252,255,${((1 - sp) * 0.72).toFixed(2)})`;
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
      const flow = ((t || 0) * 30 + i * 7) % 16;
      // Bouche sculptée ardoise & bronze affleurant à la margelle Nord
      ctx.save(); ctx.beginPath(); ctx.rect(sx + 4, sy, 24, 12); ctx.clip();
      if (!sprClean(ctx, "r7.cgrate_s_1", sx + 3, sy - 2, 26, 14)) {
        fr(ctx, SLATE_DK, sx + 6, sy, 20, 10);
      }
      fr(ctx, P.brDk, sx + 7, sy + 7, 18, 3);
      fr(ctx, P.brLt, sx + 9, sy + 7, 14, 1);
      sprClean(ctx, "r7.crest_w_1", sx + 10, sy - 1, 12, 9);
      ctx.restore();
      const wk = watKey(t);
      ctx.save(); ctx.beginPath(); ctx.rect(sx + 10, sy + 6, 12, 18); ctx.clip();
      if (!spr(ctx, wk, sx, sy + 6 + flow - 16, T, T)) fr(ctx, P.wat, sx + 10, sy + 6, 12, 18);
      spr(ctx, wk, sx, sy + 6 + flow, T, T);
      fr(ctx, "rgba(168,240,247,0.52)", sx + 12, sy + 6, 8, 18);
      fr(ctx, "rgba(255,255,255,0.88)", sx + 14, sy + 6 + flow * 0.78, 4, 5);
      ctx.restore();
      el(ctx, `rgba(224,252,255,${(0.66 + 0.24 * p).toFixed(2)})`, sx + 16, sy + 24, 9 + p * 2, 4 + p);
      el(ctx, "#ffffff", sx + 16, sy + 23, 4.2, 2.0);
      ctx.strokeStyle = `rgba(168,240,247,${(0.32 + 0.22 * p).toFixed(2)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(sx + 16, sy + 24, 12 + p * 3.0, 5.2 + p * 1.1, 0, 0, 6.2832); ctx.stroke();
    }
  }

  /* === 2. SOLS MÉCANIQUES, EAU TURQUOISE (ZÉRO NÉNUPHAR/MOUSSE) & PONTS RIVETÉS === */
  function drawMechanicalShore(ctx, x, y, n, sv, w, e) {
    if (!n) {
      fr(ctx, SLATE_MID, x, y, T, 5);
      fr(ctx, P.ivoryHi, x, y, T, 2);
      fr(ctx, P.br, x, y + 4, T, 1);
      fr(ctx, "rgba(8,36,48,0.42)", x, y + 5, T, 4);
      fr(ctx, "rgba(8,36,48,0.18)", x, y + 9, T, 3);
    }
    if (!sv) {
      fr(ctx, SLATE_MID, x, y + T - 3, T, 3);
      fr(ctx, P.ivoryHi, x, y + T - 2, T, 2);
      fr(ctx, BR_RIM, x, y + T - 4, T, 1);
    }
    if (!w) {
      fr(ctx, SLATE_MID, x, y, 4, T);
      fr(ctx, P.ivoryHi, x, y, 2, T);
      fr(ctx, P.br, x + 3, y, 1, T);
      fr(ctx, "rgba(8,36,48,0.28)", x + 4, y, 3, T);
    }
    if (!e) {
      fr(ctx, SLATE_MID, x + T - 3, y, 3, T);
      fr(ctx, P.ivoryHi, x + T - 2, y, 2, T);
      fr(ctx, BR_RIM, x + T - 4, y, 1, T);
    }
  }

  function drawMechanicalWater(ctx, sx, sy, r, c, t, s) {
    const f = Math.floor((t || 0) * 2.2) & 3;
    const n = s ? isWater(s, r - 1, c) : true;
    const sv = s ? isWater(s, r + 1, c) : true;
    const w = s ? isWater(s, r, c - 1) : true;
    const e = s ? isWater(s, r, c + 1) : true;
    if (!spr(ctx, `r7.cwat_l_c_${f}`, sx, sy, T, T) && !spr(ctx, `r7.twat_p_c_${f}`, sx, sy, T, T)) {
      fr(ctx, P.wat, sx, sy, T, T);
    }
    fr(ctx, "rgba(12,96,118,0.34)", sx, sy, T, T);
    const lm = s && s.landmarks, sg = lm && lm.submergedGears;
    if (sg && sg.length) {
      for (let i = 0; i < sg.length; i++) {
        const g = sg[i], rPx = (g.r || 1.05) * T;
        if (Math.hypot(c - g.x, r - g.y) * T > rPx + T) continue;
        ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
        drawGear(ctx, sx + (g.x - c) * T + 16, sy + (g.y - r) * T + 16, rPx, (t || 0) * (i & 1 ? -0.30 : 0.26) + i, 0.62, osc(t, 1.8, i));
        ctx.restore();
      }
      fr(ctx, "rgba(22,148,176,0.18)", sx, sy, T, T);
    }
    const h = tileHash(r, c, 317);
    if (n && sv && w && e && (r * 3 + c * 5) % 4 === 0) {
      const p = osc(t, 2.0, r * 0.9 + c * 1.1), gx = sx + 4 + (h % 14), gy = sy + 7 + ((h >>> 4) % 14);
      fr(ctx, `rgba(182,244,248,${(0.24 + 0.16 * p).toFixed(2)})`, gx, gy, 10, 2);
      if (h % 3 === 0) fr(ctx, `rgba(255,244,198,${(0.18 + 0.14 * p).toFixed(2)})`, gx + 3, gy - 1, 4, 1);
    }
    drawMechanicalShore(ctx, sx, sy, n, sv, w, e);
  }

  function drawMechanicalFloor(ctx, sx, sy, r, c, s) {
    const h = tileHash(r, c, 701);
    // Dalles calcaire-ivoire tempérées (harmonie Z5/Z7 + teinte minérale sobre d'atelier)
    if (!spr(ctx, "r7.sol_warm_c", sx, sy, T, T)) fr(ctx, P.ivory, sx, sy, T, T);
    const wv = Math.sin(r * 0.24 + c * 0.21);
    fr(ctx, wv > 0.35 ? "rgba(228,224,212,0.16)" : "rgba(74,84,102,0.14)", sx, sy, T, T);
    // Discrètes plaques d'inspection en fonte dans les coins calmes
    if (h % 29 === 0) {
      fr(ctx, "rgba(44,52,64,0.22)", sx + 8, sy + 8, 16, 16);
      sprClean(ctx, "r7.floor_grate_0", sx + 9, sy + 9, 14, 14);
      fr(ctx, "rgba(206,166,86,0.34)", sx + 8, sy + 8, 16, 1);
    } else if (h % 17 === 0) {
      fr(ctx, "rgba(184,137,61,0.16)", sx + 15, sy + 15, 2, 2);
    }
    if (s) {
      const nW = solidWall(s, r - 1, c), wW = solidWall(s, r, c - 1), eW = solidWall(s, r, c + 1);
      const nWat = isWater(s, r - 1, c), sWat = isWater(s, r + 1, c), wWat = isWater(s, r, c - 1), eWat = isWater(s, r, c + 1);
      if (nW) { fr(ctx, "rgba(24,28,38,0.34)", sx, sy, T, 5); fr(ctx, "rgba(24,28,38,0.14)", sx, sy + 5, T, 5); }
      if (wW) { fr(ctx, "rgba(24,28,38,0.24)", sx, sy, 4, T); fr(ctx, "rgba(24,28,38,0.10)", sx + 4, sy, 3, T); }
      if (eW) fr(ctx, "rgba(24,28,38,0.10)", sx + T - 3, sy, 3, T);
      // Rebords bronze nets le long des bassins (zéro mousse verte)
      if (nWat) fr(ctx, "rgba(184,137,61,0.36)", sx, sy, T, 2);
      if (sWat) fr(ctx, "rgba(184,137,61,0.44)", sx, sy + T - 2, T, 2);
      if (wWat) fr(ctx, "rgba(184,137,61,0.30)", sx, sy, 2, T);
      if (eWat) fr(ctx, "rgba(184,137,61,0.30)", sx + T - 2, sy, 2, T);
    }
  }

  function drawMechanicalPath(ctx, sx, sy, r, c, s) {
    const lm = s && s.landmarks, st = lm && boxAt(lm.stairs, r, c);
    if (st && RS.drawSolarStairs && RS.drawSolarStairs(ctx, sx, sy, r, c, st)) {
      if (c === st.x0) fr(ctx, P.brLt, sx + 5, sy, 1, T);
      if (c === st.x1) fr(ctx, P.brLt, sx + T - 6, sy, 1, T);
      return;
    }
    const pathAt = (rr, cc) => {
      if (!s || !s.grid) return false;
      if (rr < 0 || cc < 0 || rr >= s.grid.length || cc >= s.grid[0].length) return Boolean(isBorderExit(s, r, c));
      return isPathTile(getCell(s, rr, cc)) || Boolean(isBorderExit(s, rr, cc));
    };
    const nP = pathAt(r - 1, c), sP = pathAt(r + 1, c), wP = pathAt(r, c - 1), eP = pathAt(r, c + 1);
    if (!spr(ctx, "r7.sol_light_c", sx, sy, T, T)) fr(ctx, P.ivoryHi, sx, sy, T, T);
    fr(ctx, "rgba(255,248,228,0.16)", sx, sy, T, T);
    // Bordure d'ardoise fine + filet de laiton antique continu (sans cloison sur les sorties)
    if (!nP) { fr(ctx, SLATE_MID, sx, sy, T, 2); fr(ctx, "#c89c44", sx + 1, sy + 2, T - 2, 1); }
    if (!sP) { fr(ctx, SLATE_MID, sx, sy + T - 2, T, 2); fr(ctx, "#9c7428", sx + 1, sy + T - 3, T - 2, 1); }
    if (!wP) { fr(ctx, SLATE_MID, sx, sy, 2, T); fr(ctx, "#c89c44", sx + 2, sy + 1, 1, T - 2); }
    if (!eP) { fr(ctx, SLATE_MID, sx + T - 2, sy, 2, T); fr(ctx, "#9c7428", sx + T - 3, sy + 1, 1, T - 2); }
    // Rivets de laiton dans les angles externes
    if (!nP && !wP) fr(ctx, P.brHi, sx + 2, sy + 2, 3, 3);
    if (!nP && !eP) fr(ctx, P.brHi, sx + T - 5, sy + 2, 3, 3);
    if (!sP && !wP) fr(ctx, P.brHi, sx + 2, sy + T - 5, 3, 3);
    if (!sP && !eP) fr(ctx, P.brHi, sx + T - 5, sy + T - 5, 3, 3);
  }

  function drawMechanicalBridge(ctx, sx, sy, r, c, t, s) {
    drawMechanicalWater(ctx, sx, sy, r, c, t, s);
    const meta = s && s.landmarks && boxAt(s.landmarks.bridges, r, c);
    const horiz = meta ? meta.orient === "h" : (getCell(s, r, c - 1) === T_BRIDGE || getCell(s, r, c + 1) === T_BRIDGE);
    const nH = getCell(s, r - 1, c) === T_HAZARD, sH = getCell(s, r + 1, c) === T_HAZARD;
    const wH = getCell(s, r, c - 1) === T_HAZARD, eH = getCell(s, r, c + 1) === T_HAZARD;
    // Tablier ivoire lisse continu (zéro rayure verticale parasite)
    if (!spr(ctx, "r7.sol_light_c", sx, sy, T, T)) fr(ctx, P.ivoryHi, sx, sy, T, T);
    fr(ctx, "rgba(232,226,214,0.16)", sx, sy, T, T);
    // Un seul axe central en laiton & source de ventilation discrète sur la voie médiane
    if (horiz) {
      if (meta && r === Math.round((meta.y0 + meta.y1) * 0.5)) {
        fr(ctx, "rgba(44,52,64,0.18)", sx, sy + 8, T, 16);
        fr(ctx, "#9c7428", sx, sy + 8, T, 1);
        fr(ctx, "#9c7428", sx, sy + 23, T, 1);
        fr(ctx, "rgba(218,186,108,0.28)", sx, sy + 9, T, 14);
        if (c === meta.x0 + 2 || c === meta.x1 - 2) {
          fr(ctx, SLATE_DK, sx + 7, sy + 9, 18, 14);
          sprClean(ctx, "r7.floor_grate_0", sx + 8, sy + 10, 16, 12);
        }
      }
      // Culées bronze aux 2 extrémités du pont (raccord quai)
      if (meta && c === meta.x0) { fr(ctx, SLATE_MID, sx, sy, 2, T); fr(ctx, "#c89c44", sx + 2, sy, 1, T); }
      if (meta && c === meta.x1) { fr(ctx, SLATE_MID, sx + T - 2, sy, 2, T); fr(ctx, "#9c7428", sx + T - 3, sy, 1, T); }
    } else {
      if (meta && c === Math.round((meta.x0 + meta.x1) * 0.5)) {
        fr(ctx, "rgba(44,52,64,0.18)", sx + 8, sy, 16, T);
        fr(ctx, "#9c7428", sx + 8, sy, 1, T);
        fr(ctx, "#9c7428", sx + 23, sy, 1, T);
        fr(ctx, "rgba(218,186,108,0.28)", sx + 9, sy, 14, T);
        if (r === meta.y0 + 2 || r === meta.y1 - 2) {
          fr(ctx, SLATE_DK, sx + 9, sy + 7, 14, 18);
          sprClean(ctx, "r7.floor_grate_0", sx + 10, sy + 8, 12, 16);
        }
      }
      if (meta && r === meta.y0) { fr(ctx, SLATE_MID, sx, sy, T, 2); fr(ctx, "#c89c44", sx, sy + 2, T, 1); }
      if (meta && r === meta.y1) { fr(ctx, SLATE_MID, sx, sy + T - 2, T, 2); fr(ctx, "#9c7428", sx, sy + T - 3, T, 1); }
    }
    if (sH) fr(ctx, "rgba(8,36,48,0.34)", sx, sy + T - 3, T, 3);
    // Garde-corps d'ardoise & main courante en bronze antique sur les bords d'eau
    if (nH) {
      fr(ctx, SLATE_DK, sx, sy, T, 6);
      fr(ctx, SLATE_LT, sx, sy + 1, T, 3);
      fr(ctx, "#a87e30", sx, sy + 2, T, 2);
      fr(ctx, "#e2c06e", sx, sy + 2, T, 1);
      fr(ctx, P.brDk, sx + 14, sy, 4, 6);
    }
    if (sH) {
      fr(ctx, SLATE_DK, sx, sy + T - 6, T, 6);
      fr(ctx, SLATE_LT, sx, sy + T - 5, T, 3);
      fr(ctx, "#a87e30", sx, sy + T - 4, T, 2);
      fr(ctx, "#e2c06e", sx, sy + T - 4, T, 1);
      fr(ctx, P.brDk, sx + 14, sy + T - 6, 4, 6);
    }
    if (wH) {
      fr(ctx, SLATE_DK, sx, sy, 6, T);
      fr(ctx, SLATE_LT, sx + 1, sy, 3, T);
      fr(ctx, "#a87e30", sx + 2, sy, 2, T);
      fr(ctx, "#e2c06e", sx + 2, sy, 1, T);
      fr(ctx, P.brDk, sx, sy + 14, 6, 4);
    }
    if (eH) {
      fr(ctx, SLATE_DK, sx + T - 6, sy, 6, T);
      fr(ctx, SLATE_LT, sx + T - 5, sy, 3, T);
      fr(ctx, "#a87e30", sx + T - 4, sy, 2, T);
      fr(ctx, "#e2c06e", sx + T - 4, sy, 1, T);
      fr(ctx, P.brDk, sx + T - 6, sy + 14, 6, 4);
    }
    // Bornes bronze aux coins extérieurs du pont
    const corner = (x, y) => { fr(ctx, SLATE_DK, x, y, 6, 6); fr(ctx, "#b88a38", x + 1, y + 1, 4, 4); fr(ctx, "#f0d68a", x + 2, y + 1, 2, 1); };
    if (nH && wH) corner(sx, sy);
    if (nH && eH) corner(sx + T - 6, sy);
    if (sH && wH) corner(sx, sy + T - 6);
    if (sH && eH) corner(sx + T - 6, sy + T - 6);
  }

  function drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, th) {
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    if (tile === T_WALL && s && isBorderExit(s, r, c)) {
      drawMechanicalFloor(ctx, sx, sy, r, c, s);
      drawMechanicalPath(ctx, sx, sy, r, c, s);
      return true;
    }
    if (tile === T_HAZARD) {
      drawMechanicalWater(ctx, sx, sy, r, c, t, s);
      if (s && getCell(s, r - 1, c) === T_BRIDGE) {
        fr(ctx, "rgba(8,36,48,0.44)", sx, sy, T, 7);
        fr(ctx, "rgba(15,109,130,0.22)", sx, sy + 7, T, 4);
      }
      if (s && getCell(s, r, c - 1) === T_BRIDGE) {
        fr(ctx, "rgba(8,36,48,0.32)", sx, sy, 6, T);
        fr(ctx, "rgba(15,109,130,0.16)", sx + 6, sy, 4, T);
      }
      if (lm && lm.waterwheels) drawWaterwheelsInTile(ctx, sx, sy, r, c, t, lm.waterwheels);
      if (lm && lm.turbineSpouts) drawTurbineSpoutsInTile(ctx, sx, sy, r, c, t, lm.turbineSpouts);
      return true;
    }
    if (tile === T_BRIDGE) {
      drawMechanicalBridge(ctx, sx, sy, r, c, t, s);
      return true;
    }
    drawMechanicalFloor(ctx, sx, sy, r, c, s);
    if (isPathTile(tile)) drawMechanicalPath(ctx, sx, sy, r, c, s);
    void nb; void th;
    return true;
  }

  /* === 3. ARBRES DE TRANSMISSION, ENGRENAGES SOUS GRILLE & GRAND MÉCANISME === */
  function drawTransmissionShaftsInTile(ctx, sx, sy, r, c, t, shafts) {
    if (!shafts || !shafts.length) return false;
    let hit = false;
    for (let i = 0; i < shafts.length; i++) {
      const sh = shafts[i];
      if (!inBox(sh, c, r, 0)) continue;
      hit = true;
      const pulsePos = ((t || 0) * 40 + i * 17) % 32;
      if (sh.orient === "h") {
        // Aligne l'arbre Nord (y=6) exactement sur le centre des engrenages à y=6.5
        const oy = (sh.y0 === 6) ? sy + 20 : sy + 9;
        const oh = (sh.y0 === 6) ? 12 : 14;
        const ay = (sh.y0 === 6) ? sy + 23 : sy + 13;
        ctx.save(); ctx.beginPath(); ctx.rect(sx, oy, T, oh); ctx.clip();
        if (!sprClean(ctx, "r7.mech_s_0", sx, oy - 1, T, oh + 2)) fr(ctx, SLATE_DK, sx, oy, T, oh);
        fr(ctx, "rgba(16,22,30,0.70)", sx, oy + 1, T, oh - 2);
        ctx.globalAlpha = 0.42;
        sprClean(ctx, "r7.floor_grate_0", sx, oy, T, oh);
        ctx.globalAlpha = 1;
        ctx.restore();
        fr(ctx, P.brDk, sx, oy, T, 1);
        fr(ctx, P.brDk, sx, oy + oh - 1, T, 1);
        fr(ctx, P.brDk, sx, ay, T, 6);
        fr(ctx, P.br, sx, ay + 1, T, 3);
        fr(ctx, P.brHi, sx, ay + 1, T, 1);
        fr(ctx, "rgba(66,198,217,0.85)", sx + pulsePos, ay + 2, Math.min(6, T - pulsePos), 2);
        fr(ctx, "#fff6d6", sx + ((pulsePos + 2) % 28), ay + 2, 2, 1);
      } else {
        ctx.save(); ctx.beginPath(); ctx.rect(sx + 9, sy, 14, T); ctx.clip();
        if (!sprClean(ctx, "r7.mech_s_0", sx + 8, sy, 16, T)) fr(ctx, SLATE_DK, sx + 9, sy, 14, T);
        fr(ctx, "rgba(16,22,30,0.68)", sx + 10, sy, 12, T);
        ctx.globalAlpha = 0.42;
        sprClean(ctx, "r7.floor_grate_0", sx + 9, sy, 14, T);
        ctx.globalAlpha = 1;
        ctx.restore();
        fr(ctx, P.brDk, sx + 9, sy, 1, T);
        fr(ctx, P.brDk, sx + 22, sy, 1, T);
        fr(ctx, P.brDk, sx + 13, sy, 6, T);
        fr(ctx, P.br, sx + 14, sy, 3, T);
        fr(ctx, P.brHi, sx + 14, sy, 1, T);
        fr(ctx, "rgba(66,198,217,0.85)", sx + 15, sy + pulsePos, 2, Math.min(6, T - pulsePos));
        fr(ctx, "#fff6d6", sx + 15, sy + ((pulsePos + 2) % 28), 1, 2);
        // Paliers bronze d'ancrage aux extrémités libres (Nord y=13, Sud y=27)
        if ((r === sh.y0 && r === 13) || (r === sh.y1 && r === 27)) {
          const py = r === 13 ? sy + 6 : sy + 26;
          el(ctx, SLATE_DK, sx + 16, py, 10, 7);
          el(ctx, "#a87e30", sx + 16, py, 8, 5.5);
          el(ctx, "#e2c06e", sx + 16, py - 1, 4, 2.5);
          el(ctx, P.watLt, sx + 16, py, 2.2, 1.8);
        }
      }
    }
    return hit;
  }

  function drawFloorGearsInTile(ctx, sx, sy, r, c, t, gears) {
    if (!gears || !gears.length) return false;
    let hit = false;
    for (let i = 0; i < gears.length; i++) {
      const g = gears[i], rPx = (g.r || 1.2) * T;
      if (Math.hypot(c - g.x, r - g.y) * T > rPx + T) continue;
      if (Math.hypot(c - g.x, r - g.y) <= (g.r || 1.2) + 0.15) hit = true;
      const cx = sx + (g.x - c) * T + 16, cy = sy + (g.y - r) * T + 16;
      const ang = (t || 0) * (g.speed || 0.44) * (g.dir || 1) + i * 0.7;
      ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
      // Fosse circulaire en ardoise sombre + engrenage laiton poli + fine grille sombre
      el(ctx, SLATE_LT, cx, cy, rPx + 4.5, rPx + 4.5);
      el(ctx, SLATE_DK, cx, cy, rPx + 1.5, rPx + 1.5);
      drawGear(ctx, cx, cy, rPx * 0.94, ang, 0.96, osc(t, 2.0, i));
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rPx, 0, 6.2832); ctx.clip();
      ctx.globalAlpha = 0.26;
      sprClean(ctx, "r7.floor_grate_0", sx, sy, T, T);
      ctx.globalAlpha = 1;
      el(ctx, "rgba(66,198,217,0.08)", cx, cy, rPx * 0.85, rPx * 0.85);
      ctx.restore();
      ctx.strokeStyle = P.brDk; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.arc(cx, cy, rPx + 2.5, 0, 6.2832); ctx.stroke();
      ctx.strokeStyle = "#c89c44"; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(cx, cy, rPx + 2.5, 0, 6.2832); ctx.stroke();
      ctx.restore();
    }
    return hit;
  }

  function drawHorologyPlazaInTile(ctx, sx, sy, r, c, t, hp) {
    const rPx = (hp.r || 3.15) * T;
    if (Math.hypot(c - hp.x, r - hp.y) * T > rPx + T) return;
    const cx = sx + (hp.x - c) * T + 16, cy = sy + (hp.y - r) * T + 16;
    const p = osc(t, 2.0, 0.35);
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    // Socle circulaire sculpté en calcaire ivoire & bordure bronze
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rPx, 0, 6.2832); ctx.clip();
    if (!sprClean(ctx, "r7.sol_dais_lg", cx - rPx, cy - rPx, rPx * 2, rPx * 2)) el(ctx, P.ivoryHi, cx, cy, rPx, rPx);
    fr(ctx, "rgba(255,244,212,0.14)", cx - rPx, cy - rPx, rPx * 2, rPx * 2);
    ctx.restore();
    ctx.strokeStyle = SLATE_DK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 2.5, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = "#c89c44"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 2.5, 0, 6.2832); ctx.stroke();
    // Anneau hydraulique turquoise animé
    ctx.strokeStyle = P.watDeep; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.74, 0, 6.2832); ctx.stroke();
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.74 + 3, 0, 6.2832);
    ctx.arc(cx, cy, rPx * 0.74 - 3, 0, 6.2832, true);
    ctx.clip();
    const wk = watKey(t), off = ((t || 0) * 14) % T;
    spr(ctx, wk, sx, sy + off - T, T, T);
    spr(ctx, wk, sx, sy + off, T, T);
    ctx.restore();
    ctx.strokeStyle = `rgba(112,226,242,${(0.55 + 0.25 * p).toFixed(2)})`; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.74, 0, 6.2832); ctx.stroke();
    // 4 blasons cardinaux ivoire & 4 cabochons turquoise en diagonale
    const card = [[0, -1, "r7.crest_w_0"], [1, 0, "r7.crest_w_1"], [0, 1, "r7.crest_w_0"], [-1, 0, "r7.crest_w_1"]];
    for (let i = 0; i < 4; i++) {
      sprClean(ctx, card[i][2], cx + card[i][0] * rPx * 0.74 - 10, cy + card[i][1] * rPx * 0.74 - 10, 20, 20);
    }
    const diag = [[1, -1], [1, 1], [-1, 1], [-1, -1]];
    for (let i = 0; i < 4; i++) {
      const dx = cx + diag[i][0] * rPx * 0.66 * 0.707, dy = cy + diag[i][1] * rPx * 0.66 * 0.707;
      el(ctx, P.brDk, dx, dy, 6, 6);
      el(ctx, P.watLt, dx, dy, 3.6, 3.6);
    }
    // Fosse horlogère sombre + double roue dentée contre-rotative sous fine grille sombre
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.60, 0, 6.2832); ctx.clip();
    el(ctx, "#141d26", cx, cy, rPx * 0.60, rPx * 0.60);
    drawGear(ctx, cx, cy, rPx * 0.56, (t || 0) * 0.28, 0.96, p);
    drawGear(ctx, cx, cy, rPx * 0.36, -(t || 0) * 0.52, 0.98, 1 - p);
    ctx.globalAlpha = 0.24;
    sprClean(ctx, "r7.floor_grate_0", sx, sy, T, T);
    ctx.globalAlpha = 1;
    ctx.restore();
    // Cœur solaire ivoire & anneau bronze clouté + gemme turquoise
    const cr = rPx * 0.25;
    el(ctx, SLATE_DK, cx, cy, cr + 2, cr + 2);
    el(ctx, P.ivory, cx, cy, cr, cr);
    ctx.strokeStyle = "#8f6928"; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(cx, cy, cr - 1, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = "#e2c06e"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(cx, cy, cr - 1.5, 0, 6.2832); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.2832;
      el(ctx, "#e2c06e", cx + Math.cos(a) * (cr - 5), cy + Math.sin(a) * (cr - 5), 1.6, 1.6);
    }
    el(ctx, P.brDk, cx, cy, 11.5, 11.5);
    el(ctx, "#c89c44", cx, cy, 9.2, 9.2);
    if (!sprClean(ctx, "r7.orb_b", cx - 7, cy - 7, 14, 14)) el(ctx, P.watLt, cx, cy, 5.5, 5.5);
    drawGlow(ctx, cx, cy, rPx * 0.52, P.sunRgb, 0.14 + 0.05 * p);
    drawGlow(ctx, cx, cy, rPx * 0.30, "66,198,217", 0.14 + 0.06 * p);
    ctx.restore();
  }

  /* === 4. DÉCORS & MOBILIER ANTIQUE DE LA GALERIE (0 VÉGÉTATION, 0 SCI-FI) === */
  function drawZ6Pillar(ctx, sx, sy, r, c) {
    const h = tileHash(r, c, 419), k = (h & 1) ? "r7.pil_s_3" : "r7.pil_w_3";
    drawShadow(ctx, sx + 16, sy + 27, 11, 4.8, 0.32);
    fr(ctx, SLATE_DK, sx + 6, sy + 22, 20, 5);
    fr(ctx, "#b88a38", sx + 7, sy + 21, 18, 2);
    if (!sprClean(ctx, k, sx + 6, sy - 14, 20, 38)) {
      fr(ctx, SLATE_LT, sx + 8, sy - 8, 16, 30);
    }
    fr(ctx, "#d8b058", sx + 8, sy - 10, 16, 2);
  }

  function drawZ6Statue(ctx, sx, sy, r, c, t) {
    const p = osc(t, 2.2, c * 0.8 + r * 0.5);
    const key = ((r + c) & 1) ? "r7.sol_mono_1" : "r7.sol_mono_2";
    drawShadow(ctx, sx + 16, sy + 27, 11, 4.8, 0.30);
    fr(ctx, SLATE_DK, sx + 6, sy + 22, 20, 5);
    fr(ctx, "#c89c44", sx + 7, sy + 21, 18, 2);
    if (!sprClean(ctx, key, sx - 1, sy - 8, 34, 34)) {
      fr(ctx, SLATE_LT, sx + 8, sy + 8, 16, 14);
    }
    el(ctx, `rgba(128,236,248,${(0.68 + 0.28 * p).toFixed(2)})`, sx + 16, sy + 5, 2.6, 2.6);
    drawGlow(ctx, sx + 16, sy + 5, 18 + p * 3, "66,198,217", 0.18 + 0.08 * p);
  }

  function drawZ6Brazier(ctx, sx, sy, r, c, t) {
    const f = (Math.floor((t || 0) * 8) + r * 3 + c) & 7, p = osc(t, 5.0, r * 0.9 + c * 0.7);
    drawShadow(ctx, sx + 16, sy + 28, 11, 4.5, 0.36);
    fr(ctx, SLATE_DK, sx + 9, sy + 22, 14, 5);
    fr(ctx, "#9c7428", sx + 10, sy + 21, 12, 2);
    if (!sprClean(ctx, "r7.brazier_l_" + f, sx + 3, sy - 11, 26, 40)) {
      fr(ctx, SLATE_DK, sx + 9, sy + 16, 14, 10);
      fr(ctx, P.br, sx + 7, sy + 12, 18, 6);
      el(ctx, `rgba(255,196,76,${(0.65 + 0.25 * p).toFixed(2)})`, sx + 16, sy + 8, 6, 7);
    }
    drawGlow(ctx, sx + 16, sy + 8, 28 + p * 5, "255,204,96", 0.22 + 0.08 * p);
  }

  function drawZ6Lantern(ctx, sx, sy, r, c, t) {
    const p = osc(t, 3.0, r + c * 0.7);
    drawShadow(ctx, sx + 16, sy + 28, 8, 3.5, 0.26);
    const lk = (c % 2 === 0) ? "r7.sol_lantern_l" : "r7.sol_lantern_r";
    sprClean(ctx, lk, sx, sy - 4, 32, 34);
    drawGlow(ctx, sx + 16, sy + 8, 22 + p * 4, "255,220,128", 0.20 + 0.08 * p);
  }

  function drawZ6Banner(ctx, sx, sy, r, c, t, it) {
    const sw = Math.round(Math.sin((t || 0) * 2.4 + c * 0.9) * 0.9);
    const isEm = it && it.color === "emerald";
    drawShadow(ctx, sx + 16, sy + 28, 8, 3, 0.28);
    fr(ctx, SLATE_DK, sx + 11, sy + 25, 10, 4);
    fr(ctx, P.brDk, sx + 15, sy - 11, 2, 36);
    fr(ctx, "#c89c44", sx + 13, sy - 12, 6, 2);
    sprClean(ctx, isEm ? "r7.rc_banner_g_0" : "r7.rc_banner_r_0", sx + 6 + sw, sy - 8, 20, 34);
    void r;
  }

  function drawZ6Fence(ctx, sx, sy, r, c, idx) {
    const fs = idx && idx.fenceSet;
    const wF = Boolean(fs && fs[(c - 1) + "," + r]), eF = Boolean(fs && fs[(c + 1) + "," + r]);
    const x0 = wF ? sx : sx + 3, x1 = eF ? sx + T : sx + T - 3;
    drawShadow(ctx, sx + 16, sy + 26, 15, 3, 0.24);
    fr(ctx, SLATE_DK, x0, sy + 18, x1 - x0, 6);
    fr(ctx, SLATE_LT, x0, sy + 14, x1 - x0, 4);
    fr(ctx, "#a87e30", x0, sy + 12, x1 - x0, 3);
    fr(ctx, "#e2c06e", x0, sy + 12, x1 - x0, 1);
    for (let bx = x0 + 4; bx < x1 - 2; bx += 8) fr(ctx, SLATE_HI, bx, sy + 15, 2, 7);
    if (!wF) { fr(ctx, SLATE_DK, sx + 2, sy + 9, 5, 17); fr(ctx, "#c89c44", sx + 3, sy + 9, 3, 2); }
    if (!eF) { fr(ctx, SLATE_DK, sx + T - 7, sy + 9, 5, 17); fr(ctx, "#c89c44", sx + T - 6, sy + 9, 3, 2); }
  }

  function drawZ6Prop(ctx, sx, sy, r, c, t, it) {
    const kd = (it && it.kind) || "gear_heap", h = tileHash(r, c, 877);
    drawShadow(ctx, sx + 16, sy + 27, 13, 4.5, 0.28);
    if (kd === "clock_bench") {
      if (!sprClean(ctx, "r7.desk_o", sx, sy - 2, 32, 32)) fr(ctx, P.brDk, sx + 4, sy + 12, 24, 14);
    } else if (kd === "clock_console") {
      // Régulateur horloger antique à orbe turquoise posé flush sur son socle
      const p = osc(t, 2.2, c * 0.8);
      if (!sprClean(ctx, "r7.rd_orb_b", sx + 6, sy - 6, 20, 34)) fr(ctx, P.br, sx + 10, sy + 4, 12, 20);
      drawGlow(ctx, sx + 16, sy + 4, 18 + p * 4, "66,198,217", 0.20 + 0.08 * p);
    } else if (kd === "clock_coil") {
      // Bobine d'induction antique en laiton pur posée flush sur socle d'ardoise
      const p = osc(t, 2.6, r * 0.7 + c * 0.9);
      fr(ctx, SLATE_DK, sx + 5, sy + 21, 22, 5);
      sprClean(ctx, "r7.clk_coil_3", sx + 5, sy, 22, 24);
      drawGlow(ctx, sx + 16, sy + 6, 16 + p * 4, P.sunRgb, 0.14 + 0.06 * p);
    } else if (kd === "clock_anvil") {
      fr(ctx, SLATE_DK, sx + 5, sy + 21, 22, 5);
      sprClean(ctx, "r7.clk_anvil_1", sx + 1, sy + 9, 30, 16);
    } else if (kd === "gear_heap") {
      fr(ctx, SLATE_DK, sx + 4, sy + 21, 24, 6);
      fr(ctx, SLATE_LT, sx + 5, sy + 20, 22, 4);
      drawGear(ctx, sx + 12, sy + 18, 9.5, 0.25, 1, osc(t, 1.5, c));
      drawGear(ctx, sx + 22, sy + 13, 7.5, -0.45, 1, osc(t, 1.5, r));
      el(ctx, P.brHi, sx + 12, sy + 18, 2.2, 2.2);
    } else if (kd === "crate_ruin" || kd === "crate") {
      sprClean(ctx, "r7.clk_crate_0", sx + 4, sy + 6, 24, 24);
    } else if (kd === "tablet_stack") {
      sprClean(ctx, "r7.table_o", sx + 1, sy + 4, 30, 26);
      sprClean(ctx, "r7.int_scroll_a", sx + 4, sy + 8, 13, 13);
      sprClean(ctx, "r7.int_scroll_b", sx + 15, sy + 10, 13, 13);
    } else if (kd === "bench") {
      sprClean(ctx, "r7.sol_bench_h", sx - 2, sy + 9, 36, 18);
    } else {
      sprClean(ctx, (h & 1) ? "r7.clk_crate_0" : "r7.sol_crate_w0", sx + 5, sy + 7, 22, 22);
    }
  }

  function drawZ6Sign(ctx, sx, sy, r, c) {
    drawShadow(ctx, sx + 16, sy + 27, 9, 3.5, 0.28);
    const h = tileHash(r, c, 211), k = h % 3 === 0 ? "r7.sign_dir_r" : h % 3 === 1 ? "r7.sign_dir_l" : "r7.sign_" + (h % 3);
    sprClean(ctx, k, sx + 2, sy + 1, 28, 28);
  }

  const Z6_DECALS = {
    pillars: (a) => drawZ6Pillar(a.ctx, a.sx, a.sy, a.r, a.c),
    statues: (a) => drawZ6Statue(a.ctx, a.sx, a.sy, a.r, a.c, a.t),
    braziers: (a) => drawZ6Brazier(a.ctx, a.sx, a.sy, a.r, a.c, a.t),
    lanterns: (a) => drawZ6Lantern(a.ctx, a.sx, a.sy, a.r, a.c, a.t),
    banners: (a) => drawZ6Banner(a.ctx, a.sx, a.sy, a.r, a.c, a.t, a.it),
    fences: (a) => drawZ6Fence(a.ctx, a.sx, a.sy, a.r, a.c, a.idx),
    signs: (a) => drawZ6Sign(a.ctx, a.sx, a.sy, a.r, a.c),
    props: (a) => drawZ6Prop(a.ctx, a.sx, a.sy, a.r, a.c, a.t, a.it)
  };

  function drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th) {
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks, idx = getLmIndex(s);
    if (lm) {
      if (lm.transmissionShafts) drawTransmissionShaftsInTile(ctx, sx, sy, r, c, t, lm.transmissionShafts);
      if (lm.floorGears) drawFloorGearsInTile(ctx, sx, sy, r, c, t, lm.floorGears);
      if (lm.horologyPlaza && isPathTile(tile)) drawHorologyPlazaInTile(ctx, sx, sy, r, c, t, lm.horologyPlaza);
    }
    const list = idx && idx.byKey[c + "," + r];
    if (list) {
      for (let i = 0; i < list.length; i++) {
        const fn = Z6_DECALS[list[i].type];
        if (fn) fn({ ctx, sx, sy, r, c, t, it: list[i].item, idx, th });
      }
    }
    // Toujours retourner true : interdit à drawSolarScatter de semer des fleurs dans Z6 !
    void th;
    return true;
  }

  /* === 5. STRUCTURES MONUMENTALES (128×128 À T=32, 0 SCI-FI, 0 VÉGÉTATION) === */
  const _structCache = Object.create(null);

  function getPendulumPavilionCanvas(b) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const rdy = (ready("r7.s_wall_f0") && ready("r7.w_wall_f0") && ready("r7.sol_pav_stone") && ready("r7.s_tower_full") &&
      ready("r7.w_pil_pair2") && ready("r7.sol_slate_arch") && ready("r7.w_bwin_0") && ready("r7.clk_pipe_v")) ? 1 : 0;
    const sig = `pp_v82h_${b.x0},${b.y0},${b.x1},${b.y1},${rdy}`;
    if (_structCache.pend && _structCache.pend.sig === sig) return _structCache.pend.canvas;
    if (!rdy) return null;
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5), fTop = 58;
    // Fond mural ardoise sombre identique aux murs voisins (zéro halo beige autour du toit)
    for (let ty = 0; ty < 64; ty += 32) {
      for (let tx = 0; tx < w; tx += 32) {
        const ki = ((tx / 32 | 0) + (ty / 32 | 0)) % 3;
        spr(o, "r7.s_wall_b" + ki, tx, ty, 32, 32);
      }
    }
    fr(o, "rgba(14,18,28,0.44)", 0, 0, w, 58);
    // Maçonnerie façade ardoise-ivoire propre sur la partie inférieure
    for (let ty = 52; ty < h; ty += 32) {
      for (let tx = 0; tx < w; tx += 32) {
        const ki = ((tx / 32 | 0) + (ty / 32 | 0)) % 3;
        spr(o, ty < 80 ? "r7.s_wall_b" + ki : "r7.w_wall_f" + ki, tx, ty, 32, 32);
      }
    }
    fr(o, "rgba(255,244,218,0.10)", 0, 52, w, h - 52);
    // Toiture antique en pierre grise/bronze + tourelle ardoise naturelle
    sprClean(o, "r7.sol_pav_stone", 0, 12, w, 58);
    sprClean(o, "r7.s_tower_full", cx - 24, 0, 48, 66);
    sprClean(o, "r7.crest_s_0", cx - 9, 18, 18, 18);
    sprClean(o, "r7.clk_bframe_t", 4, fTop - 2, w - 8, 6);
    // Doubles pilastres massifs aux angles + conduits laiton + fenêtres propres
    sprClean(o, "r7.w_pil_pair2", 0, fTop, 26, h - fTop);
    sprClean(o, "r7.w_pil_pair2", w - 26, fTop, 26, h - fTop);
    sprClean(o, "r7.w_bwin_0", 26, fTop + 14, 14, 18);
    sprClean(o, "r7.w_bwin_1", w - 40, fTop + 14, 14, 18);
    // Grande arche ouverte propre en ardoise pour le balancier oscillant
    sprClean(o, "r7.sol_slate_arch", cx - 26, h - 56, 52, 56);
    fr(o, "#101822", cx - 18, h - 46, 36, 44);
    sprClean(o, "r7.crest_w_0", cx - 10, fTop - 4, 20, 20);
    fr(o, "#c89c44", 0, h - 3, w, 1);
    fr(o, SLATE_DK, 0, h - 2, w, 2);
    _structCache.pend = { sig, canvas: cv };
    return cv;
  }

  function getTurbineTowerCanvas(b) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const rdy = (ready("r7.s_wall_f0") && ready("r7.w_wall_f0") && ready("r7.sol_pav_stone") && ready("r7.s_tower_rim") &&
      ready("r7.w_pil_pair2") && ready("r7.clk_eng_a") && ready("r7.clk_cond_v") && ready("r7.clk_pipe_box") &&
      ready("r7.floor_grate_0") && ready("r7.clk_furn_1")) ? 1 : 0;
    const sig = `tt_v82h_${b.x0},${b.y0},${b.x1},${b.y1},${rdy}`;
    if (_structCache.turb && _structCache.turb.sig === sig) return _structCache.turb.canvas;
    if (!rdy) return null;
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5), fTop = 58;
    // Fond mural ardoise sombre identique aux murs voisins (zéro halo beige autour du toit)
    for (let ty = 0; ty < 64; ty += 32) {
      for (let tx = 0; tx < w; tx += 32) {
        const ki = ((tx / 32 | 0) + (ty / 32 | 0)) % 3;
        spr(o, "r7.s_wall_b" + ki, tx, ty, 32, 32);
      }
    }
    fr(o, "rgba(14,18,28,0.44)", 0, 0, w, 58);
    for (let ty = 52; ty < h; ty += 32) {
      for (let tx = 0; tx < w; tx += 32) {
        const ki = ((tx / 32 | 0) + (ty / 32 | 0)) % 3;
        spr(o, ty < 80 ? "r7.s_wall_b" + ki : "r7.w_wall_f" + ki, tx, ty, 32, 32);
      }
    }
    fr(o, "rgba(255,244,218,0.10)", 0, 52, w, h - 52);
    sprClean(o, "r7.sol_pav_stone", 0, 12, w, 58);
    sprClean(o, "r7.s_tower_rim", cx - 24, 0, 48, 64);
    // Intérieur creux sombre de la tourelle avec grille fine (zéro carré flottant crest_w_2)
    el(o, "#101620", cx, 18, 12, 7);
    ctxGrateInside(o, cx - 10, 12, 20, 12);
    sprClean(o, "r7.clk_bframe_t", 4, fTop - 2, w - 8, 6);
    sprClean(o, "r7.w_pil_pair2", 0, fTop, 26, h - fTop);
    sprClean(o, "r7.w_pil_pair2", w - 26, fTop, 26, h - fTop);
    // Baie centrale mécanique + deux moteurs horlogers laiton bien dégagés
    sprClean(o, "r7.clk_pipe_box", cx - 32, fTop + 6, 64, h - fTop - 8);
    fr(o, "#121b24", cx - 26, fTop + 12, 52, h - fTop - 16);
    sprClean(o, "r7.clk_eng_a", 16, fTop + 12, 22, 46);
    sprClean(o, "r7.clk_eng_b", w - 38, fTop + 12, 22, 46);
    fr(o, "#c89c44", 0, h - 3, w, 1);
    fr(o, SLATE_DK, 0, h - 2, w, 2);
    _structCache.turb = { sig, canvas: cv };
    return cv;
  }
  function ctxGrateInside(o, x, y, gw, gh) {
    o.save(); o.beginPath(); o.ellipse(x + gw / 2, y + gh / 2, gw / 2, gh / 2, 0, 0, 6.2832); o.clip();
    sprClean(o, "r7.floor_grate_0", x, y - 2, gw, gh + 4);
    o.restore();
  }

  /* === 6. PILIERS D'ARCHES, CLOISONS D'ARDOISE & LAITON, MURS EXTÉRIEURS === */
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
    const b = pr.box, bw = (b.x1 - b.x0 + 1) * T, bh = (b.y1 - b.y0 + 1) * T;
    const ox = sx - (c - b.x0) * T, oy = sy - (r - b.y0) * T;
    const isBot = r === b.y1, isTop = r === b.y0;
    if (!spr(ctx, isTop ? "r7.s_ramp_t" : "r7.s_wall_f1", sx, sy, T, T)) fr(ctx, SLATE_MID, sx, sy, T, T);
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    sprClean(ctx, "r7.w_pil_pair2", ox + 4, oy + 6, bw - 8, bh - 10);
    ctx.restore();
    if (isTop) {
      fr(ctx, P.ivoryHi, sx, sy, T, 2);
      fr(ctx, "#a87e30", sx, sy + 2, T, 2);
    }
    if (isBot) {
      fr(ctx, SLATE_DK, sx, sy + T - 3, T, 3);
      fr(ctx, "#c89c44", sx, sy + T - 4, T, 1);
      const isInner = (pr.side === "L" && c === b.x1) || (pr.side === "R" && c === b.x0);
      if (isInner) {
        const p = osc(t, 2.4, pr.side === "L" ? 0 : 1.5);
        drawGlow(ctx, sx + (pr.side === "L" ? 26 : 6), sy + 14, 18 + p * 3, pr.style === "north" ? "66,198,217" : P.sunRgb, 0.16 + 0.06 * p);
      }
    }
    return true;
  }

  function drawDividerWallTile(ctx, sx, sy, r, c, dv) {
    const h = tileHash(r, c, 853);
    if (r === dv.y0) {
      // Couronnement en ardoise taillée + lisse en bronze antique sobre (zéro bande jaune fluo)
      if (!spr(ctx, "r7.s_ramp_t", sx, sy, T, T)) fr(ctx, SLATE_MID, sx, sy, T, T);
      fr(ctx, "rgba(255,244,218,0.06)", sx, sy, T, T);
      fr(ctx, P.ivoryHi, sx, sy + 1, T, 2);
      fr(ctx, SLATE_DK, sx, sy + 12, T, 4);
      fr(ctx, "#7a5b24", sx, sy + 18, T, 6);
      fr(ctx, "#b88a38", sx, sy + 19, T, 2);
      fr(ctx, "#d8b058", sx, sy + 19, T, 1);
      fr(ctx, "#8f6928", sx, sy + T - 3, T, 2);
      fr(ctx, SLATE_DK, sx, sy + T - 1, T, 1);
      if (c % 4 === 2) { fr(ctx, SLATE_DK, sx + 11, sy + 12, 10, 6); fr(ctx, "#c89c44", sx + 13, sy + 13, 6, 3); }
    } else {
      if (!spr(ctx, "r7.s_wall_f" + (h % 3), sx, sy, T, T)) fr(ctx, SLATE_MID, sx, sy, T, T);
      fr(ctx, "#a87e30", sx, sy, T, 1);
      fr(ctx, SLATE_DK, sx, sy + T - 3, T, 3);
      const slot = c % 4;
      if (slot === 1) {
        sprClean(ctx, "r7.s_bwin_0", sx + 8, sy + 6, 16, 18);
      } else if (slot === 2) {
        sprClean(ctx, "r7.floor_grate_0", sx + 7, sy + 6, 18, 18);
        fr(ctx, P.brDk, sx + 6, sy + 5, 20, 1);
        fr(ctx, P.brDk, sx + 6, sy + 24, 20, 1);
      } else if (slot === 3) {
        sprClean(ctx, (h & 1) ? "r7.crest_s_0" : "r7.crest_s_1", sx + 6, sy + 5, 20, 20);
      } else {
        sprClean(ctx, "r7.clk_pipe_v", sx + 11, sy + 1, 10, 28);
      }
    }
    return true;
  }

  function drawOuterGalleryWall(ctx, sx, sy, r, c, s) {
    const nW = solidWall(s, r - 1, c), sW = solidWall(s, r + 1, c), wW = solidWall(s, r, c - 1), eW = solidWall(s, r, c + 1);
    const s2W = solidWall(s, r + 2, c), h = tileHash(r, c, 947);
    if (!sW) {
      if (!spr(ctx, "r7.s_wall_f" + (h % 3), sx, sy, T, T)) fr(ctx, SLATE_MID, sx, sy, T, T);
      fr(ctx, P.ivoryHi, sx, sy, T, 2);
      fr(ctx, "#a87e30", sx, sy + 2, T, 1);
      fr(ctx, "rgba(10,14,22,0.48)", sx, sy + T - 3, T, 3);
      if (c % 5 === 2) sprClean(ctx, "r7.s_bwin_0", sx + 8, sy + 7, 16, 16);
      else if (c % 5 === 4) sprClean(ctx, "r7.floor_grate_0", sx + 8, sy + 8, 16, 16);
      if (!wW) fr(ctx, P.brDk, sx, sy, 2, T);
      if (!eW) fr(ctx, P.brDk, sx + T - 2, sy, 2, T);
    } else if (!s2W) {
      if (!spr(ctx, "r7.s_wall_b" + (h % 3), sx, sy, T, T)) fr(ctx, SLATE_DK, sx, sy, T, T);
      fr(ctx, "rgba(16,22,32,0.28)", sx, sy, T, T);
      if (!wW) { fr(ctx, P.ivoryHi, sx, sy, 2, T); fr(ctx, P.brDk, sx + 2, sy, 1, T); }
      if (!eW) { fr(ctx, SLATE_DK, sx + T - 2, sy, 2, T); }
    } else if (!nW || !wW || !eW) {
      if (!spr(ctx, "r7.s_wall_b" + (h % 3), sx, sy, T, T)) fr(ctx, SLATE_DK, sx, sy, T, T);
      fr(ctx, "rgba(14,18,28,0.34)", sx, sy, T, T);
      if (!nW) { fr(ctx, P.ivoryHi, sx, sy, T, 2); fr(ctx, "#a87e30", sx, sy + 2, T, 1); }
      if (!wW) { fr(ctx, P.ivoryHi, sx, sy, 2, T); fr(ctx, "#a87e30", sx + 2, sy, 1, T); }
      if (!eW) { fr(ctx, SLATE_DK, sx + T - 3, sy, 3, T); fr(ctx, P.brDk, sx + T - 4, sy, 1, T); }
    } else {
      if (!spr(ctx, "r7.s_wall_b" + (h % 3), sx, sy, T, T)) fr(ctx, SLATE_DK, sx, sy, T, T);
      const deep = ((r % 4 === 0 || c % 4 === 0) ? 0.36 : 0.48) + (h % 3) * 0.03;
      fr(ctx, `rgba(14,18,28,${deep.toFixed(2)})`, sx, sy, T, T);
      if (r % 4 === 2 && c % 4 === 2 && h % 2 === 0) {
        fr(ctx, "rgba(184,137,61,0.08)", sx + 12, sy + 12, 8, 8);
      }
    }
  }

  function drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) {
    if (s && isBorderExit(s, r, c)) return true;
    const lm = s && s.landmarks;
    if (lm) {
      if (lm.pendulumPavilion && inBox(lm.pendulumPavilion, c, r, 0)) {
        const b = lm.pendulumPavilion, cv = getPendulumPavilionCanvas(b);
        if (cv) {
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(cv, (c - b.x0) * T, (r - b.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
        } else spr(ctx, "r7.s_wall_f0", sx, sy, T, T);
        if (r >= b.y0 + 2 && (c === b.x0 + 1 || c === b.x0 + 2)) {
          const px0 = (b.x0 + 2) * T, py0 = (b.y0 + 2) * T + 10;
          const originX = sx + (px0 - c * T), originY = sy + (py0 - r * T);
          const swing = Math.sin((t || 0) * 2.2) * 0.34;
          ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
          drawGear(ctx, originX, originY, 9, -(t || 0) * 0.8, 0.94, osc(t, 2.2, 0));
          ctx.translate(originX, originY); ctx.rotate(swing);
          fr(ctx, P.brDk, -2, 0, 4, 40);
          fr(ctx, P.brHi, -1, 0, 2, 40);
          el(ctx, P.brDk, 0, 40, 9.5, 9.5);
          el(ctx, P.brLt, 0, 40, 7.0, 7.0);
          el(ctx, P.watHi, -1, 39, 3.0, 3.0);
          ctx.restore();
        }
        if (r === b.y1 - 1 && (c === b.x0 || c === b.x1)) {
          const sw = Math.round(Math.sin((t || 0) * 2.3 + c * 0.7) * 0.8);
          const bx = c === b.x0 ? sx + 2 + sw : sx + 10 + sw;
          sprClean(ctx, "r7.rc_banner_g_0", bx, sy + 2, 18, 26);
        }
        return true;
      }
      if (lm.turbineTower && inBox(lm.turbineTower, c, r, 0)) {
        const b = lm.turbineTower, cv = getTurbineTowerCanvas(b);
        if (cv) {
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(cv, (c - b.x0) * T, (r - b.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
        } else spr(ctx, "r7.s_wall_f0", sx, sy, T, T);
        if (r >= b.y0 + 2 && (c === b.x0 + 1 || c === b.x0 + 2)) {
          const bx = sx + ((b.x0 + 2) * T - c * T), by = sy + ((b.y0 + 3) * T - r * T);
          ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
          drawGear(ctx, bx - 10, by - 4, 17, (t || 0) * 0.9, 0.98, osc(t, 2.2, 0));
          drawGear(ctx, bx + 11, by + 6, 12, -(t || 0) * 1.24, 0.98, osc(t, 2.2, 1.4));
          ctx.globalAlpha = 0.24;
          sprClean(ctx, "r7.floor_grate_0", sx, sy, T, T);
          ctx.globalAlpha = 1;
          ctx.restore();
        }
        if (r === b.y1 - 1 && (c === b.x0 || c === b.x1)) {
          const sw = Math.round(Math.sin((t || 0) * 2.3 + c * 0.7 + 1.2) * 0.8);
          const bx = c === b.x0 ? sx + 0 + sw : sx + 14 + sw;
          sprClean(ctx, "r7.rc_banner_r_0", bx, sy + 2, 18, 26);
        }
        return true;
      }
      const pr = findArchPier(s, r, c);
      if (pr) return drawArchPierTile(ctx, sx, sy, r, c, pr, t);
      if (lm.galleryDividers) {
        for (let i = 0; i < lm.galleryDividers.length; i++) {
          const dv = lm.galleryDividers[i];
          if (r >= dv.y0 && r <= dv.y1) return drawDividerWallTile(ctx, sx, sy, r, c, dv);
        }
      }
    }
    drawOuterGalleryWall(ctx, sx, sy, r, c, s);
    void nW; void sW; void wW; void eW; void th;
    return true;
  }

  /* === 7. RELIEF : PASSAGES DORÉS / TURQUOISE === */
  function drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, ex) {
    if (tile === T_PASSAGE && ex && ex.psgInfo) {
      const t = (rc && rc.t) || 0, p = osc(t, 2.6, r * 0.5 + c * 0.6);
      if (ex.psgInfo.kind === "stair_up") drawGlow(ctx, sx + 16, sy + 16, 20, P.sunRgb, 0.16 + 0.06 * p);
      else if (ex.psgInfo.kind === "stair_down") drawGlow(ctx, sx + 16, sy + 16, 18, "66,198,217", 0.14 + 0.05 * p);
    }
    void th;
    return false;
  }

  /* === 8. ARCHES HORLOGÈRES SURPLOMBANTES (ANCRÉES SUR T=32, LAISSANT VOIR LES STATUES) === */
  function drawClockworkArch(ctx, ar, camX, camY, t, viewW) {
    const x0 = ar.x0 * T - camX, x1 = (ar.x1 + 1) * T - camX, pw = x1 - x0;
    const ay = ar.y0 * T - camY - 14, ah = 30, cx = (x0 + x1) * 0.5;
    if (x1 < -40 || x0 > (viewW || 448) + 40) return;
    fr(ctx, "rgba(18,22,30,0.28)", x0 + 64, ay + ah + 14, pw - 128, 12);
    for (let tx = x0, i = 0; tx < x1; tx += T, i++) {
      const tw = Math.min(T, x1 - tx);
      ctx.save(); ctx.beginPath(); ctx.rect(tx, ay, tw, ah); ctx.clip();
      if (!spr(ctx, "r7.s_ramp_t", tx, ay - 2, T, 12)) fr(ctx, SLATE_LT, tx, ay, T, 10);
      if (!spr(ctx, "r7.s_wall_f" + (i % 3), tx, ay + 8, T, 24)) fr(ctx, SLATE_MID, tx, ay + 8, T, 22);
      ctx.restore();
    }
    fr(ctx, P.ivoryHi, x0, ay, pw, 2);
    fr(ctx, "#a87e30", x0, ay + 2, pw, 2);
    fr(ctx, "#a87e30", x0, ay + ah - 4, pw, 2);
    fr(ctx, SLATE_DK, x0, ay + ah - 2, pw, 2);
    sprClean(ctx, "r7.crest_w_1", x0 + 24, ay + 6, 18, 18);
    sprClean(ctx, "r7.crest_w_1", x1 - 42, ay + 6, 18, 18);
    const p = osc(t, 2.0, ar.style === "north" ? 1.1 : 0);
    drawGear(ctx, cx, ay + 15, 17, (t || 0) * (ar.style === "north" ? -0.55 : 0.45), 0.96, p);
    el(ctx, SLATE_DK, cx, ay + 15, 10, 10);
    el(ctx, "#c89c44", cx, ay + 15, 8, 8);
    el(ctx, P.watLt, cx, ay + 15, 4.0, 4.0);
    drawGlow(ctx, cx, ay + 15, 38 + p * 5, ar.style === "north" ? "66,198,217" : P.sunRgb, 0.18 + 0.06 * p);
    const sw = Math.round(Math.sin((t || 0) * 2.4 + 0.4) * 0.8);
    sprClean(ctx, "r7.rc_banner_g_0", x0 + 40 + sw, ay + ah - 4, 16, 24);
    sprClean(ctx, "r7.rc_banner_r_0", x1 - 56 - sw, ay + ah - 4, 16, 24);
  }

  /* === 9. AMBIANCE : ARCHES, 4 OCULI, HALOS & ÉTINCELLES LAITON/CYAN === */
  function drawAtmosphere(rc, th) {
    if (!rc || !rc.ctx) return;
    const ctx = rc.ctx, s = rc.session, lm = s && s.landmarks;
    const w = rc.viewW || rc.VIEW_W || 448, h = rc.viewH || rc.VIEW_H || 352;
    const cx = rc.camX || 0, cy = rc.camY || 0, t = rc.t || 0;
    const p = osc(t, 2.1, 0.3);
    ctx.save();
    if (lm && lm.clockworkArches) {
      for (let i = 0; i < lm.clockworkArches.length; i++) {
        drawClockworkArch(ctx, lm.clockworkArches[i], cx, cy, t, w);
      }
    }
    fr(ctx, "rgba(18,32,46,0.08)", 0, 0, w, h);
    if (lm && lm.oculi) {
      for (let i = 0; i < lm.oculi.length; i++) {
        const oc = lm.oculi[i], ox = (oc.x + 0.5) * T - cx, oy = (oc.y + 0.5) * T - cy;
        const rad = (oc.r || 2.4) * T, po = osc(t, 1.6, i * 1.1);
        if (ox < -rad - 120 || ox > w + rad + 120 || oy < -rad - 240 || oy > h + rad + 80) continue;
        const bg = ctx.createLinearGradient(ox - 50, oy - 210, ox + 14, oy + rad * 0.4);
        bg.addColorStop(0, `rgba(255,244,196,${(0.16 + 0.04 * po).toFixed(2)})`);
        bg.addColorStop(0.55, `rgba(168,240,247,${(0.07 + 0.03 * po).toFixed(2)})`);
        bg.addColorStop(1, "rgba(255,244,196,0)");
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.moveTo(ox - rad * 0.52 - 46, oy - 210);
        ctx.lineTo(ox + rad * 0.32 - 46, oy - 210);
        ctx.lineTo(ox + rad * 0.68, oy + rad * 0.32);
        ctx.lineTo(ox - rad * 0.68, oy + rad * 0.32);
        ctx.closePath(); ctx.fill();
        drawGlow(ctx, ox, oy, rad * 0.80, "255,236,168", 0.12 + 0.04 * po);
      }
    }
    const idx = getLmIndex(s), L = idx ? idx.lights : [];
    for (let i = 0; i < L.length; i++) {
      const l = L[i], lx = l.x * T + 16 - cx, ly = l.y * T + 12 - cy;
      if (lx < -80 || lx > w + 80 || ly < -80 || ly > h + 80) continue;
      const pl = osc(t, 3.0, l.x * 0.7 + l.y * 0.5);
      drawGlow(ctx, lx, ly, 38 + pl * 5, "255,216,120", 0.18 + 0.06 * pl);
    }
    if (lm && lm.pendulumPavilion) {
      const b = lm.pendulumPavilion;
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y0 + 1.2) * T - cy, 66 + p * 6, "66,198,217", 0.13 + 0.04 * p);
    }
    if (lm && lm.turbineTower) {
      const b = lm.turbineTower;
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y0 + 1.2) * T - cy, 68 + p * 6, P.sunRgb, 0.16 + 0.05 * p);
    }
    if (lm && lm.horologyPlaza) {
      drawGlow(ctx, (lm.horologyPlaza.x + 0.5) * T - cx, (lm.horologyPlaza.y + 0.5) * T - cy, 78 + p * 6, P.sunRgb, 0.12 + 0.04 * p);
    }
    // Étincelles de laiton & buée hydraulique turquoise (aucune particule verte végétale)
    for (let i = 0; i < 16; i++) {
      const sd = (i * 2654435761) >>> 0, tw = osc(t, 1.5 + (i % 4) * 0.35, sd & 63);
      if (tw < 0.24) continue;
      const x = (((sd % w) + t * (6 + (i % 3) * 2) + Math.sin(t * 1.2 + i) * 4 - cx * 0.26) % w + w) % w;
      const y = ((((sd >>> 10) % h) + t * (i % 2 === 0 ? 3 : -3) - cy * 0.26) % h + h) % h;
      ctx.fillStyle = (i & 1)
        ? `rgba(168,240,247,${Math.min(0.64, (tw - 0.2) * 0.78).toFixed(2)})`
        : `rgba(255,232,152,${Math.min(0.76, (tw - 0.2) * 0.85).toFixed(2)})`;
      ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
    }
    ctx.restore();
    void th;
  }

  RS.registerZone("ruines_engrenages", {
    drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere, replaceAtmosphere: true
  });

  WE.RUINES_ENGRENAGES = {
    VERSION: "V8.2-v82g",
    drawWaterwheelsInTile, drawTurbineSpoutsInTile, drawTransmissionShaftsInTile,
    drawFloorGearsInTile, drawHorologyPlazaInTile,
    getPendulumPavilionCanvas, getTurbineTowerCanvas,
    drawArchPierTile, drawDividerWallTile, drawClockworkArch,
    drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere
  };
})();
