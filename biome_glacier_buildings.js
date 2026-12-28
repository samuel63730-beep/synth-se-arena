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
  const { spr, sprClean, drawGlow, drawShadow, osc } = GH;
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

  /* 2. Z1 — GRAND CHALET / REFUGE BORÉAL (112×128 natif = 7×8 tuiles) */
  let _chaletStaticCanvas = null;
  const CP = {
    out: "#1b1412", w0: "#311e16", w1: "#4a2e20", w2: "#6b442d", w3: "#8a5a3a", wHi: "#ab744c", tD: "#56341f",
    r0: "#243b55", r1: "#335375", r2: "#4b7196", s0: "#b8d6ee", s1: "#d8ebf8", s2: "#f1f8fe", sHi: "#fff",
    st0: "#2e3f52", st1: "#465d75", st2: "#668099", stHi: "#98b4cc", i0: "#7dd3fc", i1: "#bae6fd", iHi: "#f0f9ff",
    wn0: "#78350f", wn1: "#d97706", wn2: "#fbbf24", wnHi: "#fef08a", iron: "#1e2530", brass: "#eab308", shd: "rgba(18,32,52,0.42)"
  };

  function buildChaletStaticCanvas() {
    if (typeof document === "undefined") return null;
    const cvs = document.createElement("canvas"); cvs.width = 112; cvs.height = 128;
    const g = cvs.getContext("2d"); if (!g) return null;
    g.imageSmoothingEnabled = false; g.clearRect(0, 0, 112, 128);
    const px = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
    const pxM = (x, y, w, h, c) => { px(x, y, w, h, c); px(112 - x - w, y, w, h, c); };

    const logs = (x0, y0, x1, y1) => {
      px(x0, y0, x1 - x0 + 1, y1 - y0 + 1, CP.w1);
      for (let y = y0; y <= y1; y += 5) {
        const rh = Math.min(5, y1 - y + 1), sh = (((y - y0) / 5) & 1) * 9;
        px(x0, y, x1 - x0 + 1, 1, CP.out);
        if (rh >= 2) px(x0, y + 1, x1 - x0 + 1, 1, CP.w3);
        if (rh >= 3) px(x0, y + 2, x1 - x0 + 1, 1, CP.w2);
        if (rh >= 4) px(x0, y + 3, x1 - x0 + 1, rh - 3, CP.w1);
        for (let bx = x0 + 10 + sh; bx < x1 - 4; bx += 20) px(bx, y + 1, 1, rh - 1, CP.w0);
      }
    };
    const notch = (x, y0, y1, lf) => {
      for (let y = y0; y <= y1; y += 5) {
        px(x, y, 5, 5, CP.out); px(x + 1, y + 1, 3, 3, CP.w2); px(x + 1, y + 1, 3, 1, CP.wHi);
        px(lf ? x - 1 : x + 5, y + 1, 1, 3, CP.w0); if ((y - y0) % 10 === 0) px(x + 1, y, 3, 1, CP.s1);
      }
    };
    const stone = (x0, y0, x1, y1) => {
      px(x0, y0, x1 - x0 + 1, y1 - y0 + 1, CP.st1);
      for (let y = y0, row = 0; y <= y1; y += 5, row++) {
        const rh = Math.min(5, y1 - y + 1), sh = (row & 1) * 4;
        px(x0, y, x1 - x0 + 1, 1, CP.out);
        for (let x = x0 - sh; x <= x1; x += 8) {
          const bx0 = Math.max(x0, x), bx1 = Math.min(x1, x + 7); if (bx1 <= bx0) continue;
          const h = (row * 17 + Math.floor((x + 12) / 8) * 11) & 3;
          px(bx0, y + 1, bx1 - bx0, rh - 1, h === 0 ? CP.st2 : h === 1 ? CP.st1 : CP.st0);
          px(bx0, y + 1, bx1 - bx0, 1, h === 0 ? CP.stHi : CP.st2); if (bx0 > x0) px(bx0, y + 1, 1, rh - 1, CP.out);
        }
      }
    };
    const win = (x, y, w, h) => {
      px(x - 3, y - 1, 3, h + 2, CP.r0); px(x + w, y - 1, 3, h + 2, CP.r0);
      px(x - 2, y, 1, h, CP.r2); px(x + w + 1, y, 1, h, CP.r2); px(x - 1, y - 1, w + 2, h + 2, CP.out);
      px(x, y, w, h, CP.wn0); px(x + 1, y + 1, w - 2, h - 2, CP.wn1); px(x + 2, y + 2, w - 4, h - 4, CP.wn2);
      px(x + 2, y + 2, Math.max(2, w - 6), 2, CP.wnHi);
      px(x + (w >> 1), y, 1, h, CP.w0); px(x, y + (h >> 1), w, 1, CP.w0);
      px(x - 3, y + h, w + 6, 3, CP.out); px(x - 2, y + h, w + 4, 2, CP.s2); px(x - 2, y + h + 2, w + 4, 1, CP.s0);
    };
    const icicle = (x, y, len) => {
      px(x, y, 2, 1, CP.iHi);
      for (let i = 1; i < len; i++) px(x + (i > len * 0.55 ? 1 : 0), y + i, i === 1 ? 2 : 1, 1, i & 1 ? CP.i0 : CP.i1);
    };

    px(6, 121, 100, 6, CP.shd);
    stone(8, 109, 103, 123); px(8, 109, 96, 2, CP.s1);
    logs(10, 56, 101, 108); pxM(10, 56, 4, 53, CP.tD); pxM(30, 56, 3, 53, CP.w0);
    notch(7, 57, 106, true); notch(100, 57, 106, false);

    // Cheminée en pierre givrée droite + conduit
    stone(81, 6, 94, 48); px(79, 4, 18, 4, CP.out); px(80, 5, 16, 2, CP.st2); px(80, 4, 16, 2, CP.s2); px(83, 4, 10, 2, "#20242c");

    // Grand toit enneigé en pente + épis faîtiers nordiques
    px(4, 54, 104, 4, CP.shd);
    for (let y = 8; y <= 55; y++) {
      const hw = Math.round(10 + ((y - 8) / 47) * 44), lx = 56 - hw, rx = 56 + hw;
      px(lx - 1, y, rx - lx + 2, 1, CP.out); px(lx, y, rx - lx, 1, CP.r0);
      if (y > 46) { for (let sx = lx + 2; sx < rx - 2; sx += 6) px(sx, y, 4, 1, y & 1 ? CP.r1 : CP.r2); }
      else {
        px(lx + 1, y, rx - lx - 2, 1, y < 18 ? CP.sHi : y < 36 ? CP.s2 : CP.s1);
        px(lx + 1, y, 7, 1, CP.s0); px(rx - 8, y, 7, 1, CP.s0);
        if (y % 5 === 0) px(lx + 8 + ((Math.sin(y * 0.45) * 2) | 0), y, Math.max(4, rx - lx - 16), 1, CP.sHi);
        if (y % 7 === 0) px(lx + 14, y, Math.max(4, rx - lx - 28), 1, CP.s0);
      }
    }
    px(52, 4, 8, 5, CP.w2); px(50, 2, 3, 5, CP.wHi); px(59, 2, 3, 5, CP.wHi); px(53, 6, 6, 2, CP.sHi);
    for (let y = 9; y <= 52; y += 2) {
      const hw = Math.round(10 + ((y - 8) / 47) * 44);
      px(56 - hw - 1, y, 2, 3, CP.w1); px(56 + hw - 1, y, 2, 3, CP.w1);
      px(56 - hw + 1, y, 3, 2, CP.s2); px(56 + hw - 4, y, 3, 2, CP.s2);
    }
    for (let x = 4; x < 108; x++) {
      const wv = ((x * 7 + (x >> 2) * 3) % 5 === 0) ? 2 : (x % 9 < 4 ? 1 : 0);
      px(x, 48, 1, 5 + wv, CP.s1); px(x, 48, 1, 3, CP.sHi); px(x, 53 + wv, 1, 1, CP.out);
    }

    // Lucarne centrale + 2 fenêtres d'étage
    for (let y = 24; y <= 46; y++) {
      const hw = Math.round(4 + ((y - 24) / 22) * 19);
      px(56 - hw, y, hw * 2, 1, CP.w2); px(56 - hw, y, 2, 1, CP.out); px(56 + hw - 2, y, 2, 1, CP.out);
    }
    logs(38, 42, 73, 64); pxM(36, 41, 3, 24, CP.w0);
    for (let y = 21; y <= 42; y++) {
      const hw = Math.round(3 + ((y - 21) / 21) * 22);
      px(56 - hw, y, 5, 2, CP.sHi); px(56 + hw - 5, y, 5, 2, CP.sHi);
      px(56 - hw - 1, y + 2, 4, 1, CP.out); px(56 + hw - 3, y + 2, 4, 1, CP.out);
    }
    win(43, 45, 9, 10); win(60, 45, 9, 10);

    // Porche couvert & Grande double porte centrée (tuiles 11..13)
    px(29, 76, 54, 13, CP.out); px(30, 77, 52, 6, CP.s2); px(30, 77, 52, 3, CP.sHi);
    px(30, 83, 52, 2, CP.s0); px(30, 85, 52, 3, CP.r0);
    px(51, 70, 10, 9, CP.out); px(52, 71, 8, 7, CP.r1); px(55, 72, 2, 5, CP.iHi); px(53, 74, 6, 1, CP.iHi);
    pxM(34, 88, 5, 36, CP.out); pxM(35, 88, 3, 35, CP.w2); pxM(35, 88, 1, 35, CP.wHi); pxM(33, 118, 7, 6, CP.st1);
    px(39, 88, 34, 36, CP.w0); px(42, 91, 28, 33, CP.out); px(43, 92, 26, 32, CP.w1);
    px(44, 93, 11, 30, CP.w2); px(57, 93, 11, 30, CP.w2);
    px(45, 94, 9, 10, CP.w3); px(58, 94, 9, 10, CP.w3); px(45, 107, 9, 13, CP.w3); px(58, 107, 9, 13, CP.w3);
    px(47, 96, 5, 6, CP.wn1); px(48, 97, 3, 4, CP.wnHi); px(60, 96, 5, 6, CP.wn1); px(61, 97, 3, 4, CP.wnHi);
    px(55, 92, 2, 32, CP.out); pxM(43, 105, 8, 2, CP.iron); pxM(43, 118, 8, 2, CP.iron); pxM(52, 109, 2, 3, CP.brass);
    px(38, 123, 36, 4, CP.out); px(39, 123, 34, 2, CP.st2); px(40, 125, 32, 2, CP.w3);

    // Fenêtres rez-de-chaussée, congères bas, stalactites & lanternes
    win(17, 74, 10, 13); win(17, 94, 10, 10); win(85, 74, 10, 13); win(85, 94, 10, 10);
    pxM(11, 120, 20, 4, CP.s1); pxM(13, 119, 14, 2, CP.sHi);
    [[10,55,6],[19,54,4],[26,55,5],[33,88,5],[41,88,3],[49,88,4],[62,88,4],[70,88,3],[78,88,5],[86,55,5],[94,54,4],[102,55,6]]
      .forEach(a => icicle(a[0], a[1], a[2]));
    pxM(30, 92, 4, 6, CP.iron); pxM(31, 93, 2, 4, CP.wn2); pxM(31, 93, 1, 2, CP.wnHi);

    return (_chaletStaticCanvas = cvs);
  }
  const getChaletCanvas = () => _chaletStaticCanvas || buildChaletStaticCanvas();

  const CHALET_LIGHTS = [
    { x: 47.5, y: 50, r: 10, rgb: "255,192,72" }, { x: 64.5, y: 50, r: 10, rgb: "255,192,72" },
    { x: 22, y: 80, r: 12, rgb: "255,186,68" },   { x: 22, y: 99, r: 10, rgb: "255,176,62" },
    { x: 90, y: 80, r: 12, rgb: "255,186,68" },   { x: 90, y: 99, r: 10, rgb: "255,176,62" },
    { x: 32, y: 95, r: 9, rgb: "255,214,108" },   { x: 80, y: 95, r: 9, rgb: "255,214,108" }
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
      ctx.drawImage(cvs, lx * 16, ly * 16, 16, 16, sx, sy, T, T); ctx.imageSmoothingEnabled = prev;
    } else fr(ctx, ly <= 3 ? CP.s1 : CP.w2, sx, sy, T, T);
    const x0n = lx * 16, y0n = ly * 16;
    for (let i = 0; i < CHALET_LIGHTS.length; i++) {
      const L = CHALET_LIGHTS[i];
      if (L.x >= x0n - 6 && L.x <= x0n + 22 && L.y >= y0n - 6 && L.y <= y0n + 22)
        drawGlow(ctx, sx + (L.x - x0n) * 2, sy + (L.y - y0n) * 2, L.r * 1.8, L.rgb, 0.16 + 0.08 * osc(t, 4.2, i * 1.1));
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
        const ty = wallMode ? (d === "N" ? e.y - 1 : e.y + 1) : e.y;
        if (r === ty && c >= e.x - 1 && c <= e.x + 1) return { e, off: c - e.x };
      } else {
        const tx = wallMode ? (d === "W" ? e.x - 1 : e.x + 1) : e.x;
        if (c === tx && r >= e.y - 1 && r <= e.y + 1) return { e, off: r - e.y };
      }
    }
    return null;
  }

  function drawCaveArchWall(ctx, sx, sy, r, c, t, th, s) {
    const m = s && s.landmarks && matchCave(c, r, s.landmarks.caveEntries, true);
    if (!m) return false;
    const { e, off } = m, isCave = th === "glacier_caverne", fc = Math.floor((t || 0) * 4) & 3;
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
      const ch = lm.chaletBuilding, chx = (ch.x0 + 5.45) * T - camX, chy = (ch.y0 - 0.8) * T - camY;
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
    if (lm.citadelGate) {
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

  /* 6. Z8 — INTÉRIEUR REFUGE BORÉAL (glacier_chalet, 22×22) */
  const _z8C = typeof WeakMap === "function" ? new WeakMap() : null;
  function getZ8Props(s) {
    const lm = s && s.landmarks; if (!lm || !Array.isArray(lm.interiorProps)) return null;
    if (_z8C && _z8C.has(lm)) return _z8C.get(lm);
    const by = Object.create(null);
    const add = (c, r, it, ox, oy) => { (by[c + "," + r] = by[c + "," + r] || []).push({ it, ox, oy }); };
    for (let i = 0; i < lm.interiorProps.length; i++) {
      const it = lm.interiorProps[i], w = it.w || 1, h = it.h || 1, k = it.kind;
      if (k === "rug_hearth" || k === "rug_main") continue;
      if (k === "fireplace_lit" || k === "long_table" || k === "map_table" || k === "bed_wood") {
        for (let ox = 0; ox < w; ox++) add(it.x + ox, it.y + h - 1, it, ox, h - 1);
      } else for (let oy = 0; oy < h; oy++) for (let ox = 0; ox < w; ox++) add(it.x + ox, it.y + oy, it, ox, oy);
    }
    if (_z8C) _z8C.set(lm, by);
    return by;
  }

  function drawFrostedWindow(ctx, sx, sy, t, ph) {
    const f = (c, x, y, w, h) => fr(ctx, c, sx + x, sy + y, w, h);
    const g = ctx.createLinearGradient(sx + 5, sy + 4, sx + 5, sy + 24);
    g.addColorStop(0, "#1d3b66"); g.addColorStop(0.55, "#4679ad"); g.addColorStop(1, "#bae6fd");
    f("#2c1b12", 3, 2, 26, 23); f("#5c3b24", 4, 3, 24, 21);
    ctx.fillStyle = g; ctx.fillRect(sx + 6, sy + 5, 20, 17);
    f(`rgba(224,242,254,${(0.55 + 0.35 * osc(t, 1.8, ph)).toFixed(2)})`, 8, 7, 5, 2);
    f("rgba(255,255,255,0.45)", 18, 8, 2, 2); f("rgba(255,255,255,0.35)", 10, 14, 3, 1);
    f("rgba(232,248,255,0.75)", 6, 5, 5, 3); f("rgba(232,248,255,0.65)", 21, 5, 5, 3); f("rgba(218,242,255,0.72)", 6, 19, 20, 3);
    f("#3d2618", 15, 5, 2, 17); f("#3d2618", 6, 13, 20, 2); f("#6b442a", 2, 23, 28, 3); f("#dbeafe", 4, 22, 24, 2);
  }

  function drawChaletInteriorWall(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s) {
    const rm = s && s.landmarks && s.landmarks.room; if (!rm) return false;
    const f = (col, x, y, w, h) => fr(ctx, col, sx + x, sy + y, w, h);
    if (r === 0 || r >= rm.y1 + 2 || c === 0 || c >= rm.x1 + 2) {
      f("#121824", 0, 0, T, T); if (r === 0 && c >= 1 && c <= rm.x1 + 1) f("#231914", 0, T - 3, T, 3); return true;
    }
    if (c >= 9 && c <= 11 && r <= 2) {
      f("#2c3846", 0, 0, T, T); spr(ctx, r === 1 ? "g6.int_swall_m" : "g6.int_swall_b", sx, sy, T, T); f("rgba(24,30,40,0.28)", 0, 0, T, T);
      for (let py = 0; py < T; py += 8) {
        const off = ((py / 8 + r) & 1) * 8;
        f("rgba(18,22,28,0.45)", 0, py, T, 1); f("rgba(162,184,204,0.22)", 0, py + 1, T, 1);
        f("rgba(18,22,28,0.38)", off, py, 1, 8); f("rgba(18,22,28,0.38)", off + 16, py, 1, 8);
      }
      if (c === 9) f("#1c242e", 0, 0, 3, T); if (c === 11) f("#1c242e", T - 3, 0, 3, T);
      if (r === 2 && c === 10) { f("#4a3222", 4, 6, 24, 16); f("#738fa8", 6, 8, 20, 12); f("#dbeafe", 15, 9, 2, 10); f("#dbeafe", 10, 13, 12, 2); }
      if (r === 2) f("#563522", 0, T - 3, T, 3);
      return true;
    }
    if (r === 1 || r === 2) {
      f("#2d1d14", 0, 0, T, T); spr(ctx, r === 1 ? "g6.int_bwall_t" : "g6.int_bwall_b", sx, sy, T, T);
      f(r === 1 ? "rgba(22,13,9,0.28)" : "rgba(58,36,22,0.18)", 0, 0, T, T);
      const beam = c === 2 || c === 8 || c === 12 || c === 19;
      if (r === 1) {
        f("#1f140d", 0, 0, T, 5); f("#593822", 0, 5, T, 4); f("#875938", 0, 6, T, 1);
        if (beam) { f("#24160e", 12, 0, 8, T); f("#5e3b24", 13, 0, 5, T); }
        if (c === 4 || c === 15 || c === 16) drawFrostedWindow(ctx, sx, sy + 4, t, c * 0.8);
      } else {
        if (beam) { f("#24160e", 12, 0, 8, T); f("#5e3b24", 13, 0, 5, T); }
        f("#3d2618", 0, 22, T, 10); f("#5c3b24", 0, 22, T, 2); f("#46586b", 0, 26, T, 6); f("#667d94", 0, 26, T, 2);
        if (c === 6 || c === 7 || c === 13) drawFrostedWindow(ctx, sx, sy - 2, t, c * 0.6 + 0.5);
        else if (c === 2 && !sprClean(ctx, "g6.int_paint_a", sx + 2, sy + 2, 28, 18)) f("#3b5e85", 4, 4, 24, 14);
        else if (c === 18 && !sprClean(ctx, "g6.int_paint_b", sx + 2, sy + 2, 28, 18)) f("#4f7296", 4, 4, 24, 14);
        if (c === 8 || c === 12) {
          f("#1f242e", 13, 8, 6, 10); f("#fbbf24", 14, 9, 4, 5); f("#fef08a", 15, 10, 2, 2);
          drawGlow(ctx, sx + 16, sy + 11, 22, "255,190,88", 0.22 + 0.08 * osc(t, 5.2, c));
        }
        if (c >= 3 && c <= 18 && (c < 9 || c > 11)) {
          f("#1f4f3c", 0, 1, T, 3); if (!(c & 1)) { f("#dc2626", 8, 2, 3, 2); f("#eab308", 22, 2, 3, 2); }
        }
      }
      return true;
    }
    f("#231710", 0, 0, T, T);
    const isW = c === rm.x0 - 1, isE = c === rm.x1 + 1, isS = r === rm.y1 + 1;
    if (isW || isE) {
      f("#4a301e", isW ? 18 : 0, 0, 14, T); f("#6b442b", isW ? 20 : 8, 0, 4, T);
      f("#475c70", isW ? 26 : 0, 0, 6, T); f("#8aa8c2", isW ? 26 : 5, 0, 1, T);
      if (r === 8 || r === 15) {
        const lx = isW ? 22 : 4;
        f("#1e293b", lx, 8, 6, 12); f("#7dd3fc", lx + 1, 10, 4, 8); f("#e0f2fe", lx + 1, 10, 2, 4);
      }
    }
    if (isS) {
      f("#3d2618", 0, 0, T, 22); f("#5c3b24", 0, 2, T, 4); f("#475c70", 0, 16, T, 6); f("#24160e", 0, 22, T, 10);
      if (c === 9 || c === 12) { f("#2b190f", c === 9 ? 22 : 0, 0, 10, T); f("#7a4e30", c === 9 ? 24 : 2, 0, 6, T - 4); f("#fbbf24", c === 9 ? 26 : 4, 10, 2, 4); }
    }
    void nW; void sW; void wW; void eW; return true;
  }

  function drawBlueRugCell(ctx, sx, sy, r, c, x0, y0, x1, y1, warm) {
    const f = (col, x, y, w, h) => fr(ctx, col, sx + x, sy + y, w, h);
    const nE = r === y0, sE = r === y1, wE = c === x0, eE = c === x1;
    const gold = warm ? "#f59e0b" : "#eab308", ice = warm ? "#fde68a" : "#93c5fd";
    f(warm ? "#223b66" : "#183768", 0, 0, T, T);
    f(warm ? "#2f5185" : "#244e8c", wE ? 3 : 0, nE ? 3 : 0, T - (wE ? 3 : 0) - (eE ? 3 : 0), T - (nE ? 3 : 0) - (sE ? 3 : 0));
    if (nE) { f(gold, 0, 2, T, 3); f(ice, 0, 6, T, 1); for (let x = 2; x < T; x += 5) f("#e5d5b0", x, 0, 2, 2); }
    if (sE) { f(gold, 0, T - 5, T, 3); f(ice, 0, T - 7, T, 1); for (let x = 2; x < T; x += 5) f("#e5d5b0", x, T - 2, 2, 2); }
    if (wE) { f(gold, 2, 0, 3, T); f(ice, 6, 0, 1, T); }
    if (eE) { f(gold, T - 5, 0, 3, T); f(ice, T - 7, 0, 1, T); }
    if (!nE && !sE && !((r + c) & 1)) {
      ctx.fillStyle = warm ? "rgba(253,224,71,0.22)" : "rgba(186,230,253,0.20)";
      ctx.beginPath(); ctx.moveTo(sx + 16, sy + 8); ctx.lineTo(sx + 24, sy + 16); ctx.lineTo(sx + 16, sy + 24); ctx.lineTo(sx + 8, sy + 16); ctx.closePath(); ctx.fill();
      f(warm ? "rgba(245,158,11,0.38)" : "rgba(234,179,8,0.30)", 14, 14, 4, 4);
    } else if (((r + c) & 1) && !wE && !eE) { f("rgba(224,242,254,0.14)", 15, 12, 2, 8); f("rgba(224,242,254,0.14)", 12, 15, 8, 2); }
  }

  function drawChaletInteriorGround(ctx, sx, sy, r, c, tile, rc, s) {
    const rm = s && s.landmarks && s.landmarks.room; if (!rm || tile === T_WALL) return false;
    const f = (col, x, y, w, h) => fr(ctx, col, sx + x, sy + y, w, h);
    if (tile === T_PASSAGE && r === rm.y1 + 1) { f("#354b63", 0, 0, T, T); f("#8cb5d9", 0, 0, T, 6); f("#d9ecfa", 2, 2, T - 4, 4); return true; }
    if (!inRect(c, r, rm)) return false;
    const h = GH.tileHash ? GH.tileHash(r, c, 409) : ((r * 7 + c * 13) & 255);
    if (c >= 8 && c <= 12 && r >= 3 && r <= 6) {
      if (!spr(ctx, "g6.int_stone_" + (h % 3), sx, sy, T, T)) f("#586d82", 0, 0, T, T);
      f("rgba(255,190,110,0.08)", 0, 0, T, T);
      if (r === 6) f("rgba(26,32,42,0.34)", 0, T - 2, T, 2); if (c === 8) f("rgba(26,32,42,0.28)", 0, 0, 2, T); if (c === 12) f("rgba(26,32,42,0.28)", T - 2, 0, 2, T);
    } else if (c >= 13 && c <= 17 && r >= 7 && r <= 10) {
      if (!spr(ctx, "g6.int_stone_0", sx, sy, T, T)) f("#5f7488", 0, 0, T, T);
      f("rgba(24,42,68,0.16)", 0, 0, T, T);
      if (r === 7) f("rgba(234,179,8,0.30)", 0, 0, T, 2); if (r === 10) f("rgba(234,179,8,0.30)", 0, T - 2, T, 2);
      if (c === 13) f("rgba(234,179,8,0.22)", 0, 0, 2, T); if (c === 17) f("rgba(234,179,8,0.22)", T - 2, 0, 2, T);
    } else {
      if (!spr(ctx, "g6.int_wood_" + (h % 3), sx, sy, T, T)) f("#7e5638", 0, 0, T, T);
      f("rgba(42,24,12,0.12)", 0, 15, T, 1); if (c === rm.x0) f("rgba(24,14,8,0.22)", 0, 0, 4, T); if (c === rm.x1) f("rgba(24,14,8,0.22)", T - 4, 0, 4, T);
    }
    if (r === rm.y0) f("rgba(18,10,6,0.30)", 0, 0, T, 5);
    if (c >= 8 && c <= 12 && r >= 5 && r <= 6) drawBlueRugCell(ctx, sx, sy, r, c, 8, 5, 12, 6, true);
    else if (c >= 9 && c <= 12 && r >= 15 && r <= 18) drawBlueRugCell(ctx, sx, sy, r, c, 9, 15, 12, 18, false);
    else if (c >= 10 && c <= 11 && r >= 7 && r <= 14) drawBlueRugCell(ctx, sx, sy, r, c, 10, 7, 11, 14, false);
    else if (c >= 10 && c <= 11 && r === 19) {
      f("#1e3a5f", 0, 4, T, 24); f("#eab308", 0, 6, T, 2); f("#eab308", 0, 24, T, 2); f("#2c5282", 0, 9, T, 14);
      if (c === 10) f("#eab308", 2, 4, 2, 24); else f("#eab308", T - 4, 4, 2, 24);
    }
    void rc; return true;
  }

  function drawChaletExitRelief(ctx, sx, sy, r, c, t, s) {
    const rm = s && s.landmarks && s.landmarks.room; if (!rm || r !== rm.y1 + 1 || c < 10 || c > 11) return false;
    const gr = ctx.createLinearGradient(sx, sy, sx, sy + T);
    gr.addColorStop(0, `rgba(186,230,253,${(0.24 + 0.12 * osc(t, 3, c * 0.5)).toFixed(2)})`);
    gr.addColorStop(0.7, "rgba(224,242,254,0.48)"); gr.addColorStop(1, "rgba(186,230,253,0.85)");
    ctx.fillStyle = gr; ctx.fillRect(sx, sy, T, T); fr(ctx, "#eab308", sx, sy + 1, T, 2);
    if (c === 10) drawChevron(ctx, sx + 16, sy + 2, "S", t, "224,242,254", 0.2);
    return true;
  }

  function drawFireplaceSlice(ctx, sx, sy, ox, t) {
    const ty = sy - T, f = (c, x, y, w, h) => fr(ctx, c, sx + x, ty + y, w, h);
    f("#232d38", 0, 0, T, 64); f("#3f5062", ox === 0 ? 2 : 0, 2, T - (ox === 0 ? 2 : 0) - (ox === 2 ? 2 : 0), 60);
    for (let py = 2; py < 60; py += 9) { f("#1e2730", 0, py, T, 1); f("rgba(180,204,224,0.22)", 0, py + 1, T, 1); f("#1e2730", ((py / 9 + ox) & 1) * 10 + 4, py, 1, 9); }
    f("#29180e", 0, 14, T, 10); f("#6b4228", 0, 15, T, 6); f("#a36c42", 0, 15, T, 2);
    if (ox === 0 || ox === 2) {
      const cx = ox === 0 ? 12 : 20, p = osc(t, 6.2, ox * 1.4);
      f("#b45309", cx - 2, 10, 4, 5); f("#fef3c7", cx - 1, 5, 2, 5); f("#fbbf24", cx - 1, 2 - (p > 0.5 ? 1 : 0), 2, 3);
      drawGlow(ctx, sx + cx, ty + 3, 14, "255,196,88", 0.24 + 0.1 * p);
    } else {
      f("#1e3a5f", 10, 3, 12, 11); f("#eab308", 11, 4, 10, 9); f("#38bdf8", 15, 5, 2, 7); f("#38bdf8", 12, 8, 8, 2);
    }
    f("#110d0c", ox === 0 ? 10 : 0, 26, ox === 1 ? T : 22, 28);
    if (ox === 1) {
      const p1 = osc(t, 8.4, 0.2), p2 = osc(t, 11.2, 1.5), sw = Math.sin((t || 0) * 6.5) * 2.2;
      f("#4a1b0e", -6, 46, 44, 6); f("#5c341f", -10, 42, 26, 5); f("#4a2816", 10, 43, 28, 5); f("#ea580c", -4, 46, 40, 3); f("#fbbf24", 4, 47, 24, 2);
      const flame = (col, pts) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(sx + pts[0], ty + pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(sx + pts[i], ty + pts[i + 1]); ctx.closePath(); ctx.fill(); };
      flame("#ea580c", [-6, 46, 6 + sw * 0.6, 28 - p1 * 5, 16 + sw, 24 - p2 * 7, 26 - sw * 0.4, 30 - p1 * 4, 38, 46]);
      flame("#fb923c", [0, 46, 10 + sw * 0.7, 31 - p2 * 4, 20 + sw * 0.4, 29 - p1 * 5, 30, 46]);
      flame("#fde047", [6, 46, 16 + sw * 0.5, 34 - p1 * 4, 25, 46]);
      f("#fef9c3", 12, 41, 8, 5);
    }
    f("#2e3c4c", 0, 54, T, 9); f("#667d94", 0, 54, T, 3); f("#9ab3c9", 2, 54, T - 4, 1);
  }

  function drawTableSlice(ctx, sx, sy, it, ox, t) {
    const ty = sy - T, f = (c, x, y, w, h) => fr(ctx, c, sx + x, ty + y, w, h);
    const lf = ox === 0, rt = ox === (it.w || 4) - 1, lP = lf ? 1 : 0, rP = rt ? 1 : 0;
    f("rgba(18,12,8,0.34)", lf ? 2 : 0, 52, T - (lf ? 2 : 0) - (rt ? 2 : 0), 10);
    if (lf) { f("#331e12", 4, 46, 6, 15); f("#5c3922", 5, 46, 3, 14); }
    if (rt) { f("#331e12", 22, 46, 6, 15); f("#5c3922", 23, 46, 3, 14); }
    f("#2c1a0f", lP, 14, T - lP - rP, 34); f("#7a4e2f", lf ? 3 : 0, 16, T - (lf ? 3 : 0) - (rt ? 3 : 0), 26);
    f("#96633e", lf ? 3 : 0, 16, T - (lf ? 3 : 0) - (rt ? 3 : 0), 6); f("#59361f", lf ? 3 : 0, 28, T - (lf ? 3 : 0) - (rt ? 3 : 0), 1);
    f("#4a2c19", lf ? 3 : 0, 42, T - (lf ? 3 : 0) - (rt ? 3 : 0), 5);
    if (lf) f("#334155", 3, 17, 3, 24); if (rt) f("#334155", 26, 17, 3, 24);
    if (it.kind !== "map_table") {
      f("#e8dfd1", 0, 24, T, 10); f("#2563a8", 0, 25, T, 1); f("#2563a8", 0, 32, T, 1);
      if (ox === 0) { f("#6b3e22", 10, 19, 9, 6); f("#f59e0b", 12, 20, 5, 3); f("#d97706", 16, 34, 8, 6); }
      else if (ox === 1) {
        const p = osc(t, 6, 0.3); f("#eab308", 12, 22, 8, 9); f("#fef3c7", 14, 14, 4, 8);
        f("#fb923c", 14, 10 - (p > 0.5 ? 1 : 0), 4, 4); f("#fef08a", 15, 11, 2, 2);
        drawGlow(ctx, sx + 16, ty + 12, 24, "255,196,88", 0.28 + 0.08 * p);
      } else if (ox === 2) { f("#b45309", 6, 25, 16, 8); f("#f59e0b", 8, 26, 12, 4); f("#e2e8f0", 22, 19, 6, 7); }
      else { f("#6b3e22", 6, 34, 9, 6); f("#38bdf8", 8, 35, 5, 3); f("#7c4a26", 14, 19, 7, 7); }
    } else if (ox === 0) {
      f("#1e293b", 8, 19, 5, 6); f("#e5d5b0", 18, 18, 14, 22); f("#5ba4d6", 20, 20, 12, 18);
      f("#f1f5f9", 22, 23, 6, 5); f("#f1f5f9", 25, 30, 5, 4); f("#dc2626", 23, 24, 2, 2);
    } else if (ox === 1) {
      f("#e5d5b0", 0, 18, T, 22); f("#5ba4d6", 0, 20, T, 18); f("#e2f2ff", 4, 22, 10, 7); f("#f1f5f9", 16, 28, 11, 6);
      f("#dc2626", 18, 29, 2, 2); f("#eab308", 8, 25, 2, 2); f("#78350f", 2, 32, 7, 5); f("#fef08a", 5, 33, 2, 3);
      f("#334155", 12, 10, 8, 10); f("#fde047", 13, 12, 6, 6);
      drawGlow(ctx, sx + 16, ty + 14, 26, "255,212,110", 0.30 + 0.08 * osc(t, 4.8, 1.1));
    } else {
      f("#e5d5b0", 0, 18, 10, 22); f("#5ba4d6", 0, 20, 8, 18); f("#f5ebe0", 14, 19, 10, 5);
      f("#b45309", 13, 20, 2, 3); f("#d97706", 14, 30, 8, 8); f("#7dd3fc", 16, 32, 4, 4);
    }
  }

  function drawBedSlice(ctx, sx, sy, it, ox) {
    const ty = sy - T, alt = it.y >= 16, lf = ox === 0, x0 = lf ? 3 : 0, ww = T - 3;
    const f = (c, x, y, w, h) => fr(ctx, c, sx + x, ty + y, w, h);
    drawShadow(ctx, sx + 16, sy + 27, 16, 4, 0.28);
    f("#2c1a0f", lf ? 1 : 0, 6, T - 1, 54); f("#6b4228", x0, 8, ww, 10); f("#96633e", x0, 8, ww, 3);
    f("#f5efe6", x0, 18, ww, 16); f("#e2e8f0", lf ? 6 : 2, 19, 22, 10); f("#fff", lf ? 8 : 4, 20, 18, 6);
    f(alt ? "#1e5e63" : "#7c2233", x0, 30, ww, 24); f(alt ? "#2d868c" : "#a83248", lf ? 5 : 2, 32, T - 7, 14);
    f(alt ? "#a7f3d0" : "#fde68a", x0, 30, ww, 3); f(alt ? "#a7f3d0" : "#fde68a", x0, 47, ww, 2);
    f("#4a2c19", lf ? 2 : 0, 54, T - 2, 6);
  }

  function drawChaletInteriorDecals(ctx, sx, sy, r, c, tile, rc, s) {
    const idx = getZ8Props(s), list = idx && idx[c + "," + r]; if (!list) return false;
    const t = (rc && rc.t) || 0, f = (col, x, y, w, h) => fr(ctx, col, sx + x, sy + y, w, h);
    for (let i = 0; i < list.length; i++) {
      const { it, ox, oy } = list[i], k = it.kind;
      if (k === "fireplace_lit") drawFireplaceSlice(ctx, sx, sy, ox, t);
      else if (k === "long_table" || k === "map_table") drawTableSlice(ctx, sx, sy, it, ox, t);
      else if (k === "bed_wood") drawBedSlice(ctx, sx, sy, it, ox);
      else if (k === "chair") {
        drawShadow(ctx, sx + 16, sy + 25, 8, 3.5, 0.25);
        if (r === 8 || r === 7) { f("#2c1a0f", 8, 2, 16, 22); f("#7a4e2f", 10, 4, 12, 12); f("#96633e", 10, 4, 12, 3); f("#2563a8", 10, 16, 12, 5); }
        else if (c === 17 && r === 9) { f("#2c1a0f", 10, 4, 14, 22); f("#7a4e2f", 18, 5, 5, 18); f("#2563a8", 11, 13, 8, 7); f("#3d2516", 11, 20, 3, 5); }
        else { f("#2c1a0f", 8, 10, 16, 16); f("#2563a8", 10, 12, 12, 8); f("#7a4e2f", 9, 19, 14, 3); f("#3d2516", 9, 22, 3, 4); f("#3d2516", 20, 22, 3, 4); }
      } else if (k === "bookshelf" || k === "shelf_food") {
        const isF = k === "shelf_food", vert = (it.w || 1) === 1 && (it.h || 1) >= 2;
        drawShadow(ctx, sx + 16, sy + 29, 15, 4, 0.28);
        if (!isF && !vert && ox % 2 === 0 && sprClean(ctx, "g6.int_shelf_a", sx, sy - 6, 32, 36)) continue;
        if (isF && ox === 0 && sprClean(ctx, "g6.int_shelf_b", sx, sy - 6, 32, 36)) continue;
        f("#2c1a0f", 2, -8, 28, 36); f("#5c3922", 4, -6, 24, 32);
        const cols = isF ? ["#eab308", "#93c5fd", "#dc2626", "#f5efe6"] : ["#1e40af", "#9f1239", "#15803d", "#b45309", "#6d28d9"];
        for (let row = 0; row < 3; row++) {
          const ry = -3 + row * 10; f("#3b2314", 4, ry + 7, 24, 2);
          for (let b = 0; b < (isF ? 3 : 5); b++) {
            const bx = 6 + b * (isF ? 7 : 4); f(cols[(b + row + ox + oy) % cols.length], bx, ry + (isF ? 1 : 0), isF ? 5 : 3, isF ? 6 : 7);
            if (isF) f("#fef3c7", bx + 1, ry, 3, 2);
          }
        }
        if (vert && oy === 0) f("#eab308", 10, -11, 10, 3);
      } else if (k === "kettle") {
        const st = (t * 0.9) % 1; drawShadow(ctx, sx + 16, sy + 27, 10, 4, 0.30);
        f("#1e293b", 7, 12, 18, 13); f("#334155", 9, 13, 14, 9); f("#d97706", 10, 12, 12, 3); f("#f97316", 10, 25, 12, 2);
        f(`rgba(241,245,249,${((1 - st) * 0.55).toFixed(2)})`, Math.round(13 + Math.sin(st * 6) * 3), Math.round(9 - st * 12), 4, 3);
      } else if (k === "barrel_ice") {
        drawShadow(ctx, sx + 16, sy + 27, 9, 3.5, 0.28);
        if (!sprClean(ctx, "g6.barrel_a", sx + 4, sy + 2, 24, 26)) f("#6b4228", 7, 6, 18, 20);
        f("#d97706", 13, 2, 5, 5);
      } else if (k === "nightstand") {
        const p = osc(t, 5.8, r); drawShadow(ctx, sx + 16, sy + 26, 8, 3, 0.26);
        f("#2c1a0f", 7, 10, 18, 16); f("#7a4e2f", 9, 12, 14, 11); f("#eab308", 15, 18, 2, 2);
        f("#fef3c7", 13, 5, 4, 6); f("#fbbf24", 14, 2 - (p > 0.5 ? 1 : 0), 2, 3); drawGlow(ctx, sx + 15, sy + 4, 18, "255,196,88", 0.24 + 0.08 * p);
      } else if (k === "bench") {
        drawShadow(ctx, sx + 16, sy + 25, 14, 3.5, 0.26);
        f("#2c1a0f", ox === 0 ? 3 : 0, 12, T - 3, 12); f("#8c5c38", ox === 0 ? 4 : 0, 13, T - 4, 6);
        if (ox === 1) { f("#1e4b85", 6, 12, 14, 8); f("#eab308", 8, 14, 10, 2); }
      } else if (k === "firewood") {
        drawShadow(ctx, sx + 16, sy + 26, 12, 4, 0.26);
        if (!sprClean(ctx, ox === 0 ? "g6.logs_stack_a" : "g6.logs_a", sx + 1, sy + (ox === 0 ? -2 : 10), 30, ox === 0 ? 30 : 18)) f("#6b4228", 2, 10, 28, 16);
      } else if (k === "crate_snow") {
        drawShadow(ctx, sx + 16, sy + 27, 10, 3.5, 0.28);
        if (!sprClean(ctx, "g6.int_crate", sx + 2, sy - 6, 20, 34)) f("#6b4228", 4, 6, 16, 20);
        sprClean(ctx, "g6.int_pot", sx + 16, sy + 10, 14, 16);
      }
    }
    void tile; return false;
  }

  function drawChaletAtmosphere(rc) {
    const ctx = rc.ctx, cx = rc.camX || 0, cy = rc.camY || 0, t = rc.t || 0, p = osc(t, 6.2, 0.4);
    const fx = 10.5 * T - cx, fy = 4.2 * T - cy;
    drawGlow(ctx, fx, fy, 138 + p * 14, "255,156,56", 0.24 + 0.08 * p); drawGlow(ctx, fx, fy - 4, 62, "255,218,120", 0.22 + 0.08 * p);
    for (let i = 0; i < 6; i++) {
      const c = (t * 0.55 + i * 0.167) % 1;
      fr(ctx, `rgba(254,240,138,${((1 - c) * 0.9).toFixed(2)})`, Math.round(fx + Math.sin(c * 7 + i * 2.3) * 18), Math.round(fy - 4 - c * 46), 2, 2);
    }
    drawGlow(ctx, 5.5 * T - cx, 9 * T - cy, 54, "255,196,88", 0.14 + 0.05 * p);
    drawGlow(ctx, 15.5 * T - cx, 8 * T - cy, 56, "255,212,110", 0.15 + 0.05 * p);
    drawGlow(ctx, 11 * T - cx, 20.1 * T - cy, 68, "125,211,252", 0.18 + 0.06 * osc(t, 2.2, 0.9));
  }

  /* 7. Z9 — PIC DU GARDIEN POLAIRE : AUTEL RUNIQUE & COLONNES DE CRISTAL */
  const _z9C = typeof WeakMap === "function" ? new WeakMap() : null;
  function getZ9Idx(s) {
    const lm = s && s.landmarks; if (!lm) return null;
    if (_z9C && _z9C.has(lm)) return _z9C.get(lm);
    const pil = Object.create(null), brz = Object.create(null), cry = Object.create(null);
    (lm.pillars || []).forEach(p => { pil[p.x + "," + p.y] = p; });
    (lm.braziers || []).forEach(b => { brz[b.x + "," + b.y] = b; });
    (lm.crystals || []).forEach(c => { cry[c.x + "," + c.y] = c; });
    const out = { pil, brz, cry }; if (_z9C) _z9C.set(lm, out); return out;
  }

  function drawSanctuaryGround(ctx, sx, sy, r, c, tile, rc, s) {
    const ba = s && s.landmarks && s.landmarks.bossAltar; if (!ba || tile === T_WALL) return false;
    const f = (col, x, y, w, h) => fr(ctx, col, sx + x, sy + y, w, h), d = Math.hypot(c - ba.x, r - ba.y);
    if (tile === T_ALTAR || d <= 3.6) {
      if (!spr(ctx, tile === T_ALTAR ? "g6.f_ice_0" : "g6.f_snow_0", sx, sy, T, T)) f("#8dbfe6", 0, 0, T, T);
      f(tile === T_ALTAR ? "rgba(186,232,255,0.45)" : "rgba(186,230,253,0.22)", 0, 0, T, T);
      f("rgba(30,68,108,0.10)", 0, T - 1, T, 1); f("rgba(30,68,108,0.10)", T - 1, 0, 1, T);
      if (d >= 2.8 && d <= 3.55) f("rgba(234,179,8,0.18)", 2, 2, T - 4, T - 4);
      return true;
    }
    if (c >= 14 && c <= 16 && r >= 17 && r <= 22) {
      if (!spr(ctx, "g6.f_ice_0", sx, sy, T, T)) f("#9bc9eb", 0, 0, T, T);
      f("rgba(230,246,255,0.26)", 0, 0, T, T); f("rgba(24,52,84,0.08)", 0, 15, T, 1);
      if (c === 14) { f("#1f3e60", 0, 0, 3, T); f("#eab308", 4, 0, 2, T); }
      if (c === 16) { f("#1f3e60", T - 3, 0, 3, T); f("#eab308", T - 6, 0, 2, T); }
      return true;
    }
    void rc; return false;
  }

  function drawSanctuaryAltarRelief(ctx, sx, sy, r, c, t, s, extra) {
    const ba = s && s.landmarks && s.landmarks.bossAltar; if (!ba) return false;
    if (c !== ba.x || r !== ba.y) { fr(ctx, "rgba(186,238,255,0.14)", sx, sy, T, T); return true; }
    const alive = !extra || extra.bossAlive !== false;
    const cx = sx + 16, cy = sy + 16, p = osc(t, 2.6, 0.4), rot = (t || 0) * (alive ? 0.24 : 0.06);
    const ell = (col, lw, rx, ry) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save();
    drawGlow(ctx, cx, cy, 118, alive ? "56,189,248" : "148,184,214", alive ? 0.20 + 0.08 * p : 0.10);
    ctx.fillStyle = alive ? "rgba(14,116,144,0.45)" : "rgba(51,65,85,0.35)"; ctx.strokeStyle = alive ? "#e0f2fe" : "#94a3b8"; ctx.lineWidth = 2;
    ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; ctx[i ? "lineTo" : "moveTo"](cx + Math.cos(a) * 34, cy + Math.sin(a) * 28); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ell(alive ? `rgba(103,232,249,${(0.68 + 0.28 * p).toFixed(2)})` : "rgba(148,184,214,0.42)", 2.6, 94, 76);
    ell(alive ? "rgba(224,242,254,0.52)" : "rgba(148,184,214,0.28)", 1.2, 86, 69);
    for (let i = 0; i < 12; i++) {
      const a = rot + i * (Math.PI / 6);
      ctx.save(); ctx.translate(cx + Math.cos(a) * 90, cy + Math.sin(a) * 72.5); ctx.rotate(a + Math.PI / 2);
      ctx.strokeStyle = alive ? "#cffafe" : "#94a3b8"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(0, -4.5); ctx.lineTo(0, 4.5); ctx.moveTo(-2.9, -1.6); ctx.lineTo(2.9, 0.7); ctx.moveTo(0, -3.1); ctx.lineTo(2.5, -0.7); ctx.stroke(); ctx.restore();
    }
    ell(alive ? `rgba(253,224,71,${(0.62 + 0.30 * p).toFixed(2)})` : "rgba(148,163,184,0.35)", 2, 60, 48);
    ctx.strokeStyle = alive ? "rgba(125,211,252,0.55)" : "rgba(148,163,184,0.22)"; ctx.lineWidth = 1.2;
    for (let i = 0; i < 8; i++) { const a = -rot * 0.7 + i * (Math.PI / 4); ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * 20, cy + Math.sin(a) * 16); ctx.lineTo(cx + Math.cos(a) * 58, cy + Math.sin(a) * 46); ctx.stroke(); }
    if (alive) {
      for (let i = 0; i < 4; i++) {
        const a = rot * 1.6 + i * (Math.PI / 2), ox = cx + Math.cos(a) * 76, oy = cy + Math.sin(a) * 61;
        ctx.fillStyle = i & 1 ? "#fef08a" : "#e0f2fe"; ctx.beginPath();
        ctx.moveTo(ox, oy - 5); ctx.lineTo(ox + 3.5, oy); ctx.lineTo(ox, oy + 5); ctx.lineTo(ox - 3.5, oy); ctx.closePath(); ctx.fill();
      }
      drawGlow(ctx, cx, cy - 2, 46, "186,242,255", 0.24 + 0.12 * p);
    }
    ctx.restore(); return true;
  }

  function drawSanctuaryDecals(ctx, sx, sy, r, c, tile, rc, s) {
    const idx = getZ9Idx(s); if (!idx) return false;
    const key = c + "," + r, t = (rc && rc.t) || 0, p = osc(t, 2.8, r * 0.5 + c * 0.7);
    const f = (col, x, y, w, h) => fr(ctx, col, sx + x, sy + y, w, h);
    if (idx.pil[key]) {
      const bob = Math.sin(t * 2.6 + c) * 2;
      drawShadow(ctx, sx + 16, sy + 29, 15, 6, 0.38);
      f("#162d47", 3, 20, 26, 10); f("#4f84ad", 5, 21, 22, 6); f("#eab308", 4, 19, 24, 2); f("#dbeafe", 6, 21, 20, 2);
      f("#1b3a59", 6, -22, 20, 42); f("#4f9ad1", 8, -22, 16, 40); f("#bae6fd", 9, -22, 6, 39); f("#f0f9ff", 11, -22, 2, 37);
      f("#eab308", 6, -6, 20, 3); f("#fef08a", 8, -6, 16, 1); f(`rgba(103,232,249,${(0.65 + 0.30 * p).toFixed(2)})`, 14, 2, 4, 8);
      f("#1d3d5e", 3, -26, 26, 6); f("#bae6fd", 4, -25, 24, 3); f("#eab308", 3, -21, 26, 2);
      ctx.fillStyle = "#e0f2fe"; ctx.beginPath(); ctx.moveTo(sx + 16, sy - 38 + bob); ctx.lineTo(sx + 21, sy - 31 + bob); ctx.lineTo(sx + 16, sy - 26 + bob); ctx.lineTo(sx + 11, sy - 31 + bob); ctx.closePath(); ctx.fill();
      drawGlow(ctx, sx + 16, sy - 31 + bob, 16, "125,211,252", 0.24 + 0.1 * p);
    } else if (idx.brz[key]) {
      drawShadow(ctx, sx + 16, sy + 28, 12, 4.5, 0.36);
      f("#1e324a", 6, 18, 20, 10); f("#668aa8", 8, 19, 16, 6); f("#eab308", 6, 17, 20, 2);
      sprClean(ctx, "g6.brazier_" + (Math.floor(t * 8 + c + r) & 7), sx + 4, sy - 14, 24, 38);
      drawGlow(ctx, sx + 16, sy + 4, 28, "255,180,72", 0.26 + 0.10 * p);
    } else if (idx.cry[key]) {
      const cf = Math.floor(t * 4.5 + c) & 3;
      drawGlow(ctx, sx + 16, sy + 6, 26, "103,232,249", 0.22 + 0.10 * p);
      sprClean(ctx, "g6.cry_tall_" + cf, sx - 2, sy - 18, 22, 44); sprClean(ctx, "g6.ore_gold_" + cf, sx + 14, sy - 6, 18, 32);
    }
    void tile; return false;
  }

  function drawSanctuaryAtmosphere(rc) {
    const ba = rc.session && rc.session.landmarks && rc.session.landmarks.bossAltar; if (!ba) return;
    const ctx = rc.ctx, t = rc.t || 0, p = osc(t, 2.1, 0.3), ax = (ba.x + 0.5) * T - (rc.camX || 0), ay = (ba.y + 0.5) * T - (rc.camY || 0);
    drawGlow(ctx, ax, ay, 164 + p * 18, "45,212,191", 0.11 + 0.05 * p);
    drawGlow(ctx, ax, ay - 24, 118, "129,140,248", 0.08 + 0.04 * osc(t, 1.7, 1.8));
    for (let i = 0; i < 8; i++) {
      const c = (t * 0.36 + i * 0.125) % 1;
      fr(ctx, `rgba(${i & 1 ? "254,240,138" : "165,243,252"},${((1 - c) * 0.85).toFixed(2)})`, Math.round(ax + Math.cos(i * 0.8 + c * 3) * (42 + (i % 3) * 20)), Math.round(ay + 24 - c * 72), 2, 2);
    }
  }

  EXT.drawGroundTile = (ctx, sx, sy, r, c, tile, nb, rc, th) => { void nb; const s = rc && rc.session; return th === "glacier_chalet" ? drawChaletInteriorGround(ctx, sx, sy, r, c, tile, rc, s) : th === "glacier_sanctuaire" ? drawSanctuaryGround(ctx, sx, sy, r, c, tile, rc, s) : false; };
  EXT.drawGroundDecal = (ctx, sx, sy, r, c, tile, rc, th) => { const s = rc && rc.session; return th === "glacier_chalet" ? drawChaletInteriorDecals(ctx, sx, sy, r, c, tile, rc, s) : th === "glacier_sanctuaire" ? drawSanctuaryDecals(ctx, sx, sy, r, c, tile, rc, s) : false; };
  EXT.drawWallTile = (ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) => th === "glacier_chalet" ? drawChaletInteriorWall(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s) : false;
  EXT.drawReliefTile = (ctx, sx, sy, r, c, tile, rc, th, extra) => { const s = rc && rc.session, t = (rc && rc.t) || 0; return th === "glacier_chalet" && tile === T_PASSAGE ? drawChaletExitRelief(ctx, sx, sy, r, c, t, s) : th === "glacier_sanctuaire" && tile === T_ALTAR ? drawSanctuaryAltarRelief(ctx, sx, sy, r, c, t, s, extra) : false; };
  EXT.drawAtmosphere = (rc, th) => { if (th === "glacier_chalet") drawChaletAtmosphere(rc); else if (th === "glacier_sanctuaire") drawSanctuaryAtmosphere(rc); };


  /* 8. EXPORTS COMPLETS (C1 + C2 — v76g) */
  WE._glacierBldgHelpers = {
    VERSION: "V8.0-v76g", EXT, inRect, drawChevron, drawBannerCloth, drawGlacierNpc,
    drawChaletWall, drawChaletDoorRelief, getChaletCanvas,
    drawCaveArchWall, drawCavePassage, drawCitadelGateWall, drawCitadelGatePassage,
    drawChaletInteriorWall, drawChaletInteriorGround, drawChaletExitRelief, drawChaletInteriorDecals,
    drawSanctuaryGround, drawSanctuaryAltarRelief, drawSanctuaryDecals
  };
  WE.GLACIER_BUILDINGS = {
    VERSION: "V8.0-v76g",
    drawGroundTile: (ctx, sx, sy, r, c, tile, nb, rc, th) => Boolean(EXT.drawGroundTile && EXT.drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, th)),
    drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th) {
      const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
      if (EXT.drawGroundDecal) EXT.drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th);
      if (lm && lm.npcSpots) for (let i = 0; i < lm.npcSpots.length; i++) if (lm.npcSpots[i].x === c && lm.npcSpots[i].y === r) drawGlacierNpc(ctx, sx, sy, lm.npcSpots[i], t);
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
