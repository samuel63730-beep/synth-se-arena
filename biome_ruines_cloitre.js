/* BIOME 7 — RUINES OUBLIÉES : Z3 CLOÎTRE DE JADE (v82d — Refonte Visuelle Soignée)
   Correctif T=32, Pavillon de Jade NO (sol_pav_red nettoyé + pilastres w_pil_pair2 + cdoor_w_c),
   Pavillon des Sages NE (sol_pav_blue natif 160×78 + pilastres propres + cdoor_w_o),
   arches-pergolas émeraude calées sur leurs piliers, colonnes cannelées propres,
   mandala du Sanctuaire & médaillons sans escaliers parasites ni carrés bleus,
   bassins de lotus purs (fnt_sm), urnes de jade recadrées (zéro artefact flottant),
   fanions émeraude royaux & arche Ouest des Cryptes cohérente (sol_slate_arch). */
(() => {
  "use strict";
  const WE = (window._WE = window._WE || {});
  const RH = WE._ruinesRenderHelpers;
  const RS = WE.RUINES_SOLAR;
  if (!RH || !RS) return;

  // Source de vérité unique : toujours 32px (WE.TILE_PX vaut 36 par héritage UI)
  const T = (window.MapEngine && window.MapEngine.Config && window.MapEngine.Config.TILE_PX) || 32;
  const HALF = T * 0.5;
  const T_HAZARD = WE.T_HAZARD !== undefined ? WE.T_HAZARD : 4;
  const T_BRIDGE = WE.T_BRIDGE !== undefined ? WE.T_BRIDGE : 5;
  const T_PATH = WE.T_PATH !== undefined ? WE.T_PATH : 1;
  const T_CAMP = WE.T_CAMP !== undefined ? WE.T_CAMP : 6;
  const T_ALTAR = WE.T_ALTAR !== undefined ? WE.T_ALTAR : 7;
  const T_FOUNTAIN = WE.T_FOUNTAIN !== undefined ? WE.T_FOUNTAIN : 8;
  const T_PASSAGE = WE.T_PASSAGE !== undefined ? WE.T_PASSAGE : 9;

  const { spr, sprClean, ready, tileHash, drawGlow, drawShadow, getCell, osc } = RH;
  const P = RS.SOLAR_PAL;
  const fr = RS.fr || ((ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); });
  const el = RS.el || ((ctx, col, cx, cy, rx, ry) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(Math.round(cx), Math.round(cy), rx, ry, 0, 0, 6.2832); ctx.fill(); });
  const inBox = RS.inBox || ((b, c, r, pad) => Boolean(b && c >= b.x0 - (pad || 0) && c <= b.x1 + (pad || 0) && r >= b.y0 - (pad || 0) && r <= b.y1 + (pad || 0)));
  const isPathTile = t => t === T_PATH || t === T_CAMP || t === T_ALTAR || t === T_BRIDGE || t === T_FOUNTAIN || t === T_PASSAGE;
  const watKey = t => "r7.cwat_l_c_" + (Math.floor((t || 0) * 3) & 3);
  const FLW = ["r7.em_flw_0", "r7.em_flw_1", "r7.em_flw_2"];

  /* === 0. CACHES DE DÉCOUPE PROPRE (zéro bande noire, zéro triangle parasite, zéro pot coupé) === */
  let _pilSliceCache = null;
  function drawCleanPilaster(ctx, x, y, w, h, side, vPart) {
    if (!_pilSliceCache && ready("r7.w_pil_pair2") && typeof document !== "undefined") {
      const cv = document.createElement("canvas"); cv.width = 32; cv.height = 48;
      const o = cv.getContext("2d");
      if (o) {
        o.imageSmoothingEnabled = false;
        sprClean(o, "r7.w_pil_pair2", 0, 0, 32, 48);
        _pilSliceCache = cv;
      }
    }
    if (_pilSliceCache) {
      const sx = side === "R" ? 16 : 0;
      const sy = vPart === "bot" ? 24 : 0;
      const sh = (vPart === "top" || vPart === "bot") ? 24 : 48;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(_pilSliceCache, sx, sy, 16, sh, Math.round(x), Math.round(y), Math.round(w), Math.round(h));
      return true;
    }
    return sprClean(ctx, "r7.pil_w_4", x, y, w, h);
  }

  let _pavRedCache = null;
  function getCleanPavRed() {
    if (_pavRedCache) return _pavRedCache;
    if (!ready("r7.sol_pav_red") || typeof document === "undefined") return null;
    const cv = document.createElement("canvas"); cv.width = 160; cv.height = 112;
    const o = cv.getContext("2d");
    if (!o) return null;
    o.imageSmoothingEnabled = false;
    sprClean(o, "r7.sol_pav_red", 0, 0, 160, 112);
    // Masque le petit triangle parasite présent dans le coin haut-droit de la planche source
    o.clearRect(126, 0, 34, 18);
    _pavRedCache = cv;
    return cv;
  }

  let _urnCaches = [null, null];
  function getCleanUrnPlant(idx) {
    const k = idx & 1;
    if (_urnCaches[k]) return _urnCaches[k];
    const key = k ? "r7.int_plant_1" : "r7.int_plant_0";
    if (!ready(key) || typeof document === "undefined") return null;
    const cv = document.createElement("canvas"); cv.width = 16; cv.height = 32;
    const o = cv.getContext("2d");
    if (!o) return null;
    o.imageSmoothingEnabled = false;
    sprClean(o, key, 0, 0, 16, 32);
    // Conserve uniquement le pot fleuri inférieur (y=16..31) — supprime l'artefact en y=0..6
    const out = document.createElement("canvas"); out.width = 16; out.height = 16;
    const oo = out.getContext("2d");
    if (!oo) return null;
    oo.imageSmoothingEnabled = false;
    oo.drawImage(cv, 0, 16, 16, 16, 0, 0, 16, 16);
    _urnCaches[k] = out;
    return out;
  }

  /* === 0b. DÉCORS DE CLOÎTRE : BANNIÈRE ÉMERAUDE ROYALE & COLONNE CANNELÉE PROPRE === */
  function drawRoyalBanner(ctx, sx, sy, c, t, isEmerald) {
    const sw = Math.round(Math.sin((t || 0) * 2.3 + c * 0.9) * 1.0);
    const bx = Math.round(sx + 10 + sw), by = Math.round(sy - 7);
    drawShadow(ctx, sx + HALF, sy + 28, 8, 3, 0.25);
    fr(ctx, P.ivorySh, sx + 12, sy + 25, 8, 4);
    fr(ctx, P.brDk, sx + 15, sy - 10, 2, 36);
    fr(ctx, P.brLt, sx + 13, sy - 11, 6, 2);
    const main = isEmerald ? P.em : P.terra;
    const dark = isEmerald ? P.emDk : "#8a3228";
    const gem = isEmerald ? "#8ce3a8" : P.brHi;
    ctx.fillStyle = P.brDk;
    ctx.beginPath(); ctx.moveTo(bx - 1, by - 1); ctx.lineTo(bx + 13, by - 1); ctx.lineTo(bx + 13, by + 16); ctx.lineTo(bx + 6, by + 23); ctx.lineTo(bx - 1, by + 16); ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.brLt;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + 12, by); ctx.lineTo(bx + 12, by + 15); ctx.lineTo(bx + 6, by + 21); ctx.lineTo(bx, by + 15); ctx.closePath(); ctx.fill();
    ctx.fillStyle = dark;
    ctx.beginPath(); ctx.moveTo(bx + 1.5, by + 1.5); ctx.lineTo(bx + 10.5, by + 1.5); ctx.lineTo(bx + 10.5, by + 14); ctx.lineTo(bx + 6, by + 19); ctx.lineTo(bx + 1.5, by + 14); ctx.closePath(); ctx.fill();
    fr(ctx, main, bx + 2, by + 2, 8, 11);
    el(ctx, gem, bx + 6, by + 8, 2.3, 2.3);
  }

  function drawFlutedColumn(ctx, sx, sy, c) {
    // Colonne sculptée en calcaire ivoire issue de w_pil_pair2 (zéro bloc rose plat ni bande noire)
    drawShadow(ctx, sx + HALF, sy + 28, 12, 5, 0.28);
    // Socle carré mouluré
    fr(ctx, P.ivorySh, sx + 5, sy + 23, 22, 6);
    fr(ctx, P.ivoryDk, sx + 6, sy + 21, 20, 4);
    fr(ctx, P.brDk, sx + 6, sy + 22, 20, 1);
    fr(ctx, P.ivoryHi, sx + 7, sy + 20, 18, 2);
    // Fût cannelé propre (crop vertical sy=10..46 pour éviter le double chapiteau de w_pil_pair2)
    if (!_pilSliceCache && ready("r7.w_pil_pair2") && typeof document !== "undefined") {
      const cv = document.createElement("canvas"); cv.width = 32; cv.height = 48;
      const o = cv.getContext("2d");
      if (o) { o.imageSmoothingEnabled = false; sprClean(o, "r7.w_pil_pair2", 0, 0, 32, 48); _pilSliceCache = cv; }
    }
    if (_pilSliceCache) {
      const sx0 = (c & 1) ? 16 : 0;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(_pilSliceCache, sx0, 10, 16, 36, Math.round(sx + 8), Math.round(sy - 14), 16, 36);
      fr(ctx, "rgba(72,56,36,0.22)", sx + 8, sy - 14, 1, 35);
      fr(ctx, "rgba(72,56,36,0.22)", sx + 23, sy - 14, 1, 35);
    } else {
      fr(ctx, P.ivoryDk, sx + 9, sy - 12, 14, 34);
      fr(ctx, P.ivoryHi, sx + 11, sy - 12, 4, 34);
    }
    // Chapiteau évasé bronze & calcaire ivoire
    fr(ctx, P.ivorySh, sx + 6, sy - 17, 20, 5);
    fr(ctx, P.ivoryHi, sx + 5, sy - 20, 22, 4);
    fr(ctx, P.brLt, sx + 6, sy - 17, 20, 1);
    fr(ctx, P.brDk, sx + 5, sy - 20, 22, 1);
    fr(ctx, P.brLt, sx + 7, sy - 19, 18, 1);
  }

  function drawWallBanner(ctx, x, y, isEmerald) {
    // Petit fanion plat pour les façades de pavillons (ne couvre jamais les fenêtres)
    const bx = Math.round(x), by = Math.round(y);
    fr(ctx, P.brDk, bx - 1, by - 1, 14, 2);
    fr(ctx, P.brLt, bx, by - 1, 12, 1);
    const dark = isEmerald ? P.emDk : "#8a3228";
    const main = isEmerald ? P.em : P.terra;
    ctx.fillStyle = P.brDk;
    ctx.beginPath(); ctx.moveTo(bx, by + 1); ctx.lineTo(bx + 12, by + 1); ctx.lineTo(bx + 12, by + 16); ctx.lineTo(bx + 6, by + 22); ctx.lineTo(bx, by + 16); ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.brLt;
    ctx.beginPath(); ctx.moveTo(bx + 1, by + 2); ctx.lineTo(bx + 11, by + 2); ctx.lineTo(bx + 11, by + 15); ctx.lineTo(bx + 6, by + 20); ctx.lineTo(bx + 1, by + 15); ctx.closePath(); ctx.fill();
    ctx.fillStyle = dark;
    ctx.beginPath(); ctx.moveTo(bx + 2, by + 3); ctx.lineTo(bx + 10, by + 3); ctx.lineTo(bx + 10, by + 14); ctx.lineTo(bx + 6, by + 18); ctx.lineTo(bx + 2, by + 14); ctx.closePath(); ctx.fill();
    fr(ctx, main, bx + 2.5, by + 3, 7, 10);
    el(ctx, P.brHi, bx + 6, by + 8.5, 2.0, 2.0);
  }

  /* === 1. BASSINS DE LOTUS FLOTTANTS EN VRAIES TUILES (fnt_sm pur, sans mât central) === */
  function drawLotusBasinsInTile(ctx, sx, sy, r, c, t, basins) {
    if (!basins || !basins.length) return;
    for (let i = 0; i < basins.length; i++) {
      const lb = basins[i], rPx = (lb.r || 1.1) * T;
      if (Math.hypot(c - lb.x, r - lb.y) * T > rPx + T) continue;
      const cx = sx + (lb.x - c) * T + HALF, cy = sy + (lb.y - r) * T + HALF;
      const p = osc(t, 2.6, i * 1.3);
      const sw = Math.sin((t || 0) * 1.1 + i * 1.7) * 0.9;
      ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
      // Ondes turquoise concentriques & ombre douce
      ctx.strokeStyle = `rgba(168,240,247,${(0.30 + 0.16 * p).toFixed(2)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(cx, cy, rPx * 0.96 + 2 + p * 3.0, (rPx * 0.96 + 2 + p * 3.0) * 0.86, 0, 0, 6.2832); ctx.stroke();
      el(ctx, "rgba(10,50,62,0.38)", cx + 2, cy + 4, rPx * 0.84, rPx * 0.74);
      // Vasque octogonale ouverte pure (r7.fnt_sm uniquement — zéro colonne brune au centre)
      if (!sprClean(ctx, "r7.fnt_sm", cx - rPx * 0.86, cy - rPx * 0.86, rPx * 1.72, rPx * 1.72) &&
          !sprClean(ctx, "r7.sol_well", cx - rPx * 0.76, cy - rPx * 0.76, rPx * 1.52, rPx * 1.52)) {
        el(ctx, P.ivorySh, cx, cy, rPx * 0.78, rPx * 0.70);
        el(ctx, P.ivoryHi, cx, cy - 1, rPx * 0.70, rPx * 0.62);
        el(ctx, P.wat, cx, cy, rPx * 0.54, rPx * 0.46);
      }
      // Nénuphars & fleurs de lotus strictement à l'intérieur du miroir d'eau octogonal
      ctx.save();
      ctx.beginPath(); ctx.ellipse(cx, cy - 1, rPx * 0.52, rPx * 0.44, 0, 0, 6.2832); ctx.clip();
      const pads = [[-9, -3, 6.5, 4.8], [8, 2, 6.0, 4.4], [-2, 6, 5.2, 3.8], [5, -7, 4.8, 3.6]];
      for (let j = 0; j < pads.length; j++) {
        const px = cx + pads[j][0] + sw * (j & 1 ? -0.5 : 0.5);
        const py = cy + pads[j][1] + Math.cos((t || 0) * 0.9 + j + i) * 0.5;
        el(ctx, "#1b6b49", px, py + 1.2, pads[j][2], pads[j][3]);
        el(ctx, "#35a46c", px, py, pads[j][2] - 0.5, pads[j][3] - 0.5);
        el(ctx, "#66d194", px - 1.5, py - 1.0, pads[j][2] * 0.45, pads[j][3] * 0.42);
      }
      // 2 fleurs de lotus nacrées/rosées posées sur les nénuphars
      const blooms = [[-9 + sw * 0.5, -3.5], [8 - sw * 0.5, 1.5]];
      for (let b = 0; b < blooms.length; b++) {
        const bx = cx + blooms[b][0], by = cy + blooms[b][1];
        el(ctx, b === 0 ? "#f7b4c8" : "#fff1f5", bx, by, 3.4, 2.8);
        el(ctx, b === 0 ? "#fff4f8" : "#ffd6e4", bx, by - 0.5, 2.2, 1.8);
        el(ctx, `rgba(255,228,128,${(0.85 + 0.15 * p).toFixed(2)})`, bx, by - 0.6, 1.1, 1.0);
      }
      ctx.restore();
      ctx.restore();
    }
  }

  /* === 2. DÉVERSOIRS TURQUOISE DU MUR NORD (y=13) === */
  function drawPoolSpoutsInTile(ctx, sx, sy, r, c, t, spouts) {
    if (!spouts || !spouts.length) return;
    for (let i = 0; i < spouts.length; i++) {
      const sp = spouts[i];
      if (sp.x !== c || sp.y !== r) continue;
      const p = osc(t, 3.6, i * 0.9);
      const flow = ((t || 0) * 34 + i * 7) % 16;
      // Bouche de déversoir bronze-pierre proprement ajustée à la margelle Nord
      fr(ctx, P.ivorySh, sx + 5, sy, 22, 10);
      fr(ctx, P.brDk, sx + 7, sy, 18, 9);
      fr(ctx, P.brLt, sx + 8, sy, 16, 2);
      ctx.save(); ctx.beginPath(); ctx.rect(sx + 9, sy + 2, 14, 7); ctx.clip();
      fr(ctx, "#0a3c4c", sx + 9, sy + 2, 14, 7);
      spr(ctx, watKey(t), sx, sy + 1, T, T);
      fr(ctx, "rgba(182,248,255,0.48)", sx + 11, sy + 3, 4, 6);
      ctx.restore();
      // Filet d'eau turquoise animé continu
      const wk = watKey(t);
      ctx.save(); ctx.beginPath(); ctx.rect(sx + 10, sy + 7, 12, 16); ctx.clip();
      if (!spr(ctx, wk, sx, sy + 7 + flow - 16, T, T)) fr(ctx, P.wat, sx + 10, sy + 7, 12, 16);
      spr(ctx, wk, sx, sy + 7 + flow, T, T);
      fr(ctx, "rgba(168,240,247,0.48)", sx + 11, sy + 7, 10, 16);
      fr(ctx, "rgba(255,255,255,0.86)", sx + 14, sy + 7 + flow * 0.72, 4, 6);
      ctx.restore();
      // Fine crête d'écume au déversement sous la bouche
      fr(ctx, "rgba(232,252,255,0.88)", sx + 9, sy + 7, 14, 2);
      // Écume & ondes douces à la retombée
      el(ctx, `rgba(224,252,255,${(0.60 + 0.25 * p).toFixed(2)})`, sx + HALF, sy + 23, 9 + p * 2, 4 + p);
      el(ctx, "#ffffff", sx + HALF, sy + 22, 4.5, 2);
      ctx.strokeStyle = `rgba(168,240,247,${(0.30 + 0.18 * p).toFixed(2)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(sx + HALF, sy + 23, 12 + p * 3, 5.5 + p * 1.1, 0, 0, 6.2832); ctx.stroke();
    }
  }

  /* === 3. EAU MIROIR ENRICHIE DU CLOÎTRE DE JADE === */
  function drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, th) {
    if (tile !== T_HAZARD) return false;
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    RS.drawSolarWater(ctx, sx, sy, r, c, t, nb, th, s);
    const h = tileHash(r, c, 577);
    if ((r + c) % 2 === 0) {
      const drift = ((t || 0) * 14 + (h % 20)) % 32;
      const ly = sy + 8 + (h % 14);
      fr(ctx, "rgba(168,240,247,0.20)", sx + drift, ly, Math.min(9, T - drift), 1.5);
      if (h % 5 === 0) fr(ctx, "rgba(255,240,184,0.16)", sx + ((drift + 8) % 28), ly - 2, 4, 1);
    }
    if (s && getCell(s, r - 1, c) === T_BRIDGE) {
      fr(ctx, "rgba(8,42,54,0.40)", sx, sy, T, 7);
      fr(ctx, "rgba(15,109,130,0.22)", sx, sy + 7, T, 4);
    }
    if (lm) {
      if (lm.lotusBasins) drawLotusBasinsInTile(ctx, sx, sy, r, c, t, lm.lotusBasins);
      if (lm.poolSpouts) drawPoolSpoutsInTile(ctx, sx, sy, r, c, t, lm.poolSpouts);
    }
    return true;
  }

  /* === 4. MANDALA DU SANCTUAIRE DE JADE (ASTROLABE CIRCULAIRE IVOIRE/JADE/OR — 0 ESCALIER) === */
  function drawJadeSanctuaryInTile(ctx, sx, sy, r, c, t, js) {
    const rPx = (js.r || 3.7) * T;
    if (Math.hypot(c - js.x, r - js.y) * T > rPx + T) return;
    const cx = sx + (js.x - c) * T + HALF, cy = sy + (js.y - r) * T + HALF;
    const p = osc(t, 2.0, 0.25);
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    // Ombre d'encastrement & disque poli calcaire ivoire/jade (zéro escalier sol_dais_lg !)
    el(ctx, "rgba(62,54,34,0.28)", cx, cy + 2, rPx + 2, rPx + 2);
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rPx, 0, 6.2832); ctx.clip();
    el(ctx, "#e4dcc4", cx, cy, rPx, rPx);
    const ox0 = Math.floor((cx - rPx) / T) * T, oy0 = Math.floor((cy - rPx) / T) * T;
    ctx.globalAlpha = 0.28;
    for (let py = oy0; py < cy + rPx; py += T) {
      for (let px = ox0; px < cx + rPx; px += T) spr(ctx, "r7.sol_light_c", px, py, T, T);
    }
    ctx.globalAlpha = 1;
    el(ctx, "rgba(226,242,226,0.20)", cx, cy, rPx, rPx);
    el(ctx, "rgba(176,208,186,0.28)", cx, cy, rPx * 0.84, rPx * 0.84);
    el(ctx, "rgba(240,232,210,0.52)", cx, cy, rPx * 0.68, rPx * 0.68);
    el(ctx, "rgba(190,218,198,0.24)", cx, cy, rPx * 0.44, rPx * 0.44);
    ctx.restore();

    // Double cadre extérieur ciselé pierre & bronze
    ctx.strokeStyle = P.ivorySh; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 2.5, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brDk; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 2.5, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 2.5, 0, 6.2832); ctx.stroke();

    // 24 graduations horaires solaires gravées sur la couronne
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * 6.2832, maj = i % 6 === 0, mid = i % 3 === 0;
      const r0 = rPx * (maj ? 0.82 : mid ? 0.86 : 0.90), r1 = rPx * 0.96;
      ctx.strokeStyle = maj ? P.brHi : P.brDk;
      ctx.lineWidth = maj ? 2.4 : 1.1;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.stroke();
    }

    // Double anneau incrusté jade-émeraude & eau turquoise
    ctx.strokeStyle = "rgba(45,138,94,0.68)"; ctx.lineWidth = 5.2;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.84, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = `rgba(66,198,217,${(0.45 + 0.24 * p).toFixed(2)})`; ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.84, 0, 6.2832); ctx.stroke();

    // 8 rayons solaires dorés convergents vers le cœur
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.2832, maj = i % 2 === 0;
      ctx.strokeStyle = maj ? P.brDk : P.br;
      ctx.lineWidth = maj ? 3.0 : 1.6;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * rPx * 0.26, cy + Math.sin(a) * rPx * 0.26);
      ctx.lineTo(cx + Math.cos(a) * rPx * (maj ? 0.92 : 0.76), cy + Math.sin(a) * rPx * (maj ? 0.92 : 0.76));
      ctx.stroke();
      ctx.strokeStyle = maj ? P.brHi : P.brLt;
      ctx.lineWidth = maj ? 1.3 : 0.8;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * rPx * 0.26, cy + Math.sin(a) * rPx * 0.26);
      ctx.lineTo(cx + Math.cos(a) * rPx * (maj ? 0.90 : 0.74), cy + Math.sin(a) * rPx * (maj ? 0.90 : 0.74));
      ctx.stroke();
    }

    // 4 médaillons cardinaux ronds sertis de bronze (r7.crest_w_0..3 clippés en cercle !)
    const card = [[0, -1, "r7.crest_w_0"], [1, 0, "r7.crest_w_1"], [0, 1, "r7.crest_w_2"], [-1, 0, "r7.crest_w_3"]];
    for (let i = 0; i < 4; i++) {
      const mx = cx + card[i][0] * rPx * 0.67, my = cy + card[i][1] * rPx * 0.67;
      el(ctx, P.brDk, mx, my, 11.5, 11.5);
      el(ctx, P.brLt, mx, my, 9.5, 9.5);
      ctx.save(); ctx.beginPath(); ctx.arc(mx, my, 8, 0, 6.2832); ctx.clip();
      sprClean(ctx, card[i][2], mx - 9, my - 9, 18, 18);
      ctx.restore();
    }

    // 4 losanges jade-émeraude & or parfaitement symétriques aux diagonales
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * 6.2832 + 0.7854;
      const dx = cx + Math.cos(a) * rPx * 0.66, dy = cy + Math.sin(a) * rPx * 0.66;
      ctx.save(); ctx.translate(dx, dy); ctx.rotate(a);
      ctx.fillStyle = P.brDk; ctx.fillRect(-5.5, -5.5, 11, 11);
      ctx.fillStyle = P.em; ctx.fillRect(-4, -4, 8, 8);
      ctx.fillStyle = "#8ce3a8"; ctx.fillRect(-2, -2, 4, 4);
      ctx.restore();
    }

    // Bague d'astrolabe tournante en laiton fin
    ctx.save(); ctx.translate(cx, cy); ctx.rotate((t || 0) * 0.20);
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 2.0;
    ctx.setLineDash([7, 5]);
    ctx.beginPath(); ctx.arc(0, 0, rPx * 0.44, 0, 6.2832); ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * 6.2832;
      el(ctx, P.brDk, Math.cos(a) * rPx * 0.44, Math.sin(a) * rPx * 0.44, 3.6, 3.6);
      el(ctx, P.brHi, Math.cos(a) * rPx * 0.44, Math.sin(a) * rPx * 0.44, 1.9, 1.9);
    }
    ctx.restore();

    // Cœur de boussole jade-or-ivoire (remplace sol_dais_sm + rune rose magenta !)
    const cr = rPx * 0.27;
    el(ctx, P.ivorySh, cx, cy + 1, cr + 2, cr + 2);
    el(ctx, P.brDk, cx, cy, cr, cr);
    el(ctx, "#f4eedc", cx, cy, cr - 2.5, cr - 2.5);
    ctx.strokeStyle = P.emDk; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(cx, cy, cr - 5.5, 0, 6.2832); ctx.stroke();
    // Étoile à 4 branches bronze & cœur jade brillant
    ctx.fillStyle = P.brDk;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.2832 - 1.5708, rr = i % 2 === 0 ? cr - 6 : cr * 0.30;
      const px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    el(ctx, P.em, cx, cy, 8.5, 8.5);
    el(ctx, `rgba(140,235,178,${(0.76 + 0.24 * p).toFixed(2)})`, cx, cy, 5.2, 5.2);
    el(ctx, "#ffffff", cx - 1.5, cy - 1.5, 1.8, 1.8);
    drawGlow(ctx, cx, cy, rPx * 0.44, "74,184,125", 0.11 + 0.05 * p);
    drawGlow(ctx, cx, cy, rPx * 0.26, P.sunRgb, 0.09 + 0.04 * p);
    ctx.restore();
  }

  /* === 5. MÉDAILLONS DE CROISEMENT & URNES DE JADE FLEURIES === */
  function drawCloisterMedallionInTile(ctx, sx, sy, r, c, t, m) {
    const rPx = (m.r || 1.4) * T;
    if (Math.hypot(c - m.x, r - m.y) * T > rPx + T) return;
    const cx = sx + (m.x - c) * T + HALF, cy = sy + (m.y - r) * T + HALF;
    const p = osc(t, 2.2, m.x * 0.5 + m.y * 0.3);
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    // Disque marbre ivoire propre (zéro escalier sol_dais_sm ni carré bleu sol_rose_win !)
    el(ctx, "rgba(62,54,34,0.24)", cx, cy + 1.5, rPx + 1, rPx + 1);
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rPx, 0, 6.2832); ctx.clip();
    el(ctx, "#ece5d0", cx, cy, rPx, rPx);
    const ox0 = Math.floor((cx - rPx) / T) * T, oy0 = Math.floor((cy - rPx) / T) * T;
    ctx.globalAlpha = 0.24;
    for (let py = oy0; py < cy + rPx; py += T) {
      for (let px = ox0; px < cx + rPx; px += T) spr(ctx, "r7.sol_light_c", px, py, T, T);
    }
    ctx.globalAlpha = 1;
    el(ctx, "rgba(232,250,236,0.28)", cx, cy, rPx, rPx);
    ctx.restore();
    ctx.strokeStyle = P.brDk; ctx.lineWidth = 3.0;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 2, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 2, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = `rgba(45,138,94,${(0.56 + 0.16 * p).toFixed(2)})`;
    ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.68, 0, 6.2832); ctx.stroke();
    // 4 fins repères cardinaux bronze
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * 6.2832;
      ctx.strokeStyle = P.brLt; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * rPx * 0.42, cy + Math.sin(a) * rPx * 0.42);
      ctx.lineTo(cx + Math.cos(a) * rPx * 0.86, cy + Math.sin(a) * rPx * 0.86);
      ctx.stroke();
    }
    // Médaillon central rond bronze + cabochon jade lumineux
    el(ctx, P.brDk, cx, cy, 13, 13);
    el(ctx, P.brLt, cx, cy, 11, 11);
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, 9.5, 0, 6.2832); ctx.clip();
    sprClean(ctx, "r7.crest_w_0", cx - 10, cy - 10, 20, 20);
    ctx.restore();
    el(ctx, P.emDk, cx, cy, 4.2, 4.2);
    el(ctx, `rgba(140,235,178,${(0.76 + 0.24 * p).toFixed(2)})`, cx, cy, 2.5, 2.5);
    ctx.restore();
  }

  function drawJadeUrn(ctx, sx, sy, r, c, t) {
    // Urne de jade proprement ancrée (crop y=16..31 d'int_plant_0/1 — zéro artefact flottant !)
    const p = osc(t, 2.4, c * 0.7 + r * 0.5);
    const cv = getCleanUrnPlant(r + c);
    drawShadow(ctx, sx + HALF, sy + 27, 9, 3.8, 0.26);
    // Petit socle de pierre calcaire ivoire cerclé de bronze
    fr(ctx, P.ivorySh, sx + 9, sy + 24, 14, 4);
    fr(ctx, P.ivoryHi, sx + 10, sy + 23, 12, 2);
    if (cv) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(cv, 0, 0, 16, 16, Math.round(sx + 7), Math.round(sy + 6), 18, 18);
    } else {
      fr(ctx, P.emDk, sx + 10, sy + 14, 12, 10);
      el(ctx, P.em, sx + HALF, sy + 11, 7, 6);
    }
    // Discrète bague laiton sur le vase
    fr(ctx, P.brLt, sx + 11, sy + 19, 10, 1.5);
    drawGlow(ctx, sx + HALF, sy + 12, 10 + p * 2, "140,227,168", 0.08);
  }

  function findItemAt(list, c, r) {
    if (!list) return null;
    for (let i = 0; i < list.length; i++) {
      const it = list[i];
      if (it && it.x === c && it.y === r) return it;
    }
    return null;
  }

  function drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th) {
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    if (lm) {
      // Ombre portée douce du soubassement des deux pavillons sur la rangée Sud (y=10)
      if ((lm.jadePavilion && r === lm.jadePavilion.y1 + 1 && c >= lm.jadePavilion.x0 && c <= lm.jadePavilion.x1) ||
          (lm.bellPavilion && r === lm.bellPavilion.y1 + 1 && c >= lm.bellPavilion.x0 && c <= lm.bellPavilion.x1)) {
        fr(ctx, "rgba(48,40,26,0.22)", sx, sy, T, 4);
        fr(ctx, "rgba(48,40,26,0.09)", sx, sy + 4, T, 3);
      }
      if (lm.jadeSanctuary && isPathTile(tile)) drawJadeSanctuaryInTile(ctx, sx, sy, r, c, t, lm.jadeSanctuary);
      if (lm.cloisterMedallions && isPathTile(tile)) {
        for (let i = 0; i < lm.cloisterMedallions.length; i++) {
          drawCloisterMedallionInTile(ctx, sx, sy, r, c, t, lm.cloisterMedallions[i]);
        }
      }
      if (lm.jadeUrns) {
        const u = findItemAt(lm.jadeUrns, c, r);
        if (u) drawJadeUrn(ctx, sx, sy, r, c, t);
      }
      // Remplace les colonnes plates roses de Z3 par de vraies colonnes cannelées propres
      const pil = findItemAt(lm.pillars, c, r);
      if (pil) { drawFlutedColumn(ctx, sx, sy, c); return true; }
      // Remplace les faux fanions émeraude noirs (rc_banner_g_*) par de vrais fanions émeraude royaux
      const ban = findItemAt(lm.banners, c, r);
      if (ban && ban.color === "emerald") { drawRoyalBanner(ctx, sx, sy, c, t, true); return true; }
    }
    void th;
    return false;
  }

  /* === 6. PAVILLON DE JADE NO — 100 % PROPRE & SYMÉTRIQUE (160×128) === */
  let _jadePavCache = null;
  function getJadePavilionCanvas(b) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const rdy = (ready("r7.sol_pav_red") && ready("r7.w_wall_f0") && ready("r7.w_pil_pair2") && ready("r7.cdoor_w_c") && ready("r7.sol_win_0") && ready("r7.sol_win_1") && ready("r7.crest_w_0")) ? 1 : 0;
    const sig = `jp_v82d_${b.x0},${b.y0},${b.x1},${b.y1},${T},${rdy}`;
    if (_jadePavCache && _jadePavCache.sig === sig) return _jadePavCache.canvas;
    if (!rdy) return null;

    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5);

    // 1. Soubassement maçonné calcaire ivoire plein (y=56..128)
    for (let ty = 56; ty < h; ty += 32) {
      for (let tx = 0; tx < w; tx += 32) {
        const ki = ((tx / 32 | 0) + (ty / 32 | 0)) % 3;
        spr(o, ty < 88 ? "r7.w_wall_b" + ki : "r7.w_wall_f" + ki, tx, ty, 32, 32);
      }
    }
    fr(o, "rgba(255,244,218,0.18)", 0, 56, w, h - 56);
    fr(o, P.ivorySh, 0, 56, 2, h - 56);
    fr(o, P.ivorySh, w - 2, 56, 2, h - 56);
    // Plinthe de pierre & filet bronze à la base
    fr(o, P.ivoryDk, 0, h - 6, w, 4);
    fr(o, P.brLt, 0, h - 6, w, 1);
    fr(o, P.ivorySh, 0, h - 2, w, 2);

    // 2. Toiture terre cuite propre à échelle 1:1 (triangle parasite haut-droit supprimé !)
    const pr = getCleanPavRed();
    if (pr) o.drawImage(pr, 0, 0, 160, 78, 0, 0, 160, 78);
    // Ombre portée douce sous l'avant-toit & corniche continue bronze-ivoire
    fr(o, "rgba(58,42,26,0.28)", 2, 78, w - 4, 5);
    fr(o, P.ivorySh, 0, 77, w, 2);
    fr(o, P.brDk, 0, 76, w, 2);
    fr(o, P.brLt, 0, 75, w, 1);

    // 3. Médaillon jade-émeraude sculpté sur le pignon central (zéro tour grise ni carré bleu !)
    el(o, P.brDk, cx, 50, 13, 13);
    el(o, P.brLt, cx, 50, 11, 11);
    o.save(); o.beginPath(); o.arc(cx, 50, 9.5, 0, 6.2832); o.clip();
    sprClean(o, "r7.crest_w_0", cx - 10, 40, 20, 20);
    o.restore();
    el(o, P.emDk, cx, 50, 4.5, 4.5);
    el(o, "#8ce3a8", cx, 50, 2.5, 2.5);

    // 4. 4 pilastres cannelés propres (w_pil_pair2 — zéro bande noire !) + fenêtres symétriques
    drawCleanPilaster(o, 4, 79, 14, h - 83, "L");
    drawCleanPilaster(o, 42, 79, 14, h - 83, "L");
    drawCleanPilaster(o, w - 56, 79, 14, h - 83, "R");
    drawCleanPilaster(o, w - 18, 79, 14, h - 83, "R");
    sprClean(o, "r7.sol_win_0", 22, 85, 16, 32);
    sprClean(o, "r7.sol_win_1", w - 38, 85, 16, 32);

    // 5. Porte double en chêne sculpté propre (r7.cdoor_w_c 48×32 natif)
    fr(o, P.brDk, cx - 25, h - 37, 50, 3);
    fr(o, P.brLt, cx - 24, h - 36, 48, 1);
    sprClean(o, "r7.cdoor_w_c", cx - 24, h - 34, 48, 32);

    // 6. Touches discrètes de lierre émeraude sur les coins extérieurs (fenêtres 100 % dégagées) & fanions
    sprClean(o, "r7.em_vine_l", 16, 77, 10, 11);
    sprClean(o, "r7.em_vine_d", w - 26, 77, 10, 11);
    drawWallBanner(o, 5, 83, true);
    drawWallBanner(o, w - 17, 83, true);

    _jadePavCache = { sig, canvas: cv };
    return cv;
  }

  /* === 7. PAVILLON DES SAGES / DES CARILLONS NE — 100 % PROPRE & SYMÉTRIQUE (160×128) === */
  let _bellPavCache = null;
  function getBellPavilionCanvas(b) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const rdy = (ready("r7.sol_pav_blue") && ready("r7.w_wall_f0") && ready("r7.w_pil_pair2") && ready("r7.cdoor_w_o") && ready("r7.sol_win_0") && ready("r7.sol_win_1") && ready("r7.crest_w_1")) ? 1 : 0;
    const sig = `bp_v82d_${b.x0},${b.y0},${b.x1},${b.y1},${T},${rdy}`;
    if (_bellPavCache && _bellPavCache.sig === sig) return _bellPavCache.canvas;
    if (!rdy) return null;

    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5);

    // 1. Soubassement maçonné calcaire ivoire plein (y=56..128)
    for (let ty = 56; ty < h; ty += 32) {
      for (let tx = 0; tx < w; tx += 32) {
        const ki = ((tx / 32 | 0) + (ty / 32 | 0)) % 3;
        spr(o, ty < 88 ? "r7.w_wall_b" + ki : "r7.w_wall_f" + ki, tx, ty, 32, 32);
      }
    }
    fr(o, "rgba(255,244,218,0.18)", 0, 56, w, h - 56);
    fr(o, P.ivorySh, 0, 56, 2, h - 56);
    fr(o, P.ivorySh, w - 2, 56, 2, h - 56);
    fr(o, P.ivoryDk, 0, h - 6, w, 4);
    fr(o, P.brLt, 0, h - 6, w, 1);
    fr(o, P.ivorySh, 0, h - 2, w, 2);

    // 2. Toiture bleu-ardoise à échelle 1:1 EXACTE (160×78 posé à y=0..78)
    sprClean(o, "r7.sol_pav_blue", 0, 0, 160, 78);
    // Ombre portée douce & corniche continue bronze-ivoire
    fr(o, "rgba(28,38,62,0.28)", 2, 78, w - 4, 5);
    fr(o, P.ivorySh, 0, 77, w, 2);
    fr(o, P.brDk, 0, 76, w, 2);
    fr(o, P.brLt, 0, 75, w, 1);

    // 3. Emblème carillon solaire doré sur le pignon central (zéro tour grise ni trou carré noir !)
    el(o, P.brDk, cx, 50, 13, 13);
    el(o, P.brLt, cx, 50, 11, 11);
    o.save(); o.beginPath(); o.arc(cx, 50, 9.5, 0, 6.2832); o.clip();
    sprClean(o, "r7.crest_w_1", cx - 10, 40, 20, 20);
    o.restore();
    // Petit carillon/cloche dorée stylisée au cœur du médaillon
    el(o, P.brDk, cx, 49, 4.2, 4.5);
    el(o, P.brHi, cx, 48.5, 3.0, 3.4);
    fr(o, P.brDk, cx - 4, 52, 8, 2);
    el(o, P.sun || "#ffd87a", cx, 54.5, 1.5, 1.5);

    // 4. 4 pilastres cannelés propres (w_pil_pair2 — zéro bande noire !) + fenêtres symétriques
    drawCleanPilaster(o, 4, 79, 14, h - 83, "L");
    drawCleanPilaster(o, 42, 79, 14, h - 83, "L");
    drawCleanPilaster(o, w - 56, 79, 14, h - 83, "R");
    drawCleanPilaster(o, w - 18, 79, 14, h - 83, "R");
    sprClean(o, "r7.sol_win_0", 22, 85, 16, 32);
    sprClean(o, "r7.sol_win_1", w - 38, 85, 16, 32);

    // 5. Arche ouverte accueillante (r7.cdoor_w_o 48×32 natif) baignée d'une douce lueur ambrée
    fr(o, P.brDk, cx - 25, h - 37, 50, 3);
    fr(o, P.brLt, cx - 24, h - 36, 48, 1);
    sprClean(o, "r7.cdoor_w_o", cx - 24, h - 34, 48, 32);
    fr(o, "rgba(255,214,128,0.16)", cx - 10, h - 28, 20, 22);

    // 6. Touches discrètes de lierre émeraude (fenêtres 100 % dégagées) & fanions cramoisi-or
    sprClean(o, "r7.em_vine_l", 16, 77, 10, 11);
    sprClean(o, "r7.em_vine_d", w - 26, 77, 10, 11);
    drawWallBanner(o, 5, 83, false);
    drawWallBanner(o, w - 17, 83, false);

    _bellPavCache = { sig, canvas: cv };
    return cv;
  }

  /* === 8. PILIERS D'ARCHES-PERGOLAS & MURS SPÉCIAUX (ZÉRO W_CPILLAR_V) === */
  function findArchPier(s, r, c) {
    const arches = s && s.landmarks && s.landmarks.cloisterArches;
    if (!arches) return null;
    for (let i = 0; i < arches.length; i++) {
      const ar = arches[i];
      if (inBox(ar.leftPier, c, r, 0)) return { side: "L", box: ar.leftPier };
      if (inBox(ar.rightPier, c, r, 0)) return { side: "R", box: ar.rightPier };
    }
    return null;
  }

  function drawArchPierTile(ctx, sx, sy, r, c, pr, t) {
    const b = pr.box, isBot = r === b.y1, isTop = r === b.y0;
    const isOut = pr.side === "L" ? c === b.x0 : c === b.x1;
    const baseKey = isTop ? "r7.w_wall_b1" : (isBot ? "r7.w_wall_f0" : "r7.w_wall_b0");
    if (!spr(ctx, baseKey, sx, sy, T, T)) fr(ctx, P.ivory, sx, sy, T, T);
    fr(ctx, "rgba(255,244,218,0.16)", sx, sy, T, T);
    // Pilastre propre continu sans couture (w_pil_pair2 — zéro bande noire !)
    if (isOut) {
      drawCleanPilaster(ctx, pr.side === "L" ? sx + 2 : sx + T - 18, sy, 16, T, pr.side, isTop ? "top" : "bot");
    }
    if (isTop) {
      fr(ctx, P.ivoryHi, sx, sy, T, 3);
      fr(ctx, P.brLt, sx, sy + 2, T, 1);
    }
    if (isOut) fr(ctx, P.ivorySh, pr.side === "L" ? sx : sx + T - 3, sy, 3, T);
    else fr(ctx, P.brDk, pr.side === "L" ? sx + T - 2 : sx, sy, 2, T);
    if (isBot) {
      fr(ctx, P.ivorySh, sx, sy + T - 3, T, 3);
      if (isOut) {
        // Lierre court contenu sur la pile (ne descend jamais sur les statues en y+1 !)
        sprClean(ctx, pr.side === "L" ? "r7.em_vine_l" : "r7.em_vine_d", sx + (pr.side === "L" ? 11 : 7), sy + 2, 13, 15);
      } else {
        const p = osc(t, 2.2, pr.side === "L" ? 0 : 1.5);
        el(ctx, P.brDk, sx + HALF, sy + 14, 9.5, 9.5);
        ctx.save(); ctx.beginPath(); ctx.arc(sx + HALF, sy + 14, 8, 0, 6.2832); ctx.clip();
        sprClean(ctx, "r7.crest_w_2", sx + 8, sy + 6, 16, 16);
        ctx.restore();
        drawGlow(ctx, sx + HALF, sy + 14, 15 + p * 3, "74,184,125", 0.16 + 0.06 * p);
      }
    }
    return true;
  }

  function drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) {
    const lm = s && s.landmarks;
    if (!lm) return false;
    if (lm.jadePavilion && inBox(lm.jadePavilion, c, r, 0)) {
      const b = lm.jadePavilion, cv = getJadePavilionCanvas(b);
      if (cv) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(cv, (c - b.x0) * T, (r - b.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
      } else {
        spr(ctx, "r7.w_wall_f" + ((r + c) % 3), sx, sy, T, T);
        fr(ctx, "rgba(255,244,218,0.18)", sx, sy, T, T);
      }
      return true;
    }
    if (lm.bellPavilion && inBox(lm.bellPavilion, c, r, 0)) {
      const b = lm.bellPavilion, cv = getBellPavilionCanvas(b);
      if (cv) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(cv, (c - b.x0) * T, (r - b.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
      } else {
        spr(ctx, "r7.w_wall_f" + ((r + c) % 3), sx, sy, T, T);
        fr(ctx, "rgba(255,244,218,0.18)", sx, sy, T, T);
      }
      return true;
    }
    const pr = findArchPier(s, r, c);
    if (pr) return drawArchPierTile(ctx, sx, sy, r, c, pr, t);
    if (WE.RUINES_COUR && WE.RUINES_COUR.drawSolarCryptArchWall && WE.RUINES_COUR.drawSolarCryptArchWall(ctx, sx, sy, r, c, t, s)) return true;
    void nW; void sW; void wW; void eW; void th;
    return false;
  }

  /* === 9. RELIEF : PASSAGES CRYPTES, PONT & ESCALIER === */
  function drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, ex) {
    const s = rc && rc.session, t = (rc && rc.t) || 0;
    if (tile === T_PASSAGE) {
      if (WE.RUINES_COUR && WE.RUINES_COUR.drawSolarCryptPassage && WE.RUINES_COUR.drawSolarCryptPassage(ctx, sx, sy, r, c, t, s)) return true;
      const psg = ex && ex.psgInfo;
      if (psg && psg.kind === "bridge") {
        const p = osc(t, 2.8, r * 0.5 + c * 0.6);
        drawGlow(ctx, sx + HALF, sy + HALF, 18, "66,198,217", 0.11 + 0.06 * p);
      } else if (psg && psg.kind === "stair_up") {
        const p = osc(t, 2.5, r * 0.5 + c * 0.6);
        drawGlow(ctx, sx + HALF, sy + HALF, 18, "74,184,125", 0.12 + 0.06 * p);
      }
    }
    void th;
    return false;
  }

  /* === 10. ARCHES-PERGOLAS ÉMERAUDE SURPLOMBANTES (POSÉES SOLIDEMENT SUR LEURS PILIERS) === */
  function drawCloisterArch(ctx, ar, camX, camY, t, viewW) {
    const x0 = ar.x0 * T - camX, x1 = (ar.x1 + 1) * T - camX, pw = x1 - x0;
    // Posée à ras du sommet des piles (ar.y0 * T - 18) — zéro flottement, zéro décalage !
    const ay = ar.y0 * T - camY - 18, ah = 34, cx = (x0 + x1) * 0.5;
    if (x1 < -40 || x0 > (viewW || 448) + 40) return;
    const spanX0 = (ar.leftPier.x1 + 1) * T - camX, spanX1 = ar.rightPier.x0 * T - camX;
    // Ombre douce au sol sous la voûte ouverte
    fr(ctx, "rgba(56,50,34,0.22)", spanX0, ay + ah + 26, spanX1 - spanX0, 12);
    // Architrave continue en vraies tuiles calcaire ivoire
    for (let tx = x0, i = 0; tx < x1; tx += T, i++) {
      const tw = Math.min(T, x1 - tx);
      ctx.save(); ctx.beginPath(); ctx.rect(tx, ay, tw, ah); ctx.clip();
      spr(ctx, "r7.w_wall_f" + (i % 3), tx, ay + 8, T, 28);
      spr(ctx, "r7.w_ramp_t", tx, ay - 2, T, 14);
      ctx.restore();
    }
    fr(ctx, "rgba(255,244,218,0.16)", x0, ay, pw, ah);
    // Voussoirs sculptés en écoinçon aux deux épaules de l'ouverture centrale
    const archR = 14;
    [spanX0, spanX1].forEach((ex, side) => {
      const sgn = side === 0 ? 1 : -1;
      ctx.fillStyle = P.ivoryDk;
      ctx.beginPath();
      ctx.moveTo(ex, ay + ah);
      ctx.lineTo(ex + sgn * archR, ay + ah);
      ctx.arcTo(ex, ay + ah, ex, ay + ah + archR, archR);
      ctx.lineTo(ex, ay + ah + archR);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = P.ivorySh; ctx.lineWidth = 1.5; ctx.stroke();
    });
    // Treille pergola émeraude & fleurie parfaitement centrée sur la crête
    const bStep = 22, bCount = Math.max(1, Math.floor((pw - 8) / bStep));
    const bStart = x0 + (pw - (bCount * bStep - 2)) * 0.5;
    for (let i = 0; i < bCount; i++) {
      const bx = bStart + i * bStep;
      sprClean(ctx, (i & 1) ? "r7.em_bush_0" : "r7.em_bush_1", bx, ay - 10, 20, 16);
      if (i % 2 === 1 && i < bCount - 1) sprClean(ctx, FLW[i % 3], bx + 3.5, ay - 11, 13, 13);
    }
    // Filets laiton & pierre de finition
    fr(ctx, P.brLt, x0, ay, pw, 2);
    fr(ctx, P.brHi, x0, ay, pw, 1);
    fr(ctx, P.br, x0, ay + ah - 3, pw, 2);
    fr(ctx, P.ivorySh, x0, ay + ah - 1, pw, 2);
    fr(ctx, P.ivorySh, x0, ay, 2, ah);
    fr(ctx, P.ivorySh, x1 - 2, ay, 2, ah);
    // Clé de voûte centrale : blason bronze serti + cabochon jade lumineux (zéro carré bleu !)
    const p = osc(t, 2.1, ar.style === "north" ? 1.1 : 0);
    fr(ctx, P.brDk, cx - 13, ay + 7, 26, 22);
    fr(ctx, P.brLt, cx - 12, ay + 8, 24, 20);
    if (!sprClean(ctx, "r7.crest_w_0", cx - 9, ay + 9, 18, 18)) el(ctx, P.ivoryHi, cx, ay + 18, 8, 8);
    el(ctx, P.brDk, cx, ay + 18, 4.4, 4.4);
    el(ctx, P.emDk, cx, ay + 18, 3.3, 3.3);
    el(ctx, `rgba(140,235,178,${(0.78 + 0.22 * p).toFixed(2)})`, cx, ay + 18, 2.1, 2.1);
    drawGlow(ctx, cx, ay + 18, 34 + p * 5, "74,184,125", 0.14 + 0.05 * p);
  }

  /* === 11. AMBIANCE : ARCHES, HALOS & FEUILLES ÉMERAUDE DÉRIVANTES === */
  function drawAtmosphere(rc, th) {
    if (!rc || !rc.ctx) return;
    const ctx = rc.ctx, s = rc.session, lm = s && s.landmarks;
    const w = rc.viewW || rc.VIEW_W || 448, h = rc.viewH || rc.VIEW_H || 352;
    const cx = rc.camX || 0, cy = rc.camY || 0, t = rc.t || 0;
    const p = osc(t, 2.1, 0.4);
    if (lm && lm.cloisterArches) {
      for (let i = 0; i < lm.cloisterArches.length; i++) drawCloisterArch(ctx, lm.cloisterArches[i], cx, cy, t, w);
    }
    if (lm && lm.jadePavilion) {
      const b = lm.jadePavilion;
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y0 + 1.4) * T - cy, 78 + p * 7, "74,184,125", 0.12 + 0.04 * p);
    }
    if (lm && lm.bellPavilion) {
      const b = lm.bellPavilion;
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y0 + 1.4) * T - cy, 76 + p * 7, P.sunRgb, 0.12 + 0.04 * p);
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y1 + 0.3) * T - cy, 34 + p * 3, "255,214,128", 0.12 + 0.04 * p);
    }
    if (lm && lm.jadeSanctuary) {
      drawGlow(ctx, (lm.jadeSanctuary.x + 0.5) * T - cx, (lm.jadeSanctuary.y + 0.5) * T - cy, 82 + p * 8, "74,184,125", 0.10 + 0.04 * p);
    }
    if (lm && lm.lotusBasins) {
      for (let i = 0; i < lm.lotusBasins.length; i++) {
        const lb = lm.lotusBasins[i];
        drawGlow(ctx, (lb.x + 0.5) * T - cx, (lb.y + 0.5) * T - cy, 40 + p * 4, "168,240,247", 0.09 + 0.04 * p);
      }
    }
    if (lm && lm.cryptEntries) {
      for (let i = 0; i < lm.cryptEntries.length; i++) {
        const ce = lm.cryptEntries[i];
        drawGlow(ctx, (ce.x + 0.5) * T - cx, (ce.y + 0.5) * T - cy, 52 + p * 5, "66,198,217", 0.11 + 0.04 * p);
      }
    }
    for (let i = 0; i < 14; i++) {
      const sd = (i * 2246822519) >>> 0, tw = osc(t, 1.7 + (i % 3) * 0.4, sd & 31);
      if (tw < 0.25) continue;
      const x = (((sd % w) + t * (7 + (i % 4) * 2) + Math.sin(t * 1.4 + i) * 6 - cx * 0.30) % w + w) % w;
      const y = ((((sd >>> 10) % h) + t * (5 + (i % 2) * 2) - cy * 0.30) % h + h) % h;
      ctx.fillStyle = (i % 3 === 0)
        ? `rgba(255,244,207,${Math.min(0.72, (tw - 0.2) * 0.85).toFixed(2)})`
        : `rgba(140,227,168,${Math.min(0.68, (tw - 0.2) * 0.82).toFixed(2)})`;
      ctx.fillRect(Math.round(x), Math.round(y), 3, 2);
    }
    void th;
  }

  RS.registerZone("ruines_cloitre", { drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere });

  WE.RUINES_CLOITRE = {
    VERSION: "V8.2d",
    drawLotusBasinsInTile, drawPoolSpoutsInTile, drawJadeSanctuaryInTile,
    drawCloisterMedallionInTile, drawJadeUrn, drawFlutedColumn, drawRoyalBanner,
    getJadePavilionCanvas, getBellPavilionCanvas, drawCloisterArch,
    drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere
  };
})();
