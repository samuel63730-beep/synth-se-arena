/* WORLD RENDERER — 5-LAYER PIPELINE & SPRITE ATLAS (Lot 1C-3 : branché sur window.MapRenderer + window.MapEngine) */
(() => {
  const ME = (typeof window !== "undefined" && window.MapEngine) || null;
  const MR = (typeof window !== "undefined" && window.MapRenderer) || (ME && ME.getMapRenderer ? ME.getMapRenderer() : null);
  const MEC = (ME && ME.CONSTANTS) || (MR && MR.CONSTANTS) || {};
  const UNIFIED_TILE = MEC.TILE_PX || 32, UNIFIED_VIEW_W = MEC.VIEW_W || 448, UNIFIED_VIEW_H = MEC.VIEW_H || 352;
  if (window._WE) {
    try { window._WE.TILE_PX = UNIFIED_TILE; window._WE.LOGICAL_W = UNIFIED_VIEW_W; window._WE.LOGICAL_H = UNIFIED_VIEW_H; } catch (_) {}
  }
  const {
    WORLD_MAP_SIZE, T_FLOOR, T_PATH, T_WALL, T_GRASS, T_HAZARD, T_BRIDGE, T_CAMP, T_ALTAR, T_FOUNTAIN, T_PASSAGE,
    BIOME_PALETTES, computeBossEvoStage
  } = window._WE;
  const TILE_PX = (window._WE && window._WE.TILE_PX) || UNIFIED_TILE;
  const LOGICAL_W = (window._WE && window._WE.LOGICAL_W) || UNIFIED_VIEW_W;
  const LOGICAL_H = (window._WE && window._WE.LOGICAL_H) || UNIFIED_VIEW_H;
  const _dynViewBuf = { w: LOGICAL_W, h: LOGICAL_H };
  const _lightBounds = { viewW: LOGICAL_W, viewH: LOGICAL_H };
  function getDynView(sess) {
    const s = sess || (window._WE && window._WE.session);
    _dynViewBuf.w = (s && s._dynViewW) || LOGICAL_W;
    _dynViewBuf.h = (s && s._dynViewH) || LOGICAL_H;
    return _dynViewBuf;
  }
  const HALF_TILE = TILE_PX * 0.5;
  const {
    HAZARD_BANK_PALETTES, BIOME_BRIDGE_THEMES, tileHash, isPathTile, isHazardOrBridge,
    traceRoundedBox, fillRoundedBox, resolveTerrainBiome,
    drawFloorTileBiome, drawHazardTileAuto, drawOrganicPathTile, isBridgeVertical, drawBridgeTileDetailed
  } = window._WE._terrainHelpers;
  const {
    drawWallCastShadow, drawWallTileBiome, drawWallCanopyBiome,
    drawTallGrassTileBiome, drawTallGrassForegroundBiome
  } = window._WE._wallHelpers;
  const exploreFxParticles = (MR && MR.createParticleSystem)
    ? MR.createParticleSystem(36)
    : ((ME && ME.Renderer && ME.Renderer.createParticleSystem) ? ME.Renderer.createParticleSystem(36) : null);

  function isRpgFullscreenMode() {
    if (MR && MR.isRpgFullscreenMode) return MR.isRpgFullscreenMode();
    const shell = typeof document !== "undefined" ? document.getElementById("app-shell") : null;
    return Boolean(shell && shell.classList.contains("rpg-fullscreen-mode"));
  }
  function sanitizeFullscreenBadgeText(text) {
    if (MR && MR.sanitizeNoDigitText) return MR.sanitizeNoDigitText(text);
    if (typeof text !== "string" || !isRpgFullscreenMode() || !/\d/.test(text)) return text;
    return text.replace(/\s*[×xX]?\s*\d+(?:\s*\/\s*\d+)?/g, "").replace(/\(\s*\)/g, "").replace(/\s{2,}/g, " ").trim() || "●";
  }

  // Point d'entrée SpriteAtlas délégué au moteur graphique unique MapRenderer (Lot 3A-6)
  function drawAtlasSprite(g, key, dx, dy, dw, dh, opts) {
    if (MR && MR.drawAtlasSprite) return MR.drawAtlasSprite(g, key, dx, dy, dw, dh, opts);
    return Boolean(ME && ME.SpriteAtlas && ME.SpriteAtlas.drawTile && ME.SpriteAtlas.drawTile(g, key, dx, dy, dw, dh, opts));
  }

  const ATLAS_BIOME_SET = { prairie: true, foret: true, marais: true, desert: true, volcan: true, glacier: true, abime: true, ruines: true, sanctuaire: true, tower: true };

  function resolveAtlasBiome(biomeId, isTower) {
    if (isTower) return "tower";
    const id = typeof biomeId === "string" ? biomeId : "";
    return ATLAS_BIOME_SET[id] ? id : "prairie";
  }

  function isAtlasKeyReady(key) {
    if (!key) return false;
    const ta = typeof window !== "undefined" ? window.TileAtlas : null;
    if (ta && typeof ta.has === "function") return Boolean(ta.has(key));
    const sa = (ME && ME.SpriteAtlas) || (typeof window !== "undefined" ? window.SpriteAtlas : null);
    return Boolean(sa && typeof sa.isReady === "function" && sa.isReady(key));
  }

  function drawAtlasClipped(g, key, dx, dy, dw, dh, cx, cy, cw, ch, opts) {
    if (!g || !isAtlasKeyReady(key)) return false;
    g.save();
    g.beginPath();
    g.rect(cx, cy, cw, ch);
    g.clip();
    const ok = drawAtlasSprite(g, key, dx, dy, dw, dh, opts);
    g.restore();
    return ok;
  }

  function drawAtlasBridge(g, key, sx, sy, size, isVertical, opts) {
    if (!g || !isAtlasKeyReady(key)) return false;
    if (isVertical) return drawAtlasSprite(g, key, sx, sy, size, size, opts);
    g.save();
    g.translate(sx + size * 0.5, sy + size * 0.5);
    g.rotate(Math.PI * 0.5);
    const ok = drawAtlasSprite(g, key, -size * 0.5, -size * 0.5, size, size, opts);
    g.restore();
    return ok;
  }

  function ensureExploreCamera(session, mapSize) {
    if (!session) return null;
    const size = mapSize || session.mapSize || WORLD_MAP_SIZE;
    const p = session.player;
    const px = p ? ((p.visX !== undefined ? p.visX : p.x) * TILE_PX + HALF_TILE) : size * HALF_TILE;
    const py = p ? ((p.visY !== undefined ? p.visY : p.y) * TILE_PX + HALF_TILE) : size * HALF_TILE;
    if (ME && ME.createCamera) {
      if (!session.camera || typeof session.camera.follow !== "function") {
        const focusRatio = (ME.CONSTANTS && typeof ME.CONSTANTS.CAMERA_VERTICAL_FOCUS_RATIO === "number")
          ? ME.CONSTANTS.CAMERA_VERTICAL_FOCUS_RATIO : 0.60;
        const dv = getDynView(session);
        session.camera = ME.createCamera({ viewW: dv.w, viewH: dv.h, mapTilesW: size, mapTilesH: size, tilePx: TILE_PX, smooth: 22, verticalFocusRatio: focusRatio });
        session.camera.snapTo(px, py);
      } else if (session.camera.mapTilesW !== size || session.camera.mapTilesH !== size || session.camera.tilePx !== TILE_PX) {
        session.camera.setBounds(size, size, TILE_PX);
      }
      return session.camera;
    }
    if (!session.camera) { const dv = getDynView(session); session.camera = { x: Math.max(0, px - dv.w * 0.5), y: Math.max(0, py - dv.h * 0.5) }; }
    return session.camera;
  }

  // Conversion écran -> tuile dpr-safe (Reliquat 8.0-7B via MapEngine.Viewport.screenToTile)
  function screenToTile(clientX, clientY) {
    const { canvas, session } = window._WE || {};
    if (!canvas || !session) return null;
    const mapSize = session.mapSize || WORLD_MAP_SIZE;
    const cam = ensureExploreCamera(session, mapSize);
    const dv = getDynView(session);
    if (ME && ME.Viewport && ME.Viewport.screenToTile) {
      const hit = ME.Viewport.screenToTile(canvas, clientX, clientY, cam, {
        logicalW: dv.w, logicalH: dv.h, tilePx: TILE_PX, mapW: mapSize, mapH: mapSize
      });
      return hit ? { x: hit.col, y: hit.row, col: hit.col, row: hit.row } : null;
    }
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    const cRatio = dv.w / dv.h, bRatio = r.width / r.height;
    const renderW = bRatio > cRatio ? r.height * cRatio : r.width;
    const renderH = bRatio < cRatio ? r.width / cRatio : r.height;
    const lx = clientX - r.left - (r.width - renderW) * 0.5, ly = clientY - r.top - (r.height - renderH) * 0.5;
    if (lx < 0 || ly < 0 || lx > renderW || ly > renderH) return null;
    const col = Math.floor((lx * (dv.w / renderW) + ((cam && cam.x) || 0)) / TILE_PX);
    const row = Math.floor((ly * (dv.h / renderH) + ((cam && cam.y) || 0)) / TILE_PX);
    return (col >= 0 && col < mapSize && row >= 0 && row < mapSize) ? { x: col, y: row, col, row } : null;
  }

  // V7.2-A : CACHE DE SPRITES PIXEL-ART 16x16 PAR BIOME (OFFSCREEN CANVAS)
  const tileSpriteCache = new Map();
  const miniRadarCache = {
    canvas: null,
    gridRef: null,
    size: 0,
    scale: 0,
    sectorKey: ""
  };

  function makeOffscreen16(drawFn) {
    if (MR && MR.makeOffscreen16) return MR.makeOffscreen16(drawFn);
    const c = document.createElement("canvas");
    c.width = 16; c.height = 16;
    const g = c.getContext("2d");
    g.imageSmoothingEnabled = false;
    drawFn(g);
    return c;
  }

  function paintPixelGrid(g, rows, palette) {
    if (MR && MR.paintPixelGrid) { MR.paintPixelGrid(g, rows, palette, 1, 0, 0, false); return; }
    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        if (ch === ".") continue;
        const col = palette[ch];
        if (!col) continue;
        g.fillStyle = col;
        g.fillRect(c, r, 1, 1);
      }
    }
  }

  function getWallSprite(biomeId) {
    const key = `wall_${biomeId}`;
    if (tileSpriteCache.has(key)) return tileSpriteCache.get(key);

    const spr = makeOffscreen16((g) => {
      if (biomeId === "prairie" || biomeId === "foret") {
        const isForet = biomeId === "foret";
        const pal = isForet
          ? {
              O: "#051912",
              D: "#064e3b",
              M: "#047857",
              L: "#10b981",
              H: "#34d399",
              T: "#451a03",
              t: "#78350f"
            }
          : {
              O: "#091c12",
              D: "#15803d",
              M: "#22c55e",
              L: "#4ade80",
              H: "#bbf7d0",
              T: "#713f12",
              t: "#a16207"
            };
        paintPixelGrid(g, [
          ".....OOOOOO.....",
          "...OOHHHHHHOO...",
          "..OHHHLLLLHHHO..",
          ".OOHLLLLLLLLHOO.",
          ".OHLLMMMMMMLLHO.",
          "OOHLMMMMMMMMLLOO",
          "OHLMMMDDDDMMMLHO",
          "OMMMDDDDDDDDMMMO",
          "OMDDDDDDDDDDDDMO",
          ".OODDDDDDDDDDOO.",
          "..OOODDDDDDOOO..",
          "....OOOOOOOO....",
          "......OTtO......",
          "......OTtO......",
          ".....OOTtOO.....",
          "....OOOOOOOO...."
        ], pal);
      } else if (biomeId === "volcan") {
        const pal = {
          O: "#090707",
          R: "#1c1917",
          M: "#44403c",
          H: "#78716c",
          L: "#ea580c",
          F: "#facc15"
        };
        paintPixelGrid(g, [
          "......OOOO......",
          "....OOHHHHOO....",
          "...OHHMMMMHHO...",
          "..OHMMLLLLMMHO..",
          "..OMMLLFFLLMMO..",
          ".OHMMMLFFLMMMHO.",
          ".OMMRRRLFLRRRMO.",
          "OOMRRRRLLLRRRROO",
          "ORRRRLLRRLLRRRRO",
          "ORRRLLRRRRLLRRRO",
          "ORRLFRRRRRRLFRRO",
          "ORRLRRRRRRRRLLRO",
          ".ORRRRRRRRRRRRO.",
          ".OORRRRRRRRRROO.",
          "..OOOOOOOOOOOO..",
          "................"
        ], pal);
      } else if (biomeId === "glacier") {
        const pal = {
          O: "#082f49",
          D: "#0284c7",
          M: "#38bdf8",
          L: "#bae6fd",
          W: "#ffffff"
        };
        paintPixelGrid(g, [
          ".......OO.......",
          "......OWWO......",
          ".....OWLLWO.....",
          "....OWLLLLWO....",
          "...OWLLMMLLWO...",
          "...OWLMMMMDWO...",
          "..OWLLMMMMDDWO..",
          "..OWLMMDDDMMWO..",
          ".OWLLMDWWMDDMWO.",
          ".OWLMMDWWMDDDMO.",
          ".OMMMMDDDDDDDMO.",
          "OOMMMDDDDDDDDMOO",
          "OMMMDDDDDDDDDDMO",
          "OOMDDDDDDDDDDMOO",
          ".OOOOOOOOOOOOOO.",
          "................"
        ], pal);
      } else if (biomeId === "sanctuaire") {
        const pal = {
          O: "#291d0a",
          W: "#f8fafc",
          S: "#cbd5e1",
          D: "#94a3b8",
          G: "#fbbf24",
          g: "#b45309"
        };
        paintPixelGrid(g, [
          "..OOOOOOOOOOOO..",
          ".OOGGGGGGGGGGOO.",
          ".OGWWWWWWWWWWgO.",
          "..OSSSSSSSSSgO..",
          "...OWSWWWSWgO...",
          "...OWSWWWSWgO...",
          "...OWSWWWSWgO...",
          "...OWSWWWSWgO...",
          "...OWSWWWSWgO...",
          "...OWSWWWSWgO...",
          "...OWSWWWSWgO...",
          "...OWSWWWSWgO...",
          "..OSSSSSSSSSgO..",
          ".OOGGGGGGGGGGOO.",
          ".OGSSSSSSSSSSgO.",
          ".OOOOOOOOOOOOOO."
        ], pal);
      } else if (biomeId === "abime") {
        const pal = {
          O: "#090208",
          B: "#1e1b2e",
          P: "#3b0764",
          C: "#e11d48",
          H: "#fb7185"
        };
        paintPixelGrid(g, [
          ".......OO.......",
          "......OHHO......",
          ".....OHCCHO.....",
          ".....OCBBCO.....",
          "....OBBBBBBO....",
          "....OBBCCBBO....",
          "...OBBCHHCBBO...",
          "...OBBBCCBBBO...",
          "..OBBPBBBBPBBO..",
          "..OBPBBBBBBPBO..",
          ".OBBPBBCCBBPBBO.",
          ".OBPBBCHHCBBPBO.",
          ".OBBBBBCCBBBBBO.",
          "OOBBBBBBBBBBBBOO",
          "OOOOOOOOOOOOOOOO",
          "................"
        ], pal);
      } else {
        // ruines & tower : pilier de pierre antique / monolithe astral gravé de runes lumineuses
        const isTowerBiome = biomeId === "tower";
        const pal = isTowerBiome
          ? {
              O: "#09071a",
              S: "#312e81",
              D: "#1e1b4b",
              H: "#6366f1",
              R: "#38bdf8",
              G: "#fde047"
            }
          : {
              O: "#140e24",
              S: "#5b21b6",
              D: "#3b0764",
              H: "#8b5cf6",
              R: "#e879f9",
              G: "#c084fc"
            };
        paintPixelGrid(g, [
          "...OOOOOOOOOO...",
          "..OOHHHHHHHHOO..",
          "..OHSSSSSSSSDO..",
          "...OSSSSSSSSDO..",
          "...OSSRGGGSSDO..",
          "...OSSGRRGSSDO..",
          "...OSSRGGGSSDO..",
          "...OSSSSSSSSDO..",
          "...OSSDSSRSSDO..",
          "...OSSDRRRSSDO..",
          "...OSSDSSRSSDO..",
          "...OSSSSSSSSDO..",
          "..OOHHHHHHHHOO..",
          "..OSSSSSSSSSDO..",
          ".OOOOOOOOOOOOOO.",
          "................"
        ], pal);
      }
    });

    tileSpriteCache.set(key, spr);
    return spr;
  }

  function getGrassSprite(biomeId) {
    const key = `grass_${biomeId}`;
    if (tileSpriteCache.has(key)) return tileSpriteCache.get(key);

    const spr = makeOffscreen16((g) => {
      if (biomeId === "prairie") {
        // Herbes hautes + petites fleurs sauvages
        const pal = {
          D: "#15803d",
          M: "#22c55e",
          L: "#86efac",
          Y: "#fde047",
          W: "#f8fafc",
          P: "#fb7185"
        };
        paintPixelGrid(g, [
          "................",
          "................",
          ".......L........",
          "...L...M...L....",
          "...M..LM..WM....",
          "..LM..MD..PM.L..",
          "..MD.LMD..MD.M..",
          "..MD.MMD.YMD.MD.",
          ".LMD.MMD.MMD.MD.",
          ".MMD.DDD.DDD.DD.",
          ".DDD.DDD.DDD.DD.",
          "................",
          "................",
          "................",
          "................",
          "................"
        ], pal);
      } else if (biomeId === "foret") {
        // Fougères denses + petit champignon lumineux
        const pal = {
          D: "#064e3b",
          M: "#059669",
          L: "#34d399",
          C: "#38bdf8",
          W: "#e0f2fe",
          S: "#cbd5e1"
        };
        paintPixelGrid(g, [
          "................",
          "................",
          "....L.....L.....",
          "...LML...LML....",
          "..LMMML.LMMML...",
          "...DMD...DMD.CC.",
          "..LMMML..DMDWCCW",
          ".LMMMMML.DDD.SS.",
          "..DDDDD..DDD.SS.",
          "................",
          "................",
          "................",
          "................",
          "................",
          "................",
          "................"
        ], pal);
      } else if (biomeId === "volcan") {
        // Rocailles sombres & braises incandescentes
        const pal = {
          O: "#1c1917",
          M: "#57534e",
          H: "#78716c",
          E: "#ea580c",
          F: "#fde047"
        };
        paintPixelGrid(g, [
          "................",
          "................",
          "................",
          "......F.........",
          "....HH.....EE...",
          "...HMMO...EFFO..",
          "..HMMMO...OEEO..",
          "..OOOO.EE..OO...",
          "......EFFO......",
          "......OOOO......",
          "................",
          "................",
          "................",
          "................",
          "................",
          "................"
        ], pal);
      } else if (biomeId === "glacier") {
        // Cristaux de givre translucides
        const pal = {
          D: "#0284c7",
          M: "#38bdf8",
          L: "#bae6fd",
          W: "#ffffff"
        };
        paintPixelGrid(g, [
          "................",
          "................",
          ".......W........",
          "......WLW.......",
          "...W..WMW..W....",
          "..WLW.WMD.WLW...",
          "..WMD.MMD.WMD...",
          "..MDD.DDD.MDD...",
          "................",
          "................",
          "................",
          "................",
          "................",
          "................",
          "................",
          "................"
        ], pal);
      } else if (biomeId === "sanctuaire") {
        // Touffes dorées & éclats sacrés
        const pal = {
          D: "#a16207",
          M: "#eab308",
          L: "#fef08a",
          W: "#ffffff"
        };
        paintPixelGrid(g, [
          "................",
          "................",
          ".......W........",
          "...L...L...L....",
          "...M..LM..LM....",
          "..LM..MD..MD.L..",
          "..MD.LMD..MD.M..",
          "..DD.DDD..DD.D..",
          "................",
          "................",
          "................",
          "................",
          "................",
          "................",
          "................",
          "................"
        ], pal);
      } else if (biomeId === "abime") {
        // Ronces cramoisies & cristaux sombres
        const pal = {
          D: "#4c0519",
          M: "#be123c",
          L: "#fb7185",
          P: "#a855f7"
        };
        paintPixelGrid(g, [
          "................",
          "................",
          "......L.........",
          "..L...M...P.....",
          "..M..LM..PLP....",
          ".LM..MD..PMD.L..",
          ".MD.LMD..DDD.M..",
          ".DD.DDD......D..",
          "................",
          "................",
          "................",
          "................",
          "................",
          "................",
          "................",
          "................"
        ], pal);
      } else {
        // ruines & tower : dalles runiques brisées
        const isTowerBiome = biomeId === "tower";
        const pal = isTowerBiome
          ? { O: "#1e1b4b", S: "#4338ca", R: "#38bdf8", G: "#fde047" }
          : { O: "#2e1065", S: "#6d28d9", R: "#e879f9", G: "#c084fc" };
        paintPixelGrid(g, [
          "................",
          "................",
          "................",
          "..SSSSS..SSSS...",
          "..SRGRS..SGSS...",
          "..SSSSO..SSSO...",
          "...OOO....OO....",
          ".....SSSSS......",
          ".....SRGRS......",
          ".....OOOOO......",
          "................",
          "................",
          "................",
          "................",
          "................",
          "................"
        ], pal);
      }
    });

    tileSpriteCache.set(key, spr);
    return spr;
  }

  function getAltarSprite(lit) {
    const key = lit ? "altar_boss_lit" : "altar_boss_unlit";
    if (tileSpriteCache.has(key)) return tileSpriteCache.get(key);

    const spr = makeOffscreen16((g) => {
      const pal = {
        O: "#090d16",
        S: "#475569",
        L: "#94a3b8",
        D: "#1e293b",
        R: lit ? "#f43f5e" : "#475569",
        G: lit ? "#fde047" : "#64748b",
        B: "#78350f"
      };
      paintPixelGrid(g, [
        "................",
        "................",
        "................",
        "....OOOOOOOO....",
        "...OLLGGGGLLO...",
        "...OLRRRRRRLO...",
        ".OOOLRGGGGRLOOO.",
        ".OBBOLRRRRRLOBO.",
        ".OBBOLGGGGGLOBO.",
        ".OOOSLLLLLLLSOO.",
        "..OSSSSSSSSSSO..",
        ".OSSSSSSSSSSSSO.",
        ".ODDDDDDDDDDDDO.",
        "OOOOOOOOOOOOOOOO",
        "................",
        "................"
      ], pal);
    });

    tileSpriteCache.set(key, spr);
    return spr;
  }

  /* --------------------------------------------------------------------------
     START ADVENTURE EXPLORATION
     -------------------------------------------------------------------------- */
  /* --------------------------------------------------------------------------
     BIOME AMBIENT PARTICLES & ATMOSPHERE (Lot 3C-4 — 8 BIOMES, FULLSCREEN SYNC)
     -------------------------------------------------------------------------- */
  function _mkAtmo(clouds, cloudAlpha, tint, glow, halo, vig) {
    return Object.freeze({ clouds, cloudAlpha, tint, ambientGlow: glow, playerHalo: halo, vignette: Object.freeze(vig) });
  }
  const BIOME_ATMOSPHERE = Object.freeze({
    prairie:    _mkAtmo(true,  0.11, null,                     { xr: 0.14, yr: 0.10, rr: 0.62, inner: "rgba(254, 249, 195, 0.13)", mid: "rgba(253, 224, 71, 0.04)" }, null, { innerRatio: 0.48, midAlpha: 0.06, outerAlpha: 0.24, rgb: "10, 24, 16" }),
    foret:      _mkAtmo(true,  0.15, "rgba(4, 34, 24, 0.05)",  { xr: 0.22, yr: 0.14, rr: 0.56, inner: "rgba(167, 243, 208, 0.10)", mid: "rgba(16, 185, 129, 0.03)" }, { r: 58, inner: "rgba(167, 243, 208, 0.12)", mid: "rgba(16, 185, 129, 0.04)" }, { innerRatio: 0.44, midAlpha: 0.10, outerAlpha: 0.34, rgb: "3, 18, 13" }),
    marais:     _mkAtmo(true,  0.14, "rgba(18, 34, 22, 0.06)", { xr: 0.30, yr: 0.20, rr: 0.58, inner: "rgba(163, 230, 53, 0.09)", mid: "rgba(77, 124, 15, 0.03)" }, { r: 62, inner: "rgba(190, 242, 100, 0.14)", mid: "rgba(101, 163, 13, 0.05)" }, { innerRatio: 0.43, midAlpha: 0.11, outerAlpha: 0.36, rgb: "12, 22, 16" }),
    desert:     _mkAtmo(false, 0,    "rgba(66, 38, 8, 0.05)",  { xr: 0.78, yr: 0.12, rr: 0.65, inner: "rgba(254, 240, 138, 0.16)", mid: "rgba(245, 158, 11, 0.05)" }, { r: 58, inner: "rgba(253, 224, 71, 0.14)", mid: "rgba(217, 119, 6, 0.05)" }, { innerRatio: 0.50, midAlpha: 0.07, outerAlpha: 0.24, rgb: "34, 18, 4" }),
    volcan:     _mkAtmo(false, 0,    "rgba(45, 12, 6, 0.05)",  { xr: 0.50, yr: 0.94, rr: 0.68, inner: "rgba(249, 115, 22, 0.14)",  mid: "rgba(234, 88, 12, 0.05)" },  { r: 64, inner: "rgba(251, 146, 60, 0.20)",  mid: "rgba(234, 88, 12, 0.07)" },  { innerRatio: 0.43, midAlpha: 0.11, outerAlpha: 0.36, rgb: "24, 7, 4" }),
    glacier:    _mkAtmo(false, 0,    "rgba(12, 54, 92, 0.03)", { xr: 0.84, yr: 0.12, rr: 0.60, inner: "rgba(224, 242, 254, 0.14)", mid: "rgba(56, 189, 248, 0.04)" }, null, { innerRatio: 0.48, midAlpha: 0.07, outerAlpha: 0.24, rgb: "6, 24, 46" }),
    ruines:     _mkAtmo(false, 0,    "rgba(24, 10, 48, 0.06)", { xr: 0.50, yr: 0.12, rr: 0.58, inner: "rgba(192, 132, 252, 0.12)", mid: "rgba(126, 34, 206, 0.04)" }, { r: 68, inner: "rgba(192, 132, 252, 0.22)", mid: "rgba(126, 34, 206, 0.08)" }, { innerRatio: 0.42, midAlpha: 0.12, outerAlpha: 0.38, rgb: "14, 7, 30" }),
    sanctuaire: _mkAtmo(false, 0,    "rgba(42, 26, 6, 0.02)",  { xr: 0.50, yr: 0.08, rr: 0.66, inner: "rgba(254, 240, 138, 0.14)", mid: "rgba(250, 204, 21, 0.04)" }, null, { innerRatio: 0.50, midAlpha: 0.06, outerAlpha: 0.22, rgb: "20, 14, 6" }),
    abime:      _mkAtmo(false, 0,    "rgba(26, 3, 18, 0.06)",  { xr: 0.50, yr: 0.88, rr: 0.64, inner: "rgba(225, 29, 72, 0.13)",  mid: "rgba(136, 19, 55, 0.05)" },  { r: 70, inner: "rgba(192, 132, 252, 0.24)", mid: "rgba(225, 29, 72, 0.09)" },  { innerRatio: 0.41, midAlpha: 0.14, outerAlpha: 0.42, rgb: "18, 2, 12" }),
    tower:      _mkAtmo(false, 0,    "rgba(10, 10, 36, 0.05)", { xr: 0.50, yr: 0.10, rr: 0.62, inner: "rgba(129, 140, 248, 0.14)", mid: "rgba(56, 189, 248, 0.04)" }, { r: 68, inner: "rgba(125, 211, 252, 0.23)", mid: "rgba(99, 102, 241, 0.08)" }, { innerRatio: 0.42, midAlpha: 0.12, outerAlpha: 0.38, rgb: "5, 6, 22" })
  });

  function createExploreParticles(biomeId, count = 20) {
    const preset = biomeId || "prairie";
    const dv = getDynView();
    if (MR && MR.createAmbientField) {
      const field = MR.createAmbientField({ preset, count, viewW: dv.w, viewH: dv.h });
      if (field) {
        field._preset = preset;
        field._count = count;
        field._viewW = dv.w;
        field._viewH = dv.h;
      }
      return field;
    }
    return { _preset: preset, _count: count, _viewW: dv.w, _viewH: dv.h, update() {}, draw() {}, getCount() { return 0; } };
  }

  function syncExploreParticlesView(session) {
    if (!session || !session.particles || !(MR && MR.createAmbientField)) return;
    const dv = getDynView(session);
    const pt = session.particles;
    if (Math.abs((pt._viewW || 0) - dv.w) > 4 || Math.abs((pt._viewH || 0) - dv.h) > 4) {
      const preset = pt._preset || (session.mode === "tower" ? "tower" : ((session.zone && session.zone.id) || "prairie"));
      session.particles = createExploreParticles(preset, pt._count || 20);
    }
  }

  function updateExploreParticles(dt) {
    const { session } = window._WE;
    if (!session || !session.particles) return;
    syncExploreParticlesView(session);
    if (typeof session.particles.update === "function") {
      session.particles.update(dt);
    }
  }

  function drawExploreParticles(t) {
    const { session, ctx } = window._WE;
    if (!session || !ctx || !session.particles) return;
    syncExploreParticlesView(session);
    if (typeof session.particles.draw === "function") {
      session.particles.draw(ctx, t);
    }
  }

  /* --------------------------------------------------------------------------
     LOT 3 — ÉCLAIRAGE DYNAMIQUE, ATMOSPHÈRE, TRACES DE PAS & LISIBILITÉ MOBILE
     -------------------------------------------------------------------------- */
  const FOOTPRINT_POOL_MAX = 16;

  function findTileItem(list, c, r) {
    if (!Array.isArray(list)) return null;
    for (let i = 0; i < list.length; i++) {
      const it = list[i];
      if (it && it.x === c && it.y === r) return it;
    }
    return null;
  }

  function createCloudShadows() {
    return [
      { x: 40,  y: 45,  rx: 135, ry: 62, vx: 11, vy: 3.2, rot: -0.22 },
      { x: 260, y: 175, rx: 165, ry: 74, vx: 8.5, vy: 2.4, rot: -0.18 },
      { x: 140, y: 305, rx: 145, ry: 66, vx: 13, vy: 3.8, rot: -0.25 }
    ];
  }

  function updateCloudShadows(dt) {
    const { session } = window._WE;
    if (!session || !session.cloudShadows) return;
    const dv = getDynView(session);
    const maxW = dv.w + 30, maxH = dv.h + 30;
    for (let i = 0; i < session.cloudShadows.length; i++) {
      const cl = session.cloudShadows[i];
      cl.x += cl.vx * dt;
      cl.y += cl.vy * dt;
      if (cl.x - cl.rx > maxW) cl.x = -cl.rx - 25;
      if (cl.y - cl.ry > maxH) cl.y = -cl.ry - 25;
    }
  }

  function ensureFootprintPool(session) {
    if (!session) return null;
    if (!session._footprintPool || session._footprintGridRef !== session.grid) {
      session._footprintPool = (MR && MR.createFootprintPool) ? MR.createFootprintPool(FOOTPRINT_POOL_MAX) : null;
      session._footprintGridRef = session.grid;
    }
    return session._footprintPool;
  }

  function spawnFootprint(tileX, tileY, dir, isGlacier) {
    const { session } = window._WE;
    const pool = ensureFootprintPool(session);
    if (!pool) return;
    const fx = tileX * TILE_PX + HALF_TILE;
    const fy = tileY * TILE_PX + TILE_PX * 0.78;
    pool.spawn(fx, fy, dir || "down", isGlacier ? "rgba(12, 74, 110, 0.45)" : "rgba(62, 39, 35, 0.45)");
  }

  function updateFootprints(dt) {
    const { session } = window._WE;
    if (!session || !session._footprintPool) return;
    if (session._footprintGridRef !== session.grid) {
      session._footprintPool.clear();
      session._footprintGridRef = session.grid;
      return;
    }
    session._footprintPool.update(dt);
  }

  function drawFootprints(camX, camY) {
    const { session, ctx } = window._WE;
    if (!session || !ctx || !session._footprintPool) return;
    if (session._footprintGridRef !== session.grid) return;
    session._footprintPool.draw(ctx, camX, camY);
  }

  function drawRadialLight(cx, cy, radius, innerColor, midColor) {
    const { ctx } = window._WE;
    if (!ctx) return;
    const dv = getDynView();
    if (MR && MR.drawRadialLight) {
      _lightBounds.viewW = dv.w;
      _lightBounds.viewH = dv.h;
      MR.drawRadialLight(ctx, cx, cy, radius, innerColor, midColor, "rgba(0, 0, 0, 0)", _lightBounds);
      return;
    }
    if (cx + radius < 0 || cy + radius < 0 || cx - radius > dv.w || cy - radius > dv.h) return;
    const grad = ctx.createRadialGradient(cx, cy, 1, cx, cy, radius);
    grad.addColorStop(0, innerColor); grad.addColorStop(0.45, midColor); grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2); ctx.fill();
  }

  function drawDynamicLighting(t, camX, camY, startCol, endCol, startRow, endRow, isTower, biomeId) {
    const { session, ctx } = window._WE;
    if (!session || !ctx || !Array.isArray(session.grid)) return;
    const bid = resolveTerrainBiome(biomeId, isTower, null);
    const atmo = BIOME_ATMOSPHERE[bid] || BIOME_ATMOSPHERE.prairie;
    const dv = getDynView(session);
    const canExtract = typeof window._WE.isExtractionAllowed === "function" ? Boolean(window._WE.isExtractionAllowed()) : true;
    const bossAlive = Boolean(session.bossEntity && !session.bossEntity.defeated);
    const mbAlive = Boolean(!isTower && session.minibossEntity && !session.minibossEntity.defeated && session.minibossEntity.alive !== false);

    const hasCustomBiome = Boolean(!isTower && session.themeHint && window._WE && window._WE.BIOME_RENDERERS && window._WE.BIOME_RENDERERS[session.themeHint]);

    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    // 0. Lueur atmosphérique directionnelle propre au biome (préserve la lisibilité centrale mobile)
    if (atmo.ambientGlow && session.themeHint !== "prairie_cave" && session.themeHint !== "prairie_manor" && session.themeHint !== "foret_terrier" && session.themeHint !== "foret_cabane") {
      const ag = atmo.ambientGlow;
      const gR = Math.max(dv.w, dv.h) * ag.rr * (1 + 0.03 * Math.sin(t * 1.4));
      drawRadialLight(dv.w * ag.xr, dv.h * ag.yr, gR, ag.inner, ag.mid);
    }

    // 1. Sources lumineuses sur tuiles visibles (Camp/Portail, Autel/Escalier, Fontaines, Passages)
    for (let r = startRow; r <= endRow; r++) {
      const rowArr = session.grid[r];
      if (!rowArr) continue;
      for (let c = startCol; c <= endCol; c++) {
        const tile = rowArr[c];
        if (tile !== T_CAMP && tile !== T_ALTAR && tile !== T_FOUNTAIN && tile !== T_PASSAGE) continue;
        const cx = c * TILE_PX - camX + TILE_PX * 0.5;
        const cy = r * TILE_PX - camY + TILE_PX * 0.5;

        if (tile === T_CAMP) {
          const pulse = 1 + 0.08 * Math.sin(t * 5.2 + c);
          if (isTower) {
            if (canExtract) drawRadialLight(cx, cy, 58 * pulse, "rgba(56, 189, 248, 0.36)", "rgba(99, 102, 241, 0.14)");
            else drawRadialLight(cx, cy, 42 * pulse, "rgba(148, 163, 184, 0.18)", "rgba(99, 102, 241, 0.07)");
          } else {
            const rad = canExtract ? 64 * pulse : 50 * pulse;
            drawRadialLight(cx, cy, rad, canExtract ? "rgba(251, 146, 60, 0.38)" : "rgba(251, 146, 60, 0.26)", "rgba(245, 158, 11, 0.14)");
          }
        } else if (tile === T_ALTAR) {
          if (isTower) {
            const pulse = 1 + 0.06 * Math.sin(t * 4.4);
            if (bossAlive) {
              drawRadialLight(cx, cy, 54 * pulse, "rgba(168, 85, 247, 0.32)", "rgba(126, 34, 206, 0.12)");
            } else {
              drawRadialLight(cx, cy, 62 * pulse, "rgba(250, 204, 21, 0.38)", "rgba(245, 158, 11, 0.15)");
            }
          } else if (bossAlive) {
            const flickerL = 1 + 0.09 * Math.sin(t * 8.5 + r);
            const flickerR = 1 + 0.09 * Math.cos(t * 9.0 + c);
            drawRadialLight(cx - 12, cy - 6, 30 * flickerL, "rgba(251, 146, 60, 0.36)", "rgba(234, 88, 12, 0.13)");
            drawRadialLight(cx + 12, cy - 6, 30 * flickerR, "rgba(251, 146, 60, 0.36)", "rgba(234, 88, 12, 0.13)");
          }
        } else if (tile === T_FOUNTAIN) {
          const fObj = findTileItem(session.fountains, c, r);
          if (!fObj || !fObj.used) {
            const pulse = 1 + 0.08 * Math.sin(t * 4.8 + c + r);
            drawRadialLight(cx, cy, 52 * pulse, "rgba(56, 189, 248, 0.35)", "rgba(14, 165, 233, 0.13)");
          }
        } else if (tile === T_PASSAGE) {
          if (hasCustomBiome) continue;
          const psg = findTileItem(session.passages, c, r);
          const isCenter = !psg || !psg.id || psg.id.endsWith("_1") || !/_\d+$/.test(psg.id);
          if (!isCenter) continue;
          const isPrev = Boolean(psg && psg.direction === "prev");
          const pulse = 1 + 0.08 * Math.sin(t * 5.0 + c - r);
          if (isPrev) {
            drawRadialLight(cx, cy, 34 * pulse, "rgba(56, 189, 248, 0.16)", "rgba(14, 165, 233, 0.06)");
          } else {
            drawRadialLight(cx, cy, 34 * pulse, "rgba(52, 211, 153, 0.16)", "rgba(16, 185, 129, 0.06)");
          }
        }
      }
    }

    // 2. Points d'intérêt non utilisés (Source: émeraude, Stèle: magenta, Autel: doré)
    if (!isTower && Array.isArray(session.pois)) {
      for (let i = 0; i < session.pois.length; i++) {
        const poi = session.pois[i];
        if (!poi || poi.used) continue;
        if (poi.x < startCol - 1 || poi.x > endCol + 1 || poi.y < startRow - 1 || poi.y > endRow + 1) continue;
        const cx = poi.x * TILE_PX - camX + TILE_PX * 0.5;
        const cy = poi.y * TILE_PX - camY + TILE_PX * 0.45;
        const pulse = 1 + 0.09 * Math.sin(t * 4.2 + poi.x * 1.7);
        if (poi.type === "spring") {
          drawRadialLight(cx, cy, 46 * pulse, "rgba(52, 211, 153, 0.32)", "rgba(16, 185, 129, 0.12)");
        } else if (poi.type === "stele") {
          if (poi.steleTier === "rare") {
            drawRadialLight(cx, cy, 54 * pulse, "rgba(251, 146, 60, 0.42)", "rgba(234, 88, 12, 0.16)");
          } else {
            drawRadialLight(cx, cy, 46 * pulse, "rgba(232, 121, 249, 0.32)", "rgba(192, 38, 211, 0.12)");
          }
        } else {
          drawRadialLight(cx, cy, 46 * pulse, "rgba(251, 191, 36, 0.34)", "rgba(245, 158, 11, 0.13)");
        }
      }
    }

    // 3. Halo discret sur coffres non ouverts (doré / astral / enchaîné mini-boss)
    if (Array.isArray(session.chests)) {
      for (let i = 0; i < session.chests.length; i++) {
        const ch = session.chests[i];
        if (!ch || ch.opened) continue;
        if (ch.x < startCol - 1 || ch.x > endCol + 1 || ch.y < startRow - 1 || ch.y > endRow + 1) continue;
        const cx = ch.x * TILE_PX - camX + TILE_PX * 0.5;
        const cy = ch.y * TILE_PX - camY + TILE_PX * 0.55;
        const pulse = 1 + 0.08 * Math.sin(t * 3.8 + ch.x * 1.3 + ch.y);
        if (mbAlive && ch.guardedByMiniboss) {
          drawRadialLight(cx, cy, 34 * pulse, "rgba(251, 146, 60, 0.26)", "rgba(244, 63, 94, 0.10)");
        } else if (isTower) {
          drawRadialLight(cx, cy, 34 * pulse, "rgba(129, 140, 248, 0.26)", "rgba(56, 189, 248, 0.10)");
        } else {
          drawRadialLight(cx, cy, 32 * pulse, "rgba(253, 224, 71, 0.22)", "rgba(245, 158, 11, 0.08)");
        }
      }
    }

    // 4. Halo de lisibilité autour du dresseur dans les biomes sombres / denses (foret, volcan, ruines, abime, tower)
    if (atmo.playerHalo && session.player) {
      const pVisX = session.player.visX !== undefined ? session.player.visX : session.player.x;
      const pVisY = session.player.visY !== undefined ? session.player.visY : session.player.y;
      const px = pVisX * TILE_PX - camX + TILE_PX * 0.5;
      const py = pVisY * TILE_PX - camY + TILE_PX * 0.5;
      const pulse = 1 + 0.04 * Math.sin(t * 3.5);
      drawRadialLight(px, py, atmo.playerHalo.r * pulse, atmo.playerHalo.inner, atmo.playerHalo.mid);
    }

    ctx.restore();
  }

  function drawCloudShadowsAndVignette(biomeId, isTower) {
    const { session, ctx } = window._WE;
    if (!session || !ctx) return;
    const bid = resolveTerrainBiome(biomeId, isTower, null);
    const atmo = BIOME_ATMOSPHERE[bid] || BIOME_ATMOSPHERE.prairie;
    const dv = getDynView(session);
    if (!isTower && atmo.clouds && session.themeHint !== "prairie_cave" && session.themeHint !== "prairie_manor" && session.themeHint !== "foret_terrier" && session.themeHint !== "foret_cabane" && session.cloudShadows && MR && MR.drawCloudShadows) {
      MR.drawCloudShadows(ctx, session.cloudShadows, atmo.cloudAlpha);
    }
    if (atmo.tint) {
      ctx.fillStyle = atmo.tint;
      ctx.fillRect(0, 0, dv.w, dv.h);
    }
    if (MR && MR.drawVignette) {
      MR.drawVignette(ctx, dv.w, dv.h, atmo.vignette);
    }
  }

  function drawGroundShadow(px, py, rx = 9.5, ry = 4, offsetY = 27, alpha = 0.38) {
    const { ctx } = window._WE;
    if (!ctx) return;
    if (MR && MR.drawGroundShadow) {
      MR.drawGroundShadow(ctx, px, py, { rx, ry, offsetY, alpha, tilePx: TILE_PX });
      return;
    }
    if (ME && ME.Renderer && ME.Renderer.drawShadow) { ME.Renderer.drawShadow(ctx, px + HALF_TILE, py + offsetY, rx, ry, alpha); return; }
    ctx.fillStyle = `rgba(12, 18, 28, ${alpha})`;
    ctx.beginPath(); ctx.ellipse(px + HALF_TILE, py + offsetY, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
  }

  function drawTrainer(px, pyBase, dir = "down", moving = false, walkPhase = 0) {
    const { ctx } = window._WE;
    if (!ctx) return;
    const d = dir || "down";
    const isMoving = Boolean(moving);
    const phase = Number.isFinite(walkPhase) ? walkPhase : 0;
    const ta = typeof window !== "undefined" ? window.TileAtlas : null;
    if (ta && typeof ta.getCharKey === "function") {
      const stepIdx = isMoving ? (((Math.floor(phase / (Math.PI * 0.5)) % 4) + 4) % 4) : 1;
      const frame = isMoving ? [0, 1, 2, 1][stepIdx] : 1;
      const charKey = ta.getCharKey("hero", d, frame);
      if (charKey && isAtlasKeyReady(charKey)) {
        const bob = isMoving ? Math.round(Math.abs(Math.sin(phase)) * 2) : 0;
        const sprSize = Math.round(TILE_PX * 1.125); // 36px sur tuile 32px
        const dx = Math.round(px + (TILE_PX - sprSize) * 0.5);
        const dy = Math.round(pyBase + 28 - sprSize - bob);
        drawGroundShadow(px, pyBase, 9.5, 4, 27, 0.38);
        if (drawAtlasSprite(ctx, charKey, dx, dy, sprSize, sprSize)) return;
      }
    }
    if (MR && MR.drawTrainer) {
      MR.drawTrainer(ctx, px, pyBase, {
        dir: d,
        moving: isMoving,
        walkPhase: phase,
        tilePx: TILE_PX
      });
    }
  }

  let _lastExploreSpritePreloadSig = "";
  let _exploreSpritePreloadTimer = null;

  function scheduleExploreBiomePreload(session, biomeId, isTower, leader) {
    const ms = window.MonsterSprites;
    if (!session || !ms || typeof ms.preloadBiome !== "function") return;
    const zoneObj = !isTower ? (session.zone || biomeId) : null;
    const zoneKey = isTower
      ? `tower:${session.floor || 1}`
      : `${(session.zone && session.zone.id) || biomeId || "prairie"}:${session.sectorIndex || 0}`;
    const party = (typeof state !== "undefined" && state && Array.isArray(state.party)) ? state.party : null;
    let sig = zoneKey + "|";
    if (leader) sig += `${leader.speciesId || ""}:${leader.evoStage || 0}:${leader.shiny ? 1 : 0}`;
    sig += "|";
    if (party) {
      for (let i = 0; i < party.length; i++) {
        const m = party[i];
        if (i > 0) sig += ",";
        if (m) sig += `${m.speciesId || ""}:${m.evoStage || 0}:${m.shiny ? 1 : 0}`;
      }
    }
    sig += "|";
    if (Array.isArray(session.monsters)) {
      for (let i = 0; i < session.monsters.length; i++) {
        const mb = session.monsters[i];
        if (mb && !mb.defeated && mb.leadSpecies) {
          const evo = (Array.isArray(mb.group) && mb.group[0] && mb.group[0].evoStage) || 0;
          sig += `${mb.leadSpecies}:${evo}:${mb.hasShiny ? 1 : 0},`;
        }
      }
    }
    if (session.minibossEntity && !session.minibossEntity.defeated && session.minibossEntity.leadSpecies) {
      sig += `mb:${session.minibossEntity.leadSpecies}:${session.minibossEntity.leadEvoStage || 0}:${session.minibossEntity.hasShiny ? 1 : 0},`;
    }
    if (session.bossEntity && !session.bossEntity.defeated && session.bossEntity.leadSpecies) {
      const b0 = Array.isArray(session.bossEntity.group) && session.bossEntity.group[0];
      sig += `boss:${session.bossEntity.leadSpecies}:${(b0 && b0.evoStage) || 0}:${(b0 && b0.shiny) ? 1 : 0}`;
    }
    if (sig === _lastExploreSpritePreloadSig) return;
    _lastExploreSpritePreloadSig = sig;

    if (_exploreSpritePreloadTimer) clearTimeout(_exploreSpritePreloadTimer);
    _exploreSpritePreloadTimer = setTimeout(() => {
      _exploreSpritePreloadTimer = null;
      const api = window.MonsterSprites;
      if (!api || typeof api.preloadBiome !== "function") return;
      api.preloadBiome(zoneObj, {
        team: party || [],
        companion: leader || null,
        anim: "idle"
      });
      if (typeof api.preloadList === "function") {
        const extra = [];
        if (Array.isArray(session.monsters)) {
          for (let i = 0; i < session.monsters.length; i++) {
            const mb = session.monsters[i];
            if (!mb || mb.defeated || !mb.leadSpecies) continue;
            const evo = (Array.isArray(mb.group) && mb.group[0] && mb.group[0].evoStage) || 0;
            extra.push({ speciesId: mb.leadSpecies, evoStage: evo, isShiny: Boolean(mb.hasShiny), anim: "idle" });
          }
        }
        if (session.minibossEntity && !session.minibossEntity.defeated && session.minibossEntity.leadSpecies) {
          extra.push({
            speciesId: session.minibossEntity.leadSpecies,
            evoStage: session.minibossEntity.leadEvoStage || 0,
            isShiny: Boolean(session.minibossEntity.hasShiny),
            anim: "idle"
          });
        }
        if (session.bossEntity && !session.bossEntity.defeated && session.bossEntity.leadSpecies) {
          const b0 = Array.isArray(session.bossEntity.group) && session.bossEntity.group[0];
          extra.push({
            speciesId: session.bossEntity.leadSpecies,
            evoStage: (b0 && b0.evoStage) || 0,
            isShiny: Boolean(b0 && b0.shiny),
            anim: "idle"
          });
        }
        if (extra.length > 0) api.preloadList(extra, { anim: "idle" });
      }
    }, 0);
  }

  const EXPLORE_ELEM_META = Object.freeze({
    fire: { icon: "🔥", border: "#fb923c", text: "#fed7aa" },
    water: { icon: "💧", border: "#38bdf8", text: "#bae6fd" },
    earth: { icon: "🌿", border: "#4ade80", text: "#bbf7d0" },
    nature: { icon: "🌿", border: "#4ade80", text: "#bbf7d0" },
    plant: { icon: "🌿", border: "#4ade80", text: "#bbf7d0" },
    wind: { icon: "🌪️", border: "#22d3ee", text: "#a5f3fc" },
    air: { icon: "🌪️", border: "#22d3ee", text: "#a5f3fc" },
    thunder: { icon: "⚡", border: "#facc15", text: "#fef08a" },
    electric: { icon: "⚡", border: "#facc15", text: "#fef08a" },
    ice: { icon: "❄️", border: "#7dd3fc", text: "#e0f2fe" },
    light: { icon: "✨", border: "#fde047", text: "#fef9c3" },
    holy: { icon: "✨", border: "#fde047", text: "#fef9c3" },
    dark: { icon: "🌑", border: "#c084fc", text: "#f3e8ff" },
    shadow: { icon: "🌑", border: "#c084fc", text: "#f3e8ff" },
    metal: { icon: "⚙️", border: "#cbd5e1", text: "#f1f5f9" },
    neutral: { icon: "💠", border: "#94a3b8", text: "#e2e8f0" }
  });

  function getExploreMonsterBadgeMeta(speciesId) {
    const db = (typeof MONSTER_DB !== "undefined" && MONSTER_DB) ? MONSTER_DB : (window.MONSTER_DB || null);
    const sp = (db && speciesId && db[speciesId]) ? db[speciesId] : null;
    const rawRank = sp && sp.rank ? String(sp.rank).toUpperCase().replace(/[0-9]/g, "") : "F";
    const rank = rawRank || "F";
    const rawElem = sp ? String(sp.element || sp.elem || sp.type || "neutral").toLowerCase() : "neutral";
    const em = EXPLORE_ELEM_META[rawElem] || EXPLORE_ELEM_META.neutral;
    return { rank, icon: em.icon, border: em.border, text: em.text };
  }

  function drawExploreMonsterBadge(ctx, speciesId, cx, topY, opts = {}) {
    if (!ctx || !speciesId) return;
    const meta = getExploreMonsterBadgeMeta(speciesId);
    const shinyTag = opts.isShiny ? "✨" : "";
    const label = sanitizeFullscreenBadgeText(`${meta.icon}${meta.rank}${shinyTag}`);
    if (!label) return;
    ctx.save();
    ctx.font = "bold 8px monospace";
    const textW = Math.ceil(ctx.measureText(label).width);
    const alertExtra = opts.alert ? 9 : 0;
    const w = textW + 7 + alertExtra;
    const h = 12;
    const bx = Math.round(cx - w * 0.5);
    const by = Math.round(topY - h * 0.5);
    const borderCol = opts.alert ? "#fb7185" : (opts.isShiny ? "#fde047" : (opts.borderColor || meta.border));
    traceRoundedBox(ctx, bx, by, w, h, 3, 3, 3, 3);
    ctx.fillStyle = "rgba(10, 15, 28, 0.88)";
    ctx.fill();
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = opts.isShiny ? "#fef08a" : meta.text;
    ctx.fillText(label, bx + (textW + 7) * 0.5, by + h * 0.5 + 0.5);
    if (opts.alert) {
      ctx.fillStyle = "#fda4af";
      ctx.fillText("!", bx + textW + 10.5, by + h * 0.5 + 0.5);
    }
    ctx.restore();
  }

  function drawMonsterTileSprite(speciesId, px, py, isShiny = false, evoStage = 0, scale = 1.04, timeSec = 0, flipX = false, extraOpts = null) {
    const { ctx } = window._WE;
    if (!ctx) return;
    if (MR && MR.drawMonsterSprite) {
      const o = extraOpts || {};
      MR.drawMonsterSprite(ctx, speciesId, px, py, {
        isShiny,
        evoStage,
        scale,
        tilePx: TILE_PX,
        anim: "idle",
        time: timeSec,
        flipX: Boolean(flipX),
        shadow: o.shadow !== false,
        shadowOffsetY: o.shadowOffsetY != null ? o.shadowOffsetY : 28,
        shadowAlpha: o.shadowAlpha != null ? o.shadowAlpha : 0.44
      });
    }
  }

  window._WE._renderHelpers = {
    exploreFxParticles, isRpgFullscreenMode, sanitizeFullscreenBadgeText, drawAtlasSprite, resolveAtlasBiome, isAtlasKeyReady, drawAtlasClipped, drawAtlasBridge, isBridgeVertical, isPathTile, isHazardOrBridge, ensureExploreCamera, miniRadarCache, getWallSprite, getGrassSprite, getAltarSprite, updateExploreParticles, drawExploreParticles, updateCloudShadows, updateFootprints, drawFootprints, drawDynamicLighting, drawCloudShadowsAndVignette, drawGroundShadow, drawTrainer, scheduleExploreBiomePreload, drawExploreMonsterBadge, drawMonsterTileSprite, HAZARD_BANK_PALETTES, drawFloorTileBiome, drawHazardTileAuto, drawOrganicPathTile, drawBridgeTileDetailed, drawWallCastShadow, drawWallTileBiome, drawWallCanopyBiome, drawTallGrassTileBiome, drawTallGrassForegroundBiome, createExploreParticles, createCloudShadows, spawnFootprint, screenToTile
  };
  Object.assign(window._WE, {
    createExploreParticles, createCloudShadows, spawnFootprint,
    ensureExploreCamera, screenToTile
  });
})();
