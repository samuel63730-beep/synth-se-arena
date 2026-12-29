/* ============================================================================
   BIOME 6 — GLACIER : CORNICHE DES AURORES (Z6, v79w Grand Arc)
   Crête panoramique en 3 paliers sous les aurores boréales (38×38) :
   - Gouffre Boréal Nord (abîme étoilé, pics lointains, brumes, reflets d'aurores)
   - Pavillon du Bivouac des Aurores (canvas offscreen 64×32, foyer, trépied, fumée)
   - Falaises de glace stratifiées illuminées par l'émeraude et le cyan
   - Parapet panoramique givré le long du Gouffre & Cadran des Aurores au sol
   - Props dédiés : télescopes, bannières, cairns, traîneau, râtelier, flèches, braseros
   - Atmosphère : rubans d'aurores boréales, halo ambré du Bivouac, lucioles & vent alpin
   ============================================================================ */
(() => {
  "use strict";
  const WE = (window._WE = window._WE || {});
  const GH = WE._glacierRenderHelpers;
  if (!GH) return;

  const T = WE.TILE_PX || 32;
  const T_WALL = WE.T_WALL !== undefined ? WE.T_WALL : 2;
  const T_HAZARD = WE.T_HAZARD !== undefined ? WE.T_HAZARD : 4;

  const { spr, drawGlow, drawShadow, osc, tileHash, isWall, getCell, drawCrystal } = GH;

  const P = {
    // Ciel & Gouffre Boréal
    sky0: "#050b1c", sky1: "#091833", sky2: "#10284c", sky3: "#193e69",
    mtn0: "#0c1f3c", mtn1: "#18365e", mtnSn: "#7ec8e8",
    // Aurores boréales
    auG: "#34d399", auC: "#22d3ee", auV: "#a78bfa",
    // Neige & glace
    sn0: "#f4faff", sn1: "#d4e8f8", sn2: "#9dc2e0", snSh: "rgba(18,40,70,0.34)",
    ic0: "#9edaf8", ic1: "#529ed4", ic2: "#2d6494", ic3: "#183a5c", icHi: "#e6f8ff",
    // Bois & toile du pavillon
    wd0: "#2b1910", wd1: "#52321f", wd2: "#784c30", wd3: "#9f6e48", wdHi: "#c29268",
    cv0: "#194352", cv1: "#276475", cv2: "#3b8999", cvCr: "#e7f1f2", cvCr2: "#c2d8de",
    // Pierre & métal
    st0: "#243548", st1: "#3e5873", st2: "#6785a3", iron: "#1b2430", brass: "#d4a442",
    // Chaleur foyer / braseros
    wm0: "#78350f", wm1: "#ea580c", wm2: "#fbbf24", wmHi: "#fef08a"
  };

  const fr = (ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h)); };
  const el = (ctx, col, x, y, rx, ry) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); };
  const tri = (ctx, col, x1, y1, x2, y2, x3, y3) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); ctx.fill(); };
  const inBox = (b, c, r) => Boolean(b && c >= b.x0 && c <= b.x1 && r >= b.y0 && r <= b.y1);
  const findBox = (ls, r, c) => {
    if (!ls) return null;
    for (let i = 0; i < ls.length; i++) if (inBox(ls[i], c, r)) return ls[i];
    return null;
  };
  const isAbyss = (s, r, c) => getCell(s, r, c) === T_HAZARD;

  // Ouvertures exactes vers Z5 (SE) et Z7 (O) — laissées au fondu de sortie standard
  function isEdgeOpening(s, r, c) {
    if (!s || !s.grid) return false;
    const last = s.grid.length - 1;
    if (r === last && c >= 29 && c <= 31) return true; // SE -> Z5 Pinède du Blizzard
    if (c === 0 && r >= 17 && r <= 19) return true;    // O -> Z7 Bastion de Givre
    return false;
  }

  const _idxCache = typeof WeakMap === "function" ? new WeakMap() : null;
  function getCornicheIdx(lm) {
    if (!lm) return null;
    if (_idxCache && _idxCache.has(lm)) return _idxCache.get(lm);
    const props = Object.create(null);
    const arr = lm.cornicheProps || [];
    for (let i = 0; i < arr.length; i++) {
      const it = arr[i];
      if (!it || !Number.isFinite(it.x) || !Number.isFinite(it.y)) continue;
      (props[it.x + "," + it.y] = props[it.x + "," + it.y] || []).push(it);
    }
    const crystals = Object.create(null);
    const carr = lm.crystals || [];
    for (let i = 0; i < carr.length; i++) {
      const it = carr[i];
      if (!it || !Number.isFinite(it.x) || !Number.isFinite(it.y)) continue;
      (crystals[it.x + "," + it.y] = crystals[it.x + "," + it.y] || []).push(it);
    }
    const out = { props, crystals };
    if (_idxCache) _idxCache.set(lm, out);
    return out;
  }

  /* 1. GOUFFRE BORÉAL NORD (T_HAZARD) : ABÎME ÉTOILÉ, PICS LOINTAINS & AURORES */
  function drawAuroraAbyssTile(ctx, sx, sy, r, c, t, s) {
    const nA = isAbyss(s, r - 1, c), sA = isAbyss(s, r + 1, c);
    const wA = isAbyss(s, r, c - 1), eA = isAbyss(s, r, c + 1);
    const h = tileHash(r, c, 463), p = osc(t, 1.4, r * 0.4 + c * 0.31);

    // Fond stratifié sombre vers l'horizon boréal
    fr(ctx, r <= 1 ? P.sky0 : r === 2 ? P.sky1 : r <= 4 ? P.sky2 : P.sky3, sx, sy, T, T);

    // Étoiles scintillantes sur les rangées supérieures
    if (r <= 4 && (h % 2) === 0) {
      const tw = 0.35 + 0.55 * osc(t, 2.2 + (h % 3) * 0.6, h & 63);
      const ex = sx + 4 + (h % 23), ey = sy + 3 + ((h >>> 4) % 24);
      fr(ctx, `rgba(226,246,255,${tw.toFixed(2)})`, ex, ey, 2, 2);
      if ((h % 6) === 0) {
        fr(ctx, `rgba(186,242,255,${(tw * 0.65).toFixed(2)})`, ex - 2, ey + 1, 6, 1);
        fr(ctx, `rgba(186,242,255,${(tw * 0.65).toFixed(2)})`, ex, ey - 2, 1, 6);
      }
    }

    // Reflets verticaux d'aurores boréales glissant dans le gouffre
    const auWave = Math.sin(c * 0.36 + t * 0.52) + Math.cos(c * 0.19 - t * 0.38);
    if (auWave > -0.2) {
      const col = (c % 5 === 0) ? "167,139,250" : (c & 1) ? "52,211,153" : "34,211,238";
      const a = (Math.min(1, (auWave + 0.2) * 0.48) * (r <= 3 ? 0.22 : 0.14)).toFixed(3);
      const gx = ctx.createLinearGradient(sx, sy, sx, sy + T);
      gx.addColorStop(0, `rgba(${col},0)`);
      gx.addColorStop(0.45, `rgba(${col},${a})`);
      gx.addColorStop(1, `rgba(${col},0)`);
      ctx.fillStyle = gx;
      ctx.fillRect(sx, sy, T, T);
    }

    // Chaîne de pics enneigés lointains (r=2..4)
    if (r === 2 || r === 3) {
      const ph = tileHash(0, c, 919) % 10;
      const pkY = r === 2 ? sy + 14 + (ph % 8) : sy + 4 + ph;
      tri(ctx, r === 2 ? P.mtn0 : P.mtn1, sx - 6, sy + T, sx + 14 + (ph % 6), pkY, sx + T + 8, sy + T);
      tri(ctx, "rgba(126,200,232,0.28)", sx + 8 + (ph % 6), pkY + 8, sx + 14 + (ph % 6), pkY, sx + 22 + (ph % 5), pkY + 10);
      tri(ctx, "rgba(224,244,255,0.42)", sx + 11 + (ph % 6), pkY + 4, sx + 14 + (ph % 6), pkY, sx + 18 + (ph % 5), pkY + 5);
    }
    if (r === 4) {
      // Mer de nuages polaires dérivants au fond du gouffre
      const dx = Math.round(((t || 0) * 6 + c * 11) % 32);
      el(ctx, "rgba(165,214,242,0.16)", sx + (dx % T), sy + 16, 16, 6);
      el(ctx, "rgba(218,244,255,0.12)", sx + 16 - (dx % 12), sy + 24, 14, 5);
    }

    // Reflets glacés profonds sur les rangées adjacentes à la corniche (r=5..6)
    if (r >= 5) {
      el(ctx, `rgba(110,231,183,${(0.06 + 0.04 * p).toFixed(3)})`, sx + 16, sy + 14, 14, 7);
      if ((h % 3) === 0) fr(ctx, "rgba(205,238,255,0.18)", sx + 6 + (h % 12), sy + 10 + ((h >>> 3) % 10), 8, 2);
    }

    // Parois 3D givrées + glaçons partout où le Gouffre rencontre la roche ou la neige
    if (!nA) {
      fr(ctx, P.sn0, sx, sy, T, 3);
      fr(ctx, P.icHi, sx, sy + 3, T, 2);
      fr(ctx, P.ic1, sx, sy + 5, T, 5);
      fr(ctx, P.ic2, sx, sy + 10, T, 4);
      for (let ix = 2; ix < T; ix += 7) {
        const len = 3 + (tileHash(r, c + ix, 503) % 5);
        fr(ctx, P.icHi, sx + ix, sy + 5, 2, 2);
        fr(ctx, P.ic0, sx + ix, sy + 7, 1, len);
      }
    }
    if (!sA) {
      fr(ctx, "rgba(6,18,38,0.42)", sx, sy + T - 7, T, 2);
      fr(ctx, P.auC, sx, sy + T - 5, T, 1);
      fr(ctx, P.icHi, sx, sy + T - 4, T, 1);
      fr(ctx, P.sn1, sx, sy + T - 3, T, 3);
    }
    if (!wA) {
      fr(ctx, P.sn0, sx, sy, 3, T);
      fr(ctx, P.icHi, sx + 3, sy, 1, T);
      fr(ctx, P.ic2, sx + 4, sy, 3, T);
    }
    if (!eA) {
      fr(ctx, P.ic2, sx + T - 7, sy, 3, T);
      fr(ctx, P.icHi, sx + T - 4, sy, 1, T);
      fr(ctx, P.sn1, sx + T - 3, sy, 3, T);
    }
  }

  function drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, s) {
    if (!s || tile !== T_HAZARD) return false;
    drawAuroraAbyssTile(ctx, sx, sy, r, c, (rc && rc.t) || 0, s);
    void nb;
    return true;
  }

  /* 2. PAVILLON DU BIVOUAC DES AURORES (canvas offscreen 64×32 = 4×2 tuiles) */
  let _pavCanvas = null;
  function buildPavilionCanvas() {
    if (typeof document === "undefined") return null;
    const cvs = document.createElement("canvas");
    cvs.width = 64; cvs.height = 32;
    const g = cvs.getContext("2d");
    if (!g) return null;
    g.imageSmoothingEnabled = false;
    const px = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, w | 0, h | 0); };

    // Ombre portée au sol & plancher bois surélevé
    px(2, 28, 60, 4, P.snSh);
    px(4, 25, 56, 5, P.wd0);
    px(5, 26, 54, 3, P.wd2);
    px(5, 26, 54, 1, P.wdHi);

    // Tuyau de poêle métallique fumant côté droit
    px(46, 0, 5, 11, P.iron);
    px(47, 0, 2, 10, "#475569");
    px(45, 0, 7, 2, "#334155");

    // Auvent de réserve bois & toile côté gauche
    px(4, 13, 12, 14, P.wd0);
    px(5, 14, 10, 12, P.wd1);
    for (let y = 17; y < 25; y += 3) for (let x = 6; x < 14; x += 3) px(x, y, 2, 2, ((x + y) & 1) ? P.wd3 : P.wd2);
    px(3, 11, 14, 3, P.sn0);
    px(3, 14, 14, 1, P.cv0);

    // Grand corps de tente d'expédition en charpente A & toile sarcelle/crème
    px(14, 11, 38, 16, P.cv0);
    px(15, 12, 36, 14, P.cv1);
    for (let y = 2; y <= 14; y++) {
      const hw = Math.round(11 + ((y - 2) / 12) * 18);
      const lx = 33 - hw, rx = 33 + hw;
      px(lx - 1, y, rx - lx + 2, 1, P.cv0);
      if (y <= 8) {
        px(lx, y, rx - lx, 1, y < 5 ? P.sn0 : P.sn1);
        px(lx, y, 3, 1, P.sn2); px(rx - 3, y, 3, 1, P.sn2);
      } else {
        px(lx, y, rx - lx, 1, (y & 1) ? P.cvCr : P.cv2);
        if (y === 11) px(lx + 1, y, rx - lx - 2, 1, P.auG);
      }
    }
    // Neige ondulante sur le bord du toit + faîtage bois
    px(21, 1, 24, 2, P.wd2); px(22, 0, 22, 1, P.sn0);
    for (let x = 14; x < 52; x++) {
      const d = ((x * 7) % 3 === 0) ? 2 : 1;
      px(x, 8, 1, d, P.sn0);
    }

    // Poutres d'angle en bois de cèdre & cordages d'ancrage
    px(15, 12, 2, 15, P.wd2); px(49, 12, 2, 15, P.wd2);
    px(51, 16, 6, 1, P.cvCr2); px(56, 20, 2, 6, P.wd0);
    px(55, 17, 1, 3, P.cvCr2); px(57, 23, 2, 3, P.sn0);

    // Ouverture cintrée lumineuse chaleureuse au centre
    px(27, 15, 12, 12, P.wd0);
    px(28, 16, 10, 11, P.wm0);
    px(29, 17, 8, 10, P.wm1);
    px(30, 18, 6, 8, P.wm2);
    px(31, 19, 4, 5, P.wmHi);
    // Pans de toile relevés sur les côtés de la porte
    px(26, 15, 3, 7, P.cvCr); px(37, 15, 3, 7, P.cvCr);
    // Petite fenêtre ronde hublot côté droit
    px(42, 17, 6, 6, P.wd0); px(43, 18, 4, 4, P.wm2); px(43, 18, 2, 2, P.wmHi);
    // Lanterne suspendue à gauche de la porte
    px(23, 16, 3, 4, P.iron); px(24, 17, 1, 2, P.wmHi);
    // Congères douces aux coins
    px(4, 26, 11, 4, P.sn1); px(6, 25, 7, 2, P.sn0);
    px(48, 26, 11, 4, P.sn1); px(50, 25, 7, 2, P.sn0);

    return (_pavCanvas = cvs);
  }
  const getPavilionCanvas = () => _pavCanvas || buildPavilionCanvas();

  function drawPavilionWall(ctx, sx, sy, r, c, t, pav) {
    const lx = c - pav.x0, ly = r - pav.y0;
    fr(ctx, P.sn2, sx, sy, T, T);
    spr(ctx, "g6.snow_0", sx, sy, T, T);
    const cvs = getPavilionCanvas();
    if (cvs) {
      const prev = ctx.imageSmoothingEnabled;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(cvs, lx * 16, ly * 16, 16, 16, sx, sy, T, T);
      ctx.imageSmoothingEnabled = prev;
    } else {
      fr(ctx, ly === 0 ? P.cv2 : P.cv1, sx, sy, T, T);
    }
    const p = osc(t, 4.0, 0.3);
    // Halo ambré de l'entrée (tuiles lx=1..2, ly=1) & fenêtre hublot (lx=2..3, ly=1)
    if (lx === 1 && ly === 1) drawGlow(ctx, sx + 28, sy + 16, 22 + p * 3, "255,190,82", 0.24 + 0.08 * p);
    if (lx === 2 && ly === 1) drawGlow(ctx, sx + 20, sy + 12, 16 + p * 2, "255,212,108", 0.20 + 0.06 * p);
    // Fanion d'aurore flottant au vent au sommet gauche (lx=0, ly=0)
    if (lx === 0 && ly === 0) {
      const fl = Math.sin((t || 0) * 4.5) * 2;
      fr(ctx, P.wd0, sx + 20, sy - 10, 2, 16);
      tri(ctx, P.auG, sx + 22, sy - 9, sx + 34 + fl, sy - 6, sx + 22, sy - 3);
    }
    // Volutes de fumée au-dessus du poêle (lx=3, ly=0)
    if (lx === 3 && ly === 0) {
      for (let i = 0; i < 4; i++) {
        const ph = ((t || 0) * 0.62 + i * 0.25) % 1;
        const fx = sx + 3 + ph * 20 + Math.sin(ph * 5 + i) * 3;
        const fy = sy - 2 - ph * 22;
        el(ctx, `rgba(226,240,250,${((1 - ph) * 0.44).toFixed(2)})`, fx, fy, 3.5 + ph * 4.5, 2.5 + ph * 3);
      }
    }
    return true;
  }

  /* 3. FALAISES DE GLACE STRATIFIÉES (éclairées par l'émeraude boréale) */
  function drawAuroraCliffWall(ctx, sx, sy, r, c, t, s, idx) {
    const wn = isWall(s, r - 1, c), ws = isWall(s, r + 1, c), s2W = isWall(s, r + 2, c);
    const ww = isWall(s, r, c - 1), we = isWall(s, r, c + 1);
    const cb = findBox(s.landmarks && s.landmarks.cliffHeights, r, c);
    const hC = cb ? Math.max(2, Math.min(4, cb.h)) : 2;
    const pref = hC >= 4 ? "g6.icliff_h" : (c % 6 >= 3 ? "g6.icliff_b" : "g6.icliff");
    const col = !ww ? "l" : !we ? "r" : "", row = !ws ? "f" : !s2W ? "b" : !wn ? "t" : "m";
    fr(ctx, P.ic3, sx, sy, T, T);
    if (!spr(ctx, `${pref}_${row}${col}`, sx, sy, T, T) && !spr(ctx, `${pref}_m`, sx, sy, T, T)) {
      fr(ctx, !ws ? P.ic2 : !s2W ? P.ic1 : P.ic0, sx, sy, T, T);
    }
    // Reflet subtil d'aurore boréale sur le dessus des falaises
    if (wn && ws && ww && we) fr(ctx, "rgba(18,52,86,0.22)", sx, sy, T, T);
    if (!wn) {
      fr(ctx, P.sn0, sx, sy, T, 2);
      fr(ctx, "rgba(52,211,153,0.34)", sx, sy + 2, T, 2);
    }
    if (!ww) fr(ctx, "rgba(218,244,255,0.38)", sx, sy, 2, T);
    if (!we) fr(ctx, "rgba(16,38,66,0.44)", sx + T - 2, sy, 2, T);
    if (!ws) {
      // Tranche glacée & petits glaçons en surplomb
      fr(ctx, P.ic2, sx, sy + T - 3, T, 3);
      fr(ctx, "rgba(230,248,255,0.40)", sx, sy, T, 2);
      const ch = tileHash(r, c, 673);
      if ((ch % 3) === 0) {
        const ix = sx + 4 + (ch % 20);
        fr(ctx, P.icHi, ix, sy + 1, 2, 2);
        fr(ctx, P.ic0, ix, sy + 3, 1, 3 + (ch % 4));
      }
      // Teinte verticale pour les hautes falaises (h >= 4)
      if (hC >= 4) fr(ctx, "rgba(34,211,238,0.12)", sx, sy, T, T);
    }
    const crys = idx && idx.crystals[c + "," + r];
    if (crys) for (let i = 0; i < crys.length; i++) drawCrystal(ctx, sx, sy, r, c, t, crys[i], "glacier_corniche");
    return true;
  }

  function drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s) {
    if (!s || isEdgeOpening(s, r, c)) return false;
    const lm = s.landmarks || {};
    if (lm.bivouacPavilion && inBox(lm.bivouacPavilion, c, r)) {
      return drawPavilionWall(ctx, sx, sy, r, c, t, lm.bivouacPavilion);
    }
    void nW; void sW; void wW; void eW;
    return drawAuroraCliffWall(ctx, sx, sy, r, c, t, s, getCornicheIdx(lm));
  }

  function drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s) {
    if (!s || isEdgeOpening(s, r, c)) return false;
    const lm = s.landmarks || {}, pav = lm.bivouacPavilion;
    // Crête enneigée supérieure quand le joueur passe derrière le Pavillon
    if (pav && c >= pav.x0 && c <= pav.x1 && r === pav.y0) {
      fr(ctx, P.sn0, sx + 1, sy - 3, T - 2, 4);
      fr(ctx, P.auG, sx + 2, sy + 1, T - 4, 1);
      return false;
    }
    // Lèvre de neige givrée surplombant la crête des falaises intérieures
    if (!isWall(s, r - 1, c) && isWall(s, r + 1, c)) {
      fr(ctx, P.sn0, sx + 1, sy - 2, T - 2, 3);
      if ((tileHash(r, c, 743) % 4) === 0) fr(ctx, "rgba(110,231,183,0.45)", sx + 8, sy - 1, 14, 1);
    }
    void t; void nW; void sW; void wW; void eW;
    return false;
  }

  /* 4. FOYER DU BIVOUAC, CADRAN DES AURORES & PROPS DÉDIÉS */
  function drawBivouacHearth(ctx, sx, sy, t) {
    const cx = sx + 16, cy = sy + 18, p = osc(t, 6.2, 0.25);
    el(ctx, "rgba(74,60,52,0.40)", cx, cy, 18, 12);
    el(ctx, "rgba(42,30,24,0.46)", cx, cy, 12, 8);
    // Bancs de rondins chaleureux à gauche et à droite (100% marchables)
    fr(ctx, P.wd0, sx - 12, sy + 14, 12, 6); fr(ctx, P.wd2, sx - 11, sy + 15, 10, 4); fr(ctx, P.sn0, sx - 11, sy + 14, 10, 1);
    fr(ctx, P.wd0, sx + 32, sy + 14, 12, 6); fr(ctx, P.wd2, sx + 33, sy + 15, 10, 4); fr(ctx, P.sn0, sx + 33, sy + 14, 10, 1);
    // Cercle de pierres plates givrées
    for (let i = 0; i < 8; i++) {
      const a = i * (Math.PI / 4);
      el(ctx, (i & 1) ? P.st1 : P.st2, cx + Math.cos(a) * 10, cy + Math.sin(a) * 6.5, 3, 2.2);
    }
    // Bûches & braises + trépied marmite fumante
    fr(ctx, P.wd0, cx - 7, cy - 2, 14, 4);
    fr(ctx, "#7c2d12", cx - 5, cy - 2, 10, 3);
    const fh = 9 + p * 4;
    tri(ctx, "#f97316", cx - 6, cy, cx + Math.sin(t * 9) * 1.4, cy - fh, cx + 6, cy);
    tri(ctx, "#fde047", cx - 3.5, cy - 1, cx - Math.sin(t * 11), cy - fh * 0.66, cx + 3.5, cy - 1);
    ctx.save(); ctx.strokeStyle = P.iron; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(cx - 8, cy + 4); ctx.lineTo(cx, cy - 14); ctx.lineTo(cx + 8, cy + 4); ctx.stroke();
    ctx.restore();
    el(ctx, P.iron, cx, cy - 6, 4.5, 3.2);
    fr(ctx, "#64748b", cx - 2, cy - 8, 2, 1);
    drawGlow(ctx, cx, cy - 4, 42 + p * 8, "255,176,78", 0.26 + 0.08 * p);
  }

  function drawAuroraCompass(ctx, sx, sy, t) {
    // Grande rose des aurores gravée au sol (centrée entre x=18 et x=19, y=8)
    const cx = sx + 32, cy = sy + 16, p = osc(t, 1.8, 0.4);
    ctx.save();
    drawGlow(ctx, cx, cy, 42, "52,211,153", 0.12 + 0.07 * p);
    el(ctx, "rgba(14,42,74,0.34)", cx, cy, 30, 20);
    ctx.strokeStyle = `rgba(52,211,153,${(0.48 + 0.26 * p).toFixed(2)})`;
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(cx, cy, 28, 18, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = `rgba(34,211,238,${(0.42 + 0.22 * p).toFixed(2)})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(cx, cy, 18, 11.5, 0, 0, Math.PI * 2); ctx.stroke();
    // 8 branches cardinales dorées / émeraude
    for (let i = 0; i < 8; i++) {
      const a = i * (Math.PI / 4) + (t || 0) * 0.06;
      const len = (i & 1) ? 14 : 25;
      ctx.strokeStyle = (i & 1) ? "rgba(165,243,252,0.52)" : "rgba(253,224,71,0.62)";
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * (len * 0.64)); ctx.stroke();
    }
    el(ctx, "#fef08a", cx, cy, 3.5, 2.5);
    ctx.restore();
  }

  function drawScenicParapet(ctx, sx, sy, c, s) {
    // Rambarde panoramique basse bois/givre le long du Gouffre Boréal (non bloquante)
    const wG = getCell(s, Math.floor((sy + 1) / T), c - 1);
    void wG;
    fr(ctx, P.sn0, sx, sy, T, 3);
    fr(ctx, P.wd0, sx, sy + 1, T, 4);
    fr(ctx, P.wd2, sx, sy + 2, T, 2);
    fr(ctx, P.auC, sx, sy, T, 1);
    if ((c % 2) === 0) {
      fr(ctx, P.wd0, sx + 1, sy - 2, 5, 8);
      fr(ctx, P.wd3, sx + 2, sy - 1, 3, 6);
      fr(ctx, P.sn0, sx + 1, sy - 3, 5, 2);
    }
  }

  function drawCornicheProp(ctx, sx, sy, r, c, t, it) {
    const k = it && it.kind;
    if (k === "telescope") {
      drawShadow(ctx, sx + 16, sy + 26, 9, 3.5, 0.28);
      // Trépied bois + longue-vue en laiton pointée vers les aurores au Nord
      ctx.save(); ctx.strokeStyle = P.wd0; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(sx + 10, sy + 26); ctx.lineTo(sx + 16, sy + 12); ctx.lineTo(sx + 22, sy + 26); ctx.stroke();
      ctx.strokeStyle = P.wd2; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(sx + 11, sy + 25); ctx.lineTo(sx + 16, sy + 13); ctx.lineTo(sx + 21, sy + 25); ctx.stroke();
      ctx.restore();
      fr(ctx, P.iron, sx + 13, sy + 8, 6, 4);
      ctx.save(); ctx.strokeStyle = P.brass; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(sx + 11, sy + 11); ctx.lineTo(sx + 23, sy + 1); ctx.stroke();
      ctx.strokeStyle = "#fef08a"; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(sx + 12, sy + 10); ctx.lineTo(sx + 22, sy + 2); ctx.stroke();
      ctx.restore();
      fr(ctx, P.auC, sx + 22, sy, 3, 3);
    } else if (k === "aurora_banner") {
      const sw = Math.sin((t || 0) * 3.0 + c * 0.9 + r * 0.4) * 2.5;
      drawShadow(ctx, sx + 16, sy + 28, 8, 3, 0.26);
      fr(ctx, P.st0, sx + 14, sy - 16, 4, 44);
      fr(ctx, P.brass, sx + 8, sy - 15, 16, 3);
      ctx.fillStyle = "#0e5a6b";
      ctx.beginPath(); ctx.moveTo(sx + 10, sy - 12); ctx.lineTo(sx + 22, sy - 12);
      ctx.lineTo(sx + 22 + sw, sy + 12); ctx.lineTo(sx + 16 + sw * 0.65, sy + 6); ctx.lineTo(sx + 10 + sw, sy + 12); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = P.auG; ctx.lineWidth = 1.4; ctx.stroke();
      tri(ctx, P.auC, sx + 16 + sw * 0.3, sy - 7, sx + 19 + sw * 0.3, sy - 1, sx + 16 + sw * 0.3, sy + 4);
      tri(ctx, P.auG, sx + 16 + sw * 0.3, sy - 7, sx + 13 + sw * 0.3, sy - 1, sx + 16 + sw * 0.3, sy + 4);
    } else if (k === "aurora_cairn") {
      const p = osc(t, 2.4, c * 0.8 + r);
      drawShadow(ctx, sx + 16, sy + 27, 8, 3.2, 0.26);
      el(ctx, P.st0, sx + 16, sy + 23, 7, 4); el(ctx, P.st2, sx + 15, sy + 22, 5.5, 2.8);
      el(ctx, P.st1, sx + 16, sy + 17, 5, 3); el(ctx, P.sn0, sx + 15, sy + 14, 4, 2);
      fr(ctx, P.auG, sx + 14, sy + 9, 4, 5);
      fr(ctx, "#d1fae5", sx + 15, sy + 10, 2, 3);
      drawGlow(ctx, sx + 16, sy + 11, 14 + p * 3, "52,211,153", 0.20 + 0.08 * p);
    } else if (k === "bivouac_sled") {
      drawShadow(ctx, sx + 16, sy + 26, 14, 4.5, 0.28);
      fr(ctx, P.wd0, sx + 3, sy + 23, 25, 3);
      fr(ctx, P.wd3, sx + 3, sy + 22, 22, 2);
      fr(ctx, P.wd0, sx + 25, sy + 19, 3, 5);
      fr(ctx, P.wd2, sx + 5, sy + 15, 19, 8);
      fr(ctx, P.cv1, sx + 6, sy + 11, 9, 5);
      fr(ctx, "#d97706", sx + 16, sy + 12, 6, 4);
      fr(ctx, P.sn0, sx + 6, sy + 10, 9, 2);
    } else if (k === "supply_rack") {
      drawShadow(ctx, sx + 16, sy + 27, 11, 4, 0.26);
      fr(ctx, P.wd0, sx + 5, sy + 8, 22, 19);
      fr(ctx, P.wd2, sx + 7, sy + 10, 18, 15);
      fr(ctx, P.wd0, sx + 7, sy + 17, 18, 2);
      // Sacs de couchage roulés & lanterne de réserve
      el(ctx, "#0e7490", sx + 11, sy + 14, 4, 2.5);
      el(ctx, "#b45309", sx + 20, sy + 14, 4, 2.5);
      fr(ctx, P.cvCr, sx + 9, sy + 20, 6, 4);
      fr(ctx, P.wm2, sx + 19, sy + 20, 3, 4);
      fr(ctx, P.sn0, sx + 4, sy + 7, 24, 2);
    } else if (k === "aurora_spire") {
      const p = osc(t, 2.0, c * 0.6 + r * 0.5);
      drawShadow(ctx, sx + 16, sy + 28, 12, 4.5, 0.30);
      drawGlow(ctx, sx + 16, sy + 4, 28, "52,211,153", 0.16 + 0.08 * p);
      tri(ctx, P.ic2, sx + 7, sy + 26, sx + 16, sy - 14, sx + 25, sy + 26);
      tri(ctx, P.auC, sx + 11, sy + 24, sx + 16, sy - 14, sx + 18, sy + 24);
      tri(ctx, P.auG, sx + 13, sy + 12, sx + 16, sy - 14, sx + 19, sy + 12);
      fr(ctx, P.icHi, sx + 15, sy - 12, 2, 22);
    } else if (k === "warm_brazier") {
      const p = osc(t, 5.8, c * 0.9 + r);
      drawShadow(ctx, sx + 16, sy + 27, 9, 3.5, 0.28);
      fr(ctx, P.iron, sx + 9, sy + 16, 14, 11);
      fr(ctx, "#334155", sx + 10, sy + 13, 12, 4);
      fr(ctx, P.brass, sx + 9, sy + 16, 14, 2);
      const fh = 8 + p * 3.5;
      tri(ctx, "#f97316", sx + 10, sy + 14, sx + 16 + Math.sin(t * 8 + c), sy + 14 - fh, sx + 22, sy + 14);
      tri(ctx, "#fef08a", sx + 12, sy + 13, sx + 16, sy + 13 - fh * 0.62, sx + 20, sy + 13);
      drawGlow(ctx, sx + 16, sy + 10, 30 + p * 6, "255,180,78", 0.24 + 0.08 * p);
    }
  }

  function drawGroundDecal(ctx, sx, sy, r, c, tile, rc, s) {
    if (!s || tile === T_WALL || tile === T_HAZARD) return false;
    const t = (rc && rc.t) || 0, lm = s.landmarks || {}, pav = lm.bivouacPavilion;
    // Parapet panoramique givré le long du Gouffre Boréal au Nord
    if (getCell(s, r - 1, c) === T_HAZARD) drawScenicParapet(ctx, sx, sy, c, s);
    // Cadran des Aurores gravé au centre du Grand Belvédère
    if (lm.auroraCompass && c === lm.auroraCompass.x && r === lm.auroraCompass.y) drawAuroraCompass(ctx, sx, sy, t);
    // Foyer chaleureux du Bivouac des Aurores
    if (pav && c === pav.hearthX && r === pav.hearthY) drawBivouacHearth(ctx, sx, sy, t);
    // Props dédiés
    const idx = getCornicheIdx(lm), list = idx && idx.props[c + "," + r];
    if (list) for (let i = 0; i < list.length; i++) drawCornicheProp(ctx, sx, sy, r, c, t, list[i]);
    void tile;
    return false;
  }

  /* 5. ATMOSPHÈRE : AURORES BORÉALES, HALO DU BIVOUAC, LUCIOLES & VENT ALPIN */
  function drawAtmosphere(rc) {
    const ctx = rc && rc.ctx, s = rc && rc.session;
    if (!ctx || !s) return;
    const w = rc.viewW || rc.VIEW_W || 448, h = rc.viewH || rc.VIEW_H || 352;
    const camX = rc.camX || 0, camY = rc.camY || 0, t = rc.t || 0, lm = s.landmarks || {};

    ctx.save();
    // Rideaux d'aurores boréales ondulants sur le haut de la vue (lisibilité préservée)
    const bands = [
      { rgb: "52,211,153", a: 0.14, y: 0.12, amp: 14, spd: 0.48, ph: 0.3 },
      { rgb: "34,211,238", a: 0.11, y: 0.21, amp: 16, spd: 0.36, ph: 2.1 },
      { rgb: "167,139,250", a: 0.08, y: 0.08, amp: 11, spd: 0.58, ph: 4.0 }
    ];
    for (let b = 0; b < bands.length; b++) {
      const bd = bands[b];
      for (let x = 0; x < w; x += 24) {
        const wave = Math.sin(x * 0.013 + t * bd.spd + bd.ph) + 0.45 * Math.cos(x * 0.025 - t * bd.spd * 0.65);
        const sh = 0.68 + 0.32 * Math.sin(x * 0.04 + t * 1.4 + bd.ph);
        const cy = h * bd.y + wave * bd.amp, bh = 44 + 20 * sh;
        const gr = ctx.createLinearGradient(0, cy - bh * 0.4, 0, cy + bh);
        gr.addColorStop(0, `rgba(${bd.rgb},0)`);
        gr.addColorStop(0.38, `rgba(${bd.rgb},${(bd.a * sh).toFixed(3)})`);
        gr.addColorStop(1, `rgba(${bd.rgb},0)`);
        ctx.fillStyle = gr;
        ctx.fillRect(x, Math.max(0, Math.round(cy - bh * 0.4)), 25, Math.min(Math.round(h * 0.44), Math.round(bh * 1.4)));
      }
    }

    // Halo chaleureux du Pavillon & flammèches du Bivouac des Aurores
    const pav = lm.bivouacPavilion;
    if (pav) {
      const hx = (pav.hearthX + 0.5) * T - camX, hy = (pav.hearthY + 0.5) * T - camY;
      if (hx > -150 && hx < w + 150 && hy > -150 && hy < h + 150) {
        drawGlow(ctx, hx, hy - 10, 128, "255,178,86", 0.11 + 0.04 * osc(t, 2.7, 0.3));
        for (let i = 0; i < 5; i++) {
          const ph = (t * 0.78 + i * 0.2) % 1;
          const ex = hx + Math.sin(t * 3.1 + i * 1.8) * 9 + ph * 10;
          const ey = hy - 4 - ph * 36;
          fr(ctx, `rgba(255,216,126,${((1 - ph) * 0.76).toFixed(2)})`, ex, ey, 2, 2);
        }
      }
    }

    // Lucioles d'aurores boréales dérivant vers le ciel près du Belvédère
    for (let i = 0; i < 14; i++) {
      const sd = (i * 1597334677) >>> 0;
      const px = (((sd % w) + t * (9 + (i % 4) * 3) - camX * 0.3) % w + w) % w;
      const py = ((((sd >>> 10) % Math.round(h * 0.7)) - t * (10 + (i % 3) * 4) - camY * 0.22) % h + h) % h;
      const tw = 0.28 + 0.52 * osc(t, 2.4 + (i % 3) * 0.7, sd & 31);
      fr(ctx, (i & 1) ? `rgba(110,231,183,${tw.toFixed(2)})` : `rgba(103,232,249,${tw.toFixed(2)})`, px, py, 2, 2);
    }

    // Légères traînées de vent alpin haute altitude
    ctx.strokeStyle = "rgba(226,248,255,0.14)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 8; i++) {
      const sd = (i * 2654435761) >>> 0, spd = 112 + (i % 3) * 28;
      const px = (((sd % w) + t * spd - camX * 0.4) % (w + 130) + (w + 130)) % (w + 130) - 65;
      const py = ((((sd >>> 11) % h) + t * (spd * 0.16) - camY * 0.2) % (h + 60) + (h + 60)) % (h + 60) - 30;
      const len = 16 + (i % 3) * 12;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + len, py + len * 0.16); ctx.stroke();
    }
    ctx.restore();
  }

  WE.GLACIER_CORNICHE = {
    VERSION: "V8.0-v79w",
    drawGroundTile,
    drawGroundDecal,
    drawWallTile,
    drawWallCanopy,
    drawAtmosphere
  };
})();
