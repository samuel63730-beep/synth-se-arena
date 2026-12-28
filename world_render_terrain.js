/* WORLD RENDER TERRAIN — SOLS, CHEMINS ORGANIQUES, LIQUIDES/GOUFFRES & PONTS (Lot 3C-2, extrait en Lot 3C-3) */
(() => {
  const ME = (typeof window !== "undefined" && window.MapEngine) || null;
  const MR = (typeof window !== "undefined" && window.MapRenderer) || (ME && ME.getMapRenderer ? ME.getMapRenderer() : null);
  const MEC = (ME && ME.CONSTANTS) || (MR && MR.CONSTANTS) || {};
  const UNIFIED_TILE = MEC.TILE_PX || 32;
  const {
    T_PATH, T_WALL, T_HAZARD, T_BRIDGE, T_CAMP, T_ALTAR, T_FOUNTAIN, T_PASSAGE
  } = window._WE;
  const TILE_PX = (window._WE && window._WE.TILE_PX) || UNIFIED_TILE;
  const HALF_TILE = TILE_PX * 0.5;

  function drawAtlasTile(c2d, key, dx, dy, dw, dh) {
    if (MR && typeof MR.drawAtlasSprite === "function") return MR.drawAtlasSprite(c2d, key, dx, dy, dw, dh);
    return Boolean(ME && ME.SpriteAtlas && ME.SpriteAtlas.drawTile && ME.SpriteAtlas.drawTile(c2d, key, dx, dy, dw, dh));
  }

  // LOT 3C-2 : SOLS PAR BIOME, CHEMINS ORGANIQUES, EAU/LAVE/GOUFFRES & PONTS (ZERO ALLOC)
  const HAZARD_BANK_PALETTES = {
    prairie:    { bank: "#c7b085", bankDeep: "#8f7754", bankHi: "#f3edc8", foam: "rgba(243, 237, 200, 0.64)", shimmer: "rgba(186, 245, 252, 0.44)", deep: "rgba(10, 82, 102, 0.22)", kind: "water" },
    foret:      { bank: "#4e3826", bankDeep: "#2c1e14", bankHi: "#2e5e3f", foam: "rgba(120, 196, 125, 0.44)", shimmer: "rgba(94, 163, 124, 0.34)", deep: "rgba(13, 44, 38, 0.36)", kind: "swamp" },
    marais:     { bank: "#4a3e31", bankDeep: "#241d17", bankHi: "#665b47", foam: "rgba(163, 230, 53, 0.40)", shimmer: "rgba(132, 204, 22, 0.28)", deep: "rgba(24, 42, 41, 0.44)", kind: "swamp" },
    desert:     { bank: "#c69b50", bankDeep: "#784c1e", bankHi: "#f5d796", foam: "rgba(224, 242, 254, 0.68)", shimmer: "rgba(56, 189, 248, 0.36)", deep: "rgba(12, 92, 112, 0.42)", kind: "river" },
    volcan:     { bank: "#3d3431", bankDeep: "#140d0c", bankHi: "#685e59", foam: "rgba(253, 186, 62, 0.72)",  shimmer: "rgba(249, 115, 22, 0.44)", deep: "rgba(153, 27, 17, 0.34)", kind: "lava" },
    glacier:    { bank: "#a8cde6", bankDeep: "#3a6d94", bankHi: "#eefaff", foam: "rgba(238, 250, 255, 0.82)", shimmer: "rgba(186, 230, 253, 0.46)", deep: "rgba(12, 63, 102, 0.44)", kind: "ice" },
    ruines:     { bank: "#423163", bankDeep: "#140b24", bankHi: "#8a70bd", foam: "rgba(192, 132, 252, 0.62)", shimmer: "rgba(168, 85, 247, 0.34)", deep: "rgba(16, 9, 36, 0.56)", kind: "arcane" },
    sanctuaire: { bank: "#a66d14", bankDeep: "#3d2207", bankHi: "#f5ce5c", foam: "rgba(254, 240, 138, 0.70)", shimmer: "rgba(254, 243, 199, 0.42)", deep: "rgba(11, 79, 108, 0.42)", kind: "sacred" },
    abime:      { bank: "#4a0b23", bankDeep: "#10030c", bankHi: "#b82552", foam: "rgba(251, 113, 133, 0.58)", shimmer: "rgba(244, 63, 94, 0.34)", deep: "rgba(8, 2, 10, 0.66)", kind: "abyss" },
    tower:      { bank: "#312c70", bankDeep: "#0a0821", bankHi: "#818cf8", foam: "rgba(129, 140, 248, 0.58)", shimmer: "rgba(165, 180, 252, 0.36)", deep: "rgba(5, 4, 13, 0.64)", kind: "astral" }
  };

  const BIOME_BRIDGE_THEMES = {
    prairie:    { deck: "#ae7d1c", deckHi: "#d3a536", deckDk: "#67381e", rail: "#67381e", railHi: "#d3a536", post: "#483f3b", cap: "#f3edc8", accent: "rgba(255, 250, 222, 0.18)", style: "wood" },
    foret:      { deck: "#69482e", deckHi: "#886141", deckDk: "#462f1e", rail: "#3a2417", railHi: "#886141", post: "#1d1a16", cap: "#5ca86b", accent: "rgba(78, 148, 88, 0.32)", style: "moss" },
    marais:     { deck: "#5c4230", deckHi: "#7a5b44", deckDk: "#38261c", rail: "#2e1f17", railHi: "#7a5b44", post: "#1a1410", cap: "#84cc16", accent: "rgba(132, 204, 22, 0.26)", style: "moss" },
    desert:     { deck: "#9c6b3b", deckHi: "#c69258", deckDk: "#5c3b1c", rail: "#4a2e14", railHi: "#d6a56c", post: "#2b190a", cap: "#f59e0b", accent: "rgba(245, 158, 11, 0.28)", style: "wood" },
    volcan:     { deck: "#685e59", deckHi: "#8c8179", deckDk: "#2e2524", rail: "#2e2524", railHi: "#aaa096", post: "#140d0c", cap: "#f97316", accent: "rgba(249, 115, 22, 0.36)", style: "iron" },
    glacier:    { deck: "#7ca1bf", deckHi: "#c7e2f5", deckDk: "#4b6e8f", rail: "#2d77ab", railHi: "#eefaff", post: "#112b45", cap: "#5fd4ff", accent: "rgba(199, 226, 245, 0.36)", style: "frost" },
    ruines:     { deck: "#6c519e", deckHi: "#b59ce6", deckDk: "#3b285e", rail: "#3b285e", railHi: "#b59ce6", post: "#140b24", cap: "#e879f9", accent: "rgba(216, 180, 254, 0.34)", style: "rune" },
    sanctuaire: { deck: "#c78d1e", deckHi: "#f5ce5c", deckDk: "#8c5a12", rail: "#6b440e", railHi: "#fef08a", post: "#3d2207", cap: "#fef08a", accent: "rgba(254, 243, 199, 0.34)", style: "gold" },
    abime:      { deck: "#6b1636", deckHi: "#c83760", deckDk: "#380b20", rail: "#2a0b1d", railHi: "#fb7185", post: "#10030c", cap: "#f43f5e", accent: "rgba(251, 113, 133, 0.36)", style: "obsidian" },
    tower:      { deck: "#3730a3", deckHi: "#6366f1", deckDk: "#211c4d", rail: "#f5b942", railHi: "#fde68a", post: "#0a0821", cap: "#38bdf8", accent: "rgba(245, 185, 66, 0.40)", style: "astral" }
  };

  function tileHash(r, c, salt) {
    let h = Math.imul((r | 0) + 374761393, 668265263) ^ Math.imul((c | 0) + 1274126177, 2246822519) ^ Math.imul((salt | 0) + 3266489917, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }

  function isPathTile(t) {
    return t === T_PATH || t === T_CAMP || t === T_ALTAR || t === T_BRIDGE || t === T_FOUNTAIN || t === T_PASSAGE;
  }

  function isHazardOrBridge(t) {
    return t === T_HAZARD || t === T_BRIDGE;
  }

  function traceRoundedBox(c2d, x, y, w, h, rTL, rTR, rBR, rBL) {
    c2d.beginPath();
    c2d.moveTo(x + rTL, y);
    c2d.lineTo(x + w - rTR, y);
    if (rTR > 0) c2d.quadraticCurveTo(x + w, y, x + w, y + rTR);
    c2d.lineTo(x + w, y + h - rBR);
    if (rBR > 0) c2d.quadraticCurveTo(x + w, y + h, x + w - rBR, y + h);
    c2d.lineTo(x + rBL, y + h);
    if (rBL > 0) c2d.quadraticCurveTo(x, y + h, x, y + h - rBL);
    c2d.lineTo(x, y + rTL);
    if (rTL > 0) c2d.quadraticCurveTo(x, y, x + rTL, y);
    c2d.closePath();
  }

  function fillRoundedBox(c2d, x, y, w, h, rTL, rTR, rBR, rBL) {
    if (MR && MR.fillRoundedBox) { MR.fillRoundedBox(c2d, x, y, w, h, rTL, rTR, rBR, rBL); return; }
    traceRoundedBox(c2d, x, y, w, h, rTL, rTR, rBR, rBL);
    c2d.fill();
  }

  function resolveTerrainBiome(biomeId, isTower, bankStyle) {
    if (isTower) return "tower";
    if (biomeId && HAZARD_BANK_PALETTES[biomeId]) return biomeId;
    if (bankStyle && bankStyle.kind) {
      if (bankStyle.kind === "swamp") return "foret";
      if (bankStyle.kind === "lava") return "volcan";
      if (bankStyle.kind === "ice") return "glacier";
      if (bankStyle.kind === "arcane") return "ruines";
      if (bankStyle.kind === "sacred") return "sanctuaire";
      if (bankStyle.kind === "abyss") return "abime";
      if (bankStyle.kind === "astral") return "tower";
    }
    return "prairie";
  }

  function drawFloorTileBiome(c2d, sx, sy, r, c, pal, biomeId, isTower, floorShift, tile) {
    const bid = resolveTerrainBiome(biomeId, isTower, null);
    const h0 = tileHash(r, c, 11 + floorShift * 3);
    const h1 = tileHash(r, c, 37 + floorShift * 7);
    const macro = tileHash(r >> 1, c >> 1, 5 + floorShift) & 7;

    // 1. Base continue (Lots 3D-2..3D-9 : tuiles atlas 16x16 Prairie..Tour d'Éveil + fallback procédural)
    const usedPrairieAtlas = (bid === "prairie") && drawAtlasTile(c2d, "world.prairie.floor", sx, sy, TILE_PX, TILE_PX);
    const usedForetAtlas = !usedPrairieAtlas && (bid === "foret") && drawAtlasTile(c2d, "world.foret.floor", sx, sy, TILE_PX, TILE_PX);
    const usedVolcanAtlas = !usedPrairieAtlas && !usedForetAtlas && (bid === "volcan") && drawAtlasTile(c2d, "world.volcan.floor", sx, sy, TILE_PX, TILE_PX);
    const usedGlacierAtlas = !usedPrairieAtlas && !usedForetAtlas && !usedVolcanAtlas && (bid === "glacier") && drawAtlasTile(c2d, "world.glacier.floor", sx, sy, TILE_PX, TILE_PX);
    const usedRuinesAtlas = !usedPrairieAtlas && !usedForetAtlas && !usedVolcanAtlas && !usedGlacierAtlas && (bid === "ruines") && drawAtlasTile(c2d, "world.ruines.floor", sx, sy, TILE_PX, TILE_PX);
    const usedSanctuaireAtlas = !usedPrairieAtlas && !usedForetAtlas && !usedVolcanAtlas && !usedGlacierAtlas && !usedRuinesAtlas && (bid === "sanctuaire") && drawAtlasTile(c2d, "world.sanctuaire.floor", sx, sy, TILE_PX, TILE_PX);
    const usedAbimeAtlas = !usedPrairieAtlas && !usedForetAtlas && !usedVolcanAtlas && !usedGlacierAtlas && !usedRuinesAtlas && !usedSanctuaireAtlas && (bid === "abime") && drawAtlasTile(c2d, "world.abime.floor", sx, sy, TILE_PX, TILE_PX);
    const usedTowerAtlas = !usedPrairieAtlas && !usedForetAtlas && !usedVolcanAtlas && !usedGlacierAtlas && !usedRuinesAtlas && !usedSanctuaireAtlas && !usedAbimeAtlas && (bid === "tower") && drawAtlasTile(c2d, "world.tower.floor", sx, sy, TILE_PX, TILE_PX);
    if (!usedPrairieAtlas && !usedForetAtlas && !usedVolcanAtlas && !usedGlacierAtlas && !usedRuinesAtlas && !usedSanctuaireAtlas && !usedAbimeAtlas && !usedTowerAtlas) {
      c2d.fillStyle = pal.floor;
      c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
    }

    // 2. Variation organique douce par nappes 2x2 (sans casser la lisibilité des sprites)
    if (usedPrairieAtlas) {
      if (macro < 2) {
        c2d.fillStyle = "rgba(103, 145, 77, 0.13)";
        c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
      } else if (macro === 6) {
        c2d.fillStyle = "rgba(220, 227, 133, 0.12)";
        c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
      } else if ((h0 & 3) === 0) {
        c2d.fillStyle = (h0 & 4) ? "rgba(103, 145, 77, 0.14)" : "rgba(220, 227, 133, 0.14)";
        const ox = 4 + (h0 % 8), oy = 4 + ((h0 >>> 4) % 8);
        fillRoundedBox(c2d, sx + ox, sy + oy, 12, 10, 4, 4, 4, 4);
      }
    } else if (usedForetAtlas) {
      if (macro < 2) {
        c2d.fillStyle = "rgba(13, 31, 25, 0.18)";
        c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
      } else if (macro === 6) {
        c2d.fillStyle = "rgba(48, 125, 82, 0.13)";
        c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
      } else if ((h0 & 3) === 0) {
        c2d.fillStyle = (h0 & 4) ? "rgba(13, 31, 25, 0.15)" : "rgba(78, 148, 88, 0.12)";
        const ox = 4 + (h0 % 8), oy = 4 + ((h0 >>> 4) % 8);
        fillRoundedBox(c2d, sx + ox, sy + oy, 12, 10, 4, 4, 4, 4);
      }
    } else if (usedVolcanAtlas) {
      if (macro < 2) {
        c2d.fillStyle = "rgba(20, 13, 12, 0.20)";
        c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
      } else if (macro === 6) {
        c2d.fillStyle = "rgba(104, 94, 89, 0.11)";
        c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
      } else if ((h0 & 3) === 0) {
        c2d.fillStyle = (h0 & 4) ? "rgba(20, 13, 12, 0.16)" : "rgba(74, 65, 62, 0.13)";
        const ox = 4 + (h0 % 8), oy = 4 + ((h0 >>> 4) % 8);
        fillRoundedBox(c2d, sx + ox, sy + oy, 12, 10, 4, 4, 4, 4);
      }
    } else if (usedGlacierAtlas) {
      if (macro < 2) {
        c2d.fillStyle = "rgba(25, 76, 117, 0.14)";
        c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
      } else if (macro === 6) {
        c2d.fillStyle = "rgba(238, 250, 255, 0.14)";
        c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
      } else if ((h0 & 3) === 0) {
        c2d.fillStyle = (h0 & 4) ? "rgba(92, 132, 168, 0.13)" : "rgba(216, 237, 250, 0.14)";
        const ox = 4 + (h0 % 8), oy = 4 + ((h0 >>> 4) % 8);
        fillRoundedBox(c2d, sx + ox, sy + oy, 12, 10, 4, 4, 4, 4);
      }
    } else if (usedRuinesAtlas) {
      if (macro < 2) {
        c2d.fillStyle = "rgba(20, 11, 36, 0.20)";
        c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
      } else if (macro === 6) {
        c2d.fillStyle = "rgba(94, 70, 138, 0.12)";
        c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
      } else if ((h0 & 3) === 0) {
        c2d.fillStyle = (h0 & 4) ? "rgba(20, 11, 36, 0.16)" : "rgba(138, 112, 189, 0.10)";
        const ox = 4 + (h0 % 8), oy = 4 + ((h0 >>> 4) % 8);
        fillRoundedBox(c2d, sx + ox, sy + oy, 12, 10, 4, 4, 4, 4);
      }
    } else if (usedSanctuaireAtlas) {
      if (macro < 2) {
        c2d.fillStyle = "rgba(41, 30, 15, 0.22)";
        c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
      } else if (macro === 6) {
        c2d.fillStyle = "rgba(212, 155, 36, 0.10)";
        c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
      } else if ((h0 & 3) === 0) {
        c2d.fillStyle = (h0 & 4) ? "rgba(41, 30, 15, 0.16)" : "rgba(245, 206, 92, 0.09)";
        const ox = 4 + (h0 % 8), oy = 4 + ((h0 >>> 4) % 8);
        fillRoundedBox(c2d, sx + ox, sy + oy, 12, 10, 4, 4, 4, 4);
      }
    } else if (usedAbimeAtlas) {
      if (macro < 2) {
        c2d.fillStyle = "rgba(10, 2, 10, 0.22)";
        c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
      } else if (macro === 6) {
        c2d.fillStyle = "rgba(125, 20, 56, 0.11)";
        c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
      } else if ((h0 & 3) === 0) {
        c2d.fillStyle = (h0 & 4) ? "rgba(10, 2, 10, 0.16)" : "rgba(184, 37, 82, 0.09)";
        const ox = 4 + (h0 % 8), oy = 4 + ((h0 >>> 4) % 8);
        fillRoundedBox(c2d, sx + ox, sy + oy, 12, 10, 4, 4, 4, 4);
      }
    } else if (usedTowerAtlas) {
      if (macro < 2) {
        c2d.fillStyle = "rgba(10, 8, 33, 0.22)";
        c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
      } else if (macro === 6) {
        c2d.fillStyle = "rgba(75, 70, 153, 0.12)";
        c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
      } else if ((h0 & 3) === 0) {
        c2d.fillStyle = (h0 & 4) ? "rgba(10, 8, 33, 0.16)" : "rgba(129, 140, 248, 0.09)";
        const ox = 4 + (h0 % 8), oy = 4 + ((h0 >>> 4) % 8);
        fillRoundedBox(c2d, sx + ox, sy + oy, 12, 10, 4, 4, 4, 4);
      }
    } else if (macro < 3) {
      c2d.fillStyle = pal.floorAlt;
      c2d.globalAlpha = 0.42;
      c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
      c2d.globalAlpha = 1;
    } else if ((h0 & 3) === 0) {
      c2d.fillStyle = pal.floorAlt;
      const ox = 2 + (h0 % 9), oy = 2 + ((h0 >>> 4) % 9);
      const ow = 14 + ((h0 >>> 8) % 9), oh = 12 + ((h0 >>> 12) % 9);
      fillRoundedBox(c2d, sx + ox, sy + oy, ow, oh, 5, 5, 5, 5);
    }

    if (tile === T_WALL || tile === T_HAZARD || tile === T_BRIDGE) return;

    const dx = 4 + (h1 % 18);
    const dy = 4 + ((h1 >>> 5) % 18);
    const kind = (h1 >>> 10) & 15;

    if (bid === "prairie") {
      // Micro-détails pixel-art discrets harmonisés Village 3D-1 (lisibilité optimale des monstres/objets)
      if (kind < 4) {
        c2d.fillStyle = "rgba(55, 109, 80, 0.42)";
        c2d.fillRect(sx + dx, sy + dy + 2, 2, 2);
        c2d.fillRect(sx + dx + 4, sy + dy + 2, 2, 2);
        c2d.fillStyle = "rgba(103, 145, 77, 0.65)";
        c2d.fillRect(sx + dx + 2, sy + dy, 2, 4);
        c2d.fillStyle = "rgba(220, 227, 133, 0.55)";
        c2d.fillRect(sx + dx + 2, sy + dy - 1, 2, 2);
      } else if (kind === 5) {
        // Petite fleur champêtre sobre (harmonie Village)
        c2d.fillStyle = "rgba(55, 109, 80, 0.72)";
        c2d.fillRect(sx + dx + 1, sy + dy + 2, 2, 2);
        c2d.fillStyle = (h0 & 1) ? "#fffade" : ((h0 & 2) ? "#fde047" : "#f9a8d4");
        c2d.fillRect(sx + dx, sy + dy, 3, 2);
      } else if (kind === 7) {
        // Petit galet clair discret
        c2d.fillStyle = "rgba(72, 63, 59, 0.24)";
        c2d.fillRect(sx + dx, sy + dy + 2, 4, 2);
        c2d.fillStyle = "#b8b29e";
        c2d.fillRect(sx + dx, sy + dy, 4, 2);
        c2d.fillStyle = "rgba(243, 237, 200, 0.65)";
        c2d.fillRect(sx + dx + 1, sy + dy, 2, 1);
      }
    } else if (bid === "foret") {
      // Micro-détails sous-bois pixel-art discrets (lisibilité optimale des monstres/objets)
      if (kind < 3) {
        // Touffe de mousse / jeune fougère
        c2d.fillStyle = "rgba(17, 53, 36, 0.72)";
        c2d.fillRect(sx + dx, sy + dy + 2, 6, 2);
        c2d.fillStyle = "rgba(55, 148, 94, 0.72)";
        c2d.fillRect(sx + dx + 1, sy + dy, 2, 3);
        c2d.fillRect(sx + dx + 4, sy + dy + 1, 2, 2);
        c2d.fillStyle = "rgba(120, 196, 125, 0.55)";
        c2d.fillRect(sx + dx + 1, sy + dy, 1, 1);
      } else if (kind === 4) {
        // Humus / feuilles mortes humides
        c2d.fillStyle = "rgba(70, 49, 32, 0.72)";
        c2d.fillRect(sx + dx, sy + dy + 1, 4, 2);
        c2d.fillStyle = "rgba(135, 104, 75, 0.58)";
        c2d.fillRect(sx + dx + 1, sy + dy, 3, 1.5);
      } else if (kind === 6) {
        // Micro-champignon des bois discret
        c2d.fillStyle = "rgba(13, 31, 25, 0.40)";
        c2d.fillRect(sx + dx, sy + dy + 3, 4, 1.5);
        c2d.fillStyle = "#e6dcc5";
        c2d.fillRect(sx + dx + 1.5, sy + dy + 2, 1.5, 2);
        c2d.fillStyle = (h0 & 1) ? "#c96f3b" : "#b85a3a";
        c2d.fillRect(sx + dx, sy + dy, 4.5, 2);
      }
    } else if (bid === "volcan") {
      // Micro-détails volcaniques discrets (fissures/braises/éclats basaltiques sans nuire aux sprites)
      if (kind < 3) {
        c2d.fillStyle = "rgba(20, 13, 12, 0.78)";
        c2d.fillRect(sx + dx, sy + dy, 6, 1.5);
        c2d.fillRect(sx + dx + 5, sy + dy + 1, 1.5, 3.5);
        if (kind === 0) {
          c2d.fillStyle = "rgba(249, 115, 22, 0.52)";
          c2d.fillRect(sx + dx + 2, sy + dy + 0.5, 3, 1);
          c2d.fillStyle = "rgba(253, 186, 62, 0.65)";
          c2d.fillRect(sx + dx + 5, sy + dy + 1.5, 1.2, 1.5);
        }
      } else if (kind === 4) {
        // Éclat basaltique / cendre claire
        c2d.fillStyle = "rgba(20, 13, 12, 0.55)";
        c2d.fillRect(sx + dx, sy + dy + 2, 4, 2);
        c2d.fillStyle = "#685e59";
        c2d.fillRect(sx + dx, sy + dy, 4, 2);
        c2d.fillStyle = "rgba(170, 160, 150, 0.55)";
        c2d.fillRect(sx + dx + 1, sy + dy, 2, 1);
      } else if (kind === 6) {
        // Braise isolée discrète
        c2d.fillStyle = "rgba(153, 27, 17, 0.50)";
        c2d.fillRect(sx + dx, sy + dy, 3, 2);
        c2d.fillStyle = "rgba(253, 186, 62, 0.65)";
        c2d.fillRect(sx + dx + 1, sy + dy, 1.5, 1.2);
      }
    } else if (bid === "glacier") {
      // Micro-détails glaciaires discrets (congères/cristaux/fissures sans nuire aux sprites)
      if (kind < 4) {
        c2d.fillStyle = "rgba(216, 237, 250, 0.28)";
        fillRoundedBox(c2d, sx + Math.max(2, dx - 2), sy + dy, 10, 3.5, 2, 2, 2, 2);
        c2d.fillStyle = "rgba(92, 132, 168, 0.20)";
        c2d.fillRect(sx + Math.max(3, dx - 1), sy + dy + 3.2, 8, 1);
      } else if (kind < 7) {
        c2d.fillStyle = "rgba(100, 188, 230, 0.56)";
        c2d.fillRect(sx + dx + 1.5, sy + dy, 1.2, 4.2);
        c2d.fillRect(sx + dx, sy + dy + 1.5, 4.2, 1.2);
        c2d.fillStyle = "rgba(238, 250, 255, 0.88)";
        c2d.fillRect(sx + dx + 1.5, sy + dy + 1.5, 1.2, 1.2);
      } else if (kind === 7) {
        c2d.fillStyle = "rgba(25, 76, 117, 0.30)";
        c2d.fillRect(sx + dx, sy + dy, 6, 1);
        c2d.fillRect(sx + dx + 5, sy + dy + 1, 4, 1);
      }
    } else if (bid === "ruines") {
      // Micro-détails ruines antiques discrets (dalles brisées, lichen arcanique, fragments runiques sans nuire aux sprites)
      if (kind < 4) {
        c2d.fillStyle = "rgba(20, 11, 36, 0.42)";
        c2d.fillRect(sx + dx, sy + dy, 7, 1.4);
        c2d.fillRect(sx + dx, sy + dy, 1.4, 5.5);
        c2d.fillStyle = "rgba(181, 156, 230, 0.18)";
        c2d.fillRect(sx + dx + 1.4, sy + dy + 1.4, 5.5, 1);
      } else if (kind === 4 || kind === 5) {
        c2d.fillStyle = "rgba(138, 112, 189, 0.30)";
        c2d.fillRect(sx + dx, sy + dy, 3, 1.8);
        c2d.fillRect(sx + dx + 2, sy + dy + 1.8, 2.5, 1.8);
      } else if (kind === 6) {
        c2d.fillStyle = "rgba(192, 132, 252, 0.30)";
        c2d.fillRect(sx + dx, sy + dy + 1.5, 4.2, 1.1);
        c2d.fillRect(sx + dx + 1.5, sy + dy, 1.1, 4.2);
        c2d.fillStyle = "rgba(232, 121, 249, 0.48)";
        c2d.fillRect(sx + dx + 1.5, sy + dy + 1.5, 1.1, 1.1);
      }
    } else if (bid === "sanctuaire") {
      // Micro-détails marbre/grès doré discrets (veines d'or fin, poussière solaire, éclat travertin sans gêner les sprites)
      if (kind < 4) {
        c2d.fillStyle = "rgba(41, 30, 15, 0.36)";
        c2d.fillRect(sx + dx, sy + dy + 1.3, 7.5, 1.1);
        c2d.fillStyle = "rgba(245, 206, 92, 0.18)";
        c2d.fillRect(sx + dx, sy + dy, 7.5, 1.2);
      } else if (kind === 4 || kind === 5) {
        c2d.fillStyle = "rgba(245, 206, 92, 0.48)";
        c2d.fillRect(sx + dx, sy + dy, 2.2, 1.3);
        c2d.fillStyle = "rgba(254, 243, 199, 0.52)";
        c2d.fillRect(sx + dx + 4, sy + dy + 2.5, 1.6, 1.3);
      } else if (kind === 6) {
        c2d.fillStyle = "rgba(41, 30, 15, 0.28)";
        c2d.fillRect(sx + dx, sy + dy + 1.4, 3.8, 1.5);
        c2d.fillStyle = "rgba(199, 141, 30, 0.56)";
        c2d.fillRect(sx + dx, sy + dy, 3.6, 1.4);
      }
    } else if (bid === "abime") {
      // Micro-détails obsidienne/cramoisis discrets (fissures fines, éclats vitreux, braise abyssale sans gêner les sprites)
      if (kind < 4) {
        c2d.fillStyle = "rgba(8, 2, 10, 0.52)";
        c2d.fillRect(sx + dx, sy + dy, 6.5, 1.3);
        c2d.fillRect(sx + dx + 3.5, sy + dy + 1.3, 3.5, 1.2);
        c2d.fillStyle = "rgba(244, 63, 94, 0.34)";
        c2d.fillRect(sx + dx + 1, sy + dy + 0.4, 3.8, 0.8);
      } else if (kind === 4 || kind === 5) {
        c2d.fillStyle = "rgba(16, 3, 12, 0.45)";
        c2d.fillRect(sx + dx, sy + dy + 1.5, 3.8, 1.5);
        c2d.fillStyle = "#4a0b23";
        c2d.fillRect(sx + dx, sy + dy, 3.6, 2.2);
        c2d.fillStyle = "rgba(244, 114, 149, 0.38)";
        c2d.fillRect(sx + dx, sy + dy, 1.8, 1);
      } else if (kind === 6) {
        c2d.fillStyle = "rgba(192, 132, 252, 0.36)";
        c2d.fillRect(sx + dx, sy + dy, 1.8, 1.8);
      }
    } else if (bid === "tower") {
      if (kind < 3) {
        // Dalle runique astrale gravée (sobre, non intrusive)
        c2d.strokeStyle = (kind === 0) ? "rgba(245, 185, 66, 0.16)" : "rgba(129, 140, 248, 0.18)";
        c2d.lineWidth = 1;
        c2d.strokeRect(sx + 6.5, sy + 6.5, TILE_PX - 13, TILE_PX - 13);
        if (kind === 0) {
          c2d.fillStyle = "rgba(245, 185, 66, 0.24)";
          c2d.fillRect(sx + 15, sy + 15, 2, 2);
        }
      } else if (kind === 3 || kind === 4) {
        // Angle de pierre polie
        c2d.fillStyle = "rgba(165, 180, 252, 0.15)";
        c2d.fillRect(sx + dx, sy + dy, 5, 1);
        c2d.fillRect(sx + dx, sy + dy, 1, 5);
      } else if (kind === 5 || kind === 6) {
        // Poussière stellaire
        c2d.fillStyle = "rgba(199, 210, 254, 0.36)";
        c2d.fillRect(sx + dx, sy + dy, 1.5, 1.5);
        c2d.fillStyle = "rgba(253, 224, 71, 0.28)";
        c2d.fillRect(sx + ((dx + 9) % 24) + 3, sy + ((dy + 7) % 24) + 3, 1.2, 1.2);
      }
    }
  }

  function drawHazardTileAuto(c2d, sx, sy, r, c, t, pal, bankStyle, floorColor, nTile, sTile, wTile, eTile, nwTile, neTile, swTile, seTile, biomeId) {
    const bid = resolveTerrainBiome(biomeId, false, bankStyle);
    const bs = bankStyle || HAZARD_BANK_PALETTES[bid] || HAZARD_BANK_PALETTES.prairie;
    const expN = !isHazardOrBridge(nTile);
    const expS = !isHazardOrBridge(sTile);
    const expW = !isHazardOrBridge(wTile);
    const expE = !isHazardOrBridge(eTile);
    const rTL = (expN && expW) ? 8 : 0;
    const rTR = (expN && expE) ? 8 : 0;
    const rBR = (expS && expE) ? 8 : 0;
    const rBL = (expS && expW) ? 8 : 0;
    const bankN = 5;
    const bankSide = 3.5;
    const h = tileHash(r, c, 91);

    c2d.save();
    traceRoundedBox(c2d, sx, sy, TILE_PX, TILE_PX, rTL, rTR, rBR, rBL);
    c2d.clip();

    // 1. Fond liquide / gouffre (Lots 3D-2..3D-7 : base atlas Prairie / Forêt / Volcan / Glacier / Ruines / Sanctuaire)
    const hazAtlasKey = (bid === "prairie") ? "world.prairie.hazard" : ((bid === "foret") ? "world.foret.hazard" : ((bid === "volcan") ? "world.volcan.hazard" : ((bid === "glacier") ? "world.glacier.hazard" : ((bid === "ruines") ? "world.ruines.hazard" : ((bid === "sanctuaire") ? "world.sanctuaire.hazard" : ((bid === "abime") ? "world.abime.hazard" : ((bid === "tower") ? "world.tower.hazard" : null)))))));
    const usedAtlasWater = Boolean(hazAtlasKey) && drawAtlasTile(c2d, hazAtlasKey, sx, sy, TILE_PX, TILE_PX);
    if (!usedAtlasWater) {
      c2d.fillStyle = pal.hazard;
      c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
    }

    // Profondeur subtile loin des rives ou ombre interne
    c2d.fillStyle = bs.deep || "rgba(0, 0, 0, 0.24)";
    if (!expN && !expS && !expW && !expE) {
      c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
    } else {
      const dX = expW ? sx + bankSide + 3 : sx;
      const dY = expN ? sy + bankN + 3 : sy;
      const dW = (expE ? sx + TILE_PX - bankSide - 3 : sx + TILE_PX) - dX;
      const dH = (expS ? sy + TILE_PX - bankSide - 3 : sy + TILE_PX) - dY;
      if (dW > 2 && dH > 2) fillRoundedBox(c2d, dX, dY, dW, dH, 4, 4, 4, 4);
    }

    // 2. Animations & reflets propres à chacun des 8 biomes
    const phase = (h & 63) * 0.1;
    const waveX = Math.sin(t * 2.3 + r * 0.8 + c * 0.6) * 2.6;
    const pulse = 0.5 + 0.5 * Math.sin(t * 3.1 + phase);

    if (bid === "volcan") {
      // Lave incandescente (3D-4) : flux magma 4 temps sur base world.volcan.hazard + bulles incandescentes
      const wf = Math.floor(t * 1.8) & 3;
      const dyFlow = (wf * 8) & 31;
      const dxFlow = (wf & 1) * 2;
      c2d.fillStyle = "rgba(249, 115, 22, 0.24)";
      c2d.fillRect(sx, sy + dyFlow, TILE_PX, 4);
      c2d.fillStyle = "rgba(153, 27, 17, 0.24)";
      c2d.fillRect(sx, sy + ((dyFlow + 16) & 31), TILE_PX, 4);
      c2d.fillStyle = "rgba(253, 186, 62, 0.56)";
      c2d.fillRect(sx + ((4 + dxFlow + (h & 7)) % 22), sy + ((dyFlow + 3) % 27), 7, 2);
      c2d.fillStyle = "rgba(254, 240, 138, 0.68)";
      c2d.fillRect(sx + ((14 - dxFlow + ((h >>> 3) & 7)) % 23), sy + ((dyFlow + 15) % 27), 5, 2);
      if ((h & 3) === 0) {
        const bx = Math.round(sx + 7 + (h % 15));
        const by = Math.round(sy + 8 + ((h >>> 4) % 14));
        const br = 1.3 + pulse * 1.3;
        c2d.fillStyle = "rgba(153, 27, 17, 0.55)";
        c2d.beginPath(); c2d.arc(bx, by + 0.8, br + 0.8, 0, Math.PI * 2); c2d.fill();
        c2d.fillStyle = "rgba(254, 240, 138, 0.82)";
        c2d.beginPath(); c2d.arc(bx, by, br, 0, Math.PI * 2); c2d.fill();
      }
    } else if (bid === "glacier") {
      // Eau glaciale / banquise (3D-5) : courant froid 4 temps sur world.glacier.hazard + plaques de glace & reflets cristallins
      const wf = Math.floor(t * 2.0) & 3;
      const dxIce = (wf * 6) & 31;
      const dyIce = (wf & 1) * 2;
      c2d.fillStyle = "rgba(60, 162, 207, 0.22)";
      c2d.fillRect(sx + ((4 + dxIce + (h & 7)) % 22), sy + 6 + dyIce, 8, 2);
      c2d.fillStyle = "rgba(220, 245, 255, 0.34)";
      c2d.fillRect(sx + ((14 - (wf * 4) + ((h >>> 3) & 7) + 32) % 23), sy + 18 - dyIce, 6, 2);
      c2d.fillStyle = "rgba(220, 245, 255, 0.20)";
      c2d.beginPath();
      c2d.moveTo(sx + 5, sy + 24);
      c2d.lineTo(sx + 17, sy + 7);
      c2d.lineTo(sx + 22, sy + 7);
      c2d.lineTo(sx + 10, sy + 24);
      c2d.closePath();
      c2d.fill();
      if ((h & 3) === 0) {
        const ix = sx + 8 + (h % 13), iy = sy + 9 + ((h >>> 4) % 12);
        c2d.fillStyle = `rgba(238, 250, 255, ${(0.34 + pulse * 0.42).toFixed(2)})`;
        c2d.fillRect(ix, iy + 1, 4, 1.2);
        c2d.fillRect(ix + 1.4, iy, 1.2, 3.4);
      }
    } else if (bid === "ruines") {
      // Gouffre arcanique (3D-6) : flux éthéré 4 temps sur world.ruines.hazard + volutes runiques & braises violettes
      const wf = Math.floor(t * 2.1) & 3;
      const dyArc = (wf * 7) & 31;
      const dxArc = (wf & 1) * 2;
      c2d.fillStyle = "rgba(91, 33, 182, 0.26)";
      c2d.fillRect(sx, sy + dyArc, TILE_PX, 3.5);
      c2d.fillStyle = "rgba(16, 9, 36, 0.28)";
      c2d.fillRect(sx, sy + ((dyArc + 16) & 31), TILE_PX, 3.5);
      c2d.fillStyle = "rgba(192, 132, 252, 0.34)";
      fillRoundedBox(c2d, sx + 4 + waveX * 0.8 + dxArc * 0.5, sy + 9, 13, 2.4, 2, 2, 2, 2);
      c2d.fillStyle = "rgba(168, 85, 247, 0.28)";
      fillRoundedBox(c2d, sx + 11 - waveX * 0.8, sy + 20, 12, 2.2, 2, 2, 2, 2);
      if ((h & 1) === 0) {
        const my = sy + 23 - ((t * 6.5 + (h & 15)) % 15);
        c2d.fillStyle = `rgba(232, 121, 249, ${(0.38 + pulse * 0.44).toFixed(2)})`;
        c2d.fillRect(Math.round(sx + 7 + (h % 16)), Math.round(my), 2, 2);
      }
    } else if (bid === "abime") {
      // Vide abyssal (3D-8) : faille cramoisie animée 4 temps sur world.abime.hazard + dérives pourpres & braises
      const wf = Math.floor(t * 2.3) & 3;
      const dyAb = (wf * 8) & 31;
      const dxAb = (wf & 1) * 2;
      c2d.fillStyle = "rgba(110, 13, 46, 0.28)";
      c2d.fillRect(sx, sy + dyAb, TILE_PX, 3.5);
      c2d.fillStyle = "rgba(8, 2, 10, 0.34)";
      c2d.fillRect(sx, sy + ((dyAb + 16) & 31), TILE_PX, 3.5);
      c2d.fillStyle = `rgba(244, 63, 94, ${(0.28 + pulse * 0.26).toFixed(2)})`;
      fillRoundedBox(c2d, sx + 4 + waveX * 0.7 + dxAb * 0.5, sy + 10, 13, 2, 2, 2, 2, 2);
      c2d.fillStyle = "rgba(184, 37, 82, 0.32)";
      fillRoundedBox(c2d, sx + 11 - waveX * 0.7, sy + 20, 11, 1.8, 2, 2, 2, 2);
      if ((h & 1) === 0) {
        const ey = sy + 24 - ((t * 7.2 + (h & 15)) % 16);
        c2d.fillStyle = `rgba(253, 164, 175, ${(0.38 + pulse * 0.46).toFixed(2)})`;
        c2d.fillRect(Math.round(sx + 6 + (h % 18)), Math.round(ey), 2, 2);
      }
    } else if (bid === "tower") {
      // Gouffre astral (3D-9) : dérive cosmique 4 temps sur world.tower.hazard + brume indigo & étoiles scintillantes
      const wf = Math.floor(t * 2.2) & 3;
      const dyTw = (wf * 8) & 31;
      const dxTw = (wf & 1) * 2;
      c2d.fillStyle = "rgba(49, 46, 129, 0.24)";
      c2d.fillRect(sx, sy + dyTw, TILE_PX, 3.5);
      c2d.fillStyle = "rgba(5, 4, 13, 0.30)";
      c2d.fillRect(sx, sy + ((dyTw + 16) & 31), TILE_PX, 3.5);
      c2d.fillStyle = `rgba(129, 140, 248, ${(0.20 + pulse * 0.18).toFixed(2)})`;
      fillRoundedBox(c2d, sx + 4 + waveX * 0.7 + dxTw * 0.5, sy + 11, 15, 3, 2, 2, 2, 2);
      for (let i = 0; i < 3; i++) {
        const sh = tileHash(r, c, 200 + i * 17);
        const stx = sx + 5 + (sh % 22);
        const sty = sy + 6 + ((sh >>> 5) % 20);
        const tw = 0.28 + 0.65 * (0.5 + 0.5 * Math.sin(t * (2.2 + i * 0.9) + (sh & 31)));
        c2d.fillStyle = (i === 0) ? `rgba(253, 230, 138, ${tw.toFixed(2)})` : `rgba(199, 210, 254, ${tw.toFixed(2)})`;
        c2d.fillRect(stx, sty, i === 0 ? 1.8 : 1.3, i === 0 ? 1.8 : 1.3);
      }
    } else if (bid === "prairie") {
      // Eau de Prairie (3D-2) : animation pixel-art fluide 4 temps harmonisée Village 3D-1
      const wf = Math.floor(t * 2.6) & 3;
      const dyFlow = (wf * 8) & 31;
      const dxFlow = (wf & 1) * 2;
      c2d.fillStyle = "rgba(9, 202, 213, 0.18)";
      c2d.fillRect(sx, sy + dyFlow, TILE_PX, 4);
      c2d.fillStyle = "rgba(10, 82, 102, 0.14)";
      c2d.fillRect(sx, sy + ((dyFlow + 16) & 31), TILE_PX, 4);
      c2d.fillStyle = "rgba(243, 237, 200, 0.44)";
      c2d.fillRect(sx + ((4 + dxFlow + (h & 7)) % 24), sy + ((dyFlow + 2) % 28), 6, 2);
      c2d.fillStyle = "rgba(186, 245, 252, 0.48)";
      c2d.fillRect(sx + ((16 - dxFlow + ((h >>> 3) & 7)) % 24), sy + ((dyFlow + 14) % 28), 6, 2);
      c2d.fillStyle = "rgba(255, 250, 222, 0.36)";
      c2d.fillRect(sx + ((10 + dxFlow + ((h >>> 6) & 7)) % 24), sy + ((dyFlow + 22) % 28), 4, 2);
    } else if (bid === "foret") {
      // Eau marécageuse de Forêt Sombre (3D-3) : courant lent 4 temps + nénuphars pixel-art
      const wf = Math.floor(t * 1.9) & 3;
      const dyFlow = (wf * 8) & 31;
      const dxFlow = (wf & 1) * 2;
      c2d.fillStyle = "rgba(44, 122, 100, 0.18)";
      c2d.fillRect(sx, sy + dyFlow, TILE_PX, 4);
      c2d.fillStyle = "rgba(13, 44, 38, 0.22)";
      c2d.fillRect(sx, sy + ((dyFlow + 16) & 31), TILE_PX, 4);
      c2d.fillStyle = "rgba(120, 196, 125, 0.34)";
      c2d.fillRect(sx + ((5 + dxFlow + (h & 7)) % 23), sy + ((dyFlow + 4) % 27), 5, 2);
      c2d.fillStyle = "rgba(94, 163, 124, 0.38)";
      c2d.fillRect(sx + ((15 - dxFlow + ((h >>> 3) & 7)) % 23), sy + ((dyFlow + 17) % 27), 5, 2);
      if ((h & 3) === 0 && !expN && !expS) {
        // Nénuphar flottant doucement + bouton floral rare
        const lx = Math.round(sx + 8 + (h % 11) + Math.sin(t * 1.3 + phase) * 0.8);
        const ly = Math.round(sy + 9 + ((h >>> 4) % 11));
        c2d.fillStyle = "rgba(13, 31, 25, 0.42)";
        c2d.fillRect(lx, ly + 4, 8, 2);
        c2d.fillStyle = "#1f6343";
        c2d.fillRect(lx, ly + 1, 8, 4);
        c2d.fillRect(lx + 1, ly, 6, 5);
        c2d.fillStyle = "#37945e";
        c2d.fillRect(lx + 1, ly + 1, 5, 2);
        c2d.fillStyle = "#113d37";
        c2d.fillRect(lx + 6, ly + 2, 2, 1); // encoche du nénuphar
        if ((h & 12) === 0) {
          c2d.fillStyle = "#e6dcc5";
          c2d.fillRect(lx + 3, ly, 2, 2);
        }
      }
    } else {
      // Bassin d'eau sacrée Sanctuaire Doré (3D-7) : flux 4 temps turquoise/or + caustiques & éclats solaires
      const wf = Math.floor(t * 2.2) & 3;
      const dySac = (wf * 8) & 31;
      const dxSac = (wf & 1) * 2;
      c2d.fillStyle = "rgba(56, 189, 248, 0.22)";
      c2d.fillRect(sx, sy + dySac, TILE_PX, 3.5);
      c2d.fillStyle = "rgba(11, 79, 108, 0.22)";
      c2d.fillRect(sx, sy + ((dySac + 16) & 31), TILE_PX, 3.5);
      c2d.fillStyle = "rgba(254, 240, 138, 0.42)";
      c2d.fillRect(sx + ((4 + dxSac + (h & 7)) % 24), sy + ((dySac + 3) % 28), 6, 1.8);
      c2d.fillStyle = "rgba(186, 230, 253, 0.46)";
      c2d.fillRect(sx + ((15 - dxSac + ((h >>> 3) & 7)) % 24), sy + ((dySac + 15) % 28), 6, 1.8);
      if ((h & 1) === 0) {
        c2d.fillStyle = `rgba(254, 243, 199, ${(0.38 + pulse * 0.46).toFixed(2)})`;
        c2d.fillRect(sx + 8 + (h % 15), sy + 9 + ((h >>> 4) % 13), 2, 2);
      }
    }

    // 3. Berges en relief 2.5D (rive nord plus haute + ombre portée sur la surface)
    if (expN) {
      c2d.fillStyle = "rgba(0, 0, 0, 0.24)";
      c2d.fillRect(sx, sy + bankN, TILE_PX, 2.5);
      c2d.fillStyle = bs.bank;
      c2d.fillRect(sx, sy, TILE_PX, bankN);
      c2d.fillStyle = (bid === "prairie") ? "#67914d" : ((bid === "foret") ? "#2e5e3f" : ((bid === "volcan") ? "#685e59" : ((bid === "glacier") ? "#eefaff" : ((bid === "ruines") ? "#8a70bd" : ((bid === "sanctuaire") ? "#f5ce5c" : ((bid === "abime") ? "#b82552" : ((bid === "tower") ? "#818cf8" : (bs.bankHi || bs.bank))))))));
      c2d.fillRect(sx, sy, TILE_PX, (bid === "prairie" || bid === "foret" || bid === "volcan" || bid === "glacier" || bid === "ruines" || bid === "sanctuaire" || bid === "abime" || bid === "tower") ? 2 : 1.2);
      c2d.fillStyle = bs.bankDeep;
      c2d.fillRect(sx, sy + bankN - 1.5, TILE_PX, 1.5);
    }
    if (expS) {
      c2d.fillStyle = bs.bank;
      c2d.fillRect(sx, sy + TILE_PX - bankSide, TILE_PX, bankSide);
      c2d.fillStyle = bs.bankDeep;
      c2d.fillRect(sx, sy + TILE_PX - bankSide, TILE_PX, 1.4);
      c2d.fillStyle = bs.bankHi || bs.bank;
      c2d.fillRect(sx, sy + TILE_PX - 1, TILE_PX, 1);
    }
    if (expW) {
      c2d.fillStyle = bs.bank;
      c2d.fillRect(sx, sy, bankSide, TILE_PX);
      c2d.fillStyle = bs.bankDeep;
      c2d.fillRect(sx + bankSide - 1.4, sy, 1.4, TILE_PX);
    }
    if (expE) {
      c2d.fillStyle = bs.bank;
      c2d.fillRect(sx + TILE_PX - bankSide, sy, bankSide, TILE_PX);
      c2d.fillStyle = bs.bankDeep;
      c2d.fillRect(sx + TILE_PX - bankSide, sy, 1.4, TILE_PX);
    }

    // Coins concaves diagonaux arrondis (virages naturels des cours d'eau / gouffres)
    if (!expN && !expW && !isHazardOrBridge(nwTile)) {
      c2d.fillStyle = bs.bankDeep;
      fillRoundedBox(c2d, sx, sy, bankSide + 1.5, bankN + 1.5, 0, 0, 5, 0);
      c2d.fillStyle = bs.bank;
      fillRoundedBox(c2d, sx, sy, bankSide, bankN, 0, 0, 4, 0);
    }
    if (!expN && !expE && !isHazardOrBridge(neTile)) {
      c2d.fillStyle = bs.bankDeep;
      fillRoundedBox(c2d, sx + TILE_PX - bankSide - 1.5, sy, bankSide + 1.5, bankN + 1.5, 0, 0, 0, 5);
      c2d.fillStyle = bs.bank;
      fillRoundedBox(c2d, sx + TILE_PX - bankSide, sy, bankSide, bankN, 0, 0, 0, 4);
    }
    if (!expS && !expW && !isHazardOrBridge(swTile)) {
      c2d.fillStyle = bs.bankDeep;
      fillRoundedBox(c2d, sx, sy + TILE_PX - bankSide - 1.5, bankSide + 1.5, bankSide + 1.5, 0, 5, 0, 0);
      c2d.fillStyle = bs.bank;
      fillRoundedBox(c2d, sx, sy + TILE_PX - bankSide, bankSide, bankSide, 0, 4, 0, 0);
    }
    if (!expS && !expE && !isHazardOrBridge(seTile)) {
      c2d.fillStyle = bs.bankDeep;
      fillRoundedBox(c2d, sx + TILE_PX - bankSide - 1.5, sy + TILE_PX - bankSide - 1.5, bankSide + 1.5, bankSide + 1.5, 5, 0, 0, 0);
      c2d.fillStyle = bs.bank;
      fillRoundedBox(c2d, sx + TILE_PX - bankSide, sy + TILE_PX - bankSide, bankSide, bankSide, 4, 0, 0, 0);
    }

    // 4. Écume / lueur animée le long des rives exposées
    if (expN || expS || expW || expE) {
      const fWave = Math.sin(t * 3.0 + c * 0.9 + r * 0.7);
      const fOff = Math.round(fWave * 1.1);
      c2d.fillStyle = bs.foam;
      if (expN) {
        const fy = sy + bankN + 1 + fOff;
        c2d.fillRect(sx + (expW ? 6 : 3), fy, 9, 1.4);
        c2d.fillRect(sx + 17, fy + (fWave > 0 ? 1 : 0), expE ? 8 : 11, 1.4);
      }
      if (expS) {
        const fy = sy + TILE_PX - bankSide - 2.4 - fOff;
        c2d.fillRect(sx + (expW ? 6 : 3), fy, 9, 1.4);
        c2d.fillRect(sx + 17, fy - (fWave > 0 ? 1 : 0), expE ? 8 : 11, 1.4);
      }
      if (expW) {
        const fx = sx + bankSide + 1 + fOff;
        c2d.fillRect(fx, sy + (expN ? 7 : 3), 1.4, 9);
        c2d.fillRect(fx + (fWave > 0 ? 1 : 0), sy + 18, 1.4, expS ? 7 : 10);
      }
      if (expE) {
        const fx = sx + TILE_PX - bankSide - 2.4 - fOff;
        c2d.fillRect(fx, sy + (expN ? 7 : 3), 1.4, 9);
        c2d.fillRect(fx - (fWave > 0 ? 1 : 0), sy + 18, 1.4, expS ? 7 : 10);
      }
    }

    c2d.restore();
  }

  function drawPathLayerGeometry(c2d, sx, sy, inset, rad, connN, connS, connW, connE, diagNW, diagNE, diagSW, diagSE) {
    const inner = TILE_PX - inset * 2;
    const rTL = (!connN && !connW) ? rad : 0;
    const rTR = (!connN && !connE) ? rad : 0;
    const rBR = (!connS && !connE) ? rad : 0;
    const rBL = (!connS && !connW) ? rad : 0;
    fillRoundedBox(c2d, sx + inset, sy + inset, inner, inner, rTL, rTR, rBR, rBL);
    if (connN) c2d.fillRect(sx + inset, sy, inner, inset + 2);
    if (connS) c2d.fillRect(sx + inset, sy + TILE_PX - inset - 2, inner, inset + 2);
    if (connW) c2d.fillRect(sx, sy + inset, inset + 2, inner);
    if (connE) c2d.fillRect(sx + TILE_PX - inset - 2, sy + inset, inset + 2, inner);
    if (connN && connW && diagNW) c2d.fillRect(sx, sy, inset + 2, inset + 2);
    if (connN && connE && diagNE) c2d.fillRect(sx + TILE_PX - inset - 2, sy, inset + 2, inset + 2);
    if (connS && connW && diagSW) c2d.fillRect(sx, sy + TILE_PX - inset - 2, inset + 2, inset + 2);
    if (connS && connE && diagSE) c2d.fillRect(sx + TILE_PX - inset - 2, sy + TILE_PX - inset - 2, inset + 2, inset + 2);
  }

  function drawOrganicPathTile(c2d, sx, sy, r, c, pal, isTower, floorShift, floorColor, nTile, sTile, wTile, eTile, nwTile, neTile, swTile, seTile, biomeId) {
    const bid = resolveTerrainBiome(biomeId, isTower, null);
    const connN = isPathTile(nTile);
    const connS = isPathTile(sTile);
    const connW = isPathTile(wTile);
    const connE = isPathTile(eTile);
    const diagNW = isPathTile(nwTile);
    const diagNE = isPathTile(neTile);
    const diagSW = isPathTile(swTile);
    const diagSE = isPathTile(seTile);
    const inset = 3;
    const coreInset = 5;

    // 1. Légère ombre portée sous le bord sud du sentier (zéro recouvrement des coins extérieurs)
    c2d.fillStyle = "rgba(0, 0, 0, 0.16)";
    drawPathLayerGeometry(c2d, sx, sy + 1, inset, 7, connN, connS, connW, connE, diagNW, diagNE, diagSW, diagSE);

    // 2. Bordure organique du chemin (laisse intact le vrai sol texturé dans les virages concaves)
    const edgeCol = pal.pathEdge || pal.path;
    c2d.fillStyle = edgeCol;
    drawPathLayerGeometry(c2d, sx, sy, inset, 7, connN, connS, connW, connE, diagNW, diagNE, diagSW, diagSE);

    // 3. Coeur du chemin fusionné sans couture interne (Lots 3D-2..3D-9 : tuile atlas clippée Prairie..Tour d'Éveil)
    const pathAtlasKey = (bid === "prairie") ? "world.prairie.path" : ((bid === "foret") ? "world.foret.path" : ((bid === "volcan") ? "world.volcan.path" : ((bid === "glacier") ? "world.glacier.path" : ((bid === "ruines") ? "world.ruines.path" : ((bid === "sanctuaire") ? "world.sanctuaire.path" : ((bid === "abime") ? "world.abime.path" : ((bid === "tower") ? "world.tower.path" : null)))))));
    if (pathAtlasKey) {
      c2d.save();
      const inner = TILE_PX - coreInset * 2;
      const rTL = (!connN && !connW) ? 5 : 0;
      const rTR = (!connN && !connE) ? 5 : 0;
      const rBR = (!connS && !connE) ? 5 : 0;
      const rBL = (!connS && !connW) ? 5 : 0;
      traceRoundedBox(c2d, sx + coreInset, sy + coreInset, inner, inner, rTL, rTR, rBR, rBL);
      if (connN) c2d.rect(sx + coreInset, sy, inner, coreInset + 2);
      if (connS) c2d.rect(sx + coreInset, sy + TILE_PX - coreInset - 2, inner, coreInset + 2);
      if (connW) c2d.rect(sx, sy + coreInset, coreInset + 2, inner);
      if (connE) c2d.rect(sx + TILE_PX - coreInset - 2, sy + coreInset, coreInset + 2, inner);
      if (connN && connW && diagNW) c2d.rect(sx, sy, coreInset + 2, coreInset + 2);
      if (connN && connE && diagNE) c2d.rect(sx + TILE_PX - coreInset - 2, sy, coreInset + 2, coreInset + 2);
      if (connS && connW && diagSW) c2d.rect(sx, sy + TILE_PX - coreInset - 2, coreInset + 2, coreInset + 2);
      if (connS && connE && diagSE) c2d.rect(sx + TILE_PX - coreInset - 2, sy + TILE_PX - coreInset - 2, coreInset + 2, coreInset + 2);
      c2d.clip();
      if (!drawAtlasTile(c2d, pathAtlasKey, sx, sy, TILE_PX, TILE_PX)) {
        c2d.fillStyle = pal.path;
        c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
      }
      c2d.restore();
    } else {
      c2d.fillStyle = pal.path;
      drawPathLayerGeometry(c2d, sx, sy, coreInset, 5, connN, connS, connW, connE, diagNW, diagNE, diagSW, diagSE);
    }

    // Adoucissement des coins concaves intérieurs sur les virages en L
    c2d.fillStyle = edgeCol;
    if (connN && connW && !diagNW) fillRoundedBox(c2d, sx + inset, sy + inset, 3, 3, 0, 0, 3, 0);
    if (connN && connE && !diagNE) fillRoundedBox(c2d, sx + TILE_PX - inset - 3, sy + inset, 3, 3, 0, 0, 0, 3);
    if (connS && connW && !diagSW) fillRoundedBox(c2d, sx + inset, sy + TILE_PX - inset - 3, 3, 3, 0, 3, 0, 0);
    if (connS && connE && !diagSE) fillRoundedBox(c2d, sx + TILE_PX - inset - 3, sy + TILE_PX - inset - 3, 3, 3, 3, 0, 0, 0);

    // 4. Fin relief lumineux sur bordure nord exposée & liseré d'ombre sud
    if (!connN) {
      const lx = connW ? sx : sx + 7;
      const rx = connE ? sx + TILE_PX : sx + TILE_PX - 7;
      c2d.fillStyle = (bid === "tower" || bid === "sanctuaire") ? "rgba(254, 240, 138, 0.24)" : "rgba(255, 255, 255, 0.14)";
      if (rx > lx) c2d.fillRect(lx, sy + coreInset, rx - lx, 1.2);
    }
    if (!connS) {
      const lx = connW ? sx : sx + 7;
      const rx = connE ? sx + TILE_PX : sx + TILE_PX - 7;
      c2d.fillStyle = "rgba(0, 0, 0, 0.14)";
      if (rx > lx) c2d.fillRect(lx, sy + TILE_PX - coreInset - 1.2, rx - lx, 1.2);
    }

    // 5. Micro-textures déterministes par biome
    const h = tileHash(r, c, 53 + floorShift * 5);
    const kind = h & 15;
    const px = sx + 7 + ((h >>> 4) % 14);
    const py = sy + 7 + ((h >>> 9) % 14);

    if (bid === "prairie") {
      if (kind < 5) {
        c2d.fillStyle = "rgba(143, 119, 84, 0.24)";
        c2d.fillRect(px, py + 1, 4, 2);
        c2d.fillStyle = "rgba(255, 250, 222, 0.36)";
        c2d.fillRect(px, py, 3, 1.5);
      }
      // Brin d'herbe discret sur la bordure extérieure pour fondu organique
      if (!connN && (kind & 1)) {
        c2d.fillStyle = "rgba(103, 145, 77, 0.65)";
        c2d.fillRect(sx + 8 + (h % 14), sy + 2, 2, 2);
      }
      if (!connS && (kind & 2)) {
        c2d.fillStyle = "rgba(103, 145, 77, 0.65)";
        c2d.fillRect(sx + 8 + ((h >>> 3) % 14), sy + TILE_PX - 4, 2, 2);
      }
    } else if (bid === "foret") {
      if (kind < 5) {
        c2d.fillStyle = "rgba(44, 30, 20, 0.30)";
        c2d.fillRect(px, py + 1, 4, 2);
        c2d.fillStyle = "rgba(155, 125, 92, 0.32)";
        c2d.fillRect(px, py, 3, 1.5);
      }
      // Mousse forestière discrète sur les bordures exposées pour fondu organique
      if (!connN && (kind & 1)) {
        c2d.fillStyle = "rgba(46, 94, 63, 0.72)";
        c2d.fillRect(sx + 8 + (h % 14), sy + 2, 3, 2);
      }
      if (!connS && (kind & 2)) {
        c2d.fillStyle = "rgba(46, 94, 63, 0.72)";
        c2d.fillRect(sx + 8 + ((h >>> 3) % 14), sy + TILE_PX - 4, 3, 2);
      }
    } else if (bid === "volcan") {
      if (kind < 5) {
        c2d.fillStyle = "rgba(20, 13, 12, 0.34)";
        c2d.fillRect(px, py + 1, 4, 2);
        c2d.fillStyle = "rgba(170, 160, 150, 0.34)";
        c2d.fillRect(px, py, 3, 1.5);
      }
      // Galets de basalte / cendres sur bordures exposées pour fondu organique
      if (!connN && (kind & 1)) {
        c2d.fillStyle = "rgba(46, 37, 36, 0.78)";
        c2d.fillRect(sx + 8 + (h % 14), sy + 2, 3, 2);
      }
      if (!connS && (kind & 2)) {
        c2d.fillStyle = "rgba(46, 37, 36, 0.78)";
        c2d.fillRect(sx + 8 + ((h >>> 3) % 14), sy + TILE_PX - 4, 3, 2);
      }
    } else if (bid === "glacier") {
      if (kind < 6) {
        c2d.fillStyle = "rgba(238, 250, 255, 0.46)";
        c2d.fillRect(px, py, 4, 1.2);
        c2d.fillStyle = "rgba(45, 119, 171, 0.24)";
        c2d.fillRect(px + 1, py + 1.5, 3, 1);
      }
      if (!connN && (h & 3) === 0) {
        c2d.fillStyle = "rgba(238, 250, 255, 0.72)";
        c2d.fillRect(sx + 6 + (h % 16), sy + 2, 3, 1.5);
      }
      if (!connS && ((h >>> 2) & 3) === 0) {
        c2d.fillStyle = "rgba(58, 109, 148, 0.65)";
        c2d.fillRect(sx + 8 + ((h >>> 3) % 14), sy + TILE_PX - 4, 3, 2);
      }
    } else if (bid === "ruines") {
      if (kind < 6) {
        c2d.fillStyle = "rgba(20, 11, 36, 0.30)";
        c2d.fillRect(px, py + 1, 4.5, 1.4);
        c2d.fillStyle = "rgba(216, 180, 254, 0.36)";
        c2d.fillRect(px + 0.8, py, 3, 1.2);
      }
      // Éclats de pierre runique sur bordures exposées pour fondu organique
      if (!connN && (kind & 1)) {
        c2d.fillStyle = "rgba(138, 112, 189, 0.62)";
        c2d.fillRect(sx + 7 + (h % 15), sy + 2, 3, 1.6);
      }
      if (!connS && (kind & 2)) {
        c2d.fillStyle = "rgba(59, 40, 94, 0.72)";
        c2d.fillRect(sx + 8 + ((h >>> 3) % 14), sy + TILE_PX - 4, 3, 2);
      }
    } else if (bid === "abime") {
      if (kind < 6) {
        c2d.fillStyle = "rgba(16, 3, 12, 0.30)";
        c2d.fillRect(px, py + 1.2, 4.6, 1.1);
        c2d.fillStyle = "rgba(244, 114, 149, 0.34)";
        c2d.fillRect(px + 0.5, py, 3.4, 1.1);
      }
    } else if (bid === "sanctuaire") {
      if (kind < 6) {
        c2d.fillStyle = "rgba(61, 34, 7, 0.24)";
        c2d.fillRect(px, py + 1.3, 4.4, 1.1);
        c2d.fillStyle = "rgba(254, 243, 199, 0.36)";
        c2d.fillRect(px + 0.4, py, 3.6, 1.2);
      }
    } else if (bid === "tower") {
      if ((r + c + floorShift) % 3 === 0) {
        c2d.strokeStyle = "rgba(245, 185, 66, 0.26)";
        c2d.lineWidth = 1;
        c2d.strokeRect(sx + 7.5, sy + 7.5, TILE_PX - 15, TILE_PX - 15);
      } else if (kind < 5) {
        c2d.fillStyle = "rgba(165, 180, 252, 0.24)";
        c2d.fillRect(sx + 15, sy + 15, 2, 2);
      }
    }
  }

  function isBridgeVertical(nTile, sTile, wTile, eTile) {
    const connNS = isPathTile(nTile) || isPathTile(sTile);
    const connWE = isPathTile(wTile) || isPathTile(eTile);
    const nonBridgeNS = (isPathTile(nTile) && nTile !== T_BRIDGE) || (isPathTile(sTile) && sTile !== T_BRIDGE);
    const nonBridgeWE = (isPathTile(wTile) && wTile !== T_BRIDGE) || (isPathTile(eTile) && eTile !== T_BRIDGE);
    const hazardNS = nTile === T_HAZARD || sTile === T_HAZARD;
    const hazardWE = wTile === T_HAZARD || eTile === T_HAZARD;
    if (connWE && !connNS) return false;
    if (connNS && !connWE) return true;
    if (nonBridgeWE && !nonBridgeNS) return false;
    if (nonBridgeNS && !nonBridgeWE) return true;
    if (hazardNS && !hazardWE) return false;
    if (hazardWE && !hazardNS) return true;
    return connNS || !connWE;
  }

  function drawBridgePillar(c2d, px, py, bp, t) {
    c2d.fillStyle = "rgba(0, 0, 0, 0.36)";
    c2d.fillRect(px + 0.5, py + 1.5, 5.5, 5.5);
    c2d.fillStyle = bp.post;
    fillRoundedBox(c2d, px, py, 5.5, 5.5, 1.5, 1.5, 1.5, 1.5);
    c2d.fillStyle = bp.railHi;
    c2d.fillRect(px + 1, py + 0.8, 3.5, 1.2);
    const glow = (bp.style === "iron" || bp.style === "astral" || bp.style === "obsidian" || bp.style === "rune")
      ? (0.72 + 0.28 * Math.sin(t * 4.2 + px * 0.1)) : 1;
    c2d.save();
    c2d.globalAlpha = glow;
    c2d.fillStyle = bp.cap;
    c2d.fillRect(px + 1.2, py + 1.4, 3, 2.6);
    c2d.fillStyle = "rgba(255, 255, 255, 0.48)";
    c2d.fillRect(px + 1.5, py + 1.5, 1.4, 1);
    c2d.restore();
  }

  function drawBridgeTileDetailed(c2d, sx, sy, r, c, t, pal, bankStyle, floorColor, nTile, sTile, wTile, eTile, nwTile, neTile, swTile, seTile, biomeId) {
    const bid = resolveTerrainBiome(biomeId, false, bankStyle);
    const bp = BIOME_BRIDGE_THEMES[bid] || BIOME_BRIDGE_THEMES.prairie;

    // 1. Liquide / gouffre animé visible sous le pont
    drawHazardTileAuto(c2d, sx, sy, r, c, t, pal, bankStyle, floorColor, nTile, sTile, wTile, eTile, nwTile, neTile, swTile, seTile, bid);

    const isVertical = isBridgeVertical(nTile, sTile, wTile, eTile);

    // Lots 3D-2..3D-9 : Pont atlas 16x16 (Prairie..Tour d'Éveil) + raccordements de berges soignés
    const bridgeAtlasKey = (bid === "prairie") ? "world.prairie.bridge" : ((bid === "foret") ? "world.foret.bridge" : ((bid === "volcan") ? "world.volcan.bridge" : ((bid === "glacier") ? "world.glacier.bridge" : ((bid === "ruines") ? "world.ruines.bridge" : ((bid === "sanctuaire") ? "world.sanctuaire.bridge" : ((bid === "abime") ? "world.abime.bridge" : ((bid === "tower") ? "world.tower.bridge" : null)))))));
    if (bridgeAtlasKey) {
      const shCol = (bid === "volcan") ? "rgba(20, 13, 12, 0.52)" : ((bid === "foret") ? "rgba(8, 28, 24, 0.42)" : ((bid === "glacier") ? "rgba(12, 39, 64, 0.44)" : ((bid === "ruines") ? "rgba(16, 9, 36, 0.54)" : ((bid === "sanctuaire") ? "rgba(11, 56, 78, 0.44)" : ((bid === "abime") ? "rgba(10, 2, 10, 0.58)" : ((bid === "tower") ? "rgba(5, 4, 13, 0.56)" : "rgba(10, 52, 68, 0.34)"))))));
      const sillCol = (bid === "volcan") ? "#685e59" : ((bid === "foret") ? "#58402b" : ((bid === "glacier") ? "#a8cde6" : ((bid === "ruines") ? "#5e468a" : ((bid === "sanctuaire") ? "#d49b24" : ((bid === "abime") ? "#7d1438" : ((bid === "tower") ? "#312c70" : "#c9b38b"))))));
      const beamCol = (bid === "volcan") ? "#2e2524" : ((bid === "foret") ? "#3a2417" : ((bid === "glacier") ? "#2d587d" : ((bid === "ruines") ? "#241c38" : ((bid === "sanctuaire") ? "#6b440e" : ((bid === "abime") ? "#2a0b1d" : ((bid === "tower") ? "#0a0821" : "#67381e"))))));
      if (isVertical) {
        c2d.fillStyle = shCol;
        c2d.fillRect(sx + 5, sy, TILE_PX - 7, TILE_PX);
        if (drawAtlasTile(c2d, bridgeAtlasKey, sx, sy, TILE_PX, TILE_PX)) {
          // Raccordement propre aux berges Nord / Sud (seuil + poutre + piliers d'entrée)
          if (nTile !== T_BRIDGE) {
            c2d.fillStyle = sillCol;
            c2d.fillRect(sx + 4, sy, TILE_PX - 8, 3);
            c2d.fillStyle = beamCol;
            c2d.fillRect(sx + 4, sy + 2, TILE_PX - 8, 2);
            if (bid === "foret") { c2d.fillStyle = "#3c7a49"; c2d.fillRect(sx + 5, sy, 4, 2); c2d.fillRect(sx + TILE_PX - 10, sy + 1, 4, 2); }
            else if (bid === "glacier") { c2d.fillStyle = "#eefaff"; c2d.fillRect(sx + 5, sy, 5, 1.5); c2d.fillRect(sx + TILE_PX - 10, sy, 4, 1.5); }
            else if (bid === "ruines") { c2d.fillStyle = "#c084fc"; c2d.fillRect(sx + 6, sy, 4, 1.5); c2d.fillRect(sx + TILE_PX - 10, sy, 4, 1.5); }
            else if (bid === "sanctuaire") { c2d.fillStyle = "#fef08a"; c2d.fillRect(sx + 6, sy, 4, 1.5); c2d.fillRect(sx + TILE_PX - 10, sy, 4, 1.5); }
            else if (bid === "abime") { c2d.fillStyle = "#fb7185"; c2d.fillRect(sx + 6, sy, 4, 1.5); c2d.fillRect(sx + TILE_PX - 10, sy, 4, 1.5); }
            else if (bid === "tower") { c2d.fillStyle = "#fde68a"; c2d.fillRect(sx + 6, sy, 4, 1.5); c2d.fillRect(sx + TILE_PX - 10, sy, 4, 1.5); }
            drawBridgePillar(c2d, sx + 1.5, sy + 0.5, bp, t);
            drawBridgePillar(c2d, sx + TILE_PX - 6.5, sy + 0.5, bp, t);
          }
          if (sTile !== T_BRIDGE) {
            c2d.fillStyle = sillCol;
            c2d.fillRect(sx + 4, sy + TILE_PX - 3, TILE_PX - 8, 3);
            c2d.fillStyle = beamCol;
            c2d.fillRect(sx + 4, sy + TILE_PX - 4, TILE_PX - 8, 2);
            if (bid === "foret") { c2d.fillStyle = "#3c7a49"; c2d.fillRect(sx + 6, sy + TILE_PX - 2, 4, 2); c2d.fillRect(sx + TILE_PX - 9, sy + TILE_PX - 3, 3, 2); }
            else if (bid === "glacier") { c2d.fillStyle = "#eefaff"; c2d.fillRect(sx + 6, sy + TILE_PX - 2, 5, 1.5); c2d.fillRect(sx + TILE_PX - 10, sy + TILE_PX - 2, 4, 1.5); }
            else if (bid === "ruines") { c2d.fillStyle = "#c084fc"; c2d.fillRect(sx + 6, sy + TILE_PX - 2, 4, 1.5); c2d.fillRect(sx + TILE_PX - 10, sy + TILE_PX - 2, 4, 1.5); }
            else if (bid === "sanctuaire") { c2d.fillStyle = "#fef08a"; c2d.fillRect(sx + 6, sy + TILE_PX - 2, 4, 1.5); c2d.fillRect(sx + TILE_PX - 10, sy + TILE_PX - 2, 4, 1.5); }
            else if (bid === "abime") { c2d.fillStyle = "#fb7185"; c2d.fillRect(sx + 6, sy + TILE_PX - 2, 4, 1.5); c2d.fillRect(sx + TILE_PX - 10, sy + TILE_PX - 2, 4, 1.5); }
            else if (bid === "tower") { c2d.fillStyle = "#fde68a"; c2d.fillRect(sx + 6, sy + TILE_PX - 2, 4, 1.5); c2d.fillRect(sx + TILE_PX - 10, sy + TILE_PX - 2, 4, 1.5); }
            drawBridgePillar(c2d, sx + 1.5, sy + TILE_PX - 6, bp, t);
            drawBridgePillar(c2d, sx + TILE_PX - 6.5, sy + TILE_PX - 6, bp, t);
          }
          return;
        }
      } else {
        c2d.fillStyle = shCol;
        c2d.fillRect(sx, sy + TILE_PX - 4, TILE_PX, 5);
        c2d.save();
        c2d.translate(sx + HALF_TILE, sy + HALF_TILE);
        c2d.rotate(Math.PI * 0.5);
        const drewH = drawAtlasTile(c2d, bridgeAtlasKey, -HALF_TILE, -HALF_TILE, TILE_PX, TILE_PX);
        c2d.restore();
        if (drewH) {
          // Raccordement propre aux berges Ouest / Est
          if (wTile !== T_BRIDGE) {
            c2d.fillStyle = sillCol;
            c2d.fillRect(sx, sy + 4, 3, TILE_PX - 8);
            c2d.fillStyle = beamCol;
            c2d.fillRect(sx + 2, sy + 4, 2, TILE_PX - 8);
            if (bid === "foret") { c2d.fillStyle = "#3c7a49"; c2d.fillRect(sx, sy + 5, 2, 4); c2d.fillRect(sx + 1, sy + TILE_PX - 10, 2, 4); }
            else if (bid === "glacier") { c2d.fillStyle = "#eefaff"; c2d.fillRect(sx, sy + 5, 1.5, 5); c2d.fillRect(sx, sy + TILE_PX - 10, 1.5, 4); }
            else if (bid === "ruines") { c2d.fillStyle = "#c084fc"; c2d.fillRect(sx, sy + 6, 1.5, 4); c2d.fillRect(sx, sy + TILE_PX - 10, 1.5, 4); }
            else if (bid === "sanctuaire") { c2d.fillStyle = "#fef08a"; c2d.fillRect(sx, sy + 6, 1.5, 4); c2d.fillRect(sx, sy + TILE_PX - 10, 1.5, 4); }
            else if (bid === "abime") { c2d.fillStyle = "#fb7185"; c2d.fillRect(sx, sy + 6, 1.5, 4); c2d.fillRect(sx, sy + TILE_PX - 10, 1.5, 4); }
            else if (bid === "tower") { c2d.fillStyle = "#fde68a"; c2d.fillRect(sx, sy + 6, 1.5, 4); c2d.fillRect(sx, sy + TILE_PX - 10, 1.5, 4); }
            drawBridgePillar(c2d, sx + 0.5, sy + 1.5, bp, t);
            drawBridgePillar(c2d, sx + 0.5, sy + TILE_PX - 6.5, bp, t);
          }
          if (eTile !== T_BRIDGE) {
            c2d.fillStyle = sillCol;
            c2d.fillRect(sx + TILE_PX - 3, sy + 4, 3, TILE_PX - 8);
            c2d.fillStyle = beamCol;
            c2d.fillRect(sx + TILE_PX - 4, sy + 4, 2, TILE_PX - 8);
            if (bid === "foret") { c2d.fillStyle = "#3c7a49"; c2d.fillRect(sx + TILE_PX - 2, sy + 6, 2, 4); c2d.fillRect(sx + TILE_PX - 3, sy + TILE_PX - 9, 2, 3); }
            else if (bid === "glacier") { c2d.fillStyle = "#eefaff"; c2d.fillRect(sx + TILE_PX - 2, sy + 6, 1.5, 5); c2d.fillRect(sx + TILE_PX - 2, sy + TILE_PX - 10, 1.5, 4); }
            else if (bid === "ruines") { c2d.fillStyle = "#c084fc"; c2d.fillRect(sx + TILE_PX - 2, sy + 6, 1.5, 4); c2d.fillRect(sx + TILE_PX - 2, sy + TILE_PX - 10, 1.5, 4); }
            else if (bid === "sanctuaire") { c2d.fillStyle = "#fef08a"; c2d.fillRect(sx + TILE_PX - 2, sy + 6, 1.5, 4); c2d.fillRect(sx + TILE_PX - 2, sy + TILE_PX - 10, 1.5, 4); }
            else if (bid === "abime") { c2d.fillStyle = "#fb7185"; c2d.fillRect(sx + TILE_PX - 2, sy + 6, 1.5, 4); c2d.fillRect(sx + TILE_PX - 2, sy + TILE_PX - 10, 1.5, 4); }
            else if (bid === "tower") { c2d.fillStyle = "#fde68a"; c2d.fillRect(sx + TILE_PX - 2, sy + 6, 1.5, 4); c2d.fillRect(sx + TILE_PX - 2, sy + TILE_PX - 10, 1.5, 4); }
            drawBridgePillar(c2d, sx + TILE_PX - 6, sy + 1.5, bp, t);
            drawBridgePillar(c2d, sx + TILE_PX - 6, sy + TILE_PX - 6.5, bp, t);
          }
          return;
        }
      }
    }

    if (isVertical) {
      // Ombre portée réaliste sur l'eau / lave / vide
      c2d.fillStyle = "rgba(0, 0, 0, 0.44)";
      c2d.fillRect(sx + 6, sy + 1, TILE_PX - 7, TILE_PX);
      if (sTile === T_HAZARD) c2d.fillRect(sx + 5, sy + TILE_PX - 2, TILE_PX - 7, 3);

      // Tablier principal
      const deckX = sx + 3;
      const deckW = TILE_PX - 6;
      c2d.fillStyle = bp.deck;
      c2d.fillRect(deckX, sy, deckW, TILE_PX);

      // 5 planches ou dalles transversales
      const plankStep = TILE_PX / 5;
      for (let i = 0; i < 5; i++) {
        const py = Math.round(sy + i * plankStep);
        const ph = Math.round(sy + (i + 1) * plankStep) - py;
        c2d.fillStyle = ((i + r) % 2 === 0) ? bp.deckHi : bp.deck;
        c2d.fillRect(deckX + 2, py + 1, deckW - 4, Math.max(1, ph - 2));
        c2d.fillStyle = "rgba(255, 255, 255, 0.16)";
        c2d.fillRect(deckX + 2, py + 1, deckW - 4, 1);
        c2d.fillStyle = bp.deckDk;
        c2d.fillRect(deckX + 1, py + ph - 1.2, deckW - 2, 1.2);
        if (bp.style === "iron") {
          c2d.fillStyle = "#1c1917";
          c2d.fillRect(deckX + 3, py + 2.5, 1.5, 1.5);
          c2d.fillRect(deckX + deckW - 4.5, py + 2.5, 1.5, 1.5);
        }
      }

      // Ligne centrale ou touche biome (mousse / runes / or)
      if (bp.style === "astral" || bp.style === "gold" || bp.style === "rune" || bp.style === "obsidian") {
        c2d.fillStyle = bp.accent;
        c2d.fillRect(sx + HALF_TILE - 1.5, sy, 3, TILE_PX);
      } else if (bp.style === "moss") {
        c2d.fillStyle = bp.accent;
        c2d.fillRect(deckX + 2, sy + 4, 3, 5);
        c2d.fillRect(deckX + deckW - 5, sy + 19, 3, 6);
      }

      // Rambardes latérales avec relief + balustres
      c2d.fillStyle = bp.post;
      c2d.fillRect(sx + 1.5, sy, 4.5, TILE_PX);
      c2d.fillRect(sx + TILE_PX - 6, sy, 4.5, TILE_PX);
      c2d.fillStyle = bp.rail;
      c2d.fillRect(sx + 2.2, sy, 3.1, TILE_PX);
      c2d.fillRect(sx + TILE_PX - 5.3, sy, 3.1, TILE_PX);
      c2d.fillStyle = bp.railHi;
      c2d.fillRect(sx + 2.6, sy, 1.2, TILE_PX);
      c2d.fillRect(sx + TILE_PX - 4.8, sy, 1.2, TILE_PX);
      c2d.fillStyle = bp.post;
      c2d.fillRect(sx + 2, sy + 14.5, 3.5, 3);
      c2d.fillRect(sx + TILE_PX - 5.5, sy + 14.5, 3.5, 3);

      // Piliers sculptés aux extrémités du pont
      if (nTile !== T_BRIDGE) {
        drawBridgePillar(c2d, sx + 1, sy + 0.5, bp, t);
        drawBridgePillar(c2d, sx + TILE_PX - 6.5, sy + 0.5, bp, t);
      }
      if (sTile !== T_BRIDGE) {
        drawBridgePillar(c2d, sx + 1, sy + TILE_PX - 6, bp, t);
        drawBridgePillar(c2d, sx + TILE_PX - 6.5, sy + TILE_PX - 6, bp, t);
      }
    } else {
      // Pont horizontal (Est-Ouest)
      c2d.fillStyle = "rgba(0, 0, 0, 0.46)";
      c2d.fillRect(sx, sy + TILE_PX - 3.5, TILE_PX, 5);

      const deckY = sy + 3;
      const deckH = TILE_PX - 6;
      c2d.fillStyle = bp.deck;
      c2d.fillRect(sx, deckY, TILE_PX, deckH);

      const plankStep = TILE_PX / 5;
      for (let i = 0; i < 5; i++) {
        const px = Math.round(sx + i * plankStep);
        const pw = Math.round(sx + (i + 1) * plankStep) - px;
        c2d.fillStyle = ((i + c) % 2 === 0) ? bp.deckHi : bp.deck;
        c2d.fillRect(px + 1, deckY + 2, Math.max(1, pw - 2), deckH - 4);
        c2d.fillStyle = "rgba(255, 255, 255, 0.16)";
        c2d.fillRect(px + 1, deckY + 2, 1, deckH - 4);
        c2d.fillStyle = bp.deckDk;
        c2d.fillRect(px + pw - 1.2, deckY + 1, 1.2, deckH - 2);
        if (bp.style === "iron") {
          c2d.fillStyle = "#1c1917";
          c2d.fillRect(px + 2.5, deckY + 3, 1.5, 1.5);
          c2d.fillRect(px + 2.5, deckY + deckH - 4.5, 1.5, 1.5);
        }
      }

      if (bp.style === "astral" || bp.style === "gold" || bp.style === "rune" || bp.style === "obsidian") {
        c2d.fillStyle = bp.accent;
        c2d.fillRect(sx, sy + HALF_TILE - 1.5, TILE_PX, 3);
      } else if (bp.style === "moss") {
        c2d.fillStyle = bp.accent;
        c2d.fillRect(sx + 5, deckY + 2, 5, 3);
        c2d.fillRect(sx + 20, deckY + deckH - 5, 5, 3);
      }

      // Rambardes haute et basse + balustres centraux
      c2d.fillStyle = bp.post;
      c2d.fillRect(sx, sy + 1.5, TILE_PX, 4.5);
      c2d.fillRect(sx, sy + TILE_PX - 6, TILE_PX, 4.5);
      c2d.fillStyle = bp.rail;
      c2d.fillRect(sx, sy + 2.2, TILE_PX, 3.1);
      c2d.fillRect(sx, sy + TILE_PX - 5.3, TILE_PX, 3.1);
      c2d.fillStyle = bp.railHi;
      c2d.fillRect(sx, sy + 2.6, TILE_PX, 1.2);
      c2d.fillRect(sx, sy + TILE_PX - 4.8, TILE_PX, 1.2);
      c2d.fillStyle = bp.post;
      c2d.fillRect(sx + 14.5, sy + 2, 3, 3.5);
      c2d.fillRect(sx + 14.5, sy + TILE_PX - 5.5, 3, 3.5);

      if (wTile !== T_BRIDGE) {
        drawBridgePillar(c2d, sx + 0.5, sy + 1, bp, t);
        drawBridgePillar(c2d, sx + 0.5, sy + TILE_PX - 6.5, bp, t);
      }
      if (eTile !== T_BRIDGE) {
        drawBridgePillar(c2d, sx + TILE_PX - 6, sy + 1, bp, t);
        drawBridgePillar(c2d, sx + TILE_PX - 6, sy + TILE_PX - 6.5, bp, t);
      }
    }
  }



  window._WE._terrainHelpers = {
    HAZARD_BANK_PALETTES, BIOME_BRIDGE_THEMES, tileHash, isPathTile, isHazardOrBridge,
    traceRoundedBox, fillRoundedBox, resolveTerrainBiome,
    drawFloorTileBiome, drawHazardTileAuto, drawPathLayerGeometry, drawOrganicPathTile,
    isBridgeVertical, drawBridgePillar, drawBridgeTileDetailed
  };
})();
