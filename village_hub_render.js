/* ============================================================================
   CARREFOUR DES HORIZONS — RENDERER 2D (V8.0-v79j)
   Rendu terrestre organique : esplanade octogonale pavée adoucie, Rose des
   Vents aux rayons gravés, transitions naturelles & débordements de sol,
   dalles de passage progressives, reliefs séparateurs entre biomes,
   8 entrées naturelles fondues, particules locales, Belvédère Sud et 4 PNJ.
   ============================================================================ */
window.VillageHubRender = (() => {
  "use strict";

  const ME = (typeof window !== "undefined" && window.MapEngine) ? window.MapEngine : null;
  const MR = (typeof window !== "undefined" && window.MapRenderer)
    ? window.MapRenderer
    : ((ME && typeof ME.getMapRenderer === "function") ? ME.getMapRenderer() : null);

  function H() { return (typeof window !== "undefined" && window._VillageHubInternal) ? window._VillageHubInternal : null; }
  function getTA() { return (typeof window !== "undefined" && window.TileAtlas) ? window.TileAtlas : null; }

  function drawAtlas(g, key, dx, dy, dw, dh, opts) {
    if (MR && typeof MR.drawAtlasSprite === "function") return MR.drawAtlasSprite(g, key, dx, dy, dw, dh, opts);
    const atlas = (ME && ME.SpriteAtlas) || (typeof window !== "undefined" ? window.SpriteAtlas : null);
    if (!atlas || (typeof atlas.isReady === "function" && !atlas.isReady(key))) return false;
    if (typeof atlas.drawTile === "function" && atlas.drawTile(g, key, dx, dy, dw, dh, opts)) return true;
    return typeof atlas.draw === "function" ? Boolean(atlas.draw(g, key, dx, dy, dw, dh, opts)) : false;
  }

  function hasKey(key) {
    const atlas = (ME && ME.SpriteAtlas) || (typeof window !== "undefined" ? window.SpriteAtlas : null);
    return Boolean(atlas && typeof atlas.isReady === "function" && atlas.isReady(key));
  }

  function hash2(x, y) {
    return (((x * 374761393 + y * 668265263) ^ (x * y * 1274126177)) >>> 0) % 256;
  }

  // Palettes thématiques des 8 routes (Sanctuaire harmonisé Bleu Nuit & Or v79d)
  const STYLES = {
    prairie: { roadBase: "#cbb17c", roadAlt: "#be9f6a", roadEdge: "#4ade80", post: "#5c3418", gateColor: "rgba(134,239,172,0.52)", gateDeep: "rgba(22,101,52,0.85)", lightIn: "rgba(187,247,208,0.34)", lightMid: "rgba(74,222,128,0.14)", pillBorder: "#4ade80", pillText: "#dcfce7" },
    foret: { roadBase: "#5c4632", roadAlt: "#4b3827", roadEdge: "#34d399", post: "#2e1f14", gateColor: "rgba(16,185,129,0.52)", gateDeep: "rgba(6,78,59,0.88)", lightIn: "rgba(110,231,183,0.32)", lightMid: "rgba(16,185,129,0.14)", pillBorder: "#34d399", pillText: "#d1fae5" },
    marais: { roadBase: "#554b38", roadAlt: "#443c2d", roadEdge: "#84cc16", post: "#262319", gateColor: "rgba(132,204,22,0.48)", gateDeep: "rgba(54,83,20,0.90)", lightIn: "rgba(190,242,100,0.28)", lightMid: "rgba(101,163,13,0.14)", pillBorder: "#84cc16", pillText: "#ecfccb" },
    desert: { roadBase: "#d8aa62", roadAlt: "#c7974f", roadEdge: "#f59e0b", post: "#6e4726", gateColor: "rgba(245,158,11,0.54)", gateDeep: "rgba(146,64,14,0.88)", lightIn: "rgba(253,224,71,0.32)", lightMid: "rgba(245,158,11,0.14)", pillBorder: "#f59e0b", pillText: "#fef3c7" },
    volcan: { roadBase: "#3c2829", roadAlt: "#2f1f21", roadEdge: "#f97316", post: "#1e1617", gateColor: "rgba(249,115,22,0.56)", gateDeep: "rgba(127,29,29,0.92)", lightIn: "rgba(251,146,60,0.48)", lightMid: "rgba(220,38,38,0.22)", pillBorder: "#fb923c", pillText: "#ffedd5" },
    glacier: { roadBase: "#9bc6e5", roadAlt: "#82b4d9", roadEdge: "#e0f2fe", post: "#274c6e", gateColor: "rgba(125,211,252,0.56)", gateDeep: "rgba(12,74,110,0.88)", lightIn: "rgba(186,230,253,0.42)", lightMid: "rgba(56,189,248,0.18)", pillBorder: "#38bdf8", pillText: "#e0f2fe" },
    ruines: { roadBase: "#4f3e6e", roadAlt: "#40315c", roadEdge: "#c084fc", post: "#241936", gateColor: "rgba(168,85,247,0.52)", gateDeep: "rgba(59,7,100,0.90)", lightIn: "rgba(216,180,254,0.36)", lightMid: "rgba(139,92,246,0.18)", pillBorder: "#c084fc", pillText: "#f3e8ff" },
    sanctuaire: { roadBase: "#28355c", roadAlt: "#1c2647", roadEdge: "#facc15", post: "#0f172a", gateColor: "rgba(250,204,21,0.48)", gateDeep: "rgba(15,23,48,0.92)", lightIn: "rgba(254,240,138,0.46)", lightMid: "rgba(96,165,250,0.18)", pillBorder: "#facc15", pillText: "#fefce8" }
  };

  // Matières de transition organiques (débordements herbe, poussière pavé, lisières)
  const BLEND_CFG = {
    prairie:    { spillA: "145,186,88",  spillB: "198,176,108", plazaDust: "110,168,72",  edgeDark: "66,94,38",   edgeAcc: "#86efac", fog: "rgba(38,94,48,0.68)",  stoneTint: "#d5cfa6" },
    foret:      { spillA: "38,78,46",    spillB: "86,66,44",    plazaDust: "42,88,52",    edgeDark: "28,46,30",   edgeAcc: "#34d399", fog: "rgba(12,48,36,0.78)",  stoneTint: "#b2bcab" },
    marais:     { spillA: "72,82,42",    spillB: "56,66,34",    plazaDust: "78,92,46",    edgeDark: "36,42,22",   edgeAcc: "#84cc16", fog: "rgba(32,48,22,0.80)",  stoneTint: "#a8ae92" },
    desert:     { spillA: "218,174,102", spillB: "198,150,82",  plazaDust: "214,166,94",  edgeDark: "138,92,38",  edgeAcc: "#f59e0b", fog: "rgba(146,84,32,0.68)", stoneTint: "#dfc696" },
    volcan:     { spillA: "92,68,52",    spillB: "58,42,40",    plazaDust: "68,48,46",    edgeDark: "28,18,18",   edgeAcc: "#f97316", fog: "rgba(56,18,18,0.84)",  stoneTint: "#9b8c86" },
    glacier:    { spillA: "204,230,248", spillB: "148,196,228", plazaDust: "186,220,246", edgeDark: "68,112,148", edgeAcc: "#bae6fd", fog: "rgba(28,74,112,0.72)", stoneTint: "#cfe2f0" },
    ruines:     { spillA: "110,96,132",  spillB: "78,66,98",    plazaDust: "96,82,120",   edgeDark: "44,34,62",   edgeAcc: "#c084fc", fog: "rgba(42,24,68,0.80)",  stoneTint: "#b5adc6" },
    sanctuaire: { spillA: "46,64,108",   spillB: "112,96,52",   plazaDust: "234,196,88",  edgeDark: "22,32,62",   edgeAcc: "#facc15", fog: "rgba(18,28,58,0.82)",  stoneTint: "#c8cbd8" }
  };

  // Petits papillons & oiseaux de prairie planant près du bocage
  const FLITTERS = [
    { x0: 110, y0: 95, sx: 14, sy: 6, p: 0.3, col: "#fef08a", bird: false },
    { x0: 840, y0: 120, sx: -12, sy: 5, p: 1.8, col: "#f9a8d4", bird: false },
    { x0: 190, y0: 410, sx: 16, sy: -4, p: 2.9, col: "#bae6fd", bird: false },
    { x0: 760, y0: 540, sx: -18, sy: -3, p: 4.1, col: "#f8fafc", bird: true },
    { x0: 480, y0: 260, sx: 20, sy: 4, p: 5.2, col: "#f8fafc", bird: true }
  ];

  // Directions affichées sur les 4 poteaux directionnels de la place centrale
  const SIGN_LABELS = [
    { colors: ["#4ade80", "#84cc16"], dirs: [-1, -1] }, // NO : Prairie & Marais
    { colors: ["#34d399", "#f59e0b"], dirs: [1, 1] },   // NE : Forêt & Désert
    { colors: ["#fb923c", "#c084fc"], dirs: [-1, 0] },  // SO : Volcan & Ruines
    { colors: ["#38bdf8", "#facc15"], dirs: [1, 0] }    // SE : Glacier & Sanctuaire
  ];

  let tileCache = null, tileCacheSig = "", forestCache = null;
  let particles = [], particleSeeded = false;

  function invalidateCache() { tileCache = null; tileCacheSig = ""; forestCache = null; }

  function getReadySig() {
    return [
      hasKey("village.grass"), hasKey("village.plaza"), hasKey("village.sanc_moss"),
      hasKey("village.sanc_floor"), hasKey("d4.sand_0"), hasKey("v5.dark_soil_0"),
      hasKey("g6.snow_0"), hasKey("r7.rune_p_0"), hasKey("d4b.barrel_stack"),
      hasKey("s8.sky_floor_0")
    ].map(b => (b ? "1" : "0")).join("");
  }

  function roundRectPath(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.lineTo(x + w - r, y);
    g.quadraticCurveTo(x + w, y, x + w, y + r);
    g.lineTo(x + w, y + h - r);
    g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    g.lineTo(x + r, y + h);
    g.quadraticCurveTo(x, y + h, x, y + h - r);
    g.lineTo(x, y + r);
    g.quadraticCurveTo(x, y, x + r, y);
    g.closePath();
  }

  function drawBiomeGroundSpill(g, road, TILE) {
    const id = road.id, bc = BLEND_CFG[id] || BLEND_CFG.prairie, e = road.enclave;
    const x0 = e.x0 * TILE, y0 = e.y0 * TILE, x1 = (e.x1 + 1) * TILE, y1 = (e.y1 + 1) * TILE;
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5, hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    g.save();
    g.beginPath(); g.rect(0, 0, g.canvas.width, g.canvas.height); g.rect(7 * TILE, 8 * TILE, 14 * TILE, 14 * TILE); g.clip("evenodd");
    const rx = hw + 26, ry = hh + 22;
    g.save(); g.translate(cx, cy); g.scale(1, ry / rx);
    const gr = g.createRadialGradient(0, 0, Math.max(8, hw * 0.45), 0, 0, rx);
    gr.addColorStop(0, `rgba(${bc.spillB},0.56)`); gr.addColorStop(0.62, `rgba(${bc.spillA},0.34)`); gr.addColorStop(1, `rgba(${bc.spillA},0)`);
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, Math.PI * 2); g.fill(); g.restore();
    const pts = [];
    if (road.dir !== "south") for (let tx = e.x0; tx <= e.x1; tx++) pts.push([tx * TILE + 16, y0 - 4, 1], [tx * TILE + 16, y1 + 4, -1]);
    else for (let ty = e.y0; ty <= e.y1; ty++) pts.push([x0 - 4, ty * TILE + 16, 1], [x1 + 4, ty * TILE + 16, -1]);
    pts.forEach(([px, py, sgn], i) => {
      const h = hash2(Math.round(px) + i * 7, Math.round(py) + e.x0 * 3);
      const ox = (h % 14) - 7, oy = ((h >> 3) % 10) - 5, fx = px + ox + (h % 16) - 8, fy = py + oy + ((h >> 4) % 14) - 7;
      g.fillStyle = `rgba(${i % 2 ? bc.spillB : bc.spillA},${(0.32 + (h % 18) * 0.012).toFixed(2)})`;
      g.beginPath(); g.ellipse(px + ox, py + oy + (road.dir !== "south" ? -sgn * 3 : 0), 14 + (h % 12), 8 + ((h >> 2) % 7), ((h % 7) - 3) * 0.12, 0, Math.PI * 2); g.fill();
      if (id === "prairie") { g.fillStyle = i % 2 ? "#f9a8d4" : "#fef08a"; g.fillRect(fx, fy, 2, 2); g.fillStyle = "#4d7c0f"; g.fillRect(fx + 5, fy + 3, 2, 3); }
      else if (id === "foret") { g.fillStyle = i % 2 ? "#78350f" : "#9a5b25"; g.fillRect(fx, fy, 3, 2); g.fillStyle = "#166534"; g.fillRect(fx + 6, fy + 2, 4, 2); }
      else if (id === "marais") { g.fillStyle = "rgba(77,124,15,0.42)"; g.beginPath(); g.ellipse(fx, fy, 6, 3.5, 0, 0, Math.PI * 2); g.fill(); }
      else if (id === "desert") { g.fillStyle = "rgba(234,192,116,0.58)"; g.fillRect(fx - 3, fy, 9, 2); g.fillStyle = "rgba(180,126,56,0.42)"; g.fillRect(fx + 2, fy + 4, 5, 2); }
      else if (id === "volcan") { g.fillStyle = "rgba(120,88,62,0.46)"; g.beginPath(); g.ellipse(fx, fy, 7, 4, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = "#3b2c2a"; g.fillRect(fx + 3, fy + 2, 3, 2); }
      else if (id === "glacier") { g.fillStyle = "rgba(236,248,255,0.68)"; g.beginPath(); g.ellipse(fx, fy, 6, 3.5, 0, 0, Math.PI * 2); g.fill(); }
      else if (id === "ruines") { g.fillStyle = "#94a3b8"; g.fillRect(fx, fy, 4, 3); g.fillStyle = "rgba(167,139,250,0.45)"; g.fillRect(fx + 5, fy + 3, 2, 2); }
      else { g.fillStyle = "rgba(250,204,21,0.55)"; g.fillRect(fx, fy, 2, 2); g.fillStyle = "rgba(96,165,250,0.40)"; g.fillRect(fx + 5, fy + 2, 2, 2); }
    });
    g.restore();
  }

  const TRIM_COL = { glacier: "rgba(235,248,255,0.72)", desert: "rgba(244,210,136,0.58)", prairie: "rgba(92,148,58,0.52)", foret: "rgba(92,148,58,0.52)", marais: "rgba(74,98,38,0.58)", volcan: "rgba(42,26,26,0.62)", ruines: "rgba(156,144,178,0.52)", sanctuaire: "rgba(234,196,88,0.42)" };
  function drawNaturalLaneEdge(g, road, x, y, TILE, hub) {
    const px = x * TILE, py = y * TILE, h = hash2(x * 13 + 3, y * 17 + 5), bc = BLEND_CFG[road.id] || BLEND_CFG.prairie;
    const isOpen = (nx, ny) => !hub.getRoadAtLane(nx, ny) && !hub.isPlazaTile(nx, ny) && !hub.getRoadAtGate(nx, ny);
    const drawTrim = (hz, s) => {
      g.fillStyle = `rgba(${bc.edgeDark},0.20)`;
      if (hz) g.fillRect(px, s < 0 ? py : py + TILE - 3, TILE, 3); else g.fillRect(s < 0 ? px : px + TILE - 3, py, 3, TILE);
      g.fillStyle = TRIM_COL[road.id] || TRIM_COL.prairie;
      for (let i = 0; i < 3; i++) {
        const sh = hash2(x + i * 5, y + (s > 0 ? 11 : 3)); if (sh % 3 === 2) continue;
        const pos = 4 + i * 10 + (sh % 4), w = 4 + (sh % 5), t = 2 + (sh % 2);
        if (hz) g.fillRect(px + pos, s < 0 ? py - 1 : py + TILE - t, w, t + 1); else g.fillRect(s < 0 ? px - 1 : px + TILE - t, py + pos, t + 1, w);
      }
      if (h % 4 === 0) { g.fillStyle = bc.edgeAcc; g.globalAlpha = 0.28; if (hz) g.fillRect(px + (h % 20) + 4, s < 0 ? py + 1 : py + TILE - 3, 2, 2); else g.fillRect(s < 0 ? px + 1 : px + TILE - 3, py + (h % 20) + 4, 2, 2); g.globalAlpha = 1; }
    };
    if (road.dir !== "south") {
      if (isOpen(x, y - 1) && !hub.isNorthYardTile(x, y - 1)) drawTrim(true, -1);
      if (isOpen(x, y + 1) && !hub.isBelvedereTile(x, y + 1)) drawTrim(true, 1);
    } else {
      if (isOpen(x - 1, y) && !hub.isBelvedereTile(x - 1, y)) drawTrim(false, -1);
      if (isOpen(x + 1, y) && !hub.isBelvedereTile(x + 1, y)) drawTrim(false, 1);
    }
  }

  function drawEnclaveTile(g, road, x, y, isLane, TILE, hub, skipEdge) {
    const id = road.id, px = x * TILE, py = y * TILE, h = hash2(x, y), bc = BLEND_CFG[id] || BLEND_CFG.prairie, e = road.enclave;
    const og = (nx, ny) => !hub.isPlazaTile(nx, ny) && !hub.getRoadAtEnclave(nx, ny) && !hub.getRoadAtGate(nx, ny) && !hub.isBelvedereTile(nx, ny);
    const oN = !isLane && y === e.y0 && og(x, y - 1), oS = !isLane && y === e.y1 && og(x, y + 1);
    const oW = !isLane && x === e.x0 && og(x - 1, y), oE = !isLane && x === e.x1 && og(x + 1, y);
    const hasOrg = oN || oS || oW || oE;
    if (hasOrg) {
      const m = 4 + (h % 5), wv = 3 + ((h >> 2) % 6), t = oN ? m : 0, b = oS ? m : 0, l = oW ? m : 0, r = oE ? m : 0;
      g.save(); g.beginPath();
      g.moveTo(px + l + (oN && oW ? 5 : 0), py + t);
      if (oN) g.quadraticCurveTo(px + 16, py + t + (h % 2 ? wv * 0.8 : -wv * 0.6), px + TILE - r - (oN && oE ? 5 : 0), py + t); else g.lineTo(px + TILE - r, py + t);
      if (oN && oE) g.quadraticCurveTo(px + TILE - r, py + t, px + TILE - r, py + t + 5);
      if (oE) g.quadraticCurveTo(px + TILE - r + (h % 3 ? -wv * 0.7 : wv * 0.5), py + 16, px + TILE - r, py + TILE - b - (oS && oE ? 5 : 0)); else g.lineTo(px + TILE - r, py + TILE - b);
      if (oS && oE) g.quadraticCurveTo(px + TILE - r, py + TILE - b, px + TILE - r - 5, py + TILE - b);
      if (oS) g.quadraticCurveTo(px + 16, py + TILE - b + (h % 2 ? -wv * 0.8 : wv * 0.6), px + l + (oS && oW ? 5 : 0), py + TILE - b); else g.lineTo(px + l, py + TILE - b);
      if (oS && oW) g.quadraticCurveTo(px + l, py + TILE - b, px + l, py + TILE - b - 5);
      if (oW) g.quadraticCurveTo(px + l + (h % 3 ? wv * 0.7 : -wv * 0.5), py + 16, px + l, py + t + (oN && oW ? 5 : 0)); else g.lineTo(px + l, py + t);
      if (oN && oW) g.quadraticCurveTo(px + l, py + t, px + l + 5, py + t);
      g.closePath(); g.clip();
    }

    if (id === "prairie") {
      if (isLane) {
        g.fillStyle = h % 2 ? "#ccb076" : "#d8bc82"; g.fillRect(px, py, TILE, TILE);
        g.fillStyle = "rgba(134,239,172,0.14)"; g.fillRect(px, py, TILE, TILE);
        if (h % 3 === 0) { g.fillStyle = "#b5965d"; g.fillRect(px + (h % 18) + 4, py + ((h * 3) % 18) + 4, 4, 3); }
        if (h % 5 === 0) { g.fillStyle = "#efe0b4"; g.fillRect(px + ((h * 7) % 20) + 4, py + (h % 16) + 6, 3, 2); }
      } else {
        if (!drawAtlas(g, h % 5 === 0 ? "village.grass_flower" : "village.grass", px, py, TILE, TILE)) { g.fillStyle = h % 2 ? "#62a13e" : "#6db047"; g.fillRect(px, py, TILE, TILE); }
        if (h % 5 === 0) { g.fillStyle = "#fef08a"; g.fillRect(px + 8, py + 12, 3, 3); g.fillStyle = "#f472b6"; g.fillRect(px + 20, py + 22, 3, 3); }
      }
    } else if (id === "foret") {
      if (isLane) {
        g.fillStyle = h % 2 ? "#56402c" : "#634b35"; g.fillRect(px, py, TILE, TILE);
        g.fillStyle = "rgba(16,185,129,0.10)"; g.fillRect(px, py, TILE, TILE);
        if (h % 2 === 0) { g.fillStyle = "#463222"; g.fillRect(px + (h % 18) + 4, py + ((h * 5) % 18) + 4, 5, 3); }
        if (h % 4 === 0) { g.fillStyle = "#34d399"; g.fillRect(px + ((h * 3) % 20) + 5, py + (h % 18) + 5, 2, 2); }
      } else {
        if (!drawAtlas(g, "village.sanc_moss", px, py, TILE, TILE)) { g.fillStyle = h % 2 ? "#184c2f" : "#1f5a38"; g.fillRect(px, py, TILE, TILE); }
        g.fillStyle = "rgba(16,185,129,0.16)"; g.fillRect(px, py, TILE, TILE);
        if (h % 3 === 0) { g.fillStyle = "#6ee7b7"; g.fillRect(px + 10, py + 18, 2, 2); }
      }
    } else if (id === "marais") {
      if (drawAtlas(g, isLane ? "village.path" : "village.sanc_moss", px, py, TILE, TILE)) { g.fillStyle = isLane ? "rgba(63,72,38,0.46)" : "rgba(62,72,22,0.50)"; g.fillRect(px, py, TILE, TILE); }
      else { g.fillStyle = isLane ? "#4b4e32" : (h % 2 ? "#313c21" : "#3b4728"); g.fillRect(px, py, TILE, TILE); }
      if (isLane) for (let bx = 0; bx < TILE; bx += 8) { g.fillStyle = (bx / 8) % 2 ? "#4b3926" : "#5a4630"; g.fillRect(px + bx, py + 2, 7, TILE - 4); g.fillStyle = "rgba(0,0,0,0.22)"; g.fillRect(px + bx + 7, py + 2, 1, TILE - 4); }
      else { g.fillStyle = "rgba(77,124,15,0.46)"; g.beginPath(); g.ellipse(px + 16, py + 16, 11, 7, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = "rgba(190,242,100,0.24)"; g.fillRect(px + 10, py + 13, 8, 2); }
    } else if (id === "desert") {
      if (!drawAtlas(g, isLane ? "d4.ochre_0" : "d4.sand_" + (h % 4), px, py, TILE, TILE)) {
        g.fillStyle = isLane ? "#d8aa62" : (h % 2 ? "#d1a65b" : "#dfb971"); g.fillRect(px, py, TILE, TILE);
        g.fillStyle = "rgba(180,108,34,0.20)"; g.fillRect(px + (h % 10), py + 8 + (h % 5), 14, 2); g.fillRect(px + ((h * 3) % 12), py + 22, 12, 2);
        g.fillStyle = "rgba(255,244,206,0.28)"; g.fillRect(px + (h % 10), py + 6 + (h % 5), 10, 1);
      }
      if (isLane) { g.fillStyle = "rgba(254,243,199,0.16)"; g.fillRect(px, py, TILE, TILE); g.fillStyle = "rgba(180,83,9,0.16)"; g.fillRect(px + 6, py + (h % 16) + 6, 12, 2); }
      else if (h % 3 === 0) { g.fillStyle = "rgba(180,83,9,0.18)"; g.fillRect(px + 5, py + 14, 14, 2); }
    } else if (id === "volcan") {
      const k = isLane ? "v5.ash_plat_0" : (h % 3 === 0 ? "v5.ash_rose_0" : "v5.dark_soil_" + (h % 2));
      if (!drawAtlas(g, k, px, py, TILE, TILE)) { g.fillStyle = isLane ? "#3c2829" : (h % 2 ? "#241315" : "#2e1a1b"); g.fillRect(px, py, TILE, TILE); }
      g.fillStyle = isLane ? "rgba(52,18,18,0.38)" : "rgba(74,22,20,0.44)"; g.fillRect(px, py, TILE, TILE);
      if (isLane) { g.fillStyle = "rgba(30,22,23,0.42)"; g.fillRect(px + 2, py + 2, 13, 12); g.fillRect(px + 17, py + 16, 13, 13); if (h % 3 === 0) { g.fillStyle = "rgba(249,115,22,0.30)"; g.fillRect(px + 15, py + 6, 2, 18); } }
      else { g.fillStyle = "#991b1b"; g.fillRect(px + 5, py + 13, 12, 3); g.fillRect(px + 14, py + 11, 3, 9); g.fillStyle = "#f97316"; g.fillRect(px + 6, py + 14, 10, 2); g.fillRect(px + 15, py + 12, 2, 7); g.fillStyle = "#fde047"; g.fillRect(px + 9, py + 14, 4, 1); }
    } else if (id === "glacier") {
      if (!drawAtlas(g, isLane ? "g6.f_ice_0" : "g6.snow_" + (h % 2), px, py, TILE, TILE)) { g.fillStyle = isLane ? "#9bc6e5" : (h % 2 ? "#bcdbf0" : "#cfe7f7"); g.fillRect(px, py, TILE, TILE); }
      if (isLane) { g.fillStyle = "rgba(224,242,254,0.20)"; g.fillRect(px, py, TILE, TILE); g.fillStyle = "rgba(255,255,255,0.42)"; g.fillRect(px + 4, py + 8, 12, 2); g.fillRect(px + 16, py + 20, 10, 2); g.fillStyle = "rgba(56,189,248,0.24)"; g.fillRect(px + 2, py + 16, 10, 1); g.fillRect(px + 18, py + 6, 9, 1); }
      else { g.fillStyle = "rgba(224,242,254,0.52)"; g.fillRect(px + 6, py + 12, 10, 3); g.fillRect(px + 18, py + 22, 6, 2); g.fillStyle = "rgba(56,189,248,0.24)"; g.fillRect(px + 4, py + 20, 8, 1); if (h % 4 === 0) drawAtlas(g, "g6.snow_speck_" + (h % 4), px + 8, py + 8, 16, 16); }
    } else if (id === "ruines") {
      if (!drawAtlas(g, isLane ? "village.sanc_arena" : "village.sanc_floor", px, py, TILE, TILE)) { g.fillStyle = isLane ? "#3a2d5a" : (h % 2 ? "#271d3d" : "#2e2447"); g.fillRect(px, py, TILE, TILE); }
      g.fillStyle = isLane ? "rgba(139,92,246,0.18)" : "rgba(124,58,237,0.14)"; g.fillRect(px, py, TILE, TILE);
      g.strokeStyle = "rgba(167,139,250,0.18)"; g.lineWidth = 1; g.strokeRect(px + 1, py + 1, TILE - 2, TILE - 2);
    } else {
      if (!drawAtlas(g, (isLane ? "s8.gold_floor_" : "s8.sky_floor_") + (h % 3), px, py, TILE, TILE)) { g.fillStyle = isLane ? "#28355c" : (h % 2 ? "#121b33" : "#16213d"); g.fillRect(px, py, TILE, TILE); }
      g.fillStyle = isLane ? "rgba(250,204,21,0.14)" : "rgba(15,23,48,0.30)"; g.fillRect(px, py, TILE, TILE);
      g.strokeStyle = "rgba(250,204,21,0.22)"; g.lineWidth = 1; g.strokeRect(px + 1, py + 1, TILE - 2, TILE - 2);
    }
    if (isLane && !skipEdge) drawNaturalLaneEdge(g, road, x, y, TILE, hub);
    else if (!isLane && h % 3 === 0) { g.fillStyle = bc.edgeAcc; g.globalAlpha = 0.16; g.fillRect(px + 6, py + 6, 2, 2); g.fillRect(px + 22, py + 20, 2, 2); g.globalAlpha = 1; }
    if (hasOrg) {
      g.restore(); g.fillStyle = "rgba(76,128,46,0.62)";
      if (oN) { g.fillRect(px + 6 + (h % 10), py + 2, 5, 3); g.fillRect(px + 18, py + 4, 4, 2); }
      if (oS) { g.fillRect(px + 5 + (h % 10), py + TILE - 5, 5, 3); g.fillRect(px + 19, py + TILE - 6, 4, 2); }
      if (oW) g.fillRect(px + 2, py + 8 + (h % 10), 3, 5);
      if (oE) g.fillRect(px + TILE - 5, py + 9 + (h % 10), 3, 5);
    }
  }

  function drawPlazaToBiomeTransition(g, road, TILE) {
    const bc = BLEND_CFG[road.id] || BLEND_CFG.prairie;
    const stone = (sx, sy, sw, sh, shd) => { g.fillStyle = "rgba(62,52,38,0.34)"; g.fillRect(sx, sy + 1, sw, sh); g.fillStyle = shd ? bc.stoneTint : "#cfc09d"; g.fillRect(sx, sy, sw, sh - 1); g.fillStyle = "rgba(255,250,235,0.42)"; g.fillRect(sx + 1, sy, Math.max(1, sw - 2), 2); };
    const cairn = (cx, cy) => { g.fillStyle = "rgba(24,24,24,0.32)"; g.beginPath(); g.ellipse(cx, cy + 4, 7, 3, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = "#6e675d"; g.beginPath(); g.ellipse(cx, cy + 1, 6, 4, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = "#9c9385"; g.beginPath(); g.ellipse(cx - 1, cy - 2, 4.5, 3, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = bc.edgeAcc; g.fillRect(cx - 2, cy - 4, 3, 2); };
    const st = [[2,-22,11,14,1],[3,-3,12,12,0],[2,13,10,11,1],[15,-14,10,11,0],[17,6,9,10,1],[28,-6,8,9,1],[35,9,6,7,0]];
    if (road.dir === "west" || road.dir === "east") {
      const sgn = road.dir === "west" ? -1 : 1, ex = road.dir === "west" ? 7 * TILE : 21 * TILE, my = (road.triggers[0][1] + 1) * TILE;
      const pg = g.createLinearGradient(ex, my, ex - sgn * 28, my); pg.addColorStop(0, `rgba(${bc.plazaDust},0.46)`); pg.addColorStop(1, `rgba(${bc.plazaDust},0)`);
      g.fillStyle = pg; g.fillRect(sgn < 0 ? ex : ex - 28, my - TILE + 2, 28, TILE * 2 - 4);
      for (let i = 0; i < 6; i++) { const h = hash2(ex + i * 7, my + i * 11); g.fillStyle = `rgba(${bc.plazaDust},0.42)`; g.fillRect(ex - sgn * (4 + (h % 18)), my - 22 + (h % 44), 4 + (h % 4), 2 + (h % 2)); }
      st.forEach(([d, oy, w, h, sh]) => stone(sgn < 0 ? ex - d - w : ex + d, my + oy, w, h, sh));
      cairn(ex + sgn * 2, my - TILE - 2); cairn(ex + sgn * 2, my + TILE + 2);
    } else {
      const mx = (road.triggers[0][0] + 1) * TILE, ey = 22 * TILE;
      const pg = g.createLinearGradient(mx, ey, mx, ey - 28); pg.addColorStop(0, `rgba(${bc.plazaDust},0.46)`); pg.addColorStop(1, `rgba(${bc.plazaDust},0)`);
      g.fillStyle = pg; g.fillRect(mx - TILE + 2, ey - 28, TILE * 2 - 4, 28);
      for (let i = 0; i < 6; i++) { const h = hash2(mx + i * 9, ey + i * 5); g.fillStyle = `rgba(${bc.plazaDust},0.42)`; g.fillRect(mx - 22 + (h % 44), ey - 4 - (h % 18), 3 + (h % 3), 3 + (h % 2)); }
      st.forEach(([d, oy, w, h, sh]) => stone(mx + oy, ey + d, h, w, sh));
      cairn(mx - TILE - 2, ey + 2); cairn(mx + TILE + 2, ey + 2);
    }
  }

  function drawSeparatorReliefs(g, TILE) {
    [[0,6,12,"72,96,52","60,68,38"],[0,6,17,"54,58,36","58,38,34"],[21,27,12,"44,82,48","194,154,88"],[21,27,17,"194,150,88","156,198,228"]].forEach(([x0,x1,y,cA,cB]) => {
      const cx = (x0 + x1 + 1) * 0.5 * TILE, cy = (y + 0.5) * TILE, rx = (x1 - x0 + 1) * 0.52 * TILE;
      g.save(); g.translate(cx, cy); g.scale(1, 0.22);
      const gr = g.createRadialGradient(0, 0, rx * 0.2, 0, 0, rx);
      gr.addColorStop(0, "rgba(48,44,38,0.44)"); gr.addColorStop(0.65, `rgba(${cA},0.28)`); gr.addColorStop(1, `rgba(${cB},0)`);
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, Math.PI * 2); g.fill(); g.restore();
    });
    [11, 16].forEach((sx, i) => {
      const cx = (sx + 0.5) * TILE, cy = 23.6 * TILE, ry = 1.65 * TILE;
      g.save(); g.translate(cx, cy); g.scale(0.36, 1);
      const gr = g.createRadialGradient(0, 0, 6, 0, 0, ry);
      gr.addColorStop(0, i ? "rgba(46,66,52,0.34)" : "rgba(62,56,74,0.34)"); gr.addColorStop(1, "rgba(42,58,52,0)");
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, ry, 0, Math.PI * 2); g.fill(); g.restore();
    });
  }

  function drawGateFade(g, road, TILE, hub) {
    const gr = road.gateRect, bc = BLEND_CFG[road.id] || BLEND_CFG.prairie, st = STYLES[road.id] || STYLES.prairie;
    for (let y = gr.y0; y <= gr.y1; y++) for (let x = gr.x0; x <= gr.x1; x++) drawEnclaveTile(g, road, x, y, true, TILE, hub, true);
    const x = gr.x0 * TILE, y = gr.y0 * TILE, w = (gr.x1 - gr.x0 + 1) * TILE, h = (gr.y1 - gr.y0 + 1) * TILE;
    const grad = road.dir === "west" ? g.createLinearGradient(x + w, y, x, y) : road.dir === "east" ? g.createLinearGradient(x, y, x + w, y) : g.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, "rgba(0,0,0,0)"); grad.addColorStop(0.65, bc.fog); grad.addColorStop(1, st.gateDeep);
    g.fillStyle = grad; g.fillRect(x, y, w, h);
  }

  function drawBelvedereCliff(g, TILE) {
    // Vallée verdoyante brumeuse au sud du Belvédère (x=12..15, y=26..28)
    const x0 = 11.5 * TILE, y0 = 25.5 * TILE, vw = 5 * TILE, vh = 3.5 * TILE;
    const vg = g.createLinearGradient(x0, y0, x0, y0 + vh);
    vg.addColorStop(0, "#3b6b4c");
    vg.addColorStop(0.55, "#5d8c68");
    vg.addColorStop(1, "#9cc2a8");
    g.fillStyle = vg; g.fillRect(x0, y0, vw, vh);
    g.fillStyle = "rgba(45,84,58,0.45)";
    g.beginPath(); g.ellipse(x0 + 36, y0 + vh - 22, 62, 22, 0, Math.PI, 0); g.fill();
    g.beginPath(); g.ellipse(x0 + vw - 30, y0 + vh - 16, 56, 24, 0, Math.PI, 0); g.fill();
    g.fillStyle = "rgba(220,252,231,0.22)";
    g.fillRect(x0, y0 + vh - 22, vw, 10);

    // Escarpement rocheux de soutien sous le Belvédère (y=25..26, x=12..15)
    const cx = 12 * TILE, cy = 25 * TILE + 4, cw = 4 * TILE;
    g.fillStyle = "#64748b"; g.fillRect(cx, cy, cw, 16);
    g.fillStyle = "#475569"; g.fillRect(cx, cy + 16, cw, 28);
    g.fillStyle = "#334155";
    for (let rx = cx + 8; rx < cx + cw; rx += 16) {
      g.fillRect(rx, cy + 6, 2, 34);
      g.fillRect(rx - 6, cy + 20, 14, 2);
    }
    g.fillStyle = "#94a3b8"; g.fillRect(cx, cy, cw, 4);
    g.fillStyle = "#2e6f3e";
    [cx + 12, cx + 38, cx + 84, cx + 110].forEach(lx => {
      g.fillRect(lx, cy + 3, 5, 14); g.fillRect(lx + 1, cy + 15, 3, 8);
    });
  }

  function ensureTileCache(hub) {
    const sig = getReadySig();
    if (tileCache && tileCacheSig === sig) return tileCache;

    const { W, H: MAP_H, TILE, ROADS, isPlazaTile, isNorthAvenueTile, isNorthYardTile, isBelvedereTile, getRoadAtEnclave, getRoadAtLane } = hub;
    const c = document.createElement("canvas");
    c.width = W * TILE; c.height = MAP_H * TILE;
    const g = c.getContext("2d");
    g.imageSmoothingEnabled = false;

    // 1. Fond prairie verdoyante intégral
    for (let y = 0; y < MAP_H; y++) {
      for (let x = 0; x < W; x++) {
        const px = x * TILE, py = y * TILE, h = hash2(x, y);
        const k = (h % 7 === 0) ? "village.grass_flower" : "village.grass";
        if (!drawAtlas(g, k, px, py, TILE, TILE)) {
          g.fillStyle = ((x + y) % 2 === 0) ? "#5fa042" : "#56933c";
          g.fillRect(px, py, TILE, TILE);
          if (h % 8 === 0) { g.fillStyle = "#79be55"; g.fillRect(px + 9, py + 11, 3, 3); }
        }
      }
    }

    // 2. Vallée & falaise panoramique au sud du Belvédère + talus séparateurs
    drawBelvedereCliff(g, TILE);
    drawSeparatorReliefs(g, TILE);

    // 2b. Débordements organiques de sol des 8 biomes dans la pelouse
    for (const r of ROADS) drawBiomeGroundSpill(g, r, TILE);

    // 3. Enclaves et 8 accès thématiques courts
    for (let y = 0; y < MAP_H; y++) {
      for (let x = 0; x < W; x++) {
        const isStone = isPlazaTile(x, y) || isNorthAvenueTile(x, y) || isNorthYardTile(x, y) || isBelvedereTile(x, y);
        if (isStone) continue;
        const laneRoad = getRoadAtLane(x, y);
        const encRoad = getRoadAtEnclave(x, y);
        if (laneRoad) drawEnclaveTile(g, laneRoad, x, y, true, TILE, hub);
        else if (encRoad) drawEnclaveTile(g, encRoad, x, y, false, TILE, hub);
      }
    }

    // 4. Grande esplanade octogonale, allée Nord, parvis & Belvédère pavés
    for (let y = 0; y < MAP_H; y++) {
      for (let x = 0; x < W; x++) {
        const isStone = isPlazaTile(x, y) || isNorthAvenueTile(x, y) || isNorthYardTile(x, y) || isBelvedereTile(x, y);
        if (!isStone) continue;
        const px = x * TILE, py = y * TILE, h = hash2(x, y);
        if (!drawAtlas(g, "village.plaza", px, py, TILE, TILE)) {
          g.fillStyle = ((x + y) % 2 === 0) ? "#dcd0b0" : "#cfc09d";
          g.fillRect(px, py, TILE, TILE);
        }
        const adjStone = (nx, ny) => isPlazaTile(nx, ny) || isNorthAvenueTile(nx, ny) || isNorthYardTile(nx, ny) || isBelvedereTile(nx, ny) || Boolean(getRoadAtLane(nx, ny));
        const adjEnc = (nx, ny) => Boolean(getRoadAtEnclave(nx, ny));
        [[0,-1,"rgba(182,174,154,0.55)","#c8bfa8","rgba(82,76,68,0.42)",0,0,TILE,2,0,2,TILE,2,4,0,5,2],[0,1,"rgba(148,142,126,0.55)","#9e9784","rgba(62,58,52,0.48)",0,TILE-4,TILE,2,0,TILE-2,TILE,2,4,TILE-2,5,2],[-1,0,"rgba(176,168,148,0.55)","#bcb39c","rgba(82,76,68,0.42)",0,0,2,TILE,2,0,2,TILE,0,4,2,5],[1,0,"rgba(138,132,118,0.55)","#8f8876","rgba(62,58,52,0.48)",TILE-4,0,2,TILE,TILE-2,0,2,TILE,TILE-2,4,2,5]].forEach(([dx,dy,ec,sc,dc,x1,y1,w1,h1,x2,y2,w2,h2,mx,my,mw,mh]) => {
          if (adjStone(x + dx, y + dy)) return;
          g.fillStyle = adjEnc(x + dx, y + dy) ? ec : sc; g.fillRect(px + x1, py + y1, w1, h1);
          g.fillStyle = dc; g.fillRect(px + x2, py + y2, w2, h2);
          if (h % 2 === 0) { g.fillStyle = "rgba(74,124,52,0.45)"; g.fillRect(px + (dx ? mx : (h % 18) + mx), py + (dy ? my : (h % 18) + my), mw, mh); }
        });
        // Fines bordures dorées le long de l'allée Nord
        if (x === 12 && y >= 2 && y <= 7) {
          g.fillStyle = "rgba(82,66,42,0.42)"; g.fillRect(px, py, 3, TILE);
          if (y % 2 === 0) { g.fillStyle = "#f59e0b"; g.fillRect(px + 1, py + 13, 2, 4); }
        }
        if (x === 15 && y >= 2 && y <= 7) {
          g.fillStyle = "rgba(82,66,42,0.42)"; g.fillRect(px + TILE - 3, py, 3, TILE);
          if (y % 2 === 0) { g.fillStyle = "#f59e0b"; g.fillRect(px + TILE - 3, py + 13, 2, 4); }
        }
        // Rambarde de pierre sculptée au bord sud du Belvédère
        if (y === 24 && x >= 12 && x <= 15) {
          g.fillStyle = "#e2e8f0"; g.fillRect(px + 1, py + TILE - 7, TILE - 2, 3);
          g.fillStyle = "#64748b"; g.fillRect(px + 4, py + TILE - 5, 4, 4); g.fillRect(px + TILE - 8, py + TILE - 5, 4, 4);
        }
      }
    }

    // Cadre pavé décoratif adouci sur l'esplanade (x=8..19, y=9..20)
    g.save();
    g.strokeStyle = "rgba(120,82,36,0.22)"; g.lineWidth = 2;
    g.strokeRect(8 * TILE + 2, 9 * TILE + 2, 12 * TILE - 4, 12 * TILE - 4);
    g.strokeStyle = "rgba(250,204,21,0.16)"; g.lineWidth = 1;
    g.strokeRect(8 * TILE + 6, 9 * TILE + 6, 12 * TILE - 12, 12 * TILE - 12);
    g.restore();

    // 5. Sorties fondues (texture prolongée + brume douce) & dalles de passage progressives
    for (const r of ROADS) {
      drawGateFade(g, r, TILE, hub);
      drawPlazaToBiomeTransition(g, r, TILE);
    }

    // 6. Grand médaillon Étoile / Rose des Vents centré (14*T, 15*T) + rayons gravés discrets
    const rcx = 14 * TILE, rcy = 15 * TILE;
    g.save();
    ROADS.forEach(r => {
      const st = STYLES[r.id] || STYLES.prairie;
      let sx, sy;
      if (r.dir === "west") { sx = 7 * TILE; sy = (r.triggers[0][1] + 1) * TILE; }
      else if (r.dir === "east") { sx = 21 * TILE; sy = (r.triggers[0][1] + 1) * TILE; }
      else { sx = (r.triggers[0][0] + 1) * TILE; sy = 22 * TILE; }
      const ang = Math.atan2(sy - rcy, sx - rcx);
      const x1 = rcx + Math.cos(ang) * 76, y1 = rcy + Math.sin(ang) * 76;
      const x2 = r.dir === "south" ? sx : sx + (r.dir === "west" ? 18 : -18);
      const y2 = r.dir === "south" ? sy - 18 : sy;
      g.strokeStyle = "rgba(100,74,42,0.22)"; g.lineWidth = 3;
      g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
      g.strokeStyle = st.roadEdge; g.globalAlpha = 0.24; g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
      // Petit losange gravé discret à mi-distance
      const mx = (x1 + x2) * 0.5, my = (y1 + y2) * 0.5;
      g.globalAlpha = 0.30; g.fillStyle = st.roadEdge;
      g.beginPath(); g.moveTo(mx, my - 3); g.lineTo(mx + 3, my); g.lineTo(mx, my + 3); g.lineTo(mx - 3, my); g.closePath(); g.fill();
      g.globalAlpha = 1;
    });

    g.fillStyle = "rgba(30,41,59,0.18)";
    g.beginPath(); g.arc(rcx, rcy, 76, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "rgba(120,82,36,0.42)"; g.lineWidth = 1.5;
    g.beginPath(); g.arc(rcx, rcy, 76, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = "rgba(120,82,36,0.65)"; g.lineWidth = 3;
    g.beginPath(); g.arc(rcx, rcy, 68, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = "rgba(250,204,21,0.82)"; g.lineWidth = 2;
    g.beginPath(); g.arc(rcx, rcy, 54, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = "rgba(148,163,184,0.45)"; g.lineWidth = 1.2;
    g.beginPath(); g.arc(rcx, rcy, 36, 0, Math.PI * 2); g.stroke();
    for (let i = 0; i < 16; i++) {
      const a = (Math.PI * 2 * i) / 16;
      const len = i % 4 === 0 ? 62 : (i % 2 === 0 ? 48 : 26);
      g.fillStyle = i % 4 === 0 ? "rgba(217,119,6,0.90)" : (i % 2 === 0 ? "rgba(51,65,85,0.74)" : "rgba(148,163,184,0.48)");
      g.beginPath();
      g.moveTo(rcx + Math.cos(a) * len, rcy + Math.sin(a) * len);
      g.lineTo(rcx + Math.cos(a + 0.24) * 11, rcy + Math.sin(a + 0.24) * 11);
      g.lineTo(rcx + Math.cos(a - 0.24) * 11, rcy + Math.sin(a - 0.24) * 11);
      g.closePath(); g.fill();
    }
    g.fillStyle = "#b45309"; g.beginPath(); g.arc(rcx, rcy, 10, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#facc15"; g.beginPath(); g.arc(rcx, rcy, 7, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#fef9c3"; g.beginPath(); g.arc(rcx, rcy, 3, 0, Math.PI * 2); g.fill();
    g.font = "900 10px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = "#451a03";
    g.fillText("N", rcx, rcy - 84); g.fillText("S", rcx, rcy + 85);
    g.fillText("O", rcx - 85, rcy); g.fillText("E", rcx + 85, rcy);
    g.restore();

    // 7. Parterres fleuris non-bloquants & dalles runiques de l'accès Ruines
    const beds = [
      [12, 4, "village.flowerbed_w"], [15, 4, "village.flowerbed_b"],
      [12, 9, "village.flowerbed_b"], [15, 9, "village.flowerbed_p"],
      [12, 20, "village.flowerbed_r"], [15, 20, "village.flowerbed_w"],
      [8, 12, "village.flowerbed_p"], [19, 12, "village.flowerbed_b"],
      [8, 17, "village.flowerbed_r"], [19, 17, "village.flowerbed_w"]
    ];
    beds.forEach(([bx, by, key]) => drawAtlas(g, key, bx * TILE + 3, by * TILE + 3, 26, 26));
    drawAtlas(g, "r7.rune_p_0", 8 * TILE + 6, 24 * TILE + 6, 20, 20);
    drawAtlas(g, "r7.rune_p_2", 9 * TILE + 6, 25 * TILE + 6, 20, 20);

    tileCache = c; tileCacheSig = sig;
    return tileCache;
  }

  function ensureForestDecor(hub) {
    if (forestCache) return forestCache;
    const { W, H: MAP_H, TILE, isLandTile, getRoadAtEnclave, getRoadAtGate } = hub;
    const list = [];
    for (let y = 0; y < MAP_H; y++) {
      for (let x = 0; x < W; x++) {
        // Exclure la vallée panoramique du Sud et la bordure de l'Arche Nord
        if (x >= 11 && x <= 16 && y >= 25) continue;
        if (x >= 11 && x <= 16 && y <= 1) continue;
        if (isLandTile(x, y) || getRoadAtEnclave(x, y) || getRoadAtGate(x, y)) continue;
        const isSepW = (y === 12 || y === 17) && x <= 6;
        const isSepE = (y === 12 || y === 17) && x >= 21;
        const isNorthBenchClear = y === 6 && ((x >= 9 && x <= 11) || (x >= 16 && x <= 18));
        const isSouthSep = y >= 23 && (x === 11 || x === 16);
        const isChamfer = (x === 7 || x === 20) && (y === 8 || y === 21);
        const h = hash2(x * 3 + 7, y * 5 + 11), mod = h % 11;

        if (isSepW || isSepE) {
          const rid = isSepW ? (y === 12 ? "pm" : "mv") : (y === 12 ? "fd" : "dg");
          const isOuter = x <= 1 || x >= 26;
          if (rid === "pm") list.push({ x, y, kind: isOuter ? "tree" : "relief", rType: "mossRock", key: isOuter ? "village.sanc_tree_a" : (x % 2 === 0 ? "village.bush" : ""), sy: (y + 0.88) * TILE });
          else if (rid === "mv") list.push({ x, y, kind: "relief", rType: "basalt", key: x % 2 === 0 ? "v5.rock_ash_0" : "", sy: (y + 0.88) * TILE });
          else if (rid === "fd") list.push({ x, y, kind: "relief", rType: isOuter ? "sandPalm" : "sandRock", key: isOuter ? "d4.palm_a" : (x % 2 === 0 ? "d4.spire_a" : ""), sy: (y + 0.88) * TILE });
          else list.push({ x, y, kind: "relief", rType: x >= 25 ? "icePine" : "iceRock", key: x >= 25 ? "g6.pine_round_a" : "", sy: (y + 0.88) * TILE });
          continue;
        }
        if (isSouthSep) {
          if (x === 11 && y === 23) list.push({ x, y, kind: "relief", rType: "mossRock", key: "village.sanc_pillar_broken", sy: (y + 0.88) * TILE });
          else if (y === 24) list.push({ x, y, kind: "bush", key: x === 11 ? "village.bush" : "village.bush_pink", sy: (y + 0.85) * TILE });
          else list.push({ x, y, kind: "relief", rType: "mossRock", key: x === 11 ? "village.bush" : "village.flowerbed_w", sy: (y + 0.88) * TILE });
          continue;
        }
        if (isNorthBenchClear || isChamfer || (y === 22 && (x === 11 || x === 16))) {
          if (!isNorthBenchClear && !(y === 22 && (x === 11 || x === 16)) && mod <= 6) {
            list.push({ x, y, kind: mod <= 4 ? "bush" : "flower", key: mod <= 4 ? (h % 2 === 0 ? "village.bush_pink" : "village.bush") : "village.flowerbed_w", sy: (y + 0.82) * TILE });
          }
          continue;
        }
        // Ne pas masquer les 4 poteaux directionnels par un arbre au sud
        if ((hub.SIGNPOSTS || []).some(([sx, sy]) => Math.abs(x - sx) <= 1 && y === sy + 1)) continue;
        if (mod <= 3) {
          const k = (h % 5 === 0) ? "village.garden_tree_blossom" : ((h % 7 === 0) ? "village.garden_tree_gold" : ((h % 2 === 0) ? "village.tree_fdr_a" : "village.tree_fdr_b"));
          list.push({ x, y, kind: "tree", key: k, sy: (y + 0.90) * TILE });
        } else if (mod === 4 || mod === 5) {
          const k = (h % 3 === 0) ? "village.bush_pink" : ((h % 2 === 0) ? "village.bush_blue" : "village.bush");
          list.push({ x, y, kind: "bush", key: k, sy: (y + 0.85) * TILE });
        } else if (mod === 6) {
          const k = (h % 2 === 0) ? "village.flowerbed_p" : "village.flowerbed_w";
          list.push({ x, y, kind: "flower", key: k, sy: (y + 0.70) * TILE });
        }
      }
    }
    forestCache = list;
    return forestCache;
  }

  function drawBiomeProps(g, road, TILE, tSec, brFrame, stFrame) {
    const f4 = Math.floor(tSec * 5) % 4, f8 = Math.floor(tSec * 6) % 8;
    const put = (key, pt, w, h, ox, oy) => {
      if (!pt) return;
      drawAtlas(g, key, pt[0] * TILE + (ox || 0), pt[1] * TILE + (oy || 0), w, h);
    };
    const [t0, t1, t2] = road.frameTop;
    const [b0, b1, b2] = road.frameBot;

    if (road.id === "prairie") {
      return [
        { y: (t0[1] + 0.92) * TILE, draw: () => put("village.flowerbed_p", t0, 28, 28, 2, 2) },
        { y: (t1[1] + 0.92) * TILE, draw: () => put("village.garden_tree_blossom", t1, 38, 54, -3, -24) },
        { y: (t2[1] + 0.92) * TILE, draw: () => put("village.garden_sign", t2, 26, 26, 3, 2) },
        { y: (b0[1] + 0.92) * TILE, draw: () => put("village.tree_fdr_a", b0, 38, 54, -3, -24) },
        { y: (b1[1] + 0.92) * TILE, draw: () => { put("village.bush_pink", b1, 24, 24, 0, 4); put("village.flowerbed_r", b1, 20, 20, 11, 10); } },
        { y: (b2[1] + 0.92) * TILE, draw: () => put("village.flowerbed_w", b2, 28, 28, 2, 2) }
      ];
    }
    if (road.id === "foret") {
      return [
        { y: (t0[1] + 0.92) * TILE, draw: () => put("village.tree_fdr_b", t0, 38, 54, -3, -24) },
        { y: (t1[1] + 0.92) * TILE, draw: () => put(brFrame ? "village.sanc_brazier_1" : "village.sanc_brazier_0", t1, 26, 44, 3, -14) },
        { y: (t2[1] + 0.92) * TILE, draw: () => put("village.bush_blue", t2, 28, 28, 2, 2) },
        { y: (b0[1] + 0.92) * TILE, draw: () => put("village.sanc_tree_a", b0, 38, 54, -3, -24) },
        { y: (b1[1] + 0.92) * TILE, draw: () => { put("village.bush", b1, 28, 28, 2, 2); g.fillStyle = "#f43f5e"; g.fillRect(b1[0] * TILE + 20, b1[1] * TILE + 18, 5, 5); g.fillStyle = "#fef9c3"; g.fillRect(b1[0] * TILE + 21, b1[1] * TILE + 22, 3, 4); } },
        { y: (b2[1] + 0.92) * TILE, draw: () => put("village.flowerbed_b", b2, 26, 26, 3, 3) }
      ];
    }
    if (road.id === "marais") {
      return [
        { y: (t0[1] + 0.92) * TILE, draw: () => put("village.sanc_tree_b", t0, 38, 54, -3, -24) },
        { y: (t1[1] + 0.92) * TILE, draw: () => put("village.sanc_crystal", t1, 24, 42, 4, -12) },
        { y: (t2[1] + 0.92) * TILE, draw: () => { const lx = t2[0] * TILE + 12, ly = t2[1] * TILE + 4, wf = Math.sin(tSec * 5) * 1.4; g.fillStyle = "rgba(132,204,22,0.22)"; g.beginPath(); g.arc(lx + 4, ly + wf, 11, 0, Math.PI * 2); g.fill(); g.fillStyle = "#2b2419"; g.fillRect(lx + 1, ly + 8, 6, 20); g.fillStyle = "#84cc16"; g.fillRect(lx, ly - 4 + wf, 8, 8); g.fillStyle = "#ecfccb"; g.fillRect(lx + 2, ly - 2 + wf, 4, 4); } },
        { y: (b0[1] + 0.92) * TILE, draw: () => { put("village.bush", b0, 26, 26, 0, 2); put("village.water_lily_a", b0, 18, 18, 12, 12); } },
        { y: (b1[1] + 0.92) * TILE, draw: () => { put("village.bush_blue", b1, 24, 24, 2, 4); g.fillStyle = "#3f6212"; g.fillRect(b1[0] * TILE + 22, b1[1] * TILE + 8, 2, 16); g.fillStyle = "#78350f"; g.fillRect(b1[0] * TILE + 21, b1[1] * TILE + 6, 4, 6); } },
        { y: (b2[1] + 0.92) * TILE, draw: () => { g.fillStyle = "rgba(77,124,15,0.55)"; g.beginPath(); g.ellipse(b2[0] * TILE + 16, b2[1] * TILE + 18, 13, 8, 0, 0, Math.PI * 2); g.fill(); put("village.water_lily_b", b2, 22, 22, 5, 6); } }
      ];
    }
    if (road.id === "desert") {
      return [
        { y: (t0[1] + 0.92) * TILE, draw: () => put("d4.palm_a", t0, 44, 44, -6, -12) },
        { y: (t1[1] + 0.92) * TILE, draw: () => { put("d4.cactus_ta", t1, 24, 36, 4, -6); put("d4.flw_gold", t1, 16, 16, 14, 14); } },
        { y: (t2[1] + 0.92) * TILE, draw: () => put("d4b.tbraz_" + f4, t2, 26, 44, 3, -14) },
        { y: (b0[1] + 0.92) * TILE, draw: () => put("d4.spire_a", b0, 24, 44, 4, -14) },
        { y: (b1[1] + 0.92) * TILE, draw: () => { put("d4b.stall_jars", b1, 30, 26, 1, 4); put("d4b.sack_spice", b1, 18, 18, 14, 12); } },
        { y: (b2[1] + 0.92) * TILE, draw: () => put("d4b.col_gold", b2, 24, 38, 4, -8) }
      ];
    }
    if (road.id === "volcan") {
      return [
        { y: (t0[1] + 0.92) * TILE, draw: () => put("v5.cone_ash_" + f4, t0, 30, 30, 1, 2) },
        { y: (t1[1] + 0.92) * TILE, draw: () => put("v5.rc_braz_" + f8, t1, 26, 46, 3, -16) },
        { y: (t2[1] + 0.92) * TILE, draw: () => put("v5.pedestal_fire_" + f4, t2, 28, 36, 2, -6) },
        { y: (b0[1] + 0.92) * TILE, draw: () => put("v5.lavapot_ash_" + f4, b0, 28, 28, 2, 2) },
        { y: (b1[1] + 0.92) * TILE, draw: () => { put("v5.crystal_" + f8, b1, 26, 40, 3, -10); put("v5.rock_ash_0", b1, 20, 20, 12, 12); } },
        { y: (b2[1] + 0.92) * TILE, draw: () => put("v5.banner_" + f4, b2, 24, 42, 4, -12) }
      ];
    }
    if (road.id === "glacier") {
      return [
        { y: (t0[1] + 0.92) * TILE, draw: () => put("g6.pine_round_a", t0, 36, 36, -2, -6) },
        { y: (t1[1] + 0.92) * TILE, draw: () => put("g6.cry_tall_" + f4, t1, 26, 48, 3, -18) },
        { y: (t2[1] + 0.92) * TILE, draw: () => put("g6.brazier_" + f8, t2, 24, 40, 4, -10) },
        { y: (b0[1] + 0.92) * TILE, draw: () => put("g6.bush_snow_0", b0, 26, 26, 3, 3) },
        { y: (b1[1] + 0.92) * TILE, draw: () => { put("g6.ore_cyan_" + f4, b1, 26, 44, 3, -14); put("g6.pine_sm_a", b1, 18, 30, 14, 2); } },
        { y: (b2[1] + 0.92) * TILE, draw: () => put("g6.hsign_a", b2, 30, 30, 1, 2) }
      ];
    }
    if (road.id === "ruines") {
      return [
        { y: (t0[1] + 0.92) * TILE, draw: () => put("r7.brazier_l_" + f8, t0, 26, 36, 3, -6) },
        { y: (t1[1] + 0.92) * TILE, draw: () => put("r7.pil_m_4", t1, 26, 52, 3, -22) },
        { y: (t2[1] + 0.92) * TILE, draw: () => put("r7.banner_r_" + f4, t2, 24, 44, 4, -14) },
        { y: (b0[1] + 0.92) * TILE, draw: () => put("village.sanc_pillar_broken", b0, 24, 34, 4, -4) },
        { y: (b1[1] + 0.92) * TILE, draw: () => { g.fillStyle = "#3b285e"; g.fillRect(b1[0] * TILE + 8, b1[1] * TILE + 12, 16, 16); put("r7.orb_b", b1, 22, 22, 5, -2 + Math.sin(tSec * 3) * 2); } },
        { y: (b2[1] + 0.92) * TILE, draw: () => put("r7.pil_s_3", b2, 24, 48, 4, -18) }
      ];
    }
    // sanctuaire (Bleu Nuit & Or)
    return [
      { y: (t0[1] + 0.92) * TILE, draw: () => put("s8.braz_rb_" + f4, t0, 24, 34, 4, -4) },
      { y: (t1[1] + 0.92) * TILE, draw: () => put("s8.d_pillar_v", t1, 26, 54, 3, -24) },
      { y: (t2[1] + 0.92) * TILE, draw: () => put("s8.d_angel_v", t2, 26, 50, 3, -20) },
      { y: (b0[1] + 0.92) * TILE, draw: () => put("s8.braz_rg_" + f4, b0, 24, 34, 4, -4) },
      { y: (b1[1] + 0.92) * TILE, draw: () => { put("s8.d_stele_v_0", b1, 24, 44, 4, -14); put("s8.lantern_vs_" + (stFrame % 4), b1, 18, 18, 14, 12); } },
      { y: (b2[1] + 0.92) * TILE, draw: () => put("s8.bt_blue_" + (Math.floor(tSec * 2) % 5), b2, 44, 58, -6, -28) }
    ];
  }

  function drawReliefItem(g, f, TILE) {
    const px = f.x * TILE, py = f.y * TILE, rt = f.rType, h = hash2(f.x * 7, f.y * 11);
    const rock = (ox, oy, rw, rh, c0, c1, c2) => {
      g.fillStyle = "rgba(15,23,20,0.34)"; g.beginPath(); g.ellipse(px + ox, py + oy + rh * 0.55, rw * 1.05, rh * 0.45, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = c0; g.beginPath(); g.ellipse(px + ox, py + oy, rw, rh, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = c1; g.beginPath(); g.ellipse(px + ox - rw * 0.2, py + oy - rh * 0.25, rw * 0.65, rh * 0.5, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = c2; g.fillRect(px + ox - 3, py + oy - rh * 0.65, Math.max(4, rw * 0.6), 2);
    };
    if (rt === "mossRock") {
      rock(16, 17, 13, 9, "#475569", "#64748b", "#4d7c0f");
      if (f.key) drawAtlas(g, f.key, px + (h % 2 ? 2 : 6), py + 2, 22, 22);
    } else if (rt === "basalt") {
      rock(16, 18, 14, 10, "#1c1917", "#3f3332", "#57534e");
      if (f.key && drawAtlas(g, f.key, px + 2, py + 4, 28, 28)) return;
      rock(9, 13, 7, 8, "#292524", "#44403c", "#7c2d12");
      if (h % 3 === 0) { g.fillStyle = "rgba(249,115,22,0.55)"; g.fillRect(px + 13, py + 22, 6, 2); }
    } else if (rt === "sandRock" || rt === "sandPalm") {
      rock(16, 18, 13, 9, "#92400e", "#b45309", "#fcd34d");
      if (rt === "sandPalm") {
        if (!drawAtlas(g, "d4.palm_a", px - 6, py - 14, 44, 44)) { drawAtlas(g, "village.bush", px + 4, py + 2, 24, 24); }
      } else if (f.key && drawAtlas(g, f.key, px + 5, py - 10, 22, 38)) return;
      else rock(23, 15, 6, 6, "#78350f", "#d97706", "#fde68a");
    } else if (rt === "iceRock" || rt === "icePine") {
      rock(16, 18, 14, 9, "#335474", "#6495b8", "#e0f2fe");
      if (rt === "icePine" && f.key) drawAtlas(g, f.key, px - 2, py - 10, 36, 38);
      else { g.fillStyle = "#bae6fd"; g.beginPath(); g.moveTo(px + 10, py + 15); g.lineTo(px + 16, py + 3); g.lineTo(px + 22, py + 15); g.closePath(); g.fill(); }
    }
  }

  function drawBiomeGateFrame(g, road, TILE, tSec) {
    const gr = road.gateRect, id = road.id, f4 = Math.floor(tSec * 5) % 4;
    const isS = road.dir === "south", isW = road.dir === "west";
    const ax = isS ? (gr.x0 - 0.9) * TILE : (isW ? 0.1 * TILE : 26.8 * TILE);
    const bx = isS ? (gr.x1 + 1.0) * TILE : ax;
    const ay = isS ? (gr.y0 - 0.1) * TILE : (gr.y0 - 0.85) * TILE;
    const by = isS ? ay : (gr.y1 + 0.65) * TILE;
    const put = (k, x, y, w, h) => drawAtlas(g, k, x, y, w, h);
    const shoulder = (x, y, idx) => {
      if (id === "prairie") { put(idx ? "village.tree_fdr_a" : "village.garden_tree_blossom", x - 4, y - 16, 40, 52); g.fillStyle = "#6b4423"; g.fillRect(x + 14, y + 20, 5, 12); }
      else if (id === "foret") { put(idx ? "village.tree_fdr_b" : "village.sanc_tree_a", x - 5, y - 18, 42, 54); g.fillStyle = "rgba(16,185,129,0.28)"; g.fillRect(x + 8, y + 8, 4, 16); }
      else if (id === "marais") { put("village.sanc_tree_b", x - 4, y - 16, 40, 52); g.fillStyle = "#3f6212"; g.fillRect(x + 6, y + 18, 2, 16); g.fillRect(x + 24, y + 16, 2, 18); g.fillStyle = "rgba(132,204,22,0.20)"; g.beginPath(); g.ellipse(x + 16, y + 32, 18, 6, 0, 0, Math.PI * 2); g.fill(); }
      else if (id === "desert") { put(idx ? "d4.palm_a" : "d4.spire_a", x - 4, y - 16, idx ? 42 : 30, idx ? 44 : 48); }
      else if (id === "volcan") {
        g.fillStyle = "#1c1917"; g.beginPath(); g.moveTo(x + 2, y + 32); g.lineTo(x + 14, y + 2); g.lineTo(x + 28, y + 32); g.closePath(); g.fill();
        g.fillStyle = "#44403c"; g.beginPath(); g.moveTo(x + 10, y + 30); g.lineTo(x + 14, y + 4); g.lineTo(x + 20, y + 30); g.closePath(); g.fill();
        put("v5.rock_ash_0", x + 2, y + 8, 26, 26);
      } else if (id === "glacier") {
        put(idx ? "g6.pine_round_a" : "g6.cry_tall_" + f4, x - 2, y - 16, idx ? 36 : 28, idx ? 38 : 48);
        g.fillStyle = "rgba(224,242,254,0.68)"; g.beginPath(); g.ellipse(x + 16, y + 30, 16, 6, 0, 0, Math.PI * 2); g.fill();
      } else if (id === "ruines") {
        put(idx ? "r7.pil_s_3" : "r7.pil_m_4", x + 2, y - 18, 28, 50);
        g.fillStyle = "#4d7c0f"; g.fillRect(x + 4, y + 20, 8, 4);
      } else {
        put("s8.d_pillar_v", x + 2, y - 20, 28, 52);
        g.fillStyle = "rgba(250,204,21,0.52)"; g.fillRect(x + 10, y - 18, 12, 3);
      }
    };
    const items = [
      { y: ay + (isS ? 32 : 24), draw: () => shoulder(ax, ay, 0) },
      { y: by + 32, draw: () => shoulder(bx, by, 1) }
    ];
    if (id === "volcan") {
      const gx = isS ? (gr.x0 + 1) * TILE : (isW ? 0.35 * TILE : 27.65 * TILE);
      const gy = isS ? (gr.y1 + 0.5) * TILE : (gr.y0 + 1) * TILE;
      items.push({ y: gy - 18, draw: () => { const p = 0.20 + 0.08 * Math.sin(tSec * 3.8); g.fillStyle = `rgba(249,115,22,${p.toFixed(2)})`; g.beginPath(); g.ellipse(gx, gy, isS ? 26 : 12, isS ? 12 : 26, 0, 0, Math.PI * 2); g.fill(); } });
    }
    return items;
  }

  function drawCrossroadsSignpost(g, tx, ty, idx, TILE) {
    const px = tx * TILE, py = ty * TILE;
    const cfg = SIGN_LABELS[idx % SIGN_LABELS.length];
    g.fillStyle = "rgba(15,23,42,0.30)"; g.beginPath(); g.ellipse(px + 16, py + 27, 9, 3.5, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#4b2e19"; g.fillRect(px + 13, py + 2, 6, 26);
    g.fillStyle = "#78492a"; g.fillRect(px + 14, py + 2, 3, 25);
    g.fillStyle = "#f59e0b"; g.fillRect(px + 12, py, 8, 4);
    cfg.dirs.forEach((d, i) => {
      if (d === 0) return;
      const sy = py + 6 + i * 9;
      g.fillStyle = "#5c3418";
      g.beginPath();
      if (d < 0) {
        g.moveTo(px + 16, sy); g.lineTo(px + 4, sy); g.lineTo(px, sy + 3.5); g.lineTo(px + 4, sy + 7); g.lineTo(px + 16, sy + 7);
      } else {
        g.moveTo(px + 16, sy); g.lineTo(px + 28, sy); g.lineTo(px + 32, sy + 3.5); g.lineTo(px + 28, sy + 7); g.lineTo(px + 16, sy + 7);
      }
      g.closePath(); g.fill();
      g.fillStyle = cfg.colors[i];
      g.fillRect(d < 0 ? px + 5 : px + 17, sy + 2, 10, 3);
    });
  }

  function drawBelvedereMonument(g, TILE, tSec) {
    // Table d'Orientation panoramique en pierre sculptée & vasque dorée
    const fx = 14 * TILE, fy = 25 * TILE + 8;
    g.fillStyle = "rgba(15,23,42,0.34)";
    g.beginPath(); g.ellipse(fx, fy + 16, 34, 9, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#52463b"; g.fillRect(fx - 30, fy + 2, 60, 14);
    g.fillStyle = "#786958"; g.fillRect(fx - 28, fy - 2, 56, 6);
    g.fillStyle = "#a89882"; g.fillRect(fx - 26, fy - 5, 52, 4);
    g.fillStyle = "#1e293b"; g.fillRect(fx - 18, fy - 1, 36, 12);
    g.fillStyle = "#facc15";
    g.fillRect(fx - 16, fy + 1, 32, 2); g.fillRect(fx - 10, fy + 6, 20, 2);
    g.fillStyle = "#38bdf8"; g.fillRect(fx - 2, fy + 3, 4, 3);
    g.fillStyle = "#64748b"; g.fillRect(fx - 20, fy - 19, 8, 14); g.fillRect(fx + 12, fy - 19, 8, 14);
    g.fillStyle = "#94a3b8"; g.fillRect(fx - 18, fy - 19, 4, 14); g.fillRect(fx + 14, fy - 19, 4, 14);
    g.fillStyle = "#78350f"; g.fillRect(fx - 24, fy - 23, 48, 5);
    g.fillStyle = "#f59e0b"; g.fillRect(fx - 22, fy - 23, 44, 2);
    const gp = 0.72 + 0.28 * Math.sin(tSec * 3.6);
    g.fillStyle = `rgba(254,240,138,${gp.toFixed(2)})`;
    g.beginPath(); g.arc(fx, fy - 31, 8, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#d97706"; g.lineWidth = 1.6;
    g.beginPath(); g.arc(fx, fy - 31, 9, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(fx - 12, fy - 31); g.lineTo(fx + 12, fy - 31); g.stroke();
    g.fillStyle = "#fefce8"; g.fillRect(fx - 3, fy - 35, 3, 3);
  }

  function drawRouteBoard(g, prop, TILE, tSec, near) {
    const px = prop.x * TILE, py = prop.y * TILE;
    if (near && MR && MR.drawAuraRing) MR.drawAuraRing(g, px + 16, py + 28, 14, 5, "#fde047", 0.55, 2);
    g.fillStyle = "rgba(15,23,42,0.34)"; g.fillRect(px + 2, py + 26, 28, 6);
    g.fillStyle = "#5c3418"; g.fillRect(px + 5, py + 12, 4, 18); g.fillRect(px + 23, py + 12, 4, 18);
    g.fillStyle = "#78350f"; g.fillRect(px + 1, py - 2, 30, 20);
    g.fillStyle = "#fde68a"; g.fillRect(px + 4, py + 1, 24, 14);
    g.fillStyle = "#5fa042"; g.fillRect(px + 5, py + 2, 22, 12);
    const dots = [["#4ade80",7,4],["#10b981",20,4],["#84cc16",7,8],["#f59e0b",21,8],["#f97316",8,11],["#38bdf8",20,11],["#c084fc",12,12],["#facc15",16,12]];
    dots.forEach(([c, dx, dy]) => { g.fillStyle = c; g.fillRect(px + dx, py + dy, 3, 2); });
    if (near && MR && MR.drawInteractBubble) MR.drawInteractBubble(g, px + 16, py - 10, { kind: "info", active: true, t: tSec });
  }

  function drawSpyglass(g, prop, TILE, tSec, near) {
    const px = prop.x * TILE, py = prop.y * TILE;
    if (near && MR && MR.drawAuraRing) MR.drawAuraRing(g, px + 16, py + 26, 13, 5, "#fde047", 0.55, 2);
    g.fillStyle = "rgba(15,23,42,0.35)"; g.beginPath(); g.ellipse(px + 16, py + 26, 9, 4, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#334155"; g.fillRect(px + 14, py + 10, 4, 16);
    g.fillStyle = "#1e293b"; g.fillRect(px + 10, py + 23, 12, 4);
    g.save(); g.translate(px + 16, py + 10); g.rotate(1.45 + Math.sin(tSec * 0.9) * 0.14);
    g.fillStyle = "#b45309"; g.fillRect(-5, -3, 18, 6);
    g.fillStyle = "#fde047"; g.fillRect(10, -4, 4, 8);
    g.fillStyle = "#38bdf8"; g.fillRect(13, -3, 2, 6);
    g.restore();
    if (near && MR && MR.drawInteractBubble) MR.drawInteractBubble(g, px + 16, py - 6, { kind: "info", active: true, t: tSec });
  }

  function drawRoadLock(g, road, TILE) {
    const hz = road.dir === "south";
    const cPos = hz ? (road.triggers[0][1] - 1) * TILE + 16 : (road.dir === "west" ? road.triggers[0][0] + 1 : road.triggers[0][0] - 1) * TILE + 16;
    const a = (hz ? road.triggers[0][0] : road.triggers[0][1]) * TILE, b = ((hz ? road.triggers[1][0] : road.triggers[1][1]) + 1) * TILE;
    g.fillStyle = "#1e293b"; if (hz) { g.fillRect(a - 2, cPos - 5, 10, 10); g.fillRect(b - 8, cPos - 5, 10, 10); } else { g.fillRect(cPos - 5, a - 2, 10, 10); g.fillRect(cPos - 5, b - 8, 10, 10); }
    g.fillStyle = "#64748b"; if (hz) { g.fillRect(a, cPos - 3, 6, 4); g.fillRect(b - 6, cPos - 3, 6, 4); } else { g.fillRect(cPos - 3, a, 6, 4); g.fillRect(cPos - 3, b - 6, 6, 4); }
    for (let p = a + 8; p < b - 8; p += 6) {
      g.fillStyle = "#0f172a"; if (hz) g.fillRect(p, cPos - 2, 5, 4); else g.fillRect(cPos - 2, p, 4, 5);
      g.fillStyle = (p / 6) % 2 ? "#475569" : "#94a3b8"; if (hz) g.fillRect(p + 1, cPos - 1, 3, 2); else g.fillRect(cPos - 1, p + 1, 2, 3);
    }
    const mx = hz ? (a + b) * 0.5 : cPos, my = hz ? cPos : (a + b) * 0.5;
    g.fillStyle = "#1e293b"; g.beginPath(); g.arc(mx, my, 10, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#be123c"; g.beginPath(); g.arc(mx, my, 8, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#fde047"; g.lineWidth = 1.6; g.beginPath(); g.arc(mx, my - 2, 3.5, Math.PI, 0); g.stroke();
    g.fillStyle = "#fde047"; g.fillRect(mx - 4, my - 1, 8, 6); g.fillStyle = "#451a03"; g.fillRect(mx - 1, my + 1, 2, 3);
  }

  function drawLocalBiomeEffects(g, ROADS, TILE, tSec) {
    g.save();
    for (const r of ROADS) {
      const x0 = r.enclave.x0 * TILE, y0 = r.enclave.y0 * TILE;
      const w = (r.enclave.x1 - r.enclave.x0 + 1) * TILE;
      const h = (r.enclave.y1 - r.enclave.y0 + 1) * TILE;
      const kind = (r.atm && r.atm.particle) || "breeze";
      for (let i = 0; i < 5; i++) {
        const ph = i * 1.37 + r.enclave.x0 * 0.4 + r.enclave.y0 * 0.3;
        let px, py, col, sz = 2.5, al = 0.72;
        if (kind === "embers") {
          px = x0 + ((i * 31 + Math.sin(tSec * 2.2 + ph) * 14) % w + w) % w;
          py = y0 + h - ((tSec * 20 + i * 24) % h);
          col = (i % 2 === 0) ? "#fb923c" : "#fde047"; al = 0.85;
        } else if (kind === "snow") {
          px = x0 + ((i * 33 + Math.sin(tSec * 1.4 + ph) * 12) % w + w) % w;
          py = y0 + ((tSec * 16 + i * 26) % h);
          col = "#f0f9ff"; sz = 2.6; al = 0.85;
        } else if (kind === "sand") {
          px = x0 + ((tSec * 28 + i * 32) % w);
          py = y0 + ((i * 23 + Math.sin(tSec * 2.8 + ph) * 8) % h + h) % h;
          col = "#fde68a"; sz = 2.2; al = 0.68;
        } else if (kind === "fireflies") {
          px = x0 + 16 + ((i * 29 + Math.sin(tSec * 1.3 + ph) * 16) % Math.max(16, w - 32) + Math.max(16, w - 32)) % Math.max(16, w - 32);
          py = y0 + 16 + ((i * 21 + Math.cos(tSec * 1.1 + ph) * 12) % Math.max(16, h - 32) + Math.max(16, h - 32)) % Math.max(16, h - 32);
          col = "#6ee7b7"; sz = 2.8; al = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(tSec * 4.5 + ph));
        } else if (kind === "spores") {
          px = x0 + ((i * 27 + Math.sin(tSec * 1.1 + ph) * 10) % w + w) % w;
          py = y0 + h - ((tSec * 10 + i * 21) % h);
          col = "#bef264"; sz = 2.6; al = 0.45 + 0.35 * Math.sin(tSec * 3.0 + ph);
        } else if (kind === "runes") {
          px = x0 + 12 + ((i * 24 + Math.cos(tSec * 1.4 + ph) * 8) % Math.max(16, w - 24) + Math.max(16, w - 24)) % Math.max(16, w - 24);
          py = y0 + h - ((tSec * 12 + i * 28) % h);
          col = "#d8b4fe"; sz = 2.6; al = 0.40 + 0.48 * (0.5 + 0.5 * Math.sin(tSec * 3.8 + ph));
        } else if (kind === "stars") {
          px = x0 + 14 + ((i * 23 + Math.sin(tSec * 0.9 + ph) * 7) % Math.max(16, w - 28) + Math.max(16, w - 28)) % Math.max(16, w - 28);
          py = y0 + 14 + ((i * 29 + Math.cos(tSec * 0.8 + ph) * 7) % Math.max(16, h - 28) + Math.max(16, h - 28)) % Math.max(16, h - 28);
          col = "#fef08a"; sz = 2.6; al = 0.30 + 0.65 * (0.5 + 0.5 * Math.sin(tSec * 5.2 + ph));
        } else {
          px = x0 + ((tSec * 14 + i * 32) % w);
          py = y0 + ((i * 24 + Math.sin(tSec * 1.8 + ph) * 10) % h + h) % h;
          col = (i % 2 === 0) ? "#fbcfe8" : "#fef08a"; sz = 2.4; al = 0.72;
        }
        g.globalAlpha = al;
        g.fillStyle = col;
        g.fillRect(Math.round(px), Math.round(py), sz, sz);
      }
    }
    g.restore();
  }

  function drawFlitters(g, hub, tSec) {
    const mw = hub.W * hub.TILE, mh = hub.H * hub.TILE;
    FLITTERS.forEach(fl => {
      const mx = ((fl.x0 + tSec * fl.sx) % mw + mw) % mw;
      const my = ((fl.y0 + tSec * fl.sy) % mh + mh) % mh;
      const flap = Math.sin(tSec * (fl.bird ? 6.5 : 11) + fl.p) * (fl.bird ? 3 : 2);
      if (fl.bird) {
        g.strokeStyle = "rgba(15,23,42,0.16)"; g.lineWidth = 1.3;
        g.beginPath(); g.moveTo(mx - 6, my + 16); g.lineTo(mx, my + 14); g.lineTo(mx + 6, my + 16); g.stroke();
        g.strokeStyle = fl.col; g.lineWidth = 1.8;
        g.beginPath(); g.moveTo(mx - 7, my - flap); g.quadraticCurveTo(mx - 3, my - 3, mx, my);
        g.quadraticCurveTo(mx + 3, my - 3, mx + 7, my - flap); g.stroke();
      } else {
        g.fillStyle = fl.col;
        g.fillRect(Math.round(mx - 2), Math.round(my - flap * 0.6), 2, 2);
        g.fillRect(Math.round(mx + 1), Math.round(my + flap * 0.6), 2, 2);
      }
    });
  }

  function drawPillTag(g, text, cx, cy, borderCol, textCol, active) {
    g.save();
    g.font = "700 9.5px 'Plus Jakarta Sans', system-ui, sans-serif";
    g.textAlign = "center"; g.textBaseline = "middle";
    const tw = Math.ceil(g.measureText(text).width) + 14;
    const bx = Math.round(cx - tw * 0.5), by = Math.round(cy - 8.5);
    g.fillStyle = "rgba(2,6,23,0.45)";
    roundRectPath(g, bx, by + 2, tw, 17, 8); g.fill();
    g.fillStyle = active ? "rgba(15,23,42,0.96)" : "rgba(9,15,28,0.88)";
    roundRectPath(g, bx, by, tw, 17, 8); g.fill();
    g.strokeStyle = active ? "#fde047" : borderCol; g.lineWidth = active ? 1.8 : 1.2; g.stroke();
    g.fillStyle = textCol; g.fillText(text, cx, cy + 0.5);
    g.restore();
  }

  function seedParticles(curW, curH) {
    particles = [];
    for (let i = 0; i < 28; i++) {
      particles.push({ x: Math.random() * curW, y: Math.random() * curH, vx: (Math.random() - 0.5) * 18, vy: -14 - Math.random() * 24, s: 1.5 + Math.random() * 2.5, p: Math.random() * Math.PI * 2 });
    }
    particleSeeded = true;
  }

  function updateAndDrawParticles(g, curW, curH, dt, tSec, atm) {
    if (!particleSeeded) seedParticles(curW, curH);
    const kind = (atm && atm.particleKind) || "breeze";
    const w = (atm && atm.dominantWeight) || 0;
    const alphaBase = Math.max(0.18, Math.min(0.85, 0.22 + w * 0.65));

    g.save();
    for (const pt of particles) {
      if (kind === "embers") { pt.x += (pt.vx * 0.6 + Math.sin(tSec * 2 + pt.p) * 14) * dt; pt.y += pt.vy * 1.35 * dt; }
      else if (kind === "snow") { pt.x += Math.sin(tSec * 1.2 + pt.p) * 20 * dt; pt.y += (26 + pt.s * 6) * dt; }
      else if (kind === "sand") { pt.x += (54 + pt.s * 8) * dt; pt.y += Math.sin(tSec * 3 + pt.p) * 10 * dt; }
      else { pt.x += Math.sin(tSec + pt.p) * 10 * dt; pt.y += (Math.cos(tSec * 0.8 + pt.p) * 8 - 4) * dt; }
      if (pt.y < -8) pt.y = curH + 6; if (pt.y > curH + 8) pt.y = -6;
      if (pt.x < -8) pt.x = curW + 6; if (pt.x > curW + 8) pt.x = -6;

      if (kind === "embers") g.fillStyle = (pt.p % 2 > 1) ? `rgba(251,146,60,${alphaBase.toFixed(2)})` : `rgba(254,224,71,${(alphaBase * 0.9).toFixed(2)})`;
      else if (kind === "snow") g.fillStyle = `rgba(240,249,255,${alphaBase.toFixed(2)})`;
      else if (kind === "sand") g.fillStyle = `rgba(253,230,138,${(alphaBase * 0.8).toFixed(2)})`;
      else if (kind === "spores") g.fillStyle = `rgba(190,242,100,${(alphaBase * 0.8).toFixed(2)})`;
      else if (kind === "fireflies") g.fillStyle = `rgba(110,231,183,${(alphaBase * (0.55 + 0.45 * Math.sin(tSec * 4 + pt.p))).toFixed(2)})`;
      else if (kind === "runes") g.fillStyle = `rgba(216,180,254,${alphaBase.toFixed(2)})`;
      else if (kind === "stars") g.fillStyle = `rgba(254,240,138,${(alphaBase * (0.5 + 0.5 * Math.sin(tSec * 5 + pt.p))).toFixed(2)})`;
      else g.fillStyle = `rgba(224,242,254,${(alphaBase * 0.52).toFixed(2)})`;
      g.fillRect(Math.round(pt.x), Math.round(pt.y), pt.s, pt.s);
    }
    g.restore();
  }

  function resolveCharKey(charId, dir, moving, animMs) {
    const ta = getTA();
    if (!ta || typeof ta.getCharKey !== "function") return null;
    const d = (dir === "up" || dir === "left" || dir === "right") ? dir : "down";
    const frame = moving ? [1, 0, 1, 2][Math.floor((animMs || 0) / 140) % 4] : 1;
    const k = ta.getCharKey(charId, d, frame);
    if (k && ta.has(k)) return k;
    const idle = ta.getCharKey(charId, d, 1);
    return (idle && ta.has(idle)) ? idle : null;
  }

  function drawHero(g, player, TILE, nowA) {
    const px = Math.round((player.x + 0.5) * TILE), py = Math.round((player.y + 0.5) * TILE);
    if (MR && MR.drawShadow) MR.drawShadow(g, px, py + 11, 9.5, 4, 0.38);
    const key = resolveCharKey("hero", player.dir || "down", Boolean(player.moving), nowA);
    if (key) {
      const bob = player.moving && (Math.floor(nowA / 130) % 2 === 1) ? -1 : 0;
      if (drawAtlas(g, key, Math.round(px - 18), Math.round(py - 23 + bob), 36, 36)) return;
    }
    if (MR && MR.drawTrainer) {
      MR.drawTrainer(g, px, py, { coordMode: "center", tilePx: TILE, dir: player.dir || "down", moving: Boolean(player.moving), walkPhase: (player.step || 0) * Math.PI * 2 });
    }
  }

  function drawHubNpc(g, npc, TILE, nowA, near, dialogueOpen) {
    const px = Math.round((npc.x + 0.5) * TILE), py = Math.round((npc.y + 0.5) * TILE);
    const tSec = nowA * 0.001;
    if (near && MR && MR.drawAuraRing) MR.drawAuraRing(g, px, py + 10, 13, 5.5, "#fde047", 0.55 + 0.2 * Math.sin(tSec * 5), 2);
    if (MR && MR.drawShadow) MR.drawShadow(g, px, py + 11, 9.5, 4, 0.38);
    const key = resolveCharKey(npc.id, npc.dir, false, nowA);
    if (key && drawAtlas(g, key, Math.round(px - 18), Math.round(py - 23), 36, 36)) {
      if (near && !dialogueOpen && MR && MR.drawInteractBubble) MR.drawInteractBubble(g, px, py - 26, { kind: "chat", active: true, t: tSec });
      return;
    }
    if (MR && MR.drawNpc) {
      MR.drawNpc(g, px, py, npc, { coordMode: "center", tilePx: TILE, t: tSec, walkPhase: 0, isNear: near, isAdjacent: near, bubbleKind: (near && !dialogueOpen) ? "chat" : null });
    }
  }

  function draw(ctx, canvas, dt, anim) {
    const hub = H();
    if (!hub || !hub.inside || !ctx) return;

    const { W, H: MAP_H, TILE, VIEW_W, VIEW_H, ROADS, EXIT_TILES, LANTERNS, SIGNPOSTS, player, camera } = hub;
    const npcs = hub.HUB_NPCS || [];
    const props = hub.HUB_PROPS || [];

    const vp = (MR && typeof MR.prepareCanvas === "function")
      ? MR.prepareCanvas(canvas, { logicalW: VIEW_W, logicalH: VIEW_H })
      : (ME && ME.Viewport ? ME.Viewport.setupCanvas(canvas, { logicalW: VIEW_W, logicalH: VIEW_H }) : null);
    const g = (vp && vp.ctx) || ctx;
    const curW = (vp && vp.logicalW) || VIEW_W, curH = (vp && vp.logicalH) || VIEW_H;
    g.imageSmoothingEnabled = false;

    const sizeChanged = camera.viewW !== curW || camera.viewH !== curH;
    camera.viewW = curW; camera.viewH = curH;
    if (sizeChanged && typeof camera.setBounds === "function") camera.setBounds(W, MAP_H, TILE);
    const tx = (player.x + 0.5) * TILE, ty = (player.y + 0.5) * TILE;
    if (!hub.cameraReady || sizeChanged) {
      if (typeof camera.snapTo === "function") camera.snapTo(tx, ty);
      hub.cameraReady = true;
    } else if (typeof camera.follow === "function") {
      camera.follow(tx, ty, dt, false);
    }

    const off = (typeof camera.getRenderOffset === "function") ? camera.getRenderOffset() : { x: Math.round(camera.x || 0), y: Math.round(camera.y || 0) };
    const camX = off.x, camY = off.y;
    const nowA = anim || hub.animTime || 0, tSec = nowA * 0.001;
    const brFrame = Math.floor(nowA / 170) % 2;
    const stFrame = Math.floor(nowA / 420) % 4;
    const atm = hub.atmosphere || { dominantDock: null, dominantWeight: 0, tintRgb: "0,0,0", tintAlpha: 0, vignetteRgb: "18,38,24", vignetteAlpha: 0.20, accentHex: "#facc15", particleKind: "breeze" };

    // Couche 1 : Sol terrestre en cache (prairie, place en étoile, 8 routes & vallée sud)
    g.fillStyle = "#56933c"; g.fillRect(0, 0, curW, curH);
    g.save();
    g.translate(-camX, -camY);
    const tc = ensureTileCache(hub);
    if (tc) g.drawImage(tc, 0, 0);

    // Couche 2 : Tapis doré de sortie Nord
    EXIT_TILES.forEach(([ex, ey]) => {
      g.fillStyle = hub.nearExit ? "rgba(253,224,71,0.40)" : "rgba(253,224,71,0.20)";
      g.fillRect(ex * TILE + 2, ey * TILE + 2, TILE - 4, TILE - 4);
    });

    // Couche 3 : Tri en profondeur Y (bocage, 8 enclaves, bâtiments, panneaux, Belvédère, PNJ & héros)
    const items = [];
    const forest = ensureForestDecor(hub);
    for (const f of forest) {
      if (f.kind === "tree") {
        items.push({ y: f.sy, draw: () => { if (!drawAtlas(g, f.key, f.x * TILE - 5, f.y * TILE - 30, 42, 62)) { g.fillStyle = "#5c3418"; g.fillRect(f.x * TILE + 12, f.y * TILE + 10, 8, 18); g.fillStyle = "#2d6a32"; g.fillRect(f.x * TILE + 2, f.y * TILE - 8, 28, 22); } } });
      } else if (f.kind === "relief") {
        items.push({ y: f.sy, draw: () => drawReliefItem(g, f, TILE) });
      } else if (f.kind === "bush") {
        items.push({ y: f.sy, draw: () => { if (!drawAtlas(g, f.key, f.x * TILE + 2, f.y * TILE + 4, 28, 28)) { g.fillStyle = "#2f7a38"; g.beginPath(); g.arc(f.x * TILE + 16, f.y * TILE + 18, 11, 0, Math.PI * 2); g.fill(); } } });
      } else {
        items.push({ y: f.sy, draw: () => drawAtlas(g, f.key, f.x * TILE + 4, f.y * TILE + 6, 24, 24) });
      }
    }

    for (const r of ROADS) {
      drawBiomeProps(g, r, TILE, tSec, brFrame, stFrame).forEach(it => items.push(it));
      drawBiomeGateFrame(g, r, TILE, tSec).forEach(it => items.push(it));
    }

    // Arche Nord + 2 braseros + fanions
    items.push({
      y: 1.45 * TILE,
      draw: () => {
        if (!drawAtlas(g, "village.arch_north", 12.5 * TILE - 10, -2, 116, 62)) {
          g.fillStyle = "#475569"; g.fillRect(12.5 * TILE, 2, 96, 20);
        }
        const fw = Math.sin(tSec * 4) * 2;
        g.fillStyle = "#dc2626"; g.fillRect(12.5 * TILE + 8, 12, 6, 12 + fw * 0.4);
        g.fillStyle = "#f59e0b"; g.fillRect(15.5 * TILE - 14, 12, 6, 12 - fw * 0.4);
      }
    });
    [[12, 1], [15, 1]].forEach(([bx, by]) => {
      items.push({
        y: (by + 0.92) * TILE,
        draw: () => {
          if (!drawAtlas(g, brFrame ? "village.brazier_1" : "village.brazier_0", bx * TILE + 3, by * TILE - 18, 26, 46)) {
            g.fillStyle = "#334155"; g.fillRect(bx * TILE + 10, by * TILE + 8, 12, 20);
            g.fillStyle = "#f97316"; g.fillRect(bx * TILE + 11, by * TILE + 2, 10, 8);
          }
        }
      });
    });

    // Nord-Ouest : Relais des Voyageurs, tonneaux & caisses
    items.push({
      y: 3.95 * TILE,
      draw: () => {
        g.fillStyle = "rgba(15,23,42,0.28)"; g.fillRect(9 * TILE + 2, 3.6 * TILE, 92, 14);
        if (!drawAtlas(g, "village.building.cottage_wood", 9 * TILE - 2, 1.3 * TILE, 102, 82)) {
          if (!drawAtlas(g, "village.building.cottage_blue", 9 * TILE - 2, 1.3 * TILE, 102, 82)) {
            g.fillStyle = "#78350f"; g.fillRect(9 * TILE, 1.8 * TILE, 96, 62);
          }
        }
        g.fillStyle = "#fde047"; g.fillRect(10.2 * TILE, 3.15 * TILE, 10, 7);
      }
    });
    items.push({ y: 2.9 * TILE, draw: () => { if (!drawAtlas(g, "d4b.barrel_stack", 12 * TILE, 2 * TILE - 4, 32, 28)) drawAtlas(g, "interior.prop.barrel", 12 * TILE + 4, 2 * TILE + 4, 24, 24); } });
    items.push({ y: 4.9 * TILE, draw: () => drawAtlas(g, "d4b.crate_stack", 9 * TILE, 4 * TILE - 2, 30, 28) });

    // Nord-Est : Étal de provisions & arbre fleuri
    items.push({
      y: 2.92 * TILE,
      draw: () => {
        drawAtlas(g, "d4b.stall_jars", 17 * TILE, 2 * TILE - 2, 34, 28);
        drawAtlas(g, "d4b.awning_top", 17.6 * TILE, 2 * TILE - 4, 38, 22);
        drawAtlas(g, "d4b.crate_stack", 18 * TILE + 2, 2 * TILE + 4, 26, 24);
        drawAtlas(g, "d4b.sack_grain", 18 * TILE + 12, 2 * TILE + 8, 20, 20);
      }
    });
    items.push({ y: 3.92 * TILE, draw: () => drawAtlas(g, "village.garden_tree_blossom", 18 * TILE - 6, 3 * TILE - 32, 42, 60) });

    // Table de cartographie, bancs & brasero du belvédère
    items.push({
      y: 12.9 * TILE,
      draw: () => {
        g.fillStyle = "#5c3418"; g.fillRect(18 * TILE + 2, 12 * TILE + 8, 28, 20);
        g.fillStyle = "#92400e"; g.fillRect(18 * TILE + 4, 12 * TILE + 10, 24, 14);
        drawAtlas(g, "interior.prop.worldMap", 18 * TILE + 4, 12 * TILE + 8, 16, 16);
        drawAtlas(g, "interior.prop.globeStand", 18 * TILE + 16, 12 * TILE + 2, 16, 18);
      }
    });
    [[9, 5, "village.bench_h"], [18, 5, "village.bench_h2"], [9, 8, "village.bench_h"], [18, 8, "village.bench_h2"], [12, 22, "village.bench_h"]].forEach(([bx, by, k]) => {
      items.push({ y: (by + 0.88) * TILE, draw: () => drawAtlas(g, k, bx * TILE - 4, by * TILE + 6, 40, 22) });
    });
    items.push({ y: 24.92 * TILE, draw: () => drawAtlas(g, brFrame ? "village.brazier_1" : "village.brazier_0", 15 * TILE + 3, 24 * TILE - 18, 26, 46) });
    items.push({ y: 25.98 * TILE, draw: () => drawBelvedereMonument(g, TILE, tSec) });

    // 4 poteaux directionnels de carrefour
    (SIGNPOSTS || []).forEach(([sx, sy], idx) => {
      items.push({ y: (sy + 0.90) * TILE, draw: () => drawCrossroadsSignpost(g, sx, sy, idx, TILE) });
    });

    // 8 lanternes encadrant l'esplanade centrale
    LANTERNS.forEach(([lx, ly, side]) => {
      items.push({
        y: (ly + 0.9) * TILE,
        draw: () => {
          if (!drawAtlas(g, side === "left" ? "village.lantern_l" : "village.lantern_r", lx * TILE - 12, ly * TILE - 16, 48, 48)) {
            g.fillStyle = "#475569"; g.fillRect(lx * TILE + 13, ly * TILE + 4, 6, 24);
            g.fillStyle = "#fde047"; g.fillRect(lx * TILE + 11, ly * TILE + 2, 10, 8);
          }
        }
      });
    });

    // Objets interactifs (Panneau des Routes & Longue-vue)
    props.forEach(p => {
      const isNear = Boolean(hub.nearProp && hub.nearProp.id === p.id && !hub.dialogueOpen);
      items.push({
        y: (p.y + 0.92) * TILE,
        draw: () => (p.id === "route_board" ? drawRouteBoard(g, p, TILE, tSec, isNear) : drawSpyglass(g, p, TILE, tSec, isNear))
      });
    });

    // 4 PNJ voyageurs + Héros
    npcs.forEach(n => {
      const isNear = Boolean(hub.nearNpc && hub.nearNpc.id === n.id);
      items.push({ y: (n.y + 0.5) * TILE + 10, draw: () => drawHubNpc(g, n, TILE, nowA, isNear, hub.dialogueOpen) });
    });
    items.push({ y: (player.y + 0.5) * TILE + 10, draw: () => drawHero(g, player, TILE, nowA) });

    items.sort((a, b) => a.y - b.y);
    items.forEach(it => it.draw());

    // Particules d'ambiance locales propres à chaque accès de biome
    drawLocalBiomeEffects(g, ROADS, TILE, tSec);

    // Barrières verrouillées & chevrons de passage toujours lisibles au premier plan
    for (const r of ROADS) {
      const unlocked = hub.isDockUnlocked(r);
      if (!unlocked) {
        drawRoadLock(g, r, TILE);
      } else if (hub.nearbyDock && hub.nearbyDock.id === r.id) {
        const pulse = Math.sin(tSec * 6) * 3;
        let ax, ay, ch;
        if (r.dir === "west") { ax = (r.triggers[0][0] + 0.15) * TILE - pulse; ay = (r.triggers[0][1] + 1) * TILE; ch = "◀"; }
        else if (r.dir === "east") { ax = (r.triggers[0][0] + 0.85) * TILE + pulse; ay = (r.triggers[0][1] + 1) * TILE; ch = "▶"; }
        else { ax = (r.triggers[0][0] + 1) * TILE; ay = (r.triggers[0][1] + 0.85) * TILE + pulse; ch = "▼"; }
        g.save(); g.font = "900 18px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
        g.fillStyle = "#0f172a"; g.fillText(ch, ax + 1, ay + 1);
        g.fillStyle = "#fde047"; g.fillText(ch, ax, ay);
        g.restore();
      }
    }

    drawFlitters(g, hub, tSec);
    g.restore();

    // Couche 4 : Lumières dynamiques
    if (MR && typeof MR.drawLightsPass === "function") {
      const lights = LANTERNS.map(([lx, ly], i) => ({
        x: (lx + 0.5) * TILE, y: (ly + 0.1) * TILE, radius: 66,
        inner: "rgba(255,243,176,0.34)", mid: "rgba(251,191,36,0.12)", pulse: 0.06, freq: 3.4, phase: i
      }));
      [[12, 1], [15, 1], [15, 24]].forEach(([bx, by], i) => {
        lights.push({ x: (bx + 0.5) * TILE, y: (by + 0.2) * TILE, radius: 68, inner: "rgba(254,215,170,0.40)", mid: "rgba(249,115,22,0.16)", pulse: 0.1, freq: 4.5, phase: i + 0.7 });
      });
      lights.push({ x: 14 * TILE, y: 23.6 * TILE, radius: 108, inner: "rgba(254,240,138,0.40)", mid: "rgba(251,191,36,0.14)", pulse: 0.08, freq: 2.4, phase: 0.4 });
      ROADS.forEach((r, idx) => {
        const st = STYLES[r.id] || STYLES.prairie;
        const unlocked = hub.isDockUnlocked(r);
        const gx = (r.triggers[0][0] + r.triggers[1][0] + 1) * 0.5 * TILE;
        const gy = (r.triggers[0][1] + r.triggers[1][1] + 1) * 0.5 * TILE;
        lights.push({
          x: gx, y: gy, radius: unlocked ? (r.id === "volcan" ? 124 : 96) : 54,
          inner: unlocked ? st.lightIn : st.lightMid, mid: st.lightMid,
          pulse: r.id === "volcan" ? 0.12 : 0.07, freq: r.id === "volcan" ? 4.4 : 2.6, phase: idx * 0.9
        });
      });
      MR.drawLightsPass(g, lights, { camX, camY, t: tSec, viewW: curW, viewH: curH });
    }

    // Ambiance chromatique progressive & particules locales
    if (atm.tintAlpha > 0.005) {
      g.fillStyle = `rgba(${atm.tintRgb},${atm.tintAlpha.toFixed(3)})`; g.fillRect(0, 0, curW, curH);
    }
    updateAndDrawParticles(g, curW, curH, dt || 0.016, tSec, atm);
    if (MR && typeof MR.drawVignette === "function") {
      MR.drawVignette(g, curW, curH, { innerRatio: 0.48, midAlpha: atm.dominantWeight > 0.2 ? 0.10 : 0.04, outerAlpha: atm.vignetteAlpha, rgb: atm.vignetteRgb });
    }

    // Couche 5 : Étiquettes pilules arrondies SANS CHIFFRE
    for (const r of ROADS) {
      const st = STYLES[r.id] || STYLES.prairie;
      const unlocked = hub.isDockUnlocked(r), cleared = hub.isDockBossCleared(r);
      const isNear = Boolean(hub.nearbyDock && hub.nearbyDock.id === r.id);
      let txL, tyL;
      if (r.dir === "west" || r.dir === "east") {
        txL = (r.enclave.x0 + r.enclave.x1 + 1) * 0.5 * TILE;
        tyL = (r.enclave.y0 - 0.14) * TILE;
      } else {
        txL = (r.triggers[0][0] + r.triggers[1][0] + 1) * 0.5 * TILE;
        tyL = (r.enclave.y0 - 0.08) * TILE;
      }
      drawPillTag(g, `${r.icon} ${r.shortName}${cleared ? " 👑" : (unlocked ? "" : " 🔒")}`, txL - camX, tyL - camY, unlocked ? st.pillBorder : "#475569", unlocked ? st.pillText : "#94a3b8", isNear);
    }
    drawPillTag(g, "▲ VILLAGE ▲", 14 * TILE - camX, 0.95 * TILE - camY, "#fde047", "#fffbeb", hub.nearExit);

    const fa = hub.getFadeAlpha();
    if (fa > 0.001 && MR && typeof MR.drawFadeOverlay === "function") MR.drawFadeOverlay(g, fa, curW, curH);
  }

  return { draw, invalidateCache, STYLES };
})();
