/* ============================================================================
   PORT DES HORIZONS — RENDERER 2D (V8.0-v79a)
   Rendu complet de la zone Hub des 8 Biomes : océan animé coloré localement,
   péninsule à quai de pierre, 8 pontons thématiques, barques animées,
   décors Y-triés, lumières dynamiques, ambiance chromatique d'approche
   et particules locales (braises, flocons, lucioles, sable, runes, étoiles...).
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

  // Palettes visuelles par biome pour quais, pontons, eau locale, barques et voiles
  const STYLES = {
    prairie: {
      pierBase: "#a8703a", pierAlt: "#945f2e", pierEdge: "#d49a5a", post: "#5c3418",
      waterTint: "rgba(56,189,248,0.14)", waterFoam: "rgba(224,242,254,0.45)",
      boatHull: "#7c4a21", boatTrim: "#f5d08a", sail: "#bbf7d0", sailStripe: "#22c55e",
      lightIn: "rgba(187,247,208,0.34)", lightMid: "rgba(74,222,128,0.14)",
      pillBorder: "#4ade80", pillText: "#dcfce7"
    },
    foret: {
      pierBase: "#5f432c", pierAlt: "#4e3622", pierEdge: "#3f7d4c", post: "#2e1f14",
      waterTint: "rgba(16,185,129,0.22)", waterFoam: "rgba(167,243,208,0.34)",
      boatHull: "#4a3320", boatTrim: "#6ee7b7", sail: "#a7f3d0", sailStripe: "#059669",
      lightIn: "rgba(110,231,183,0.32)", lightMid: "rgba(16,185,129,0.14)",
      pillBorder: "#34d399", pillText: "#d1fae5"
    },
    marais: {
      pierBase: "#4e4736", pierAlt: "#3f3a2c", pierEdge: "#657d34", post: "#262319",
      waterTint: "rgba(101,163,13,0.28)", waterFoam: "rgba(190,242,100,0.24)",
      boatHull: "#3f3628", boatTrim: "#a3e635", sail: "#d9f99d", sailStripe: "#4d7c0f",
      lightIn: "rgba(190,242,100,0.28)", lightMid: "rgba(101,163,13,0.14)",
      pillBorder: "#84cc16", pillText: "#ecfccb"
    },
    desert: {
      pierBase: "#c9964c", pierAlt: "#b5823b", pierEdge: "#f5d796", post: "#6e4726",
      waterTint: "rgba(20,184,166,0.20)", waterFoam: "rgba(254,243,199,0.40)",
      boatHull: "#8f5525", boatTrim: "#fde68a", sail: "#fef3c7", sailStripe: "#d97706",
      lightIn: "rgba(253,224,71,0.32)", lightMid: "rgba(245,158,11,0.14)",
      pillBorder: "#f59e0b", pillText: "#fef3c7"
    },
    volcan: {
      pierBase: "#403234", pierAlt: "#302527", pierEdge: "#ea580c", post: "#1e1617",
      waterTint: "rgba(220,38,38,0.32)", waterFoam: "rgba(251,146,60,0.42)",
      boatHull: "#2d1f20", boatTrim: "#f97316", sail: "#fed7aa", sailStripe: "#dc2626",
      lightIn: "rgba(251,146,60,0.48)", lightMid: "rgba(220,38,38,0.22)",
      pillBorder: "#fb923c", pillText: "#ffedd5"
    },
    glacier: {
      pierBase: "#7aa6c9", pierAlt: "#6491b6", pierEdge: "#e0f2fe", post: "#274c6e",
      waterTint: "rgba(125,211,252,0.28)", waterFoam: "rgba(240,249,255,0.58)",
      boatHull: "#3b5e7c", boatTrim: "#bae6fd", sail: "#e0f2fe", sailStripe: "#0284c7",
      lightIn: "rgba(186,230,253,0.42)", lightMid: "rgba(56,189,248,0.18)",
      pillBorder: "#38bdf8", pillText: "#e0f2fe"
    },
    ruines: {
      pierBase: "#4f3e6e", pierAlt: "#40315c", pierEdge: "#a78bfa", post: "#241936",
      waterTint: "rgba(126,34,206,0.26)", waterFoam: "rgba(216,180,254,0.36)",
      boatHull: "#362752", boatTrim: "#c4b5fd", sail: "#ede9fe", sailStripe: "#7c3aed",
      lightIn: "rgba(216,180,254,0.36)", lightMid: "rgba(139,92,246,0.18)",
      pillBorder: "#c084fc", pillText: "#f3e8ff"
    },
    sanctuaire: {
      pierBase: "#cbd5e1", pierAlt: "#b2c2d4", pierEdge: "#fde047", post: "#475569",
      waterTint: "rgba(250,204,21,0.20)", waterFoam: "rgba(254,249,195,0.54)",
      boatHull: "#e2e8f0", boatTrim: "#eab308", sail: "#fefce8", sailStripe: "#38bdf8",
      lightIn: "rgba(254,240,138,0.46)", lightMid: "rgba(56,189,248,0.16)",
      pillBorder: "#facc15", pillText: "#fefce8"
    }
  };

  let tileCache = null;
  let tileCacheSig = "";
  let particles = [];
  let particleSeeded = false;

  function invalidateCache() {
    tileCache = null;
    tileCacheSig = "";
  }

  function getReadySig() {
    return [
      hasKey("village.grass"),
      hasKey("village.plaza"),
      hasKey("village.sanc_moss"),
      hasKey("village.sanc_floor"),
      hasKey("d4.sand_0"),
      hasKey("v5.dark_soil_0"),
      hasKey("g6.snow_0"),
      hasKey("g6.bridge_c"),
      hasKey("r7.rune_p_0"),
      hasKey("s8.cloud_b_c")
    ].map(b => (b ? "1" : "0")).join("");
  }

  function drawShoreTile(g, dockId, x, y, TILE) {
    const px = x * TILE, py = y * TILE;
    const h = hash2(x, y);
    if (dockId === "prairie") {
      const k = (h % 5 === 0) ? "village.grass_flower" : "village.grass";
      if (!drawAtlas(g, k, px, py, TILE, TILE)) {
        g.fillStyle = (h % 2 === 0) ? "#6db047" : "#62a13e";
        g.fillRect(px, py, TILE, TILE);
      }
      if (h % 7 === 0) {
        g.fillStyle = "#fef08a"; g.fillRect(px + 8, py + 12, 3, 3);
        g.fillStyle = "#f472b6"; g.fillRect(px + 20, py + 22, 3, 3);
      }
      return;
    }
    if (dockId === "foret") {
      if (!drawAtlas(g, "village.sanc_moss", px, py, TILE, TILE)) {
        g.fillStyle = (h % 2 === 0) ? "#1f5a38" : "#184c2f";
        g.fillRect(px, py, TILE, TILE);
      }
      g.fillStyle = "rgba(16,185,129,0.16)";
      g.fillRect(px, py, TILE, TILE);
      if (h % 4 === 0) { g.fillStyle = "#34d399"; g.fillRect(px + 10, py + 18, 2, 2); }
      return;
    }
    if (dockId === "marais") {
      if (drawAtlas(g, "village.sanc_moss", px, py, TILE, TILE)) {
        g.fillStyle = "rgba(77,82,24,0.48)";
        g.fillRect(px, py, TILE, TILE);
      } else {
        g.fillStyle = (h % 2 === 0) ? "#3b4728" : "#313c21";
        g.fillRect(px, py, TILE, TILE);
      }
      if (h % 5 === 0) {
        g.fillStyle = "rgba(132,204,22,0.22)";
        g.fillRect(px + 6, py + 10, 8, 6);
      }
      return;
    }
    if (dockId === "desert") {
      const k = "d4.sand_" + (h % 4);
      if (!drawAtlas(g, k, px, py, TILE, TILE)) {
        g.fillStyle = (h % 2 === 0) ? "#dfb971" : "#d1a65b";
        g.fillRect(px, py, TILE, TILE);
        g.fillStyle = "rgba(255,243,205,0.28)";
        g.fillRect(px + 4, py + 8, 12, 2);
        g.fillRect(px + 14, py + 22, 10, 2);
      }
      return;
    }
    if (dockId === "volcan") {
      const k = (h % 3 === 0) ? "v5.ash_rose_0" : ((h % 2 === 0) ? "v5.dark_soil_0" : "v5.dark_soil_1");
      if (!drawAtlas(g, k, px, py, TILE, TILE)) {
        g.fillStyle = (h % 2 === 0) ? "#2e1a1b" : "#241315";
        g.fillRect(px, py, TILE, TILE);
      }
      g.fillStyle = "rgba(88,18,18,0.48)";
      g.fillRect(px, py, TILE, TILE);
      // Fissures incandescentes rouge-orange dans la roche volcanique
      if (h % 2 === 0) {
        g.fillStyle = "#991b1b";
        g.fillRect(px + 5, py + 13, 12, 3);
        g.fillRect(px + 14, py + 11, 3, 9);
        g.fillStyle = "#f97316";
        g.fillRect(px + 6, py + 14, 10, 2);
        g.fillRect(px + 15, py + 12, 2, 7);
        g.fillStyle = "#fde047";
        g.fillRect(px + 9, py + 14, 4, 1);
      }
      return;
    }
    if (dockId === "glacier") {
      const k = (h % 6 === 0) ? "g6.f_ice_0" : ((h % 2 === 0) ? "g6.snow_0" : "g6.snow_1");
      if (!drawAtlas(g, k, px, py, TILE, TILE)) {
        g.fillStyle = (h % 2 === 0) ? "#cfe7f7" : "#bcdbf0";
        g.fillRect(px, py, TILE, TILE);
        g.fillStyle = "#f0f9ff";
        g.fillRect(px + 6, py + 10, 8, 2);
      }
      return;
    }
    if (dockId === "ruines") {
      if (!drawAtlas(g, "village.sanc_floor", px, py, TILE, TILE)) {
        g.fillStyle = (h % 2 === 0) ? "#2e2447" : "#271d3d";
        g.fillRect(px, py, TILE, TILE);
      }
      g.fillStyle = "rgba(124,58,237,0.18)";
      g.fillRect(px, py, TILE, TILE);
      g.strokeStyle = "rgba(167,139,250,0.22)";
      g.lineWidth = 1;
      g.strokeRect(px + 1, py + 1, TILE - 2, TILE - 2);
      return;
    }
    // sanctuaire
    if (!drawAtlas(g, "s8.cloud_b_c", px, py, TILE, TILE)) {
      g.fillStyle = (h % 2 === 0) ? "#dbe7f5" : "#cbd9ea";
      g.fillRect(px, py, TILE, TILE);
    }
    g.strokeStyle = "rgba(250,204,21,0.28)";
    g.lineWidth = 1;
    g.strokeRect(px + 1, py + 1, TILE - 2, TILE - 2);
  }

  function drawPierSegment(g, dock, x, y, TILE) {
    const px = x * TILE, py = y * TILE;
    const st = STYLES[dock.id] || STYLES.prairie;
    const isTopRow = (y === dock.rowY);
    const isTip = (dock.side === "west" ? x === dock.pier.x0 : x === dock.pier.x1);

    // Ombre et pilotis enfoncés dans l'eau sur la rangée inférieure
    if (!isTopRow) {
      g.fillStyle = "rgba(4,12,24,0.44)";
      g.fillRect(px, py + TILE - 1, TILE, 8);
      g.fillStyle = st.post;
      g.fillRect(px + 3, py + TILE - 2, 5, 11);
      g.fillRect(px + TILE - 8, py + TILE - 2, 5, 11);
    }

    // Texture spéciale de tablier Glacier si disponible
    if (dock.id === "glacier" && drawAtlas(g, "g6.bridge_c", px, py, TILE, TILE)) {
      g.fillStyle = "rgba(224,242,254,0.20)";
      g.fillRect(px, py, TILE, TILE);
    } else {
      g.fillStyle = st.pierBase;
      g.fillRect(px, py, TILE, TILE);
      // Planches / dalles perpendiculaires
      for (let bx = 0; bx < TILE; bx += 8) {
        g.fillStyle = ((bx / 8) % 2 === 0) ? st.pierBase : st.pierAlt;
        g.fillRect(px + bx, py, 7, TILE);
        g.fillStyle = "rgba(0,0,0,0.28)";
        g.fillRect(px + bx + 7, py, 1, TILE);
        // Clous / joints
        g.fillStyle = (dock.id === "volcan") ? "#f97316" : (dock.id === "sanctuaire" ? "#facc15" : "rgba(15,23,42,0.45)");
        g.fillRect(px + bx + 2, py + 4, 2, 2);
        g.fillRect(px + bx + 2, py + TILE - 6, 2, 2);
      }
    }

    // Lignes lumineuses propres au biome sur les bords du ponton
    if (isTopRow) {
      g.fillStyle = st.post; g.fillRect(px, py, TILE, 4);
      g.fillStyle = st.pierEdge; g.fillRect(px, py + 1, TILE, 2);
    } else {
      g.fillStyle = st.post; g.fillRect(px, py + TILE - 4, TILE, 4);
      g.fillStyle = st.pierEdge; g.fillRect(px, py + TILE - 4, TILE, 2);
    }

    // Bornes d'amarrage en bois/pierre à l'extrémité
    if (isTip) {
      const bx = dock.side === "west" ? px + 2 : px + TILE - 9;
      const by = isTopRow ? py + 3 : py + TILE - 10;
      g.fillStyle = st.post; g.fillRect(bx, by, 7, 7);
      g.fillStyle = st.pierEdge; g.fillRect(bx + 1, by + 1, 5, 3);
      g.fillStyle = "rgba(255,255,255,0.28)";
      g.fillRect(bx + 1, by + 1, 3, 1);
    }
  }

  function ensureTileCache(hub) {
    const sig = getReadySig();
    if (tileCache && tileCacheSig === sig) return tileCache;

    const { W, H, TILE, DOCKS, isLandTile, getDockAtShore, getDockAtPier } = hub;
    const c = document.createElement("canvas");
    c.width = W * TILE;
    c.height = H * TILE;
    const g = c.getContext("2d");
    g.imageSmoothingEnabled = false;

    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const px = x * TILE, py = y * TILE;
        const pierDock = getDockAtPier(x, y);
        if (pierDock) {
          drawPierSegment(g, pierDock, x, y, TILE);
          continue;
        }
        if (!isLandTile(x, y)) continue;

        const shoreDock = getDockAtShore(x, y);
        const isAvenue = (x >= 13 && x <= 16 && y >= 1 && y <= 23);
        const isPlaza = (x >= 12 && x <= 17 && y >= 9 && y <= 14) || (x >= 11 && x <= 18 && y >= 23 && y <= 24);
        if (isAvenue || isPlaza) {
          if (!drawAtlas(g, "village.plaza", px, py, TILE, TILE)) {
            g.fillStyle = ((x + y) % 2 === 0) ? "#d8c8a6" : "#cbb996";
            g.fillRect(px, py, TILE, TILE);
          }
          if (x === 13 && y >= 2 && y <= 22) { g.fillStyle = "rgba(100,82,54,0.45)"; g.fillRect(px, py, 2, TILE); }
          if (x === 16 && y >= 2 && y <= 22) { g.fillStyle = "rgba(100,82,54,0.45)"; g.fillRect(px + TILE - 2, py, 2, TILE); }
        } else if (shoreDock) {
          drawShoreTile(g, shoreDock.id, x, y, TILE);
        } else if (!drawAtlas(g, "village.path", px, py, TILE, TILE)) {
          g.fillStyle = "#b5a482";
          g.fillRect(px, py, TILE, TILE);
        }

        // Bordure de quai en pierre biseautée partout où la terre touche l'eau
        const wN = y > 0 && !isLandTile(x, y - 1) && !getDockAtPier(x, y - 1);
        const wS = y < H - 1 && !isLandTile(x, y + 1) && !getDockAtPier(x, y + 1);
        const wW = x > 0 && !isLandTile(x - 1, y) && !getDockAtPier(x - 1, y);
        const wE = x < W - 1 && !isLandTile(x + 1, y) && !getDockAtPier(x + 1, y);
        if (wN) { g.fillStyle = "#94a3b8"; g.fillRect(px, py, TILE, 3); g.fillStyle = "#475569"; g.fillRect(px, py + 3, TILE, 1); }
        if (wW) { g.fillStyle = "#64748b"; g.fillRect(px, py, 3, TILE); }
        if (wE) { g.fillStyle = "#475569"; g.fillRect(px + TILE - 3, py, 3, TILE); }
        if (wS) {
          g.fillStyle = "#64748b"; g.fillRect(px, py + TILE - 4, TILE, 4);
          g.fillStyle = "#334155"; g.fillRect(px, py + TILE, TILE, 7);
          g.fillStyle = "#1e293b"; g.fillRect(px, py + TILE + 7, TILE, 2);
          g.fillStyle = "rgba(224,242,254,0.34)"; g.fillRect(px, py + TILE + 9, TILE, 2);
        }
      }
    }

    // Rose des vents gravée au cœur de l'allée centrale (x=15*TILE, y=12*TILE)
    const rcx = 15 * TILE, rcy = 12 * TILE;
    g.save();
    g.strokeStyle = "rgba(120,82,36,0.42)"; g.lineWidth = 2;
    g.beginPath(); g.arc(rcx, rcy, 38, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = "rgba(250,204,21,0.52)"; g.lineWidth = 1.5;
    g.beginPath(); g.arc(rcx, rcy, 29, 0, Math.PI * 2); g.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8;
      const len = i % 2 === 0 ? 34 : 20;
      g.fillStyle = i % 2 === 0 ? "rgba(180,120,38,0.68)" : "rgba(71,85,105,0.42)";
      g.beginPath();
      g.moveTo(rcx + Math.cos(a) * len, rcy + Math.sin(a) * len);
      g.lineTo(rcx + Math.cos(a + 0.35) * 8, rcy + Math.sin(a + 0.35) * 8);
      g.lineTo(rcx + Math.cos(a - 0.35) * 8, rcy + Math.sin(a - 0.35) * 8);
      g.closePath(); g.fill();
    }
    g.fillStyle = "#f59e0b";
    g.beginPath(); g.arc(rcx, rcy, 5, 0, Math.PI * 2); g.fill();
    g.restore();

    // Petites pierres runiques intégrées sur le quai Ruines
    const rDock = DOCKS.find(d => d.id === "ruines");
    if (rDock) {
      drawAtlas(g, "r7.rune_p_0", 10 * TILE + 6, rDock.rowY * TILE + 6, 20, 20);
      drawAtlas(g, "r7.rune_p_2", 10 * TILE + 6, (rDock.rowY + 1) * TILE + 6, 20, 20);
    }

    tileCache = c;
    tileCacheSig = sig;
    return tileCache;
  }

  function drawOcean(g, hub, camX, camY, curW, curH, tSec, frame4) {
    const { TILE, DOCKS } = hub;
    g.fillStyle = "#164e73";
    g.fillRect(0, 0, curW, curH);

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

    // Halos colorés dans l'eau autour de chaque ponton + effets locaux animés
    g.save();
    g.translate(-camX, -camY);
    for (const d of DOCKS) {
      const st = STYLES[d.id] || STYLES.prairie;
      const cx = (d.side === "west" ? 3.8 : 26.2) * TILE;
      const cy = (d.rowY + 1) * TILE;
      const grad = g.createRadialGradient(cx, cy, 12, cx, cy, 128);
      grad.addColorStop(0, st.waterTint);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = grad;
      g.beginPath(); g.arc(cx, cy, 128, 0, Math.PI * 2); g.fill();

      // Petits détails flottants selon le biome
      const drift = Math.sin(tSec * 1.4 + d.rowY) * 3;
      if (d.id === "glacier") {
        g.fillStyle = "rgba(224,242,254,0.78)";
        g.fillRect(cx + 18, cy + 44 + drift, 18, 8);
        g.fillRect(cx - 10, cy - 50 - drift, 16, 7);
        g.fillStyle = "rgba(255,255,255,0.9)";
        g.fillRect(cx + 20, cy + 44 + drift, 14, 3);
      } else if (d.id === "volcan") {
        const pulse = 0.25 + 0.15 * Math.sin(tSec * 3.4);
        g.fillStyle = `rgba(251,146,60,${pulse.toFixed(2)})`;
        g.fillRect(cx - 28, cy + 40, 26, 3);
        g.fillRect(cx + 4, cy - 42, 22, 3);
        g.fillStyle = `rgba(254,240,138,${(pulse * 0.9).toFixed(2)})`;
        g.fillRect(cx - 20, cy + 40, 10, 2);
      } else if (d.id === "marais") {
        drawAtlas(g, "village.water_lily_a", cx + 22, cy + 38 + drift * 0.5, 18, 18);
        drawAtlas(g, "village.water_lily_b", cx - 18, cy - 50 - drift * 0.5, 18, 18);
      } else if (d.id === "sanctuaire") {
        for (let i = 0; i < 4; i++) {
          const sx = cx + Math.sin(tSec * 0.8 + i * 2.1) * 42;
          const sy = cy + Math.cos(tSec * 1.1 + i * 1.7) * 40;
          const a = 0.35 + 0.45 * Math.sin(tSec * 3.8 + i * 1.5);
          g.fillStyle = `rgba(254,249,195,${Math.max(0, a).toFixed(2)})`;
          g.fillRect(sx, sy, 3, 3);
        }
      }
    }
    g.restore();
  }

  function drawBoat(g, dock, TILE, tSec, unlocked) {
    const st = STYLES[dock.id] || STYLES.prairie;
    const isWest = dock.side === "west";
    const bx = (isWest ? 2.1 : 26.2) * TILE;
    const bob = Math.sin(tSec * 2.0 + dock.rowY * 0.7) * 2.2;
    const by = (dock.rowY + 0.35) * TILE + bob;
    const bw = 54, bh = 38;

    g.save();
    // Ombre et sillage doux
    g.fillStyle = "rgba(4,12,24,0.34)";
    g.beginPath(); g.ellipse(bx + bw * 0.5, by + bh - 4, bw * 0.48, 10, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = st.waterFoam; g.lineWidth = 1.5;
    g.beginPath(); g.ellipse(bx + bw * 0.5, by + bh - 3, bw * 0.52, 11, 0, 0, Math.PI * 2); g.stroke();

    // Corde d'amarrage vers la borne du ponton
    g.strokeStyle = "#cbd5e1"; g.lineWidth = 1.4;
    g.beginPath();
    if (isWest) { g.moveTo(bx + bw - 6, by + 16); g.lineTo(4 * TILE + 6, (dock.rowY + 0.35) * TILE + 4); }
    else { g.moveTo(bx + 6, by + 16); g.lineTo(26 * TILE - 6, (dock.rowY + 0.35) * TILE + 4); }
    g.stroke();

    // Coque
    g.fillStyle = st.boatHull;
    g.beginPath();
    g.moveTo(bx + 4, by + 16);
    g.lineTo(bx + bw - 4, by + 16);
    g.lineTo(bx + bw - 10, by + 31);
    g.lineTo(bx + 10, by + 31);
    g.closePath(); g.fill();
    g.strokeStyle = st.boatTrim; g.lineWidth = 2;
    g.beginPath(); g.moveTo(bx + 5, by + 17); g.lineTo(bx + bw - 5, by + 17); g.stroke();

    // Mât & voile pliée/gonflée colorée par biome
    const mx = bx + bw * 0.5;
    g.fillStyle = "#332215"; g.fillRect(mx - 2, by - 14, 4, 30);
    g.fillStyle = unlocked ? st.sail : "#64748b";
    g.beginPath();
    g.moveTo(mx + 1, by - 12);
    g.quadraticCurveTo(mx + (isWest ? -20 : 20), by + 1, mx + 1, by + 12);
    g.closePath(); g.fill();
    g.fillStyle = unlocked ? st.sailStripe : "#475569";
    g.fillRect(mx + (isWest ? -11 : 3), by - 2, 8, 3);

    // Lanterne de proue
    const lx = isWest ? bx + bw - 10 : bx + 8;
    const ly = by + 11;
    g.fillStyle = unlocked ? "#fde047" : "#475569";
    g.fillRect(lx, ly, 4, 5);
    g.restore();
  }

  function drawBiomeProps(g, dock, TILE, tSec, brFrame, stFrame) {
    const isWest = dock.side === "west";
    const xA = isWest ? 9 : 20;
    const xB = isWest ? 11 : 18;
    const yTop = dock.rowY - 1;
    const yBot = dock.rowY + 2;

    const put = (key, tx, ty, w, h, ox, oy) => {
      const px = tx * TILE + (ox || 0), py = ty * TILE + (oy || 0);
      return drawAtlas(g, key, px, py, w, h);
    };

    if (dock.id === "prairie") {
      if (MR && MR.drawShadow) { MR.drawShadow(g, (xA + 0.5) * TILE, (yTop + 0.85) * TILE, 14, 5, 0.28); }
      if (!put("village.tree_fdr_a", xA, yTop, 42, 62, -5, -30)) {
        g.fillStyle = "#166534"; g.beginPath(); g.arc((xA + 0.5) * TILE, yTop * TILE + 8, 16, 0, Math.PI * 2); g.fill();
      }
      put("village.flowerbed_w", xB, yTop, 28, 28, 2, 4);
      put("village.bush_pink", xA, yBot, 28, 28, 2, 2);
      put("village.garden_sign", xB, yBot, 26, 26, 3, 2);
      return;
    }
    if (dock.id === "foret") {
      if (!put("village.tree_fdr_b", xA, yTop, 42, 62, -5, -30)) {
        g.fillStyle = "#064e3b"; g.beginPath(); g.arc((xA + 0.5) * TILE, yTop * TILE + 8, 16, 0, Math.PI * 2); g.fill();
      }
      put("village.sanc_tree_a", xB, yBot, 40, 58, -4, -26);
      put("village.bush", xA, yBot, 28, 28, 2, 2);
      return;
    }
    if (dock.id === "marais") {
      put("village.sanc_tree_b", xA, yTop, 40, 58, -4, -26);
      const lx = xB * TILE + 12, ly = yTop * TILE + 4;
      g.fillStyle = "#2b2419"; g.fillRect(lx, ly + 8, 8, 20);
      g.fillStyle = "#4d5932"; g.fillRect(lx - 2, ly + 4, 12, 6);
      const wf = Math.sin(tSec * 5) * 1.5;
      g.fillStyle = "#84cc16"; g.fillRect(lx, ly - 4 + wf, 8, 8);
      g.fillStyle = "#ecfccb"; g.fillRect(lx + 2, ly - 2 + wf, 4, 4);
      put("village.bush", xA, yBot, 26, 26, 3, 3);
      return;
    }
    if (dock.id === "desert") {
      if (!put("d4.palm_a", xA, yTop, 46, 46, -7, -14)) {
        g.fillStyle = "#92400e"; g.fillRect(xA * TILE + 13, yTop * TILE + 4, 6, 24);
        g.fillStyle = "#22c55e"; g.beginPath(); g.arc(xA * TILE + 16, yTop * TILE + 4, 12, 0, Math.PI * 2); g.fill();
      }
      put("d4.cactus_ta", xB, yTop, 24, 36, 4, -6);
      put("d4.spire_a", xA, yBot, 24, 44, 4, -14);
      return;
    }
    if (dock.id === "volcan") {
      const f4 = Math.floor(tSec * 5) % 4;
      const f8 = Math.floor(tSec * 6) % 8;
      if (!put("v5.rc_braz_" + f8, xB, yTop, 26, 46, 3, -16)) {
        g.fillStyle = "#1c1917"; g.fillRect(xB * TILE + 10, yTop * TILE + 8, 12, 20);
        g.fillStyle = "#f97316"; g.fillRect(xB * TILE + 11, yTop * TILE + 2, 10, 8);
      }
      put("v5.cone_ash_" + f4, xA, yTop, 30, 30, 1, 2);
      put("v5.lavapot_ash_" + f4, xA, yBot, 28, 28, 2, 2);
      put("v5.rock_ash_0", xB, yBot, 26, 26, 3, 4);
      return;
    }
    if (dock.id === "glacier") {
      if (!put("g6.ore_rock_0", xA, yTop, 28, 48, 2, -16)) {
        g.fillStyle = "#7dd3fc"; g.beginPath(); g.moveTo(xA * TILE + 16, yTop * TILE - 8); g.lineTo(xA * TILE + 28, yTop * TILE + 24); g.lineTo(xA * TILE + 4, yTop * TILE + 24); g.closePath(); g.fill();
      }
      put("g6.bush_snow_0", xB, yTop, 26, 26, 3, 4);
      // Sapin givré compact en bas du quai Glacier
      const px = xA * TILE + 16, py = yBot * TILE + 24;
      g.fillStyle = "#5c3d2e"; g.fillRect(px - 3, py - 6, 6, 8);
      g.fillStyle = "#0ea5e9";
      g.beginPath(); g.moveTo(px, py - 34); g.lineTo(px + 13, py - 14); g.lineTo(px - 13, py - 14); g.closePath(); g.fill();
      g.fillStyle = "#e0f2fe";
      g.beginPath(); g.moveTo(px, py - 36); g.lineTo(px + 9, py - 24); g.lineTo(px - 9, py - 24); g.closePath(); g.fill();
      put("g6.f_snowflake_a", xB, yBot, 22, 22, 5, 5);
      return;
    }
    if (dock.id === "ruines") {
      const f8 = Math.floor(tSec * 6) % 8;
      if (!put("r7.pil_m_4", xA, yTop, 26, 56, 3, -26)) {
        g.fillStyle = "#4c1d95"; g.fillRect(xA * TILE + 8, yTop * TILE - 12, 16, 40);
      }
      put("r7.brazier_l_" + f8, xB, yTop, 26, 46, 3, -16);
      put("village.sanc_pillar_broken", xA, yBot, 24, 42, 4, -12);
      return;
    }
    // sanctuaire
    put("s8.d_pillar_w", xA, yTop, 26, 58, 3, -28);
    put("s8.d_stele_w_0", xB, yTop, 24, 44, 4, -14);
    put("s8.lantern_vs_" + (stFrame % 4), xB, yBot, 22, 22, 5, 5);
    put("s8.bt_blue_0", xA, yBot, 48, 62, -8, -32);
  }

  function drawPillTag(g, text, cx, cy, borderCol, textCol) {
    g.save();
    g.font = "700 9.5px 'Plus Jakarta Sans', system-ui, sans-serif";
    g.textAlign = "center"; g.textBaseline = "middle";
    const tw = Math.ceil(g.measureText(text).width) + 12;
    const bx = Math.round(cx - tw * 0.5), by = Math.round(cy - 8);
    g.fillStyle = "rgba(9,15,28,0.88)";
    g.fillRect(bx, by, tw, 16);
    g.strokeStyle = borderCol; g.lineWidth = 1.2; g.strokeRect(bx, by, tw, 16);
    g.fillStyle = textCol; g.fillText(text, cx, cy + 0.5);
    g.restore();
  }

  function seedParticles(curW, curH) {
    particles = [];
    for (let i = 0; i < 28; i++) {
      particles.push({
        x: Math.random() * curW,
        y: Math.random() * curH,
        vx: (Math.random() - 0.5) * 18,
        vy: -14 - Math.random() * 24,
        s: 1.5 + Math.random() * 2.5,
        p: Math.random() * Math.PI * 2
      });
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
      if (kind === "embers") {
        pt.x += (pt.vx * 0.6 + Math.sin(tSec * 2 + pt.p) * 14) * dt;
        pt.y += (pt.vy * 1.35) * dt;
      } else if (kind === "snow") {
        pt.x += (Math.sin(tSec * 1.2 + pt.p) * 20) * dt;
        pt.y += (26 + pt.s * 6) * dt;
      } else if (kind === "sand") {
        pt.x += (54 + pt.s * 8) * dt;
        pt.y += (Math.sin(tSec * 3 + pt.p) * 10) * dt;
      } else {
        pt.x += (Math.sin(tSec + pt.p) * 10) * dt;
        pt.y += (Math.cos(tSec * 0.8 + pt.p) * 8 - 4) * dt;
      }
      if (pt.y < -8) pt.y = curH + 6;
      if (pt.y > curH + 8) pt.y = -6;
      if (pt.x < -8) pt.x = curW + 6;
      if (pt.x > curW + 8) pt.x = -6;

      if (kind === "embers") {
        g.fillStyle = (pt.p % 2 > 1) ? `rgba(251,146,60,${alphaBase.toFixed(2)})` : `rgba(254,224,71,${(alphaBase * 0.9).toFixed(2)})`;
      } else if (kind === "snow") {
        g.fillStyle = `rgba(240,249,255,${alphaBase.toFixed(2)})`;
      } else if (kind === "sand") {
        g.fillStyle = `rgba(253,230,138,${(alphaBase * 0.8).toFixed(2)})`;
      } else if (kind === "spores") {
        g.fillStyle = `rgba(190,242,100,${(alphaBase * 0.8).toFixed(2)})`;
      } else if (kind === "fireflies") {
        g.fillStyle = `rgba(110,231,183,${(alphaBase * (0.55 + 0.45 * Math.sin(tSec * 4 + pt.p))).toFixed(2)})`;
      } else if (kind === "runes") {
        g.fillStyle = `rgba(216,180,254,${alphaBase.toFixed(2)})`;
      } else if (kind === "stars") {
        g.fillStyle = `rgba(254,240,138,${(alphaBase * (0.5 + 0.5 * Math.sin(tSec * 5 + pt.p))).toFixed(2)})`;
      } else {
        g.fillStyle = `rgba(224,242,254,${(alphaBase * 0.55).toFixed(2)})`;
      }
      g.fillRect(Math.round(pt.x), Math.round(pt.y), pt.s, pt.s);
    }
    g.restore();
  }

  function resolveCharKey(charId, dir, moving, animMs) {
    const ta = getTA();
    if (!ta || typeof ta.getCharKey !== "function") return null;
    const d = (dir === "up" || dir === "left" || dir === "right") ? dir : "down";
    const seq = [1, 0, 1, 2];
    const frame = moving ? seq[Math.floor((animMs || 0) / 140) % 4] : 1;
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

  function drawCaptain(g, npc, TILE, nowA, near, dialogueOpen) {
    const px = Math.round((npc.x + 0.5) * TILE), py = Math.round((npc.y + 0.5) * TILE);
    const tSec = nowA * 0.001;
    if (near && MR && MR.drawAuraRing) MR.drawAuraRing(g, px, py + 10, 13, 5.5, "#fde047", 0.55 + 0.2 * Math.sin(tSec * 5), 2);
    if (MR && MR.drawShadow) MR.drawShadow(g, px, py + 11, 9.5, 4, 0.38);
    const key = resolveCharKey(npc.id, npc.dir, false, nowA);
    if (key && drawAtlas(g, key, Math.round(px - 18), Math.round(py - 23), 36, 36)) {
      if (near && !dialogueOpen && MR && MR.drawInteractBubble) {
        MR.drawInteractBubble(g, px, py - 26, { kind: "chat", active: true, t: tSec });
      }
      return;
    }
    if (MR && MR.drawNpc) {
      MR.drawNpc(g, px, py, npc, {
        coordMode: "center", tilePx: TILE, t: tSec, walkPhase: 0,
        isNear: near, isAdjacent: near, bubbleKind: (near && !dialogueOpen) ? "chat" : null
      });
    }
  }

  function draw(ctx, canvas, dt, anim) {
    const hub = H();
    if (!hub || !hub.inside || !ctx) return;

    const { W, H: MAP_H, TILE, VIEW_W, VIEW_H, DOCKS, CAPTAIN_NPC, EXIT_TILES, LANTERNS, player, camera } = hub;
    const vp = (MR && typeof MR.prepareCanvas === "function")
      ? MR.prepareCanvas(canvas, { logicalW: VIEW_W, logicalH: VIEW_H })
      : (ME && ME.Viewport ? ME.Viewport.setupCanvas(canvas, { logicalW: VIEW_W, logicalH: VIEW_H }) : null);
    const g = (vp && vp.ctx) || ctx;
    const curW = (vp && vp.logicalW) || VIEW_W;
    const curH = (vp && vp.logicalH) || VIEW_H;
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

    // Couche 1 : Océan animé + reflets locaux par biome
    drawOcean(g, hub, camX, camY, curW, curH, tSec, frame4);

    // Couche 2 : Cache péninsule & 8 pontons
    g.save();
    g.translate(-camX, -camY);
    const tc = ensureTileCache(hub);
    if (tc) g.drawImage(tc, 0, 0);

    // Arche lumineuse de retour Nord vers le Village
    EXIT_TILES.forEach(([ex, ey]) => {
      g.fillStyle = hub.nearExit ? "rgba(253,224,71,0.36)" : "rgba(253,224,71,0.18)";
      g.fillRect(ex * TILE + 2, ey * TILE + 2, TILE - 4, TILE - 4);
    });

    // Barques animées, chaînes de verrouillage & chevrons d'embarquement
    for (const d of DOCKS) {
      const unlocked = hub.isDockUnlocked(d);
      drawBoat(g, d, TILE, tSec, unlocked);
      if (!unlocked) {
        const cx = (d.side === "west" ? 5 : 24) * TILE + 12;
        const y0 = d.rowY * TILE + 2, y1 = (d.rowY + 2) * TILE - 2;
        g.fillStyle = "#1e293b"; g.fillRect(cx - 2, y0, 10, y1 - y0);
        g.fillStyle = "#f43f5e"; g.fillRect(cx, y0 + 22, 6, 16);
        g.fillStyle = "#fde047"; g.fillRect(cx + 2, y0 + 28, 2, 4);
      } else if (hub.nearbyDock && hub.nearbyDock.id === d.id) {
        const pulse = Math.sin(tSec * 6) * 3;
        const ax = (d.side === "west" ? 4.35 : 25.65) * TILE + (d.side === "west" ? -pulse : pulse);
        const ay = (d.rowY + 1) * TILE;
        g.save();
        g.font = "900 18px system-ui, sans-serif";
        g.textAlign = "center"; g.textBaseline = "middle";
        g.fillStyle = "#0f172a"; g.fillText(d.side === "west" ? "◀" : "▶", ax + 1, ay + 1);
        g.fillStyle = "#fde047"; g.fillText(d.side === "west" ? "◀" : "▶", ax, ay);
        g.restore();
      }
    }

    // Couche 3 : Y-tri décors, lanternes, fanal Sud, Capitaine & Héros
    const items = [];
    for (const d of DOCKS) {
      items.push({ y: (d.rowY + 2) * TILE + 6, draw: () => drawBiomeProps(g, d, TILE, tSec, brFrame, stFrame) });
    }
    LANTERNS.forEach(([lx, ly, side]) => {
      items.push({
        y: (ly + 0.9) * TILE,
        draw: () => {
          const k = side === "left" ? "village.lantern_l" : "village.lantern_r";
          if (!drawAtlas(g, k, lx * TILE - 12, ly * TILE - 16, 48, 48)) {
            g.fillStyle = "#475569"; g.fillRect(lx * TILE + 13, ly * TILE + 4, 6, 24);
            g.fillStyle = "#fde047"; g.fillRect(lx * TILE + 11, ly * TILE + 2, 10, 8);
          }
        }
      });
    });
    // Fanal des Horizons au bout du Belvédère Sud (x=14..15, y=24)
    items.push({
      y: 25 * TILE,
      draw: () => {
        const fx = 14.5 * TILE, fy = 24 * TILE;
        g.fillStyle = "#334155"; g.fillRect(fx - 10, fy - 12, 20, 34);
        g.fillStyle = "#f8fafc"; g.fillRect(fx - 8, fy - 10, 16, 26);
        g.fillStyle = "#dc2626"; g.fillRect(fx - 8, fy - 2, 16, 8);
        g.fillStyle = "#fde047"; g.fillRect(fx - 6, fy - 20, 12, 10);
        g.fillStyle = "#1e293b";
        g.beginPath(); g.moveTo(fx - 10, fy - 20); g.lineTo(fx, fy - 30); g.lineTo(fx + 10, fy - 20); g.closePath(); g.fill();
      }
    });
    items.push({ y: (CAPTAIN_NPC.y + 0.5) * TILE + 10, draw: () => drawCaptain(g, CAPTAIN_NPC, TILE, nowA, hub.nearCaptain, hub.dialogueOpen) });
    items.push({ y: (player.y + 0.5) * TILE + 10, draw: () => drawHero(g, player, TILE, nowA) });
    items.sort((a, b) => a.y - b.y);
    items.forEach(it => it.draw());
    g.restore();

    // Couche 4 : Lumières dynamiques
    if (MR && typeof MR.drawLightsPass === "function") {
      const lights = LANTERNS.map(([lx, ly], i) => ({
        x: (lx + 0.5) * TILE, y: (ly + 0.1) * TILE, radius: 64,
        inner: "rgba(255,243,176,0.34)", mid: "rgba(251,191,36,0.12)",
        pulse: 0.06, freq: 3.4, phase: i
      }));
      lights.push({
        x: 14.5 * TILE, y: 23.6 * TILE, radius: 112,
        inner: "rgba(254,240,138,0.44)", mid: "rgba(251,191,36,0.16)",
        pulse: 0.09, freq: 2.2, phase: 0.4
      });
      DOCKS.forEach((d, idx) => {
        if (!hub.isDockUnlocked(d)) return;
        const st = STYLES[d.id] || STYLES.prairie;
        lights.push({
          x: (d.side === "west" ? 6.2 : 23.8) * TILE,
          y: (d.rowY + 1) * TILE,
          radius: d.id === "volcan" ? 132 : 98,
          inner: st.lightIn, mid: st.lightMid,
          pulse: d.id === "volcan" ? 0.12 : 0.07,
          freq: d.id === "volcan" ? 4.4 : 2.6,
          phase: idx * 0.9
        });
      });
      MR.drawLightsPass(g, lights, { camX, camY, t: tSec, viewW: curW, viewH: curH });
    }

    // Ambiance chromatique progressive à l'approche d'un ponton (ex: volcan rougit franchement !)
    if (atm.tintAlpha > 0.005) {
      g.fillStyle = `rgba(${atm.tintRgb},${atm.tintAlpha.toFixed(3)})`;
      g.fillRect(0, 0, curW, curH);
    }
    updateAndDrawParticles(g, curW, curH, dt || 0.016, tSec, atm);
    if (MR && typeof MR.drawVignette === "function") {
      MR.drawVignette(g, curW, curH, {
        innerRatio: 0.44,
        midAlpha: atm.dominantWeight > 0.2 ? 0.12 : 0.06,
        outerAlpha: atm.vignetteAlpha,
        rgb: atm.vignetteRgb
      });
    }

    // Couche 5 : Étiquettes pilules lisibles SANS CHIFFRE
    for (const d of DOCKS) {
      const st = STYLES[d.id] || STYLES.prairie;
      const unlocked = hub.isDockUnlocked(d);
      const cleared = hub.isDockBossCleared(d);
      const txL = (d.side === "west" ? 9.8 : 20.2) * TILE - camX;
      const tyL = (d.rowY - 0.55) * TILE - camY;
      const tag = `${d.icon} ${d.shortName}${cleared ? " 👑" : (unlocked ? "" : " 🔒")}`;
      drawPillTag(g, tag, txL, tyL, unlocked ? st.pillBorder : "#475569", unlocked ? st.pillText : "#94a3b8");
    }
    drawPillTag(g, "▲ VILLAGE ▲", 15 * TILE - camX, 0.95 * TILE - camY, "#fde047", "#fffbeb");

    const fa = hub.getFadeAlpha();
    if (fa > 0.001 && MR && typeof MR.drawFadeOverlay === "function") MR.drawFadeOverlay(g, fa, curW, curH);
  }

  return { draw, invalidateCache, STYLES };
})();
