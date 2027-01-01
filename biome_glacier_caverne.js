/* ============================================================================
   BIOME 6 — GLACIER : CAVERNE DES CRISTAUX (Z4, v79t Grand Arc)
   Grotte marine souterraine lumineuse (36×36) :
   - Eau marine turquoise animée, caustiques sous-marines, écume bioluminescente
   - Épave de barque & cristaux immergés brillants sous la surface
   - 5 ponts : passerelles minières givrées + Grand Pont de Cristal au Nord
   - Grand Monolithe de Cristal central (2×2 + flèche sommitale en canopy)
   - Cascades souterraines jumelles animées, géodes géantes & mares lumineuses
   - 3 arches différenciées (marine S, glace E, aurore N) & rayons de voûte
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
  const T_GRASS = WE.T_GRASS !== undefined ? WE.T_GRASS : 3;
  const T_HAZARD = WE.T_HAZARD !== undefined ? WE.T_HAZARD : 4;
  const T_BRIDGE = WE.T_BRIDGE !== undefined ? WE.T_BRIDGE : 5;
  const T_PASSAGE = WE.T_PASSAGE !== undefined ? WE.T_PASSAGE : 9;

  const { spr, sprClean, drawGlow, drawShadow, osc, tileHash, isWall, isWater, isPath, getCell } = GH;

  const P = {
    void: "#081220", rock0: "#112136", rock1: "#19304a", rock2: "#244263", rockHi: "#5c8eb8",
    fl0: "#243b54", fl1: "#304a68", p0: "#3e5f82", p1: "#587ea6",
    sea0: "#0a2a47", sea1: "#0e4d73", sea2: "#16809e", seaHi: "#7be8f5",
    cry0: "#0d598a", cry1: "#1ba3d4", cry2: "#67e8f9", cryHi: "#e0fbff",
    amy0: "#4c1d95", amy1: "#7c3aed", amy2: "#c4b5fd",
    aur0: "#0f766e", aur1: "#2dd4bf", aur2: "#a7f3d0",
    wood0: "#2b1c14", wood1: "#4a3122", wood2: "#6e4b34", wood3: "#946848", iron: "#1f2937"
  };

  const F_CFLOOR = ["g6.cfloor_0", "g6.cfloor_1", "g6.cfloor_2"];
  const F_CFLOOR_P = ["g6.cfloor_p0", "g6.cfloor_p1", "g6.cfloor_p2"];
  const F_FICE = ["g6.f_ice_0", "g6.f_ice_1", "g6.f_ice_2", "g6.f_ice_3"];

  const fr = (ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h)); };
  const el = (ctx, col, x, y, rx, ry) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); };
  const pick3x3 = (n, s, w, e) => !n && !w ? "tl" : !n && !e ? "tr" : !s && !w ? "bl" : !s && !e ? "br" : !n ? "t" : !s ? "b" : !w ? "l" : !e ? "r" : "c";
  const findBox = (ls, r, c) => { if (!ls) return null; for (let i = 0; i < ls.length; i++) { const b = ls[i]; if (c >= b.x0 && c <= b.x1 && r >= b.y0 && r <= b.y1) return b; } return null; };
  const drawRim = (ctx, col, sx, sy, n, s, w, e, k) => {
    ctx.fillStyle = col;
    if (!n) ctx.fillRect(sx, sy, T, k); if (!s) ctx.fillRect(sx, sy + T - k, T, k);
    if (!w) ctx.fillRect(sx, sy, k, T); if (!e) ctx.fillRect(sx + T - k, sy, k, T);
  };

  const _idxCache = typeof WeakMap === "function" ? new WeakMap() : null;
  let _monolithCv = null;

  function getCaveIdx(lm) {
    if (!lm) return null;
    if (_idxCache && _idxCache.has(lm)) return _idxCache.get(lm);
    const props = Object.create(null), wfWall = Object.create(null), wfPool = Object.create(null);
    const arr = lm.caverneProps || [];
    for (let i = 0; i < arr.length; i++) {
      const it = arr[i];
      if (!it || !Number.isFinite(it.x) || !Number.isFinite(it.y)) continue;
      (props[it.x + "," + it.y] = props[it.x + "," + it.y] || []).push(it);
    }
    const wfs = lm.waterfalls || [];
    for (let i = 0; i < wfs.length; i++) {
      const wf = wfs[i];
      for (let x = wf.x0; x <= wf.x1; x++) {
        wfWall[x + "," + wf.wallY] = wf;
        for (let y = wf.poolY0; y <= wf.poolY1; y++) wfPool[x + "," + y] = wf;
      }
    }
    const out = { props, wfWall, wfPool };
    if (_idxCache) _idxCache.set(lm, out);
    return out;
  }

  /* 1. CANVAS HORS-ÉCRAN : GRAND MONOLITHE DE CRISTAL (2×2 = 64×64, 100 % vraies tuiles pack) */
  function getMonolithCv() {
    if (_monolithCv) return _monolithCv;
    if (typeof document === "undefined") return null;
    if (!(GH.ready && GH.ready("g6.fountain_sm") && GH.ready("g6.spire_e") && GH.ready("g6.crys_obelisk"))) return null;
    const cv = document.createElement("canvas"); cv.width = 64; cv.height = 64;
    const g = cv.getContext("2d"); if (!g) return null;
    g.imageSmoothingEnabled = false;

    // Ombre douce au sol + socle octogonal pierre & glace (fdr_winter_village)
    g.fillStyle = "rgba(8,20,36,0.42)";
    g.beginPath(); g.ellipse(32, 54, 29, 10, 0, 0, Math.PI * 2); g.fill();
    spr(g, "g6.fountain_sm", 2, 8, 60, 54);
    // Glacis bleu-saphir profond pour contraster le cœur cristallin
    el(g, "rgba(12,42,84,0.44)", 32, 34, 21, 16);
    // Flancs de flèches glacées du pack (fd_winter_village), plus bas & écartés
    sprClean(g, "g6.spire_e", 0, 22, 24, 26);
    sprClean(g, "g6.spire_f", 40, 22, 24, 26);
    // Ombre douce juste derrière l'obélisque central pour détacher sa silhouette
    el(g, "rgba(8,18,44,0.45)", 32, 32, 13, 18);
    // Cœur cristallin central : obélisque du pack grotte en glacis indigo-cyan
    const ob = document.createElement("canvas"); ob.width = 26; ob.height = 48;
    const og = ob.getContext("2d");
    if (og) {
      og.imageSmoothingEnabled = false;
      sprClean(og, "g6.crys_obelisk", 0, 0, 26, 48);
      og.globalCompositeOperation = "source-atop";
      const cg = og.createLinearGradient(0, 0, 0, 48);
      cg.addColorStop(0, "rgba(56,189,248,0.28)");
      cg.addColorStop(1, "rgba(99,102,241,0.34)");
      og.fillStyle = cg; og.fillRect(0, 0, 26, 48);
      og.globalCompositeOperation = "source-over";
      g.drawImage(ob, 19, 4);
    }

    return (_monolithCv = cv);
  }

  /* 2. DÉCORS AQUATIQUES : CRISTAUX IMMERGÉS */

  function drawSubmergedCrystal(ctx, sx, sy, r, c, t) {
    const p = osc(t, 2.1, r * 0.7 + c * 1.1);
    const h = tileHash(r, c, 313), dx = sx + 16 + ((h % 5) - 2), dy = sy + 17 + (((h >>> 3) % 5) - 2);
    drawGlow(ctx, dx, dy, 24 + p * 6, (h & 1) ? "45,212,191" : "56,189,248", 0.22 + 0.10 * p);
    el(ctx, `rgba(125,211,252,${(0.22 + 0.12 * p).toFixed(2)})`, dx, dy, 10, 6);
    ctx.fillStyle = `rgba(${(h & 1) ? "153,246,228" : "186,230,253"},${(0.45 + 0.25 * p).toFixed(2)})`;
    ctx.beginPath(); ctx.moveTo(dx, dy - 7); ctx.lineTo(dx + 5, dy); ctx.lineTo(dx + 2, dy + 4); ctx.lineTo(dx - 4, dy + 3); ctx.lineTo(dx - 5, dy - 2); ctx.closePath(); ctx.fill();
    fr(ctx, `rgba(255,255,255,${(0.35 + 0.35 * p).toFixed(2)})`, dx - 1, dy - 4, 2, 3);
  }

  /* 3. SOLS, EAU MARINE & PONTS */
  function drawMarineWater(ctx, sx, sy, r, c, t, nb, s, isBridge) {
    const f = Math.floor((t || 0) * 2.6) & 3;
    if (isBridge) {
      if (!spr(ctx, `g6.water2_c_${f}`, sx, sy, T, T)) fr(ctx, P.sea0, sx, sy, T, T);
      fr(ctx, "rgba(8,56,92,0.28)", sx, sy, T, T);
      return;
    }
    const isWaterOrWall = (rr, cc) => isWater(s, rr, cc) || isWall(s, rr, cc);
    const nW = s ? isWater(s, r - 1, c) : Boolean(nb && (nb[0] === T_HAZARD || nb[0] === T_BRIDGE));
    const sW = s ? isWater(s, r + 1, c) : Boolean(nb && (nb[1] === T_HAZARD || nb[1] === T_BRIDGE));
    const wW = s ? isWater(s, r, c - 1) : Boolean(nb && (nb[2] === T_HAZARD || nb[2] === T_BRIDGE));
    const eW = s ? isWater(s, r, c + 1) : Boolean(nb && (nb[3] === T_HAZARD || nb[3] === T_BRIDGE));
    const nOpen = s ? isWaterOrWall(r - 1, c) : nW;
    const sOpen = s ? isWaterOrWall(r + 1, c) : sW;
    const wOpen = s ? isWaterOrWall(r, c - 1) : wW;
    const eOpen = s ? isWaterOrWall(r, c + 1) : eW;
    const nwOpen = s ? isWaterOrWall(r - 1, c - 1) : nOpen && wOpen;
    const neOpen = s ? isWaterOrWall(r - 1, c + 1) : nOpen && eOpen;
    const swOpen = s ? isWaterOrWall(r + 1, c - 1) : sOpen && wOpen;
    const seOpen = s ? isWaterOrWall(r + 1, c + 1) : sOpen && eOpen;
    const hasLandShore = !nOpen || !sOpen || !wOpen || !eOpen;
    if (hasLandShore) drawCavernFloor(ctx, sx, sy, r, c, s);
    ctx.save();
    if (hasLandShore && GH.traceRoundedCell) { GH.traceRoundedCell(ctx, sx, sy, 2, 7, nOpen, sOpen, wOpen, eOpen); ctx.clip(); }
    if (!spr(ctx, `g6.water2_c_${f}`, sx, sy, T, T)) fr(ctx, P.sea0, sx, sy, T, T);
    fr(ctx, "rgba(8,56,92,0.28)", sx, sy, T, T);
    const ca = osc(t, 2.2, r * 0.8 + c * 0.6);
    if (ca > 0.35) {
      const a = ((ca - 0.35) * 0.24).toFixed(3);
      const ox = Math.sin((t || 0) * 1.6 + r * 0.9 + c * 0.5) * 4;
      fr(ctx, `rgba(103,232,249,${a})`, sx + 5 + ox, sy + 7, 13, 2);
      fr(ctx, `rgba(167,243,208,${a})`, sx + 12 - ox * 0.7, sy + 19, 10, 2);
    }
    if (!nOpen) fr(ctx, "rgba(10,32,56,0.26)", sx, sy + 2, T, 3);
    if (s && isWall(s, r - 1, c)) fr(ctx, "rgba(6,16,32,0.42)", sx, sy, T, 7);
    ctx.restore();
    if (hasLandShore && GH.strokeShoreEdges) {
      const foam = (0.44 + 0.14 * osc(t, 2.7, r * 0.5 + c * 0.7)).toFixed(2);
      ctx.save();
      ctx.strokeStyle = "rgba(8,26,48,0.44)"; ctx.lineWidth = 2.5;
      GH.strokeShoreEdges(ctx, sx, sy, 2, 7, nOpen, sOpen, wOpen, eOpen);
      ctx.strokeStyle = `rgba(165,243,252,${foam})`; ctx.lineWidth = 1.5;
      GH.strokeShoreEdges(ctx, sx, sy, 2, 7, nOpen, sOpen, wOpen, eOpen);
      ctx.restore();
    }
    if (s) {
      const isLand = (rr, cc) => { const v = getCell(s, rr, cc); return v !== T_WALL && v !== T_HAZARD && v !== T_BRIDGE; };
      const cap = (cx, cy, a0, a1) => {
        ctx.save();
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 6, a0, a1); ctx.closePath(); ctx.clip();
        drawCavernFloor(ctx, sx, sy, r, c, s);
        ctx.restore();
        ctx.save();
        ctx.strokeStyle = "rgba(148,232,252,0.34)"; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(cx, cy, 6, a0, a1); ctx.stroke();
        ctx.restore();
      };
      if (nW && wW && !nwOpen && isLand(r - 1, c - 1) && getCell(s, r - 1, c) !== T_BRIDGE && getCell(s, r, c - 1) !== T_BRIDGE) cap(sx, sy, 0, Math.PI * 0.5);
      if (nW && eW && !neOpen && isLand(r - 1, c + 1) && getCell(s, r - 1, c) !== T_BRIDGE && getCell(s, r, c + 1) !== T_BRIDGE) cap(sx + T, sy, Math.PI * 0.5, Math.PI);
      if (sW && eW && !seOpen && isLand(r + 1, c + 1) && getCell(s, r + 1, c) !== T_BRIDGE && getCell(s, r, c + 1) !== T_BRIDGE) cap(sx + T, sy + T, Math.PI, Math.PI * 1.5);
      if (sW && wW && !swOpen && isLand(r + 1, c - 1) && getCell(s, r + 1, c) !== T_BRIDGE && getCell(s, r, c - 1) !== T_BRIDGE) cap(sx, sy + T, Math.PI * 1.5, Math.PI * 2);
    }
    const idx = getCaveIdx(s && s.landmarks);
    if (idx && idx.wfPool[c + "," + r]) {
      const p = osc(t, 5.2, c * 0.9 + r * 0.4);
      el(ctx, `rgba(224,249,255,${(0.32 + 0.22 * p).toFixed(2)})`, sx + 16, sy + 16, 13 + p * 3, 7 + p * 2);
      ctx.strokeStyle = `rgba(186,230,253,${(0.55 - p * 0.25).toFixed(2)})`; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(sx + 16, sy + 16, 8 + p * 6, 4 + p * 3, 0, 0, Math.PI * 2); ctx.stroke();
    }
    const list = idx && idx.props[c + "," + r];
    if (list) for (let i = 0; i < list.length; i++) {
      if (list[i].kind === "submerged_crystal") drawSubmergedCrystal(ctx, sx, sy, r, c, t);
    }
  }

  function drawCavernBridge(ctx, sx, sy, r, c, t, nb, s) {
    drawMarineWater(ctx, sx, sy, r, c, t, nb, s, true);
    const meta = findBox(s && s.landmarks && s.landmarks.bridges, r, c);
    const style = (meta && meta.style) || "mine";
    const nBr = getCell(s, r - 1, c) === T_BRIDGE, sBr = getCell(s, r + 1, c) === T_BRIDGE;
    const wBr = getCell(s, r, c - 1) === T_BRIDGE, eBr = getCell(s, r, c + 1) === T_BRIDGE;
    const nHaz = getCell(s, r - 1, c) === T_HAZARD, sHaz = getCell(s, r + 1, c) === T_HAZARD;
    const wHaz = getCell(s, r, c - 1) === T_HAZARD, eHaz = getCell(s, r, c + 1) === T_HAZARD;
    const horiz = meta && meta.orient ? meta.orient === "h" : (wBr || eBr) && !(nBr || sBr);

    if (style === "crystal") {
      const p = osc(t, 2.4, r * 0.6 + c * 0.5);
      if (!spr(ctx, F_FICE[(r + c) & 3], sx, sy, T, T)) fr(ctx, "#3898c9", sx, sy, T, T);
      fr(ctx, `rgba(103,232,249,${(0.26 + 0.10 * p).toFixed(2)})`, sx, sy, T, T);
      fr(ctx, "rgba(224,251,255,0.28)", sx + 2, sy + 2, T - 4, 3);
      fr(ctx, "rgba(24,92,138,0.16)", sx, sy + 15, T, 1); fr(ctx, "rgba(24,92,138,0.14)", sx + 15, sy, 1, T);
      if (wHaz) { fr(ctx, "rgba(14,116,164,0.48)", sx, sy, 1, T); fr(ctx, "#67e8f9", sx + 1, sy, 2, T); fr(ctx, "#e0fbff", sx + 1, sy + 4, 1, 10); }
      if (eHaz) { fr(ctx, "rgba(14,116,164,0.48)", sx + T - 1, sy, 1, T); fr(ctx, "#67e8f9", sx + T - 3, sy, 2, T); fr(ctx, "#e0fbff", sx + T - 2, sy + 14, 1, 10); }
      if (nHaz) { fr(ctx, "rgba(14,116,164,0.48)", sx, sy, T, 1); fr(ctx, "#67e8f9", sx, sy + 1, T, 2); fr(ctx, "#e0fbff", sx + 4, sy + 1, 10, 1); }
      if (sHaz) { fr(ctx, "rgba(14,116,164,0.48)", sx, sy + T - 1, T, 1); fr(ctx, "#67e8f9", sx, sy + T - 3, T, 2); fr(ctx, "#e0fbff", sx + 14, sy + T - 2, 10, 1); }
      if (!nBr && !nHaz) fr(ctx, "rgba(224,251,255,0.48)", sx, sy, T, 2);
      if (!sBr && !sHaz) fr(ctx, "rgba(224,251,255,0.42)", sx, sy + T - 2, T, 2);
      if (c === 18 && (r & 1) === 0) {
        ctx.fillStyle = `rgba(224,251,255,${(0.45 + 0.25 * p).toFixed(2)})`;
        ctx.beginPath(); ctx.moveTo(sx + 16, sy + 10); ctx.lineTo(sx + 20, sy + 16); ctx.lineTo(sx + 16, sy + 22); ctx.lineTo(sx + 12, sy + 16); ctx.closePath(); ctx.fill();
      }
      return;
    }

    const thinH = horiz && ((nHaz && sBr && getCell(s, r + 2, c) === T_HAZARD) || (sHaz && nBr && getCell(s, r - 2, c) === T_HAZARD));
    if (GH.drawTileBridge) GH.drawTileBridge(ctx, sx, sy, r, c, { horiz, thinH, nBr, sBr, wBr, eBr, nHaz, sHaz, wHaz, eHaz, mine: true });
    else fr(ctx, P.wood2, sx, sy, T, T);
  }

  function drawCavernFloor(ctx, sx, sy, r, c, s) {
    const h = tileHash(r, c, 419);
    const wave = Math.sin(r * 0.31 + c * 0.24) + Math.cos(r * 0.17 - c * 0.29);
    const arr = wave > 0.65 ? F_CFLOOR_P : F_CFLOOR;
    if (!spr(ctx, arr[h % arr.length], sx, sy, T, T)) fr(ctx, P.fl0, sx, sy, T, T);
    fr(ctx, wave > 0.2 ? "rgba(38,118,168,0.18)" : "rgba(24,78,132,0.22)", sx, sy, T, T);
    if (h % 19 === 0) fr(ctx, "rgba(148,224,255,0.12)", sx + 6, sy + 10, 10, 2);
    if (h % 23 === 0) fr(ctx, "rgba(124,58,237,0.09)", sx + 12, sy + 18, 8, 2);
    if (s && isWall(s, r - 1, c)) { fr(ctx, "rgba(6,16,32,0.38)", sx, sy, T, 5); fr(ctx, "rgba(6,16,32,0.18)", sx, sy + 5, T, 4); }
    if (s && (isWater(s, r + 1, c) || isWater(s, r - 1, c) || isWater(s, r, c - 1) || isWater(s, r, c + 1))) {
      fr(ctx, "rgba(103,232,249,0.09)", sx, sy, T, T);
    }
  }

  function drawCavernPath(ctx, sx, sy, r, c, nb, s) {
    const h = tileHash(r, c, 523);
    const nC = s ? getCell(s, r - 1, c) : -1, sC = s ? getCell(s, r + 1, c) : -1;
    const wC = s ? getCell(s, r, c - 1) : -1, eC = s ? getCell(s, r, c + 1) : -1;
    const nP = (s ? isPath(s, r - 1, c) : Boolean(nb && nb[0] === T_PATH)) || nC === T_BRIDGE;
    const sP = (s ? isPath(s, r + 1, c) : Boolean(nb && nb[1] === T_PATH)) || sC === T_BRIDGE;
    const wP = (s ? isPath(s, r, c - 1) : Boolean(nb && nb[2] === T_PATH)) || wC === T_BRIDGE;
    const eP = (s ? isPath(s, r, c + 1) : Boolean(nb && nb[3] === T_PATH)) || eC === T_BRIDGE;
    if (!spr(ctx, F_CFLOOR_P[h % F_CFLOOR_P.length], sx, sy, T, T)) fr(ctx, P.p0, sx, sy, T, T);
    fr(ctx, "rgba(74,168,224,0.16)", sx, sy, T, T);
    drawRim(ctx, "rgba(12,32,56,0.16)", sx, sy, nP || nC === T_HAZARD, sP || sC === T_HAZARD, wP || wC === T_HAZARD, eP || eC === T_HAZARD, 2);
    ctx.fillStyle = "rgba(165,243,252,0.16)";
    if (!nP && nC !== T_HAZARD) ctx.fillRect(sx, sy + 2, T, 1); if (!wP && wC !== T_HAZARD) ctx.fillRect(sx + 2, sy, 1, T);
  }

  function drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, s) {
    const t = (rc && rc.t) || 0;
    if (tile === T_HAZARD) { drawMarineWater(ctx, sx, sy, r, c, t, nb, s); return true; }
    if (tile === T_BRIDGE) { drawCavernBridge(ctx, sx, sy, r, c, t, nb, s); return true; }
    if (tile === T_WALL) return false;
    drawCavernFloor(ctx, sx, sy, r, c, s);
    if (tile === T_GRASS) {
      el(ctx, "rgba(45,212,191,0.22)", sx + 16, sy + 18, 14, 10);
      el(ctx, "rgba(125,211,252,0.18)", sx + 16, sy + 16, 10, 7);
      return true;
    }
    if (tile === T_PATH || tile === T_PASSAGE) drawCavernPath(ctx, sx, sy, r, c, nb, s);
    return true;
  }

  /* 4. DÉCALS DE SOL : GÉODES GÉANTES, MARES LUMINEUSES, STALAGMITES */
  function drawGeodeGiant(ctx, sx, sy, r, c, t) {
    const p = osc(t, 2.3, r * 0.7 + c * 0.9), f8 = Math.floor((t || 0) * 5.2 + r + c) & 7;
    drawShadow(ctx, sx + 16, sy + 28, 14, 5, 0.36);
    drawGlow(ctx, sx + 16, sy + 14, 28, (r + c) & 1 ? "167,139,250" : "56,189,248", 0.22 + 0.10 * p);
    sprClean(ctx, "g6.crock_" + ((r + c) & 3), sx + 2, sy + 6, 26, 24);
    sprClean(ctx, "g6.fcry_" + f8, sx + 5, sy - 14, 22, 42);
  }

  function drawTidePool(ctx, sx, sy, r, c, t) {
    const p = osc(t, 2.5, r * 0.6 + c * 1.1);
    el(ctx, "rgba(14,77,115,0.52)", sx + 16, sy + 18, 12, 7.5);
    el(ctx, `rgba(45,212,191,${(0.28 + 0.14 * p).toFixed(2)})`, sx + 16, sy + 18, 9, 5.5);
    ctx.strokeStyle = `rgba(186,230,253,${(0.32 + 0.22 * p).toFixed(2)})`; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(sx + 16, sy + 18, 4 + p * 3.5, 2 + p * 1.8, 0, 0, Math.PI * 2); ctx.stroke();
  }

  function drawStalagmite(ctx, sx, sy, r, c, t) {
    const f = Math.floor((t || 0) * 3.4 + r + c) & 3;
    drawShadow(ctx, sx + 16, sy + 27, 10, 4, 0.34);
    if (!sprClean(ctx, ((r + c) & 1) ? "g6.ore_slate_" + f : "g6.cry_wide_" + f, sx + 3, sy - 8, 26, 38)) {
      ctx.fillStyle = P.rock2; ctx.beginPath(); ctx.moveTo(sx + 16, sy - 2); ctx.lineTo(sx + 24, sy + 26); ctx.lineTo(sx + 8, sy + 26); ctx.closePath(); ctx.fill();
      ctx.fillStyle = P.cry2; ctx.beginPath(); ctx.moveTo(sx + 16, sy + 2); ctx.lineTo(sx + 19, sy + 22); ctx.lineTo(sx + 13, sy + 22); ctx.closePath(); ctx.fill();
    }
  }

  function drawGroundDecal(ctx, sx, sy, r, c, tile, rc, s) {
    const lm = s && s.landmarks; if (!lm || tile === T_WALL) return false;
    const t = (rc && rc.t) || 0, idx = getCaveIdx(lm);
    const ch = lm.crystalHeart;
    if (ch && c >= ch.x0 - 1 && c <= ch.x1 + 1 && r >= ch.y0 - 1 && r <= ch.y1 + 1) {
      const p = osc(t, 2.2, c * 0.4 + r * 0.6);
      fr(ctx, `rgba(103,232,249,${(0.08 + 0.05 * p).toFixed(2)})`, sx, sy, T, T);
    }
    const list = idx && idx.props[c + "," + r];
    if (list) for (let i = 0; i < list.length; i++) {
      const k = list[i].kind;
      if (k === "geode_giant") drawGeodeGiant(ctx, sx, sy, r, c, t);
      else if (k === "tide_pool") drawTidePool(ctx, sx, sy, r, c, t);
      else if (k === "stalagmite_ice") drawStalagmite(ctx, sx, sy, r, c, t);
    }
    return false;
  }

  /* 5. MURS, MONOLITHE CENTRAL, CASCADES & 3 ARCHES */
  function drawMonolithWall(ctx, sx, sy, r, c, t, s) {
    const ch = s && s.landmarks && s.landmarks.crystalHeart;
    if (!ch || c < ch.x0 || c > ch.x1 || r < ch.y0 || r > ch.y1) return false;
    drawCavernFloor(ctx, sx, sy, r, c, s);
    const cv = getMonolithCv(), lx = c - ch.x0, ly = r - ch.y0;
    if (cv) {
      const prev = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
      ctx.drawImage(cv, lx * 32, ly * 32, 32, 32, sx, sy, T, T);
      ctx.imageSmoothingEnabled = prev;
    } else fr(ctx, P.cry1, sx + 2, sy + 2, T - 4, T - 4);
    const p = osc(t, 2.8, 0.4);
    drawGlow(ctx, sx + (lx === 0 ? T : 0), sy + (ly === 0 ? T : 0), 34 + p * 8, "103,232,249", 0.14 + 0.08 * p);
    if (lx === 1 && ly === 1) {
      const bob = Math.sin((t || 0) * 2.2) * 1.8;
      const f = Math.floor((t || 0) * 5.2) & 7;
      drawGlow(ctx, sx, sy - 16 + bob, 32 + p * 6, "103,232,249", 0.28 + 0.08 * p);
      drawGlow(ctx, sx, sy - 18 + bob, 20, "168,85,247", 0.16 + 0.06 * p);
      sprClean(ctx, "g6.fcry_" + f, sx - 12, sy - 38 + bob, 24, 46);
    }
    return true;
  }

  function drawWaterfallWall(ctx, sx, sy, r, c, t, s) {
    const idx = getCaveIdx(s && s.landmarks);
    if (!idx || !idx.wfWall[c + "," + r]) return false;
    fr(ctx, P.rock0, sx, sy, T, T);
    spr(ctx, "g6.cwall_f", sx, sy, T, T);
    fr(ctx, "rgba(10,36,68,0.40)", sx, sy, T, T);
    // Rebord rocheux en haut + filets d'eau lumineuse animés
    fr(ctx, P.rockHi, sx, sy, T, 3);
    const sh = ((t || 0) * 44) % T;
    for (let x = 2; x < T - 2; x += 6) {
      fr(ctx, P.sea2, sx + x, sy + 2, 5, T - 2);
      fr(ctx, P.cry2, sx + x + 1, sy + ((sh + x * 3) % (T - 8)), 3, 8);
      fr(ctx, "#e0fbff", sx + x + 2, sy + ((sh * 1.3 + x * 5) % (T - 6)), 1, 6);
    }
    const p = osc(t, 5.4, c * 0.7);
    fr(ctx, `rgba(224,251,255,${(0.45 + 0.25 * p).toFixed(2)})`, sx, sy + T - 4, T, 4);
    return true;
  }

  function drawCustomCaveArch(ctx, sx, sy, r, c, t, s) {
    const list = s && s.landmarks && s.landmarks.caveEntries; if (!list) return false;
    for (let i = 0; i < list.length; i++) {
      const e = list[i], d = e.dir;
      let match = false, off = 0, sRow = 0;
      if (d === "N") {
        const ty = e.y - 1;
        if (r === ty && c >= e.x - 1 && c <= e.x + 1) { match = true; off = c - e.x; }
      } else if (d === "S") {
        if ((r === e.y + 1 || r === e.y + 2) && c >= e.x - 2 && c <= e.x + 2) {
          match = true; off = c - e.x; sRow = r - (e.y + 1);
        }
      } else {
        const tx = d === "W" ? e.x - 1 : e.x + 1;
        if (c === tx && r >= e.y - 1 && r <= e.y + 1) { match = true; off = r - e.y; }
      }
      if (!match) continue;
      const fc = Math.floor((t || 0) * 4) & 3;
      const isAur = e.style === "aurora", isMar = e.style === "marine";
      const accent = isAur ? P.aur1 : isMar ? "#38bdf8" : "#93c5fd";
      const glow = isAur ? "45,212,191" : isMar ? "56,189,248" : "186,230,253";

      if (d === "S") {
        const p = osc(t, 2.2, off * 0.4);
        fr(ctx, "#0d1b2c", sx, sy, T, T);
        if (off === -2 || off === 2) {
          const lf = off < 0;
          spr(ctx, "g6.cwall_f", sx, sy, T, T);
          fr(ctx, "rgba(12,38,74,0.34)", sx, sy, T, T);
          fr(ctx, "#162d47", lf ? sx + 14 : sx + 2, sy, 16, T);
          fr(ctx, "#26486c", lf ? sx + 16 : sx + 2, sy, 12, T);
          fr(ctx, accent, lf ? sx + 26 : sx + 4, sy + (sRow === 0 ? 4 : 0), 2, sRow === 0 ? 28 : 22);
          if (sRow === 0) {
            const vx = lf ? sx + 22 : sx + 8;
            fr(ctx, accent, vx, sy + 6, 2, 20);
            drawGlow(ctx, vx + 1, sy + 16, 16, "103,232,249", 0.16 + 0.05 * p);
          }
        } else {
          // Large tunnel marin lumineux (72px x 60px) vers le fjord glacé
          const lg = ctx.createLinearGradient(sx, sy, sx, sy + T);
          if (sRow === 0) {
            lg.addColorStop(0, "rgba(18,52,92,0.88)");
            lg.addColorStop(0.55, `rgba(56,189,248,${(0.38 + 0.10 * p).toFixed(2)})`);
            lg.addColorStop(1, `rgba(186,238,255,${(0.56 + 0.10 * p).toFixed(2)})`);
          } else {
            lg.addColorStop(0, `rgba(186,238,255,${(0.56 + 0.10 * p).toFixed(2)})`);
            lg.addColorStop(0.65, `rgba(224,248,255,${(0.76 + 0.10 * p).toFixed(2)})`);
            lg.addColorStop(1, "rgba(12,30,52,0.92)");
          }
          if (off === 0) {
            if (sRow === 0) {
              ctx.fillStyle = lg; ctx.fillRect(sx, sy, T, T);
              fr(ctx, "rgba(224,251,255,0.22)", sx + 6, sy + 16, T - 12, 16);
            } else {
              ctx.save();
              ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + T, sy); ctx.lineTo(sx + T, sy + 28);
              ctx.quadraticCurveTo(sx + 16, sy + 32, sx, sy + 28); ctx.closePath(); ctx.clip();
              ctx.fillStyle = lg; ctx.fillRect(sx, sy, T, T);
              ctx.restore();
            }
          } else {
            const lf = off < 0;
            const xOpen = lf ? sx + 12 : sx;
            const wOpen = 20;
            if (sRow === 0) {
              ctx.fillStyle = lg; ctx.fillRect(xOpen, sy, wOpen, T);
              fr(ctx, "#162d47", lf ? sx : sx + 20, sy, 12, T);
              fr(ctx, "#2c547a", lf ? sx + 4 : sx + 20, sy, 8, T);
              fr(ctx, accent, lf ? sx + 10 : sx + 20, sy, 2, T);
            } else {
              ctx.save();
              ctx.beginPath();
              if (lf) { ctx.moveTo(xOpen, sy); ctx.lineTo(sx + T, sy); ctx.lineTo(sx + T, sy + 28); ctx.quadraticCurveTo(xOpen + 4, sy + 28, xOpen, sy + 16); }
              else { ctx.moveTo(sx, sy); ctx.lineTo(sx + wOpen, sy); ctx.lineTo(sx + wOpen, sy + 16); ctx.quadraticCurveTo(sx + wOpen - 4, sy + 28, sx, sy + 28); }
              ctx.closePath(); ctx.clip();
              ctx.fillStyle = lg; ctx.fillRect(xOpen, sy, wOpen, T);
              ctx.restore();
              // Piédroit sculpté qui accompagne l'arrondi bas
              fr(ctx, "#162d47", lf ? sx : sx + 20, sy, 12, 22);
              fr(ctx, "#2c547a", lf ? sx + 4 : sx + 20, sy, 8, 18);
              fr(ctx, accent, lf ? sx + 10 : sx + 20, sy, 2, 16);
              fr(ctx, "#0e1d30", lf ? sx : sx + 12, sy + 26, 20, 6);
            }
          }
        }
        return true;
      }

      fr(ctx, "#0e1d30", sx, sy, T, T);
      spr(ctx, "g6.cwall_f", sx, sy, T, T);
      fr(ctx, "rgba(12,38,74,0.34)", sx, sy, T, T);

      if (d === "N") {
        const p = osc(t, 2.4, off * 0.4), glowA = (0.30 + 0.10 * p).toFixed(2);
        const ng = ctx.createLinearGradient(sx, sy, sx, sy + T);
        ng.addColorStop(0, "#061120");
        ng.addColorStop(0.55, `rgba(${glow},${glowA})`);
        ng.addColorStop(1, "rgba(103,232,249,0.18)");
        if (off === 0) {
          fr(ctx, "#2c5072", sx, sy + 2, T, 6);
          fr(ctx, "#4e7ca4", sx, sy + 2, T, 2);
          fr(ctx, accent, sx, sy + 7, T, 2);
          ctx.fillStyle = ng; ctx.fillRect(sx, sy + 8, T, T - 8);
          fr(ctx, "#bae6fd", sx + 7, sy + 8, 2, 5);
          fr(ctx, "#bae6fd", sx + 23, sy + 8, 2, 5);
        } else {
          const lf = off < 0;
          ctx.save();
          ctx.beginPath();
          if (lf) { ctx.moveTo(sx + 12, sy + T); ctx.lineTo(sx + 12, sy + 16); ctx.quadraticCurveTo(sx + 14, sy + 8, sx + T, sy + 8); ctx.lineTo(sx + T, sy + T); }
          else { ctx.moveTo(sx, sy + 8); ctx.quadraticCurveTo(sx + 18, sy + 8, sx + 20, sy + 16); ctx.lineTo(sx + 20, sy + T); ctx.lineTo(sx, sy + T); }
          ctx.closePath(); ctx.clip();
          ctx.fillStyle = ng; ctx.fillRect(lf ? sx + 12 : sx, sy + 8, 20, T - 8);
          ctx.restore();
          ctx.fillStyle = "#2c5072";
          ctx.beginPath();
          if (lf) { ctx.moveTo(sx + 4, sy + T); ctx.lineTo(sx + 4, sy + 12); ctx.quadraticCurveTo(sx + 10, sy + 2, sx + T, sy + 2); ctx.lineTo(sx + T, sy + 8); ctx.quadraticCurveTo(sx + 14, sy + 8, sx + 12, sy + 16); ctx.lineTo(sx + 12, sy + T); }
          else { ctx.moveTo(sx + T - 4, sy + T); ctx.lineTo(sx + T - 4, sy + 12); ctx.quadraticCurveTo(sx + T - 10, sy + 2, sx, sy + 2); ctx.lineTo(sx, sy + 8); ctx.quadraticCurveTo(sx + 18, sy + 8, sx + 20, sy + 16); ctx.lineTo(sx + 20, sy + T); }
          ctx.closePath(); ctx.fill();
          fr(ctx, "#4e7ca4", lf ? sx + 6 : sx + T - 10, sy + 14, 4, T - 14);
          fr(ctx, accent, lf ? sx + 11 : sx + 19, sy + 16, 2, T - 16);
        }
      } else {
        const wDir = d === "W";
        const p = osc(t, 2.4, off * 0.4), glowA = (0.24 + 0.08 * p).toFixed(2);
        const ag = ctx.createLinearGradient(wDir ? sx : sx + T, sy, wDir ? sx + T : sx, sy);
        ag.addColorStop(0, "#050e1c"); ag.addColorStop(0.6, "#0c2442"); ag.addColorStop(1, `rgba(${glow},${glowA})`);
        const cavX = wDir ? sx + 4 : sx, cavW = T - 4;
        if (off === 0) {
          ctx.fillStyle = ag; ctx.fillRect(cavX, sy, cavW, T);
          fr(ctx, "rgba(186,230,253,0.12)", wDir ? sx + T - 6 : sx, sy, 6, T);
        } else if (off < 0) {
          ctx.save(); ctx.beginPath();
          if (wDir) { ctx.moveTo(sx + 4, sy + 12); ctx.quadraticCurveTo(sx + 22, sy + 12, sx + T, sy + 16); ctx.lineTo(sx + T, sy + T); ctx.lineTo(sx + 4, sy + T); }
          else { ctx.moveTo(sx + T - 4, sy + 12); ctx.quadraticCurveTo(sx + 10, sy + 12, sx, sy + 16); ctx.lineTo(sx, sy + T); ctx.lineTo(sx + T - 4, sy + T); }
          ctx.closePath(); ctx.clip();
          ctx.fillStyle = ag; ctx.fillRect(cavX, sy + 12, cavW, 20);
          ctx.restore();
          ctx.fillStyle = "#2c5072";
          ctx.beginPath();
          if (wDir) { ctx.moveTo(sx, sy + 4); ctx.lineTo(sx + T, sy + 4); ctx.lineTo(sx + T, sy + 16); ctx.quadraticCurveTo(sx + 20, sy + 12, sx + 4, sy + 12); ctx.lineTo(sx, sy + 12); }
          else { ctx.moveTo(sx + T, sy + 4); ctx.lineTo(sx, sy + 4); ctx.lineTo(sx, sy + 16); ctx.quadraticCurveTo(sx + 12, sy + 12, sx + T - 4, sy + 12); ctx.lineTo(sx + T, sy + 12); }
          ctx.closePath(); ctx.fill();
          fr(ctx, "#4e7ca4", sx, sy + 5, T, 3);
          fr(ctx, accent, sx, sy + 11, T, 1);
          fr(ctx, "#bae6fd", wDir ? sx + 10 : sx + 18, sy + 12, 2, 5);
        } else {
          ctx.save(); ctx.beginPath();
          if (wDir) { ctx.moveTo(sx + 4, sy); ctx.lineTo(sx + T, sy); ctx.lineTo(sx + T, sy + 18); ctx.quadraticCurveTo(sx + 22, sy + 22, sx + 4, sy + 22); }
          else { ctx.moveTo(sx + T - 4, sy); ctx.lineTo(sx, sy); ctx.lineTo(sx, sy + 18); ctx.quadraticCurveTo(sx + 10, sy + 22, sx + T - 4, sy + 22); }
          ctx.closePath(); ctx.clip();
          ctx.fillStyle = ag; ctx.fillRect(cavX, sy, cavW, 22);
          ctx.restore();
          ctx.fillStyle = "#2c5072";
          ctx.beginPath();
          if (wDir) { ctx.moveTo(sx, sy + 22); ctx.quadraticCurveTo(sx + 22, sy + 22, sx + T, sy + 18); ctx.lineTo(sx + T, sy + 26); ctx.lineTo(sx, sy + 26); }
          else { ctx.moveTo(sx + T, sy + 22); ctx.quadraticCurveTo(sx + 10, sy + 22, sx, sy + 18); ctx.lineTo(sx, sy + 26); ctx.lineTo(sx + T, sy + 26); }
          ctx.closePath(); ctx.fill();
          fr(ctx, accent, sx, sy + 21, T, 2);
        }
      }
      return true;
    }
    return false;
  }

  function drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s) {
    if (drawMonolithWall(ctx, sx, sy, r, c, t, s)) return true;
    if (drawWaterfallWall(ctx, sx, sy, r, c, t, s)) return true;
    if (drawCustomCaveArch(ctx, sx, sy, r, c, t, s)) return true;

    const s2W = s ? isWall(s, r + 2, c) : sW, col = !wW ? "l" : !eW ? "r" : "";
    const ch = tileHash(r, c, 709);
    fr(ctx, "#0e1d30", sx, sy, T, T);

    if (!sW) {
      if (!spr(ctx, `g6.cwall_f${col}`, sx, sy, T, T)) fr(ctx, P.rock2, sx, sy, T, T);
      fr(ctx, "rgba(28,74,126,0.28)", sx, sy, T, T);
      fr(ctx, "rgba(92,142,184,0.30)", sx, sy, T, 2);
      fr(ctx, "#091626", sx, sy + T - 3, T, 3);
      if (ch % 5 === 0) fr(ctx, (ch & 1) ? "rgba(103,232,249,0.34)" : "rgba(196,181,253,0.24)", sx + 7 + (ch % 10), sy + 9, 4, 8);
      if (s && isWater(s, r + 1, c)) fr(ctx, "rgba(45,212,191,0.22)", sx, sy + T - 7, T, 5);
    } else if (!s2W) {
      const rg = ctx.createLinearGradient(sx, sy, sx, sy + T);
      rg.addColorStop(0, "#0e1d30");
      rg.addColorStop(0.55, "#152942");
      rg.addColorStop(1, "#1e3550");
      ctx.fillStyle = rg; ctx.fillRect(sx, sy, T, T);
      if (ch % 3 === 0) el(ctx, "rgba(38,68,100,0.36)", sx + 8 + (ch % 14), sy + 20, 8, 4);
      if (ch % 5 === 0) el(ctx, "rgba(8,20,36,0.32)", sx + 6 + ((ch >>> 3) % 16), sy + 12, 6, 3);
    } else {
      if (!nW) {
        fr(ctx, "#1d344e", sx, sy, T, 5);
        fr(ctx, "rgba(110,165,210,0.24)", sx, sy, T, 1);
        const ng = ctx.createLinearGradient(sx, sy + 5, sx, sy + 15);
        ng.addColorStop(0, "#1d344e"); ng.addColorStop(1, "#0e1d30");
        ctx.fillStyle = ng; ctx.fillRect(sx, sy + 5, T, 10);
      }
      if (!wW) fr(ctx, "#192f48", sx, sy, 4, T);
      if (!eW) fr(ctx, "#13263d", sx + T - 4, sy, 4, T);
      if (nW && wW && eW && ch % 11 === 0) el(ctx, "rgba(26,50,76,0.28)", sx + 8 + (ch % 14), sy + 8 + ((ch >>> 3) % 14), 7, 4);
    }
    return true;
  }

  function drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s) {
    const ch = s && s.landmarks && s.landmarks.crystalHeart;
    if (!ch || r !== ch.y0 || c !== ch.x0) return false;
    const p = osc(t, 2.5, 0.3), bob = Math.sin((t || 0) * 2.2) * 1.8;
    const f = Math.floor((t || 0) * 5.2) & 7;
    const cx = sx + T;
    drawGlow(ctx, cx, sy + 16 + bob, 32 + p * 6, "103,232,249", 0.28 + 0.08 * p);
    drawGlow(ctx, cx, sy + 14 + bob, 20, "168,85,247", 0.16 + 0.06 * p);
    sprClean(ctx, "g6.fcry_" + f, cx - 12, sy - 6 + bob, 24, 46);
    void nW; void sW; void wW; void eW;
    return true;
  }

  /* 6. RELIEFS INTERACTIFS : MOUSSES CRISTALLINES & PASSAGES */
  function drawReliefTile(ctx, sx, sy, r, c, tile, rc, s, extra) {
    const t = (rc && rc.t) || 0;
    if (tile === T_GRASS) {
      const pDx = (extra && extra.pDx) || 0, pDy = (extra && extra.pDy) || 0, mov = Boolean(extra && extra.mov);
      const dist = Math.hypot(pDx, pDy), push = dist < 1.15 ? (1 - dist / 1.15) * (mov ? 5.5 : 2.5) : 0;
      const h = tileHash(r, c, 647), sw = Math.sin(t * 2.0 + c * 0.8 + r * 0.5) * 1.5;
      for (let i = 0; i < 4; i++) {
        const bx = sx + 6 + i * 6 + (h % 3), by = sy + 22 + ((i + h) & 1) * 3;
        ctx.strokeStyle = (i & 1) ? "#2dd4bf" : "#bae6fd"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + sw + (bx >= sx + 16 + pDx * 16 ? 1 : -1) * push, by - 9 - (i % 2) * 3); ctx.stroke();
      }
      if (osc(t, 3.0, h * 0.1) > 0.65) fr(ctx, "rgba(224,251,255,0.88)", sx + 9 + (h % 14), sy + 9 + ((h >>> 3) % 10), 2, 2);
      return true;
    }
    if (tile === T_PASSAGE) {
      const ces = s && s.landmarks && s.landmarks.caveEntries;
      if (!ces) return false;
      for (let i = 0; i < ces.length; i++) {
        const e = ces[i], d = e.dir;
        const ok = (d === "N" || d === "S") ? (r === e.y && c >= e.x - 1 && c <= e.x + 1) : (c === e.x && r >= e.y - 1 && r <= e.y + 1);
        if (!ok) continue;
        const off = (d === "N" || d === "S") ? c - e.x : r - e.y;
        const p = osc(t, 3.2, i * 0.9), rgb = e.style === "aurora" ? "45,212,191" : e.style === "marine" ? "56,189,248" : "147,197,253";
        const gr = d === "N" ? ctx.createLinearGradient(sx, sy, sx, sy + T)
                 : d === "S" ? ctx.createLinearGradient(sx, sy + T, sx, sy)
                 : d === "W" ? ctx.createLinearGradient(sx, sy, sx + T, sy)
                 : ctx.createLinearGradient(sx + T, sy, sx, sy);
        gr.addColorStop(0, "rgba(6,18,36,0.62)");
        gr.addColorStop(0.55, `rgba(${rgb},${(0.22 + 0.10 * p).toFixed(2)})`);
        gr.addColorStop(1, `rgba(${rgb},0)`);
        ctx.fillStyle = gr; ctx.fillRect(sx, sy, T, T);
        if (off === 0) {
          drawGlow(ctx, sx + 16, sy + 16, 24, rgb, 0.24 + 0.08 * p);
          const mv = Math.sin(t * 4.2) * 1.5;
          ctx.save(); ctx.strokeStyle = `rgba(240,251,255,${(0.84 + 0.14 * p).toFixed(2)})`;
          ctx.lineWidth = 2.4; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath();
          if (d === "N") { ctx.moveTo(sx + 10, sy + 20 + mv); ctx.lineTo(sx + 16, sy + 13 + mv); ctx.lineTo(sx + 22, sy + 20 + mv); }
          else if (d === "S") { ctx.moveTo(sx + 10, sy + 12 - mv); ctx.lineTo(sx + 16, sy + 19 - mv); ctx.lineTo(sx + 22, sy + 12 - mv); }
          else if (d === "W") { ctx.moveTo(sx + 20 + mv, sy + 10); ctx.lineTo(sx + 13 + mv, sy + 16); ctx.lineTo(sx + 20 + mv, sy + 22); }
          else { ctx.moveTo(sx + 12 - mv, sy + 10); ctx.lineTo(sx + 19 - mv, sy + 16); ctx.lineTo(sx + 12 - mv, sy + 22); }
          ctx.stroke(); ctx.restore();
        }
        return true;
      }
    }
    return false;
  }

  /* 7. ATMOSPHÈRE : FAISCEAUX DE VOÛTE, HALOS & MOTES BIOLUMINESCENTES */
  function drawShaft(ctx, x, y, w, h, rgb, a) {
    ctx.save();
    const g = ctx.createLinearGradient(x, y, x + w * 0.45, y + h);
    g.addColorStop(0, `rgba(${rgb},0)`);
    g.addColorStop(0.28, `rgba(${rgb},${a.toFixed(3)})`);
    g.addColorStop(0.75, `rgba(${rgb},${(a * 0.45).toFixed(3)})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x + w, y);
    ctx.lineTo(x + w + 52, y + h); ctx.lineTo(x + 28, y + h);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function drawAtmosphere(rc) {
    if (!rc || !rc.ctx) return;
    const ctx = rc.ctx, s = rc.session, lm = (s && s.landmarks) || {};
    const t = rc.t || 0, cx = rc.camX || 0, cy = rc.camY || 0;
    const W = rc.viewW || rc.VIEW_W || 448, H = rc.viewH || rc.VIEW_H || 352;

    // Faisceaux lumineux diagonaux descendant des puits de la voûte marine
    drawShaft(ctx, 18.0 * T - cx, 11.5 * T - cy, 62, 230, "125,232,255", 0.11 + 0.03 * osc(t, 1.3, 0.2));
    drawShaft(ctx, 24.5 * T - cx, 26.5 * T - cy, 52, 190, "96,214,252", 0.09 + 0.03 * osc(t, 1.1, 1.4));
    drawShaft(ctx, 16.5 * T - cx, 1.5 * T - cy, 54, 170, "74,238,214", 0.10 + 0.03 * osc(t, 1.5, 2.3));

    // Halos du Monolithe central
    if (lm.crystalHeart) {
      const ch = lm.crystalHeart, mx = (ch.x0 + 1) * T - cx, my = (ch.y0 + 1) * T - cy, p = osc(t, 2.3, 0.5);
      if (mx > -140 && mx < W + 140 && my > -140 && my < H + 140) {
        drawGlow(ctx, mx, my, 128 + p * 16, "56,189,248", 0.20 + 0.07 * p);
        drawGlow(ctx, mx, my - 10, 74, "167,139,250", 0.11 + 0.05 * osc(t, 1.9, 1.6));
      }
    }
    // Halos des cascades & des géodes
    (lm.waterfalls || []).forEach((wf, i) => {
      const wx = ((wf.x0 + wf.x1 + 1) * 0.5) * T - cx, wy = (wf.poolY0 + 0.5) * T - cy;
      if (wx > -90 && wx < W + 90 && wy > -90 && wy < H + 90)
        drawGlow(ctx, wx, wy, 64, "125,211,252", 0.18 + 0.06 * osc(t, 3.8, i * 1.4));
    });
    (lm.caverneProps || []).forEach((it, i) => {
      if (it.kind !== "geode_giant") return;
      const gx = (it.x + 0.5) * T - cx, gy = (it.y + 0.5) * T - cy;
      if (gx > -80 && gx < W + 80 && gy > -80 && gy < H + 80)
        drawGlow(ctx, gx, gy, 58, (i & 1) ? "167,139,250" : "45,212,191", 0.18 + 0.06 * osc(t, 2.4, i * 1.1));
    });

    // Motes bioluminescentes ascendantes (cyan & améthyste)
    for (let i = 0; i < 16; i++) {
      const seed = (i * 2246822519) >>> 0;
      const px = (((seed % W) - cx * 0.35 + Math.sin(t * 0.9 + i) * 14) % W + W) % W;
      const py = ((((seed >>> 10) % H) - cy * 0.30 - t * (10 + (i % 4) * 4)) % H + H) % H;
      const tw = osc(t, 2.2 + (i % 3) * 0.5, i * 1.3);
      if (tw < 0.25) continue;
      const col = i % 5 === 0 ? "196,181,253" : i % 3 === 0 ? "153,246,228" : "186,242,255";
      fr(ctx, `rgba(${col},${((tw - 0.25) * 0.85).toFixed(2)})`, Math.round(px), Math.round(py), i % 4 === 0 ? 3 : 2, i % 4 === 0 ? 3 : 2);
    }

    // Très léger vignettage bleu-nuit (préserve la lisibilité mobile)
    const vg = ctx.createRadialGradient(W * 0.5, H * 0.5, Math.min(W, H) * 0.36, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
    vg.addColorStop(0, "rgba(6,16,32,0)"); vg.addColorStop(1, "rgba(6,16,32,0.22)");
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  }

  function drawPoiEntity(ctx, poi, sx, sy, t, s) {
    void s;
    if (!poi || poi.type !== "stele") return false;
    if (!(GH.ready && GH.ready("g6.stele_rune_lit"))) return false;
    const used = Boolean(poi.used), p = osc(t, 3.2, poi.x * 0.7);
    drawShadow(ctx, sx + 16, sy + 27, 12, 4.5, used ? 0.24 : 0.36);
    sprClean(ctx, used ? "g6.stele_rune_off" : "g6.stele_rune_lit", sx + 3, sy + 4, 26, 26);
    if (!used) {
      const bob = Math.sin((t || 0) * 2.6 + poi.x) * 1.6;
      const f = Math.floor((t || 0) * 5.2 + poi.x) & 7;
      drawGlow(ctx, sx + 16, sy + 2, 24 + p * 5, "168,85,247", 0.24 + 0.10 * p);
      sprClean(ctx, "g6.fcry_" + f, sx + 8, sy - 14 + bob, 16, 28);
      const sy1 = Math.round(sy - 2 + Math.sin((t || 0) * 4.2 + poi.x) * 2);
      const sy2 = Math.round(sy + 8 - Math.sin((t || 0) * 4.2 + poi.y) * 2);
      fr(ctx, "#e879f9", sx + 5, sy1, 2, 2);
      fr(ctx, "#d8b4fe", sx + 25, sy2, 2, 2);
    } else {
      sprClean(ctx, "g6.crys_shard", sx + 9, sy - 8, 14, 22);
    }
    return true;
  }

  WE.GLACIER_CAVERNE = {
    VERSION: "V8.0-v80s",
    drawGroundTile,
    drawGroundDecal,
    drawWallTile,
    drawWallCanopy,
    drawReliefTile,
    drawPoiEntity,
    drawAtmosphere
  };
})();
