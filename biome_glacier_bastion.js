/* ============================================================================
   BIOME 6 — GLACIER : BASTION DE GIVRE (Z7, v80p Vraies Tuiles 3/3)
   Forteresse cernée de douves gelées (38×38) : 4 ponts fortifiés, 4 tours 4×4
   (cache 128×144 sur vraies tuiles fd_castle/fdr_castle), remparts crénelés,
   Grand Portail Nord (r=0, c=16..22), Cour d'Honneur + Rosace Polaire,
   Halte de la Garde SE, props & atmosphère.
   ============================================================================ */
(() => {
  "use strict";
  const WE = (window._WE = window._WE || {});
  const GH = WE._glacierRenderHelpers;
  if (!GH) return;

  const T = (window.MapEngine && window.MapEngine.CONSTANTS && window.MapEngine.CONSTANTS.TILE_PX) || 32;
  const T_WALL = WE.T_WALL !== undefined ? WE.T_WALL : 2;
  const T_HAZARD = WE.T_HAZARD !== undefined ? WE.T_HAZARD : 4;
  const T_BRIDGE = WE.T_BRIDGE !== undefined ? WE.T_BRIDGE : 5;
  const T_GRASS = WE.T_GRASS !== undefined ? WE.T_GRASS : 3;
  const { spr, sprClean, ready, drawGlow, drawShadow, osc, tileHash, isWall, getCell, drawCrystal } = GH;

  const RC_FS = ["g6.rc_fs_0", "g6.rc_fs_1", "g6.rc_fs_2", "g6.rc_fs_3", "g6.rc_fs_4"];
  const CS_CF = ["g6.cs_cf_0", "g6.cs_cf_1", "g6.cs_cf_2", "g6.cs_cf_3", "g6.cs_cf_4", "g6.cs_cf_5", "g6.cs_cf_6"];
  const CS_WF = ["g6.cs_wall_f0", "g6.cs_wall_f1", "g6.cs_wall_f2"];
  const CS_WB = ["g6.cs_wall_b0", "g6.cs_wall_b1", "g6.cs_wall_b2"];
  const BAN_B = ["g6.rc_ban_b0", "g6.rc_ban_b1", "g6.rc_ban_b2", "g6.rc_ban_b3", "g6.rc_ban_b4"];
  const CRESTS = ["g6.rc_crest_0", "g6.rc_crest_1", "g6.rc_crest_2", "g6.rc_crest_3", "g6.rc_crest_4"];
  const SPIRES = ["g6.spire_a", "g6.spire_b", "g6.spire_c", "g6.spire_d", "g6.spire_e", "g6.spire_f"];
  const CREST_SPOTS = { "17,17": 0, "21,17": 1, "17,21": 2, "21,21": 3 };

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

  /* 1. DOUVES GELÉES (vraies tuiles lake_ice + reflet water2 animé + quai ardoise) */
  function drawMoatTile(ctx, sx, sy, r, c, t, s, isBridge) {
    const nM = isMoat(s, r - 1, c), sM = isMoat(s, r + 1, c), wM = isMoat(s, r, c - 1), eM = isMoat(s, r, c + 1);
    const h = tileHash(r, c, 541), p = osc(t, 1.5, r * 0.42 + c * 0.37), wf = Math.floor((t || 0) * 2.2) & 3;
    if (spr(ctx, "g6.lake_ice_c", sx, sy, T, T)) {
      fr(ctx, "rgba(10,32,62,0.44)", sx, sy, T, T);
      ctx.save(); ctx.globalAlpha = 0.24; spr(ctx, "g6.water2_c_" + wf, sx, sy, T, T); ctx.restore();
    } else {
      fr(ctx, (!nM || !sM) ? P.mt1 : ((r + c) & 1) ? P.mt0 : P.mt1, sx, sy, T, T);
      el(ctx, (h & 1) ? P.mt2 : P.mt3, sx + 16, sy + 16, 15, 13);
    }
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
    if (isBridge) return;
    if (!nM) {
      ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, 9); ctx.clip();
      if (!spr(ctx, CS_WB[h % 3], sx, sy - 10, T, T)) fr(ctx, P.st2, sx, sy, T, 9);
      ctx.restore();
      fr(ctx, "rgba(14,32,58,0.24)", sx, sy, T, 9);
      fr(ctx, P.sn0, sx, sy, T, 2);
      fr(ctx, P.icHi, sx, sy + 7, T, 1);
      for (let ix = 3; ix < T; ix += 7) {
        const len = 3 + (tileHash(r, c + ix, 619) % 5);
        fr(ctx, P.ic0, sx + ix, sy + 8, 2, Math.max(2, len - 1)); fr(ctx, P.icHi, sx + ix, sy + 8, 1, 2);
      }
      fr(ctx, "rgba(8,22,42,0.44)", sx, sy + 9, T, 4);
    }
    if (!sM) {
      if (findBox(s.landmarks && s.landmarks.bastionTowers, r + 1, c)) fr(ctx, "rgba(8,22,42,0.30)", sx, sy + T - 5, T, 5);
      else { fr(ctx, "rgba(8,22,42,0.34)", sx, sy + T - 6, T, 2); fr(ctx, P.auC, sx, sy + T - 4, T, 1); fr(ctx, P.sn1, sx, sy + T - 3, T, 3); }
    }
    if (!wM) { fr(ctx, P.st0, sx, sy, 3, T); fr(ctx, P.icHi, sx + 3, sy, 1, T); fr(ctx, P.ic2, sx + 4, sy, 3, T); }
    if (!eM) { fr(ctx, P.ic2, sx + T - 7, sy, 3, T); fr(ctx, P.icHi, sx + T - 4, sy, 1, T); fr(ctx, P.st0, sx + T - 3, sy, 3, T); }
  }

  function drawCarpetStrip(ctx, sx, sy, r, c, horiz) {
    if (!horiz && c === 19) {
      fr(ctx, P.goldDk, sx + 4, sy, T - 8, T); fr(ctx, P.gold, sx + 5, sy, T - 10, T);
      if (!spr(ctx, "g6.int_rug_c", sx + 6, sy, T - 12, T)) { fr(ctx, P.ry0, sx + 6, sy, T - 12, T); fr(ctx, P.ry1, sx + 8, sy, T - 16, T); }
      else fr(ctx, "rgba(23,60,115,0.32)", sx + 6, sy, T - 12, T);
      if ((r & 1) === 0) {
        tri(ctx, P.goldHi, sx + 16, sy + 10, sx + 20, sy + 16, sx + 16, sy + 22);
        tri(ctx, P.gold, sx + 16, sy + 10, sx + 12, sy + 16, sx + 16, sy + 22);
      }
    } else if (horiz && r === 19) {
      fr(ctx, P.goldDk, sx, sy + 4, T, T - 8); fr(ctx, P.gold, sx, sy + 5, T, T - 10);
      if (!spr(ctx, "g6.int_rug_c", sx, sy + 6, T, T - 12)) { fr(ctx, P.ry0, sx, sy + 6, T, T - 12); fr(ctx, P.ry1, sx, sy + 8, T, T - 16); }
      else fr(ctx, "rgba(23,60,115,0.32)", sx, sy + 6, T, T - 12);
      if ((c & 1) === 0) {
        tri(ctx, P.goldHi, sx + 10, sy + 16, sx + 16, sy + 12, sx + 22, sy + 16);
        tri(ctx, P.gold, sx + 10, sy + 16, sx + 16, sy + 20, sx + 22, sy + 16);
      }
    }
  }
  const drawFinial = (ctx, x, y) => { fr(ctx, P.st0, x, y, 7, 7); fr(ctx, P.gold, x + 1, y + 1, 5, 5); fr(ctx, P.icHi, x + 2, y + 2, 3, 3); };

  /* 2. PONTS FORTIFIÉS (dalles château ardoise + tapis royal + parapets) */
  function drawBastionBridgeTile(ctx, sx, sy, r, c, t, s) {
    drawMoatTile(ctx, sx, sy, r, c, t, s, true);
    const meta = findBox(s.landmarks && s.landmarks.bridges, r, c);
    const horiz = meta ? meta.orient === "h" : (c < 14 || c > 24);
    const nH = getCell(s, r - 1, c) === T_HAZARD, sH = getCell(s, r + 1, c) === T_HAZARD;
    const wH = getCell(s, r, c - 1) === T_HAZARD, eH = getCell(s, r, c + 1) === T_HAZARD;
    if (!spr(ctx, RC_FS[tileHash(r, c, 709) % 5], sx, sy, T, T)) fr(ctx, P.st3, sx, sy, T, T);
    fr(ctx, "rgba(196,232,255,0.18)", sx, sy, T, T);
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
    const h = tileHash(r, c, 811);
    const key = chk ? RC_FS[h % 5] : CS_CF[h % 7];
    if (!spr(ctx, key, sx, sy, T, T)) fr(ctx, chk ? "#9cb6cf" : "#b8d0e6", sx, sy, T, T);
    fr(ctx, chk ? "rgba(208,238,255,0.20)" : "rgba(162,212,246,0.14)", sx, sy, T, T);
    if ((h % 9) === 0) fr(ctx, "rgba(255,255,255,0.22)", sx + 3, sy + 2, 10, 2);
    const ci = CREST_SPOTS[c + "," + r];
    if (ci !== undefined) {
      ctx.save(); ctx.globalAlpha = 0.48; spr(ctx, CRESTS[ci], sx + 2, sy + 2, T - 4, T - 4); ctx.restore();
    }
    if ((onNS && ((r >= 1 && r <= 6) || (r >= 11 && r <= 27))) || (onEW && c >= 10 && c <= 28)) {
      if (onNS && c === 19) drawCarpetStrip(ctx, sx, sy, r, c, false);
      else if (onEW && r === 19) drawCarpetStrip(ctx, sx, sy, r, c, true);
      else {
        if (onNS && c === 18) fr(ctx, "rgba(234,179,8,0.28)", sx, sy, 2, T);
        if (onNS && c === 20) fr(ctx, "rgba(234,179,8,0.28)", sx + T - 2, sy, 2, T);
        if (onEW && r === 18) fr(ctx, "rgba(234,179,8,0.28)", sx, sy, T, 2);
        if (onEW && r === 20) fr(ctx, "rgba(234,179,8,0.28)", sx, sy + T - 2, T, 2);
      }
    }
    if (s && isWall(s, r - 1, c)) { fr(ctx, "rgba(12,28,48,0.34)", sx, sy, T, 5); fr(ctx, "rgba(12,28,48,0.14)", sx, sy + 5, T, 4); }
    if (s && isWall(s, r, c - 1)) fr(ctx, "rgba(12,28,48,0.22)", sx, sy, 3, T);
    if (s && isWall(s, r, c + 1)) fr(ctx, "rgba(12,28,48,0.22)", sx + T - 3, sy, 3, T);
    return true;
  }

  function drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, s) {
    if (!s) return false;
    const t = (rc && rc.t) || 0, lm = s.landmarks || {};
    if (tile === T_HAZARD) { drawMoatTile(ctx, sx, sy, r, c, t, s); return true; }
    if (tile === T_BRIDGE) { drawBastionBridgeTile(ctx, sx, sy, r, c, t, s); return true; }
    if (tile === T_WALL || tile === T_GRASS) return false;
    if ((lm.ramparts && inBox(lm.ramparts, c, r)) || (lm.courtyard && inBox(lm.courtyard, c, r)) || (lm.citadelGate && c >= lm.citadelGate.parvisX0 && c <= lm.citadelGate.parvisX1 && r >= 1 && r <= lm.citadelGate.parvisY1)) return drawRoyalTile(ctx, sx, sy, r, c, s);
    void nb; return false;
  }

  /* 4. TOURS D'ANGLE MONUMENTALES 4×4 (cache offscreen 128×144, vraie tour g6.cs_tower_full) */
  let _towerCanvas = null;
  function buildTowerCanvas() {
    if (typeof document === "undefined" || !(ready && ready("g6.cs_tower_full") && ready("g6.cs_win_2") && ready("g6.rc_ban_b2"))) return null;
    const cvs = document.createElement("canvas"); cvs.width = 128; cvs.height = 144;
    const g = cvs.getContext("2d"); if (!g) return null;
    g.imageSmoothingEnabled = false; g.clearRect(0, 0, 128, 144);
    // Ombre douce au pied
    g.fillStyle = P.snSh;
    g.beginPath(); g.ellipse(64, 138, 54, 7, 0, 0, Math.PI * 2); g.fill();
    // Vraie tour ronde crénelée pierre ardoise (fd_castle) avec 8px de marge haute nette
    if (!sprClean(g, "g6.cs_tower_full", 12, 8, 104, 132)) return null;
    // Glacis givré + reflet de neige strictement confinés à la silhouette de la tour
    g.save();
    g.globalCompositeOperation = "source-atop";
    g.fillStyle = "rgba(168,224,255,0.12)";
    g.fillRect(0, 0, 128, 144);
    g.strokeStyle = P.sn0;
    g.lineWidth = 3;
    g.beginPath();
    g.ellipse(64, 24, 38, 13, 0, Math.PI * 1.12, Math.PI * 1.88);
    g.stroke();
    g.restore();
    // Fenêtres cintrées ambrées gauche & droite
    sprClean(g, "g6.cs_win_2", 24, 76, 16, 18);
    sprClean(g, "g6.cs_win_2", 88, 76, 16, 18);
    g.fillStyle = "rgba(255,186,72,0.72)"; g.fillRect(28, 81, 8, 10); g.fillRect(92, 81, 8, 10);
    g.fillStyle = "rgba(254,240,138,0.85)"; g.fillRect(30, 83, 4, 5); g.fillRect(94, 83, 4, 5);
    // Meurtrière cyan centrale + vraie bannière royale
    g.fillStyle = P.st0; g.fillRect(58, 48, 12, 18);
    g.fillStyle = P.auC; g.fillRect(60, 50, 8, 14);
    g.fillStyle = P.icHi; g.fillRect(62, 52, 4, 9);
    sprClean(g, "g6.rc_ban_b2", 52, 88, 24, 30);
    // Congères douces aux pieds gauche & droit
    g.fillStyle = P.sn1; g.fillRect(12, 133, 24, 6); g.fillRect(92, 133, 24, 6);
    g.fillStyle = P.sn0; g.fillRect(16, 131, 16, 3); g.fillRect(96, 131, 16, 3);
    return (_towerCanvas = cvs);
  }
  const getTowerCanvas = () => _towerCanvas || buildTowerCanvas();

  function drawCornerTowerWall(ctx, sx, sy, r, c, t, tw, s) {
    const lx = c - tw.x0, ly = r - tw.y0, lm = s.landmarks || {};
    const isCourtyard = Boolean(lm.courtyard && inBox(lm.courtyard, c, r));
    const isRampJoin = (tw.id === "nw" && ((lx === 3 && ly <= 1) || (ly === 3 && lx <= 1)))
      || (tw.id === "ne" && ((lx === 0 && ly <= 1) || (ly === 3 && lx >= 2)))
      || (tw.id === "sw" && ((lx === 3 && ly >= 2) || (ly === 0 && lx <= 1)))
      || (tw.id === "se" && ((lx === 0 && ly >= 2) || (ly === 0 && lx >= 2)));
    if (isCourtyard) drawRoyalTile(ctx, sx, sy, r, c, s);
    else if (isRampJoin) {
      const isFace = ((tw.id === "nw" || tw.id === "ne") && ly === 1) || ((tw.id === "sw" || tw.id === "se") && ly === 3);
      if (isFace) {
        if (!spr(ctx, CS_WB[0], sx, sy, T, T)) fr(ctx, P.st1, sx, sy, T, T);
        fr(ctx, "rgba(170,224,255,0.14)", sx, sy, T, T);
        fr(ctx, P.sn0, sx, sy, T, 2);
      } else {
        const key = (tw.id === "nw" || tw.id === "ne") && ly === 0 ? "g6.cs_ramp_t" : "g6.cs_ramp_c";
        if (!spr(ctx, key, sx, sy, T, T)) fr(ctx, P.st2, sx, sy, T, T);
        fr(ctx, "rgba(170,224,255,0.12)", sx, sy, T, T);
      }
    } else drawMoatTile(ctx, sx, sy, r, c, t, s, true);
    const cvs = getTowerCanvas();
    if (cvs) {
      const pr = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
      if (ly === 0) ctx.drawImage(cvs, lx * 32, 0, 32, 48, sx, sy - 16, T, 48);
      else ctx.drawImage(cvs, lx * 32, 16 + ly * 32, 32, 32, sx, sy, T, T);
      ctx.imageSmoothingEnabled = pr;
    } else fr(ctx, ly === 0 ? P.st3 : P.st1, sx, sy, T, T);
    const p = osc(t, 2.8, tw.x0 * 0.3 + tw.y0 * 0.5);
    if (lx === 1 && ly === 1) drawGlow(ctx, sx + 32, sy + 18, 20 + p * 3, "56,214,248", 0.22 + 0.08 * p);
    if (lx === 0 && ly === 2) drawGlow(ctx, sx + 32, sy + 20, 16 + p * 2, "255,190,78", 0.20 + 0.06 * p);
    if (lx === 2 && ly === 2) drawGlow(ctx, sx + 32, sy + 20, 16 + p * 2, "255,190,78", 0.20 + 0.06 * p);
    return true;
  }

  /* 5. REMPARTS CRÉNELÉS & GRAND PORTAIL MONUMENTAL */
  function drawRampartWall(ctx, sx, sy, r, c, t, s, rm) {
    const wn = isWall(s, r - 1, c), ws = isWall(s, r + 1, c), ww = isWall(s, r, c - 1), we = isWall(s, r, c + 1);
    const h = tileHash(r, c, 947);
    const isJamb = ((r === rm.y0 || r === rm.y0 + 1 || r === rm.y1 - 1 || r === rm.y1) && (c === rm.gateNorthX0 - 1 || c === rm.gateNorthX1 + 1))
      || ((c === rm.x0 || c === rm.x0 + 1 || c === rm.x1 - 1 || c === rm.x1) && (r === rm.gateWestY0 - 1 || r === rm.gateWestY1 + 1));
    if (!ws) {
      if (!spr(ctx, CS_WB[h % 3], sx, sy, T, T)) fr(ctx, P.st1, sx, sy, T, T);
      fr(ctx, "rgba(170,224,255,0.14)", sx, sy, T, T);
      fr(ctx, P.sn0, sx, sy, T, 2);
      if ((h & 1) === 0) { const ix = sx + 6 + (h % 16); fr(ctx, P.ic0, ix, sy + 2, 2, 4 + (h % 4)); fr(ctx, P.icHi, ix, sy + 2, 1, 2); }
      if (isJamb) {
        fr(ctx, P.goldDk, sx + 4, sy + 2, 24, 2);
        sprClean(ctx, "g6.rc_ban_b1", sx + 6, sy + 3, 20, 25);
        fr(ctx, `rgba(125,211,252,${(0.55 + 0.3 * osc(t, 2.6, c * 0.7 + r * 0.5)).toFixed(2)})`, sx + 15, sy + 1, 2, 2);
      } else if ((h % 3) === 0) sprClean(ctx, "g6.cs_win_0", sx + 8, sy + 8, 16, 16);
    } else {
      const pos = (!wn && !ww) ? "tl" : (!wn && !we) ? "tr" : !wn ? "t" : !ww ? "l" : !we ? "r" : "c";
      if (!spr(ctx, "g6.cs_ramp_" + pos, sx, sy, T, T)) fr(ctx, P.st2, sx, sy, T, T);
      fr(ctx, "rgba(170,224,255,0.12)", sx, sy, T, T);
      if (!wn) { fr(ctx, P.sn0, sx + 1, sy, 10, 2); fr(ctx, P.sn0, sx + 19, sy, 10, 2); }
      if (isJamb) fr(ctx, P.gold, sx + 12, sy + 1, 8, 3);
    }
    if (!ww) fr(ctx, "rgba(220,244,255,0.34)", sx, sy, 2, T);
    if (!we) fr(ctx, "rgba(10,22,38,0.48)", sx + T - 2, sy, 2, T);
    return true;
  }

  function drawGrandNorthPortal(ctx, sx, sy, r, c, t) {
    const off = c - 19, p = osc(t, 2.3, off * 0.45), bf = Math.floor((t || 0) * 7) & 7;
    if (off === -3 || off === 3) {
      if (!spr(ctx, "g6.cs_wall_f0", sx, sy, T, T)) fr(ctx, P.st1, sx, sy, T, T);
      sprClean(ctx, "g6.cs_pillar", sx + 6, sy, 20, 32);
      ctx.save(); ctx.fillStyle = `rgba(125,211,252,${(0.70 + 0.25 * p).toFixed(2)})`;
      ctx.beginPath(); ctx.moveTo(sx + 16, sy + 5); ctx.lineTo(sx + 19, sy + 9); ctx.lineTo(sx + 16, sy + 13); ctx.lineTo(sx + 13, sy + 9); ctx.closePath(); ctx.fill(); ctx.restore();
      fr(ctx, P.sn0, sx, sy, T, 2); return true;
    }
    if (off === -2 || off === 2) {
      if (!spr(ctx, "g6.cs_wall_f1", sx, sy, T, T)) fr(ctx, P.st2, sx, sy, T, T);
      fr(ctx, P.goldDk, sx + 1, sy, T - 2, 3); fr(ctx, P.sn0, sx, sy, T, 2);
      sprClean(ctx, "g6.rc_ban_b2", sx + (off < 0 ? 1 : 18), sy + 4, 13, 20);
      sprClean(ctx, "g6.rc_braz_s" + bf, sx + (off < 0 ? 15 : 2), sy + 4, 15, 24);
      drawGlow(ctx, sx + (off < 0 ? 22 : 9), sy + 12, 22 + p * 4, "255,184,78", 0.24 + 0.08 * p); return true;
    }
    const ag = ctx.createLinearGradient(sx, sy, sx, sy + T);
    ag.addColorStop(0, "rgba(12,32,58,0.92)"); ag.addColorStop(0.35, `rgba(52,211,153,${(0.34 + 0.16 * p).toFixed(2)})`);
    ag.addColorStop(0.75, `rgba(129,140,248,${(0.32 + 0.16 * p).toFixed(2)})`); ag.addColorStop(1, "rgba(12,26,48,0.88)");
    fr(ctx, "#09182b", sx, sy, T, T); ctx.fillStyle = ag; ctx.fillRect(sx, sy + (off === 0 ? 5 : 9), T, T - (off === 0 ? 5 : 9));
    const lh = off === 0 ? 6 : 10;
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, lh); ctx.clip();
    if (!spr(ctx, "g6.cs_ramp_t", sx, sy, T, T)) fr(ctx, P.st2, sx, sy, T, lh);
    ctx.restore();
    fr(ctx, P.gold, sx, sy + lh - 1, T, 2); fr(ctx, P.sn0, sx, sy, T, 2);
    if (off === -1) { sprClean(ctx, "g6.rc_pil_sl", sx - 2, sy, 14, T); fr(ctx, P.gold, sx + 10, sy + lh, 2, T - lh); }
    else if (off === 1) { sprClean(ctx, "g6.rc_pil_sr", sx + T - 12, sy, 14, T); fr(ctx, P.gold, sx + T - 12, sy + lh, 2, T - lh); }
    else {
      sprClean(ctx, "g6.rc_crest_0", sx + 8, sy + 1, 16, 14);
      ctx.save(); ctx.fillStyle = `rgba(186,246,255,${(0.75 + 0.25 * p).toFixed(2)})`;
      ctx.beginPath(); ctx.moveTo(sx + 16, sy + 2); ctx.lineTo(sx + 21, sy + 8); ctx.lineTo(sx + 16, sy + 13); ctx.lineTo(sx + 11, sy + 8); ctx.closePath(); ctx.fill(); ctx.restore();
      drawGlow(ctx, sx + 16, sy + 12, 28 + p * 5, "52,211,153", 0.26 + 0.1 * p);
    }
    void r; return true;
  }

  function drawOuterCliffWall(ctx, sx, sy, r, c, t, s, idx) {
    const ws = isWall(s, r + 1, c);
    const cb = findBox(s.landmarks && s.landmarks.cliffHeights, r, c), hC = cb ? Math.max(2, Math.min(4, cb.h)) : 3;
    if (GH.drawGlacierCliffBase) GH.drawGlacierCliffBase(ctx, sx, sy, r, c, s, { isIce: true, hC, th: "glacier_citadelle" });
    else fr(ctx, !ws ? P.ic2 : P.ic0, sx, sy, T, T);
    const crys = idx && idx.crystals[c + "," + r];
    if (crys) for (let i = 0; i < crys.length; i++) drawCrystal(ctx, sx, sy, r, c, t, crys[i], "glacier_citadelle");
    return true;
  }

  function drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s) {
    if (!s || isEdgeOpening(s, r, c) || isWestCaveArch(r, c)) return false;
    const lm = s.landmarks || {};
    if (r === 0 && c >= 16 && c <= 22) return drawGrandNorthPortal(ctx, sx, sy, r, c, t);
    const tw = findBox(lm.bastionTowers, r, c);
    if (tw) return drawCornerTowerWall(ctx, sx, sy, r, c, t, tw, s);
    if (lm.ramparts && inBox(lm.ramparts, c, r)) return drawRampartWall(ctx, sx, sy, r, c, t, s, lm.ramparts);
    void nW; void sW; void wW; void eW;
    return drawOuterCliffWall(ctx, sx, sy, r, c, t, s, getBastionIdx(lm));
  }

  function drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s) {
    if (!s || isEdgeOpening(s, r, c) || isWestCaveArch(r, c)) return false;
    const lm = s.landmarks || {}, tw = findBox(lm.bastionTowers, r, c);
    if (tw && r === tw.y0) {
      const cvs = getTowerCanvas();
      if (cvs) {
        const pr = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
        ctx.drawImage(cvs, (c - tw.x0) * 32, 0, 32, 18, sx, sy - 16, T, 18);
        ctx.imageSmoothingEnabled = pr;
      }
      return false;
    }
    if (lm.ramparts && inBox(lm.ramparts, c, r) && !isWall(s, r - 1, c)) { fr(ctx, P.sn0, sx + 2, sy - 2, 10, 3); fr(ctx, P.sn0, sx + 20, sy - 2, 10, 3); }
    void nW; void sW; void wW; void eW; return false;
  }

  /* 6. ROSACE POLAIRE, HALTE DE LA GARDE & PROPS (100 % vraies tuiles) */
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

  function drawBastionProp(ctx, sx, sy, r, c, t, it) {
    const k = it && it.kind, f8 = Math.floor((t || 0) * 5.2 + c + r) & 7;
    if (k === "frost_statue") {
      const p = osc(t, 2.4, c * 0.7 + r * 0.5);
      drawShadow(ctx, sx + 16, sy + 28, 12, 4.5, 0.34);
      if (!sprClean(ctx, "g6.rc_crest_0", sx + 5, sy + 14, 22, 16)) { fr(ctx, P.st0, sx + 7, sy + 20, 18, 9); fr(ctx, P.gold, sx + 8, sy + 19, 16, 2); }
      fr(ctx, P.gold, sx + 9, sy + 14, 14, 1);
      if (!sprClean(ctx, "g6.pil_orb_b", sx + 3, sy - 16, 26, 38)) { fr(ctx, P.st2, sx + 10, sy - 2, 12, 20); el(ctx, P.auC, sx + 16, sy - 6, 6, 6); }
      drawGlow(ctx, sx + 16, sy - 8, 20 + p * 4, "56,214,248", 0.24 + 0.10 * p);
      fr(ctx, `rgba(224,251,255,${(0.65 + 0.30 * p).toFixed(2)})`, sx + 14, sy - 11, 3, 3);
    } else if (k === "royal_banner") {
      const sw = Math.sin((t || 0) * 3.0 + c * 0.8 + r * 0.5) * 2.4;
      drawShadow(ctx, sx + 16, sy + 28, 8, 3, 0.28);
      fr(ctx, P.iron, sx + 14, sy - 16, 4, 44); fr(ctx, P.gold, sx + 8, sy - 15, 16, 3);
      if (!sprClean(ctx, BAN_B[(c + r) % 5], Math.round(sx + 6 + sw * 0.45), sy - 12, 20, 26)) {
        ctx.fillStyle = P.ry0; ctx.fillRect(sx + 10, sy - 12, 12, 22);
      }
    } else if (k === "frost_obelisk") {
      const p = osc(t, 2.1, c * 0.7 + r * 0.4);
      drawShadow(ctx, sx + 16, sy + 28, 10, 4, 0.30);
      fr(ctx, P.st0, sx + 9, sy + 21, 14, 7); fr(ctx, P.gold, sx + 10, sy + 20, 12, 2);
      if (!sprClean(ctx, SPIRES[(c + r) % 6], sx - 2, sy - 12, 36, 38)) tri(ctx, P.ic2, sx + 10, sy + 20, sx + 16, sy - 12, sx + 22, sy + 20);
      sprClean(ctx, "g6.fcry_" + f8, sx + 8, sy - 14, 16, 28);
      drawGlow(ctx, sx + 16, sy + 2, 18 + p * 4, "56,214,248", 0.20 + 0.08 * p);
    } else if (k === "guard_tent") {
      drawShadow(ctx, sx + 16, sy + 26, 20, 7, 0.32);
      if (!sprClean(ctx, "g6.stall_a", sx - 2, sy - 18, 36, 48)) {
        tri(ctx, P.ry0, sx + 16, sy - 6, sx + 32, sy + 25, sx, sy + 25);
        tri(ctx, P.sn0, sx + 16, sy - 6, sx + 27, sy + 14, sx + 5, sy + 14);
      }
      drawGlow(ctx, sx + 16, sy + 16, 22, "255,196,98", 0.22 + 0.08 * osc(t, 3.8, 0.5));
      sprClean(ctx, "g6.crate_c", sx - 4, sy + 16, 14, 14);
    } else if (k === "shield_stand") {
      drawShadow(ctx, sx + 16, sy + 27, 12, 4.2, 0.28);
      if (c < 24) {
        if (!sprClean(ctx, "g6.logs_stack_b", sx + 2, sy + 2, 28, 28)) {
          fr(ctx, P.wd0, sx + 5, sy + 10, 22, 16); fr(ctx, P.wd2, sx + 7, sy + 12, 18, 12);
        }
      } else if (!sprClean(ctx, "g6.crate_snow_a", sx, sy + 6, 32, 24)) {
        fr(ctx, P.wd0, sx + 5, sy + 10, 22, 16); fr(ctx, P.wd2, sx + 7, sy + 12, 18, 12);
      }
    }
  }

  function drawGroundDecal(ctx, sx, sy, r, c, tile, rc, s) {
    if (!s || tile === T_WALL || tile === T_HAZARD) return false;
    const t = (rc && rc.t) || 0, lm = s.landmarks || {};
    if (lm.bastionCrest && c === lm.bastionCrest.x && r === lm.bastionCrest.y) drawPolarRose(ctx, sx, sy, t);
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

  function drawSolidProp(ctx, sx, sy, r, c, t, s) {
    if (!s) return false;
    const idx = getBastionIdx(s.landmarks), list = idx && idx.props[c + "," + r];
    if (list) for (let i = 0; i < list.length; i++) drawBastionProp(ctx, sx, sy, r, c, t, list[i]);
    return true;
  }

  WE.GLACIER_BASTION = { VERSION: "V8.0-v81l", drawGroundTile, drawGroundDecal, drawSolidProp, drawWallTile, drawWallCanopy, drawAtmosphere };
})();
