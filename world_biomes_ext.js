/* ============================================================================
   WORLD BIOMES EXT — ASTRAL SANCTUARY, ETERNAL ABYSS & MEADOW PRAIRIE GENERATORS
   ============================================================================ */
window._WE = window._WE || {};

(() => {
  const {
    T_FLOOR, T_PATH, isWalkable, findPath, T_WALL, T_GRASS, T_HAZARD, T_BRIDGE, T_CAMP, T_ALTAR, scaleCoord, scaleSpan, carveFallbackCorridor, pruneIsolatedWalkablePockets
  } = window._WE;

  function carveSanctuaryAvenue(grid, x0, y0, x1, y1, rng, width = 2) {
    const MAP_SIZE = grid.length;
    let cx = x0, cy = y0, guard = 0;
    const halfW = Math.floor(width / 2);
    while ((cx !== x1 || cy !== y1) && guard < 260) {
      guard++;
      for (let dy = -halfW; dy <= halfW; dy++) {
        for (let dx = -halfW; dx <= halfW; dx++) {
          const tx = cx + dx, ty = cy + dy;
          if (tx <= 2 || ty <= 2 || tx >= MAP_SIZE - 3 || ty >= MAP_SIZE - 3) continue;
          const cur = grid[ty][tx];
          if (cur === T_CAMP || cur === T_ALTAR || cur === T_BRIDGE) continue;
          grid[ty][tx] = (cur === T_HAZARD) ? T_BRIDGE : T_PATH;
        }
      }
      const dxRem = x1 - cx, dyRem = y1 - cy;
      if (dxRem !== 0 && (dyRem === 0 || rng() < 0.52)) cx += dxRem > 0 ? 1 : -1;
      else if (dyRem !== 0) cy += dyRem > 0 ? 1 : -1;
    }
    for (let dy = -halfW; dy <= halfW; dy++) {
      for (let dx = -halfW; dx <= halfW; dx++) {
        const tx = x1 + dx, ty = y1 + dy;
        if (tx <= 2 || ty <= 2 || tx >= MAP_SIZE - 3 || ty >= MAP_SIZE - 3) continue;
        const cur = grid[ty][tx];
        if (cur === T_CAMP || cur === T_ALTAR || cur === T_BRIDGE) continue;
        grid[ty][tx] = (cur === T_HAZARD) ? T_BRIDGE : T_PATH;
      }
    }
  }

  function stampSanctuaryIslet(grid, cx, cy, rx, ry, rng, phaseA, phaseB, grassChance = 0.22) {
    const MAP_SIZE = grid.length;
    const minY = Math.max(3, Math.floor(cy - ry - 2)), maxY = Math.min(MAP_SIZE - 4, Math.ceil(cy + ry + 2));
    const minX = Math.max(3, Math.floor(cx - rx - 2)), maxX = Math.min(MAP_SIZE - 4, Math.ceil(cx + rx + 2));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        const ang = Math.atan2(dy, dx);
        const warp = 1 + 0.16 * Math.sin(ang * 3 + phaseA) + 0.11 * Math.cos(ang * 5 - phaseB);
        const normDist = Math.hypot(dx, dy);
        if (normDist <= warp) {
          const edgeGap = warp - normDist;
          if (edgeGap < 0.11 && rng() < 0.45) grid[y][x] = T_HAZARD;
          else grid[y][x] = (edgeGap > 0.16 && rng() < grassChance) ? T_GRASS : T_FLOOR;
        }
      }
    }
  }

  function placeSanctuaryPillars(grid, cx, cy, rx, ry, rng, startX, startY, bossX, bossY) {
    const MAP_SIZE = grid.length;
    const minY = Math.max(4, Math.floor(cy - ry)), maxY = Math.min(MAP_SIZE - 5, Math.ceil(cy + ry));
    const minX = Math.max(4, Math.floor(cx - rx)), maxX = Math.min(MAP_SIZE - 5, Math.ceil(cx + rx));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        if (grid[y][x] !== T_FLOOR && grid[y][x] !== T_GRASS) continue;
        if (Math.hypot(x - startX, y - startY) < 4.5 || Math.hypot(x - bossX, y - bossY) < 4.5) continue;
        const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
        const onPerimeter = d > 0.72 && d <= 0.96 && ((x + y) % 3 === 0);
        const onColonnade = Math.abs(d - 0.45) < 0.09 && ((x * 2 + y) % 5 === 0);
        if ((onPerimeter && rng() < 0.52) || (onColonnade && rng() < 0.28)) grid[y][x] = T_WALL;
      }
    }
  }

  function generateAstralSanctuaryMap(zone, MAP_SIZE, rng) {
    const grid = Array.from({ length: MAP_SIZE }, () => Array(MAP_SIZE).fill(T_HAZARD));
    const cxCenter = Math.floor(MAP_SIZE / 2);
    for (let i = 0; i < MAP_SIZE; i++) {
      grid[0][i] = T_WALL; grid[MAP_SIZE - 1][i] = T_WALL;
      grid[i][0] = T_WALL; grid[i][MAP_SIZE - 1] = T_WALL;
    }
    for (let i = 1; i < MAP_SIZE - 1; i++) {
      const edgeTile = (i % 4 === 0) ? T_WALL : T_HAZARD;
      grid[1][i] = edgeTile; grid[MAP_SIZE - 2][i] = edgeTile;
      grid[i][1] = edgeTile; grid[i][MAP_SIZE - 2] = edgeTile;
    }
    const clampS = (v) => Math.max(4, Math.min(MAP_SIZE - 5, v));
    const startX = clampS(cxCenter + Math.round((rng() - 0.5) * 2));
    const startY = scaleCoord(36, MAP_SIZE, 4);
    const bossX = clampS(cxCenter + Math.round((rng() - 0.5) * 2));
    const bossY = scaleCoord(8, MAP_SIZE, 4);
    const parvisList = [
      { cx: startX, cy: Math.max(4, startY - 1), rx: scaleSpan(6.4, MAP_SIZE, 2.5), ry: scaleSpan(4.8, MAP_SIZE, 2.2), grass: 0.16 },
      { cx: clampS(scaleCoord(11, MAP_SIZE, 4) + Math.floor(rng() * 2)), cy: scaleCoord(28, MAP_SIZE, 4), rx: scaleSpan(5.5, MAP_SIZE, 2.2), ry: scaleSpan(4.5, MAP_SIZE, 2.0), grass: 0.25 },
      { cx: clampS(scaleCoord(32, MAP_SIZE, 4) + Math.floor(rng() * 2)), cy: scaleCoord(28, MAP_SIZE, 4), rx: scaleSpan(5.5, MAP_SIZE, 2.2), ry: scaleSpan(4.5, MAP_SIZE, 2.0), grass: 0.25 },
      { cx: cxCenter, cy: scaleCoord(21, MAP_SIZE, 4), rx: scaleSpan(6.8, MAP_SIZE, 2.6), ry: scaleSpan(4.4, MAP_SIZE, 2.0), grass: 0.20 },
      { cx: clampS(scaleCoord(12, MAP_SIZE, 4) + Math.floor(rng() * 2)), cy: scaleCoord(14, MAP_SIZE, 4), rx: scaleSpan(4.8, MAP_SIZE, 2.0), ry: scaleSpan(4.0, MAP_SIZE, 1.9), grass: 0.28 },
      { cx: clampS(scaleCoord(31, MAP_SIZE, 4) + Math.floor(rng() * 2)), cy: scaleCoord(14, MAP_SIZE, 4), rx: scaleSpan(4.8, MAP_SIZE, 2.0), ry: scaleSpan(4.0, MAP_SIZE, 1.9), grass: 0.28 },
      { cx: bossX, cy: Math.min(MAP_SIZE - 5, bossY + 1), rx: scaleSpan(6.2, MAP_SIZE, 2.5), ry: scaleSpan(4.6, MAP_SIZE, 2.2), grass: 0.14 }
    ];
    for (const p of parvisList) stampSanctuaryIslet(grid, p.cx, p.cy, p.rx, p.ry, rng, rng() * Math.PI * 2, rng() * Math.PI * 2, p.grass);
    const satellites = [
      { cx: scaleCoord(6, MAP_SIZE, 4), cy: scaleCoord(21, MAP_SIZE, 4), rx: scaleSpan(2.3, MAP_SIZE, 1.5), ry: scaleSpan(2.0, MAP_SIZE, 1.4) },
      { cx: scaleCoord(37, MAP_SIZE, 4), cy: scaleCoord(21, MAP_SIZE, 4), rx: scaleSpan(2.3, MAP_SIZE, 1.5), ry: scaleSpan(2.0, MAP_SIZE, 1.4) },
      { cx: scaleCoord(19, MAP_SIZE, 4), cy: scaleCoord(33, MAP_SIZE, 4), rx: scaleSpan(2.2, MAP_SIZE, 1.4), ry: scaleSpan(1.8, MAP_SIZE, 1.3) },
      { cx: scaleCoord(25, MAP_SIZE, 4), cy: scaleCoord(33, MAP_SIZE, 4), rx: scaleSpan(2.2, MAP_SIZE, 1.4), ry: scaleSpan(1.8, MAP_SIZE, 1.3) }
    ];
    for (const sat of satellites) stampSanctuaryIslet(grid, sat.cx, sat.cy, sat.rx, sat.ry, rng, rng() * Math.PI * 2, rng() * Math.PI * 2, 0.30);
    for (const p of parvisList) placeSanctuaryPillars(grid, p.cx, p.cy, p.rx, p.ry, rng, startX, startY, bossX, bossY);
    const pSW = parvisList[1], pSE = parvisList[2], pMid = parvisList[3], pNW = parvisList[4], pNE = parvisList[5];
    carveSanctuaryAvenue(grid, startX, startY, pSW.cx, pSW.cy, rng, 2);
    carveSanctuaryAvenue(grid, startX, startY, pSE.cx, pSE.cy, rng, 2);
    carveSanctuaryAvenue(grid, startX, startY, pMid.cx, pMid.cy, rng, 2);
    carveSanctuaryAvenue(grid, pSW.cx, pSW.cy, pMid.cx, pMid.cy, rng, 2);
    carveSanctuaryAvenue(grid, pSE.cx, pSE.cy, pMid.cx, pMid.cy, rng, 2);
    carveSanctuaryAvenue(grid, pMid.cx, pMid.cy, pNW.cx, pNW.cy, rng, 2);
    carveSanctuaryAvenue(grid, pMid.cx, pMid.cy, pNE.cx, pNE.cy, rng, 2);
    carveSanctuaryAvenue(grid, pMid.cx, pMid.cy, bossX, bossY, rng, 2);
    carveSanctuaryAvenue(grid, pNW.cx, pNW.cy, bossX, bossY, rng, 2);
    carveSanctuaryAvenue(grid, pNE.cx, pNE.cy, bossX, bossY, rng, 2);
    // Relier chaque îlot satellite au graphe principal (M27c)
    carveSanctuaryAvenue(grid, satellites[0].cx, satellites[0].cy, pMid.cx, pMid.cy, rng, 2);
    carveSanctuaryAvenue(grid, satellites[1].cx, satellites[1].cy, pMid.cx, pMid.cy, rng, 2);
    carveSanctuaryAvenue(grid, satellites[2].cx, satellites[2].cy, startX, startY, rng, 2);
    carveSanctuaryAvenue(grid, satellites[3].cx, satellites[3].cy, startX, startY, rng, 2);
    for (let y = 4; y < MAP_SIZE - 4; y++) {
      for (let x = 4; x < MAP_SIZE - 4; x++) {
        if (grid[y][x] === T_HAZARD) {
          const vPath = (grid[y - 1][x] === T_PATH || grid[y - 1][x] === T_BRIDGE) && (grid[y + 1][x] === T_PATH || grid[y + 1][x] === T_BRIDGE);
          const hPath = (grid[y][x - 1] === T_PATH || grid[y][x - 1] === T_BRIDGE) && (grid[y][x + 1] === T_PATH || grid[y][x + 1] === T_BRIDGE);
          if (vPath || hPath) grid[y][x] = T_BRIDGE;
        }
      }
    }
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      const sx = startX + dx, sy = startY + dy;
      if (sx > 2 && sy > 2 && sx < MAP_SIZE - 3 && sy < MAP_SIZE - 3 && (grid[sy][sx] === T_WALL || grid[sy][sx] === T_FLOOR || grid[sy][sx] === T_GRASS)) grid[sy][sx] = T_PATH;
    }
    grid[startY][startX] = T_CAMP;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      const bx = bossX + dx, by = bossY + dy;
      if (bx > 2 && by > 2 && bx < MAP_SIZE - 3 && by < MAP_SIZE - 3 && (grid[by][bx] === T_WALL || grid[by][bx] === T_FLOOR || grid[by][bx] === T_GRASS)) grid[by][bx] = T_PATH;
    }
    grid[bossY][bossX] = T_ALTAR;
    if (findPath(grid, startX, startY, bossX, bossY).length === 0) {
      carveSanctuaryAvenue(grid, startX, startY, bossX, bossY, rng, 2);
      carveFallbackCorridor(grid, startX, startY, bossX, bossY);
    }
    pruneIsolatedWalkablePockets(grid, startX, startY);
    return { grid, startX, startY, bossX, bossY };
  }

  function stampAbyssPromontory(grid, p, rng) {
    const MAP_SIZE = grid.length;
    const minY = Math.max(2, Math.floor(p.cy - p.ry - 2));
    const maxY = Math.min(MAP_SIZE - 3, Math.ceil(p.cy + p.ry + 2));
    const minX = Math.max(2, Math.floor(p.cx - p.rx - 2));
    const maxX = Math.min(MAP_SIZE - 3, Math.ceil(p.cx + p.rx + 2));
    const rot = p.rot || 0;
    const cosR = Math.cos(rot);
    const sinR = Math.sin(rot);
    const p1 = p.p1 || 0;
    const p2 = p.p2 || 0;
    const p3 = p.p3 || 0;
    const grassRate = p.grass !== undefined ? p.grass : 0.22;

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx0 = x - p.cx;
        const dy0 = y - p.cy;
        const u = (dx0 * cosR - dy0 * sinR) / p.rx;
        const v = (dx0 * sinR + dy0 * cosR) / p.ry;
        const ang = Math.atan2(v, u);
        const asym = 1
          + 0.20 * Math.sin(ang * 2 + p1)
          + 0.14 * Math.cos(ang * 3 + p2)
          + 0.09 * Math.sin(ang * 5 - p3);
        const dist = Math.hypot(u, v);
        if (dist <= asym) {
          const margin = asym - dist;
          if (margin < 0.09 && rng() < 0.42) {
            grid[y][x] = T_HAZARD;
          } else if (margin > 0.14 && rng() < grassRate) {
            grid[y][x] = T_GRASS;
          } else {
            grid[y][x] = T_FLOOR;
          }
        }
      }
    }

    if (p.wallStyle) {
      for (let y = minY + 1; y <= maxY - 1; y++) {
        for (let x = minX + 1; x <= maxX - 1; x++) {
          if (grid[y][x] !== T_FLOOR && grid[y][x] !== T_GRASS) continue;
          const dx0 = x - p.cx;
          const dy0 = y - p.cy;
          const u = (dx0 * cosR - dy0 * sinR) / p.rx;
          const v = (dx0 * sinR + dy0 * cosR) / p.ry;
          const d = Math.hypot(u, v);
          if (p.wallStyle === "bastion") {
            const onRim = d > 0.68 && d <= 0.94 && ((x * 3 + y) % 4 === 0);
            const onButtress = Math.abs(d - 0.42) < 0.10 && ((x + y * 2) % 5 === 0);
            if ((onRim && rng() < 0.52) || (onButtress && rng() < 0.26)) {
              grid[y][x] = T_WALL;
            }
          } else if (p.wallStyle === "crags") {
            if (d > 0.45 && d <= 0.88 && ((x + y * 3) % 5 === 0) && rng() < 0.34) {
              grid[y][x] = T_WALL;
            }
          }
        }
      }
    }
  }

  function carveAbyssRoute(grid, x0, y0, x1, y1, rng) {
    const MAP_SIZE = grid.length;
    let cx = x0;
    let cy = y0;
    let steps = 0;
    const maxSteps = MAP_SIZE * 4;
    while ((cx !== x1 || cy !== y1) && steps < maxSteps) {
      steps++;
      const cur = grid[cy][cx];
      if (cur === T_HAZARD) {
        grid[cy][cx] = T_BRIDGE;
      } else if (cur !== T_CAMP && cur !== T_ALTAR && cur !== T_BRIDGE) {
        grid[cy][cx] = T_PATH;
      }
      const dx = x1 - cx;
      const dy = y1 - cy;
      if (dx !== 0 && (dy === 0 || (Math.abs(dx) >= Math.abs(dy) && rng() < 0.68) || rng() < 0.45)) {
        cx += dx > 0 ? 1 : -1;
      } else if (dy !== 0) {
        cy += dy > 0 ? 1 : -1;
      }
      cx = Math.max(2, Math.min(MAP_SIZE - 3, cx));
      cy = Math.max(2, Math.min(MAP_SIZE - 3, cy));
      if (steps % 4 === 0 && Math.abs(x1 - cx) > 3 && rng() < 0.35) {
        const sidex = Math.max(2, Math.min(MAP_SIZE - 3, cx + (rng() < 0.5 ? -1 : 1)));
        if (grid[cy][sidex] === T_FLOOR || grid[cy][sidex] === T_GRASS || grid[cy][sidex] === T_WALL) {
          grid[cy][sidex] = T_PATH;
        }
      }
    }
    const endTile = grid[y1][x1];
    if (endTile === T_HAZARD) grid[y1][x1] = T_BRIDGE;
    else if (endTile !== T_CAMP && endTile !== T_ALTAR && endTile !== T_BRIDGE) grid[y1][x1] = T_PATH;
  }

  function generateEternalAbyssMap(zone, MAP_SIZE, rng) {
    const grid = Array.from({ length: MAP_SIZE }, () => Array(MAP_SIZE).fill(T_HAZARD));

    for (let i = 0; i < MAP_SIZE; i++) {
      grid[0][i] = T_WALL;
      grid[MAP_SIZE - 1][i] = T_WALL;
      grid[i][0] = T_WALL;
      grid[i][MAP_SIZE - 1] = T_WALL;
    }
    for (let i = 1; i < MAP_SIZE - 1; i++) {
      grid[1][i] = T_HAZARD;
      grid[MAP_SIZE - 2][i] = T_HAZARD;
      grid[i][1] = T_HAZARD;
      grid[i][MAP_SIZE - 2] = T_HAZARD;
    }

    const sRatio = MAP_SIZE / 44;
    const clampA = (v) => Math.max(4, Math.min(MAP_SIZE - 5, v));
    const j3 = Math.max(1, Math.round(3 * sRatio));
    const j4 = Math.max(1, Math.round(4 * sRatio));
    const j5 = Math.max(1, Math.round(5 * sRatio));
    const startX = clampA(scaleCoord(20, MAP_SIZE, 4) + Math.floor(rng() * j5));
    const startY = scaleCoord(37, MAP_SIZE, 4);
    const bossX = clampA(scaleCoord(21, MAP_SIZE, 4) + Math.floor(rng() * j3));
    const bossY = scaleCoord(7, MAP_SIZE, 4);

    const promontories = [
      { cx: startX, cy: startY, rx: scaleSpan(6.2, MAP_SIZE, 2.5), ry: scaleSpan(4.5, MAP_SIZE, 2.2), rot: -0.14, p1: rng() * 6.28, p2: rng() * 6.28, p3: rng() * 6.28, grass: 0.14, wallStyle: "crags" },
      { cx: clampA(scaleCoord(10, MAP_SIZE, 4) + Math.floor(rng() * j3)), cy: scaleCoord(30, MAP_SIZE, 4), rx: scaleSpan(5.8, MAP_SIZE, 2.2), ry: scaleSpan(4.4, MAP_SIZE, 2.0), rot: 0.24, p1: rng() * 6.28, p2: rng() * 6.28, p3: rng() * 6.28, grass: 0.26, wallStyle: "bastion" },
      { cx: clampA(scaleCoord(32, MAP_SIZE, 4) + Math.floor(rng() * j3)), cy: scaleCoord(28, MAP_SIZE, 4), rx: scaleSpan(5.4, MAP_SIZE, 2.2), ry: scaleSpan(4.9, MAP_SIZE, 2.0), rot: -0.28, p1: rng() * 6.28, p2: rng() * 6.28, p3: rng() * 6.28, grass: 0.24, wallStyle: "bastion" },
      { cx: clampA(scaleCoord(18, MAP_SIZE, 4) + Math.floor(rng() * j4)), cy: scaleCoord(21, MAP_SIZE, 4), rx: scaleSpan(6.6, MAP_SIZE, 2.5), ry: scaleSpan(4.2, MAP_SIZE, 2.0), rot: 0.16, p1: rng() * 6.28, p2: rng() * 6.28, p3: rng() * 6.28, grass: 0.20, wallStyle: "crags" },
      { cx: clampA(scaleCoord(31, MAP_SIZE, 4) + Math.floor(rng() * j3)), cy: scaleCoord(17, MAP_SIZE, 4), rx: scaleSpan(4.7, MAP_SIZE, 2.0), ry: scaleSpan(3.9, MAP_SIZE, 1.9), rot: 0.32, p1: rng() * 6.28, p2: rng() * 6.28, p3: rng() * 6.28, grass: 0.28, wallStyle: "crags" },
      { cx: clampA(scaleCoord(11, MAP_SIZE, 4) + Math.floor(rng() * j3)), cy: scaleCoord(13, MAP_SIZE, 4), rx: scaleSpan(5.0, MAP_SIZE, 2.0), ry: scaleSpan(4.2, MAP_SIZE, 1.9), rot: -0.22, p1: rng() * 6.28, p2: rng() * 6.28, p3: rng() * 6.28, grass: 0.25, wallStyle: "bastion" },
      { cx: bossX, cy: bossY, rx: scaleSpan(6.4, MAP_SIZE, 2.5), ry: scaleSpan(4.6, MAP_SIZE, 2.2), rot: 0.11, p1: rng() * 6.28, p2: rng() * 6.28, p3: rng() * 6.28, grass: 0.12, wallStyle: "bastion" }
    ];
    for (const p of promontories) {
      stampAbyssPromontory(grid, p, rng);
    }

    const islets = [
      { cx: scaleCoord(6, MAP_SIZE, 4), cy: scaleCoord(22, MAP_SIZE, 4), rx: scaleSpan(2.3, MAP_SIZE, 1.5), ry: scaleSpan(1.9, MAP_SIZE, 1.4), rot: 0.4, p1: rng() * 6.28, p2: rng() * 6.28, grass: 0.32 },
      { cx: scaleCoord(37, MAP_SIZE, 4), cy: scaleCoord(23, MAP_SIZE, 4), rx: scaleSpan(2.1, MAP_SIZE, 1.4), ry: scaleSpan(2.4, MAP_SIZE, 1.5), rot: -0.35, p1: rng() * 6.28, p2: rng() * 6.28, grass: 0.28 },
      { cx: scaleCoord(25, MAP_SIZE, 4), cy: scaleCoord(33, MAP_SIZE, 4), rx: scaleSpan(2.5, MAP_SIZE, 1.5), ry: scaleSpan(1.8, MAP_SIZE, 1.3), rot: 0.2, p1: rng() * 6.28, p2: rng() * 6.28, grass: 0.30 },
      { cx: scaleCoord(22, MAP_SIZE, 4), cy: scaleCoord(14, MAP_SIZE, 4), rx: scaleSpan(2.4, MAP_SIZE, 1.5), ry: scaleSpan(1.9, MAP_SIZE, 1.4), rot: -0.25, p1: rng() * 6.28, p2: rng() * 6.28, grass: 0.22 }
    ];
    for (const isl of islets) {
      stampAbyssPromontory(grid, isl, rng);
    }

    const pSW = promontories[1];
    const pSE = promontories[2];
    const pMid = promontories[3];
    const pEast = promontories[4];
    const pNW = promontories[5];

    carveAbyssRoute(grid, startX, startY, pSW.cx, pSW.cy, rng);
    carveAbyssRoute(grid, startX, startY, pSE.cx, pSE.cy, rng);
    carveAbyssRoute(grid, startX, startY, pMid.cx, pMid.cy, rng);
    carveAbyssRoute(grid, pSW.cx, pSW.cy, pMid.cx, pMid.cy, rng);
    carveAbyssRoute(grid, pSE.cx, pSE.cy, pMid.cx, pMid.cy, rng);
    carveAbyssRoute(grid, pSE.cx, pSE.cy, pEast.cx, pEast.cy, rng);
    carveAbyssRoute(grid, pMid.cx, pMid.cy, pNW.cx, pNW.cy, rng);
    carveAbyssRoute(grid, pMid.cx, pMid.cy, pEast.cx, pEast.cy, rng);
    carveAbyssRoute(grid, pMid.cx, pMid.cy, bossX, bossY, rng);
    carveAbyssRoute(grid, pNW.cx, pNW.cy, bossX, bossY, rng);
    carveAbyssRoute(grid, pEast.cx, pEast.cy, bossX, bossY, rng);
    // Relier chaque îlot satellite au graphe principal (M27c)
    carveAbyssRoute(grid, islets[0].cx, islets[0].cy, pSW.cx, pSW.cy, rng);
    carveAbyssRoute(grid, islets[1].cx, islets[1].cy, pSE.cx, pSE.cy, rng);
    carveAbyssRoute(grid, islets[2].cx, islets[2].cy, startX, startY, rng);
    carveAbyssRoute(grid, islets[3].cx, islets[3].cy, pMid.cx, pMid.cy, rng);

    for (let y = 3; y < MAP_SIZE - 3; y++) {
      for (let x = 3; x < MAP_SIZE - 3; x++) {
        if (grid[y][x] === T_HAZARD) {
          const nWalk = isWalkable(grid, x, y - 1);
          const sWalk = isWalkable(grid, x, y + 1);
          const wWalk = isWalkable(grid, x - 1, y);
          const eWalk = isWalkable(grid, x + 1, y);
          const vBridge = nWalk && sWalk && (grid[y - 1][x] === T_PATH || grid[y - 1][x] === T_BRIDGE || grid[y + 1][x] === T_PATH || grid[y + 1][x] === T_BRIDGE);
          const hBridge = wWalk && eWalk && (grid[y][x - 1] === T_PATH || grid[y][x - 1] === T_BRIDGE || grid[y][x + 1] === T_PATH || grid[y][x + 1] === T_BRIDGE);
          if (vBridge || hBridge) {
            grid[y][x] = T_BRIDGE;
          }
        }
      }
    }

    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const sx = startX + dx;
        const sy = startY + dy;
        if (sx > 2 && sy > 2 && sx < MAP_SIZE - 3 && sy < MAP_SIZE - 3) {
          if (grid[sy][sx] === T_WALL || grid[sy][sx] === T_FLOOR || grid[sy][sx] === T_GRASS) {
            grid[sy][sx] = T_PATH;
          } else if (grid[sy][sx] === T_HAZARD && Math.abs(dx) <= 1 && Math.abs(dy) <= 1) {
            grid[sy][sx] = T_BRIDGE;
          }
        }
      }
    }
    grid[startY][startX] = T_CAMP;

    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const bx = bossX + dx;
        const by = bossY + dy;
        if (bx > 2 && by > 2 && bx < MAP_SIZE - 3 && by < MAP_SIZE - 3) {
          if (grid[by][bx] === T_WALL || grid[by][bx] === T_FLOOR || grid[by][bx] === T_GRASS) {
            grid[by][bx] = T_PATH;
          } else if (grid[by][bx] === T_HAZARD && Math.abs(dx) <= 1 && Math.abs(dy) <= 1) {
            grid[by][bx] = T_BRIDGE;
          }
        }
      }
    }
    grid[bossY][bossX] = T_ALTAR;

    if (findPath(grid, startX, startY, bossX, bossY).length === 0) {
      carveAbyssRoute(grid, startX, startY, bossX, bossY, rng);
      carveFallbackCorridor(grid, startX, startY, bossX, bossY);
    }
    pruneIsolatedWalkablePockets(grid, startX, startY);

    return { grid, startX, startY, bossX, bossY };
  }

  function stampPrairieLobe(grid, lobe, rng) {
    const MAP_SIZE = grid.length;
    const minY = Math.max(2, Math.floor(lobe.cy - lobe.ry - 2));
    const maxY = Math.min(MAP_SIZE - 3, Math.ceil(lobe.cy + lobe.ry + 2));
    const minX = Math.max(2, Math.floor(lobe.cx - lobe.rx - 2));
    const maxX = Math.min(MAP_SIZE - 3, Math.ceil(lobe.cx + lobe.rx + 2));
    const rot = lobe.rot || 0;
    const cosR = Math.cos(rot);
    const sinR = Math.sin(rot);
    const p1 = lobe.p1 || 0;
    const p2 = lobe.p2 || 0;
    const p3 = lobe.p3 || 0;
    const grassRate = lobe.grassRate !== undefined ? lobe.grassRate : 0.34;

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx0 = x - lobe.cx;
        const dy0 = y - lobe.cy;
        const u = (dx0 * cosR - dy0 * sinR) / lobe.rx;
        const v = (dx0 * sinR + dy0 * cosR) / lobe.ry;
        const ang = Math.atan2(v, u);
        const asym = 1
          + 0.17 * Math.sin(ang * 2 + p1)
          + 0.11 * Math.cos(ang * 3 + p2)
          + 0.07 * Math.sin(ang * 5 - p3);
        const dist = Math.hypot(u, v);
        if (dist <= asym) {
          const edgeDist = asym - dist;
          if (edgeDist < 0.08 && rng() < 0.32) {
            grid[y][x] = T_HAZARD;
          } else if (edgeDist > 0.12 && rng() < grassRate) {
            grid[y][x] = T_GRASS;
          } else {
            grid[y][x] = T_FLOOR;
          }
        }
      }
    }
  }

  function carvePrairieWay(grid, x0, y0, x1, y1, rng, meanderAmp = 0.45) {
    const MAP_SIZE = grid.length;
    const minC = Math.min(3, Math.max(2, Math.floor(MAP_SIZE / 6)));
    const maxC = MAP_SIZE - 1 - minC;
    const clamp = (v) => Math.max(minC, Math.min(maxC, v));
    const stampCell = (px, py) => {
      const cur = grid[py][px];
      if (cur === T_HAZARD) {
        grid[py][px] = T_BRIDGE;
      } else if (cur !== T_CAMP && cur !== T_ALTAR && cur !== T_BRIDGE) {
        grid[py][px] = T_PATH;
      }
    };

    let cx = clamp(x0);
    let cy = clamp(y0);
    const tx = clamp(x1);
    const ty = clamp(y1);
    let steps = 0;
    const maxSteps = MAP_SIZE * 6;
    const phase = rng() * Math.PI * 2;

    stampCell(cx, cy);
    while ((cx !== tx || cy !== ty) && steps < maxSteps) {
      steps++;
      const dx = tx - cx;
      const dy = ty - cy;
      const wave = Math.sin(steps * 0.42 + phase);
      if (dx !== 0 && (dy === 0 || (Math.abs(dx) >= Math.abs(dy) && rng() < 0.62) || rng() < 0.42)) {
        cx = clamp(cx + (dx > 0 ? 1 : -1));
        stampCell(cx, cy);
        if (Math.abs(dy) > 2 && rng() < meanderAmp * Math.abs(wave)) {
          cy = clamp(cy + (dy > 0 ? 1 : -1));
          stampCell(cx, cy);
        }
      } else if (dy !== 0) {
        cy = clamp(cy + (dy > 0 ? 1 : -1));
        stampCell(cx, cy);
        if (Math.abs(dx) > 2 && rng() < meanderAmp * Math.abs(wave)) {
          cx = clamp(cx + (dx > 0 ? 1 : -1));
          stampCell(cx, cy);
        }
      }
    }

    stampCell(tx, ty);
    if (x1 >= 1 && y1 >= 1 && x1 < MAP_SIZE - 1 && y1 < MAP_SIZE - 1 && (tx !== x1 || ty !== y1)) {
      stampCell(x1, y1);
    }
  }

  function generateMeadowPrairieMap(zone, MAP_SIZE, rng) {
    // Base d'eau/douves périphériques qui casse l'aspect bloc carré de la grille
    const grid = Array.from({ length: MAP_SIZE }, () => Array(MAP_SIZE).fill(T_HAZARD));
    const sRatio = MAP_SIZE / 44;
    const clampP = (v) => Math.max(4, Math.min(MAP_SIZE - 5, v));

    // Bordure périmétrique propre + ceinture d'eau infranchissable
    for (let i = 0; i < MAP_SIZE; i++) {
      grid[0][i] = T_WALL;
      grid[MAP_SIZE - 1][i] = T_WALL;
      grid[i][0] = T_WALL;
      grid[i][MAP_SIZE - 1] = T_WALL;
    }
    for (let i = 1; i < MAP_SIZE - 1; i++) {
      grid[1][i] = T_HAZARD;
      grid[MAP_SIZE - 2][i] = T_HAZARD;
      grid[i][1] = T_HAZARD;
      grid[i][MAP_SIZE - 2] = T_HAZARD;
    }

    const j2 = Math.max(1, Math.round(2 * sRatio));
    const j3 = Math.max(1, Math.round(3 * sRatio));
    const j5 = Math.max(1, Math.round(5 * sRatio));
    const startX = clampP(scaleCoord(20, MAP_SIZE, 4) + Math.floor(rng() * j5));
    const startY = scaleCoord(36, MAP_SIZE, 4);
    const bossX = clampP(scaleCoord(20, MAP_SIZE, 4) + Math.floor(rng() * j5));
    const bossY = scaleCoord(7, MAP_SIZE, 4);

    // 1. Silhouette bucolique non carrée : lobes organiques irréguliers formant vastes clairières et étendues herbeuses
    const lobes = [
      // Clairière Sud du campement (légèrement évasée avec anses d'eau sur les côtés)
      { cx: startX, cy: startY, rx: scaleSpan(8.4, MAP_SIZE, 3.0), ry: scaleSpan(5.4, MAP_SIZE, 2.4), rot: -0.09 + (rng() - 0.5) * 0.14, p1: rng() * 6.28, p2: rng() * 6.28, p3: rng() * 6.28, grassRate: 0.36 },
      // Grande clairière Sud-Ouest
      { cx: clampP(scaleCoord(11, MAP_SIZE, 4) + Math.floor(rng() * j3)), cy: clampP(scaleCoord(29, MAP_SIZE, 4) + Math.floor(rng() * j2)), rx: scaleSpan(7.2, MAP_SIZE, 2.6), ry: scaleSpan(5.6, MAP_SIZE, 2.4), rot: 0.22, p1: rng() * 6.28, p2: rng() * 6.28, p3: rng() * 6.28, grassRate: 0.42 },
      // Grande clairière Sud-Est
      { cx: clampP(scaleCoord(31, MAP_SIZE, 4) + Math.floor(rng() * j3)), cy: clampP(scaleCoord(28, MAP_SIZE, 4) + Math.floor(rng() * j2)), rx: scaleSpan(7.0, MAP_SIZE, 2.6), ry: scaleSpan(5.5, MAP_SIZE, 2.4), rot: -0.24, p1: rng() * 6.28, p2: rng() * 6.28, p3: rng() * 6.28, grassRate: 0.40 },
      // Prairies centrales autour de la rivière sinueuse
      { cx: clampP(scaleCoord(14, MAP_SIZE, 4) + Math.floor(rng() * j3)), cy: scaleCoord(21, MAP_SIZE, 4), rx: scaleSpan(6.8, MAP_SIZE, 2.5), ry: scaleSpan(5.2, MAP_SIZE, 2.2), rot: 0.15, p1: rng() * 6.28, p2: rng() * 6.28, p3: rng() * 6.28, grassRate: 0.38 },
      { cx: clampP(scaleCoord(29, MAP_SIZE, 4) + Math.floor(rng() * j3)), cy: scaleCoord(20, MAP_SIZE, 4), rx: scaleSpan(6.9, MAP_SIZE, 2.5), ry: scaleSpan(5.0, MAP_SIZE, 2.2), rot: -0.18, p1: rng() * 6.28, p2: rng() * 6.28, p3: rng() * 6.28, grassRate: 0.38 },
      // Clairières Nord-Ouest et Nord-Est
      { cx: clampP(scaleCoord(12, MAP_SIZE, 4) + Math.floor(rng() * j3)), cy: clampP(scaleCoord(12, MAP_SIZE, 4) + Math.floor(rng() * j2)), rx: scaleSpan(6.8, MAP_SIZE, 2.5), ry: scaleSpan(5.3, MAP_SIZE, 2.2), rot: -0.20, p1: rng() * 6.28, p2: rng() * 6.28, p3: rng() * 6.28, grassRate: 0.35 },
      { cx: clampP(scaleCoord(31, MAP_SIZE, 4) + Math.floor(rng() * j3)), cy: clampP(scaleCoord(12, MAP_SIZE, 4) + Math.floor(rng() * j2)), rx: scaleSpan(6.6, MAP_SIZE, 2.5), ry: scaleSpan(5.2, MAP_SIZE, 2.2), rot: 0.21, p1: rng() * 6.28, p2: rng() * 6.28, p3: rng() * 6.28, grassRate: 0.35 },
      // Clairière Nord de l'autel du boss
      { cx: bossX, cy: bossY, rx: scaleSpan(8.2, MAP_SIZE, 3.0), ry: scaleSpan(5.3, MAP_SIZE, 2.4), rot: 0.08 + (rng() - 0.5) * 0.14, p1: rng() * 6.28, p2: rng() * 6.28, p3: rng() * 6.28, grassRate: 0.28 }
    ];

    for (const lobe of lobes) {
      stampPrairieLobe(grid, lobe, rng);
    }

    // 2. Rivière sinueuse traversant la prairie + mares/douves intérieures bucoliques
    const phaseA = rng() * Math.PI * 2;
    const phaseB = rng() * Math.PI * 2;
    const baseRiverY = scaleCoord(21, MAP_SIZE, 5);
    const riverMinY = Math.max(bossY + 3, scaleCoord(18, MAP_SIZE, 4));
    const riverMaxY = Math.min(startY - 3, scaleCoord(24, MAP_SIZE, 4));
    const riverY = new Array(MAP_SIZE).fill(baseRiverY);
    for (let x = 2; x < MAP_SIZE - 2; x++) {
      const wave = (Math.sin(x * 0.21 + phaseA) * 1.6 + Math.cos(x * 0.45 + phaseB) * 0.6) * sRatio;
      riverY[x] = Math.max(riverMinY, Math.min(riverMaxY, Math.round(baseRiverY + wave)));
    }

    // Creuse le cours d'eau là où la terre est présente (en laissant les extrémités s'ouvrir sur les douves)
    for (let x = 3; x < MAP_SIZE - 3; x++) {
      const ry = riverY[x];
      for (let dy = 0; dy <= 1; dy++) {
        const y = ry + dy;
        if (y >= 3 && y <= MAP_SIZE - 4) {
          const t = grid[y][x];
          if (t === T_FLOOR || t === T_GRASS || t === T_WALL) {
            grid[y][x] = T_HAZARD;
          }
        }
      }
    }

    // Deux petites mares herbeuses irrégulières dans les clairières latérales
    const ponds = [
      { cx: scaleCoord(11, MAP_SIZE, 5), cy: scaleCoord(29, MAP_SIZE, 5), rx: scaleSpan(2.0, MAP_SIZE, 1.3), ry: scaleSpan(1.5, MAP_SIZE, 1.1) },
      { cx: scaleCoord(32, MAP_SIZE, 5), cy: scaleCoord(13, MAP_SIZE, 5), rx: scaleSpan(2.1, MAP_SIZE, 1.3), ry: scaleSpan(1.5, MAP_SIZE, 1.1) }
    ];
    for (const pd of ponds) {
      for (let y = Math.floor(pd.cy - pd.ry - 1); y <= Math.ceil(pd.cy + pd.ry + 1); y++) {
        for (let x = Math.floor(pd.cx - pd.rx - 1); x <= Math.ceil(pd.cx + pd.rx + 1); x++) {
          if (x < 4 || y < 4 || x > MAP_SIZE - 5 || y > MAP_SIZE - 5) continue;
          const d = Math.hypot((x - pd.cx) / pd.rx, (y - pd.cy) / pd.ry);
          if (d <= 1.0 && grid[y][x] !== T_HAZARD) {
            grid[y][x] = T_HAZARD;
          }
        }
      }
    }

    // 3. Bosquets / rochers parsemés sans bloquer les bords extrêmes ni le centre des clairières
    const safeStartBoss = 4.5 * sRatio;
    const safeClearing = 2.6 * sRatio;
    for (let y = 5; y < MAP_SIZE - 5; y++) {
      for (let x = 5; x < MAP_SIZE - 5; x++) {
        if (grid[y][x] !== T_FLOOR && grid[y][x] !== T_GRASS) continue;
        // Éloignement du départ et du boss
        if (Math.hypot(x - startX, y - startY) < safeStartBoss) continue;
        if (Math.hypot(x - bossX, y - bossY) < safeStartBoss) continue;
        // Éloignement des centres des clairières
        let nearClearingCenter = false;
        for (let i = 0; i < lobes.length; i++) {
          if (Math.hypot(x - lobes[i].cx, y - lobes[i].cy) < safeClearing) {
            nearClearingCenter = true;
            break;
          }
        }
        if (nearClearingCenter) continue;

        const groveWave = Math.sin(x * 0.42 + y * 0.37) * Math.cos(x * 0.25 - y * 0.48);
        if (groveWave > 0.36 && rng() < 0.42) {
          grid[y][x] = T_WALL;
        }
      }
    }

    // 4. Sentiers sinueux et ponts reliant les clairières du campement (Sud) jusqu'à l'autel du boss (Nord)
    const spanMid = Math.max(1, Math.round(13 * sRatio));
    const spanBridge = Math.max(1, Math.round(9 * sRatio));
    const midSouthX = clampP(scaleCoord(16, MAP_SIZE, 4) + Math.floor(rng() * spanMid));
    const midSouthY = scaleCoord(28, MAP_SIZE, 4);
    const bridgeMainX = clampP(scaleCoord(18, MAP_SIZE, 4) + Math.floor(rng() * spanBridge));
    const midNorthX = clampP(scaleCoord(16, MAP_SIZE, 4) + Math.floor(rng() * spanMid));
    const midNorthY = scaleCoord(14, MAP_SIZE, 4);

    // Axe principal sinueux Sud -> Nord passant par un pont central sur la rivière
    carvePrairieWay(grid, startX, startY, midSouthX, midSouthY, rng, 0.50);
    carvePrairieWay(grid, midSouthX, midSouthY, bridgeMainX, riverY[bridgeMainX], rng, 0.45);
    carvePrairieWay(grid, bridgeMainX, Math.min(MAP_SIZE - 4, riverY[bridgeMainX] + 1), midNorthX, midNorthY, rng, 0.45);
    carvePrairieWay(grid, midNorthX, midNorthY, bossX, bossY, rng, 0.45);

    // Embranchements bucoliques vers les clairières Est/Ouest et second pont latéral relié au Nord
    const lSW = lobes[1];
    const lSE = lobes[2];
    const lNW = lobes[5];
    const lNE = lobes[6];
    const j4 = Math.max(1, Math.round(4 * sRatio));
    const sideBridgeX = rng() < 0.5
      ? clampP(scaleCoord(10, MAP_SIZE, 4) + Math.floor(rng() * j4))
      : clampP(scaleCoord(30, MAP_SIZE, 4) + Math.floor(rng() * j4));
    const sideRiverY = riverY[sideBridgeX];
    const northSideLobe = sideBridgeX < Math.floor(MAP_SIZE / 2) ? lNW : lNE;

    carvePrairieWay(grid, startX, startY, lSW.cx, lSW.cy, rng, 0.40);
    carvePrairieWay(grid, startX, startY, lSE.cx, lSE.cy, rng, 0.40);
    carvePrairieWay(grid, lSW.cx, lSW.cy, sideBridgeX, Math.min(MAP_SIZE - 4, sideRiverY + 1), rng, 0.38);
    carvePrairieWay(grid, lSE.cx, lSE.cy, sideBridgeX, Math.min(MAP_SIZE - 4, sideRiverY + 1), rng, 0.38);
    carvePrairieWay(grid, sideBridgeX, Math.min(MAP_SIZE - 4, sideRiverY + 1), sideBridgeX, Math.max(3, sideRiverY - 1), rng, 0);
    carvePrairieWay(grid, sideBridgeX, Math.max(3, sideRiverY - 1), northSideLobe.cx, northSideLobe.cy, rng, 0.38);
    carvePrairieWay(grid, midNorthX, midNorthY, lNW.cx, lNW.cy, rng, 0.38);
    carvePrairieWay(grid, midNorthX, midNorthY, lNE.cx, lNE.cy, rng, 0.38);
    carvePrairieWay(grid, lNW.cx, lNW.cy, bossX, bossY, rng, 0.38);
    carvePrairieWay(grid, lNE.cx, lNE.cy, bossX, bossY, rng, 0.38);

    // Garantit que tout pont (T_BRIDGE) a des accès praticables de part et d'autre
    for (let y = 3; y < MAP_SIZE - 3; y++) {
      for (let x = 3; x < MAP_SIZE - 3; x++) {
        if (grid[y][x] === T_BRIDGE) {
          if (y - 1 >= 2 && grid[y - 1][x] === T_WALL) grid[y - 1][x] = T_PATH;
          if (y + 1 <= MAP_SIZE - 3 && grid[y + 1][x] === T_WALL) grid[y + 1][x] = T_PATH;
          if (x - 1 >= 2 && grid[y][x - 1] === T_WALL) grid[y][x - 1] = T_PATH;
          if (x + 1 <= MAP_SIZE - 3 && grid[y][x + 1] === T_WALL) grid[y][x + 1] = T_PATH;
        }
      }
    }

    // 5. Esplanades praticables du campement (Sud) et de l'autel du boss (Nord)
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const sx = startX + dx;
        const sy = startY + dy;
        if (sx >= 2 && sy >= 2 && sx <= MAP_SIZE - 3 && sy <= MAP_SIZE - 3) {
          grid[sy][sx] = (grid[sy][sx] === T_HAZARD && (Math.abs(dx) > 1 || Math.abs(dy) > 1)) ? T_HAZARD : (grid[sy][sx] === T_HAZARD ? T_BRIDGE : T_PATH);
        }
      }
    }
    grid[startY][startX] = T_CAMP;

    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const bx = bossX + dx;
        const by = bossY + dy;
        if (bx >= 2 && by >= 2 && bx <= MAP_SIZE - 3 && by <= MAP_SIZE - 3) {
          grid[by][bx] = (grid[by][bx] === T_HAZARD && (Math.abs(dx) > 1 || Math.abs(dy) > 1)) ? T_HAZARD : (grid[by][bx] === T_HAZARD ? T_BRIDGE : T_PATH);
        }
      }
    }
    grid[bossY][bossX] = T_ALTAR;

    // 6. Vérification d'accessibilité garantie vers le boss via findPath
    if (findPath(grid, startX, startY, bossX, bossY).length === 0) {
      let cx = startX;
      for (let y = startY; y >= bossY; y--) {
        if (grid[y][cx] === T_HAZARD) grid[y][cx] = T_BRIDGE;
        else if (grid[y][cx] !== T_CAMP && grid[y][cx] !== T_ALTAR) grid[y][cx] = T_PATH;
        if (y === Math.floor((startY + bossY) / 2)) {
          while (cx !== bossX) {
            cx += cx < bossX ? 1 : -1;
            if (grid[y][cx] === T_HAZARD) grid[y][cx] = T_BRIDGE;
            else if (grid[y][cx] !== T_CAMP && grid[y][cx] !== T_ALTAR) grid[y][cx] = T_PATH;
          }
        }
      }
    }

    return { grid, startX, startY, bossX, bossY };
  }



  Object.assign(window._WE, {
    generateAstralSanctuaryMap, generateEternalAbyssMap, generateMeadowPrairieMap
  });
})();
