/* WORLD RENDERER — 5-LAYER PIPELINE & SPRITE ATLAS (Lot 1C-3 : branché sur window.MapRenderer + window.MapEngine) */
(() => {
  const ME = (typeof window !== "undefined" && window.MapEngine) || null;
  const MR = (typeof window !== "undefined" && window.MapRenderer) || (ME && ME.getMapRenderer ? ME.getMapRenderer() : null);
  const MEC = (ME && ME.CONSTANTS) || (MR && MR.CONSTANTS) || {};
  const UNIFIED_TILE = MEC.TILE_PX || 32, UNIFIED_VIEW_W = MEC.VIEW_W || 448, UNIFIED_VIEW_H = MEC.VIEW_H || 352;
  const {
    WORLD_MAP_SIZE, T_FLOOR, T_PATH, T_WALL, T_GRASS, T_HAZARD, T_BRIDGE, T_CAMP, T_ALTAR, T_FOUNTAIN, T_PASSAGE,
    BIOME_PALETTES, computeBossEvoStage
  } = window._WE;
  const TILE_PX = (window._WE && window._WE.TILE_PX) || UNIFIED_TILE;
  const LOGICAL_W = (window._WE && window._WE.LOGICAL_W) || UNIFIED_VIEW_W;
  const LOGICAL_H = (window._WE && window._WE.LOGICAL_H) || UNIFIED_VIEW_H;
  const HALF_TILE = TILE_PX * 0.5;
  const {
    exploreFxParticles, isRpgFullscreenMode, sanitizeFullscreenBadgeText, drawAtlasSprite,
    resolveAtlasBiome, isAtlasKeyReady, drawAtlasClipped, drawAtlasBridge, isBridgeVertical,
    isPathTile, isHazardOrBridge, ensureExploreCamera, miniRadarCache, getWallSprite, getGrassSprite,
    getAltarSprite, updateExploreParticles, drawExploreParticles, updateCloudShadows, updateFootprints,
    drawFootprints, drawDynamicLighting, drawCloudShadowsAndVignette, drawGroundShadow,
    drawTrainer, scheduleExploreBiomePreload, drawExploreMonsterBadge, drawMonsterTileSprite,
    HAZARD_BANK_PALETTES, drawFloorTileBiome, drawHazardTileAuto, drawOrganicPathTile, drawBridgeTileDetailed,
    drawWallCastShadow, drawWallTileBiome, drawWallCanopyBiome, drawTallGrassTileBiome, drawTallGrassForegroundBiome,
    createExploreParticles, createCloudShadows, spawnFootprint, screenToTile
  } = window._WE._renderHelpers;

  // PIPELINE 5 COUCHES (Lot 8.0-2 — prêt PNG V8.5)
  // 1. renderGroundLayer  2. renderReliefLayer  3. renderYSortedLayer
  // 4. renderOverlayLayer 5. renderHudLayer
  const _nbBuf = [0, 0, 0, 0, 0, 0, 0, 0];
  function getTileNeighbors(grid, r, c, size) {
    const row = grid[r], up = r > 0 ? grid[r - 1] : null, dn = r < size - 1 ? grid[r + 1] : null;
    _nbBuf[0] = up ? up[c] : T_WALL;
    _nbBuf[1] = dn ? dn[c] : T_WALL;
    _nbBuf[2] = c > 0 ? row[c - 1] : T_WALL;
    _nbBuf[3] = c < size - 1 ? row[c + 1] : T_WALL;
    _nbBuf[4] = (up && c > 0) ? up[c - 1] : T_WALL;
    _nbBuf[5] = (up && c < size - 1) ? up[c + 1] : T_WALL;
    _nbBuf[6] = (dn && c > 0) ? dn[c - 1] : T_WALL;
    _nbBuf[7] = (dn && c < size - 1) ? dn[c + 1] : T_WALL;
    return _nbBuf;
  }

  function findByTile(list, c, r) {
    if (!Array.isArray(list)) return null;
    for (let i = 0; i < list.length; i++) {
      const it = list[i];
      if (it && it.x === c && it.y === r) return it;
    }
    return null;
  }

  function renderGroundLayer(rc) {
    const { ctx, session, camX, camY, startCol, endCol, startRow, endRow, MAP_SIZE, isTower, biomeId, pal, bankStyle, floorShift, t, biomeRenderer } = rc;
    ctx.fillStyle = isTower ? "#05040d" : "#080a0e";
    ctx.fillRect(0, 0, rc.viewW || LOGICAL_W, rc.viewH || LOGICAL_H);
    const hasCustomGround = Boolean(biomeRenderer && biomeRenderer.drawGroundTile);
    for (let r = startRow; r <= endRow; r++) {
      const rowArr = session.grid[r];
      if (!rowArr) continue;
      for (let c = startCol; c <= endCol; c++) {
        const sx = Math.round(c * TILE_PX - camX), sy = Math.round(r * TILE_PX - camY);
        const tile = rowArr[c];
        if (hasCustomGround) {
          const nb = getTileNeighbors(session.grid, r, c, MAP_SIZE);
          if (biomeRenderer.drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc)) continue;
        }
        drawFloorTileBiome(ctx, sx, sy, r, c, pal, biomeId, isTower, floorShift, tile);
        if (tile === T_PATH || tile === T_CAMP || tile === T_ALTAR || tile === T_FOUNTAIN || tile === T_PASSAGE) {
          const nb = getTileNeighbors(session.grid, r, c, MAP_SIZE);
          drawOrganicPathTile(ctx, sx, sy, r, c, pal, isTower, floorShift, pal.floor, nb[0], nb[1], nb[2], nb[3], nb[4], nb[5], nb[6], nb[7], biomeId);
        } else if (tile === T_HAZARD) {
          const nb = getTileNeighbors(session.grid, r, c, MAP_SIZE);
          drawHazardTileAuto(ctx, sx, sy, r, c, t, pal, bankStyle, pal.floor, nb[0], nb[1], nb[2], nb[3], nb[4], nb[5], nb[6], nb[7], biomeId);
        } else if (tile === T_BRIDGE) {
          const nb = getTileNeighbors(session.grid, r, c, MAP_SIZE);
          drawBridgeTileDetailed(ctx, sx, sy, r, c, t, pal, bankStyle, pal.floor, nb[0], nb[1], nb[2], nb[3], nb[4], nb[5], nb[6], nb[7], biomeId);
        }
      }
    }
  }


  /* --------------------------------------------------------------------------
     LOT 3C-1 — ESCALIERS, PASSAGES DE BIOMES & OBJETS INTERACTIFS (RENDU NET)
     -------------------------------------------------------------------------- */
  const PASSAGE_STONE_PALETTES = {
    prairie:    { wall: "#64748b", wallHi: "#94a3b8", wallDk: "#334155", stepTop: "#cbd5e1", stepMid: "#94a3b8", stepDk: "#475569", arch: "#475569" },
    foret:      { wall: "#4b5563", wallHi: "#86efac", wallDk: "#1f2937", stepTop: "#cbd5e1", stepMid: "#8492a6", stepDk: "#374151", arch: "#365314" },
    marais:     { wall: "#44403c", wallHi: "#a3e635", wallDk: "#1c1917", stepTop: "#a8a29e", stepMid: "#665b47", stepDk: "#292524", arch: "#3f6212" },
    desert:     { wall: "#92400e", wallHi: "#fde68a", wallDk: "#451a03", stepTop: "#fef3c7", stepMid: "#d97706", stepDk: "#78350f", arch: "#b45309" },
    volcan:     { wall: "#44403c", wallHi: "#78716c", wallDk: "#1c1917", stepTop: "#a8a29e", stepMid: "#57534e", stepDk: "#292524", arch: "#7c2d12" },
    glacier:    { wall: "#38bdf8", wallHi: "#e0f2fe", wallDk: "#0369a1", stepTop: "#e0f2fe", stepMid: "#7dd3fc", stepDk: "#0c4a6e", arch: "#0284c7" },
    ruines:     { wall: "#78716c", wallHi: "#d6d3d1", wallDk: "#292524", stepTop: "#e7e5e4", stepMid: "#a8a29e", stepDk: "#44403c", arch: "#57534e" },
    sanctuaire: { wall: "#b45309", wallHi: "#fde68a", wallDk: "#451a03", stepTop: "#fef3c7", stepMid: "#d97706", stepDk: "#78350f", arch: "#92400e" },
    abime:      { wall: "#312e81", wallHi: "#818cf8", wallDk: "#0f172a", stepTop: "#a5b4fc", stepMid: "#4338ca", stepDk: "#1e1b4b", arch: "#3730a3" }
  };

  function drawTowerStairsTile(ctx, sx, sy, unlocked, t) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 4.8);
    ctx.save();
    ctx.fillStyle = "rgba(8, 10, 22, 0.58)";
    ctx.fillRect(sx + 1, sy + 2, 30, 29);

    if (unlocked) {
      ctx.fillStyle = `rgba(250, 204, 21, ${(0.18 + 0.14 * pulse).toFixed(2)})`;
      ctx.fillRect(sx + 2, sy + 1, 28, 28);
    }

    ctx.fillStyle = "#090d1a";
    ctx.fillRect(sx + 2, sy + 1, 28, 29);
    ctx.fillStyle = unlocked ? "#4338ca" : "#334155";
    ctx.fillRect(sx + 3, sy + 2, 26, 27);
    ctx.fillStyle = unlocked ? "#a5b4fc" : "#64748b";
    ctx.fillRect(sx + 3, sy + 2, 26, 2);

    const innerX = sx + 7, innerW = 18;
    ctx.fillStyle = unlocked ? "#fef08a" : "#0f172a";
    ctx.fillRect(innerX, sy + 4, innerW, 24);
    if (unlocked) {
      ctx.fillStyle = "#312e81";
      ctx.fillRect(innerX, sy + 4, innerW, 24);
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(innerX, sy + 4, innerW, 14);
      ctx.fillStyle = "#fef9c3";
      ctx.fillRect(innerX, sy + 4, innerW, 6);
    }

    const stepTopColors = unlocked
      ? ["#fef9c3", "#fde047", "#facc15", "#eab308", "#cbd5e1"]
      : ["#475569", "#64748b", "#64748b", "#94a3b8", "#94a3b8"];
    const stepRiserColors = unlocked
      ? ["#b45309", "#92400e", "#78350f", "#451a03", "#1e293b"]
      : ["#1e293b", "#1e293b", "#334155", "#334155", "#0f172a"];
    for (let i = 0; i < 5; i++) {
      const stepY = sy + 5 + i * 4.6;
      const inset = Math.max(0, 2 - Math.floor(i * 0.5));
      const rx = innerX + inset, rw = innerW - inset * 2;
      ctx.fillStyle = stepTopColors[i];
      ctx.fillRect(rx, Math.round(stepY), rw, 3);
      ctx.fillStyle = unlocked ? "rgba(255, 255, 255, 0.55)" : "rgba(226, 232, 240, 0.25)";
      ctx.fillRect(rx, Math.round(stepY), rw, 1);
      ctx.fillStyle = stepRiserColors[i];
      ctx.fillRect(rx, Math.round(stepY) + 3, rw, 2);
      ctx.fillStyle = unlocked ? "#dc2626" : "#4c1d95";
      ctx.fillRect(sx + 13, Math.round(stepY), 6, 3);
      ctx.fillStyle = unlocked ? "#fde047" : "#7c3aed";
      ctx.fillRect(sx + 13, Math.round(stepY), 1, 3);
      ctx.fillRect(sx + 18, Math.round(stepY), 1, 3);
    }

    const drawPillar = (px) => {
      ctx.fillStyle = "#090d1a";
      ctx.fillRect(px, sy, 5, 29);
      ctx.fillStyle = unlocked ? "#6366f1" : "#475569";
      ctx.fillRect(px + 1, sy + 1, 3, 27);
      ctx.fillStyle = unlocked ? "#c7d2fe" : "#94a3b8";
      ctx.fillRect(px + 1, sy + 1, 1, 25);
      ctx.fillStyle = unlocked ? "#fde047" : "#a855f7";
      ctx.fillRect(px + 1, sy + 1, 3, 3);
      ctx.fillStyle = unlocked ? "#fefce8" : "#e9d5ff";
      ctx.fillRect(px + 2, sy + 1, 1, 1);
    };
    drawPillar(sx + 2);
    drawPillar(sx + 25);

    if (!unlocked) {
      ctx.strokeStyle = "#c084fc";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(sx + 7, sy + 7); ctx.lineTo(sx + 25, sy + 25);
      ctx.moveTo(sx + 25, sy + 7); ctx.lineTo(sx + 7, sy + 25);
      ctx.stroke();
      const cy = sy + 16;
      ctx.fillStyle = "#1e1b4b";
      ctx.beginPath();
      ctx.moveTo(sx + 16, cy - 5); ctx.lineTo(sx + 21, cy);
      ctx.lineTo(sx + 16, cy + 5); ctx.lineTo(sx + 11, cy); ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = `rgba(216, 180, 254, ${(0.65 + 0.35 * pulse).toFixed(2)})`;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = "#f0abfc";
      ctx.fillRect(sx + 15, cy - 1, 2, 2);
    } else {
      const bob = Math.round(Math.sin(t * 5.2) * 1.8);
      const ay = sy + 6 + bob;
      ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
      ctx.beginPath();
      ctx.moveTo(sx + 16, ay - 4); ctx.lineTo(sx + 22, ay + 2);
      ctx.lineTo(sx + 19, ay + 2); ctx.lineTo(sx + 16, ay - 1);
      ctx.lineTo(sx + 13, ay + 2); ctx.lineTo(sx + 10, ay + 2);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.moveTo(sx + 16, ay - 3); ctx.lineTo(sx + 21, ay + 1.5);
      ctx.lineTo(sx + 18.5, ay + 1.5); ctx.lineTo(sx + 16, ay - 1);
      ctx.lineTo(sx + 13.5, ay + 1.5); ctx.lineTo(sx + 11, ay + 1.5);
      ctx.closePath(); ctx.fill();
      const spY1 = sy + 22 - ((t * 14) % 16);
      const spY2 = sy + 24 - (((t * 14) + 8) % 16);
      ctx.fillStyle = "#fef9c3";
      ctx.fillRect(sx + 10, Math.round(spY1), 2, 2);
      ctx.fillRect(sx + 20, Math.round(spY2), 2, 2);
    }
    ctx.restore();
  }

  function drawBiomePassageTile(ctx, sx, sy, pKind, isPrev, t, biomeId) {
    const pal = PASSAGE_STONE_PALETTES[biomeId] || PASSAGE_STONE_PALETTES.prairie;
    const pulse = 0.5 + 0.5 * Math.sin(t * 4.6);
    const accent = isPrev ? "#38bdf8" : "#34d399";
    const accentHi = isPrev ? "#bae6fd" : "#a7f3d0";
    const accentGlow = isPrev
      ? `rgba(56, 189, 248, ${(0.28 + 0.22 * pulse).toFixed(2)})`
      : `rgba(52, 211, 153, ${(0.30 + 0.24 * pulse).toFixed(2)})`;
    ctx.save();

    if (pKind === "escalier") {
      ctx.fillStyle = "rgba(8, 12, 20, 0.45)";
      ctx.fillRect(sx + 2, sy + 3, 28, 27);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(sx + 3, sy + 2, 26, 27);
      ctx.fillStyle = pal.wall;
      ctx.fillRect(sx + 4, sy + 3, 4, 25);
      ctx.fillRect(sx + 24, sy + 3, 4, 25);
      ctx.fillStyle = pal.wallHi;
      ctx.fillRect(sx + 4, sy + 3, 4, 2);
      ctx.fillRect(sx + 24, sy + 3, 4, 2);
      ctx.fillStyle = pal.wallDk;
      ctx.fillRect(sx + 4, sy + 25, 4, 3);
      ctx.fillRect(sx + 24, sy + 25, 4, 3);
      for (let i = 0; i < 4; i++) {
        const my = sy + 4 + i * 6;
        ctx.fillStyle = i % 2 === 0 ? pal.stepTop : pal.stepMid;
        ctx.fillRect(sx + 8, my, 16, 4);
        ctx.fillStyle = "rgba(255,255,255,0.28)";
        ctx.fillRect(sx + 8, my, 16, 1);
        ctx.fillStyle = pal.stepDk;
        ctx.fillRect(sx + 8, my + 4, 16, 2);
        ctx.fillStyle = "rgba(15,23,42,0.32)";
        ctx.fillRect(sx + 13 + (i % 2) * 5, my + 1, 1, 3);
      }
      ctx.fillStyle = accent;
      ctx.fillRect(sx + 5, sy + 4, 2, 3);
      ctx.fillRect(sx + 25, sy + 4, 2, 3);
      ctx.fillStyle = accentHi;
      ctx.fillRect(sx + 5, sy + 4, 2, 1);
      ctx.fillRect(sx + 25, sy + 4, 2, 1);
    } else if (pKind === "ponton") {
      ctx.fillStyle = "rgba(8, 12, 20, 0.45)";
      ctx.fillRect(sx + 2, sy + 5, 28, 25);
      ctx.fillStyle = "#1c1917";
      ctx.fillRect(sx + 3, sy + 4, 26, 24);
      for (let i = 0; i < 5; i++) {
        const py = sy + 5 + i * 4.5;
        ctx.fillStyle = i % 2 === 0 ? "#a16207" : "#854d0e";
        ctx.fillRect(sx + 5, Math.round(py), 22, 3.5);
        ctx.fillStyle = "#ca8a04";
        ctx.fillRect(sx + 5, Math.round(py), 22, 1);
        ctx.fillStyle = "#451a03";
        ctx.fillRect(sx + 5, Math.round(py) + 3, 22, 1);
        ctx.fillStyle = "#e2e8f0";
        ctx.fillRect(sx + 7, Math.round(py) + 1, 1, 1);
        ctx.fillRect(sx + 24, Math.round(py) + 1, 1, 1);
      }
      const posts = [[sx + 3, sy + 3], [sx + 25, sy + 3], [sx + 3, sy + 23], [sx + 25, sy + 23]];
      for (let i = 0; i < posts.length; i++) {
        const [px, py] = posts[i];
        ctx.fillStyle = "#1c1917";
        ctx.fillRect(px, py, 4, 5);
        ctx.fillStyle = "#78350f";
        ctx.fillRect(px + 1, py + 1, 2, 3);
        ctx.fillStyle = "#d97706";
        ctx.fillRect(px + 1, py + 1, 2, 1);
      }
      ctx.fillStyle = accentGlow;
      ctx.beginPath(); ctx.arc(sx + 27, sy + 4, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = accent;
      ctx.fillRect(sx + 25, sy + 2, 4, 4);
      ctx.fillStyle = accentHi;
      ctx.fillRect(sx + 26, sy + 3, 2, 2);
    } else if (pKind === "galerie") {
      ctx.fillStyle = "rgba(8, 12, 20, 0.45)";
      ctx.beginPath(); ctx.ellipse(sx + 16, sy + 27, 13, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(sx + 16, sy + 15, 13, Math.PI, 0);
      ctx.lineTo(sx + 29, sy + 28); ctx.lineTo(sx + 3, sy + 28); ctx.closePath();
      ctx.fill();
      ctx.fillStyle = pal.wall;
      ctx.beginPath();
      ctx.arc(sx + 16, sy + 15, 11.5, Math.PI, 0);
      ctx.lineTo(sx + 27.5, sy + 27); ctx.lineTo(sx + 4.5, sy + 27); ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = pal.wallHi;
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(sx + 16, sy + 15, 10.5, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
      ctx.fillStyle = "#060913";
      ctx.beginPath();
      ctx.arc(sx + 16, sy + 16, 7.5, Math.PI, 0);
      ctx.lineTo(sx + 23.5, sy + 27); ctx.lineTo(sx + 8.5, sy + 27); ctx.closePath();
      ctx.fill();
      const rGlow = 5 + pulse * 1.6;
      ctx.fillStyle = accentGlow;
      ctx.beginPath(); ctx.arc(sx + 16, sy + 19, rGlow, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = accentHi;
      ctx.beginPath(); ctx.arc(sx + 16, sy + 19, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = accent;
      ctx.fillRect(sx + 6, sy + 17, 2, 4);
      ctx.fillRect(sx + 24, sy + 17, 2, 4);
    } else {
      ctx.fillStyle = "rgba(8, 12, 20, 0.42)";
      ctx.fillRect(sx + 3, sy + 22, 26, 7);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(sx + 4, sy + 19, 24, 9);
      ctx.fillStyle = pal.stepMid;
      ctx.fillRect(sx + 5, sy + 20, 22, 7);
      ctx.fillStyle = pal.stepTop;
      ctx.fillRect(sx + 6, sy + 20, 20, 2);
      for (const px of [sx + 4, sx + 23]) {
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(px, sy + 4, 5, 22);
        ctx.fillStyle = pal.wall;
        ctx.fillRect(px + 1, sy + 5, 3, 20);
        ctx.fillStyle = pal.wallHi;
        ctx.fillRect(px + 1, sy + 5, 3, 2);
        ctx.fillStyle = accent;
        ctx.fillRect(px + 2, sy + 9, 1, 8);
      }
      ctx.strokeStyle = accentGlow;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(sx + 9, sy + 8); ctx.lineTo(sx + 23, sy + 8); ctx.stroke();
      const fy = sy + 14 + Math.sin(t * 4.5) * 1.5;
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(sx + 16, fy - 4.5); ctx.lineTo(sx + 20, fy);
      ctx.lineTo(sx + 16, fy + 4.5); ctx.lineTo(sx + 12, fy); ctx.closePath();
      ctx.fill();
      ctx.fillStyle = accentHi;
      ctx.fillRect(sx + 15, Math.round(fy - 1), 2, 2);
    }

    const bob = Math.round(Math.sin(t * 5) * 1.3);
    const cy = sy + 5 + bob;
    ctx.fillStyle = accentHi;
    ctx.beginPath();
    if (isPrev) {
      ctx.moveTo(sx + 13, cy - 1); ctx.lineTo(sx + 19, cy - 1); ctx.lineTo(sx + 16, cy + 3);
    } else {
      ctx.moveTo(sx + 16, cy - 2); ctx.lineTo(sx + 19, cy + 2); ctx.lineTo(sx + 13, cy + 2);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawBossAltarTile(ctx, sx, sy, bossAlive, t, r, c) {
    ctx.save();
    ctx.fillStyle = "#090d16";
    ctx.fillRect(sx + 2, sy + 14, 28, 15);
    ctx.fillStyle = "#334155";
    ctx.fillRect(sx + 3, sy + 15, 26, 13);
    ctx.fillStyle = "#64748b";
    ctx.fillRect(sx + 3, sy + 15, 26, 3);
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(sx + 10, sy + 23, 12, 2);
    ctx.fillStyle = "#475569";
    ctx.fillRect(sx + 10, sy + 25, 12, 3);

    ctx.fillStyle = "#090d16";
    ctx.fillRect(sx + 8, sy + 6, 16, 14);
    ctx.fillStyle = "#475569";
    ctx.fillRect(sx + 9, sy + 7, 14, 12);
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(sx + 9, sy + 7, 14, 2);
    ctx.fillStyle = bossAlive ? "#e11d48" : "#334155";
    ctx.fillRect(sx + 11, sy + 10, 10, 6);
    ctx.fillStyle = bossAlive ? "#fde047" : "#64748b";
    ctx.fillRect(sx + 14, sy + 11, 4, 4);

    const drawBrazier = (bx, phase) => {
      ctx.fillStyle = "#090d16";
      ctx.fillRect(bx - 3, sy + 11, 6, 11);
      ctx.fillStyle = "#78350f";
      ctx.fillRect(bx - 2, sy + 12, 4, 9);
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(bx - 3, sy + 11, 6, 2);
      if (bossAlive) {
        const fl = Math.sin(t * 9.2 + phase) * 1.2;
        ctx.fillStyle = "#f97316";
        ctx.beginPath();
        ctx.ellipse(bx, sy + 8.5 + fl * 0.35, 3.2, 3.8 + fl * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fde047";
        ctx.beginPath();
        ctx.arc(bx, sy + 9.2 + fl * 0.25, 1.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fef9c3";
        ctx.fillRect(bx - 1, Math.round(sy + 3 + fl), 1.5, 1.5);
      } else {
        ctx.fillStyle = "#475569";
        ctx.fillRect(bx - 2, sy + 10, 4, 1);
      }
    };
    drawBrazier(sx + 5, r);
    drawBrazier(sx + 27, c + 2.1);
    ctx.restore();
  }

  function drawCampTile(ctx, sx, sy, isTower, canExtract, t) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 5.2);
    ctx.save();
    if (isTower) {
      const colMain = canExtract ? "#38bdf8" : "#64748b";
      const colInner = canExtract ? "#818cf8" : "#475569";
      const colCore = canExtract ? "#e0f2fe" : "#94a3b8";
      ctx.fillStyle = "#090d1a";
      ctx.beginPath(); ctx.ellipse(sx + 16, sy + 18, 13, 9.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#1e1b4b";
      ctx.beginPath(); ctx.ellipse(sx + 16, sy + 17, 11.5, 8.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = colMain;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(sx + 16, sy + 17, 10.5, 7.2, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = canExtract ? `rgba(56, 189, 248, ${(0.35 + 0.25 * pulse).toFixed(2)})` : "rgba(100, 116, 139, 0.25)";
      ctx.beginPath(); ctx.ellipse(sx + 16, sy + 17, 7.2, 4.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = colInner;
      ctx.beginPath(); ctx.ellipse(sx + 16, sy + 17, 4.2, 2.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = colCore;
      ctx.beginPath(); ctx.arc(sx + 16, sy + 17, 1.8 + (canExtract ? pulse * 0.8 : 0), 0, Math.PI * 2); ctx.fill();
      if (canExtract) {
        for (let i = 0; i < 4; i++) {
          const ang = t * 1.8 + i * (Math.PI * 0.5);
          const rx = sx + 16 + Math.cos(ang) * 9.5;
          const ry = sy + 17 + Math.sin(ang) * 6.4;
          ctx.fillStyle = "#bae6fd";
          ctx.fillRect(Math.round(rx - 1), Math.round(ry - 1), 2, 2);
        }
      }
    } else {
      const stones = [
        [7, 21], [11, 24], [16, 25], [21, 24], [25, 21], [24, 16], [8, 16], [16, 13]
      ];
      for (let i = 0; i < stones.length; i++) {
        const [ox, oy] = stones[i];
        ctx.fillStyle = "#1c1917";
        ctx.fillRect(sx + ox - 2, sy + oy - 1, 5, 4);
        ctx.fillStyle = i % 2 === 0 ? "#94a3b8" : "#64748b";
        ctx.fillRect(sx + ox - 1, sy + oy, 3, 2);
      }
      ctx.strokeStyle = "#451a03";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx + 9, sy + 22); ctx.lineTo(sx + 23, sy + 16);
      ctx.moveTo(sx + 9, sy + 16); ctx.lineTo(sx + 23, sy + 22);
      ctx.stroke();
      ctx.strokeStyle = "#92400e";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx + 10, sy + 21.5); ctx.lineTo(sx + 22, sy + 16.5);
      ctx.moveTo(sx + 10, sy + 16.5); ctx.lineTo(sx + 22, sy + 21.5);
      ctx.stroke();
      ctx.fillStyle = "#dc2626";
      ctx.beginPath(); ctx.ellipse(sx + 16, sy + 19, 5, 2.5, 0, 0, Math.PI * 2); ctx.fill();
      const fScale = canExtract ? 1 : 0.72;
      const sway = Math.sin(t * 8.5) * 1.4;
      ctx.fillStyle = "#f97316";
      ctx.beginPath();
      ctx.moveTo(sx + 16 + sway * 0.6, sy + 18 - 13 * fScale);
      ctx.quadraticCurveTo(sx + 23, sy + 15, sx + 20.5, sy + 19);
      ctx.lineTo(sx + 11.5, sy + 19);
      ctx.quadraticCurveTo(sx + 9, sy + 15, sx + 16 + sway * 0.6, sy + 18 - 13 * fScale);
      ctx.fill();
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.moveTo(sx + 16 + sway * 0.4, sy + 18 - 9 * fScale);
      ctx.quadraticCurveTo(sx + 20, sy + 16, sx + 18.5, sy + 19);
      ctx.lineTo(sx + 13.5, sy + 19);
      ctx.quadraticCurveTo(sx + 12, sy + 16, sx + 16 + sway * 0.4, sy + 18 - 9 * fScale);
      ctx.fill();
      ctx.fillStyle = "#fef9c3";
      ctx.beginPath(); ctx.arc(sx + 16, sy + 17, 2.2 * fScale, 0, Math.PI * 2); ctx.fill();
      if (canExtract) {
        const ey1 = sy + 15 - ((t * 16) % 12);
        const ey2 = sy + 15 - (((t * 16) + 6) % 12);
        ctx.fillStyle = "#fde047";
        ctx.fillRect(Math.round(sx + 13 + Math.sin(t * 4) * 2), Math.round(ey1), 1.6, 1.6);
        ctx.fillRect(Math.round(sx + 19 + Math.cos(t * 4.5) * 2), Math.round(ey2), 1.6, 1.6);
      }
    }
    ctx.restore();
  }

  function drawFountainTile(ctx, sx, sy, used, t) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 5.4);
    ctx.save();
    ctx.fillStyle = "#1e293b";
    ctx.beginPath(); ctx.ellipse(sx + 16, sy + 20, 13.5, 8.8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = used ? "#475569" : "#94a3b8";
    ctx.beginPath(); ctx.ellipse(sx + 16, sy + 20, 12.2, 7.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = used ? "#64748b" : "#e2e8f0";
    ctx.beginPath(); ctx.ellipse(sx + 16, sy + 17.5, 12.2, 7.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = used ? "#1e293b" : "#0284c7";
    ctx.beginPath(); ctx.ellipse(sx + 16, sy + 17.5, 9.6, 5.2, 0, 0, Math.PI * 2); ctx.fill();
    if (!used) {
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath(); ctx.ellipse(sx + 16, sy + 17.2, 7.8, 3.9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = `rgba(224, 242, 254, ${(0.45 + 0.35 * pulse).toFixed(2)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(sx + 16, sy + 17.2, 4.5 + pulse * 3, 2.1 + pulse * 1.4, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(sx + 13, sy + 10, 6, 8);
    ctx.fillStyle = used ? "#64748b" : "#cbd5e1";
    ctx.fillRect(sx + 14, sy + 10, 4, 7);
    ctx.fillStyle = used ? "#94a3b8" : "#f8fafc";
    ctx.fillRect(sx + 14, sy + 10, 2, 6);
    if (!used) {
      const jetH = 4.5 + Math.sin(t * 7.5) * 1.2;
      ctx.fillStyle = "#bae6fd";
      ctx.fillRect(sx + 15, Math.round(sy + 10 - jetH), 2, Math.round(jetH + 1));
      ctx.strokeStyle = "#e0f2fe";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(sx + 16, sy + 10 - jetH);
      ctx.quadraticCurveTo(sx + 11, sy + 8, sx + 10, sy + 16);
      ctx.moveTo(sx + 16, sy + 10 - jetH);
      ctx.quadraticCurveTo(sx + 21, sy + 8, sx + 22, sy + 16);
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(sx + 15, Math.round(sy + 9 - jetH), 2, 2);
    }
    ctx.restore();
  }

  function renderReliefLayer(rc) {
    const { ctx, session, camX, camY, startCol, endCol, startRow, endRow, isTower, biomeId, p, f, pMoving, fMoving, t, biomeRenderer } = rc;
    const pVisX = p.visX !== undefined ? p.visX : p.x;
    const pVisY = p.visY !== undefined ? p.visY : p.y;
    const fVisX = f ? (f.visX !== undefined ? f.visX : f.x) : 0;
    const fVisY = f ? (f.visY !== undefined ? f.visY : f.y) : 0;
    const mapSize = rc.MAP_SIZE || session.mapSize || WORLD_MAP_SIZE;
    const solidMap = session.grid && session.grid._solidMap;
    const ySortSolid = Boolean(solidMap && biomeRenderer && biomeRenderer.ySortSolidDecors);
    const smW = (session.grid && session.grid[0] && session.grid[0].length) || mapSize;
    for (let r = startRow; r <= endRow; r++) {
      const rowArr = session.grid[r];
      if (!rowArr) continue;
      const rowAbove = r > 0 ? session.grid[r - 1] : null;
      const rowBelow = r < mapSize - 1 ? session.grid[r + 1] : null;
      for (let c = startCol; c <= endCol; c++) {
        const tile = rowArr[c], sx = Math.round(c * TILE_PX - camX), sy = Math.round(r * TILE_PX - camY);
        const tileAbove = rowAbove ? rowAbove[c] : T_WALL;
        const isSolidDecor = ySortSolid && Boolean(solidMap[r * smW + c]);
        if (tile !== T_WALL && tile !== T_HAZARD && tile !== T_BRIDGE) {
          const nIsWall = tileAbove === T_WALL;
          const wIsWall = c > 0 && rowArr[c - 1] === T_WALL;
          const nwIsWall = c > 0 && (rowAbove ? rowAbove[c - 1] === T_WALL : true);
          if (!(biomeRenderer && biomeRenderer.skipWallCastShadow)) drawWallCastShadow(ctx, sx, sy, r, c, biomeId, isTower, nIsWall, wIsWall, nwIsWall);
          if (biomeRenderer && biomeRenderer.drawGroundDecal && (!isSolidDecor || tile === T_FOUNTAIN)) biomeRenderer.drawGroundDecal(ctx, sx, sy, r, c, tile, rc);
        } else if ((tile === T_HAZARD || tile === T_BRIDGE) && biomeRenderer && biomeRenderer.drawHazardDecal) {
          biomeRenderer.drawHazardDecal(ctx, sx, sy, r, c, tile, rc);
        }
        if (tile === T_GRASS) {
          const nG = rowAbove ? rowAbove[c] === T_GRASS : false;
          const sG = rowBelow ? rowBelow[c] === T_GRASS : false;
          const wG = c > 0 && rowArr[c - 1] === T_GRASS;
          const eG = c < mapSize - 1 && rowArr[c + 1] === T_GRASS;
          let pDx = pVisX - c, pDy = pVisY - r, mov = Boolean(pMoving);
          if (f && Math.hypot(fVisX - c, fVisY - r) < Math.hypot(pDx, pDy)) {
            pDx = fVisX - c; pDy = fVisY - r; mov = Boolean(fMoving);
          }
          if (!(biomeRenderer && biomeRenderer.drawReliefTile && biomeRenderer.drawReliefTile(ctx, sx, sy, r, c, tile, rc, { pDx, pDy, mov }))) {
            drawTallGrassTileBiome(ctx, sx, sy, r, c, biomeId, isTower, t, nG, sG, wG, eG, pDx, pDy, mov);
          }
        } else if (tile === T_CAMP) {
          const canExtract = typeof window._WE.isExtractionAllowed === "function" ? Boolean(window._WE.isExtractionAllowed()) : true;
          if (!(biomeRenderer && biomeRenderer.drawReliefTile && biomeRenderer.drawReliefTile(ctx, sx, sy, r, c, tile, rc, { canExtract, isTower }))) {
            drawGroundShadow(sx, sy, 11.5, 4.5, 25, 0.42);
            drawCampTile(ctx, sx, sy, isTower, canExtract, t);
          }
        } else if (tile === T_ALTAR) {
          if (isTower) {
            const unlocked = !session.bossEntity || Boolean(session.bossEntity.defeated);
            if (!(biomeRenderer && biomeRenderer.drawReliefTile && biomeRenderer.drawReliefTile(ctx, sx, sy, r, c, tile, rc, { unlocked, isTower }))) {
              drawTowerStairsTile(ctx, sx, sy, unlocked, t);
            }
          } else {
            drawGroundShadow(sx, sy, 13, 4.8, 27, 0.44);
            const bossAlive = Boolean(session.bossEntity && !session.bossEntity.defeated);
            if (!(biomeRenderer && biomeRenderer.drawReliefTile && biomeRenderer.drawReliefTile(ctx, sx, sy, r, c, tile, rc, { bossAlive }))) {
              drawBossAltarTile(ctx, sx, sy, bossAlive, t, r, c);
            }
          }
        } else if (tile === T_FOUNTAIN) {
          if (!isSolidDecor) {
            const fObj = findByTile(session.fountains, c, r);
            const used = Boolean(fObj && fObj.used);
            if (!(biomeRenderer && biomeRenderer.drawReliefTile && biomeRenderer.drawReliefTile(ctx, sx, sy, r, c, tile, rc, { fountain: fObj, used, isTower }))) {
              drawGroundShadow(sx, sy, 12.5, 4.8, 26, 0.42);
              drawFountainTile(ctx, sx, sy, used, t);
            }
          }
        } else if (tile === T_PASSAGE) {
          const psgInfo = findByTile(session.passages, c, r);
          const pKind = psgInfo ? psgInfo.kind : "passage";
          const isPrev = Boolean(psgInfo && psgInfo.direction === "prev");
          if (!(biomeRenderer && biomeRenderer.drawReliefTile && biomeRenderer.drawReliefTile(ctx, sx, sy, r, c, tile, rc, { psgInfo, pKind, isPrev }))) {
            drawBiomePassageTile(ctx, sx, sy, pKind, isPrev, t, biomeId);
          }
        }
      }
    }
    drawFootprints(camX, camY);
    if (Array.isArray(session.pathQueue) && session.pathQueue.length > 0) {
      const dest = session.pathQueue[session.pathQueue.length - 1];
      const dx = dest.x !== undefined ? dest.x : dest.col;
      const dy = dest.y !== undefined ? dest.y : dest.row;
      if (Number.isFinite(dx) && Number.isFinite(dy)) {
        ctx.strokeStyle = "#fde047"; ctx.lineWidth = 2;
        ctx.strokeRect(Math.round(dx * TILE_PX - camX + 4), Math.round(dy * TILE_PX - camY + 4), TILE_PX - 8, TILE_PX - 8);
      }
    }
  }

  function drawPoiEntity(ctx, poi, sx, sy, t) {
    const used = Boolean(poi.used);
    const pType = (poi.type === "spring" || poi.type === "stele") ? poi.type : "shrine";
    const pulse = used ? 0 : (0.5 + 0.5 * Math.sin(t * 4.5 + poi.x));
    drawGroundShadow(sx, sy, 11.5, 4.2, 26, used ? 0.25 : 0.42);
    ctx.save();
    if (pType === "spring") {
      ctx.fillStyle = "#064e3b";
      ctx.beginPath(); ctx.ellipse(sx + 16, sy + 19, 13, 7.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = used ? "#334155" : "#15803d";
      ctx.beginPath(); ctx.ellipse(sx + 16, sy + 18.5, 11.8, 6.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = used ? "#1e293b" : "#059669";
      ctx.beginPath(); ctx.ellipse(sx + 16, sy + 18.5, 9.5, 5.1, 0, 0, Math.PI * 2); ctx.fill();
      if (!used) {
        ctx.fillStyle = `rgba(52, 211, 153, ${(0.72 + 0.25 * pulse).toFixed(2)})`;
        ctx.beginPath(); ctx.ellipse(sx + 16, sy + 18.2, 7.4, 3.6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#a7f3d0";
        ctx.fillRect(sx + 12, sy + 16, 5, 1.5);
      }
      const rocks = [[5, 17, 4, 3], [24, 18, 4, 3], [9, 12, 5, 3], [20, 12, 4, 3], [14, 24, 5, 3]];
      for (let i = 0; i < rocks.length; i++) {
        const [rx, ry, rw, rh] = rocks[i];
        ctx.fillStyle = used ? "#475569" : (i % 2 === 0 ? "#4ade80" : "#64748b");
        ctx.fillRect(sx + rx, sy + ry, rw, rh);
        ctx.fillStyle = used ? "#334155" : "#166534";
        ctx.fillRect(sx + rx, sy + ry + rh - 1, rw, 1);
      }
      ctx.fillStyle = used ? "#475569" : "#22c55e";
      ctx.fillRect(sx + 5, sy + 9, 1.5, 8);
      ctx.fillRect(sx + 7.5, sy + 11, 1.5, 6);
      ctx.fillRect(sx + 25.5, sy + 10, 1.5, 7);
      if (!used) {
        const b1 = sy + 17 - ((t * 11 + poi.x * 3) % 10);
        const b2 = sy + 18 - ((t * 11 + poi.y * 5 + 5) % 10);
        ctx.fillStyle = "#d1fae5";
        ctx.fillRect(sx + 14, Math.round(b1), 2, 2);
        ctx.fillRect(sx + 19, Math.round(b2), 1.8, 1.8);
      }
    } else if (pType === "stele") {
      const isRareStele = poi.steleTier === "rare";
      ctx.fillStyle = "#090d16";
      ctx.beginPath();
      ctx.moveTo(sx + 16, sy + 2); ctx.lineTo(sx + 22, sy + 8);
      ctx.lineTo(sx + 23, sy + 24); ctx.lineTo(sx + 26, sy + 27);
      ctx.lineTo(sx + 6, sy + 27); ctx.lineTo(sx + 9, sy + 24);
      ctx.lineTo(sx + 10, sy + 8); ctx.closePath();
      ctx.fill();
      ctx.fillStyle = used ? "#334155" : (isRareStele ? "#7c2d12" : "#3b0764");
      ctx.beginPath();
      ctx.moveTo(sx + 16, sy + 3.5); ctx.lineTo(sx + 21, sy + 8.5);
      ctx.lineTo(sx + 22, sy + 24); ctx.lineTo(sx + 10, sy + 24);
      ctx.lineTo(sx + 11, sy + 8.5); ctx.closePath();
      ctx.fill();
      ctx.fillStyle = used ? "#475569" : (isRareStele ? "#9a3412" : "#581c87");
      ctx.beginPath();
      ctx.moveTo(sx + 16, sy + 3.5); ctx.lineTo(sx + 16, sy + 24);
      ctx.lineTo(sx + 10, sy + 24); ctx.lineTo(sx + 11, sy + 8.5); ctx.closePath();
      ctx.fill();
      ctx.fillStyle = used ? "#1e293b" : (isRareStele ? "#78350f" : "#475569");
      ctx.fillRect(sx + 7, sy + 23, 18, 4);
      ctx.fillStyle = used ? "#475569" : (isRareStele ? "#f59e0b" : "#94a3b8");
      ctx.fillRect(sx + 8, sy + 23, 16, 1.5);
      ctx.fillStyle = used
        ? "#64748b"
        : (isRareStele
          ? `rgba(251, 146, 60, ${(0.72 + 0.28 * pulse).toFixed(2)})`
          : `rgba(240, 171, 252, ${(0.65 + 0.35 * pulse).toFixed(2)})`);
      ctx.fillRect(sx + 13, sy + 10, 6, 2);
      ctx.fillRect(sx + 15, sy + 12, 2, 8);
      ctx.fillRect(sx + 12, sy + 15, 8, 2);
      if (!used) {
        ctx.fillStyle = isRareStele ? "#fff7ed" : "#fdf4ff";
        ctx.fillRect(sx + 15, sy + 15, 2, 2);
        const fy = sy + 9 + Math.sin(t * 4.2 + poi.x) * 2;
        ctx.fillStyle = isRareStele ? "#fb923c" : "#e879f9";
        ctx.fillRect(sx + 7, Math.round(fy), 2, 2);
        ctx.fillRect(sx + 23, Math.round(sy + 14 - Math.sin(t * 4.2 + poi.y) * 2), 2, 2);
        if (isRareStele) {
          ctx.fillStyle = "#fdba74";
          ctx.fillRect(sx + 15, Math.round(sy + 1.5 - Math.sin(t * 5.2 + poi.x) * 1.5), 2, 2);
        }
      }
    } else {
      ctx.fillStyle = "#090d16";
      ctx.fillRect(sx + 5, sy + 15, 22, 12);
      ctx.fillStyle = used ? "#334155" : "#64748b";
      ctx.fillRect(sx + 6, sy + 22, 20, 4);
      ctx.fillStyle = used ? "#475569" : "#cbd5e1";
      ctx.fillRect(sx + 8, sy + 18, 16, 4);
      ctx.fillStyle = used ? "#475569" : "#b45309";
      ctx.fillRect(sx + 10, sy + 14, 12, 5);
      ctx.fillStyle = used ? "#64748b" : "#fbbf24";
      ctx.fillRect(sx + 10, sy + 14, 12, 1.5);
      ctx.fillStyle = used ? "#64748b" : "#e2e8f0";
      ctx.fillRect(sx + 7, sy + 12, 2.5, 10);
      ctx.fillRect(sx + 22.5, sy + 12, 2.5, 10);
      const fy = used ? sy + 11 : Math.round(sy + 7.5 + Math.sin(t * 4.8 + poi.x) * 2);
      if (!used) {
        ctx.fillStyle = `rgba(253, 224, 71, ${(0.22 + 0.18 * pulse).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(sx + 16, fy, 6.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = used ? "#64748b" : "#f59e0b";
      ctx.beginPath();
      ctx.moveTo(sx + 16, fy - 5.5); ctx.lineTo(sx + 20.5, fy);
      ctx.lineTo(sx + 16, fy + 5.5); ctx.lineTo(sx + 11.5, fy); ctx.closePath();
      ctx.fill();
      ctx.fillStyle = used ? "#94a3b8" : "#fef08a";
      ctx.beginPath();
      ctx.moveTo(sx + 16, fy - 5.5); ctx.lineTo(sx + 16, fy + 5.5);
      ctx.lineTo(sx + 11.5, fy); ctx.closePath();
      ctx.fill();
      if (!used) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(sx + 14, fy - 2, 2, 2);
      }
    }
    ctx.restore();
  }

  function isChestLockedByMiniboss(session, ch, isTower) {
    return Boolean(!isTower && ch && !ch.opened && ch.guardedByMiniboss && session && session.minibossEntity && !session.minibossEntity.defeated && session.minibossEntity.alive !== false);
  }

  function drawChestEntity(ctx, ch, sx, sy, isTower, t, session) {
    drawGroundShadow(sx, sy, 11.5, 4.2, 25, ch.opened ? 0.28 : 0.44);
    const guarded = isChestLockedByMiniboss(session, ch, isTower);
    ctx.save();
    if (!ch.opened) {
      const p = 0.5 + 0.5 * Math.sin(t * 3.8 + ch.x);
      ctx.fillStyle = guarded
        ? `rgba(251, 146, 60, ${(0.16 + 0.12 * p).toFixed(2)})`
        : (isTower ? `rgba(129, 140, 248, ${(0.18 + 0.12 * p).toFixed(2)})` : `rgba(253, 224, 71, ${(0.16 + 0.12 * p).toFixed(2)})`);
      ctx.beginPath(); ctx.ellipse(sx + HALF_TILE, sy + 23.5, 13, 5.2, 0, 0, Math.PI * 2); ctx.fill();

      const woodDk = isTower ? "#1e1b4b" : (guarded ? "#451a03" : "#78350f");
      const woodMd = isTower ? "#3730a3" : (guarded ? "#7c2d12" : "#b45309");
      const woodHi = isTower ? "#6366f1" : (guarded ? "#c2410c" : "#d97706");
      const trim = isTower ? "#c7d2fe" : (guarded ? "#fb923c" : "#facc15");
      const trimHi = isTower ? "#eef2ff" : (guarded ? "#fed7aa" : "#fef08a");

      ctx.fillStyle = "#0f172a";
      ctx.fillRect(sx + 5, sy + 7, 22, 18);
      ctx.fillStyle = woodMd;
      ctx.fillRect(sx + 6, sy + 8, 20, 7);
      ctx.fillStyle = woodHi;
      ctx.fillRect(sx + 7, sy + 9, 18, 3);
      ctx.fillStyle = "rgba(255, 255, 255, 0.38)";
      ctx.fillRect(sx + 9, sy + 9, 7, 1);
      ctx.fillStyle = woodDk;
      ctx.fillRect(sx + 6, sy + 16, 20, 8);
      ctx.fillStyle = trim;
      ctx.fillRect(sx + 6, sy + 14, 20, 2);
      ctx.fillRect(sx + 7, sy + 8, 2, 16);
      ctx.fillRect(sx + 23, sy + 8, 2, 16);
      ctx.fillStyle = trimHi;
      ctx.fillRect(sx + 7, sy + 8, 2, 2);
      ctx.fillRect(sx + 23, sy + 8, 2, 2);

      ctx.fillStyle = "#0f172a";
      ctx.fillRect(sx + 13, sy + 13, 6, 6);
      ctx.fillStyle = guarded ? "#f43f5e" : (isTower ? "#38bdf8" : "#fde047");
      ctx.fillRect(sx + 14, sy + 14, 4, 4);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(sx + 15, sy + 14, 1.5, 1.5);

      if (guarded) {
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(sx + 6, sy + 9); ctx.lineTo(sx + 26, sy + 23);
        ctx.moveTo(sx + 26, sy + 9); ctx.lineTo(sx + 6, sy + 23);
        ctx.stroke();
        ctx.fillStyle = "#fb7185";
        ctx.beginPath(); ctx.arc(sx + 16, sy + 16, 2.8 + p * 0.6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fef08a";
        ctx.fillRect(sx + 15, sy + 15, 2, 2);
      } else if (p > 0.6) {
        ctx.fillStyle = "#fef9c3";
        ctx.fillRect(sx + 22, sy + 5, 3, 1);
        ctx.fillRect(sx + 23, sy + 4, 1, 3);
      }
    } else {
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(sx + 5, sy + 5, 22, 20);
      ctx.fillStyle = isTower ? "#312e81" : "#57534e";
      ctx.fillRect(sx + 6, sy + 6, 20, 5);
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(sx + 7, sy + 6, 2, 5);
      ctx.fillRect(sx + 23, sy + 6, 2, 5);
      ctx.fillStyle = "#090d16";
      ctx.fillRect(sx + 7, sy + 11, 18, 5);
      ctx.fillStyle = isTower ? "#1e1b4b" : "#44403c";
      ctx.fillRect(sx + 6, sy + 16, 20, 8);
      ctx.fillStyle = "#64748b";
      ctx.fillRect(sx + 6, sy + 15, 20, 1.5);
      ctx.fillRect(sx + 7, sy + 16, 2, 8);
      ctx.fillRect(sx + 23, sy + 16, 2, 8);
      ctx.fillRect(sx + 14, sy + 16, 4, 3);
    }
    ctx.restore();
  }

  const _yPool = [];
  const _ySort = [];
  let _yCount = 0;
  function _cmpYSlot(a, b) { return a.y - b.y; }
  function _pushYSlot(y, kind, a, b, c, d, e, ref) {
    let slot = _yPool[_yCount];
    if (!slot) {
      slot = { y: 0, kind: 0, a: 0, b: 0, c: 0, d: 0, e: 0, ref: null };
      _yPool[_yCount] = slot;
    }
    slot.y = y; slot.kind = kind; slot.a = a; slot.b = b;
    slot.c = c; slot.d = d; slot.e = e; slot.ref = ref;
    _ySort[_yCount] = slot;
    _yCount++;
  }

  function renderYSortedLayer(rc) {
    const { ctx, session, camX, camY, startCol, endCol, startRow, endRow, isTower, biomeId, p, pMoving, pWalkPhase, t, biomeRenderer } = rc;
    const viewW = rc.viewW || LOGICAL_W, viewH = rc.viewH || LOGICAL_H;
    const mapSize = rc.MAP_SIZE || session.mapSize || WORLD_MAP_SIZE;
    const solidMap = session.grid && session.grid._solidMap;
    const ySortSolid = Boolean(solidMap && biomeRenderer && biomeRenderer.ySortSolidDecors);
    const smW = (session.grid && session.grid[0] && session.grid[0].length) || mapSize;
    _yCount = 0;

    for (let r = startRow; r <= endRow; r++) {
      const rowArr = session.grid[r];
      if (!rowArr) continue;
      for (let c = startCol; c <= endCol; c++) {
        const cell = rowArr[c];
        if (cell !== T_WALL) {
          if (ySortSolid && solidMap[r * smW + c]) {
            const sx = Math.round(c * TILE_PX - camX), sy = Math.round(r * TILE_PX - camY);
            _pushYSlot((r + 1) * TILE_PX - 2, 8, sx, sy, r, c, cell, null);
          }
          continue;
        }
        const sx = Math.round(c * TILE_PX - camX), sy = Math.round(r * TILE_PX - camY);
        const nb = getTileNeighbors(session.grid, r, c, mapSize);
        const mask =
          (nb[0] === T_WALL ? 1 : 0) | (nb[1] === T_WALL ? 2 : 0) |
          (nb[2] === T_WALL ? 4 : 0) | (nb[3] === T_WALL ? 8 : 0) |
          (nb[4] === T_WALL ? 16 : 0) | (nb[5] === T_WALL ? 32 : 0) |
          (nb[6] === T_WALL ? 64 : 0) | (nb[7] === T_WALL ? 128 : 0);
        _pushYSlot((r + 1) * TILE_PX - 2, 1, sx, sy, r, c, mask, null);
      }
    }
    if (!isTower && Array.isArray(session.pois)) {
      for (let i = 0; i < session.pois.length; i++) {
        const poi = session.pois[i];
        const sx = Math.round(poi.x * TILE_PX - camX), sy = Math.round(poi.y * TILE_PX - camY);
        if (sx < -TILE_PX || sy < -TILE_PX || sx > viewW || sy > viewH) continue;
        _pushYSlot((poi.y + 1) * TILE_PX - 3, 2, sx, sy, 0, 0, 0, poi);
      }
    }
    if (Array.isArray(session.chests)) {
      for (let i = 0; i < session.chests.length; i++) {
        const ch = session.chests[i];
        const sx = Math.round(ch.x * TILE_PX - camX), sy = Math.round(ch.y * TILE_PX - camY);
        if (sx < -TILE_PX || sy < -TILE_PX || sx > viewW || sy > viewH) continue;
        _pushYSlot((ch.y + 1) * TILE_PX - 4, 3, sx, sy, 0, 0, 0, ch);
      }
    }
    if (Array.isArray(session.monsters)) {
      for (let i = 0; i < session.monsters.length; i++) {
        const mob = session.monsters[i];
        if (mob.defeated) continue;
        const mVisX = mob.visX !== undefined ? mob.visX : mob.x, mVisY = mob.visY !== undefined ? mob.visY : mob.y;
        const mobProg = mob.moveProgress !== undefined ? mob.moveProgress : 1;
        const mobBob = mobProg < 1 ? Math.round(Math.sin(mobProg * Math.PI) * 2) : Math.round(Math.sin(t * 3.2 + mob.homeX) * 0.8);
        const sx = Math.round(mVisX * TILE_PX - camX), sy = Math.round(mVisY * TILE_PX - camY) - mobBob;
        if (sx < -TILE_PX || sy < -TILE_PX || sx > viewW || sy > viewH) continue;
        _pushYSlot((mVisY + 0.5) * TILE_PX + 9, 4, sx, sy, mobBob, sy + 27 + mobBob, 0, mob);
      }
    }
    if (!isTower && session.minibossEntity && !session.minibossEntity.defeated) {
      const mb = session.minibossEntity;
      const mbx = Math.round(mb.x * TILE_PX - camX), mby = Math.round(mb.y * TILE_PX - camY);
      if (mbx >= -TILE_PX && mby >= -TILE_PX && mbx <= viewW && mby <= viewH) {
        _pushYSlot((mb.y + 0.5) * TILE_PX + 10, 5, mbx, mby, 0, 0, 0, mb);
      }
    }
    const hasBossSpr = (isTower || Boolean(session.hasBoss)) && Boolean(session.bossEntity && !session.bossEntity.defeated && session.bossX >= 0 && session.bossY >= 0 && session.bossEntity.x >= 0 && session.bossEntity.y >= 0);
    if (hasBossSpr) {
      const be = session.bossEntity;
      const bx = Math.round(be.x * TILE_PX - camX), by = Math.round(be.y * TILE_PX - camY);
      _pushYSlot((be.y + 0.5) * TILE_PX + 11, 6, bx, by, 0, 0, 0, be);
    }
    const px = Math.round(p.visX * TILE_PX - camX), pyBase = Math.round(p.visY * TILE_PX - camY);
    _pushYSlot((p.visY + 0.5) * TILE_PX + 10, 7, px, pyBase, 0, 0, 0, null);

    _ySort.length = _yCount;
    _ySort.sort(_cmpYSlot);
    for (let i = 0; i < _yCount; i++) {
      const it = _ySort[i];
      const k = it.kind;
      if (k === 1) {
        const m = it.e;
        if (!(biomeRenderer && biomeRenderer.drawWallTile && biomeRenderer.drawWallTile(ctx, it.a, it.b, it.c, it.d, t, Boolean(m & 1), Boolean(m & 2), Boolean(m & 4), Boolean(m & 8)))) {
          drawWallTileBiome(ctx, it.a, it.b, it.c, it.d, biomeId, isTower, t,
            Boolean(m & 1), Boolean(m & 2), Boolean(m & 4), Boolean(m & 8),
            Boolean(m & 16), Boolean(m & 32), Boolean(m & 64), Boolean(m & 128));
        }
      } else if (k === 8) {
        if (it.e === T_FOUNTAIN) {
          const fObj = findByTile(session.fountains, it.d, it.c);
          const used = Boolean(fObj && fObj.used);
          if (!(biomeRenderer && biomeRenderer.drawReliefTile && biomeRenderer.drawReliefTile(ctx, it.a, it.b, it.c, it.d, it.e, rc, { fountain: fObj, used, isTower }))) {
            drawGroundShadow(it.a, it.b, 12.5, 4.8, 26, 0.42);
            drawFountainTile(ctx, it.a, it.b, used, t);
          }
        } else if (biomeRenderer && biomeRenderer.drawGroundDecal) {
          biomeRenderer.drawGroundDecal(ctx, it.a, it.b, it.c, it.d, it.e, rc);
        }
      } else if (k === 2) {
        if (!(biomeRenderer && biomeRenderer.drawPoiEntity && biomeRenderer.drawPoiEntity(ctx, it.ref, it.a, it.b, t, session))) {
          drawPoiEntity(ctx, it.ref, it.a, it.b, t);
        }
      } else if (k === 3) {
        drawChestEntity(ctx, it.ref, it.a, it.b, isTower, t, session);
      } else if (k === 4) {
        const mob = it.ref, sx = it.a, sy = it.b, mobBob = it.c, groundY = it.d;
        const leadEvo = (Array.isArray(mob.group) && mob.group[0] && mob.group[0].evoStage) || 0;
        drawGroundShadow(sx, sy + mobBob, 11.5, 4.6, 27, 0.44);
        if (mob.hasShiny) {
          ctx.save();
          ctx.strokeStyle = `rgba(253, 224, 71, ${(0.60 + 0.35 * Math.sin(t * 5)).toFixed(2)})`;
          ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.ellipse(sx + HALF_TILE, groundY, 13.5, 5.4, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        } else if (mob.aggro) {
          ctx.save();
          ctx.strokeStyle = `rgba(244, 63, 94, ${(0.55 + 0.35 * Math.sin(t * 9)).toFixed(2)})`;
          ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.ellipse(sx + HALF_TILE, groundY, 13, 5.2, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        } else if (leadEvo === 1 || leadEvo === 2) {
          ctx.save();
          ctx.strokeStyle = leadEvo === 2 ? "rgba(250, 204, 21, 0.52)" : "rgba(34, 211, 238, 0.48)";
          ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.ellipse(sx + HALF_TILE, groundY, 12.5, 5, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        }
        drawMonsterTileSprite(mob.leadSpecies, sx, sy, mob.hasShiny, leadEvo, 1.18, t, mob.dir === "left", { shadow: false });
        const pop = mob.alertTimer > 0 ? Math.round(Math.sin((1 - mob.alertTimer / 0.85) * Math.PI) * 3) : 0;
        const badgeLift = leadEvo === 2 ? 20 : (leadEvo === 1 ? 16 : 12);
        drawExploreMonsterBadge(ctx, mob.leadSpecies, sx + HALF_TILE, sy - badgeLift - pop, {
          isShiny: Boolean(mob.hasShiny),
          alert: Boolean(mob.aggro || mob.alertTimer > 0)
        });
      } else if (k === 5) {
        const mb = it.ref, mbx = it.a, mby = it.b;
        drawGroundShadow(mbx, mby, 13.5, 5.2, 28, 0.48);
        ctx.save();
        ctx.strokeStyle = `rgba(251, 146, 60, ${(0.65 + 0.35 * Math.sin(t * 6.5)).toFixed(2)})`;
        ctx.lineWidth = 2; ctx.setLineDash([4, 2]);
        ctx.beginPath(); ctx.ellipse(mbx + HALF_TILE, mby + 28, 15.5, 6, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
        drawMonsterTileSprite(mb.leadSpecies, mbx, mby, mb.hasShiny, mb.leadEvoStage || 0, 1.30, t, mb.dir === "left", { shadow: false });
        drawExploreMonsterBadge(ctx, mb.leadSpecies, mbx + HALF_TILE, mby + TILE_PX + 5, {
          isShiny: Boolean(mb.hasShiny),
          borderColor: "#fb923c"
        });
      } else if (k === 6) {
        const be = it.ref, bx = it.a, by = it.b;
        const isSolarCore = !isTower && session.themeHint === "sanctuaire_coeur";
        if (!isSolarCore) {
          drawGroundShadow(bx, by, 15.5, 5.8, 29, 0.52);
          ctx.save();
          ctx.strokeStyle = isTower ? "#f59e0b" : "#f43f5e"; ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.ellipse(bx + HALF_TILE, by + 29, 17.5, 6.8, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        }
        const bossL = Array.isArray(be.group) && be.group.length > 0 ? be.group[0] : null;
        const evo = bossL && bossL.evoStage != null ? bossL.evoStage : computeBossEvoStage(session.zone, bossL ? bossL.level : undefined);
        drawMonsterTileSprite(be.leadSpecies, bx, by, Boolean(bossL && bossL.shiny), evo, 1.44, t, be.dir === "left", { shadow: false });
        drawExploreMonsterBadge(ctx, be.leadSpecies, bx + HALF_TILE, by + TILE_PX + 6, {
          isShiny: Boolean(bossL && bossL.shiny),
          borderColor: isTower ? "#f59e0b" : "#fb7185"
        });
      } else if (k === 7) {
        drawTrainer(it.a, it.b, p.dir || "down", pMoving, pWalkPhase);
      }
      it.ref = null;
    }
  }

  function renderOverlayLayer(rc) {
    const { ctx, session, camX, camY, startCol, endCol, startRow, endRow, isTower, biomeId, p, f, leader, pMoving, t, biomeRenderer } = rc;
    const mapSize = rc.MAP_SIZE || session.mapSize || WORLD_MAP_SIZE;
    const pVisX = p.visX !== undefined ? p.visX : p.x;
    const pVisY = p.visY !== undefined ? p.visY : p.y;
    for (let r = startRow; r <= endRow; r++) {
      const rowOverlap = session.grid[r];
      if (!rowOverlap) continue;
      for (let c = startCol; c <= endCol; c++) {
        const tile = rowOverlap[c];
        if (tile === T_WALL) {
          const behind = (Math.round(pVisY) === r - 1 && Math.abs(pVisX - c) < 0.90) ||
            (leader && f && Math.round(f.visY) === r - 1 && Math.abs(f.visX - c) < 0.90);
          if (behind) {
            const sx = Math.round(c * TILE_PX - camX), sy = Math.round(r * TILE_PX - camY);
            const nb = getTileNeighbors(session.grid, r, c, mapSize);
            if (!(biomeRenderer && biomeRenderer.drawWallCanopy && biomeRenderer.drawWallCanopy(ctx, sx, sy, r, c, t))) drawWallCanopyBiome(ctx, sx, sy, r, c, biomeId, isTower, t, nb[0] === T_WALL, nb[1] === T_WALL, nb[2] === T_WALL, nb[3] === T_WALL);
          }
        } else if (tile === T_GRASS && Math.abs(pVisX - c) < 0.72 && Math.abs(pVisY - r) < 0.72) {
          const sx = Math.round(c * TILE_PX - camX), sy = Math.round(r * TILE_PX - camY);
          if (!(biomeRenderer && biomeRenderer.drawTallGrassForeground && biomeRenderer.drawTallGrassForeground(ctx, sx, sy, r, c, t, pVisX - c, pVisY - r, Boolean(pMoving)))) {
            drawTallGrassForegroundBiome(ctx, sx, sy, r, c, biomeId, isTower, t, pVisX - c, pVisY - r, Boolean(pMoving));
          }
        }
      }
    }
    drawExploreParticles(t);
    if (exploreFxParticles) exploreFxParticles.draw(ctx, session.camera);
    if (biomeRenderer && biomeRenderer.drawAtmosphere) biomeRenderer.drawAtmosphere(rc);
    drawDynamicLighting(t, camX, camY, startCol, endCol, startRow, endRow, isTower, biomeId);
    drawCloudShadowsAndVignette(biomeId, isTower);
  }

  function drawChestInteractIcons(rc) {
    const { ctx, session, camX, camY, isTower, p, t } = rc;
    const viewW = rc.viewW || LOGICAL_W, viewH = rc.viewH || LOGICAL_H;
    if (!session || session.paused || session.chestOverlayOpen || !p || !Array.isArray(session.chests)) return;
    for (let i = 0; i < session.chests.length; i++) {
      const ch = session.chests[i];
      if (!ch || ch.opened) continue;
      if (Math.abs(p.x - ch.x) + Math.abs(p.y - ch.y) !== 1) continue;
      const sx = Math.round(ch.x * TILE_PX - camX), sy = Math.round(ch.y * TILE_PX - camY);
      if (sx < -TILE_PX || sy < -TILE_PX || sx > viewW + TILE_PX || sy > viewH + TILE_PX) continue;
      const guarded = isChestLockedByMiniboss(session, ch, isTower);
      if (MR && MR.drawChestInteractIcon) {
        MR.drawChestInteractIcon(ctx, sx, sy, { guarded, t, phase: ch.x, tilePx: TILE_PX });
      }
    }
  }

  function renderHudLayer(rc) {
    drawLandmarkLabels(rc.camX, rc.camY, rc.isTower);
    drawChestInteractIcons(rc);
    drawExploreMiniRadar(rc.t, rc.isTower);
  }

  const EXPLORE_PIPELINE_LAYERS = {
    ground: (_g, st) => renderGroundLayer(st),
    relief: (_g, st) => renderReliefLayer(st),
    ySorted: (_g, st) => renderYSortedLayer(st),
    overlay: (_g, st) => renderOverlayLayer(st),
    hud: (_g, st) => renderHudLayer(st)
  };

  function spawnExploreBurst(tileX, tileY, color = "#fde047") {
    if (!exploreFxParticles) return;
    const cx = tileX * TILE_PX + HALF_TILE, cy = tileY * TILE_PX + HALF_TILE;
    if (MR && MR.spawnBurst) {
      MR.spawnBurst(exploreFxParticles, cx, cy, { count: 8, speed: 28, gravity: 30, life: 0.42, size: 2.5, color, upBias: -8 });
      return;
    }
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8;
      exploreFxParticles.spawn({ x: cx, y: cy, vx: Math.cos(a) * 28, vy: Math.sin(a) * 28 - 8, gravity: 30, life: 0.42, size: 2.5, color });
    }
  }

  const _rcBuf = {};
  function drawFrame(now, frameOpts) {
    const entryToken = window._WE.rafToken;
    const { session, canvas } = window._WE;
    if (!session || !canvas || !session.player || !Array.isArray(session.grid)) { window._WE.rafId = null; return; }
    if (!document.body.contains(canvas)) { window._WE.stopLoop(); return; }
    let ctx = window._WE.ctx;
    let curW = LOGICAL_W, curH = LOGICAL_H;
    if (MR && MR.prepareCanvas) {
      const vp = MR.prepareCanvas(canvas, { logicalW: LOGICAL_W, logicalH: LOGICAL_H, clear: false });
      if (vp && vp.ctx) { ctx = vp.ctx; window._WE.ctx = ctx; curW = vp.logicalW || LOGICAL_W; curH = vp.logicalH || LOGICAL_H; }
    } else if (ME && ME.Viewport && ME.Viewport.setupCanvas) {
      const vp = ME.Viewport.setupCanvas(canvas, { logicalW: LOGICAL_W, logicalH: LOGICAL_H });
      if (vp && vp.ctx) { ctx = vp.ctx; window._WE.ctx = ctx; curW = vp.logicalW || LOGICAL_W; curH = vp.logicalH || LOGICAL_H; }
    }
    session._dynViewW = curW;
    session._dynViewH = curH;
    if (!ctx) { window._WE.rafId = null; return; }
    ctx.imageSmoothingEnabled = false;
    const safeNow = Number.isFinite(now) ? now : performance.now();
    const prevTime = window._WE.lastTime;
    const rawDt = (frameOpts && typeof frameOpts === "object" && Number.isFinite(frameOpts.dt))
      ? frameOpts.dt
      : ((Number.isFinite(prevTime) && prevTime > 0) ? (safeNow - prevTime) / 1000 : 0);
    const dt = Number.isFinite(rawDt) ? Math.max(0, Math.min(0.05, rawDt)) : 0;
    window._WE.lastTime = safeNow;
    const t = safeNow / 1000, p = session.player, f = null;

    if (!session.paused) {
      if (typeof window._WE.updateMovement === "function") {
        window._WE.updateMovement(dt);
      }
      if (entryToken !== window._WE.rafToken || !window._WE.session) return;
      if (!session.paused) {
        window._WE.updatePatrols(dt);
      }
      updateExploreParticles(dt);
      if (exploreFxParticles) exploreFxParticles.update(dt);
      updateFootprints(dt);
      updateCloudShadows(dt);
    }
    if (entryToken !== window._WE.rafToken || !window._WE.session) return;

    if (p.visX === undefined) p.visX = p.x;
    if (p.visY === undefined) p.visY = p.y;
    if (f) {
      if (f.visX === undefined) f.visX = f.x;
      if (f.visY === undefined) f.visY = f.y;
    }
    const pMoving = Boolean(p.moving);
    const pWalkPhase = Number.isFinite(p.walkPhase)
      ? p.walkPhase
      : (Number.isFinite(p.step) ? p.step * Math.PI * 2 : 0);
    const fMoving = Boolean(f && f.moving);

    const isTower = session.mode === "tower", MAP_SIZE = session.mapSize || WORLD_MAP_SIZE;
    const biomeId = isTower ? "tower" : ((session.zone && session.zone.id) || "prairie");
    const atlasBiome = resolveAtlasBiome(biomeId, isTower);
    const pal = isTower ? BIOME_PALETTES.tower : (BIOME_PALETTES[biomeId] || BIOME_PALETTES.prairie);
    const bankStyle = HAZARD_BANK_PALETTES[biomeId] || HAZARD_BANK_PALETTES.prairie;
    const floorShift = isTower ? ((session.floor || 1) - 1) : 0;

    const cam = ensureExploreCamera(session, MAP_SIZE);
    if (cam) { cam.viewW = curW; cam.viewH = curH; }
    const tx = p.visX * TILE_PX + HALF_TILE, ty = p.visY * TILE_PX + HALF_TILE;
    if (cam && cam.follow) {
      const focusY = (typeof cam.verticalFocusRatio === "number" && cam.verticalFocusRatio > 0) ? cam.verticalFocusRatio : 0.60;
      if (Math.hypot((tx - curW * 0.5) - cam.x, (ty - curH * focusY) - cam.y) > TILE_PX * 6) cam.snapTo(tx, ty);
      else cam.follow(tx, ty, dt, false);
    }
    const off = (cam && cam.getRenderOffset) ? cam.getRenderOffset() : { x: Math.round((cam && cam.x) || 0), y: Math.round((cam && cam.y) || 0) };
    const camX = off.x, camY = off.y;
    const b = (cam && cam.getVisibleTileBounds) ? cam.getVisibleTileBounds(0) : { minC: Math.max(0, Math.floor(camX / TILE_PX)), maxC: Math.min(MAP_SIZE - 1, Math.ceil((camX + curW) / TILE_PX)), minR: Math.max(0, Math.floor(camY / TILE_PX)), maxR: Math.min(MAP_SIZE - 1, Math.ceil((camY + curH) / TILE_PX)) };
    const leader = (typeof state !== "undefined" && state && Array.isArray(state.party) && state.party.length > 0) ? state.party[0] : null;
    scheduleExploreBiomePreload(session, biomeId, isTower, leader);
    const rc = _rcBuf;
    rc.ctx = ctx; rc.session = session; rc.camX = camX; rc.camY = camY;
    rc.startCol = b.minC; rc.endCol = b.maxC; rc.startRow = b.minR; rc.endRow = b.maxR;
    rc.viewW = curW; rc.viewH = curH; rc.MAP_SIZE = MAP_SIZE; rc.isTower = isTower;
    rc.biomeId = biomeId; rc.atlasBiome = atlasBiome; rc.pal = pal; rc.bankStyle = bankStyle;
    rc.floorShift = floorShift; rc.p = p; rc.f = f; rc.leader = leader;
    rc.pMoving = pMoving; rc.pWalkPhase = pWalkPhase; rc.fMoving = fMoving; rc.t = t; rc.dt = dt;
    rc.biomeRenderer = (session.themeHint && window._WE && window._WE.BIOME_RENDERERS) ? (window._WE.BIOME_RENDERERS[session.themeHint] || null) : null;
    if (rc.biomeRenderer && rc.biomeRenderer.ensureLoaded) rc.biomeRenderer.ensureLoaded(session);
    if (MR && MR.renderPipeline) MR.renderPipeline(ctx, EXPLORE_PIPELINE_LAYERS, rc);
    else if (ME && ME.Renderer && ME.Renderer.renderPipeline) ME.Renderer.renderPipeline(ctx, EXPLORE_PIPELINE_LAYERS, rc);
    else { renderGroundLayer(rc); renderReliefLayer(rc); renderYSortedLayer(rc); renderOverlayLayer(rc); renderHudLayer(rc); }
  }

  function drawFloatingBadge(text, tileX, tileY, camX, camY, borderColor, textColor) {
    const { ctx, session } = window._WE;
    if (!ctx) return;
    const curW = (session && session._dynViewW) || LOGICAL_W, curH = (session && session._dynViewH) || LOGICAL_H;
    const sx = Math.round(tileX * TILE_PX - camX + HALF_TILE), sy = Math.round(tileY * TILE_PX - camY - 6);
    if (MR && MR.drawFloatingLabel) {
      MR.drawFloatingLabel(ctx, text, sx, sy, { borderColor, textColor, viewW: curW, viewH: curH });
      return;
    }
    const safeText = sanitizeFullscreenBadgeText(text);
    if (sx < -40 || sy < -20 || sx > curW + 40 || sy > curH + 20) return;
    ctx.save(); ctx.font = "bold 9px monospace";
    const w = Math.ceil(ctx.measureText(safeText).width) + 10, h = 15, bx = Math.round(sx - w / 2), by = Math.round(sy - h / 2);
    ctx.fillStyle = "rgba(10, 15, 28, 0.86)"; ctx.fillRect(bx, by, w, h);
    ctx.strokeStyle = borderColor; ctx.lineWidth = 1.2; ctx.strokeRect(bx, by, w, h);
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = textColor;
    ctx.fillText(safeText, sx, by + h / 2 + 0.5); ctx.restore();
  }

  function drawLandmarkLabels(camX, camY, isTower) {
    const { session } = window._WE;
    if (!session) return;
    const fs = isRpgFullscreenMode();
    const canExtract = typeof window._WE.isExtractionAllowed === "function" ? Boolean(window._WE.isExtractionAllowed()) : true;
    if (session.startX >= 0 && session.startY >= 0) {
      if (canExtract) drawFloatingBadge(isTower ? "🌀 Sortir" : "⛺ Sortir", session.startX, session.startY, camX, camY, "#34d399", "#a7f3d0");
      else if (isTower) drawFloatingBadge(fs ? "🔒 Verrouillé" : "🔒 Palier ×5", session.startX, session.startY, camX, camY, "#64748b", "#cbd5e1");
      else if (Array.isArray(session.grid) && session.grid[session.startY] && session.grid[session.startY][session.startX] === T_CAMP) {
        drawFloatingBadge(fs ? "🔒 Camp" : "🔒 Secteur 1", session.startX, session.startY, camX, camY, "#64748b", "#cbd5e1");
      }
    }
    if (!isTower && Array.isArray(session.pois) && session.player) {
      for (const poi of session.pois) {
        if (poi.used || Math.abs(session.player.x - poi.x) + Math.abs(session.player.y - poi.y) > 2) continue;
        const isRareStele = poi.type === "stele" && poi.steleTier === "rare";
        const bCol = poi.type === "spring" ? "#34d399" : (poi.type === "stele" ? (isRareStele ? "#fb923c" : "#e879f9") : "#fbbf24");
        const tCol = poi.type === "spring" ? "#a7f3d0" : (poi.type === "stele" ? (isRareStele ? "#ffedd5" : "#f5d0fe") : "#fef08a");
        drawFloatingBadge(poi.label, poi.x, poi.y, camX, camY, bCol, tCol);
      }
    }
    if (!isTower && Array.isArray(session.passages) && session.player) {
      const bestPsg = new Map();
      for (const psg of session.passages) {
        const dist = Math.abs(session.player.x - psg.x) + Math.abs(session.player.y - psg.y);
        if (dist > 2) continue;
        const gk = `${psg.targetSectorIndex}:${psg.direction || "next"}:${psg.kind || ""}`;
        const prev = bestPsg.get(gk);
        if (!prev || dist < prev.dist) bestPsg.set(gk, { psg, dist });
      }
      for (const { psg } of bestPsg.values()) {
        const lbl = fs ? (psg.direction === "prev" ? "⬅️ Retour" : "➡️ Passage") : psg.label;
        drawFloatingBadge(lbl, psg.x, psg.y, camX, camY, psg.direction === "prev" ? "#38bdf8" : "#34d399", psg.direction === "prev" ? "#bae6fd" : "#a7f3d0");
      }
    }
    if (!isTower && session.minibossEntity && !session.minibossEntity.defeated) {
      drawFloatingBadge("⚔️ Miniboss", session.minibossEntity.x, session.minibossEntity.y, camX, camY, "#fb923c", "#fed7aa");
    }
    if (isTower && Array.isArray(session.fountains) && session.player) {
      for (const f of session.fountains) {
        if (!f || f.used) continue;
        if (Math.hypot(session.player.x - f.x, session.player.y - f.y) <= 4) {
          if (f.kind === "mana") drawFloatingBadge("💧 Source", f.x, f.y, camX, camY, "#60a5fa", "#dbeafe");
          else if (f.kind === "blessing") drawFloatingBadge("✨ Autel", f.x, f.y, camX, camY, "#fbbf24", "#fef3c7");
          else drawFloatingBadge("⛲ Fontaine", f.x, f.y, camX, camY, "#38bdf8", "#e0f2fe");
        }
      }
    }
    const hasBossLabel = (isTower || Boolean(session.hasBoss)) && Boolean(session.bossEntity && !session.bossEntity.defeated && session.bossX >= 0 && session.bossY >= 0);
    if (hasBossLabel) drawFloatingBadge(isTower ? (session.isBossFloor ? "👑 Boss" : "👑 Gardien") : "👑 Boss", session.bossX, session.bossY, camX, camY, "#fb7185", "#fecdd3");
    else if (isTower && session.bossEntity && session.bossX >= 0 && session.bossY >= 0) drawFloatingBadge("🪜 Escalier", session.bossX, session.bossY, camX, camY, "#facc15", "#fef08a");
  }

  function computeMiniRadarTopOffset(session, canvas, curW, curH, boxH, pad) {
    const isFs = typeof isRpgFullscreenMode === "function" ? isRpgFullscreenMode() : false;
    if (!isFs) {
      if (session && session._miniRadarTopCache) session._miniRadarTopCache = null;
      return pad;
    }

    const winW = typeof window !== "undefined" ? window.innerWidth : 0;
    const winH = typeof window !== "undefined" ? window.innerHeight : 0;
    const cacheKey = `${curW}|${curH}|${winW}|${winH}|1`;
    const prev = session && session._miniRadarTopCache;
    if (prev && prev.key === cacheKey && prev.measured) {
      return prev.topOffset;
    }

    const maxTop = Math.max(pad, curH - boxH - pad);
    const btn = typeof document !== "undefined" ? document.getElementById("btn-pause-menu") : null;
    if (
      btn && canvas &&
      !btn.classList.contains("hidden") &&
      typeof btn.getBoundingClientRect === "function" &&
      typeof canvas.getBoundingClientRect === "function"
    ) {
      const bRect = btn.getBoundingClientRect();
      const cRect = canvas.getBoundingClientRect();
      if (bRect.width > 0 && bRect.height > 0 && cRect.width > 0 && cRect.height > 0) {
        const scaleY = curH / cRect.height;
        const overlapCss = bRect.bottom - cRect.top;
        const rawTop = overlapCss > 0 ? Math.ceil(overlapCss * scaleY) + 6 : pad;
        const clamped = Math.max(pad, Math.min(maxTop, rawTop));
        if (session) {
          session._miniRadarTopCache = { key: cacheKey, topOffset: clamped, measured: true };
        }
        return clamped;
      }
    }

    const fallback = (prev && Number.isFinite(prev.topOffset))
      ? Math.max(pad, Math.min(maxTop, prev.topOffset))
      : Math.max(pad, Math.min(maxTop, 52));
    if (session) {
      session._miniRadarTopCache = { key: cacheKey, topOffset: fallback, measured: false };
    }
    return fallback;
  }

  function drawExploreMiniRadar(t, isTower) {
    const { session, ctx, canvas } = window._WE;
    if (!session || !ctx || !Array.isArray(session.grid)) return;
    const size = session.mapSize || WORLD_MAP_SIZE;
    // ~77x77px sur grande carte 44x44 (scale 1.65) et 60x60px sur Tour 28x28 (scale 2)
    const scale = size > 32 ? 1.65 : 2;
    const pad = 8;
    const innerW = size * scale;
    const innerH = size * scale;
    const framePad = 2;
    const boxW = innerW + framePad * 2;
    const boxH = innerH + framePad * 2;
    const curW = (session && session._dynViewW) || LOGICAL_W;
    const curH = (session && session._dynViewH) || LOGICAL_H;
    const ox = curW - boxW - pad + framePad;
    const oy = computeMiniRadarTopOffset(session, canvas, curW, curH, boxH, pad) + framePad;

    ctx.save();
    // Fond sombre translucide + bordure dorée fine
    ctx.fillStyle = "rgba(9, 13, 24, 0.78)";
    ctx.fillRect(ox - framePad, oy - framePad, boxW, boxH);
    ctx.strokeStyle = "rgba(245, 185, 66, 0.85)";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(ox - framePad, oy - framePad, boxW, boxH);

    // Couche statique mise en cache (invalidée uniquement au changement de carte/secteur/étage)
    const zoneIdKey = (session.zone && session.zone.id) || "";
    const sectorKey = `${session.mode || ""}|${zoneIdKey}|${session.sectorIndex || 0}|${session.floor || 0}|${size}`;
    if (!miniRadarCache.canvas || miniRadarCache.gridRef !== session.grid || miniRadarCache.size !== size || miniRadarCache.scale !== scale || miniRadarCache.sectorKey !== sectorKey) {
      const offW = Math.ceil(innerW);
      const offH = Math.ceil(innerH);
      if (!miniRadarCache.canvas) {
        miniRadarCache.canvas = document.createElement("canvas");
      }
      miniRadarCache.canvas.width = offW;
      miniRadarCache.canvas.height = offH;
      const rCtx = miniRadarCache.canvas.getContext("2d");
      rCtx.clearRect(0, 0, offW, offH);
      for (let r = 0; r < size; r++) {
        const rowArr = session.grid[r];
        if (!rowArr) continue;
        for (let c = 0; c < size; c++) {
          const tile = rowArr[c];
          if (tile === T_WALL || tile === T_HAZARD) {
            rCtx.fillStyle = tile === T_WALL ? "rgba(71, 85, 105, 0.75)" : "rgba(14, 116, 144, 0.55)";
          } else if (tile === T_PASSAGE) {
            rCtx.fillStyle = "#34d399";
          } else if (tile === T_PATH || tile === T_BRIDGE) {
            rCtx.fillStyle = "rgba(148, 163, 184, 0.35)";
          } else {
            rCtx.fillStyle = "rgba(30, 41, 59, 0.45)";
          }
          rCtx.fillRect(c * scale, r * scale, scale, scale);
        }
      }
      miniRadarCache.gridRef = session.grid;
      miniRadarCache.size = size;
      miniRadarCache.scale = scale;
      miniRadarCache.sectorKey = sectorKey;
    }
    ctx.drawImage(miniRadarCache.canvas, ox, oy);

    // Coffres non ouverts (points jaunes)
    if (Array.isArray(session.chests)) {
      for (const ch of session.chests) {
        if (!ch.opened) {
          ctx.fillStyle = "#facc15";
          ctx.fillRect(ox + ch.x * scale, oy + ch.y * scale, 2.5, 2.5);
        }
      }
    }

    // Points d'intérêt non utilisés en Exploration (#34d399 / #e879f9 / #fbbf24)
    if (!isTower && Array.isArray(session.pois)) {
      for (const poi of session.pois) {
        if (!poi.used) {
          const isRareStele = poi.type === "stele" && poi.steleTier === "rare";
          ctx.fillStyle = poi.type === "stele" ? (isRareStele ? "#f97316" : "#e879f9") : (poi.type === "shrine" ? "#fbbf24" : "#34d399");
          const dotSz = isRareStele ? 3.2 : 2.6;
          ctx.fillRect(ox + poi.x * scale, oy + poi.y * scale, dotSz, dotSz);
        }
      }
    }

    // Fontaines, Sources de Mana et Autels d'Éveil non utilisés en Tour
    if (Array.isArray(session.fountains)) {
      for (const f of session.fountains) {
        if (!f.used) {
          ctx.fillStyle = f.kind === "blessing" ? "#e879f9" : (f.kind === "mana" ? "#60a5fa" : "#38bdf8");
          ctx.fillRect(ox + f.x * scale, oy + f.y * scale, 2.6, 2.6);
        }
      }
    }

    // Campement / Portail de sortie (point vert)
    if (session.startX >= 0 && session.startY >= 0) {
      ctx.fillStyle = "#22c55e";
      ctx.fillRect(ox + session.startX * scale - 0.5, oy + session.startY * scale - 0.5, 3.5, 3.5);
    }

    // Monstres errants actifs (petits points orange / rouge vif si en aggro)
    if (Array.isArray(session.monsters)) {
      for (const mob of session.monsters) {
        if (mob.defeated) continue;
        const mx = mob.visX !== undefined ? mob.visX : mob.x;
        const my = mob.visY !== undefined ? mob.visY : mob.y;
        ctx.fillStyle = mob.aggro ? "#fb7185" : "#fb923c";
        ctx.fillRect(ox + mx * scale, oy + my * scale, 2.2, 2.2);
      }
    }

    // Passages de secteur sur le mini-radar : marqueur distinct selon direction (suivant / retour)
    if (!isTower && Array.isArray(session.passages)) {
      for (const psg of session.passages) {
        const isPrev = psg.direction === "prev";
        const pxRadar = ox + psg.x * scale + 1;
        const pyRadar = oy + psg.y * scale + 1;
        if (isPrev) {
          // Retour vers secteur précédent : losange/carré bleu-sarcelle distinct avec contour clair
          ctx.fillStyle = "#38bdf8";
          ctx.fillRect(pxRadar - 1.75, pyRadar - 1.75, 3.5, 3.5);
          ctx.strokeStyle = "#e0f2fe";
          ctx.lineWidth = 0.8;
          ctx.strokeRect(pxRadar - 1.75, pyRadar - 1.75, 3.5, 3.5);
        } else {
          // Avancée vers secteur suivant : halo émeraude pulsant + noyau vert vif
          const psgPulse = 2.6 + Math.sin(t * 6.5) * 0.65;
          ctx.fillStyle = "rgba(52, 211, 153, 0.35)";
          ctx.beginPath();
          ctx.arc(pxRadar, pyRadar, psgPulse, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#10b981";
          ctx.fillRect(pxRadar - 1.8, pyRadar - 1.8, 3.6, 3.6);
          ctx.strokeStyle = "#a7f3d0";
          ctx.lineWidth = 0.8;
          ctx.strokeRect(pxRadar - 1.8, pyRadar - 1.8, 3.6, 3.6);
        }
      }
    }

    // Miniboss d'aventure sur le mini-radar : marqueur losange/carré orange-ambre distinct du Boss final
    if (!isTower && session.minibossEntity && !session.minibossEntity.defeated && session.minibossEntity.x >= 0 && session.minibossEntity.y >= 0) {
      const mbRx = ox + session.minibossEntity.x * scale + 1;
      const mbRy = oy + session.minibossEntity.y * scale + 1;
      ctx.fillStyle = "#fb923c";
      ctx.fillRect(mbRx - 2.2, mbRy - 2.2, 4.4, 4.4);
      ctx.strokeStyle = "#fde68a";
      ctx.lineWidth = 0.9;
      ctx.strokeRect(mbRx - 2.2, mbRy - 2.2, 4.4, 4.4);
    }

    // Boss / Gardien d'escalier : point du boss uniquement quand le secteur actif a un boss vivant
    const bossPulse = 0.55 + 0.45 * Math.sin(t * 7);
    const hasActiveBoss = isTower
      ? Boolean(session.bossEntity && !session.bossEntity.defeated && session.bossX >= 0 && session.bossY >= 0)
      : Boolean(session.hasBoss && session.bossEntity && !session.bossEntity.defeated && session.bossX >= 0 && session.bossY >= 0);
    if (hasActiveBoss) {
      ctx.fillStyle = `rgba(244, 63, 94, ${bossPulse.toFixed(2)})`;
      const rSize = 3 + Math.sin(t * 7) * 0.8;
      ctx.beginPath();
      ctx.arc(ox + session.bossX * scale + 1, oy + session.bossY * scale + 1, rSize, 0, Math.PI * 2);
      ctx.fill();
    } else if (isTower && session.bossEntity && session.bossX >= 0 && session.bossY >= 0) {
      ctx.fillStyle = "#fde047";
      ctx.fillRect(ox + session.bossX * scale - 0.5, oy + session.bossY * scale - 0.5, 3.5, 3.5);
    }

    // Position actuelle du joueur (point blanc / cyan lumineux)
    if (session.player) {
      const pVisX = session.player.visX !== undefined ? session.player.visX : session.player.x;
      const pVisY = session.player.visY !== undefined ? session.player.visY : session.player.y;
      const px = ox + pVisX * scale + 1;
      const py = oy + pVisY * scale + 1;
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.arc(px, py, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(px, py, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }


  Object.assign(window._WE, {
    createExploreParticles, createCloudShadows, spawnFootprint, spawnExploreBurst,
    ensureExploreCamera, drawFrame, screenToTile,
    renderPipeline: { renderGroundLayer, renderReliefLayer, renderYSortedLayer, renderOverlayLayer, renderHudLayer }
  });
})();
