/* BIOME 7 — RUINES OUBLIÉES : Z1 COUR DES AUTOMATES (v82b — Passe 1 ultra-soignée)
   Correctif T=32, Pavillon des Archives 100% vraies tuiles propres (sol_pav_red + w_pil_pair + cdoor_w_o),
   Place des Automates en astrolabe calcaire/bronze/turquoise + fnt_md (zéro carré bleu fnt_jet),
   fosses d'engrenages sous floor_grate_0, atelier d'horlogerie antique (0 sci-fi),
   arche des Cryptes sol_slate_arch, bannières vives & Veilleur Kael centré. */
(() => {
  "use strict";
  const WE = (window._WE = window._WE || {});
  const RH = WE._ruinesRenderHelpers;
  const RS = WE.RUINES_SOLAR;
  if (!RH || !RS) return;

  const T = (window.MapEngine && window.MapEngine.Config && window.MapEngine.Config.TILE_PX) || 32;
  const T_FLOOR = WE.T_FLOOR !== undefined ? WE.T_FLOOR : 0;
  const T_PATH = WE.T_PATH !== undefined ? WE.T_PATH : 1;
  const T_WALL = WE.T_WALL !== undefined ? WE.T_WALL : 2;
  const T_BRIDGE = WE.T_BRIDGE !== undefined ? WE.T_BRIDGE : 5;
  const T_CAMP = WE.T_CAMP !== undefined ? WE.T_CAMP : 6;
  const T_ALTAR = WE.T_ALTAR !== undefined ? WE.T_ALTAR : 7;
  const T_FOUNTAIN = WE.T_FOUNTAIN !== undefined ? WE.T_FOUNTAIN : 8;
  const T_PASSAGE = WE.T_PASSAGE !== undefined ? WE.T_PASSAGE : 9;

  const { spr, sprClean, ready, drawGlow, drawShadow, osc } = RH;
  const P = RS.SOLAR_PAL;
  const fr = RS.fr || ((ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); });
  const el = RS.el || ((ctx, col, cx, cy, rx, ry) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(Math.round(cx), Math.round(cy), rx, ry, 0, 0, 6.2832); ctx.fill(); });
  const inBox = RS.inBox || ((b, c, r, pad) => Boolean(b && c >= b.x0 - (pad || 0) && c <= b.x1 + (pad || 0) && r >= b.y0 - (pad || 0) && r <= b.y1 + (pad || 0)));
  const isPathTile = t => t === T_PATH || t === T_CAMP || t === T_ALTAR || t === T_BRIDGE || t === T_FOUNTAIN || t === T_PASSAGE;
  const seq = (p, n) => Array.from({ length: n }, (_, i) => "r7." + p + i);
  const K_CBRZ = seq("c_brazier_w_", 8);

  /* === 1. UTILITAIRE : CHEVRON DORÉ / CYAN === */
  function drawChevron(ctx, sx, sy, dir, t, rgb, ph) {
    const p = osc(t, 3.6, ph || 0), mv = Math.sin((t || 0) * 4.0 + (ph || 0)) * 1.3;
    ctx.save();
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    const trace = () => {
      ctx.beginPath();
      if (dir === "N") { ctx.moveTo(sx + 10, sy + 20 + mv); ctx.lineTo(sx + 16, sy + 13 + mv); ctx.lineTo(sx + 22, sy + 20 + mv); }
      else if (dir === "S") { ctx.moveTo(sx + 10, sy + 12 - mv); ctx.lineTo(sx + 16, sy + 19 - mv); ctx.lineTo(sx + 22, sy + 12 - mv); }
      else if (dir === "W") { ctx.moveTo(sx + 20 + mv, sy + 10); ctx.lineTo(sx + 13 + mv, sy + 16); ctx.lineTo(sx + 20 + mv, sy + 22); }
      else { ctx.moveTo(sx + 12 - mv, sy + 10); ctx.lineTo(sx + 19 - mv, sy + 16); ctx.lineTo(sx + 12 - mv, sy + 22); }
    };
    ctx.strokeStyle = "rgba(62,46,24,0.72)"; ctx.lineWidth = 4.2; trace(); ctx.stroke();
    ctx.strokeStyle = `rgba(${rgb || "255,244,196"},${(0.80 + 0.20 * p).toFixed(2)})`; ctx.lineWidth = 2.2; trace(); ctx.stroke();
    ctx.restore();
  }

  /* === 2. CADRAN ASTROLABE DE LA PLACE DES AUTOMATES (calcaire ivoire, bronze & turquoise — 0 escalier parasite) === */
  function drawAutomatonPlazaInTile(ctx, sx, sy, r, c, t, ap) {
    const rPx = (ap.r || 3.5) * T;
    if (Math.hypot(c - ap.x, r - ap.y) * T > rPx + T) return;
    const cx = sx + (ap.x - c) * T + T * 0.5, cy = sy + (ap.y - r) * T + T * 0.5;
    const p = osc(t, 1.9, 0.3);
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    // Légère ombre d'encastrement & disque poli en calcaire ivoire clair (cohérence totale Z0)
    el(ctx, "rgba(72,56,36,0.28)", cx, cy + 2, rPx + 2, rPx + 2);
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rPx, 0, 6.2832); ctx.clip();
    el(ctx, "#ece3cd", cx, cy, rPx, rPx);
    const ox0 = Math.floor((cx - rPx) / T) * T, oy0 = Math.floor((cy - rPx) / T) * T;
    ctx.globalAlpha = 0.28;
    for (let py = oy0; py < cy + rPx; py += T) {
      for (let px = ox0; px < cx + rPx; px += T) spr(ctx, "r7.sol_light_c", px, py, T, T);
    }
    ctx.globalAlpha = 1;
    el(ctx, "rgba(255,248,224,0.34)", cx, cy, rPx, rPx);
    // Couronnes concentriques pierre dorée & calcaire
    el(ctx, "rgba(208,186,142,0.36)", cx, cy, rPx * 0.84, rPx * 0.84);
    el(ctx, "rgba(246,237,214,0.58)", cx, cy, rPx * 0.68, rPx * 0.68);
    el(ctx, "rgba(212,192,150,0.32)", cx, cy, rPx * 0.44, rPx * 0.44);
    ctx.restore();

    // Double cadre extérieur bronze ciselé & pierre ombrée
    ctx.strokeStyle = P.ivorySh; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 2.5, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brDk; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 2.5, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 2.5, 0, 6.2832); ctx.stroke();

    // 24 graduations horaires ciselées sur la couronne externe
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * 6.2832, maj = i % 6 === 0, mid = i % 3 === 0;
      const r0 = rPx * (maj ? 0.82 : mid ? 0.86 : 0.90), r1 = rPx * 0.96;
      ctx.strokeStyle = maj ? P.brHi : P.brDk;
      ctx.lineWidth = maj ? 2.4 : 1.2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.stroke();
    }

    // Anneau turquoise incrusté (écho de l'eau solaire & du bassin central)
    ctx.strokeStyle = `rgba(24,154,180,${(0.58 + 0.14 * p).toFixed(2)})`; ctx.lineWidth = 4.6;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.84, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = `rgba(128,228,242,${(0.45 + 0.25 * p).toFixed(2)})`; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.84, 0, 6.2832); ctx.stroke();

    // 8 rayons solaires dorés convergents vers la fontaine centrale
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.2832, maj = i % 2 === 0;
      ctx.strokeStyle = maj ? P.brDk : P.br;
      ctx.lineWidth = maj ? 3.2 : 1.8;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * rPx * 0.28, cy + Math.sin(a) * rPx * 0.28);
      ctx.lineTo(cx + Math.cos(a) * rPx * (maj ? 0.92 : 0.72), cy + Math.sin(a) * rPx * (maj ? 0.92 : 0.72));
      ctx.stroke();
      ctx.strokeStyle = maj ? P.brHi : P.brLt;
      ctx.lineWidth = maj ? 1.4 : 0.8;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * rPx * 0.28, cy + Math.sin(a) * rPx * 0.28);
      ctx.lineTo(cx + Math.cos(a) * rPx * (maj ? 0.90 : 0.70), cy + Math.sin(a) * rPx * (maj ? 0.90 : 0.70));
      ctx.stroke();
    }

    // 4 médaillons bronze sculptés aux points cardinaux (r7.crest_w_0..3)
    const card = [[0, -1, "r7.crest_w_0"], [1, 0, "r7.crest_w_1"], [0, 1, "r7.crest_w_2"], [-1, 0, "r7.crest_w_3"]];
    for (let i = 0; i < 4; i++) {
      const mx = cx + card[i][0] * rPx * 0.66, my = cy + card[i][1] * rPx * 0.66;
      el(ctx, P.brDk, mx, my, 11.5, 11.5);
      el(ctx, P.brLt, mx, my, 9.5, 9.5);
      ctx.save(); ctx.beginPath(); ctx.arc(mx, my, 8, 0, 6.2832); ctx.clip();
      sprClean(ctx, card[i][2], mx - 9, my - 9, 18, 18);
      ctx.restore();
    }

    // Bague dentée d'automate tournant lentement autour de la fontaine
    ctx.save(); ctx.translate(cx, cy); ctx.rotate((t || 0) * 0.18);
    ctx.strokeStyle = P.br; ctx.lineWidth = 2.2;
    ctx.setLineDash([7, 5]);
    ctx.beginPath(); ctx.arc(0, 0, rPx * 0.44, 0, 6.2832); ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 6.2832;
      el(ctx, P.brDk, Math.cos(a) * rPx * 0.44, Math.sin(a) * rPx * 0.44, 3.6, 3.6);
      el(ctx, P.brHi, Math.cos(a) * rPx * 0.44, Math.sin(a) * rPx * 0.44, 1.9, 1.9);
    }
    ctx.restore();
    drawGlow(ctx, cx, cy, rPx * 0.56, "66,198,217", 0.11 + 0.05 * p);
    // Fontaine octogonale complète fnt_md (60×60) clippée par tuile — zéro coupure par les cases voisines !
    const p2 = osc(t, 3.8, 1.3);
    drawShadow(ctx, cx, cy + 9, 25, 13, 0.28);
    if (!sprClean(ctx, "r7.fnt_md", cx - 30, cy - 30, 60, 60)) {
      el(ctx, P.ivorySh, cx, cy + 2, 22, 14);
      el(ctx, P.ivoryHi, cx, cy - 1, 20, 12);
      el(ctx, P.wat, cx, cy - 1, 15, 8.5);
    }
    ctx.strokeStyle = `rgba(182,244,248,${(0.42 + 0.26 * p).toFixed(2)})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(cx, cy + 2, 11 + p * 4, 6 + p * 2, 0, 0, 6.2832); ctx.stroke();
    // Fine gerbe d'eau cristalline animée au sommet du bec central
    const jh = 5 + p2 * 3;
    el(ctx, "rgba(218,250,255,0.88)", cx, cy - 16 - jh * 0.3, 2.4, jh * 0.55);
    el(ctx, "rgba(255,255,255,0.95)", cx, cy - 18 - jh * 0.5, 1.6, 2.2);
    const dy = p2 * 6;
    fr(ctx, "rgba(210,248,255,0.78)", cx - 5 - p2 * 2, cy - 13 + dy, 2, 2);
    fr(ctx, "rgba(210,248,255,0.78)", cx + 3 + p2 * 2, cy - 13 + dy, 2, 2);
    ctx.restore();
  }

  /* === 3. ENGRENAGES MÉCANIQUES SOUS GRILLE SOMBRE (floor_grate_0 en mosaïque 16×16 — zéro clk_grid jaune !) === */
  function drawFloorGearsInTile(ctx, sx, sy, r, c, t, gears) {
    if (!gears || !gears.length) return;
    for (let i = 0; i < gears.length; i++) {
      const g = gears[i];
      // Petite marge propre pour la fosse (27,16) afin de ne toucher ni la stèle (25,15) ni l'orbe (28,16)
      const radTiles = (g.x === 27 && g.y === 16) ? 0.72 : Math.min(g.r || 1.0, 1.05);
      const rPx = radTiles * T;
      if (Math.hypot(c - g.x, r - g.y) * T > rPx + T) continue;
      const cx = sx + (g.x - c) * T + T * 0.5, cy = sy + (g.y - r) * T + T * 0.5;
      ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
      // Ombre de margelle en pierre chaude
      el(ctx, "rgba(62,48,30,0.34)", cx, cy + 1.5, rPx + 4.5, rPx + 4.5);
      el(ctx, P.ivorySh, cx, cy, rPx + 3.5, rPx + 3.5);
      el(ctx, P.ivoryDk, cx, cy, rPx + 2.5, rPx + 2.5);
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rPx, 0, 6.2832); ctx.clip();
      // Fosse mécanique profonde bleu-pétrole / ardoise sombre
      el(ctx, "#0e2a34", cx, cy, rPx, rPx);
      el(ctx, "rgba(24,116,136,0.22)", cx, cy, rPx * 0.78, rPx * 0.78);
      RS.drawBrassGear(ctx, cx, cy, rPx - 3, (t || 0) * (i & 1 ? -0.40 : 0.36) + i * 0.6, 0.94, osc(t, 2.0, i));
      // Fin reflet cyan d'eau/profondeur sous la grille
      drawGlow(ctx, cx, cy, rPx * 0.75, "66,198,217", 0.14);
      // Mosaïque propre floor_grate_0 (16×16 non étirée)
      ctx.globalAlpha = 0.58;
      const gx0 = Math.floor((cx - rPx) / 16) * 16, gy0 = Math.floor((cy - rPx) / 16) * 16;
      for (let py = gy0; py < cy + rPx; py += 16) {
        for (let px = gx0; px < cx + rPx; px += 16) {
          sprClean(ctx, "r7.floor_grate_0", px, py, 16, 16);
        }
      }
      ctx.globalAlpha = 1;
      // Ombre interne portée par la bordure nord
      ctx.strokeStyle = "rgba(4,16,22,0.58)"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(cx, cy + 1.5, rPx, 0, 6.2832); ctx.stroke();
      ctx.restore();
      // Cerclage bronze antique ciselé
      ctx.strokeStyle = P.brDk; ctx.lineWidth = 3.0;
      ctx.beginPath(); ctx.arc(cx, cy, rPx, 0, 6.2832); ctx.stroke();
      ctx.strokeStyle = P.brLt; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(cx, cy, rPx, 0, 6.2832); ctx.stroke();
      ctx.restore();
    }
  }

  /* === 4. PAVILLON DES ARCHIVES — 100% VRAIES TUILES PROPRES (224×224 exact, zéro tour grise ni double porte noire) === */
  let _solarArchCache = null;

  function getSolarArchivesCanvas(b) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const rdy = (ready("r7.sol_pav_red") && ready("r7.w_wall_f0") && ready("r7.w_pil_pair") && ready("r7.cdoor_w_o") && ready("r7.sol_win_2") && ready("r7.sol_win_r1")) ? 1 : 0;
    const sig = `sol_vt2_${b.x0},${b.y0},${b.x1},${b.y1},${T},${rdy}`;
    if (_solarArchCache && _solarArchCache.sig === sig) return _solarArchCache.canvas;
    if (!rdy) return null;

    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5);

    // 1. Maçonnerie de façade calcaire ivoire harmonisée (y=116..224)
    for (let ty = 116; ty < h; ty += 32) {
      for (let tx = 0; tx < w; tx += 32) {
        const ki = ((tx / 32 | 0) + (ty / 32 | 0)) % 3;
        spr(o, ty < 148 ? "r7.w_wall_b" + ki : "r7.w_wall_f" + ki, tx, ty, 32, 32);
      }
    }
    // Légère patine crème/ivoire chaude pour accorder le soubassement au mur crème du pavillon
    fr(o, "rgba(255,244,218,0.22)", 0, 116, w, h - 116);
    // Arêtes latérales et plinthe de pierre ciselée à la base (y=214..224)
    fr(o, P.ivorySh, 0, 116, 2, h - 116);
    fr(o, P.ivorySh, w - 2, 116, 2, h - 116);
    fr(o, P.ivoryDk, 0, h - 10, w, 7);
    fr(o, P.ivoryHi, 0, h - 11, w, 2);
    fr(o, P.brLt, 0, h - 10, w, 1);
    fr(o, P.ivorySh, 0, h - 3, w, 3);

    // 2. Bandes de corniche sous le toit & ombre portée douce de l'avant-toit
    fr(o, "rgba(58,42,26,0.34)", 0, 128, w, 8);
    fr(o, "rgba(58,42,26,0.16)", 0, 136, w, 6);

    // 3. Grand toit terre cuite & pignon central (r7.sol_pav_red 160×112 -> 224×150, propre & sans tour coupée)
    sprClean(o, "r7.sol_pav_red", 0, 0, w, 150);
    // Raccord net crème-pierre entre l'étage supérieur et la façade basse
    fr(o, P.brDk, 6, 134, w - 12, 2);
    fr(o, P.brLt, 6, 133, w - 12, 1);

    // Helper médaillon horloge solaire antique (remplace la mini fenêtre carrée sol_win_r1 dans un rond)
    const drawClockMedallion = (mx, my, rad) => {
      el(o, P.ivorySh, mx, my, rad + 1.5, rad + 1.5);
      el(o, P.brDk, mx, my, rad, rad);
      el(o, P.brLt, mx, my, rad - 2, rad - 2);
      el(o, "#125264", mx, my, rad - 4, rad - 4);
      // Anneau turquoise lumineux interne
      o.strokeStyle = "#48d0e4"; o.lineWidth = 1.4;
      o.beginPath(); o.arc(mx, my, rad - 5.5, 0, 6.2832); o.stroke();
      // 4 index horaires cardinaux dorés
      fr(o, P.brHi, mx - 1, my - rad + 4.5, 2, 2.5);
      fr(o, P.brHi, mx - 1, my + rad - 7, 2, 2.5);
      fr(o, P.brHi, mx - rad + 4.5, my - 1, 2.5, 2);
      fr(o, P.brHi, mx + rad - 7, my - 1, 2.5, 2);
      // Aiguilles en or
      o.strokeStyle = "#fff0b8"; o.lineWidth = 1.6; o.lineCap = "round";
      o.beginPath();
      o.moveTo(mx, my); o.lineTo(mx, my - (rad - 7.5));
      o.moveTo(mx, my); o.lineTo(mx + (rad - 9.5), my + 2);
      o.stroke();
      el(o, P.brHi, mx, my, 2, 2);
    };

    // 4. Grand médaillon horloge solaire sur le pignon central + épi de faîtage doré
    drawClockMedallion(cx, 50, 15.5);
    el(o, P.brDk, cx, 10, 5, 5);
    el(o, P.brHi, cx, 9, 3, 3);

    // 5. Fenêtres vitraux turquoise symétriques (x=34..52 et x=172..190) + lierre discret
    sprClean(o, "r7.sol_win_2", 34, 152, 18, 34);
    sprClean(o, "r7.sol_win_2", w - 52, 152, 18, 34);
    sprClean(o, "r7.em_vine_l", 4, 136, 18, 22);
    sprClean(o, "r7.em_vine_d", w - 22, 136, 18, 22);

    // 6. 4 colonnes jumelles propres (28px, symétrie mathématique exacte sur 224px)
    [2, 54, w - 82, w - 30].forEach(colX => {
      fr(o, P.ivorySh, colX + 1, h - 18, 26, 16);
      fr(o, P.ivoryHi, colX + 2, h - 19, 24, 3);
      fr(o, P.brLt, colX + 2, h - 18, 24, 1);
      sprClean(o, "r7.w_pil_pair", colX, h - 84, 28, 66);
      fr(o, P.ivoryHi, colX, h - 86, 28, 3);
      fr(o, P.brLt, colX + 1, h - 83, 26, 2);
    });

    // 7. Portail monumental central aligné entre les colonnes intérieures (x=82..142, pCx=112)
    const pX0 = (b.doorX0 - b.x0) * T, pW = (b.doorX1 - b.doorX0 + 1) * T, pCx = pX0 + pW * 0.5;
    fr(o, P.ivoryDk, pCx - 30, h - 86, 60, 86);
    // Double porte ouverte en bois & ferrures antiques (48×32 -> 66×46 sans chevaucher les colonnes)
    sprClean(o, "r7.cdoor_w_o", pCx - 33, h - 46, 66, 46);
    // Lueur chaleureuse de la bibliothèque par l'embrasure ouverte
    const lg = o.createLinearGradient(0, h - 44, 0, h - 4);
    lg.addColorStop(0, "rgba(255,214,120,0.44)");
    lg.addColorStop(1, "rgba(255,196,92,0.12)");
    o.fillStyle = lg;
    o.fillRect(Math.round(pCx - 13), h - 42, 26, 40);
    // Linteau bronze ciselé & petit médaillon horloge au-dessus de la porte
    fr(o, P.ivorySh, pCx - 34, h - 52, 68, 7);
    fr(o, P.ivoryHi, pCx - 34, h - 52, 68, 2);
    fr(o, P.brLt, pCx - 32, h - 47, 64, 2);
    drawClockMedallion(pCx, h - 68, 12.5);

    // 8. Deux bannières cramoisies/or propres (r7.rc_banner_r_0) centrées sur les pilastres intérieurs
    sprClean(o, "r7.rc_banner_r_0", 59, h - 72, 18, 28);
    sprClean(o, "r7.rc_banner_r_0", w - 77, h - 72, 18, 28);

    _solarArchCache = { sig, canvas: cv };
    return cv;
  }

  function drawSolarArchivesWall(ctx, sx, sy, r, c, t, s) {
    const b = s && s.landmarks && s.landmarks.archivesBuilding;
    if (!inBox(b, c, r, 0)) return false;
    const cv = getSolarArchivesCanvas(b);
    if (!cv) {
      spr(ctx, "r7.w_wall_f" + ((r + c) % 3), sx, sy, T, T);
      fr(ctx, "rgba(255,244,218,0.18)", sx, sy, T, T);
      return true;
    }
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(cv, (c - b.x0) * T, (r - b.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
    void t;
    return true;
  }

  function drawSolarArchivesDoorRelief(ctx, sx, sy, r, c, t, s) {
    const b = s && s.landmarks && s.landmarks.archivesBuilding;
    if (!b || r !== b.doorY || c < b.doorX0 || c > b.doorX1) return false;
    const mid = Math.floor((b.doorX0 + b.doorX1) / 2), p = osc(t, 2.6, c * 0.4);
    spr(ctx, "r7.sol_light_c", sx, sy, T, T);
    fr(ctx, "rgba(255,244,212,0.18)", sx, sy, T, T);
    // Ombre portée du pavillon sur la rangée de seuil
    fr(ctx, "rgba(58,44,28,0.34)", sx, sy, T, 5);
    fr(ctx, "rgba(58,44,28,0.14)", sx, sy + 5, T, 4);
    // Fin tapis d'accueil en pierre dorée bordé de bronze
    fr(ctx, "rgba(226,188,107,0.22)", sx, sy + 2, T, T - 4);
    if (c === b.doorX0) fr(ctx, P.br, sx, sy + 2, 2, T - 4);
    if (c === b.doorX1) fr(ctx, P.br, sx + T - 2, sy + 2, 2, T - 4);
    fr(ctx, P.brLt, sx, sy + T - 3, T, 2);
    if (c === mid) {
      drawGlow(ctx, sx + 16, sy + 10, 28, "255,220,140", 0.22 + 0.08 * p);
      drawGlow(ctx, sx + 16, sy + 14, 16, "66,198,217", 0.12 + 0.05 * p);
      drawChevron(ctx, sx, sy + 3, "N", t, "255,244,196", 0.2);
    }
    return true;
  }

  /* === 5. ARCHE OUEST DES CRYPTES (sol_slate_arch propre + descente turquoise lisible) === */
  function findSolarCrypt(s, r, c, wall) {
    const list = s && s.landmarks && s.landmarks.cryptEntries;
    if (!list) return null;
    const d = wall ? 1 : 0;
    for (let i = 0; i < list.length; i++) {
      const ce = list[i];
      if (ce.dir === "W" && c === ce.x - d && r >= ce.y - 1 && r <= ce.y + 1) return ce;
      if (ce.dir === "E" && c === ce.x + d && r >= ce.y - 1 && r <= ce.y + 1) return ce;
    }
    return null;
  }

  function drawSolarCryptArchWall(ctx, sx, sy, r, c, t, s) {
    const ce = findSolarCrypt(s, r, c, true);
    if (!ce) return false;
    const p = osc(t, 2.4, r * 0.8), bf = (Math.floor((t || 0) * 8) + r * 3 + c) & 7;
    const isW = ce.dir === "W";
    spr(ctx, "r7.w_wall_b" + ((c + r) % 3), sx, sy, T, T);
    fr(ctx, "rgba(236,228,208,0.14)", sx, sy, T, T);
    if (r === ce.y) {
      // Belle arche d'ardoise symétrique avec légère profondeur turquoise interne
      sprClean(ctx, "r7.sol_slate_arch", sx, sy, T, T);
      fr(ctx, "rgba(10,54,70,0.42)", sx + 9, sy + 12, 14, 18);
      drawGlow(ctx, sx + (isW ? 22 : 10), sy + 18, 19 + p * 3, "66,198,217", 0.28 + 0.10 * p);
    } else {
      // Braseros d'encadrement proprement centrés sans coupure
      const bx = sx + 7, by = r < ce.y ? sy - 1 : sy - 5;
      sprClean(ctx, K_CBRZ[bf], bx, by, 18, 34);
      drawGlow(ctx, bx + 9, by + 12, 22, "255,208,108", 0.22 + 0.08 * p);
    }
    return true;
  }

  function drawSolarCryptPassage(ctx, sx, sy, r, c, t, s) {
    const ce = findSolarCrypt(s, r, c, false);
    if (!ce) return false;
    const p = osc(t, 2.6, r * 0.7), isW = ce.dir === "W";
    // Seuil de descente propre en dalles ivoire -> brume turquoise des Cryptes (sans grille noire écrasée)
    const g = ctx.createLinearGradient(isW ? sx : sx + T, sy, isW ? sx + T : sx, sy);
    g.addColorStop(0, "rgba(12,62,78,0.78)");
    g.addColorStop(0.55, `rgba(42,168,192,${(0.24 + 0.10 * p).toFixed(2)})`);
    g.addColorStop(1, "rgba(236,228,208,0)");
    ctx.fillStyle = g; ctx.fillRect(sx, sy, T, T);
    // Fines marches de pierre indiquant la descente souterraine
    for (let i = 0; i < 3; i++) {
      const mx = isW ? sx + i * 7 : sx + T - 4 - i * 7;
      fr(ctx, "rgba(10,36,48,0.34)", mx, sy + 2, 2, T - 4);
      fr(ctx, "rgba(168,240,247,0.22)", mx + (isW ? 2 : -1), sy + 2, 1, T - 4);
    }
    if (r === ce.y) {
      drawGlow(ctx, sx + (isW ? 8 : 24), sy + 16, 26, "66,198,217", 0.24 + 0.10 * p);
      drawChevron(ctx, sx, sy, ce.dir, t, "168,240,247", 0.4);
    }
    return true;
  }

  /* === 6. FONTAINE CENTRALE DES AUTOMATES (dessinée clippée par tuile dans drawAutomatonPlazaInTile) === */
  function drawSolarAutomatonFountain(ctx, sx, sy, t) {
    // La fontaine fnt_md (60×60) est déjà rendue pixel-parfaitement dans drawAutomatonPlazaInTile
    // (clippée par tuile pour zéro coupure des voisines). Ici on ajoute juste le doux halo lumineux.
    const p = osc(t, 2.4, 0.1), p2 = osc(t, 3.8, 1.3);
    const cx = sx + T * 0.5, cy = sy + T * 0.5;
    drawGlow(ctx, cx, cy - 2, 34 + p * 5, "66,198,217", 0.20 + 0.08 * p);
    drawGlow(ctx, cx, cy - 14, 18 + p2 * 3, "255,236,164", 0.14 + 0.06 * p2);
    return true;
  }

  /* === 7. ATELIER D'HORLOGERIE ANTIQUE (NE, 0 sci-fi) & BANNIÈRES ÉMERAUDE LUMINEUSES === */
  function drawClockworkWorkshopDecal(ctx, sx, sy, r, c, t) {
    // Tapis de dalle sombre bordé bronze exactement aligné sous l'atelier (29..32, 14)
    if (r === 14 && c >= 29 && c <= 32) {
      fr(ctx, "rgba(128,108,78,0.16)", sx, sy + 2, T, T - 4);
      fr(ctx, P.brDk, sx, sy + 2, T, 1);
      fr(ctx, P.brDk, sx, sy + T - 3, T, 1);
      if (c === 29) fr(ctx, P.brDk, sx, sy + 2, 1, T - 4);
      if (c === 32) fr(ctx, P.brDk, sx + T - 1, sy + 2, 1, T - 4);
    }
    // (29,14) Établi d'horloger propre (remplace r7.clk_bench rectangle plat)
    if (c === 29 && r === 14) {
      drawShadow(ctx, sx + 16, sy + 26, 14, 4.8, 0.26);
      sprClean(ctx, "r7.desk_o", sx, sy + 2, 32, 28);
      sprClean(ctx, "r7.int_scroll_a", sx + 1, sy + 6, 14, 14);
      sprClean(ctx, "r7.int_scroll_b", sx + 16, sy + 8, 14, 14);
      return true;
    }
    // (30,14) Bac de trempe en bois & eau bleue bien dégagé (zéro caisse posée dans l'eau !)
    if (c === 30 && r === 14) {
      drawShadow(ctx, sx + 16, sy + 25, 14, 4.5, 0.24);
      sprClean(ctx, "r7.clk_trough", sx + 2, sy + 10, 28, 15);
      return true;
    }
    // (31,14) Enclume unique nette (r7.clk_anvil_1) sur socle de pierre ciselé
    if (c === 31 && r === 14) {
      drawShadow(ctx, sx + 16, sy + 26, 13, 5, 0.28);
      fr(ctx, P.ivorySh, sx + 4, sy + 19, 24, 8);
      fr(ctx, P.ivoryDk, sx + 5, sy + 18, 22, 6);
      sprClean(ctx, "r7.clk_anvil_1", sx + 1, sy + 7, 30, 16);
      return true;
    }
    // (32,14) Caisse d'outils + baril de fournitures horlogères propres
    if (c === 32 && r === 14) {
      drawShadow(ctx, sx + 16, sy + 26, 12, 4.5, 0.24);
      sprClean(ctx, "r7.clk_crate_0", sx + 2, sy + 9, 17, 17);
      sprClean(ctx, "r7.crate_o_0", sx + 15, sy + 12, 15, 15);
      return true;
    }
    // (28,16) Orbe de régulation turquoise décalée à droite pour dégager la fosse (27,16)
    if (c === 28 && r === 16) {
      const p = osc(t, 2.6, r * 0.7 + c * 0.9);
      drawShadow(ctx, sx + 20, sy + 27, 9, 4.2, 0.26);
      fr(ctx, P.ivorySh, sx + 14, sy + 24, 12, 4);
      sprClean(ctx, "r7.rd_orb_b", sx + 10, sy - 6, 20, 34);
      drawGlow(ctx, sx + 20, sy + 6, 18 + p * 4, "66,198,217", 0.18 + 0.08 * p);
      return true;
    }
    // (30,17) Tas de rouages en bronze sur pierre ciselée
    if (c === 30 && r === 17) {
      drawShadow(ctx, sx + 16, sy + 26, 15, 5.5, 0.28);
      fr(ctx, P.ivorySh, sx + 3, sy + 20, 26, 7);
      fr(ctx, P.ivoryMid, sx + 4, sy + 19, 24, 6);
      RS.drawBrassGear(ctx, sx + 11, sy + 17, 10, 0.25, 1, osc(t, 1.5, c));
      RS.drawBrassGear(ctx, sx + 22, sy + 12, 8, -0.45, 1, osc(t, 1.5, r));
      el(ctx, P.brHi, sx + 11, sy + 17, 2.2, 2.2);
      return true;
    }
    // Bannières Nord vers le Cloître de Jade (17,5 et 23,5) : vrai fanion émeraude royal bordé d'or
    if (r === 5 && (c === 17 || c === 23)) {
      const sw = Math.round(Math.sin((t || 0) * 2.4 + c * 0.9) * 1.0);
      const bx = sx + 10 + sw, by = sy - 7;
      drawShadow(ctx, sx + 16, sy + 28, 8, 3, 0.26);
      fr(ctx, P.ivorySh, sx + 12, sy + 25, 8, 4);
      fr(ctx, P.brDk, sx + 15, sy - 10, 2, 36);
      fr(ctx, P.brLt, sx + 13, sy - 11, 6, 2);
      // Fanion en pointe douce (assorti au style rc_banner_r_0)
      ctx.fillStyle = P.brDk;
      ctx.beginPath(); ctx.moveTo(bx - 1, by - 1); ctx.lineTo(bx + 13, by - 1); ctx.lineTo(bx + 13, by + 16); ctx.lineTo(bx + 6, by + 23); ctx.lineTo(bx - 1, by + 16); ctx.closePath(); ctx.fill();
      ctx.fillStyle = P.brLt;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + 12, by); ctx.lineTo(bx + 12, by + 15); ctx.lineTo(bx + 6, by + 21); ctx.lineTo(bx, by + 15); ctx.closePath(); ctx.fill();
      ctx.fillStyle = P.emDk;
      ctx.beginPath(); ctx.moveTo(bx + 1.5, by + 1.5); ctx.lineTo(bx + 10.5, by + 1.5); ctx.lineTo(bx + 10.5, by + 14); ctx.lineTo(bx + 6, by + 19); ctx.lineTo(bx + 1.5, by + 14); ctx.closePath(); ctx.fill();
      fr(ctx, P.em, bx + 2, by + 2, 8, 11);
      el(ctx, P.brHi, bx + 6, by + 8, 2.4, 2.4);
      return true;
    }
    return false;
  }

  /* === 8. VEILLEUR KAEL (vrai sprite personnage RPG tower_guard, centré à T=32) === */
  function drawSolarKaelNpc(ctx, sx, sy, npc, t) {
    if (!npc) return;
    const MR = window.MapRenderer, TA = window.TileAtlas;
    const p = osc(t, 2.4, npc.x * 1.7 + npc.y * 0.9);
    const dir = npc.dir || "right";
    drawShadow(ctx, sx + T * 0.5, sy + 27, 10, 4, 0.30);
    if (MR && typeof MR.drawNpc === "function") {
      const atlasKey = (TA && typeof TA.getCharKey === "function") ? TA.getCharKey("tower_guard", dir, 1) : ("char.tower_guard." + dir + ".1");
      MR.drawNpc(ctx, sx + T * 0.5, sy + T * 0.5, npc, {
        coordMode: "center", tilePx: T, atlasKey, t: t || 0, idleBob: true
      });
    } else {
      fr(ctx, P.em, sx + 10, sy + 10, 12, 16);
      fr(ctx, "#f2d2b6", sx + 11, sy + 2, 10, 8);
    }
    drawGlow(ctx, sx + 22, sy + 12, 16 + p * 3, "255,224,132", 0.18 + 0.07 * p);
  }

  /* === 9. HOOKS ENREGISTRÉS POUR ruines_cour === */
  function findKaelNpc(s, r, c) {
    const list = s && s.landmarks && s.landmarks.npcSpots;
    if (!list) return null;
    for (let i = 0; i < list.length; i++) {
      const npc = list[i];
      if (npc && npc.x === c && npc.y === r) return npc;
    }
    return null;
  }

  function drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, th) {
    const s = rc && rc.session;
    if (tile === T_WALL && findKaelNpc(s, r, c)) {
      RS.drawSolarFloor(ctx, sx, sy, r, c, th, s, (rc && rc.t) || 0);
      return true;
    }
    void nb;
    return false;
  }

  function drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th) {
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    if (lm) {
      // Dessine aussi sous T_FOUNTAIN pour éviter tout trou carré sous la fontaine
      if (lm.automatonPlaza && isPathTile(tile)) drawAutomatonPlazaInTile(ctx, sx, sy, r, c, t, lm.automatonPlaza);
      if (lm.gears && (tile === T_FLOOR || isPathTile(tile))) drawFloorGearsInTile(ctx, sx, sy, r, c, t, lm.gears);
    }
    if (drawClockworkWorkshopDecal(ctx, sx, sy, r, c, t)) return true;
    void th;
    return false;
  }

  function drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) {
    if (drawSolarArchivesWall(ctx, sx, sy, r, c, t, s)) return true;
    if (drawSolarCryptArchWall(ctx, sx, sy, r, c, t, s)) return true;
    const npc = findKaelNpc(s, r, c);
    if (npc) { drawSolarKaelNpc(ctx, sx, sy, npc, t); return true; }
    void nW; void sW; void wW; void eW; void th;
    return false;
  }

  function drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, ex) {
    const s = rc && rc.session, t = (rc && rc.t) || 0;
    if (tile === T_FOUNTAIN) return drawSolarAutomatonFountain(ctx, sx, sy, t);
    if (tile === T_PASSAGE) {
      if (drawSolarArchivesDoorRelief(ctx, sx, sy, r, c, t, s)) return true;
      if (drawSolarCryptPassage(ctx, sx, sy, r, c, t, s)) return true;
    }
    void th; void ex;
    return false;
  }

  function drawAtmosphere(rc, th) {
    if (!rc || !rc.ctx) return;
    const ctx = rc.ctx, s = rc.session, lm = s && s.landmarks;
    const cx = rc.camX || 0, cy = rc.camY || 0, t = rc.t || 0;
    const p = osc(t, 2.0, 0.3);
    // Halo solaire doux au-dessus du pignon & du parvis des Archives
    if (lm && lm.archivesBuilding) {
      const b = lm.archivesBuilding;
      const dx = ((b.x0 + b.x1 + 1) * 0.5) * T - cx, dy = (b.y0 + 1.5) * T - cy;
      drawGlow(ctx, dx, dy, 88 + p * 8, P.sunRgb, 0.14 + 0.05 * p);
      drawGlow(ctx, ((b.doorX0 + b.doorX1 + 1) * 0.5) * T - cx, (b.doorY - 0.1) * T - cy, 48, "255,220,140", 0.13 + 0.04 * p);
    }
    // Lueur turquoise cristalline sur la Place des Automates & le bassin NE
    if (lm && lm.automatonPlaza) {
      drawGlow(ctx, (lm.automatonPlaza.x + 0.5) * T - cx, (lm.automatonPlaza.y + 0.5) * T - cy, 80 + p * 8, "66,198,217", 0.10 + 0.04 * p);
    }
    drawGlow(ctx, 31.5 * T - cx, 10 * T - cy, 68 + p * 6, "66,198,217", 0.08 + 0.03 * p);
    // Reflet turquoise devant l'arche Ouest des Cryptes
    if (lm && lm.cryptEntries) {
      for (let i = 0; i < lm.cryptEntries.length; i++) {
        const ce = lm.cryptEntries[i];
        drawGlow(ctx, (ce.x + 0.5) * T - cx, (ce.y + 0.5) * T - cy, 52 + p * 5, "66,198,217", 0.12 + 0.04 * p);
      }
    }
    void th;
  }

  RS.registerZone("ruines_cour", { drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere });

  WE.RUINES_COUR = {
    VERSION: "V8.2b",
    drawAutomatonPlazaInTile, drawFloorGearsInTile, getSolarArchivesCanvas,
    drawSolarArchivesWall, drawSolarArchivesDoorRelief,
    drawSolarCryptArchWall, drawSolarCryptPassage,
    drawSolarAutomatonFountain, drawClockworkWorkshopDecal, drawSolarKaelNpc,
    drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere
  };
})();
