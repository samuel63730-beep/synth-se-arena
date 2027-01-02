/* ============================================================================
   WORLD BIOMES — CONSTANTS, PALETTES, PRNG, PATHFINDING & 7 BIOME GENERATORS
   ============================================================================ */
window._WE = window._WE || {};

(() => {
  const WORLD_MAP_SIZE = 44;
  const TOWER_MAP_SIZE = 28;
  const TILE_PX = 36;
  const LOGICAL_W = 440;
  const LOGICAL_H = 380;

  // Tile Types
  const T_FLOOR = 0;
  const T_PATH = 1;
  const T_WALL = 2;
  const T_GRASS = 3;
  const T_HAZARD = 4; // Water / Lava / Ice / Void / Cosmic Abyss
  const T_BRIDGE = 5;
  const T_CAMP = 6;   // Campfire (Adventure) or Astral Exit Portal (Tower)
  const T_ALTAR = 7;  // Boss Altar (Adventure) or Astral Staircase (Tower)
  const T_FOUNTAIN = 8; // Astral Fountain (Tower single-use per floor)
  const T_PASSAGE = 9;  // Sector passage (next/previous sector in multi-sector regions)

  const BIOME_PALETTES = {
    prairie:    { floor: "#95c52d", floorAlt: "#84b629", path: "#f3edc8", pathEdge: "#c9b38b", wall: "#264c31", wallTop: "#67914d", wallSide: "#376d50", wallHi: "#dce385", grass: "#67914d", hazard: "#107f95", bridge: "#ae7d1c" },
    foret:      { floor: "#1f4530", floorAlt: "#173625", path: "#6f533a", pathEdge: "#463120", wall: "#143a2b", wallTop: "#307d52", wallSide: "#0d1f19", wallHi: "#5ca86b", grass: "#1f6343", hazard: "#1a594d", bridge: "#69482e" },
    marais:     { floor: "#364c2d", floorAlt: "#2c3f25", path: "#665b47", pathEdge: "#463b2d", wall: "#2e261f", wallTop: "#4a5e39", wallSide: "#1a1612", wallHi: "#84cc16", grass: "#3b592c", hazard: "#253c3b", bridge: "#5c4230" },
    desert:     { floor: "#d8b16a", floorAlt: "#c69b50", path: "#efe0b6", pathEdge: "#b58e4c", wall: "#6e4726", wallTop: "#b88446", wallSide: "#422813", wallHi: "#f5d796", grass: "#8c7a32", hazard: "#148c9e", bridge: "#9c6b3b" },
    volcan:     { floor: "#291a1b", floorAlt: "#1e1314", path: "#685e59", pathEdge: "#4a413e", wall: "#2e2524", wallTop: "#8c8179", wallSide: "#140d0c", wallHi: "#aaa096", grass: "#4a413e", hazard: "#d94410", bridge: "#685e59" },
    glacier:    { floor: "#8cb1cf", floorAlt: "#779dbc", path: "#d8edfa", pathEdge: "#5c84a8", wall: "#194c75", wallTop: "#cfe7f7", wallSide: "#0c2740", wallHi: "#eefaff", grass: "#287ca8", hazard: "#156294", bridge: "#7ca1bf" },
    ruines:     { floor: "#dcd2bc", floorAlt: "#cbbca0", path: "#ede5cf", pathEdge: "#a99472", wall: "#7c6e5b", wallTop: "#e6dec8", wallSide: "#4d4336", wallHi: "#f8f2e0", grass: "#2d8a5e", hazard: "#189ab4", bridge: "#c89d54" },
    sanctuaire: { floor: "#382a16", floorAlt: "#47361c", path: "#d49b24", pathEdge: "#8c5a12", wall: "#8c5a12", wallTop: "#f5ce5c", wallSide: "#3d2207", wallHi: "#fef3c7", grass: "#a66d14", hazard: "#127c9c", bridge: "#c78d1e" },
    abime:      { floor: "#1e0d1d", floorAlt: "#2a1329", path: "#7d1438", pathEdge: "#4a0b23", wall: "#4a0b23", wallTop: "#b82552", wallSide: "#10030c", wallHi: "#f47295", grass: "#6b0f30", hazard: "#08020a", bridge: "#6b1636" },
    tower:      { floor: "#151230", floorAlt: "#1e1a42", path: "#312c70", pathEdge: "#211c4d", wall: "#151230", wallTop: "#4b4699", wallSide: "#0a0821", wallHi: "#f5b942", grass: "#3730a3", hazard: "#05040d", bridge: "#3730a3" }
  };

  // Deterministic PRNG (Mulberry32) seeded by string
  function hashSeed(str) {
    const s = String(str ?? "");
    let h = 2166136261 >>> 0;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function scaleCoord(val44, mapSize, margin = 2) {
    const scaled = Math.round((val44 / 44) * mapSize);
    const minC = Math.min(margin, Math.floor(mapSize / 2));
    const maxC = Math.max(minC, mapSize - 1 - minC);
    return Math.max(minC, Math.min(maxC, scaled));
  }

  function scaleSpan(val44, mapSize, minVal = 1) {
    return Math.max(minVal, (val44 / 44) * mapSize);
  }

  function carveFallbackCorridor(grid, startX, startY, bossX, bossY) {
    const size = grid.length;
    const clamp = (v) => Math.max(1, Math.min(size - 2, v));
    const sx = clamp(startX);
    const sy = clamp(startY);
    const bx = clamp(bossX);
    const by = clamp(bossY);
    const stepTile = (x, y) => {
      const cur = grid[y][x];
      if (cur === T_HAZARD) grid[y][x] = T_BRIDGE;
      else if (cur === T_WALL) grid[y][x] = T_PATH;
    };
    for (let y = Math.min(sy, by); y <= Math.max(sy, by); y++) {
      stepTile(sx, y);
    }
    for (let x = Math.min(sx, bx); x <= Math.max(sx, bx); x++) {
      stepTile(x, by);
    }
  }

  function isWalkable(grid, x, y) {
    if (!grid || y < 0 || x < 0 || y >= grid.length || x >= grid[y].length) return false;
    const t = grid[y][x];
    if (t === T_WALL || t === T_HAZARD) return false;
    const sm = grid._solidMap;
    if (sm && sm[y * grid[0].length + x]) return false;
    return true;
  }

  function findPath(grid, sx, sy, gx, gy) {
    if (!grid || !isWalkable(grid, sx, sy) || !isWalkable(grid, gx, gy)) return [];
    if (sx === gx && sy === gy) return [];
    const rows = grid.length;
    const cols = grid[0] ? grid[0].length : 0;
    if (!cols) return [];
    const visited = Array.from({ length: rows }, () => Array(cols).fill(false));
    const parent = new Map();
    const key = (x, y) => `${x},${y}`;
    const queue = [{ x: sx, y: sy }];
    visited[sy][sx] = true;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    let head = 0;
    while (head < queue.length) {
      const cur = queue[head++];
      for (const [dx, dy] of dirs) {
        const nx = cur.x + dx;
        const ny = cur.y + dy;
        if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
        if (visited[ny][nx] || !isWalkable(grid, nx, ny)) continue;
        visited[ny][nx] = true;
        const nk = key(nx, ny);
        parent.set(nk, cur);
        if (nx === gx && ny === gy) {
          const path = [];
          let step = { x: nx, y: ny };
          while (step && !(step.x === sx && step.y === sy)) {
            path.push(step);
            step = parent.get(key(step.x, step.y));
          }
          path.reverse();
          return path;
        }
        queue.push({ x: nx, y: ny });
      }
    }
    return [];
  }

  function pruneIsolatedWalkablePockets(grid, startX, startY) {
    const size = grid.length;
    if (!isWalkable(grid, startX, startY)) return;
    const visited = Array.from({ length: size }, () => Array(size).fill(false));
    const queue = [[startX, startY]];
    visited[startY][startX] = true;
    const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0]];
    let head = 0;
    while (head < queue.length) {
      const [cx, cy] = queue[head++];
      for (const [dx, dy] of dirs) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (ny >= 0 && ny < size && nx >= 0 && nx < size && !visited[ny][nx] && isWalkable(grid, nx, ny)) {
          visited[ny][nx] = true;
          queue.push([nx, ny]);
        }
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        if (!visited[y][x] && isWalkable(grid, x, y)) {
          const cur = grid[y][x];
          if (cur !== T_CAMP && cur !== T_ALTAR) {
            grid[y][x] = T_HAZARD;
          }
        }
      }
    }
  }

  function makeRng(seedStr) {
    let a = hashSeed(seedStr);
    return function () {
      let t = (a += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* --------------------------------------------------------------------------
     ADVENTURE REGION MAP GENERATOR (44x44 + SCULPTED VOLCANO BIOME)
     -------------------------------------------------------------------------- */
  function carveBasaltStairway(grid, x0, y0, x1, y1, width = 2) {
    let cx = x0;
    let cy = y0;
    const half = Math.floor(width / 2);
    const stampStep = (px, py) => {
      for (let dy = -half; dy <= half; dy++) {
        for (let dx = -half; dx <= half; dx++) {
          const tx = px + dx;
          const ty = py + dy;
          if (tx > 1 && ty > 1 && tx < grid.length - 2 && ty < grid.length - 2) {
            if (grid[ty][tx] !== T_CAMP && grid[ty][tx] !== T_ALTAR) {
              grid[ty][tx] = T_PATH;
            }
          }
        }
      }
    };
    stampStep(cx, cy);
    let guard = 0;
    while ((cx !== x1 || cy !== y1) && guard < 180) {
      guard++;
      if (cy !== y1 && (cx === x1 || guard % 3 !== 0)) {
        cy += cy < y1 ? 1 : -1;
      } else if (cx !== x1) {
        cx += cx < x1 ? 1 : -1;
      }
      stampStep(cx, cy);
    }
    stampStep(x1, y1);
  }

  function generateVolcanoMap(zone, MAP_SIZE, rng) {
    const grid = Array.from({ length: MAP_SIZE }, () => Array(MAP_SIZE).fill(T_HAZARD));
    const cxCenter = Math.floor(MAP_SIZE / 2);
    const cyCenter = Math.floor(MAP_SIZE / 2);
    const sRatio = MAP_SIZE / 44;

    // 1. Silhouette volcanique irrégulière (île/massif central entouré de lave/bordure infranchissable)
    const angA = rng() * Math.PI * 2;
    const angB = rng() * Math.PI * 2;
    const angC = rng() * Math.PI * 2;
    for (let y = 0; y < MAP_SIZE; y++) {
      for (let x = 0; x < MAP_SIZE; x++) {
        if (x === 0 || y === 0 || x === MAP_SIZE - 1 || y === MAP_SIZE - 1) {
          grid[y][x] = T_WALL;
          continue;
        }
        const dx = x - cxCenter;
        const dy = y - cyCenter;
        const angle = Math.atan2(dy, dx);
        const lobe =
          (Math.sin(angle * 3 + angA) * 2.2 +
          Math.cos(angle * 5 + angB) * 1.45 +
          Math.sin(angle * 2 - angC) * 1.35) * sRatio;
        const radial = Math.hypot(dx * 0.96, dy * 0.98) + lobe;

        if (radial <= 14.2 * sRatio) {
          // Terrasses / paliers concentriques sculptés sur le cône volcanique
          if (radial > 11.4 * sRatio) {
            grid[y][x] = T_FLOOR; // Paliers inférieurs de cendre & roche
          } else if (radial > 7.4 * sRatio) {
            grid[y][x] = (Math.abs(dx) + Math.abs(dy)) % 4 === 0 ? T_WALL : T_FLOOR; // Terrasse intermédiaire
          } else if (radial > 4.2 * sRatio) {
            grid[y][x] = T_FLOOR; // Terrasse haute du sommet
          } else {
            grid[y][x] = T_FLOOR; // Caldeira / esplanade sommitale
          }
        } else if (radial <= 16.6 * sRatio) {
          grid[y][x] = T_HAZARD; // Mer / douve de lave en bordure d'île
        } else {
          grid[y][x] = (x === 1 || y === 1 || x === MAP_SIZE - 2 || y === MAP_SIZE - 2) ? T_WALL : T_HAZARD;
        }
      }
    }

    // 2. Coulées de lave rayonnantes & poches d'obsidienne/basalte
    const lavaAngles = [0.55, 2.35, 3.85, 5.45];
    const lavaStart = 5.5 * sRatio;
    const lavaEnd = 15.8 * sRatio;
    const lavaWide = 8.5 * sRatio;
    for (let i = 0; i < lavaAngles.length; i++) {
      const a = lavaAngles[i] + (rng() - 0.5) * 0.25;
      const cosA = Math.cos(a);
      const sinA = Math.sin(a);
      for (let dist = lavaStart; dist <= lavaEnd; dist += 0.65) {
        const lx = Math.round(cxCenter + cosA * dist + Math.sin(dist * 0.7 + i) * 0.9);
        const ly = Math.round(cyCenter + sinA * dist + Math.cos(dist * 0.7 + i) * 0.9);
        if (lx > 2 && ly > 2 && lx < MAP_SIZE - 3 && ly < MAP_SIZE - 3) {
          grid[ly][lx] = T_HAZARD;
          if (dist > lavaWide && rng() < 0.45) {
            const nx = lx + (cosA >= 0 ? 1 : -1);
            if (nx > 2 && nx < MAP_SIZE - 3) grid[ly][nx] = T_HAZARD;
          }
        }
      }
    }

    // 3. Campement Sud (entrée de l'île) et Autel du Boss Nord (sommet du volcan)
    const startX = cxCenter;
    const startY = Math.min(MAP_SIZE - Math.max(4, Math.round(9 * sRatio)), cyCenter + Math.round(10 * sRatio));
    const bossX = cxCenter;
    const bossY = Math.max(Math.max(4, Math.round(8 * sRatio)), cyCenter - Math.round(6 * sRatio));

    // Affleurements rocheux (T_WALL) et scories/braises praticables (T_GRASS) sur les paliers
    const rockMargin = Math.max(3, Math.round(6 * sRatio));
    const safeRad = 4.2 * sRatio;
    for (let y = rockMargin; y < MAP_SIZE - rockMargin; y++) {
      for (let x = rockMargin; x < MAP_SIZE - rockMargin; x++) {
        if (grid[y][x] === T_FLOOR) {
          const dBoss = Math.hypot(x - bossX, y - bossY);
          const dStart = Math.hypot(x - startX, y - startY);
          if (dBoss > safeRad && dStart > safeRad) {
            const n = rng();
            if (n < 0.14) grid[y][x] = T_WALL;
            else if (n < 0.34) grid[y][x] = T_GRASS;
          }
        }
      }
    }

    // Pont d'accès Sud traversant la lave périmétrique vers le départ
    for (let y = startY; y < MAP_SIZE - 2; y++) {
      if (grid[y][startX] === T_HAZARD || grid[y][startX] === T_WALL) {
        grid[y][startX] = T_BRIDGE;
        if (startX - 1 > 1 && grid[y][startX - 1] === T_HAZARD) grid[y][startX - 1] = T_BRIDGE;
      }
    }

    // 4. Escaliers / marches de basalte praticables reliant les paliers vers le sommet
    const midY = Math.round((startY + bossY) / 2);
    const zigOff = Math.max(2, Math.round(4 * sRatio));
    const zigX = cxCenter + (rng() < 0.5 ? -zigOff : zigOff);
    carveBasaltStairway(grid, startX, Math.max(2, startY - 2), zigX, midY, 2);
    carveBasaltStairway(grid, zigX, midY, bossX, Math.min(MAP_SIZE - 3, bossY + 2), 2);

    // Passages latéraux & ponts au-dessus des coulées de lave pour l'exploration des terrasses
    const latSpan = Math.max(4, Math.round(10 * sRatio));
    for (let y = bossY + 3; y <= startY - 2; y++) {
      for (let x = cxCenter - latSpan; x <= cxCenter + latSpan; x++) {
        if (x > 2 && x < MAP_SIZE - 3 && grid[y][x] === T_HAZARD) {
          const hasWalkableW = isWalkable(grid, x - 1, y);
          const hasWalkableE = isWalkable(grid, x + 1, y);
          if (hasWalkableW && hasWalkableE && (y === midY || y === startY - 4 || y === bossY + 4)) {
            grid[y][x] = T_BRIDGE;
          }
        }
      }
    }

    // Esplanades dégagées du campement et de l'autel
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const sx = startX + dx;
        const sy = startY + dy;
        if (sx > 1 && sy > 1 && sx < MAP_SIZE - 2 && sy < MAP_SIZE - 2) {
          grid[sy][sx] = T_PATH;
        }
      }
    }
    grid[startY][startX] = T_CAMP;

    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const bx = bossX + dx;
        const by = bossY + dy;
        if (bx > 1 && by > 1 && bx < MAP_SIZE - 2 && by < MAP_SIZE - 2) {
          grid[by][bx] = T_PATH;
        }
      }
    }
    grid[bossY][bossX] = T_ALTAR;

    // 5. Garantie absolue d'un chemin praticable via findPath
    if (findPath(grid, startX, startY, bossX, bossY).length === 0) {
      carveBasaltStairway(grid, startX, startY, bossX, bossY, 2);
      carveFallbackCorridor(grid, startX, startY, bossX, bossY);
    }

    return { grid, startX, startY, bossX, bossY };
  }

  function carveGlacierTrail(grid, x0, y0, x1, y1, width = 2) {
    let cx = x0;
    let cy = y0;
    const half = Math.floor(width / 2);
    const stamp = (px, py) => {
      for (let dy = -half; dy <= half; dy++) {
        for (let dx = -half; dx <= half; dx++) {
          const tx = px + dx;
          const ty = py + dy;
          if (tx > 1 && ty > 1 && tx < grid.length - 2 && ty < grid.length - 2) {
            const cur = grid[ty][tx];
            if (cur === T_HAZARD) {
              grid[ty][tx] = T_BRIDGE;
            } else if (cur !== T_CAMP && cur !== T_ALTAR && cur !== T_BRIDGE) {
              grid[ty][tx] = T_PATH;
            }
          }
        }
      }
    };

    stamp(cx, cy);
    let guard = 0;
    while ((cx !== x1 || cy !== y1) && guard < 220) {
      guard++;
      if (cy !== y1 && (cx === x1 || guard % 2 === 1)) {
        cy += cy < y1 ? 1 : -1;
      } else if (cx !== x1) {
        cx += cx < x1 ? 1 : -1;
      }
      stamp(cx, cy);
    }
    stamp(x1, y1);
  }

  function generateGlacierArchipelagoMap(zone, MAP_SIZE, rng) {
    const grid = Array.from({ length: MAP_SIZE }, () => Array(MAP_SIZE).fill(T_HAZARD));
    const cxCenter = Math.floor(MAP_SIZE / 2); // 22

    // Bordure périmétrique extérieure propre (eau/glace infranchissable + ceinture rocheuse externe)
    for (let i = 0; i < MAP_SIZE; i++) {
      grid[0][i] = T_WALL;
      grid[MAP_SIZE - 1][i] = T_WALL;
      grid[i][0] = T_WALL;
      grid[i][MAP_SIZE - 1] = T_WALL;
    }

    // 1. Archipel non carré : plusieurs îles glacées irrégulières séparées par des chenaux T_HAZARD
    // Île Sud (campement & départ), deux îles intermédiaires/latérales (Ouest et Est), île centrale et île Nord (autel du boss)
    const sRatio = MAP_SIZE / 44;
    const clampG = (v) => Math.max(4, Math.min(MAP_SIZE - 5, v));
    const pSouth = rng() * Math.PI * 2;
    const pWest = rng() * Math.PI * 2;
    const pEast = rng() * Math.PI * 2;
    const pMid = rng() * Math.PI * 2;
    const pNorth = rng() * Math.PI * 2;

    const islands = [
      { id: "south", cx: clampG(cxCenter + Math.round((rng() - 0.5) * 2.0 * sRatio)), cy: scaleCoord(35, MAP_SIZE, 4), rx: scaleSpan(8.6, MAP_SIZE, 3.0), ry: scaleSpan(5.4, MAP_SIZE, 2.5), rot: (rng() - 0.5) * 0.22, p: pSouth, k1: 3, k2: 5, amp1: 1.35 * sRatio, amp2: 0.75 * sRatio },
      { id: "west",  cx: clampG(scaleCoord(11, MAP_SIZE, 4) + Math.round((rng() - 0.5) * 1.5 * sRatio)), cy: scaleCoord(23, MAP_SIZE, 4), rx: scaleSpan(6.4, MAP_SIZE, 2.5), ry: scaleSpan(6.8, MAP_SIZE, 2.5), rot: (rng() - 0.5) * 0.35, p: pWest,  k1: 4, k2: 3, amp1: 1.25 * sRatio, amp2: 0.70 * sRatio },
      { id: "east",  cx: clampG(scaleCoord(33, MAP_SIZE, 4) + Math.round((rng() - 0.5) * 1.5 * sRatio)), cy: scaleCoord(22, MAP_SIZE, 4), rx: scaleSpan(6.6, MAP_SIZE, 2.5), ry: scaleSpan(6.5, MAP_SIZE, 2.5), rot: (rng() - 0.5) * 0.35, p: pEast,  k1: 3, k2: 4, amp1: 1.20 * sRatio, amp2: 0.75 * sRatio },
      { id: "mid",   cx: cxCenter, cy: scaleCoord(21, MAP_SIZE, 4), rx: scaleSpan(5.2, MAP_SIZE, 2.2), ry: scaleSpan(4.5, MAP_SIZE, 2.2), rot: (rng() - 0.5) * 0.28, p: pMid,   k1: 5, k2: 3, amp1: 0.95 * sRatio, amp2: 0.55 * sRatio },
      { id: "north", cx: clampG(cxCenter + Math.round((rng() - 0.5) * 2.0 * sRatio)), cy: scaleCoord(9, MAP_SIZE, 4),  rx: scaleSpan(8.8, MAP_SIZE, 3.0), ry: scaleSpan(5.6, MAP_SIZE, 2.5), rot: (rng() - 0.5) * 0.20, p: pNorth, k1: 3, k2: 5, amp1: 1.30 * sRatio, amp2: 0.70 * sRatio }
    ];

    for (let y = 2; y < MAP_SIZE - 2; y++) {
      for (let x = 2; x < MAP_SIZE - 2; x++) {
        let onIsland = false;
        let edgeDist = Infinity;

        for (let i = 0; i < islands.length; i++) {
          const isl = islands[i];
          const dx = x - isl.cx;
          const dy = y - isl.cy;
          const cosR = Math.cos(isl.rot);
          const sinR = Math.sin(isl.rot);
          const u = (dx * cosR + dy * sinR) / isl.rx;
          const v = (-dx * sinR + dy * cosR) / isl.ry;
          const theta = Math.atan2(v, u);
          const modulation =
            1 +
            (Math.sin(theta * isl.k1 + isl.p) * isl.amp1 + Math.cos(theta * isl.k2 - isl.p * 0.7) * isl.amp2) /
              Math.max(isl.rx, isl.ry);
          const normR = Math.hypot(u, v) / modulation;

          if (normR <= 1.0) {
            onIsland = true;
            const dEdge = (1.0 - normR) * Math.min(isl.rx, isl.ry);
            if (dEdge < edgeDist) edgeDist = dEdge;
          }
        }

        if (onIsland) {
          // Glace vive / congères praticables (T_GRASS) et affleurements de glace/roc (T_WALL) en gardant les rives libres
          if (edgeDist > 1.35) {
            const n = rng();
            if (n < 0.13) grid[y][x] = T_WALL;
            else if (n < 0.36) grid[y][x] = T_GRASS;
            else grid[y][x] = T_FLOOR;
          } else {
            grid[y][x] = rng() < 0.18 ? T_GRASS : T_FLOOR;
          }
        } else {
          grid[y][x] = T_HAZARD;
        }
      }
    }

    // 2. Départ Sud et Autel du Boss Nord
    const startX = islands[0].cx;
    const startY = Math.min(MAP_SIZE - Math.max(4, Math.round(7 * sRatio)), islands[0].cy + 1);
    const bossX = islands[4].cx;
    const bossY = Math.max(Math.max(4, Math.round(6 * sRatio)), islands[4].cy - 1);

    // Garantir une base praticable autour du centre de chaque île avant de tracer les ponts
    for (const isl of islands) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const ix = isl.cx + dx;
          const iy = isl.cy + dy;
          if (ix > 2 && iy > 2 && ix < MAP_SIZE - 3 && iy < MAP_SIZE - 3) {
            if (Math.hypot(dx, dy) <= 2.3) {
              grid[iy][ix] = T_FLOOR;
            }
          }
        }
      }
    }

    // 3. Ponts (T_BRIDGE) et sentiers structurant l'archipel complet (Sud -> Ouest/Est/Centre -> Nord)
    const westHubX = islands[1].cx;
    const westHubY = islands[1].cy;
    const eastHubX = islands[2].cx;
    const eastHubY = islands[2].cy;
    const midHubX = islands[3].cx;
    const midHubY = islands[3].cy;

    // Liaisons depuis l'île Sud vers l'île Ouest, l'île Est et l'îlot Central
    carveGlacierTrail(grid, startX, startY - 2, westHubX, westHubY + 2, 2);
    carveGlacierTrail(grid, startX, startY - 2, eastHubX, eastHubY + 2, 2);
    carveGlacierTrail(grid, startX, startY - 2, midHubX, midHubY + 2, 2);

    // Liaisons transversales entre les îles intermédiaires
    carveGlacierTrail(grid, westHubX + 2, westHubY, midHubX - 2, midHubY, 2);
    carveGlacierTrail(grid, midHubX + 2, midHubY, eastHubX - 2, eastHubY, 2);

    // Liaisons depuis l'île Ouest, l'îlot Central et l'île Est vers l'île du Boss au Nord
    carveGlacierTrail(grid, westHubX, westHubY - 2, bossX - 3, bossY + 2, 2);
    carveGlacierTrail(grid, midHubX, midHubY - 2, bossX, bossY + 2, 2);
    carveGlacierTrail(grid, eastHubX, eastHubY - 2, bossX + 3, bossY + 2, 2);

    // Renforcer explicitement toute traversée T_HAZARD sur les axes de ponts afin qu'aucun pont ne soit coupé
    const bridgeCorridors = [
      { x0: startX, y0: startY - 2, x1: midHubX, y1: midHubY + 2 },
      { x0: midHubX, y0: midHubY - 2, x1: bossX, y1: bossY + 2 },
      { x0: westHubX, y0: westHubY - 2, x1: bossX - 2, y1: bossY + 2 },
      { x0: eastHubX, y0: eastHubY - 2, x1: bossX + 2, y1: bossY + 2 }
    ];
    for (const cor of bridgeCorridors) {
      const steps = Math.max(Math.abs(cor.x1 - cor.x0), Math.abs(cor.y1 - cor.y0));
      for (let s = 0; s <= steps; s++) {
        const t = steps === 0 ? 0 : s / steps;
        const bx = Math.round(cor.x0 + (cor.x1 - cor.x0) * t);
        const by = Math.round(cor.y0 + (cor.y1 - cor.y0) * t);
        if (bx > 1 && by > 1 && bx < MAP_SIZE - 2 && by < MAP_SIZE - 2) {
          if (grid[by][bx] === T_HAZARD) {
            grid[by][bx] = T_BRIDGE;
            if (bx + 1 < MAP_SIZE - 2 && grid[by][bx + 1] === T_HAZARD) {
              grid[by][bx + 1] = T_BRIDGE;
            }
          }
        }
      }
    }

    // Esplanades dégagées du campement et de l'autel du boss
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const sx = startX + dx;
        const sy = startY + dy;
        if (sx > 1 && sy > 1 && sx < MAP_SIZE - 2 && sy < MAP_SIZE - 2) {
          grid[sy][sx] = T_PATH;
        }
      }
    }
    grid[startY][startX] = T_CAMP;

    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const bx = bossX + dx;
        const by = bossY + dy;
        if (bx > 1 && by > 1 && bx < MAP_SIZE - 2 && by < MAP_SIZE - 2) {
          grid[by][bx] = T_PATH;
        }
      }
    }
    grid[bossY][bossX] = T_ALTAR;

    // 4. Garantie absolue d'un chemin praticable via findPath (corridor vertical + coude horizontal vers bossX)
    if (findPath(grid, startX, startY, bossX, bossY).length === 0) {
      carveGlacierTrail(grid, startX, startY, bossX, bossY, 2);
      carveFallbackCorridor(grid, startX, startY, bossX, bossY);
    }

    return { grid, startX, startY, bossX, bossY };
  }

  function carveForestTrail(grid, x0, y0, x1, y1, rng, width = 2) {
    const size = grid.length;
    let cx = x0;
    let cy = y0;
    const half = Math.floor(width / 2);

    const stampTrail = (px, py) => {
      for (let dy = -half; dy <= half; dy++) {
        for (let dx = -half; dx <= half; dx++) {
          const tx = px + dx;
          const ty = py + dy;
          if (tx > 1 && ty > 1 && tx < size - 2 && ty < size - 2) {
            const cur = grid[ty][tx];
            if (cur === T_CAMP || cur === T_ALTAR || cur === T_BRIDGE) continue;
            if (cur === T_HAZARD) {
              grid[ty][tx] = T_BRIDGE;
            } else {
              grid[ty][tx] = T_PATH;
            }
          }
        }
      }
    };

    stampTrail(cx, cy);
    let guard = 0;
    while ((cx !== x1 || cy !== y1) && guard < 260) {
      guard++;
      const dx = x1 - cx;
      const dy = y1 - cy;
      if (Math.abs(dy) > Math.abs(dx)) {
        cy += dy > 0 ? 1 : -1;
        if (dx !== 0 && guard % 3 === 0 && rng() < 0.65) {
          cx += dx > 0 ? 1 : -1;
        }
      } else if (dx !== 0) {
        cx += dx > 0 ? 1 : -1;
        if (dy !== 0 && guard % 3 === 0 && rng() < 0.65) {
          cy += dy > 0 ? 1 : -1;
        }
      } else if (dy !== 0) {
        cy += dy > 0 ? 1 : -1;
      }
      stampTrail(cx, cy);
    }
    stampTrail(x1, y1);
  }

  function generateMysticForestMap(zone, MAP_SIZE, rng) {
    const grid = Array.from({ length: MAP_SIZE }, () => Array(MAP_SIZE).fill(T_HAZARD));
    const cxCenter = Math.floor(MAP_SIZE / 2); // 22
    const cyCenter = Math.floor(MAP_SIZE / 2); // 22

    // Bordure périmétrique extérieure infranchissable
    for (let i = 0; i < MAP_SIZE; i++) {
      grid[0][i] = T_WALL;
      grid[MAP_SIZE - 1][i] = T_WALL;
      grid[i][0] = T_WALL;
      grid[i][MAP_SIZE - 1] = T_WALL;
    }

    // 1. Silhouette organique non carrée du massif forestier (bordé de T_HAZARD et T_WALL extérieurs)
    const p1 = rng() * Math.PI * 2;
    const p2 = rng() * Math.PI * 2;
    const p3 = rng() * Math.PI * 2;
    const p4 = rng() * Math.PI * 2;

    const groveMask = Array.from({ length: MAP_SIZE }, () => Array(MAP_SIZE).fill(false));

    for (let y = 1; y < MAP_SIZE - 1; y++) {
      for (let x = 1; x < MAP_SIZE - 1; x++) {
        if (x === 1 || y === 1 || x === MAP_SIZE - 2 || y === MAP_SIZE - 2) {
          grid[y][x] = T_WALL;
          continue;
        }

        const dx = x - cxCenter;
        const dy = y - cyCenter;
        const theta = Math.atan2(dy * 0.92, dx * 1.04);

        // Modulation organique sinueuse pour briser toute symétrie carrée ou circulaire
        const sRatio = MAP_SIZE / 44;
        const organicOffset =
          (Math.sin(theta * 3 + p1) * 2.5 +
          Math.cos(theta * 5 - p2) * 1.65 +
          Math.sin(theta * 2 + p3) * 1.45 +
          Math.cos(theta * 7 + p4) * 0.65) * sRatio;

        const baseRadius = 16.4 * sRatio + organicOffset;
        const dist = Math.hypot(dx * 0.98, dy * 0.90);

        if (dist <= baseRadius) {
          const edgeMargin = baseRadius - dist;
          // Lisière extérieure du massif : ceinture dense de bosquets/arbres (T_WALL) puis sol forestier
          if (edgeMargin < 1.05) {
            grid[y][x] = rng() < 0.72 ? T_WALL : T_FLOOR;
          } else {
            grid[y][x] = T_FLOOR;
            if (edgeMargin > 1.8 && rng() < 0.24) {
              groveMask[y][x] = true;
            }
          }
        } else {
          // Eau / marais forestier infranchissable en bordure extérieure organique
          grid[y][x] = T_HAZARD;
        }
      }
    }

    // Bosquets denses regroupés à l'intérieur du massif pour casser l'effet bloc
    const sRatioF = MAP_SIZE / 44;
    const gMarginX = Math.max(4, Math.round(7 * sRatioF));
    const gMarginY = Math.max(4, Math.round(8 * sRatioF));
    const gSpanX = Math.max(1, MAP_SIZE - gMarginX * 2);
    const gSpanY = Math.max(1, MAP_SIZE - gMarginY * 2);
    for (let c = 0; c < 18; c++) {
      const gx = gMarginX + Math.floor(rng() * gSpanX);
      const gy = gMarginY + Math.floor(rng() * gSpanY);
      const w = 2 + Math.floor(rng() * 2);
      const h = 2 + Math.floor(rng() * 2);
      for (let dy = 0; dy < h; dy++) {
        for (let dx = 0; dx < w; dx++) {
          const tx = gx + dx;
          const ty = gy + dy;
          if (tx > 3 && ty > 3 && tx < MAP_SIZE - 4 && ty < MAP_SIZE - 4 && grid[ty][tx] === T_FLOOR) {
            if (rng() < 0.78) groveMask[ty][tx] = true;
          }
        }
      }
    }

    // Passe d'automate cellulaire légère pour des bosquets organiques
    const smoothedGrove = Array.from({ length: MAP_SIZE }, (_, y) =>
      Array.from({ length: MAP_SIZE }, (_, x) => groveMask[y][x])
    );
    for (let y = 4; y < MAP_SIZE - 4; y++) {
      for (let x = 4; x < MAP_SIZE - 4; x++) {
        if (grid[y][x] !== T_FLOOR) continue;
        let nCount = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            if (groveMask[y + dy][x + dx]) nCount++;
          }
        }
        if (nCount >= 5) smoothedGrove[y][x] = true;
        else if (nCount <= 1) smoothedGrove[y][x] = false;
      }
    }

    for (let y = 3; y < MAP_SIZE - 3; y++) {
      for (let x = 3; x < MAP_SIZE - 3; x++) {
        if (grid[y][x] === T_FLOOR) {
          if (smoothedGrove[y][x]) {
            grid[y][x] = T_WALL;
          } else if (rng() < 0.28) {
            grid[y][x] = T_GRASS;
          }
        }
      }
    }

    // 2. Clairières ouvertes réparties dans la forêt (Sud, Ouest, Est, Nord)
    const clampF = (v) => Math.max(4, Math.min(MAP_SIZE - 5, v));
    const jitterF = Math.max(1, Math.round(3 * sRatioF));
    const rBig = Math.max(2, Math.round(4 * sRatioF));
    const rMed = Math.max(2, Math.round(3 * sRatioF));
    const startX = clampF(cxCenter + Math.round((rng() - 0.5) * 2));
    const startY = scaleCoord(34, MAP_SIZE, 4);
    const bossX = clampF(cxCenter + Math.round((rng() - 0.5) * 2));
    const bossY = scaleCoord(9, MAP_SIZE, 4);

    const glades = [
      { x: startX, y: startY, r: rBig },
      { x: clampF(scaleCoord(13, MAP_SIZE, 4) + Math.floor(rng() * jitterF)), y: clampF(scaleCoord(27, MAP_SIZE, 4) + Math.floor(rng() * jitterF)), r: rMed },
      { x: clampF(scaleCoord(29, MAP_SIZE, 4) + Math.floor(rng() * jitterF)), y: clampF(scaleCoord(27, MAP_SIZE, 4) + Math.floor(rng() * jitterF)), r: rMed },
      { x: clampF(scaleCoord(14, MAP_SIZE, 4) + Math.floor(rng() * jitterF)), y: clampF(scaleCoord(15, MAP_SIZE, 4) + Math.floor(rng() * jitterF)), r: rMed },
      { x: clampF(scaleCoord(28, MAP_SIZE, 4) + Math.floor(rng() * jitterF)), y: clampF(scaleCoord(15, MAP_SIZE, 4) + Math.floor(rng() * jitterF)), r: rMed },
      { x: bossX, y: bossY, r: rBig }
    ];

    for (const g of glades) {
      for (let dy = -g.r; dy <= g.r; dy++) {
        for (let dx = -g.r; dx <= g.r; dx++) {
          const tx = g.x + dx;
          const ty = g.y + dy;
          if (tx > 2 && ty > 2 && tx < MAP_SIZE - 3 && ty < MAP_SIZE - 3) {
            const d = Math.hypot(dx, dy);
            if (d <= g.r + 0.2 && grid[ty][tx] !== T_HAZARD) {
              grid[ty][tx] = (d > g.r - 0.9 && rng() < 0.42) ? T_GRASS : T_FLOOR;
            }
          }
        }
      }
    }

    // 3. Cours d'eau forestier sinueux (T_HAZARD) traversant la forêt entre le Sud et le Nord
    const streamPhase1 = rng() * Math.PI * 2;
    const streamPhase2 = rng() * Math.PI * 2;
    const baseStreamY = Math.floor(MAP_SIZE / 2);
    const streamMinY = Math.max(bossY + 2, scaleCoord(19, MAP_SIZE, 4));
    const streamMaxY = Math.min(startY - 3, scaleCoord(25, MAP_SIZE, 4));
    const streamYAtX = new Array(MAP_SIZE).fill(baseStreamY);

    for (let x = 2; x < MAP_SIZE - 2; x++) {
      const wave = (Math.sin(x * 0.21 + streamPhase1) * 1.7 + Math.cos(x * 0.43 + streamPhase2) * 0.65) * sRatioF;
      const sy = Math.max(streamMinY, Math.min(streamMaxY, Math.round(baseStreamY + wave)));
      streamYAtX[x] = sy;
      if (grid[sy][x] !== T_HAZARD) {
        grid[sy][x] = T_HAZARD;
      }
      if (sy + 1 < MAP_SIZE - 3 && (x % 3 !== 0 || Math.abs(wave) > 1.1) && grid[sy + 1][x] !== T_HAZARD) {
        grid[sy + 1][x] = T_HAZARD;
      }
    }

    // 4. Sentiers (T_PATH) et ponts (T_BRIDGE) reliant le campement Sud aux clairières et à l'autel Nord
    const mainBridgeX = cxCenter;
    const westBridgeX = scaleCoord(14, MAP_SIZE, 4);
    const eastBridgeX = scaleCoord(29, MAP_SIZE, 4);
    const bridgeXs = [westBridgeX, mainBridgeX, eastBridgeX];

    // Sentiers Sud : campement -> clairières Sud-Ouest & Sud-Est -> ponts
    carveForestTrail(grid, startX, startY, glades[1].x, glades[1].y, rng, 2);
    carveForestTrail(grid, startX, startY, glades[2].x, glades[2].y, rng, 2);
    carveForestTrail(grid, startX, startY, mainBridgeX, streamYAtX[mainBridgeX] + 2, rng, 2);
    carveForestTrail(grid, glades[1].x, glades[1].y, westBridgeX, streamYAtX[westBridgeX] + 2, rng, 2);
    carveForestTrail(grid, glades[2].x, glades[2].y, eastBridgeX, streamYAtX[eastBridgeX] + 2, rng, 2);

    // Ponts T_BRIDGE sur le cours d'eau forestier
    for (const bx of bridgeXs) {
      const sy = streamYAtX[bx];
      for (let dy = -1; dy <= 2; dy++) {
        const ty = sy + dy;
        if (ty > 2 && ty < MAP_SIZE - 3) {
          if (grid[ty][bx] === T_HAZARD) {
            grid[ty][bx] = T_BRIDGE;
          } else if (grid[ty][bx] !== T_CAMP && grid[ty][bx] !== T_ALTAR) {
            grid[ty][bx] = T_PATH;
          }
        }
      }
    }

    // Sentiers Nord : ponts -> clairières Nord-Ouest & Nord-Est -> autel du boss
    carveForestTrail(grid, mainBridgeX, streamYAtX[mainBridgeX] - 2, glades[3].x, glades[3].y, rng, 2);
    carveForestTrail(grid, mainBridgeX, streamYAtX[mainBridgeX] - 2, glades[4].x, glades[4].y, rng, 2);
    carveForestTrail(grid, westBridgeX, streamYAtX[westBridgeX] - 2, glades[3].x, glades[3].y, rng, 2);
    carveForestTrail(grid, eastBridgeX, streamYAtX[eastBridgeX] - 2, glades[4].x, glades[4].y, rng, 2);
    carveForestTrail(grid, glades[3].x, glades[3].y, bossX, bossY, rng, 2);
    carveForestTrail(grid, glades[4].x, glades[4].y, bossX, bossY, rng, 2);
    carveForestTrail(grid, mainBridgeX, streamYAtX[mainBridgeX] - 2, bossX, bossY, rng, 2);

    // Sécuriser toute case T_HAZARD rencontrée par un sentier en T_BRIDGE
    for (let y = 4; y < MAP_SIZE - 4; y++) {
      for (let x = 4; x < MAP_SIZE - 4; x++) {
        if (grid[y][x] === T_HAZARD) {
          const pathN = grid[y - 1][x] === T_PATH || grid[y - 1][x] === T_BRIDGE;
          const pathS = grid[y + 1][x] === T_PATH || grid[y + 1][x] === T_BRIDGE;
          const pathW = grid[y][x - 1] === T_PATH || grid[y][x - 1] === T_BRIDGE;
          const pathE = grid[y][x + 1] === T_PATH || grid[y][x + 1] === T_BRIDGE;
          if ((pathN && pathS) || (pathW && pathE)) {
            grid[y][x] = T_BRIDGE;
          }
        }
      }
    }

    // Esplanades dégagées du campement (Sud) et de l'autel du boss (Nord)
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const sx = startX + dx;
        const sy = startY + dy;
        if (sx > 2 && sy > 2 && sx < MAP_SIZE - 3 && sy < MAP_SIZE - 3 && grid[sy][sx] !== T_HAZARD) {
          grid[sy][sx] = T_PATH;
        }
      }
    }
    grid[startY][startX] = T_CAMP;

    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const bx = bossX + dx;
        const by = bossY + dy;
        if (bx > 2 && by > 2 && bx < MAP_SIZE - 3 && by < MAP_SIZE - 3 && grid[by][bx] !== T_HAZARD) {
          grid[by][bx] = T_PATH;
        }
      }
    }
    grid[bossY][bossX] = T_ALTAR;

    // 5. Garantie absolue d'un chemin praticable via findPath entre le départ et le boss
    if (findPath(grid, startX, startY, bossX, bossY).length === 0) {
      carveForestTrail(grid, startX, startY, bossX, bossY, rng, 2);
      carveFallbackCorridor(grid, startX, startY, bossX, bossY);
    }

    return { grid, startX, startY, bossX, bossY };
  }

  function carveRuinsCorridor(grid, x0, y0, x1, y1, rng, width = 2) {
    const size = grid.length;
    let cx = x0;
    let cy = y0;
    const half = Math.floor(width / 2);
    const stampCorridor = (px, py) => {
      for (let dy = -half; dy <= half; dy++) {
        for (let dx = -half; dx <= half; dx++) {
          const tx = px + dx;
          const ty = py + dy;
          if (tx > 1 && ty > 1 && tx < size - 2 && ty < size - 2) {
            const cur = grid[ty][tx];
            if (cur === T_CAMP || cur === T_ALTAR || cur === T_BRIDGE) continue;
            grid[ty][tx] = cur === T_HAZARD ? T_BRIDGE : T_PATH;
          }
        }
      }
    };
    stampCorridor(cx, cy);
    let steps = 0;
    while ((cx !== x1 || cy !== y1) && steps < 280) {
      steps++;
      const dx = x1 - cx;
      const dy = y1 - cy;
      if (Math.abs(dy) > Math.abs(dx)) {
        cy += dy > 0 ? 1 : -1;
        if (dx !== 0 && steps % 3 === 0 && rng() < 0.7) cx += dx > 0 ? 1 : -1;
      } else if (dx !== 0) {
        cx += dx > 0 ? 1 : -1;
        if (dy !== 0 && steps % 3 === 0 && rng() < 0.7) cy += dy > 0 ? 1 : -1;
      } else if (dy !== 0) {
        cy += dy > 0 ? 1 : -1;
      }
      stampCorridor(cx, cy);
    }
    stampCorridor(x1, y1);
  }

  function generateAncientRuinsMap(zone, MAP_SIZE, rng) {
    const grid = Array.from({ length: MAP_SIZE }, () => Array(MAP_SIZE).fill(T_HAZARD));
    const cxCenter = Math.floor(MAP_SIZE / 2);
    const cyCenter = Math.floor(MAP_SIZE / 2);
    for (let i = 0; i < MAP_SIZE; i++) {
      grid[0][i] = T_WALL; grid[MAP_SIZE - 1][i] = T_WALL;
      grid[i][0] = T_WALL; grid[i][MAP_SIZE - 1] = T_WALL;
    }
    const sRatio = MAP_SIZE / 44;
    const clampR = (v) => Math.max(4, Math.min(MAP_SIZE - 5, v));
    const p1 = rng() * Math.PI * 2, p2 = rng() * Math.PI * 2, p3 = rng() * Math.PI * 2, p4 = rng() * Math.PI * 2;
    for (let y = 1; y < MAP_SIZE - 1; y++) {
      for (let x = 1; x < MAP_SIZE - 1; x++) {
        if (x === 1 || y === 1 || x === MAP_SIZE - 2 || y === MAP_SIZE - 2) { grid[y][x] = T_WALL; continue; }
        const dx = x - cxCenter, dy = y - cyCenter;
        const angle = Math.atan2(dy * 1.05, dx * 0.94);
        const lobe = (Math.sin(angle * 3 + p1) * 2.7 + Math.cos(angle * 4 - p2) * 1.85 + Math.sin(angle * 2 + p3) * 1.55 + Math.cos(angle * 6 + p4) * 0.75) * sRatio;
        const radius = 16.2 * sRatio + lobe + (dx * 0.14 - dy * 0.11);
        const dist = Math.hypot(dx * 0.96, dy * 0.92);
        if (dist <= radius) {
          const rim = radius - dist;
          grid[y][x] = rim < 1.15 ? (rng() < 0.78 ? T_WALL : T_FLOOR) : ((rng() < 0.16 && rim > 1.8) ? T_GRASS : T_FLOOR);
        } else {
          grid[y][x] = T_HAZARD;
        }
      }
    }
    const startX = clampR(cxCenter - 1 + Math.round((rng() - 0.5) * 2)), startY = scaleCoord(34, MAP_SIZE, 4);
    const bossX = clampR(cxCenter + 1 + Math.round((rng() - 0.5) * 2)), bossY = scaleCoord(9, MAP_SIZE, 4);
    const cw = (v) => Math.max(4, Math.round(v * sRatio));
    const courts = [
      { x: Math.max(3, startX - Math.floor(cw(9) / 2)), y: Math.max(3, startY - Math.floor(cw(6) / 2)), w: cw(9), h: cw(6) },
      { x: scaleCoord(9, MAP_SIZE, 3) + Math.floor(rng() * 2), y: scaleCoord(26, MAP_SIZE, 4) + Math.floor(rng() * 2), w: cw(8), h: cw(7) },
      { x: scaleCoord(26, MAP_SIZE, 3) + Math.floor(rng() * 2), y: scaleCoord(25, MAP_SIZE, 4) + Math.floor(rng() * 2), w: cw(8), h: cw(7) },
      { x: scaleCoord(16, MAP_SIZE, 3) + Math.floor(rng() * 3), y: scaleCoord(16, MAP_SIZE, 4) + Math.floor(rng() * 2), w: cw(10), h: cw(6) },
      { x: scaleCoord(26, MAP_SIZE, 3) + Math.floor(rng() * 2), y: scaleCoord(12, MAP_SIZE, 4) + Math.floor(rng() * 2), w: cw(7), h: cw(6) },
      { x: Math.max(3, bossX - Math.floor(cw(9) / 2)), y: Math.max(3, bossY - Math.floor(cw(6) / 2)), w: cw(9), h: cw(6) }
    ];
    for (const ct of courts) {
      for (let y = ct.y; y < ct.y + ct.h; y++) {
        for (let x = ct.x; x < ct.x + ct.w; x++) {
          if (x > 2 && y > 2 && x < MAP_SIZE - 3 && y < MAP_SIZE - 3) {
            const isCorner = (x === ct.x || x === ct.x + ct.w - 1) && (y === ct.y || y === ct.y + ct.h - 1);
            grid[y][x] = (isCorner && rng() < 0.65) ? T_HAZARD : (rng() < 0.14 ? T_GRASS : T_FLOOR);
          }
        }
      }
      for (let x = ct.x - 1; x <= ct.x + ct.w; x++) {
        for (const ry of [ct.y - 1, ct.y + ct.h]) {
          if (x > 2 && ry > 2 && x < MAP_SIZE - 3 && ry < MAP_SIZE - 3 && (grid[ry][x] === T_FLOOR || grid[ry][x] === T_GRASS)) {
            if (Math.abs(x - Math.floor(ct.x + ct.w / 2)) > 1 && rng() < 0.52) grid[ry][x] = T_WALL;
          }
        }
      }
      for (let y = ct.y; y < ct.y + ct.h; y++) {
        for (const rx of [ct.x - 1, ct.x + ct.w]) {
          if (rx > 2 && y > 2 && rx < MAP_SIZE - 3 && y < MAP_SIZE - 3 && (grid[y][rx] === T_FLOOR || grid[y][rx] === T_GRASS)) {
            if (Math.abs(y - Math.floor(ct.y + ct.h / 2)) > 1 && rng() < 0.50) grid[y][rx] = T_WALL;
          }
        }
      }
    }
    const rMarginX = Math.max(4, Math.round(7 * sRatio));
    const rMarginY = Math.max(4, Math.round(8 * sRatio));
    const rSpanX = Math.max(1, MAP_SIZE - rMarginX * 2);
    const rSpanY = Math.max(1, MAP_SIZE - rMarginY * 2);
    for (let i = 0; i < 24; i++) {
      const px = rMarginX + Math.floor(rng() * rSpanX), py = rMarginY + Math.floor(rng() * rSpanY);
      if (Math.hypot(px - startX, py - startY) < 5 * sRatio || Math.hypot(px - bossX, py - bossY) < 5 * sRatio) continue;
      if (grid[py][px] === T_FLOOR) {
        grid[py][px] = T_WALL;
        if (rng() < 0.45 && px + 1 < MAP_SIZE - 5 && grid[py][px + 1] === T_FLOOR) grid[py][px + 1] = T_WALL;
      }
    }
    const moatY1 = scaleCoord(23, MAP_SIZE, 5), moatPhase1 = rng() * Math.PI * 2, moatYAtX1 = new Array(MAP_SIZE).fill(moatY1);
    const moat1Min = scaleCoord(21, MAP_SIZE, 4), moat1Max = scaleCoord(25, MAP_SIZE, 4);
    const moat1Edge = Math.max(3, Math.round(6 * sRatio));
    for (let x = moat1Edge; x < MAP_SIZE - moat1Edge; x++) {
      const my = Math.max(moat1Min, Math.min(moat1Max, Math.round(moatY1 + Math.sin(x * 0.24 + moatPhase1) * 1.4 * sRatio)));
      moatYAtX1[x] = my;
      if (grid[my][x] === T_FLOOR || grid[my][x] === T_GRASS || grid[my][x] === T_WALL) grid[my][x] = T_HAZARD;
    }
    const moatY2 = scaleCoord(13, MAP_SIZE, 4), moatPhase2 = rng() * Math.PI * 2, moatYAtX2 = new Array(MAP_SIZE).fill(moatY2);
    const moat2Min = scaleCoord(12, MAP_SIZE, 4), moat2Max = scaleCoord(15, MAP_SIZE, 4);
    const moat2Edge = Math.max(4, Math.round(8 * sRatio));
    const moat2CutX = scaleCoord(25, MAP_SIZE, 5);
    for (let x = moat2Edge; x < MAP_SIZE - moat2Edge; x++) {
      const my = Math.max(moat2Min, Math.min(moat2Max, Math.round(moatY2 + Math.cos(x * 0.26 + moatPhase2) * 1.1 * sRatio)));
      moatYAtX2[x] = my;
      if (x < moat2CutX && (grid[my][x] === T_FLOOR || grid[my][x] === T_GRASS || grid[my][x] === T_WALL)) grid[my][x] = T_HAZARD;
    }
    const cSW = courts[1], cSE = courts[2], cMid = courts[3], cNE = courts[4];
    const swCenterX = clampR(Math.floor(cSW.x + cSW.w / 2)), swCenterY = clampR(Math.floor(cSW.y + cSW.h / 2));
    const seCenterX = clampR(Math.floor(cSE.x + cSE.w / 2)), seCenterY = clampR(Math.floor(cSE.y + cSE.h / 2));
    const midCenterX = clampR(Math.floor(cMid.x + cMid.w / 2)), midCenterY = clampR(Math.floor(cMid.y + cMid.h / 2));
    const neCenterX = clampR(Math.floor(cNE.x + cNE.w / 2)), neCenterY = clampR(Math.floor(cNE.y + cNE.h / 2));
    carveRuinsCorridor(grid, startX, startY, swCenterX, swCenterY, rng, 2);
    carveRuinsCorridor(grid, startX, startY, seCenterX, seCenterY, rng, 2);
    const bMargin = Math.max(4, Math.round(7 * sRatio));
    const bridgeXWest = Math.max(bMargin, Math.min(MAP_SIZE - 1 - bMargin, swCenterX + 1));
    const bridgeXEast = Math.max(bMargin, Math.min(MAP_SIZE - 1 - bMargin, seCenterX - 1));
    const bridgeXMid = midCenterX;
    carveRuinsCorridor(grid, swCenterX, swCenterY, bridgeXWest, moatYAtX1[bridgeXWest], rng, 2);
    carveRuinsCorridor(grid, seCenterX, seCenterY, bridgeXEast, moatYAtX1[bridgeXEast], rng, 2);
    carveRuinsCorridor(grid, startX, Math.max(3, startY - 2), bridgeXMid, moatYAtX1[bridgeXMid], rng, 2);
    for (const bx of [bridgeXWest, bridgeXMid, bridgeXEast]) {
      const my = moatYAtX1[bx];
      for (let dy = -1; dy <= 1; dy++) {
        const ty = my + dy;
        if (ty > 2 && ty < MAP_SIZE - 3) grid[ty][bx] = grid[ty][bx] === T_HAZARD ? T_BRIDGE : T_PATH;
      }
    }
    carveRuinsCorridor(grid, bridgeXWest, Math.max(3, moatYAtX1[bridgeXWest] - 1), midCenterX, midCenterY, rng, 2);
    carveRuinsCorridor(grid, bridgeXMid, Math.max(3, moatYAtX1[bridgeXMid] - 1), midCenterX, midCenterY, rng, 2);
    carveRuinsCorridor(grid, bridgeXEast, Math.max(3, moatYAtX1[bridgeXEast] - 1), neCenterX, neCenterY, rng, 2);
    carveRuinsCorridor(grid, midCenterX, midCenterY, neCenterX, neCenterY, rng, 2);
    const nbMargin = Math.max(4, Math.round(8 * sRatio));
    const northBridgeX = Math.max(nbMargin, Math.min(MAP_SIZE - 1 - nbMargin, midCenterX));
    carveRuinsCorridor(grid, midCenterX, midCenterY, northBridgeX, moatYAtX2[northBridgeX], rng, 2);
    for (let dy = -1; dy <= 1; dy++) {
      const ty = moatYAtX2[northBridgeX] + dy;
      if (ty > 2 && ty < MAP_SIZE - 3) grid[ty][northBridgeX] = grid[ty][northBridgeX] === T_HAZARD ? T_BRIDGE : T_PATH;
    }
    carveRuinsCorridor(grid, northBridgeX, moatYAtX2[northBridgeX] - 1, bossX, bossY, rng, 2);
    carveRuinsCorridor(grid, neCenterX, neCenterY, bossX, bossY, rng, 2);
    for (let y = 4; y < MAP_SIZE - 4; y++) {
      for (let x = 4; x < MAP_SIZE - 4; x++) {
        if (grid[y][x] === T_HAZARD) {
          const nOk = grid[y - 1][x] === T_PATH || grid[y - 1][x] === T_BRIDGE || grid[y - 1][x] === T_FLOOR;
          const sOk = grid[y + 1][x] === T_PATH || grid[y + 1][x] === T_BRIDGE || grid[y + 1][x] === T_FLOOR;
          const wOk = grid[y][x - 1] === T_PATH || grid[y][x - 1] === T_BRIDGE || grid[y][x - 1] === T_FLOOR;
          const eOk = grid[y][x + 1] === T_PATH || grid[y][x + 1] === T_BRIDGE || grid[y][x + 1] === T_FLOOR;
          if (((nOk && sOk) || (wOk && eOk)) && (grid[y - 1][x] === T_PATH || grid[y + 1][x] === T_PATH || grid[y][x - 1] === T_PATH || grid[y][x + 1] === T_PATH)) {
            grid[y][x] = T_BRIDGE;
          }
        }
      }
    }
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const sx = startX + dx, sy = startY + dy;
        if (sx > 2 && sy > 2 && sx < MAP_SIZE - 3 && sy < MAP_SIZE - 3 && grid[sy][sx] !== T_HAZARD) grid[sy][sx] = T_PATH;
      }
    }
    grid[startY][startX] = T_CAMP;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const bx = bossX + dx, by = bossY + dy;
        if (bx > 2 && by > 2 && bx < MAP_SIZE - 3 && by < MAP_SIZE - 3 && grid[by][bx] !== T_HAZARD) grid[by][bx] = T_PATH;
      }
    }
    grid[bossY][bossX] = T_ALTAR;
    if (findPath(grid, startX, startY, bossX, bossY).length === 0) {
      carveRuinsCorridor(grid, startX, startY, bossX, bossY, rng, 2);
      carveFallbackCorridor(grid, startX, startY, bossX, bossY);
    }
    return { grid, startX, startY, bossX, bossY };
  }

  Object.assign(window._WE, {
    WORLD_MAP_SIZE, TOWER_MAP_SIZE, TILE_PX, LOGICAL_W, LOGICAL_H,
    T_FLOOR, T_PATH, T_WALL, T_GRASS, T_HAZARD, T_BRIDGE, T_CAMP, T_ALTAR, T_FOUNTAIN, T_PASSAGE,
    BIOME_PALETTES,
    hashSeed, makeRng, isWalkable, findPath,
    scaleCoord, scaleSpan, carveFallbackCorridor, pruneIsolatedWalkablePockets,
    generateVolcanoMap, generateGlacierArchipelagoMap, generateMysticForestMap, generateAncientRuinsMap
  });
})();
