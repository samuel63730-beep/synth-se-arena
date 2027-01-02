/* BIOME 7 — RUINES OUBLIÉES : Z2 AQUEDUC SOLAIRE (v82c — Refonte Visuelle Soignée)
   Château d'Eau Solaire (sol_pav_blue natif + tourelle + doubles vannes cgrate_w_1),
   Tour de Prise d'Eau NO, arches surplombantes irriguées posées sur leurs piles,
   piliers propres (zéro w_cpillar_v / zéro bande noire), déversoirs irrigués,
   roues à aubes, cascades fondues & rosace de l'Écluse en vraies tuiles r7.*. */
(() => {
  "use strict";
  const WE = (window._WE = window._WE || {});
  const RH = WE._ruinesRenderHelpers;
  const RS = WE.RUINES_SOLAR;
  if (!RH || !RS) return;

  // Source de vérité unique : toujours 32px (WE.TILE_PX vaut 36 par héritage UI)
  const T = (window.MapEngine && window.MapEngine.Config && window.MapEngine.Config.TILE_PX) || 32;
  const T_FLOOR = WE.T_FLOOR !== undefined ? WE.T_FLOOR : 0;
  const T_HAZARD = WE.T_HAZARD !== undefined ? WE.T_HAZARD : 4;
  const T_BRIDGE = WE.T_BRIDGE !== undefined ? WE.T_BRIDGE : 5;
  const T_PATH = WE.T_PATH !== undefined ? WE.T_PATH : 1;
  const T_CAMP = WE.T_CAMP !== undefined ? WE.T_CAMP : 6;
  const T_ALTAR = WE.T_ALTAR !== undefined ? WE.T_ALTAR : 7;
  const T_FOUNTAIN = WE.T_FOUNTAIN !== undefined ? WE.T_FOUNTAIN : 8;
  const T_PASSAGE = WE.T_PASSAGE !== undefined ? WE.T_PASSAGE : 9;

  const { spr, sprClean, ready, tileHash, drawGlow, getCell, osc } = RH;
  const P = RS.SOLAR_PAL;
  const fr = RS.fr || ((ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); });
  const el = RS.el || ((ctx, col, cx, cy, rx, ry) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(Math.round(cx), Math.round(cy), rx, ry, 0, 0, 6.2832); ctx.fill(); });
  const inBox = RS.inBox || ((b, c, r, pad) => Boolean(b && c >= b.x0 - (pad || 0) && c <= b.x1 + (pad || 0) && r >= b.y0 - (pad || 0) && r <= b.y1 + (pad || 0)));
  const isPathTile = t => t === T_PATH || t === T_CAMP || t === T_ALTAR || t === T_BRIDGE || t === T_FOUNTAIN || t === T_PASSAGE;
  const watKey = t => "r7.cwat_l_c_" + (Math.floor((t || 0) * 3) & 3);

  /* === 0. CACHE PILASTRE PROPRE (16×48 découpé dans r7.w_pil_pair2 — zéro bande noire) === */
  let _pilSliceCache = null;
  function drawCleanPilaster(ctx, x, y, w, h, side, vPart) {
    if (!_pilSliceCache && ready("r7.w_pil_pair2") && typeof document !== "undefined") {
      const c = document.createElement("canvas"); c.width = 32; c.height = 48;
      const o = c.getContext("2d");
      if (o) {
        o.imageSmoothingEnabled = false;
        sprClean(o, "r7.w_pil_pair2", 0, 0, 32, 48);
        _pilSliceCache = c;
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

  /* === 1. ROUES À AUBES EN LAITON & MOYEU CIRCULAIRE (CLIPPÉES PAR TUILE) === */
  function drawWaterwheelsInTile(ctx, sx, sy, r, c, t, wheels) {
    if (!wheels || !wheels.length) return;
    for (let i = 0; i < wheels.length; i++) {
      const wh = wheels[i], rPx = (wh.r || 1.35) * T;
      if (Math.hypot(c - wh.x, r - wh.y) * T > rPx + T) continue;
      const cx = sx + (wh.x - c) * T + 16, cy = sy + (wh.y - r) * T + 16;
      const ang = (t || 0) * (wh.speed || 0.7) * (wh.dir || 1) + i * 0.9;
      const p = osc(t, 3.2, i * 1.4);
      ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
      // Sillage d'écume turquoise & ombre immergée
      el(ctx, `rgba(168,240,247,${(0.22 + 0.14 * p).toFixed(2)})`, cx, cy + 4, rPx + 6, rPx * 0.74);
      ctx.strokeStyle = `rgba(255,255,255,${(0.32 + 0.22 * p).toFixed(2)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(cx, cy + 2, rPx + 2 + p * 2.2, 0.2, 2.94); ctx.stroke();
      el(ctx, "rgba(10,48,60,0.40)", cx + 2, cy + 4, rPx * 0.92, rPx * 0.88);
      // Roue tournante : pales bois/laiton + engrenage laiton + moyeu circulaire net
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
      for (let j = 0; j < 12; j++) {
        ctx.save(); ctx.rotate((j / 12) * 6.2832);
        fr(ctx, "#5c3b28", -2, 0, 4, rPx - 2);
        fr(ctx, P.brDk, -5, rPx - 8, 10, 7);
        fr(ctx, "#6f472d", -4, rPx - 7, 8, 5);
        fr(ctx, P.brLt, -5, rPx - 2, 10, 2);
        ctx.restore();
      }
      if (RS.drawBrassGear) RS.drawBrassGear(ctx, 0, 0, rPx * 0.78, 0, 0.96, p);
      ctx.strokeStyle = P.brLt; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, rPx * 0.66, 0, 6.2832); ctx.stroke();
      ctx.strokeStyle = P.brDk; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(0, 0, rPx * 0.50, 0, 6.2832); ctx.stroke();
      // Moyeu circulaire en calcaire ivoire & laiton (aucune tuile carrée qui dépasse)
      el(ctx, P.brDk, 0, 0, 11.5, 11.5);
      el(ctx, P.ivoryHi, 0, 0, 9.2, 9.2);
      el(ctx, P.brLt, 0, 0, 6.8, 6.8);
      el(ctx, "#2196b0", 0, 0, 4.2, 4.2);
      el(ctx, "#a8f0f7", -1.2, -1.2, 1.8, 1.8);
      for (let b = 0; b < 4; b++) {
        const ba = (b / 4) * 6.2832;
        el(ctx, P.brDk, Math.cos(ba) * 14, Math.sin(ba) * 14, 1.8, 1.8);
      }
      ctx.restore();
      // Fines gerbes d'écume animées
      for (let k = 0; k < 4; k++) {
        const sp = ((t || 0) * 2.4 + k * 0.65 + i) % 1;
        const sx0 = cx + (k & 1 ? 1 : -1) * (rPx * 0.76 + sp * 7);
        const sy0 = cy + (k < 2 ? 1 : -0.4) * (4 + sp * 9);
        ctx.fillStyle = `rgba(232,252,255,${((1 - sp) * 0.75).toFixed(2)})`;
        ctx.fillRect(Math.round(sx0 - 1), Math.round(sy0 - 1), 3, 2);
      }
      ctx.restore();
    }
  }

  /* === 2. CASCADES TURQUOISE FONDUES (ZÉRO BORDURE BRUTE / ZÉRO SOL_BAL) === */
  function drawCascadesInTile(ctx, sx, sy, r, c, t, cascades) {
    if (!cascades || !cascades.length) return;
    const f = Math.floor((t || 0) * 4) & 3;
    for (let i = 0; i < cascades.length; i++) {
      const cs = cascades[i];
      if (!inBox(cs, c, r, 0)) continue;
      const isTop = r === cs.y0, isBot = r === cs.y1;
      const isLeft = c === cs.x0, isRight = c === cs.x1;
      const flow = ((t || 0) * 42 + i * 11) % T;
      ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
      // Fond eau défilante avec léger glacis turquoise
      const wk = "r7.cwat_l_c_" + f;
      if (!spr(ctx, wk, sx, sy + flow - T, T, T)) fr(ctx, P.wat, sx, sy, T, T);
      spr(ctx, wk, sx, sy + flow, T, T);
      fr(ctx, "rgba(38,184,210,0.28)", sx, sy, T, T);
      // Douce ombre de paroi sur la bordure extérieure gauche/droite (pas de barre brune !)
      if (isLeft) fr(ctx, "rgba(8,56,74,0.34)", sx, sy, 3, T);
      if (isRight) fr(ctx, "rgba(8,56,74,0.34)", sx + T - 3, sy, 3, T);
      // Filets verticaux d'écume blanche scintillante (moins denses sur les bords)
      for (let x = 3; x < T - 2; x += 5) {
        const edgeFade = (isLeft && x < 7) || (isRight && x > T - 8) ? 0.45 : 1.0;
        const off = (flow + x * 2.1 + i * 7) % T;
        fr(ctx, `rgba(182,244,250,${(0.46 * edgeFade).toFixed(2)})`, sx + x, sy, 2, T);
        fr(ctx, `rgba(255,255,255,${(0.84 * edgeFade).toFixed(2)})`, sx + x, sy + off, 2, Math.min(9, T - off));
        if (off + 9 > T) fr(ctx, `rgba(255,255,255,${(0.76 * edgeFade).toFixed(2)})`, sx + x, sy, 2, off + 9 - T);
      }
      // Crête de chute en haut : ombre de surplomb marquée + bouillons arrondis
      if (isTop) {
        const crestGrad = ctx.createLinearGradient(0, sy, 0, sy + 7);
        crestGrad.addColorStop(0, "rgba(6,34,48,0.62)");
        crestGrad.addColorStop(0.65, "rgba(8,46,60,0.28)");
        crestGrad.addColorStop(1, "rgba(8,46,60,0.0)");
        ctx.fillStyle = crestGrad;
        ctx.fillRect(sx, sy, T, 7);
        fr(ctx, "rgba(255,255,255,0.82)", sx, sy + 2, T, 3);
        for (let bx = 3; bx < T - 2; bx += 7) {
          el(ctx, "#e8fcff", sx + bx + 2, sy + 6 + Math.round(Math.sin((t || 0) * 5.2 + bx) * 1.2), 3.6, 2.2);
        }
        // Petits guide-eaux pierre en haut uniquement (disparaissent vers le bas)
        if (isLeft) { fr(ctx, P.ivorySh, sx, sy, 3, 12); fr(ctx, P.ivoryHi, sx, sy, 2, 9); }
        if (isRight) { fr(ctx, P.ivorySh, sx + T - 3, sy, 3, 12); fr(ctx, P.ivoryHi, sx + T - 2, sy, 2, 9); }
      }
      // Bas de cascade : fondu continu + rideau d'écume organique (zéro boule blanche ni rectangle dur)
      if (isBot) {
        const p = osc(t, 4.4, c * 0.8 + i);
        const grad = ctx.createLinearGradient(0, sy + T - 15, 0, sy + T);
        grad.addColorStop(0, "rgba(26,158,184,0.0)");
        grad.addColorStop(0.55, "rgba(24,148,176,0.48)");
        grad.addColorStop(1, "rgba(18,132,162,0.88)");
        ctx.fillStyle = grad; ctx.fillRect(sx, sy + T - 15, T, 15);
        // Bandeau de brume continue reliant les colonnes sans coupure
        const mist = ctx.createLinearGradient(0, sy + T - 14, 0, sy + T - 3);
        mist.addColorStop(0, "rgba(220,252,255,0.0)");
        mist.addColorStop(0.45, `rgba(228,252,255,${(0.52 + 0.16 * p).toFixed(2)})`);
        mist.addColorStop(1, "rgba(170,236,246,0.0)");
        ctx.fillStyle = mist;
        ctx.fillRect(sx + (isLeft ? 2 : 0), sy + T - 14, T - (isLeft ? 2 : 0) - (isRight ? 2 : 0), 11);
        // Fine onde horizontale ondulante à la base
        ctx.strokeStyle = `rgba(232,254,255,${(0.48 + 0.22 * p).toFixed(2)})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(sx + (isLeft ? 4 : 0), sy + T - 7 + Math.sin((t || 0) * 4 + c) * 0.8);
        ctx.quadraticCurveTo(sx + 16, sy + T - 4.5 - p * 1.2, sx + T - (isRight ? 4 : 0), sy + T - 7 + Math.sin((t || 0) * 4 + c + 1) * 0.8);
        ctx.stroke();
        // Petits éclats d'écume discrets et irréguliers
        for (let k = 0; k < 3; k++) {
          const fx = sx + 5 + k * 9 + ((c * 3 + k * 5) % 4);
          const fy = sy + T - 9 - ((Math.floor((t || 0) * 5) + k + c) % 3);
          el(ctx, "rgba(255,255,255,0.72)", fx, fy, 3.2, 1.5);
        }
        if (isLeft) fr(ctx, "rgba(16,136,162,0.50)", sx, sy + T - 8, 4, 8);
        if (isRight) fr(ctx, "rgba(16,136,162,0.50)", sx + T - 4, sy + T - 8, 4, 8);
      }
      ctx.restore();
    }
  }

  /* === 2b. PILIERS & ÉPERONS DE HAUTEUR SOUS LES BÂTIMENTS À CASCADES (v83r) === */
  function getCascadePierSpecs(lm) {
    if (!lm || !lm.cascades || !lm.cascades.length) return [];
    const specs = [];
    for (let i = 0; i < lm.cascades.length; i++) {
      const cs = lm.cascades[i];
      let matched = false;
      if (lm.spillwayPiers) {
        for (let j = 0; j < lm.spillwayPiers.length; j++) {
          const sp = lm.spillwayPiers[j];
          if (sp.kind === "east" && sp.y1 === cs.y0 - 1 && sp.x0 === cs.x0 - 1 && sp.x1 === cs.x1 + 1) {
            specs.push({
              kind: "spillway", leftX: sp.x0, rightX: sp.x1, y0: cs.y0, y1: cs.y1,
              centerCutwaterPx: (cs.x0 + cs.x1 + 1) * 0.5 * T, cutwaterW: 10,
              pilOffL: 2, pilOffR: T - 18, pilW: 16, hasArchHeader: false
            });
            matched = true;
            break;
          }
        }
      }
      if (!matched && lm.intakeTower) {
        const b = lm.intakeTower;
        if (b.y1 === cs.y0 - 1 && b.x0 === cs.x0 - 1 && b.x1 === cs.x1 + 1) {
          specs.push({
            kind: "intake", leftX: b.x0, rightX: b.x1, y0: cs.y0, y1: cs.y1,
            centerCutwaterPx: null, cutwaterW: 0,
            pilOffL: 4, pilOffR: T - 22, pilW: 18, hasArchHeader: false
          });
          matched = true;
        }
      }
      if (!matched && lm.waterhouse) {
        const b = lm.waterhouse;
        if (b.y1 === cs.y0 - 1 && b.x0 === cs.x0 - 1 && b.x1 === cs.x1 + 1) {
          specs.push({
            kind: "waterhouse", leftX: b.x0, rightX: b.x1, y0: cs.y0, y1: cs.y1,
            centerCutwaterPx: (b.x0 + b.x1 + 1) * 0.5 * T, cutwaterW: 12,
            pilOffL: 2, pilOffR: T - 18, pilW: 16, hasArchHeader: false
          });
          matched = true;
        }
      }
      if (!matched && lm.bridges) {
        for (let j = 0; j < lm.bridges.length; j++) {
          const br = lm.bridges[j];
          if (br.orient === "h" && br.y1 === cs.y0 - 1 && br.x0 <= cs.x0 - 1 && br.x1 >= cs.x1 + 1) {
            specs.push({
              kind: "bridge", leftX: cs.x0 - 1, rightX: cs.x1 + 1, y0: cs.y0, y1: cs.y1,
              centerCutwaterPx: null, cutwaterW: 0,
              pilOffL: 2, pilOffR: T - 18, pilW: 16, hasArchHeader: true
            });
            break;
          }
        }
      }
    }
    return specs;
  }

  function drawCascadePierShadowsInTile(ctx, sx, sy, r, c, t, lm) {
    const specs = getCascadePierSpecs(lm);
    if (!specs.length) return;
    for (let i = 0; i < specs.length; i++) {
      const sp = specs[i];
      if (c < sp.leftX - 1 || c > sp.rightX + 1 || r < sp.y0 || r > sp.y1 + 1) continue;
      const ox = sx - (c - sp.leftX) * T;
      const oy = sy - (r - sp.y0) * T;
      const pierH = (sp.y1 - sp.y0 + 1) * T;
      const rx = ox + (sp.rightX - sp.leftX) * T;
      const drift = ((t || 0) * 14 + i * 7) % 10;
      ctx.save();
      ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
      // 1. Ombre portée verticale à droite du pilier droit (soleil haut-gauche)
      const sg = ctx.createLinearGradient(rx + T, 0, rx + T + 12, 0);
      sg.addColorStop(0, "rgba(8,46,60,0.34)");
      sg.addColorStop(1, "rgba(8,46,60,0)");
      ctx.fillStyle = sg;
      ctx.fillRect(rx + T, oy + 2, 12, pierH + 6);
      // 2. Reflet sombre immergé sous chaque pilier & sous l'éperon central
      const refl = (bx, bw) => {
        const rg = ctx.createLinearGradient(0, oy + pierH, 0, oy + pierH + 11);
        rg.addColorStop(0, "rgba(8,44,58,0.44)");
        rg.addColorStop(1, "rgba(8,44,58,0)");
        ctx.fillStyle = rg;
        ctx.fillRect(bx, oy + pierH, bw, 11);
        fr(ctx, "rgba(156,236,246,0.18)", bx + 3 + (drift % 4), oy + pierH + 4, Math.max(4, bw - 14), 1);
        fr(ctx, "rgba(156,236,246,0.14)", bx + 6 + ((drift + 3) % 5), oy + pierH + 7, Math.max(3, bw - 18), 1);
      };
      refl(ox - 2, T + 4);
      refl(rx - 2, T + 4);
      if (sp.centerCutwaterPx !== null) {
        const cx = ox + (sp.centerCutwaterPx - sp.leftX * T);
        refl(cx - sp.cutwaterW * 0.5 - 2, sp.cutwaterW + 4);
      }
      ctx.restore();
    }
  }

  function drawCascadePiersInTile(ctx, sx, sy, r, c, t, lm) {
    const specs = getCascadePierSpecs(lm);
    if (!specs.length) return;
    for (let i = 0; i < specs.length; i++) {
      const sp = specs[i];
      if (c < sp.leftX - 1 || c > sp.rightX + 1 || r < sp.y0 || r > sp.y1 + 1) continue;
      const ox = sx - (c - sp.leftX) * T;
      const oy = sy - (r - sp.y0) * T;
      const pierH = (sp.y1 - sp.y0 + 1) * T;
      const rx = ox + (sp.rightX - sp.leftX) * T;
      const p = osc(t, 3.0, sp.leftX * 0.7);
      const midY = oy + Math.floor(pierH * 0.5) - 2;
      const drawSidePier = (px, side) => {
        const isL = side === "L";
        // Maçonnerie calcaire 2 étages
        if (!spr(ctx, isL ? "r7.w_wall_b0" : "r7.w_wall_b1", px, oy, T, T)) fr(ctx, P.ivory, px, oy, T, T);
        if (!spr(ctx, isL ? "r7.w_wall_f0" : "r7.w_wall_f1", px, oy + T, T, T)) fr(ctx, P.ivoryDk, px, oy + T, T, T);
        fr(ctx, "rgba(255,244,218,0.14)", px, oy, T, pierH);
        // Ombre sous la corniche supérieure pour détacher l'étage haut
        fr(ctx, "rgba(26,20,14,0.44)", px, oy, T, 3);
        fr(ctx, "rgba(26,20,14,0.20)", px, oy + 3, T, 3);
        // Pilastre cannelé continu aligné sur la façade supérieure
        const pilX = px + (isL ? sp.pilOffL : sp.pilOffR);
        drawCleanPilaster(ctx, pilX, oy + 2, sp.pilW, 28, side, "top");
        drawCleanPilaster(ctx, pilX, oy + 35, sp.pilW, Math.max(12, pierH - 42), side, "bot");
        // Niches en arc aveugle / drainage sur la moitié intérieure
        const nW = sp.kind === "intake" ? 7 : 10;
        const nX = isL ? (px + T - nW - 2) : (px + 2);
        // Étage haut : arc plein cintre sombre
        fr(ctx, "#423528", nX, oy + 9, nW, 18);
        fr(ctx, "#2c231a", nX + 1, oy + 11, nW - 2, 15);
        el(ctx, "#2c231a", nX + nW * 0.5, oy + 11, (nW - 2) * 0.5, 3);
        fr(ctx, P.ivoryHi, nX, oy + 10, 1, 16);
        fr(ctx, P.ivoryHi, nX - 1, oy + 26, nW + 2, 2);
        // Étage bas : barbacane de drainage + filet humide
        fr(ctx, "#423528", nX + 1, oy + 38, nW - 2, 13);
        fr(ctx, "#2c231a", nX + 2, oy + 40, nW - 4, 10);
        fr(ctx, "rgba(156,238,248,0.34)", nX + Math.floor(nW * 0.5) - 1, oy + 43, 2, 8);
        fr(ctx, P.ivorySh, nX, oy + 50, nW, 2);
        // Bandeau horizontal pierre & laiton à mi-hauteur
        fr(ctx, P.ivoryHi, px - 1, midY, T + 2, 2);
        fr(ctx, P.brLt, px - 1, midY + 2, T + 2, 1);
        fr(ctx, P.brDk, px - 1, midY + 3, T + 2, 2);
        fr(ctx, "rgba(26,20,14,0.28)", px, midY + 5, T, 3);
        // Arêtes 3D & flanc humide côté cascade
        fr(ctx, P.ivoryHi, px, oy, 2, pierH);
        fr(ctx, P.ivorySh, px + T - 3, oy, 3, pierH);
        fr(ctx, "rgba(14,72,90,0.24)", isL ? px + T - 3 : px, oy + 6, 3, pierH - 6);
        // Petite touche de lierre au niveau du bandeau
        sprClean(ctx, isL ? "r7.em_vine_l" : "r7.em_vine_d", px + (isL ? 4 : T - 18), midY + 1, 14, 16);
        // Empattement évasé mouillé à la ligne d'eau
        const footY = oy + pierH - 12;
        fr(ctx, P.ivoryDk, px - 2, footY + 2, T + 4, 10);
        fr(ctx, P.ivoryHi, px - 2, footY + 1, T + 4, 2);
        fr(ctx, "rgba(14,96,116,0.34)", px - 2, footY + 4, T + 4, 4);
        fr(ctx, "rgba(10,72,92,0.52)", px - 2, footY + 8, T + 4, 4);
        fr(ctx, P.ivorySh, px - 2, oy + pierH - 2, T + 4, 2);
        // Écume & clapotis animés au pied du pilier
        el(ctx, `rgba(168,240,247,${(0.28 + 0.14 * p).toFixed(2)})`, px + T * 0.5, oy + pierH + 1, 17, 3.0);
        ctx.strokeStyle = `rgba(232,253,255,${(0.46 + 0.24 * p).toFixed(2)})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(px + T * 0.5, oy + pierH + 1, 18 + p * 2.5, 4.2 + p * 0.8, 0, 0, 6.2832);
        ctx.stroke();
        fr(ctx, `rgba(232,253,255,${(0.42 + 0.20 * p).toFixed(2)})`, px - 1, oy + pierH - 1, T + 2, 1.5);
      };

      ctx.save();
      ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
      drawSidePier(ox, "L");
      drawSidePier(rx, "R");
      // Corbeaux / voussoirs courbes d'arche en haut de la cascade
      const archR = 11;
      [[ox + T, 1], [rx, -1]].forEach(([ex, sgn]) => {
        ctx.fillStyle = "rgba(10,48,60,0.28)";
        ctx.beginPath();
        ctx.moveTo(ex, oy + 2);
        ctx.lineTo(ex + sgn * (archR + 2), oy + 2);
        ctx.arcTo(ex, oy + 2, ex, oy + archR + 4, archR + 2);
        ctx.lineTo(ex, oy + archR + 4);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = P.ivoryDk;
        ctx.beginPath();
        ctx.moveTo(ex, oy);
        ctx.lineTo(ex + sgn * archR, oy);
        ctx.arcTo(ex, oy, ex, oy + archR, archR);
        ctx.lineTo(ex, oy + archR);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = P.ivorySh; ctx.lineWidth = 1.2; ctx.stroke();
      });
      // Linteau de viaduc en haut pour la cascade du Grand Pont Nord
      if (sp.hasArchHeader) {
        const hx = ox + T, hw = rx - hx;
        fr(ctx, P.ivoryDk, hx, oy, hw, 8);
        fr(ctx, P.ivoryHi, hx, oy, hw, 2);
        fr(ctx, P.brLt, hx, oy + 5, hw, 1);
        fr(ctx, P.brDk, hx, oy + 6, hw, 2);
        fr(ctx, "rgba(12,38,52,0.40)", hx, oy + 8, hw, 3);
      }
      // Éperon central en pierre entre les doubles vannes (déversoir Est & Château d'Eau)
      if (sp.centerCutwaterPx !== null) {
        const cw = sp.cutwaterW;
        const cx = ox + (sp.centerCutwaterPx - sp.leftX * T);
        const ex = Math.round(cx - cw * 0.5);
        // Ombre portée sur l'eau à droite
        fr(ctx, "rgba(8,56,74,0.34)", ex + cw, oy + 2, 2, pierH - 2);
        // Corps en pierre de taille ivoire
        fr(ctx, P.ivory, ex, oy, cw, pierH);
        fr(ctx, P.ivoryHi, ex, oy, 2, pierH);
        fr(ctx, P.ivorySh, ex + cw - 2, oy, 2, pierH);
        for (let jy = oy + 8; jy < oy + pierH - 10; jy += 8) {
          fr(ctx, "rgba(74,58,40,0.36)", ex + 1, jy, cw - 2, 1);
        }
        // Chapiteau laiton & petits corbeaux formant deux baies voûtées
        fr(ctx, P.brDk, ex - 2, oy, cw + 4, 3);
        fr(ctx, P.brLt, ex - 1, oy + 1, cw + 2, 1);
        [[ex, -1], [ex + cw, 1]].forEach(([vx, sgn]) => {
          ctx.fillStyle = P.ivoryDk;
          ctx.beginPath();
          ctx.moveTo(vx, oy + 3);
          ctx.lineTo(vx + sgn * 5, oy + 3);
          ctx.lineTo(vx, oy + 9);
          ctx.closePath(); ctx.fill();
        });
        // Bague laiton à mi-hauteur
        fr(ctx, P.ivoryHi, ex - 1, midY + 1, cw + 2, 1);
        fr(ctx, P.brLt, ex - 1, midY + 2, cw + 2, 1);
        fr(ctx, P.brDk, ex - 1, midY + 3, cw + 2, 2);
        // Socle évasé mouillé & gerbe d'écume à la ligne d'eau
        fr(ctx, P.ivoryDk, ex - 2, oy + pierH - 10, cw + 4, 10);
        fr(ctx, P.ivoryHi, ex - 2, oy + pierH - 10, cw + 4, 2);
        fr(ctx, "rgba(10,72,92,0.48)", ex - 2, oy + pierH - 6, cw + 4, 6);
        fr(ctx, P.ivorySh, ex - 2, oy + pierH - 2, cw + 4, 2);
        ctx.strokeStyle = `rgba(232,253,255,${(0.54 + 0.24 * p).toFixed(2)})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(cx, oy + pierH + 1, cw * 0.8 + 4 + p * 2, 3.6 + p * 0.7, 0, 0, 6.2832);
        ctx.stroke();
        el(ctx, "rgba(232,253,255,0.82)", cx, oy + pierH - 1, cw * 0.6 + 2, 2.0);
      }
      ctx.restore();
    }
  }

  /* === 3. EAU SOLAIRE ENRICHIE (COURANTS, OMBRES, ROUES, CASCADES) === */
  function drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, th) {
    if (tile !== T_HAZARD) return false;
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    RS.drawSolarWater(ctx, sx, sy, r, c, t, nb, th, s);
    const h = tileHash(r, c, 613);
    if ((r + c) % 2 === 0) {
      const drift = ((t || 0) * 18 + (h % 20)) % 32;
      const ly = sy + 7 + (h % 16);
      fr(ctx, "rgba(168,240,247,0.20)", sx + drift, ly, Math.min(10, T - drift), 1.5);
      if (drift > 22) fr(ctx, "rgba(168,240,247,0.16)", sx, ly, drift - 22, 1.5);
    }
    if (s && getCell(s, r - 1, c) === T_BRIDGE) {
      fr(ctx, "rgba(8,42,54,0.40)", sx, sy, T, 7);
      fr(ctx, "rgba(15,109,130,0.22)", sx, sy + 7, T, 5);
    }
    if (lm) {
      if (lm.waterwheels) drawWaterwheelsInTile(ctx, sx, sy, r, c, t, lm.waterwheels);
      if (lm.cascades) drawCascadePierShadowsInTile(ctx, sx, sy, r, c, t, lm);
      if (lm.cascades) drawCascadesInTile(ctx, sx, sy, r, c, t, lm.cascades);
      if (lm.cascades) drawCascadePiersInTile(ctx, sx, sy, r, c, t, lm);
    }
    return true;
  }

  /* === 4. ROSACE DE L'ÉCLUSE SOLAIRE (sol_light_c natif + sol_dais_sm + rigoles nettes) === */
  function drawSluicePlazaInTile(ctx, sx, sy, r, c, t, sp) {
    const rPx = (sp.r || 3.1) * T;
    if (Math.hypot(c - sp.x, r - sp.y) * T > rPx + T) return;
    const cx = sx + (sp.x - c) * T + 16, cy = sy + (sp.y - r) * T + 16;
    const p = osc(t, 2.0, 0.5), wk = watKey(t);
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    // Ombre périphérique douce + disque calcaire en dalles natives sol_light_c (zéro flou)
    el(ctx, "rgba(72,58,38,0.22)", cx, cy + 2, rPx + 2, rPx + 2);
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rPx, 0, 6.2832); ctx.clip();
    if (!spr(ctx, "r7.sol_light_c", sx, sy, T, T)) fr(ctx, P.ivoryHi, sx, sy, T, T);
    fr(ctx, "rgba(255,248,224,0.16)", cx - rPx, cy - rPx, rPx * 2, rPx * 2);
    ctx.restore();
    // Double anneau laiton & bordure calcaire ciselée
    ctx.strokeStyle = P.ivorySh; ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 2, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brDk; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 5, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 5, 0, 6.2832); ctx.stroke();
    // Anneau hydraulique turquoise fin
    ctx.strokeStyle = `rgba(42,174,198,${(0.46 + 0.22 * p).toFixed(2)})`;
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.65, 0, 6.2832); ctx.stroke();
    // 4 rigoles hydrauliques cardinales fluides (zéro couture de tuile 32px)
    for (let i = 0; i < 4; i++) {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate((i * Math.PI) / 2);
      const chY0 = rPx * 0.34, chLen = rPx * 0.54;
      fr(ctx, P.brDk, -5, chY0, 10, chLen);
      fr(ctx, P.brLt, -4, chY0, 8, chLen);
      ctx.save(); ctx.beginPath(); ctx.rect(-3, chY0 + 2, 6, chLen - 4); ctx.clip();
      fr(ctx, "#1b89a6", -3, chY0 + 2, 6, chLen - 4);
      fr(ctx, "#2cb3cc", -2, chY0 + 2, 4, chLen - 4);
      const syOff = ((t || 0) * 28 + i * 13) % (chLen - 8);
      const syOff2 = ((t || 0) * 28 + i * 13 + (chLen - 8) * 0.5) % (chLen - 8);
      fr(ctx, "rgba(196,250,255,0.72)", -1, chY0 + 3 + syOff, 2, 7);
      fr(ctx, "rgba(168,242,250,0.48)", -1, chY0 + 3 + syOff2, 2, 5);
      ctx.restore();
      el(ctx, P.brDk, 0, rPx * 0.88, 4.5, 4.5);
      el(ctx, "#42c6d9", 0, rPx * 0.88, 2.4, 2.4);
      ctx.restore();
    }
    // 4 blasons sculptés aux diagonales à échelle native nette (16×16)
    const diag = [[1, -1, "r7.crest_w_0"], [1, 1, "r7.crest_w_1"], [-1, 1, "r7.crest_w_2"], [-1, -1, "r7.crest_w_3"]];
    for (let i = 0; i < 4; i++) {
      const dx = cx + diag[i][0] * rPx * 0.48, dy = cy + diag[i][1] * rPx * 0.48;
      fr(ctx, P.brDk, dx - 10, dy - 10, 20, 20);
      fr(ctx, P.brLt, dx - 9, dy - 9, 18, 18);
      sprClean(ctx, diag[i][2], dx - 8, dy - 8, 16, 16);
    }
    // Médaillon central (sol_dais_sm 48×48 net pour le foyer T_CAMP)
    const cr = 27;
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, cr, 0, 6.2832); ctx.clip();
    if (!sprClean(ctx, "r7.sol_dais_sm", cx - 28, cy - 28, 56, 56)) el(ctx, P.ivory, cx, cy, cr, cr);
    ctx.restore();
    ctx.strokeStyle = P.brDk; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(cx, cy, cr, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(cx, cy, cr, 0, 6.2832); ctx.stroke();
    drawGlow(ctx, cx, cy, rPx * 0.46, "66,198,217", 0.08 + 0.04 * p);
    drawGlow(ctx, cx, cy, rPx * 0.30, P.sunRgb, 0.08 + 0.04 * p);
    ctx.restore();
  }

  function drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th) {
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    if (lm && lm.sluicePlaza && (tile === T_FLOOR || isPathTile(tile))) drawSluicePlazaInTile(ctx, sx, sy, r, c, t, lm.sluicePlaza);
    void th;
    return false;
  }

  /* === 5. CHÂTEAU D'EAU SOLAIRE — 100 % NATIF & SYMÉTRIQUE (160×160) === */
  let _waterhouseCache = null;
  function getWaterhouseCanvas(b) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const rdy = (ready("r7.sol_pav_blue") && ready("r7.w_wall_f0") && ready("r7.w_tower_full") && ready("r7.cgrate_w_1") && ready("r7.sol_win_t1") && ready("r7.sol_rose_win") && ready("r7.w_bwin_0") && ready("r7.cwat_l_c_0")) ? 1 : 0;
    const sig = `wh_v83r_${b.x0},${b.y0},${b.x1},${b.y1},${rdy}`;
    if (_waterhouseCache && _waterhouseCache.sig === sig) return _waterhouseCache.canvas;
    if (!rdy) return null;

    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5);

    // 1. Soubassement maçonné calcaire ivoire (y=68..160) — zéro trou transparent
    for (let ty = 68; ty < h; ty += 32) {
      for (let tx = 0; tx < w; tx += 32) {
        const ki = ((tx / 32 | 0) + (ty / 32 | 0)) % 3;
        spr(o, ty < 112 ? "r7.w_wall_b" + ki : "r7.w_wall_f" + ki, tx, ty, 32, 32);
      }
    }
    fr(o, "rgba(255,244,218,0.16)", 0, 68, w, h - 68);
    // Corniche pierre & laiton sèche sur les flancs (les piliers descendent jusqu'à l'eau)
    [0, w - 32].forEach(fx => {
      fr(o, P.ivoryHi, fx, h - 5, 32, 2);
      fr(o, P.brLt, fx, h - 3, 32, 1);
      fr(o, P.brDk, fx, h - 2, 32, 2);
    });

    // 2. Toiture bleu hydraulique à échelle 1:1 EXACTE (160×78 posé à y=18..96)
    sprClean(o, "r7.sol_pav_blue", 0, 18, 160, 78);
    // Corniche laiton continue liant les avant-toits ivoire à la maçonnerie (y=96)
    fr(o, P.ivorySh, 0, 95, w, 3);
    fr(o, P.brDk, 0, 94, w, 2);
    fr(o, P.brLt, 0, 93, w, 1);

    // 3. Tourelle-réservoir centrale (48×80 natif) posée proprement sur le faîte du toit
    o.save(); o.beginPath(); o.rect(cx - 24, 0, 48, 56); o.clip();
    sprClean(o, "r7.w_tower_full", cx - 24, 0, 48, 80);
    o.restore();
    // Bassin turquoise rond DANS la cuvette supérieure de la tourelle (jamais un carré sur la brique !)
    o.save(); o.beginPath(); o.ellipse(cx, 13, 15, 7.5, 0, 0, 6.2832); o.clip();
    spr(o, "r7.cwat_l_c_0", cx - 16, 4, 32, 24);
    fr(o, "rgba(255,255,255,0.24)", cx - 12, 8, 24, 3);
    o.restore();
    o.strokeStyle = P.brDk; o.lineWidth = 1.6;
    o.beginPath(); o.ellipse(cx, 13, 15.5, 7.8, 0, 0, 6.2832); o.stroke();
    // Rosace vitrail cyan centrée sur la paroi de la tourelle & bague laiton de jonction au toit
    sprClean(o, "r7.sol_rose_win", cx - 8, 30, 16, 16);
    fr(o, "rgba(24,36,68,0.28)", cx - 26, 56, 52, 4);
    fr(o, P.brDk, cx - 24, 54, 48, 3);
    fr(o, P.brLt, cx - 23, 55, 46, 1);

    // 4. Pilastres propres aux bords centraux, blason & fenêtres symétriques (zéro bande noire)
    drawCleanPilaster(o, 22, 96, 14, 62, "L");
    drawCleanPilaster(o, w - 36, 96, 14, 62, "R");
    sprClean(o, "r7.w_bwin_0", 48, 102, 16, 16);
    sprClean(o, "r7.w_bwin_0", w - 64, 102, 16, 16);
    fr(o, P.brDk, cx - 9, 101, 18, 18);
    sprClean(o, "r7.crest_w_0", cx - 8, 102, 16, 16);
    // Lierre léger sur les pilastres intérieurs (laisse les bannières des ailes 100 % dégagées)
    sprClean(o, "r7.em_vine_l", 24, 95, 14, 18);
    sprClean(o, "r7.em_vine_d", w - 38, 95, 14, 18);

    // 5. Double voûte de déversoir turquoise (cgrate_w_1 48×32 natif — zéro trou noir carré !)
    [32, 80].forEach(vx => {
      o.save(); o.beginPath(); o.rect(vx + 6, 130, 36, 30); o.clip();
      spr(o, "r7.cwat_l_c_0", vx + 6, 128, 36, 32);
      fr(o, "rgba(255,255,255,0.44)", vx + 13, 130, 3, 30);
      fr(o, "rgba(255,255,255,0.34)", vx + 25, 132, 2, 28);
      o.restore();
      sprClean(o, "r7.cgrate_w_1", vx, 124, 48, 32);
      // Flux continu plongeant sans rupture vers la cascade (y=149..160)
      o.save(); o.beginPath(); o.rect(vx + 7, 149, 34, 11); o.clip();
      spr(o, "r7.cwat_l_c_0", vx + 7, 144, 34, 24);
      fr(o, "rgba(38,184,210,0.30)", vx + 7, 149, 34, 11);
      fr(o, "rgba(255,255,255,0.58)", vx + 12, 150, 3, 10);
      fr(o, "rgba(255,255,255,0.50)", vx + 22, 151, 2, 9);
      fr(o, "rgba(255,255,255,0.68)", vx + 9, 157, 30, 2);
      o.restore();
    });
    // Pilier séparateur élargi (76..84) + bague laiton basse raccordée à l'éperon central
    fr(o, P.ivorySh, 76, 124, 8, 36);
    fr(o, P.ivory, 77, 124, 6, 34);
    fr(o, P.ivoryHi, 77, 124, 2, 34);
    fr(o, P.brLt, 75, h - 3, 10, 1);
    fr(o, P.brDk, 75, h - 2, 10, 2);
    fr(o, P.brLt, 28, 122, 104, 2);
    fr(o, P.brDk, 28, 124, 104, 1);

    _waterhouseCache = { sig, canvas: cv };
    return cv;
  }

  /* === 6. TOUR DE PRISE D'EAU NO — 100 % PROPRE (128×160) === */
  let _intakeCache = null;
  function getIntakeTowerCanvas(b) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const rdy = (ready("r7.w_wall_f0") && ready("r7.w_ramp_t") && ready("r7.w_pil_pair2") && ready("r7.cgrate_w_1") && ready("r7.cwat_l_c_0") && ready("r7.sol_well") && ready("r7.w_bwin_0")) ? 1 : 0;
    const sig = `it_v83r_${b.x0},${b.y0},${b.x1},${b.y1},${rdy}`;
    if (_intakeCache && _intakeCache.sig === sig) return _intakeCache.canvas;
    if (!rdy) return null;

    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null;
    o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5);

    // 1. Parois calcaire ivoire (y=48..160)
    for (let ty = 48; ty < h; ty += 32) {
      for (let tx = 0; tx < w; tx += 32) {
        const ki = ((tx / 32 | 0) + (ty / 32 | 0)) % 3;
        spr(o, ty < 96 ? "r7.w_wall_b" + ki : "r7.w_wall_f" + ki, tx, ty, 32, 32);
      }
    }
    fr(o, "rgba(255,244,218,0.16)", 0, 48, w, h - 48);

    // 2. Bassin réservoir en crête (parapet w_ramp_* propre + eau turquoise + puits sol_well)
    for (let ry = 0; ry < 2; ry++) for (let rx = 0; rx < 4; rx++) {
      const k = ry === 0 ? (rx === 0 ? "tl" : rx === 3 ? "tr" : "t") : (rx === 0 ? "bl" : rx === 3 ? "br" : "b");
      spr(o, "r7.w_ramp_" + k, rx * T, ry * 28, T, 28);
    }
    o.save(); o.beginPath(); o.rect(14, 12, w - 28, 30); o.clip();
    for (let wx = 0; wx < w; wx += 32) spr(o, "r7.cwat_l_c_0", wx, 12, 32, 32);
    fr(o, "rgba(255,255,255,0.18)", 14, 14, w - 28, 3);
    o.restore();
    sprClean(o, "r7.sol_well", cx - 16, 11, 32, 32);
    // Corniche laiton de finition
    fr(o, P.ivorySh, 0, 56, w, 3);
    fr(o, P.brDk, 0, 55, w, 2);
    fr(o, P.brLt, 0, 54, w, 1);

    // 3. Pilastres propres d'angle (zéro bande noire!), fenêtres & blason
    drawCleanPilaster(o, 4, 59, 18, h - 61, "L");
    drawCleanPilaster(o, w - 22, 59, 18, h - 61, "R");
    sprClean(o, "r7.w_bwin_0", 28, 74, 16, 16);
    sprClean(o, "r7.w_bwin_0", w - 44, 74, 16, 16);
    fr(o, P.brDk, cx - 9, 73, 18, 18);
    sprClean(o, "r7.crest_w_1", cx - 8, 74, 16, 16);
    sprClean(o, "r7.em_vine_l", 20, 58, 16, 18);
    sprClean(o, "r7.em_vine_d", w - 36, 58, 16, 18);

    // 4. Arche de vanne unique propre au Sud (cgrate_w_1 alignée sur la cascade x=2..3)
    o.save(); o.beginPath(); o.rect(cx - 28, h - 38, 56, 38); o.clip();
    spr(o, "r7.cwat_l_c_0", cx - 32, h - 40, 32, 42);
    spr(o, "r7.cwat_l_c_0", cx, h - 40, 32, 42);
    fr(o, "rgba(255,255,255,0.44)", cx - 10, h - 36, 3, 36);
    fr(o, "rgba(255,255,255,0.36)", cx + 6, h - 34, 3, 34);
    o.restore();
    sprClean(o, "r7.cgrate_w_1", cx - 32, h - 44, 64, 42);
    // Flux continu plongeant sans bordure sombre vers la cascade (y=148..160)
    o.save(); o.beginPath(); o.rect(cx - 26, h - 12, 52, 12); o.clip();
    spr(o, "r7.cwat_l_c_0", cx - 26, h - 16, 32, 20);
    spr(o, "r7.cwat_l_c_0", cx + 2, h - 16, 32, 20);
    fr(o, "rgba(38,184,210,0.30)", cx - 26, h - 12, 52, 12);
    fr(o, "rgba(255,255,255,0.58)", cx - 14, h - 11, 3, 11);
    fr(o, "rgba(255,255,255,0.48)", cx + 6, h - 10, 3, 10);
    fr(o, "rgba(255,255,255,0.68)", cx - 22, h - 3, 44, 2);
    o.restore();
    fr(o, P.brLt, cx - 32, h - 46, 64, 2);
    // Corniche pierre & laiton sèche sur les flancs (enchaîne sur les piliers y=6..7)
    [0, w - 32].forEach(fx => {
      fr(o, P.ivoryHi, fx, h - 5, 32, 2);
      fr(o, P.brLt, fx, h - 3, 32, 1);
      fr(o, P.brDk, fx, h - 2, 32, 2);
    });

    _intakeCache = { sig, canvas: cv };
    return cv;
  }

  /* === 7. PILIERS D'ARCHES & DÉVERSOIRS IRRIGUÉS (ZÉRO W_CPILLAR_V / ZÉRO W_RAMP_C) === */
  function findArchPier(s, r, c) {
    const arches = s && s.landmarks && s.landmarks.aqueductArches;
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
    // Maçonnerie calcaire pleine sans bande noire
    const baseKey = isTop ? "r7.w_wall_b1" : (isBot ? "r7.w_wall_f0" : "r7.w_wall_b0");
    if (!spr(ctx, baseKey, sx, sy, T, T)) fr(ctx, P.ivory, sx, sy, T, T);
    fr(ctx, "rgba(255,244,218,0.16)", sx, sy, T, T);
    // Pilastre continu sans couture sur les deux rangées extérieures
    if (isOut) {
      drawCleanPilaster(ctx, pr.side === "L" ? sx + 2 : sx + T - 18, sy, 16, T, pr.side, isTop ? "top" : "bot");
    }
    // Finitions corniche & ombres latérales
    if (isTop) {
      fr(ctx, P.ivoryHi, sx, sy, T, 3);
      fr(ctx, P.brLt, sx, sy + 2, T, 1);
    }
    if (isOut) fr(ctx, P.ivorySh, pr.side === "L" ? sx : sx + T - 3, sy, 3, T);
    else fr(ctx, P.brDk, pr.side === "L" ? sx + T - 2 : sx, sy, 2, T);
    if (isBot) {
      fr(ctx, P.ivorySh, sx, sy + T - 3, T, 3);
      if (isOut) {
        sprClean(ctx, pr.side === "L" ? "r7.em_vine_l" : "r7.em_vine_d", sx + (pr.side === "L" ? 10 : 4), sy + 2, 16, 20);
      } else {
        const p = osc(t, 2.2, pr.side === "L" ? 0 : 1.5);
        sprClean(ctx, "r7.crest_w_2", sx + 8, sy + 6, 16, 16);
        drawGlow(ctx, sx + 16, sy + 14, 16 + p * 3, "66,198,217", 0.16 + 0.06 * p);
      }
    }
    return true;
  }

  function drawSpillwayPierTile(ctx, sx, sy, r, c, sp, t) {
    const isBot = r === sp.y1, isTop = r === sp.y0;
    const isLeft = c === sp.x0, isRight = c === sp.x1;
    const isMidX = !isLeft && !isRight;
    if (isBot) {
      // Paroi Sud en calcaire ivoire solide
      if (!spr(ctx, "r7.w_wall_f" + ((r + c) % 3), sx, sy, T, T)) fr(ctx, P.ivoryDk, sx, sy, T, T);
      fr(ctx, "rgba(255,244,218,0.16)", sx, sy, T, T);
      if (sp.kind !== "east") {
        fr(ctx, "rgba(18,108,128,0.28)", sx, sy + T - 7, T, 7);
        fr(ctx, P.ivorySh, sx, sy + T - 2, T, 2);
      }
      if (sp.kind === "east" && isMidX) {
        // Vannes de déversement turquoise alignées sur la cascade (x=33..34)
        const p = osc(t, 3.4, c * 0.9);
        ctx.save(); ctx.beginPath(); ctx.rect(sx + 2, sy + 4, T - 4, T - 4); ctx.clip();
        spr(ctx, watKey(t), sx, sy + 2, T, T);
        fr(ctx, `rgba(182,248,255,${(0.46 + 0.24 * p).toFixed(2)})`, sx + 8, sy + 6, 5, T - 6);
        fr(ctx, `rgba(255,255,255,${(0.42 + 0.20 * p).toFixed(2)})`, sx + 19, sy + 8, 3, T - 8);
        ctx.restore();
        sprClean(ctx, "r7.cgrate_w_1", sx - 1, sy + 1, T + 2, T - 1);
        // Avant-bec central élargi (4 px par côté) & rebord laiton raccordé à l'éperon de 10 px
        if (c === sp.x0 + 1) {
          fr(ctx, P.ivory, sx + T - 4, sy + 2, 4, T - 2);
          fr(ctx, P.ivoryHi, sx + T - 4, sy + 2, 2, T - 2);
          fr(ctx, P.brLt, sx + T - 5, sy + T - 3, 5, 1);
          fr(ctx, P.brDk, sx + T - 5, sy + T - 2, 5, 2);
        }
        if (c === sp.x1 - 1) {
          fr(ctx, P.ivory, sx, sy + 2, 4, T - 2);
          fr(ctx, P.ivorySh, sx + 2, sy + 2, 2, T - 2);
          fr(ctx, P.brLt, sx, sy + T - 3, 5, 1);
          fr(ctx, P.brDk, sx, sy + T - 2, 5, 2);
        }
      } else if (sp.kind === "south" && isMidX) {
        // Arches à barreaux nettes de bastion-déversoir (lierre retiré des fenêtres!)
        if (c === sp.x0 + 2) {
          fr(ctx, P.brDk, sx + 7, sy + 7, 18, 18);
          sprClean(ctx, "r7.crest_w_0", sx + 8, sy + 8, 16, 16);
        } else {
          sprClean(ctx, "r7.w_bwin_0", sx + 8, sy + 8, 16, 16);
        }
      } else {
        drawCleanPilaster(ctx, isLeft ? sx + 2 : sx + T - 18, sy, 16, T, isLeft ? "L" : "R");
        if (sp.kind === "east") {
          fr(ctx, P.ivoryHi, sx, sy + T - 5, T, 2);
          fr(ctx, P.brLt, sx, sy + T - 3, T, 1);
          fr(ctx, P.brDk, sx, sy + T - 2, T, 2);
        }
        if (sp.kind === "east" && isRight) sprClean(ctx, "r7.em_vine_d", sx + 4, sy + 2, 16, 18);
        if (sp.kind === "south") sprClean(ctx, isLeft ? "r7.em_vine_l" : "r7.em_vine_d", sx + (isLeft ? 10 : 6), sy + 2, 16, 18);
      }
      if (isLeft) fr(ctx, P.ivoryHi, sx, sy, 2, T);
      if (isRight) fr(ctx, P.ivorySh, sx + T - 3, sy, 3, T);
      return true;
    }

    // Dalle supérieure propre (sol_light_c — zéro w_ramp_c pointillé!)
    if (!spr(ctx, "r7.sol_light_c", sx, sy, T, T)) fr(ctx, P.ivory, sx, sy, T, T);
    fr(ctx, "rgba(255,244,218,0.12)", sx, sy, T, T);
    const isEastChan = sp.kind === "east" && isMidX;
    // Rigole hydraulique continue alimentant les vannes du déversoir Est
    if (isEastChan) {
      const chL = c === sp.x0 + 1 ? 3 : 0;
      const chR = c === sp.x1 - 1 ? 3 : 0;
      ctx.save(); ctx.beginPath(); ctx.rect(sx + chL, sy + (isTop ? 9 : 0), T - chL - chR, T); ctx.clip();
      spr(ctx, watKey(t), sx, sy, T, T);
      fr(ctx, "rgba(24,148,176,0.22)", sx + chL, sy + (isTop ? 9 : 0), T - chL - chR, T);
      fr(ctx, "rgba(255,255,255,0.28)", sx + 7, sy + (isTop ? 12 : 0), 3, T);
      fr(ctx, "rgba(255,255,255,0.22)", sx + 20, sy + (isTop ? 14 : 0), 2, T);
      ctx.restore();
      if (c === sp.x0 + 1) fr(ctx, P.brDk, sx + 1, sy + (isTop ? 9 : 0), 2, T);
      if (c === sp.x1 - 1) fr(ctx, P.brDk, sx + T - 3, sy + (isTop ? 9 : 0), 2, T);
      // Avant-bec central séparant proprement le flux vers les 2 vannes
      if (r === sp.y1 - 1) {
        if (c === sp.x0 + 1) fr(ctx, P.ivoryHi, sx + T - 2, sy + T - 10, 2, 10);
        if (c === sp.x1 - 1) fr(ctx, P.ivorySh, sx, sy + T - 10, 2, 10);
      }
    }
    // Parapet calcaire propre sur le pourtour
    if (isTop) {
      fr(ctx, P.ivorySh, sx, sy, T, 7);
      fr(ctx, P.ivoryHi, sx, sy, T, 3);
      fr(ctx, P.brLt, sx, sy + 6, T, 2);
    }
    if (isLeft) { fr(ctx, P.ivorySh, sx, sy, 5, T); fr(ctx, P.ivoryHi, sx, sy, 2, T); }
    if (isRight) { fr(ctx, P.ivorySh, sx + T - 5, sy, 5, T); fr(ctx, P.ivoryHi, sx + T - 2, sy, 2, T); }
    if (r === sp.y1 - 1 && !isEastChan) {
      fr(ctx, P.brLt, sx, sy + T - 3, T, 2);
      fr(ctx, P.brDk, sx, sy + T - 1, T, 1);
    }
    return true;
  }

  function drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) {
    const lm = s && s.landmarks;
    if (!lm) return false;
    if (lm.waterhouse && inBox(lm.waterhouse, c, r, 0)) {
      const b = lm.waterhouse, cv = getWaterhouseCanvas(b);
      if (cv) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(cv, (c - b.x0) * T, (r - b.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
      } else {
        spr(ctx, "r7.w_wall_f" + ((r + c) % 3), sx, sy, T, T);
        fr(ctx, "rgba(255,244,218,0.16)", sx, sy, T, T);
      }
      // Bannières animées sur les ailes en pierre propres (y=31)
      if (r === b.y1 - 1 && (c === b.x0 || c === b.x1)) {
        const sw = Math.round(Math.sin((t || 0) * 2.4 + c * 0.7) * 1.0);
        sprClean(ctx, c === b.x0 ? "r7.rc_banner_g_2" : "r7.rc_banner_r_2", sx + 6 + sw, sy + 2, 18, 28);
      }
      // Scintillement turquoise vivant sur le bassin de la tourelle
      if (r === b.y0 && c === b.x0 + 2) {
        const p = osc(t, 3.0, 0.4);
        el(ctx, `rgba(210,250,255,${(0.32 + 0.25 * p).toFixed(2)})`, sx + 14 + p * 3, sy + 12, 5, 2);
      }
      return true;
    }
    if (lm.intakeTower && inBox(lm.intakeTower, c, r, 0)) {
      const b = lm.intakeTower, cv = getIntakeTowerCanvas(b);
      if (cv) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(cv, (c - b.x0) * T, (r - b.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
      } else {
        spr(ctx, "r7.w_wall_f" + ((r + c) % 3), sx, sy, T, T);
      }
      // Reflet vivant dans le réservoir de crête
      if (r === b.y0 && (c === b.x0 + 1 || c === b.x0 + 2)) {
        const p = osc(t, 2.8, c * 1.1);
        fr(ctx, `rgba(210,250,255,${(0.28 + 0.24 * p).toFixed(2)})`, sx + 6, sy + 18, 12, 2);
      }
      return true;
    }
    const pr = findArchPier(s, r, c);
    if (pr) return drawArchPierTile(ctx, sx, sy, r, c, pr, t);
    if (lm.spillwayPiers) {
      for (let i = 0; i < lm.spillwayPiers.length; i++) {
        if (inBox(lm.spillwayPiers[i], c, r, 0)) return drawSpillwayPierTile(ctx, sx, sy, r, c, lm.spillwayPiers[i], t);
      }
    }
    void nW; void sW; void wW; void eW; void th;
    return false;
  }

  /* === 8. RELIEF : REFLET TURQUOISE DISCRET SUR LES PASSAGES PONT === */
  function drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, ex) {
    if (tile === T_PASSAGE && ex && ex.psgInfo && ex.psgInfo.kind === "bridge") {
      const p = osc((rc && rc.t) || 0, 2.8, r * 0.5 + c * 0.6);
      drawGlow(ctx, sx + 16, sy + 16, 18, "66,198,217", 0.10 + 0.06 * p);
    }
    void th;
    return false;
  }

  /* === 9. ARCHES SURPLOMBANTES IRRIGUÉES (SOURCES, PILES, VOÛTES & DÉVERSOIRS) === */
  function drawAqueductSupportPier(ctx, px, ay, ah, pierBot, inWater, t, seed) {
    const pw = T, top = ay + ah - 2, ph = Math.max(8, pierBot - top);
    ctx.save(); ctx.beginPath(); ctx.rect(px, top, pw, ph); ctx.clip();
    for (let py = top, k = 0; py < pierBot; py += T, k++) {
      if (!spr(ctx, (k & 1) ? "r7.w_wall_f0" : "r7.w_wall_b1", px, py, pw, T)) fr(ctx, P.ivory, px, py, pw, T);
    }
    fr(ctx, "rgba(255,244,218,0.16)", px, top, pw, ph);
    if (inWater) fr(ctx, "rgba(18,108,128,0.30)", px, pierBot - 9, pw, 9);
    ctx.restore();
    // Arêtes pierre & chapiteau laiton sous l'architrave
    fr(ctx, P.ivoryHi, px, top, 2, ph);
    fr(ctx, P.ivorySh, px + pw - 3, top, 3, ph);
    fr(ctx, P.brDk, px - 1, top, pw + 2, 3);
    fr(ctx, P.brLt, px, top + 1, pw, 1);
    if (inWater) {
      const p = osc(t, 3.0, seed || 0);
      fr(ctx, P.ivorySh, px, pierBot - 2, pw, 2);
      ctx.strokeStyle = `rgba(218,252,255,${(0.45 + 0.25 * p).toFixed(2)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(px + pw * 0.5, pierBot + 1, 18 + p * 2.5, 4.2 + p * 0.8, 0, 0, 6.2832);
      ctx.stroke();
      el(ctx, `rgba(168,240,247,${(0.28 + 0.16 * p).toFixed(2)})`, px + pw * 0.5, pierBot + 1, 16, 2.5);
    }
  }

  function drawAqueductIntakePier(ctx, src, ay, pierBot, camX, t) {
    const ix0 = src.x0 * T - camX, iw = (src.x1 - src.x0 + 1) * T;
    const itop = ay - 8, ih = Math.max(24, pierBot - itop);
    const cx = ix0 + iw * 0.5, p = osc(t, 2.6, 0.7);
    // Reflet & clapotis à la ligne d'eau
    el(ctx, "rgba(10,48,60,0.34)", cx, pierBot + 3, iw * 0.56, 7);
    ctx.strokeStyle = `rgba(218,252,255,${(0.48 + 0.24 * p).toFixed(2)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(cx, pierBot + 1, iw * 0.54 + p * 2.5, 5.2, 0, 0, 6.2832); ctx.stroke();
    // Maçonnerie de la tour de prise d'eau
    ctx.save(); ctx.beginPath(); ctx.rect(ix0, itop, iw, ih); ctx.clip();
    for (let ty = itop; ty < pierBot; ty += T) {
      for (let tx = ix0; tx < ix0 + iw; tx += T) {
        const ki = ((Math.round((tx - ix0) / T) + Math.round((ty - itop) / T)) % 3);
        if (!spr(ctx, ty < itop + 32 ? "r7.w_wall_b" + ki : "r7.w_wall_f" + ki, tx, ty, T, T)) fr(ctx, P.ivory, tx, ty, T, T);
      }
    }
    fr(ctx, "rgba(255,244,218,0.16)", ix0, itop, iw, ih);
    fr(ctx, "rgba(18,108,128,0.32)", ix0, pierBot - 10, iw, 10);
    ctx.restore();
    // Pilastres propres gauche/droite & corniche laiton
    drawCleanPilaster(ctx, ix0 + 2, itop + 20, 14, ih - 22, "L");
    drawCleanPilaster(ctx, ix0 + iw - 16, itop + 20, 14, ih - 22, "R");
    fr(ctx, P.ivorySh, ix0, itop, iw, 4);
    fr(ctx, P.ivoryHi, ix0, itop, iw, 2);
    fr(ctx, P.ivorySh, ix0, itop, 3, ih);
    fr(ctx, P.ivorySh, ix0 + iw - 3, itop, 3, ih);
    fr(ctx, P.ivorySh, ix0, pierBot - 2, iw, 2);
    // Bassin réservoir turquoise au sommet, relié à droite au canal de l'aqueduc
    const wk = watKey(t), bY = itop + 4, bH = 20;
    ctx.save(); ctx.beginPath(); ctx.rect(ix0 + 6, bY, iw - 6, bH); ctx.clip();
    for (let wx = ix0; wx < ix0 + iw; wx += T) {
      if (!spr(ctx, wk, wx, bY - 4, T, T)) fr(ctx, P.wat, wx, bY, T, bH);
    }
    fr(ctx, `rgba(210,250,255,${(0.30 + 0.24 * p).toFixed(2)})`, ix0 + 10, bY + 3, iw - 18, 3);
    fr(ctx, "rgba(168,240,247,0.44)", ix0 + iw - 14, bY + 9, 14, 10);
    ctx.restore();
    fr(ctx, P.brDk, ix0 + 5, bY - 1, iw - 5, 2);
    fr(ctx, P.brDk, ix0 + 5, bY + bH, iw - 5, 2);
    fr(ctx, P.brLt, ix0 + 5, bY + bH + 1, iw - 5, 1);
    // Grille de pompage en bas de la façade Sud (eau aspirée depuis le canal)
    const gy = pierBot - 30;
    ctx.save(); ctx.beginPath(); ctx.rect(cx - 18, gy + 4, 36, 26); ctx.clip();
    spr(ctx, wk, cx - 18, gy, 36, 30);
    fr(ctx, `rgba(182,248,255,${(0.36 + 0.24 * p).toFixed(2)})`, cx - 10, gy + 10 - p * 3, 4, 20);
    fr(ctx, `rgba(255,255,255,${(0.34 + 0.20 * p).toFixed(2)})`, cx + 4, gy + 12 - p * 2, 3, 18);
    ctx.restore();
    sprClean(ctx, "r7.cgrate_w_1", cx - 22, gy, 44, 30);
    drawGlow(ctx, cx, bY + 8, 28 + p * 4, "66,198,217", 0.14 + 0.06 * p);
  }

  function drawAqueductTowerJoint(ctx, src, ay, camX, t) {
    const jx = src.x * T - camX - 6, p = osc(t, 2.8, 1.1);
    // Collier de jonction laiton & pierre chaude scellé dans le mur Est du château d'eau
    fr(ctx, P.ivorySh, jx, ay - 2, 12, 40);
    fr(ctx, P.ivoryDk, jx + 1, ay, 10, 36);
    fr(ctx, P.ivory, jx + 3, ay + 1, 6, 34);
    fr(ctx, P.brDk, jx - 1, ay - 3, 14, 3);
    fr(ctx, P.brLt, jx, ay - 2, 12, 1);
    fr(ctx, P.brDk, jx - 1, ay + 35, 14, 3);
    fr(ctx, P.brLt, jx, ay + 36, 12, 1);
    fr(ctx, P.brDk, jx + 10, ay, 2, 36);
    fr(ctx, P.brLt, jx + 10, ay + 1, 1, 34);
    // Embouchure sombre & flux turquoise sortant de la tour vers le canal
    fr(ctx, "rgba(8,36,52,0.58)", jx + 3, ay + 4, 6, 13);
    ctx.save(); ctx.beginPath(); ctx.rect(jx + 4, ay + 5, 12, 11); ctx.clip();
    spr(ctx, watKey(t), jx + 2, ay - 2, T, T);
    fr(ctx, `rgba(220,252,255,${(0.45 + 0.30 * p).toFixed(2)})`, jx + 4, ay + 7, 10, 3);
    fr(ctx, "rgba(255,255,255,0.65)", jx + 5, ay + 10, 8, 2);
    ctx.restore();
    drawGlow(ctx, jx + 7, ay + 10, 18 + p * 3, "66,198,217", 0.16 + 0.07 * p);
  }

  function drawAqueductOutfall(ctx, out, ay, pierBot, camX, t) {
    const pierRight = out.x * T - camX + T;
    const ox = pierRight - 4;
    const lipY = ay + 6, lipH = 12, wk = watKey(t), p = osc(t, 3.6, out.x * 0.5);
    const flow = ((t || 0) * 48) % T;
    const colX = pierRight + 2, colW = 14, colY = lipY + 4;
    const impactY = Math.max(colY + 24, pierBot - (out.waterMarginPx || 4));
    const dropPx = impactY - colY;
    // Bec-déversoir en pierre & laiton débordant vers l'Est hors du pilier au-dessus du canal
    fr(ctx, P.ivorySh, ox, ay + 2, 18, 22);
    fr(ctx, P.ivoryHi, ox, ay + 2, 16, 18);
    fr(ctx, P.brDk, ox, lipY - 2, 20, 2);
    fr(ctx, P.brLt, ox, lipY - 1, 19, 1);
    fr(ctx, P.brDk, ox, lipY + lipH, 20, 3);
    fr(ctx, P.brLt, ox, lipY + lipH + 1, 18, 1);
    // Eau débordant par la lèvre du canal
    ctx.save(); ctx.beginPath(); ctx.rect(ox, lipY, 19, lipH); ctx.clip();
    spr(ctx, wk, ox - 4 + ((t || 0) * 28) % T - T, lipY - 6, T, T);
    spr(ctx, wk, ox - 4 + ((t || 0) * 28) % T, lipY - 6, T, T);
    fr(ctx, "rgba(255,255,255,0.45)", ox, lipY + 2, 18, 2);
    ctx.restore();
    // Colonne de cascade animée tombant entièrement hors du pilier dans l'eau libre
    ctx.save(); ctx.beginPath(); ctx.rect(colX, colY, colW, dropPx + 2); ctx.clip();
    for (let cy0 = colY - T + flow; cy0 < colY + dropPx + T; cy0 += T) {
      if (!spr(ctx, wk, colX - 8, cy0, T, T)) fr(ctx, P.wat, colX, cy0, colW, T);
    }
    fr(ctx, "rgba(38,184,210,0.32)", colX, colY, colW, dropPx + 2);
    fr(ctx, "rgba(8,56,74,0.30)", colX, colY, 2, dropPx + 2);
    fr(ctx, "rgba(8,56,74,0.28)", colX + colW - 2, colY, 2, dropPx + 2);
    // Filets verticaux d'écume scintillante
    for (let k = 0; k < 3; k++) {
      const fx = colX + 3 + k * 4;
      const fyOff = (flow + k * 11) % Math.max(12, dropPx);
      fr(ctx, "rgba(210,252,255,0.62)", fx, colY, 1.5, dropPx);
      fr(ctx, "rgba(255,255,255,0.92)", fx, colY + fyOff, 2, Math.min(10, colY + dropPx - (colY + fyOff)));
    }
    ctx.restore();
    // Crête bouillonnante à la lèvre & éclaboussures à la ligne d'eau
    el(ctx, "rgba(236,253,255,0.88)", colX + colW * 0.5, colY + 2, 7.5, 2.8);
    ctx.strokeStyle = `rgba(220,252,255,${(0.45 + 0.25 * p).toFixed(2)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(colX + colW * 0.5, impactY, 13 + p * 5, 4.8 + p * 1.4, 0, 0, 6.2832);
    ctx.stroke();
    el(ctx, `rgba(196,250,255,${(0.55 + 0.22 * p).toFixed(2)})`, colX + colW * 0.5, impactY, 10 + p * 2, 4.2);
    el(ctx, "rgba(255,255,255,0.84)", colX + colW * 0.5, impactY - 1, 6.5, 2.4);
    drawGlow(ctx, colX + colW * 0.5, impactY, 26 + p * 4, "168,240,247", 0.16 + 0.06 * p);
  }

  function drawAqueductArch(ctx, ar, camX, camY, t, viewW) {
    const mainX0 = ar.x0 * T - camX, mainX1 = (ar.x1 + 1) * T - camX, mainCx = (mainX0 + mainX1) * 0.5;
    const spanTile0 = ar.spanX0 !== undefined ? ar.spanX0 : ar.x0;
    const spanTile1 = ar.spanX1 !== undefined ? (ar.spanX1 + 1) : (ar.x1 + 1);
    const fullX0 = spanTile0 * T - camX - (ar.leftSource ? 6 : 0);
    const fullX1 = ar.rightOutfall ? (ar.rightOutfall.x * T + T - camX) : (spanTile1 * T - camX);
    const fullW = fullX1 - fullX0;
    // Posée à ras du sommet des piles (ar.y0 * T - 18) — zéro flottement !
    const ay = ar.y0 * T - camY - 18, ah = 36, pierBot = (ar.y1 + 1) * T - camY;
    if (fullX1 + 64 < -40 || fullX0 - 80 > (viewW || 448) + 40) return;

    // 1. Source hydraulique gauche (tour de prise d'eau en canal), piles intermédiaires & pile du déversoir
    if (ar.leftSource && ar.leftSource.kind === "intake_pier") {
      drawAqueductIntakePier(ctx, ar.leftSource, ay, pierBot, camX, t);
    }
    if (ar.supportPiers && ar.supportPiers.length) {
      for (let i = 0; i < ar.supportPiers.length; i++) {
        const sp = ar.supportPiers[i];
        drawAqueductSupportPier(ctx, sp.x * T - camX, ay, ah, pierBot, Boolean(sp.inWater), t, i * 1.3);
      }
    }
    if (ar.rightOutfall) {
      drawAqueductSupportPier(ctx, ar.rightOutfall.x * T - camX, ay, ah, pierBot, true, t, 2.1);
    }

    // 2. Portées ouvertes : ombres au sol/eau & voussoirs sculptés aux deux épaules
    const obstacles = [
      [ar.leftPier.x0, ar.leftPier.x1 + 1],
      [ar.rightPier.x0, ar.rightPier.x1 + 1]
    ];
    if (ar.supportPiers) {
      for (let i = 0; i < ar.supportPiers.length; i++) {
        obstacles.push([ar.supportPiers[i].x, ar.supportPiers[i].x + 1]);
      }
    }
    obstacles.sort((a, b) => a[0] - b[0]);
    const endTile = ar.rightOutfall ? ar.rightOutfall.x : spanTile1;
    let cur = spanTile0;
    const openSpans = [];
    for (let i = 0; i < obstacles.length; i++) {
      const [ox0, ox1] = obstacles[i];
      if (ox0 > cur) openSpans.push([cur, ox0]);
      if (ox1 > cur) cur = ox1;
    }
    if (endTile > cur) openSpans.push([cur, endTile]);
    for (let i = 0; i < openSpans.length; i++) {
      const sx0 = openSpans[i][0] * T - camX, sx1 = openSpans[i][1] * T - camX;
      if (sx1 - sx0 < 8) continue;
      fr(ctx, "rgba(62,50,34,0.22)", sx0, ay + ah + 26, sx1 - sx0, 12);
      const archR = Math.min(14, Math.floor((sx1 - sx0) * 0.28));
      [sx0, sx1].forEach((ex, side) => {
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
    }

    // 3. Architrave continue en vraies tuiles calcaire ivoire sur toute la portée
    const visX0 = Math.max(fullX0, -T), visX1 = Math.min(fullX1, (viewW || 448) + T);
    const startIdx = Math.max(0, Math.floor((visX0 - fullX0) / T));
    for (let i = startIdx; ; i++) {
      const tx = fullX0 + i * T;
      if (tx >= fullX1 || tx > visX1) break;
      const tw = Math.min(T, fullX1 - tx);
      ctx.save(); ctx.beginPath(); ctx.rect(tx, ay, tw, ah); ctx.clip();
      spr(ctx, "r7.w_wall_f" + (i % 3), tx, ay + 8, T, 28);
      spr(ctx, "r7.w_ramp_t", tx, ay - 2, T, 14);
      ctx.restore();
    }
    fr(ctx, "rgba(255,244,218,0.16)", fullX0, ay, fullW, ah);

    // 4. Canal d'eau turquoise animé (écoulement gauche -> droite vers le déversoir)
    const chY = ay + 5, chH = 11, wk = watKey(t), flow = ((t || 0) * 28) % T;
    const chL = ar.leftSource ? fullX0 : fullX0 + 2;
    const chR = ar.rightOutfall ? fullX1 : fullX1 - 2;
    fr(ctx, P.brDk, chL, chY - 1, chR - chL, chH + 2);
    ctx.save(); ctx.beginPath(); ctx.rect(chL, chY, chR - chL, chH); ctx.clip();
    for (let wx = chL - T + flow; wx < chR; wx += T) {
      if (!spr(ctx, wk, wx, chY - 8, T, T)) fr(ctx, P.wat, wx, chY, T, chH);
    }
    fr(ctx, "rgba(255,255,255,0.30)", chL, chY + 2, chR - chL, 2);
    ctx.restore();

    // 5. Filets laiton & pierre de finition
    fr(ctx, P.brLt, fullX0, ay, fullW, 2);
    fr(ctx, P.brHi, fullX0, ay, fullW, 1);
    fr(ctx, P.br, fullX0, ay + ah - 3, fullW, 2);
    fr(ctx, P.ivorySh, fullX0, ay + ah - 1, fullW, 2);
    if (!ar.leftSource) fr(ctx, P.ivorySh, fullX0, ay, 2, ah);
    if (!ar.rightOutfall) fr(ctx, P.ivorySh, fullX1 - 2, ay, 2, ah);

    // 6. Clé de voûte centrale & lierre sur les piles principales
    const p = osc(t, 2.0, ar.style === "cloitre" ? 1.2 : 0);
    fr(ctx, P.brDk, mainCx - 12, ay + 15, 24, 20);
    fr(ctx, P.brLt, mainCx - 11, ay + 16, 22, 18);
    if (!sprClean(ctx, "r7.crest_w_0", mainCx - 8, ay + 17, 16, 16)) el(ctx, P.ivoryHi, mainCx, ay + 25, 7, 7);
    el(ctx, P.brDk, mainCx, ay + 16, 3.3, 3.3);
    el(ctx, `rgba(66,214,234,${(0.78 + 0.22 * p).toFixed(2)})`, mainCx, ay + 16, 2.1, 2.1);
    drawGlow(ctx, mainCx, ay + 16, 32 + p * 5, "66,198,217", 0.13 + 0.05 * p);
    [mainX0 + 8, mainX1 - 26].forEach((vx, i) => {
      sprClean(ctx, i & 1 ? "r7.em_vine_d" : "r7.em_vine_l", vx, ay + ah - 4, 18, 22);
      const dy = ((t || 0) * 20 + i * 9) % 16;
      ctx.fillStyle = `rgba(168,240,247,${(1 - dy / 16).toFixed(2)})`;
      ctx.fillRect(Math.round(vx + 8), Math.round(ay + ah + 14 + dy), 2, 3);
    });

    // 7. Collier de raccord sur tour (gauche) & déversoir à cascade (droite)
    if (ar.leftSource && ar.leftSource.kind === "tower_joint") {
      drawAqueductTowerJoint(ctx, ar.leftSource, ay, camX, t);
    }
    if (ar.rightOutfall) {
      drawAqueductOutfall(ctx, ar.rightOutfall, ay, pierBot, camX, t);
    }
  }

  /* === 10. AMBIANCE : ARCHES, HALOS & EMBRUNS IRISÉS === */
  function drawAtmosphere(rc, th) {
    if (!rc || !rc.ctx) return;
    const ctx = rc.ctx, s = rc.session, lm = s && s.landmarks;
    const w = rc.viewW || rc.VIEW_W || 448, h = rc.viewH || rc.VIEW_H || 352;
    const cx = rc.camX || 0, cy = rc.camY || 0, t = rc.t || 0;
    const p = osc(t, 2.1, 0.4);
    if (lm && lm.aqueductArches) {
      for (let i = 0; i < lm.aqueductArches.length; i++) {
        const ar = lm.aqueductArches[i];
        drawAqueductArch(ctx, ar, cx, cy, t, w);
        if (ar.rightOutfall) {
          drawGlow(ctx, (ar.rightOutfall.x + 1.28) * T - cx, (ar.y1 + 0.5) * T - cy, 42 + p * 5, "168,240,247", 0.11 + 0.04 * p);
        }
      }
    }
    if (lm && lm.waterhouse) {
      const b = lm.waterhouse;
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y0 + 1.2) * T - cy, 78 + p * 7, P.sunRgb, 0.13 + 0.05 * p);
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y1 + 0.5) * T - cy, 52, "66,198,217", 0.12 + 0.05 * p);
    }
    if (lm && lm.intakeTower) {
      const b = lm.intakeTower;
      drawGlow(ctx, ((b.x0 + b.x1 + 1) * 0.5) * T - cx, (b.y0 + 1.0) * T - cy, 58 + p * 5, "66,198,217", 0.12 + 0.04 * p);
    }
    if (lm && lm.sluicePlaza) {
      drawGlow(ctx, (lm.sluicePlaza.x + 0.5) * T - cx, (lm.sluicePlaza.y + 0.5) * T - cy, 68 + p * 6, "66,198,217", 0.08 + 0.04 * p);
    }
    if (lm && lm.cascades) {
      for (let i = 0; i < lm.cascades.length; i++) {
        const cs = lm.cascades[i];
        drawGlow(ctx, ((cs.x0 + cs.x1 + 1) * 0.5) * T - cx, (cs.y1 + 0.4) * T - cy, 44 + p * 5, "168,240,247", 0.12 + 0.05 * p);
      }
    }
    if (lm && lm.waterwheels) {
      for (let i = 0; i < lm.waterwheels.length; i++) {
        const wh = lm.waterwheels[i];
        drawGlow(ctx, (wh.x + 0.5) * T - cx, (wh.y + 0.5) * T - cy, 42 + p * 4, "168,240,247", 0.09 + 0.04 * p);
      }
    }
    for (let i = 0; i < 14; i++) {
      const sd = (i * 1103515245) >>> 0, tw = osc(t, 1.8 + (i % 3) * 0.4, sd & 31);
      if (tw < 0.3) continue;
      const x = (((sd % w) + t * (9 + (i % 4) * 2) - cx * 0.32) % w + w) % w;
      const y = ((((sd >>> 10) % h) + t * 5 - cy * 0.32) % h + h) % h;
      ctx.fillStyle = `rgba(168,240,247,${Math.min(0.60, (tw - 0.25) * 0.85).toFixed(2)})`;
      ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
    }
    void th;
  }

  RS.registerZone("ruines_aqueduc", { drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere });

  WE.RUINES_AQUEDUC = {
    VERSION: "V8.3r",
    drawWaterwheelsInTile, drawCascadesInTile,
    getCascadePierSpecs, drawCascadePierShadowsInTile, drawCascadePiersInTile,
    drawSluicePlazaInTile, getWaterhouseCanvas, getIntakeTowerCanvas, drawAqueductArch,
    drawGroundTile, drawGroundDecal, drawWallTile, drawReliefTile, drawAtmosphere
  };
})();
