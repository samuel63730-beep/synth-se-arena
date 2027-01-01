/* BIOME 7 — RUINES OUBLIÉES : Z7 PARVIS DE LA CITADELLE (v82h — Refonte visuelle soignée)
   T = 32 strict. 2 Tours de la Citadelle symétriques (coupoles 3D émeraude-turquoise, colonnes
   cannelées sans bandes noires, portes fortifiées & fenêtres propres), Grand Portail Nord & Arche
   Triomphale alignés, Rosace Impériale lisse & centrée, miroirs d'eau turquoise, déversoirs nets,
   balustrades basses, braseros pierre/flamme chaude, bannières or/émeraude/carmin, obélisques ivoire
   & bivouac lumineux. Zéro tuile blacklistée ou cassée. */
(() => {
  "use strict";
  const WE = (window._WE = window._WE || {});
  const RH = WE._ruinesRenderHelpers;
  const RS = WE.RUINES_SOLAR;
  if (!RH || !RS) return;

  const T = (window.MapEngine && window.MapEngine.Config && window.MapEngine.Config.TILE_PX) || 32;
  const T_HAZARD = WE.T_HAZARD !== undefined ? WE.T_HAZARD : 4;
  const T_BRIDGE = WE.T_BRIDGE !== undefined ? WE.T_BRIDGE : 5;
  const T_PATH = WE.T_PATH !== undefined ? WE.T_PATH : 1;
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
        // Drap rouge principal (204, 0, 7) -> émeraude-turquoise impérial ou carmin noble
        if (r > 130 && g < 70 && b < 70) {
          if (isEm) {
            d[i] = Math.min(255, Math.round(28 * shade));
            d[i + 1] = Math.min(255, Math.round(146 * shade));
            d[i + 2] = Math.min(255, Math.round(122 * shade));
          } else {
            d[i] = Math.min(255, Math.round(176 * shade));
            d[i + 1] = Math.min(255, Math.round(44 * shade));
            d[i + 2] = Math.min(255, Math.round(52 * shade));
          }
        } else if (r > 220 && g > 220 && b < 60) {
          // Bordure jaune néon -> or royal adouci
          d[i] = 238; d[i + 1] = 200; d[i + 2] = 96;
        } else if (r > 220 && g > 130 && g < 200 && b < 60) {
          // Ombre jaune -> bronze doré antique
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

  let _colPairCache = null;
  function getFlutedPairCanvas() {
    if (typeof document === "undefined" || !ready("r7.w_pil_pair")) return null;
    if (_colPairCache) return _colPairCache;
    const cv = document.createElement("canvas");
    cv.width = 32; cv.height = 48;
    const o = cv.getContext("2d");
    if (!o) return null;
    o.imageSmoothingEnabled = false;
    if (!sprClean(o, "r7.w_pil_pair", 0, 0, 32, 48)) return null;
    _colPairCache = cv;
    return cv;
  }

  function drawFlutedCol(ctx, x, y, w, h, rightHalf) {
    const cv = getFlutedPairCanvas();
    if (cv) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(cv, rightHalf ? 16 : 0, 0, 16, 48, Math.round(x), Math.round(y), Math.round(w), Math.round(h));
      return true;
    }
    fr(ctx, P.ivoryDk, x, y, w, h);
    fr(ctx, P.ivoryHi, x + 2, y + 2, Math.max(2, w - 6), h - 4);
    fr(ctx, P.brLt, x, y, w, 3);
    fr(ctx, P.br, x, y + h - 3, w, 3);
    return true;
  }

  /* === 1. DÉVERSOIRS TURQUOISE DES BASSINS MIROIRS === */
  function drawMoatSpoutsInTile(ctx, sx, sy, r, c, t, spouts) {
    if (!spouts || !spouts.length) return;
    for (let i = 0; i < spouts.length; i++) {
      const sp = spouts[i];
      if (sp.x !== c || sp.y !== r) continue;
      const p = osc(t, 3.2, i * 1.05);
      const flow = ((t || 0) * 28 + i * 7) % 16;
      // Bec de déversoir sculpté ivoire & bronze centré sur la margelle Nord
      fr(ctx, P.ivorySh, sx + 7, sy, 18, 9);
      fr(ctx, P.ivoryHi, sx + 8, sy, 16, 7);
      fr(ctx, P.brDk, sx + 10, sy + 2, 12, 6);
      fr(ctx, P.watDeep, sx + 12, sy + 4, 8, 5);
      fr(ctx, P.brLt, sx + 7, sy, 18, 2);
      fr(ctx, P.brLt, sx + 9, sy + 2, 14, 1);
      // Chute d'eau turquoise animée
      const wk = watKey(t);
      ctx.save(); ctx.beginPath(); ctx.rect(sx + 11, sy + 6, 10, 17); ctx.clip();
      if (!spr(ctx, wk, sx, sy + 6 + flow - 16, T, T)) fr(ctx, P.wat, sx + 11, sy + 6, 10, 17);
      spr(ctx, wk, sx, sy + 6 + flow, T, T);
      fr(ctx, "rgba(168,240,247,0.56)", sx + 12, sy + 6, 8, 17);
      fr(ctx, "rgba(255,255,255,0.88)", sx + 14, sy + 6 + flow * 0.78, 4, 5);
      ctx.restore();
      // Écume & ondes douces
      el(ctx, `rgba(224,252,255,${(0.66 + 0.24 * p).toFixed(2)})`, sx + 16, sy + 23, 8.5 + p * 1.8, 3.6 + p * 0.8);
      el(ctx, "#ffffff", sx + 16, sy + 22, 4.2, 2.0);
      ctx.strokeStyle = `rgba(168,240,247,${(0.32 + 0.22 * p).toFixed(2)})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.ellipse(sx + 16, sy + 23, 11.5 + p * 2.8, 5.0 + p * 1.0, 0, 0, 6.2832); ctx.stroke();
    }
  }

  /* === 2. SOL : EAU TURQUOISE DES BASSINS MIROIRS & OMBRES SOUS PONTS === */
  function drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, th) {
    if (tile !== T_HAZARD) return false;
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    RS.drawSolarWater(ctx, sx, sy, r, c, t, nb, th, s);
    fr(ctx, "rgba(12,78,94,0.10)", sx, sy, T, T);
    const h = tileHash(r, c, 709);
    if ((r + c) % 2 === 0) {
      const drift = ((t || 0) * 13 + (h % 20)) % 32;
      const ly = sy + 8 + (h % 14);
      fr(ctx, "rgba(168,240,247,0.26)", sx + drift, ly, Math.min(9, T - drift), 1.4);
      if (h % 3 === 0) fr(ctx, "rgba(255,244,192,0.24)", sx + ((drift + 11) % 27), ly - 2, 4, 1);
    }
    if (s && getCell(s, r - 1, c) === T_BRIDGE) {
      fr(ctx, "rgba(8,40,54,0.38)", sx, sy, T, 7);
      fr(ctx, "rgba(15,109,130,0.20)", sx, sy + 7, T, 4);
    }
    if (s && getCell(s, r, c - 1) === T_BRIDGE) {
      fr(ctx, "rgba(8,40,54,0.30)", sx, sy, 5, T);
      fr(ctx, "rgba(15,109,130,0.16)", sx + 5, sy, 4, T);
    }
    if (s && getCell(s, r, c + 1) === T_BRIDGE) {
      fr(ctx, "rgba(8,40,54,0.20)", sx + T - 4, sy, 4, T);
    }
    if (lm && lm.moatSpouts) drawMoatSpoutsInTile(ctx, sx, sy, r, c, t, lm.moatSpouts);
    return true;
  }

  /* === 3. ROSACE IMPÉRIALE LISSE & CENTRÉE (7×7, T=32 EXACT) === */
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

  function drawCitadelPlazaInTile(ctx, sx, sy, r, c, t, cp) {
    const rPx = (cp.r || 3.35) * T;
    if (Math.hypot(c - cp.x, r - cp.y) * T > rPx + T * 1.1) return;
    const cx = sx + (cp.x - c) * T + 16, cy = sy + (cp.y - r) * T + 16;
    const p = osc(t, 1.9, 0.25);
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();

    // Ombre d'encastrement douce & grand disque en calcaire ivoire poli
    el(ctx, "rgba(64,52,36,0.24)", cx, cy + 2, rPx + 2.5, rPx + 2.5);
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rPx, 0, 6.2832); ctx.clip();
    el(ctx, "#ece3cd", cx, cy, rPx, rPx);
    // 16 rayons solaires en marqueterie de calcaire ivoire / champagne
    for (let i = 0; i < 16; i++) {
      const a0 = (i / 16) * 6.2832, a1 = ((i + 1) / 16) * 6.2832;
      ctx.fillStyle = (i & 1) ? "rgba(222,202,158,0.42)" : "rgba(255,248,228,0.48)";
      ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, rPx, a0, a1);
      ctx.closePath(); ctx.fill();
    }
    el(ctx, "rgba(255,248,226,0.28)", cx, cy, rPx * 0.65, rPx * 0.65);
    ctx.restore();

    // Double couronne extérieure ivoire & laiton ciselé
    ctx.strokeStyle = P.ivorySh; ctx.lineWidth = 6.0;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 3, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brDk; ctx.lineWidth = 3.8;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 3, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 3, 0, 6.2832); ctx.stroke();

    // 24 graduations horaires fines autour du grand cercle
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * 6.2832, maj = i % 6 === 0;
      ctx.strokeStyle = maj ? P.brHi : P.brDk;
      ctx.lineWidth = maj ? 2.2 : 1.0;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * (rPx - (maj ? 15 : 11)), cy + Math.sin(a) * (rPx - (maj ? 15 : 11)));
      ctx.lineTo(cx + Math.cos(a) * (rPx - 6), cy + Math.sin(a) * (rPx - 6));
      ctx.stroke();
    }

    // Rigole circulaire turquoise animée en vraies tuiles r7.cwat_l_c_*
    const rWat = rPx * 0.72;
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
    fr(ctx, "rgba(18,144,170,0.22)", sx, sy, T, T);
    ctx.restore();
    ctx.strokeStyle = `rgba(168,240,247,${(0.45 + 0.25 * p).toFixed(2)})`; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(cx, cy, rWat + 0.8, -0.7, 0.9); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, rWat - 1.2, 2.3, 4.1); ctx.stroke();

    // 4 petits ponts-blasons cardinaux (r7.crest_w_0..3) proprement encadrés
    const card = [[0, -1, "r7.crest_w_0"], [1, 0, "r7.crest_w_1"], [0, 1, "r7.crest_w_2"], [-1, 0, "r7.crest_w_3"]];
    for (let i = 0; i < 4; i++) {
      const mx = cx + card[i][0] * rWat, my = cy + card[i][1] * rWat;
      fr(ctx, P.ivorySh, mx - 12, my - 12, 24, 24);
      fr(ctx, P.brLt, mx - 11, my - 11, 22, 22);
      fr(ctx, P.ivoryHi, mx - 10, my - 10, 20, 20);
      sprClean(ctx, card[i][2], mx - 8, my - 8, 16, 16);
    }

    // 4 rosaces diagonales émeraude & or (zéro carré bleu sol_rose_win)
    const diag = [[1, -1], [1, 1], [-1, 1], [-1, -1]];
    for (let i = 0; i < 4; i++) {
      drawMiniRosette(ctx, cx + diag[i][0] * rPx * 0.56 * 0.707, cy + diag[i][1] * rPx * 0.56 * 0.707, 8.2);
    }

    // Bague d'astrolabe tournante en laiton avec 8 cabochons émeraude/or
    ctx.save(); ctx.translate(cx, cy); ctx.rotate((t || 0) * 0.18);
    ctx.strokeStyle = P.brDk; ctx.lineWidth = 3.0;
    ctx.setLineDash([7, 5]);
    ctx.beginPath(); ctx.arc(0, 0, rPx * 0.44, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(0, 0, rPx * 0.44, 0, 6.2832); ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.2832, px = Math.cos(a) * rPx * 0.44, py = Math.sin(a) * rPx * 0.44;
      el(ctx, P.brDk, px, py, 3.6, 3.6);
      el(ctx, (i & 1) ? P.emLt : P.brHi, px, py, 2.0, 2.0);
    }
    ctx.restore();

    // Médaillon central ivoire/or + Étoile Impériale Solaire & Turquoise (zéro carré rose !)
    const cr = rPx * 0.27;
    el(ctx, P.ivorySh, cx, cy, cr + 2.4, cr + 2.4);
    el(ctx, P.brDk, cx, cy, cr + 1.2, cr + 1.2);
    el(ctx, P.ivoryHi, cx, cy, cr - 1.2, cr - 1.2);
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(cx, cy, cr - 1.6, 0, 6.2832); ctx.stroke();
    ctx.save(); ctx.translate(cx, cy);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.2832, maj = i % 2 === 0;
      const len = cr * (maj ? 0.84 : 0.60), hw = cr * (maj ? 0.18 : 0.12);
      ctx.fillStyle = maj ? P.brDk : P.watDeep;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * len, Math.sin(a) * len);
      ctx.lineTo(Math.cos(a + 1.57) * hw, Math.sin(a + 1.57) * hw);
      ctx.lineTo(Math.cos(a - 1.57) * hw, Math.sin(a - 1.57) * hw);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = maj ? P.brLt : P.watLt;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * (len - 2), Math.sin(a) * (len - 2));
      ctx.lineTo(Math.cos(a + 1.57) * (hw * 0.6), Math.sin(a + 1.57) * (hw * 0.6));
      ctx.lineTo(0, 0);
      ctx.closePath(); ctx.fill();
    }
    el(ctx, P.brDk, 0, 0, 7.2, 7.2);
    el(ctx, P.wat, 0, 0, 5.2, 5.2);
    el(ctx, `rgba(168,240,247,${(0.75 + 0.25 * p).toFixed(2)})`, -1.2, -1.2, 2.8, 2.8);
    el(ctx, "#fffbe6", -1.4, -1.4, 1.3, 1.3);
    ctx.restore();

    drawGlow(ctx, cx, cy, rPx * 0.52, P.sunRgb, 0.13 + 0.05 * p);
    drawGlow(ctx, cx, cy, rPx * 0.28, "66,198,217", 0.12 + 0.05 * p);
    ctx.restore();
  }

  /* === 4. FOYER DU BIVOUAC, OBÉLISQUES, BRASEROS, BANNIÈRES, BALUSTRADES & COLONNES === */
  function drawBivouacHearth(ctx, sx, sy, t) {
    const p = osc(t, 4.6, 0.6), sw = Math.sin((t || 0) * 6.5) * 1.1;
    drawShadow(ctx, sx + 16, sy + 20, 18, 11.5, 0.24);
    // Dalle circulaire ivoire bordée de laiton
    el(ctx, P.ivorySh, sx + 16, sy + 18, 17.5, 11.5);
    el(ctx, P.ivoryMid, sx + 16, sy + 17.5, 16, 10.2);
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(sx + 16, sy + 17.5, 15.5, 9.8, 0, 0, 6.2832); ctx.stroke();
    // Couronne de galets de pierre & bûches
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.2832 + 0.2;
      el(ctx, (i & 1) ? P.ivoryDk : P.ivorySh, sx + 16 + Math.cos(a) * 10.5, sy + 18 + Math.sin(a) * 6.2, 3.0, 2.2);
      el(ctx, P.ivoryHi, sx + 15.5 + Math.cos(a) * 10.5, sy + 17.2 + Math.sin(a) * 6.2, 1.5, 1.0);
    }
    el(ctx, "rgba(74,48,30,0.82)", sx + 16, sy + 18, 7.6, 4.6);
    sprClean(ctx, "r7.logs", sx + 8, sy + 11, 16, 14);
    // Flammes animées chaudes
    el(ctx, "rgba(255,140,42,0.82)", sx + 16, sy + 16, 6.4, 5.2 + p * 0.9);
    ctx.fillStyle = "#ffcf5c";
    ctx.beginPath();
    ctx.moveTo(sx + 11.5, sy + 18); ctx.quadraticCurveTo(sx + 12.5, sy + 9 - p * 2.5, sx + 16 + sw, sy + 5 - p * 3.0);
    ctx.quadraticCurveTo(sx + 19.5, sy + 9 - p * 2.2, sx + 20.5, sy + 18); ctx.closePath(); ctx.fill();
    el(ctx, "#fff6c8", sx + 16 + sw * 0.4, sy + 14.5, 2.8, 3.2 + p * 0.6);
    drawGlow(ctx, sx + 16, sy + 15, 36 + p * 6, "255,204,96", 0.24 + 0.08 * p);
  }

  function drawCitadelObelisk(ctx, sx, sy, r, c, t) {
    const p = osc(t, 2.6, c * 0.7 + r * 0.5);
    const fl = Math.sin((t || 0) * 2.8 + c + r) * 1.6;
    drawShadow(ctx, sx + 16, sy + 28, 12, 5.0, 0.30);
    // Socle à degrés calcaire ivoire & collerette laiton
    fr(ctx, P.ivorySh, sx + 5, sy + 23, 22, 6);
    fr(ctx, P.ivoryDk, sx + 6, sy + 22, 20, 4);
    fr(ctx, P.brLt, sx + 7, sy + 21, 18, 2);
    fr(ctx, P.ivorySh, sx + 8, sy + 17, 16, 4);
    fr(ctx, P.ivoryHi, sx + 9, sy + 17, 14, 2);
    // Fût effilé en calcaire ivoire clair sculpté
    ctx.fillStyle = P.ivorySh;
    ctx.beginPath(); ctx.moveTo(sx + 10, sy + 18); ctx.lineTo(sx + 12, sy - 8); ctx.lineTo(sx + 20, sy - 8); ctx.lineTo(sx + 22, sy + 18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.ivory;
    ctx.beginPath(); ctx.moveTo(sx + 11, sy + 17); ctx.lineTo(sx + 12.8, sy - 7); ctx.lineTo(sx + 19.2, sy - 7); ctx.lineTo(sx + 21, sy + 17); ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.ivoryHi;
    ctx.beginPath(); ctx.moveTo(sx + 11, sy + 17); ctx.lineTo(sx + 12.8, sy - 7); ctx.lineTo(sx + 16, sy - 7); ctx.lineTo(sx + 16, sy + 17); ctx.closePath(); ctx.fill();
    // Incrustation rune d'or verticale
    fr(ctx, P.br, sx + 15, sy - 4, 2, 18);
    fr(ctx, P.brHi, sx + 15, sy + 2, 2, 3);
    fr(ctx, P.brHi, sx + 15, sy + 9, 2, 3);
    fr(ctx, P.brLt, sx + 11, sy - 8, 10, 2);
    // Pyramidion cristallin turquoise & or en lévitation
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

  function drawParvisBrazier(ctx, sx, sy, r, c, t) {
    const f = (Math.floor((t || 0) * 7) + r * 3 + c) & 7;
    const p = osc(t, 4.8, r * 0.9 + c * 0.7);
    drawShadow(ctx, sx + 16, sy + 27, 10, 4.2, 0.28);
    if (!sprClean(ctx, K_BRZ[f], sx + 4, sy - 6, 24, 34)) {
      fr(ctx, P.ivorySh, sx + 9, sy + 16, 14, 10);
      fr(ctx, P.brLt, sx + 7, sy + 12, 18, 5);
      el(ctx, "#ffaa3b", sx + 16, sy + 6, 6, 7);
    }
    el(ctx, `rgba(255,232,140,${(0.45 + 0.25 * p).toFixed(2)})`, sx + 16, sy + 5, 4.2, 4.8 + p);
    drawGlow(ctx, sx + 16, sy + 6, 28 + p * 5, "255,192,88", 0.22 + 0.08 * p);
  }

  function drawParvisBanner(ctx, sx, sy, c, t, it) {
    const sw = Math.round(Math.sin((t || 0) * 2.2 + c * 0.9) * 1.0);
    const kind = (it && it.color === "emerald") ? "emerald" : "crimson";
    drawShadow(ctx, sx + 16, sy + 28, 7.5, 2.8, 0.26);
    fr(ctx, P.ivorySh, sx + 12, sy + 25, 8, 4);
    fr(ctx, P.brDk, sx + 15, sy - 11, 2, 37);
    fr(ctx, P.brLt, sx + 13, sy - 12, 6, 2);
    el(ctx, P.brHi, sx + 16, sy - 12, 2.2, 2.2);
    drawCleanBannerSprite(ctx, kind, sx + 7 + sw, sy - 9, 18, 30);
  }

  function drawParvisFence(ctx, sx, sy, r, c, idx, s) {
    const fs = idx && idx.fenceSet;
    const wF = Boolean(fs && fs[(c - 1) + "," + r]);
    const eF = Boolean(fs && fs[(c + 1) + "," + r]);
    const spouts = s && s.landmarks && s.landmarks.moatSpouts;
    const hasSpoutS = Boolean(spouts && spouts.some(sp => sp.x === c && sp.y === r + 1));
    const x0 = wF ? sx : sx + 3, x1 = eF ? sx + T : sx + T - 3, fw = x1 - x0;
    drawShadow(ctx, sx + 16, sy + 26, fw * 0.5, 3.2, 0.22);
    // Balustrade basse sculptée en calcaire ivoire & main courante laiton
    fr(ctx, P.ivorySh, x0, sy + 11, fw, 15);
    fr(ctx, P.ivoryDk, x0, sy + 12, fw, 12);
    fr(ctx, P.ivoryHi, x0, sy + 10, fw, 3);
    fr(ctx, P.brLt, x0, sy + 11, fw, 1);
    fr(ctx, P.br, x0, sy + 23, fw, 1);
    // Balustres tournés ou bouche d'alimentation bronze au droit d'un déversoir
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
    // Bornes bronze aux extrémités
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

  function drawParvisPillar(ctx, sx, sy, r, c) {
    drawShadow(ctx, sx + 16, sy + 28, 11.5, 4.8, 0.30);
    // Socle carré net en calcaire ivoire & anneau bronze
    fr(ctx, P.ivorySh, sx + 5, sy + 23, 22, 6);
    fr(ctx, P.ivoryHi, sx + 6, sy + 22, 20, 2);
    fr(ctx, P.br, sx + 6, sy + 24, 20, 1);
    drawFlutedCol(ctx, sx + 6, sy - 14, 20, 38, ((r + c) & 1) === 1);
    // Chapiteau sculpté en double degrés avec liseré laiton
    fr(ctx, P.ivorySh, sx + 4, sy - 16, 24, 4);
    fr(ctx, P.ivoryHi, sx + 5, sy - 16, 22, 2);
    fr(ctx, P.brLt, sx + 6, sy - 12, 20, 2);
  }

  function drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th) {
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    let handled = false;
    if (lm) {
      if (lm.citadelPlaza && isPathTile(tile)) drawCitadelPlazaInTile(ctx, sx, sy, r, c, t, lm.citadelPlaza);
      if (tile === T_CAMP && lm.bivouacSpot && lm.bivouacSpot.x === c && lm.bivouacSpot.y === r) {
        drawBivouacHearth(ctx, sx, sy, t);
        return true;
      }
      if (lm.citadelObelisks) {
        for (let i = 0; i < lm.citadelObelisks.length; i++) {
          const ob = lm.citadelObelisks[i];
          if (ob && ob.x === c && ob.y === r) { drawCitadelObelisk(ctx, sx, sy, r, c, t); return true; }
        }
      }
      const idx = getLmIndex(s), list = idx && idx.byKey[c + "," + r];
      if (list && list.length) {
        for (let i = 0; i < list.length; i++) {
          const ent = list[i];
          if (ent.type === "braziers") { drawParvisBrazier(ctx, sx, sy, r, c, t); handled = true; }
          else if (ent.type === "banners") { drawParvisBanner(ctx, sx, sy, c, t, ent.item); handled = true; }
          else if (ent.type === "fences") { drawParvisFence(ctx, sx, sy, r, c, idx, s); handled = true; }
          else if (ent.type === "pillars") { drawParvisPillar(ctx, sx, sy, r, c); handled = true; }
        }
      }
    }
    void th;
    return handled;
  }

  /* === 5. TOURS DE LA CITADELLE SYMÉTRIQUES (128×128, COUPOLES 3D, VRAIES TUILES) === */
  const _towerCache = Object.create(null);

  function drawImperialDome(o, cx, baseY, rx, ry, jewelCol) {
    // Tambour de couronnement pierre & bronze
    fr(o, P.ivorySh, cx - rx - 1, baseY - 2, (rx + 1) * 2, 8);
    fr(o, P.ivoryHi, cx - rx, baseY - 2, rx * 2, 3);
    fr(o, P.brLt, cx - rx, baseY + 1, rx * 2, 2);

    // Coque principale de la coupole patinée émeraude-turquoise avec dégradé 3D
    o.save();
    o.beginPath();
    o.ellipse(cx, baseY, rx, ry, 0, Math.PI, 0, false);
    o.closePath();
    o.clip();
    const g = o.createRadialGradient(cx - rx * 0.36, baseY - ry * 0.56, 2, cx, baseY - ry * 0.15, rx * 1.15);
    g.addColorStop(0, "#7ee8d6");
    g.addColorStop(0.28, "#30a89c");
    g.addColorStop(0.68, "#166c74");
    g.addColorStop(1, "#0b3d46");
    o.fillStyle = g;
    o.fillRect(cx - rx - 2, baseY - ry - 2, rx * 2 + 4, ry + 4);
    // Nervures dorées méridiennes de la coupole
    o.strokeStyle = "rgba(226,188,107,0.72)";
    o.lineWidth = 1.4;
    [-0.62, -0.26, 0.26, 0.62].forEach(f => {
      o.beginPath();
      o.ellipse(cx, baseY, Math.abs(rx * f), ry, 0, Math.PI, 0, false);
      o.stroke();
    });
    o.beginPath(); o.moveTo(cx, baseY - ry); o.lineTo(cx, baseY); o.stroke();
    // Reflet spéculaire doux en croissant en haut à gauche
    o.fillStyle = "rgba(228,255,248,0.28)";
    o.beginPath(); o.ellipse(cx - rx * 0.34, baseY - ry * 0.52, rx * 0.16, ry * 0.22, -0.4, 0, 6.2832); o.fill();
    o.restore();

    // Contour net bronze antique & bande équatoriale
    o.strokeStyle = P.brDk; o.lineWidth = 1.8;
    o.beginPath(); o.ellipse(cx, baseY, rx, ry, 0, Math.PI, 0, false); o.stroke();
    fr(o, P.brLt, cx - rx - 1, baseY - 2, (rx + 1) * 2, 2);
    fr(o, P.brHi, cx - rx + 2, baseY - 2, Math.round(rx * 1.1), 1);

    // Flèche sommitale en or & cabochon d'identité (émeraude Ouest / rubis-or Est)
    const tipY = baseY - ry;
    fr(o, P.brDk, cx - 4, tipY - 3, 8, 5);
    fr(o, P.brLt, cx - 3, tipY - 4, 6, 3);
    fr(o, P.brDk, cx - 1, tipY - 12, 2, 10);
    el(o, P.brDk, cx, tipY - 10, 4.2, 4.2);
    el(o, jewelCol, cx, tipY - 10, 2.8, 2.8);
    el(o, "#fffbe6", cx - 0.8, tipY - 10.8, 1.1, 1.1);
  }

  function getCitadelTowerCanvas(b, side) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const rdy = (ready("r7.w_wall_f0") && ready("r7.w_wall_b0") && ready("r7.w_tower_full") &&
      ready("r7.w_pil_pair") && ready("r7.cdoor_w_c") && ready("r7.sol_pav_stone") &&
      ready("r7.sol_win_1") && ready("r7.w_bwin_0") && ready("r7.crest_w_0")) ? 1 : 0;
    const sig = `ct_v82h_${side}_${b.x0},${b.y0},${b.x1},${b.y1},${rdy}`;
    if (_towerCache[side] && _towerCache[side].sig === sig) return _towerCache[side].canvas;
    if (!rdy) return null;

    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5), isWest = side === "west";

    // 1. Maçonnerie pleine calcaire ivoire (zéro bande transparente)
    for (let ty = 38; ty < h; ty += 32) {
      for (let tx = 0; tx < w; tx += 32) {
        const ki = ((tx / 32 | 0) + (ty / 32 | 0)) % 3;
        spr(o, ty < 70 ? "r7.w_wall_b" + ki : "r7.w_wall_f" + ki, tx, ty, 32, 32);
      }
    }
    fr(o, "rgba(255,244,218,0.16)", 0, 38, w, h - 38);
    // Chaînes d'angle & corniches nettes
    fr(o, P.ivorySh, 0, 38, 2, h - 38);
    fr(o, P.ivorySh, w - 2, 38, 2, h - 38);

    // 2. Toiture pierre antique (sol_pav_stone) posée proprement sous les créneaux
    sprClean(o, "r7.sol_pav_stone", 8, 22, w - 16, 52);
    fr(o, "rgba(255,244,218,0.14)", 8, 22, w - 16, 52);
    // Épaules crénelées symétriques en calcaire ivoire ancrées proprement sur le mur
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

    // 3. Donjon central cylindrique & Coupole 3D impériale ombrée
    sprClean(o, "r7.w_tower_full", cx - 24, 26, 48, 66);
    fr(o, "rgba(255,246,222,0.14)", cx - 24, 26, 48, 66);
    drawImperialDome(o, cx, 40, 26, 25, isWest ? P.emLt : P.brHi);
    // Fenêtre turquoise propre sur la face du donjon
    fr(o, P.ivorySh, cx - 8, 49, 16, 22);
    sprClean(o, "r7.sol_win_1", cx - 7, 48, 14, 24);

    // 4. Corniche de façade laiton & 4 colonnes cannelées (tranches de w_pil_pair, zéro bande noire)
    fr(o, P.ivorySh, 0, 64, w, 4);
    fr(o, P.ivoryHi, 0, 64, w, 2);
    fr(o, P.brLt, 0, 66, w, 1);
    const fTop = 67;
    drawFlutedCol(o, 2, fTop, 14, h - fTop - 3, false);
    drawFlutedCol(o, 30, fTop, 14, h - fTop - 3, true);
    drawFlutedCol(o, w - 44, fTop, 14, h - fTop - 3, false);
    drawFlutedCol(o, w - 16, fTop, 14, h - fTop - 3, true);

    // 5. Deux fenêtres à barreaux propres (w_bwin_0/1) encadrant la façade
    [15, w - 29].forEach((wx, i) => {
      fr(o, P.ivorySh, wx, 86, 14, 18);
      fr(o, P.ivoryHi, wx + 1, 86, 12, 2);
      sprClean(o, i === 0 ? "r7.w_bwin_0" : "r7.w_bwin_1", wx, 87, 14, 16);
    });

    // 6. Grand portail fortifié (cdoor_w_c) sous arc de pierre & blason sculpté
    fr(o, P.ivorySh, cx - 26, h - 35, 52, 35);
    fr(o, P.ivoryHi, cx - 26, h - 35, 52, 2);
    fr(o, P.brLt, cx - 25, h - 34, 50, 1);
    sprClean(o, "r7.cdoor_w_c", cx - 24, h - 32, 48, 32);
    fr(o, P.ivorySh, cx - 10, h - 52, 20, 18);
    fr(o, P.brLt, cx - 9, h - 51, 18, 16);
    sprClean(o, "r7.crest_w_0", cx - 8, h - 50, 16, 16);

    // 7. Discret lierre émeraude aux pieds externes & filet de socle bronze
    sprClean(o, "r7.em_vine_d", 3, 66, 16, 20);
    sprClean(o, "r7.em_vine_d", w - 19, 68, 16, 20);
    fr(o, P.brLt, 0, h - 3, w, 1);
    fr(o, P.ivorySh, 0, h - 2, w, 2);
    _towerCache[side] = { sig, canvas: cv };
    return cv;
  }

  /* === 6. PILIERS D'ARCHE TRIOMPHALE & COURTINE CRÉNELÉE === */
  function findArchPier(s, r, c) {
    const ar = s && s.landmarks && s.landmarks.citadelArches;
    if (!ar) return null;
    for (let i = 0; i < ar.length; i++) {
      if (ar[i].leftPier && inBox(ar[i].leftPier, c, r, 0)) return { side: "L", box: ar[i].leftPier };
      if (ar[i].rightPier && inBox(ar[i].rightPier, c, r, 0)) return { side: "R", box: ar[i].rightPier };
    }
    return null;
  }

  function drawArchPierTile(ctx, sx, sy, r, c, pr, t) {
    const b = pr.box, isBot = r === b.y1, isTop = r === b.y0, isOut = pr.side === "L" ? c === b.x0 : c === b.x1;
    fr(ctx, P.ivoryDk, sx, sy, T, T);
    if (!spr(ctx, isBot ? "r7.w_wall_f1" : isTop ? "r7.w_ramp_t" : "r7.w_wall_b1", sx, sy, T, T)) fr(ctx, P.ivory, sx, sy, T, T);
    fr(ctx, "rgba(255,244,218,0.16)", sx, sy, T, T);
    if (!isTop) {
      const colX = isOut ? (pr.side === "L" ? sx + 3 : sx + 13) : (pr.side === "L" ? sx + 13 : sx + 3);
      drawFlutedCol(ctx, colX, sy - 4, 16, T + 4, pr.side === "R");
    }
    if (isOut) fr(ctx, P.ivorySh, pr.side === "L" ? sx : sx + T - 3, sy, 3, T);
    else fr(ctx, P.br, pr.side === "L" ? sx + T - 3 : sx, sy, 3, T);
    if (isTop) {
      sprClean(ctx, "r7.sol_bal_t", sx, sy, T, 16);
      fr(ctx, P.brLt, sx, sy + T - 3, T, 2);
      fr(ctx, P.brHi, sx, sy + T - 3, T, 1);
    } else if (isBot) {
      fr(ctx, P.ivorySh, sx, sy + T - 3, T, 3);
      if (isOut) {
        sprClean(ctx, "r7.em_vine_d", pr.side === "L" ? sx + 2 : sx + 10, sy + 6, 18, 22);
      } else {
        const p = osc(t, 2.3, pr.side === "L" ? 0 : 1.5);
        fr(ctx, P.ivorySh, sx + 5, sy + 3, 22, 22);
        fr(ctx, P.brLt, sx + 6, sy + 4, 20, 20);
        sprClean(ctx, "r7.crest_w_2", sx + 8, sy + 6, 16, 16);
        drawGlow(ctx, sx + 16, sy + 14, 18 + p * 3, P.sunRgb, 0.20 + 0.06 * p);
      }
    }
    return true;
  }

  function drawCurtainWallTile(ctx, sx, sy, r, c, cw) {
    // Limiter la courtine décorée à l'enceinte intérieure du parvis (c = 4..34)
    if (c < 4 || c > 34) return false;
    const h = tileHash(r, c, 859);
    if (r === cw.y0) {
      fr(ctx, P.ivoryMid, sx, sy, T, T);
      spr(ctx, "r7.w_ramp_t", sx, sy, T, T);
      fr(ctx, "rgba(255,246,222,0.16)", sx, sy, T, T);
      sprClean(ctx, "r7.sol_bal_t", sx, sy, T, 16);
      fr(ctx, P.br, sx, sy + T - 3, T, 3);
      fr(ctx, P.brHi, sx, sy + T - 3, T, 1);
    } else {
      fr(ctx, P.ivorySh, sx, sy, T, T);
      if (!spr(ctx, "r7.w_wall_f" + (h % 3), sx, sy, T, T)) fr(ctx, P.ivoryMid, sx, sy, T, T);
      fr(ctx, "rgba(250,240,214,0.16)", sx, sy, T, T);
      fr(ctx, P.brLt, sx, sy, T, 2);
      fr(ctx, P.ivorySh, sx, sy + T - 3, T, 3);
      if (c % 3 === 1) {
        fr(ctx, P.ivorySh, sx + 8, sy + 7, 16, 18);
        sprClean(ctx, "r7.w_bwin_" + (c % 4), sx + 8, sy + 8, 16, 16);
      } else if (c % 6 === 4) {
        fr(ctx, P.ivorySh, sx + 7, sy + 6, 18, 18);
        sprClean(ctx, "r7.crest_w_1", sx + 8, sy + 7, 16, 16);
      } else if (h % 4 === 0 && c !== 14 && c !== 24) {
        sprClean(ctx, "r7.em_vine_d", sx + (h % 6), sy - 1, 20, 22);
      }
    }
    return true;
  }

  function drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) {
    const lm = s && s.landmarks;
    if (!lm) return false;
    const towers = [
      { b: lm.westCitadelTower, side: "west", ban: "emerald" },
      { b: lm.eastCitadelTower, side: "east", ban: "crimson" }
    ];
    for (let i = 0; i < towers.length; i++) {
      const it = towers[i];
      if (it.b && inBox(it.b, c, r, 0)) {
        const b = it.b, cv = getCitadelTowerCanvas(b, it.side);
        if (cv) {
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(cv, (c - b.x0) * T, (r - b.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
        } else {
          spr(ctx, "r7.w_wall_f" + ((r + c) % 3), sx, sy, T, T);
          fr(ctx, "rgba(255,244,218,0.16)", sx, sy, T, T);
        }
        // Bannières propres or/émeraude ou or/carmin sur les colonnes externes (sans doubler les hampes de l'avenue)
        if (r === b.y1 - 1 && (it.side === "west" ? c === b.x0 : c === b.x1)) {
          const sw = Math.round(Math.sin((t || 0) * 2.2 + c * 0.8 + i) * 0.8);
          const bx = c === b.x0 ? sx + 1 + sw : sx + 17 + sw;
          drawCleanBannerSprite(ctx, it.ban, bx, sy + 2, 14, 26);
        }
        // Scintillement solaire vivant à la flèche de chaque coupole
        if (r === b.y0 && c === b.x0 + 1) {
          const p = osc(t, 3.8, i * 1.4);
          el(ctx, `rgba(255,232,148,${(0.42 + 0.28 * p).toFixed(2)})`, sx + 32, sy + 5, 5.5 + p * 1.5, 5.5 + p * 1.5);
          el(ctx, "#fffbe6", sx + 32, sy + 5, 2.2, 2.2);
        }
        return true;
      }
    }
    const pr = findArchPier(s, r, c);
    if (pr) return drawArchPierTile(ctx, sx, sy, r, c, pr, t);
    if (lm.curtainRows) {
      for (let i = 0; i < lm.curtainRows.length; i++) {
        const cw = lm.curtainRows[i];
        if (r >= cw.y0 && r <= cw.y1) return drawCurtainWallTile(ctx, sx, sy, r, c, cw);
      }
    }
    void nW; void sW; void wW; void eW; void th;
    return false;
  }

  /* === 7. RELIEF : HALOS DISCRETS SUR LES PASSAGES & ESCALIERS === */
  function drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, ex) {
    if (tile === T_PASSAGE && ex && ex.psgInfo) {
      const t = (rc && rc.t) || 0, p = osc(t, 2.6, r * 0.5 + c * 0.6);
      if (ex.psgInfo.kind === "stair_up") drawGlow(ctx, sx + 16, sy + 16, 22, P.sunRgb, 0.16 + 0.06 * p);
      else drawGlow(ctx, sx + 16, sy + 16, 18, "66,198,217", 0.12 + 0.05 * p);
    }
    void th;
    return false;
  }

  /* === 8. ARCHES SURPLOMBANTES : ARCHE TRIOMPHALE & GRAND PORTAIL NORD === */
  function drawCorbel(ctx, edgeX, y, dir) {
    ctx.save();
    ctx.fillStyle = P.ivorySh;
    ctx.beginPath(); ctx.moveTo(edgeX, y); ctx.lineTo(edgeX + dir * 24, y);
    ctx.quadraticCurveTo(edgeX + dir * 6, y + 6, edgeX, y + 24); ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.ivoryDk;
    ctx.beginPath(); ctx.moveTo(edgeX, y); ctx.lineTo(edgeX + dir * 18, y);
    ctx.quadraticCurveTo(edgeX + dir * 5, y + 4, edgeX, y + 18); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function drawCitadelArch(ctx, ar, camX, camY, t, viewW) {
    const isGate = ar.style === "citadel_gate";
    // Le Grand Portail s'ancre proprement entre les flancs intérieurs des 2 Tours (x=16..22 + 6px d'appui)
    const x0 = (isGate ? (ar.x0 + 1) * T - 6 : ar.x0 * T) - camX;
    const x1 = (isGate ? ar.x1 * T + 6 : (ar.x1 + 1) * T) - camX;
    const pw = x1 - x0;
    const ay = (ar.y0 - 1) * T - camY + (isGate ? 8 : 5);
    const ah = isGate ? 38 : 35, cx = (x0 + x1) * 0.5;
    if (x1 < -40 || x0 > (viewW || 448) + 40) return;

    // Ombre portée douce sous l'arche
    const shPad = isGate ? 10 : 64;
    const gSh = ctx.createLinearGradient(0, ay + ah, 0, ay + ah + 26);
    gSh.addColorStop(0, "rgba(48,38,24,0.34)");
    gSh.addColorStop(1, "rgba(48,38,24,0)");
    ctx.fillStyle = gSh;
    ctx.fillRect(Math.round(x0 + shPad), Math.round(ay + ah), Math.max(0, Math.round(pw - shPad * 2)), 26);

    // Corbeaux d'appui latéraux
    drawCorbel(ctx, x0 + (isGate ? 6 : 64), ay + ah - 1, 1);
    drawCorbel(ctx, x1 - (isGate ? 6 : 64), ay + ah - 1, -1);

    // Architrave tuile par tuile & balustrade ivoire propre
    let drewAny = false;
    for (let tx = x0, i = 0; tx < x1; tx += T, i++) {
      const tw = Math.min(T, x1 - tx);
      ctx.save(); ctx.beginPath(); ctx.rect(tx, ay, tw, ah); ctx.clip();
      const topOk = spr(ctx, "r7.w_ramp_t", tx, ay - 2, T, 14);
      const midOk = spr(ctx, "r7.w_wall_f" + (i % 3), tx, ay + 10, T, ah - 8);
      if (topOk || midOk) drewAny = true;
      ctx.restore();
      sprClean(ctx, "r7.sol_bal_t", tx, ay - 8, tw, 12);
    }
    if (!drewAny) fr(ctx, P.ivory, x0, ay, pw, ah);
    else fr(ctx, "rgba(255,244,218,0.16)", x0, ay, pw, ah);

    // Blasons latéraux & liserés bronze
    sprClean(ctx, "r7.crest_w_1", x0 + (isGate ? 34 : 36), ay + 10, 16, 16);
    sprClean(ctx, "r7.crest_w_1", x1 - (isGate ? 50 : 52), ay + 10, 16, 16);
    fr(ctx, P.brLt, x0, ay, pw, 2);
    fr(ctx, P.brHi, x0, ay, pw, 1);
    fr(ctx, P.br, x0, ay + ah - 3, pw, 2);
    fr(ctx, P.ivorySh, x0, ay + ah - 1, pw, 2);
    fr(ctx, P.ivorySh, x0, ay, 2, ah);
    fr(ctx, P.ivorySh, x1 - 2, ay, 2, ah);

    // Médaillon solaire central (couronne dorée tournante + gemme turquoise lisse, zéro carré bleu)
    const p = osc(t, 1.9, isGate ? 0.6 : 0), mcy = ay + ah * 0.48;
    const rad = isGate ? 22 : 18;
    ctx.save(); ctx.translate(cx, mcy); ctx.rotate((t || 0) * (isGate ? 0.16 : 0.08));
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.2832;
      ctx.fillStyle = (i & 1) ? P.br : P.brHi;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (rad + 7), Math.sin(a) * (rad + 7));
      ctx.lineTo(Math.cos(a + 0.19) * (rad - 3), Math.sin(a + 0.19) * (rad - 3));
      ctx.lineTo(Math.cos(a - 0.19) * (rad - 3), Math.sin(a - 0.19) * (rad - 3));
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    el(ctx, P.ivorySh, cx, mcy, rad + 1, rad + 1);
    el(ctx, P.brLt, cx, mcy, rad - 1, rad - 1);
    ctx.save(); ctx.beginPath(); ctx.arc(cx, mcy, rad - 3.5, 0, 6.2832); ctx.clip();
    sprClean(ctx, "r7.crest_w_0", cx - 14, mcy - 14, 28, 28);
    ctx.restore();
    el(ctx, P.brDk, cx, mcy, isGate ? 7.5 : 5.8, isGate ? 7.5 : 5.8);
    el(ctx, P.wat, cx, mcy, isGate ? 5.6 : 4.2, isGate ? 5.6 : 4.2);
    el(ctx, "#e8fdff", cx - 1.5, mcy - 1.5, 2.0, 2.0);
    drawGlow(ctx, cx, mcy, (isGate ? 56 : 40) + p * 6, P.sunRgb, (isGate ? 0.24 : 0.18) + 0.06 * p);
    if (isGate) drawGlow(ctx, cx, mcy, 28 + p * 4, "66,198,217", 0.16 + 0.05 * p);

    // Bannières sur l'Arche Triomphale uniquement (le Grand Portail laisse respirer les hampes royales x=16/22)
    if (!isGate) {
      const sw = Math.round(Math.sin((t || 0) * 2.2) * 0.8);
      drawCleanBannerSprite(ctx, "emerald", x0 + 36 + sw, ay + ah - 3, 15, 25);
      drawCleanBannerSprite(ctx, "crimson", x1 - 51 - sw, ay + ah - 3, 15, 25);
      sprClean(ctx, "r7.em_vine_d", x0 + 2, ay + ah - 6, 15, 19);
      sprClean(ctx, "r7.em_vine_d", x1 - 17, ay + ah - 6, 15, 19);
    } else {
      sprClean(ctx, "r7.em_vine_d", x0 + 6, ay + ah - 5, 14, 18);
      sprClean(ctx, "r7.em_vine_d", x1 - 20, ay + ah - 5, 14, 18);
    }
  }

  /* === 9. AMBIANCE : ARCHES, HALOS & POUSSIÈRES D'OR SUBTILES === */
  function drawAtmosphere(rc, th) {
    if (!rc || !rc.ctx) return;
    const ctx = rc.ctx, s = rc.session, lm = s && s.landmarks;
    const w = rc.viewW || rc.VIEW_W || 448, h = rc.viewH || rc.VIEW_H || 352;
    const cx = rc.camX || 0, cy = rc.camY || 0, t = rc.t || 0;
    const p = osc(t, 2.0, 0.3);
    if (lm && lm.citadelArches) {
      for (let i = 0; i < lm.citadelArches.length; i++) {
        drawCitadelArch(ctx, lm.citadelArches[i], cx, cy, t, w);
      }
    }
    if (lm && lm.westCitadelTower) {
      const b = lm.westCitadelTower;
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y0 + 0.8) * T - cy, 80 + p * 8, "66,198,217", 0.14 + 0.04 * p);
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, b.y0 * T - cy, 42 + p * 5, P.sunRgb, 0.18 + 0.06 * p);
    }
    if (lm && lm.eastCitadelTower) {
      const b = lm.eastCitadelTower;
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y0 + 0.8) * T - cy, 80 + p * 8, "66,198,217", 0.14 + 0.04 * p);
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, b.y0 * T - cy, 42 + p * 5, P.sunRgb, 0.18 + 0.06 * p);
    }
    if (lm && lm.citadelPlaza) {
      drawGlow(ctx, (lm.citadelPlaza.x + 0.5) * T - cx, (lm.citadelPlaza.y + 0.5) * T - cy, 84 + p * 8, P.sunRgb, 0.12 + 0.04 * p);
    }
    if (lm && lm.bivouacSpot) {
      drawGlow(ctx, (lm.bivouacSpot.x + 0.5) * T - cx, (lm.bivouacSpot.y + 0.5) * T - cy, 48 + p * 6, "255,204,102", 0.16 + 0.05 * p);
    }
    if (lm && lm.citadelObelisks) {
      for (let i = 0; i < lm.citadelObelisks.length; i++) {
        const ob = lm.citadelObelisks[i], po = osc(t, 3.0, i * 0.8);
        drawGlow(ctx, (ob.x + 0.5) * T - cx, (ob.y - 0.3) * T - cy, 34 + po * 4, "66,198,217", 0.10 + 0.04 * po);
      }
    }
    if (lm && lm.moatSpouts) {
      for (let i = 0; i < lm.moatSpouts.length; i++) {
        const sp = lm.moatSpouts[i];
        drawGlow(ctx, (sp.x + 0.5) * T - cx, (sp.y + 0.7) * T - cy, 30 + p * 4, "168,240,247", 0.09 + 0.03 * p);
      }
    }
    // Fines poussières d'or solaires (douces et non encombrantes)
    for (let i = 0; i < 10; i++) {
      const sd = (i * 2654435761) >>> 0, tw = osc(t, 1.5 + (i % 4) * 0.35, sd & 63);
      if (tw < 0.34) continue;
      const x = (((sd % w) + t * (5 + (i % 3) * 2) + Math.sin(t * 1.2 + i) * 4 - cx * 0.25) % w + w) % w;
      const y = ((((sd >>> 10) % h) + t * (i % 2 === 0 ? 3 : -2) - cy * 0.25) % h + h) % h;
      ctx.fillStyle = `rgba(255,238,168,${Math.min(0.62, (tw - 0.3) * 0.85).toFixed(2)})`;
      ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
    }
    void th;
  }

  RS.registerZone("ruines_bastion", { drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere });

  WE.RUINES_PARVIS = {
    VERSION: "V8.2-v82h",
    drawMoatSpoutsInTile, drawCitadelPlazaInTile, drawBivouacHearth, drawCitadelObelisk,
    getCitadelTowerCanvas, drawArchPierTile, drawCurtainWallTile, drawCitadelArch,
    drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere
  };
})();
