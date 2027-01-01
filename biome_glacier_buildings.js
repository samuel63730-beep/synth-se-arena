/* BIOME 6 — L'ARCHIPEL GLACÉ : BÂTIMENTS, GROTTES, INTÉRIEUR & SANCTUAIRE BOSS (v76g — C2)
   Z1 Grand Chalet, arches de caverne (Z1/Z3/Z4/Z6), Grand Portail (Z7/Z9),
   Z8 Refuge Boréal intérieur (cheminée animée, meubles, 2 PNJ), Z9 Sanctuaire Boss snow_hare. */
(() => {
  "use strict";
  const WE = (window._WE = window._WE || {});
  const GH = WE._glacierRenderHelpers;
  if (!GH) return;

  const T = (window.MapEngine && window.MapEngine.CONSTANTS && window.MapEngine.CONSTANTS.TILE_PX) || 32, T_PASSAGE = WE.T_PASSAGE !== undefined ? WE.T_PASSAGE : 9;
  const T_WALL = WE.T_WALL !== undefined ? WE.T_WALL : 2, T_ALTAR = WE.T_ALTAR !== undefined ? WE.T_ALTAR : 7;
  const { spr, sprClean, ready, drawGlow, drawShadow, osc } = GH;
  const inRect = (c, r, b) => Boolean(b && c >= b.x0 && c <= b.x1 && r >= b.y0 && r <= b.y1);
  const fr = (ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };

  // Points d'extension internes C2 (v76g : intérieur Z8 + sanctuaire Boss Z9)
  const EXT = { drawGroundTile: null, drawGroundDecal: null, drawSolidProp: null, drawWallTile: null, drawWallCanopy: null, drawReliefTile: null, drawPoiEntity: null, drawAtmosphere: null };

  /* 1. UTILITAIRES : CHEVRON, BANNIÈRE, PNJ (Z1 & Z8) */
  function drawChevron(ctx, sx, sy, dir, t, rgb, phase) {
    const p = osc(t, 3.8, phase || 0), mv = Math.sin((t || 0) * 4.2 + (phase || 0)) * 1.5;
    ctx.save(); ctx.strokeStyle = `rgba(${rgb || "254,240,138"},${(0.70 + 0.28 * p).toFixed(2)})`;
    ctx.lineWidth = 2.2; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath();
    if (dir === "N") { ctx.moveTo(sx + 10, sy + 20 + mv); ctx.lineTo(sx + 16, sy + 13 + mv); ctx.lineTo(sx + 22, sy + 20 + mv); }
    else if (dir === "S") { ctx.moveTo(sx + 10, sy + 12 - mv); ctx.lineTo(sx + 16, sy + 19 - mv); ctx.lineTo(sx + 22, sy + 12 - mv); }
    else if (dir === "W") { ctx.moveTo(sx + 20 + mv, sy + 10); ctx.lineTo(sx + 13 + mv, sy + 16); ctx.lineTo(sx + 20 + mv, sy + 22); }
    else { ctx.moveTo(sx + 12 - mv, sy + 10); ctx.lineTo(sx + 19 - mv, sy + 16); ctx.lineTo(sx + 12 - mv, sy + 22); }
    ctx.stroke(); ctx.restore();
  }

  function drawBannerCloth(ctx, x, y, w, h, t, phase, primary, accent) {
    const w1 = Math.sin((t || 0) * 2.8 + (phase || 0)) * 1.8, w2 = Math.sin((t || 0) * 2.8 + (phase || 0) + 1.1) * 2.6;
    fr(ctx, "#2c3d52", x - 1, y - 1, w + 2, 3); fr(ctx, "#dbeafe", x - 2, y, 2, 2); fr(ctx, "#dbeafe", x + w, y, 2, 2);
    ctx.save(); ctx.fillStyle = primary || "#1e4b85"; ctx.beginPath();
    ctx.moveTo(x, y + 1); ctx.lineTo(x + w, y + 1); ctx.lineTo(x + w + w1, y + h * 0.65); ctx.lineTo(x + w + w2, y + h);
    ctx.lineTo(x + w * 0.5 + w2 * 0.8, y + h - 5); ctx.lineTo(x + w2, y + h); ctx.lineTo(x + w1, y + h * 0.65); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = accent || "#bae6fd"; ctx.lineWidth = 1; ctx.stroke();
    const cx = x + w * 0.5 + w1 * 0.5, cy = y + h * 0.42;
    ctx.fillStyle = accent || "#e0f2fe"; ctx.beginPath();
    ctx.moveTo(cx, cy - 3); ctx.lineTo(cx + 2.5, cy); ctx.lineTo(cx, cy + 3); ctx.lineTo(cx - 2.5, cy); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  /* 2. Z1 — GRAND CHALET / REFUGE BORÉAL (224×224 = 7×7 tuiles, 100 % vraies tuiles) */
  let _chaletStaticCanvas = null;
  function buildChaletStaticCanvas() {
    if (typeof document === "undefined" || !(ready && ready("g6.vh_red_lg"))) return null;
    const cvs = document.createElement("canvas"); cvs.width = 224; cvs.height = 224;
    const g = cvs.getContext("2d"); if (!g) return null;
    g.imageSmoothingEnabled = false; g.clearRect(0, 0, 224, 224);

    // Ombre douce sous le chalet
    g.fillStyle = "rgba(18,32,52,0.40)";
    g.beginPath(); g.ellipse(112, 214, 102, 8, 0, 0, Math.PI * 2); g.fill();
    // Cheminée pierre enneigée posée sur le versant droit du toit
    spr(g, "g6.chimney_a", 154, 42, 26, 48);
    // Corps du Grand Chalet hivernal (échelle uniforme 1.75×)
    if (!spr(g, "g6.vh_red_lg", 0, 22, 224, 196)) return null;
    // Porte centrale voûtée en pierre + fenêtres hivernales
    spr(g, "g6.door_arch_c", 89, 168, 46, 46);
    spr(g, "g6.win_round", 99, 90, 26, 26);
    spr(g, "g6.win_blue", 16, 144, 26, 26);
    spr(g, "g6.win_blue", 182, 144, 26, 26);
    spr(g, "g6.win_blue", 64, 180, 22, 22);
    spr(g, "g6.win_blue", 138, 180, 22, 22);
    // Léger glacis ambré chaud sur les carreaux
    g.fillStyle = "rgba(255,196,82,0.34)";
    g.fillRect(103, 94, 18, 18);
    g.fillRect(20, 148, 18, 18);
    g.fillRect(186, 148, 18, 18);
    g.fillRect(67, 183, 16, 16);
    g.fillRect(141, 183, 16, 16);

    return (_chaletStaticCanvas = cvs);
  }
  const getChaletCanvas = () => _chaletStaticCanvas || buildChaletStaticCanvas();

  const CHALET_LIGHTS = [
    { x: 112, y: 103, r: 16, rgb: "255,192,72" },
    { x: 29, y: 157, r: 18, rgb: "255,186,68" },
    { x: 195, y: 157, r: 18, rgb: "255,186,68" },
    { x: 75, y: 191, r: 14, rgb: "255,178,64" },
    { x: 149, y: 191, r: 14, rgb: "255,178,64" },
    { x: 112, y: 192, r: 18, rgb: "255,204,96" }
  ];

  function drawChaletWall(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) {
    const ch = th === "glacier_village" && s && s.landmarks && s.landmarks.chaletBuilding;
    if (!ch || c < ch.x0 || c > ch.x1 || r < ch.y0 - 1 || r > ch.y1) return false;
    if (r === ch.y0 - 1) {
      fr(ctx, "#324961", sx, sy, T, T);
      spr(ctx, "g6.scliff_f", sx, sy, T, T);
      fr(ctx, "#33475c", sx, sy + T - 2, T, 2);
      return true;
    }
    const lx = c - ch.x0, ly = r - ch.y0;
    fr(ctx, "#c6def0", sx, sy, T, T); spr(ctx, "g6.snow_0", sx, sy, T, T);
    const cvs = getChaletCanvas();
    if (cvs) {
      const prev = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
      ctx.drawImage(cvs, lx * 32, ly * 32, 32, 32, sx, sy, T, T); ctx.imageSmoothingEnabled = prev;
    } else fr(ctx, ly <= 3 ? "#d8ebf8" : "#6b442d", sx, sy, T, T);
    const x0n = lx * 32, y0n = ly * 32;
    for (let i = 0; i < CHALET_LIGHTS.length; i++) {
      const L = CHALET_LIGHTS[i];
      if (L.x >= x0n - 12 && L.x <= x0n + 44 && L.y >= y0n - 12 && L.y <= y0n + 44)
        drawGlow(ctx, sx + (L.x - x0n), sy + (L.y - y0n), L.r, L.rgb, 0.16 + 0.08 * osc(t, 4.2, i * 1.1));
    }
    void nW; void sW; void wW; void eW; return true;
  }

  function drawChaletDoorRelief(ctx, sx, sy, r, c, t, s) {
    const ch = s && s.landmarks && s.landmarks.chaletBuilding;
    if (!ch || r !== ch.doorY || c < ch.doorX0 || c > ch.doorX1) return false;
    const p = osc(t, 3.6, c * 0.5), padL = c === ch.doorX0 ? 4 : 0, padR = c === ch.doorX1 ? 4 : 0;
    fr(ctx, "rgba(74,46,32,0.55)", sx + padL, sy, T - padL - padR, 10);
    fr(ctx, "rgba(138,90,58,0.45)", sx + padL + 2, sy + 2, T - padL - padR - 4, 6);
    fr(ctx, `rgba(255,196,88,${(0.14 + 0.09 * p).toFixed(2)})`, sx + 2, sy, T - 4, 20);
    if (c === Math.round((ch.doorX0 + ch.doorX1) * 0.5)) {
      drawGlow(ctx, sx + 16, sy + 6, 22, "255,188,78", 0.22 + 0.09 * p);
      drawChevron(ctx, sx, sy + 2, "N", t, "254,240,138", 0.3);
    }
    return true;
  }

  /* 3. BOUCHES DE CAVERNE DE GLACE (Z1, Z3, Z4, Z6 — N / S / E / O) */
  function matchCave(c, r, list, wallMode) {
    if (!list) return null;
    for (let i = 0; i < list.length; i++) {
      const e = list[i], d = e.dir;
      if (d === "N" || d === "S") {
        if (wallMode && d === "N" && e.y >= 2) {
          if ((r === e.y - 2 || r === e.y - 1) && c >= e.x - 1 && c <= e.x + 1) {
            return { e, off: c - e.x, row: r - (e.y - 2), tall: true };
          }
          continue;
        }
        const ty = wallMode ? (d === "N" ? e.y - 1 : e.y + 1) : e.y;
        if (r === ty && c >= e.x - 1 && c <= e.x + 1) return { e, off: c - e.x, row: 0, tall: false };
      } else {
        const tx = wallMode ? (d === "W" ? e.x - 1 : e.x + 1) : e.x;
        if (c === tx && r >= e.y - 1 && r <= e.y + 1) return { e, off: r - e.y, row: 0, tall: false };
      }
    }
    return null;
  }

  let _cliffCaveArchCv = null;
  const ARCH_PAL = [
    [[229, 137, 137], [207, 149, 149]], // #cf9595 cliff highlight
    [[178, 124, 124], [160, 137, 137]], // #a08989 cliff main rock
    [[127, 102, 102], [114, 117, 117]], // #727575 cliff slate mid
    [[114,  91,  91], [ 92,  89,  89]], // #5c5959 cliff charcoal
    [[102,  71,  71], [ 92,  89,  89]], // #5c5959 cliff charcoal
    [[ 51,  30,  40], [ 46,  52,  61]], // #2e343d cliff dark outline
    [[ 38,  22,  30], [ 14,  31,  54]], // #0e1f36 cavern deep blue
    [[ 25,  15,  20], [  6,  17,  32]]  // #061120 cavern void
  ];
  const ARCH_SRC_ROWS = [0, 1, 2, 3, 4, 5, 6, 10, 11, 12, 13, 14, 15, 16, 17];
  const isArchDark = (r, g, b) =>
    (r === 46 && g === 52 && b === 61) ||
    (r === 14 && g === 31 && b === 54) ||
    (r === 6 && g === 17 && b === 32);

  function mapArchColor(r, g, b) {
    let best = ARCH_PAL[0][1], bestD = 9999;
    for (let i = 0; i < ARCH_PAL.length; i++) {
      const s = ARCH_PAL[i][0];
      const d = Math.abs(r - s[0]) + Math.abs(g - s[1]) + Math.abs(b - s[2]);
      if (d < bestD) { bestD = d; best = ARCH_PAL[i][1]; }
    }
    return best;
  }

  function getCliffCaveArchCanvas() {
    if (_cliffCaveArchCv) return _cliffCaveArchCv;
    if (typeof document === "undefined" || !(ready && ready("g6.cave_arch_rock"))) return null;
    const nw = 38, nh = 16;
    const out = document.createElement("canvas");
    out.width = nw; out.height = nh;
    const og = out.getContext("2d");
    if (!og) return null;
    og.imageSmoothingEnabled = false;

    const tmp = document.createElement("canvas");
    tmp.width = 32; tmp.height = 18;
    const tg = tmp.getContext("2d");
    if (!tg || !spr(tg, "g6.cave_arch_rock", 0, 0, 32, 18)) return null;

    try {
      const src = tg.getImageData(0, 0, 32, 18).data;
      const dstImg = og.createImageData(nw, nh);
      const dst = dstImg.data;
      for (let i = 0; i < ARCH_SRC_ROWS.length; i++) {
        const sy = ARCH_SRC_ROWS[i], ny = i + 1;
        for (let x = 0; x < nw; x++) {
          const sx = x < 16 ? x : (x < 22 ? 15 + ((x - 16) & 1) : x - 6);
          const si = (sy * 32 + sx) * 4;
          const a = src[si + 3];
          if (a === 0) continue;
          const mapped = mapArchColor(src[si], src[si + 1], src[si + 2]);
          const nr = mapped[0], ng = mapped[1], nb = mapped[2];
          const dark = isArchDark(nr, ng, nb);
          if (ny === 1 && !dark) continue;
          if ((x < 2 || x >= 36) && ny < 13 && !dark) continue;
          const di = (ny * nw + x) * 4;
          dst[di] = nr; dst[di + 1] = ng; dst[di + 2] = nb; dst[di + 3] = a;
        }
      }
      og.putImageData(dstImg, 0, 0);
    } catch (_) {
      // Fallback file:// sans getImageData : arche dessinée aux couleurs exactes des falaises
      fr(og, "#727575", 3, 4, 32, 10);
      fr(og, "#a08989", 4, 4, 30, 8);
      fr(og, "#cf9595", 6, 4, 2, 2); fr(og, "#cf9595", 30, 4, 2, 2);
      fr(og, "#5c5959", 2, 11, 34, 4);
      fr(og, "#2e343d", 2, 15, 34, 1);
      fr(og, "#2e343d", 9, 1, 20, 15);
      fr(og, "#2e343d", 7, 2, 24, 14);
      fr(og, "#061120", 10, 2, 18, 12);
      fr(og, "#061120", 8, 4, 22, 10);
      fr(og, "#0e1f36", 8, 12, 22, 4);
      fr(og, "#2e343d", 8, 15, 22, 1);
    }
    return (_cliffCaveArchCv = out);
  }

  function drawCaveArchWall(ctx, sx, sy, r, c, t, th, s) {
    const m = s && s.landmarks && matchCave(c, r, s.landmarks.caveEntries, true);
    if (!m) return false;
    const { e, off } = m, isCave = th === "glacier_caverne", fc = Math.floor((t || 0) * 4) & 3;
    if (e.dir === "N" && m.tall) {
      const profWall = GH.ZONE_PROFILES && GH.ZONE_PROFILES[th] ? GH.ZONE_PROFILES[th].wall : "scliff";
      const isIceWall = profWall === "icliff" || profWall === "rampart";
      if (GH.drawGlacierCliffBase) GH.drawGlacierCliffBase(ctx, sx, sy, r, c, s, { isIce: isIceWall, hC: 3, th });
      else fr(ctx, "#2d4a66", sx, sy, T, T);

      if (m.row === 0) return true;

      const archCv = getCliffCaveArchCanvas();
      if (archCv) {
        ctx.save();
        ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
        const prev = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
        ctx.drawImage(archCv, sx - (off + 1) * T + 10, sy, 76, T);
        ctx.imageSmoothingEnabled = prev;
        ctx.restore();
      } else {
        const mx = off === 0 ? sx : (off < 0 ? sx + 24 : sx);
        const mw = off === 0 ? T : 8;
        fr(ctx, "#061120", mx, sy + 6, mw, T - 6);
      }

      const p = osc(t, 2.4, off * 0.4), glowA = (0.18 + 0.07 * p).toFixed(2);
      const ag = ctx.createLinearGradient(sx, sy + 12, sx, sy + T);
      ag.addColorStop(0, "rgba(6,17,32,0)");
      ag.addColorStop(1, `rgba(56,189,248,${glowA})`);
      ctx.fillStyle = ag;
      if (off === 0) ctx.fillRect(sx, sy + 12, T, T - 12);
      else if (off < 0) ctx.fillRect(sx + 24, sy + 14, 8, T - 14);
      else ctx.fillRect(sx, sy + 14, 8, T - 14);
      return true;
    }

    if (e.dir === "N") {
      if (!isCave && GH.drawGlacierCliffBase) {
        GH.drawGlacierCliffBase(ctx, sx, sy, r, c, s, { isIce: true, hC: 2, th });
      } else {
        fr(ctx, isCave ? "#16283e" : "#2d4a66", sx, sy, T, T);
        spr(ctx, isCave ? "g6.cwall_f" : "g6.icliff_f", sx, sy, T, T);
        fr(ctx, isCave ? "rgba(18,52,96,0.34)" : "rgba(52,118,186,0.22)", sx, sy, T, T);
      }
      const archCv = getCliffCaveArchCanvas();
      if (archCv) {
        ctx.save();
        ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
        const prev = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
        ctx.drawImage(archCv, sx - (off + 1) * T + 10, sy, 76, T);
        ctx.imageSmoothingEnabled = prev;
        ctx.restore();
      } else {
        if (off === 0) {
          fr(ctx, "#061120", sx, sy + 6, T, T - 6);
          fr(ctx, "#0e1f36", sx + 4, sy + 11, T - 8, T - 11);
        } else {
          const lf = off < 0;
          fr(ctx, "#061120", lf ? sx + 24 : sx, sy + 10, 8, T - 10);
        }
      }
      return true;
    }
    if (e.dir === "S") {
      fr(ctx, isCave ? "#16283e" : "#2d4a66", sx, sy, T, T);
      spr(ctx, isCave ? "g6.cwall_f" : "g6.icliff_f", sx, sy, T, T);
      fr(ctx, isCave ? "rgba(18,52,96,0.34)" : "rgba(52,118,186,0.22)", sx, sy, T, T);
      if (off === 0) {
        fr(ctx, "#071324", sx, sy, T, 22); fr(ctx, "#0e2948", sx + 4, sy, T - 8, 17);
        fr(ctx, "#3d6a92", sx, sy + 21, T, 6); fr(ctx, "#bae6fd", sx + 4, sy + 20, T - 8, 2);
      } else {
        const lf = off < 0;
        fr(ctx, "#08172b", lf ? sx + 16 : sx, sy, 16, 19); fr(ctx, "#355a7d", sx + 10, sy, 12, 24);
        sprClean(ctx, "g6.cry_wide_" + fc, lf ? sx + 1 : sx + 11, sy - 4, 20, 28);
      }
      return true;
    }
    if (e.dir === "W" || e.dir === "E") {
      const wDir = e.dir === "W";
      const p = osc(t, 2.4, off * 0.4), glowA = (0.24 + 0.08 * p).toFixed(2);
      if (isCave) {
        fr(ctx, "#142438", sx, sy, T, T);
        spr(ctx, wDir ? "g6.cwall_r" : "g6.cwall_l", sx, sy, T, T);
        fr(ctx, "rgba(18,52,96,0.28)", sx, sy, T, T);
      } else if (GH.drawGlacierCliffBase) {
        GH.drawGlacierCliffBase(ctx, sx, sy, r, c, s, { isIce: true, hC: 2, th });
      } else {
        fr(ctx, "#284664", sx, sy, T, T);
        spr(ctx, wDir ? "g6.icliff_mr" : "g6.icliff_ml", sx, sy, T, T);
      }
      const ag = ctx.createLinearGradient(wDir ? sx : sx + T, sy, wDir ? sx + T : sx, sy);
      ag.addColorStop(0, "#050e1c"); ag.addColorStop(0.62, "#0c2442"); ag.addColorStop(1, `rgba(103,232,249,${glowA})`);
      const cavX = wDir ? sx + 4 : sx, cavW = T - 4;
      const stoneOutline = "#2e343d", stoneDark = "#5c5959", stoneMid = "#a08989", lipCyan = "#56acd9", lipIce = "#bdeff4";
      if (off === 0) {
        ctx.fillStyle = ag; ctx.fillRect(cavX, sy, cavW, T);
        fr(ctx, "rgba(186,230,253,0.12)", wDir ? sx + T - 6 : sx, sy, 6, T);
      } else if (off < 0) {
        ctx.save();
        ctx.beginPath();
        if (wDir) { ctx.moveTo(sx + 4, sy + 12); ctx.quadraticCurveTo(sx + 22, sy + 12, sx + T, sy + 16); ctx.lineTo(sx + T, sy + T); ctx.lineTo(sx + 4, sy + T); }
        else { ctx.moveTo(sx + T - 4, sy + 12); ctx.quadraticCurveTo(sx + 10, sy + 12, sx, sy + 16); ctx.lineTo(sx, sy + T); ctx.lineTo(sx + T - 4, sy + T); }
        ctx.closePath(); ctx.clip();
        ctx.fillStyle = ag; ctx.fillRect(cavX, sy + 12, cavW, 20);
        ctx.restore();
        ctx.fillStyle = stoneDark;
        ctx.beginPath();
        if (wDir) { ctx.moveTo(sx, sy + 4); ctx.lineTo(sx + T, sy + 4); ctx.lineTo(sx + T, sy + 16); ctx.quadraticCurveTo(sx + 20, sy + 12, sx + 4, sy + 12); ctx.lineTo(sx, sy + 12); }
        else { ctx.moveTo(sx + T, sy + 4); ctx.lineTo(sx, sy + 4); ctx.lineTo(sx, sy + 16); ctx.quadraticCurveTo(sx + 12, sy + 12, sx + T - 4, sy + 12); ctx.lineTo(sx + T, sy + 12); }
        ctx.closePath(); ctx.fill();
        fr(ctx, stoneMid, sx, sy + 5, T, 5);
        fr(ctx, stoneOutline, sx, sy + 11, T, 1);
        fr(ctx, lipIce, sx, sy + 2, T, 2);
        fr(ctx, lipCyan, sx, sy + 4, T, 1);
        fr(ctx, "#bae6fd", wDir ? sx + 10 : sx + 18, sy + 12, 2, 5);
        fr(ctx, "#bae6fd", wDir ? sx + 22 : sx + 8, sy + 14, 2, 4);
      } else {
        ctx.save();
        ctx.beginPath();
        if (wDir) { ctx.moveTo(sx + 4, sy); ctx.lineTo(sx + T, sy); ctx.lineTo(sx + T, sy + 18); ctx.quadraticCurveTo(sx + 22, sy + 22, sx + 4, sy + 22); }
        else { ctx.moveTo(sx + T - 4, sy); ctx.lineTo(sx, sy); ctx.lineTo(sx, sy + 18); ctx.quadraticCurveTo(sx + 10, sy + 22, sx + T - 4, sy + 22); }
        ctx.closePath(); ctx.clip();
        ctx.fillStyle = ag; ctx.fillRect(cavX, sy, cavW, 22);
        ctx.restore();
        ctx.fillStyle = stoneDark;
        ctx.beginPath();
        if (wDir) { ctx.moveTo(sx, sy + 22); ctx.quadraticCurveTo(sx + 22, sy + 22, sx + T, sy + 18); ctx.lineTo(sx + T, sy + 26); ctx.lineTo(sx, sy + 26); }
        else { ctx.moveTo(sx + T, sy + 22); ctx.quadraticCurveTo(sx + 10, sy + 22, sx, sy + 18); ctx.lineTo(sx, sy + 26); ctx.lineTo(sx + T, sy + 26); }
        ctx.closePath(); ctx.fill();
        fr(ctx, stoneOutline, sx, sy + 25, T, 1);
        fr(ctx, lipCyan, sx, sy + 21, T, 1);
        fr(ctx, lipIce, sx, sy + 22, T, 1);
      }
      return true;
    }
  }

  function drawCavePassage(ctx, sx, sy, r, c, t, s) {
    const m = s && s.landmarks && matchCave(c, r, s.landmarks.caveEntries, false);
    if (!m) return false;
    const { e, off } = m, p = osc(t, 3.0, e.x * 0.4 + e.y * 0.6);
    const gr = e.dir === "N" ? ctx.createLinearGradient(sx, sy, sx, sy + T)
             : e.dir === "S" ? ctx.createLinearGradient(sx, sy + T, sx, sy)
             : e.dir === "W" ? ctx.createLinearGradient(sx, sy, sx + T, sy)
             : ctx.createLinearGradient(sx + T, sy, sx, sy);
    gr.addColorStop(0, "rgba(7,19,36,0.58)");
    gr.addColorStop(0.55, `rgba(56,189,248,${(0.15 + 0.08 * p).toFixed(2)})`);
    gr.addColorStop(1, "rgba(56,189,248,0)");
    ctx.fillStyle = gr;
    if (e.dir === "N") {
      const gx = off === -1 ? sx + 22 : sx;
      const gw = off === 0 ? T : 10;
      ctx.fillRect(gx, sy, gw, T);
    } else {
      ctx.fillRect(sx, sy, T, T);
    }
    if (off === 0) {
      drawGlow(ctx, sx + 16, sy + 16, 20, "103,232,249", 0.20 + 0.08 * p);
      drawChevron(ctx, sx, sy, e.dir, t, "186,230,253", 0.9);
    }
    return true;
  }

  /* 4. Z7 / Z9 — GRAND PORTAIL DE GIVRE MONUMENTAL (citadelGate) */
  function drawCitadelGateWall(ctx, sx, sy, r, c, t, s) {
    const cg = s && s.landmarks && s.landmarks.citadelGate;
    if (!cg) return false;
    const isSouth = cg.y >= 20, wr = isSouth ? cg.y + 1 : cg.y - 1;
    if (r !== wr || c < cg.x0 - 1 || c > cg.x1 + 1) return false;
    const off = c - cg.x0, p = osc(t, 2.4, off * 0.5), bf = Math.floor((t || 0) * 6) & 7;

    fr(ctx, "#1e344c", sx, sy, T, T); spr(ctx, "g6.icliff_f", sx, sy, T, T); fr(ctx, "rgba(18,42,74,0.34)", sx, sy, T, T);
    if (off === -1 || off === 3) {
      const lf = off === -1;
      fr(ctx, "#152538", sx + (lf ? 2 : 0), sy, T - 2, T); fr(ctx, "#355a7e", sx + (lf ? 5 : 2), sy, T - 7, T - 2);
      fr(ctx, "#6ea0c8", sx + (lf ? 7 : 4), sy + 2, 4, T - 4); fr(ctx, "#d8f0ff", sx + (lf ? 4 : 1), sy, T - 5, 3);
      fr(ctx, "#bae6fd", sx + 9, sy, 14, 4); fr(ctx, "#f0f9ff", sx + 12, sy, 8, 2);
      sprClean(ctx, "g6.brazier_" + bf, sx + (lf ? 6 : 10), sy + 5, 16, 26);
      drawBannerCloth(ctx, sx + (lf ? 20 : 1), sy + 4, 11, 24, t, lf ? 0.2 : 1.7, "#1b457a", "#bae6fd");
    } else {
      const isMid = off === 1, ag = ctx.createLinearGradient(sx, sy, sx, sy + T);
      ag.addColorStop(0, isSouth ? "rgba(15,32,56,0.92)" : "rgba(14,165,233,0.42)");
      ag.addColorStop(0.45, `rgba(45,212,191,${(0.32 + 0.16 * p).toFixed(2)})`);
      ag.addColorStop(0.82, `rgba(129,140,248,${(0.28 + 0.14 * p).toFixed(2)})`);
      ag.addColorStop(1, "rgba(12,26,48,0.88)");
      fr(ctx, "#0b192c", sx, sy, T, T); ctx.fillStyle = ag; ctx.fillRect(sx, sy + (isMid ? 5 : 8), T, T - (isMid ? 5 : 8));
      fr(ctx, "#2e5173", sx, sy, T, isMid ? 6 : 10); fr(ctx, "#86bce3", sx, sy + (isMid ? 5 : 9), T, 2); fr(ctx, "#e0f2fe", sx, sy + 1, T, 2);
      if (off === 0) { fr(ctx, "#24415e", sx, sy, 8, T); fr(ctx, "#7ab4dc", sx + 7, sy + 9, 2, T - 9); fr(ctx, "#bae6fd", sx + 4, sy + 10, 2, 12); }
      else if (off === 2) { fr(ctx, "#24415e", sx + T - 8, sy, 8, T); fr(ctx, "#7ab4dc", sx + T - 9, sy + 9, 2, T - 9); fr(ctx, "#bae6fd", sx + T - 6, sy + 10, 2, 12); }
      else {
        fr(ctx, "#1f3a56", sx + 8, sy, 16, 12); fr(ctx, "#e0f2fe", sx + 10, sy + 1, 12, 2);
        ctx.save(); ctx.fillStyle = `rgba(165,243,252,${(0.70 + 0.30 * p).toFixed(2)})`; ctx.beginPath();
        ctx.moveTo(sx + 16, sy + 2); ctx.lineTo(sx + 21, sy + 7); ctx.lineTo(sx + 16, sy + 12); ctx.lineTo(sx + 11, sy + 7);
        ctx.closePath(); ctx.fill(); ctx.restore();
      }
      fr(ctx, "#bae6fd", sx + 12, sy + (isMid ? 7 : 11), 2, 4); fr(ctx, "#e0f2fe", sx + 22, sy + (isMid ? 7 : 11), 2, 3);
    }
    return true;
  }

  function drawCitadelGatePassage(ctx, sx, sy, r, c, t, s) {
    const cg = s && s.landmarks && s.landmarks.citadelGate;
    if (!cg || r !== cg.y || c < cg.x0 || c > cg.x1) return false;
    const off = c - cg.x0, p = osc(t, 2.6, off * 0.6);
    fr(ctx, "rgba(18,42,72,0.28)", sx, sy, T, T);
    ctx.strokeStyle = `rgba(165,243,252,${(0.28 + 0.16 * p).toFixed(2)})`; ctx.lineWidth = 1.5; ctx.strokeRect(sx + 2, sy + 3, T - 4, T - 6);
    fr(ctx, `rgba(94,234,212,${(0.10 + 0.08 * p).toFixed(2)})`, sx + 2, sy + 3, T - 4, T - 6);
    if (off === 1) { drawGlow(ctx, sx + 16, sy + 14, 28, "94,234,212", 0.24 + 0.10 * p); drawChevron(ctx, sx, sy, cg.y >= 20 ? "S" : "N", t, "224,242,254", 0.1); }
    return true;
  }

  /* 5. ATMOSPHÈRE BÂTIMENTS : FUMÉE CHEMINÉE, HALOS & AURA D'AURORE */
  function drawBuildingsAtmosphere(rc, theme) {
    const ctx = rc && rc.ctx, session = rc && rc.session;
    if (!ctx || !session) return;
    const camX = rc.camX || 0, camY = rc.camY || 0, W = rc.viewW || rc.VIEW_W || 448, H = rc.viewH || rc.VIEW_H || 352;
    const t = rc.t || 0, lm = session.landmarks || {};

    if (theme === "glacier_village" && lm.chaletBuilding) {
      const ch = lm.chaletBuilding, chx = (ch.x0 + 5.18) * T - camX, chy = (ch.y0 + 1.35) * T - camY;
      if (chx > -60 && chy > -90 && chx < W + 60 && chy < H + 60) {
        for (let i = 0; i < 6; i++) {
          const cyc = (t * 0.30 + i / 6) % 1;
          ctx.fillStyle = `rgba(232,242,252,${((1 - cyc) * 0.34).toFixed(2)})`;
          ctx.beginPath(); ctx.arc(chx + Math.sin(cyc * 4.4 + i) * 7 + cyc * 18, chy - 4 - cyc * 52, 5 + cyc * 13, 0, Math.PI * 2); ctx.fill();
        }
      }
      const dx = (ch.doorX0 + 1.5) * T - camX, dy = ch.doorY * T - camY + 6;
      if (dx > -100 && dy > -100 && dx < W + 100 && dy < H + 100) drawGlow(ctx, dx, dy, 58, "255,192,84", 0.20 + 0.07 * osc(t, 3.8, 0.5));
    }
    if (lm.caveEntries) {
      for (let i = 0; i < lm.caveEntries.length; i++) {
        const e = lm.caveEntries[i], ex = (e.x + 0.5) * T - camX, ey = (e.y + 0.5) * T - camY;
        if (ex >= -70 && ey >= -70 && ex <= W + 70 && ey <= H + 70) drawGlow(ctx, ex, ey, 46, "103,232,249", 0.14 + 0.06 * osc(t, 2.8, i * 1.4));
      }
    }
    if (lm.citadelGate && theme !== "glacier_sanctuaire") {
      const cg = lm.citadelGate, gx = ((cg.x0 + cg.x1 + 1) * 0.5) * T - camX, gy = (cg.y + 0.3) * T - camY;
      if (gx > -110 && gy > -110 && gx < W + 110 && gy < H + 110) {
        const p = osc(t, 2.2, 0.4), by = (cg.y >= 20 ? cg.y + 1.4 : cg.y - 0.4) * T - camY;
        drawGlow(ctx, gx, gy, 76 + p * 12, "45,212,191", 0.18 + 0.08 * p);
        drawGlow(ctx, gx, gy - 12, 48, "129,140,248", 0.14 + 0.06 * osc(t, 1.9, 1.7));
        drawGlow(ctx, (cg.x0 - 0.5) * T - camX, by, 34, "255,176,72", 0.18 + 0.07 * p);
        drawGlow(ctx, (cg.x1 + 1.5) * T - camX, by, 34, "255,176,72", 0.18 + 0.07 * p);
        for (let i = 0; i < 6; i++) {
          const cyc = (t * 0.42 + i * 0.167) % 1;
          ctx.fillStyle = `rgba(${i & 1 ? "165,243,252" : "196,181,253"},${((1 - cyc) * 0.85).toFixed(2)})`;
          ctx.fillRect(Math.round(gx + Math.sin(cyc * 5 + i * 2.1) * 30), Math.round(gy + 18 - cyc * 46), 2, 2);
        }
      }
    }
    if (EXT.drawAtmosphere) EXT.drawAtmosphere(rc, theme);
  }

  /* 6. Z8 — INTÉRIEUR REFUGE BORÉAL : délégué à biome_glacier_refuge.js (WE.GLACIER_REFUGE, v79s) */

  /* 7. Z9 — PIC DU GARDIEN POLAIRE : délégué à biome_glacier_pic.js (WE.GLACIER_PIC, v79y) */

  EXT.drawGroundTile = (ctx, sx, sy, r, c, tile, nb, rc, th) => { const s = rc && rc.session; return th === "glacier_chalet" ? Boolean(WE.GLACIER_REFUGE && WE.GLACIER_REFUGE.drawGroundTile(ctx, sx, sy, r, c, tile, rc, s)) : th === "glacier_caverne" ? Boolean(WE.GLACIER_CAVERNE && WE.GLACIER_CAVERNE.drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, s)) : th === "glacier_crevasses" ? Boolean(WE.GLACIER_CREVASSES && WE.GLACIER_CREVASSES.drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, s)) : th === "glacier_foret" ? Boolean(WE.GLACIER_PINEDE && WE.GLACIER_PINEDE.drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, s)) : th === "glacier_corniche" ? Boolean(WE.GLACIER_CORNICHE && WE.GLACIER_CORNICHE.drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, s)) : th === "glacier_citadelle" ? Boolean(WE.GLACIER_BASTION && WE.GLACIER_BASTION.drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, s)) : th === "glacier_sanctuaire" ? Boolean(WE.GLACIER_PIC && WE.GLACIER_PIC.drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, s)) : false; };
  EXT.drawGroundDecal = (ctx, sx, sy, r, c, tile, rc, th) => { const s = rc && rc.session; return th === "glacier_chalet" ? Boolean(WE.GLACIER_REFUGE && WE.GLACIER_REFUGE.drawGroundDecal(ctx, sx, sy, r, c, tile, rc, s)) : th === "glacier_caverne" ? Boolean(WE.GLACIER_CAVERNE && WE.GLACIER_CAVERNE.drawGroundDecal(ctx, sx, sy, r, c, tile, rc, s)) : th === "glacier_crevasses" ? Boolean(WE.GLACIER_CREVASSES && WE.GLACIER_CREVASSES.drawGroundDecal(ctx, sx, sy, r, c, tile, rc, s)) : th === "glacier_foret" ? Boolean(WE.GLACIER_PINEDE && WE.GLACIER_PINEDE.drawGroundDecal(ctx, sx, sy, r, c, tile, rc, s)) : th === "glacier_corniche" ? Boolean(WE.GLACIER_CORNICHE && WE.GLACIER_CORNICHE.drawGroundDecal(ctx, sx, sy, r, c, tile, rc, s)) : th === "glacier_citadelle" ? Boolean(WE.GLACIER_BASTION && WE.GLACIER_BASTION.drawGroundDecal(ctx, sx, sy, r, c, tile, rc, s)) : th === "glacier_sanctuaire" ? Boolean(WE.GLACIER_PIC && WE.GLACIER_PIC.drawGroundDecal(ctx, sx, sy, r, c, tile, rc, s)) : false; };
  EXT.drawSolidProp = (ctx, sx, sy, r, c, t, th, s) => th === "glacier_crevasses" ? Boolean(WE.GLACIER_CREVASSES && WE.GLACIER_CREVASSES.drawSolidProp && WE.GLACIER_CREVASSES.drawSolidProp(ctx, sx, sy, r, c, t, s)) : th === "glacier_caverne" ? Boolean(WE.GLACIER_CAVERNE && WE.GLACIER_CAVERNE.drawSolidProp && WE.GLACIER_CAVERNE.drawSolidProp(ctx, sx, sy, r, c, t, s)) : th === "glacier_foret" ? Boolean(WE.GLACIER_PINEDE && WE.GLACIER_PINEDE.drawSolidProp && WE.GLACIER_PINEDE.drawSolidProp(ctx, sx, sy, r, c, t, s)) : th === "glacier_corniche" ? Boolean(WE.GLACIER_CORNICHE && WE.GLACIER_CORNICHE.drawSolidProp && WE.GLACIER_CORNICHE.drawSolidProp(ctx, sx, sy, r, c, t, s)) : th === "glacier_citadelle" ? Boolean(WE.GLACIER_BASTION && WE.GLACIER_BASTION.drawSolidProp && WE.GLACIER_BASTION.drawSolidProp(ctx, sx, sy, r, c, t, s)) : th === "glacier_sanctuaire" ? Boolean(WE.GLACIER_PIC && WE.GLACIER_PIC.drawSolidProp && WE.GLACIER_PIC.drawSolidProp(ctx, sx, sy, r, c, t, s)) : false;
  EXT.drawWallTile = (ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) => th === "glacier_chalet" ? Boolean(WE.GLACIER_REFUGE && WE.GLACIER_REFUGE.drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s)) : th === "glacier_caverne" ? Boolean(WE.GLACIER_CAVERNE && WE.GLACIER_CAVERNE.drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s)) : th === "glacier_crevasses" ? Boolean(WE.GLACIER_CREVASSES && WE.GLACIER_CREVASSES.drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s)) : th === "glacier_foret" ? Boolean(WE.GLACIER_PINEDE && WE.GLACIER_PINEDE.drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s)) : th === "glacier_corniche" ? Boolean(WE.GLACIER_CORNICHE && WE.GLACIER_CORNICHE.drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s)) : th === "glacier_citadelle" ? Boolean(WE.GLACIER_BASTION && WE.GLACIER_BASTION.drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s)) : th === "glacier_sanctuaire" ? Boolean(WE.GLACIER_PIC && WE.GLACIER_PIC.drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s)) : false;
  EXT.drawWallCanopy = (ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) => th === "glacier_caverne" ? Boolean(WE.GLACIER_CAVERNE && WE.GLACIER_CAVERNE.drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s)) : th === "glacier_crevasses" ? Boolean(WE.GLACIER_CREVASSES && WE.GLACIER_CREVASSES.drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s)) : th === "glacier_foret" ? Boolean(WE.GLACIER_PINEDE && WE.GLACIER_PINEDE.drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s)) : th === "glacier_corniche" ? Boolean(WE.GLACIER_CORNICHE && WE.GLACIER_CORNICHE.drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s)) : th === "glacier_citadelle" ? Boolean(WE.GLACIER_BASTION && WE.GLACIER_BASTION.drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s)) : th === "glacier_sanctuaire" ? Boolean(WE.GLACIER_PIC && WE.GLACIER_PIC.drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s)) : false;
  EXT.drawReliefTile = (ctx, sx, sy, r, c, tile, rc, th, extra) => { const s = rc && rc.session; return th === "glacier_chalet" ? Boolean(WE.GLACIER_REFUGE && WE.GLACIER_REFUGE.drawReliefTile(ctx, sx, sy, r, c, tile, rc, s)) : th === "glacier_caverne" ? Boolean(WE.GLACIER_CAVERNE && WE.GLACIER_CAVERNE.drawReliefTile(ctx, sx, sy, r, c, tile, rc, s, extra)) : th === "glacier_sanctuaire" ? Boolean(WE.GLACIER_PIC && WE.GLACIER_PIC.drawReliefTile(ctx, sx, sy, r, c, tile, rc, s, extra)) : false; };
  EXT.drawPoiEntity = (ctx, poi, sx, sy, t, th, s) => th === "glacier_caverne" ? Boolean(WE.GLACIER_CAVERNE && WE.GLACIER_CAVERNE.drawPoiEntity && WE.GLACIER_CAVERNE.drawPoiEntity(ctx, poi, sx, sy, t, s)) : false;
  EXT.drawAtmosphere = (rc, th) => { if (th === "glacier_chalet") { if (WE.GLACIER_REFUGE && WE.GLACIER_REFUGE.drawAtmosphere) WE.GLACIER_REFUGE.drawAtmosphere(rc); } else if (th === "glacier_caverne") { if (WE.GLACIER_CAVERNE && WE.GLACIER_CAVERNE.drawAtmosphere) WE.GLACIER_CAVERNE.drawAtmosphere(rc); } else if (th === "glacier_crevasses") { if (WE.GLACIER_CREVASSES && WE.GLACIER_CREVASSES.drawAtmosphere) WE.GLACIER_CREVASSES.drawAtmosphere(rc); } else if (th === "glacier_foret") { if (WE.GLACIER_PINEDE && WE.GLACIER_PINEDE.drawAtmosphere) WE.GLACIER_PINEDE.drawAtmosphere(rc); } else if (th === "glacier_corniche") { if (WE.GLACIER_CORNICHE && WE.GLACIER_CORNICHE.drawAtmosphere) WE.GLACIER_CORNICHE.drawAtmosphere(rc); } else if (th === "glacier_citadelle") { if (WE.GLACIER_BASTION && WE.GLACIER_BASTION.drawAtmosphere) WE.GLACIER_BASTION.drawAtmosphere(rc); } else if (th === "glacier_sanctuaire") { if (WE.GLACIER_PIC && WE.GLACIER_PIC.drawAtmosphere) WE.GLACIER_PIC.drawAtmosphere(rc); } };


  /* 8. EXPORTS COMPLETS (C1 + C2 + Refuge v79s + Caverne v79t + Crevasses v79u + Pinède v79v + Corniche v79w + Bastion v79x + Pic v79y) */
  WE._glacierBldgHelpers = {
    VERSION: "V8.0-v80s", EXT, inRect, drawChevron, drawBannerCloth,
    drawChaletWall, drawChaletDoorRelief, getChaletCanvas,
    drawCaveArchWall, drawCavePassage, drawCitadelGateWall, drawCitadelGatePassage
  };
  WE.GLACIER_BUILDINGS = {
    VERSION: "V8.0-v81l",
    drawGroundTile: (ctx, sx, sy, r, c, tile, nb, rc, th) => Boolean(EXT.drawGroundTile && EXT.drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, th)),
    drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th) {
      if (EXT.drawGroundDecal) EXT.drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th);
      return false;
    },
    drawSolidProp: (ctx, sx, sy, r, c, t, th, s) => Boolean(EXT.drawSolidProp && EXT.drawSolidProp(ctx, sx, sy, r, c, t, th, s)),
    drawWallTile: (ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) =>
      Boolean((EXT.drawWallTile && EXT.drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s)) ||
        drawChaletWall(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) ||
        drawCaveArchWall(ctx, sx, sy, r, c, t, th, s) || drawCitadelGateWall(ctx, sx, sy, r, c, t, s)),
    drawWallCanopy: (ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) => Boolean(EXT.drawWallCanopy && EXT.drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s)),
    drawPoiEntity: (ctx, poi, sx, sy, t, th, s) => Boolean(EXT.drawPoiEntity && EXT.drawPoiEntity(ctx, poi, sx, sy, t, th, s)),
    drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, extra) {
      const s = rc && rc.session, t = (rc && rc.t) || 0;
      if (EXT.drawReliefTile && EXT.drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, extra)) return true;
      if (tile === T_PASSAGE) return (th === "glacier_village" && drawChaletDoorRelief(ctx, sx, sy, r, c, t, s)) || drawCavePassage(ctx, sx, sy, r, c, t, s) || drawCitadelGatePassage(ctx, sx, sy, r, c, t, s);
      return false;
    },
    drawAtmosphere: drawBuildingsAtmosphere
  };
})();
