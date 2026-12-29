/* VILLAGE 2D RENDERER — TILE CACHE, ATLAS 16×16 & 5-LAYER PIPELINE (Lot 3D-1) */
window.Village2DRender = (() => {
  const ME = (typeof window !== "undefined" && window.MapEngine) ? window.MapEngine : null;
  const MR = (typeof window !== "undefined" && window.MapRenderer)
    ? window.MapRenderer
    : ((ME && typeof ME.getMapRenderer === "function") ? ME.getMapRenderer() : null);
  const MC = (ME && ME.CONSTANTS) ? ME.CONSTANTS : {};
  const VD = (typeof window !== "undefined" && window.VillageData) ? window.VillageData : {};
  const W = VD.W || 32, H = VD.H || 26, TILE = VD.TILE || MC.TILE_PX || 32;
  const VIEW_W = MC.VIEW_W || 448, VIEW_H = MC.VIEW_H || 352;
  const MAP_LAYOUT = VD.MAP_LAYOUT || {}, TILE_SPECS = VD.TILE_SPECS || {};

  function B() { return window._Village2DInternal; }
  function TA() { return (typeof window !== "undefined" && window.TileAtlas) ? window.TileAtlas : null; }

  // --- CACHE DE TUILES PIXEL-ART OFFSCREEN & RENDU HARMONISÉ (Lot 3D-1) ---
  function fr(x, y, w, h, fill, g = B().ctx) {
    if (MR && typeof MR.fr === "function") MR.fr(g, x, y, w, h, fill);
    else { g.fillStyle = fill; g.fillRect(x, y, w, h); }
  }

  function traceRoundedPill(g, x, y, w, h, r) {
    const rad = Math.min(r, w * 0.5, h * 0.5);
    g.beginPath();
    g.moveTo(x + rad, y);
    g.lineTo(x + w - rad, y);
    g.quadraticCurveTo(x + w, y, x + w, y + rad);
    g.lineTo(x + w, y + h - rad);
    g.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    g.lineTo(x + rad, y + h);
    g.quadraticCurveTo(x, y + h, x, y + h - rad);
    g.lineTo(x, y + rad);
    g.quadraticCurveTo(x, y, x + rad, y);
    g.closePath();
  }

  function tileHash(x, y) {
    return (MR && typeof MR.tileHash === "function")
      ? MR.tileHash(x, y)
      : (((x * 37 + y * 17 + x * y * 13) ^ (x * 7)) & 255);
  }

  function makeTileCanvas(drawFn) {
    if (MR && typeof MR.makeOffscreenCanvas === "function") return MR.makeOffscreenCanvas(TILE, TILE, drawFn);
    const c = document.createElement("canvas");
    c.width = TILE;
    c.height = TILE;
    const g = c.getContext("2d");
    g.imageSmoothingEnabled = false;
    drawFn(g);
    return c;
  }

  function drawAtlas(g, key, dx, dy, dw, dh, opts) {
    if (B() && typeof B().drawAtlasSprite === "function") return B().drawAtlasSprite(g, key, dx, dy, dw, dh, opts);
    if (MR && typeof MR.drawAtlasSprite === "function") return MR.drawAtlasSprite(g, key, dx, dy, dw, dh, opts);
    return false;
  }

  function resolveCharAtlasKey(charId, dir, moving, walkPhase, animMs) {
    const ta = TA();
    if (!ta || typeof ta.getCharKey !== "function") return null;
    const d = (dir === "up" || dir === "left" || dir === "right") ? dir : "down";
    let frame = 1;
    if (moving) {
      if (typeof walkPhase === "number" && isFinite(walkPhase)) {
        const idx = ((Math.floor(walkPhase) % 4) + 4) % 4;
        frame = idx === 1 ? 0 : (idx === 3 ? 2 : 1);
      } else {
        const seq = [1, 0, 1, 2];
        frame = seq[Math.floor((animMs || 0) / 140) % 4];
      }
    }
    const key = ta.getCharKey(charId, d, frame);
    if (key && typeof ta.has === "function" && ta.has(key)) return key;
    const idleKey = ta.getCharKey(charId, d, 1);
    if (idleKey && typeof ta.has === "function" && ta.has(idleKey)) return idleKey;
    const baseKey = ta.getCharKey(charId);
    return (baseKey && typeof ta.has === "function" && ta.has(baseKey)) ? baseKey : null;
  }

  function initTileCache() {
    if (B().tileCache) return;

    const grass = [0, 1, 2].map(v => makeTileCanvas(g => {
      if (drawAtlas(g, "village.grass", 0, 0, TILE, TILE, { v })) {
        if (v === 1) {
          fr(6, 20, 2, 2, "rgba(103,145,77,.42)", g);
          fr(8, 18, 2, 2, "rgba(220,227,133,.40)", g);
          fr(22, 10, 2, 2, "rgba(103,145,77,.32)", g);
        } else if (v === 2) {
          fr(22, 8, 2, 2, "rgba(103,145,77,.38)", g);
          fr(20, 6, 2, 2, "rgba(220,227,133,.36)", g);
          fr(12, 24, 2, 2, "rgba(103,145,77,.34)", g);
          fr(14, 22, 2, 2, "rgba(55,109,80,.26)", g);
        }
        return;
      }
      fr(0, 0, TILE, TILE, "#5ea352", g);
      const patches = (TILE_SPECS.grassPatches && TILE_SPECS.grassPatches[v]) || [];
      patches.forEach(([px, py, pw, ph]) => fr(px, py, pw, ph, "#6ab25c", g));
      const tufts = (TILE_SPECS.grassTufts && TILE_SPECS.grassTufts[v]) || [];
      tufts.forEach(([tx, ty]) => {
        fr(tx, ty, 2, 3, "#427c3d", g);
        fr(tx + 3, ty + 1, 2, 2, "#427c3d", g);
        fr(tx + 1, ty - 1, 2, 2, "#82cb6d", g);
      });
      if (v === 2) { fr(24, 24, 4, 2, "#4b8b43", g); fr(25, 23, 2, 4, "#4b8b43", g); }
    }));

    const grassFlower = makeTileCanvas(g => {
      if (drawAtlas(g, "village.grass_flower", 0, 0, TILE, TILE)) return;
      g.drawImage(grass[1], 0, 0);
      (TILE_SPECS.flowerStems || []).forEach(([fx, fy]) => {
        fr(fx, fy + 2, 4, 2, "#397236", g);
        fr(fx + 1, fy + 1, 2, 3, "#397236", g);
      });
    });

    const path = [0, 1].map(v => makeTileCanvas(g => {
      if (drawAtlas(g, "village.path", 0, 0, TILE, TILE, { v })) return;
      fr(0, 0, TILE, TILE, "#d4be8c", g);
      fr(2, 2, 10, 6, "#dfcb9c", g);
      fr(16, 14, 12, 6, "#dfcb9c", g);
      fr(4, 22, 10, 6, "#dfcb9c", g);
      const stones = (TILE_SPECS.pathStones && TILE_SPECS.pathStones[v]) || [];
      stones.forEach(([sx, sy, sw, sh]) => {
        fr(sx, sy + 1, sw, sh, "#b59a68", g);
        fr(sx, sy, sw - 1, sh - 1, "#e3d1a5", g);
      });
      fr(14, 10, 2, 2, "#a68b5a", g);
      fr(26, 12, 2, 2, "#a68b5a", g);
    }));

    const plaza = makeTileCanvas(g => {
      if (drawAtlas(g, "village.plaza", 0, 0, TILE, TILE)) return;
      fr(0, 0, TILE, TILE, "#cbb892", g);
      (TILE_SPECS.plazaQuads || []).forEach(([qx, qy], i) => {
        fr(qx, qy, 14, 14, i % 2 === 0 ? "#dfd1b0" : "#d7c6a1", g);
        fr(qx, qy, 14, 2, "#ece2c6", g);
        fr(qx, qy, 2, 14, "#ece2c6", g);
        fr(qx, qy + 13, 14, 1, "#a8946e", g);
        fr(qx + 13, qy, 1, 14, "#a8946e", g);
      });
    });

    // Eau de rivière : base village.water + reflets pixel-art animés (4 frames fluides)
    const water = [0, 1, 2, 3].map(f => makeTileCanvas(g => {
      if (drawAtlas(g, "village.water", 0, 0, TILE, TILE, { frame: f })) {
        const dy = (f * 8) % TILE;
        const dx = (f % 2) * 2;
        fr(0, dy, TILE, 4, "rgba(9,202,213,.16)", g);
        fr(0, (dy + 16) % TILE, TILE, 4, "rgba(10,82,102,.14)", g);
        fr((4 + dx) % 24, (dy + 2) % 28, 6, 2, "rgba(243,237,200,.42)", g);
        fr((18 - dx) % 24, (dy + 14) % 28, 6, 2, "rgba(186,245,252,.46)", g);
        fr((10 + dx) % 24, (dy + 22) % 28, 4, 2, "rgba(255,250,222,.36)", g);
        return;
      }
      const ox = f * 4;
      fr(0, 0, TILE, TILE, "#2b82ba", g);
      fr(0, (f * 4) % 16, TILE, 6, "#3694ce", g);
      fr(0, ((f * 4) + 16) % 32, TILE, 5, "#3694ce", g);
      fr((2 + ox) % 26, 5, 6, 2, "#7dd3fc", g);
      fr((16 + ox) % 26, 14, 7, 2, "#7dd3fc", g);
      fr((6 + ox) % 26, 24, 6, 2, "#7dd3fc", g);
      fr((4 + ox) % 26, 5, 2, 1, "#e0f2fe", g);
      fr((18 + ox) % 26, 14, 3, 1, "#e0f2fe", g);
    }));

    const bridge = makeTileCanvas(g => {
      if (drawAtlas(g, "village.bridge", 0, 0, TILE, TILE)) return;
      fr(0, 0, TILE, TILE, "#2b82ba", g);
      fr(0, 26, TILE, 6, "#19527a", g);
      for (let bx = 0; bx < TILE; bx += 8) {
        fr(bx, 4, 7, 22, (bx / 8) % 2 === 0 ? "#a86d3b" : "#965f32", g);
        fr(bx, 5, 7, 2, "#c78b52", g);
        fr(bx + 7, 4, 1, 22, "#5c3418", g);
        fr(bx + 3, 7, 2, 2, "#334155", g);
        fr(bx + 3, 21, 2, 2, "#334155", g);
      }
      fr(0, 2, TILE, 4, "#4a2711", g); fr(0, 25, TILE, 4, "#4a2711", g);
      fr(0, 3, TILE, 2, "#c78b52", g); fr(0, 26, TILE, 2, "#c78b52", g);
      (TILE_SPECS.bridgePosts || []).forEach(([px, py]) => {
        fr(px, py, 4, 6, "#483f3b", g);
        fr(px + 1, py + 1, 2, 4, "#d3a536", g);
      });
    });

    const treeSprite = makeTileCanvas(g => {
      if (TA() && TA().has("village.tree")) {
        B().drawShadow(g, 16, 29, 10.5, 3.4, 0.28);
        if (drawAtlas(g, "village.tree", 0, 0, TILE, TILE)) return;
      }
      B().drawShadow(g, 16, 28, 12, 4, 0.36);
      fr(11, 20, 10, 9, "#483f3b", g); fr(12, 20, 8, 8, "#67381e", g);
      fr(13, 21, 3, 6, "#ae7d1c", g); fr(17, 21, 3, 7, "#4d2c18", g);
      g.fillStyle = "#264c31"; g.beginPath(); g.arc(16, 13, 13, 0, Math.PI * 2); g.fill();
      fr(4, 13, 24, 8, "#264c31", g);
      g.fillStyle = "#376d50"; g.beginPath(); g.arc(16, 13, 11.5, 0, Math.PI * 2); g.fill();
      fr(6, 14, 20, 6, "#376d50", g);
      g.fillStyle = "#67914d"; g.beginPath();
      g.arc(15, 11, 9.5, 0, Math.PI * 2); g.arc(10, 14, 5.5, 0, Math.PI * 2); g.arc(21, 14, 5.5, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#95c52d"; g.beginPath();
      g.arc(13, 8, 5.5, 0, Math.PI * 2); g.arc(9, 12, 3.5, 0, Math.PI * 2); g.arc(19, 10, 3.5, 0, Math.PI * 2); g.fill();
      fr(10, 5, 4, 2, "#dce385", g); fr(14, 7, 3, 2, "#dce385", g); fr(8, 10, 2, 2, "#dce385", g);
    });
    const tree = makeTileCanvas(g => { g.drawImage(grass[0], 0, 0); g.drawImage(treeSprite, 0, 0); });

    const lanternGlow = document.createElement("canvas");
    lanternGlow.width = 52; lanternGlow.height = 52;
    const lg = lanternGlow.getContext("2d");
    const lGrad = lg.createRadialGradient(26, 26, 2, 26, 26, 26);
    lGrad.addColorStop(0, "rgba(255,246,184,.95)");
    lGrad.addColorStop(0.5, "rgba(254,240,138,.36)");
    lGrad.addColorStop(1, "rgba(254,240,138,0)");
    lg.fillStyle = lGrad;
    lg.beginPath(); lg.arc(26, 26, 26, 0, Math.PI * 2); lg.fill();

    const campfireGlow = document.createElement("canvas");
    campfireGlow.width = 96; campfireGlow.height = 96;
    const cg = campfireGlow.getContext("2d");
    const cGrad = cg.createRadialGradient(48, 48, 4, 48, 48, 44);
    cGrad.addColorStop(0, "rgba(255,168,52,.38)");
    cGrad.addColorStop(0.55, "rgba(251,146,60,.16)");
    cGrad.addColorStop(1, "rgba(251,146,60,0)");
    cg.fillStyle = cGrad;
    cg.beginPath(); cg.arc(48, 48, 44, 0, Math.PI * 2); cg.fill();

    const fountainGlow = document.createElement("canvas");
    fountainGlow.width = 96; fountainGlow.height = 96;
    const fg = fountainGlow.getContext("2d");
    const fGrad = fg.createRadialGradient(48, 48, 6, 48, 48, 44);
    fGrad.addColorStop(0, "rgba(125,211,252,.34)");
    fGrad.addColorStop(0.55, "rgba(56,189,248,.14)");
    fGrad.addColorStop(1, "rgba(56,189,248,0)");
    fg.fillStyle = fGrad;
    fg.beginPath(); fg.arc(48, 48, 44, 0, Math.PI * 2); fg.fill();

    const steleGlow = document.createElement("canvas");
    steleGlow.width = 56; steleGlow.height = 56;
    const sg = steleGlow.getContext("2d");
    const sGrad = sg.createRadialGradient(28, 28, 2, 28, 28, 26);
    sGrad.addColorStop(0, "rgba(125,211,252,.78)");
    sGrad.addColorStop(0.5, "rgba(56,189,248,.28)");
    sGrad.addColorStop(1, "rgba(56,189,248,0)");
    sg.fillStyle = sGrad;
    sg.beginPath(); sg.arc(28, 28, 26, 0, Math.PI * 2); sg.fill();

    const ta = TA();
    const atlasUsed = Boolean(ta && typeof ta.has === "function" && ta.has("village.grass"));
    B().tileCache = { grass, grassFlower, path, plaza, water, bridge, tree, treeSprite, lanternGlow, campfireGlow, fountainGlow, steleGlow, atlasUsed };
  }

  const bridgeCfg = MAP_LAYOUT.bridge || { y: 14, xStart: 26 };
  const plazaCfg = MAP_LAYOUT.plaza || { xMin: 8, xMax: 20, yMin: 12, yMax: 16 };
  const northAvenueCfg = (VD.NORTH_GATE && VD.NORTH_GATE.avenueRect) || null;
  function isBridgeTile(x, y) { return y === bridgeCfg.y && x >= bridgeCfg.xStart && x < W; }
  function isNorthAvenueTile(x, y) { return Boolean(northAvenueCfg && x >= northAvenueCfg.x0 && x <= northAvenueCfg.x1 && y >= northAvenueCfg.y0 && y <= northAvenueCfg.y1); }
  function isPlazaTile(x, y) { return (x >= plazaCfg.xMin && x <= plazaCfg.xMax && y >= plazaCfg.yMin && y <= plazaCfg.yMax) || isNorthAvenueTile(x, y); }
  function isRoadTile(x, y) { return y >= 0 && y < H && x >= 0 && x < W && B().map[y][x] === 3; }
  function isWaterTile(x, y) { return y >= 0 && y < H && x >= 0 && x < W && B().map[y][x] === 4; }
  function isTreeTile(x, y) { return y >= 0 && y < H && x >= 0 && x < W && B().map[y][x] === 2; }

  // Transitions pixel-art organiques entre herbe, chemins et place pavée (coins adoucis + bordure pierre)
  function drawPathEdges(x, y, px, py) {
    const atl = Boolean(B().tileCache && B().tileCache.atlasUsed);
    const plz = isPlazaTile(x, y);
    const nR = isRoadTile(x, y - 1), sR = isRoadTile(x, y + 1);
    const wR = isRoadTile(x - 1, y), eR = isRoadTile(x + 1, y);

    const grassBase = atl ? "#95c52d" : "#5ea352";
    const grassRim  = atl ? "#67914d" : "#427c3d";
    const sandShade = atl ? "rgba(174,125,28,.22)" : "rgba(138,109,73,.28)";
    const curbHi    = atl ? "#f3edc8" : "#e2d4b4";
    const curbMid   = atl ? "#a7a695" : "#9c937e";
    const curbDk    = atl ? "rgba(72,63,59,.42)" : "rgba(24,32,48,.35)";

    if (plz) {
      // Bordure de place pavée continue avec les dalles des chemins (sans joint séparateur)
      if (!nR) { fr(px, py, TILE, 2, grassRim); fr(px, py + 2, TILE, 2, curbMid); fr(px, py + 4, TILE, 1, curbHi); }
      if (!sR) { fr(px, py + TILE - 4, TILE, 2, curbMid); fr(px, py + TILE - 2, TILE, 2, curbDk); }
      if (!wR) { fr(px, py, 2, TILE, grassRim); fr(px + 2, py, 2, TILE, curbMid); fr(px + 4, py, 1, TILE, curbHi); }
      if (!eR) { fr(px + TILE - 4, py, 2, TILE, curbMid); fr(px + TILE - 2, py, 2, TILE, curbDk); }
      // Coins arrondis pixel-art sur les 4 angles extérieurs de la place
      if (!nR && !wR) { fr(px, py, 4, 2, grassBase); fr(px, py, 2, 4, grassBase); fr(px + 2, py + 2, 2, 2, grassRim); }
      if (!nR && !eR) { fr(px + TILE - 4, py, 4, 2, grassBase); fr(px + TILE - 2, py, 2, 4, grassBase); fr(px + TILE - 4, py + 2, 2, 2, grassRim); }
      if (!sR && !wR) { fr(px, py + TILE - 2, 4, 2, grassBase); fr(px, py + TILE - 4, 2, 4, grassBase); fr(px + 2, py + TILE - 4, 2, 2, grassRim); }
      if (!sR && !eR) { fr(px + TILE - 4, py + TILE - 2, 4, 2, grassBase); fr(px + TILE - 2, py + TILE - 4, 2, 4, grassBase); fr(px + TILE - 4, py + TILE - 4, 2, 2, grassRim); }
      return;
    }

    // Chemins en dalles de pierre propres : bordure nette de pierre taillée + coins biseautés (V1-F)
    if (!nR) { fr(px, py, TILE, 2, grassRim); fr(px, py + 2, TILE, 2, curbMid); fr(px, py + 4, TILE, 1, curbHi); }
    if (!sR) { fr(px, py + TILE - 4, TILE, 2, curbMid); fr(px, py + TILE - 2, TILE, 2, curbDk); }
    if (!wR) { fr(px, py, 2, TILE, grassRim); fr(px + 2, py, 2, TILE, curbMid); fr(px + 4, py, 1, TILE, curbHi); }
    if (!eR) { fr(px + TILE - 4, py, 2, TILE, curbMid); fr(px + TILE - 2, py, 2, TILE, curbDk); }

    // Coins extérieurs nets adoucis sur les dalles
    if (!nR && !wR) { fr(px, py, 4, 2, grassBase); fr(px, py, 2, 4, grassBase); fr(px + 2, py + 2, 2, 2, grassRim); }
    if (!nR && !eR) { fr(px + TILE - 4, py, 4, 2, grassBase); fr(px + TILE - 2, py, 2, 4, grassBase); fr(px + TILE - 4, py + 2, 2, 2, grassRim); }
    if (!sR && !wR) { fr(px, py + TILE - 2, 4, 2, grassBase); fr(px, py + TILE - 4, 2, 4, grassBase); fr(px + 2, py + TILE - 4, 2, 2, grassRim); }
    if (!sR && !eR) { fr(px + TILE - 4, py + TILE - 2, 4, 2, grassBase); fr(px + TILE - 2, py + TILE - 4, 2, 4, grassBase); fr(px + TILE - 4, py + TILE - 4, 2, 2, grassRim); }

    // Petits joints de pierre aux coins intérieurs des intersections
    if (nR && wR && !isRoadTile(x - 1, y - 1)) { fr(px, py, 2, 2, curbMid); }
    if (nR && eR && !isRoadTile(x + 1, y - 1)) { fr(px + TILE - 2, py, 2, 2, curbMid); }
    if (sR && wR && !isRoadTile(x - 1, y + 1)) { fr(px, py + TILE - 2, 2, 2, curbDk); }
    if (sR && eR && !isRoadTile(x + 1, y + 1)) { fr(px + TILE - 2, py + TILE - 2, 2, 2, curbDk); }
  }

  function drawWaterBanks(x, y, px, py) {
    const atl = Boolean(B().tileCache && B().tileCache.atlasUsed);
    const grassBase = atl ? "#95c52d" : "#5ea352";
    const grassEdge = atl ? "#67914d" : "#427c3d";
    const rim  = atl ? "#483f3b" : "#4a3723";
    const bank = atl ? "#ae7d1c" : "#8a6d49";
    const bankLo = atl ? "#67381e" : "#5c452d";
    const foam = "rgba(243,237,200,.52)";
    const foamY = (Math.floor(B().anim / 260) + y * 5) % 10;

    const wWat = isWaterTile(x - 1, y) || isBridgeTile(x - 1, y);
    const nWat = isWaterTile(x, y - 1) || isBridgeTile(x, y - 1);
    const sWat = isWaterTile(x, y + 1) || isBridgeTile(x, y + 1);

    if (!wWat) {
      fr(px, py, 2, TILE, grassEdge);
      fr(px + 2, py, 2, TILE, rim);
      fr(px + 4, py, 3, TILE, bank);
      fr(px + 7, py, 2, TILE, "rgba(10,60,78,.28)");
      fr(px + 7, py + foamY, 2, 8, foam);
      fr(px + 7, py + ((foamY + 16) % 24), 2, 6, "rgba(186,245,252,.45)");
    }
    if (!nWat) {
      fr(px, py, TILE, 2, grassEdge);
      fr(px, py + 2, TILE, 2, rim);
      fr(px, py + 4, TILE, 4, bank);
      fr(px, py + 8, TILE, 2, bankLo);
      fr(px + 4, py + 10, TILE - 8, 2, foam);
    }
    if (!sWat) {
      fr(px, py + TILE - 4, TILE, 2, bankLo);
      fr(px, py + TILE - 2, TILE, 2, grassEdge);
    }
    // Coins arrondis aux extrémités nord-ouest et sud-ouest de la rivière
    if (!wWat && !nWat) {
      fr(px, py, 6, 4, grassBase); fr(px, py, 4, 6, grassBase);
      fr(px + 4, py + 4, 2, 2, grassEdge);
    }
    if (!wWat && !sWat) {
      fr(px, py + TILE - 4, 6, 4, grassBase); fr(px, py + TILE - 6, 4, 6, grassBase);
      fr(px + 4, py + TILE - 6, 2, 2, grassEdge);
    }
  }

  function drawWildflowers(x, y, px, py) {
    const sway = Math.round(Math.sin(B().anim / 420 + x * 0.9 + y * 0.7));
    const h = tileHash(x, y), pal = TILE_SPECS.wildflowerPalette || ["#fef08a", "#fb7185", "#f8fafc", "#60a5fa"];
    (TILE_SPECS.wildflowerSpots || []).forEach(([fx, fy], idx) => {
      fr(px + fx + sway, py + fy, 4, 3, pal[(h + idx) % 4]);
      fr(px + fx + 1 + sway, py + fy + 1, 2, 1, "#f59e0b");
    });
  }

  function drawLantern(l) {
    const px = l.px, py = l.py;
    const key = l.side === "left" ? "village.lantern_l" : "village.lantern_r";
    if (TA() && TA().has(key)) {
      B().drawShadow(B().ctx, px, py + 3, 9, 3.5, 0.28);
      const dx = l.side === "left" ? (px - 24) : (px - 12);
      if (drawAtlas(B().ctx, key, dx, py - 33, 36, 36)) return;
    }
    if (TA() && TA().has("village.lantern")) {
      B().drawShadow(B().ctx, px, py + 2, 7, 3, 0.28);
      if (drawAtlas(B().ctx, "village.lantern", px - 16, py - 29, TILE, TILE)) return;
    }
    fr(px - 3, py + 1, 7, 3, "rgba(24,18,14,.32)");
    fr(px - 2, py - 12, 4, 14, "#483f3b"); fr(px - 1, py - 11, 2, 12, "#a7a695");
    fr(px - 4, py - 17, 8, 7, "#483f3b"); fr(px - 3, py - 15, 6, 4, "#edd260");
    fr(px - 1, py - 14, 2, 2, "#fffade");
  }

  function drawBench(bn) {
    const px = bn.x * TILE, py = bn.y * TILE;
    const isVert = bn.variant === "v_r" || bn.variant === "v_l";
    const key = bn.variant === "h2" ? "village.bench_h2"
      : (bn.variant === "v_r" ? "village.bench_v_r"
      : (bn.variant === "v_l" ? "village.bench_v_l" : "village.bench_h"));
    if (isVert) {
      B().drawShadow(B().ctx, px + 16, py + 28, 9, 4, 0.26);
      if (TA() && TA().has(key) && drawAtlas(B().ctx, key, px + 6, py - 6, 20, 38)) return;
      fr(px + 9, py + 2, 14, 26, "#483f3b"); fr(px + 10, py + 3, 12, 24, "#ae7d1c");
    } else {
      B().drawShadow(B().ctx, px + 16, py + 26, 15, 4, 0.26);
      if (TA() && TA().has(key) && drawAtlas(B().ctx, key, px - 3, py + 7, 38, 20)) return;
      fr(px + 2, py + 10, 28, 14, "#483f3b"); fr(px + 3, py + 11, 26, 12, "#ae7d1c");
    }
  }

  function drawHedge(hg) {
    const px = hg.x * TILE, py = hg.y * TILE;
    const key = `village.${hg.kind || "bush"}`;
    const sway = Math.round(Math.sin(B().anim / 640 + hg.x * 0.8 + hg.y * 0.5) * 0.6);
    B().drawShadow(B().ctx, px + 16, py + 28, 11.5, 4, 0.26);
    if (TA() && TA().has(key) && drawAtlas(B().ctx, key, px + 1 + sway, py + 2, 30, 30)) return;
    B().ctx.fillStyle = "#2f7a44";
    B().ctx.beginPath(); B().ctx.arc(px + 16, py + 18, 11, 0, Math.PI * 2); B().ctx.fill();
  }

  function drawFlowerbed(fb) {
    const px = fb.x * TILE, py = fb.y * TILE;
    const key = `village.${fb.kind || "flowerbed_w"}`;
    if (TA() && TA().has(key)) {
      drawAtlas(B().ctx, key, px + 2, py + 2, 28, 28);
      return;
    }
    drawWildflowers(fb.x, fb.y, px, py);
  }

  function drawFountain() {
    const fs = B().fountainSpec;
    if (!fs) { drawCampfire(); return; }
    const cx = fs.cx, cy = fs.cy;
    const dx = fs.x * TILE, dy = fs.y * TILE - 14, dw = 64, dh = 78;
    B().drawShadow(B().ctx, cx, fs.y * TILE + 60, 31, 9, 0.30);
    if (TA() && TA().has("village.fountain") && drawAtlas(B().ctx, "village.fountain", dx, dy, dw, dh)) {
      // Reflets d'eau animés + gouttelettes vivantes tombant de la vasque centrale
      const t = B().anim / 260;
      const rOff = Math.round(Math.sin(t) * 2);
      fr(cx - 18 + rOff, cy - 2, 8, 2, "rgba(224,242,254,.72)");
      fr(cx + 9 - rOff, cy + 4, 9, 2, "rgba(224,242,254,.68)");
      fr(cx - 11 - rOff, cy + 12, 10, 2, "rgba(186,230,253,.62)");
      fr(cx + 4 + rOff, cy - 8, 6, 2, "rgba(240,249,255,.64)");
      // Filets d'eau et éclaboussures depuis le sommet
      for (let i = 0; i < 4; i++) {
        const p = ((B().anim / 520) + i * 0.25) % 1;
        const side = i % 2 === 0 ? -1 : 1;
        const wx = Math.round(cx + side * (4 + p * 8));
        const wy = Math.round(cy - 22 + p * p * 22);
        fr(wx, wy, 2, 2, p < 0.7 ? "#e0f2fe" : "rgba(186,230,253,.78)");
      }
      const sp = Math.floor(B().anim / 180) % 2;
      fr(cx - 2, cy - 30 - sp, 4, 2, "#f0f9ff");
      return;
    }
    // Repli procédural propre si atlas non chargé
    B().ctx.fillStyle = "#94a3b8"; B().ctx.beginPath(); B().ctx.ellipse(cx, cy + 4, 28, 20, 0, 0, Math.PI * 2); B().ctx.fill();
    B().ctx.fillStyle = "#38bdf8"; B().ctx.beginPath(); B().ctx.ellipse(cx, cy + 3, 22, 14, 0, 0, Math.PI * 2); B().ctx.fill();
    fr(cx - 5, cy - 18, 10, 22, "#64748b"); fr(cx - 9, cy - 14, 18, 5, "#cbd5e1");
  }

  function drawDecorTree(x, y) {
    const tx = x * TILE, ty = y * TILE;
    const customKind = B().decorTreeMap && B().decorTreeMap.get(`${x},${y}`);
    const key = customKind ? `village.${customKind}` : (((x + y) % 2 === 0) ? "village.tree_fdr_a" : "village.tree_fdr_b");
    if (TA() && TA().has(key)) {
      B().drawShadow(B().ctx, tx + 16, ty + 28, 14, 5, 0.28);
      if (drawAtlas(B().ctx, key, tx - 7, ty - 32, 46, 64)) return;
    }
    B().ctx.drawImage(B().tileCache.treeSprite || B().tileCache.tree, tx, ty);
  }

  function drawBorderTree(x, y) {
    const tx = x * TILE, ty = y * TILE;
    const h = tileHash(x, y);
    const key = (x <= 11 && h % 6 === 0) ? "village.garden_tree_blossom"
      : ((x >= 20 && h % 7 === 0) ? "village.garden_tree_gold"
      : ((h % 2 === 0) ? "village.tree_fdr_a" : "village.tree_fdr_b"));
    if (TA() && TA().has(key) && drawAtlas(B().ctx, key, tx - 6, ty - 28, 44, 62)) return;
    B().ctx.drawImage(B().tileCache.treeSprite || B().tileCache.tree, tx, ty);
  }

  function drawWell() {
    const ws = B().wellSpec;
    if (!ws) return;
    const wx = ws.x * TILE, wy = ws.y * TILE;
    B().drawShadow(B().ctx, wx + 16, wy + 28, 13, 5, 0.30);
    if (TA() && TA().has("village.garden_well") && drawAtlas(B().ctx, "village.garden_well", wx - 4, wy - 24, 40, 56)) return;
    fr(wx + 6, wy + 12, 20, 16, "#64748b"); fr(wx + 9, wy + 15, 14, 9, "#38bdf8");
  }

  function drawWaterLilies() {
    const lilies = B().waterLilies;
    if (!Array.isArray(lilies) || !lilies.length || !TA()) return;
    lilies.forEach((wl, idx) => {
      const key = `village.${wl.kind || "water_lily_a"}`;
      if (!TA().has(key)) return;
      const bob = Math.sin(B().anim / 520 + idx * 1.3) * 1.4;
      drawAtlas(B().ctx, key, wl.x * TILE + (wl.ox || 4), Math.round(wl.y * TILE + (wl.oy || 5) + bob), 22, 22);
    });
  }

  function isNorthCaveCliffTile(x, y) {
    return Boolean(B().northGate && y >= 0 && y <= 1 && (x === 13 || x === 14 || x === 17 || x === 18));
  }

  function drawNorthGateMat() {
    const ng = B().northGate;
    if (!ng || !ng.passageTiles || !ng.passageTiles.length) return;
    const g = B().ctx;
    const pxs = ng.passageTiles.map(t => t[0]), py = ng.passageTiles[0][1];
    const rx = Math.min(...pxs) * TILE, ry = py * TILE;
    const rw = (Math.max(...pxs) - Math.min(...pxs) + 1) * TILE;
    const cx = Math.round(rx + rw * 0.5);
    const isNear = Boolean(B().nearbyNorthGate);

    // Seuil ancien en pierres usées (y=2) avec fondu sombre doux vers la bouche (y=1)
    g.save();
    const fadeG = g.createLinearGradient(0, ry - TILE * 0.15, 0, ry + TILE * 0.92);
    fadeG.addColorStop(0, "rgba(7,14,28,0.62)");
    fadeG.addColorStop(0.45, "rgba(18,30,48,0.28)");
    fadeG.addColorStop(1, "rgba(18,30,48,0)");
    g.fillStyle = fadeG;
    g.fillRect(rx - 2, ry - 4, rw + 4, TILE);
    // Dalles d'entrée arrondies intégrées au pavage
    g.fillStyle = "rgba(148,163,184,0.26)";
    [[rx + 8, ry + 7, 18, 9], [rx + 30, ry + 6, 22, 10], [rx + 12, ry + 19, 20, 8], [rx + 36, ry + 18, 16, 8]].forEach(([sx, sy, sw, sh]) => {
      g.beginPath(); g.roundRect(sx, sy, sw, sh, 3); g.fill();
    });
    g.fillStyle = "rgba(56,189,248," + (isNear ? "0.26" : "0.14") + ")";
    g.fillRect(rx + 6, ry + 2, rw - 12, 2);
    // Discret chevron directionnel animé sur le seuil
    const bob = Math.sin((B().anim || 0) / 220) * 1.8;
    const ay = ry + 19 + bob;
    g.font = "900 13px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = "rgba(8,14,26,0.72)";
    g.fillText("▲", cx + 0.8, ay + 1);
    g.fillStyle = isNear ? "#fde047" : "#7dd3fc";
    g.fillText("▲", cx, ay);
    g.restore();
  }

  function drawNorthGatePill() {
    const ng = B().northGate;
    if (!ng || !ng.triggerTiles || !ng.triggerTiles.length) return;
    const xs = ng.triggerTiles.map(t => t[0]);
    const cx = Math.round(((Math.min(...xs) + Math.max(...xs) + 1) * 0.5) * TILE);
    const pillW = 112, pillH = 14, py = 9 + Math.round(Math.sin(B().anim / 280) * 0.5);
    const g = B().ctx;
    g.save();
    traceRoundedPill(g, Math.round(cx - pillW * 0.5), py, pillW, pillH, 7);
    g.fillStyle = "rgba(12,20,34,0.88)";
    g.fill();
    g.strokeStyle = B().nearbyNorthGate ? "#fde047" : "#7dd3fc";
    g.lineWidth = 1.1;
    g.stroke();
    g.fillStyle = B().nearbyNorthGate ? "#fef9c3" : "#e0f2fe";
    g.font = "800 9px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("▲ GROTTE DU DOJO ▲", cx, py + pillH * 0.5 + 0.5);
    g.restore();
  }

  function traceCaveMoundPath(g, x0, x1, baseY) {
    // Silhouette rocheuse organique bombée (sans angles droits ni bords plats)
    g.beginPath();
    g.moveTo(x0, baseY - 2);
    g.quadraticCurveTo(x0 - 3, baseY - 28, x0 + 16, baseY - 39);
    g.quadraticCurveTo(x0 + 38, baseY - 54, x0 + 66, baseY - 60);
    g.quadraticCurveTo((x0 + x1) * 0.5, baseY - 66, x1 - 66, baseY - 60);
    g.quadraticCurveTo(x1 - 38, baseY - 54, x1 - 16, baseY - 39);
    g.quadraticCurveTo(x1 + 3, baseY - 28, x1, baseY - 2);
    g.quadraticCurveTo(x1 - 24, baseY + 3, x1 - 56, baseY + 1);
    g.lineTo(x0 + 56, baseY + 1);
    g.quadraticCurveTo(x0 + 24, baseY + 3, x0, baseY - 2);
    g.closePath();
  }

  function drawNorthCaveBack() {
    const ng = B().northGate;
    if (!ng || !ng.archTiles || !ng.archTiles.length) return;
    const g = B().ctx, ta = TA();
    const xs = ng.archTiles.map(t => t[0]);
    const cx = Math.round(((Math.min(...xs) + Math.max(...xs) + 1) * 0.5) * TILE);
    const x0 = 13 * TILE + 2, x1 = 19 * TILE - 2, baseY = 2 * TILE;
    const hasCave = Boolean(ta && ta.has("g6.cwall_f"));
    const pulse = 0.24 + 0.10 * Math.sin((B().anim || 0) / 360);

    // Ombre portée elliptique douce au pied du massif rocheux
    g.save();
    g.fillStyle = "rgba(12,22,32,0.34)";
    g.beginPath(); g.ellipse(cx - 56, baseY + 1, 38, 8, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(cx + 56, baseY + 1, 38, 8, 0, 0, Math.PI * 2); g.fill();

    // 1. Massif rocheux naturel découpé en silhouette organique
    traceCaveMoundPath(g, x0, x1, baseY);
    g.save();
    g.clip();
    const rockGrad = g.createLinearGradient(0, 0, 0, baseY);
    rockGrad.addColorStop(0, "#4a6178");
    rockGrad.addColorStop(0.45, "#33475c");
    rockGrad.addColorStop(1, "#1e2e40");
    g.fillStyle = rockGrad;
    g.fillRect(x0 - 6, -4, x1 - x0 + 12, baseY + 10);

    if (hasCave) {
      g.globalAlpha = 0.52;
      drawAtlas(g, "g6.cwall_f", 13 * TILE, TILE, TILE, TILE);
      drawAtlas(g, "g6.cwall_f", 14 * TILE, TILE, TILE, TILE);
      drawAtlas(g, "g6.cwall_f", 17 * TILE, TILE, TILE, TILE);
      drawAtlas(g, "g6.cwall_f", 18 * TILE, TILE, TILE, TILE);
      drawAtlas(g, "g6.cwall_b", 14 * TILE, 0, TILE, TILE);
      drawAtlas(g, "g6.cwall_b", 15 * TILE, 0, TILE, TILE);
      drawAtlas(g, "g6.cwall_b", 16 * TILE, 0, TILE, TILE);
      drawAtlas(g, "g6.cwall_b", 17 * TILE, 0, TILE, TILE);
      g.globalAlpha = 1;
    }

    // Facettes rocheuses courbes et ombres de volume pour casser toute régularité
    g.fillStyle = "rgba(15,24,38,0.34)";
    g.beginPath(); g.ellipse(x0 + 26, baseY - 12, 24, 18, -0.3, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(x1 - 26, baseY - 12, 24, 18, 0.3, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(148,184,218,0.16)";
    g.beginPath(); g.ellipse(cx - 46, 22, 26, 9, -0.25, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(cx + 46, 22, 26, 9, 0.25, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(8,14,24,0.44)";
    g.fillRect(x0 - 4, baseY - 5, x1 - x0 + 8, 8);
    g.restore();

    // Contour minéral fin et doux
    traceCaveMoundPath(g, x0, x1, baseY);
    g.strokeStyle = "#162230"; g.lineWidth = 1.6; g.stroke();

    // Touffes de mousse/herbe ondulantes le long de la crête pour fondre la roche dans la forêt
    const mossPts = [
      [x0 + 18, 28, 12, 6], [x0 + 34, 18, 15, 7], [x0 + 54, 10, 17, 7],
      [cx - 18, 4, 20, 7], [cx + 12, 4, 20, 7],
      [x1 - 54, 10, 17, 7], [x1 - 34, 18, 15, 7], [x1 - 18, 28, 12, 6]
    ];
    mossPts.forEach(([mx, my, rx, ry], idx) => {
      g.fillStyle = idx % 2 === 0 ? "#3f6f46" : "#568a4c";
      g.beginPath(); g.ellipse(mx, my, rx, ry, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#7cb050";
      g.beginPath(); g.ellipse(mx, my - 2, rx * 0.62, ry * 0.45, 0, 0, Math.PI * 2); g.fill();
    });

    // 2. Bouche de grotte profonde en arc naturel (3 strates de profondeur)
    const archR = 30;
    // Strate externe : bord rocheux sombre chanfreiné
    g.fillStyle = "#1b2a3c";
    g.beginPath();
    g.moveTo(cx - archR - 5, baseY + 1);
    g.lineTo(cx - archR - 5, 44);
    g.arc(cx, 44, archR + 5, Math.PI, 0, false);
    g.lineTo(cx + archR + 5, baseY + 1);
    g.closePath(); g.fill();
    // Strate intermédiaire : paroi intérieure ardoise
    g.fillStyle = "#0e1a2d";
    g.beginPath();
    g.moveTo(cx - archR, baseY + 1);
    g.lineTo(cx - archR, 45);
    g.arc(cx, 45, archR, Math.PI, 0, false);
    g.lineTo(cx + archR, baseY + 1);
    g.closePath(); g.fill();
    // Fond profond de la caverne
    g.fillStyle = "#050b16";
    g.beginPath();
    g.moveTo(cx - archR + 6, baseY + 1);
    g.lineTo(cx - archR + 6, 47);
    g.arc(cx, 47, archR - 6, Math.PI, 0, false);
    g.lineTo(cx + archR - 6, baseY + 1);
    g.closePath(); g.fill();

    // Sol intérieur qui prolonge naturellement le pavage vers le noir
    const floorG = g.createLinearGradient(0, 42, 0, baseY + 2);
    floorG.addColorStop(0, "rgba(7,14,28,0)");
    floorG.addColorStop(0.55, "rgba(32,48,70,0.45)");
    floorG.addColorStop(1, "rgba(74,90,112,0.58)");
    g.fillStyle = floorG;
    g.fillRect(cx - archR + 7, 42, (archR - 7) * 2, baseY - 40);

    // Lueur mystique cyan douce filtrant depuis le cœur de la grotte
    const glow = g.createRadialGradient(cx, 50, 3, cx, 50, 32);
    glow.addColorStop(0, `rgba(125,211,252,${(pulse + 0.12).toFixed(2)})`);
    glow.addColorStop(0.55, `rgba(56,189,248,${(pulse * 0.45).toFixed(2)})`);
    glow.addColorStop(1, "rgba(56,189,248,0)");
    g.fillStyle = glow;
    g.beginPath(); g.arc(cx, 50, 32, 0, Math.PI * 2); g.fill();

    // 3. Pierres naturelles & lierre aux épaulements (sans rectangle translucide)
    if (hasCave && ta.has("g6.crock_0")) drawAtlas(g, "g6.crock_0", 13 * TILE + 6, baseY - 17, 24, 21);
    if (hasCave && ta.has("g6.crock_1")) drawAtlas(g, "g6.crock_1", 18 * TILE + 2, baseY - 16, 24, 20);
    g.fillStyle = "rgba(63,111,70,0.78)";
    [[14 * TILE + 6, 30, 5, 11], [14 * TILE + 12, 34, 4, 8], [17 * TILE + 14, 30, 5, 12], [17 * TILE + 20, 35, 4, 7]].forEach(([vx, vy, vw, vh]) => {
      g.beginPath(); g.roundRect(vx, vy, vw, vh, 2); g.fill();
    });
    g.restore();
  }

  function drawNorthCaveOverhang() {
    const ng = B().northGate;
    if (!ng || !ng.archTiles || !ng.archTiles.length) return;
    const g = B().ctx;
    const xs = ng.archTiles.map(t => t[0]);
    const cx = Math.round(((Math.min(...xs) + Math.max(...xs) + 1) * 0.5) * TILE);
    const archR = 30;
    const pulse = 0.55 + 0.30 * Math.sin((B().anim || 0) / 360);

    // Voûte rocheuse supérieure au premier plan : le héros passe véritablement SOUS l'arche
    g.save();
    g.fillStyle = "#2b3e52";
    g.beginPath();
    g.arc(cx, 44, archR + 7, Math.PI * 1.03, -0.03, false);
    g.arc(cx, 44, archR - 2, -0.03, Math.PI * 1.03, true);
    g.closePath();
    g.fill();
    g.strokeStyle = "#162230"; g.lineWidth = 1.2; g.stroke();
    // Arête supérieure éclairée de l'arche
    g.strokeStyle = "rgba(186,216,245,0.28)"; g.lineWidth = 1.8;
    g.beginPath(); g.arc(cx, 44, archR + 5, Math.PI * 1.18, -0.18, false); g.stroke();

    // Stalactites naturelles sous l'arête de la voûte
    g.fillStyle = "#475569";
    [[cx - 19, 21, 5, 8], [cx - 8, 17, 5, 9], [cx + 4, 17, 6, 8], [cx + 15, 21, 5, 7]].forEach(([sx, sy, sw, sh]) => {
      g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + sw, sy); g.lineTo(sx + sw * 0.5, sy + sh); g.closePath(); g.fill();
    });

    // Pierre-clé runique cyan discrètement gravée au sommet de l'arche
    g.fillStyle = "#33475c";
    g.beginPath(); g.roundRect(cx - 6, 9, 12, 12, 3); g.fill();
    g.strokeStyle = "#162230"; g.lineWidth = 1; g.stroke();
    g.fillStyle = `rgba(125,211,252,${pulse.toFixed(2)})`;
    g.beginPath();
    g.moveTo(cx, 11.5); g.lineTo(cx + 3.2, 15); g.lineTo(cx, 18.5); g.lineTo(cx - 3.2, 15);
    g.closePath(); g.fill();
    g.restore();
  }

  function drawNorthStele(sx, sy) {
    const px = sx * TILE, py = sy * TILE;
    const frame = Math.floor(B().anim / 520) % 2;
    const key = frame === 0 ? "village.stele_0" : "village.stele_1";
    B().drawShadow(B().ctx, px + 16, py + 28, 10, 4, 0.30);
    if (TA() && TA().has(key) && drawAtlas(B().ctx, key, px + 1, py - 10, 30, 40)) return;
    fr(px + 10, py + 4, 12, 24, "#64748b"); fr(px + 13, py + 8, 6, 4, "#38bdf8");
  }

  function drawWestGateMat() {
    const wg = B().westGate;
    if (!wg || !wg.triggerTiles || !wg.triggerTiles.length) return;
    const ys = wg.triggerTiles.map(t => t[1]);
    const rx = 0, ry = Math.min(...ys) * TILE;
    const rh = (Math.max(...ys) - Math.min(...ys) + 1) * TILE;
    const cy = Math.round(ry + rh * 0.5);
    const g = B().ctx;
    // Seuil fleuri vers Les Jardins du Bourg
    fr(rx + 2, ry + 4, TILE - 6, rh - 8, "rgba(244,114,182,.16)");
    fr(rx + 4, ry + 6, 4, rh - 12, "rgba(253,224,71,.28)");
    const pillW = 74, pillH = 14, px = 8 + Math.round(Math.sin(B().anim / 260) * 1.1), py = cy - 7;
    g.save();
    traceRoundedPill(g, px, py, pillW, pillH, 6);
    g.fillStyle = "rgba(24,36,28,.86)";
    g.fill();
    g.strokeStyle = "#f9a8d4";
    g.lineWidth = 1.1;
    g.stroke();
    g.fillStyle = "#fce7f3"; g.font = "800 9px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("◄ JARDINS", px + pillW * 0.5, py + pillH * 0.5 + 0.5);
    g.restore();
  }

  function drawWestGateSign(sx, sy) {
    const px = sx * TILE, py = sy * TILE;
    B().drawShadow(B().ctx, px + 16, py + 28, 9, 4, 0.28);
    if (TA() && TA().has("village.garden_sign") && drawAtlas(B().ctx, "village.garden_sign", px + 2, py + 2, 28, 28)) return;
    fr(px + 13, py + 10, 6, 18, "#78350f"); fr(px + 4, py + 5, 24, 10, "#b45309");
  }

  function drawNorthBrazier(bx, by) {
    const px = bx * TILE, py = by * TILE;
    const frame = Math.floor(B().anim / 180) % 2;
    const key = frame === 0 ? "village.brazier_0" : "village.brazier_1";
    B().drawShadow(B().ctx, px + 16, py + 28, 10, 4, 0.28);
    if (TA() && TA().has(key) && drawAtlas(B().ctx, key, px + 4, py - 14, 24, 44)) return;
    fr(px + 8, py + 14, 16, 14, "#64748b"); fr(px + 11, py + 8, 10, 8, "#f97316");
  }

  function drawFenceRail(x1, y1, x2) {
    B().drawShadow(B().ctx, (x1 + x2) * 0.5, y1 + 14, (x2 - x1) * 0.5, 3, 0.22);
    fr(x1, y1 + 2, x2 - x1, 4, "#483f3b"); fr(x1, y1 + 8, x2 - x1, 4, "#483f3b");
    fr(x1 + 1, y1 + 3, x2 - x1 - 2, 2, "#ae7d1c"); fr(x1 + 1, y1 + 9, x2 - x1 - 2, 2, "#ae7d1c");
    for (let fx = x1; fx <= x2 - 4; fx += 14) {
      fr(fx, y1, 5, 14, "#483f3b"); fr(fx + 1, y1 + 1, 3, 12, "#67381e"); fr(fx + 1, y1 + 1, 3, 2, "#d3a536");
    }
  }

  function drawCampfire() {
    const cx = Math.round(14.5 * TILE), cy = Math.round(14.4 * TILE);
    const pulse = Math.sin(B().anim / 150) * 1.8, sway = Math.round(Math.sin(B().anim / 110) * 1.5);
    if (TA() && TA().has("village.campfire")) {
      B().drawShadow(B().ctx, cx, cy + 4, 13, 5, 0.30);
      if (drawAtlas(B().ctx, "village.campfire", cx - 16, cy - 22, 32, 32, { anim: B().anim })) {
        // Petite pointe de flamme vivante + braises ascendantes
        const fl = Math.round(Math.sin(B().anim / 120) * 1.2);
        fr(cx - 2 + fl, cy - 19, 4, 2, "rgba(255,250,222,.78)");
        for (let i = 0; i < 4; i++) {
          const p = ((B().anim / 950) + i * 0.25) % 1;
          fr(Math.round(cx + Math.sin(p * 6 + i * 2) * 5.5), Math.round(cy - 14 - p * 18), 2, 2, p < 0.6 ? "#edd260" : "rgba(244,99,41,.65)");
        }
        return;
      }
    }
    B().drawShadow(B().ctx, cx, cy + 3, 14, 7, 0.36);
    (TILE_SPECS.campfireStones || []).forEach(([ox, oy]) => {
      fr(cx + ox - 3, cy + oy - 2, 6, 5, "#483f3b");
      fr(cx + ox - 2, cy + oy - 1, 4, 3, "#a7a695");
      fr(cx + ox - 2, cy + oy - 1, 2, 1, "#f3edc8");
    });
    fr(cx - 7, cy - 1, 14, 3, "#67381e"); fr(cx - 5, cy - 3, 10, 3, "#67381e"); fr(cx - 4, cy - 1, 8, 2, "#f46329");
    [[7, 14 + pulse, sway, "#f46329"], [5, 11 + pulse * 0.7, -sway * 0.6, "#fb923c"], [3, 7 + pulse * 0.4, sway * 0.3, "#fffade"]].forEach(([w, h, sw, col]) => {
      B().ctx.fillStyle = col; B().ctx.beginPath();
      B().ctx.moveTo(cx - w, cy); B().ctx.lineTo(cx + sw, cy - h); B().ctx.lineTo(cx + w, cy); B().ctx.closePath(); B().ctx.fill();
    });
    for (let i = 0; i < 4; i++) {
      const p = ((B().anim / 950) + i * 0.25) % 1;
      fr(Math.round(cx + Math.sin(p * 6 + i * 2) * 6), Math.round(cy - 8 - p * 22), 2, 2, p < 0.6 ? "#edd260" : "rgba(244,99,41,.65)");
    }
  }

  function drawCharacterSprite(charKey, px, py, moving, walkPhase) {
    const bob = moving && (walkPhase === 1 || walkPhase === 3) ? -1 : 0;
    const w = 36, h = 36;
    return drawAtlas(B().ctx, charKey, Math.round(px - w * 0.5), Math.round(py - h + 13 + bob), w, h);
  }

  function drawTrainer() {
    if (!MR || typeof MR.drawTrainer !== "function") return;
    const px = Math.round((B().player.x + 0.5) * TILE);
    const py = Math.round((B().player.y + 0.5) * TILE);
    const moving = Boolean(B().player.moving);
    const wp = moving ? Math.floor(B().anim / 130) % 4 : 0;
    const heroKey = resolveCharAtlasKey("hero", B().player.dir, moving, wp, B().anim);
    if (heroKey) {
      B().drawShadow(B().ctx, px, py + 11, 9.5, 4, 0.36);
      if (drawCharacterSprite(heroKey, px, py, moving, wp)) return;
    }
    MR.drawTrainer(B().ctx, px, py, {
      coordMode: "center",
      tilePx: TILE,
      dir: B().player.dir,
      moving,
      walkPhase: (B().player.step || 0) * Math.PI * 2
    });
  }

  function drawNPC(npc, distToPlayer) {
    if (!MR || typeof MR.drawNpc !== "function") return;
    const px = Math.round((npc.fx + 0.5) * TILE);
    const py = Math.round((npc.fy + 0.5) * TILE);
    const isAdj = distToPlayer === 1, isNear = distToPlayer <= 2;
    const moving = Math.hypot(npc.x - npc.fx, npc.y - npc.fy) > 0.03;
    const wp = moving ? Math.floor(B().anim / 110) % 4 : 0;
    const npcReadyQ = B().statusCache.readyQuestByNpc[npc.id] || null;
    const tSec = B().anim / 1000;
    const charKey = resolveCharAtlasKey(npc.id, npc.dir, moving, wp, B().anim);
    if (charKey) {
      if (isNear && typeof MR.drawAuraRing === "function") {
        const ringAlpha = isAdj ? (0.55 + 0.2 * Math.sin(tSec * 6.2)) : 0.25;
        MR.drawAuraRing(B().ctx, px, py + 10, 12, 5.5, isAdj ? "#fde047" : "#94a3b8", ringAlpha, isAdj ? 2 : 1.3);
      }
      B().drawShadow(B().ctx, px, py + 11, 9.5, 4, 0.35);
      if (drawCharacterSprite(charKey, px, py, moving, wp)) {
        if (npcReadyQ && typeof MR.drawAlertBadge === "function") {
          MR.drawAlertBadge(B().ctx, px, py - 24, "quest", tSec);
        } else if (!npcReadyQ && isNear && typeof MR.drawInteractBubble === "function") {
          MR.drawInteractBubble(B().ctx, px, py - 25, { kind: "chat", active: isAdj, t: tSec });
        }
        return;
      }
    }
    MR.drawNpc(B().ctx, px, py, npc, {
      coordMode: "center",
      tilePx: TILE,
      t: tSec,
      walkPhase: wp,
      isNear,
      isAdjacent: isAdj,
      badgeKind: npcReadyQ ? "quest" : null,
      bubbleKind: (!npcReadyQ && isNear) ? "chat" : null
    });
  }

  const BUILDING_THEMES = VD.BUILDING_THEMES || {
    hq: { roof: "#0f766e", hi: "#2dd4bf", dk: "#115e59", wall: "#f6f0e2", plinth: "#a8a29e", door: "#78350f" }
  };

  function drawBuildingNameplate(b, mx, ly, pw, tier) {
    const g = B().ctx;
    g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold 10.5px sans-serif";
    const label = `${b.icon} ${b.shortName}`;
    const tw = Math.min(pw - 8, Math.ceil(g.measureText(label).width) + 12);
    const bx = Math.round(mx - tw * 0.5), by = Math.round(ly - 8);
    g.save();
    traceRoundedPill(g, bx, by, tw, 16, 6);
    g.fillStyle = "rgba(28,23,20,.80)";
    g.fill();
    g.strokeStyle = tier >= 2 ? "#fde047" : (b.trim || "#d6c8a8");
    g.lineWidth = 1.1;
    g.stroke();
    g.fillStyle = "#fffdf5";
    g.fillText(label, mx, ly + 0.5);
    g.restore();
  }

  function drawBuilding(b, globalTier, infAlert, hqUp, forgeUp) {
    const tier = B().getBuildingTier(b.id);
    const insetPx = (Number.isFinite(b.solidInsetX) ? Math.max(0, b.solidInsetX) : 0) * TILE;
    const extraTopPx = (Number.isFinite(b.visualExtraTop) ? Math.max(0, b.visualExtraTop) : 0) * TILE;
    const rawPx = b.x * TILE, py = b.y * TILE, rawPw = b.w * TILE, ph = b.h * TILE;
    const px = rawPx + insetPx, pw = Math.max(TILE * 2, rawPw - insetPx * 2);
    const th = BUILDING_THEMES[b.id] || BUILDING_THEMES.hq;
    const dx = b.door.x * TILE, mx = Math.round(rawPx + rawPw / 2), roofH = Math.round(ph * 0.54);

    if (TA() && TA().has(`village.building.${b.id}`)) {
      // Ombre au sol douce adaptée à la silhouette réelle (ovale pour la Tour, arrondie pour les maisons)
      const g = B().ctx;
      if (b.id === "tower") {
        B().drawShadow(g, mx, py + ph - 2, Math.round(pw * 0.44), 7, 0.30);
      } else {
        g.save();
        traceRoundedPill(g, px + 4, py + ph - 5, pw - 6, 9, 4);
        g.fillStyle = "rgba(28,22,16,.26)";
        g.fill();
        g.restore();
      }
    }
    if (drawAtlas(B().ctx, `village.building.${b.id}`, rawPx, py - extraTopPx, rawPw, ph + extraTopPx, { tier, globalTier })) {
      const ly = b.id === "tower" ? (py - extraTopPx + 14) : (py + 12);
      drawBuildingNameplate(b, mx, ly, pw, tier);
      return;
    }

    const wallY = py + roofH, wallH = ph - roofH;
    fr(px + 7, py + 8, pw, ph - 2, "rgba(10,20,16,.34)");
    fr(px, wallY - 2, pw, wallH + 2, "#483f3b"); fr(px + 2, wallY, pw - 4, wallH - 2, th.wall);
    fr(px + 2, wallY, pw - 4, 6, "rgba(24,32,48,.18)"); fr(px + 2, py + ph - 12, pw - 4, 10, th.plinth);
    for (let sx = px + 6; sx < px + pw - 8; sx += 14) fr(sx, py + ph - 11, 1, 8, "rgba(24,32,48,.22)");

    fr(px - 2, py, pw + 4, roofH + 2, "#483f3b"); fr(px, py + 2, pw, roofH - 2, th.roof);
    fr(px + 2, py + 3, pw - 4, 8, th.hi); fr(px, py + roofH - 7, pw, 7, th.dk);
    for (let ry = py + 13; ry < py + roofH - 6; ry += 9) {
      fr(px + 2, ry, pw - 4, 2, "rgba(24,32,48,.24)");
      for (let rx = px + 8 + ((ry % 18) ? 6 : 0); rx < px + pw - 6; rx += 16) fr(rx, ry - 7, 1, 7, "rgba(24,32,48,.24)");
    }
    if (tier >= 2) {
      const tc = tier === 3 ? "#fbbf24" : "#fde68a";
      fr(px + 2, py + 2, pw - 4, 3, tc); fr(px + 2, py + roofH - 3, pw - 4, 2, tc);
    }
    if (tier === 3) {
      fr(px - 1, py + 1, 5, 5, "#fbbf24"); fr(px + pw - 4, py + 1, 5, 5, "#fbbf24");
      B().ctx.fillStyle = "#fef08a"; B().ctx.beginPath(); B().ctx.arc(mx, py + 3, 4.5, 0, Math.PI * 2); B().ctx.fill();
    }

    if (b.id === "infirmary") {
      B().ctx.fillStyle = "#fff"; B().ctx.beginPath(); B().ctx.arc(mx, py + 24, 12, 0, Math.PI * 2); B().ctx.fill();
      B().ctx.strokeStyle = "#483f3b"; B().ctx.lineWidth = 2; B().ctx.stroke();
      fr(mx - 3, py + 17, 6, 14, "#dc2626"); fr(mx - 7, py + 21, 14, 6, "#dc2626");
    } else if (b.id === "shop") {
      for (let ax = px + 6; ax < px + pw - 10; ax += 12) fr(ax, wallY + 2, 12, 8, ((ax - px) / 12) % 2 === 0 ? "#2563eb" : "#f8fafc");
      B().ctx.strokeStyle = "#483f3b"; B().ctx.lineWidth = 1.5; B().ctx.strokeRect(px + 6, wallY + 2, pw - 12, 8);
    } else if (b.id === "forge") {
      const chX = px + pw - 24, chY = py - 8;
      fr(chX, chY, 14, 22, "#483f3b"); fr(chX + 2, chY + 2, 10, 18, "#7c2d12"); fr(chX - 1, chY, 16, 4, "#475569");
      for (let s = 0; s < 3; s++) {
        const p = ((B().anim / 1500) + s * 0.33) % 1;
        B().ctx.fillStyle = `rgba(226,232,240,${(1 - p) * 0.65})`;
        B().ctx.beginPath(); B().ctx.arc(chX + 7 + Math.sin(p * 5 + s) * 4, chY - 4 - p * 18, 3 + p * 4, 0, Math.PI * 2); B().ctx.fill();
      }
    } else if (b.id === "synthesis") {
      const cy = py + 22 + Math.sin(B().anim / 260) * 2.5;
      B().ctx.fillStyle = "rgba(192,132,252,.35)"; B().ctx.beginPath(); B().ctx.arc(mx, cy, 13, 0, Math.PI * 2); B().ctx.fill();
      [[11, 8, "#483f3b"], [9, 6, "#c084fc"]].forEach(([hh, ww, col]) => {
        B().ctx.fillStyle = col; B().ctx.beginPath();
        B().ctx.moveTo(mx, cy - hh); B().ctx.lineTo(mx + ww, cy); B().ctx.lineTo(mx, cy + hh); B().ctx.lineTo(mx - ww, cy);
        B().ctx.closePath(); B().ctx.fill();
      });
      fr(mx - 2, cy - 4, 3, 4, "#f5d0fe");
    } else if (b.id === "tower") {
      for (let cx = px + 6; cx < px + pw - 10; cx += 18) { fr(cx, py - 4, 10, 7, "#483f3b"); fr(cx + 1, py - 3, 8, 5, "#e2e8f0"); }
      const wave = Math.round(Math.sin(B().anim / 210) * 2);
      [px + 18, px + pw - 26].forEach(bx => { fr(bx, wallY + 4, 8, 18 + wave * 0.4, "#1d4ed8"); fr(bx + 2, wallY + 8, 4, 8, "#fbbf24"); });
    } else if (b.id === "dojo") {
      fr(px + pw - 22, py - 6, 10, 18, "#483f3b"); fr(px + pw - 20, py - 4, 6, 14, "#94a3b8");
      fr(mx - 8, py + 16, 16, 10, "#483f3b"); fr(mx - 6, py + 18, 12, 6, "#93c5fd");
    } else if (b.id === "hq") {
      B().ctx.fillStyle = "#fbbf24"; B().ctx.beginPath(); B().ctx.arc(mx, py + 24, 11, 0, Math.PI * 2); B().ctx.fill();
      B().ctx.strokeStyle = "#483f3b"; B().ctx.lineWidth = 2; B().ctx.stroke();
      B().ctx.fillStyle = "#fffbeb"; B().ctx.beginPath(); B().ctx.arc(mx, py + 24, 8, 0, Math.PI * 2); B().ctx.fill();
      fr(mx - 1, py + 19, 2, 6, "#483f3b"); fr(mx, py + 23, 5, 2, "#483f3b");
    } else if (b.id === "enclosure") {
      B().ctx.fillStyle = "#166534"; B().ctx.beginPath(); B().ctx.arc(mx, py + 24, 12, 0, Math.PI * 2); B().ctx.fill();
      B().ctx.strokeStyle = "#483f3b"; B().ctx.lineWidth = 2; B().ctx.stroke();
      B().ctx.fillStyle = "#fef08a"; B().ctx.beginPath(); B().ctx.arc(mx, py + 26, 4.5, 0, Math.PI * 2); B().ctx.fill();
      [-6, -2, 2, 6].forEach(ox => { B().ctx.beginPath(); B().ctx.arc(mx + ox, py + 20, 1.9, 0, Math.PI * 2); B().ctx.fill(); });
    }

    const doorC = dx + TILE / 2, dW = 24, dH = Math.min(30, wallH - 6), dL = Math.round(doorC - dW / 2), dT = py + ph - dH;
    fr(dL - 2, dT - 2, dW + 4, dH + 2, "#483f3b"); fr(dL, dT, dW, dH, th.door);
    fr(dL + 3, dT + 3, 5, dH - 8, "rgba(255,255,255,.28)"); fr(dL + dW - 6, dT + Math.round(dH / 2), 3, 3, "#fde047");

    [px + 14, px + pw - 34].forEach(wx => {
      if (Math.abs(wx + 10 - doorC) < 26) return;
      const wy = wallY + (b.id === "shop" ? 13 : 10);
      fr(wx - 1, wy - 1, 22, 18, "#483f3b"); fr(wx + 1, wy + 1, 18, 14, "#7dd3fc");
      fr(wx + 3, wy + 2, 5, 4, "#e0f2fe"); fr(wx + 11, wy + 8, 5, 4, "#e0f2fe");
      fr(wx + 9, wy + 1, 2, 14, "#483f3b"); fr(wx - 2, wy + 16, 24, 3, "#a7a695");
    });

    drawBuildingNameplate(b, mx, py + 12, pw, tier);
  }

  function drawExitGateMat() {
    if (!B().exitGate || !B().exitGate.triggerTiles || !B().exitGate.triggerTiles.length) return;
    const xs = B().exitGate.triggerTiles.map(t => t[0]), ey = B().exitGate.triggerTiles[0][1];
    const rx = Math.min(...xs) * TILE, ry = ey * TILE;
    const rw = (Math.max(...xs) - Math.min(...xs) + 1) * TILE, rh = TILE;
    const cx = Math.round(rx + rw * 0.5), isNear = Boolean(B().nearbyExitGate);
    const g = B().ctx;

    // Seuil en pierre naturelle intégré au chemin sud (sans rectangle fluo)
    fr(rx + 4, ry + 2, rw - 8, 3, "rgba(72,63,59,.30)");
    fr(rx + 6, ry + 5, rw - 12, rh - 9, "rgba(167,166,149,.28)");
    if (isNear) {
      const a = 0.24 + 0.14 * Math.sin(B().anim / 150);
      g.save();
      traceRoundedPill(g, rx + 5, ry + 3, rw - 10, rh - 6, 6);
      g.fillStyle = `rgba(251,191,36,${a})`;
      g.fill();
      g.strokeStyle = "#fde047";
      g.lineWidth = 1.6;
      g.stroke();
      g.restore();
    }

    const hasGate = TA() && TA().has("village.exit_gate");
    if (hasGate) {
      B().drawShadow(g, rx + 4, ry + 24, 8, 3, 0.26);
      B().drawShadow(g, rx + rw - 4, ry + 24, 8, 3, 0.26);
      drawAtlas(g, "village.exit_gate", rx - 12, ry - 6, TILE, TILE, { anim: B().anim });
      drawAtlas(g, "village.exit_gate", rx + rw - 20, ry - 6, TILE, TILE, { anim: B().anim });
    }

    // Panneau compact lisible « ▼ AVENTURE ▼ »
    const pillW = 78, pillH = 15, py = ry + Math.round((rh - pillH) * 0.5) + Math.round(Math.sin(B().anim / 220));
    g.save();
    traceRoundedPill(g, Math.round(cx - pillW * 0.5), py, pillW, pillH, 6);
    g.fillStyle = isNear ? "rgba(120,53,15,.92)" : "rgba(28,23,20,.82)";
    g.fill();
    g.strokeStyle = isNear ? "#fde047" : "#d3a536";
    g.lineWidth = isNear ? 1.5 : 1.1;
    g.stroke();
    g.fillStyle = "#fef9c3"; g.font = "800 9.5px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("▼ AVENTURE ▼", cx, py + pillH * 0.5 + 0.5);
    g.restore();
  }

  function drawExitGateSignpost(sx, sy) {
    const px = sx * TILE + 6, py = sy * TILE + 6;
    B().drawShadow(B().ctx, px + 10, py + 23, 8, 3, 0.28);
    fr(px + 8, py + 12, 4, 12, "#483f3b"); fr(px + 9, py + 13, 2, 10, "#67381e");
    fr(px, py + 2, 20, 12, "#483f3b"); fr(px + 2, py + 4, 16, 8, "#ae7d1c"); fr(px + 4, py + 7, 12, 2, "#f3edc8");
  }

  function drawBuildingDoorMat(b) {
    const isDouble = Array.isArray(b.doorTiles) && b.doorTiles.length === 2;
    const dy = b.door.y * TILE, isNear = Boolean(B().nearbyBuilding && B().nearbyBuilding.id === b.id);
    const cx = Math.round((b.x + b.w * 0.5) * TILE);
    const matW = isDouble ? 34 : 26, matH = 18;
    const matX = Math.round(cx - matW * 0.5), matY = dy - 1;
    const g = B().ctx;

    // Halo doré discret uniquement à l'approche (zéro cadre bleu permanent sur les routes)
    if (isNear) {
      const haloW = isDouble ? TILE + 14 : TILE - 4, haloX = Math.round(cx - haloW * 0.5);
      const haloA = 0.28 + 0.16 * Math.sin(B().anim / 160);
      g.save();
      traceRoundedPill(g, haloX, dy + 2, haloW, TILE - 6, 6);
      g.fillStyle = `rgba(251,191,36,${haloA})`;
      g.fill();
      g.strokeStyle = "#fde047";
      g.lineWidth = 1.6;
      g.stroke();
      g.restore();
    }

    // Paillasson tissé net au seuil de la porte
    fr(matX + 2, matY + 13, matW - 4, 3, "rgba(28,22,16,.24)");
    if (!drawAtlas(g, "village.doormat", matX, matY, matW, matH, { isNear })) {
      fr(matX + 2, dy + 2, matW - 4, 9, "#483f3b");
      fr(matX + 3, dy + 3, matW - 6, 7, "#ae7d1c");
      fr(matX + 5, dy + 5, matW - 10, 3, "#d3a536");
    }
  }

  function drawBuildingBadge(b, infAlert, hqUp, forgeUp) {
    if (!MR || typeof MR.drawAlertBadge !== "function") return;
    const insetPx = (Number.isFinite(b.solidInsetX) ? Math.max(0, b.solidInsetX) : 0) * TILE;
    const bx = b.x * TILE + b.w * TILE - insetPx - 10, by = b.y * TILE + 6;
    const tSec = B().anim / 1000;
    if (b.id === "infirmary" && infAlert) MR.drawAlertBadge(B().ctx, bx, by, "infirmary", tSec);
    if ((b.id === "hq" && hqUp) || (b.id === "forge" && forgeUp)) MR.drawAlertBadge(B().ctx, bx, by, "upgrade", tSec);
  }

  function drawQuestBoard(hasReady, distToPlayer) {
    const bx = B().questBoard.x * TILE, by = B().questBoard.y * TILE, cx = bx + TILE / 2;
    const isAdj = distToPlayer === 1;

    if (isAdj || hasReady) {
      const a = isAdj ? 0.55 + 0.22 * Math.sin(B().anim / 160) : 0.26 + 0.12 * Math.sin(B().anim / 240);
      B().ctx.save();
      traceRoundedPill(B().ctx, bx + 2, by + 2, TILE - 4, TILE - 4, 6);
      B().ctx.strokeStyle = hasReady ? `rgba(251,191,36,${a})` : `rgba(243,237,200,${a})`;
      B().ctx.lineWidth = isAdj ? 1.8 : 1.3;
      B().ctx.stroke();
      B().ctx.restore();
    }
    B().drawShadow(B().ctx, cx + 1, by + 27, 12, 3.8, 0.30);
    fr(bx + 5, by + 17, 6, 12, "#483f3b"); fr(bx + TILE - 11, by + 17, 6, 12, "#483f3b");
    fr(bx + 6, by + 18, 4, 10, "#67381e"); fr(bx + TILE - 10, by + 18, 4, 10, "#67381e");
    fr(bx + 1, by + 1, TILE - 2, 19, "#483f3b"); fr(bx + 2, by + 2, TILE - 4, 4, "#ae7d1c");
    fr(bx + 3, by + 5, TILE - 6, 14, "#67381e"); fr(bx + 5, by + 7, TILE - 10, 10, "#5a4636");

    [bx + 6, bx + 13, bx + 20].forEach((sx, idx) => {
      fr(sx, by + 8, 6, 8, idx === 0 ? "#f3edc8" : idx === 1 ? "#edd260" : "#e8e3d5");
      fr(sx + 1, by + 11, 4, 1, "#846e81"); fr(sx + 1, by + 13, 3, 1, "#846e81");
      fr(sx + 2, by + 7.5, 2, 2, "#f46329");
    });

    if (hasReady && MR && typeof MR.drawAlertBadge === "function") {
      MR.drawAlertBadge(B().ctx, cx, by - 6, "quest", B().anim / 1000);
    } else if (distToPlayer <= 2 && MR && typeof MR.drawInteractBubble === "function") {
      MR.drawInteractBubble(B().ctx, cx, by - 7, { kind: "chat", active: isAdj, t: B().anim / 1000, stroke: "#fde68a" });
    }
  }

  // PIPELINE 5 COUCHES (Lot 3D-1 — cache atlas nettoyé + transitions organiques)
  function renderGroundLayer(rc) {
    const { x0, x1, y0, y1, waterFrame } = rc;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const t = B().map[y][x], px = x * TILE, py = y * TILE;
      if (t === 4) {
        B().ctx.drawImage(B().tileCache.water[waterFrame], px, py);
      } else if (t === 3) {
        if (isBridgeTile(x, y)) {
          B().ctx.drawImage(B().tileCache.bridge, px, py);
        } else {
          const plz = isPlazaTile(x, y), v = tileHash(x, y) % 2;
          B().ctx.drawImage(plz ? B().tileCache.plaza : B().tileCache.path[v], px, py);
        }
      } else if (t === 1) {
        B().ctx.drawImage(B().tileCache.grassFlower, px, py);
        if (!B().tileCache.atlasUsed) drawWildflowers(x, y, px, py);
      } else {
        const v = tileHash(x, y) % 3;
        B().ctx.drawImage(B().tileCache.grass[v], px, py);
        // Sous-bois continu discret sous la forêt périphérique (évite les arbres isolés sur herbe vive)
        if (t === 2 && (isTreeTile(x - 1, y) || isTreeTile(x + 1, y) || isTreeTile(x, y - 1) || isTreeTile(x, y + 1))) {
          fr(px + 2, py + 4, TILE - 4, TILE - 6, "rgba(38,76,49,.32)");
          if (isTreeTile(x + 1, y)) fr(px + TILE - 4, py + 4, 4, TILE - 6, "rgba(38,76,49,.28)");
          if (isTreeTile(x - 1, y)) fr(px, py + 4, 4, TILE - 6, "rgba(38,76,49,.28)");
          if (isTreeTile(x, y + 1)) fr(px + 2, py + TILE - 4, TILE - 4, 4, "rgba(38,76,49,.28)");
          if (isTreeTile(x, y - 1)) fr(px + 2, py, TILE - 4, 4, "rgba(38,76,49,.28)");
        }
      }
    }
  }

  function renderReliefLayer(rc) {
    const { x0, x1, y0, y1 } = rc;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const t = B().map[y][x], px = x * TILE, py = y * TILE;
      if (t === 4) drawWaterBanks(x, y, px, py);
      else if (t === 3) {
        if (isBridgeTile(x, y)) {
          // Ombre légère du tablier sur l'eau + poteaux d'entrée/fin de pont harmonisés
          fr(px, py + TILE - 2, TILE, 2, "rgba(10,48,64,.36)");
          if (x === bridgeCfg.xStart) {
            fr(px, py + 1, 4, 8, "#483f3b"); fr(px + 1, py + 2, 2, 6, "#d3a536");
            fr(px, py + TILE - 9, 4, 8, "#483f3b"); fr(px + 1, py + TILE - 8, 2, 6, "#d3a536");
          }
          if (x === W - 1) {
            fr(px + TILE - 6, py + 2, 5, TILE - 4, "#483f3b");
            fr(px + TILE - 5, py + 3, 3, TILE - 6, "#67381e");
            fr(px + TILE - 5, py + 3, 3, 3, "#d3a536");
          }
        } else drawPathEdges(x, y, px, py);
      }
    }
    drawWaterLilies();
    (B().flowerbedSpecs || []).forEach(drawFlowerbed);
    B().buildings.forEach(drawBuildingDoorMat);
    drawNorthGateMat();
    drawWestGateMat();
    drawExitGateMat();
  }

  function renderYSortedLayer(rc) {
    const { x0, x1, y0, y1, stCache } = rc;
    const { globalTier, infAlert, hqUp, forgeUp } = stCache;
    const pxInt = Math.round(B().player.x), pyInt = Math.round(B().player.y);
    const qbDist = Math.abs(pxInt - B().questBoard.x) + Math.abs(pyInt - B().questBoard.y);
    const items = [
      ...B().buildings.map(b => ({ y: (b.y + b.h) * TILE - 2, draw: () => drawBuilding(b, globalTier, infAlert, hqUp, forgeUp) })),
      ...B().fenceSpecs.map(f => ({ y: f.sortY, draw: () => drawFenceRail(f.x1, f.y1, f.x2) })),
      { y: B().questBoard.y * TILE + 26, draw: () => drawQuestBoard(stCache.hasReadyQuest, qbDist) },
      { y: B().fountainSpec ? (B().fountainSpec.y * TILE + 56) : (Math.round(14.4 * TILE) + 5), draw: drawFountain },
      ...(B().wellSpec ? [{ y: (B().wellSpec.y + 1) * TILE - 1, draw: drawWell }] : []),
      ...(B().benchSpecs || []).map(bn => ({ y: (bn.y + 1) * TILE - 4, draw: () => drawBench(bn) })),
      ...(B().hedgeSpecs || []).map(hg => ({ y: (hg.y + 1) * TILE - 3, draw: () => drawHedge(hg) })),
      ...B().lanternCoords.map(l => ({ y: l.py + 4, draw: () => drawLantern(l) })),
      ...(B().northGate ? [{ y: 1.05 * TILE, draw: drawNorthCaveBack }, { y: 2.15 * TILE, draw: drawNorthCaveOverhang }] : []),
      ...((B().northGate && B().northGate.steles) || []).map(([sx, sy]) => ({ y: (sy + 1) * TILE - 2, draw: () => drawNorthStele(sx, sy) })),
      ...((B().northGate && B().northGate.braziers) || []).map(([bx, by]) => ({ y: (by + 1) * TILE - 2, draw: () => drawNorthBrazier(bx, by) })),
      ...((B().exitGate && B().exitGate.signposts) || []).map(([sx, sy]) => ({ y: (sy + 1) * TILE + 2, draw: () => drawExitGateSignpost(sx, sy) })),
      ...(B().westGate && B().westGate.signTile ? [{ y: (B().westGate.signTile[1] + 1) * TILE - 2, draw: () => drawWestGateSign(B().westGate.signTile[0], B().westGate.signTile[1]) }] : []),
      ...B().npcs.map(n => ({ y: (n.fy + 0.5) * TILE + 10, draw: () => drawNPC(n, Math.abs(pxInt - n.x) + Math.abs(pyInt - n.y)) })),
      { y: (B().player.y + 0.5) * TILE + 10, draw: drawTrainer }
    ];
    const dtSet = B().decorTreeSet;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (B().map[y][x] !== 2) continue;
      if (isNorthCaveCliffTile(x, y)) continue;
      const tx = x * TILE, ty = y * TILE;
      if (dtSet && dtSet.has(`${x},${y}`)) {
        items.push({ y: (y + 1) * TILE - 2, draw: () => drawDecorTree(x, y) });
      } else {
        items.push({ y: (y + 1) * TILE - 3, draw: () => drawBorderTree(x, y) });
      }
    }
    items.sort((a, b) => a.y - b.y);
    for (let i = 0; i < items.length; i++) items[i].draw();
  }

  function renderOverlayLayer(rc) {
    const { vw, vh, camX, camY } = rc;
    B().ctx.save(); B().ctx.globalCompositeOperation = "lighter";
    if (B().tileCache && B().tileCache.lanternGlow) {
      for (let i = 0; i < B().lanternCoords.length; i++) {
        const l = B().lanternCoords[i];
        const gx = l.side === "left" ? (l.px - 34) : (l.px - 18);
        B().ctx.globalAlpha = 0.36 + 0.08 * Math.sin(B().anim / 180 + l.px);
        B().ctx.drawImage(B().tileCache.lanternGlow, Math.round(gx), Math.round(l.py - 44));
      }
    }
    if (B().fountainSpec && B().tileCache && B().tileCache.fountainGlow) {
      const cx = B().fountainSpec.cx, cy = B().fountainSpec.cy;
      const gs = Math.round(92 + Math.sin(B().anim / 260) * 4);
      B().ctx.globalAlpha = 0.48 + 0.10 * Math.sin(B().anim / 240);
      B().ctx.drawImage(B().tileCache.fountainGlow, Math.round(cx - gs / 2), Math.round(cy - 4 - gs / 2), gs, gs);
    } else if (B().tileCache && B().tileCache.campfireGlow) {
      const cx = Math.round(14.5 * TILE), cy = Math.round(14.4 * TILE), gs = Math.round(94 + Math.sin(B().anim / 150) * 5);
      B().ctx.globalAlpha = 0.72 + 0.12 * Math.sin(B().anim / 150);
      B().ctx.drawImage(B().tileCache.campfireGlow, Math.round(cx - gs / 2), Math.round(cy - 6 - gs / 2), gs, gs);
    }
    if (B().northGate && B().tileCache) {
      if (B().tileCache.campfireGlow) {
        (B().northGate.braziers || []).forEach(([bx, by], idx) => {
          const cx = bx * TILE + 16, cy = by * TILE + 6;
          const gs = Math.round(58 + Math.sin(B().anim / 140 + idx) * 4);
          B().ctx.globalAlpha = 0.56 + 0.10 * Math.sin(B().anim / 140 + idx);
          B().ctx.drawImage(B().tileCache.campfireGlow, Math.round(cx - gs / 2), Math.round(cy - gs / 2), gs, gs);
        });
      }
      if (B().tileCache.steleGlow) {
        (B().northGate.steles || []).forEach(([sx, sy], idx) => {
          const cx = sx * TILE + 16, cy = sy * TILE + 2;
          B().ctx.globalAlpha = 0.42 + 0.16 * Math.sin(B().anim / 320 + idx * 1.4);
          B().ctx.drawImage(B().tileCache.steleGlow, Math.round(cx - 28), Math.round(cy - 28));
        });
      }
    }
    B().ctx.restore();
    B().ctx.save(); B().ctx.translate(camX, camY);
    const af = B().ensureAmbientField();
    if (af) af.draw(B().ctx, B().anim / 1000);
    if (MR && typeof MR.drawVignette === "function") {
      MR.drawVignette(B().ctx, vw, vh, { innerRatio: 0.44, midAlpha: 0.08, edgeAlpha: 0.22 });
    }
    B().ctx.restore();
  }

  function renderHudLayer(rc) {
    const { vw, stCache, camX, camY } = rc;
    B().ctx.save(); B().ctx.translate(-camX, -camY);
    B().buildings.forEach(b => drawBuildingBadge(b, stCache.infAlert, stCache.hqUp, stCache.forgeUp));
    drawNorthGatePill();
    B().ctx.restore();
    const isFs = Boolean(MR && typeof MR.isRpgFullscreenMode === "function" && MR.isRpgFullscreenMode());
    const plateTitle = isFs ? "🏘️ Village Central" : `🏘️ Village Central · QG Nv.${stCache.globalTier}/3`;
    if (MR && typeof MR.drawZoneHeaderPlate === "function") {
      MR.drawZoneHeaderPlate(B().ctx, plateTitle, { viewW: vw, maxWidth: isFs ? 142 : 246, accent: "#f59e0b", noDigits: isFs });
    }
  }

  const villagePipelineLayers = {
    ground: (g, st) => { g.translate(-st.camX, -st.camY); renderGroundLayer(st); },
    relief: (g, st) => { g.translate(-st.camX, -st.camY); renderReliefLayer(st); },
    ySorted: (g, st) => { g.translate(-st.camX, -st.camY); renderYSortedLayer(st); },
    overlay: (g, st) => { g.translate(-st.camX, -st.camY); renderOverlayLayer(st); },
    hud: (_, st) => { renderHudLayer(st); }
  };

  function draw(dt) {
    if (!B().ctx || !B().canvas || !ME) return;
    const ta = TA();
    const atlasNow = Boolean(ta && typeof ta.has === "function" && ta.has("village.grass"));
    if (B().tileCache && Boolean(B().tileCache.atlasUsed) !== atlasNow) {
      B().tileCache = null;
    }
    if (!B().tileCache) initTileCache();
    const vp = (MR && typeof MR.prepareCanvas === "function")
      ? MR.prepareCanvas(B().canvas, { logicalW: VIEW_W, logicalH: VIEW_H })
      : ME.Viewport.setupCanvas(B().canvas, { logicalW: VIEW_W, logicalH: VIEW_H });
    const curW = (vp && vp.logicalW) || VIEW_W;
    const curH = (vp && vp.logicalH) || VIEW_H;
    if (B().camera) { B().camera.viewW = curW; B().camera.viewH = curH; }
    if (vp && vp.ctx) B().ctx = vp.ctx;
    if (!MR || typeof MR.prepareCanvas !== "function") B().ctx.clearRect(0, 0, curW, curH);
    const tx = (B().player.x + 0.5) * TILE, ty = (B().player.y + 0.5) * TILE;
    const focusY = (typeof B().camera.verticalFocusRatio === "number" && B().camera.verticalFocusRatio > 0) ? B().camera.verticalFocusRatio : 0.50;
    if (!B().cameraReady || Math.hypot((tx - curW * 0.5) - B().camera.x, (ty - curH * focusY) - B().camera.y) > TILE * 6) {
      B().camera.snapTo(tx, ty); B().cameraReady = true;
    } else {
      B().camera.follow(tx, ty, dt, false);
    }
    const off = B().camera.getRenderOffset(), vis = B().camera.getVisibleTileBounds(0);
    const pipeFn = (MR && typeof MR.renderPipeline === "function")
      ? MR.renderPipeline
      : (ME.Renderer ? ME.Renderer.renderPipeline : null);
    if (pipeFn) {
      const viNowDraw = B().getVI();
      const fadeAlpha = (viNowDraw && typeof viNowDraw.isTransitioning === "function" && viNowDraw.isTransitioning()) ? 0 : B().getVillageFadeAlpha();
      pipeFn(B().ctx, villagePipelineLayers, {
        fadeAlpha,
        vw: curW, vh: curH, viewW: curW, viewH: curH,
        camX: off.x, camY: off.y, dt, waterFrame: Math.floor(B().anim / 320) % 4,
        x0: vis.minC, x1: vis.maxC, y0: vis.minR, y1: vis.maxR,
        stCache: B().refreshStatusCache(B().anim, false)
      });
    }
  }

  return { initTileCache, draw };
})();
