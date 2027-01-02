/* ============================================================================
   CARREFOUR DES HORIZONS — RENDERER 2D (V8.0-v83u)
   Esplanade octogonale adoucie, Rose des Vents aux rayons gravés, délégation
   des 8 biomes & transitions organiques progressives à VillageHubBiomesRender,
   reliefs séparateurs, Belvédère Sud, particules locales et 4 PNJ.
   ============================================================================ */
window.VillageHubRender = (() => {
  "use strict";

  const ME = (typeof window !== "undefined" && window.MapEngine) ? window.MapEngine : null;
  const MR = (typeof window !== "undefined" && window.MapRenderer)
    ? window.MapRenderer
    : ((ME && typeof ME.getMapRenderer === "function") ? ME.getMapRenderer() : null);

  function H() { return (typeof window !== "undefined" && window._VillageHubInternal) ? window._VillageHubInternal : null; }
  function getTA() { return (typeof window !== "undefined" && window.TileAtlas) ? window.TileAtlas : null; }
  function getBR() { return (typeof window !== "undefined" && window.VillageHubBiomesRender) ? window.VillageHubBiomesRender : null; }

  function drawAtlas(g, key, dx, dy, dw, dh, opts) {
    if (!key) return false;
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

  // Petits papillons & oiseaux de prairie planant près du bocage
  const FLITTERS = [
    { x0: 110, y0: 95, sx: 14, sy: 6, p: 0.3, col: "#fef08a", bird: false },
    { x0: 840, y0: 120, sx: -12, sy: 5, p: 1.8, col: "#f9a8d4", bird: false },
    { x0: 190, y0: 410, sx: 16, sy: -4, p: 2.9, col: "#bae6fd", bird: false },
    { x0: 760, y0: 540, sx: -18, sy: -3, p: 4.1, col: "#f8fafc", bird: true },
    { x0: 480, y0: 260, sx: 20, sy: 4, p: 5.2, col: "#f8fafc", bird: true }
  ];

  const FALLBACK_STYLES = {
    prairie: { roadEdge: "#4ade80", lightIn: "rgba(187,247,208,0.34)", lightMid: "rgba(74,222,128,0.14)", pillBorder: "#4ade80", pillText: "#dcfce7" }
  };
  const FALLBACK_SIGNS = [
    { colors: ["#4ade80", "#84cc16"], dirs: [-1, -1] },
    { colors: ["#34d399", "#f59e0b"], dirs: [1, 1] },
    { colors: ["#fb923c", "#e2c275"], dirs: [-1, 0] },
    { colors: ["#38bdf8", "#facc15"], dirs: [1, 0] }
  ];

  let tileCache = null, tileCacheSig = "", forestCache = null;
  let particles = [], particleSeeded = false;

  function invalidateCache() { tileCache = null; tileCacheSig = ""; forestCache = null; }

  function getReadySig() {
    return [
      "village.grass", "village.plaza",
      "b1.grass_a", "b1.dirt_a",
      "f2.floor_a", "f2.dirt_a",
      "m3.floor_a", "m3.wood_a",
      "d4.sand_0", "d4.ochre_0",
      "v5.ochre_mesa_0", "v5.ash_rose_0",
      "g6.snow_0", "g6.f_frost_0",
      "r7.w_cf_0", "r7.sol_plaza_c",
      "s8.egb_teal_c", "s8.cloud_b_c",
      "d4b.barrel_stack"
    ].map(k => (hasKey(k) ? "1" : "0")).join("");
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

  function drawSeparatorReliefs(g, TILE) {
    [[0,6,12,"72,96,52","60,68,38"],[0,6,17,"54,58,36","88,58,48"],[21,27,12,"44,82,48","194,154,88"],[21,27,17,"194,150,88","156,198,228"]].forEach(([x0,x1,y,cA,cB]) => {
      const cx = (x0 + x1 + 1) * 0.5 * TILE, cy = (y + 0.5) * TILE, rx = (x1 - x0 + 1) * 0.52 * TILE;
      g.save(); g.translate(cx, cy); g.scale(1, 0.22);
      const gr = g.createRadialGradient(0, 0, rx * 0.2, 0, 0, rx);
      gr.addColorStop(0, "rgba(48,44,38,0.42)"); gr.addColorStop(0.65, `rgba(${cA},0.28)`); gr.addColorStop(1, `rgba(${cB},0)`);
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, Math.PI * 2); g.fill(); g.restore();
    });
    [11, 16].forEach((sx, i) => {
      const cx = (sx + 0.5) * TILE, cy = 23.6 * TILE, ry = 1.65 * TILE;
      g.save(); g.translate(cx, cy); g.scale(0.36, 1);
      const gr = g.createRadialGradient(0, 0, 6, 0, 0, ry);
      gr.addColorStop(0, i ? "rgba(38,68,78,0.32)" : "rgba(86,78,60,0.30)"); gr.addColorStop(1, "rgba(42,58,52,0)");
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, ry, 0, Math.PI * 2); g.fill(); g.restore();
    });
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

    const BR = getBR();
    const stylesMap = (BR && BR.STYLES) || FALLBACK_STYLES;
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

    // 3. Grande esplanade octogonale, allée Nord, parvis & Belvédère pavés (bords adoucis, 0 mur face aux biomes)
    for (let y = 0; y < MAP_H; y++) {
      for (let x = 0; x < W; x++) {
        const isStone = isPlazaTile(x, y) || isNorthAvenueTile(x, y) || isNorthYardTile(x, y) || isBelvedereTile(x, y);
        if (!isStone) continue;
        const px = x * TILE, py = y * TILE, h = hash2(x, y);
        if (!drawAtlas(g, "village.plaza", px, py, TILE, TILE)) {
          g.fillStyle = ((x + y) % 2 === 0) ? "#dcd0b0" : "#cfc09d";
          g.fillRect(px, py, TILE, TILE);
        }
        // Légère patine ensoleillée pour casser l'uniformité de la grille de dalles
        if ((x + y) % 2 === 0) { g.fillStyle = "rgba(255,244,210,0.06)"; g.fillRect(px, py, TILE, TILE); }
        else { g.fillStyle = "rgba(92,76,52,0.04)"; g.fillRect(px, py, TILE, TILE); }

        const adjStone = (nx, ny) => isPlazaTile(nx, ny) || isNorthAvenueTile(nx, ny) || isNorthYardTile(nx, ny) || isBelvedereTile(nx, ny) || Boolean(getRoadAtLane(nx, ny));
        const adjEnc = (nx, ny) => Boolean(getRoadAtEnclave(nx, ny));
        [[0,-1,"#c8bfa8","rgba(82,76,68,0.28)",0,0,TILE,2,0,2,TILE,2,4,0,5,2],
         [0,1,"#9e9784","rgba(62,58,52,0.30)",0,TILE-4,TILE,2,0,TILE-2,TILE,2,4,TILE-2,5,2],
         [-1,0,"#bcb39c","rgba(82,76,68,0.28)",0,0,2,TILE,2,0,2,TILE,0,4,2,5],
         [1,0,"#8f8876","rgba(62,58,52,0.30)",TILE-4,0,2,TILE,TILE-2,0,2,TILE,TILE-2,4,2,5]]
        .forEach(([dx,dy,sc,dc,x1,y1,w1,h1,x2,y2,w2,h2,mx,my,mw,mh]) => {
          // Aucune bordure droite face aux routes ou aux enclaves de biomes
          if (adjStone(x + dx, y + dy) || adjEnc(x + dx, y + dy)) return;
          g.fillStyle = sc; g.fillRect(px + x1, py + y1, w1, h1);
          g.fillStyle = dc; g.fillRect(px + x2, py + y2, w2, h2);
          if (h % 2 === 0) {
            g.fillStyle = "rgba(74,128,48,0.52)";
            g.fillRect(px + (dx ? mx : (h % 18) + mx), py + (dy ? my : (h % 18) + my), mw, mh);
          }
        });
        // Bordures douces et fleuries le long de l'allée Nord depuis le Village
        if (x === 12 && y >= 2 && y <= 7) {
          g.fillStyle = "rgba(92,76,52,0.26)"; g.fillRect(px, py, 2, TILE);
          if (y % 2 === 0) { g.fillStyle = "rgba(245,158,11,0.72)"; g.fillRect(px + 1, py + 13, 2, 4); }
        }
        if (x === 15 && y >= 2 && y <= 7) {
          g.fillStyle = "rgba(92,76,52,0.26)"; g.fillRect(px + TILE - 2, py, 2, TILE);
          if (y % 2 === 0) { g.fillStyle = "rgba(245,158,11,0.72)"; g.fillRect(px + TILE - 3, py + 13, 2, 4); }
        }
        // Rambarde de pierre sculptée au bord sud du Belvédère
        if (y === 24 && x >= 12 && x <= 15) {
          g.fillStyle = "#e2e8f0"; g.fillRect(px + 1, py + TILE - 7, TILE - 2, 3);
          g.fillStyle = "#64748b"; g.fillRect(px + 4, py + TILE - 5, 4, 4); g.fillRect(px + TILE - 8, py + TILE - 5, 4, 4);
        }
      }
    }

    // Glacis chaud très doux centré sur l'esplanade (atténue la trame pavée)
    const cg = g.createRadialGradient(14 * TILE, 15 * TILE, 24, 14 * TILE, 15 * TILE, 7.6 * TILE);
    cg.addColorStop(0, "rgba(255,248,220,0.16)");
    cg.addColorStop(0.65, "rgba(235,216,174,0.06)");
    cg.addColorStop(1, "rgba(180,156,112,0)");
    g.fillStyle = cg;
    g.fillRect(7 * TILE, 8 * TILE, 14 * TILE, 14 * TILE);

    // Cadre pavé décoratif adouci sur l'esplanade (x=8..19, y=9..20)
    g.save();
    g.strokeStyle = "rgba(120,82,36,0.16)"; g.lineWidth = 2;
    g.strokeRect(8 * TILE + 2, 9 * TILE + 2, 12 * TILE - 4, 12 * TILE - 4);
    g.strokeStyle = "rgba(250,204,21,0.14)"; g.lineWidth = 1;
    g.strokeRect(8 * TILE + 6, 9 * TILE + 6, 12 * TILE - 12, 12 * TILE - 12);
    g.restore();

    // 4. Transitions progressives multi-couches des 8 biomes (par-dessus la jonction place↔pelouse)
    if (BR && typeof BR.drawBlendedBiomeZone === "function") {
      for (const r of ROADS) BR.drawBlendedBiomeZone(g, r, TILE, hub);
    }

    // 5. Grand médaillon Étoile / Rose des Vents centré (14*T, 15*T) + rayons gravés discrets
    const rcx = 14 * TILE, rcy = 15 * TILE;
    g.save();
    ROADS.forEach(r => {
      const st = stylesMap[r.id] || FALLBACK_STYLES.prairie;
      let sx, sy;
      if (r.dir === "west") { sx = 7 * TILE; sy = (r.triggers[0][1] + 1) * TILE; }
      else if (r.dir === "east") { sx = 21 * TILE; sy = (r.triggers[0][1] + 1) * TILE; }
      else { sx = (r.triggers[0][0] + 1) * TILE; sy = 22 * TILE; }
      const ang = Math.atan2(sy - rcy, sx - rcx);
      const x1 = rcx + Math.cos(ang) * 76, y1 = rcy + Math.sin(ang) * 76;
      const x2 = r.dir === "south" ? sx : sx + (r.dir === "west" ? 26 : -26);
      const y2 = r.dir === "south" ? sy - 26 : sy;
      g.strokeStyle = "rgba(100,74,42,0.20)"; g.lineWidth = 3;
      g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
      g.strokeStyle = st.roadEdge; g.globalAlpha = 0.28; g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
      const mx = (x1 + x2) * 0.5, my = (y1 + y2) * 0.5;
      g.globalAlpha = 0.34; g.fillStyle = st.roadEdge;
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

    // 6. Parterres fleuris non-bloquants (sans les anciennes dalles runiques violettes)
    const beds = [
      [12, 4, "village.flowerbed_w"], [15, 4, "village.flowerbed_b"],
      [12, 9, "village.flowerbed_b"], [15, 9, "village.flowerbed_p"],
      [12, 20, "village.flowerbed_r"], [15, 20, "village.flowerbed_w"],
      [8, 12, "village.flowerbed_p"], [19, 12, "village.flowerbed_b"],
      [8, 17, "village.flowerbed_r"], [19, 17, "village.flowerbed_w"]
    ];
    beds.forEach(([bx, by, key]) => drawAtlas(g, key, bx * TILE + 3, by * TILE + 3, 26, 26));

    tileCache = c; tileCacheSig = sig;
    return tileCache;
  }

  function ensureForestDecor(hub) {
    if (forestCache) return forestCache;
    const { W, H: MAP_H, TILE, isLandTile, getRoadAtEnclave, getRoadAtGate } = hub;
    const list = [];
    for (let y = 0; y < MAP_H; y++) {
      for (let x = 0; x < W; x++) {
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
          if (rid === "pm") list.push({ x, y, kind: isOuter ? "tree" : "relief", rType: "mossRock", key: isOuter ? "f2.tree_grn_a" : (x % 2 === 0 ? "b1.bush_a" : ""), sy: (y + 0.88) * TILE });
          else if (rid === "mv") list.push({ x, y, kind: "relief", rType: "basalt", key: x % 2 === 0 ? "v5.rock_ash_0" : "", sy: (y + 0.88) * TILE });
          else if (rid === "fd") list.push({ x, y, kind: "relief", rType: isOuter ? "sandPalm" : "sandRock", key: isOuter ? "d4.palm_a" : (x % 2 === 0 ? "d4.spire_a" : ""), sy: (y + 0.88) * TILE });
          else list.push({ x, y, kind: "relief", rType: x >= 25 ? "icePine" : "iceRock", key: x >= 25 ? "g6.pine_round_a" : "", sy: (y + 0.88) * TILE });
          continue;
        }
        if (isSouthSep) {
          if (x === 11 && y === 23) list.push({ x, y, kind: "relief", rType: "limestone", key: "r7.sol_mono_2", sy: (y + 0.88) * TILE });
          else if (y === 24) list.push({ x, y, kind: "bush", key: x === 11 ? "village.bush" : "village.bush_blue", sy: (y + 0.85) * TILE });
          else list.push({ x, y, kind: "relief", rType: x === 11 ? "limestone" : "mossRock", key: x === 11 ? "village.bush" : "village.flowerbed_w", sy: (y + 0.88) * TILE });
          continue;
        }
        if (isNorthBenchClear || isChamfer || (y === 22 && (x === 11 || x === 16))) {
          if (!isNorthBenchClear && !(y === 22 && (x === 11 || x === 16)) && mod <= 6) {
            list.push({ x, y, kind: mod <= 4 ? "bush" : "flower", key: mod <= 4 ? (h % 2 === 0 ? "village.bush_pink" : "village.bush") : "village.flowerbed_w", sy: (y + 0.82) * TILE });
          }
          continue;
        }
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

  function drawReliefItem(g, f, TILE) {
    const px = f.x * TILE, py = f.y * TILE, rt = f.rType, h = hash2(f.x * 7, f.y * 11);
    const rock = (ox, oy, rw, rh, c0, c1, c2) => {
      g.fillStyle = "rgba(15,23,20,0.34)"; g.beginPath(); g.ellipse(px + ox, py + oy + rh * 0.55, rw * 1.05, rh * 0.45, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = c0; g.beginPath(); g.ellipse(px + ox, py + oy, rw, rh, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = c1; g.beginPath(); g.ellipse(px + ox - rw * 0.2, py + oy - rh * 0.25, rw * 0.65, rh * 0.5, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = c2; g.fillRect(px + ox - 3, py + oy - rh * 0.65, Math.max(4, rw * 0.6), 2);
    };
    if (rt === "limestone") {
      rock(16, 18, 12, 8, "#8c816d", "#bfb49b", "#e2c275");
      if (f.key) drawAtlas(g, f.key, px + 2, py - 4, 28, 28);
    } else if (rt === "mossRock") {
      rock(16, 17, 13, 9, "#475569", "#64748b", "#4d7c0f");
      if (f.key) drawAtlas(g, f.key, px + (h % 2 ? 2 : 6), py + 2, 22, 22);
    } else if (rt === "basalt") {
      rock(16, 18, 14, 10, "#291f1d", "#4f3b3a", "#8f6b5f");
      if (f.key && drawAtlas(g, f.key, px + 2, py + 4, 28, 28)) return;
      rock(9, 13, 7, 8, "#3a2a27", "#5b413d", "#9a5034");
    } else if (rt === "sandRock" || rt === "sandPalm") {
      rock(16, 18, 13, 9, "#92400e", "#b45309", "#fcd34d");
      if (rt === "sandPalm") {
        if (!drawAtlas(g, "d4.palm_a", px - 6, py - 14, 44, 44)) drawAtlas(g, "village.bush", px + 4, py + 2, 24, 24);
      } else if (f.key && drawAtlas(g, f.key, px + 5, py - 10, 22, 38)) return;
      else rock(23, 15, 6, 6, "#78350f", "#d97706", "#fde68a");
    } else if (rt === "iceRock" || rt === "icePine") {
      rock(16, 18, 14, 9, "#335474", "#6495b8", "#e0f2fe");
      if (rt === "icePine" && f.key) drawAtlas(g, f.key, px - 2, py - 10, 36, 38);
      else { g.fillStyle = "#bae6fd"; g.beginPath(); g.moveTo(px + 10, py + 15); g.lineTo(px + 16, py + 3); g.lineTo(px + 22, py + 15); g.closePath(); g.fill(); }
    }
  }

  function drawCrossroadsSignpost(g, tx, ty, idx, TILE) {
    const px = tx * TILE, py = ty * TILE;
    const BR = getBR();
    const signs = (BR && BR.SIGN_LABELS) || FALLBACK_SIGNS;
    const cfg = signs[idx % signs.length];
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
    const dots = [["#4ade80",7,4],["#10b981",20,4],["#84cc16",7,8],["#f59e0b",21,8],["#f97316",8,11],["#38bdf8",20,11],["#e2c275",12,12],["#facc15",16,12]];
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
      else if (kind === "runes") g.fillStyle = `rgba(234,204,124,${alphaBase.toFixed(2)})`;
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

    const BR = getBR();
    const stylesMap = (BR && BR.STYLES) || FALLBACK_STYLES;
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

    // Couche 1 : Sol terrestre en cache (prairie, place en étoile, 8 transitions organiques & vallée sud)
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

    // Couche 3 : Tri en profondeur Y (bocage, 8 enclaves étagées, bâtiments, panneaux, Belvédère, PNJ & héros)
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

    if (BR) {
      for (const r of ROADS) {
        if (typeof BR.drawBiomeProps === "function") BR.drawBiomeProps(g, r, TILE, tSec, brFrame, stFrame).forEach(it => items.push(it));
        if (typeof BR.drawBiomeGateFrame === "function") BR.drawBiomeGateFrame(g, r, TILE, tSec).forEach(it => items.push(it));
      }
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
    if (BR && typeof BR.drawLocalBiomeEffects === "function") BR.drawLocalBiomeEffects(g, ROADS, TILE, tSec);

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
        const st = stylesMap[r.id] || FALLBACK_STYLES.prairie;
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
      const st = stylesMap[r.id] || FALLBACK_STYLES.prairie;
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

  return {
    draw,
    invalidateCache,
    get STYLES() {
      const BR = getBR();
      return (BR && BR.STYLES) || FALLBACK_STYLES;
    }
  };
})();
