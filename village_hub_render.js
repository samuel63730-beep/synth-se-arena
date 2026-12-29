/* ============================================================================
   PORT DES HORIZONS — RENDERER 2D (V8.0-v79e)
   Rendu enrichi du Hub des 8 Biomes : océan vivant (récifs, bouées, écume,
   mouettes), péninsule maçonnée, Arche Nord, Capitainerie, Étal, Tableau des
   Traversées, Rose des Vents, Grand Phare à faisceau rotatif, Longue-vue,
   8 quais & pontons ultra-thématiques Y-triés, 8 barques uniques, 4 PNJ,
   lumières dynamiques et particules locales d'approche.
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

  // Palettes visuelles par biome (Sanctuaire harmonisé Bleu Nuit & Or v79d)
  const STYLES = {
    prairie: {
      pierBase: "#a8703a", pierAlt: "#945f2e", pierEdge: "#d49a5a", post: "#5c3418",
      waterTint: "rgba(56,189,248,0.14)", waterFoam: "rgba(224,242,254,0.48)",
      boatHull: "#7c4a21", boatTrim: "#f5d08a", sail: "#bbf7d0", sailStripe: "#22c55e",
      lightIn: "rgba(187,247,208,0.34)", lightMid: "rgba(74,222,128,0.14)",
      pillBorder: "#4ade80", pillText: "#dcfce7"
    },
    foret: {
      pierBase: "#5f432c", pierAlt: "#4e3622", pierEdge: "#3f7d4c", post: "#2e1f14",
      waterTint: "rgba(16,185,129,0.22)", waterFoam: "rgba(167,243,208,0.36)",
      boatHull: "#4a3320", boatTrim: "#6ee7b7", sail: "#a7f3d0", sailStripe: "#059669",
      lightIn: "rgba(110,231,183,0.32)", lightMid: "rgba(16,185,129,0.14)",
      pillBorder: "#34d399", pillText: "#d1fae5"
    },
    marais: {
      pierBase: "#4e4736", pierAlt: "#3f3a2c", pierEdge: "#657d34", post: "#262319",
      waterTint: "rgba(101,163,13,0.28)", waterFoam: "rgba(190,242,100,0.26)",
      boatHull: "#3f3628", boatTrim: "#a3e635", sail: "#d9f99d", sailStripe: "#4d7c0f",
      lightIn: "rgba(190,242,100,0.28)", lightMid: "rgba(101,163,13,0.14)",
      pillBorder: "#84cc16", pillText: "#ecfccb"
    },
    desert: {
      pierBase: "#c9964c", pierAlt: "#b5823b", pierEdge: "#f5d796", post: "#6e4726",
      waterTint: "rgba(20,184,166,0.22)", waterFoam: "rgba(254,243,199,0.42)",
      boatHull: "#8f5525", boatTrim: "#fde68a", sail: "#fef3c7", sailStripe: "#d97706",
      lightIn: "rgba(253,224,71,0.32)", lightMid: "rgba(245,158,11,0.14)",
      pillBorder: "#f59e0b", pillText: "#fef3c7"
    },
    volcan: {
      pierBase: "#403234", pierAlt: "#302527", pierEdge: "#ea580c", post: "#1e1617",
      waterTint: "rgba(220,38,38,0.32)", waterFoam: "rgba(251,146,60,0.44)",
      boatHull: "#2d1f20", boatTrim: "#f97316", sail: "#fed7aa", sailStripe: "#dc2626",
      lightIn: "rgba(251,146,60,0.48)", lightMid: "rgba(220,38,38,0.22)",
      pillBorder: "#fb923c", pillText: "#ffedd5"
    },
    glacier: {
      pierBase: "#7aa6c9", pierAlt: "#6491b6", pierEdge: "#e0f2fe", post: "#274c6e",
      waterTint: "rgba(125,211,252,0.28)", waterFoam: "rgba(240,249,255,0.60)",
      boatHull: "#3b5e7c", boatTrim: "#bae6fd", sail: "#e0f2fe", sailStripe: "#0284c7",
      lightIn: "rgba(186,230,253,0.42)", lightMid: "rgba(56,189,248,0.18)",
      pillBorder: "#38bdf8", pillText: "#e0f2fe"
    },
    ruines: {
      pierBase: "#4f3e6e", pierAlt: "#40315c", pierEdge: "#a78bfa", post: "#241936",
      waterTint: "rgba(126,34,206,0.26)", waterFoam: "rgba(216,180,254,0.38)",
      boatHull: "#362752", boatTrim: "#c4b5fd", sail: "#ede9fe", sailStripe: "#7c3aed",
      lightIn: "rgba(216,180,254,0.36)", lightMid: "rgba(139,92,246,0.18)",
      pillBorder: "#c084fc", pillText: "#f3e8ff"
    },
    sanctuaire: {
      pierBase: "#1e2948", pierAlt: "#17203a", pierEdge: "#facc15", post: "#0f172a",
      waterTint: "rgba(96,165,250,0.22)", waterFoam: "rgba(254,249,195,0.54)",
      boatHull: "#1e2948", boatTrim: "#facc15", sail: "#fef9c3", sailStripe: "#38bdf8",
      lightIn: "rgba(254,240,138,0.46)", lightMid: "rgba(96,165,250,0.18)",
      pillBorder: "#facc15", pillText: "#fefce8"
    }
  };

  const REEFS = [[1,2,1.1],[28,3,1.2],[1,18,1.0],[28,19,1.15],[4,26,1.0],[25,26,1.1]];
  const BUOYS = [[6,2.8],[23.4,13.5],[10.5,26.2]];
  const GULLS = [
    { x0: 40, y0: 90, sx: 18, sy: 5, p: 0.2 },
    { x0: 760, y0: 210, sx: -16, sy: 4, p: 1.9 },
    { x0: 120, y0: 540, sx: 21, sy: -3, p: 3.4 },
    { x0: 680, y0: 740, sx: -19, sy: -4, p: 4.8 }
  ];

  let tileCache = null, tileCacheSig = "", particles = [], particleSeeded = false;

  function invalidateCache() { tileCache = null; tileCacheSig = ""; }

  function getReadySig() {
    return [
      hasKey("village.grass"), hasKey("village.plaza"), hasKey("village.sanc_moss"),
      hasKey("village.sanc_floor"), hasKey("d4.sand_0"), hasKey("v5.dark_soil_0"),
      hasKey("g6.snow_0"), hasKey("g6.bridge_c"), hasKey("r7.rune_p_0"),
      hasKey("d4b.barrel_stack"), hasKey("s8.sky_floor_0")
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

  function drawShoreTile(g, dock, x, y, TILE) {
    const id = dock.id, px = x * TILE, py = y * TILE, h = hash2(x, y);
    const isLane = (y === dock.rowY || y === dock.rowY + 1);
    const laneTop = (y === dock.rowY);

    if (id === "prairie") {
      const k = isLane ? "village.path" : ((h % 5 === 0) ? "village.grass_flower" : "village.grass");
      if (!drawAtlas(g, k, px, py, TILE, TILE)) {
        g.fillStyle = isLane ? ((h % 2 === 0) ? "#d8bf8a" : "#ccb17c") : ((h % 2 === 0) ? "#6db047" : "#62a13e");
        g.fillRect(px, py, TILE, TILE);
      }
      if (isLane) {
        g.fillStyle = "rgba(134,239,172,0.16)"; g.fillRect(px, py, TILE, TILE);
        g.fillStyle = "rgba(74,222,128,0.55)"; g.fillRect(px, laneTop ? py : py + TILE - 2, TILE, 2);
      } else if (h % 6 === 0) {
        g.fillStyle = "#fef08a"; g.fillRect(px + 8, py + 12, 3, 3);
        g.fillStyle = "#f472b6"; g.fillRect(px + 20, py + 22, 3, 3);
      }
    } else if (id === "foret") {
      if (!drawAtlas(g, isLane ? "village.sanc_path" : "village.sanc_moss", px, py, TILE, TILE)) {
        g.fillStyle = isLane ? "#5c4632" : ((h % 2 === 0) ? "#1f5a38" : "#184c2f");
        g.fillRect(px, py, TILE, TILE);
      }
      g.fillStyle = isLane ? "rgba(16,185,129,0.12)" : "rgba(16,185,129,0.18)";
      g.fillRect(px, py, TILE, TILE);
      if (isLane) { g.fillStyle = "#34d399"; g.fillRect(px, laneTop ? py : py + TILE - 2, TILE, 2); }
      else if (h % 4 === 0) { g.fillStyle = "#34d399"; g.fillRect(px + 10, py + 18, 2, 2); }
    } else if (id === "marais") {
      if (drawAtlas(g, isLane ? "village.path" : "village.sanc_moss", px, py, TILE, TILE)) {
        g.fillStyle = isLane ? "rgba(63,72,38,0.52)" : "rgba(77,82,24,0.50)";
        g.fillRect(px, py, TILE, TILE);
      } else {
        g.fillStyle = isLane ? "#4b4e32" : ((h % 2 === 0) ? "#3b4728" : "#313c21");
        g.fillRect(px, py, TILE, TILE);
      }
      if (isLane) { g.fillStyle = "rgba(132,204,22,0.55)"; g.fillRect(px, laneTop ? py : py + TILE - 2, TILE, 2); }
      else if (h % 4 === 0) { g.fillStyle = "rgba(132,204,22,0.28)"; g.fillRect(px + 6, py + 10, 8, 6); }
    } else if (id === "desert") {
      const k = isLane ? "d4.ochre_0" : ("d4.sand_" + (h % 4));
      if (!drawAtlas(g, k, px, py, TILE, TILE)) {
        g.fillStyle = isLane ? "#d8aa62" : ((h % 2 === 0) ? "#dfb971" : "#d1a65b");
        g.fillRect(px, py, TILE, TILE);
      }
      if (isLane) {
        g.fillStyle = "rgba(254,243,199,0.22)"; g.fillRect(px, py, TILE, TILE);
        g.fillStyle = "#f59e0b"; g.fillRect(px, laneTop ? py : py + TILE - 2, TILE, 2);
        g.fillStyle = "rgba(180,83,9,0.35)"; g.fillRect(px, laneTop ? py + 2 : py + TILE - 4, TILE, 2);
      }
    } else if (id === "volcan") {
      const k = isLane ? "v5.ash_plat_0" : ((h % 3 === 0) ? "v5.ash_rose_0" : ((h % 2 === 0) ? "v5.dark_soil_0" : "v5.dark_soil_1"));
      if (!drawAtlas(g, k, px, py, TILE, TILE)) {
        g.fillStyle = isLane ? "#3c2829" : ((h % 2 === 0) ? "#2e1a1b" : "#241315");
        g.fillRect(px, py, TILE, TILE);
      }
      g.fillStyle = isLane ? "rgba(68,20,20,0.42)" : "rgba(88,18,18,0.50)";
      g.fillRect(px, py, TILE, TILE);
      if (isLane) {
        g.fillStyle = "#f97316"; g.fillRect(px, laneTop ? py : py + TILE - 2, TILE, 2);
        g.fillStyle = "rgba(253,224,71,0.55)"; g.fillRect(px + 6, laneTop ? py + 1 : py + TILE - 3, 12, 1);
      } else if (h % 2 === 0) {
        g.fillStyle = "#991b1b"; g.fillRect(px + 5, py + 13, 12, 3); g.fillRect(px + 14, py + 11, 3, 9);
        g.fillStyle = "#f97316"; g.fillRect(px + 6, py + 14, 10, 2); g.fillRect(px + 15, py + 12, 2, 7);
        g.fillStyle = "#fde047"; g.fillRect(px + 9, py + 14, 4, 1);
      }
    } else if (id === "glacier") {
      const k = isLane ? "g6.f_ice_0" : ((h % 2 === 0) ? "g6.snow_0" : "g6.snow_1");
      if (!drawAtlas(g, k, px, py, TILE, TILE)) {
        g.fillStyle = isLane ? "#9bc6e5" : ((h % 2 === 0) ? "#cfe7f7" : "#bcdbf0");
        g.fillRect(px, py, TILE, TILE);
      }
      if (isLane) {
        g.fillStyle = "rgba(224,242,254,0.22)"; g.fillRect(px, py, TILE, TILE);
        g.fillStyle = "#e0f2fe"; g.fillRect(px, laneTop ? py : py + TILE - 2, TILE, 2);
      }
    } else if (id === "ruines") {
      if (!drawAtlas(g, isLane ? "village.sanc_arena" : "village.sanc_floor", px, py, TILE, TILE)) {
        g.fillStyle = isLane ? "#3a2d5a" : ((h % 2 === 0) ? "#2e2447" : "#271d3d");
        g.fillRect(px, py, TILE, TILE);
      }
      g.fillStyle = isLane ? "rgba(139,92,246,0.24)" : "rgba(124,58,237,0.18)";
      g.fillRect(px, py, TILE, TILE);
      if (isLane) { g.fillStyle = "#c084fc"; g.fillRect(px, laneTop ? py : py + TILE - 2, TILE, 2); }
      g.strokeStyle = "rgba(167,139,250,0.24)"; g.lineWidth = 1; g.strokeRect(px + 1, py + 1, TILE - 2, TILE - 2);
    } else {
      // Sanctuaire Bleu Nuit & Or (v79d)
      const k = isLane ? ("s8.gold_floor_" + (h % 3)) : ("s8.sky_floor_" + (h % 3));
      if (!drawAtlas(g, k, px, py, TILE, TILE)) {
        g.fillStyle = isLane ? "#28355c" : ((h % 2 === 0) ? "#16213d" : "#121b33");
        g.fillRect(px, py, TILE, TILE);
      }
      g.fillStyle = isLane ? "rgba(250,204,21,0.16)" : "rgba(15,23,48,0.34)";
      g.fillRect(px, py, TILE, TILE);
      if (isLane) { g.fillStyle = "#facc15"; g.fillRect(px, laneTop ? py : py + TILE - 2, TILE, 2); }
      g.strokeStyle = "rgba(250,204,21,0.30)"; g.lineWidth = 1; g.strokeRect(px + 1, py + 1, TILE - 2, TILE - 2);
    }

    // Fine bordure de transition entre l'enclave biome et l'allée centrale
    if (dock.side === "west" && x === 12) {
      g.fillStyle = "rgba(15,23,42,0.32)"; g.fillRect(px + TILE - 2, py, 2, TILE);
      g.fillStyle = "rgba(255,255,255,0.14)"; g.fillRect(px + TILE - 3, py, 1, TILE);
    } else if (dock.side === "east" && x === 17) {
      g.fillStyle = "rgba(15,23,42,0.32)"; g.fillRect(px, py, 2, TILE);
      g.fillStyle = "rgba(255,255,255,0.14)"; g.fillRect(px + 2, py, 1, TILE);
    }
  }

  function drawPierSegment(g, dock, x, y, TILE) {
    const px = x * TILE, py = y * TILE;
    const st = STYLES[dock.id] || STYLES.prairie;
    const isTopRow = (y === dock.rowY);
    const isTip = (dock.side === "west" ? x === dock.pier.x0 : x === dock.pier.x1);

    if (!isTopRow) {
      g.fillStyle = "rgba(4,12,24,0.48)"; g.fillRect(px, py + TILE - 1, TILE, 9);
      g.fillStyle = st.post;
      g.fillRect(px + 3, py + TILE - 2, 5, 12);
      g.fillRect(px + TILE - 8, py + TILE - 2, 5, 12);
      g.fillStyle = "rgba(255,255,255,0.18)";
      g.fillRect(px + 4, py + TILE, 1, 7);
      g.fillRect(px + TILE - 7, py + TILE, 1, 7);
    }

    if (dock.id === "glacier" && drawAtlas(g, "g6.bridge_c", px, py, TILE, TILE)) {
      g.fillStyle = "rgba(224,242,254,0.20)"; g.fillRect(px, py, TILE, TILE);
    } else {
      g.fillStyle = st.pierBase; g.fillRect(px, py, TILE, TILE);
      for (let bx = 0; bx < TILE; bx += 8) {
        g.fillStyle = ((bx / 8) % 2 === 0) ? st.pierBase : st.pierAlt;
        g.fillRect(px + bx, py, 7, TILE);
        g.fillStyle = "rgba(0,0,0,0.28)"; g.fillRect(px + bx + 7, py, 1, TILE);
        g.fillStyle = (dock.id === "volcan") ? "#f97316" : (dock.id === "sanctuaire" ? "#facc15" : "rgba(15,23,42,0.45)");
        g.fillRect(px + bx + 2, py + 4, 2, 2);
        g.fillRect(px + bx + 2, py + TILE - 6, 2, 2);
      }
    }

    if (isTopRow) {
      g.fillStyle = st.post; g.fillRect(px, py, TILE, 4);
      g.fillStyle = st.pierEdge; g.fillRect(px, py + 1, TILE, 2);
    } else {
      g.fillStyle = st.post; g.fillRect(px, py + TILE - 4, TILE, 4);
      g.fillStyle = st.pierEdge; g.fillRect(px, py + TILE - 4, TILE, 2);
    }

    if (isTip) {
      const bx = dock.side === "west" ? px + 2 : px + TILE - 9;
      const by = isTopRow ? py + 3 : py + TILE - 10;
      g.fillStyle = st.post; g.fillRect(bx, by, 7, 7);
      g.fillStyle = st.pierEdge; g.fillRect(bx + 1, by + 1, 5, 3);
      g.fillStyle = "rgba(255,255,255,0.32)"; g.fillRect(bx + 1, by + 1, 3, 1);
    }
  }

  function ensureTileCache(hub) {
    const sig = getReadySig();
    if (tileCache && tileCacheSig === sig) return tileCache;

    const { W, H, TILE, DOCKS, isLandTile, getDockAtShore, getDockAtPier } = hub;
    const c = document.createElement("canvas");
    c.width = W * TILE; c.height = H * TILE;
    const g = c.getContext("2d");
    g.imageSmoothingEnabled = false;

    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const px = x * TILE, py = y * TILE;
        const pierDock = getDockAtPier(x, y);
        if (pierDock) { drawPierSegment(g, pierDock, x, y, TILE); continue; }
        if (!isLandTile(x, y)) continue;

        const shoreDock = getDockAtShore(x, y);
        const isAvenue = (x >= 13 && x <= 16 && y >= 1 && y <= 24);
        const isParvis = (y >= 2 && y <= 4 && x >= 8 && x <= 21);
        const isBelvedere = (y >= 23 && y <= 25 && x >= 8 && x <= 21);
        const isMidPlaza = (x >= 12 && x <= 17 && y >= 9 && y <= 14);
        if (isAvenue || isParvis || isBelvedere || isMidPlaza) {
          if (!drawAtlas(g, "village.plaza", px, py, TILE, TILE)) {
            g.fillStyle = ((x + y) % 2 === 0) ? "#d8c8a6" : "#cbb996";
            g.fillRect(px, py, TILE, TILE);
          }
          if (x === 13 && y >= 2 && y <= 23) {
            g.fillStyle = "rgba(82,66,42,0.55)"; g.fillRect(px, py, 3, TILE);
            if (y % 3 === 0) { g.fillStyle = "#f59e0b"; g.fillRect(px + 1, py + 14, 2, 3); }
          }
          if (x === 16 && y >= 2 && y <= 23) {
            g.fillStyle = "rgba(82,66,42,0.55)"; g.fillRect(px + TILE - 3, py, 3, TILE);
            if (y % 3 === 0) { g.fillStyle = "#f59e0b"; g.fillRect(px + TILE - 3, py + 14, 2, 3); }
          }
        } else if (shoreDock) {
          drawShoreTile(g, shoreDock, x, y, TILE);
        } else if (!drawAtlas(g, "village.path", px, py, TILE, TILE)) {
          g.fillStyle = "#b5a482"; g.fillRect(px, py, TILE, TILE);
        }

        // Murs de quai en maçonnerie biseautée & ligne de mousse
        const wN = y > 0 && !isLandTile(x, y - 1) && !getDockAtPier(x, y - 1);
        const wS = y < H - 1 && !isLandTile(x, y + 1) && !getDockAtPier(x, y + 1);
        const wW = x > 0 && !isLandTile(x - 1, y) && !getDockAtPier(x - 1, y);
        const wE = x < W - 1 && !isLandTile(x + 1, y) && !getDockAtPier(x + 1, y);
        if (wN) { g.fillStyle = "#cbd5e1"; g.fillRect(px, py, TILE, 3); g.fillStyle = "#475569"; g.fillRect(px, py + 3, TILE, 2); }
        if (wW) { g.fillStyle = "#94a3b8"; g.fillRect(px, py, 3, TILE); g.fillStyle = "#475569"; g.fillRect(px + 3, py, 1, TILE); }
        if (wE) { g.fillStyle = "#475569"; g.fillRect(px + TILE - 3, py, 3, TILE); g.fillStyle = "#94a3b8"; g.fillRect(px + TILE - 4, py, 1, TILE); }
        if (wS) {
          g.fillStyle = "#94a3b8"; g.fillRect(px, py + TILE - 4, TILE, 4);
          g.fillStyle = "#475569"; g.fillRect(px, py + TILE, TILE, 8);
          g.fillStyle = "#334155";
          for (let jx = 8; jx < TILE; jx += 12) g.fillRect(px + jx, py + TILE, 1, 8);
          g.fillRect(px, py + TILE + 4, TILE, 1);
          g.fillStyle = "#2f5e4e"; g.fillRect(px, py + TILE + 7, TILE, 2);
          g.fillStyle = "#1e293b"; g.fillRect(px, py + TILE + 9, TILE, 1);
        }
        // Rambarde de pierre sculptée sur le Belvédère Sud (y=24..25)
        if (wS && y >= 24 && (x < 14 || x > 15)) {
          g.fillStyle = "#e2e8f0"; g.fillRect(px + 2, py + TILE - 8, TILE - 4, 3);
          g.fillStyle = "#64748b";
          g.fillRect(px + 4, py + TILE - 6, 4, 4);
          g.fillRect(px + TILE - 8, py + TILE - 6, 4, 4);
        }
      }
    }

    // Rose des Vents gravée au cœur de l'allée centrale (x=15*TILE, y=12*TILE)
    const rcx = 15 * TILE, rcy = 12 * TILE;
    g.save();
    g.fillStyle = "rgba(30,41,59,0.22)";
    g.beginPath(); g.arc(rcx, rcy, 44, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "rgba(120,82,36,0.55)"; g.lineWidth = 2.5;
    g.beginPath(); g.arc(rcx, rcy, 42, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = "rgba(250,204,21,0.72)"; g.lineWidth = 1.6;
    g.beginPath(); g.arc(rcx, rcy, 33, 0, Math.PI * 2); g.stroke();
    for (let i = 0; i < 16; i++) {
      const a = (Math.PI * 2 * i) / 16;
      const len = i % 4 === 0 ? 38 : (i % 2 === 0 ? 27 : 18);
      g.fillStyle = i % 4 === 0 ? "rgba(217,119,6,0.82)" : (i % 2 === 0 ? "rgba(51,65,85,0.62)" : "rgba(148,163,184,0.45)");
      g.beginPath();
      g.moveTo(rcx + Math.cos(a) * len, rcy + Math.sin(a) * len);
      g.lineTo(rcx + Math.cos(a + 0.24) * 8, rcy + Math.sin(a + 0.24) * 8);
      g.lineTo(rcx + Math.cos(a - 0.24) * 8, rcy + Math.sin(a - 0.24) * 8);
      g.closePath(); g.fill();
    }
    g.fillStyle = "#f59e0b"; g.beginPath(); g.arc(rcx, rcy, 6, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#fef08a"; g.beginPath(); g.arc(rcx, rcy, 2.6, 0, Math.PI * 2); g.fill();
    g.font = "900 8px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = "#451a03";
    g.fillText("N", rcx, rcy - 46); g.fillText("S", rcx, rcy + 47);
    g.fillText("O", rcx - 47, rcy); g.fillText("E", rcx + 47, rcy);
    g.restore();

    // Parterres fleuris non-bloquants intégrés au pavage
    const beds = [
      [10, 9, "village.flowerbed_b"], [20, 9, "village.flowerbed_p"],
      [11, 14, "village.flowerbed_r"], [18, 14, "village.flowerbed_w"],
      [17, 2, "village.flowerbed_w"], [10, 19, "village.bush_blue"], [19, 19, "village.bush_pink"]
    ];
    beds.forEach(([bx, by, key]) => drawAtlas(g, key, bx * TILE + 3, by * TILE + 3, 26, 26));

    // Petites pierres runiques intégrées sur le quai Ruines
    const rDock = DOCKS.find(d => d.id === "ruines");
    if (rDock) {
      drawAtlas(g, "r7.rune_p_0", 10 * TILE + 6, rDock.rowY * TILE + 6, 20, 20);
      drawAtlas(g, "r7.rune_p_2", 10 * TILE + 6, (rDock.rowY + 1) * TILE + 6, 20, 20);
    }

    tileCache = c; tileCacheSig = sig;
    return tileCache;
  }

  function drawOcean(g, hub, camX, camY, curW, curH, tSec, frame4) {
    const { TILE, DOCKS } = hub;
    g.fillStyle = "#164e73"; g.fillRect(0, 0, curW, curH);

    const hasWater = hasKey("village.water");
    const c0 = Math.floor(camX / TILE), c1 = Math.ceil((camX + curW) / TILE);
    const r0 = Math.floor(camY / TILE), r1 = Math.ceil((camY + curH) / TILE);
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        const dx = c * TILE - camX, dy = r * TILE - camY;
        if (!hasWater || !drawAtlas(g, "village.water", dx, dy, TILE, TILE, { frame: frame4 })) {
          g.fillStyle = ((c + r + frame4) % 2 === 0) ? "#1b5e87" : "#1f6a96";
          g.fillRect(dx, dy, TILE, TILE);
          const ox = (frame4 * 5 + r * 3) % 22;
          g.fillStyle = "rgba(186,230,253,0.28)";
          g.fillRect(dx + ox, dy + 8, 7, 2);
          g.fillRect(dx + ((ox + 13) % 24), dy + 22, 6, 2);
        }
      }
    }

    g.save();
    g.translate(-camX, -camY);

    // Écume animée le long des quais Ouest/Est/Sud
    const foamPulse = Math.sin(tSec * 2.6) * 2;
    g.fillStyle = "rgba(224,242,254,0.34)";
    g.fillRect(8 * TILE - 4 + foamPulse * 0.5, 2 * TILE, 4, 23 * TILE);
    g.fillRect(22 * TILE - foamPulse * 0.5, 2 * TILE, 4, 23 * TILE);
    g.fillRect(11 * TILE, 26 * TILE + 8 + foamPulse * 0.4, 8 * TILE, 4);

    // Récifs rocheux extérieurs entourés d'écume
    REEFS.forEach(([rx, ry, sc], i) => {
      const cx = (rx + 0.5) * TILE, cy = (ry + 0.5) * TILE;
      const fw = Math.sin(tSec * 2.1 + i * 1.4) * 2.2;
      g.strokeStyle = "rgba(224,242,254,0.42)"; g.lineWidth = 1.6;
      g.beginPath(); g.ellipse(cx, cy + 4, 18 * sc + fw, 10 * sc + fw * 0.5, 0, 0, Math.PI * 2); g.stroke();
      g.fillStyle = "#334155"; g.beginPath(); g.ellipse(cx, cy + 2, 13 * sc, 7 * sc, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#64748b"; g.beginPath(); g.ellipse(cx - 2, cy, 9 * sc, 5 * sc, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#94a3b8"; g.fillRect(cx - 4, cy - 3, 5, 3);
    });

    // Bouées maritimes rouge & blanc qui tanguent
    BUOYS.forEach(([bx, by], i) => {
      const cx = bx * TILE, cy = by * TILE + Math.sin(tSec * 2.8 + i * 2) * 2;
      g.strokeStyle = "rgba(224,242,254,0.38)"; g.lineWidth = 1.2;
      g.beginPath(); g.ellipse(cx, cy + 7, 8, 3.5, 0, 0, Math.PI * 2); g.stroke();
      g.fillStyle = "#dc2626"; g.fillRect(cx - 4, cy, 8, 8);
      g.fillStyle = "#f8fafc"; g.fillRect(cx - 4, cy + 2, 8, 3);
      g.fillStyle = "#1e293b"; g.fillRect(cx - 1, cy - 6, 2, 6);
      g.fillStyle = (Math.sin(tSec * 4 + i) > 0) ? "#fde047" : "#f97316";
      g.fillRect(cx - 2, cy - 8, 4, 3);
    });

    // Halos colorés & effets aquatiques autour des 8 pontons
    for (const d of DOCKS) {
      const st = STYLES[d.id] || STYLES.prairie;
      const cx = (d.side === "west" ? 3.8 : 26.2) * TILE;
      const cy = (d.rowY + 1) * TILE;
      const grad = g.createRadialGradient(cx, cy, 12, cx, cy, 128);
      grad.addColorStop(0, st.waterTint); grad.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = grad; g.beginPath(); g.arc(cx, cy, 128, 0, Math.PI * 2); g.fill();
      g.fillStyle = "rgba(224,242,254,0.28)";
      g.fillRect(d.pier.x0 * TILE, (d.rowY + 2) * TILE + 8 + foamPulse * 0.4, 4 * TILE, 2);

      const drift = Math.sin(tSec * 1.4 + d.rowY) * 3;
      if (d.id === "prairie") {
        g.fillStyle = "rgba(249,168,212,0.75)";
        g.fillRect(cx - 18 + drift, cy + 38, 3, 2); g.fillRect(cx + 14 - drift, cy - 42, 3, 2);
      } else if (d.id === "foret") {
        g.fillStyle = "rgba(52,211,153,0.68)";
        g.fillRect(cx + 12 + drift, cy + 40, 4, 2); g.fillRect(cx - 22 - drift, cy - 38, 4, 2);
      } else if (d.id === "marais") {
        drawAtlas(g, "village.water_lily_a", cx + 22, cy + 38 + drift * 0.5, 18, 18);
        drawAtlas(g, "village.water_lily_b", cx - 18, cy - 50 - drift * 0.5, 18, 18);
      } else if (d.id === "desert") {
        g.fillStyle = "rgba(254,243,199,0.52)";
        g.fillRect(cx - 24 + drift * 1.4, cy + 36, 14, 2); g.fillRect(cx + 6 - drift, cy - 44, 12, 2);
      } else if (d.id === "volcan") {
        const pulse = 0.28 + 0.16 * Math.sin(tSec * 3.4);
        g.fillStyle = `rgba(251,146,60,${pulse.toFixed(2)})`;
        g.fillRect(cx - 28, cy + 40, 26, 3); g.fillRect(cx + 4, cy - 42, 22, 3);
        g.fillStyle = `rgba(254,240,138,${(pulse * 0.9).toFixed(2)})`;
        g.fillRect(cx - 20, cy + 40, 10, 2);
      } else if (d.id === "glacier") {
        g.fillStyle = "rgba(224,242,254,0.82)";
        g.fillRect(cx + 18, cy + 44 + drift, 18, 8); g.fillRect(cx - 10, cy - 50 - drift, 16, 7);
        g.fillStyle = "rgba(255,255,255,0.92)"; g.fillRect(cx + 20, cy + 44 + drift, 14, 3);
      } else if (d.id === "ruines") {
        const a = 0.30 + 0.28 * Math.sin(tSec * 2.5);
        g.strokeStyle = `rgba(192,132,252,${a.toFixed(2)})`; g.lineWidth = 1.4;
        g.beginPath(); g.arc(cx - 14, cy + 40, 8 + Math.sin(tSec * 2) * 2, 0, Math.PI * 2); g.stroke();
      } else if (d.id === "sanctuaire") {
        for (let i = 0; i < 5; i++) {
          const sx = cx + Math.sin(tSec * 0.8 + i * 1.9) * 44;
          const sy = cy + Math.cos(tSec * 1.1 + i * 1.6) * 42;
          const a = 0.38 + 0.45 * Math.sin(tSec * 3.8 + i * 1.5);
          g.fillStyle = `rgba(254,249,195,${Math.max(0, a).toFixed(2)})`; g.fillRect(sx, sy, 3, 3);
        }
      }
    }

    // 4 mouettes planant au-dessus de l'océan
    GULLS.forEach(gl => {
      const mx = ((gl.x0 + tSec * gl.sx) % (hub.W * TILE) + hub.W * TILE) % (hub.W * TILE);
      const my = ((gl.y0 + tSec * gl.sy) % (hub.H * TILE) + hub.H * TILE) % (hub.H * TILE);
      const flap = Math.sin(tSec * 6.5 + gl.p) * 3;
      g.strokeStyle = "rgba(15,23,42,0.18)"; g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(mx - 6, my + 18); g.lineTo(mx, my + 16); g.lineTo(mx + 6, my + 18); g.stroke();
      g.strokeStyle = "#f8fafc"; g.lineWidth = 1.8;
      g.beginPath(); g.moveTo(mx - 7, my - flap); g.quadraticCurveTo(mx - 3, my - 3, mx, my);
      g.quadraticCurveTo(mx + 3, my - 3, mx + 7, my - flap); g.stroke();
    });
    g.restore();
  }

  function drawBoat(g, dock, TILE, tSec, unlocked) {
    const st = STYLES[dock.id] || STYLES.prairie;
    const isWest = dock.side === "west";
    const bx = (isWest ? 2.1 : 26.2) * TILE;
    const bob = Math.sin(tSec * 2.0 + dock.rowY * 0.7) * 2.2;
    const by = (dock.rowY + 0.35) * TILE + bob;
    const bw = 54, bh = 38, mx = bx + bw * 0.5;

    g.save();
    g.fillStyle = "rgba(4,12,24,0.36)";
    g.beginPath(); g.ellipse(mx, by + bh - 4, bw * 0.48, 10, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = st.waterFoam; g.lineWidth = 1.5;
    g.beginPath(); g.ellipse(mx, by + bh - 3, bw * 0.52 + Math.sin(tSec * 3 + dock.rowY), 11, 0, 0, Math.PI * 2); g.stroke();

    // Corde d'amarrage
    g.strokeStyle = "#cbd5e1"; g.lineWidth = 1.4;
    g.beginPath();
    if (isWest) { g.moveTo(bx + bw - 6, by + 16); g.lineTo(4 * TILE + 6, (dock.rowY + 0.35) * TILE + 4); }
    else { g.moveTo(bx + 6, by + 16); g.lineTo(26 * TILE - 6, (dock.rowY + 0.35) * TILE + 4); }
    g.stroke();

    // Coque détaillée
    g.fillStyle = st.boatHull;
    g.beginPath();
    g.moveTo(bx + 3, by + 16); g.lineTo(bx + bw - 3, by + 16);
    g.lineTo(bx + bw - 10, by + 32); g.lineTo(bx + 10, by + 32);
    g.closePath(); g.fill();
    g.fillStyle = "rgba(0,0,0,0.22)"; g.fillRect(bx + 10, by + 23, bw - 20, 2);
    g.strokeStyle = st.boatTrim; g.lineWidth = 2;
    g.beginPath(); g.moveTo(bx + 4, by + 17); g.lineTo(bx + bw - 4, by + 17); g.stroke();

    // Proue / ornements propres à chaque biome
    const px = isWest ? bx + 4 : bx + bw - 6;
    if (dock.id === "glacier") {
      g.fillStyle = "#e0f2fe"; g.fillRect(px - 2, by + 8, 5, 10); g.fillRect(px - 4, by + 5, 6, 4);
    } else if (dock.id === "volcan") {
      g.fillStyle = "#f97316"; g.fillRect(px - 1, by + 12, 4, 5);
      g.fillStyle = "#fde047"; g.fillRect(px, by + 13, 2, 2);
    } else if (dock.id === "prairie") {
      g.fillStyle = "#f472b6"; g.fillRect(bx + 14, by + 18, 4, 4);
      g.fillStyle = "#fef08a"; g.fillRect(bx + 26, by + 18, 4, 4);
      g.fillStyle = "#4ade80"; g.fillRect(bx + 38, by + 18, 4, 4);
    } else if (dock.id === "foret") {
      g.fillStyle = "#34d399"; g.fillRect(bx + 8, by + 20, 8, 3); g.fillRect(bx + 34, by + 21, 7, 3);
    }

    // Mât, voile selon le biome & fanion ondulant
    g.fillStyle = "#332215"; g.fillRect(mx - 2, by - 16, 4, 32);
    g.fillStyle = unlocked ? st.sail : "#64748b";
    g.beginPath();
    if (dock.id === "desert") {
      g.moveTo(mx + 1, by - 14); g.lineTo(mx + (isWest ? -22 : 22), by + 12); g.lineTo(mx + 1, by + 12);
    } else if (dock.id === "marais") {
      g.moveTo(mx + 1, by - 8); g.quadraticCurveTo(mx + (isWest ? -14 : 14), by + 2, mx + 1, by + 12);
    } else {
      g.moveTo(mx + 1, by - 13); g.quadraticCurveTo(mx + (isWest ? -21 : 21), by + 1, mx + 1, by + 12);
    }
    g.closePath(); g.fill();
    g.fillStyle = unlocked ? st.sailStripe : "#475569";
    if (dock.id === "sanctuaire" && unlocked) {
      g.fillRect(mx + (isWest ? -8 : 5), by - 4, 3, 3);
      g.fillRect(mx + (isWest ? -13 : 9), by + 2, 2, 2);
    } else {
      g.fillRect(mx + (isWest ? -11 : 3), by - 2, 8, 3);
    }

    // Fanion de mât
    const fw = Math.sin(tSec * 5 + dock.rowY) * 2;
    g.fillStyle = unlocked ? st.sailStripe : "#475569";
    g.beginPath();
    g.moveTo(mx, by - 16); g.lineTo(mx + (isWest ? -11 : 11), by - 13 + fw); g.lineTo(mx, by - 10);
    g.closePath(); g.fill();

    // Lanterne de proue
    const lx = isWest ? bx + bw - 10 : bx + 8;
    g.fillStyle = unlocked ? (dock.id === "marais" ? "#a3e635" : (dock.id === "ruines" ? "#c084fc" : "#fde047")) : "#475569";
    g.fillRect(lx, by + 11, 4, 5);
    g.restore();
  }

  function drawBiomePropsRow(g, dock, isTop, TILE, tSec, brFrame, stFrame) {
    const isWest = dock.side === "west";
    const xEdge = isWest ? 8 : 21, xA = isWest ? 9 : 20, xB = isWest ? 11 : 18;
    const ty = isTop ? (dock.rowY - 1) : (dock.rowY + 2);
    const put = (key, tx, w, h, ox, oy) => drawAtlas(g, key, tx * TILE + (ox || 0), ty * TILE + (oy || 0), w, h);
    const f4 = Math.floor(tSec * 5) % 4, f8 = Math.floor(tSec * 6) % 8;

    if (dock.id === "prairie") {
      if (isTop) {
        put("village.garden_tree_blossom", xA, 42, 62, -5, -30);
        put("village.flowerbed_p", xB, 28, 28, 2, 2);
        g.fillStyle = "#78350f"; g.fillRect(xEdge * TILE + 13, ty * TILE + 8, 6, 20);
        g.fillStyle = "#4ade80"; g.fillRect(xEdge * TILE + 10, ty * TILE + 4, 12, 6);
      } else {
        put("village.tree_fdr_a", xEdge, 42, 62, -5, -30);
        put("village.garden_sign", xA, 26, 26, 3, 2);
        put("village.bush_pink", xA, 22, 22, 10, 10);
        put("village.flowerbed_w", xB, 28, 28, 2, 2);
      }
      return;
    }
    if (dock.id === "foret") {
      if (isTop) {
        put("village.tree_fdr_b", xEdge, 42, 62, -5, -30);
        put(brFrame ? "village.sanc_brazier_1" : "village.sanc_brazier_0", xA, 26, 44, 3, -14);
        g.fillStyle = "#3f6212"; g.fillRect(xB * TILE + 12, ty * TILE + 10, 8, 18);
        g.fillStyle = "#34d399"; g.fillRect(xB * TILE + 10, ty * TILE + 5, 12, 6);
      } else {
        put("village.sanc_tree_a", xEdge, 42, 60, -5, -28);
        put("village.bush", xA, 28, 28, 2, 2);
        g.fillStyle = "#f43f5e"; g.fillRect(xA * TILE + 20, ty * TILE + 18, 5, 5);
        g.fillStyle = "#fef9c3"; g.fillRect(xA * TILE + 21, ty * TILE + 22, 3, 4);
        put("village.flowerbed_b", xB, 26, 26, 3, 3);
      }
      return;
    }
    if (dock.id === "marais") {
      if (isTop) {
        put("village.sanc_tree_b", xEdge, 40, 58, -4, -26);
        put("village.sanc_crystal", xA, 24, 42, 4, -12);
        const lx = xB * TILE + 12, ly = ty * TILE + 4, wf = Math.sin(tSec * 5) * 1.5;
        g.fillStyle = "#2b2419"; g.fillRect(lx, ly + 8, 8, 20);
        g.fillStyle = "#84cc16"; g.fillRect(lx, ly - 4 + wf, 8, 8);
        g.fillStyle = "#ecfccb"; g.fillRect(lx + 2, ly - 2 + wf, 4, 4);
      } else {
        put("village.sanc_tree_a", xEdge, 40, 58, -4, -26);
        put("village.bush", xA, 26, 26, 3, 4);
        g.fillStyle = "#3f6212"; g.fillRect(xB * TILE + 8, ty * TILE + 10, 3, 18);
        g.fillRect(xB * TILE + 16, ty * TILE + 6, 3, 22);
        g.fillStyle = "#84cc16"; g.fillRect(xB * TILE + 7, ty * TILE + 6, 5, 6);
      }
      return;
    }
    if (dock.id === "desert") {
      if (isTop) {
        put("d4.palm_a", xEdge, 46, 46, -7, -14);
        put("d4.cactus_ta", xA, 24, 36, 4, -6);
        put("d4.flw_gold", xA, 16, 16, 14, 14);
        put("d4b.tbraz_" + f4, xB, 26, 44, 3, -14);
      } else {
        put("d4.spire_a", xEdge, 24, 44, 4, -14);
        put("d4b.stall_jars", xA, 30, 26, 1, 4);
        put("d4b.sack_spice", xA, 18, 18, 14, 12);
        put("d4b.col_gold", xB, 24, 38, 4, -8);
      }
      return;
    }
    if (dock.id === "volcan") {
      if (isTop) {
        put("v5.cone_ash_" + f4, xEdge, 30, 30, 1, 2);
        put("v5.rc_braz_" + f8, xA, 26, 46, 3, -16);
        put("v5.pedestal_fire_" + f4, xB, 28, 36, 2, -6);
      } else {
        put("v5.lavapot_ash_" + f4, xEdge, 28, 28, 2, 2);
        put("v5.crystal_" + f8, xA, 26, 40, 3, -10);
        put("v5.rock_ash_0", xA, 20, 20, 12, 12);
        put("v5.banner_" + f4, xB, 24, 42, 4, -12);
      }
      return;
    }
    if (dock.id === "glacier") {
      if (isTop) {
        put("g6.tree_ice_a", xEdge, 44, 46, -6, -16);
        put("g6.cry_tall_" + f4, xA, 26, 48, 3, -18);
        put("g6.brazier_" + f8, xB, 24, 40, 4, -10);
      } else {
        put("g6.tree_ice_b", xEdge, 44, 46, -6, -16);
        put("g6.ore_cyan_" + f4, xA, 26, 44, 3, -14);
        put("g6.bush_snow_0", xA, 22, 22, 10, 10);
        put("g6.hsign_a", xB, 30, 30, 1, 2);
      }
      return;
    }
    if (dock.id === "ruines") {
      if (isTop) {
        put("r7.pil_m_4", xEdge, 26, 56, 3, -26);
        put("r7.brazier_l_" + f8, xA, 26, 46, 3, -16);
        put("r7.banner_r_" + f4, xB, 24, 44, 4, -14);
      } else {
        put("village.sanc_pillar_broken", xEdge, 24, 42, 4, -12);
        g.fillStyle = "#3b285e"; g.fillRect(xA * TILE + 8, ty * TILE + 12, 16, 16);
        put("r7.orb_b", xA, 22, 22, 5, -2 + Math.sin(tSec * 3) * 2);
        put("r7.pil_s_3", xB, 24, 48, 4, -18);
      }
      return;
    }
    // sanctuaire (Bleu Nuit & Or)
    if (isTop) {
      put("s8.d_pillar_v", xEdge, 26, 58, 3, -28);
      put("s8.braz_rb_" + f4, xA, 24, 36, 4, -6);
      put("s8.d_angel_v", xB, 26, 50, 3, -20);
    } else {
      put("s8.bt_blue_" + (Math.floor(tSec * 2) % 5), xEdge, 48, 62, -8, -32);
      put("s8.d_stele_v_0", xA, 24, 44, 4, -14);
      put("s8.lantern_vs_" + (stFrame % 4), xA, 18, 18, 14, 12);
      put("s8.braz_rg_" + f4, xB, 24, 36, 4, -6);
    }
  }

  function drawRouteBoard(g, prop, TILE, tSec, near) {
    const px = prop.x * TILE, py = prop.y * TILE;
    if (near && MR && MR.drawAuraRing) MR.drawAuraRing(g, px + 16, py + 28, 14, 5, "#fde047", 0.55, 2);
    g.fillStyle = "rgba(15,23,42,0.34)"; g.fillRect(px + 2, py + 26, 28, 6);
    g.fillStyle = "#5c3418"; g.fillRect(px + 5, py + 12, 4, 18); g.fillRect(px + 23, py + 12, 4, 18);
    g.fillStyle = "#78350f"; g.fillRect(px + 1, py - 2, 30, 20);
    g.fillStyle = "#fde68a"; g.fillRect(px + 4, py + 1, 24, 14);
    g.fillStyle = "#38bdf8"; g.fillRect(px + 5, py + 2, 22, 12);
    // Petits points colorés de la carte des 8 régions
    const dots = [["#4ade80",7,4],["#10b981",20,4],["#84cc16",8,8],["#f59e0b",21,8],["#f97316",9,11],["#e0f2fe",20,11]];
    dots.forEach(([c, dx, dy]) => { g.fillStyle = c; g.fillRect(px + dx, py + dy, 3, 3); });
    if (near && MR && MR.drawInteractBubble) MR.drawInteractBubble(g, px + 16, py - 10, { kind: "info", active: true, t: tSec });
  }

  function drawSpyglass(g, prop, TILE, tSec, near) {
    const px = prop.x * TILE, py = prop.y * TILE;
    if (near && MR && MR.drawAuraRing) MR.drawAuraRing(g, px + 16, py + 26, 13, 5, "#fde047", 0.55, 2);
    g.fillStyle = "rgba(15,23,42,0.35)"; g.beginPath(); g.ellipse(px + 16, py + 26, 9, 4, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#334155"; g.fillRect(px + 14, py + 10, 4, 16);
    g.fillStyle = "#1e293b"; g.fillRect(px + 10, py + 23, 12, 4);
    g.save(); g.translate(px + 16, py + 10); g.rotate(0.45 + Math.sin(tSec * 0.9) * 0.08);
    g.fillStyle = "#b45309"; g.fillRect(-5, -3, 18, 6);
    g.fillStyle = "#fde047"; g.fillRect(10, -4, 4, 8);
    g.fillStyle = "#38bdf8"; g.fillRect(13, -3, 2, 6);
    g.restore();
    if (near && MR && MR.drawInteractBubble) MR.drawInteractBubble(g, px + 16, py - 6, { kind: "info", active: true, t: tSec });
  }

  function drawLighthouse(g, TILE, tSec) {
    const fx = 15 * TILE, fy = 25 * TILE + 8;
    // Ombre au sol
    g.fillStyle = "rgba(15,23,42,0.42)";
    g.beginPath(); g.ellipse(fx, fy + 16, 30, 11, 0, 0, Math.PI * 2); g.fill();
    // Socle maçonné + porte ferrée
    g.fillStyle = "#475569"; g.fillRect(fx - 22, fy - 4, 44, 22);
    g.fillStyle = "#64748b"; g.fillRect(fx - 20, fy - 6, 40, 6);
    g.fillStyle = "#1e293b"; g.fillRect(fx - 7, fy + 2, 14, 16);
    g.fillStyle = "#78350f"; g.fillRect(fx - 5, fy + 4, 10, 14);
    g.fillStyle = "#fde047"; g.fillRect(fx + 2, fy + 10, 2, 2);
    // Corps cylindrique blanc & bandes rouge marin
    g.fillStyle = "#f1f5f9"; g.fillRect(fx - 15, fy - 52, 30, 48);
    g.fillStyle = "#cbd5e1"; g.fillRect(fx + 6, fy - 52, 9, 48);
    g.fillStyle = "#dc2626"; g.fillRect(fx - 15, fy - 40, 30, 11); g.fillRect(fx - 15, fy - 18, 30, 10);
    g.fillStyle = "#991b1b"; g.fillRect(fx + 6, fy - 40, 9, 11); g.fillRect(fx + 6, fy - 18, 9, 10);
    g.fillStyle = "#0f172a"; g.fillRect(fx - 2, fy - 30, 4, 6);
    // Galerie & rambarde
    g.fillStyle = "#334155"; g.fillRect(fx - 20, fy - 56, 40, 5);
    g.fillStyle = "#e2e8f0";
    for (let rx = -18; rx <= 18; rx += 6) g.fillRect(fx + rx, fy - 62, 2, 6);
    g.fillRect(fx - 19, fy - 62, 38, 2);
    // Lanterne dorée pulsante
    const gp = 0.72 + 0.28 * Math.sin(tSec * 4.2);
    g.fillStyle = `rgba(254,240,138,${gp.toFixed(2)})`; g.fillRect(fx - 11, fy - 74, 22, 14);
    g.fillStyle = "#f59e0b"; g.fillRect(fx - 12, fy - 74, 2, 14); g.fillRect(fx + 10, fy - 74, 2, 14);
    // Coupole ardoise & girouette
    g.fillStyle = "#1e293b";
    g.beginPath(); g.moveTo(fx - 15, fy - 74); g.lineTo(fx, fy - 90); g.lineTo(fx + 15, fy - 74); g.closePath(); g.fill();
    g.fillStyle = "#fde047"; g.fillRect(fx - 1, fy - 98, 2, 10); g.fillRect(fx - 4, fy - 95, 8, 2);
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
      else g.fillStyle = `rgba(224,242,254,${(alphaBase * 0.55).toFixed(2)})`;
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

  function drawDockLock(g, dock, TILE) {
    const cx = (dock.side === "west" ? 5 : 24) * TILE + 14;
    const y0 = dock.rowY * TILE, y1 = (dock.rowY + 2) * TILE;
    // Bornes fer forgé haut & bas
    g.fillStyle = "#1e293b"; g.fillRect(cx - 5, y0 - 2, 10, 10); g.fillRect(cx - 5, y1 - 8, 10, 10);
    g.fillStyle = "#64748b"; g.fillRect(cx - 3, y0, 6, 4); g.fillRect(cx - 3, y1 - 6, 6, 4);
    // Chaîne à maillons
    for (let ly = y0 + 8; ly < y1 - 8; ly += 6) {
      g.fillStyle = "#0f172a"; g.fillRect(cx - 2, ly, 4, 5);
      g.fillStyle = ((ly / 6) % 2 === 0) ? "#94a3b8" : "#475569"; g.fillRect(cx - 1, ly + 1, 2, 3);
    }
    // Écusson / cadenas doré & cramoisi
    const my = dock.rowY * TILE + TILE;
    g.fillStyle = "#1e293b"; g.beginPath(); g.arc(cx, my, 10, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#be123c"; g.beginPath(); g.arc(cx, my, 8, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#fde047"; g.lineWidth = 1.6; g.beginPath(); g.arc(cx, my - 2, 3.5, Math.PI, 0); g.stroke();
    g.fillStyle = "#fde047"; g.fillRect(cx - 4, my - 1, 8, 6);
    g.fillStyle = "#451a03"; g.fillRect(cx - 1, my + 1, 2, 3);
  }

  function draw(ctx, canvas, dt, anim) {
    const hub = H();
    if (!hub || !hub.inside || !ctx) return;

    const { W, H: MAP_H, TILE, VIEW_W, VIEW_H, DOCKS, EXIT_TILES, LANTERNS, player, camera } = hub;
    const npcs = hub.HUB_NPCS || (hub.CAPTAIN_NPC ? [hub.CAPTAIN_NPC] : []);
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
    const frame4 = Math.floor(nowA / 240) % 4;
    const brFrame = Math.floor(nowA / 170) % 2;
    const stFrame = Math.floor(nowA / 420) % 4;
    const atm = hub.atmosphere || { dominantDock: null, dominantWeight: 0, tintRgb: "0,0,0", tintAlpha: 0, vignetteRgb: "6,18,38", vignetteAlpha: 0.24, accentHex: "#38bdf8", particleKind: "breeze" };

    // Couche 1 : Océan vivant
    drawOcean(g, hub, camX, camY, curW, curH, tSec, frame4);

    // Couche 2 : Cache péninsule & 8 pontons
    g.save();
    g.translate(-camX, -camY);
    const tc = ensureTileCache(hub);
    if (tc) g.drawImage(tc, 0, 0);

    // Tapis doré de sortie Nord
    EXIT_TILES.forEach(([ex, ey]) => {
      g.fillStyle = hub.nearExit ? "rgba(253,224,71,0.40)" : "rgba(253,224,71,0.20)";
      g.fillRect(ex * TILE + 2, ey * TILE + 2, TILE - 4, TILE - 4);
    });

    // Barques, verrous soignés & chevrons d'embarquement
    for (const d of DOCKS) {
      const unlocked = hub.isDockUnlocked(d);
      drawBoat(g, d, TILE, tSec, unlocked);
      if (!unlocked) {
        drawDockLock(g, d, TILE);
      } else if (hub.nearbyDock && hub.nearbyDock.id === d.id) {
        const pulse = Math.sin(tSec * 6) * 3;
        const ax = (d.side === "west" ? 4.35 : 25.65) * TILE + (d.side === "west" ? -pulse : pulse);
        const ay = (d.rowY + 1) * TILE;
        g.save(); g.font = "900 18px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
        g.fillStyle = "#0f172a"; g.fillText(d.side === "west" ? "◀" : "▶", ax + 1, ay + 1);
        g.fillStyle = "#fde047"; g.fillText(d.side === "west" ? "◀" : "▶", ax, ay);
        g.restore();
      }
    }

    // Couche 3 : Tri en profondeur Y (rangées haut & bas séparées pour les 8 quais !)
    const items = [];
    for (const d of DOCKS) {
      items.push({ y: (d.rowY - 1 + 0.92) * TILE, draw: () => drawBiomePropsRow(g, d, true, TILE, tSec, brFrame, stFrame) });
      items.push({ y: (d.rowY + 2 + 0.92) * TILE, draw: () => drawBiomePropsRow(g, d, false, TILE, tSec, brFrame, stFrame) });
    }

    // Arche Nord + 2 braseros + fanions
    items.push({
      y: 1.45 * TILE,
      draw: () => {
        if (!drawAtlas(g, "village.arch_north", 13.5 * TILE - 10, -2, 116, 62)) {
          g.fillStyle = "#475569"; g.fillRect(13.5 * TILE, 2, 96, 20);
        }
        const fw = Math.sin(tSec * 4) * 2;
        g.fillStyle = "#dc2626"; g.fillRect(13.5 * TILE + 8, 12, 6, 12 + fw * 0.4);
        g.fillStyle = "#f59e0b"; g.fillRect(16.5 * TILE - 14, 12, 6, 12 - fw * 0.4);
      }
    });
    [[13, 1], [16, 1]].forEach(([bx, by]) => {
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

    // Nord-Ouest : Capitainerie, tonneaux, caisses & ancre
    items.push({
      y: 3.95 * TILE,
      draw: () => {
        g.fillStyle = "rgba(15,23,42,0.28)"; g.fillRect(8 * TILE + 2, 3.6 * TILE, 92, 14);
        if (!drawAtlas(g, "village.building.cottage_blue", 8 * TILE - 2, 1.3 * TILE, 102, 82)) {
          g.fillStyle = "#1e3a8a"; g.fillRect(8 * TILE, 1.8 * TILE, 96, 62);
        }
        g.fillStyle = "#fde047"; g.fillRect(9.2 * TILE, 3.15 * TILE, 10, 7);
      }
    });
    items.push({ y: 2.9 * TILE, draw: () => { if (!drawAtlas(g, "d4b.barrel_stack", 11 * TILE, 2 * TILE - 4, 32, 28)) drawAtlas(g, "interior.prop.barrel", 11 * TILE + 4, 2 * TILE + 4, 24, 24); } });
    items.push({
      y: 4.9 * TILE,
      draw: () => {
        drawAtlas(g, "d4b.crate_stack", 8 * TILE, 4 * TILE - 2, 30, 28);
        g.fillStyle = "#475569"; g.fillRect(8 * TILE + 22, 4 * TILE + 12, 3, 12); g.fillRect(8 * TILE + 19, 4 * TILE + 20, 9, 3);
      }
    });

    // Nord-Est : Étal portuaire, arbre fleuri
    items.push({
      y: 2.92 * TILE,
      draw: () => {
        drawAtlas(g, "d4b.stall_jars", 19 * TILE, 2 * TILE - 2, 34, 28);
        drawAtlas(g, "d4b.awning_top", 19.8 * TILE, 2 * TILE - 4, 38, 22);
        drawAtlas(g, "d4b.crate_stack", 20 * TILE + 4, 2 * TILE + 4, 28, 24);
        drawAtlas(g, "d4b.sack_grain", 21 * TILE + 2, 2 * TILE + 6, 24, 22);
      }
    });
    items.push({ y: 3.92 * TILE, draw: () => drawAtlas(g, "village.garden_tree_blossom", 21 * TILE - 6, 3 * TILE - 32, 44, 64) });

    // Bandes inter-quais : tonneaux, caisses, jarres, table de cartographie, bancs, stèles
    items.push({ y: 9.9 * TILE, draw: () => drawAtlas(g, "d4b.barrel_stack", 8 * TILE, 9 * TILE - 2, 32, 28) });
    items.push({ y: 9.9 * TILE, draw: () => drawAtlas(g, "d4b.crate_stack", 21 * TILE, 9 * TILE - 2, 32, 28) });
    items.push({
      y: 9.9 * TILE,
      draw: () => {
        g.fillStyle = "#5c3418"; g.fillRect(18 * TILE + 2, 9 * TILE + 8, 28, 20);
        g.fillStyle = "#92400e"; g.fillRect(18 * TILE + 4, 9 * TILE + 10, 24, 14);
        drawAtlas(g, "interior.prop.worldMap", 18 * TILE + 4, 9 * TILE + 8, 16, 16);
        drawAtlas(g, "interior.prop.globeStand", 18 * TILE + 16, 9 * TILE + 2, 16, 18);
      }
    });
    items.push({ y: 14.9 * TILE, draw: () => drawAtlas(g, "d4.jar_water", 8 * TILE + 5, 14 * TILE + 4, 22, 22) });
    items.push({ y: 14.9 * TILE, draw: () => drawAtlas(g, "d4b.barrel_stack", 21 * TILE, 14 * TILE - 2, 32, 28) });
    items.push({ y: 19.9 * TILE, draw: () => drawAtlas(g, "village.stele_0", 8 * TILE + 2, 19 * TILE - 12, 28, 40) });
    items.push({ y: 19.9 * TILE, draw: () => drawAtlas(g, "village.stele_1", 21 * TILE + 2, 19 * TILE - 12, 28, 40) });
    [[11, 9, "village.bench_h"], [10, 14, "village.bench_h2"], [19, 14, "village.bench_h"], [11, 24, "village.bench_h2"], [19, 24, "village.bench_h"]].forEach(([bx, by, k]) => {
      items.push({ y: (by + 0.88) * TILE, draw: () => drawAtlas(g, k, bx * TILE - 4, by * TILE + 6, 40, 22) });
    });

    // Belvédère Sud : arbres dorés, brasero du phare, Grand Phare
    items.push({ y: 24.92 * TILE, draw: () => drawAtlas(g, "village.garden_tree_gold", 8 * TILE - 6, 24 * TILE - 32, 44, 64) });
    items.push({ y: 24.92 * TILE, draw: () => drawAtlas(g, "village.garden_tree_gold", 21 * TILE - 6, 24 * TILE - 32, 44, 64) });
    items.push({ y: 25.92 * TILE, draw: () => drawAtlas(g, brFrame ? "village.brazier_1" : "village.brazier_0", 18 * TILE + 3, 25 * TILE - 18, 26, 46) });
    items.push({ y: 25.98 * TILE, draw: () => drawLighthouse(g, TILE, tSec) });

    // Lanternes de l'allée centrale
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

    // Objets interactifs (Tableau des Traversées & Longue-vue)
    props.forEach(p => {
      const isNear = Boolean(hub.nearProp && hub.nearProp.id === p.id && !hub.dialogueOpen);
      items.push({
        y: (p.y + 0.92) * TILE,
        draw: () => (p.id === "route_board" ? drawRouteBoard(g, p, TILE, tSec, isNear) : drawSpyglass(g, p, TILE, tSec, isNear))
      });
    });

    // 4 PNJ portuaires + Héros
    npcs.forEach(n => {
      const isNear = Boolean(hub.nearNpc && hub.nearNpc.id === n.id);
      items.push({ y: (n.y + 0.5) * TILE + 10, draw: () => drawHubNpc(g, n, TILE, nowA, isNear, hub.dialogueOpen) });
    });
    items.push({ y: (player.y + 0.5) * TILE + 10, draw: () => drawHero(g, player, TILE, nowA) });

    items.sort((a, b) => a.y - b.y);
    items.forEach(it => it.draw());

    // Faisceau lumineux rotatif du Grand Phare balayant l'océan Sud
    const lhx = 15 * TILE, lhy = 25 * TILE - 60;
    const beamAngle = Math.PI * 0.5 + Math.sin(tSec * 0.55) * 1.15;
    g.save();
    g.translate(lhx, lhy); g.rotate(beamAngle);
    const bg = g.createLinearGradient(0, 0, 210, 0);
    bg.addColorStop(0, "rgba(254,240,138,0.28)");
    bg.addColorStop(0.55, "rgba(254,240,138,0.10)");
    bg.addColorStop(1, "rgba(254,240,138,0)");
    g.fillStyle = bg;
    g.beginPath(); g.moveTo(0, -6); g.lineTo(210, -48); g.lineTo(210, 48); g.lineTo(0, 6); g.closePath(); g.fill();
    g.restore();

    g.restore();

    // Couche 4 : Lumières dynamiques
    if (MR && typeof MR.drawLightsPass === "function") {
      const lights = LANTERNS.map(([lx, ly], i) => ({
        x: (lx + 0.5) * TILE, y: (ly + 0.1) * TILE, radius: 64,
        inner: "rgba(255,243,176,0.34)", mid: "rgba(251,191,36,0.12)", pulse: 0.06, freq: 3.4, phase: i
      }));
      [[13, 1], [16, 1], [18, 25]].forEach(([bx, by], i) => {
        lights.push({ x: (bx + 0.5) * TILE, y: (by + 0.2) * TILE, radius: 68, inner: "rgba(254,215,170,0.40)", mid: "rgba(249,115,22,0.16)", pulse: 0.1, freq: 4.5, phase: i + 0.7 });
      });
      lights.push({ x: 15 * TILE, y: 23.2 * TILE, radius: 136, inner: "rgba(254,240,138,0.46)", mid: "rgba(251,191,36,0.18)", pulse: 0.09, freq: 2.2, phase: 0.4 });
      DOCKS.forEach((d, idx) => {
        if (!hub.isDockUnlocked(d)) return;
        const st = STYLES[d.id] || STYLES.prairie;
        lights.push({
          x: (d.side === "west" ? 6.2 : 23.8) * TILE, y: (d.rowY + 1) * TILE,
          radius: d.id === "volcan" ? 132 : 98, inner: st.lightIn, mid: st.lightMid,
          pulse: d.id === "volcan" ? 0.12 : 0.07, freq: d.id === "volcan" ? 4.4 : 2.6, phase: idx * 0.9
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
      MR.drawVignette(g, curW, curH, { innerRatio: 0.44, midAlpha: atm.dominantWeight > 0.2 ? 0.12 : 0.06, outerAlpha: atm.vignetteAlpha, rgb: atm.vignetteRgb });
    }

    // Couche 5 : Étiquettes pilules arrondies SANS CHIFFRE
    for (const d of DOCKS) {
      const st = STYLES[d.id] || STYLES.prairie;
      const unlocked = hub.isDockUnlocked(d), cleared = hub.isDockBossCleared(d);
      const isNear = Boolean(hub.nearbyDock && hub.nearbyDock.id === d.id);
      const txL = (d.side === "west" ? 9.8 : 20.2) * TILE - camX;
      const tyL = (d.rowY - 0.55) * TILE - camY;
      drawPillTag(g, `${d.icon} ${d.shortName}${cleared ? " 👑" : (unlocked ? "" : " 🔒")}`, txL, tyL, unlocked ? st.pillBorder : "#475569", unlocked ? st.pillText : "#94a3b8", isNear);
    }
    drawPillTag(g, "▲ VILLAGE ▲", 15 * TILE - camX, 0.95 * TILE - camY, "#fde047", "#fffbeb", hub.nearExit);

    const fa = hub.getFadeAlpha();
    if (fa > 0.001 && MR && typeof MR.drawFadeOverlay === "function") MR.drawFadeOverlay(g, fa, curW, curH);
  }

  return { draw, invalidateCache, STYLES };
})();
