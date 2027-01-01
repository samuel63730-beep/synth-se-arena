/* ============================================================================
   BIOME 6 — GLACIER : PIC DU GARDIEN POLAIRE (Z9, v80p Vraies Tuiles 3/3)
   Arène circulaire grandiose du Boss snow_hare (32×32) suspendue au-dessus
   de l'Abîme Boréal : Monolithe Couronne Polaire (cache 160×128 vraies tuiles),
   chaussée sacrée à tapis royal & braseros ardoise, grand dais runique & anneau,
   Grand Portail Sud, pics glacés, props dédiés & aurores boréales vivantes.
   ============================================================================ */
(() => {
  "use strict";
  const WE = (window._WE = window._WE || {});
  const GH = WE._glacierRenderHelpers;
  if (!GH) return;

  const T = (window.MapEngine && window.MapEngine.CONSTANTS && window.MapEngine.CONSTANTS.TILE_PX) || 32;
  const T_FLOOR = WE.T_FLOOR !== undefined ? WE.T_FLOOR : 0;
  const T_PATH = WE.T_PATH !== undefined ? WE.T_PATH : 1;
  const T_WALL = WE.T_WALL !== undefined ? WE.T_WALL : 2;
  const T_HAZARD = WE.T_HAZARD !== undefined ? WE.T_HAZARD : 4;
  const T_BRIDGE = WE.T_BRIDGE !== undefined ? WE.T_BRIDGE : 5;
  const T_ALTAR = WE.T_ALTAR !== undefined ? WE.T_ALTAR : 7;
  const T_PASSAGE = WE.T_PASSAGE !== undefined ? WE.T_PASSAGE : 9;
  const { spr, sprClean, ready, drawGlow, drawShadow, osc, tileHash, isWall, getCell, drawCrystal } = GH;

  const RC_FS = ["g6.rc_fs_0", "g6.rc_fs_1", "g6.rc_fs_2", "g6.rc_fs_3", "g6.rc_fs_4"];
  const CS_CF = ["g6.cs_cf_0", "g6.cs_cf_1", "g6.cs_cf_2", "g6.cs_cf_3", "g6.cs_cf_4", "g6.cs_cf_5", "g6.cs_cf_6"];
  const CS_WF = ["g6.cs_wall_f0", "g6.cs_wall_f1", "g6.cs_wall_f2"];
  const CS_WB = ["g6.cs_wall_b0", "g6.cs_wall_b1", "g6.cs_wall_b2"];
  const BAN_B = ["g6.rc_ban_b0", "g6.rc_ban_b1", "g6.rc_ban_b2", "g6.rc_ban_b3", "g6.rc_ban_b4"];
  const CRESTS = ["g6.rc_crest_0", "g6.rc_crest_1", "g6.rc_crest_2", "g6.rc_crest_3", "g6.rc_crest_4"];
  const SPIRES = ["g6.spire_a", "g6.spire_b", "g6.spire_c", "g6.spire_d", "g6.spire_e", "g6.spire_f"];
  const DAIS_CRESTS = { "13,11": 0, "17,11": 1, "13,15": 2, "17,15": 3 };

  const P = {
    sky0: "#040a1a", sky1: "#0a1e3d", sky2: "#13345c", sky3: "#1c4a78",
    mtn0: "#091830", mtn1: "#142f54", mtnSn: "#82cef0",
    auG: "#34d399", auC: "#22d3ee", auV: "#a78bfa",
    sn0: "#f4faff", sn1: "#d6eaf8", snSh: "rgba(10,24,48,0.44)",
    ic0: "#9edaf8", ic1: "#529ed4", ic2: "#2c6191", ic3: "#163554", icHi: "#eaf8ff",
    st0: "#18283b", st1: "#2b425c", st2: "#446384", st3: "#6789ab", stHi: "#b4d2ea",
    iron: "#19222e", gold: "#eab308", goldHi: "#fef08a", goldDk: "#9a6c12",
    ry0: "#173c73", ry1: "#255aa3",
    wm0: "#78350f", wm1: "#ea580c", wmHi: "#fef08a"
  };

  const fr = (ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h)); };
  const el = (ctx, col, x, y, rx, ry) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); };
  const tri = (ctx, col, x1, y1, x2, y2, x3, y3) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); ctx.fill(); };
  const inBox = (b, c, r) => Boolean(b && c >= b.x0 && c <= b.x1 && r >= b.y0 && r <= b.y1);
  const findBox = (ls, r, c) => { if (!ls) return null; for (let i = 0; i < ls.length; i++) if (inBox(ls[i], c, r)) return ls[i]; return null; };
  const isAbyss = (s, r, c) => getCell(s, r, c) === T_HAZARD;
  const isWalk = (s, r, c) => { const t = GH.getFloorTile ? GH.getFloorTile(s, r, c) : getCell(s, r, c); return t !== T_WALL && t !== T_HAZARD; };
  const isBossAlive = (s, extra) => (extra && extra.bossAlive !== undefined) ? Boolean(extra.bossAlive) : !(s && s.bossEntity && s.bossEntity.defeated);

  const _idxCache = typeof WeakMap === "function" ? new WeakMap() : null;
  function getPicIdx(lm) {
    if (!lm) return null;
    if (_idxCache && _idxCache.has(lm)) return _idxCache.get(lm);
    const props = Object.create(null), crystals = Object.create(null);
    for (const it of lm.peakProps || []) if (it && Number.isFinite(it.x) && Number.isFinite(it.y)) (props[it.x + "," + it.y] = props[it.x + "," + it.y] || []).push(it);
    for (const it of lm.crystals || []) if (it && Number.isFinite(it.x) && Number.isFinite(it.y)) (crystals[it.x + "," + it.y] = crystals[it.x + "," + it.y] || []).push(it);
    const out = { props, crystals };
    if (_idxCache) _idxCache.set(lm, out);
    return out;
  }

  function drawChevron(ctx, sx, sy, dir, t, rgb, phase) {
    const oy = Math.sin((t || 0) * 4.2 + (phase || 0)) * 2;
    const p = osc(t, 3.0, phase || 0);
    ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
    const path = () => {
      ctx.beginPath();
      if (dir === "N") { ctx.moveTo(sx + 9, sy + 20 + oy); ctx.lineTo(sx + 16, sy + 12 + oy); ctx.lineTo(sx + 23, sy + 20 + oy); }
      else { ctx.moveTo(sx + 9, sy + 12 - oy); ctx.lineTo(sx + 16, sy + 20 - oy); ctx.lineTo(sx + 23, sy + 12 - oy); }
    };
    ctx.strokeStyle = "rgba(8,22,42,0.72)"; ctx.lineWidth = 4.6; path(); ctx.stroke();
    ctx.strokeStyle = `rgba(${rgb || "224,242,254"},${(0.78 + 0.22 * p).toFixed(2)})`; ctx.lineWidth = 2.2; path(); ctx.stroke();
    ctx.restore();
  }

  /* 1. CACHE HORS-ÉCRAN : MONOLITHE COURONNE POLAIRE (160×128 = 5×4 tuiles, vraies tuiles) */
  let _crownCanvas = null;
  function buildCrownCanvas() {
    if (typeof document === "undefined" || !(ready && ready("g6.spire_a") && ready("g6.cs_wall_f0") && ready("g6.cs_pillar"))) return null;
    const cvs = document.createElement("canvas");
    cvs.width = 160; cvs.height = 128;
    const g = cvs.getContext("2d");
    if (!g) return null;
    g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, 160, 128);
    const px = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };

    // 5 grandes aiguilles hivernales superposées (contreforts -> flèches -> grande aiguille centrale)
    sprClean(g, "g6.spire_e", 0, 44, 48, 56);
    sprClean(g, "g6.spire_f", 112, 44, 48, 56);
    sprClean(g, "g6.spire_b", 22, 22, 54, 74);
    sprClean(g, "g6.spire_c", 84, 22, 54, 74);
    sprClean(g, "g6.spire_a", 46, 10, 68, 86);

    // Base maçonnée en vraies tuiles château ardoise (y=86..120)
    for (let x = 16; x < 144; x += 32) {
      const i = (x / 32) | 0;
      spr(g, CS_WF[i % 3], x, 86, 32, 20);
      spr(g, CS_WB[i % 3], x, 102, 32, 18);
    }
    g.save(); g.beginPath(); g.rect(12, 78, 136, 12); g.clip();
    for (let x = 12; x < 148; x += 32) spr(g, "g6.cs_ramp_t", x, 78, 32, 32);
    g.restore();
    // Légère patine givrée + liseré d'or + neige fraîche sur la corniche
    px(12, 78, 136, 42, "rgba(158,218,248,0.12)");
    px(12, 78, 136, 3, P.sn0);
    px(20, 88, 120, 2, P.goldDk); px(22, 88, 116, 1, P.gold);

    // 2 vrais piliers cannelés encadrant l'alcôve centrale
    sprClean(g, "g6.cs_pillar", 44, 52, 20, 62);
    sprClean(g, "g6.cs_pillar", 96, 52, 20, 62);
    // Blasons sculptés latéraux
    sprClean(g, "g6.rc_crest_2", 24, 92, 18, 18);
    sprClean(g, "g6.rc_crest_2", 118, 92, 18, 18);
    // Alcôve royale centrale + couronne dorée
    px(64, 54, 32, 2, P.goldDk); px(66, 54, 28, 1, P.goldHi);
    px(66, 48, 4, 7, P.gold); px(78, 42, 4, 13, P.goldHi); px(90, 48, 4, 7, P.gold);
    px(66, 62, 28, 32, P.st0); px(68, 64, 24, 28, P.ic3);
    px(66, 60, 28, 2, P.gold);

    // Stalactites glacées suspendues sous la base (ly=3)
    for (let x = 14; x < 146; x += 9) {
      const len = 4 + ((x * 7) % 7);
      px(x, 118, 3, len, P.ic0); px(x, 118, 1, Math.max(2, len - 2), P.icHi);
      if ((x % 18) === 14) px(x + 3, 116, 2, len - 2, P.ic2);
    }
    return (_crownCanvas = cvs);
  }
  const getCrownCanvas = () => _crownCanvas || buildCrownCanvas();

  function drawCrownWallTile(ctx, sx, sy, r, c, t, cr) {
    const lx = c - cr.x0, ly = r - cr.y0, cvs = getCrownCanvas();
    const f8 = Math.floor((t || 0) * 5.2) & 7;
    // Fond d'abîme boréal derrière les pointes des flèches
    drawAbyssBg(ctx, sx, sy, r, c, t);
    if (cvs) {
      const prev = ctx.imageSmoothingEnabled;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(cvs, lx * 32, ly * 32, 32, 32, sx, sy, T, T);
      ctx.imageSmoothingEnabled = prev;
    } else {
      fr(ctx, ly <= 1 ? P.ic2 : P.ic1, sx, sy, T, T);
    }
    const p = osc(t, 2.3, lx * 0.4 + ly * 0.25);
    if (lx === 2 && ly === 2) {
      drawGlow(ctx, sx + 16, sy + 14, 34 + p * 8, "34,211,238", 0.30 + 0.12 * p);
      sprClean(ctx, "g6.fcry_" + f8, sx + 4, sy - 6, 24, 38);
    } else if ((lx === 1 || lx === 3) && ly === 2) {
      drawGlow(ctx, sx + 16, sy + 18, 18 + p * 4, "52,211,153", 0.18 + 0.08 * p);
    }
    if (ly === 0 && lx === 2) {
      drawGlow(ctx, sx + 16, sy + 6, 30 + p * 6, "167,139,250", 0.20 + 0.08 * p);
    }
    return true;
  }

  /* 2. ABÎME BORÉAL (T_HAZARD) & REBORDS DE FALAISE 3D */
  function drawAbyssBg(ctx, sx, sy, r, c, t) {
    const gr = ctx.createLinearGradient(sx, sy, sx, sy + T);
    const k = Math.min(1, r / 31);
    const top = k < 0.35 ? P.sky0 : k < 0.72 ? P.sky1 : P.sky2;
    const bot = k < 0.32 ? P.sky1 : k < 0.70 ? P.sky2 : P.sky3;
    gr.addColorStop(0, top); gr.addColorStop(1, bot);
    ctx.fillStyle = gr; ctx.fillRect(sx, sy, T, T);

    const h = tileHash(r, c, 313);
    // Reflets ondulants d'aurores boréales
    const au = Math.sin(c * 0.38 + r * 0.16 + (t || 0) * 0.62) * 0.5 + 0.5;
    if (au > 0.36 && r < 26) {
      const rgb = (c + Math.floor(r * 0.5)) % 3 === 0 ? "52,211,153" : (c % 3 === 1 ? "34,211,238" : "167,139,250");
      fr(ctx, `rgba(${rgb},${((au - 0.36) * (r < 12 ? 0.24 : 0.12)).toFixed(3)})`, sx, sy, T, T);
    }
    // Étoiles scintillantes
    if ((h % 3) === 0) {
      const tw = osc(t, 1.4 + (h % 5) * 0.35, h & 63);
      fr(ctx, `rgba(232,248,255,${(0.28 + 0.62 * tw).toFixed(2)})`, sx + 3 + (h % 24), sy + 3 + ((h >>> 5) % 24), tw > 0.8 ? 2 : 1, tw > 0.8 ? 2 : 1);
    }
    if ((h % 11) === 0) {
      const tw2 = osc(t, 2.2, (h >>> 3) & 63);
      fr(ctx, `rgba(186,238,255,${(0.22 + 0.55 * tw2).toFixed(2)})`, sx + 10 + ((h >>> 8) % 14), sy + 8 + ((h >>> 12) % 14), 1, 1);
    }
    // Silhouettes de pics montagneux lointains (rangées hautes/médianes)
    if (r >= 6 && r <= 18 && (h % 5 === 0 || ((r + c) % 7 === 0))) {
      const mh = 12 + (h % 12);
      const col = r < 12 ? P.mtn0 : P.mtn1;
      tri(ctx, col, sx - 2, sy + T, sx + 16, sy + T - mh, sx + T + 2, sy + T);
      tri(ctx, "rgba(130,206,240,0.14)", sx + 16, sy + T - mh, sx + 12, sy + T - mh * 0.55, sx + 16, sy + T - mh * 0.50);
    }
    // Brumes polaires dérivantes
    const drift = ((t || 0) * 6 + c * 11 + r * 5) % 64;
    if ((r & 3) === 2 && drift > 12 && drift < 44) {
      el(ctx, "rgba(196,236,255,0.06)", sx + 16 + (drift - 28) * 0.4, sy + 18, 18, 6);
    }
  }

  function drawAbyssTile(ctx, sx, sy, r, c, t, s) {
    drawAbyssBg(ctx, sx, sy, r, c, t);
    const nW = isWalk(s, r - 1, c), sW = isWalk(s, r + 1, c), wW = isWalk(s, r, c - 1), eW = isWalk(s, r, c + 1);
    if (nW) {
      // Rebord de falaise glacée 3D sous l'arène / le pont
      fr(ctx, P.st0, sx, sy, T, 11);
      fr(ctx, P.st2, sx, sy + 1, T, 6);
      fr(ctx, P.sn0, sx, sy, T, 2);
      for (let x = 0; x < T; x += 8) fr(ctx, P.st0, sx + x, sy + 1, 1, 7);
      fr(ctx, P.ic2, sx, sy + 7, T, 4);
      fr(ctx, P.icHi, sx, sy + 7, T, 1);
      for (let ix = 3; ix < T; ix += 7) {
        const len = 3 + (tileHash(r, c + ix, 619) % 6);
        fr(ctx, P.ic0, sx + ix, sy + 10, 2, len);
        fr(ctx, P.icHi, sx + ix, sy + 10, 1, Math.max(2, len - 2));
      }
      fr(ctx, "rgba(4,12,26,0.48)", sx, sy + 11, T, 6);
    }
    if (sW) {
      fr(ctx, "rgba(4,12,26,0.34)", sx, sy + T - 6, T, 2);
      fr(ctx, P.auC, sx, sy + T - 4, T, 1);
      fr(ctx, P.sn1, sx, sy + T - 3, T, 3);
    }
    if (wW) {
      fr(ctx, P.st0, sx, sy, 4, T); fr(ctx, P.icHi, sx + 4, sy, 1, T);
      fr(ctx, P.ic2, sx + 5, sy, 4, T); fr(ctx, "rgba(4,12,26,0.30)", sx + 9, sy, 3, T);
    }
    if (eW) {
      fr(ctx, "rgba(4,12,26,0.30)", sx + T - 12, sy, 3, T); fr(ctx, P.ic2, sx + T - 9, sy, 4, T);
      fr(ctx, P.icHi, sx + T - 5, sy, 1, T); fr(ctx, P.st0, sx + T - 4, sy, 4, T);
    }
  }

  /* 3. CHAUSSÉE SACRÉE (T_BRIDGE, c=14..16, r=23..28) */
  function drawCarpetCenter(ctx, sx, sy, r) {
    fr(ctx, P.goldDk, sx + 4, sy, T - 8, T);
    fr(ctx, P.gold, sx + 5, sy, T - 10, T);
    if (!spr(ctx, "g6.int_rug_c", sx + 6, sy, T - 12, T)) {
      fr(ctx, P.ry0, sx + 6, sy, T - 12, T);
      fr(ctx, P.ry1, sx + 8, sy, T - 16, T);
    } else fr(ctx, "rgba(23,60,115,0.32)", sx + 6, sy, T - 12, T);
    if ((r & 1) === 0) {
      tri(ctx, P.goldHi, sx + 16, sy + 10, sx + 20, sy + 16, sx + 16, sy + 22);
      tri(ctx, P.gold, sx + 16, sy + 10, sx + 12, sy + 16, sx + 16, sy + 22);
    } else {
      fr(ctx, "rgba(254,240,138,0.28)", sx + 14, sy + 14, 4, 4);
    }
  }
  const drawFinial = (ctx, x, y) => { fr(ctx, P.st0, x, y, 7, 7); fr(ctx, P.gold, x + 1, y + 1, 5, 5); fr(ctx, P.icHi, x + 2, y + 2, 3, 3); };

  function drawCausewayBridgeTile(ctx, sx, sy, r, c, t, s) {
    drawAbyssBg(ctx, sx, sy, r, c, t);
    if (!spr(ctx, RC_FS[tileHash(r, c, 709) % 5], sx, sy, T, T)) fr(ctx, P.st3, sx, sy, T, T);
    fr(ctx, "rgba(198,234,255,0.22)", sx, sy, T, T);

    if (c === 15) drawCarpetCenter(ctx, sx, sy, r);
    else if (c === 14) fr(ctx, "rgba(234,179,8,0.24)", sx + T - 3, sy, 2, T);
    else if (c === 16) fr(ctx, "rgba(234,179,8,0.24)", sx + 1, sy, 2, T);

    const wH = isAbyss(s, r, c - 1), eH = isAbyss(s, r, c + 1);
    const vEnd = r === 23 || r === 28;
    const p = osc(t, 5.4, r * 0.9 + c * 1.1);
    const bf = Math.floor((t || 0) * 7.5 + r + c) & 7;
    const drawSconce = (x, y) => {
      if (!sprClean(ctx, "g6.rc_braz_s" + bf, x - 8, y - 16, 16, 22)) {
        fr(ctx, P.iron, x - 3, y - 3, 7, 7); fr(ctx, P.gold, x - 2, y - 2, 5, 5);
        el(ctx, P.wm1, x + 0.5, y - 1, 2.8, 3.2 + p);
      }
      drawGlow(ctx, x, y - 6, 20 + p * 4, "255,180,76", 0.24 + 0.08 * p);
    };
    if (wH) {
      fr(ctx, P.st0, sx, sy, 6, T); fr(ctx, P.st2, sx + 1, sy, 4, T);
      fr(ctx, P.stHi, sx + 1, sy + 2, 2, 10); fr(ctx, P.stHi, sx + 1, sy + 20, 2, 10);
      fr(ctx, P.sn0, sx + 1, sy, 4, 2);
      if (vEnd) drawFinial(ctx, sx, r === 23 ? sy : sy + T - 7);
      if (r === 24 || r === 26 || r === 28) drawSconce(sx + 4, sy + 16);
    }
    if (eH) {
      fr(ctx, P.st0, sx + T - 6, sy, 6, T); fr(ctx, P.st2, sx + T - 5, sy, 4, T);
      fr(ctx, P.stHi, sx + T - 3, sy + 2, 2, 10); fr(ctx, P.stHi, sx + T - 3, sy + 20, 2, 10);
      fr(ctx, P.sn0, sx + T - 5, sy, 4, 2);
      if (vEnd) drawFinial(ctx, sx + T - 7, r === 23 ? sy : sy + T - 7);
      if (r === 24 || r === 26 || r === 28) drawSconce(sx + T - 4, sy + 16);
    }
  }

  /* 4. SOL DE L'ARÈNE CIRCULAIRE, GRAND DAIS & PARVIS */
  function drawArenaGroundTile(ctx, sx, sy, r, c, tile, nb, rc, s) {
    if (!s || tile === T_WALL) return false;
    const t = (rc && rc.t) || 0;
    if (tile === T_HAZARD) { drawAbyssTile(ctx, sx, sy, r, c, t, s); return true; }
    if (tile === T_BRIDGE) { drawCausewayBridgeTile(ctx, sx, sy, r, c, t, s); return true; }

    const lm = s.landmarks || {}, ba = lm.bossAltar || { x: 15, y: 13 };
    const d = Math.hypot(c - ba.x, r - ba.y);
    const chk = ((r + c) & 1) === 0;
    const h = tileHash(r, c, 811);

    if (!spr(ctx, chk ? RC_FS[h % 5] : CS_CF[h % 7], sx, sy, T, T)) {
      fr(ctx, chk ? "#9cb6cf" : "#b8d0e6", sx, sy, T, T);
    }

    if (tile === T_FLOOR) {
      fr(ctx, chk ? "rgba(186,226,252,0.20)" : "rgba(218,242,255,0.18)", sx, sy, T, T);
      if ((tileHash(r, c, 919) % 7) === 0) fr(ctx, "rgba(255,255,255,0.26)", sx + 4, sy + 3, 10, 2);
      // Bordure sculptée pierre-or-neige soulignant le contour circulaire face à l'abîme
      const nH = isAbyss(s, r - 1, c), sH = isAbyss(s, r + 1, c), wH = isAbyss(s, r, c - 1), eH = isAbyss(s, r, c + 1);
      if (nH) { fr(ctx, P.st0, sx, sy, T, 2); fr(ctx, P.gold, sx, sy + 2, T, 1); fr(ctx, P.sn0, sx, sy + 3, T, 2); }
      if (sH) { fr(ctx, P.sn0, sx, sy + T - 5, T, 2); fr(ctx, P.gold, sx, sy + T - 3, T, 1); fr(ctx, P.st0, sx, sy + T - 2, T, 2); }
      if (wH) { fr(ctx, P.st0, sx, sy, 2, T); fr(ctx, P.gold, sx + 2, sy, 1, T); fr(ctx, P.sn0, sx + 3, sy, 2, T); }
      if (eH) { fr(ctx, P.sn0, sx + T - 5, sy, 2, T); fr(ctx, P.gold, sx + T - 3, sy, 1, T); fr(ctx, P.st0, sx + T - 2, sy, 2, T); }
      return true;
    }

    // T_PATH, T_ALTAR, T_PASSAGE
    const inParvis = lm.parvis ? inBox(lm.parvis, c, r) : (c >= 13 && c <= 17 && r >= 29 && r <= 30);
    const inAvenue = c >= 14 && c <= 16 && r >= 17 && r <= 22;
    const inDais = tile === T_ALTAR || d <= 4.5;

    if (inDais) {
      if (!spr(ctx, chk ? "g6.rc_fs_0" : "g6.cs_cf_0", sx, sy, T, T)) fr(ctx, "#b8d0e6", sx, sy, T, T);
      fr(ctx, tile === T_ALTAR ? "rgba(186,238,255,0.46)" : "rgba(214,242,255,0.28)", sx, sy, T, T);
      const dci = DAIS_CRESTS[c + "," + r];
      if (dci !== undefined) {
        ctx.save(); ctx.globalAlpha = 0.45; spr(ctx, CRESTS[dci], sx + 2, sy + 2, T - 4, T - 4); ctx.restore();
      }
      // Anneau doré périphérique du grand dais
      if (d >= 3.4 && d <= 4.35) {
        fr(ctx, "rgba(234,179,8,0.22)", sx + 2, sy + 2, T - 4, T - 4);
        ctx.strokeStyle = "rgba(254,240,138,0.42)"; ctx.lineWidth = 1;
        ctx.strokeRect(sx + 3.5, sy + 3.5, T - 7, T - 7);
      }
      // Conduits radiaux cyan-or convergeant vers (15, 13)
      if ((c === ba.x && Math.abs(r - ba.y) <= 4) || (r === ba.y && Math.abs(c - ba.x) <= 4)) {
        const horiz = r === ba.y;
        fr(ctx, "rgba(34,211,238,0.30)", horiz ? sx : sx + 13, horiz ? sy + 13 : sy, horiz ? T : 6, horiz ? 6 : T);
        fr(ctx, "rgba(254,240,138,0.45)", horiz ? sx : sx + 15, horiz ? sy + 15 : sy, horiz ? T : 2, horiz ? 2 : T);
      }
      return true;
    }

    if (inParvis || inAvenue) {
      fr(ctx, "rgba(224,246,255,0.22)", sx, sy, T, T);
      if (c === 15) drawCarpetCenter(ctx, sx, sy, r);
      else if (c === 14) { fr(ctx, P.st1, sx, sy, 2, T); fr(ctx, P.gold, sx + 2, sy, 2, T); }
      else if (c === 16) { fr(ctx, P.gold, sx + T - 4, sy, 2, T); fr(ctx, P.st1, sx + T - 2, sy, 2, T); }
      else if (inParvis) {
        if (c === 13) fr(ctx, P.goldDk, sx, sy, 3, T);
        if (c === 17) fr(ctx, P.goldDk, sx + T - 3, sy, 3, T);
      }
      return true;
    }

    // Allées latérales Ouest/Est & courbe Nord
    fr(ctx, "rgba(218,242,255,0.24)", sx, sy, T, T);
    fr(ctx, "rgba(234,179,8,0.20)", sx + 1, sy + 1, T - 2, 1);
    fr(ctx, "rgba(234,179,8,0.20)", sx + 1, sy + T - 2, T - 2, 1);
    void nb; return true;
  }

  /* 5. GRAND PORTAIL SUD (r=31, c=12..18) & PICS GLACÉS */
  function drawSouthPortalWall(ctx, sx, sy, r, c, t) {
    const off = c - 15, p = osc(t, 2.3, off * 0.45), bf = Math.floor((t || 0) * 7) & 7;
    if (off === -3 || off === 3) {
      if (!spr(ctx, "g6.cs_wall_f0", sx, sy, T, T)) fr(ctx, P.st1, sx, sy, T, T);
      sprClean(ctx, "g6.cs_pillar", sx + 6, sy - 8, 20, 40);
      ctx.save(); ctx.fillStyle = `rgba(125,211,252,${(0.70 + 0.25 * p).toFixed(2)})`;
      ctx.beginPath(); ctx.moveTo(sx + 16, sy + 3); ctx.lineTo(sx + 19, sy + 7); ctx.lineTo(sx + 16, sy + 11); ctx.lineTo(sx + 13, sy + 7); ctx.closePath(); ctx.fill(); ctx.restore();
      fr(ctx, P.sn0, sx, sy, T, 2);
      fr(ctx, P.st0, sx, sy + T - 3, T, 3); fr(ctx, P.goldDk, sx, sy + T - 4, T, 1);
      return true;
    }
    if (off === -2 || off === 2) {
      if (!spr(ctx, "g6.cs_wall_f1", sx, sy, T, T)) fr(ctx, P.st2, sx, sy, T, T);
      fr(ctx, P.goldDk, sx + 1, sy, T - 2, 3); fr(ctx, P.sn0, sx, sy, T, 2);
      sprClean(ctx, "g6.rc_ban_b2", sx + (off < 0 ? 1 : 18), sy + 4, 13, 20);
      sprClean(ctx, "g6.rc_braz_s" + bf, sx + (off < 0 ? 15 : 2), sy + 4, 15, 24);
      drawGlow(ctx, sx + (off < 0 ? 22 : 9), sy + 12, 22 + p * 4, "255,184,78", 0.24 + 0.08 * p);
      fr(ctx, P.st0, sx, sy + T - 3, T, 3); fr(ctx, P.goldDk, sx, sy + T - 4, T, 1);
      return true;
    }
    // Arche boréale 3 tuiles (c=14..16)
    const ag = ctx.createLinearGradient(sx, sy, sx, sy + T);
    ag.addColorStop(0, "rgba(10,28,54,0.92)");
    ag.addColorStop(0.4, `rgba(52,211,153,${(0.36 + 0.16 * p).toFixed(2)})`);
    ag.addColorStop(0.78, `rgba(129,140,248,${(0.32 + 0.16 * p).toFixed(2)})`);
    ag.addColorStop(1, "rgba(8,20,40,0.92)");
    fr(ctx, "#071426", sx, sy, T, T); ctx.fillStyle = ag; ctx.fillRect(sx, sy + (off === 0 ? 5 : 9), T, T - (off === 0 ? 5 : 9));
    const lh = off === 0 ? 6 : 10;
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, lh); ctx.clip();
    if (!spr(ctx, "g6.cs_ramp_t", sx, sy, T, T)) fr(ctx, P.st2, sx, sy, T, lh);
    ctx.restore();
    fr(ctx, P.gold, sx, sy + lh - 1, T, 2); fr(ctx, P.sn0, sx, sy, T, 2);
    if (off === -1) { sprClean(ctx, "g6.rc_pil_sl", sx - 2, sy, 14, T - 3); fr(ctx, P.gold, sx + 10, sy + lh, 2, T - lh - 3); }
    else if (off === 1) { sprClean(ctx, "g6.rc_pil_sr", sx + T - 12, sy, 14, T - 3); fr(ctx, P.gold, sx + T - 12, sy + lh, 2, T - lh - 3); }
    else {
      sprClean(ctx, "g6.rc_crest_0", sx + 8, sy - 1, 16, 15);
      ctx.save(); ctx.fillStyle = `rgba(254,240,138,${(0.78 + 0.22 * p).toFixed(2)})`;
      ctx.beginPath(); ctx.moveTo(sx + 16, sy + 1); ctx.lineTo(sx + 21, sy + 7); ctx.lineTo(sx + 16, sy + 13); ctx.lineTo(sx + 11, sy + 7); ctx.closePath(); ctx.fill(); ctx.restore();
      drawGlow(ctx, sx + 16, sy + 12, 28 + p * 5, "52,211,153", 0.28 + 0.1 * p);
    }
    fr(ctx, P.st0, sx, sy + T - 3, T, 3); fr(ctx, P.goldDk, sx, sy + T - 4, T, 1);
    void r; return true;
  }

  function isAbyssBorderWall(s, r, c) {
    if (!s || !s.grid) return false;
    if (r !== 0 && r !== 31 && c !== 0 && c !== 31) return false;
    if (r <= 3 && c >= 13 && c <= 17) return false;
    if (r === 31 && c >= 12 && c <= 18) return false;
    const ir = r === 0 ? 1 : r === 31 ? 30 : r, ic = c === 0 ? 1 : c === 31 ? 30 : c;
    return getCell(s, ir, ic) === T_HAZARD;
  }

  function drawIcePeakWall(ctx, sx, sy, r, c, t, s, idx) {
    const wn = isWall(s, r - 1, c), ws = isWall(s, r + 1, c);
    const cb = findBox(s.landmarks && s.landmarks.cliffHeights, r, c), hC = cb ? Math.max(2, Math.min(4, cb.h)) : 3;
    if (GH.drawGlacierCliffBase) GH.drawGlacierCliffBase(ctx, sx, sy, r, c, s, { isIce: true, hC, th: "glacier_sanctuaire" });
    else fr(ctx, !ws ? P.ic2 : P.ic0, sx, sy, T, T);
    if (!wn && isWall(s, r, c - 1) && isWall(s, r, c + 1)) fr(ctx, "rgba(52,211,153,0.18)", sx + 2, sy + 8, T - 4, 2);
    const crys = idx && idx.crystals[c + "," + r];
    if (crys) for (let i = 0; i < crys.length; i++) drawCrystal(ctx, sx, sy, r, c, t, crys[i], "glacier_sanctuaire");
    return true;
  }

  function drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s) {
    if (!s) return false;
    const lm = s.landmarks || {};
    if (r === 31 && c >= 12 && c <= 18) return drawSouthPortalWall(ctx, sx, sy, r, c, t);
    const cr = lm.peakCrown || { x0: 13, y0: 0, x1: 17, y1: 3 };
    if (inBox(cr, c, r)) return drawCrownWallTile(ctx, sx, sy, r, c, t, cr);
    if (isAbyssBorderWall(s, r, c)) { drawAbyssBg(ctx, sx, sy, r, c, t); return true; }
    void nW; void sW; void wW; void eW;
    return drawIcePeakWall(ctx, sx, sy, r, c, t, s, getPicIdx(lm));
  }

  function drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s) {
    if (!s || isAbyssBorderWall(s, r, c)) return false;
    const lm = s.landmarks || {}, cr = lm.peakCrown || { x0: 13, y0: 0, x1: 17, y1: 3 };
    if (r === 0 && c === 15) {
      const p = osc(t, 1.8, 0.2);
      drawGlow(ctx, sx + 16, sy + 6, 48 + p * 10, "52,211,153", 0.22 + 0.08 * p);
      return false;
    }
    if (!inBox(cr, c, r) && r >= 1 && r <= 28 && !isWall(s, r - 1, c) && ((c % 2) === 0 || (tileHash(r, c, 211) % 3) === 0)) {
      if (!sprClean(ctx, SPIRES[tileHash(r, c, 223) % 6], sx - 2, sy - 20, 36, 30)) {
        const sh = 7 + (tileHash(r, c, 223) % 7);
        tri(ctx, P.ic2, sx + 6, sy + 2, sx + 16, sy - sh, sx + 26, sy + 2);
        tri(ctx, P.ic0, sx + 9, sy + 2, sx + 16, sy - sh, sx + 17, sy + 2);
      }
    }
    void nW; void sW; void wW; void eW; return false;
  }

  /* 6. RELIEF DE L'AUTEL RUNIQUE & PASSAGE DU PORTAIL SUD */
  function drawBossAltarRelief(ctx, sx, sy, r, c, t, s, extra) {
    const ba = (s && s.landmarks && s.landmarks.bossAltar) || { x: 15, y: 13 };
    if (c !== ba.x || r !== ba.y) { fr(ctx, "rgba(186,238,255,0.14)", sx, sy, T, T); return true; }
    const alive = isBossAlive(s, extra);
    const cx = sx + 16, cy = sy + 16, p = osc(t, 2.5, 0.4), rot = (t || 0) * (alive ? 0.22 : 0.05);
    const ell = (col, lw, rx, ry) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save();
    drawGlow(ctx, cx, cy, 134, alive ? "52,211,153" : "148,184,214", alive ? 0.16 + 0.07 * p : 0.08);
    drawGlow(ctx, cx, cy, 96, alive ? "34,211,238" : "148,184,214", alive ? 0.22 + 0.09 * p : 0.10);
    // Dais hexagonal en cristal givré cerclé d'or
    ctx.fillStyle = alive ? "rgba(14,116,144,0.48)" : "rgba(51,65,85,0.36)";
    ctx.strokeStyle = alive ? P.goldHi : "#94a3b8"; ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; ctx[i ? "lineTo" : "moveTo"](cx + Math.cos(a) * 38, cy + Math.sin(a) * 31); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Grand anneau runique extérieur (rx=104, ry=82)
    ell(alive ? `rgba(103,232,249,${(0.72 + 0.24 * p).toFixed(2)})` : "rgba(148,184,214,0.42)", 2.8, 104, 82);
    ell(alive ? "rgba(224,242,254,0.52)" : "rgba(148,184,214,0.28)", 1.3, 94, 74);
    for (let i = 0; i < 12; i++) {
      const a = rot + i * (Math.PI / 6);
      ctx.save(); ctx.translate(cx + Math.cos(a) * 99, cy + Math.sin(a) * 78); ctx.rotate(a + Math.PI / 2);
      ctx.strokeStyle = alive ? (i & 1 ? "#cffafe" : P.goldHi) : "#94a3b8"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(0, 5); ctx.moveTo(-3, -1.6); ctx.lineTo(3, 0.8); ctx.moveTo(0, -3.2); ctx.lineTo(2.6, -0.8); ctx.stroke();
      ctx.restore();
    }
    // Anneau souverain doré intérieur (rx=64, ry=50)
    ell(alive ? `rgba(253,224,71,${(0.68 + 0.28 * p).toFixed(2)})` : "rgba(148,163,184,0.36)", 2.2, 64, 50);
    // Étoile polaire à 8 branches
    for (let i = 0; i < 8; i++) {
      const a = -rot * 0.65 + i * (Math.PI / 4), len = (i & 1) ? 46 : 62;
      ctx.strokeStyle = alive ? ((i & 1) ? "rgba(125,211,252,0.58)" : "rgba(254,240,138,0.72)") : "rgba(148,163,184,0.24)";
      ctx.lineWidth = (i & 1) ? 1.3 : 1.9;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * 18, cy + Math.sin(a) * 14); ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len * 0.78); ctx.stroke();
    }
    if (alive) {
      // 4 éclats de cristal en orbite + cœur lumineux
      for (let i = 0; i < 4; i++) {
        const a = rot * 1.65 + i * (Math.PI / 2), ox = cx + Math.cos(a) * 82, oy = cy + Math.sin(a) * 64;
        ctx.fillStyle = i & 1 ? P.goldHi : "#e0f2fe";
        ctx.beginPath(); ctx.moveTo(ox, oy - 6); ctx.lineTo(ox + 4, oy); ctx.lineTo(ox, oy + 6); ctx.lineTo(ox - 4, oy); ctx.closePath(); ctx.fill();
      }
      drawGlow(ctx, cx, cy - 2, 48, "186,248,255", 0.28 + 0.12 * p);
    }
    ctx.restore(); return true;
  }

  function drawSouthPortalPassage(ctx, sx, sy, r, c, t, s) {
    const cg = s && s.landmarks && s.landmarks.citadelGate;
    if (!cg || r !== cg.y || c < cg.x0 || c > cg.x1) return false;
    const off = c - cg.x0, p = osc(t, 2.6, off * 0.6);
    fr(ctx, "rgba(14,36,64,0.28)", sx, sy, T, T);
    ctx.strokeStyle = `rgba(165,243,252,${(0.32 + 0.16 * p).toFixed(2)})`; ctx.lineWidth = 1.5; ctx.strokeRect(sx + 2, sy + 3, T - 4, T - 6);
    fr(ctx, `rgba(52,211,153,${(0.12 + 0.08 * p).toFixed(2)})`, sx + 2, sy + 3, T - 4, T - 6);
    if (off === 1) { drawGlow(ctx, sx + 16, sy + 14, 30, "52,211,153", 0.24 + 0.10 * p); drawChevron(ctx, sx, sy, "S", t, "224,242,254", 0.1); }
    return true;
  }

  function drawReliefTile(ctx, sx, sy, r, c, tile, rc, s, extra) {
    const t = (rc && rc.t) || 0;
    if (tile === T_ALTAR) return drawBossAltarRelief(ctx, sx, sy, r, c, t, s, extra);
    if (tile === T_PASSAGE) return drawSouthPortalPassage(ctx, sx, sy, r, c, t, s);
    return false;
  }

  /* 7. PROPS DÉDIÉS DU PIC (100 % vraies tuiles) */
  function drawPeakProp(ctx, sx, sy, r, c, t, it) {
    const k = it && it.kind, p = osc(t, 2.6, c * 0.7 + r * 0.5);
    const f8 = Math.floor((t || 0) * 5.2 + c + r) & 7;
    if (k === "runic_pillar") {
      const bob = Math.sin((t || 0) * 2.5 + c * 0.9) * 2.2;
      drawShadow(ctx, sx + 16, sy + 29, 13, 5, 0.36);
      if (!sprClean(ctx, "g6.pil_stone_t", sx + 3, sy - 20, 26, 50)) {
        fr(ctx, P.ic3, sx + 7, sy - 20, 18, 40); fr(ctx, P.ic1, sx + 9, sy - 20, 14, 38);
      }
      fr(ctx, "rgba(158,218,248,0.14)", sx + 3, sy - 20, 26, 48);
      fr(ctx, P.gold, sx + 5, sy + 22, 22, 2); fr(ctx, P.gold, sx + 5, sy - 16, 22, 2);
      ctx.fillStyle = P.icHi; ctx.beginPath();
      ctx.moveTo(sx + 16, sy - 33 + bob); ctx.lineTo(sx + 21, sy - 26 + bob); ctx.lineTo(sx + 16, sy - 21 + bob); ctx.lineTo(sx + 11, sy - 26 + bob); ctx.closePath(); ctx.fill();
      drawGlow(ctx, sx + 16, sy - 26 + bob, 18, "52,211,153", 0.24 + 0.1 * p);
    } else if (k === "aurora_brazier") {
      drawShadow(ctx, sx + 16, sy + 28, 12, 4.5, 0.36);
      if (!sprClean(ctx, "g6.rc_crest_0", sx + 6, sy + 16, 20, 14)) { fr(ctx, P.st0, sx + 6, sy + 18, 20, 10); fr(ctx, P.gold, sx + 6, sy + 17, 20, 2); }
      const bf = Math.floor((t || 0) * 8 + c + r) & 7;
      if (!sprClean(ctx, "g6.rc_braz_s" + bf, sx + 4, sy - 10, 24, 34)) sprClean(ctx, "g6.brazier_" + bf, sx + 4, sy - 14, 24, 38);
      drawGlow(ctx, sx + 16, sy + 4, 28 + p * 4, "255,180,74", 0.24 + 0.09 * p);
      drawGlow(ctx, sx + 16, sy + 2, 20, "34,211,238", 0.12 + 0.06 * p);
    } else if (k === "guardian_statue") {
      const bob = Math.sin((t || 0) * 2.8 + c * 0.8 + r * 0.4) * 1.8;
      drawShadow(ctx, sx + 16, sy + 28, 12, 4.5, 0.36);
      if (!sprClean(ctx, "g6.rc_crest_4", sx + 5, sy + 14, 22, 16)) { fr(ctx, P.st0, sx + 7, sy + 20, 18, 9); fr(ctx, P.gold, sx + 8, sy + 19, 16, 2); }
      fr(ctx, P.gold, sx + 9, sy + 14, 14, 1);
      if (!sprClean(ctx, "g6.pil_orb_b", sx + 3, sy - 18, 26, 40)) { fr(ctx, P.st2, sx + 10, sy - 2, 12, 20); el(ctx, P.auC, sx + 16, sy - 8, 6, 6); }
      drawGlow(ctx, sx + 16, sy - 10, 22 + p * 4, "56,214,248", 0.25 + 0.10 * p);
      ctx.fillStyle = P.goldHi; ctx.beginPath();
      ctx.moveTo(sx + 16, sy - 27 + bob); ctx.lineTo(sx + 19, sy - 22 + bob); ctx.lineTo(sx + 16, sy - 18 + bob); ctx.lineTo(sx + 13, sy - 22 + bob); ctx.closePath(); ctx.fill();
    } else if (k === "aurora_banner") {
      const sw = Math.sin((t || 0) * 3.0 + c * 0.8 + r * 0.5) * 2.4;
      drawShadow(ctx, sx + 16, sy + 28, 8, 3, 0.28);
      fr(ctx, P.iron, sx + 14, sy - 16, 4, 44); fr(ctx, P.gold, sx + 8, sy - 15, 16, 3);
      if (!sprClean(ctx, BAN_B[(c + r) % 5], Math.round(sx + 6 + sw * 0.45), sy - 12, 20, 26)) {
        ctx.fillStyle = P.ry0; ctx.fillRect(sx + 10, sy - 12, 12, 22);
      }
    } else if (k === "crystal_obelisk") {
      drawShadow(ctx, sx + 16, sy + 28, 10, 4, 0.32);
      fr(ctx, P.st0, sx + 8, sy + 21, 16, 7); fr(ctx, P.gold, sx + 9, sy + 20, 14, 2);
      if (!sprClean(ctx, SPIRES[(c + r) % 6], sx - 2, sy - 14, 36, 40)) tri(ctx, P.ic2, sx + 9, sy + 20, sx + 16, sy - 15, sx + 23, sy + 20);
      sprClean(ctx, "g6.fcry_" + f8, sx + 6, sy - 12, 20, 34);
      drawGlow(ctx, sx + 16, sy + 2, 22 + p * 5, "52,211,153", 0.22 + 0.09 * p);
    }
  }

  function drawGroundDecal(ctx, sx, sy, r, c, tile, rc, s) {
    if (!s || tile === T_WALL || tile === T_HAZARD) return false;
    const t = (rc && rc.t) || 0, lm = s.landmarks || {};
    const idx = getPicIdx(lm), list = idx && idx.props[c + "," + r];
    if (list) for (let i = 0; i < list.length; i++) drawPeakProp(ctx, sx, sy, r, c, t, list[i]);
    return false;
  }

  /* 8. ATMOSPHÈRE BORÉALE DU PIC */
  function drawAtmosphere(rc) {
    const ctx = rc && rc.ctx, s = rc && rc.session;
    if (!ctx || !s) return;
    const w = rc.viewW || rc.VIEW_W || 448, h = rc.viewH || rc.VIEW_H || 352;
    const camX = rc.camX || 0, camY = rc.camY || 0, t = rc.t || 0, lm = s.landmarks || {};
    ctx.save();

    // Rideaux verticaux d'aurores boréales en partie haute
    const bands = [
      { rgb: "52,211,153", a: 0.13, y: 0.08, amp: 12, spd: 0.48, ph: 0.2 },
      { rgb: "34,211,238", a: 0.11, y: 0.15, amp: 14, spd: 0.38, ph: 1.9 },
      { rgb: "167,139,250", a: 0.09, y: 0.22, amp: 10, spd: 0.56, ph: 3.7 }
    ];
    for (let b = 0; b < bands.length; b++) {
      const bd = bands[b];
      for (let x = 0; x < w; x += 24) {
        const cy = h * bd.y + Math.sin(x * 0.013 + t * bd.spd + bd.ph) * bd.amp;
        const sh = 0.65 + 0.35 * Math.sin(x * 0.036 + t * 1.4 + bd.ph);
        const gr = ctx.createLinearGradient(0, cy - 18, 0, cy + 56);
        gr.addColorStop(0, `rgba(${bd.rgb},0)`);
        gr.addColorStop(0.4, `rgba(${bd.rgb},${(bd.a * sh).toFixed(3)})`);
        gr.addColorStop(1, `rgba(${bd.rgb},0)`);
        ctx.fillStyle = gr;
        ctx.fillRect(x, Math.max(0, Math.round(cy - 18)), 25, 74);
      }
    }

    // Rayonnement derrière le Monolithe Couronne Nord
    const mx = 15.5 * T - camX, my = 1.6 * T - camY;
    if (mx > -200 && mx < w + 200 && my > -160 && my < h + 160) {
      const p = osc(t, 1.9, 0.3);
      drawGlow(ctx, mx, my, 150 + p * 18, "52,211,153", 0.16 + 0.06 * p);
      drawGlow(ctx, mx, my - 12, 108, "167,139,250", 0.11 + 0.04 * p);
    }

    // Halo de l'Autel du Boss + particules dorées/cyan ascendantes
    const ba = lm.bossAltar || { x: 15, y: 13 };
    const ax = (ba.x + 0.5) * T - camX, ay = (ba.y + 0.5) * T - camY;
    if (ax > -220 && ax < w + 220 && ay > -220 && ay < h + 220) {
      const p = osc(t, 2.1, 0.4), alive = isBossAlive(s);
      drawGlow(ctx, ax, ay, 178 + p * 20, alive ? "52,211,153" : "148,184,214", alive ? 0.12 + 0.05 * p : 0.06);
      drawGlow(ctx, ax, ay - 22, 126, alive ? "129,140,248" : "148,184,214", alive ? 0.09 + 0.04 * p : 0.04);
      const count = alive ? 10 : 4;
      for (let i = 0; i < count; i++) {
        const cyc = (t * 0.34 + i / count) % 1;
        const px = Math.round(ax + Math.cos(i * 1.1 + cyc * 3.1) * (44 + (i % 3) * 24));
        const py = Math.round(ay + 28 - cyc * 84);
        fr(ctx, `rgba(${i & 1 ? "254,240,138" : "165,243,252"},${((1 - cyc) * 0.88).toFixed(2)})`, px, py, 2, 2);
      }
    }

    // Halo du Portail Sud
    const gx = 15.5 * T - camX, gy = 30.5 * T - camY;
    if (gx > -160 && gx < w + 160 && gy > -120 && gy < h + 120) {
      drawGlow(ctx, gx, gy, 108, "52,211,153", 0.16 + 0.06 * osc(t, 2.2, 0.5));
    }

    // Halos des braseros et obélisques (culling caméra)
    const props = lm.peakProps || [];
    for (let i = 0; i < props.length; i++) {
      const it = props[i];
      if (!it || (it.kind !== "aurora_brazier" && it.kind !== "crystal_obelisk")) continue;
      const lx = (it.x + 0.5) * T - camX, ly = (it.y + 0.35) * T - camY;
      if (lx < -80 || lx > w + 80 || ly < -80 || ly > h + 80) continue;
      const p = osc(t, it.kind === "aurora_brazier" ? 5.2 : 2.3, it.x * 0.8 + it.y * 0.5);
      if (it.kind === "aurora_brazier") drawGlow(ctx, lx, ly, 48 + p * 6, "255,176,74", 0.13 + 0.05 * p);
      else drawGlow(ctx, lx, ly, 42 + p * 6, "52,211,153", 0.12 + 0.05 * p);
    }

    ctx.restore();
  }

  function drawSolidProp(ctx, sx, sy, r, c, t, s) {
    if (!s) return false;
    const idx = getPicIdx(s.landmarks), list = idx && idx.props[c + "," + r];
    if (list) for (let i = 0; i < list.length; i++) drawPeakProp(ctx, sx, sy, r, c, t, list[i]);
    return true;
  }

  WE.GLACIER_PIC = {
    VERSION: "V8.0-v81l",
    drawGroundTile: drawArenaGroundTile,
    drawGroundDecal,
    drawSolidProp,
    drawWallTile,
    drawWallCanopy,
    drawReliefTile,
    drawAtmosphere
  };
})();
