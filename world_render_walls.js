/* WORLD RENDER WALLS — MURS, ARBRES, FALAISES, CANOPÉES & HERBES HAUTES (extrait de world_render_sprites.js en Lot 3D-3) */
(() => {
  const ME = (typeof window !== "undefined" && window.MapEngine) || null;
  const MR = (typeof window !== "undefined" && window.MapRenderer) || (ME && ME.getMapRenderer ? ME.getMapRenderer() : null);
  const MEC = (ME && ME.CONSTANTS) || (MR && MR.CONSTANTS) || {};
  const TILE_PX = (window._WE && window._WE.TILE_PX) || MEC.TILE_PX || 32;
  const HALF_TILE = TILE_PX * 0.5;
  const { tileHash, fillRoundedBox, resolveTerrainBiome } = window._WE._terrainHelpers;

  function drawAtlasSprite(g, key, dx, dy, dw, dh, opts) {
    if (MR && MR.drawAtlasSprite) return MR.drawAtlasSprite(g, key, dx, dy, dw, dh, opts);
    return Boolean(ME && ME.SpriteAtlas && ME.SpriteAtlas.drawTile && ME.SpriteAtlas.drawTile(g, key, dx, dy, dw, dh, opts));
  }

  function isAtlasKeyReady(key) {
    if (!key) return false;
    const ta = typeof window !== "undefined" ? window.TileAtlas : null;
    if (ta && typeof ta.has === "function") return Boolean(ta.has(key));
    const sa = (ME && ME.SpriteAtlas) || (typeof window !== "undefined" ? window.SpriteAtlas : null);
    return Boolean(sa && typeof sa.isReady === "function" && sa.isReady(key));
  }

  function drawWallGroundShadow(c2d, px, py, rx = 9.5, ry = 4, offsetY = 27, alpha = 0.38) {
    if (!c2d) return;
    if (MR && MR.drawGroundShadow) {
      MR.drawGroundShadow(c2d, px, py, { rx, ry, offsetY, alpha, tilePx: TILE_PX });
      return;
    }
    if (ME && ME.Renderer && ME.Renderer.drawShadow) { ME.Renderer.drawShadow(c2d, px + HALF_TILE, py + offsetY, rx, ry, alpha); return; }
    c2d.fillStyle = `rgba(0, 0, 0, ${alpha})`;
    c2d.beginPath(); c2d.ellipse(px + HALF_TILE, py + offsetY, rx, ry, 0, 0, Math.PI * 2); c2d.fill();
  }

  // LOT 3C-3 : MURS, ARBRES, FALAISES, CANOPÉES & HERBES HAUTES POUR LES 8 BIOMES (ZERO ALLOC)
  const WALL_BIOME_PALETTES = {
    prairie: {
      kind: "foliage",
      outline: "#483f3b", deep: "#264c31", mid: "#376d50", light: "#67914d", hi: "#dce385",
      trunk: "#67381e", trunkHi: "#ae7d1c", trunkDk: "#483f3b",
      shadow: "rgba(38, 76, 49, 0.28)", shadowSoft: "rgba(38, 76, 49, 0.14)",
      accent: "#facc15", accentAlt: "#fb7185"
    },
    foret: {
      kind: "conifer",
      outline: "#0d1f19", deep: "#143a2b", mid: "#1e593f", light: "#307d52", hi: "#5ca86b",
      trunk: "#593a24", trunkHi: "#7a5336", trunkDk: "#3a2417",
      shadow: "rgba(13, 31, 25, 0.38)", shadowSoft: "rgba(13, 31, 25, 0.18)",
      accent: "#5ca86b", accentAlt: "#78c47d"
    },
    volcan: {
      kind: "cliff",
      outline: "#140d0c", top: "#4a413e", topAlt: "#685e59", rim: "#8c8179",
      face: "#2e2524", faceDk: "#1e1314", crack: "#140d0c",
      glow: "#f97316", glowHi: "#fdba3e",
      shadow: "rgba(20, 13, 12, 0.42)", shadowSoft: "rgba(20, 13, 12, 0.20)"
    },
    glacier: {
      kind: "icecliff",
      outline: "#0c2740", top: "#cfe7f7", topAlt: "#eefaff", rim: "#ffffff",
      face: "#2d77ab", faceDk: "#194c75", crack: "#0c3f66",
      glow: "#64bce6", glowHi: "#eefaff",
      shadow: "rgba(12, 52, 92, 0.28)", shadowSoft: "rgba(12, 52, 92, 0.13)"
    },
    ruines: {
      kind: "masonry",
      outline: "#140b24", top: "#5e468a", topAlt: "#8a70bd", rim: "#b59ce6",
      face: "#3b285e", faceDk: "#241c38", mortar: "#140b24",
      rune: "#e879f9", moss: "#4d7c0f",
      shadow: "rgba(16, 9, 36, 0.38)", shadowSoft: "rgba(16, 9, 36, 0.18)"
    },
    sanctuaire: {
      kind: "temple",
      outline: "#3d2207", top: "#e8b931", topAlt: "#f5ce5c", rim: "#fef3c7",
      face: "#c78d1e", faceDk: "#8c5a12", mortar: "#6b440e",
      gold: "#fef08a", vine: "#86efac",
      shadow: "rgba(41, 30, 15, 0.36)", shadowSoft: "rgba(41, 30, 15, 0.16)"
    },
    abime: {
      kind: "obsidian",
      outline: "#10030c", top: "#4a0b23", topAlt: "#7d1438", rim: "#f47295",
      face: "#2a0b1d", faceDk: "#10030c", crack: "#08020a",
      glow: "#f43f5e", glowHi: "#fda4af",
      shadow: "rgba(10, 2, 10, 0.44)", shadowSoft: "rgba(10, 2, 10, 0.22)"
    },
    tower: {
      kind: "astral",
      outline: "#0a0821", top: "#312c70", topAlt: "#4b4699", rim: "#f5b942",
      face: "#211c4d", faceDk: "#151230", mortar: "#0a0821",
      rune: "#38bdf8", gold: "#fde68a",
      shadow: "rgba(5, 4, 13, 0.42)", shadowSoft: "rgba(5, 4, 13, 0.20)"
    }
  };

  const GRASS_BIOME_PALETTES = {
    prairie:    { kind: "meadow",   dark: "#264c31", mid: "#376d50", light: "#67914d", tip: "#dce385", accent: "#facc15", accent2: "#fffade", fleck: "rgba(220, 227, 133, 0.80)" },
    foret:      { kind: "fern",     dark: "#113524", mid: "#1f6343", light: "#37945e", tip: "#78c47d", accent: "#78c47d", accent2: "#e09f5a", fleck: "rgba(120, 196, 125, 0.76)" },
    marais:     { kind: "reeds",    dark: "#1e2e19", mid: "#364c2d", light: "#5a7536", tip: "#a3e635", accent: "#a3e635", accent2: "#665b47", fleck: "rgba(163, 230, 53, 0.72)" },
    desert:     { kind: "reeds",    dark: "#5c481c", mid: "#8c7a32", light: "#b8a048", tip: "#fde68a", accent: "#f59e0b", accent2: "#65a30d", fleck: "rgba(253, 230, 138, 0.74)" },
    volcan:     { kind: "cinder",   dark: "#140d0c", mid: "#2e2524", light: "#685e59", tip: "#f97316", accent: "#f97316", accent2: "#fdba3e", fleck: "rgba(253, 186, 62, 0.84)" },
    glacier:    { kind: "frost",    dark: "#0f3859", mid: "#287ca8", light: "#76d1f2", tip: "#eefaff", accent: "#cfe7f7", accent2: "#64bce6", fleck: "rgba(238, 250, 255, 0.86)" },
    ruines:     { kind: "briar",    dark: "#21103d", mid: "#5b21b6", light: "#a855f7", tip: "#e9d5ff", accent: "#d8b4fe", accent2: "#38bdf8", fleck: "rgba(233, 213, 255, 0.80)" },
    sanctuaire: { kind: "reeds",    dark: "#5c370b", mid: "#a66d14", light: "#e8b931", tip: "#fef3c7", accent: "#fef08a", accent2: "#86efac", fleck: "rgba(254, 243, 199, 0.84)" },
    abime:      { kind: "thorns",   dark: "#210412", mid: "#6b0f30", light: "#be1847", tip: "#fda4af", accent: "#fb7185", accent2: "#c084fc", fleck: "rgba(253, 164, 175, 0.80)" },
    tower:      { kind: "astral",   dark: "#141136", mid: "#3730a3", light: "#6366f1", tip: "#c7d2fe", accent: "#fde68a", accent2: "#38bdf8", fleck: "rgba(199, 210, 254, 0.84)" }
  };

  function drawWallCastShadow(c2d, sx, sy, r, c, biomeId, isTower, nIsWall, wIsWall, nwIsWall) {
    if (!nIsWall && !wIsWall && !nwIsWall) return;
    const bid = resolveTerrainBiome(biomeId, isTower, null);
    const wp = WALL_BIOME_PALETTES[bid] || WALL_BIOME_PALETTES.prairie;
    // Lumière NO -> ombre portée douce vers le Sud et l'Est (sans superposition opaque dure)
    if (nIsWall) {
      c2d.fillStyle = wp.shadow;
      c2d.fillRect(sx, sy, TILE_PX, 4);
      c2d.fillStyle = wp.shadowSoft;
      c2d.fillRect(sx, sy + 4, TILE_PX, 3.5);
    }
    if (wIsWall) {
      const topY = nIsWall ? sy + 4 : sy;
      const sideH = nIsWall ? TILE_PX - 4 : TILE_PX;
      c2d.fillStyle = wp.shadow;
      c2d.fillRect(sx, topY, 3.5, sideH);
      c2d.fillStyle = wp.shadowSoft;
      c2d.fillRect(sx + 3.5, nIsWall ? sy + 7.5 : sy, 2.5, nIsWall ? TILE_PX - 7.5 : TILE_PX);
    }
    if (!nIsWall && !wIsWall && nwIsWall) {
      c2d.fillStyle = wp.shadowSoft;
      fillRoundedBox(c2d, sx, sy, 6, 6, 0, 0, 5, 0);
    }
  }

  function drawWallFoliageBase(c2d, sx, sy, r, c, wp, isConifer, t, nW, sW, wW, eW, nwW, neW, swW, seW) {
    const h0 = tileHash(r, c, 311);
    const h1 = tileHash(r, c, 523);
    const isolated = !nW && !sW && !wW && !eW;

    if (isolated) {
      // Arbre solitaire détouré avec ombre portée elliptique, tronc ancré et houppier volumétrique
      drawWallGroundShadow(c2d, sx, sy, 12.5, 4.6, 27.5, 0.42);
      // Tronc + racines
      c2d.fillStyle = wp.outline;
      fillRoundedBox(c2d, sx + 11, sy + 18, 10, 12, 2, 2, 3, 3);
      c2d.fillStyle = wp.trunk;
      c2d.fillRect(sx + 12.5, sy + 19, 7, 9.5);
      c2d.fillStyle = wp.trunkHi;
      c2d.fillRect(sx + 13, sy + 19.5, 2.5, 8.5);
      c2d.fillStyle = wp.trunkDk;
      c2d.fillRect(sx + 17.5, sy + 19.5, 2, 8.5);
      // Empattement racines
      c2d.fillStyle = wp.trunk;
      c2d.fillRect(sx + 10.5, sy + 26.5, 3, 2.2);
      c2d.fillRect(sx + 18.5, sy + 26.5, 3, 2.2);

      if (isConifer) {
        // Sapin ancien 3 étages détourés
        c2d.fillStyle = wp.outline;
        c2d.beginPath();
        c2d.moveTo(sx + 16, sy - 6);
        c2d.lineTo(sx + 25.5, sy + 5);
        c2d.lineTo(sx + 22, sy + 5);
        c2d.lineTo(sx + 28, sy + 14);
        c2d.lineTo(sx + 24.5, sy + 14);
        c2d.lineTo(sx + 29.5, sy + 23);
        c2d.lineTo(sx + 2.5, sy + 23);
        c2d.lineTo(sx + 7.5, sy + 14);
        c2d.lineTo(sx + 4, sy + 14);
        c2d.lineTo(sx + 10, sy + 5);
        c2d.lineTo(sx + 6.5, sy + 5);
        c2d.closePath();
        c2d.fill();

        // Masse profonde + étages d'aiguilles
        const tiers = [
          { y0: sy + 13, y1: sy + 21.5, w: 11.5, col: wp.deep, hi: wp.mid },
          { y0: sy + 4.5, y1: sy + 13.5, w: 9.5, col: wp.mid, hi: wp.light },
          { y0: sy - 4, y1: sy + 5, w: 6.5, col: wp.light, hi: wp.hi }
        ];
        for (let i = 0; i < tiers.length; i++) {
          const tr = tiers[i];
          c2d.fillStyle = tr.col;
          c2d.beginPath();
          c2d.moveTo(sx + 16, tr.y0);
          c2d.lineTo(sx + 16 + tr.w, tr.y1);
          c2d.lineTo(sx + 16 - tr.w, tr.y1);
          c2d.closePath();
          c2d.fill();
          // Reflet nord-ouest
          c2d.fillStyle = tr.hi;
          c2d.beginPath();
          c2d.moveTo(sx + 16, tr.y0 + 0.8);
          c2d.lineTo(sx + 16 - tr.w * 0.15, tr.y1 - 1.5);
          c2d.lineTo(sx + 16 - tr.w * 0.72, tr.y1 - 1);
          c2d.closePath();
          c2d.fill();
        }
        if ((h0 & 3) === 0) {
          c2d.fillStyle = wp.accentAlt;
          c2d.fillRect(sx + 10 + (h1 % 10), sy + 24.5, 2, 2);
        }
      } else {
        // Chêne arrondi en grappes feuillues détourées
        c2d.fillStyle = wp.outline;
        c2d.beginPath();
        c2d.arc(sx + 16, sy + 7, 11.5, 0, Math.PI * 2);
        c2d.arc(sx + 8.5, sy + 13, 8.5, 0, Math.PI * 2);
        c2d.arc(sx + 23.5, sy + 13, 8.5, 0, Math.PI * 2);
        c2d.arc(sx + 16, sy + 15.5, 9.5, 0, Math.PI * 2);
        c2d.fill();

        c2d.fillStyle = wp.deep;
        c2d.beginPath();
        c2d.arc(sx + 16, sy + 14.5, 8.5, 0, Math.PI * 2);
        c2d.arc(sx + 9, sy + 12.8, 7.2, 0, Math.PI * 2);
        c2d.arc(sx + 23, sy + 12.8, 7.2, 0, Math.PI * 2);
        c2d.fill();

        c2d.fillStyle = wp.mid;
        c2d.beginPath();
        c2d.arc(sx + 16, sy + 7.5, 10, 0, Math.PI * 2);
        c2d.arc(sx + 9.5, sy + 11.2, 6.4, 0, Math.PI * 2);
        c2d.arc(sx + 22.5, sy + 11.2, 6.4, 0, Math.PI * 2);
        c2d.fill();

        c2d.fillStyle = wp.light;
        c2d.beginPath();
        c2d.arc(sx + 14.5, sy + 5.5, 6.8, 0, Math.PI * 2);
        c2d.arc(sx + 9.5, sy + 9.5, 4.2, 0, Math.PI * 2);
        c2d.arc(sx + 20.5, sy + 8.5, 4.4, 0, Math.PI * 2);
        c2d.fill();

        c2d.fillStyle = wp.hi;
        c2d.beginPath();
        c2d.arc(sx + 12.5, sy + 3.5, 3.2, 0, Math.PI * 2);
        c2d.arc(sx + 17.5, sy + 4.8, 2.2, 0, Math.PI * 2);
        c2d.fill();

        if ((h0 & 3) === 0) {
          c2d.fillStyle = (h0 & 4) ? wp.accent : wp.accentAlt;
          c2d.fillRect(sx + 10 + (h1 % 11), sy + 7 + ((h1 >>> 4) % 7), 2.5, 2.5);
        }
      }
      return;
    }

    // Massif forestier continu connecté aux voisins (raccords sans joints carrés)
    const expN = !nW, expS = !sW, expW = !wW, expE = !eW;
    const x0 = expW ? sx + 1.5 : sx;
    const x1 = expE ? sx + TILE_PX - 1.5 : sx + TILE_PX;
    const y0 = expN ? sy - 3.5 : sy - 4;
    const y1 = expS ? sy + 23.5 : sy + TILE_PX;
    const rTL = (expN && expW) ? 9 : 0;
    const rTR = (expN && expE) ? 9 : 0;
    const rBL = (expS && expW) ? 8 : 0;
    const rBR = (expS && expE) ? 8 : 0;

    // 1. Face sud : troncs & sous-bois sombre sous la canopée si bord sud exposé
    if (expS) {
      const baseX = expW ? sx + 3 : sx;
      const baseW = (expE ? sx + TILE_PX - 3 : sx + TILE_PX) - baseX;
      c2d.fillStyle = wp.outline;
      fillRoundedBox(c2d, baseX, sy + 20, baseW, 11, 0, 0, expE ? 4 : 0, expW ? 4 : 0);
      c2d.fillStyle = wp.trunkDk;
      c2d.fillRect(baseX + (expW ? 1.5 : 0), sy + 21, baseW - (expW ? 1.5 : 0) - (expE ? 1.5 : 0), 8.5);
      // Piliers de troncs rythmant la lisière
      const tX = sx + 7 + (h0 % 5);
      c2d.fillStyle = wp.trunk;
      c2d.fillRect(tX, sy + 21.5, 6, 8);
      c2d.fillStyle = wp.trunkHi;
      c2d.fillRect(tX + 1, sy + 21.5, 2, 7.5);
      if (eW) {
        c2d.fillStyle = wp.trunk;
        c2d.fillRect(sx + 23, sy + 22, 5.5, 7.5);
        c2d.fillStyle = wp.trunkHi;
        c2d.fillRect(sx + 24, sy + 22, 1.8, 7);
      }
      // Sous-bois ombre portée sous le feuillage
      c2d.fillStyle = "rgba(0, 0, 0, 0.34)";
      c2d.fillRect(baseX + (expW ? 1 : 0), sy + 21, baseW - (expW ? 1 : 0) - (expE ? 1 : 0), 3);
    }

    // 2. Contour externe du feuillage uniquement sur les bords exposés
    c2d.fillStyle = wp.outline;
    fillRoundedBox(c2d, x0 - (expW ? 1.2 : 0), y0 - (expN ? 1.2 : 0), (x1 - x0) + (expW ? 1.2 : 0) + (expE ? 1.2 : 0), (y1 - y0) + (expN ? 1.2 : 0) + (expS ? 1.4 : 0), rTL, rTR, rBR, rBL);
    if (expN) {
      // Festons organiques de crête nord
      c2d.beginPath();
      if (isConifer) {
        c2d.moveTo(x0 + 2, y0 + 4);
        c2d.lineTo(sx + 9, y0 - 4.5);
        c2d.lineTo(sx + 16, y0 + 2);
        c2d.lineTo(sx + 23, y0 - 5);
        c2d.lineTo(x1 - 2, y0 + 4);
        c2d.closePath();
      } else {
        c2d.arc(sx + 9, y0 + 3.5, 6.8, 0, Math.PI * 2);
        c2d.arc(sx + 22, y0 + 3, 7.2, 0, Math.PI * 2);
      }
      c2d.fill();
    }

    // 3. Remplissage feuillage profond -> médian continu
    c2d.fillStyle = wp.deep;
    fillRoundedBox(c2d, x0, y0, x1 - x0, y1 - y0, Math.max(0, rTL - 1), Math.max(0, rTR - 1), Math.max(0, rBR - 1), Math.max(0, rBL - 1));

    // Masse supérieure éclairée (laisse un rebord profond au sud si exposé)
    const midY1 = expS ? y1 - 4.5 : y1;
    c2d.fillStyle = wp.mid;
    fillRoundedBox(c2d, x0 + (expW ? 1 : 0), y0 + (expN ? 1 : 0), (x1 - x0) - (expW ? 1 : 0) - (expE ? 1 : 0), Math.max(4, midY1 - y0), Math.max(0, rTL - 2), Math.max(0, rTR - 2), expS ? 5 : 0, expS ? 5 : 0);

    // 4. Dômes organiques internes (brisent totalement l'effet grille 32x32)
    const ox = (h0 & 3) - 1.5;
    const oy = ((h0 >>> 2) & 3) - 1.5;
    if (isConifer) {
      // Pointes d'épicéas imbriquées
      c2d.fillStyle = wp.mid;
      c2d.beginPath();
      c2d.moveTo(sx + 9 + ox, y0 - 2.5);
      c2d.lineTo(sx + 16.5 + ox, y0 + 9);
      c2d.lineTo(sx + 1.5 + ox, y0 + 9);
      c2d.moveTo(sx + 23 - ox, y0 - 3);
      c2d.lineTo(sx + 30.5 - ox, y0 + 9);
      c2d.lineTo(sx + 15.5 - ox, y0 + 9);
      c2d.fill();

      c2d.fillStyle = wp.light;
      c2d.beginPath();
      c2d.moveTo(sx + 9 + ox, y0 - 1.5);
      c2d.lineTo(sx + 12.5 + ox, y0 + 6.5);
      c2d.lineTo(sx + 4.5 + ox, y0 + 6.5);
      c2d.moveTo(sx + 23 - ox, y0 - 2);
      c2d.lineTo(sx + 26.5 - ox, y0 + 6.5);
      c2d.lineTo(sx + 18.5 - ox, y0 + 6.5);
      c2d.fill();

      c2d.fillStyle = wp.hi;
      c2d.fillRect(sx + 8 + ox, y0 + 0.5, 2, 3);
      c2d.fillRect(sx + 22 - ox, y0, 2, 3);
      if ((h1 & 7) === 0) {
        const pulse = 0.55 + 0.35 * Math.sin(t * 2.8 + r + c);
        c2d.fillStyle = wp.accentAlt;
        c2d.globalAlpha = pulse;
        c2d.fillRect(sx + 11 + (h1 % 10), sy + 9 + ((h1 >>> 4) % 9), 2, 2);
        c2d.globalAlpha = 1;
      }
    } else {
      // Grappes feuillues arrondies et reflets solaires
      c2d.fillStyle = wp.mid;
      c2d.beginPath();
      c2d.arc(sx + 9 + ox, y0 + 4.5, 5.8, 0, Math.PI * 2);
      c2d.arc(sx + 22 - ox, y0 + 4, 6.2, 0, Math.PI * 2);
      c2d.fill();

      c2d.fillStyle = wp.light;
      c2d.beginPath();
      c2d.arc(sx + 10 + ox, sy + 6 + oy, 5.2, 0, Math.PI * 2);
      c2d.arc(sx + 22 + ox * 0.5, sy + 9 - oy, 5.0, 0, Math.PI * 2);
      if (!expS) c2d.arc(sx + 15 - ox, sy + 18 + oy, 5.4, 0, Math.PI * 2);
      c2d.fill();

      c2d.fillStyle = wp.hi;
      c2d.beginPath();
      c2d.arc(sx + 8.5 + ox, sy + 4 + oy, 2.5, 0, Math.PI * 2);
      c2d.arc(sx + 20.5 + ox * 0.5, sy + 7 - oy, 2.2, 0, Math.PI * 2);
      c2d.fill();

      if ((h1 & 7) === 0) {
        c2d.fillStyle = (h1 & 8) ? wp.accent : wp.accentAlt;
        c2d.fillRect(sx + 8 + (h0 % 14), sy + 6 + ((h0 >>> 4) % 10), 2.5, 2.5);
      }
    }

    // 5. Feston d'ombre douce sur la tranche sud exposée
    if (expS) {
      c2d.fillStyle = wp.deep;
      c2d.beginPath();
      c2d.arc(sx + 7, sy + 20, 4.5, 0, Math.PI * 2);
      c2d.arc(sx + 16, sy + 21, 5, 0, Math.PI * 2);
      c2d.arc(sx + 25, sy + 20, 4.5, 0, Math.PI * 2);
      c2d.fill();
    }

    // 6. Raccords d'angles rentrants (coins concaves si diagonale vide)
    c2d.fillStyle = wp.outline;
    if (!expN && !expW && !nwW) fillRoundedBox(c2d, sx, sy - 4, 4, 4, 0, 0, 4, 0);
    if (!expN && !expE && !neW) fillRoundedBox(c2d, sx + TILE_PX - 4, sy - 4, 4, 4, 0, 0, 0, 4);
  }

  function drawWallCliffOrMasonry(c2d, sx, sy, r, c, wp, bid, t, nW, sW, wW, eW, nwW, neW, swW, seW) {
    const h0 = tileHash(r, c, 419);
    const h1 = tileHash(r, c, 733);
    const isolated = !nW && !sW && !wW && !eW;
    const isOrganicCliff = wp.kind === "cliff" || wp.kind === "icecliff" || wp.kind === "obsidian";

    if (isolated) {
      // Silhouette isolée dédiée par biome : pic volcanique, cristal de glace, pilier/colonne/monolithe
      drawWallGroundShadow(c2d, sx, sy, 12.5, 4.6, 27.5, 0.44);
      if (isOrganicCliff) {
        // Pic rocheux / cristal glaciaire / éclat d'obsidienne
        c2d.fillStyle = wp.outline;
        c2d.beginPath();
        c2d.moveTo(sx + 16, sy - 5.5);
        c2d.lineTo(sx + 23.5, sy + 5);
        c2d.lineTo(sx + 28, sy + 18);
        c2d.lineTo(sx + 26, sy + 28.5);
        c2d.lineTo(sx + 6, sy + 28.5);
        c2d.lineTo(sx + 4, sy + 18);
        c2d.lineTo(sx + 9, sy + 5.5);
        c2d.closePath();
        c2d.fill();

        // Facette gauche éclairée
        c2d.fillStyle = wp.top;
        c2d.beginPath();
        c2d.moveTo(sx + 16, sy - 3.5);
        c2d.lineTo(sx + 15.5, sy + 26.5);
        c2d.lineTo(sx + 7.5, sy + 26.5);
        c2d.lineTo(sx + 6, sy + 17.5);
        c2d.lineTo(sx + 10.5, sy + 6.5);
        c2d.closePath();
        c2d.fill();

        // Facette droite ombrée
        c2d.fillStyle = wp.face;
        c2d.beginPath();
        c2d.moveTo(sx + 16, sy - 3.5);
        c2d.lineTo(sx + 22, sy + 6);
        c2d.lineTo(sx + 26, sy + 17.5);
        c2d.lineTo(sx + 24.5, sy + 26.5);
        c2d.lineTo(sx + 15.5, sy + 26.5);
        c2d.closePath();
        c2d.fill();

        // Arête lumineuse centrale
        c2d.fillStyle = wp.rim;
        c2d.fillRect(sx + 14.5, sy - 2, 2, 16);

        if (wp.kind === "cliff" || wp.kind === "obsidian") {
          const pulse = 0.55 + 0.35 * Math.sin(t * 3.1 + r * 1.1 + c * 0.7);
          c2d.fillStyle = wp.glow;
          c2d.globalAlpha = pulse;
          c2d.fillRect(sx + 12, sy + 15, 2, 8);
          c2d.fillRect(sx + 13.5, sy + 19, 5, 1.8);
          c2d.fillStyle = wp.glowHi;
          c2d.fillRect(sx + 12.5, sy + 17, 1.5, 4);
          c2d.globalAlpha = 1;
        } else {
          // Éclat spéculaire sur cristal glaciaire
          c2d.fillStyle = wp.glowHi;
          c2d.fillRect(sx + 10, sy + 8, 2, 7);
          c2d.fillRect(sx + 19, sy + 13, 1.8, 5);
        }
      } else {
        // Pilier / Colonne sacrée / Monolithe astral isolé
        c2d.fillStyle = wp.outline;
        fillRoundedBox(c2d, sx + 6.5, sy - 3, 19, 32, 3, 3, 3, 3);
        // Socle élargi
        c2d.fillStyle = wp.faceDk;
        c2d.fillRect(sx + 8, sy + 22.5, 16, 5);
        // Fût central
        c2d.fillStyle = wp.face;
        c2d.fillRect(sx + 9.5, sy + 6, 13, 17);
        c2d.fillStyle = wp.top;
        c2d.fillRect(sx + 9.5, sy + 6, 4.5, 17);
        // Chapiteau supérieur
        c2d.fillStyle = wp.topAlt;
        fillRoundedBox(c2d, sx + 8, sy - 1.5, 16, 8, 2, 2, 1, 1);
        c2d.fillStyle = wp.rim;
        c2d.fillRect(sx + 8.5, sy - 1, 15, 2);

        if (bid === "sanctuaire") {
          c2d.fillStyle = wp.gold;
          c2d.fillRect(sx + 9, sy + 5.5, 14, 1.8);
          c2d.fillRect(sx + 13, sy + 8.5, 1.5, 12.5);
          c2d.fillRect(sx + 17.5, sy + 8.5, 1.5, 12.5);
        } else {
          const glowCol = wp.rune || "#c084fc";
          const pulse = 0.52 + 0.38 * Math.sin(t * 2.6 + r + c);
          c2d.fillStyle = glowCol;
          c2d.globalAlpha = pulse;
          c2d.fillRect(sx + 14.5, sy + 9.5, 3, 9);
          c2d.fillRect(sx + 12, sy + 12.5, 8, 2.2);
          c2d.globalAlpha = 1;
          if (bid === "tower") {
            c2d.fillStyle = wp.gold;
            c2d.fillRect(sx + 8.5, sy + 22, 15, 1.5);
          }
        }
      }
      return;
    }

    // Masse continue 2.5D (falaise ou muraille sculptée avec raccord 8 voisins)
    const expN = !nW, expS = !sW, expW = !wW, expE = !eW;
    const x0 = expW ? sx + 1 : sx;
    const x1 = expE ? sx + TILE_PX - 1 : sx + TILE_PX;
    const yTop0 = expN ? sy - 4 : sy - 4;
    const faceH = expS ? 13 : 0;
    const yTop1 = expS ? sy + TILE_PX - faceH : sy + TILE_PX;
    const rad = isOrganicCliff ? 6 : 3;
    const rTL = (expN && expW) ? rad : 0;
    const rTR = (expN && expE) ? rad : 0;
    const rBL = (expS && expW) ? Math.max(2, rad - 2) : 0;
    const rBR = (expS && expE) ? Math.max(2, rad - 2) : 0;

    // 1. Silhouette externe globale (bords exposés uniquement)
    c2d.fillStyle = wp.outline;
    fillRoundedBox(
      c2d,
      x0 - (expW ? 1.2 : 0),
      yTop0 - (expN ? 1.2 : 0),
      (x1 - x0) + (expW ? 1.2 : 0) + (expE ? 1.2 : 0),
      (expS ? (sy + TILE_PX - yTop0) : (TILE_PX + 4)) + (expN ? 1.2 : 0),
      rTL, rTR, rBR, rBL
    );

    // 2. Façade verticale Sud 2.5D si le bord sud est exposé
    if (expS) {
      const fx = x0, fw = x1 - x0, fy = yTop1 - 1, fh = sy + TILE_PX - fy - 1;
      c2d.fillStyle = wp.face;
      fillRoundedBox(c2d, fx, fy, fw, fh, 0, 0, rBR, rBL);
      // Ombre sous la corniche supérieure
      c2d.fillStyle = wp.faceDk;
      c2d.fillRect(fx, fy, fw, 3.2);
      // Base ancrée au sol
      c2d.fillStyle = "rgba(0, 0, 0, 0.28)";
      c2d.fillRect(fx + (expW ? 1 : 0), sy + TILE_PX - 3, fw - (expW ? 1 : 0) - (expE ? 1 : 0), 2);

      if (wp.kind === "cliff" || wp.kind === "obsidian") {
        // Stries verticales rocheuses / failles incandescentes
        c2d.fillStyle = wp.crack;
        c2d.fillRect(fx + 5 + (h0 % 4), fy + 2, 1.5, fh - 3);
        c2d.fillRect(fx + 17 + ((h0 >>> 2) % 5), fy + 3, 1.5, fh - 4);
        c2d.fillStyle = wp.top;
        c2d.fillRect(fx + 6.5 + (h0 % 4), fy + 2.5, 1.2, fh - 4.5);
        if ((h1 & 3) === 0) {
          const pulse = 0.50 + 0.40 * Math.sin(t * 2.8 + r + c * 0.9);
          c2d.fillStyle = wp.glow;
          c2d.globalAlpha = pulse;
          c2d.fillRect(fx + 10 + (h1 % 8), fy + 4, 2, fh - 5);
          c2d.fillStyle = wp.glowHi;
          c2d.fillRect(fx + 10.5 + (h1 % 8), fy + 5.5, 1, fh - 8);
          c2d.globalAlpha = 1;
        }
      } else if (wp.kind === "icecliff") {
        // Facettes cristallines de glace translucide + stalactites
        c2d.fillStyle = wp.faceDk;
        c2d.fillRect(fx, fy + fh - 4, fw, 4);
        c2d.fillStyle = wp.glow;
        c2d.beginPath();
        c2d.moveTo(fx + 4, fy + 2);
        c2d.lineTo(fx + 11, fy + 2);
        c2d.lineTo(fx + 7, fy + fh - 1);
        c2d.lineTo(fx + 2, fy + fh - 1);
        c2d.closePath();
        c2d.fill();
        c2d.fillStyle = wp.glowHi;
        c2d.fillRect(fx + 18, fy + 2.5, 2.2, fh - 5);
        c2d.fillRect(fx + 24, fy + 2, 1.5, 5);
      } else {
        // Maçonnerie de pierres taillées (ruines, sanctuaire, tower)
        c2d.fillStyle = wp.mortar;
        c2d.fillRect(fx, fy + 6.5, fw, 1.2);
        c2d.fillRect(fx + 11, fy + 1, 1.2, 5.5);
        c2d.fillRect(fx + 23, fy + 1, 1.2, 5.5);
        c2d.fillRect(fx + 6, fy + 7.5, 1.2, fh - 8);
        c2d.fillRect(fx + 18, fy + 7.5, 1.2, fh - 8);
        if (bid === "tower") {
          c2d.fillStyle = wp.rim;
          c2d.fillRect(fx, fy + 1, fw, 1.4);
          if ((h0 & 3) === 0) {
            const pulse = 0.50 + 0.38 * Math.sin(t * 2.5 + r + c);
            c2d.fillStyle = wp.rune;
            c2d.globalAlpha = pulse;
            c2d.fillRect(fx + 14.5, fy + 3.5, 3, 6.5);
            c2d.globalAlpha = 1;
          }
        } else if (bid === "sanctuaire") {
          c2d.fillStyle = wp.gold;
          c2d.fillRect(fx, fy + 1, fw, 1.5);
          if ((h0 & 5) === 0) {
            c2d.fillStyle = wp.vine;
            c2d.fillRect(fx + 4 + (h1 % 16), fy, 3, 5);
            c2d.fillRect(fx + 5 + (h1 % 16), fy + 5, 2, 3);
          }
        } else if (bid === "ruines" && (h0 & 3) === 0) {
          const pulse = 0.45 + 0.35 * Math.sin(t * 2.2 + r * 0.8 + c);
          c2d.fillStyle = wp.rune;
          c2d.globalAlpha = pulse;
          c2d.fillRect(fx + 13, fy + 3.5, 4, 1.5);
          c2d.fillRect(fx + 14.5, fy + 3.5, 1.5, 5.5);
          c2d.globalAlpha = 1;
        }
      }
    }

    // 3. Plateau supérieur continu (sans ligne de grille entre tuiles voisines)
    c2d.fillStyle = wp.top;
    fillRoundedBox(c2d, x0, yTop0, x1 - x0, Math.max(6, yTop1 - yTop0), Math.max(0, rTL - 1), Math.max(0, rTR - 1), expS ? 2 : 0, expS ? 2 : 0);

    // Texture subtile de plateau
    if ((h0 & 3) < 2) {
      c2d.fillStyle = wp.topAlt;
      const px = x0 + 3 + (h0 % 10);
      const py = yTop0 + 3 + ((h0 >>> 4) % 7);
      const pw = Math.min(12, Math.max(4, x1 - px - 2));
      const ph = Math.min(8, Math.max(3, yTop1 - py - 2));
      fillRoundedBox(c2d, px, py, pw, ph, 2, 2, 2, 2);
    }

    // Crête/corniche lumineuse uniquement sur les bords exposés
    c2d.fillStyle = wp.rim;
    if (expN) c2d.fillRect(x0 + (expW ? 3 : 0), yTop0 + 0.5, (x1 - x0) - (expW ? 3 : 0) - (expE ? 3 : 0), 2);
    if (expS) c2d.fillRect(x0 + (expW ? 2 : 0), yTop1 - 2.5, (x1 - x0) - (expW ? 2 : 0) - (expE ? 2 : 0), 2);
    if (expW) c2d.fillRect(x0 + 0.5, yTop0 + (expN ? 3 : 0), 1.8, (yTop1 - yTop0) - (expN ? 3 : 0) - (expS ? 2 : 0));
    if (expE) {
      c2d.fillStyle = wp.faceDk;
      c2d.fillRect(x1 - 2.2, yTop0 + (expN ? 3 : 0), 1.8, (yTop1 - yTop0) - (expN ? 3 : 0) - (expS ? 2 : 0));
    }

    // Détails de surface propres au biome sur le plateau
    if (wp.kind === "obsidian" && expN) {
      // Crêtes dentelées d'obsidienne
      c2d.fillStyle = wp.outline;
      c2d.beginPath();
      c2d.moveTo(sx + 6, yTop0 + 1);
      c2d.lineTo(sx + 10, yTop0 - 4);
      c2d.lineTo(sx + 14, yTop0 + 1);
      c2d.moveTo(sx + 19, yTop0 + 1);
      c2d.lineTo(sx + 23.5, yTop0 - 4.5);
      c2d.lineTo(sx + 27, yTop0 + 1);
      c2d.fill();
      c2d.fillStyle = wp.rim;
      c2d.fillRect(sx + 9.5, yTop0 - 2.5, 1.2, 3);
      c2d.fillRect(sx + 23, yTop0 - 3, 1.2, 3);
    } else if (bid === "ruines" && (h1 & 3) === 0) {
      c2d.fillStyle = wp.moss;
      c2d.fillRect(x0 + 4 + (h1 % 12), yTop0 + 4, 5, 2.5);
    } else if (bid === "tower" && (h1 & 3) === 0) {
      c2d.fillStyle = "rgba(245, 185, 66, 0.35)";
      c2d.fillRect(sx + 14, yTop0 + 6, 4, 1.2);
      c2d.fillRect(sx + 15.4, yTop0 + 4.5, 1.2, 4);
    }

    // Angles concaves intérieurs
    c2d.fillStyle = wp.outline;
    if (!expN && !expW && !nwW) fillRoundedBox(c2d, sx, yTop0, 3.5, 3.5, 0, 0, 3, 0);
    if (!expN && !expE && !neW) fillRoundedBox(c2d, sx + TILE_PX - 3.5, yTop0, 3.5, 3.5, 0, 0, 0, 3);
  }

  function drawWallTileBiome(c2d, sx, sy, r, c, biomeId, isTower, t, nW, sW, wW, eW, nwW, neW, swW, seW) {
    const bid = resolveTerrainBiome(biomeId, isTower, null);
    if (bid === "prairie" && isAtlasKeyReady("world.prairie.wall")) {
      if (nW && sW && wW && eW) { c2d.fillStyle = "#264c31"; c2d.fillRect(sx, sy, TILE_PX, TILE_PX); }
      c2d.fillStyle = "rgba(38, 76, 49, 0.26)";
      c2d.beginPath(); c2d.ellipse(sx + HALF_TILE, sy + TILE_PX - 3, 11, 3.5, 0, 0, Math.PI * 2); c2d.fill();
      if (drawAtlasSprite(c2d, "world.prairie.wall", sx, sy, TILE_PX, TILE_PX)) return;
    }
    if (bid === "foret" && isAtlasKeyReady("world.foret.wall")) {
      if (nW && sW && wW && eW) { c2d.fillStyle = "#143a2b"; c2d.fillRect(sx, sy, TILE_PX, TILE_PX); }
      c2d.fillStyle = "rgba(13, 31, 25, 0.34)";
      c2d.beginPath(); c2d.ellipse(sx + HALF_TILE, sy + TILE_PX - 3, 11.5, 3.6, 0, 0, Math.PI * 2); c2d.fill();
      if (drawAtlasSprite(c2d, "world.foret.wall", sx, sy, TILE_PX, TILE_PX)) return;
    }
    if (bid === "volcan" && isAtlasKeyReady("world.volcan.wall")) {
      if (nW && sW && wW && eW) { c2d.fillStyle = "#2e2524"; c2d.fillRect(sx, sy, TILE_PX, TILE_PX); }
      c2d.fillStyle = "rgba(20, 13, 12, 0.38)";
      c2d.beginPath(); c2d.ellipse(sx + HALF_TILE, sy + TILE_PX - 2.5, 13, 3.6, 0, 0, Math.PI * 2); c2d.fill();
      if (drawAtlasSprite(c2d, "world.volcan.wall", sx, sy, TILE_PX, TILE_PX)) return;
    }
    if (bid === "glacier" && isAtlasKeyReady("world.glacier.wall")) {
      if (nW && sW && wW && eW) { c2d.fillStyle = "#194c75"; c2d.fillRect(sx, sy, TILE_PX, TILE_PX); }
      c2d.fillStyle = "rgba(12, 39, 64, 0.34)";
      c2d.beginPath(); c2d.ellipse(sx + HALF_TILE, sy + TILE_PX - 2.5, 13, 3.6, 0, 0, Math.PI * 2); c2d.fill();
      if (drawAtlasSprite(c2d, "world.glacier.wall", sx, sy, TILE_PX, TILE_PX)) return;
    }
    if (bid === "ruines" && isAtlasKeyReady("world.ruines.wall")) {
      if (nW && sW && wW && eW) { c2d.fillStyle = "#241c38"; c2d.fillRect(sx, sy, TILE_PX, TILE_PX); }
      c2d.fillStyle = "rgba(16, 9, 36, 0.40)";
      c2d.beginPath(); c2d.ellipse(sx + HALF_TILE, sy + TILE_PX - 2.5, 13, 3.6, 0, 0, Math.PI * 2); c2d.fill();
      if (drawAtlasSprite(c2d, "world.ruines.wall", sx, sy, TILE_PX, TILE_PX)) return;
    }
    if (bid === "sanctuaire" && isAtlasKeyReady("world.sanctuaire.wall")) {
      if (nW && sW && wW && eW) { c2d.fillStyle = "#382a16"; c2d.fillRect(sx, sy, TILE_PX, TILE_PX); }
      c2d.fillStyle = "rgba(41, 30, 15, 0.38)";
      c2d.beginPath(); c2d.ellipse(sx + HALF_TILE, sy + TILE_PX - 2.5, 13, 3.6, 0, 0, Math.PI * 2); c2d.fill();
      if (drawAtlasSprite(c2d, "world.sanctuaire.wall", sx, sy, TILE_PX, TILE_PX)) return;
    }
    if (bid === "abime" && isAtlasKeyReady("world.abime.wall")) {
      if (nW && sW && wW && eW) { c2d.fillStyle = "#2a0b1d"; c2d.fillRect(sx, sy, TILE_PX, TILE_PX); }
      c2d.fillStyle = "rgba(10, 2, 10, 0.44)";
      c2d.beginPath(); c2d.ellipse(sx + HALF_TILE, sy + TILE_PX - 2.5, 13, 3.6, 0, 0, Math.PI * 2); c2d.fill();
      if (drawAtlasSprite(c2d, "world.abime.wall", sx, sy, TILE_PX, TILE_PX)) return;
    }
    if (bid === "tower" && isAtlasKeyReady("world.tower.wall")) {
      if (nW && sW && wW && eW) { c2d.fillStyle = "#151230"; c2d.fillRect(sx, sy, TILE_PX, TILE_PX); }
      c2d.fillStyle = "rgba(5, 4, 13, 0.42)";
      c2d.beginPath(); c2d.ellipse(sx + HALF_TILE, sy + TILE_PX - 2.5, 13, 3.6, 0, 0, Math.PI * 2); c2d.fill();
      if (drawAtlasSprite(c2d, "world.tower.wall", sx, sy, TILE_PX, TILE_PX)) return;
    }
    const wp = WALL_BIOME_PALETTES[bid] || WALL_BIOME_PALETTES.prairie;
    if (wp.kind === "foliage" || wp.kind === "conifer") {
      drawWallFoliageBase(c2d, sx, sy, r, c, wp, wp.kind === "conifer", t, nW, sW, wW, eW, nwW, neW, swW, seW);
    } else {
      drawWallCliffOrMasonry(c2d, sx, sy, r, c, wp, bid, t, nW, sW, wW, eW, nwW, neW, swW, seW);
    }
  }

  function drawWallCanopyBiome(c2d, sx, sy, r, c, biomeId, isTower, t, nW, sW, wW, eW) {
    // Recouvrement 2.5D de la cime/corniche lorsque le joueur passe au nord (r - 1) du mur
    const bid = resolveTerrainBiome(biomeId, isTower, null);
    if (bid === "prairie" && isAtlasKeyReady("world.prairie.wall_canopy")) {
      if (drawAtlasSprite(c2d, "world.prairie.wall_canopy", sx, sy, TILE_PX, TILE_PX)) return;
    }
    if (bid === "foret" && isAtlasKeyReady("world.foret.wall_canopy")) {
      if (drawAtlasSprite(c2d, "world.foret.wall_canopy", sx, sy, TILE_PX, TILE_PX)) return;
    }
    if (bid === "volcan" && isAtlasKeyReady("world.volcan.wall_canopy")) {
      if (drawAtlasSprite(c2d, "world.volcan.wall_canopy", sx, sy, TILE_PX, TILE_PX)) return;
    }
    if (bid === "glacier" && isAtlasKeyReady("world.glacier.wall_canopy")) {
      if (drawAtlasSprite(c2d, "world.glacier.wall_canopy", sx, sy, TILE_PX, TILE_PX)) return;
    }
    if (bid === "ruines" && isAtlasKeyReady("world.ruines.wall_canopy")) {
      if (drawAtlasSprite(c2d, "world.ruines.wall_canopy", sx, sy, TILE_PX, TILE_PX)) return;
    }
    if (bid === "sanctuaire" && isAtlasKeyReady("world.sanctuaire.wall_canopy")) {
      if (drawAtlasSprite(c2d, "world.sanctuaire.wall_canopy", sx, sy, TILE_PX, TILE_PX)) return;
    }
    if (bid === "abime" && isAtlasKeyReady("world.abime.wall_canopy")) {
      if (drawAtlasSprite(c2d, "world.abime.wall_canopy", sx, sy, TILE_PX, TILE_PX)) return;
    }
    if (bid === "tower" && isAtlasKeyReady("world.tower.wall_canopy")) {
      if (drawAtlasSprite(c2d, "world.tower.wall_canopy", sx, sy, TILE_PX, TILE_PX)) return;
    }
    const wp = WALL_BIOME_PALETTES[bid] || WALL_BIOME_PALETTES.prairie;
    c2d.save();
    c2d.beginPath();
    c2d.rect(sx - 2, sy - 9, TILE_PX + 4, 17);
    c2d.clip();
    drawWallTileBiome(c2d, sx, sy, r, c, biomeId, isTower, t, nW, sW, wW, eW, true, true, true, true);
    c2d.restore();
  }

  function drawGrassBlade(c2d, bx, by, h, lean, w, colBase, colTip) {
    c2d.fillStyle = colBase;
    c2d.beginPath();
    c2d.moveTo(bx - w, by);
    c2d.quadraticCurveTo(bx - w * 0.4 + lean * 0.45, by - h * 0.55, bx + lean, by - h);
    c2d.quadraticCurveTo(bx + w * 0.5 + lean * 0.55, by - h * 0.45, bx + w, by);
    c2d.closePath();
    c2d.fill();
    if (colTip) {
      c2d.fillStyle = colTip;
      c2d.beginPath();
      c2d.moveTo(bx - w * 0.45 + lean * 0.45, by - h * 0.52);
      c2d.lineTo(bx + lean, by - h);
      c2d.lineTo(bx + w * 0.45 + lean * 0.55, by - h * 0.48);
      c2d.closePath();
      c2d.fill();
    }
  }

  function drawTallGrassTileBiome(c2d, sx, sy, r, c, biomeId, isTower, t, nG, sG, wG, eG, pDx, pDy, pMoving) {
    // Fond 100% transparent : le sol organique (Lot 3C-2) reste visible entre les brins
    const bid = resolveTerrainBiome(biomeId, isTower, null);
    const gp = GRASS_BIOME_PALETTES[bid] || GRASS_BIOME_PALETTES.prairie;
    const h0 = tileHash(r, c, 613);
    const h1 = tileHash(r, c, 877);

    // Distance au joueur pour écartement radial et frémissement
    const dist = Math.hypot(pDx, pDy);
    const prox = dist < 0.85 ? Math.max(0, 1 - dist / 0.85) : 0;
    const rustle = prox > 0 ? Math.sin(t * (pMoving ? 19 : 7) + c * 1.9 + r * 1.3) * (pMoving ? 2.4 : 0.65) * prox : 0;
    const breeze = Math.sin(t * 2.2 + c * 0.65 + r * 0.45) * 1.35;

    // Micro-ombre de touffe douce au sol (très légère, sans carré)
    const padW = wG ? 1 : 4.5;
    const padE = eG ? 1 : 4.5;
    const padN = nG ? 3 : 6.5;
    const padS = sG ? 2 : 5;
    c2d.fillStyle = "rgba(0, 0, 0, 0.13)";
    c2d.beginPath();
    c2d.ellipse(
      sx + (padW + TILE_PX - padE) * 0.5,
      sy + (padN + TILE_PX - padS) * 0.5 + 3,
      (TILE_PX - padW - padE) * 0.46,
      (TILE_PX - padN - padS) * 0.36,
      0, 0, Math.PI * 2
    );
    c2d.fill();

    // Lots 3D-2..3D-9 : touffe pixel-art 16x16 (Prairie..Tour d'Éveil) + frémissement au passage du joueur
    const grassKey = (bid === "prairie") ? "world.prairie.grass" : ((bid === "foret") ? "world.foret.grass" : ((bid === "volcan") ? "world.volcan.grass" : ((bid === "glacier") ? "world.glacier.grass" : ((bid === "ruines") ? "world.ruines.grass" : ((bid === "sanctuaire") ? "world.sanctuaire.grass" : ((bid === "abime") ? "world.abime.grass" : ((bid === "tower") ? "world.tower.grass" : null)))))));
    if (grassKey && isAtlasKeyReady(grassKey)) {
      const ox = Math.round(breeze * 0.55 + rustle * 0.75);
      if (drawAtlasSprite(c2d, grassKey, sx + ox, sy, TILE_PX, TILE_PX)) {
        if (prox > 0.25) {
          c2d.fillStyle = gp.fleck;
          const lift = pMoving ? Math.abs(Math.sin(t * 14 + c)) * 3.5 : 0.8;
          c2d.fillRect(Math.round(sx + 6 - rustle), Math.round(sy + 12 - lift), 2, 3);
          c2d.fillRect(Math.round(sx + 23 + rustle), Math.round(sy + 15 - lift * 0.8), 2, 3);
        }
        return;
      }
    }

    // 2 rangées de touffes étagées (arrière -> avant), marges adoucies selon voisins T_GRASS
    const count = 7;
    for (let i = 0; i < count; i++) {
      const sh = tileHash(r * 13 + i, c * 17 + i, 907);
      const fracX = (i + 0.5) / count;
      const localX = padW + fracX * (TILE_PX - padW - padE) + (((sh & 7) - 3.5) * 0.55);
      const rowOff = (i & 1) === 0 ? 0.34 : 0.72;
      const localY = padN + 5 + rowOff * (TILE_PX - padN - padS - 4) + ((((sh >>> 3) & 7) - 3.5) * 0.45);
      const bx = sx + localX;
      const by = sy + localY;

      // Écartement depuis la position du joueur sur la tuile
      let push = 0;
      if (prox > 0) {
        const relX = (localX / TILE_PX) - (0.5 + pDx);
        const dirSign = relX >= 0 ? 1 : -1;
        push = dirSign * (3.2 * prox) + rustle * (0.6 + 0.4 * dirSign);
      }
      const sway = breeze + push + (((sh >>> 6) & 3) - 1.5) * 0.7;
      const bladeH = 8.5 + ((sh >>> 8) & 3) * 1.4 - prox * 1.1;

      if (gp.kind === "frost" || gp.kind === "astral") {
        // Éclats cristallins / roseaux stellaires translucides
        c2d.globalAlpha = 0.86;
        drawGrassBlade(c2d, bx - 1.4, by + 0.5, bladeH * 0.78, sway * 0.45 - 1.8, 1.5, gp.dark, gp.mid);
        drawGrassBlade(c2d, bx, by, bladeH, sway * 0.55, 1.8, gp.mid, gp.tip);
        drawGrassBlade(c2d, bx + 1.5, by + 0.6, bladeH * 0.72, sway * 0.45 + 1.9, 1.4, gp.light, gp.tip);
        c2d.globalAlpha = 1;
      } else if (gp.kind === "fern") {
        // Fougères en éventail
        drawGrassBlade(c2d, bx - 2.2, by, bladeH * 0.85, sway - 3.6, 1.7, gp.dark, gp.mid);
        drawGrassBlade(c2d, bx, by - 0.5, bladeH * 0.95, sway * 0.85, 1.8, gp.mid, gp.light);
        drawGrassBlade(c2d, bx + 2.2, by, bladeH * 0.82, sway + 3.6, 1.7, gp.dark, gp.tip);
      } else {
        // Touffe 3 brins courbés (prairie, volcan, ruines, sanctuaire, abime)
        drawGrassBlade(c2d, bx - 1.8, by + 0.6, bladeH * 0.82, sway - 2.3, 1.5, gp.dark, gp.mid);
        drawGrassBlade(c2d, bx, by, bladeH, sway, 1.7, gp.mid, gp.light);
        drawGrassBlade(c2d, bx + 1.8, by + 0.5, bladeH * 0.76, sway + 2.2, 1.4, gp.light, gp.tip);
      }
    }

    // Accents botaniques / lumineux déterministes par biome
    if ((h0 & 3) === 0) {
      const ax = sx + 7 + (h1 % 16) + breeze * 0.5;
      const ay = sy + 9 + ((h1 >>> 4) % 13);
      c2d.fillStyle = (h0 & 4) ? gp.accent : gp.accent2;
      if (gp.kind === "cinder" || gp.kind === "astral" || gp.kind === "briar") {
        const pulse = 0.55 + 0.4 * Math.sin(t * 4.2 + r + c);
        c2d.globalAlpha = pulse;
        c2d.fillRect(ax, ay - Math.sin(t * 2 + c) * 1.2, 2.2, 2.2);
        c2d.globalAlpha = 1;
      } else {
        c2d.fillRect(ax, ay, 2.5, 2.2);
        c2d.fillStyle = gp.tip;
        c2d.fillRect(ax + 0.6, ay + 0.5, 1.1, 1.1);
      }
    }

    // Particules/brins soulevés au passage du joueur
    if (prox > 0.25) {
      c2d.fillStyle = gp.fleck;
      const lift = pMoving ? Math.abs(Math.sin(t * 14 + c)) * 3.5 : 0.8;
      c2d.fillRect(Math.round(sx + 6 - rustle * 1.1), Math.round(sy + 12 - lift), 2, 3);
      c2d.fillRect(Math.round(sx + 23 + rustle * 1.1), Math.round(sy + 15 - lift * 0.8), 2, 3);
    }
  }

  function drawTallGrassForegroundBiome(c2d, sx, sy, r, c, biomeId, isTower, t, pDx, pDy, pMoving) {
    // Brins semi-transparents au premier plan devant les bottes du joueur dans T_GRASS
    const bid = resolveTerrainBiome(biomeId, isTower, null);
    const gp = GRASS_BIOME_PALETTES[bid] || GRASS_BIOME_PALETTES.prairie;
    const rustle = Math.sin(t * (pMoving ? 19 : 6) + c * 1.7 + r) * (pMoving ? 2.0 : 0.5);
    const breeze = Math.sin(t * 2.2 + c * 0.65 + r * 0.45) * 1.1;
    c2d.save();
    c2d.globalAlpha = 0.78;
    drawGrassBlade(c2d, sx + 7, sy + 29, 9, breeze - 2.6 - rustle, 1.7, gp.dark, gp.light);
    drawGrassBlade(c2d, sx + 11.5, sy + 30, 7.5, breeze - 1.5 - rustle * 0.8, 1.6, gp.mid, gp.tip);
    drawGrassBlade(c2d, sx + 20.5, sy + 30, 7.5, breeze + 1.5 + rustle * 0.8, 1.6, gp.mid, gp.tip);
    drawGrassBlade(c2d, sx + 25, sy + 29, 9, breeze + 2.6 + rustle, 1.7, gp.dark, gp.light);
    c2d.restore();
  }


  window._WE._wallHelpers = {
    WALL_BIOME_PALETTES, GRASS_BIOME_PALETTES,
    drawWallCastShadow, drawWallTileBiome, drawWallCanopyBiome,
    drawTallGrassTileBiome, drawTallGrassForegroundBiome
  };
})();
