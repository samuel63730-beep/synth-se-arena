/* BIOME 6 — L'ARCHIPEL GLACÉ : BÂTIMENTS, GROTTES, INTÉRIEUR & SANCTUAIRE BOSS (v76g — C2)
   Z1 Grand Chalet, arches de caverne (Z1/Z3/Z4/Z6), Grand Portail (Z7/Z9),
   Z8 Refuge Boréal intérieur (cheminée animée, meubles, 2 PNJ), Z9 Sanctuaire Boss snow_hare. */
(() => {
  "use strict";
  const WE = (window._WE = window._WE || {});
  const GH = WE._glacierRenderHelpers;
  if (!GH) return;

  const T = WE.TILE_PX || 32, T_PASSAGE = WE.T_PASSAGE !== undefined ? WE.T_PASSAGE : 9;
  const T_WALL = WE.T_WALL !== undefined ? WE.T_WALL : 2, T_ALTAR = WE.T_ALTAR !== undefined ? WE.T_ALTAR : 7;
  const { spr, sprClean, ready, drawGlow, drawShadow, osc } = GH;
  const inRect = (c, r, b) => Boolean(b && c >= b.x0 && c <= b.x1 && r >= b.y0 && r <= b.y1);
  const fr = (ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };

  // Points d'extension internes C2 (v76g : intérieur Z8 + sanctuaire Boss Z9)
  const EXT = { drawGroundTile: null, drawGroundDecal: null, drawWallTile: null, drawWallCanopy: null, drawReliefTile: null, drawAtmosphere: null };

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

  function drawGlacierNpc(ctx, sx, sy, npc, t) {
    if (!npc) return;
    const bob = Math.sin((t || 0) * 2.9 + npc.x * 1.7 + npc.y * 0.9) > 0.35 ? -1 : 0;
    const breath = Math.sin((t || 0) * 2.2 + npc.x * 1.3), x = Math.round(sx + 6), y = Math.round(sy - 4 + bob);
    drawShadow(ctx, sx + 16, sy + 27, 9, 3.8, 0.36);
    const boot = c => { fr(ctx, c, x + 3, y + 25, 5, 5); fr(ctx, c, x + 12, y + 25, 5, 5); };
    const eyes = c => { fr(ctx, c, x + 6, y + 7, 2, 2); fr(ctx, c, x + 12, y + 7, 2, 2); };

    if (npc.role === "guide") {
      // Éclaireuse Astrid (Z1) : cape rouge boréale + fourrure + bâton-lanterne cyan
      boot("#1e1b26"); fr(ctx, "#7f1d2f", x + 2, y + 12, 16, 14); fr(ctx, "#b91c3c", x + 4, y + 13, 12, 11);
      fr(ctx, "#e2e8f0", x + 2, y + 11, 16, 3); fr(ctx, "#f1f5f9", x + 8, y + 14, 4, 11); fr(ctx, "#5c3422", x + 2, y + 19, 16, 2);
      fr(ctx, "#f5d0b5", x + 5, y + 4, 10, 8); eyes("#1e293b");
      fr(ctx, "#9f1239", x + 3, y, 14, 5); fr(ctx, "#f1f5f9", x + 3, y + 3, 14, 2);
      fr(ctx, "#6b3e26", x + 18, y + 6, 2, 24); fr(ctx, "#334155", x + 16, y + 3, 6, 5); fr(ctx, "#7dd3fc", x + 17, y + 4, 4, 3);
      if (breath > 0.25) fr(ctx, `rgba(224,242,254,${((breath - 0.25) * 0.6).toFixed(2)})`, x + 10, y + 9, 3, 2);
    } else if (npc.role === "fisher") {
      // Vieux Pêcheur Bjorn (Z1) : ciré marin, barbe blanche, bonnet laine, canne à pêche
      boot("#17202e"); fr(ctx, "#1e3a5f", x + 2, y + 12, 16, 14); fr(ctx, "#2c5282", x + 4, y + 13, 12, 11);
      fr(ctx, "#d4d8de", x + 2, y + 11, 16, 3); fr(ctx, "#8b5a2b", x + 2, y + 20, 16, 2);
      fr(ctx, "#efc3a4", x + 4, y + 4, 12, 8); eyes("#0f172a"); fr(ctx, "#f1f5f9", x + 4, y + 9, 12, 5);
      fr(ctx, "#b45309", x + 3, y, 14, 4); fr(ctx, "#d97706", x + 3, y + 3, 14, 2);
      ctx.save(); ctx.strokeStyle = "#7c4a26"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 17, y + 18); ctx.lineTo(x + 25, y + 1); ctx.stroke();
      ctx.strokeStyle = "rgba(226,242,255,0.75)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + 25, y + 1); ctx.lineTo(x + 25, y + 15 + Math.sin((t || 0) * 2.4) * 1.5); ctx.stroke(); ctx.restore();
    } else if (npc.role === "keeper") {
      // Gardienne Freya (Z8) : robe laine bordeaux/dorée, tablier crème, châle fourrure, tresse, tasse fumante
      const sway = Math.sin((t || 0) * 2.1) > 0.2 ? 1 : 0;
      boot("#291c18"); fr(ctx, "#6e1f2d", x + 2, y + 12, 16, 14); fr(ctx, "#932c3d", x + 4, y + 13, 12, 12);
      fr(ctx, "#f5ebe0", x + 5, y + 15, 10, 10); fr(ctx, "#d8cab8", x + 6, y + 16, 8, 1); fr(ctx, "#eab308", x + 9, y + 13, 2, 2);
      fr(ctx, "#e8edf2", x + 2, y + 11, 16, 3); fr(ctx, "#5c3422", x + 2, y + 19, 16, 2);
      fr(ctx, "#f5d0b5", x + 5, y + 4, 10, 8); eyes("#1e293b"); fr(ctx, "#f29a92", x + 5, y + 9, 2, 1); fr(ctx, "#f29a92", x + 13, y + 9, 2, 1);
      fr(ctx, "#783f1d", x + 3, y, 14, 5); fr(ctx, "#9a562c", x + 5, y + 1, 10, 2); fr(ctx, "#38bdf8", x + 3, y + 4, 3, 2);
      fr(ctx, "#693416", x + 14, y + 6, 3, 8); fr(ctx, "#9a562c", x + 15, y + 7, 1, 6);
      fr(ctx, "#4a2c1c", x - 2, y + 15 + sway, 5, 5); fr(ctx, "#7a4e32", x - 1, y + 16 + sway, 3, 3); fr(ctx, "#fef3c7", x - 1, y + 16 + sway, 3, 1);
      const st = ((t || 0) * 1.4) % 1;
      fr(ctx, `rgba(255,250,240,${((1 - st) * 0.65).toFixed(2)})`, Math.round(x - 1 + Math.sin(st * 5) * 1.5), Math.round(y + 13 - st * 6), 2, 2);
    } else if (npc.role === "scholar") {
      // Cartographe Torvald (Z8) : manteau bleu nuit érudit, lunettes, barbe soignée, rouleau de carte (dir="right")
      const rgt = npc.dir === "right";
      boot("#151c28"); fr(ctx, "#162d4c", x + 2, y + 12, 16, 14); fr(ctx, "#234674", x + 4, y + 13, 12, 12);
      fr(ctx, "#cbd5e1", x + 2, y + 11, 16, 3); fr(ctx, "#7c4a26", x + 3, y + 18, 14, 2); fr(ctx, "#eab308", x + 9, y + 15, 2, 2);
      fr(ctx, "#eab308", x + 9, y + 18, 2, 2); fr(ctx, "#eab308", x + 9, y + 22, 2, 2);
      fr(ctx, "#f1c29b", x + 5, y + 4, 10, 8);
      const ex = rgt ? 1 : 0;
      fr(ctx, "#1e293b", x + 6 + ex, y + 7, 2, 2); fr(ctx, "#1e293b", x + 11 + ex, y + 7, 2, 2);
      fr(ctx, "#7dd3fc", x + 5 + ex, y + 6, 4, 1); fr(ctx, "#7dd3fc", x + 10 + ex, y + 6, 4, 1);
      fr(ctx, "#64748b", x + 5, y + 10, 10, 3); fr(ctx, "#94a3b8", x + 6, y + 10, 8, 2);
      fr(ctx, "#1e3a5f", x + 3, y, 14, 5); fr(ctx, "#3b82f6", x + 3, y + 3, 14, 2); fr(ctx, "#fbbf24", x + 13, y + 1, 2, 2);
      const mx = rgt ? x + 16 : x - 2;
      fr(ctx, "#e5d5b0", mx, y + 14, 5, 8); fr(ctx, "#bfa775", mx + 1, y + 15, 3, 6); fr(ctx, "#0ea5e9", mx, y + 17, 5, 2);
      if (osc(t, 2.2, 0.8) > 0.72) fr(ctx, "rgba(224,242,254,0.85)", x + 6 + ex, y + 6, 1, 2);
    } else {
      boot("#1e293b"); fr(ctx, "#334155", x + 2, y + 12, 16, 14); fr(ctx, "#475569", x + 4, y + 13, 12, 10);
      fr(ctx, "#f1c29b", x + 5, y + 4, 10, 8); eyes("#0f172a"); fr(ctx, "#64748b", x + 3, y + 1, 14, 4);
    }
  }

  /* 2. Z1 — GRAND CHALET / REFUGE BORÉAL (224×256 = 7×8 tuiles, 100 % vraies tuiles) */
  let _chaletStaticCanvas = null;
  function buildChaletStaticCanvas() {
    if (typeof document === "undefined" || !(ready && ready("g6.vh_red_lg"))) return null;
    const cvs = document.createElement("canvas"); cvs.width = 224; cvs.height = 256;
    const g = cvs.getContext("2d"); if (!g) return null;
    g.imageSmoothingEnabled = false; g.clearRect(0, 0, 224, 256);

    // Ombre douce sous le chalet
    g.fillStyle = "rgba(18,32,52,0.40)";
    g.beginPath(); g.ellipse(112, 248, 104, 8, 0, 0, Math.PI * 2); g.fill();
    // Cheminée pierre enneigée derrière le versant droit du toit
    spr(g, "g6.chimney_a", 152, 26, 28, 54);
    // Corps du Grand Chalet hivernal (échelle uniforme 1.75×)
    if (!spr(g, "g6.vh_red_lg", 0, 26, 224, 224)) return null;
    // Porte centrale voûtée en pierre + fenêtres hivernales
    spr(g, "g6.door_arch_c", 89, 200, 46, 46);
    spr(g, "g6.win_round", 99, 122, 26, 26);
    spr(g, "g6.win_blue", 16, 176, 26, 26);
    spr(g, "g6.win_blue", 182, 176, 26, 26);
    spr(g, "g6.win_blue", 64, 212, 22, 22);
    spr(g, "g6.win_blue", 138, 212, 22, 22);
    // Léger glacis ambré chaud sur les carreaux
    g.fillStyle = "rgba(255,196,82,0.34)";
    g.fillRect(103, 126, 18, 18);
    g.fillRect(20, 180, 18, 18);
    g.fillRect(186, 180, 18, 18);
    g.fillRect(67, 215, 16, 16);
    g.fillRect(141, 215, 16, 16);

    return (_chaletStaticCanvas = cvs);
  }
  const getChaletCanvas = () => _chaletStaticCanvas || buildChaletStaticCanvas();

  const CHALET_LIGHTS = [
    { x: 112, y: 135, r: 16, rgb: "255,192,72" },
    { x: 29, y: 189, r: 18, rgb: "255,186,68" },
    { x: 195, y: 189, r: 18, rgb: "255,186,68" },
    { x: 75, y: 223, r: 14, rgb: "255,178,64" },
    { x: 149, y: 223, r: 14, rgb: "255,178,64" },
    { x: 112, y: 224, r: 18, rgb: "255,204,96" }
  ];

  function drawChaletWall(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) {
    const ch = th === "glacier_village" && s && s.landmarks && s.landmarks.chaletBuilding;
    if (!ch || c < ch.x0 || c > ch.x1 || r < ch.y0 - 1 || r > ch.y1) return false;
    const lx = c - ch.x0, ly = r - (ch.y0 - 1);
    if (ly <= 2) {
      fr(ctx, "#324961", sx, sy, T, T); spr(ctx, ly === 0 ? "g6.scliff_t" : "g6.scliff_m", sx, sy, T, T);
      if (ly === 0) fr(ctx, "rgba(235,248,255,0.22)", sx, sy, T, 2);
    } else { fr(ctx, "#c6def0", sx, sy, T, T); spr(ctx, "g6.snow_0", sx, sy, T, T); }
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
          if ((r === e.y - 2 || r === e.y - 1) && c >= e.x - 2 && c <= e.x + 2) {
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

  function drawCaveArchWall(ctx, sx, sy, r, c, t, th, s) {
    const m = s && s.landmarks && matchCave(c, r, s.landmarks.caveEntries, true);
    if (!m) return false;
    const { e, off } = m, isCave = th === "glacier_caverne", fc = Math.floor((t || 0) * 4) & 3;
    if (e.dir === "N" && m.tall) {
      const profWall = GH.ZONE_PROFILES && GH.ZONE_PROFILES[th] ? GH.ZONE_PROFILES[th].wall : "scliff";
      const isIceWall = profWall === "icliff" || profWall === "rampart";
      if (GH.drawGlacierCliffBase) GH.drawGlacierCliffBase(ctx, sx, sy, r, c, s, { isIce: isIceWall, hC: 3, th });
      else fr(ctx, "#2d4a66", sx, sy, T, T);

      const p = osc(t, 2.4, off * 0.4), glowA = (0.24 + 0.08 * p).toFixed(2);
      const stone0 = isIceWall ? "#1d354d" : "#24374a", stone1 = isIceWall ? "#2f5373" : "#3b5269", stone2 = isIceWall ? "#4f7da6" : "#5d7894";
      const snow0 = "#f3f9ff", snow1 = "#d8eaf6", trim = "#93c5fd";

      if (m.row === 0) {
        if (off === -2 || off === 2) {
          const lf = off < 0;
          fr(ctx, stone0, lf ? sx + 22 : sx, sy + 14, 10, 18);
          fr(ctx, stone1, lf ? sx + 24 : sx, sy + 16, 8, 16);
          fr(ctx, snow1, lf ? sx + 22 : sx, sy + 12, 10, 4);
          fr(ctx, snow0, lf ? sx + 23 : sx, sy + 11, 9, 2);
        } else if (off === 0) {
          // Clé de voûte centrale et arc supérieur
          fr(ctx, stone0, sx, sy + 4, T, 28);
          fr(ctx, stone1, sx, sy + 6, T, 26);
          fr(ctx, stone2, sx + 2, sy + 7, T - 4, 8);
          // Clé de voûte sculptée
          fr(ctx, stone0, sx + 10, sy + 2, 12, 14);
          fr(ctx, stone2, sx + 11, sy + 3, 10, 11);
          fr(ctx, trim, sx + 13, sy + 7, 6, 4);
          fr(ctx, "#e0f2fe", sx + 15, sy + 8, 2, 2);
          // Bourrelet de neige sur l'arc
          fr(ctx, snow1, sx, sy + 2, T, 4);
          fr(ctx, snow0, sx, sy + 1, T, 2);
          fr(ctx, snow0, sx + 9, sy, 14, 3);
          // Début de la cavité sombre en bas de la ligne haute
          ctx.fillStyle = "#061120";
          ctx.beginPath(); ctx.moveTo(sx, sy + 32); ctx.lineTo(sx, sy + 19); ctx.quadraticCurveTo(sx + 16, sy + 11, sx + 32, sy + 19); ctx.lineTo(sx + 32, sy + 32); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = trim; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(sx, sy + 19); ctx.quadraticCurveTo(sx + 16, sy + 11, sx + 32, sy + 19); ctx.stroke();
          // Stalactites suspendues sous l'intrados
          fr(ctx, "#bae6fd", sx + 5, sy + 17, 2, 6); fr(ctx, "#e0f2fe", sx + 5, sy + 17, 1, 4);
          fr(ctx, "#bae6fd", sx + 15, sy + 15, 2, 8); fr(ctx, "#e0f2fe", sx + 15, sy + 15, 1, 5);
          fr(ctx, "#bae6fd", sx + 25, sy + 17, 2, 6); fr(ctx, "#e0f2fe", sx + 25, sy + 17, 1, 4);
        } else {
          const lf = off < 0;
          ctx.fillStyle = stone0;
          ctx.beginPath();
          if (lf) { ctx.moveTo(sx + 2, sy + 32); ctx.lineTo(sx + 14, sy + 10); ctx.lineTo(sx + 32, sy + 4); ctx.lineTo(sx + 32, sy + 32); }
          else { ctx.moveTo(sx + 30, sy + 32); ctx.lineTo(sx + 18, sy + 10); ctx.lineTo(sx, sy + 4); ctx.lineTo(sx, sy + 32); }
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = stone1;
          ctx.beginPath();
          if (lf) { ctx.moveTo(sx + 4, sy + 32); ctx.lineTo(sx + 15, sy + 12); ctx.lineTo(sx + 32, sy + 6); ctx.lineTo(sx + 32, sy + 32); }
          else { ctx.moveTo(sx + 28, sy + 32); ctx.lineTo(sx + 17, sy + 12); ctx.lineTo(sx, sy + 6); ctx.lineTo(sx, sy + 32); }
          ctx.closePath(); ctx.fill();
          ctx.strokeStyle = snow0; ctx.lineWidth = 3;
          ctx.beginPath();
          if (lf) { ctx.moveTo(sx + 3, sy + 20); ctx.lineTo(sx + 14, sy + 10); ctx.lineTo(sx + 32, sy + 3); }
          else { ctx.moveTo(sx + 29, sy + 20); ctx.lineTo(sx + 18, sy + 10); ctx.lineTo(sx, sy + 3); }
          ctx.stroke();
          // Retombée de la cavité sombre côté intérieur
          ctx.fillStyle = "#061120";
          ctx.beginPath();
          if (lf) { ctx.moveTo(sx + 16, sy + 32); ctx.quadraticCurveTo(sx + 18, sy + 22, sx + 32, sy + 19); ctx.lineTo(sx + 32, sy + 32); }
          else { ctx.moveTo(sx + 16, sy + 32); ctx.quadraticCurveTo(sx + 14, sy + 22, sx, sy + 19); ctx.lineTo(sx, sy + 32); }
          ctx.closePath(); ctx.fill();
          ctx.strokeStyle = trim; ctx.lineWidth = 1.5;
          ctx.beginPath();
          if (lf) { ctx.moveTo(sx + 16, sy + 32); ctx.quadraticCurveTo(sx + 18, sy + 22, sx + 32, sy + 19); }
          else { ctx.moveTo(sx + 16, sy + 32); ctx.quadraticCurveTo(sx + 14, sy + 22, sx, sy + 19); }
          ctx.stroke();
          fr(ctx, "#bae6fd", lf ? sx + 22 : sx + 8, sy + 22, 2, 6);
        }
      } else {
        // Ligne basse (m.row === 1) : ouverture 64px parfaitement centrée sur e.x
        if (off === -2 || off === 2) {
          const lf = off < 0;
          fr(ctx, stone0, lf ? sx + 14 : sx + 2, sy + 4, 16, 28);
          fr(ctx, stone1, lf ? sx + 16 : sx + 2, sy + 6, 12, 24);
          fr(ctx, stone2, lf ? sx + 16 : sx + 2, sy + 6, 12, 3);
          fr(ctx, snow0, lf ? sx + 14 : sx + 2, sy + 3, 15, 2);
          const lx = lf ? sx + 11 : sx + 7;
          sprClean(ctx, "g6.lamp_0", lx, sy + 4, 14, 26);
          drawGlow(ctx, lx + 7, sy + 10, 18, "255,204,112", 0.24 + 0.06 * p);
        } else if (off === 0) {
          const ag = ctx.createLinearGradient(sx, sy, sx, sy + T);
          ag.addColorStop(0, "#050e1c");
          ag.addColorStop(0.55, "#0c2442");
          ag.addColorStop(1, `rgba(56,189,248,${glowA})`);
          fr(ctx, "#050e1c", sx, sy, T, T);
          ctx.fillStyle = ag; ctx.fillRect(sx, sy, T, T);
          fr(ctx, "rgba(186,230,253,0.16)", sx + 4, sy + 24, T - 8, 8);
        } else {
          const lf = off < 0;
          const ag = ctx.createLinearGradient(sx, sy, sx, sy + T);
          ag.addColorStop(0, "#050e1c");
          ag.addColorStop(0.55, "#0c2442");
          ag.addColorStop(1, `rgba(56,189,248,${glowA})`);
          fr(ctx, "#050e1c", lf ? sx + 16 : sx, sy, 16, T);
          ctx.fillStyle = ag; ctx.fillRect(lf ? sx + 16 : sx, sy, 16, T);
          // Piédroit rocheux symétrique
          fr(ctx, stone0, lf ? sx + 2 : sx + 16, sy, 14, T);
          fr(ctx, stone1, lf ? sx + 4 : sx + 16, sy, 10, T);
          fr(ctx, stone2, lf ? sx + 12 : sx + 18, sy, 2, T);
          fr(ctx, trim, lf ? sx + 14 : sx + 16, sy, 2, T);
          sprClean(ctx, "g6.cry_tall_" + fc, lf ? sx + 1 : sx + 16, sy + 2, 15, 29);
        }
      }
      return true;
    }

    fr(ctx, isCave ? "#16283e" : "#2d4a66", sx, sy, T, T);
    spr(ctx, isCave ? "g6.cwall_f" : "g6.icliff_f", sx, sy, T, T);
    fr(ctx, isCave ? "rgba(18,52,96,0.34)" : "rgba(52,118,186,0.22)", sx, sy, T, T);

    if (e.dir === "N") {
      if (off === 0) {
        sprClean(ctx, "g6.carch_open", sx - 6, sy, T + 12, T);
        fr(ctx, "#071324", sx + 1, sy + 7, T - 2, T - 7); fr(ctx, "#0d2544", sx + 4, sy + 11, T - 8, T - 11);
        fr(ctx, "#7dd3fc", sx + 2, sy + 5, T - 4, 2); fr(ctx, "#e0f2fe", sx + 8, sy + 4, T - 16, 2);
        sprClean(ctx, "g6.cstala_a", sx + 2, sy + 1, 14, 18); sprClean(ctx, "g6.cstala_b", sx + 16, sy + 1, 14, 16);
      } else {
        const lf = off < 0;
        fr(ctx, "#0b1e36", lf ? sx + 18 : sx, sy + 9, 14, T - 9); fr(ctx, "#3f698f", sx + 12, sy + 2, 8, T - 2);
        fr(ctx, "#93c5fd", lf ? sx + 15 : sx + 12, sy + 3, 2, T - 4);
        sprClean(ctx, "g6.cry_tall_" + fc, lf ? sx + 1 : sx + 14, sy + 1, 17, 31);
        sprClean(ctx, "g6.lamp_0", lf ? sx + 12 : sx + 6, sy + 6, 14, 26);
      }
    } else if (e.dir === "S") {
      if (off === 0) {
        fr(ctx, "#071324", sx, sy, T, 22); fr(ctx, "#0e2948", sx + 4, sy, T - 8, 17);
        fr(ctx, "#3d6a92", sx, sy + 21, T, 6); fr(ctx, "#bae6fd", sx + 4, sy + 20, T - 8, 2);
      } else {
        const lf = off < 0;
        fr(ctx, "#08172b", lf ? sx + 16 : sx, sy, 16, 19); fr(ctx, "#355a7d", sx + 10, sy, 12, 24);
        sprClean(ctx, "g6.cry_wide_" + fc, lf ? sx + 1 : sx + 11, sy - 4, 20, 28);
      }
    } else {
      const wDir = e.dir === "W";
      if (off === 0) {
        fr(ctx, "#071324", wDir ? sx : sx + 5, sy, T - 5, T); fr(ctx, "#0d2544", wDir ? sx : sx + 10, sy + 4, T - 10, T - 8);
        fr(ctx, "#3b658c", wDir ? sx + 22 : sx + 2, sy, 7, T); fr(ctx, "#93c5fd", wDir ? sx + 22 : sx + 7, sy, 2, T);
        sprClean(ctx, "g6.cstala_a", wDir ? sx + 8 : sx + 10, sy - 2, 14, 18);
      } else {
        const top = off < 0;
        fr(ctx, "#09192e", wDir ? sx : sx + 6, top ? sy + 12 : sy, T - 6, 20);
        fr(ctx, "#3b658c", wDir ? sx + 20 : sx + 2, top ? sy + 4 : sy, 9, top ? 28 : 24);
        fr(ctx, "#dbeafe", wDir ? sx + 19 : sx + 2, top ? sy + 6 : sy + 20, 10, 2);
        sprClean(ctx, "g6.cry_tall_" + fc, wDir ? sx + 2 : sx + 14, top ? sy + 2 : sy, 16, 28);
        if (top) sprClean(ctx, "g6.cstala_b", wDir ? sx + 14 : sx + 4, sy + 10, 13, 20);
      }
    }
    return true;
  }

  function drawCavePassage(ctx, sx, sy, r, c, t, s) {
    const m = s && s.landmarks && matchCave(c, r, s.landmarks.caveEntries, false);
    if (!m) return false;
    const { e, off } = m, p = osc(t, 3.0, e.x * 0.4 + e.y * 0.6);
    const gr = e.dir === "N" ? ctx.createLinearGradient(sx, sy, sx, sy + T)
             : e.dir === "S" ? ctx.createLinearGradient(sx, sy + T, sx, sy)
             : e.dir === "W" ? ctx.createLinearGradient(sx, sy, sx + T, sy)
             : ctx.createLinearGradient(sx + T, sy, sx, sy);
    gr.addColorStop(0, "rgba(7,19,36,0.62)");
    gr.addColorStop(0.55, `rgba(56,189,248,${(0.16 + 0.08 * p).toFixed(2)})`);
    gr.addColorStop(1, "rgba(56,189,248,0)");
    ctx.fillStyle = gr; ctx.fillRect(sx, sy, T, T);
    if (off !== 0) {
      const lx = e.dir === "W" ? sx + 4 : e.dir === "E" ? sx + 16 : off < 0 ? sx + 2 : sx + 18;
      const ly = e.dir === "N" ? sy + 2 : e.dir === "S" ? sy + 14 : off < 0 ? sy + 1 : sy + 15;
      drawGlow(ctx, lx + 6, ly + 6, 12, "125,211,252", 0.22 + 0.08 * p);
      fr(ctx, "#334155", lx + 3, ly + 2, 6, 8); fr(ctx, "#bae6fd", lx + 4, ly + 3, 4, 5);
    } else {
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
      const ch = lm.chaletBuilding, chx = (ch.x0 + 5.18) * T - camX, chy = (ch.y0 - 0.15) * T - camY;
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
  EXT.drawWallTile = (ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) => th === "glacier_chalet" ? Boolean(WE.GLACIER_REFUGE && WE.GLACIER_REFUGE.drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s)) : th === "glacier_caverne" ? Boolean(WE.GLACIER_CAVERNE && WE.GLACIER_CAVERNE.drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s)) : th === "glacier_crevasses" ? Boolean(WE.GLACIER_CREVASSES && WE.GLACIER_CREVASSES.drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s)) : th === "glacier_foret" ? Boolean(WE.GLACIER_PINEDE && WE.GLACIER_PINEDE.drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s)) : th === "glacier_corniche" ? Boolean(WE.GLACIER_CORNICHE && WE.GLACIER_CORNICHE.drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s)) : th === "glacier_citadelle" ? Boolean(WE.GLACIER_BASTION && WE.GLACIER_BASTION.drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s)) : th === "glacier_sanctuaire" ? Boolean(WE.GLACIER_PIC && WE.GLACIER_PIC.drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s)) : false;
  EXT.drawWallCanopy = (ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) => th === "glacier_caverne" ? Boolean(WE.GLACIER_CAVERNE && WE.GLACIER_CAVERNE.drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s)) : th === "glacier_crevasses" ? Boolean(WE.GLACIER_CREVASSES && WE.GLACIER_CREVASSES.drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s)) : th === "glacier_foret" ? Boolean(WE.GLACIER_PINEDE && WE.GLACIER_PINEDE.drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s)) : th === "glacier_corniche" ? Boolean(WE.GLACIER_CORNICHE && WE.GLACIER_CORNICHE.drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s)) : th === "glacier_citadelle" ? Boolean(WE.GLACIER_BASTION && WE.GLACIER_BASTION.drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s)) : th === "glacier_sanctuaire" ? Boolean(WE.GLACIER_PIC && WE.GLACIER_PIC.drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s)) : false;
  EXT.drawReliefTile = (ctx, sx, sy, r, c, tile, rc, th, extra) => { const s = rc && rc.session; return th === "glacier_chalet" ? Boolean(WE.GLACIER_REFUGE && WE.GLACIER_REFUGE.drawReliefTile(ctx, sx, sy, r, c, tile, rc, s)) : th === "glacier_caverne" ? Boolean(WE.GLACIER_CAVERNE && WE.GLACIER_CAVERNE.drawReliefTile(ctx, sx, sy, r, c, tile, rc, s, extra)) : th === "glacier_sanctuaire" ? Boolean(WE.GLACIER_PIC && WE.GLACIER_PIC.drawReliefTile(ctx, sx, sy, r, c, tile, rc, s, extra)) : false; };
  EXT.drawAtmosphere = (rc, th) => { if (th === "glacier_chalet") { if (WE.GLACIER_REFUGE && WE.GLACIER_REFUGE.drawAtmosphere) WE.GLACIER_REFUGE.drawAtmosphere(rc); } else if (th === "glacier_caverne") { if (WE.GLACIER_CAVERNE && WE.GLACIER_CAVERNE.drawAtmosphere) WE.GLACIER_CAVERNE.drawAtmosphere(rc); } else if (th === "glacier_crevasses") { if (WE.GLACIER_CREVASSES && WE.GLACIER_CREVASSES.drawAtmosphere) WE.GLACIER_CREVASSES.drawAtmosphere(rc); } else if (th === "glacier_foret") { if (WE.GLACIER_PINEDE && WE.GLACIER_PINEDE.drawAtmosphere) WE.GLACIER_PINEDE.drawAtmosphere(rc); } else if (th === "glacier_corniche") { if (WE.GLACIER_CORNICHE && WE.GLACIER_CORNICHE.drawAtmosphere) WE.GLACIER_CORNICHE.drawAtmosphere(rc); } else if (th === "glacier_citadelle") { if (WE.GLACIER_BASTION && WE.GLACIER_BASTION.drawAtmosphere) WE.GLACIER_BASTION.drawAtmosphere(rc); } else if (th === "glacier_sanctuaire") { if (WE.GLACIER_PIC && WE.GLACIER_PIC.drawAtmosphere) WE.GLACIER_PIC.drawAtmosphere(rc); } };


  /* 8. EXPORTS COMPLETS (C1 + C2 + Refuge v79s + Caverne v79t + Crevasses v79u + Pinède v79v + Corniche v79w + Bastion v79x + Pic v79y) */
  WE._glacierBldgHelpers = {
    VERSION: "V8.0-v80p", EXT, inRect, drawChevron, drawBannerCloth, drawGlacierNpc,
    drawChaletWall, drawChaletDoorRelief, getChaletCanvas,
    drawCaveArchWall, drawCavePassage, drawCitadelGateWall, drawCitadelGatePassage
  };
  WE.GLACIER_BUILDINGS = {
    VERSION: "V8.0-v80p",
    drawGroundTile: (ctx, sx, sy, r, c, tile, nb, rc, th) => Boolean(EXT.drawGroundTile && EXT.drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, th)),
    drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th) {
      const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
      if (EXT.drawGroundDecal) EXT.drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th);
      if (th !== "glacier_chalet" && lm && lm.npcSpots) for (let i = 0; i < lm.npcSpots.length; i++) if (lm.npcSpots[i].x === c && lm.npcSpots[i].y === r) drawGlacierNpc(ctx, sx, sy, lm.npcSpots[i], t);
      return false;
    },
    drawWallTile: (ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) =>
      Boolean((EXT.drawWallTile && EXT.drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s)) ||
        drawChaletWall(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) ||
        drawCaveArchWall(ctx, sx, sy, r, c, t, th, s) || drawCitadelGateWall(ctx, sx, sy, r, c, t, s)),
    drawWallCanopy: (ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) => Boolean(EXT.drawWallCanopy && EXT.drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s)),
    drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, extra) {
      const s = rc && rc.session, t = (rc && rc.t) || 0;
      if (EXT.drawReliefTile && EXT.drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, extra)) return true;
      if (tile === T_PASSAGE) return (th === "glacier_village" && drawChaletDoorRelief(ctx, sx, sy, r, c, t, s)) || drawCavePassage(ctx, sx, sy, r, c, t, s) || drawCitadelGatePassage(ctx, sx, sy, r, c, t, s);
      return false;
    },
    drawAtmosphere: drawBuildingsAtmosphere
  };
})();
