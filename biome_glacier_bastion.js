/* ============================================================================
   BIOME 6 — GLACIER : BASTION DE GIVRE (Z7, v79x Grand Arc)
   Forteresse cernée de douves gelées (38×38) : 4 ponts fortifiés, 4 tours 4×4
   (canvas 64×64), remparts crénelés, Grand Portail Nord (r=0, c=16..22),
   Cour d'Honneur + Rosace Polaire, Halte de la Garde SE, props & atmosphère.
   ============================================================================ */
(() => {
  "use strict";
  const WE = (window._WE = window._WE || {});
  const GH = WE._glacierRenderHelpers;
  if (!GH) return;

  const T = WE.TILE_PX || 32;
  const T_WALL = WE.T_WALL !== undefined ? WE.T_WALL : 2;
  const T_HAZARD = WE.T_HAZARD !== undefined ? WE.T_HAZARD : 4;
  const T_BRIDGE = WE.T_BRIDGE !== undefined ? WE.T_BRIDGE : 5;
  const T_GRASS = WE.T_GRASS !== undefined ? WE.T_GRASS : 3;
  const { spr, sprClean, drawGlow, drawShadow, osc, tileHash, isWall, getCell, drawCrystal } = GH;

  const P = {
    mt0: "#0b223d", mt1: "#123458", mt2: "#1c4d7a", mt3: "#2b6ca0",
    sn0: "#f4faff", sn1: "#d6eaf8", snSh: "rgba(14,32,58,0.38)",
    ic0: "#9edaf8", ic1: "#529ed4", ic2: "#2c6191", ic3: "#163554", icHi: "#eaf8ff",
    st0: "#18283b", st1: "#2b425c", st2: "#446384", st3: "#6789ab", stHi: "#b4d2ea",
    rf0: "#16263d", rf1: "#243d61", rf2: "#3b5f8c", iron: "#19222e",
    gold: "#eab308", goldHi: "#fef08a", goldDk: "#9a6c12",
    ry0: "#173c73", ry1: "#255aa3", auC: "#22d3ee",
    wd0: "#2b1910", wd2: "#7d5034", wm0: "#78350f", wm1: "#ea580c", wmHi: "#fef08a"
  };

  const fr = (ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h)); };
  const el = (ctx, col, x, y, rx, ry) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); };
  const tri = (ctx, col, x1, y1, x2, y2, x3, y3) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); ctx.fill(); };
  const inBox = (b, c, r) => Boolean(b && c >= b.x0 && c <= b.x1 && r >= b.y0 && r <= b.y1);
  const findBox = (ls, r, c) => { if (!ls) return null; for (let i = 0; i < ls.length; i++) if (inBox(ls[i], c, r)) return ls[i]; return null; };
  const isMoat = (s, r, c) => { const t = getCell(s, r, c); return t === T_HAZARD || t === T_BRIDGE; };

  function isEdgeOpening(s, r, c) {
    if (!s || !s.grid) return false;
    const last = s.grid.length - 1;
    return (r === last && c >= 13 && c <= 15) || (c === last && r >= 18 && r <= 20);
  }
  const isWestCaveArch = (r, c) => c === 0 && r >= 18 && r <= 20;

  const _idxCache = typeof WeakMap === "function" ? new WeakMap() : null;
  function getBastionIdx(lm) {
    if (!lm) return null;
    if (_idxCache && _idxCache.has(lm)) return _idxCache.get(lm);
    const props = Object.create(null), crystals = Object.create(null);
    for (const it of lm.bastionProps || []) if (it && Number.isFinite(it.x) && Number.isFinite(it.y)) (props[it.x + "," + it.y] = props[it.x + "," + it.y] || []).push(it);
    for (const it of lm.crystals || []) if (it && Number.isFinite(it.x) && Number.isFinite(it.y)) (crystals[it.x + "," + it.y] = crystals[it.x + "," + it.y] || []).push(it);
    const out = { props, crystals };
    if (_idxCache) _idxCache.set(lm, out);
    return out;
  }

  /* 1. DOUVES GELÉES */
  function drawMoatTile(ctx, sx, sy, r, c, t, s) {
    const nM = isMoat(s, r - 1, c), sM = isMoat(s, r + 1, c), wM = isMoat(s, r, c - 1), eM = isMoat(s, r, c + 1);
    const h = tileHash(r, c, 541), p = osc(t, 1.5, r * 0.42 + c * 0.37);
    fr(ctx, (!nM || !sM) ? P.mt1 : ((r + c) & 1) ? P.mt0 : P.mt1, sx, sy, T, T);
    el(ctx, (h & 1) ? P.mt2 : P.mt3, sx + 16, sy + 16, 15, 13);
    fr(ctx, "rgba(155,220,255,0.10)", sx + 2, sy + 2, T - 4, T - 4);
    if ((h % 3) === 0) {
      ctx.save(); ctx.strokeStyle = "rgba(196,238,255,0.28)"; ctx.lineWidth = 1;
      const fx = sx + 5 + (h % 9), fy = sy + 6 + ((h >>> 3) % 8);
      ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + 9, fy + 6); ctx.lineTo(fx + 16, fy + 3);
      ctx.moveTo(fx + 9, fy + 6); ctx.lineTo(fx + 12, fy + 14); ctx.stroke(); ctx.restore();
    }
    if ((h % 5) === 0 || p > 0.72) {
      fr(ctx, `rgba(226,248,255,${(0.14 + 0.16 * p).toFixed(2)})`, sx + 5 + (h % 12), sy + 9 + ((h >>> 2) % 10), 10, 2);
      fr(ctx, `rgba(255,255,255,${(0.10 + 0.12 * p).toFixed(2)})`, sx + 7 + (h % 10), sy + 9 + ((h >>> 2) % 10), 4, 1);
    }
    if (!nM) {
      fr(ctx, P.st0, sx, sy, T, 9); fr(ctx, P.st2, sx, sy + 1, T, 5); fr(ctx, P.sn0, sx, sy, T, 2);
      for (let x = 0; x < T; x += 8) fr(ctx, P.st0, sx + x, sy + 1, 1, 6);
      fr(ctx, P.icHi, sx, sy + 6, T, 1);
      for (let ix = 3; ix < T; ix += 7) {
        const len = 3 + (tileHash(r, c + ix, 619) % 5);
        fr(ctx, P.ic0, sx + ix, sy + 7, 2, Math.max(2, len - 1)); fr(ctx, P.icHi, sx + ix, sy + 7, 1, 2);
      }
      fr(ctx, "rgba(8,22,42,0.42)", sx, sy + 9, T, 4);
    }
    if (!sM) { fr(ctx, "rgba(8,22,42,0.34)", sx, sy + T - 6, T, 2); fr(ctx, P.auC, sx, sy + T - 4, T, 1); fr(ctx, P.sn1, sx, sy + T - 3, T, 3); }
    if (!wM) { fr(ctx, P.st0, sx, sy, 3, T); fr(ctx, P.icHi, sx + 3, sy, 1, T); fr(ctx, P.ic2, sx + 4, sy, 3, T); }
    if (!eM) { fr(ctx, P.ic2, sx + T - 7, sy, 3, T); fr(ctx, P.icHi, sx + T - 4, sy, 1, T); fr(ctx, P.st0, sx + T - 3, sy, 3, T); }
  }

  function drawCarpetStrip(ctx, sx, sy, r, c, horiz) {
    if (!horiz && c === 19) {
      fr(ctx, P.goldDk, sx + 4, sy, T - 8, T); fr(ctx, P.gold, sx + 5, sy, T - 10, T);
      fr(ctx, P.ry0, sx + 7, sy, T - 14, T); fr(ctx, P.ry1, sx + 9, sy, T - 18, T);
      if ((r & 1) === 0) fr(ctx, "rgba(254,240,138,0.34)", sx + 14, sy + 12, 4, 8);
    } else if (horiz && r === 19) {
      fr(ctx, P.goldDk, sx, sy + 4, T, T - 8); fr(ctx, P.gold, sx, sy + 5, T, T - 10);
      fr(ctx, P.ry0, sx, sy + 7, T, T - 14); fr(ctx, P.ry1, sx, sy + 9, T, T - 18);
      if ((c & 1) === 0) fr(ctx, "rgba(254,240,138,0.34)", sx + 12, sy + 14, 8, 4);
    }
  }
  const drawFinial = (ctx, x, y) => { fr(ctx, P.st0, x, y, 7, 7); fr(ctx, P.gold, x + 1, y + 1, 5, 5); fr(ctx, P.icHi, x + 2, y + 2, 3, 3); };

  /* 2. PONTS FORTIFIÉS */
  function drawBastionBridgeTile(ctx, sx, sy, r, c, t, s) {
    drawMoatTile(ctx, sx, sy, r, c, t, s);
    const meta = findBox(s.landmarks && s.landmarks.bridges, r, c);
    const horiz = meta ? meta.orient === "h" : (c < 14 || c > 24);
    const nH = getCell(s, r - 1, c) === T_HAZARD, sH = getCell(s, r + 1, c) === T_HAZARD;
    const wH = getCell(s, r, c - 1) === T_HAZARD, eH = getCell(s, r, c + 1) === T_HAZARD;
    if (!spr(ctx, "g6.f_ice_" + (tileHash(r, c, 709) & 3), sx, sy, T, T)) fr(ctx, P.st3, sx, sy, T, T);
    fr(ctx, "rgba(186,226,252,0.22)", sx, sy, T, T);
    fr(ctx, "rgba(22,48,78,0.28)", sx, sy + 15, T, 1); fr(ctx, "rgba(22,48,78,0.28)", sx + 15, sy, 1, T);
    drawCarpetStrip(ctx, sx, sy, r, c, horiz);
    const vEnd = getCell(s, r - 1, c) !== T_BRIDGE || getCell(s, r + 1, c) !== T_BRIDGE;
    const hEnd = getCell(s, r, c - 1) !== T_BRIDGE || getCell(s, r, c + 1) !== T_BRIDGE;
    if (wH) { fr(ctx, P.st0, sx, sy, 6, T); fr(ctx, P.st2, sx + 1, sy, 4, T); fr(ctx, P.stHi, sx + 1, sy + 2, 2, 10); fr(ctx, P.stHi, sx + 1, sy + 20, 2, 10); fr(ctx, P.sn0, sx + 1, sy, 4, 2); if (vEnd) drawFinial(ctx, sx, getCell(s, r - 1, c) !== T_BRIDGE ? sy : sy + T - 7); }
    if (eH) { fr(ctx, P.st0, sx + T - 6, sy, 6, T); fr(ctx, P.st2, sx + T - 5, sy, 4, T); fr(ctx, P.stHi, sx + T - 3, sy + 2, 2, 10); fr(ctx, P.stHi, sx + T - 3, sy + 20, 2, 10); fr(ctx, P.sn0, sx + T - 5, sy, 4, 2); if (vEnd) drawFinial(ctx, sx + T - 7, getCell(s, r - 1, c) !== T_BRIDGE ? sy : sy + T - 7); }
    if (nH) { fr(ctx, P.st0, sx, sy, T, 6); fr(ctx, P.st2, sx, sy + 1, T, 4); fr(ctx, P.sn0, sx + 2, sy, 10, 2); fr(ctx, P.sn0, sx + 20, sy, 10, 2); if (hEnd) drawFinial(ctx, getCell(s, r, c - 1) !== T_BRIDGE ? sx : sx + T - 7, sy); }
    if (sH) { fr(ctx, P.st0, sx, sy + T - 6, T, 6); fr(ctx, P.st2, sx, sy + T - 5, T, 4); fr(ctx, P.stHi, sx + 2, sy + T - 5, 10, 1); fr(ctx, P.stHi, sx + 20, sy + T - 5, 10, 1); if (hEnd) drawFinial(ctx, getCell(s, r, c - 1) !== T_BRIDGE ? sx : sx + T - 7, sy + T - 7); }
  }

  /* 3. DALLES ROYALES (COUR D'HONNEUR & PARVIS) */
  function drawRoyalTile(ctx, sx, sy, r, c, s) {
    const onNS = c >= 18 && c <= 20, onEW = r >= 18 && r <= 20, chk = ((r + c) & 1) === 0;
    if (!spr(ctx, chk ? "g6.f_ice_0" : "g6.f_snow_0", sx, sy, T, T)) fr(ctx, chk ? "#c6dff2" : "#daeefa", sx, sy, T, T);
    fr(ctx, chk ? "rgba(182,220,248,0.20)" : "rgba(232,246,255,0.24)", sx, sy, T, T);
    fr(ctx, "rgba(24,48,78,0.20)", sx, sy + T - 1, T, 1); fr(ctx, "rgba(24,48,78,0.20)", sx + T - 1, sy, 1, T);
    if ((tileHash(r, c, 811) % 9) === 0) fr(ctx, "rgba(255,255,255,0.26)", sx + 3, sy + 2, 10, 2);
    if ((onNS && ((r >= 1 && r <= 6) || (r >= 11 && r <= 27))) || (onEW && c >= 10 && c <= 28)) {
      if (onNS && c === 19) drawCarpetStrip(ctx, sx, sy, r, c, false);
      else if (onEW && r === 19) drawCarpetStrip(ctx, sx, sy, r, c, true);
      else {
        if (onNS && c === 18) fr(ctx, "rgba(234,179,8,0.24)", sx, sy, 2, T);
        if (onNS && c === 20) fr(ctx, "rgba(234,179,8,0.24)", sx + T - 2, sy, 2, T);
        if (onEW && r === 18) fr(ctx, "rgba(234,179,8,0.24)", sx, sy, T, 2);
        if (onEW && r === 20) fr(ctx, "rgba(234,179,8,0.24)", sx, sy + T - 2, T, 2);
      }
    }
    if (isWall(s, r - 1, c)) { fr(ctx, "rgba(12,28,48,0.34)", sx, sy, T, 5); fr(ctx, "rgba(12,28,48,0.14)", sx, sy + 5, T, 4); }
    return true;
  }

  function drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, s) {
    if (!s) return false;
    const t = (rc && rc.t) || 0, lm = s.landmarks || {};
    if (tile === T_HAZARD) { drawMoatTile(ctx, sx, sy, r, c, t, s); return true; }
    if (tile === T_BRIDGE) { drawBastionBridgeTile(ctx, sx, sy, r, c, t, s); return true; }
    if (tile === T_WALL || tile === T_GRASS) return false;
    if ((lm.courtyard && inBox(lm.courtyard, c, r)) || (lm.citadelGate && c >= lm.citadelGate.parvisX0 && c <= lm.citadelGate.parvisX1 && r >= 1 && r <= lm.citadelGate.parvisY1)) return drawRoyalTile(ctx, sx, sy, r, c, s);
    void nb; return false;
  }

  /* 4. TOURS D'ANGLE MONUMENTALES 4×4 (canvas offscreen 64×64) */
  let _towerCanvas = null;
  function buildTowerCanvas() {
    if (typeof document === "undefined") return null;
    const cvs = document.createElement("canvas"); cvs.width = 64; cvs.height = 64;
    const g = cvs.getContext("2d"); if (!g) return null;
    g.imageSmoothingEnabled = false;
    const px = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
    px(2, 58, 60, 6, P.snSh); px(3, 52, 58, 9, P.st0); px(5, 53, 54, 6, P.st1); px(5, 53, 54, 1, P.stHi);
    px(7, 18, 50, 35, P.st0); px(9, 19, 46, 33, P.st1);
    for (let y = 20; y < 52; y += 5) {
      px(9, y, 46, 1, P.st0);
      for (let x = 9 + (((y / 5) & 1) * 5); x < 53; x += 10) {
        const w = Math.min(9, 54 - x);
        px(x, y + 1, w, 4, ((x + y) & 1) ? P.st2 : P.st1); px(x, y + 1, w, 1, P.st3);
      }
    }
    px(4, 24, 7, 30, P.st0); px(5, 25, 5, 28, P.st2); px(5, 25, 2, 28, P.st3); px(4, 23, 7, 2, P.sn0);
    px(53, 24, 7, 30, P.st0); px(54, 25, 5, 28, P.st2); px(57, 25, 2, 28, P.st0); px(53, 23, 7, 2, P.sn0);
    px(4, 12, 56, 8, P.st0); px(5, 13, 54, 6, P.st2);
    for (let x = 6; x < 58; x += 6) px(x, 18, 3, 2, P.st0);
    for (let x = 4; x < 58; x += 8) { px(x, 7, 5, 6, P.st0); px(x + 1, 8, 3, 4, P.st3); px(x, 6, 5, 2, P.sn0); }
    px(5, 12, 54, 1, P.stHi);
    for (let y = 1; y <= 10; y++) {
      const hw = Math.round(6 + y * 2.2);
      px(32 - hw, y, hw * 2, 1, P.rf0); px(32 - hw + 1, y, hw * 2 - 2, 1, y <= 4 ? P.sn0 : y <= 7 ? P.rf2 : P.rf1); px(32 - hw + 2, y, 2, 1, P.sn1);
    }
    px(30, 0, 4, 4, P.gold); px(31, 0, 2, 2, P.goldHi);
    px(29, 24, 6, 9, P.st0); px(30, 25, 4, 7, P.auC); px(31, 26, 2, 5, P.icHi);
    px(17, 36, 5, 8, P.st0); px(18, 37, 3, 6, P.wm1); px(18, 37, 2, 3, P.wmHi);
    px(42, 36, 5, 8, P.st0); px(43, 37, 3, 6, P.wm1); px(43, 37, 2, 3, P.wmHi);
    px(25, 36, 14, 2, P.gold); px(27, 38, 10, 12, P.ry0); px(28, 39, 8, 9, P.ry1);
    px(31, 40, 2, 6, P.goldHi); px(29, 42, 6, 2, P.goldHi);
    px(5, 56, 13, 3, P.sn1); px(7, 55, 8, 2, P.sn0); px(46, 56, 13, 3, P.sn1); px(49, 55, 8, 2, P.sn0);
    return (_towerCanvas = cvs);
  }

  function drawCornerTowerWall(ctx, sx, sy, r, c, t, tw) {
    const lx = c - tw.x0, ly = r - tw.y0, cvs = _towerCanvas || buildTowerCanvas();
    fr(ctx, P.mt1, sx, sy, T, T);
    if (cvs) { const pr = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(cvs, lx * 16, ly * 16, 16, 16, sx, sy, T, T); ctx.imageSmoothingEnabled = pr; }
    else fr(ctx, ly === 0 ? P.st3 : P.st1, sx, sy, T, T);
    const p = osc(t, 2.8, tw.x0 * 0.3 + tw.y0 * 0.5);
    if (lx === 1 && ly === 1) drawGlow(ctx, sx + 26, sy + 26, 20 + p * 3, "56,214,248", 0.22 + 0.08 * p);
    if (lx === 1 && ly === 2) drawGlow(ctx, sx + 10, sy + 18, 16 + p * 2, "255,190,78", 0.18 + 0.06 * p);
    if (lx === 2 && ly === 2) drawGlow(ctx, sx + 22, sy + 18, 16 + p * 2, "255,190,78", 0.18 + 0.06 * p);
    return true;
  }

  /* 5. REMPARTS CRÉNELÉS & GRAND PORTAIL MONUMENTAL */
  function drawRampartWall(ctx, sx, sy, r, c, t, s, rm) {
    const wn = isWall(s, r - 1, c), ws = isWall(s, r + 1, c), ww = isWall(s, r, c - 1), we = isWall(s, r, c + 1);
    const h = tileHash(r, c, 947);
    const isJamb = ((r === rm.y0 || r === rm.y0 + 1 || r === rm.y1 - 1 || r === rm.y1) && (c === rm.gateNorthX0 - 1 || c === rm.gateNorthX1 + 1))
      || ((c === rm.x0 || c === rm.x0 + 1 || c === rm.x1 - 1 || c === rm.x1) && (r === rm.gateWestY0 - 1 || r === rm.gateWestY1 + 1));
    fr(ctx, P.st0, sx, sy, T, T); fr(ctx, !ws ? P.st1 : P.st2, sx + 1, sy + 1, T - 2, T - 2);
    for (let y = 0; y < T; y += 8) {
      fr(ctx, P.st0, sx, sy + y, T, 1);
      for (let x = ((y / 8 + r) & 1) * 8; x < T; x += 16) fr(ctx, P.st0, sx + x, sy + y + 1, 1, 7);
      if (y === 8 || y === 16) fr(ctx, "rgba(180,210,234,0.18)", sx, sy + y + 1, T, 1);
    }
    if (!wn) {
      fr(ctx, P.stHi, sx, sy, T, 2);
      fr(ctx, P.st0, sx + 1, sy, 10, 6); fr(ctx, P.st3, sx + 2, sy + 1, 8, 4); fr(ctx, P.sn0, sx + 1, sy, 10, 2);
      fr(ctx, P.st0, sx + 19, sy, 10, 6); fr(ctx, P.st3, sx + 20, sy + 1, 8, 4); fr(ctx, P.sn0, sx + 19, sy, 10, 2);
    }
    if (!ws) {
      fr(ctx, P.st0, sx, sy + T - 3, T, 3); fr(ctx, P.icHi, sx, sy, T, 2);
      if ((h % 2) === 0) { const ix = sx + 6 + (h % 16); fr(ctx, P.ic0, ix, sy + 2, 2, 4 + (h % 4)); fr(ctx, P.icHi, ix, sy + 2, 1, 2); }
    }
    if (!ww) fr(ctx, "rgba(220,244,255,0.34)", sx, sy, 2, T);
    if (!we) fr(ctx, "rgba(10,22,38,0.48)", sx + T - 2, sy, 2, T);
    if (isJamb) {
      fr(ctx, P.goldDk, sx + 12, sy, 8, T); fr(ctx, P.gold, sx + 13, sy, 6, T); fr(ctx, P.ry0, sx + 14, sy + 2, 4, T - 4);
      fr(ctx, `rgba(125,211,252,${(0.55 + 0.3 * osc(t, 2.6, c * 0.7 + r * 0.5)).toFixed(2)})`, sx + 15, sy + 6, 2, 6);
    } else if (!ws && (h % 3) === 0) { fr(ctx, P.st0, sx + 14, sy + 10, 4, 10); fr(ctx, P.mt1, sx + 15, sy + 11, 2, 8); }
    return true;
  }

  function drawGrandNorthPortal(ctx, sx, sy, r, c, t) {
    const off = c - 19, p = osc(t, 2.3, off * 0.45), bf = Math.floor((t || 0) * 7) & 7;
    fr(ctx, P.st0, sx, sy, T, T);
    if (off === -3 || off === 3) {
      fr(ctx, P.st1, sx + 2, sy, T - 4, T); fr(ctx, P.st3, sx + 5, sy + 2, 5, T - 4); fr(ctx, P.gold, sx + 12, sy + 4, 8, T - 6); fr(ctx, P.sn0, sx + 1, sy, T - 2, 3);
      sprClean(ctx, "g6.cry_tall_" + (bf & 3), sx + (off < 0 ? 3 : 12), sy + 2, 17, 29); return true;
    }
    if (off === -2 || off === 2) {
      fr(ctx, P.st2, sx + 1, sy, T - 2, T); fr(ctx, P.goldDk, sx + 1, sy, T - 2, 4); fr(ctx, P.sn0, sx, sy, T, 2);
      sprClean(ctx, "g6.brazier_" + bf, sx + (off < 0 ? 6 : 10), sy + 4, 16, 26);
      drawGlow(ctx, sx + 16, sy + 12, 24 + p * 4, "255,184,78", 0.24 + 0.08 * p); return true;
    }
    const ag = ctx.createLinearGradient(sx, sy, sx, sy + T);
    ag.addColorStop(0, "rgba(12,32,58,0.92)"); ag.addColorStop(0.35, `rgba(52,211,153,${(0.34 + 0.16 * p).toFixed(2)})`);
    ag.addColorStop(0.75, `rgba(129,140,248,${(0.32 + 0.16 * p).toFixed(2)})`); ag.addColorStop(1, "rgba(12,26,48,0.88)");
    fr(ctx, "#09182b", sx, sy, T, T); ctx.fillStyle = ag; ctx.fillRect(sx, sy + (off === 0 ? 5 : 9), T, T - (off === 0 ? 5 : 9));
    fr(ctx, P.st2, sx, sy, T, off === 0 ? 6 : 10); fr(ctx, P.gold, sx, sy + (off === 0 ? 5 : 9), T, 2); fr(ctx, P.icHi, sx, sy + 1, T, 2);
    if (off === -1) { fr(ctx, P.st1, sx, sy, 7, T); fr(ctx, P.gold, sx + 6, sy + 9, 2, T - 9); }
    else if (off === 1) { fr(ctx, P.st1, sx + T - 7, sy, 7, T); fr(ctx, P.gold, sx + T - 8, sy + 9, 2, T - 9); }
    else {
      fr(ctx, P.st1, sx + 8, sy, 16, 11); fr(ctx, P.gold, sx + 10, sy + 1, 12, 2);
      ctx.save(); ctx.fillStyle = `rgba(186,246,255,${(0.75 + 0.25 * p).toFixed(2)})`;
      ctx.beginPath(); ctx.moveTo(sx + 16, sy + 1); ctx.lineTo(sx + 21, sy + 7); ctx.lineTo(sx + 16, sy + 13); ctx.lineTo(sx + 11, sy + 7); ctx.closePath(); ctx.fill(); ctx.restore();
      drawGlow(ctx, sx + 16, sy + 12, 28 + p * 5, "52,211,153", 0.26 + 0.1 * p);
    }
    void r; return true;
  }

  function drawOuterCliffWall(ctx, sx, sy, r, c, t, s, idx) {
    const wn = isWall(s, r - 1, c), ws = isWall(s, r + 1, c), s2W = isWall(s, r + 2, c), ww = isWall(s, r, c - 1), we = isWall(s, r, c + 1);
    const cb = findBox(s.landmarks && s.landmarks.cliffHeights, r, c), hC = cb ? Math.max(2, Math.min(4, cb.h)) : 3;
    const pref = hC >= 4 ? "g6.icliff_h" : (c % 6 >= 3 ? "g6.icliff_b" : "g6.icliff");
    const col = !ww ? "l" : !we ? "r" : "", row = !ws ? "f" : !s2W ? "b" : !wn ? "t" : "m";
    fr(ctx, P.ic3, sx, sy, T, T);
    if (!spr(ctx, `${pref}_${row}${col}`, sx, sy, T, T) && !spr(ctx, `${pref}_m`, sx, sy, T, T)) fr(ctx, !ws ? P.ic2 : !s2W ? P.ic1 : P.ic0, sx, sy, T, T);
    if (!wn) fr(ctx, P.sn0, sx, sy, T, 2);
    if (!ww) fr(ctx, "rgba(218,244,255,0.34)", sx, sy, 2, T);
    if (!we) fr(ctx, "rgba(16,38,66,0.44)", sx + T - 2, sy, 2, T);
    if (!ws) fr(ctx, P.ic2, sx, sy + T - 3, T, 3);
    const crys = idx && idx.crystals[c + "," + r];
    if (crys) for (let i = 0; i < crys.length; i++) drawCrystal(ctx, sx, sy, r, c, t, crys[i], "glacier_citadelle");
    return true;
  }

  function drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s) {
    if (!s || isEdgeOpening(s, r, c) || isWestCaveArch(r, c)) return false;
    const lm = s.landmarks || {};
    if (r === 0 && c >= 16 && c <= 22) return drawGrandNorthPortal(ctx, sx, sy, r, c, t);
    const tw = findBox(lm.bastionTowers, r, c);
    if (tw) return drawCornerTowerWall(ctx, sx, sy, r, c, t, tw);
    if (lm.ramparts && inBox(lm.ramparts, c, r)) return drawRampartWall(ctx, sx, sy, r, c, t, s, lm.ramparts);
    void nW; void sW; void wW; void eW;
    return drawOuterCliffWall(ctx, sx, sy, r, c, t, s, getBastionIdx(lm));
  }

  function drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s) {
    if (!s || isEdgeOpening(s, r, c) || isWestCaveArch(r, c)) return false;
    const lm = s.landmarks || {}, tw = findBox(lm.bastionTowers, r, c);
    if (tw && c === tw.x0 + 1 && r === tw.y0) {
      const fl = Math.sin((t || 0) * 4.2 + tw.x0 * 0.4 + tw.y0 * 0.2) * 2.5;
      fr(ctx, P.iron, sx + 30, sy - 14, 2, 16);
      tri(ctx, P.ry1, sx + 32, sy - 13, sx + 48 + fl, sy - 9, sx + 32, sy - 5);
      tri(ctx, P.goldHi, sx + 32, sy - 11, sx + 40 + fl * 0.6, sy - 9, sx + 32, sy - 7);
      return false;
    }
    if (lm.ramparts && inBox(lm.ramparts, c, r) && !isWall(s, r - 1, c)) { fr(ctx, P.sn0, sx + 2, sy - 2, 10, 3); fr(ctx, P.sn0, sx + 20, sy - 2, 10, 3); }
    void nW; void sW; void wW; void eW; return false;
  }

  /* 6. ROSACE POLAIRE, HALTE DE LA GARDE & PROPS */
  function drawPolarRose(ctx, sx, sy, t) {
    const cx = sx + 16, cy = sy + 16, p = osc(t, 1.9, 0.3);
    ctx.save(); drawGlow(ctx, cx, cy, 60, "56,214,248", 0.14 + 0.07 * p); el(ctx, "rgba(18,46,82,0.44)", cx, cy, 42, 30);
    ctx.strokeStyle = P.gold; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(cx, cy, 40, 28, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = `rgba(125,211,252,${(0.58 + 0.28 * p).toFixed(2)})`; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(cx, cy, 28, 20, 0, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = i * (Math.PI / 4) + (t || 0) * 0.05, len = (i & 1) ? 20 : 36;
      ctx.strokeStyle = (i & 1) ? "rgba(186,242,255,0.68)" : "rgba(254,240,138,0.82)"; ctx.lineWidth = (i & 1) ? 1.4 : 2.2;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len * 0.7); ctx.stroke();
    }
    el(ctx, P.icHi, cx, cy, 6, 4.5); el(ctx, P.goldHi, cx, cy, 2.8, 2.1); ctx.restore();
  }

  function drawGuardHearth(ctx, sx, sy, t) {
    const cx = sx + 16, cy = sy + 18, p = osc(t, 6.2, 0.4), fh = 9 + p * 4;
    el(ctx, "rgba(56,48,44,0.42)", cx, cy, 17, 11);
    for (let i = 0; i < 8; i++) { const a = i * (Math.PI / 4); el(ctx, (i & 1) ? P.st1 : P.st2, cx + Math.cos(a) * 10, cy + Math.sin(a) * 6.5, 3, 2.2); }
    fr(ctx, P.wd0, cx - 7, cy - 2, 14, 4); fr(ctx, "#7c2d12", cx - 5, cy - 2, 10, 3);
    tri(ctx, "#f97316", cx - 6, cy, cx + Math.sin(t * 9) * 1.4, cy - fh, cx + 6, cy);
    tri(ctx, "#fde047", cx - 3.5, cy - 1, cx - Math.sin(t * 11), cy - fh * 0.65, cx + 3.5, cy - 1);
    drawGlow(ctx, cx, cy - 4, 44 + p * 8, "255,176,78", 0.28 + 0.08 * p);
  }

  function drawBastionProp(ctx, sx, sy, r, c, t, it) {
    const k = it && it.kind;
    if (k === "frost_statue") {
      drawShadow(ctx, sx + 16, sy + 28, 12, 4.5, 0.34);
      fr(ctx, P.st0, sx + 7, sy + 20, 18, 9); fr(ctx, P.st2, sx + 9, sy + 21, 14, 6); fr(ctx, P.gold, sx + 8, sy + 19, 16, 2);
      fr(ctx, P.ic2, sx + 11, sy + 2, 10, 17); fr(ctx, P.ic0, sx + 12, sy + 3, 8, 15);
      el(ctx, P.icHi, sx + 16, sy, 4.5, 4.5); fr(ctx, P.icHi, sx + 8, sy + 3, 3, 14); fr(ctx, P.auC, sx + 7, sy - 2, 5, 5);
    } else if (k === "royal_banner") {
      const sw = Math.sin((t || 0) * 3.0 + c * 0.8 + r * 0.5) * 2.4;
      drawShadow(ctx, sx + 16, sy + 28, 8, 3, 0.28);
      fr(ctx, P.iron, sx + 14, sy - 16, 4, 44); fr(ctx, P.gold, sx + 8, sy - 15, 16, 3);
      ctx.fillStyle = P.ry0; ctx.beginPath(); ctx.moveTo(sx + 10, sy - 12); ctx.lineTo(sx + 22, sy - 12);
      ctx.lineTo(sx + 22 + sw, sy + 12); ctx.lineTo(sx + 16 + sw * 0.65, sy + 6); ctx.lineTo(sx + 10 + sw, sy + 12); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = P.gold; ctx.lineWidth = 1.4; ctx.stroke();
      tri(ctx, P.goldHi, sx + 16 + sw * 0.3, sy - 7, sx + 19 + sw * 0.3, sy - 1, sx + 16 + sw * 0.3, sy + 4);
      tri(ctx, P.icHi, sx + 16 + sw * 0.3, sy - 7, sx + 13 + sw * 0.3, sy - 1, sx + 16 + sw * 0.3, sy + 4);
    } else if (k === "frost_obelisk") {
      const p = osc(t, 2.1, c * 0.7 + r * 0.4);
      drawShadow(ctx, sx + 16, sy + 28, 10, 4, 0.30);
      fr(ctx, P.st0, sx + 9, sy + 21, 14, 7); fr(ctx, P.gold, sx + 10, sy + 20, 12, 2);
      tri(ctx, P.ic2, sx + 10, sy + 20, sx + 16, sy - 12, sx + 22, sy + 20); tri(ctx, P.ic0, sx + 13, sy + 19, sx + 16, sy - 12, sx + 19, sy + 19);
      fr(ctx, `rgba(186,246,255,${(0.65 + 0.3 * p).toFixed(2)})`, sx + 15, sy - 2, 2, 14);
      drawGlow(ctx, sx + 16, sy + 4, 18 + p * 4, "56,214,248", 0.20 + 0.08 * p);
    } else if (k === "guard_tent") {
      drawShadow(ctx, sx + 16, sy + 26, 18, 6.5, 0.30);
      tri(ctx, P.ry0, sx + 16, sy - 6, sx + 32, sy + 25, sx, sy + 25); tri(ctx, P.sn0, sx + 16, sy - 6, sx + 27, sy + 14, sx + 5, sy + 14);
      tri(ctx, P.ry1, sx + 16, sy - 1, sx + 24, sy + 25, sx + 8, sy + 25); tri(ctx, P.wm0, sx + 16, sy + 9, sx + 21, sy + 25, sx + 11, sy + 25);
      tri(ctx, `rgba(255,204,108,${(0.28 + 0.1 * osc(t, 4.0, 0.5)).toFixed(2)})`, sx + 16, sy + 12, sx + 19, sy + 25, sx + 13, sy + 25);
      fr(ctx, P.gold, sx + 15, sy - 8, 2, 4);
    } else if (k === "shield_stand") {
      drawShadow(ctx, sx + 16, sy + 27, 11, 3.8, 0.28);
      fr(ctx, P.wd0, sx + 5, sy + 10, 22, 16); fr(ctx, P.wd2, sx + 7, sy + 12, 18, 12);
      el(ctx, P.gold, sx + 11, sy + 17, 5, 6); el(ctx, P.ry1, sx + 11, sy + 17, 3.8, 4.6);
      el(ctx, P.gold, sx + 21, sy + 17, 5, 6); el(ctx, P.ry1, sx + 21, sy + 17, 3.8, 4.6);
      fr(ctx, P.stHi, sx + 10, sy + 1, 2, 10); fr(ctx, P.stHi, sx + 20, sy + 1, 2, 10); fr(ctx, P.sn0, sx + 5, sy + 9, 22, 2);
    }
  }

  function drawGroundDecal(ctx, sx, sy, r, c, tile, rc, s) {
    if (!s || tile === T_WALL || tile === T_HAZARD) return false;
    const t = (rc && rc.t) || 0, lm = s.landmarks || {};
    if (lm.bastionCrest && c === lm.bastionCrest.x && r === lm.bastionCrest.y) drawPolarRose(ctx, sx, sy, t);
    if (lm.guardCamp && c === lm.guardCamp.hearthX && r === lm.guardCamp.hearthY) drawGuardHearth(ctx, sx, sy, t);
    const idx = getBastionIdx(lm), list = idx && idx.props[c + "," + r];
    if (list) for (let i = 0; i < list.length; i++) drawBastionProp(ctx, sx, sy, r, c, t, list[i]);
    return false;
  }

  /* 7. ATMOSPHÈRE */
  function drawAtmosphere(rc) {
    const ctx = rc && rc.ctx, s = rc && rc.session;
    if (!ctx || !s) return;
    const w = rc.viewW || rc.VIEW_W || 448, h = rc.viewH || rc.VIEW_H || 352;
    const camX = rc.camX || 0, camY = rc.camY || 0, t = rc.t || 0, lm = s.landmarks || {};
    ctx.save();
    for (const bd of [{ rgb: "52,211,153", a: 0.08, y: 0.09, amp: 10, spd: 0.44, ph: 0.6 }, { rgb: "129,140,248", a: 0.06, y: 0.16, amp: 12, spd: 0.34, ph: 2.3 }]) {
      for (let x = 0; x < w; x += 28) {
        const cy = h * bd.y + Math.sin(x * 0.012 + t * bd.spd + bd.ph) * bd.amp;
        const gr = ctx.createLinearGradient(0, cy - 14, 0, cy + 38);
        gr.addColorStop(0, `rgba(${bd.rgb},0)`); gr.addColorStop(0.45, `rgba(${bd.rgb},${bd.a.toFixed(3)})`); gr.addColorStop(1, `rgba(${bd.rgb},0)`);
        ctx.fillStyle = gr; ctx.fillRect(x, Math.max(0, Math.round(cy - 14)), 29, 52);
      }
    }
    if (lm.moat) for (let i = 0; i < 6; i++) {
      const sd = (i * 192348231) >>> 0;
      const mx = (((sd % w) + t * (10 + (i & 3) * 4) - camX * 0.6) % (w + 120) + (w + 120)) % (w + 120) - 60;
      el(ctx, "rgba(196,236,255,0.06)", mx, ((((sd >>> 9) % h) - camY * 0.6) % h + h) % h, 42 + (i & 1) * 18, 12);
    }
    if (lm.guardCamp) {
      const hx = (lm.guardCamp.hearthX + 0.5) * T - camX, hy = (lm.guardCamp.hearthY + 0.5) * T - camY;
      if (hx > -140 && hx < w + 140 && hy > -140 && hy < h + 140) {
        drawGlow(ctx, hx, hy - 8, 118, "255,178,86", 0.12 + 0.04 * osc(t, 2.7, 0.3));
        for (let i = 0; i < 4; i++) { const ph = (t * 0.72 + i * 0.25) % 1; fr(ctx, `rgba(255,216,126,${((1 - ph) * 0.78).toFixed(2)})`, hx + Math.sin(t * 3 + i * 2) * 8 + ph * 8, hy - 4 - ph * 34, 2, 2); }
      }
    }
    const gx = 19.5 * T - camX, gy = 1.1 * T - camY;
    if (gx > -160 && gx < w + 160 && gy > -120 && gy < h + 120) drawGlow(ctx, gx, gy, 112, "52,211,153", 0.14 + 0.06 * osc(t, 2.1, 0.2));
    ctx.restore();
  }

  WE.GLACIER_BASTION = { VERSION: "V8.0-v79x", drawGroundTile, drawGroundDecal, drawWallTile, drawWallCanopy, drawAtmosphere };
})();
