/* BIOME 7 — RUINES OUBLIÉES : Z8 ANTICHAMBRE DU SOUVERAIN (v82i — Refonte visuelle soignée)
   T = 32 strict. Grande Nef Solaire solennelle en calcaire ivoire ceinte de douves turquoise,
   2 Tours Souveraines symétriques (coupoles 3D émeraude-turquoise & or, colonnes cannelées propres),
   2 Chapelles-Reliquaires illuminées, Grand Portail Nord vers Z10 (couronne solaire tournante),
   Arche d'Honneur de la Nef, Sceau Solaire du Souverain lisse & centré (7×7), tapis royal cramoisi
   & or, 4 Gardiens Souverains, 6 obélisques ivoire, balustrades basses, braseros pierre/flamme,
   bannières recolorées, cyprès royaux en jardinières & déversoirs turquoise nets. */
(() => {
  "use strict";
  const WE = (window._WE = window._WE || {});
  const RH = WE._ruinesRenderHelpers;
  const RS = WE.RUINES_SOLAR;
  if (!RH || !RS) return;

  const T = (window.MapEngine && window.MapEngine.Config && window.MapEngine.Config.TILE_PX) || 32;
  const T_FLOOR = WE.T_FLOOR !== undefined ? WE.T_FLOOR : 0;
  const T_PATH = WE.T_PATH !== undefined ? WE.T_PATH : 1;
  const T_HAZARD = WE.T_HAZARD !== undefined ? WE.T_HAZARD : 4;
  const T_BRIDGE = WE.T_BRIDGE !== undefined ? WE.T_BRIDGE : 5;
  const T_CAMP = WE.T_CAMP !== undefined ? WE.T_CAMP : 6;
  const T_ALTAR = WE.T_ALTAR !== undefined ? WE.T_ALTAR : 7;
  const T_FOUNTAIN = WE.T_FOUNTAIN !== undefined ? WE.T_FOUNTAIN : 8;
  const T_PASSAGE = WE.T_PASSAGE !== undefined ? WE.T_PASSAGE : 9;

  const { spr, sprClean, ready, tileHash, drawGlow, drawShadow, getCell, getLmIndex, osc } = RH;
  const P = RS.SOLAR_PAL;
  const fr = RS.fr || ((ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); });
  const el = RS.el || ((ctx, col, cx, cy, rx, ry) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(Math.round(cx), Math.round(cy), rx, ry, 0, 0, 6.2832); ctx.fill(); });
  const inBox = RS.inBox || ((b, c, r, pad) => Boolean(b && c >= b.x0 - (pad || 0) && c <= b.x1 + (pad || 0) && r >= b.y0 - (pad || 0) && r <= b.y1 + (pad || 0)));
  const isPathTile = t => t === T_PATH || t === T_CAMP || t === T_ALTAR || t === T_BRIDGE || t === T_FOUNTAIN || t === T_PASSAGE;
  const K_BRZ = Array.from({ length: 8 }, (_, i) => "r7.brazier_l_" + i);
  const watKey = t => "r7.cwat_l_c_" + (Math.floor((t || 0) * 3.5) & 3);

  /* === 0. CACHES PROPRES (BANNIÈRES RECOLORÉES, COLONNES CANNELÉES) === */
  const _bannerCache = Object.create(null);
  function getBannerCanvas(kind) {
    if (typeof document === "undefined" || !ready("r7.rc_banner_r_0")) return null;
    if (_bannerCache[kind]) return _bannerCache[kind];
    const cv = document.createElement("canvas");
    cv.width = 16; cv.height = 32;
    const o = cv.getContext("2d");
    if (!o) return null;
    o.imageSmoothingEnabled = false;
    if (!sprClean(o, "r7.rc_banner_r_0", 0, 0, 16, 32)) return null;
    try {
      const img = o.getImageData(0, 0, 16, 32);
      const d = img.data;
      const isEm = kind === "emerald";
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] === 0) continue;
        const r = d[i], g = d[i + 1], b = d[i + 2];
        const px = (i / 4) % 16, py = ((i / 4) / 16) | 0;
        const shade = py > 21 || px <= 4 || px >= 11 ? 0.80 : (py < 13 ? 1.08 : 1.0);
        if (r > 130 && g < 70 && b < 70) {
          if (isEm) {
            d[i] = Math.min(255, Math.round(24 * shade));
            d[i + 1] = Math.min(255, Math.round(142 * shade));
            d[i + 2] = Math.min(255, Math.round(126 * shade));
          } else {
            d[i] = Math.min(255, Math.round(168 * shade));
            d[i + 1] = Math.min(255, Math.round(38 * shade));
            d[i + 2] = Math.min(255, Math.round(48 * shade));
          }
        } else if (r > 220 && g > 220 && b < 60) {
          d[i] = 240; d[i + 1] = 204; d[i + 2] = 102;
        } else if (r > 220 && g > 130 && g < 200 && b < 60) {
          d[i] = 192; d[i + 1] = 142; d[i + 2] = 52;
        }
      }
      o.putImageData(img, 0, 0);
    } catch (_) { /* ignore tainted */ }
    _bannerCache[kind] = cv;
    return cv;
  }

  function drawCleanBannerSprite(ctx, kind, x, y, w, h) {
    const cv = getBannerCanvas(kind);
    if (cv) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(cv, Math.round(x), Math.round(y), Math.round(w), Math.round(h));
      return true;
    }
    const isEm = kind === "emerald";
    fr(ctx, P.brDk, x + 2, y, w - 4, h - 4);
    fr(ctx, isEm ? P.em : P.terra, x + 3, y + 1, w - 6, h - 7);
    fr(ctx, P.brLt, x + 3, y + h - 7, w - 6, 2);
    return true;
  }

  function drawFlutedCol(ctx, x, y, w, h) {
    const rx = Math.round(x), ry = Math.round(y), rw = Math.round(w), rh = Math.round(h);
    // Fût cylindrique en marbre calcaire ivoire lumineux avec cannelures douces
    fr(ctx, P.ivorySh, rx, ry, rw, rh);
    fr(ctx, P.ivoryDk, rx + 1, ry, rw - 2, rh);
    fr(ctx, P.ivory, rx + 1, ry, Math.max(2, rw - 4), rh);
    fr(ctx, P.ivoryHi, rx + 2, ry, Math.max(1, Math.floor(rw * 0.36)), rh);
    // Cannelures verticales fines
    for (let fx = rx + 4; fx < rx + rw - 3; fx += 4) {
      fr(ctx, "rgba(104,88,64,0.30)", fx, ry + 3, 1, Math.max(0, rh - 6));
      fr(ctx, "rgba(255,250,236,0.45)", fx + 1, ry + 3, 1, Math.max(0, rh - 6));
    }
    // Bagues bronze antique & astragale supérieure / inférieure
    fr(ctx, P.brLt, rx, ry + 1, rw, 2);
    fr(ctx, P.brDk, rx, ry + 3, rw, 1);
    fr(ctx, P.br, rx, ry + rh - 3, rw, 2);
    fr(ctx, P.ivorySh, rx, ry + rh - 1, rw, 1);
    return true;
  }

  /* === 1. DÉVERSOIRS TURQUOISE DES DOUVES SACRÉES === */
  function drawMoatSpoutsInTile(ctx, sx, sy, r, c, t, spouts) {
    if (!spouts || !spouts.length) return;
    for (let i = 0; i < spouts.length; i++) {
      const sp = spouts[i];
      if (sp.x !== c || sp.y !== r) continue;
      const p = osc(t, 3.2, i * 1.05);
      const flow = ((t || 0) * 28 + i * 7) % 16;
      fr(ctx, P.ivorySh, sx + 7, sy, 18, 9);
      fr(ctx, P.ivoryHi, sx + 8, sy, 16, 7);
      fr(ctx, P.brDk, sx + 10, sy + 2, 12, 6);
      fr(ctx, P.watDeep, sx + 12, sy + 4, 8, 5);
      fr(ctx, P.brLt, sx + 7, sy, 18, 2);
      fr(ctx, P.brLt, sx + 9, sy + 2, 14, 1);
      const wk = watKey(t);
      ctx.save(); ctx.beginPath(); ctx.rect(sx + 11, sy + 6, 10, 17); ctx.clip();
      if (!spr(ctx, wk, sx, sy + 6 + flow - 16, T, T)) fr(ctx, P.wat, sx + 11, sy + 6, 10, 17);
      spr(ctx, wk, sx, sy + 6 + flow, T, T);
      fr(ctx, "rgba(168,240,247,0.56)", sx + 12, sy + 6, 8, 17);
      fr(ctx, "rgba(255,255,255,0.88)", sx + 14, sy + 6 + flow * 0.78, 4, 5);
      ctx.restore();
      el(ctx, `rgba(224,252,255,${(0.66 + 0.24 * p).toFixed(2)})`, sx + 16, sy + 23, 8.5 + p * 1.8, 3.6 + p * 0.8);
      el(ctx, "#ffffff", sx + 16, sy + 22, 4.2, 2.0);
      ctx.strokeStyle = `rgba(168,240,247,${(0.32 + 0.22 * p).toFixed(2)})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.ellipse(sx + 16, sy + 23, 11.5 + p * 2.8, 5.0 + p * 1.0, 0, 0, 6.2832); ctx.stroke();
    }
  }

  /* === 2. SOL : DOUVES TURQUOISE, TAPIS ROYAL CRAMOISI & OR, OMBRES SOUS PONTS === */
  function drawRoyalRunnerTile(ctx, sx, sy, r, c) {
    // Tapis de velours cramoisi royal bordé d'or sur l'axe cérémoniel central (c=17..19)
    const inNorth = r >= 4 && r <= 12;
    const inSouth = r >= 20 && r <= 29;
    if ((!inNorth && !inSouth) || c < 17 || c > 19) return;
    const isLeft = c === 17, isRight = c === 19;
    const rx = isLeft ? sx + 22 : sx;
    const rw = isLeft ? 10 : isRight ? 10 : T;
    const isTopEnd = r === 4 || r === 20;
    const isBotEnd = r === 12 || r === 29;
    const ry = isTopEnd ? sy + 2 : sy;
    const rh = T - (isTopEnd ? 2 : 0) - (isBotEnd ? 3 : 0);

    // Ombre légère & velours royal profond
    fr(ctx, "rgba(42,24,18,0.22)", rx - (isLeft ? 1 : 0), ry + (isTopEnd ? -1 : 0), rw + (isLeft || isRight ? 1 : 0), rh + (isBotEnd ? 2 : 0));
    fr(ctx, "#7b1d2b", rx, ry, rw, rh);
    // Bande centrale plus lumineuse & motif losange or discret
    if (c === 18) {
      fr(ctx, "#8f2535", sx + 3, ry, T - 6, rh);
      if ((r & 1) === 0 && !isTopEnd && !isBotEnd) {
        ctx.fillStyle = "rgba(232,194,96,0.34)";
        ctx.beginPath();
        ctx.moveTo(sx + 16, sy + 6); ctx.lineTo(sx + 24, sy + 16);
        ctx.lineTo(sx + 16, sy + 26); ctx.lineTo(sx + 8, sy + 16);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = "rgba(250,224,142,0.45)";
        ctx.beginPath();
        ctx.moveTo(sx + 16, sy + 12); ctx.lineTo(sx + 20, sy + 16);
        ctx.lineTo(sx + 16, sy + 20); ctx.lineTo(sx + 12, sy + 16);
        ctx.closePath(); ctx.fill();
      }
      fr(ctx, "rgba(240,206,108,0.22)", sx + 1, ry, 1, rh);
      fr(ctx, "rgba(240,206,108,0.22)", sx + T - 2, ry, 1, rh);
    }
    // Galons d'or latéraux
    if (isLeft) {
      fr(ctx, P.brDk, sx + 22, ry, 1, rh);
      fr(ctx, P.brLt, sx + 23, ry, 2, rh);
      fr(ctx, P.brHi, sx + 23, ry, 1, rh);
      fr(ctx, "rgba(240,206,108,0.40)", sx + 27, ry, 1, rh);
    }
    if (isRight) {
      fr(ctx, P.brDk, sx + 9, ry, 1, rh);
      fr(ctx, P.brLt, sx + 7, ry, 2, rh);
      fr(ctx, P.brHi, sx + 8, ry, 1, rh);
      fr(ctx, "rgba(240,206,108,0.40)", sx + 4, ry, 1, rh);
    }
    // Bordures & franges dorées aux extrémités
    if (isTopEnd) {
      fr(ctx, P.brLt, rx, ry, rw, 2);
      fr(ctx, P.brHi, rx, ry, rw, 1);
      for (let fx = rx + 2; fx < rx + rw - 1; fx += 4) fr(ctx, P.brLt, fx, ry - 2, 2, 2);
    }
    if (isBotEnd) {
      fr(ctx, P.brLt, rx, ry + rh - 2, rw, 2);
      fr(ctx, P.brHi, rx, ry + rh - 2, rw, 1);
      for (let fx = rx + 2; fx < rx + rw - 1; fx += 4) fr(ctx, P.brLt, fx, ry + rh, 2, 2);
    }
  }

  function drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, th) {
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    if (tile === T_HAZARD) {
      RS.drawSolarWater(ctx, sx, sy, r, c, t, nb, th, s);
      fr(ctx, "rgba(8,64,84,0.14)", sx, sy, T, T);
      const h = tileHash(r, c, 811);
      if ((r + c) % 2 === 0) {
        const drift = ((t || 0) * 13 + (h % 20)) % 32;
        const ly = sy + 7 + (h % 15);
        fr(ctx, "rgba(168,240,247,0.28)", sx + drift, ly, Math.min(9, T - drift), 1.4);
        if (h % 3 === 0) fr(ctx, "rgba(255,244,192,0.26)", sx + ((drift + 11) % 27), ly - 2, 4, 1);
      }
      if (s && getCell(s, r - 1, c) === T_BRIDGE) {
        fr(ctx, "rgba(8,38,52,0.42)", sx, sy, T, 7);
        fr(ctx, "rgba(15,109,130,0.22)", sx, sy + 7, T, 4);
      }
      if (s && getCell(s, r, c - 1) === T_BRIDGE) {
        fr(ctx, "rgba(8,38,52,0.34)", sx, sy, 5, T);
        fr(ctx, "rgba(15,109,130,0.16)", sx + 5, sy, 4, T);
      }
      if (s && getCell(s, r, c + 1) === T_BRIDGE) {
        fr(ctx, "rgba(8,38,52,0.22)", sx + T - 4, sy, 4, T);
      }
      if (lm && lm.moatSpouts) drawMoatSpoutsInTile(ctx, sx, sy, r, c, t, lm.moatSpouts);
      return true;
    }
    if (tile === T_BRIDGE && (r >= 7 && r <= 9 || r >= 23 && r <= 25) && c >= 17 && c <= 19) {
      RS.drawSolarBridge(ctx, sx, sy, r, c, t, nb, th, s);
      drawRoyalRunnerTile(ctx, sx, sy, r, c);
      return true;
    }
    if (tile === T_PATH && ((r >= 4 && r <= 6) || (r >= 10 && r <= 12) || (r >= 20 && r <= 22) || (r >= 26 && r <= 29)) && c >= 17 && c <= 19) {
      RS.drawSolarFloor(ctx, sx, sy, r, c, th, s, t);
      RS.drawSolarPath(ctx, sx, sy, r, c, nb, th, s, t);
      drawRoyalRunnerTile(ctx, sx, sy, r, c);
      return true;
    }
    return false;
  }

  /* === 3. SCEAU SOLAIRE DU SOUVERAIN LISSE & CENTRÉ (7×7, T=32 EXACT) === */
  function drawMiniRosette(ctx, rx, ry, rad) {
    ctx.save(); ctx.translate(rx, ry);
    el(ctx, P.brDk, 0, 0, rad + 1.4, rad + 1.4);
    el(ctx, P.ivoryHi, 0, 0, rad, rad);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.2832;
      ctx.fillStyle = (i & 1) ? P.em : P.brLt;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a - 0.24) * (rad * 0.55), Math.sin(a - 0.24) * (rad * 0.55));
      ctx.lineTo(Math.cos(a) * (rad * 0.92), Math.sin(a) * (rad * 0.92));
      ctx.lineTo(Math.cos(a + 0.24) * (rad * 0.55), Math.sin(a + 0.24) * (rad * 0.55));
      ctx.closePath(); ctx.fill();
    }
    el(ctx, P.brHi, 0, 0, rad * 0.30, rad * 0.30);
    ctx.restore();
  }

  function drawSovereignSealInTile(ctx, sx, sy, r, c, t, seal) {
    const rPx = (seal.r || 3.35) * T;
    if (Math.hypot(c - seal.x, r - seal.y) * T > rPx + T * 1.1) return;
    const cx = sx + (seal.x - c) * T + 16, cy = sy + (seal.y - r) * T + 16;
    const p = osc(t, 1.9, 0.35);
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();

    // Ombre douce & grand disque lisse en marbre ivoire / champagne (zéro sol_dais_lg taché)
    el(ctx, "rgba(62,50,34,0.26)", cx, cy + 2, rPx + 2.5, rPx + 2.5);
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rPx, 0, 6.2832); ctx.clip();
    el(ctx, "#ece2cb", cx, cy, rPx, rPx);
    // 24 rayons solaires marqueterie ivoire / or pâle
    for (let i = 0; i < 24; i++) {
      const a0 = (i / 24) * 6.2832, a1 = ((i + 1) / 24) * 6.2832;
      ctx.fillStyle = (i & 1) ? "rgba(218,196,152,0.44)" : "rgba(255,248,228,0.52)";
      ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, rPx, a0, a1);
      ctx.closePath(); ctx.fill();
    }
    // Discrète couronne cramoisie royale incrustée près du bord
    ctx.strokeStyle = "rgba(142,36,52,0.32)"; ctx.lineWidth = 5.0;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 11, 0, 6.2832); ctx.stroke();
    el(ctx, "rgba(255,248,226,0.28)", cx, cy, rPx * 0.64, rPx * 0.64);
    ctx.restore();

    // Double cerclage laiton & bronze ciselé
    ctx.strokeStyle = P.ivorySh; ctx.lineWidth = 6.2;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 3, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brDk; ctx.lineWidth = 3.8;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 3, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 3, 0, 6.2832); ctx.stroke();

    // 24 graduations solaires
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * 6.2832, maj = i % 6 === 0;
      ctx.strokeStyle = maj ? P.brHi : P.brDk;
      ctx.lineWidth = maj ? 2.2 : 1.0;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * (rPx - (maj ? 16 : 12)), cy + Math.sin(a) * (rPx - (maj ? 16 : 12)));
      ctx.lineTo(cx + Math.cos(a) * (rPx - 6), cy + Math.sin(a) * (rPx - 6));
      ctx.stroke();
    }

    // Rigole circulaire turquoise sacrée animée
    const rWat = rPx * 0.74;
    ctx.strokeStyle = P.ivorySh; ctx.lineWidth = 13.5;
    ctx.beginPath(); ctx.arc(cx, cy, rWat, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.ivoryHi; ctx.lineWidth = 11.5;
    ctx.beginPath(); ctx.arc(cx, cy, rWat, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.watDeep; ctx.lineWidth = 8.5;
    ctx.beginPath(); ctx.arc(cx, cy, rWat, 0, 6.2832); ctx.stroke();
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, rWat + 4.0, 0, 6.2832);
    ctx.arc(cx, cy, rWat - 4.0, 0, 6.2832, true);
    ctx.clip();
    const wk = watKey(t), off = ((t || 0) * 14) % T;
    spr(ctx, wk, sx, sy + off - T, T, T);
    spr(ctx, wk, sx, sy + off, T, T);
    fr(ctx, "rgba(18,144,170,0.20)", sx, sy, T, T);
    ctx.restore();
    ctx.strokeStyle = `rgba(168,240,247,${(0.45 + 0.25 * p).toFixed(2)})`; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(cx, cy, rWat + 0.8, -0.7, 0.9); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, rWat - 1.2, 2.3, 4.1); ctx.stroke();

    // 4 blasons cardinaux r7.crest_w_0..3 encadrés de bronze
    const card = [[0, -1, "r7.crest_w_0"], [1, 0, "r7.crest_w_1"], [0, 1, "r7.crest_w_2"], [-1, 0, "r7.crest_w_3"]];
    for (let i = 0; i < 4; i++) {
      const mx = cx + card[i][0] * rWat, my = cy + card[i][1] * rWat;
      fr(ctx, P.ivorySh, mx - 12, my - 12, 24, 24);
      fr(ctx, P.brLt, mx - 11, my - 11, 22, 22);
      fr(ctx, P.ivoryHi, mx - 10, my - 10, 20, 20);
      sprClean(ctx, card[i][2], mx - 8, my - 8, 16, 16);
    }

    // 4 rosaces diagonales émeraude & or
    const diag = [[1, -1], [1, 1], [-1, 1], [-1, -1]];
    for (let i = 0; i < 4; i++) {
      drawMiniRosette(ctx, cx + diag[i][0] * rPx * 0.56 * 0.707, cy + diag[i][1] * rPx * 0.56 * 0.707, 8.6);
    }

    // Double bague d'astrolabe contra-rotative en laiton
    ctx.save(); ctx.translate(cx, cy); ctx.rotate((t || 0) * 0.16);
    ctx.strokeStyle = P.brDk; ctx.lineWidth = 3.0;
    ctx.setLineDash([8, 5]);
    ctx.beginPath(); ctx.arc(0, 0, rPx * 0.48, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(0, 0, rPx * 0.48, 0, 6.2832); ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.2832, px = Math.cos(a) * rPx * 0.48, py = Math.sin(a) * rPx * 0.48;
      el(ctx, P.brDk, px, py, 3.6, 3.6);
      el(ctx, (i & 1) ? P.emLt : P.watHi, px, py, 2.0, 2.0);
    }
    ctx.restore();

    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-(t || 0) * 0.22);
    ctx.strokeStyle = P.brHi; ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.arc(0, 0, rPx * 0.35, 0, 6.2832); ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 6.2832;
      el(ctx, P.brDk, Math.cos(a) * rPx * 0.35, Math.sin(a) * rPx * 0.35, 2.5, 2.5);
      el(ctx, P.brHi, Math.cos(a) * rPx * 0.35, Math.sin(a) * rPx * 0.35, 1.3, 1.3);
    }
    ctx.restore();

    // Médaillon central du Souverain : étoile 8 branches or & turquoise + couronne solaire (zéro triangle violet)
    const cr = rPx * 0.27;
    el(ctx, P.ivorySh, cx, cy, cr + 2.6, cr + 2.6);
    el(ctx, P.brDk, cx, cy, cr + 1.4, cr + 1.4);
    el(ctx, "#7b1d2b", cx, cy, cr - 1.0, cr - 1.0);
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.arc(cx, cy, cr - 1.6, 0, 6.2832); ctx.stroke();
    el(ctx, P.ivoryHi, cx, cy, cr - 4.8, cr - 4.8);
    ctx.save(); ctx.translate(cx, cy);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.2832, maj = i % 2 === 0;
      const len = cr * (maj ? 0.80 : 0.56), hw = cr * (maj ? 0.19 : 0.12);
      ctx.fillStyle = maj ? P.brDk : P.watDeep;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * len, Math.sin(a) * len);
      ctx.lineTo(Math.cos(a + 1.57) * hw, Math.sin(a + 1.57) * hw);
      ctx.lineTo(Math.cos(a - 1.57) * hw, Math.sin(a - 1.57) * hw);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = maj ? P.brHi : P.watLt;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * (len - 2), Math.sin(a) * (len - 2));
      ctx.lineTo(Math.cos(a + 1.57) * (hw * 0.6), Math.sin(a + 1.57) * (hw * 0.6));
      ctx.lineTo(0, 0);
      ctx.closePath(); ctx.fill();
    }
    el(ctx, P.brDk, 0, 0, 7.6, 7.6);
    el(ctx, P.wat, 0, 0, 5.4, 5.4);
    el(ctx, `rgba(168,240,247,${(0.75 + 0.25 * p).toFixed(2)})`, -1.2, -1.2, 2.8, 2.8);
    el(ctx, "#fffbe6", -1.4, -1.4, 1.3, 1.3);
    ctx.restore();

    drawGlow(ctx, cx, cy, rPx * 0.54, P.sunRgb, 0.14 + 0.05 * p);
    drawGlow(ctx, cx, cy, rPx * 0.30, "66,198,217", 0.13 + 0.05 * p);
    ctx.restore();
  }

  /* === 4. GARDIENS SOUVERAINS, OBÉLISQUES, COLONNES, BRASEROS, BANNIÈRES & DÉCORS === */
  function drawSovereignGuard(ctx, sx, sy, r, c, t, side) {
    const p = osc(t, 2.4, c * 0.7 + r * 0.5);
    const cx = sx + 16, dir = side === "R" ? -1 : 1;
    drawShadow(ctx, cx, sy + 28, 13.5, 5.5, 0.32);

    // Socle à degrés calcaire ivoire & plaque de bronze
    fr(ctx, P.ivorySh, sx + 3, sy + 23, 26, 6);
    fr(ctx, P.ivoryDk, sx + 4, sy + 21, 24, 4);
    fr(ctx, P.brLt, sx + 5, sy + 20, 22, 2);
    fr(ctx, P.ivorySh, sx + 6, sy + 16, 20, 4);
    fr(ctx, P.ivoryHi, sx + 7, sy + 16, 18, 2);

    ctx.save();
    ctx.translate(cx, 0);
    ctx.scale(dir, 1);

    // Manteau / drapé royal derrière l'armure
    fr(ctx, "#6d1d29", -9, sy - 6, 16, 23);
    fr(ctx, "#8c2836", -7, sy - 5, 11, 20);
    // Jambes / grèves en marbre ivoire sculpté
    fr(ctx, P.ivorySh, -6, sy + 6, 5, 11);
    fr(ctx, P.ivoryHi, -5, sy + 6, 3, 10);
    fr(ctx, P.ivorySh, 1, sy + 6, 5, 11);
    fr(ctx, P.ivoryHi, 2, sy + 6, 3, 10);
    // Cuirasse & épaulières royales ivoire/or
    fr(ctx, P.ivorySh, -8, sy - 7, 16, 14);
    fr(ctx, P.ivory, -7, sy - 6, 14, 12);
    fr(ctx, P.ivoryHi, -7, sy - 6, 6, 11);
    fr(ctx, P.brLt, -8, sy - 7, 16, 3);
    fr(ctx, P.br, -5, sy + 4, 10, 2);
    // Cœur turquoise sacré sur la cuirasse
    el(ctx, P.brDk, 0, sy - 1, 3.3, 3.3);
    el(ctx, `rgba(66,198,217,${(0.75 + 0.25 * p).toFixed(2)})`, 0, sy - 1, 2.1, 2.1);
    el(ctx, "#e8fdff", -0.6, sy - 1.6, 0.9, 0.9);
    // Bouclier gravé côté extérieur
    fr(ctx, P.brDk, -11, sy - 4, 6, 14);
    fr(ctx, P.ivoryHi, -10, sy - 3, 4, 11);
    fr(ctx, P.brLt, -9, sy - 1, 2, 7);
    // Heaume à cimier doré & visière turquoise
    fr(ctx, P.ivorySh, -5, sy - 17, 10, 10);
    fr(ctx, P.ivoryHi, -4, sy - 16, 5, 8);
    fr(ctx, P.brLt, -6, sy - 18, 12, 2);
    fr(ctx, P.brHi, -1, sy - 23, 2, 6);
    fr(ctx, P.brLt, -3, sy - 22, 6, 2);
    fr(ctx, P.watDeep, -3, sy - 13, 6, 2);
    fr(ctx, `rgba(168,240,247,${(0.65 + 0.35 * p).toFixed(2)})`, -2, sy - 13, 4, 1);
    // Hallebarde cérémonielle en bronze & pointe solaire
    fr(ctx, P.brDk, 8, sy - 20, 2, 38);
    fr(ctx, P.brLt, 8, sy - 20, 1, 36);
    ctx.fillStyle = P.ivoryHi;
    ctx.beginPath(); ctx.moveTo(9, sy - 26); ctx.lineTo(13, sy - 17); ctx.lineTo(9, sy - 14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.brHi;
    ctx.beginPath(); ctx.moveTo(9, sy - 26); ctx.lineTo(6, sy - 18); ctx.lineTo(9, sy - 16); ctx.closePath(); ctx.fill();

    ctx.restore();
    drawGlow(ctx, cx, sy - 2, 20 + p * 4, "66,198,217", 0.16 + 0.06 * p);
    drawGlow(ctx, cx + dir * 9, sy - 19, 14 + p * 3, P.sunRgb, 0.16 + 0.06 * p);
  }

  function drawSovereignObelisk(ctx, sx, sy, r, c, t) {
    const p = osc(t, 2.6, c * 0.7 + r * 0.5);
    const fl = Math.sin((t || 0) * 2.8 + c + r) * 1.6;
    drawShadow(ctx, sx + 16, sy + 28, 12, 5.0, 0.30);
    fr(ctx, P.ivorySh, sx + 5, sy + 23, 22, 6);
    fr(ctx, P.ivoryDk, sx + 6, sy + 22, 20, 4);
    fr(ctx, P.brLt, sx + 7, sy + 21, 18, 2);
    fr(ctx, P.ivorySh, sx + 8, sy + 17, 16, 4);
    fr(ctx, P.ivoryHi, sx + 9, sy + 17, 14, 2);
    ctx.fillStyle = P.ivorySh;
    ctx.beginPath(); ctx.moveTo(sx + 10, sy + 18); ctx.lineTo(sx + 12, sy - 8); ctx.lineTo(sx + 20, sy - 8); ctx.lineTo(sx + 22, sy + 18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.ivory;
    ctx.beginPath(); ctx.moveTo(sx + 11, sy + 17); ctx.lineTo(sx + 12.8, sy - 7); ctx.lineTo(sx + 19.2, sy - 7); ctx.lineTo(sx + 21, sy + 17); ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.ivoryHi;
    ctx.beginPath(); ctx.moveTo(sx + 11, sy + 17); ctx.lineTo(sx + 12.8, sy - 7); ctx.lineTo(sx + 16, sy - 7); ctx.lineTo(sx + 16, sy + 17); ctx.closePath(); ctx.fill();
    fr(ctx, P.br, sx + 15, sy - 4, 2, 18);
    fr(ctx, P.brHi, sx + 15, sy + 2, 2, 3);
    fr(ctx, P.brHi, sx + 15, sy + 9, 2, 3);
    fr(ctx, P.brLt, sx + 11, sy - 8, 10, 2);
    const cy = sy - 16 + fl;
    ctx.fillStyle = P.watDeep;
    ctx.beginPath(); ctx.moveTo(sx + 16, cy - 8); ctx.lineTo(sx + 21, cy); ctx.lineTo(sx + 16, cy + 5); ctx.lineTo(sx + 11, cy); ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.watLt;
    ctx.beginPath(); ctx.moveTo(sx + 16, cy - 8); ctx.lineTo(sx + 11, cy); ctx.lineTo(sx + 16, cy + 5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#e8fdff";
    ctx.beginPath(); ctx.moveTo(sx + 16, cy - 7); ctx.lineTo(sx + 13.5, cy - 1); ctx.lineTo(sx + 16, cy + 1); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = P.brHi; ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.moveTo(sx + 16, cy - 8); ctx.lineTo(sx + 21, cy); ctx.lineTo(sx + 16, cy + 5); ctx.lineTo(sx + 11, cy); ctx.closePath(); ctx.stroke();
    drawGlow(ctx, sx + 16, cy, 22 + p * 5, "66,198,217", 0.22 + 0.08 * p);
    drawGlow(ctx, sx + 16, cy, 14 + p * 3, P.sunRgb, 0.20 + 0.08 * p);
  }

  function drawRoyalPillar(ctx, sx, sy, r, c) {
    drawShadow(ctx, sx + 16, sy + 28, 11.5, 4.8, 0.30);
    fr(ctx, P.ivorySh, sx + 5, sy + 23, 22, 6);
    fr(ctx, P.ivoryHi, sx + 6, sy + 22, 20, 2);
    fr(ctx, P.br, sx + 6, sy + 24, 20, 1);
    drawFlutedCol(ctx, sx + 6, sy - 14, 20, 38, ((r + c) & 1) === 1);
    fr(ctx, P.ivorySh, sx + 4, sy - 16, 24, 4);
    fr(ctx, P.ivoryHi, sx + 5, sy - 16, 22, 2);
    fr(ctx, P.brLt, sx + 6, sy - 12, 20, 2);
  }

  function drawRoyalBrokenCol(ctx, sx, sy, r, c) {
    drawShadow(ctx, sx + 16, sy + 28, 11, 4.5, 0.28);
    fr(ctx, P.ivorySh, sx + 5, sy + 23, 22, 6);
    fr(ctx, P.ivoryHi, sx + 6, sy + 22, 20, 2);
    fr(ctx, P.br, sx + 6, sy + 24, 20, 1);
    ctx.save();
    ctx.beginPath();
    const flip = (c & 1) === 1;
    ctx.moveTo(sx + 6, sy + 24);
    ctx.lineTo(sx + 6, flip ? sy + 11 : sy + 4);
    ctx.lineTo(sx + 13, sy + 8);
    ctx.lineTo(sx + 19, flip ? sy + 3 : sy + 10);
    ctx.lineTo(sx + 26, flip ? sy + 7 : sy + 5);
    ctx.lineTo(sx + 26, sy + 24);
    ctx.closePath(); ctx.clip();
    drawFlutedCol(ctx, sx + 6, sy - 12, 20, 36, (r & 1) === 1);
    ctx.restore();
    // Fracture claire + petits éclats de marbre au pied
    ctx.fillStyle = P.ivoryHi;
    ctx.beginPath();
    ctx.moveTo(sx + 6, flip ? sy + 11 : sy + 4);
    ctx.lineTo(sx + 13, sy + 8);
    ctx.lineTo(sx + 19, flip ? sy + 3 : sy + 10);
    ctx.lineTo(sx + 26, flip ? sy + 7 : sy + 5);
    ctx.lineTo(sx + 25, flip ? sy + 10 : sy + 8);
    ctx.lineTo(sx + 13, sy + 11);
    ctx.closePath(); ctx.fill();
    fr(ctx, P.ivoryDk, sx + (flip ? 23 : 4), sy + 26, 4, 3);
    fr(ctx, P.ivoryHi, sx + (flip ? 24 : 5), sy + 26, 2, 1);
  }

  function drawRoyalBrazier(ctx, sx, sy, r, c, t) {
    const f = (Math.floor((t || 0) * 7) + r * 3 + c) & 7;
    const p = osc(t, 4.8, r * 0.9 + c * 0.7);
    drawShadow(ctx, sx + 16, sy + 27, 10, 4.2, 0.28);
    if (!sprClean(ctx, K_BRZ[f], sx + 4, sy - 6, 24, 34)) {
      fr(ctx, P.ivorySh, sx + 9, sy + 16, 14, 10);
      fr(ctx, P.brLt, sx + 7, sy + 12, 18, 5);
      el(ctx, "#ffaa3b", sx + 16, sy + 6, 6, 7);
    }
    drawGlow(ctx, sx + 16, sy + 9, 28 + p * 5, "255,192,88", 0.20 + 0.07 * p);
  }

  function drawRoyalBanner(ctx, sx, sy, c, t, it) {
    const sw = Math.round(Math.sin((t || 0) * 2.2 + c * 0.9) * 1.0);
    const kind = (it && it.color === "emerald") ? "emerald" : "crimson";
    drawShadow(ctx, sx + 16, sy + 28, 7.5, 2.8, 0.26);
    fr(ctx, P.ivorySh, sx + 12, sy + 25, 8, 4);
    fr(ctx, P.brDk, sx + 15, sy - 11, 2, 37);
    fr(ctx, P.brLt, sx + 13, sy - 12, 6, 2);
    el(ctx, P.brHi, sx + 16, sy - 12, 2.2, 2.2);
    drawCleanBannerSprite(ctx, kind, sx + 7 + sw, sy - 9, 18, 30);
  }

  function drawRoyalFence(ctx, sx, sy, r, c, idx, s) {
    const fs = idx && idx.fenceSet;
    const wF = Boolean(fs && fs[(c - 1) + "," + r]);
    const eF = Boolean(fs && fs[(c + 1) + "," + r]);
    const spouts = s && s.landmarks && s.landmarks.moatSpouts;
    const hasSpoutS = Boolean(spouts && spouts.some(sp => sp.x === c && sp.y === r + 1));
    const x0 = wF ? sx : sx + 3, x1 = eF ? sx + T : sx + T - 3, fw = x1 - x0;
    drawShadow(ctx, sx + 16, sy + 26, fw * 0.5, 3.2, 0.22);
    fr(ctx, P.ivorySh, x0, sy + 11, fw, 15);
    fr(ctx, P.ivoryDk, x0, sy + 12, fw, 12);
    fr(ctx, P.ivoryHi, x0, sy + 10, fw, 3);
    fr(ctx, P.brLt, x0, sy + 11, fw, 1);
    fr(ctx, P.br, x0, sy + 23, fw, 1);
    if (hasSpoutS) {
      fr(ctx, P.brDk, sx + 9, sy + 13, 14, 14);
      fr(ctx, P.brLt, sx + 10, sy + 14, 12, 2);
      fr(ctx, P.watDeep, sx + 12, sy + 19, 8, 8);
      el(ctx, P.watLt, sx + 16, sy + 24, 2.8, 2.4);
    } else {
      for (let bx = x0 + 5; bx < x1 - 4; bx += 7) {
        fr(ctx, "rgba(82,66,48,0.52)", bx, sy + 14, 3, 8);
        fr(ctx, P.ivoryHi, bx - 2, sy + 15, 2, 6);
      }
    }
    if (!wF) {
      fr(ctx, P.ivorySh, sx + 1, sy + 7, 6, 20);
      fr(ctx, P.ivoryHi, sx + 2, sy + 8, 4, 17);
      fr(ctx, P.brHi, sx + 2, sy + 6, 4, 2);
    }
    if (!eF) {
      fr(ctx, P.ivorySh, sx + T - 7, sy + 7, 6, 20);
      fr(ctx, P.ivoryHi, sx + T - 6, sy + 8, 4, 17);
      fr(ctx, P.brHi, sx + T - 6, sy + 6, 4, 2);
    }
  }

  function drawRoyalLantern(ctx, sx, sy, r, c, t) {
    const p = osc(t, 3.1, c * 0.8 + r * 0.6);
    drawShadow(ctx, sx + 16, sy + 28, 7.5, 3.0, 0.28);
    fr(ctx, P.ivorySh, sx + 11, sy + 24, 10, 5);
    fr(ctx, P.ivoryHi, sx + 12, sy + 23, 8, 2);
    fr(ctx, P.brDk, sx + 15, sy - 6, 2, 30);
    fr(ctx, P.brLt, sx + 13, sy - 7, 6, 2);
    // Cage dorée & fanal lumineux turquoise/or
    fr(ctx, P.brDk, sx + 12, sy - 4, 8, 10);
    fr(ctx, `rgba(255,232,148,${(0.76 + 0.22 * p).toFixed(2)})`, sx + 13, sy - 3, 6, 8);
    fr(ctx, "#fffbe8", sx + 14, sy - 2, 4, 5);
    fr(ctx, P.brLt, sx + 11, sy - 5, 10, 2);
    fr(ctx, P.brHi, sx + 14, sy - 8, 4, 2);
    drawGlow(ctx, sx + 16, sy + 1, 28 + p * 5, "255,214,116", 0.22 + 0.08 * p);
  }

  function drawRoyalAutomaton(ctx, sx, sy, r, c, t) {
    const p = osc(t, 2.2, c * 0.6 + r * 0.4);
    const cx = sx + 16;
    drawShadow(ctx, cx, sy + 28, 12.5, 5.0, 0.32);
    // Socle à degrés calcaire ivoire & bande bronze
    fr(ctx, P.ivorySh, sx + 4, sy + 23, 24, 6);
    fr(ctx, P.ivoryDk, sx + 5, sy + 21, 22, 4);
    fr(ctx, P.brLt, sx + 6, sy + 20, 20, 2);
    // Tunique / tabard royal émeraude-sombre sous l'armure bronze & ivoire
    fr(ctx, "#184f48", sx + 10, sy + 6, 12, 15);
    fr(ctx, "#236d60", sx + 11, sy + 7, 10, 13);
    fr(ctx, P.brLt, sx + 15, sy + 7, 2, 13);
    // Cuirasse sculptée ivoire/bronze & épaulières solaires
    fr(ctx, P.brDk, sx + 8, sy - 6, 16, 13);
    fr(ctx, P.ivory, sx + 9, sy - 5, 14, 11);
    fr(ctx, P.ivoryHi, sx + 9, sy - 5, 6, 10);
    fr(ctx, P.brLt, sx + 8, sy - 7, 16, 3);
    el(ctx, P.brDk, sx + 7, sy - 2, 3.6, 3.6);
    el(ctx, P.brLt, sx + 6.5, sy - 2.5, 2.2, 2.2);
    el(ctx, P.brDk, sx + 25, sy - 2, 3.6, 3.6);
    el(ctx, P.brLt, sx + 24.5, sy - 2.5, 2.2, 2.2);
    // Cœur d'astrolabe turquoise gravé
    el(ctx, P.brDk, cx, sy + 1, 3.4, 3.4);
    el(ctx, `rgba(66,198,217,${(0.75 + 0.25 * p).toFixed(2)})`, cx, sy + 1, 2.2, 2.2);
    el(ctx, "#e8fdff", cx - 0.6, sy + 0.4, 0.9, 0.9);
    // Heaume antique à cimier doré & visière lumineuse
    fr(ctx, P.brDk, sx + 11, sy - 16, 10, 9);
    fr(ctx, P.ivoryHi, sx + 12, sy - 15, 5, 7);
    fr(ctx, P.brLt, sx + 10, sy - 17, 12, 2);
    fr(ctx, P.brHi, sx + 15, sy - 22, 2, 5);
    fr(ctx, P.watDeep, sx + 13, sy - 12, 6, 2);
    fr(ctx, `rgba(168,240,247,${(0.68 + 0.32 * p).toFixed(2)})`, sx + 14, sy - 12, 4, 1);
    // Lance / sceptre solaire vertical côté extérieur
    const lx = c < 18 ? sx + 5 : sx + 25;
    fr(ctx, P.brDk, lx, sy - 18, 2, 39);
    fr(ctx, P.brLt, lx, sy - 18, 1, 36);
    el(ctx, P.brHi, lx + 1, sy - 19, 2.2, 2.8);
    drawGlow(ctx, cx, sy + 1, 18 + p * 4, "66,198,217", 0.14 + 0.05 * p);
  }

  function drawCypressPlanter(ctx, sx, sy) {
    drawShadow(ctx, sx + 16, sy + 27, 13, 5.2, 0.30);
    // Jardinière carrée sculptée en calcaire ivoire & bande laiton
    fr(ctx, P.ivorySh, sx + 4, sy + 17, 24, 12);
    fr(ctx, P.ivoryDk, sx + 5, sy + 18, 22, 9);
    fr(ctx, P.ivoryHi, sx + 3, sy + 15, 26, 3);
    fr(ctx, P.brLt, sx + 4, sy + 18, 24, 1);
    fr(ctx, P.br, sx + 4, sy + 26, 24, 1);
    fr(ctx, "#3d3326", sx + 6, sy + 16, 20, 2);
    // Cyprès royal taillé vert émeraude profond (sobre et solennel)
    fr(ctx, "#523b26", sx + 14, sy + 11, 4, 7);
    el(ctx, "#104538", sx + 16, sy + 2, 10.5, 13.5);
    el(ctx, "#1b6951", sx + 15, sy - 2, 8.8, 12.2);
    el(ctx, "#298c6b", sx + 14, sy - 6, 6.2, 8.6);
    el(ctx, "#46b88d", sx + 13.5, sy - 9, 3.6, 5.0);
    el(ctx, "#175a46", sx + 16, sy - 12, 4.0, 5.8);
    el(ctx, "#3ba47e", sx + 15, sy - 13, 2.2, 3.4);
  }

  function drawRoyalSign(ctx, sx, sy) {
    drawShadow(ctx, sx + 16, sy + 27, 9, 3.5, 0.26);
    fr(ctx, P.ivorySh, sx + 12, sy + 22, 8, 6);
    fr(ctx, P.ivoryDk, sx + 14, sy + 11, 4, 12);
    fr(ctx, P.ivorySh, sx + 5, sy + 2, 22, 14);
    fr(ctx, P.brLt, sx + 6, sy + 3, 20, 12);
    fr(ctx, P.ivoryHi, sx + 7, sy + 4, 18, 10);
    fr(ctx, P.brDk, sx + 9, sy + 6, 14, 1);
    fr(ctx, P.brDk, sx + 9, sy + 9, 12, 1);
    fr(ctx, P.brDk, sx + 9, sy + 12, 10, 1);
  }

  function drawRoyalProp(ctx, sx, sy, r, c, t, it) {
    const kind = (it && it.kind) || "";
    const p = osc(t, 2.6, c * 0.7 + r * 0.5);
    if (kind === "bench") {
      drawShadow(ctx, sx + 16, sy + 24, 14, 4.2, 0.24);
      fr(ctx, P.ivorySh, sx + 4, sy + 18, 5, 7);
      fr(ctx, P.ivorySh, sx + 23, sy + 18, 5, 7);
      fr(ctx, P.brLt, sx + 5, sy + 19, 3, 2);
      fr(ctx, P.brLt, sx + 24, sy + 19, 3, 2);
      fr(ctx, P.ivorySh, sx + 2, sy + 13, 28, 6);
      fr(ctx, P.ivoryHi, sx + 2, sy + 12, 28, 4);
      fr(ctx, P.brLt, sx + 3, sy + 16, 26, 1);
      return;
    }
    if (kind === "tablet_stack") {
      drawShadow(ctx, sx + 16, sy + 26, 10, 3.8, 0.24);
      fr(ctx, P.ivorySh, sx + 10, sy + 20, 12, 7);
      fr(ctx, P.ivoryDk, sx + 13, sy + 13, 6, 8);
      fr(ctx, P.brDk, sx + 6, sy + 5, 20, 11);
      fr(ctx, P.brLt, sx + 7, sy + 6, 18, 9);
      fr(ctx, P.ivoryHi, sx + 8, sy + 7, 7, 7);
      fr(ctx, P.ivoryHi, sx + 17, sy + 7, 7, 7);
      fr(ctx, "#8c2836", sx + 15, sy + 6, 2, 9);
      fr(ctx, P.br, sx + 9, sy + 9, 5, 1);
      fr(ctx, P.br, sx + 9, sy + 11, 5, 1);
      fr(ctx, P.br, sx + 18, sy + 9, 5, 1);
      fr(ctx, P.br, sx + 18, sy + 11, 5, 1);
      return;
    }
    if (kind === "gear_heap") {
      drawShadow(ctx, sx + 16, sy + 26, 10, 3.8, 0.26);
      // Astrolabe / sphère armillaire en bronze sur socle d'ivoire
      fr(ctx, P.ivorySh, sx + 8, sy + 20, 16, 7);
      fr(ctx, P.ivoryHi, sx + 9, sy + 19, 14, 2);
      fr(ctx, P.brDk, sx + 15, sy + 13, 2, 7);
      ctx.strokeStyle = P.brDk; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(sx + 16, sy + 8, 8, 0, 6.2832); ctx.stroke();
      ctx.strokeStyle = P.brLt; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(sx + 16, sy + 8, 8, 0, 6.2832); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(sx + 16, sy + 8, 8, 3.2, 0.45, 0, 6.2832); ctx.stroke();
      el(ctx, P.brHi, sx + 16, sy + 8, 2.5, 2.5);
      drawGlow(ctx, sx + 16, sy + 8, 16 + p * 3, P.sunRgb, 0.14 + 0.05 * p);
      return;
    }
    if (kind === "monolith") {
      drawShadow(ctx, sx + 16, sy + 27, 10, 4.0, 0.28);
      fr(ctx, P.ivorySh, sx + 8, sy + 22, 16, 6);
      fr(ctx, P.ivoryHi, sx + 9, sy + 21, 14, 2);
      ctx.fillStyle = P.ivorySh;
      ctx.beginPath(); ctx.moveTo(sx + 10, sy + 22); ctx.lineTo(sx + 12, sy - 4); ctx.lineTo(sx + 16, sy - 9); ctx.lineTo(sx + 20, sy - 4); ctx.lineTo(sx + 22, sy + 22); ctx.closePath(); ctx.fill();
      ctx.fillStyle = P.ivoryHi;
      ctx.beginPath(); ctx.moveTo(sx + 11, sy + 21); ctx.lineTo(sx + 13, sy - 3); ctx.lineTo(sx + 16, sy - 7); ctx.lineTo(sx + 16, sy + 21); ctx.closePath(); ctx.fill();
      fr(ctx, P.watDeep, sx + 15, sy - 1, 2, 16);
      fr(ctx, `rgba(168,240,247,${(0.65 + 0.30 * p).toFixed(2)})`, sx + 15, sy + 1, 2, 12);
      drawGlow(ctx, sx + 16, sy + 5, 18 + p * 4, "66,198,217", 0.18 + 0.06 * p);
    }
  }

  function drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th) {
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    if (!lm) return false;
    if (lm.sovereignSeal && isPathTile(tile)) drawSovereignSealInTile(ctx, sx, sy, r, c, t, lm.sovereignSeal);
    if (lm.sovereignGuards) {
      for (let i = 0; i < lm.sovereignGuards.length; i++) {
        const gd = lm.sovereignGuards[i];
        if (gd && gd.x === c && gd.y === r) { drawSovereignGuard(ctx, sx, sy, r, c, t, gd.side); return true; }
      }
    }
    if (lm.sovereignObelisks) {
      for (let i = 0; i < lm.sovereignObelisks.length; i++) {
        const ob = lm.sovereignObelisks[i];
        if (ob && ob.x === c && ob.y === r) { drawSovereignObelisk(ctx, sx, sy, r, c, t); return true; }
      }
    }
    const idx = getLmIndex(s), list = idx && idx.byKey[c + "," + r];
    if (list && list.length) {
      for (let i = 0; i < list.length; i++) {
        const ent = list[i];
        if (ent.type === "pillars") drawRoyalPillar(ctx, sx, sy, r, c);
        else if (ent.type === "brokenColumns") drawRoyalBrokenCol(ctx, sx, sy, r, c);
        else if (ent.type === "braziers") drawRoyalBrazier(ctx, sx, sy, r, c, t);
        else if (ent.type === "banners") drawRoyalBanner(ctx, sx, sy, c, t, ent.item);
        else if (ent.type === "fences") drawRoyalFence(ctx, sx, sy, r, c, idx, s);
        else if (ent.type === "lanterns") drawRoyalLantern(ctx, sx, sy, r, c, t);
        else if (ent.type === "statues") drawRoyalAutomaton(ctx, sx, sy, r, c, t);
        else if (ent.type === "signs") drawRoyalSign(ctx, sx, sy);
        else if (ent.type === "props") drawRoyalProp(ctx, sx, sy, r, c, t, ent.item);
      }
      return true;
    }
    if (Array.isArray(lm.trees)) {
      for (let i = 0; i < lm.trees.length; i++) {
        const tr = lm.trees[i];
        if (tr && tr.x === c && tr.y === r) { drawCypressPlanter(ctx, sx, sy); return true; }
      }
    }
    void th;
    // Sols propres de sanctuaire royal : évite les cailloux parasites aléatoires sur T_FLOOR
    return tile === T_FLOOR;
  }

  /* === 5. COUPOLES 3D ROYALES, TOURS SOUVERAINES & CHAPELLES-RELIQUAIRES === */
  function drawImperialDome(o, cx, baseY, rx, ry, palette, jewelCol) {
    fr(o, P.ivorySh, cx - rx - 1, baseY - 2, (rx + 1) * 2, 8);
    fr(o, P.ivoryHi, cx - rx, baseY - 2, rx * 2, 3);
    fr(o, P.brLt, cx - rx, baseY + 1, rx * 2, 2);

    o.save();
    o.beginPath();
    o.ellipse(cx, baseY, rx, ry, 0, Math.PI, 0, false);
    o.closePath();
    o.clip();
    const g = o.createRadialGradient(cx - rx * 0.36, baseY - ry * 0.56, 2, cx, baseY - ry * 0.15, rx * 1.15);
    g.addColorStop(0, palette[0]);
    g.addColorStop(0.30, palette[1]);
    g.addColorStop(0.70, palette[2]);
    g.addColorStop(1, palette[3]);
    o.fillStyle = g;
    o.fillRect(cx - rx - 2, baseY - ry - 2, rx * 2 + 4, ry + 4);
    o.strokeStyle = "rgba(232,196,112,0.74)";
    o.lineWidth = 1.4;
    [-0.62, -0.26, 0.26, 0.62].forEach(f => {
      o.beginPath();
      o.ellipse(cx, baseY, Math.abs(rx * f), ry, 0, Math.PI, 0, false);
      o.stroke();
    });
    o.beginPath(); o.moveTo(cx, baseY - ry); o.lineTo(cx, baseY); o.stroke();
    o.fillStyle = "rgba(235,255,250,0.28)";
    o.beginPath(); o.ellipse(cx - rx * 0.34, baseY - ry * 0.52, rx * 0.16, ry * 0.22, -0.4, 0, 6.2832); o.fill();
    o.restore();

    o.strokeStyle = P.brDk; o.lineWidth = 1.8;
    o.beginPath(); o.ellipse(cx, baseY, rx, ry, 0, Math.PI, 0, false); o.stroke();
    fr(o, P.brLt, cx - rx - 1, baseY - 2, (rx + 1) * 2, 2);
    fr(o, P.brHi, cx - rx + 2, baseY - 2, Math.round(rx * 1.1), 1);

    const tipY = baseY - ry;
    fr(o, P.brDk, cx - 4, tipY - 3, 8, 5);
    fr(o, P.brLt, cx - 3, tipY - 4, 6, 3);
    fr(o, P.brDk, cx - 1, tipY - 12, 2, 10);
    el(o, P.brDk, cx, tipY - 10, 4.2, 4.2);
    el(o, jewelCol, cx, tipY - 10, 2.8, 2.8);
    el(o, "#fffbe6", cx - 0.8, tipY - 10.8, 1.1, 1.1);
  }

  const DOME_TEAL = ["#86eedc", "#2ca69b", "#156a72", "#0b3a44"];
  const DOME_SAPPHIRE = ["#8ecbf5", "#2b7eb8", "#164e78", "#0b2c46"];
  const DOME_CRIMSON = ["#f2b38a", "#b84448", "#742228", "#421116"];

  const _towerCache = Object.create(null);
  function getSovereignTowerCanvas(b, side) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const rdy = (ready("r7.w_wall_f0") && ready("r7.w_wall_b0") && ready("r7.w_tower_full") &&
      ready("r7.w_pil_pair") && ready("r7.cdoor_w_c") && ready("r7.sol_pav_stone") &&
      ready("r7.sol_win_1") && ready("r7.w_bwin_0") && ready("r7.crest_w_0")) ? 1 : 0;
    const sig = `st_v82i_${side}_${b.x0},${b.y0},${b.x1},${b.y1},${rdy}`;
    if (_towerCache[side] && _towerCache[side].sig === sig) return _towerCache[side].canvas;
    if (!rdy) return null;

    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5), isWest = side === "west";

    for (let ty = 38; ty < h; ty += 32) {
      for (let tx = 0; tx < w; tx += 32) {
        const ki = ((tx / 32 | 0) + (ty / 32 | 0)) % 3;
        spr(o, ty < 70 ? "r7.w_wall_b" + ki : "r7.w_wall_f" + ki, tx, ty, 32, 32);
      }
    }
    fr(o, "rgba(255,244,218,0.16)", 0, 38, w, h - 38);
    fr(o, P.ivorySh, 0, 38, 2, h - 38);
    fr(o, P.ivorySh, w - 2, 38, 2, h - 38);

    sprClean(o, "r7.sol_pav_stone", 8, 22, w - 16, 52);
    fr(o, "rgba(255,244,218,0.14)", 8, 22, w - 16, 52);
    [0, w - 26].forEach(ex => {
      fr(o, P.ivorySh, ex, 42, 26, 25);
      fr(o, P.ivoryDk, ex + 1, 43, 24, 22);
      fr(o, P.ivoryHi, ex, 42, 26, 3);
      fr(o, P.brLt, ex, 45, 26, 1);
      for (let m = 2; m < 22; m += 8) {
        fr(o, P.ivorySh, ex + m, 36, 6, 7);
        fr(o, P.ivoryHi, ex + m + 1, 37, 4, 4);
      }
    });

    sprClean(o, "r7.w_tower_full", cx - 24, 26, 48, 66);
    fr(o, "rgba(255,246,222,0.14)", cx - 24, 26, 48, 66);
    drawImperialDome(o, cx, 40, 26, 25, DOME_TEAL, isWest ? P.emLt : P.brHi);
    fr(o, P.ivorySh, cx - 8, 49, 16, 22);
    sprClean(o, "r7.sol_win_1", cx - 7, 48, 14, 24);

    fr(o, P.ivorySh, 0, 64, w, 4);
    fr(o, P.ivoryHi, 0, 64, w, 2);
    fr(o, P.brLt, 0, 66, w, 1);
    const fTop = 67;
    drawFlutedCol(o, 2, fTop, 14, h - fTop - 3, false);
    drawFlutedCol(o, 30, fTop, 14, h - fTop - 3, true);
    drawFlutedCol(o, w - 44, fTop, 14, h - fTop - 3, false);
    drawFlutedCol(o, w - 16, fTop, 14, h - fTop - 3, true);

    [15, w - 29].forEach((wx, i) => {
      fr(o, P.ivorySh, wx, 86, 14, 18);
      fr(o, P.ivoryHi, wx + 1, 86, 12, 2);
      sprClean(o, i === 0 ? "r7.w_bwin_0" : "r7.w_bwin_1", wx, 87, 14, 16);
    });

    fr(o, P.ivorySh, cx - 26, h - 35, 52, 35);
    fr(o, P.ivoryHi, cx - 26, h - 35, 52, 2);
    fr(o, P.brLt, cx - 25, h - 34, 50, 1);
    sprClean(o, "r7.cdoor_w_c", cx - 24, h - 32, 48, 32);
    fr(o, P.ivorySh, cx - 10, h - 52, 20, 18);
    fr(o, P.brLt, cx - 9, h - 51, 18, 16);
    sprClean(o, "r7.crest_w_0", cx - 8, h - 50, 16, 16);

    fr(o, P.brLt, 0, h - 3, w, 1);
    fr(o, P.ivorySh, 0, h - 2, w, 2);
    _towerCache[side] = { sig, canvas: cv };
    return cv;
  }

  const _relCache = Object.create(null);
  function getReliquaryCanvas(b, side) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const rdy = (ready("r7.w_wall_f0") && ready("r7.w_wall_b0") && ready("r7.w_pil_pair") &&
      ready("r7.sol_bal_t") && ready("r7.sol_ivory_arch") && ready("r7.crest_w_1")) ? 1 : 0;
    const sig = `rel_v82i_${side}_${b.x0},${b.y0},${b.x1},${b.y1},${rdy}`;
    if (_relCache[side] && _relCache[side].sig === sig) return _relCache[side].canvas;
    if (!rdy) return null;

    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5), isWest = side === "west";

    // Maçonnerie basse calcaire ivoire pleine & propre
    for (let ty = 34; ty < h; ty += 32) {
      for (let tx = 0; tx < w; tx += 32) {
        const ki = ((tx / 32 | 0) + (ty / 32 | 0)) % 3;
        spr(o, ty < 60 ? "r7.w_wall_b" + ki : "r7.w_wall_f" + ki, tx, ty, 32, 32);
      }
    }
    fr(o, "rgba(255,246,220,0.18)", 0, 34, w, h - 34);
    fr(o, P.ivorySh, 0, 34, 2, h - 34);
    fr(o, P.ivorySh, w - 2, 34, 2, h - 34);

    // Terrasse balustrade + épaules sculptées + coupole royale 3D
    fr(o, P.ivorySh, 0, 34, w, 10);
    fr(o, P.ivoryHi, 0, 34, w, 2);
    fr(o, P.brLt, 0, 42, w, 1);
    for (let tx = 0; tx < w; tx += 32) sprClean(o, "r7.sol_bal_t", tx, 24, 32, 13);
    // Deux pinacles d'angle en bronze & ivoire
    [8, w - 16].forEach(px => {
      fr(o, P.ivorySh, px, 22, 8, 16);
      fr(o, P.ivoryHi, px + 1, 22, 4, 14);
      el(o, P.brDk, px + 4, 20, 4.2, 4.2);
      el(o, P.brHi, px + 3.5, 19.5, 2.2, 2.2);
    });
    drawImperialDome(o, cx, 36, 32, 26, isWest ? DOME_SAPPHIRE : DOME_CRIMSON, isWest ? P.watLt : P.brHi);

    // 4 colonnes cannelées propres (tranches w_pil_pair, zéro bande noire)
    drawFlutedCol(o, 2, 44, 14, h - 47, false);
    drawFlutedCol(o, 24, 44, 14, h - 47, true);
    drawFlutedCol(o, w - 38, 44, 14, h - 47, false);
    drawFlutedCol(o, w - 16, 44, 14, h - 47, true);

    // Niche-sanctuaire centrale illuminée abritant la relique sacrée
    fr(o, P.ivorySh, cx - 22, 47, 44, 46);
    fr(o, P.brLt, cx - 21, 48, 42, 2);
    // Fond d'abside voûté et lumineux (plus jamais de carré noir vide)
    o.save();
    o.beginPath();
    o.moveTo(cx - 17, 92); o.lineTo(cx - 17, 68);
    o.arc(cx, 68, 17, Math.PI, 0, false);
    o.lineTo(cx + 17, 92); o.closePath();
    o.clip();
    const ng = o.createRadialGradient(cx, 72, 2, cx, 74, 24);
    if (isWest) {
      ng.addColorStop(0, "#b8f7ff"); ng.addColorStop(0.45, "#2b94b4"); ng.addColorStop(1, "#0f2e42");
    } else {
      ng.addColorStop(0, "#fff2bd"); ng.addColorStop(0.45, "#c47d2a"); ng.addColorStop(1, "#441f14");
    }
    o.fillStyle = ng; o.fillRect(cx - 18, 50, 36, 44);
    // Autel doré & relique (calice / orbe rayonnant)
    fr(o, P.ivorySh, cx - 12, 81, 24, 11);
    fr(o, P.ivoryHi, cx - 11, 80, 22, 3);
    fr(o, P.brLt, cx - 12, 83, 24, 1);
    fr(o, P.brDk, cx - 2, 74, 4, 7);
    fr(o, P.brHi, cx - 5, 79, 10, 2);
    el(o, P.brDk, cx, 69, 6.2, 6.2);
    el(o, isWest ? P.watLt : P.brHi, cx, 69, 4.4, 4.4);
    el(o, "#ffffff", cx - 1.4, 67.6, 1.8, 1.8);
    o.restore();

    o.strokeStyle = P.brLt; o.lineWidth = 2.0;
    o.beginPath();
    o.moveTo(cx - 17, 92); o.lineTo(cx - 17, 68);
    o.arc(cx, 68, 17, Math.PI, 0, false);
    o.lineTo(cx + 17, 92);
    o.stroke();

    // Blason sculpté au fronton
    fr(o, P.ivorySh, cx - 10, 36, 20, 18);
    fr(o, P.brLt, cx - 9, 37, 18, 16);
    sprClean(o, isWest ? "r7.crest_w_1" : "r7.crest_w_2", cx - 8, 38, 16, 16);

    fr(o, P.brLt, 0, h - 3, w, 1);
    fr(o, P.ivorySh, 0, h - 2, w, 2);
    _relCache[side] = { sig, canvas: cv };
    return cv;
  }

  /* === 6. MONTANTS DU PORTAIL, PILIERS D'ARCHE & COURTINE NORD === */
  function findNavePier(s, r, c) {
    const ar = s && s.landmarks && s.landmarks.sovereignArches;
    if (!ar) return null;
    for (let i = 0; i < ar.length; i++) {
      if (ar[i].leftPier && inBox(ar[i].leftPier, c, r, 0)) return { side: "L", box: ar[i].leftPier };
      if (ar[i].rightPier && inBox(ar[i].rightPier, c, r, 0)) return { side: "R", box: ar[i].rightPier };
    }
    return null;
  }

  function findGateJamb(s, r, c) {
    const jb = s && s.landmarks && s.landmarks.sovereignGateJambs;
    if (!jb) return null;
    for (let i = 0; i < jb.length; i++) {
      if (inBox(jb[i], c, r, 0)) return jb[i];
    }
    return null;
  }

  function drawArchPierTile(ctx, sx, sy, r, c, pr, t) {
    const b = pr.box, isBot = r === b.y1, isTop = r === b.y0, isOut = pr.side === "L" ? c === b.x0 : c === b.x1;
    fr(ctx, P.ivoryDk, sx, sy, T, T);
    if (!spr(ctx, isBot ? "r7.w_wall_f1" : "r7.w_wall_b1", sx, sy, T, T)) fr(ctx, P.ivory, sx, sy, T, T);
    fr(ctx, "rgba(255,244,218,0.16)", sx, sy, T, T);
    const colX = isOut ? (pr.side === "L" ? sx + 3 : sx + 13) : (pr.side === "L" ? sx + 13 : sx + 3);
    drawFlutedCol(ctx, colX, isTop ? sy : sy - 2, 16, T + (isTop ? 2 : 2));
    if (isOut) fr(ctx, P.ivorySh, pr.side === "L" ? sx : sx + T - 3, sy, 3, T);
    else fr(ctx, P.br, pr.side === "L" ? sx + T - 3 : sx, sy, 3, T);
    if (isTop) {
      fr(ctx, P.brLt, sx, sy + T - 2, T, 1);
    } else if (isBot) {
      fr(ctx, P.ivorySh, sx, sy + T - 3, T, 3);
      if (!isOut) {
        const p = osc(t, 2.3, pr.side === "L" ? 0 : 1.5);
        fr(ctx, P.ivorySh, sx + 5, sy + 3, 22, 22);
        fr(ctx, P.brLt, sx + 6, sy + 4, 20, 20);
        sprClean(ctx, "r7.crest_w_2", sx + 8, sy + 6, 16, 16);
        drawGlow(ctx, sx + 16, sy + 14, 18 + p * 3, P.sunRgb, 0.20 + 0.06 * p);
      }
    }
    return true;
  }

  function drawGateJambTile(ctx, sx, sy, r, c, jb, t) {
    const isBot = r === jb.y1, isL = jb.side === "L";
    fr(ctx, P.ivorySh, sx, sy, T, T);
    if (!spr(ctx, isBot ? "r7.w_wall_f0" : "r7.w_wall_b0", sx, sy, T, T)) fr(ctx, P.ivory, sx, sy, T, T);
    fr(ctx, "rgba(255,246,222,0.16)", sx, sy, T, T);
    drawFlutedCol(ctx, isL ? sx + 6 : sx + 10, sy, 16, T);
    fr(ctx, P.brLt, isL ? sx + T - 4 : sx, sy, 4, T);
    fr(ctx, P.brHi, isL ? sx + T - 2 : sx + 1, sy, 1, T);
    if (isBot) {
      const p = osc(t, 2.0, isL ? 0 : 1.4);
      fr(ctx, P.ivorySh, sx + 5, sy + 2, 22, 22);
      fr(ctx, P.brLt, sx + 6, sy + 3, 20, 20);
      sprClean(ctx, "r7.crest_w_3", sx + 8, sy + 5, 16, 16);
      el(ctx, P.brDk, sx + 16, sy + 13, 5.2, 5.2);
      el(ctx, P.wat, sx + 16, sy + 13, 3.6, 3.6);
      el(ctx, "#e8fdff", sx + 15, sy + 12, 1.4, 1.4);
      fr(ctx, P.br, sx, sy + T - 5, T, 2);
      fr(ctx, P.ivorySh, sx, sy + T - 3, T, 3);
      drawGlow(ctx, sx + 16, sy + 13, 18 + p * 3, "66,198,217", 0.22 + 0.08 * p);
    }
    return true;
  }

  function drawNorthMoatGalleryTile(ctx, sx, sy, r, c) {
    // Élégante courtine-galerie royale en calcaire ivoire bordant les douves Nord (c=3..11 et c=25..33)
    const h = tileHash(r, c, 919);
    if (r <= 1) {
      fr(ctx, P.ivorySh, sx, sy, T, T);
      spr(ctx, "r7.w_wall_b" + (h % 3), sx, sy, T, T);
      fr(ctx, "rgba(44,34,26,0.26)", sx, sy, T, T);
      return true;
    }
    if (r === 2) {
      fr(ctx, P.ivorySh, sx, sy, T, T);
      spr(ctx, "r7.w_wall_b" + (h % 3), sx, sy, T, T);
      fr(ctx, "rgba(54,42,28,0.22)", sx, sy, T, T);
      // Balustrade calcaire basse et corniche bronze sobre
      sprClean(ctx, "r7.sol_bal_t", sx, sy + 6, T, 16);
      fr(ctx, P.ivoryDk, sx, sy + 20, T, 9);
      fr(ctx, P.ivoryHi, sx, sy + 20, T, 2);
      fr(ctx, P.br, sx, sy + T - 3, T, 2);
      fr(ctx, P.ivorySh, sx, sy + T - 1, T, 1);
      return true;
    }
    // r === 3 : façade arcade propre surplombant les douves turquoise
    fr(ctx, P.ivorySh, sx, sy, T, T);
    spr(ctx, "r7.w_wall_f" + (h % 3), sx, sy, T, T);
    fr(ctx, "rgba(250,240,214,0.16)", sx, sy, T, T);
    fr(ctx, P.brLt, sx, sy, T, 2);
    fr(ctx, P.ivorySh, sx, sy + T - 3, T, 3);
    if ((c % 2) === 0) {
      fr(ctx, P.ivorySh, sx + 8, sy + 7, 16, 18);
      sprClean(ctx, "r7.w_bwin_" + (c % 4), sx + 8, sy + 8, 16, 16);
    } else {
      fr(ctx, P.ivorySh, sx + 7, sy + 6, 18, 18);
      sprClean(ctx, "r7.crest_w_1", sx + 8, sy + 7, 16, 16);
    }
    return true;
  }

  function drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) {
    const lm = s && s.landmarks;
    if (!lm) return false;
    // CRITIQUE : ne jamais masquer l'ouverture Nord du Grand Portail (r=1, c=17..19)
    if (r === 0 && c >= 17 && c <= 19) return false;
    const towers = [
      { b: lm.westSovereignTower, side: "west", ban: "emerald" },
      { b: lm.eastSovereignTower, side: "east", ban: "crimson" }
    ];
    for (let i = 0; i < towers.length; i++) {
      const it = towers[i];
      if (it.b && inBox(it.b, c, r, 0)) {
        const b = it.b, cv = getSovereignTowerCanvas(b, it.side);
        if (cv) {
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(cv, (c - b.x0) * T, (r - b.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
        } else {
          spr(ctx, "r7.w_wall_f" + ((r + c) % 3), sx, sy, T, T);
          fr(ctx, "rgba(255,244,218,0.16)", sx, sy, T, T);
        }
        if (r === b.y1 - 1 && (it.side === "west" ? c === b.x0 : c === b.x1)) {
          const sw = Math.round(Math.sin((t || 0) * 2.2 + c * 0.8 + i) * 0.8);
          const bx = c === b.x0 ? sx + 1 + sw : sx + 17 + sw;
          drawCleanBannerSprite(ctx, it.ban, bx, sy + 2, 14, 26);
        }
        if (r === b.y0 && c === b.x0 + 1) {
          const p = osc(t, 3.8, i * 1.4);
          el(ctx, `rgba(255,232,148,${(0.42 + 0.28 * p).toFixed(2)})`, sx + 32, sy + 5, 5.5 + p * 1.5, 5.5 + p * 1.5);
          el(ctx, "#fffbe6", sx + 32, sy + 5, 2.2, 2.2);
        }
        return true;
      }
    }
    const rels = [
      { b: lm.westReliquary, side: "west" },
      { b: lm.eastReliquary, side: "east" }
    ];
    for (let i = 0; i < rels.length; i++) {
      const it = rels[i];
      if (it.b && inBox(it.b, c, r, 0)) {
        const b = it.b, cv = getReliquaryCanvas(b, it.side);
        if (cv) {
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(cv, (c - b.x0) * T, (r - b.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
        } else {
          spr(ctx, "r7.w_wall_f" + ((r + c) % 3), sx, sy, T, T);
          fr(ctx, "rgba(255,244,218,0.16)", sx, sy, T, T);
        }
        // Scintillement vivant de la relique sacrée dans la niche
        if (r === b.y0 + 2 && (c === b.x0 + 1 || c === b.x0 + 2)) {
          const p = osc(t, 3.0, i * 1.9), fx = c === b.x0 + 1 ? sx + 32 : sx;
          el(ctx, it.side === "west"
            ? `rgba(168,240,247,${(0.38 + 0.26 * p).toFixed(2)})`
            : `rgba(255,236,152,${(0.42 + 0.26 * p).toFixed(2)})`, fx, sy + 6, 6 + p * 1.4, 5.5 + p);
        }
        return true;
      }
    }
    const jb = findGateJamb(s, r, c);
    if (jb) return drawGateJambTile(ctx, sx, sy, r, c, jb, t);
    const pr = findNavePier(s, r, c);
    if (pr) return drawArchPierTile(ctx, sx, sy, r, c, pr, t);
    if (r >= 0 && r <= 3 && ((c >= 3 && c <= 11) || (c >= 25 && c <= 33))) {
      return drawNorthMoatGalleryTile(ctx, sx, sy, r, c);
    }
    void nW; void sW; void wW; void eW; void th;
    return false;
  }

  /* === 7. RELIEF : HALOS DORÉS DU PORTAIL DU BOSS === */
  function drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, ex) {
    if (tile === T_PASSAGE && ex && ex.psgInfo) {
      const t = (rc && rc.t) || 0, p = osc(t, 2.4, r * 0.5 + c * 0.6);
      if (ex.psgInfo.kind === "boss_gate") {
        drawGlow(ctx, sx + 16, sy + 16, 28 + p * 5, P.sunRgb, 0.28 + 0.08 * p);
        drawGlow(ctx, sx + 16, sy + 16, 17, "66,198,217", 0.16 + 0.05 * p);
      } else {
        drawGlow(ctx, sx + 16, sy + 16, 18, "66,198,217", 0.12 + 0.05 * p);
      }
    }
    void th;
    return false;
  }

  /* === 8. ARCHES SURPLOMBANTES : ARCHE D'HONNEUR & GRAND PORTAIL DU SOUVERAIN === */
  function drawCorbel(ctx, edgeX, y, dir) {
    ctx.save();
    ctx.fillStyle = P.ivorySh;
    ctx.beginPath(); ctx.moveTo(edgeX, y); ctx.lineTo(edgeX + dir * 22, y);
    ctx.quadraticCurveTo(edgeX + dir * 6, y + 6, edgeX, y + 22); ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.ivoryDk;
    ctx.beginPath(); ctx.moveTo(edgeX, y); ctx.lineTo(edgeX + dir * 16, y);
    ctx.quadraticCurveTo(edgeX + dir * 5, y + 4, edgeX, y + 16); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function drawSovereignArch(ctx, ar, camX, camY, t, viewW) {
    const isGate = ar.style === "sovereign_gate";
    const x0 = (isGate ? (ar.x0 + 1) * T - 6 : ar.x0 * T) - camX;
    const x1 = (isGate ? ar.x1 * T + 6 : (ar.x1 + 1) * T) - camX;
    const pw = x1 - x0;
    const ay = isGate ? (0 - camY + 2) : ((ar.y0 - 1) * T - camY + 14);
    const ah = isGate ? 32 : 32, cx = (x0 + x1) * 0.5;
    if (x1 < -40 || x0 > (viewW || 448) + 40) return;

    const shPad = isGate ? 12 : 64;
    const gSh = ctx.createLinearGradient(0, ay + ah, 0, ay + ah + 22);
    gSh.addColorStop(0, "rgba(48,38,24,0.34)");
    gSh.addColorStop(1, "rgba(48,38,24,0)");
    ctx.fillStyle = gSh;
    ctx.fillRect(Math.round(x0 + shPad), Math.round(ay + ah), Math.max(0, Math.round(pw - shPad * 2)), 22);

    drawCorbel(ctx, x0 + (isGate ? 8 : 64), ay + ah - 1, 1);
    drawCorbel(ctx, x1 - (isGate ? 8 : 64), ay + ah - 1, -1);

    let drewAny = false;
    for (let tx = x0, i = 0; tx < x1; tx += T, i++) {
      const tw = Math.min(T, x1 - tx);
      ctx.save(); ctx.beginPath(); ctx.rect(tx, ay, tw, ah); ctx.clip();
      const topOk = spr(ctx, "r7.w_ramp_t", tx, ay - 2, T, 14);
      const midOk = spr(ctx, "r7.w_wall_f" + (i % 3), tx, ay + 9, T, ah - 6);
      if (topOk || midOk) drewAny = true;
      ctx.restore();
      if (!isGate) sprClean(ctx, "r7.sol_bal_t", tx, ay - 8, tw, 12);
    }
    if (!drewAny) fr(ctx, P.ivory, x0, ay, pw, ah);
    else fr(ctx, "rgba(255,244,218,0.22)", x0, ay, pw, ah);

    sprClean(ctx, "r7.crest_w_1", x0 + (isGate ? 24 : 36), ay + 8, 16, 16);
    sprClean(ctx, "r7.crest_w_1", x1 - (isGate ? 40 : 52), ay + 8, 16, 16);
    fr(ctx, P.brLt, x0, ay, pw, 2);
    fr(ctx, P.brHi, x0, ay, pw, 1);
    fr(ctx, P.br, x0, ay + ah - 3, pw, 2);
    fr(ctx, P.ivorySh, x0, ay + ah - 1, pw, 2);
    fr(ctx, P.ivorySh, x0, ay, 2, ah);
    fr(ctx, P.ivorySh, x1 - 2, ay, 2, ah);

    // Médaillon solaire central : couronne dorée tournante + gemme turquoise (entièrement non rognée)
    const p = osc(t, 1.9, isGate ? 0.5 : 0), mcy = ay + ah * (isGate ? 0.56 : 0.50);
    const rad = isGate ? 13 : 16;
    ctx.save(); ctx.translate(cx, mcy); ctx.rotate((t || 0) * (isGate ? 0.16 : 0.08));
    for (let i = 0; i < (isGate ? 16 : 12); i++) {
      const n = isGate ? 16 : 12, a = (i / n) * 6.2832;
      ctx.fillStyle = (i & 1) ? P.br : P.brHi;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (rad + (isGate ? 5 : 6)), Math.sin(a) * (rad + (isGate ? 5 : 6)));
      ctx.lineTo(Math.cos(a + 0.18) * (rad - 3), Math.sin(a + 0.18) * (rad - 3));
      ctx.lineTo(Math.cos(a - 0.18) * (rad - 3), Math.sin(a - 0.18) * (rad - 3));
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    el(ctx, P.ivorySh, cx, mcy, rad + 1, rad + 1);
    el(ctx, P.brLt, cx, mcy, rad - 1, rad - 1);
    ctx.save(); ctx.beginPath(); ctx.arc(cx, mcy, rad - 3.0, 0, 6.2832); ctx.clip();
    sprClean(ctx, "r7.crest_w_0", cx - 12, mcy - 12, 24, 24);
    ctx.restore();
    el(ctx, P.brDk, cx, mcy, isGate ? 5.8 : 5.4, isGate ? 5.8 : 5.4);
    el(ctx, P.wat, cx, mcy, isGate ? 4.0 : 3.8, isGate ? 4.0 : 3.8);
    el(ctx, "#e8fdff", cx - 1.1, mcy - 1.1, 1.7, 1.7);
    drawGlow(ctx, cx, mcy, (isGate ? 54 : 42) + p * 6, P.sunRgb, (isGate ? 0.26 : 0.18) + 0.06 * p);
    if (isGate) drawGlow(ctx, cx, mcy, 28 + p * 4, "66,198,217", 0.18 + 0.05 * p);
  }

  /* === 9. AMBIANCE : RAYONS DORÉS, ARCHES, HALOS & POUSSIÈRES D'OR SUBTILES === */
  function drawAtmosphere(rc, th) {
    if (!rc || !rc.ctx) return;
    const ctx = rc.ctx, s = rc.session, lm = s && s.landmarks;
    const w = rc.viewW || rc.VIEW_W || 448, h = rc.viewH || rc.VIEW_H || 352;
    const cx = rc.camX || 0, cy = rc.camY || 0, t = rc.t || 0;
    const p = osc(t, 2.0, 0.3);
    if (lm && lm.sovereignArches) {
      for (let i = 0; i < lm.sovereignArches.length; i++) {
        drawSovereignArch(ctx, lm.sovereignArches[i], cx, cy, t, w);
      }
    }
    if (lm && lm.westSovereignTower) {
      const b = lm.westSovereignTower;
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y0 + 0.8) * T - cy, 84 + p * 8, "66,198,217", 0.14 + 0.04 * p);
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, b.y0 * T - cy, 44 + p * 5, P.sunRgb, 0.18 + 0.06 * p);
    }
    if (lm && lm.eastSovereignTower) {
      const b = lm.eastSovereignTower;
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y0 + 0.8) * T - cy, 84 + p * 8, "66,198,217", 0.14 + 0.04 * p);
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, b.y0 * T - cy, 44 + p * 5, P.sunRgb, 0.18 + 0.06 * p);
    }
    if (lm && lm.westReliquary) {
      const b = lm.westReliquary;
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y0 + 1.8) * T - cy, 56 + p * 6, "66,198,217", 0.16 + 0.05 * p);
    }
    if (lm && lm.eastReliquary) {
      const b = lm.eastReliquary;
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y0 + 1.8) * T - cy, 56 + p * 6, P.sunRgb, 0.16 + 0.05 * p);
    }
    if (lm && lm.sovereignSeal) {
      drawGlow(ctx, (lm.sovereignSeal.x + 0.5) * T - cx, (lm.sovereignSeal.y + 0.5) * T - cy, 88 + p * 8, P.sunRgb, 0.13 + 0.04 * p);
    }
    if (lm && lm.sovereignGuards) {
      for (let i = 0; i < lm.sovereignGuards.length; i++) {
        const gd = lm.sovereignGuards[i], pg = osc(t, 2.6, i * 0.9);
        drawGlow(ctx, (gd.x + 0.5) * T - cx, (gd.y + 0.1) * T - cy, 32 + pg * 4, "66,198,217", 0.10 + 0.04 * pg);
      }
    }
    if (lm && lm.sovereignObelisks) {
      for (let i = 0; i < lm.sovereignObelisks.length; i++) {
        const ob = lm.sovereignObelisks[i], po = osc(t, 2.9, i * 0.8);
        drawGlow(ctx, (ob.x + 0.5) * T - cx, (ob.y - 0.3) * T - cy, 34 + po * 4, P.sunRgb, 0.12 + 0.04 * po);
      }
    }
    if (lm && lm.moatSpouts) {
      for (let i = 0; i < lm.moatSpouts.length; i++) {
        const sp = lm.moatSpouts[i];
        drawGlow(ctx, (sp.x + 0.5) * T - cx, (sp.y + 0.7) * T - cy, 30 + p * 4, "168,240,247", 0.09 + 0.03 * p);
      }
    }
    for (let i = 0; i < 12; i++) {
      const sd = (i * 2654435761) >>> 0, tw = osc(t, 1.5 + (i % 4) * 0.35, sd & 63);
      if (tw < 0.32) continue;
      const x = (((sd % w) + t * (5 + (i % 3) * 2) + Math.sin(t * 1.2 + i) * 4 - cx * 0.25) % w + w) % w;
      const y = ((((sd >>> 10) % h) + t * (i % 2 === 0 ? 3 : -2) - cy * 0.25) % h + h) % h;
      ctx.fillStyle = `rgba(255,238,168,${Math.min(0.64, (tw - 0.28) * 0.85).toFixed(2)})`;
      ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
    }
    void th;
  }

  RS.registerZone("ruines_antichambre", { drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere });

  WE.RUINES_ANTICHAMBRE = {
    VERSION: "V8.2-v82i",
    drawMoatSpoutsInTile, drawSovereignSealInTile, drawSovereignGuard, drawSovereignObelisk,
    getSovereignTowerCanvas, getReliquaryCanvas, drawArchPierTile, drawGateJambTile, drawSovereignArch,
    drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere
  };
})();
