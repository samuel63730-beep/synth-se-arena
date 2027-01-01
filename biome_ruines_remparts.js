/* BIOME 7 — RUINES OUBLIÉES : Z5 REMPARTS D'IVOIRE (v82f — Refonte Visuelle Ultra Soignée)
   3 bastions monumentaux symétriques (SO émeraude, SE turquoise, Tour du Signal NE dorée),
   2 courtines crénelées en calcaire ivoire, 2 arches fortifiées surplombantes alignées sur les escaliers,
   6 déversoirs turquoise, Rose des Remparts (watchPlaza) ciselée 1:1,
   6 fanaux solaires & 10 braseros animés (brazier_l_*), colonnes cannelées (w_pil_pair),
   bannières émeraude/turquoise/cramoisi bordées or. */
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

  const { spr, sprClean, ready, tileHash, drawGlow, drawShadow, getCell, isWall, getLmIndex, osc } = RH;
  const P = RS.SOLAR_PAL;
  const fr = RS.fr || ((ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); });
  const el = RS.el || ((ctx, col, cx, cy, rx, ry) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(Math.round(cx), Math.round(cy), rx, ry, 0, 0, 6.2832); ctx.fill(); });
  const inBox = RS.inBox || ((b, c, r, pad) => Boolean(b && c >= b.x0 - (pad || 0) && c <= b.x1 + (pad || 0) && r >= b.y0 - (pad || 0) && r <= b.y1 + (pad || 0)));
  const isPathTile = t => t === T_PATH || t === T_CAMP || t === T_ALTAR || t === T_BRIDGE || t === T_FOUNTAIN || t === T_PASSAGE;
  const K_BRAZ = Array.from({ length: 8 }, (_, i) => "r7.brazier_l_" + i);
  const K_WALL_F = ["r7.w_wall_f0", "r7.w_wall_f1", "r7.w_wall_f2"];
  const K_WALL_B = ["r7.w_wall_b0", "r7.w_wall_b1", "r7.w_wall_b2"];
  const watKey = t => "r7.cwat_l_c_" + (Math.floor((t || 0) * 3.2) & 3);
  const z5Wall = (s, r, c) => isWall(s, r, c) && !(RS.solarBorderExit && RS.solarBorderExit(s, r, c));

  /* === 0. CACHES PIXEL-ART PROPRES (COLONNE CANNELÉE & BANNIÈRES ÉMERAUDE/TURQUOISE) === */
  const _spriteCache = Object.create(null);

  function getSingleFlutedCol() {
    if (typeof document === "undefined" || !ready("r7.w_pil_pair")) return null;
    if (_spriteCache.col) return _spriteCache.col;
    const cv = document.createElement("canvas");
    cv.width = 16; cv.height = 48;
    const o = cv.getContext("2d");
    if (!o) return null;
    o.imageSmoothingEnabled = false;
    const tmp = document.createElement("canvas");
    tmp.width = 32; tmp.height = 48;
    const to = tmp.getContext("2d");
    if (!to) return null;
    to.imageSmoothingEnabled = false;
    if (!sprClean(to, "r7.w_pil_pair", 0, 0, 32, 48)) return null;
    // Miroir parfait de la moitié gauche (0..8) : supprime toute bavure du pilastre voisin
    o.drawImage(tmp, 0, 0, 8, 48, 0, 0, 8, 48);
    o.save();
    o.translate(16, 0);
    o.scale(-1, 1);
    o.drawImage(tmp, 0, 0, 8, 48, 0, 0, 8, 48);
    o.restore();
    _spriteCache.col = cv;
    return cv;
  }

  function getColoredBanner(variant) {
    if (variant === "crimson") return null; // utilise directement r7.rc_banner_r_0
    if (typeof document === "undefined" || !ready("r7.rc_banner_r_0")) return null;
    const key = "ban_" + variant;
    if (_spriteCache[key]) return _spriteCache[key];
    const cv = document.createElement("canvas");
    cv.width = 16; cv.height = 32;
    const o = cv.getContext("2d");
    if (!o) return null;
    o.imageSmoothingEnabled = false;
    if (!sprClean(o, "r7.rc_banner_r_0", 0, 0, 16, 32)) return null;
    const img = o.getImageData(0, 0, 16, 32);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 20) continue;
      const rr = d[i], gg = d[i + 1], bb = d[i + 2];
      // Recolore uniquement l'étoffe cramoisie (épargne l'or, le bois et les contours)
      if (rr > gg + 32 && rr > bb + 32) {
        const lum = Math.min(1, rr / 225);
        if (variant === "teal") {
          d[i] = Math.round(14 + lum * 36);
          d[i + 1] = Math.round(92 + lum * 102);
          d[i + 2] = Math.round(112 + lum * 106);
        } else {
          // Émeraude lumineux assorti à la Cité Solaire
          d[i] = Math.round(18 + lum * 38);
          d[i + 1] = Math.round(86 + lum * 106);
          d[i + 2] = Math.round(52 + lum * 64);
        }
      }
    }
    o.putImageData(img, 0, 0);
    _spriteCache[key] = cv;
    return cv;
  }

  function drawBannerSprite(ctx, variant, x, y, w, h) {
    if (variant === "crimson") {
      if (sprClean(ctx, "r7.rc_banner_r_0", x, y, w, h)) return true;
    } else {
      const cv = getColoredBanner(variant);
      if (cv) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(cv, 0, 0, 16, 32, Math.round(x), Math.round(y), Math.round(w), Math.round(h));
        return true;
      }
    }
    // Repli propre si sprite pas encore prêt
    const col = variant === "teal" ? P.wat : variant === "emerald" ? P.em : P.terra;
    fr(ctx, P.brDk, x + w * 0.44, y, 2, h);
    fr(ctx, P.brLt, x + w * 0.25, y + 2, w * 0.5, 2);
    fr(ctx, col, x + w * 0.22, y + 4, w * 0.56, h * 0.62);
    fr(ctx, P.brLt, x + w * 0.22, y + 4, 1, h * 0.62);
    fr(ctx, P.brLt, x + w * 0.78 - 1, y + 4, 1, h * 0.62);
    return true;
  }

  /* Motif de créneaux en calcaire ivoire ciselé */
  function drawMerlons(ctx, x, y, width, merlonW, gapW, h) {
    const step = merlonW + gapW;
    fr(ctx, "rgba(74,60,44,0.28)", x, y + 2, width, h - 2);
    for (let mx = x; mx < x + width; mx += step) {
      const mw = Math.min(merlonW, x + width - mx);
      if (mw < 3) break;
      fr(ctx, P.ivorySh, mx, y, mw, h);
      fr(ctx, "#dfd4bc", mx + 1, y + 1, mw - 2, h - 2);
      fr(ctx, "#f4ecda", mx + 1, y + 1, mw - 2, 3);
      fr(ctx, "rgba(122,104,78,0.45)", mx + 1, y + h - 3, mw - 2, 2);
      fr(ctx, P.brLt, mx + 1, y + h - 2, mw - 2, 1);
    }
  }

  function drawTintedSprite(ctx, key, x, y, tw, th, tint, topFrac) {
    if (typeof document === "undefined" || !ready(key)) return false;
    const tc = document.createElement("canvas");
    tc.width = tw; tc.height = th;
    const to = tc.getContext("2d");
    if (!to) return false;
    to.imageSmoothingEnabled = false;
    if (!sprClean(to, key, 0, 0, tw, th)) return false;
    if (tint) {
      to.globalCompositeOperation = "source-atop";
      to.fillStyle = tint;
      to.fillRect(0, 0, tw, Math.floor(th * (topFrac || 1)));
      to.globalCompositeOperation = "destination-in";
      sprClean(to, key, 0, 0, tw, th);
      to.globalCompositeOperation = "source-over";
    }
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(tc, Math.round(x), Math.round(y));
    return true;
  }

  /* === 1. DÉVERSOIRS TURQUOISE DES DOUVES D'IVOIRE === */
  function drawMoatSpoutsInTile(ctx, sx, sy, r, c, t, spouts) {
    if (!spouts || !spouts.length) return;
    for (let i = 0; i < spouts.length; i++) {
      const sp = spouts[i];
      if (sp.x !== c || sp.y !== r) continue;
      const p = osc(t, 3.2, i * 1.15);
      const flow = ((t || 0) * 30 + i * 7) % 16;
      // Cadre en calcaire ivoire & bouche à grille sur la margelle Nord
      fr(ctx, P.ivorySh, sx + 5, sy, 22, 10);
      fr(ctx, P.ivory, sx + 6, sy, 20, 8);
      ctx.save(); ctx.beginPath(); ctx.rect(sx + 7, sy + 1, 18, 7); ctx.clip();
      if (!sprClean(ctx, "r7.cgrate_w_1", sx + 4, sy - 3, 24, 14)) {
        fr(ctx, P.watDeep, sx + 7, sy + 1, 18, 7);
      }
      ctx.restore();
      sprClean(ctx, "r7.crest_w_1", sx + 11, sy - 2, 10, 9);
      fr(ctx, P.brLt, sx + 6, sy, 20, 1);
      // Chute d'eau turquoise animée
      const wk = watKey(t);
      ctx.save(); ctx.beginPath(); ctx.rect(sx + 10, sy + 5, 12, 19); ctx.clip();
      if (!spr(ctx, wk, sx, sy + 5 + flow - 16, T, T)) fr(ctx, P.wat, sx + 10, sy + 5, 12, 19);
      spr(ctx, wk, sx, sy + 5 + flow, T, T);
      fr(ctx, "rgba(168,240,247,0.48)", sx + 12, sy + 5, 8, 19);
      fr(ctx, "rgba(255,255,255,0.88)", sx + 14, sy + 5 + flow * 0.85, 4, 5);
      fr(ctx, "rgba(255,255,255,0.55)", sx + 12, sy + 6, 1, 16);
      ctx.restore();
      // Écume & ondes concentriques
      el(ctx, `rgba(224,252,255,${(0.66 + 0.24 * p).toFixed(2)})`, sx + 16, sy + 24, 9 + p * 2, 4 + p);
      el(ctx, "#ffffff", sx + 16, sy + 23, 4.5, 2.2);
      ctx.strokeStyle = `rgba(168,240,247,${(0.32 + 0.24 * p).toFixed(2)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(sx + 16, sy + 24, 12 + p * 3.0, 5.2 + p * 1.1, 0, 0, 6.2832); ctx.stroke();
    }
  }

  /* === 2. SOL : EAU TURQUOISE DES DOUVES & OMBRES SOUS PONTS === */
  function drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, th) {
    if (tile !== T_HAZARD) return false;
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    RS.drawSolarWater(ctx, sx, sy, r, c, t, nb, th, s);
    fr(ctx, "rgba(10,72,88,0.12)", sx, sy, T, T);
    const h = tileHash(r, c, 541);
    if ((r + c) % 2 === 0) {
      const drift = ((t || 0) * 14 + (h % 20)) % 32;
      const ly = sy + 8 + (h % 14);
      fr(ctx, "rgba(168,240,247,0.22)", sx + drift, ly, Math.min(9, T - drift), 1.5);
      if (h % 3 === 0) fr(ctx, "rgba(255,240,184,0.18)", sx + ((drift + 11) % 28), ly - 2, 4, 1);
    }
    if (s && getCell(s, r - 1, c) === T_BRIDGE) {
      fr(ctx, "rgba(8,40,54,0.42)", sx, sy, T, 7);
      fr(ctx, "rgba(15,109,130,0.20)", sx, sy + 7, T, 4);
    }
    if (s && getCell(s, r, c - 1) === T_BRIDGE) {
      fr(ctx, "rgba(8,40,54,0.32)", sx, sy, 5, T);
      fr(ctx, "rgba(15,109,130,0.16)", sx + 5, sy, 4, T);
    }
    if (lm && lm.moatSpouts) drawMoatSpoutsInTile(ctx, sx, sy, r, c, t, lm.moatSpouts);
    return true;
  }

  /* === 3. ROSE DES REMPARTS (ESPLANADE DES GUETTEURS) — RENDU NET 1:1 === */
  function drawWatchPlazaInTile(ctx, sx, sy, r, c, t, wp) {
    const rPx = (wp.r || 3.1) * T;
    if (Math.hypot(c - wp.x, r - wp.y) * T > rPx + T) return;
    const cx = sx + (wp.x - c) * T + 16, cy = sy + (wp.y - r) * T + 16;
    const p = osc(t, 2.0, 0.2), rf = Math.floor((t || 0) * 3.5) & 3;
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();

    // Ombre d'encastrement douce & disque pavé net à l'échelle 1:1 (zéro étirement!)
    el(ctx, "rgba(68,54,36,0.28)", cx, cy + 2, rPx + 2, rPx + 2);
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rPx, 0, 6.2832); ctx.clip();
    el(ctx, "#ece3cd", cx, cy, rPx, rPx);
    const ox0 = Math.floor((cx - rPx) / T) * T, oy0 = Math.floor((cy - rPx) / T) * T;
    ctx.globalAlpha = 0.34;
    for (let py = oy0; py < cy + rPx; py += T) {
      for (let px = ox0; px < cx + rPx; px += T) spr(ctx, "r7.sol_light_c", px, py, T, T);
    }
    ctx.globalAlpha = 1;
    el(ctx, "rgba(255,248,224,0.28)", cx, cy, rPx, rPx);
    el(ctx, "rgba(208,186,142,0.34)", cx, cy, rPx * 0.72, rPx * 0.72);
    el(ctx, "rgba(248,238,214,0.48)", cx, cy, rPx * 0.56, rPx * 0.56);
    ctx.restore();

    // Double bordure sculptée pierre + laiton
    ctx.strokeStyle = P.ivorySh; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 2.5, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brDk; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 2.5, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 2.5, 0, 6.2832); ctx.stroke();

    // 24 graduations horaires en laiton sur la couronne externe
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * 6.2832, maj = i % 6 === 0, mid = i % 3 === 0;
      const r0 = rPx * (maj ? 0.79 : mid ? 0.83 : 0.87), r1 = rPx * 0.93;
      ctx.strokeStyle = maj ? P.brHi : P.brDk;
      ctx.lineWidth = maj ? 2.4 : 1.1;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.stroke();
    }

    // Rigole circulaire turquoise animée & nette
    const watR = rPx * 0.69;
    ctx.strokeStyle = P.ivorySh; ctx.lineWidth = 11.5;
    ctx.beginPath(); ctx.arc(cx, cy, watR, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.watDeep; ctx.lineWidth = 8.5;
    ctx.beginPath(); ctx.arc(cx, cy, watR, 0, 6.2832); ctx.stroke();
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, watR + 3.2, 0, 6.2832);
    ctx.arc(cx, cy, watR - 3.2, 0, 6.2832, true);
    ctx.clip();
    const wk = watKey(t), off = ((t || 0) * 12) % T;
    spr(ctx, wk, sx, sy + off - T, T, T);
    spr(ctx, wk, sx, sy + off, T, T);
    fr(ctx, "rgba(16,136,162,0.28)", sx, sy, T, T);
    ctx.restore();
    ctx.strokeStyle = `rgba(128,228,242,${(0.42 + 0.24 * p).toFixed(2)})`; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(cx, cy, watR, 0, 6.2832); ctx.stroke();

    // 4 petits ponts-blasons cardinaux 1:1 (netteté absolue!)
    const card = [[0, -1, "r7.crest_w_0"], [1, 0, "r7.crest_w_1"], [0, 1, "r7.crest_w_2"], [-1, 0, "r7.crest_w_3"]];
    for (let i = 0; i < 4; i++) {
      const mx = cx + card[i][0] * watR, my = cy + card[i][1] * watR;
      el(ctx, P.ivorySh, mx, my, 10, 10);
      fr(ctx, P.ivoryHi, mx - 8, my - 8, 16, 16);
      sprClean(ctx, card[i][2], mx - 8, my - 8, 16, 16);
      ctx.strokeStyle = P.brLt; ctx.lineWidth = 1;
      ctx.strokeRect(Math.round(mx - 8) + 0.5, Math.round(my - 8) + 0.5, 15, 15);
    }

    // 8 rayons solaires dorés ciselés
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.2832, maj = i % 2 === 0;
      const r0 = rPx * 0.25, r1 = rPx * (maj ? 0.61 : 0.57);
      ctx.strokeStyle = maj ? P.brDk : P.br;
      ctx.lineWidth = maj ? 3.0 : 1.6;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.stroke();
      ctx.strokeStyle = maj ? P.brHi : P.brLt;
      ctx.lineWidth = maj ? 1.2 : 0.8;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.stroke();
    }

    // Bague d'astrolabe tournante en laiton avec cabochons or & turquoise
    ctx.save(); ctx.translate(cx, cy); ctx.rotate((t || 0) * 0.22);
    ctx.strokeStyle = P.br; ctx.lineWidth = 2.0;
    ctx.setLineDash([7, 5]);
    ctx.beginPath(); ctx.arc(0, 0, rPx * 0.44, 0, 6.2832); ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 6.2832, bx = Math.cos(a) * rPx * 0.44, by = Math.sin(a) * rPx * 0.44;
      el(ctx, P.brDk, bx, by, 3.6, 3.6);
      el(ctx, i % 2 === 0 ? P.brHi : P.watLt, bx, by, 2.0, 2.0);
    }
    ctx.restore();

    // Dais solaire central à l'échelle native r7.sol_dais_sm (48×48) + rune ailée
    const cr = 24;
    el(ctx, "rgba(68,54,36,0.32)", cx, cy + 2, cr + 2, cr + 2);
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, cr, 0, 6.2832); ctx.clip();
    if (!sprClean(ctx, "r7.sol_dais_sm", cx - cr, cy - cr, cr * 2, cr * 2)) el(ctx, P.ivoryHi, cx, cy, cr, cr);
    ctx.restore();
    ctx.strokeStyle = P.brDk; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(cx, cy, cr, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(cx, cy, cr, 0, 6.2832); ctx.stroke();
    if (!sprClean(ctx, "r7.rune_wing_lit_" + rf, cx - 12, cy - 12, 24, 24)) {
      el(ctx, P.em, cx, cy, 10, 10);
    }
    drawGlow(ctx, cx, cy, rPx * 0.44, P.sunRgb, 0.14 + 0.06 * p);
    drawGlow(ctx, cx, cy, rPx * 0.28, "66,198,217", 0.09 + 0.04 * p);
    ctx.restore();
  }

  /* === 4. FANAUX SOLAIRES, BRASEROS, COLONNES CANNELÉES & BANNIÈRES Z5 === */
  function drawSignalBeacon(ctx, sx, sy, r, c, t) {
    const p = osc(t, 4.2, c * 0.9 + r * 0.6);
    const bf = (Math.floor((t || 0) * 8) + r * 3 + c) & 7;
    drawShadow(ctx, sx + 16, sy + 27, 12, 5.5, 0.30);
    // Piédestal étagé calcaire ivoire & laiton
    fr(ctx, P.ivorySh, sx + 5, sy + 21, 22, 7);
    fr(ctx, P.ivoryDk, sx + 6, sy + 20, 20, 6);
    fr(ctx, P.ivoryHi, sx + 6, sy + 19, 20, 2);
    fr(ctx, P.brDk, sx + 8, sy + 15, 16, 5);
    fr(ctx, P.brLt, sx + 7, sy + 14, 18, 2);
    // Vrai brasero enflammé r7.brazier_l_* (16×32 net)
    if (!sprClean(ctx, K_BRAZ[bf], sx + 4, sy - 20, 24, 42)) {
      fr(ctx, P.brDk, sx + 9, sy - 2, 14, 16);
      el(ctx, "#ffc44c", sx + 16, sy - 2, 6, 8);
    }
    el(ctx, `rgba(255,214,108,${(0.42 + 0.22 * p).toFixed(2)})`, sx + 16, sy - 3, 5 + p, 6 + p);
    drawGlow(ctx, sx + 16, sy - 2, 30 + p * 6, "255,212,108", 0.24 + 0.08 * p);
  }

  function drawRempartBrazier(ctx, sx, sy, r, c, t) {
    const f = (Math.floor((t || 0) * 8) + r * 3 + c) & 7, p = osc(t, 4.8, r * 0.9 + c * 0.7);
    drawShadow(ctx, sx + 16, sy + 27, 11, 4.8, 0.28);
    fr(ctx, P.ivorySh, sx + 6, sy + 23, 20, 5);
    fr(ctx, P.ivoryHi, sx + 7, sy + 22, 18, 2);
    if (!sprClean(ctx, K_BRAZ[f], sx + 5, sy - 14, 22, 40)) {
      fr(ctx, P.brDk, sx + 9, sy + 13, 14, 10);
      el(ctx, "#ffc44c", sx + 16, sy + 6, 5.5, 7);
    }
    el(ctx, `rgba(255,204,88,${(0.38 + 0.22 * p).toFixed(2)})`, sx + 16, sy + 2, 4.5 + p, 5.5 + p);
    drawGlow(ctx, sx + 16, sy + 3, 24 + p * 5, "255,204,96", 0.20 + 0.08 * p);
  }

  function drawRempartPillar(ctx, sx, sy, r, c) {
    drawShadow(ctx, sx + 16, sy + 28, 12, 5.2, 0.30);
    const col = getSingleFlutedCol();
    // Socle ivoire ciselé
    fr(ctx, P.ivorySh, sx + 5, sy + 24, 22, 5);
    fr(ctx, P.ivoryHi, sx + 6, sy + 22, 20, 3);
    fr(ctx, P.brLt, sx + 6, sy + 24, 20, 1);
    if (col) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(col, 0, 0, 16, 48, Math.round(sx + 7), Math.round(sy - 20), 18, 46);
      fr(ctx, "rgba(255,244,216,0.16)", sx + 7, sy - 20, 18, 46);
    } else {
      fr(ctx, P.ivoryDk, sx + 9, sy - 14, 14, 38);
      fr(ctx, P.ivoryHi, sx + 7, sy - 16, 18, 5);
      fr(ctx, P.brLt, sx + 7, sy - 12, 18, 2);
    }
    void r; void c;
  }

  function drawRempartBanner(ctx, sx, sy, r, c, t, it) {
    const sw = Math.round(Math.sin((t || 0) * 2.4 + c * 0.9) * 1.0);
    const variant = it && it.color === "emerald" ? "emerald" : it && it.color === "teal" ? "teal" : "crimson";
    drawShadow(ctx, sx + 16, sy + 28, 8, 3, 0.26);
    fr(ctx, P.ivorySh, sx + 12, sy + 25, 8, 4);
    fr(ctx, P.brDk, sx + 15, sy - 10, 2, 36);
    fr(ctx, P.brLt, sx + 13, sy - 11, 6, 2);
    drawBannerSprite(ctx, variant, sx + 6 + sw, sy - 7, 20, 32);
    void r;
  }

  const RS_DELEGATE = {
    brokenColumns: (ctx, sx, sy, r, c) => RS.drawSolarBrokenCol(ctx, sx, sy, r, c),
    statues: (ctx, sx, sy, r, c, t) => RS.drawSolarStatue(ctx, sx, sy, r, c, t),
    lanterns: (ctx, sx, sy, r, c, t) => RS.drawSolarLantern(ctx, sx, sy, r, c, t),
    fences: (ctx, sx, sy, r, c, t, it, idx) => RS.drawSolarFence(ctx, sx, sy, r, c, idx),
    trees: (ctx, sx, sy, r, c) => RS.drawSolarTree(ctx, sx, sy, r, c),
    signs: (ctx, sx, sy, r, c) => RS.drawSolarSign(ctx, sx, sy, r, c),
    props: (ctx, sx, sy, r, c, t, it) => RS.drawSolarProp(ctx, sx, sy, r, c, t, it)
  };

  function drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th) {
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    if (lm && lm.watchPlaza && isPathTile(tile)) drawWatchPlazaInTile(ctx, sx, sy, r, c, t, lm.watchPlaza);
    let drewBeacon = false;
    if (lm && lm.signalBeacons) {
      for (let i = 0; i < lm.signalBeacons.length; i++) {
        const sb = lm.signalBeacons[i];
        if (sb && sb.x === c && sb.y === r) { drawSignalBeacon(ctx, sx, sy, r, c, t); drewBeacon = true; }
      }
    }
    const idx = getLmIndex(s);
    const list = idx && idx.byKey[c + "," + r];
    let hasCustom = false;
    if (list) {
      for (let i = 0; i < list.length; i++) {
        const tp = list[i].type;
        if (tp === "pillars" || tp === "braziers" || tp === "banners") { hasCustom = true; break; }
      }
    }
    if (hasCustom) {
      if (lm && Array.isArray(lm.trees)) {
        for (let i = 0; i < lm.trees.length; i++) {
          const tr = lm.trees[i];
          if (tr && tr.x === c && tr.y === r) RS.drawSolarTree(ctx, sx, sy, r, c);
        }
      }
      for (let i = 0; i < list.length; i++) {
        const entry = list[i];
        if (entry.type === "pillars") drawRempartPillar(ctx, sx, sy, r, c);
        else if (entry.type === "braziers") drawRempartBrazier(ctx, sx, sy, r, c, t);
        else if (entry.type === "banners") drawRempartBanner(ctx, sx, sy, r, c, t, entry.item);
        else if (RS_DELEGATE[entry.type]) RS_DELEGATE[entry.type](ctx, sx, sy, r, c, t, entry.item, idx);
      }
      return true;
    }
    void th;
    return drewBeacon;
  }

  /* === 5. TOURS-BASTIONS EN CALCAIRE IVOIRE & BRONZE (OFFSCREEN 128×128) === */
  const _bastionCache = Object.create(null);

  function getBastionTowerCanvas(b, variant) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const rdy = (ready("r7.w_wall_f0") && ready("r7.w_wall_b0") && ready("r7.w_tower_full") && ready("r7.w_tower_rim") &&
      ready("r7.w_pil_pair") && ready("r7.cdoor_w_c") && ready("r7.cgrate_w_c") && ready("r7.w_bwin_0") &&
      ready("r7.crest_w_0") && ready("r7.em_vine_l")) ? 1 : 0;
    const sig = `bt_v82g_${variant}_${b.x0},${b.y0},${b.x1},${b.y1},${rdy}`;
    if (_bastionCache[variant] && _bastionCache[variant].sig === sig) return _bastionCache[variant].canvas;
    if (!rdy) return null;

    const cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    const o = cv.getContext("2d");
    if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5), isSignal = variant === "ne";

    // 1. Terrasse haute pleine (élimine toute marge blanche/transparente aux angles supérieurs)
    for (let tx = 0; tx < w; tx += 32) {
      spr(o, K_WALL_B[(tx / 32 | 0) % 3], tx, 0, 32, 32);
    }
    fr(o, "rgba(62,48,34,0.22)", 0, 0, w, 24);
    fr(o, "rgba(255,244,218,0.16)", 0, 2, w, 2);
    fr(o, P.ivorySh, 0, 0, w, 2);
    fr(o, P.ivorySh, 0, 0, 3, h);
    fr(o, P.ivorySh, w - 3, 0, 3, h);

    // 2. Maçonnerie de façade en calcaire ivoire ensoleillé
    for (let ty = 32; ty < h; ty += 32) {
      for (let tx = 0; tx < w; tx += 32) {
        const ki = ((tx / 32 | 0) + (ty / 32 | 0)) % 3;
        spr(o, ty < 64 ? K_WALL_B[ki] : K_WALL_F[ki], tx, ty, 32, 32);
      }
    }
    fr(o, "rgba(255,244,218,0.20)", 0, 24, w, h - 24);
    // Corniche crénelée sculptée sur toute la largeur du bastion
    fr(o, P.ivorySh, 0, 24, w, 14);
    fr(o, "#e2d7be", 2, 26, w - 4, 11);
    drawMerlons(o, 3, 19, w - 6, 14, 5, 13);
    fr(o, P.ivoryHi, 2, 37, w - 4, 1);
    fr(o, P.brLt, 2, 38, w - 4, 2);
    fr(o, "rgba(58,44,30,0.38)", 2, 40, w - 4, 3);

    // 3. Joues latérales fortifiées & corniche médiane
    fr(o, P.ivorySh, 0, 0, 3, h);
    fr(o, P.ivorySh, w - 3, 0, 3, h);
    fr(o, P.ivoryHi, 3, 40, 2, h - 43);
    fr(o, P.ivoryDk, w - 5, 40, 2, h - 43);
    fr(o, P.br, 3, 74, w - 6, 2);
    fr(o, P.ivoryHi, 3, 72, w - 6, 2);

    // 4. Tourelle centrale monumentale (dôme 3D émeraude/turquoise SO/SE, foyer doré NE)
    const tw = 48, th = 72, tx = cx - 24, ty = 2;
    if (isSignal) {
      drawTintedSprite(o, "r7.w_tower_rim", tx, ty, tw, th, "rgba(255,222,126,0.24)", 0.45);
      el(o, P.brDk, cx, 16, 19, 10);
      el(o, P.brLt, cx, 15, 16, 8);
      el(o, "#3d2815", cx, 15, 12, 6);
    } else {
      const d0 = variant === "se" ? "#0d4f60" : "#144830";
      const d1 = variant === "se" ? "#167d96" : "#22744d";
      const d2 = variant === "se" ? "#2fb2cf" : "#3ca870";
      const d3 = variant === "se" ? "#7ce0f0" : "#7ad9a4";
      drawTintedSprite(o, "r7.w_tower_full", tx, ty, tw, th, variant === "se" ? "rgba(42,188,214,0.22)" : "rgba(46,168,108,0.20)", 0.35);
      // Dôme circulaire à degrés 3D (ombre -> corps -> reflet -> épi doré)
      el(o, P.ivorySh, cx, 20, 22, 10);
      el(o, d0, cx, 18, 21, 9);
      el(o, d1, cx, 16, 18, 8);
      el(o, d2, cx - 1, 13, 13, 6);
      el(o, d3, cx - 3, 11, 7, 3.5);
      fr(o, P.brDk, cx - 2, 2, 4, 10);
      fr(o, P.brLt, cx - 1, 2, 2, 10);
      el(o, P.brDk, cx, 2, 4, 4);
      el(o, P.brHi, cx - 1, 1, 2.5, 2.5);
    }

    // 5. Façades : 2 pilastres cannelés symétriques (w_pil_pair!), meurtrières sans sticker blanc & portail
    const col = getSingleFlutedCol();
    if (col) {
      o.imageSmoothingEnabled = false;
      o.drawImage(col, 0, 0, 16, 48, 5, h - 53, 16, 50);
      o.drawImage(col, 0, 0, 16, 48, w - 21, h - 53, 16, 50);
      fr(o, "rgba(255,244,218,0.14)", 5, h - 53, 16, 50);
      fr(o, "rgba(255,244,218,0.14)", w - 21, h - 53, 16, 50);
    }
    // 2 meurtrières à barreaux intégrées directement dans la brique (zéro fond blanc carré!)
    const wk = variant === "se" ? "r7.w_bwin_2" : "r7.w_bwin_0";
    [19, w - 35].forEach(wx => {
      fr(o, "rgba(62,48,34,0.34)", wx + 1, 47, 14, 18);
      sprClean(o, wk, wx, 48, 16, 16);
      fr(o, P.ivoryHi, wx + 2, 46, 12, 1);
      fr(o, P.ivoryHi, wx - 1, 64, 18, 2);
      fr(o, P.brLt, wx, 66, 16, 1);
    });

    // Portail fortifié propre (cdoor_w_c SO/SE, cgrate_w_c NE)
    const gk = isSignal ? "r7.cgrate_w_c" : "r7.cdoor_w_c";
    sprClean(o, gk, cx - 24, h - 34, 48, 32);
    // Blason sculpté net au-dessus du portail
    const crestKey = variant === "sw" ? "r7.crest_w_0" : variant === "se" ? "r7.crest_w_1" : "r7.crest_w_2";
    el(o, P.ivorySh, cx, h - 42, 10.5, 10.5);
    fr(o, P.ivoryDk, cx - 9, h - 51, 18, 18);
    sprClean(o, crestKey, cx - 8, h - 50, 16, 16);
    o.strokeStyle = P.brLt; o.lineWidth = 1.2;
    o.strokeRect(cx - 9, h - 51, 18, 18);

    // Touche discrète de lierre émeraude sur les angles supérieurs bas
    sprClean(o, "r7.em_vine_l", 4, 41, 14, 16);
    sprClean(o, "r7.em_vine_d", w - 18, 41, 14, 16);

    // Assise de pierre sombre ancrée solidement au sol
    fr(o, P.ivoryDk, 0, h - 4, w, 2);
    fr(o, P.ivorySh, 0, h - 2, w, 2);
    _bastionCache[variant] = { sig, canvas: cv };
    return cv;
  }

  /* === 6. PILIERS D'ARCHE, COURTINES CRÉNELÉES & MURS EXTÉRIEURS D'IVOIRE === */
  function findArchPier(s, r, c) {
    const ar = s && s.landmarks && s.landmarks.rampartArches;
    if (!ar) return null;
    for (let i = 0; i < ar.length; i++) {
      if (inBox(ar[i].leftPier, c, r, 0)) return { side: "L", box: ar[i].leftPier, style: ar[i].style };
      if (inBox(ar[i].rightPier, c, r, 0)) return { side: "R", box: ar[i].rightPier, style: ar[i].style };
    }
    return null;
  }

  function drawArchPierTile(ctx, sx, sy, r, c, pr, t) {
    const b = pr.box, isBot = r === b.y1, isTop = r === b.y0;
    const isInner = pr.side === "L" ? c === b.x1 : c === b.x0;
    fr(ctx, P.ivoryDk, sx, sy, T, T);
    if (!spr(ctx, isBot ? "r7.w_wall_f1" : isTop ? "r7.w_wall_b1" : "r7.w_wall_f1", sx, sy, T, T)) {
      fr(ctx, P.ivory, sx, sy, T, T);
    }
    fr(ctx, "rgba(255,244,218,0.22)", sx, sy, T, T);

    if (isTop) {
      fr(ctx, P.ivorySh, sx, sy, T, 3);
      fr(ctx, "#eee5d0", sx, sy + 3, T, T - 7);
      ctx.save(); ctx.globalAlpha = 0.28; spr(ctx, "r7.sol_light_c", sx, sy, T, T); ctx.restore();
      drawMerlons(ctx, sx + 1, sy + 2, T - 2, 12, 6, 11);
      fr(ctx, P.brLt, sx, sy + T - 3, T, 2);
      fr(ctx, P.ivorySh, sx, sy + T - 1, T, 1);
    } else if (isBot) {
      fr(ctx, P.ivoryHi, sx, sy, T, 2);
      fr(ctx, P.brLt, sx, sy + 2, T, 1);
      const col = getSingleFlutedCol();
      if (isInner && col) {
        ctx.imageSmoothingEnabled = false;
        const cxCol = pr.side === "L" ? sx + 10 : sx + 4;
        ctx.drawImage(col, 0, 0, 16, 48, Math.round(cxCol), Math.round(sy - 4), 18, 34);
        fr(ctx, "rgba(255,244,218,0.14)", cxCol, sy - 4, 18, 34);
      }
      fr(ctx, P.br, isInner ? (pr.side === "L" ? sx + T - 3 : sx) : sx, sy, isInner ? 3 : 0, T);
      fr(ctx, P.ivorySh, sx, sy + T - 3, T, 3);
      if (isInner) {
        const p = osc(t, 2.3, pr.side === "L" ? 0 : 1.4);
        drawGlow(ctx, sx + 16, sy + 12, 16 + p * 3, pr.style === "north" ? "66,198,217" : P.sunRgb, 0.16 + 0.06 * p);
      }
    }
    return true;
  }

  function drawCurtainWallTile(ctx, sx, sy, r, c, cw) {
    const h = tileHash(r, c, 811);
    if (r === cw.y0) {
      // Chemin de ronde crénelé en calcaire ivoire texturé (sol_light_c subtil)
      fr(ctx, P.ivoryMid, sx, sy, T, T);
      spr(ctx, K_WALL_B[h % 3], sx, sy, T, T);
      fr(ctx, "rgba(255,246,222,0.20)", sx, sy, T, T);
      fr(ctx, "#ece3cd", sx, sy + 14, T, 14);
      ctx.save(); ctx.beginPath(); ctx.rect(sx, sy + 14, T, 14); ctx.clip();
      ctx.globalAlpha = 0.36; spr(ctx, "r7.sol_light_c", sx, sy, T, T); ctx.restore();
      fr(ctx, "rgba(128,110,82,0.20)", sx + (h % 14), sy + 15, 1, 12);
      drawMerlons(ctx, sx, sy + 1, T, 12, 4, 12);
      fr(ctx, P.ivoryHi, sx, sy + T - 4, T, 1);
      fr(ctx, P.brLt, sx, sy + T - 3, T, 2);
      fr(ctx, P.ivorySh, sx, sy + T - 1, T, 1);
    } else {
      // Face Sud de courtine : pierre chaude éclaircie + meurtrières intégrées sans sticker blanc
      fr(ctx, P.ivorySh, sx, sy, T, T);
      if (!spr(ctx, K_WALL_F[h % 3], sx, sy, T, T)) fr(ctx, P.ivoryMid, sx, sy, T, T);
      fr(ctx, "rgba(252,242,216,0.22)", sx, sy, T, T);
      fr(ctx, "rgba(58,44,30,0.24)", sx, sy, T, 3);
      fr(ctx, P.brLt, sx, sy, T, 1);
      fr(ctx, P.ivoryDk, sx, sy + T - 4, T, 2);
      fr(ctx, P.ivorySh, sx, sy + T - 2, T, 2);
      if (c % 3 === 1) {
        fr(ctx, "rgba(62,48,34,0.32)", sx + 9, sy + 5, 14, 18);
        sprClean(ctx, (c % 6 === 1) ? "r7.w_bwin_0" : "r7.w_bwin_2", sx + 8, sy + 6, 16, 16);
        fr(ctx, P.ivoryHi, sx + 10, sy + 4, 12, 1);
        fr(ctx, P.ivoryHi, sx + 7, sy + 22, 18, 2);
        fr(ctx, P.brLt, sx + 8, sy + 24, 16, 1);
      } else if (c % 6 === 4) {
        sprClean(ctx, (c % 12 === 4) ? "r7.crest_w_1" : "r7.crest_w_4", sx + 8, sy + 7, 16, 16);
      } else if (h % 7 === 0) {
        sprClean(ctx, (h & 1) ? "r7.em_vine_l" : "r7.em_vine_d", sx + 6 + (h % 8), sy + 1, 16, 18);
      }
    }
    return true;
  }

  /* Murs périmétriques lumineux en calcaire ivoire (cohérence Remparts d'Ivoire) */
  function drawIvoryOuterWall(ctx, sx, sy, r, c, s) {
    if (s && RS.solarBorderExit && RS.solarBorderExit(s, r, c)) return false;
    const nW = s ? z5Wall(s, r - 1, c) : true;
    const sW = s ? z5Wall(s, r + 1, c) : true;
    const s2W = s ? z5Wall(s, r + 2, c) : sW;
    const wW = s ? z5Wall(s, r, c - 1) : true;
    const eW = s ? z5Wall(s, r, c + 1) : true;
    const h = tileHash(r, c, 947);
    const wv = Math.sin(r * 0.16 + c * 0.14) * 0.5 + 0.5;
    fr(ctx, P.ivorySh, sx, sy, T, T);
    if (!sW) {
      spr(ctx, K_WALL_F[h % 3], sx, sy, T, T);
      fr(ctx, "rgba(255,244,218,0.22)", sx, sy, T, T);
      fr(ctx, P.ivoryHi, sx, sy, T, 2);
      fr(ctx, "rgba(184,137,61,0.52)", sx, sy + 2, T, 1);
      fr(ctx, "rgba(58,46,34,0.36)", sx, sy + T - 3, T, 3);
      if (h % 6 === 0) sprClean(ctx, "r7.em_vine_d", sx + (h % 10) + 2, sy + 2, 16, 18);
      if (!wW) fr(ctx, "rgba(58,46,34,0.36)", sx, sy, 2, T);
      if (!eW) fr(ctx, "rgba(58,46,34,0.36)", sx + T - 2, sy, 2, T);
    } else if (!s2W) {
      spr(ctx, K_WALL_B[h % 3], sx, sy, T, T);
      fr(ctx, "rgba(252,240,214,0.16)", sx, sy, T, T);
      fr(ctx, "rgba(74,60,44,0.10)", sx, sy, T, T);
      if (!wW) { fr(ctx, P.ivoryHi, sx, sy, 2, T); fr(ctx, "rgba(58,46,34,0.28)", sx + 2, sy, 1, T); }
      if (!eW) fr(ctx, P.ivoryDk, sx + T - 2, sy, 2, T);
    } else if (!nW || !wW || !eW) {
      spr(ctx, K_WALL_B[h % 3], sx, sy, T, T);
      fr(ctx, "rgba(236,222,194,0.08)", sx, sy, T, T);
      fr(ctx, "rgba(52,40,28,0.16)", sx, sy, T, T);
      if (!nW) { fr(ctx, P.ivoryHi, sx, sy, T, 2); fr(ctx, "rgba(52,40,28,0.28)", sx, sy + 2, T, 2); }
      if (!wW) { fr(ctx, P.ivoryHi, sx, sy, 2, T); fr(ctx, "rgba(52,40,28,0.24)", sx + 2, sy, 1, T); }
      if (!eW) { fr(ctx, P.ivoryDk, sx + T - 3, sy, 3, T); fr(ctx, "rgba(52,40,28,0.30)", sx + T - 1, sy, 1, T); }
    } else {
      spr(ctx, K_WALL_B[h % 3], sx, sy, T, T);
      const shade = 0.14 + wv * 0.10 + (h % 5) * 0.012;
      fr(ctx, `rgba(48,38,28,${shade.toFixed(2)})`, sx, sy, T, T);
    }
    return true;
  }

  function drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) {
    const lm = s && s.landmarks;
    if (!lm) return false;
    const bastions = [
      { b: lm.southWestBastion, v: "sw", ban: "emerald" },
      { b: lm.southEastBastion, v: "se", ban: "teal" },
      { b: lm.northEastBastion, v: "ne", ban: "crimson" }
    ];
    for (let i = 0; i < bastions.length; i++) {
      const it = bastions[i];
      if (it.b && inBox(it.b, c, r, 0)) {
        const b = it.b, cv = getBastionTowerCanvas(b, it.v);
        if (cv) {
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(cv, (c - b.x0) * T, (r - b.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
        } else {
          spr(ctx, K_WALL_F[(r + c) % 3], sx, sy, T, T);
          fr(ctx, "rgba(255,244,218,0.22)", sx, sy, T, T);
        }
        // Bannières émeraude/turquoise/cramoisi nettes sur les angles bas des bastions
        if (r === b.y1 - 1 && (c === b.x0 || c === b.x1)) {
          const sw = Math.round(Math.sin((t || 0) * 2.3 + c * 0.8 + i) * 0.9);
          drawBannerSprite(ctx, it.ban, sx + 6 + sw, sy + 2, 20, 30);
        }
        // Grand brasero doré animé au sommet de la Tour du Signal NE
        if (it.v === "ne" && r === b.y0 && (c === b.x0 + 1 || c === b.x0 + 2)) {
          const bf = (Math.floor((t || 0) * 8) + c * 3) & 7, p = osc(t, 4.8, c * 0.8);
          const fx = c === b.x0 + 1 ? sx + 20 : sx - 12;
          sprClean(ctx, K_BRAZ[bf], fx, sy - 10, 24, 38);
          drawGlow(ctx, fx + 12, sy + 6, 26 + p * 5, P.sunRgb, 0.24 + 0.08 * p);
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
    return drawIvoryOuterWall(ctx, sx, sy, r, c, s);
  }

  /* === 7. RELIEF : HALOS DISCRETS SUR LES ESCALIERS D'ACCÈS === */
  function drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, ex) {
    if (tile === T_PASSAGE && ex && ex.psgInfo) {
      const t = (rc && rc.t) || 0, p = osc(t, 2.6, r * 0.5 + c * 0.6);
      if (ex.psgInfo.kind === "stair_up") drawGlow(ctx, sx + 16, sy + 16, 20, P.sunRgb, 0.14 + 0.06 * p);
      else if (ex.psgInfo.kind === "stair_down") drawGlow(ctx, sx + 16, sy + 16, 18, "66,198,217", 0.12 + 0.05 * p);
    }
    void th;
    return false;
  }

  /* === 8. ARCHES FORTIFIÉES SURPLOMBANTES (ALIGNÉES SUR LES ESCALIERS) === */
  function drawRampartArch(ctx, ar, camX, camY, t, viewW) {
    const x0 = ar.x0 * T - camX, x1 = (ar.x1 + 1) * T - camX, pw = x1 - x0;
    const pierW = (ar.leftPier ? (ar.leftPier.x1 - ar.leftPier.x0 + 1) : 2) * T;
    const ay = ar.y0 * T - camY - 10, ah = 36, cx = (x0 + x1) * 0.5;
    if (x1 < -40 || x0 > (viewW || 448) + 40) return;

    // Ombre portée sous l'arche directement sur les marches
    const gSh = ctx.createLinearGradient(0, ay + ah, 0, ay + ah + 24);
    gSh.addColorStop(0, "rgba(52,40,26,0.34)");
    gSh.addColorStop(1, "rgba(52,40,26,0)");
    ctx.fillStyle = gSh;
    ctx.fillRect(Math.round(x0 + pierW), Math.round(ay + ah), Math.round(pw - pierW * 2), 24);

    // Corbeaux / voussoirs reliant proprement le linteau aux 2 pylônes
    const drawCorbel = (edgeX, dir) => {
      ctx.save();
      ctx.fillStyle = P.ivorySh;
      ctx.beginPath();
      ctx.moveTo(edgeX, ay + ah - 2);
      ctx.lineTo(edgeX + dir * 20, ay + ah - 2);
      ctx.quadraticCurveTo(edgeX + dir * 5, ay + ah + 3, edgeX, ay + ah + 20);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = P.ivoryDk;
      ctx.beginPath();
      ctx.moveTo(edgeX, ay + ah - 2);
      ctx.lineTo(edgeX + dir * 15, ay + ah - 2);
      ctx.quadraticCurveTo(edgeX + dir * 4, ay + ah + 2, edgeX, ay + ah + 15);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    };
    drawCorbel(x0 + pierW, 1);
    drawCorbel(x1 - pierW, -1);

    // Entablement tuile par tuile en calcaire ivoire
    for (let tx = x0, i = 0; tx < x1; tx += T, i++) {
      const tw = Math.min(T, x1 - tx);
      ctx.save(); ctx.beginPath(); ctx.rect(tx, ay, tw, ah); ctx.clip();
      spr(ctx, K_WALL_F[i % 3], tx, ay + 6, T, ah - 6);
      ctx.restore();
    }
    fr(ctx, "rgba(255,244,218,0.22)", x0, ay + 6, pw, ah - 6);
    // Créneaux nets alignés sur la courtine
    drawMerlons(ctx, x0 + 2, ay - 3, pw - 4, 12, 4, 10);
    // Corniches & liserés bronze
    fr(ctx, P.ivoryHi, x0, ay + 7, pw, 2);
    fr(ctx, P.brLt, x0, ay + 9, pw, 1);
    fr(ctx, P.br, x0, ay + ah - 3, pw, 2);
    fr(ctx, P.ivorySh, x0, ay + ah - 1, pw, 2);
    fr(ctx, P.ivorySh, x0, ay, 2, ah);
    fr(ctx, P.ivorySh, x1 - 2, ay, 2, ah);

    // Blasons latéraux alignés au-dessus des 2 pylônes
    sprClean(ctx, "r7.crest_w_1", x0 + 24, ay + 13, 16, 16);
    sprClean(ctx, "r7.crest_w_1", x1 - 40, ay + 13, 16, 16);

    // Médaillon solaire central sculpté (sans fenêtre bleue carrée!)
    const p = osc(t, 2.0, ar.style === "north" ? 1.1 : 0), mcy = ay + ah * 0.56;
    const isN = ar.style === "north";
    el(ctx, P.ivorySh, cx, mcy, 17, 16);
    el(ctx, P.brDk, cx, mcy, 15, 14);
    el(ctx, isN ? P.watLt : P.brLt, cx, mcy, 13, 12);
    ctx.save(); ctx.beginPath(); ctx.arc(cx, mcy, 10.5, 0, 6.2832); ctx.clip();
    if (!sprClean(ctx, isN ? "r7.crest_w_2" : "r7.crest_w_0", cx - 10, mcy - 10, 20, 20)) {
      el(ctx, P.ivoryHi, cx, mcy, 9, 9);
    }
    ctx.restore();
    drawGlow(ctx, cx, mcy, 38 + p * 6, isN ? "66,198,217" : P.sunRgb, 0.20 + 0.06 * p);

    // Bannières émeraude & cramoisi bordées or suspendues sous les pylônes externes
    const sw = Math.round(Math.sin((t || 0) * 2.2) * 0.9);
    drawBannerSprite(ctx, isN ? "teal" : "emerald", x0 + 14 + sw, ay + ah - 4, 18, 28);
    drawBannerSprite(ctx, "crimson", x1 - 32 - sw, ay + ah - 4, 18, 28);
  }

  /* === 9. AMBIANCE : ARCHES, HALOS & POUSSIÈRES D'OR / ÉMERAUDE === */
  function drawAtmosphere(rc, th) {
    if (!rc || !rc.ctx) return;
    const ctx = rc.ctx, s = rc.session, lm = s && s.landmarks;
    const w = rc.viewW || rc.VIEW_W || 448, h = rc.viewH || rc.VIEW_H || 352;
    const cx = rc.camX || 0, cy = rc.camY || 0, t = rc.t || 0;
    const p = osc(t, 2.1, 0.3);
    if (lm && lm.rampartArches) {
      for (let i = 0; i < lm.rampartArches.length; i++) {
        drawRampartArch(ctx, lm.rampartArches[i], cx, cy, t, w);
      }
    }
    if (lm && lm.southWestBastion) {
      const b = lm.southWestBastion;
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y0 + 1.0) * T - cy, 68 + p * 6, "74,184,125", 0.12 + 0.04 * p);
    }
    if (lm && lm.southEastBastion) {
      const b = lm.southEastBastion;
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y0 + 1.0) * T - cy, 68 + p * 6, "66,198,217", 0.12 + 0.04 * p);
    }
    if (lm && lm.northEastBastion) {
      const b = lm.northEastBastion;
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y0 + 0.8) * T - cy, 92 + p * 8, P.sunRgb, 0.24 + 0.08 * p);
    }
    if (lm && lm.watchPlaza) {
      drawGlow(ctx, (lm.watchPlaza.x + 0.5) * T - cx, (lm.watchPlaza.y + 0.5) * T - cy, 78 + p * 7, P.sunRgb, 0.11 + 0.05 * p);
    }
    if (lm && lm.moatSpouts) {
      for (let i = 0; i < lm.moatSpouts.length; i++) {
        const sp = lm.moatSpouts[i];
        drawGlow(ctx, (sp.x + 0.5) * T - cx, (sp.y + 0.7) * T - cy, 34 + p * 4, "168,240,247", 0.10 + 0.04 * p);
      }
    }
    if (lm && lm.signalBeacons) {
      for (let i = 0; i < lm.signalBeacons.length; i++) {
        const sb = lm.signalBeacons[i], ps = osc(t, 3.6, i * 0.9);
        drawGlow(ctx, (sb.x + 0.5) * T - cx, sb.y * T - cy, 46 + ps * 6, P.sunRgb, 0.14 + 0.06 * ps);
      }
    }
    for (let i = 0; i < 14; i++) {
      const sd = (i * 2654435761) >>> 0, tw = osc(t, 1.6 + (i % 4) * 0.35, sd & 63);
      if (tw < 0.26) continue;
      const x = (((sd % w) + t * (7 + (i % 3) * 2) + Math.sin(t * 1.3 + i) * 5 - cx * 0.30) % w + w) % w;
      const y = ((((sd >>> 10) % h) + t * (i % 3 === 0 ? 5 : -3) - cy * 0.30) % h + h) % h;
      ctx.fillStyle = (i % 3 === 0)
        ? `rgba(140,227,168,${Math.min(0.66, (tw - 0.2) * 0.78).toFixed(2)})`
        : `rgba(255,238,168,${Math.min(0.74, (tw - 0.2) * 0.82).toFixed(2)})`;
      ctx.fillRect(Math.round(x), Math.round(y), i % 3 === 0 ? 3 : 2, 2);
    }
    void th;
  }

  RS.registerZone("ruines_remparts", { drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere });

  WE.RUINES_REMPARTS = {
    VERSION: "V8.2-v82f",
    drawMoatSpoutsInTile, drawWatchPlazaInTile, drawSignalBeacon,
    getBastionTowerCanvas, drawArchPierTile, drawCurtainWallTile, drawRampartArch,
    drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere
  };
})();
