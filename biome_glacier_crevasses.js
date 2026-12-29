/* ============================================================================
   BIOME 6 — GLACIER : CREVASSES GIVRÉES (Z3, v79u Grand Arc)
   Paliers de falaises de glace (40×40) :
   - Failles glaciaires abyssales stratifiées, corniches & glaçons suspendus
   - 6 passerelles suspendues alpines (bois givré, cordages, poteaux d'ancrage)
   - 2 ponts d'arche de glace sculptée (dalles translucides & parapets cyan)
   - Falaises stratifiées multi-paliers (h=2..4) avec crêtes en canopy
   - Îlot du Givre gardé (anneau runique cyan, monolithes de glace)
   - Props d'expédition : cairns, amarres, traîneau, bannières, fissures
   - Brume glaciale montante & poudrerie alpine balayant les failles
   ============================================================================ */
(() => {
  "use strict";
  const WE = (window._WE = window._WE || {});
  const GH = WE._glacierRenderHelpers;
  if (!GH) return;

  const T = WE.TILE_PX || 32;
  const T_FLOOR = WE.T_FLOOR !== undefined ? WE.T_FLOOR : 0;
  const T_PATH = WE.T_PATH !== undefined ? WE.T_PATH : 1;
  const T_WALL = WE.T_WALL !== undefined ? WE.T_WALL : 2;
  const T_HAZARD = WE.T_HAZARD !== undefined ? WE.T_HAZARD : 4;
  const T_BRIDGE = WE.T_BRIDGE !== undefined ? WE.T_BRIDGE : 5;

  const { spr, drawGlow, drawShadow, osc, tileHash, isWall, getCell, getLmIndex, drawCrystal, drawLantern } = GH;

  const P = {
    ab0: "#050f1e", ab1: "#091b33", ab2: "#102c4d", ab3: "#1c4a75",
    iceHi: "#e6f7ff", ice0: "#9bd8f7", ice1: "#4f9ad0", ice2: "#2c6494", ice3: "#173a5c",
    snow0: "#f1f8fe", snow1: "#d2e8f8", snow2: "#9ec4e3",
    wood0: "#2e1c11", wood1: "#573722", wood2: "#7d5234", wood3: "#a6754e",
    rope0: "#856038", rope1: "#c79e6b", ropeHi: "#ebd0a4",
    cryHi: "#e0fbff", cry: "#67e8f9", cryMid: "#0ea5e9", cryDark: "#0c4a6e"
  };

  const fr = (ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h)); };
  const el = (ctx, col, x, y, rx, ry) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); };
  const findBox = (ls, r, c) => {
    if (!ls) return null;
    for (let i = 0; i < ls.length; i++) {
      const b = ls[i];
      if (c >= b.x0 && c <= b.x1 && r >= b.y0 && r <= b.y1) return b;
    }
    return null;
  };
  const isChasm = (s, r, c) => {
    const t = getCell(s, r, c);
    return t === T_HAZARD || t === T_BRIDGE;
  };
  const isEdgeOpening = (s, r, c) => {
    if (!s || !s.grid) return false;
    // Bouche de caverne Ouest (laissée à drawCaveArchWall)
    if (c === 0 && r >= 19 && r <= 21) return true;
    // Sorties extérieures N / S / E (laissées à isBorderExitOpening)
    if (r <= 1 && c >= 19 && c <= 21) return true;
    if (r === 39 && c >= 18 && c <= 20) return true;
    if (c === 39 && r >= 17 && r <= 19) return true;
    return false;
  };

  const _idxCache = typeof WeakMap === "function" ? new WeakMap() : null;
  function getCrevIdx(lm) {
    if (!lm) return null;
    if (_idxCache && _idxCache.has(lm)) return _idxCache.get(lm);
    const props = Object.create(null);
    const arr = lm.crevasseProps || [];
    for (let i = 0; i < arr.length; i++) {
      const it = arr[i];
      if (!it || !Number.isFinite(it.x) || !Number.isFinite(it.y)) continue;
      (props[it.x + "," + it.y] = props[it.x + "," + it.y] || []).push(it);
    }
    const out = { props };
    if (_idxCache) _idxCache.set(lm, out);
    return out;
  }

  /* 1. FAILLE GLACIAIRE ABYSSALE (T_HAZARD) */
  function drawCrevasseChasm(ctx, sx, sy, r, c, t, s) {
    const nH = isChasm(s, r - 1, c), sH = isChasm(s, r + 1, c);
    const wH = isChasm(s, r, c - 1), eH = isChasm(s, r, c + 1);
    const h = tileHash(r, c, 331), p = osc(t, 1.7, r * 0.45 + c * 0.35);

    // Profondeur graduée selon la proximité du bord Nord
    const n2H = isChasm(s, r - 2, c);
    if (!nH) fr(ctx, P.ab2, sx, sy, T, T);
    else if (!n2H) fr(ctx, P.ab1, sx, sy, T, T);
    else fr(ctx, P.ab0, sx, sy, T, T);

    // Strates verticales & veines de glace abyssale profondes
    fr(ctx, nH ? "rgba(16,52,88,0.42)" : "rgba(38,104,158,0.45)", sx + (h % 7), sy, 2, T);
    fr(ctx, "rgba(8,26,48,0.55)", sx + 14 + ((h >>> 3) % 8), sy, 3, T);
    if ((h % 3) === 0) {
      ctx.strokeStyle = `rgba(92,212,248,${(0.10 + 0.11 * p).toFixed(2)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sx + 4 + (h % 10), sy + 2);
      ctx.lineTo(sx + 13 + (h % 8), sy + 16);
      ctx.lineTo(sx + 8 + ((h >>> 2) % 14), sy + 30);
      ctx.stroke();
    }
    // Éclats cristallins flottant loin en contrebas
    if (h % 5 === 0 && nH && sH) {
      const ly = sy + 10 + ((h >>> 5) % 14);
      fr(ctx, `rgba(125,211,252,${(0.14 + 0.18 * p).toFixed(2)})`, sx + 8 + (h % 12), ly, 6, 2);
      fr(ctx, `rgba(224,247,255,${(0.12 + 0.15 * p).toFixed(2)})`, sx + 10 + (h % 12), ly, 2, 1);
    }

    // Paroi Nord plongeant dans la faille (strate neige → glace claire → glace sombre → abysse)
    if (!nH) {
      fr(ctx, P.snow0, sx, sy, T, 3);
      fr(ctx, P.snow1, sx, sy + 3, T, 2);
      fr(ctx, P.ice0, sx, sy + 5, T, 4);
      fr(ctx, P.ice1, sx, sy + 9, T, 7);
      fr(ctx, P.ice2, sx, sy + 16, T, 7);
      fr(ctx, P.ice3, sx, sy + 23, T, 5);
      // Facettes verticales de la paroi de glace
      for (let fx = 0; fx < T; fx += 8) {
        const fh = tileHash(r, c + fx, 419);
        fr(ctx, (fh & 1) ? "rgba(230,247,255,0.22)" : "rgba(10,30,52,0.26)", sx + fx, sy + 5, 4, 18);
        fr(ctx, "rgba(12,34,58,0.40)", sx + fx + 4, sy + 9, 1, 14);
        // Glaçons suspendus sous la corniche
        const len = 3 + (fh % 6);
        fr(ctx, P.iceHi, sx + fx + 2, sy + 5, 2, 2);
        fr(ctx, P.ice0, sx + fx + 2, sy + 7, 1, len);
      }
      const sh = ctx.createLinearGradient(sx, sy + 24, sx, sy + T);
      sh.addColorStop(0, "rgba(5,15,30,0.42)");
      sh.addColorStop(1, "rgba(5,15,30,0)");
      ctx.fillStyle = sh;
      ctx.fillRect(sx, sy + 24, T, 8);
    }
    // Paroi latérale Ouest
    if (!wH) {
      fr(ctx, P.snow1, sx, sy, 3, T);
      fr(ctx, P.ice0, sx + 3, sy, 3, T);
      fr(ctx, P.ice1, sx + 6, sy, 3, T);
      fr(ctx, "rgba(14,42,70,0.45)", sx + 9, sy, 3, T);
    }
    // Paroi latérale Est
    if (!eH) {
      fr(ctx, "rgba(5,15,30,0.46)", sx + T - 12, sy, 4, T);
      fr(ctx, P.ice2, sx + T - 8, sy, 3, T);
      fr(ctx, P.ice1, sx + T - 5, sy, 2, T);
      fr(ctx, P.snow1, sx + T - 3, sy, 3, T);
    }
    // Rebord Sud en contrebas
    if (!sH) {
      fr(ctx, "rgba(5,15,30,0.52)", sx, sy + T - 7, T, 3);
      fr(ctx, P.ice2, sx, sy + T - 4, T, 2);
      fr(ctx, P.snow2, sx, sy + T - 2, T, 2);
    }
  }

  /* 2. PONTS : PASSERELLE SUSPENDUE ALPINE & ARCHE DE GLACE SCULPTÉE */
  function drawRopeBridge(ctx, sx, sy, r, c, horiz, nBr, sBr, wBr, eBr, nHaz, sHaz, wHaz, eHaz) {
    if (!horiz) {
      // Ombre portée dans la faille
      fr(ctx, "rgba(4,12,24,0.48)", sx + 4, sy, T - 4, T);
      // Câbles porteurs sous les planches
      fr(ctx, P.wood0, sx + 4, sy, 3, T);
      fr(ctx, P.wood0, sx + T - 7, sy, 3, T);
      for (let py = 1; py < T; py += 6) {
        const wob = ((r * 3 + py) & 1);
        fr(ctx, P.wood0, sx + 2, sy + py, T - 4, 5);
        fr(ctx, ((py / 6 + r) & 1) ? P.wood2 : P.wood1, sx + 3, sy + py + 1, T - 6, 3);
        fr(ctx, P.wood3, sx + 4, sy + py + 1, T - 8 - wob, 1);
        if ((tileHash(r, c + py, 509) % 3) === 0) fr(ctx, P.snow0, sx + 3 + (wob * 3), sy + py + 1, 7, 1);
      }
      // Cordages latéraux doubles + nœuds verticaux
      if (wHaz) {
        fr(ctx, P.rope0, sx, sy, 3, T);
        fr(ctx, P.rope1, sx + 1, sy, 1, T);
        for (let ky = 4; ky < T; ky += 10) fr(ctx, P.ropeHi, sx, sy + ky, 3, 2);
        if (!nBr || !sBr) {
          const py = !nBr ? sy : sy + T - 7;
          fr(ctx, P.wood0, sx, py, 6, 7); fr(ctx, P.wood2, sx + 1, py + 1, 4, 5); fr(ctx, P.snow0, sx + 1, py, 4, 2);
        }
      }
      if (eHaz) {
        fr(ctx, P.rope0, sx + T - 3, sy, 3, T);
        fr(ctx, P.rope1, sx + T - 2, sy, 1, T);
        for (let ky = 4; ky < T; ky += 10) fr(ctx, P.ropeHi, sx + T - 3, sy + ky, 3, 2);
        if (!nBr || !sBr) {
          const py = !nBr ? sy : sy + T - 7;
          fr(ctx, P.wood0, sx + T - 6, py, 6, 7); fr(ctx, P.wood2, sx + T - 5, py + 1, 4, 5); fr(ctx, P.snow0, sx + T - 5, py, 4, 2);
        }
      }
    } else {
      // Ombre portée sous la passerelle horizontale
      fr(ctx, "rgba(4,12,24,0.48)", sx, sy + 5, T, T - 4);
      fr(ctx, P.wood0, sx, sy + 4, T, 3);
      fr(ctx, P.wood0, sx, sy + T - 7, T, 3);
      for (let px = 1; px < T; px += 6) {
        fr(ctx, P.wood0, sx + px, sy + 2, 5, T - 4);
        fr(ctx, ((px / 6 + c) & 1) ? P.wood2 : P.wood1, sx + px + 1, sy + 3, 3, T - 6);
        fr(ctx, P.wood3, sx + px + 1, sy + 3, 1, T - 8);
        if ((tileHash(r + px, c, 521) % 3) === 0) fr(ctx, P.snow0, sx + px + 1, sy + 3, 3, 4);
      }
      if (nHaz) {
        fr(ctx, P.rope0, sx, sy, T, 3);
        fr(ctx, P.rope1, sx, sy + 1, T, 1);
        for (let kx = 4; kx < T; kx += 10) fr(ctx, P.ropeHi, sx + kx, sy, 2, 3);
        if (!wBr || !eBr) {
          const px = !wBr ? sx : sx + T - 7;
          fr(ctx, P.wood0, px, sy, 7, 6); fr(ctx, P.wood2, px + 1, sy + 1, 5, 4); fr(ctx, P.snow0, px, sy, 7, 2);
        }
      }
      if (sHaz) {
        fr(ctx, P.rope0, sx, sy + T - 3, T, 3);
        fr(ctx, P.rope1, sx, sy + T - 2, T, 1);
        for (let kx = 4; kx < T; kx += 10) fr(ctx, P.ropeHi, sx + kx, sy + T - 3, 2, 3);
        if (!wBr || !eBr) {
          const px = !wBr ? sx : sx + T - 7;
          fr(ctx, P.wood0, px, sy + T - 6, 7, 6); fr(ctx, P.wood2, px + 1, sy + T - 5, 5, 4); fr(ctx, P.snow0, px, sy + T - 6, 7, 2);
        }
      }
    }
  }

  function drawIceArchBridge(ctx, sx, sy, r, c, t, horiz, nHaz, sHaz, wHaz, eHaz) {
    const p = osc(t, 2.2, r * 0.6 + c * 0.4);
    fr(ctx, "rgba(4,16,32,0.44)", sx, sy + 6, T, T - 4);
    if (!spr(ctx, "g6.f_ice_" + ((r + c) & 3), sx, sy, T, T)) fr(ctx, P.ice1, sx, sy, T, T);
    fr(ctx, `rgba(125,232,255,${(0.24 + 0.10 * p).toFixed(2)})`, sx, sy, T, T);
    // Dalles sculptées & reflets diagonaux
    fr(ctx, "rgba(18,54,88,0.28)", sx, sy + 15, T, 1);
    fr(ctx, "rgba(18,54,88,0.28)", sx + 15, sy, 1, T);
    fr(ctx, "rgba(232,251,255,0.42)", sx + 3, sy + 3, 9, 2);
    fr(ctx, "rgba(232,251,255,0.32)", sx + 19, sy + 19, 8, 2);
    // Arche en relief sous le bord Sud pour les ponts horizontaux
    if (horiz && sHaz) {
      fr(ctx, P.ice3, sx, sy + T - 6, T, 6);
      fr(ctx, P.ice2, sx, sy + T - 5, T, 3);
      fr(ctx, P.cry, sx + 2, sy + T - 5, T - 4, 1);
      fr(ctx, P.iceHi, sx + 6, sy + T - 6, 8, 1);
      fr(ctx, P.iceHi, sx + 20, sy + T - 6, 6, 1);
    }
    if (horiz && nHaz) {
      fr(ctx, P.ice3, sx, sy, T, 5);
      fr(ctx, P.ice0, sx, sy + 1, T, 2);
      fr(ctx, P.iceHi, sx + 3, sy + 1, 10, 1);
      fr(ctx, P.iceHi, sx + 19, sy + 1, 9, 1);
    }
    if (!horiz && wHaz) { fr(ctx, P.ice3, sx, sy, 5, T); fr(ctx, P.ice0, sx + 1, sy, 2, T); }
    if (!horiz && eHaz) { fr(ctx, P.ice3, sx + T - 5, sy, 5, T); fr(ctx, P.ice0, sx + T - 3, sy, 2, T); }
    // Petits cristaux de balustrade aux extrémités
    if ((horiz && nHaz && (c === 11 || c === 14 || c === 26 || c === 29)) ||
        (horiz && sHaz && (c === 11 || c === 14 || c === 26 || c === 29))) {
      fr(ctx, P.cry, sx + 13, sy + (nHaz ? 0 : T - 7), 6, 7);
      fr(ctx, P.cryHi, sx + 15, sy + (nHaz ? 1 : T - 6), 2, 4);
    }
  }

  function drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, s) {
    if (!s || (tile !== T_HAZARD && tile !== T_BRIDGE)) return false;
    const t = (rc && rc.t) || 0;
    drawCrevasseChasm(ctx, sx, sy, r, c, t, s);
    if (tile === T_HAZARD) {
      const idx = getLmIndex(s), list = idx && idx.byKey[c + "," + r];
      if (list) for (let i = 0; i < list.length; i++) {
        if (list[i].type === "crystals") drawCrystal(ctx, sx, sy, r, c, t, list[i].item, "glacier_crevasses");
      }
      return true;
    }
    const meta = findBox(s.landmarks && s.landmarks.bridges, r, c);
    const nBr = getCell(s, r - 1, c) === T_BRIDGE, sBr = getCell(s, r + 1, c) === T_BRIDGE;
    const wBr = getCell(s, r, c - 1) === T_BRIDGE, eBr = getCell(s, r, c + 1) === T_BRIDGE;
    const nHaz = getCell(s, r - 1, c) === T_HAZARD, sHaz = getCell(s, r + 1, c) === T_HAZARD;
    const wHaz = getCell(s, r, c - 1) === T_HAZARD, eHaz = getCell(s, r, c + 1) === T_HAZARD;
    const horiz = meta && meta.orient ? meta.orient === "h" : (wBr || eBr) && !(nBr || sBr);
    if (meta && meta.style === "ice_arch") drawIceArchBridge(ctx, sx, sy, r, c, t, horiz, nHaz, sHaz, wHaz, eHaz);
    else drawRopeBridge(ctx, sx, sy, r, c, horiz, nBr, sBr, wBr, eBr, nHaz, sHaz, wHaz, eHaz);
    const idx = getLmIndex(s), list = idx && idx.byKey[c + "," + r];
    if (list) for (let i = 0; i < list.length; i++) if (list[i].type === "lanterns") drawLantern(ctx, sx, sy, r, c, t, "glacier_crevasses");
    void nb;
    return true;
  }

  /* 3. FALAISES DE GLACE STRATIFIÉES MULTI-PALIERS (h=2..4) */
  function drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s) {
    if (!s || isEdgeOpening(s, r, c)) return false;
    const wn = isWall(s, r - 1, c), ws = isWall(s, r + 1, c);
    const ww = isWall(s, r, c - 1), we = isWall(s, r, c + 1);
    const s2W = isWall(s, r + 2, c);
    const cb = findBox(s.landmarks && s.landmarks.cliffHeights, r, c);
    const hC = cb ? Math.max(2, Math.min(4, cb.h)) : 2;
    const pref = hC >= 4 ? "g6.icliff_h" : (c % 6 >= 3 ? "g6.icliff_b" : "g6.icliff");
    const col = !ww ? "l" : !we ? "r" : "", row = !ws ? "f" : !s2W ? "b" : !wn ? "t" : "m";

    fr(ctx, P.ab1, sx, sy, T, T);
    if (!spr(ctx, `${pref}_${row}${col}`, sx, sy, T, T) && !spr(ctx, `${pref}_m`, sx, sy, T, T)) {
      fr(ctx, !ws ? P.ice2 : !s2W ? P.ice1 : P.snow1, sx, sy, T, T);
    }
    // Teinte plus profonde sur les hauts escarpements pour bien lire les paliers
    if (hC >= 4) fr(ctx, "rgba(18,52,92,0.22)", sx, sy, T, T);
    else if (hC === 3) fr(ctx, "rgba(38,94,148,0.12)", sx, sy, T, T);

    // Corniche enneigée supérieure
    if (!wn) {
      fr(ctx, P.snow0, sx, sy, T, 3);
      fr(ctx, P.snow1, sx, sy + 3, T, 2);
      fr(ctx, P.ice0, sx, sy + 5, T, 1);
    }
    // Face Sud : strates horizontales + glaçons suspendus
    if (!ws) {
      const fh = tileHash(r, c, 601);
      fr(ctx, P.iceHi, sx, sy, T, 2);
      fr(ctx, "rgba(18,46,76,0.32)", sx, sy + 10, T, 2);
      fr(ctx, "rgba(18,46,76,0.40)", sx, sy + 21, T, 2);
      fr(ctx, P.ab2, sx, sy + T - 3, T, 3);
      if (fh % 2 === 0) {
        for (let ix = 4; ix < T - 4; ix += 8) {
          const ln = 4 + ((fh + ix) % 6);
          fr(ctx, P.iceHi, sx + ix, sy + 2, 2, 2);
          fr(ctx, P.ice0, sx + ix, sy + 4, 1, ln);
        }
      }
      if (hC >= 4) {
        fr(ctx, "rgba(218,244,255,0.26)", sx + 3, sy + 4, 8, 16);
        fr(ctx, "rgba(218,244,255,0.18)", sx + 19, sy + 7, 6, 12);
      }
    } else if (!s2W) {
      fr(ctx, "rgba(232,248,255,0.28)", sx, sy, T, 2);
    }
    if (!ww) fr(ctx, "rgba(232,248,255,0.42)", sx, sy, 2, T);
    if (!we) fr(ctx, "rgba(14,34,58,0.42)", sx + T - 2, sy, 2, T);
    void nW; void sW; void wW; void eW; void t;
    return true;
  }

  function drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s) {
    if (!s || isEdgeOpening(s, r, c)) return false;
    const cb = findBox(s.landmarks && s.landmarks.cliffHeights, r, c);
    const hC = cb ? cb.h : 2;
    const wn = isWall(s, r - 1, c), ws = isWall(s, r + 1, c);
    // Pointes de crêtes enneigées sur les falaises hautes (effet relief 2.5D)
    if (hC >= 3 && !wn && ws) {
      const h = tileHash(r, c, 733);
      if (h % 3 === 0) {
        ctx.fillStyle = P.ice1;
        ctx.beginPath(); ctx.moveTo(sx + 4, sy + 2); ctx.lineTo(sx + 16, sy - 9 - (h % 4)); ctx.lineTo(sx + 28, sy + 2); ctx.closePath(); ctx.fill();
        ctx.fillStyle = P.snow0;
        ctx.beginPath(); ctx.moveTo(sx + 7, sy + 2); ctx.lineTo(sx + 16, sy - 9 - (h % 4)); ctx.lineTo(sx + 19, sy + 2); ctx.closePath(); ctx.fill();
      }
    }
    void t; void nW; void sW; void wW; void eW;
    return false;
  }

  /* 4. PROPS DÉDIÉS AUX CREVASSES & ANNEAU RUNIQUE DE L'ÎLOT DU GIVRE */
  function drawCrevProp(ctx, sx, sy, r, c, t, it) {
    const k = it && it.kind;
    if (k === "crevasse_crack") {
      const h = tileHash(r, c, 811);
      ctx.strokeStyle = "rgba(38,88,136,0.48)"; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(sx + 4, sy + 8 + (h % 6));
      ctx.lineTo(sx + 14, sy + 16);
      ctx.lineTo(sx + 24, sy + 12 + (h % 8));
      ctx.moveTo(sx + 14, sy + 16);
      ctx.lineTo(sx + 18, sy + 26);
      ctx.stroke();
      ctx.strokeStyle = "rgba(232,248,255,0.46)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(sx + 5, sy + 7 + (h % 6)); ctx.lineTo(sx + 14, sy + 15); ctx.stroke();
    } else if (k === "ice_cairn") {
      drawShadow(ctx, sx + 16, sy + 27, 9, 3.8, 0.28);
      el(ctx, "#4f6d8a", sx + 16, sy + 23, 8, 4.5); el(ctx, "#8cb3d1", sx + 15, sy + 22, 6, 3.2);
      el(ctx, "#5b7d9e", sx + 16, sy + 17, 6, 3.8); el(ctx, "#b8d9f0", sx + 15, sy + 16, 4.5, 2.5);
      el(ctx, "#7fa4c2", sx + 16, sy + 12, 4, 3); fr(ctx, P.snow0, sx + 13, sy + 9, 6, 2);
      // Fanion bleu alpin
      const fl = Math.sin((t || 0) * 4.2 + c) * 2;
      fr(ctx, P.wood0, sx + 15, sy + 1, 2, 10);
      ctx.fillStyle = "#0ea5e9"; ctx.beginPath();
      ctx.moveTo(sx + 17, sy + 1); ctx.lineTo(sx + 25 + fl, sy + 3); ctx.lineTo(sx + 17, sy + 6); ctx.closePath(); ctx.fill();
    } else if (k === "rope_anchor") {
      drawShadow(ctx, sx + 16, sy + 27, 8, 3.2, 0.28);
      fr(ctx, P.wood0, sx + 12, sy + 10, 7, 17);
      fr(ctx, P.wood2, sx + 13, sy + 11, 5, 15);
      fr(ctx, P.snow0, sx + 12, sy + 9, 7, 2);
      fr(ctx, P.rope0, sx + 11, sy + 16, 9, 3);
      fr(ctx, P.rope1, sx + 11, sy + 17, 9, 1);
      el(ctx, P.rope1, sx + 21, sy + 24, 5, 3);
      el(ctx, P.rope0, sx + 21, sy + 24, 2.5, 1.5);
    } else if (k === "icicle_spire") {
      drawShadow(ctx, sx + 16, sy + 28, 10, 4, 0.26);
      ctx.fillStyle = P.ice2;
      ctx.beginPath(); ctx.moveTo(sx + 16, sy - 10); ctx.lineTo(sx + 24, sy + 26); ctx.lineTo(sx + 8, sy + 26); ctx.closePath(); ctx.fill();
      ctx.fillStyle = P.ice0;
      ctx.beginPath(); ctx.moveTo(sx + 16, sy - 10); ctx.lineTo(sx + 17, sy + 26); ctx.lineTo(sx + 9, sy + 26); ctx.closePath(); ctx.fill();
      ctx.fillStyle = P.iceHi;
      ctx.beginPath(); ctx.moveTo(sx + 16, sy - 10); ctx.lineTo(sx + 14, sy + 14); ctx.lineTo(sx + 11, sy + 18); ctx.closePath(); ctx.fill();
    } else if (k === "frozen_banner") {
      const sw = Math.sin((t || 0) * 3.8 + c * 0.8 + r * 0.5) * 2.6;
      drawShadow(ctx, sx + 16, sy + 28, 7, 3, 0.28);
      fr(ctx, "#33475c", sx + 14, sy - 14, 4, 42);
      fr(ctx, P.iceHi, sx + 8, sy - 12, 16, 3);
      ctx.fillStyle = "#1d4ed8";
      ctx.beginPath();
      ctx.moveTo(sx + 10, sy - 9); ctx.lineTo(sx + 22, sy - 9);
      ctx.lineTo(sx + 22 + sw, sy + 12); ctx.lineTo(sx + 16 + sw * 0.7, sy + 6); ctx.lineTo(sx + 10 + sw, sy + 12);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#bae6fd"; ctx.lineWidth = 1.4; ctx.stroke();
      fr(ctx, P.cryHi, Math.round(sx + 15 + sw * 0.35), sy - 3, 2, 7);
    } else if (k === "sled_snow") {
      drawShadow(ctx, sx + 16, sy + 26, 15, 5, 0.30);
      // Patins recourbés
      fr(ctx, P.wood0, sx + 2, sy + 23, 27, 3);
      fr(ctx, P.wood3, sx + 2, sy + 22, 24, 2);
      fr(ctx, P.wood0, sx + 26, sy + 19, 3, 5);
      // Caisse de chargement & ballots
      fr(ctx, P.wood1, sx + 4, sy + 14, 21, 9);
      fr(ctx, P.wood2, sx + 5, sy + 15, 19, 6);
      fr(ctx, "#0ea5e9", sx + 6, sy + 10, 9, 6);
      fr(ctx, "#b45309", sx + 16, sy + 11, 7, 5);
      fr(ctx, P.snow0, sx + 6, sy + 9, 9, 2);
      fr(ctx, P.ropeHi, sx + 10, sy + 10, 2, 11);
      fr(ctx, P.ropeHi, sx + 18, sy + 11, 2, 10);
    } else if (k === "ice_monolith") {
      const p = osc(t, 2.5, r * 0.7 + c * 0.9);
      drawShadow(ctx, sx + 16, sy + 28, 12, 4.5, 0.34);
      drawGlow(ctx, sx + 16, sy + 4, 24, "103,232,249", 0.22 + 0.12 * p);
      // Socle givré
      fr(ctx, P.ice3, sx + 6, sy + 22, 20, 7);
      fr(ctx, P.ice0, sx + 8, sy + 22, 16, 2);
      // Obélisque sculpté
      ctx.fillStyle = P.cryDark;
      ctx.beginPath(); ctx.moveTo(sx + 16, sy - 22); ctx.lineTo(sx + 25, sy + 22); ctx.lineTo(sx + 7, sy + 22); ctx.closePath(); ctx.fill();
      ctx.fillStyle = P.ice1;
      ctx.beginPath(); ctx.moveTo(sx + 16, sy - 22); ctx.lineTo(sx + 17, sy + 22); ctx.lineTo(sx + 9, sy + 22); ctx.closePath(); ctx.fill();
      // Cœur runique cyan pulsant
      fr(ctx, `rgba(103,232,249,${(0.65 + 0.32 * p).toFixed(2)})`, sx + 14, sy - 4, 4, 14);
      fr(ctx, P.cryHi, sx + 15, sy - 2, 2, 10);
    }
  }

  function drawGroundDecal(ctx, sx, sy, r, c, tile, rc, s) {
    if (!s || tile === T_WALL || tile === T_HAZARD || tile === T_BRIDGE) return false;
    const t = (rc && rc.t) || 0, lm = s.landmarks || {};
    const ac = lm.arenaCenter;

    // 1. Liseré neigeux en surplomb immédiat au-dessus d'une faille (accentue le précipice)
    if (getCell(s, r + 1, c) === T_HAZARD) {
      fr(ctx, "rgba(241,248,254,0.62)", sx, sy + T - 3, T, 3);
      fr(ctx, "rgba(38,88,136,0.34)", sx, sy + T - 1, T, 1);
    }

    // 2. Anneau runique de l'Îlot du Givre (Miniboss) & socle du Coffre Gardé
    if (ac && c === ac.x && r === ac.y) {
      const p = osc(t, 2.4, 0.3), cx = sx + 16, cy = sy + 16;
      ctx.save();
      drawGlow(ctx, cx, cy, 78, "56,189,248", 0.16 + 0.08 * p);
      ctx.strokeStyle = `rgba(103,232,249,${(0.45 + 0.25 * p).toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(cx, cy, 56, 44, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "rgba(224,247,255,0.40)";
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(cx, cy, 42, 33, 0, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = t * 0.22 + i * (Math.PI / 4);
        const rx = cx + Math.cos(a) * 49, ry = cy + Math.sin(a) * 38.5;
        ctx.fillStyle = `rgba(165,243,252,${(0.55 + 0.35 * p).toFixed(2)})`;
        ctx.fillRect(Math.round(rx) - 1, Math.round(ry) - 1, 3, 3);
      }
      ctx.restore();
    } else if (ac && c === ac.chestX && r === ac.chestY) {
      const p = osc(t, 2.8, 1.2);
      ctx.save();
      drawGlow(ctx, sx + 16, sy + 16, 26, "253,224,71", 0.18 + 0.08 * p);
      ctx.strokeStyle = `rgba(254,240,138,${(0.45 + 0.25 * p).toFixed(2)})`;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(sx + 4, sy + 6, T - 8, T - 10);
      ctx.restore();
    }

    // 3. Props dédiés aux Crevasses
    const idx = getCrevIdx(lm), list = idx && idx.props[c + "," + r];
    if (list) {
      for (let i = 0; i < list.length; i++) drawCrevProp(ctx, sx, sy, r, c, t, list[i]);
    }
    void tile;
    return false;
  }

  /* 5. ATMOSPHÈRE : BRUME MONTANTE DES FAILLES, HALOS D'ARCHES & POUDRERIE */
  function drawAtmosphere(rc) {
    const ctx = rc && rc.ctx, s = rc && rc.session;
    if (!ctx || !s) return;
    const w = rc.viewW || rc.VIEW_W || 448, h = rc.viewH || rc.VIEW_H || 352;
    const camX = rc.camX || 0, camY = rc.camY || 0, t = rc.t || 0, lm = s.landmarks || {};

    ctx.save();
    // Brume glaciale douce montant des failles Nord & Sud
    const bands = [
      { y: 13.5, x0: 5, x1: 35, rgb: "125,211,252", a: 0.09 },
      { y: 26.5, x0: 5, x1: 35, rgb: "96,195,245", a: 0.10 }
    ];
    for (let i = 0; i < bands.length; i++) {
      const b = bands[i];
      for (let x = b.x0; x <= b.x1; x += 5) {
        const mx = (x + 0.5) * T - camX + Math.sin(t * 0.6 + x * 0.7 + i) * 14;
        const my = b.y * T - camY + Math.cos(t * 0.5 + x * 0.4) * 5;
        if (mx < -90 || mx > w + 90 || my < -90 || my > h + 90) continue;
        drawGlow(ctx, mx, my, 58, b.rgb, b.a * (0.75 + 0.25 * osc(t, 1.3, x * 0.5)));
      }
    }
    // Halos cyan sous les deux ponts d'arche de glace
    const brs = lm.bridges || [];
    for (let i = 0; i < brs.length; i++) {
      const br = brs[i];
      if (br.style !== "ice_arch") continue;
      const bx = ((br.x0 + br.x1 + 1) * 0.5) * T - camX;
      const by = ((br.y0 + br.y1 + 1) * 0.5) * T - camY;
      if (bx < -80 || bx > w + 80 || by < -80 || by > h + 80) continue;
      drawGlow(ctx, bx, by, 52, "103,232,249", 0.12 + 0.05 * osc(t, 2.0, i));
    }
    // Fines rafales horizontales de poudrerie alpine
    for (let i = 0; i < 8; i++) {
      const sd = (i * 2246822519) >>> 0;
      const px = (((sd % w) + t * (92 + (i % 3) * 26) - camX * 0.4) % (w + 120) + (w + 120)) % (w + 120) - 60;
      const py = (((sd >>> 11) % h) + Math.sin(t * 1.4 + i) * 8 - camY * 0.2) % h;
      const y = py < 0 ? py + h : py;
      ctx.fillStyle = `rgba(235,248,255,${(0.11 + (i % 3) * 0.04).toFixed(2)})`;
      ctx.fillRect(Math.round(px), Math.round(y), 22 + (i % 3) * 14, 1);
    }
    ctx.restore();
  }

  WE.GLACIER_CREVASSES = {
    VERSION: "V8.0-v79u",
    drawGroundTile,
    drawGroundDecal,
    drawWallTile,
    drawWallCanopy,
    drawAtmosphere
  };
})();
