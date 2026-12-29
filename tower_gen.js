/* ============================================================================
   TOWER GEN — GÉNÉRATEUR PROCÉDURAL V8.0 DE LA TOUR D'ÉVEIL (30×30, 5 PALIERS)
   Conserve 100 % des règles « Stop ou Encore » (generateTowerFloorEnemies,
   getTowerFloorReward, getTowerFloorJewels, paliers ×5, Prisme-Arc dès 25+).
   ============================================================================ */
(() => {
  "use strict";

  const WE = (window._WE = window._WE || {});
  const T_FLOOR = WE.T_FLOOR !== undefined ? WE.T_FLOOR : 0;
  const T_PATH = WE.T_PATH !== undefined ? WE.T_PATH : 1;
  const T_WALL = WE.T_WALL !== undefined ? WE.T_WALL : 2;
  const T_HAZARD = WE.T_HAZARD !== undefined ? WE.T_HAZARD : 4;
  const T_BRIDGE = WE.T_BRIDGE !== undefined ? WE.T_BRIDGE : 5;
  const T_CAMP = WE.T_CAMP !== undefined ? WE.T_CAMP : 6;
  const T_ALTAR = WE.T_ALTAR !== undefined ? WE.T_ALTAR : 7;
  const T_FOUNTAIN = WE.T_FOUNTAIN !== undefined ? WE.T_FOUNTAIN : 8;

  const MAP_SIZE = 30;
  const DIRS4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  const TOWER_STRATA = Object.freeze([
    { id: "tower_azur",    title: "Vestibule d'Azur",   icon: "🔷" },
    { id: "tower_runes",   title: "Galerie des Runes",  icon: "🔮" },
    { id: "tower_cloitre", title: "Cloître Doré",       icon: "🏛️" },
    { id: "tower_basalte", title: "Crypte de Basalte",  icon: "🔥" },
    { id: "tower_celeste", title: "Sanctuaire Céleste", icon: "✨" }
  ]);

  function getTowerStratum(floor) {
    const f = Math.max(1, Math.floor(Number(floor) || 1));
    const stratumIndex = Math.floor((f - 1) / 5) % TOWER_STRATA.length;
    const cycle = Math.floor((f - 1) / 25);
    const base = TOWER_STRATA[stratumIndex];
    return {
      id: base.id,
      title: base.title,
      icon: base.icon,
      stratumIndex,
      cycle,
      isBossFloor: f % 5 === 0,
      isPrismTier: f >= 25
    };
  }

  function safeDiscover(spId) {
    if (typeof discoverSpecies === "function" && spId) discoverSpecies(spId);
  }

  function safePatrolEvo(level) {
    if (typeof WE.computePatrolEvoStage === "function") return WE.computePatrolEvoStage(level);
    if (!level || level < 15) return 0;
    const progress = Math.min(1, Math.max(0, (level - 15) / 20));
    return Math.random() < (0.12 + progress * 0.26) ? 1 : 0;
  }

  function safeTowerEnemies(floor) {
    if (typeof generateTowerFloorEnemies === "function") {
      const list = generateTowerFloorEnemies(floor);
      if (Array.isArray(list) && list.length > 0) return list;
    }
    return [{ speciesId: "slime", level: 10 + (floor - 1) * 2, plus: 0, shiny: false, evoStage: 0 }];
  }

  function safeTowerReward(floor) {
    if (typeof getTowerFloorReward === "function") {
      const r = getTowerFloorReward(floor);
      if (r && typeof r === "object") return r;
    }
    return { gold: 40 + floor * 12, shards: floor % 5 === 0 ? 3 : 1, jewels: { evo_jewel_blue: 1 } };
  }

  function makeGrid(size) {
    return Array.from({ length: size }, () => Array(size).fill(T_WALL));
  }

  function distCenter(a, b) {
    return Math.hypot(a.cx - b.cx, a.cy - b.cy);
  }

  function randInt(min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
  }

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function buildChestReward(baseReward, isRoyal) {
    const mult = isRoyal ? 1.35 : 1.0;
    const roll = Math.random();
    const shardsAmt = Math.max(1, Math.round((baseReward.shards || 1) * (0.28 + Math.random() * 0.22) * mult));
    const goldAmt = Math.max(12, Math.round((baseReward.gold || 40) * (0.28 + Math.random() * 0.22) * mult));
    const availJewels = Object.keys((baseReward && baseReward.jewels) || {});
    const pickedJewel = availJewels.length > 0 ? availJewels[Math.floor(Math.random() * availJewels.length)] : "evo_jewel_blue";
    const baseJQty = (baseReward && baseReward.jewels && baseReward.jewels[pickedJewel]) || 1;
    const jQty = Math.max(1, Math.round(baseJQty * 0.38 * mult));
    const jDef = (typeof EVOLUTION_JEWELS !== "undefined" && EVOLUTION_JEWELS[pickedJewel]) ? EVOLUTION_JEWELS[pickedJewel] : null;
    if (roll < 0.36 && jDef) {
      return { type: "jewels", jewels: { [pickedJewel]: jQty }, label: `${jDef.icon} +${jQty} ${jDef.name}` };
    }
    if (roll < 0.72) {
      return { type: "shards", amount: shardsAmt, label: `💠 +${shardsAmt} Éclats d'Éveil` };
    }
    return { type: "tower_gold", amount: goldAmt, label: `🪙 +${goldAmt} Or Astral` };
  }

  function isInsideAnyRoom(rooms, x, y, pad) {
    const p = pad || 0;
    for (let i = 0; i < rooms.length; i++) {
      const r = rooms[i];
      if (x >= r.x - p && x < r.x + r.w + p && y >= r.y - p && y < r.y + r.h + p) return true;
    }
    return false;
  }

  function carveWideCorridor(grid, x0, y0, x1, y1, horizFirst) {
    const carvePair = (px, py, dx, dy) => {
      if (py >= 1 && py < MAP_SIZE - 1 && px >= 1 && px < MAP_SIZE - 1) {
        if (grid[py][px] === T_WALL) grid[py][px] = T_PATH;
      }
      const nx = px + dx;
      const ny = py + dy;
      if (ny >= 1 && ny < MAP_SIZE - 1 && nx >= 1 && nx < MAP_SIZE - 1) {
        if (grid[ny][nx] === T_WALL) grid[ny][nx] = T_PATH;
      }
    };
    let x = x0, y = y0;
    const hStep = () => {
      const perpY = y + 1 < MAP_SIZE - 2 ? 1 : -1;
      while (x !== x1) {
        carvePair(x, y, 0, perpY);
        x += x < x1 ? 1 : -1;
      }
      carvePair(x, y, 0, perpY);
    };
    const vStep = () => {
      const perpX = x + 1 < MAP_SIZE - 2 ? 1 : -1;
      while (y !== y1) {
        carvePair(x, y, perpX, 0);
        y += y < y1 ? 1 : -1;
      }
      carvePair(x, y, perpX, 0);
    };
    if (horizFirst) {
      hStep();
      vStep();
    } else {
      vStep();
      hStep();
    }
  }

  function applyRoomShape(grid, r, shape, mouthSet) {
    if (shape === "chamfered" && r.w >= 6 && r.h >= 6) {
      const corners = [
        [r.x, r.y], [r.x + r.w - 1, r.y],
        [r.x, r.y + r.h - 1], [r.x + r.w - 1, r.y + r.h - 1]
      ];
      for (let i = 0; i < corners.length; i++) {
        const cx = corners[i][0], cy = corners[i][1];
        if (!mouthSet.has(`${cx},${cy}`)) grid[cy][cx] = T_WALL;
      }
    } else if (shape === "pillared" && r.w >= 6 && r.h >= 6) {
      const xL = r.x + 1;
      const xR = r.x + r.w - 2;
      const yT = r.y + 1;
      const yB = r.y + r.h - 2;
      const candidates = (r.w >= 7 && r.h >= 7)
        ? [[xL, yT], [xR, yT], [xL, yB], [xR, yB]]
        : (Math.random() < 0.5 ? [[xL, yT], [xR, yT]] : [[xL, yB], [xR, yB]]);
      for (let i = 0; i < candidates.length; i++) {
        const px = candidates[i][0], py = candidates[i][1];
        if (Math.abs(px - r.cx) + Math.abs(py - r.cy) <= 1) continue;
        if (mouthSet.has(`${px},${py}`)) continue;
        grid[py][px] = T_WALL;
      }
    }
  }

  function markCorridorMouths(grid, rooms) {
    const mouths = new Set();
    for (let i = 0; i < rooms.length; i++) {
      const r = rooms[i];
      for (let x = r.x; x < r.x + r.w; x++) {
        if (r.y - 1 >= 1 && grid[r.y - 1][x] !== T_WALL) mouths.add(`${x},${r.y}`);
        if (r.y + r.h < MAP_SIZE - 1 && grid[r.y + r.h][x] !== T_WALL) mouths.add(`${x},${r.y + r.h - 1}`);
      }
      for (let y = r.y; y < r.y + r.h; y++) {
        if (r.x - 1 >= 1 && grid[y][r.x - 1] !== T_WALL) mouths.add(`${r.x},${y}`);
        if (r.x + r.w < MAP_SIZE - 1 && grid[y][r.x + r.w] !== T_WALL) mouths.add(`${r.x + r.w - 1},${y}`);
      }
    }
    return mouths;
  }

  function placeDecorativeBridges(grid, rooms, maxBridges) {
    let placed = 0;
    const tries = [];
    for (let y = 3; y < MAP_SIZE - 4; y++) {
      for (let x = 3; x < MAP_SIZE - 4; x++) {
        tries.push([x, y]);
      }
    }
    shuffle(tries);
    for (let i = 0; i < tries.length && placed < maxBridges; i++) {
      const x = tries[i][0], y = tries[i][1];
      if (isInsideAnyRoom(rooms, x, y, 1) || isInsideAnyRoom(rooms, x + 1, y + 1, 1)) continue;
      // Horizontal corridor of width 2 crossing vertical chasm
      const isHoriz =
        grid[y][x] === T_PATH && grid[y + 1][x] === T_PATH &&
        grid[y][x + 1] === T_PATH && grid[y + 1][x + 1] === T_PATH &&
        grid[y][x - 1] === T_PATH && grid[y + 1][x - 1] === T_PATH &&
        grid[y][x + 2] === T_PATH && grid[y + 1][x + 2] === T_PATH &&
        grid[y - 1][x] === T_WALL && grid[y - 1][x + 1] === T_WALL &&
        grid[y + 2][x] === T_WALL && grid[y + 2][x + 1] === T_WALL;
      if (isHoriz) {
        grid[y][x] = T_BRIDGE; grid[y + 1][x] = T_BRIDGE;
        grid[y][x + 1] = T_BRIDGE; grid[y + 1][x + 1] = T_BRIDGE;
        grid[y - 1][x] = T_HAZARD; grid[y - 1][x + 1] = T_HAZARD;
        grid[y + 2][x] = T_HAZARD; grid[y + 2][x + 1] = T_HAZARD;
        if (y - 2 >= 1 && !isInsideAnyRoom(rooms, x, y - 2, 0) && grid[y - 2][x] === T_WALL && grid[y - 2][x + 1] === T_WALL) {
          grid[y - 2][x] = T_HAZARD; grid[y - 2][x + 1] = T_HAZARD;
        }
        if (y + 3 < MAP_SIZE - 1 && !isInsideAnyRoom(rooms, x, y + 3, 0) && grid[y + 3][x] === T_WALL && grid[y + 3][x + 1] === T_WALL) {
          grid[y + 3][x] = T_HAZARD; grid[y + 3][x + 1] = T_HAZARD;
        }
        placed++;
        continue;
      }
      // Vertical corridor of width 2 crossing horizontal chasm
      const isVert =
        grid[y][x] === T_PATH && grid[y][x + 1] === T_PATH &&
        grid[y + 1][x] === T_PATH && grid[y + 1][x + 1] === T_PATH &&
        grid[y - 1][x] === T_PATH && grid[y - 1][x + 1] === T_PATH &&
        grid[y + 2][x] === T_PATH && grid[y + 2][x + 1] === T_PATH &&
        grid[y][x - 1] === T_WALL && grid[y + 1][x - 1] === T_WALL &&
        grid[y][x + 2] === T_WALL && grid[y + 1][x + 2] === T_WALL;
      if (isVert) {
        grid[y][x] = T_BRIDGE; grid[y][x + 1] = T_BRIDGE;
        grid[y + 1][x] = T_BRIDGE; grid[y + 1][x + 1] = T_BRIDGE;
        grid[y][x - 1] = T_HAZARD; grid[y + 1][x - 1] = T_HAZARD;
        grid[y][x + 2] = T_HAZARD; grid[y + 1][x + 2] = T_HAZARD;
        if (x - 2 >= 1 && !isInsideAnyRoom(rooms, x - 2, y, 0) && grid[y][x - 2] === T_WALL && grid[y + 1][x - 2] === T_WALL) {
          grid[y][x - 2] = T_HAZARD; grid[y + 1][x - 2] = T_HAZARD;
        }
        if (x + 3 < MAP_SIZE - 1 && !isInsideAnyRoom(rooms, x + 3, y, 0) && grid[y][x + 3] === T_WALL && grid[y + 1][x + 3] === T_WALL) {
          grid[y][x + 3] = T_HAZARD; grid[y + 1][x + 3] = T_HAZARD;
        }
        placed++;
      }
    }
  }

  function decorateTowerMeta(grid, rooms, stratum, bossX, bossY, startX, startY, fountains) {
    const wallDecor = {};
    const floorDecals = {};
    const lightSources = [];

    // Carpets inside start, boss & vault rooms
    for (let i = 0; i < rooms.length; i++) {
      const r = rooms[i];
      if (r.role === "start" || r.role === "boss" || r.role === "vault") {
        if (r.w >= 5 && r.h >= 5) {
          r.carpet = { x0: r.x + 1, y0: r.y + 1, x1: r.x + r.w - 2, y1: r.y + r.h - 2 };
        }
      }
      if (r.role === "hall" && grid[r.cy][r.cx] !== T_WALL) {
        floorDecals[`${r.cx},${r.cy}`] = (i % 2 === 0) ? "rune" : "crest";
      }
    }

    // Wall decor on south-facing exposed walls inside rooms
    for (let i = 0; i < rooms.length; i++) {
      const r = rooms[i];
      const wy = r.y - 1;
      if (wy < 0) continue;
      if (r.role === "boss") {
        if (grid[wy][r.cx] === T_WALL && grid[wy + 1][r.cx] !== T_WALL) {
          wallDecor[`${r.cx},${wy}`] = "arch_boss";
          lightSources.push({ x: r.cx, y: wy, kind: "boss_arch" });
        }
        if (r.cx - 2 >= r.x && grid[wy][r.cx - 2] === T_WALL) {
          wallDecor[`${r.cx - 2},${wy}`] = "statue";
        }
        if (r.cx + 2 < r.x + r.w && grid[wy][r.cx + 2] === T_WALL) {
          wallDecor[`${r.cx + 2},${wy}`] = "statue";
        }
        if (grid[wy][r.x] === T_WALL) {
          wallDecor[`${r.x},${wy}`] = "brazier";
          lightSources.push({ x: r.x, y: wy, kind: "brazier" });
        }
        if (grid[wy][r.x + r.w - 1] === T_WALL) {
          wallDecor[`${r.x + r.w - 1},${wy}`] = "brazier";
          lightSources.push({ x: r.x + r.w - 1, y: wy, kind: "brazier" });
        }
      } else {
        if (grid[wy][r.x] === T_WALL && grid[wy + 1][r.x] !== T_WALL) {
          wallDecor[`${r.x},${wy}`] = "brazier";
          lightSources.push({ x: r.x, y: wy, kind: "brazier" });
        }
        if (grid[wy][r.x + r.w - 1] === T_WALL && grid[wy + 1][r.x + r.w - 1] !== T_WALL) {
          wallDecor[`${r.x + r.w - 1},${wy}`] = "brazier";
          lightSources.push({ x: r.x + r.w - 1, y: wy, kind: "brazier" });
        }
        if (r.role === "start" && grid[wy][r.cx] === T_WALL) {
          wallDecor[`${r.cx},${wy}`] = "banner";
        }
      }
    }

    // Regular accents along remaining south-facing walls
    for (let y = 1; y < MAP_SIZE - 2; y++) {
      for (let x = 1; x < MAP_SIZE - 1; x++) {
        if (grid[y][x] !== T_WALL || grid[y + 1][x] === T_WALL) continue;
        const key = `${x},${y}`;
        if (wallDecor[key]) continue;
        if (wallDecor[`${x - 1},${y}`] || wallDecor[`${x + 1},${y}`]) continue;
        const hash = ((x * 73 + y * 139 + stratum.stratumIndex * 31) >>> 0) % 13;
        if (hash === 0) wallDecor[key] = "alcove";
        else if (hash === 3) wallDecor[key] = "banner";
        else if (hash === 6) wallDecor[key] = "crystal";
        else if (hash === 9) {
          wallDecor[key] = "brazier";
          lightSources.push({ x, y, kind: "brazier" });
        }
      }
    }

    // Subtle floor decals on corridor intersections / stars
    for (let y = 2; y < MAP_SIZE - 2; y++) {
      for (let x = 2; x < MAP_SIZE - 2; x++) {
        if (grid[y][x] !== T_PATH) continue;
        const key = `${x},${y}`;
        if (floorDecals[key]) continue;
        const h = ((x * 41 + y * 97 + stratum.stratumIndex * 17) >>> 0) % 29;
        if (h === 0) floorDecals[key] = "grate";
        else if (h === 11) floorDecals[key] = "star";
      }
    }

    // Landmark light sources
    lightSources.push({ x: startX, y: startY, kind: "portal" });
    lightSources.push({ x: bossX, y: bossY, kind: "altar" });
    for (let i = 0; i < fountains.length; i++) {
      lightSources.push({ x: fountains[i].x, y: fountains[i].y, kind: fountains[i].kind || "fountain" });
    }

    return {
      stratum,
      stratumIndex: stratum.stratumIndex,
      cycle: stratum.cycle,
      isBossFloor: stratum.isBossFloor,
      isPrismTier: stratum.isPrismTier,
      rooms: rooms.map(r => ({ x: r.x, y: r.y, w: r.w, h: r.h, cx: r.cx, cy: r.cy, role: r.role, carpet: r.carpet || null })),
      wallDecor,
      floorDecals,
      lightSources
    };
  }

  function makePatrol(id, group, spot, roomBounds) {
    return {
      id,
      x: spot[0], y: spot[1],
      fromX: spot[0], fromY: spot[1],
      visX: spot[0], visY: spot[1],
      moveProgress: 1, moveDuration: 0.28,
      homeX: spot[0], homeY: spot[1],
      defeated: false,
      rawMonsters: group,
      group,
      leadSpecies: group[0].speciesId,
      hasShiny: group.some(g => g.shiny),
      patrolTimer: 0.9 + Math.random() * 1.2,
      roomBounds,
      aggro: false, alertTimer: 0, spawnGrace: 0
    };
  }

  function verifyTowerConnectivity(data) {
    const grid = data.grid;
    const size = data.mapSize;
    // Border must be 100% T_WALL
    for (let i = 0; i < size; i++) {
      if (grid[0][i] !== T_WALL || grid[size - 1][i] !== T_WALL) return false;
      if (grid[i][0] !== T_WALL || grid[i][size - 1] !== T_WALL) return false;
    }

    const chestSet = new Set();
    for (let i = 0; i < data.chests.length; i++) {
      const ch = data.chests[i];
      const key = `${ch.x},${ch.y}`;
      if (chestSet.has(key)) return false;
      chestSet.add(key);
      const t = grid[ch.y] && grid[ch.y][ch.x];
      if (t !== T_FLOOR && t !== T_PATH && t !== T_BRIDGE) return false;
    }

    const passable = (x, y) => {
      if (x < 0 || y < 0 || x >= size || y >= size) return false;
      const t = grid[y][x];
      if (t === T_WALL || t === T_HAZARD) return false;
      if (chestSet.has(`${x},${y}`)) return false;
      return true;
    };

    if (!passable(data.startX, data.startY) || !passable(data.bossX, data.bossY)) return false;

    const visited = new Set([`${data.startX},${data.startY}`]);
    const queue = [[data.startX, data.startY]];
    let qi = 0;
    while (qi < queue.length) {
      const cur = queue[qi++];
      for (let d = 0; d < DIRS4.length; d++) {
        const nx = cur[0] + DIRS4[d][0];
        const ny = cur[1] + DIRS4[d][1];
        const nk = `${nx},${ny}`;
        if (!visited.has(nk) && passable(nx, ny)) {
          visited.add(nk);
          queue.push([nx, ny]);
        }
      }
    }

    if (!visited.has(`${data.bossX},${data.bossY}`)) return false;

    const specialSet = new Set([`${data.startX},${data.startY}`, `${data.bossX},${data.bossY}`]);
    for (let i = 0; i < data.fountains.length; i++) {
      const f = data.fountains[i];
      const fk = `${f.x},${f.y}`;
      if (!visited.has(fk) || specialSet.has(fk)) return false;
      specialSet.add(fk);
    }

    for (let i = 0; i < data.chests.length; i++) {
      const ch = data.chests[i];
      let hasAdj = false;
      for (let d = 0; d < DIRS4.length; d++) {
        if (visited.has(`${ch.x + DIRS4[d][0]},${ch.y + DIRS4[d][1]}`)) {
          hasAdj = true;
          break;
        }
      }
      if (!hasAdj) return false;
    }

    const mobSet = new Set();
    for (let i = 0; i < data.monsters.length; i++) {
      const m = data.monsters[i];
      const mk = `${m.x},${m.y}`;
      if (!visited.has(mk) || specialSet.has(mk) || chestSet.has(mk) || mobSet.has(mk)) return false;
      mobSet.add(mk);
    }

    return true;
  }

  function populateTowerLayout(floor, stratum, grid, rooms, mouthSet, fixedRoles) {
    // Assign roles: start, boss, fountain, shrine, vault, hall
    const startRoom = rooms[0];
    startRoom.role = "start";

    let bossRoom = fixedRoles ? (rooms.find(r => r.role === "boss") || null) : null;
    if (!bossRoom) {
      let bestBossScore = -1;
      for (let i = 1; i < rooms.length; i++) {
        const r = rooms[i];
        const d = distCenter(startRoom, r);
        const bigBonus = (stratum.isBossFloor && r.w >= 7 && r.h >= 7) ? 1000 : 0;
        if (d + bigBonus > bestBossScore) {
          bestBossScore = d + bigBonus;
          bossRoom = r;
        }
      }
    }
    bossRoom.role = "boss";

    const sideRooms = shuffle(rooms.filter(r => r !== startRoom && r !== bossRoom));
    let fountainAssigned = false;
    let shrineAssigned = false;
    let vaultCount = 0;

    for (let i = 0; i < sideRooms.length; i++) {
      const r = sideRooms[i];
      if (!fountainAssigned && (stratum.isBossFloor || Math.random() < 0.65)) {
        r.role = "fountain";
        fountainAssigned = true;
      } else if (!shrineAssigned && floor >= 2 && sideRooms.length - i >= 2) {
        r.role = "shrine";
        shrineAssigned = true;
      } else if (vaultCount < 2) {
        r.role = "vault";
        vaultCount++;
      } else {
        r.role = "hall";
      }
    }
    if (vaultCount === 0 && sideRooms.length > 0) {
      const hallPick = sideRooms.find(r => r.role === "hall");
      if (hallPick) hallPick.role = "vault";
    }

    // Apply architectural shapes after corridor mouths are known
    for (let i = 0; i < rooms.length; i++) {
      const r = rooms[i];
      let shape = "rect";
      if (r.role === "boss") shape = (r.w >= 7 && r.h >= 7) ? "pillared" : "chamfered";
      else if (r.role === "hall" && r.w >= 6 && r.h >= 6) shape = Math.random() < 0.55 ? "chamfered" : "pillared";
      else if (r.role === "start" && r.w >= 6 && r.h >= 6) shape = "chamfered";
      applyRoomShape(grid, r, shape, mouthSet);
    }

    const startX = startRoom.cx, startY = startRoom.cy;
    const bossX = bossRoom.cx, bossY = bossRoom.cy;
    grid[startY][startX] = T_CAMP;
    grid[bossY][bossX] = T_ALTAR;

    const floorEnemies = safeTowerEnemies(floor);
    floorEnemies.forEach(e => safeDiscover(e.speciesId));
    const bossEntity = {
      id: `tower_guardian_${floor}`,
      x: bossX, y: bossY,
      defeated: false,
      rawMonsters: floorEnemies,
      group: floorEnemies,
      leadSpecies: floorEnemies[0].speciesId,
      isBossFloor: stratum.isBossFloor
    };

    const baseReward = safeTowerReward(floor);
    const fountains = [];
    const chests = [];
    const monsters = [];
    let chestIdx = 0;

    for (let i = 0; i < sideRooms.length; i++) {
      const r = sideRooms[i];
      if (r.role === "fountain") {
        grid[r.cy][r.cx] = T_FOUNTAIN;
        fountains.push({ id: `fountain_${floor}_0`, x: r.cx, y: r.cy, used: false, kind: "fountain" });
      } else if (r.role === "shrine") {
        grid[r.cy][r.cx] = T_FOUNTAIN;
        const isMana = (floor + i) % 2 === 0;
        const fObj = { id: `shrine_${floor}_${i}`, x: r.cx, y: r.cy, used: false, kind: isMana ? "mana" : "blessing" };
        if (!isMana) fObj.reward = buildChestReward(baseReward, false);
        fountains.push(fObj);
      } else if (r.role === "vault") {
        const isRoyal = stratum.isBossFloor && chestIdx === 0;
        const reward = buildChestReward(baseReward, isRoyal);
        const spot = [r.cx, r.cy];
        if (grid[spot[1]][spot[0]] === T_WALL || mouthSet.has(`${spot[0]},${spot[1]}`)) {
          const alt = [[r.cx, r.cy - 1], [r.cx, r.cy + 1], [r.cx - 1, r.cy], [r.cx + 1, r.cy]]
            .find(([px, py]) => px > r.x && px < r.x + r.w - 1 && py > r.y && py < r.y + r.h - 1 && grid[py][px] !== T_WALL);
          if (alt) { spot[0] = alt[0]; spot[1] = alt[1]; }
        }
        chests.push({
          id: `astral_chest_${floor}_${chestIdx}`,
          x: spot[0], y: spot[1],
          opened: false,
          isRoyal: Boolean(isRoyal),
          reward
        });
        chestIdx++;

        if (Math.random() < 0.65) {
          const fullGroup = safeTowerEnemies(Math.max(1, floor - 1));
          const patrolGroup = fullGroup.slice(0, Math.min(2, fullGroup.length));
          patrolGroup.forEach(e => {
            e.level = Math.max(8, (e.level || 10) - 2);
            e.evoStage = Math.min(1, safePatrolEvo(e.level));
            safeDiscover(e.speciesId);
          });
          const pSpot = [[spot[0], spot[1] + 1], [spot[0], spot[1] - 1], [spot[0] + 1, spot[1]], [spot[0] - 1, spot[1]]]
            .find(([px, py]) => px > r.x && px < r.x + r.w - 1 && py > r.y && py < r.y + r.h - 1 && grid[py][px] !== T_WALL && grid[py][px] !== T_HAZARD && !(px === spot[0] && py === spot[1]));
          if (pSpot) {
            monsters.push(makePatrol(`tower_patrol_${floor}_${i}`, patrolGroup, pSpot, r));
          }
        }
      } else if (r.role === "hall" && floor >= 4 && Math.random() < 0.45) {
        const fullGroup = safeTowerEnemies(Math.max(1, floor - 1));
        const patrolGroup = fullGroup.slice(0, Math.min(Math.random() < 0.5 ? 1 : 2, fullGroup.length));
        patrolGroup.forEach(e => {
          e.level = Math.max(8, (e.level || 10) - 2);
          e.evoStage = Math.min(1, safePatrolEvo(e.level));
          safeDiscover(e.speciesId);
        });
        const hSpot = [[r.cx, r.cy], [r.cx + 1, r.cy], [r.cx - 1, r.cy], [r.cx, r.cy + 1]]
          .find(([px, py]) => grid[py][px] !== T_WALL && grid[py][px] !== T_HAZARD);
        if (hSpot) {
          monsters.push(makePatrol(`tower_hall_${floor}_${i}`, patrolGroup, hSpot, r));
        }
      }
    }

    // Ensure at least 1 chest even on compact layouts
    if (chests.length === 0 && startRoom.w >= 5 && startRoom.h >= 5) {
      const cx = startRoom.x + 1, cy = startRoom.y + 1;
      if (grid[cy][cx] !== T_WALL && !(cx === startX && cy === startY)) {
        chests.push({
          id: `astral_chest_${floor}_fallback`,
          x: cx, y: cy, opened: false, isRoyal: Boolean(stratum.isBossFloor),
          reward: buildChestReward(baseReward, Boolean(stratum.isBossFloor))
        });
      }
    }

    const towerMeta = decorateTowerMeta(grid, rooms, stratum, bossX, bossY, startX, startY, fountains);

    return {
      mapSize: MAP_SIZE,
      grid,
      startX, startY,
      bossX, bossY,
      chests,
      monsters,
      bossEntity,
      fountains,
      themeHint: stratum.id,
      stratumTitle: stratum.title,
      zoneName: `Tour d'Éveil — Étage ${floor} · ${stratum.title}`,
      isBossFloor: stratum.isBossFloor,
      towerMeta
    };
  }

  function tryGenerateRandom(floor, stratum) {
    const grid = makeGrid(MAP_SIZE);
    const targetRooms = randInt(5, 7);
    const rooms = [];

    if (stratum.isBossFloor) {
      const bx = randInt(3, MAP_SIZE - 10);
      const by = randInt(2, 6);
      rooms.push({ x: bx, y: by, w: 7, h: 7, cx: bx + 3, cy: by + 3, role: "boss" });
    }

    let attempts = 0;
    while (rooms.length < targetRooms && attempts < 280) {
      attempts++;
      const rw = randInt(5, 6);
      const rh = randInt(5, 6);
      const rx = randInt(2, MAP_SIZE - rw - 3);
      const ry = randInt(2, MAP_SIZE - rh - 3);
      const overlaps = rooms.some(r =>
        rx - 2 < r.x + r.w && rx + rw + 2 > r.x &&
        ry - 2 < r.y + r.h && ry + rh + 2 > r.y
      );
      if (!overlaps) {
        rooms.push({ x: rx, y: ry, w: rw, h: rh, cx: Math.floor(rx + rw / 2), cy: Math.floor(ry + rh / 2), role: "hall" });
      }
    }
    if (rooms.length < 5) return null;

    // Put southern-most room first so player usually climbs northward
    rooms.sort((a, b) => b.cy - a.cy);

    for (let i = 0; i < rooms.length; i++) {
      const r = rooms[i];
      for (let y = r.y; y < r.y + r.h; y++) {
        for (let x = r.x; x < r.x + r.w; x++) {
          const isEdge = x === r.x || x === r.x + r.w - 1 || y === r.y || y === r.y + r.h - 1;
          grid[y][x] = isEdge ? T_PATH : T_FLOOR;
        }
      }
    }

    // MST (Prim) with wide 2-tile corridors
    const connected = [rooms[0]];
    const remaining = rooms.slice(1);
    const linked = new Set();
    while (remaining.length > 0) {
      let bestDist = Infinity, bestFrom = null, bestToIdx = -1;
      for (let c = 0; c < connected.length; c++) {
        for (let i = 0; i < remaining.length; i++) {
          const d = distCenter(connected[c], remaining[i]);
          if (d < bestDist) { bestDist = d; bestFrom = connected[c]; bestToIdx = i; }
        }
      }
      const target = remaining.splice(bestToIdx, 1)[0];
      connected.push(target);
      const ia = rooms.indexOf(bestFrom), ib = rooms.indexOf(target);
      linked.add(ia < ib ? `${ia}-${ib}` : `${ib}-${ia}`);
      carveWideCorridor(grid, bestFrom.cx, bestFrom.cy, target.cx, target.cy, Math.random() < 0.5);
    }

    // 1 to 2 tactical loop corridors between close unconnected rooms
    const loopCandidates = [];
    for (let i = 0; i < rooms.length; i++) {
      for (let j = i + 1; j < rooms.length; j++) {
        const key = `${i}-${j}`;
        if (linked.has(key)) continue;
        loopCandidates.push({ a: rooms[i], b: rooms[j], d: distCenter(rooms[i], rooms[j]) });
      }
    }
    loopCandidates.sort((a, b) => a.d - b.d);
    const maxLoops = Math.min(2, loopCandidates.length);
    for (let i = 0; i < maxLoops; i++) {
      carveWideCorridor(grid, loopCandidates[i].a.cx, loopCandidates[i].a.cy, loopCandidates[i].b.cx, loopCandidates[i].b.cy, i % 2 === 0);
    }

    placeDecorativeBridges(grid, rooms, randInt(1, 2));
    const mouthSet = markCorridorMouths(grid, rooms);
    return populateTowerLayout(floor, stratum, grid, rooms, mouthSet);
  }

  function generateCathedralFallback(floor, stratum) {
    const grid = makeGrid(MAP_SIZE);
    const rooms = [
      { x: 12, y: 22, w: 6, h: 6, cx: 15, cy: 25, role: "start" },    // South Start
      { x: 11, y: 2,  w: 8, h: 7, cx: 15, cy: 5,  role: "boss" },     // North Grand Boss Sanctum
      { x: 3,  y: 12, w: 6, h: 6, cx: 6,  cy: 15, role: "fountain" }, // West Fountain
      { x: 21, y: 12, w: 6, h: 6, cx: 24, cy: 15, role: "vault" },    // East Vault
      { x: 3,  y: 3,  w: 5, h: 5, cx: 5,  cy: 5,  role: "shrine" },   // NW Shrine
      { x: 22, y: 3,  w: 5, h: 5, cx: 24, cy: 5,  role: "hall" }      // NE Hall
    ];
    for (let i = 0; i < rooms.length; i++) {
      const r = rooms[i];
      for (let y = r.y; y < r.y + r.h; y++) {
        for (let x = r.x; x < r.x + r.w; x++) {
          const isEdge = x === r.x || x === r.x + r.w - 1 || y === r.y || y === r.y + r.h - 1;
          grid[y][x] = isEdge ? T_PATH : T_FLOOR;
        }
      }
    }
    // Central grand nave + outer cloister loops
    carveWideCorridor(grid, 14, 22, 14, 9, false);
    carveWideCorridor(grid, 9, 15, 21, 15, true);
    carveWideCorridor(grid, 6, 12, 6, 8, false);
    carveWideCorridor(grid, 24, 12, 24, 8, false);
    carveWideCorridor(grid, 8, 5, 11, 5, true);
    carveWideCorridor(grid, 19, 5, 22, 5, true);
    carveWideCorridor(grid, 12, 25, 6, 18, true);
    carveWideCorridor(grid, 18, 25, 24, 18, true);

    const mouthSet = markCorridorMouths(grid, rooms);
    return populateTowerLayout(floor, stratum, grid, rooms, mouthSet, true);
  }

  function generateTowerFloorDungeon(floor) {
    const f = Math.max(1, Math.floor(Number(floor) || 1));
    const stratum = getTowerStratum(f);
    for (let attempt = 0; attempt < 8; attempt++) {
      const candidate = tryGenerateRandom(f, stratum);
      if (candidate && verifyTowerConnectivity(candidate)) {
        return candidate;
      }
    }
    return generateCathedralFallback(f, stratum);
  }

  Object.assign(WE, {
    TOWER_STRATA,
    getTowerStratum,
    generateTowerFloorDungeon
  });
})();
