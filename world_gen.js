/* ============================================================================
   WORLD GENERATOR — MULTI-SECTORS, PATROLS, MINIBOSSES, POIS & TOWER DUNGEON
   ============================================================================ */
(() => {
  const {
    WORLD_MAP_SIZE, TOWER_MAP_SIZE,
    T_FLOOR, T_PATH, T_WALL, T_GRASS, T_HAZARD, T_BRIDGE, T_CAMP, T_ALTAR, T_FOUNTAIN, T_PASSAGE,
    makeRng, isWalkable, findPath,
    generateVolcanoMap, generateGlacierArchipelagoMap, generateMysticForestMap,
    generateAncientRuinsMap, generateAstralSanctuaryMap, generateEternalAbyssMap, generateMeadowPrairieMap
  } = window._WE;

  const MULTI_SECTOR_CONFIG = {
    prairie: {
      count: 4,
      roles: [
        { name: "Clairière d'Entrée", role: "entrée", kind: "ponton" },
        { name: "Rives Murmurantes", role: "traverse", kind: "passage" },
        { name: "Hautes Herbes Ventées", role: "traverse", kind: "escalier" },
        { name: "Sanctuaire du Pré", role: "boss", kind: "passage" }
      ]
    },
    foret: {
      count: 4,
      roles: [
        { name: "Lisière Moussue", role: "entrée", kind: "ponton" },
        { name: "Sous-Bois Brumeux", role: "traverse", kind: "galerie" },
        { name: "Futaie des Racines", role: "traverse", kind: "escalier" },
        { name: "Cœur Sylvestre", role: "boss", kind: "passage" }
      ]
    },
    marais: {
      count: 4,
      roles: [
        { name: "Lisière des Brumes", role: "entrée", kind: "ponton" },
        { name: "Tourbière aux Roseaux", role: "traverse", kind: "passage" },
        { name: "Marécage des Cyprès", role: "traverse", kind: "galerie" },
        { name: "Sanctuaire des Marais", role: "boss", kind: "passage" }
      ]
    },
    desert: {
      count: 5,
      roles: [
        { name: "Porte des Dunes", role: "entrée", kind: "passage" },
        { name: "Oasis des Palmiers", role: "traverse", kind: "ponton" },
        { name: "Grand Erg des Colonnes", role: "traverse", kind: "passage" },
        { name: "Vallée des Rois Ensevelis", role: "traverse", kind: "escalier" },
        { name: "Temple Solaire", role: "boss", kind: "passage" }
      ]
    },
    volcan: {
      count: 4,
      roles: [
        { name: "Pied de Cendre", role: "entrée", kind: "ponton" },
        { name: "Corniches de Basalte", role: "traverse", kind: "escalier" },
        { name: "Galeries de Magma", role: "traverse", kind: "galerie" },
        { name: "Caldeira du Boss", role: "boss", kind: "passage" }
      ]
    },
    glacier: {
      count: 5,
      roles: [
        { name: "Banquise d'Accueil", role: "entrée", kind: "ponton" },
        { name: "Dérive des Icebergs", role: "traverse", kind: "passage" },
        { name: "Crevasses Givrées", role: "traverse", kind: "escalier" },
        { name: "Tunnels de Cristaux", role: "traverse", kind: "galerie" },
        { name: "Pic du Gardien Polaire", role: "boss", kind: "passage" }
      ]
    },
    ruines: {
      count: 5,
      roles: [
        { name: "Portique des Cendres", role: "entrée", kind: "escalier" },
        { name: "Cours Effondrées", role: "traverse", kind: "passage" },
        { name: "Cryptes Englouties", role: "traverse", kind: "galerie" },
        { name: "Passerelles Brisées", role: "traverse", kind: "ponton" },
        { name: "Salle du Souverain Déchu", role: "boss", kind: "passage" }
      ]
    },
    sanctuaire: {
      count: 5,
      roles: [
        { name: "Parvis de l'Aube", role: "entrée", kind: "ponton" },
        { name: "Allée des Colonnes", role: "traverse", kind: "passage" },
        { name: "Degrés Célestes", role: "traverse", kind: "escalier" },
        { name: "Voûtes Astrales", role: "traverse", kind: "galerie" },
        { name: "Cœur d'Éther", role: "boss", kind: "passage" }
      ]
    },
    abime: {
      count: 6,
      roles: [
        { name: "Seuil du Gouffre", role: "entrée", kind: "ponton" },
        { name: "Galerie de Basalte", role: "traverse", kind: "galerie" },
        { name: "Sous-Sol des Ombres", role: "traverse", kind: "passage" },
        { name: "Escalier des Failles", role: "traverse", kind: "escalier" },
        { name: "Ponton du Néant", role: "traverse", kind: "ponton" },
        { name: "Cœur de l'Abîme Éternel", role: "boss", kind: "passage" }
      ]
    }
  };

  function getConnectedBiomeDef(zoneId) {
    const reg = window._WE && window._WE.CONNECTED_BIOMES;
    return (zoneId && reg && reg[zoneId]) ? reg[zoneId] : null;
  }

  function getRegionSectorCount(zoneId) {
    const connected = getConnectedBiomeDef(zoneId);
    if (connected && Array.isArray(connected.areas) && connected.areas.length > 0) {
      return connected.areas.length;
    }
    const cfg = zoneId && MULTI_SECTOR_CONFIG[zoneId];
    return cfg && cfg.count > 1 ? cfg.count : 1;
  }

  function getSectorMeta(zoneId, sectorIndex = 0) {
    const connected = getConnectedBiomeDef(zoneId);
    if (connected && Array.isArray(connected.areas) && connected.areas.length > 0) {
      const count = connected.areas.length;
      const idx = Math.max(0, Math.min(count - 1, sectorIndex | 0));
      const info = connected.areas[idx] || connected.areas[0];
      return {
        sectorIndex: idx,
        sectorCount: count,
        id: info.id,
        name: info.name,
        role: info.role || (info.isAnnex ? "annex" : "overworld"),
        kind: info.kind || "passage",
        icon: info.icon || (info.isAnnex ? "🕳️" : "🌿"),
        hasBoss: Boolean(info.hasBoss),
        isConnectedBiome: true,
        isAnnex: Boolean(info.isAnnex),
        sub: info.sub || null,
        hint: info.hint || null
      };
    }
    const count = getRegionSectorCount(zoneId);
    const idx = Math.max(0, Math.min(count - 1, sectorIndex | 0));
    if (count <= 1) {
      return { sectorIndex: 0, sectorCount: 1, name: "Secteur Unique", role: "boss", kind: "passage", hasBoss: true };
    }
    const roles = MULTI_SECTOR_CONFIG[zoneId].roles;
    const info = roles[idx] || roles[roles.length - 1];
    return {
      sectorIndex: idx,
      sectorCount: count,
      name: info.name,
      role: info.role,
      kind: info.kind,
      hasBoss: idx === count - 1
    };
  }

  function createRunSeed() {
    if (typeof crypto !== "undefined" && crypto.getRandomValues) {
      const buf = new Uint32Array(2);
      crypto.getRandomValues(buf);
      return `run_${buf[0].toString(36)}_${buf[1].toString(36)}_${Date.now().toString(36)}`;
    }
    return `run_${Math.random().toString(36).slice(2, 10)}_${Date.now().toString(36)}`;
  }

  function buildSectorSeed(zoneId, sectorIndex = 0, runSeed = null) {
    const baseRun = runSeed || (window._WE.session && window._WE.session.runSeed) || "default_run";
    return `synthese_v73_${baseRun}_${zoneId || "prairie"}_s${sectorIndex | 0}`;
  }

  function carveWalkableLane(grid, x0, y0, x1, y1, rng, width = 2) {
    const MAP_SIZE = grid.length;
    let cx = Math.max(3, Math.min(MAP_SIZE - 4, x0));
    let cy = Math.max(3, Math.min(MAP_SIZE - 4, y0));
    const tx1 = Math.max(3, Math.min(MAP_SIZE - 4, x1));
    const ty1 = Math.max(3, Math.min(MAP_SIZE - 4, y1));
    const half = Math.floor(width / 2);
    let steps = 0;
    const maxSteps = MAP_SIZE * 6;

    const stampCell = (px, py) => {
      for (let dy = -half; dy <= half; dy++) {
        for (let dx = -half; dx <= half; dx++) {
          const tx = px + dx;
          const ty = py + dy;
          if (tx >= 2 && ty >= 2 && tx <= MAP_SIZE - 3 && ty <= MAP_SIZE - 3) {
            const cur = grid[ty][tx];
            if (cur === T_CAMP || cur === T_ALTAR || cur === T_PASSAGE) continue;
            if (cur === T_HAZARD) {
              grid[ty][tx] = T_BRIDGE;
            } else {
              grid[ty][tx] = T_PATH;
            }
          }
        }
      }
    };

    stampCell(cx, cy);
    while ((cx !== tx1 || cy !== ty1) && steps < maxSteps) {
      steps++;
      const dx = tx1 - cx;
      const dy = ty1 - cy;
      if (dx !== 0 && (dy === 0 || (Math.abs(dx) >= Math.abs(dy) && rng() < 0.65) || rng() < 0.35)) {
        cx += dx > 0 ? 1 : -1;
      } else if (dy !== 0) {
        cy += dy > 0 ? 1 : -1;
      }
      stampCell(cx, cy);
    }
    stampCell(tx1, ty1);
  }

  function ensureWalkableSpot(grid, startX, startY, avoidList, rng, preferredX = null, preferredY = null) {
    const MAP_SIZE = grid.length;
    const isClear = (tx, ty) => {
      if (tx < 3 || ty < 3 || tx > MAP_SIZE - 4 || ty > MAP_SIZE - 4) return false;
      const cur = grid[ty][tx];
      if (cur === T_CAMP || cur === T_ALTAR || cur === T_PASSAGE) return false;
      for (const pt of avoidList) {
        if (!pt || pt.x === undefined || pt.y === undefined) continue;
        if (Math.hypot(tx - pt.x, ty - pt.y) < 4.5) return false;
      }
      return true;
    };

    if (preferredX !== null && preferredY !== null) {
      carveWalkableLane(grid, startX, startY, preferredX, preferredY, rng, 2);
      const px = Math.max(3, Math.min(MAP_SIZE - 4, preferredX));
      const py = Math.max(3, Math.min(MAP_SIZE - 4, preferredY));
      if (isClear(px, py)) {
        return { x: px, y: py };
      }
    }

    for (let i = 0; i < 160; i++) {
      const tx = 4 + Math.floor(rng() * (MAP_SIZE - 8));
      const ty = 5 + Math.floor(rng() * (MAP_SIZE - 10));
      if (isClear(tx, ty)) {
        carveWalkableLane(grid, startX, startY, tx, ty, rng, 2);
        return { x: tx, y: ty };
      }
    }

    const fx = Math.max(3, Math.min(MAP_SIZE - 4, startX + 3));
    const fy = Math.max(3, Math.min(MAP_SIZE - 4, startY - 3));
    carveWalkableLane(grid, startX, startY, fx, fy, rng, 2);
    return { x: fx, y: fy };
  }

  function applySectorLayoutAndPassages(zone, MAP_SIZE, rng, sectorIndex, sectorCount, built) {
    const { grid, startX, startY, bossX: rawBossX, bossY: rawBossY } = built;
    const isMulti = sectorCount > 1;
    const isFirst = sectorIndex === 0;
    const isLast = sectorIndex === sectorCount - 1;
    const meta = getSectorMeta(zone && zone.id, sectorIndex);

    if (isMulti && !isFirst) {
      const zId = zone && zone.id;
      const isAbyssBiome = zId === "abime";
      const isFiveSectorBiome = zId === "glacier" || zId === "ruines" || zId === "sanctuaire";
      const shiftX = ((sectorIndex % 2 === 0 ? 1 : -1) * (1 + Math.floor(rng() * (isAbyssBiome || isFiveSectorBiome ? 3 : 2))));
      const wallClearRate = isAbyssBiome ? (0.16 + sectorIndex * 0.03) : (isFiveSectorBiome ? (0.18 + sectorIndex * 0.03) : 0.22);
      const wallAddRate = isAbyssBiome ? (0.04 + (sectorIndex % 3) * 0.025) : (isFiveSectorBiome ? (0.05 + (sectorIndex % 3) * 0.025) : 0.06);

      for (let y = 5; y < MAP_SIZE - 5; y++) {
        for (let x = 5; x < MAP_SIZE - 5; x++) {
          if (grid[y][x] === T_WALL && rng() < wallClearRate) {
            grid[y][x] = T_FLOOR;
          } else if (grid[y][x] === T_FLOOR && rng() < wallAddRate) {
            grid[y][x] = T_WALL;
          } else if ((isFiveSectorBiome || isAbyssBiome) && sectorIndex === 2 && grid[y][x] === T_GRASS && rng() < 0.08) {
            grid[y][x] = T_WALL;
          }
        }
      }

      if (isAbyssBiome) {
        // Renouvelle distinctement l'architecture de chaque étape de l'Abîme Éternel (1/6 à 6/6)
        const stageMode = sectorIndex % 5; // 1: galerie de basalte, 2: sous-sol des ombres, 3: escalier des failles, 4: ponton du néant, 5: cœur boss
        const islandCount = 3 + (sectorIndex % 3);
        for (let iIdx = 0; iIdx < islandCount; iIdx++) {
          const cx = 8 + Math.floor(rng() * (MAP_SIZE - 16));
          const cy = 8 + Math.floor(rng() * (MAP_SIZE - 16));
          const rx = 2 + (iIdx % 2);
          const ry = 2 + ((iIdx + sectorIndex) % 2);
          for (let dy = -ry; dy <= ry; dy++) {
            for (let dx = -rx; dx <= rx; dx++) {
              const gx = cx + dx;
              const gy = cy + dy;
              if (gx > 2 && gy > 2 && gx < MAP_SIZE - 3 && gy < MAP_SIZE - 3) {
                const cur = grid[gy][gx];
                if (cur === T_CAMP || cur === T_ALTAR || cur === T_PASSAGE) continue;
                const normDist = Math.hypot(dx / rx, dy / ry);
                if (normDist <= 1.0) {
                  if (stageMode === 1 && cur === T_HAZARD) {
                    grid[gy][gx] = normDist > 0.78 ? T_WALL : T_FLOOR;
                  } else if (stageMode === 2 && cur === T_WALL && rng() < 0.55) {
                    grid[gy][gx] = T_FLOOR;
                  } else if (stageMode === 3 && cur === T_HAZARD && (Math.abs(dx) === 0 || Math.abs(dy) === 0)) {
                    grid[gy][gx] = T_BRIDGE;
                  } else if (stageMode === 4 && cur === T_HAZARD && rng() < 0.45) {
                    grid[gy][gx] = T_BRIDGE;
                  } else if (cur === T_HAZARD && rng() < 0.35) {
                    grid[gy][gx] = T_FLOOR;
                  }
                }
              }
            }
          }
        }

        // Tracé de couloirs / passerelles / galeries adapté au rôle de l'étape
        const wpAx = Math.max(7, Math.min(MAP_SIZE - 8, 10 + ((sectorIndex * 7 + Math.floor(rng() * 6)) % (MAP_SIZE - 20))));
        const wpAy = Math.max(9, Math.min(MAP_SIZE - 10, MAP_SIZE - 13 - sectorIndex * 3));
        const wpBx = Math.max(7, Math.min(MAP_SIZE - 8, MAP_SIZE - 11 - ((sectorIndex * 5 + Math.floor(rng() * 6)) % (MAP_SIZE - 20))));
        const wpBy = Math.max(8, Math.min(MAP_SIZE - 11, 10 + (sectorIndex % 4) * 5));

        carveWalkableLane(grid, startX, startY, wpAx, wpAy, rng, 2);
        carveWalkableLane(grid, wpAx, wpAy, wpBx, wpBy, rng, 2);
        if (stageMode === 1 || stageMode === 2) {
          // Galerie / sous-sol : parois d'encadrement ponctuelles sans obstruer la voie
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              const gx = wpAx + dx;
              const gy = wpAy + dy;
              if (gx > 2 && gy > 2 && gx < MAP_SIZE - 3 && gy < MAP_SIZE - 3) {
                const cur = grid[gy][gx];
                if (cur === T_CAMP || cur === T_ALTAR || cur === T_PASSAGE) continue;
                if (Math.abs(dx) === 1 && Math.abs(dy) === 1 && cur === T_HAZARD && rng() < 0.5) {
                  grid[gy][gx] = T_WALL;
                }
              }
            }
          }
        }
      } else if (isFiveSectorBiome) {
        const pocketCount = 2 + (sectorIndex % 3);
        for (let pIdx = 0; pIdx < pocketCount; pIdx++) {
          const px = 8 + Math.floor(rng() * (MAP_SIZE - 16));
          const py = 8 + Math.floor(rng() * (MAP_SIZE - 16));
          const radius = 1 + (pIdx % 2);
          for (let dy = -radius; dy <= radius; dy++) {
            for (let dx = -radius; dx <= radius; dx++) {
              const gx = px + dx;
              const gy = py + dy;
              if (gx > 2 && gy > 2 && gx < MAP_SIZE - 3 && gy < MAP_SIZE - 3) {
                const cur = grid[gy][gx];
                if (cur === T_CAMP || cur === T_ALTAR || cur === T_PASSAGE) continue;
                if (sectorIndex === 1 && cur === T_HAZARD) {
                  grid[gy][gx] = T_BRIDGE;
                } else if (sectorIndex === 3 && cur === T_FLOOR && Math.abs(dx) === radius && Math.abs(dy) === radius && rng() < 0.45) {
                  grid[gy][gx] = T_WALL;
                } else if (cur === T_WALL) {
                  grid[gy][gx] = T_FLOOR;
                }
              }
            }
          }
        }
      }

      const laneMidX = Math.max(8, Math.min(MAP_SIZE - 9, Math.floor(MAP_SIZE / 2) + shiftX * 3));
      const laneMidY = Math.max(10, Math.min(MAP_SIZE - 11, 12 + sectorIndex * 4));
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const gx = laneMidX + dx;
          const gy = laneMidY + dy;
          if (gx > 2 && gy > 2 && gx < MAP_SIZE - 3 && gy < MAP_SIZE - 3) {
            if (grid[gy][gx] === T_WALL || grid[gy][gx] === T_HAZARD) {
              grid[gy][gx] = grid[gy][gx] === T_HAZARD ? T_BRIDGE : T_FLOOR;
            }
          }
        }
      }
      carveWalkableLane(grid, startX, startY, laneMidX, laneMidY, rng, 2);
    }

    if (isMulti && !isLast) {
      if (rawBossX >= 0 && rawBossY >= 0 && grid[rawBossY] && grid[rawBossY][rawBossX] === T_ALTAR) {
        grid[rawBossY][rawBossX] = T_FLOOR;
      }
    }

    const passages = [];
    const avoided = [{ x: startX, y: startY }];

    const anchorPassageSpot = (spot) => {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const ax = spot.x + dx;
          const ay = spot.y + dy;
          if (ax > 2 && ay > 2 && ax < MAP_SIZE - 3 && ay < MAP_SIZE - 3) {
            const cur = grid[ay][ax];
            if (cur === T_CAMP || cur === T_ALTAR || cur === T_PASSAGE) continue;
            if (cur === T_HAZARD) grid[ay][ax] = T_BRIDGE;
          }
        }
      }
      carveWalkableLane(grid, startX, startY, spot.x, spot.y, rng, 2);
      grid[spot.y][spot.x] = T_PASSAGE;
    };

    if (isMulti && sectorIndex > 0) {
      const prevSpot = ensureWalkableSpot(
        grid,
        startX,
        startY,
        avoided,
        rng,
        Math.max(5, Math.min(MAP_SIZE - 6, startX + (sectorIndex % 2 === 0 ? -4 : 4))),
        Math.min(MAP_SIZE - 6, startY + 2)
      );
      anchorPassageSpot(prevSpot);
      passages.push({
        id: `passage_prev_${sectorIndex - 1}`,
        x: prevSpot.x,
        y: prevSpot.y,
        targetSectorIndex: sectorIndex - 1,
        direction: "prev",
        kind: meta.kind,
        label: `⬅️ Secteur ${sectorIndex}/${sectorCount}`
      });
      avoided.push(prevSpot);
    }

    if (isMulti && !isLast) {
      const prefNextX = Math.max(7, Math.min(MAP_SIZE - 8, (rawBossX || 22) + ((sectorIndex % 2 === 0 ? 1 : -1) * 3)));
      const prefNextY = Math.max(7, Math.min(MAP_SIZE - 10, (rawBossY || 8) + 1));
      const nextSpot = ensureWalkableSpot(grid, startX, startY, avoided, rng, prefNextX, prefNextY);
      anchorPassageSpot(nextSpot);
      passages.push({
        id: `passage_next_${sectorIndex + 1}`,
        x: nextSpot.x,
        y: nextSpot.y,
        targetSectorIndex: sectorIndex + 1,
        direction: "next",
        kind: meta.kind,
        label: `➡️ Secteur ${sectorIndex + 2}/${sectorCount}`
      });
      avoided.push(nextSpot);
    }

    let bossX = isLast ? rawBossX : -1;
    let bossY = isLast ? rawBossY : -1;
    if (isLast) {
      if (bossX < 2 || bossY < 2 || bossX > MAP_SIZE - 3 || bossY > MAP_SIZE - 3) {
        bossX = Math.floor(MAP_SIZE / 2);
        bossY = 8;
      }
      carveWalkableLane(grid, startX, startY, bossX, bossY, rng, 2);
      grid[bossY][bossX] = T_ALTAR;
      avoided.push({ x: bossX, y: bossY });
    }

    for (const psg of passages) {
      if (findPath(grid, startX, startY, psg.x, psg.y).length === 0) {
        carveWalkableLane(grid, startX, startY, psg.x, psg.y, rng, 2);
        grid[psg.y][psg.x] = T_PASSAGE;
      }
    }
    if (isLast && findPath(grid, startX, startY, bossX, bossY).length === 0) {
      carveWalkableLane(grid, startX, startY, bossX, bossY, rng, 2);
      grid[bossY][bossX] = T_ALTAR;
    }

    return { grid, startX, startY, bossX, bossY, passages, hasBoss: isLast, sectorMeta: meta };
  }


  const USEFUL_COMBAT_TRAITS = new Set([
    "double", "lifesteal", "regen", "dragon_skin", "fast_tension", "metal_body", "royal_aura"
  ]);
  const USEFUL_NATIVE_TREES = new Set([
    "soigneur", "flamme", "glace_foudre", "tenebres", "guerrier"
  ]);

  let cachedParentUsageMap = null;
  function getParentRecipeUsageMap() {
    if (cachedParentUsageMap) return cachedParentUsageMap;
    const map = Object.create(null);
    if (typeof SYNTHESIS_RECIPES !== "undefined" && Array.isArray(SYNTHESIS_RECIPES)) {
      for (let i = 0; i < SYNTHESIS_RECIPES.length; i++) {
        const r = SYNTHESIS_RECIPES[i];
        if (!r) continue;
        if (r.p1) map[r.p1] = (map[r.p1] || 0) + 1;
        if (r.p2) map[r.p2] = (map[r.p2] || 0) + 1;
      }
    }
    cachedParentUsageMap = map;
    return map;
  }

  function computeSpeciesRarityScore(speciesId) {
    const parentMap = getParentRecipeUsageMap();
    const parentCount = parentMap[speciesId] || 0;
    const sp = (typeof MONSTER_DB !== "undefined" && MONSTER_DB[speciesId]) ? MONSTER_DB[speciesId] : null;
    if (!sp) return 10 + parentCount * 8;

    let combatScore = 0;
    if (sp.trait && USEFUL_COMBAT_TRAITS.has(sp.trait.id)) {
      combatScore += 18;
    }
    if (sp.nativeTree && USEFUL_NATIVE_TREES.has(sp.nativeTree)) {
      combatScore += 12;
    }

    const b = sp.base || {};
    const baseSum = (b.hp || 0) + (b.mp || 0) + (b.atk || 0) + (b.def || 0) + (b.agi || 0);

    // Combine parent occurrences, combat utility, and base stats sum
    return parentCount * 14 + combatScore + baseSum * 0.25;
  }

  function buildSectorWeightedPool(pool, progress) {
    if (!Array.isArray(pool) || pool.length === 0) return [];
    if (pool.length === 1) return [{ speciesId: pool[0], weight: 1 }];

    const scored = pool.map(spId => ({
      speciesId: spId,
      score: computeSpeciesRarityScore(spId)
    }));

    let minScore = Infinity;
    let maxScore = -Infinity;
    for (let i = 0; i < scored.length; i++) {
      if (scored[i].score < minScore) minScore = scored[i].score;
      if (scored[i].score > maxScore) maxScore = scored[i].score;
    }
    const span = Math.max(1e-6, maxScore - minScore);
    const p = Math.max(0, Math.min(1, progress));

    return scored.map(item => {
      // norm in [0..1]: 0 = most common / basic, 1 = rarest / highest value
      const norm = (maxScore === minScore) ? 0.5 : (item.score - minScore) / span;
      // Early sector (p=0): favors common species (weight ~ 2.2 vs 0.45)
      // Mid sector (p=0.5): balanced transition
      // Final sector (p=1): favors rarer/stronger species (weight ~ 0.6 vs 2.3)
      const earlyWeight = 2.2 - 1.75 * norm;
      const lateWeight = 0.6 + 1.7 * norm;
      const weight = Math.max(0.15, earlyWeight * (1 - p) + lateWeight * p);
      return { speciesId: item.speciesId, weight };
    });
  }

  function pickWeightedSpeciesFromPool(weightedPool, rng) {
    if (!Array.isArray(weightedPool) || weightedPool.length === 0) return "aqua_slime";
    let totalWeight = 0;
    for (let i = 0; i < weightedPool.length; i++) {
      totalWeight += weightedPool[i].weight;
    }
    if (totalWeight <= 0) {
      return weightedPool[Math.floor(rng() * weightedPool.length)].speciesId;
    }
    let roll = rng() * totalWeight;
    for (let i = 0; i < weightedPool.length; i++) {
      roll -= weightedPool[i].weight;
      if (roll <= 0) return weightedPool[i].speciesId;
    }
    return weightedPool[weightedPool.length - 1].speciesId;
  }

  function getNextZoneEntryLevel(zone) {
    if (!zone || typeof ADVENTURE_ZONES === "undefined" || !Array.isArray(ADVENTURE_ZONES)) {
      return Infinity;
    }
    const idx = ADVENTURE_ZONES.findIndex(z => z && z.id === zone.id);
    if (idx >= 0 && idx + 1 < ADVENTURE_ZONES.length) {
      const nextZone = ADVENTURE_ZONES[idx + 1];
      if (nextZone && Array.isArray(nextZone.lvRange) && typeof nextZone.lvRange[0] === "number") {
        return nextZone.lvRange[0];
      }
    }
    return Infinity;
  }

  function getPatrolLevelBounds(zone, progress) {
    const baseMin = (zone && Array.isArray(zone.lvRange) && typeof zone.lvRange[0] === "number") ? zone.lvRange[0] : 3;
    const baseMax = (zone && Array.isArray(zone.lvRange) && typeof zone.lvRange[1] === "number") ? zone.lvRange[1] : baseMin;
    const p = Math.max(0, Math.min(1, progress));
    // Étape 4A : escalier de difficulté marqué par secteur franchi (+0 puis jusqu'à +5 niveaux sur le secteur final)
    const sectorBonus = p <= 0 ? 0 : Math.ceil(p * 5);

    const bossCap = (zone && typeof zone.bossLv === "number") ? Math.min(zone.bossLv - 2, baseMax + 1) : Infinity;
    const nextZoneCap = getNextZoneEntryLevel(zone);
    const strictCeiling = Math.max(1, Math.min(bossCap, nextZoneCap));

    const effMin = Math.min(strictCeiling, baseMin + sectorBonus);
    const effMax = Math.max(effMin, Math.min(strictCeiling, baseMax + sectorBonus));
    return { minLv: effMin, maxLv: effMax, strictCeiling, sectorBonus };
  }

  function computePatrolEvoStage(level, rng) {
    if (!level || level < 15) return 0;
    const progress = Math.min(1, Math.max(0, (level - 15) / 20));
    const chance = 0.12 + progress * 0.26; // Plafonné à 38% (35-40%), jamais d'Évo II
    const rand = typeof rng === "function" ? rng : Math.random;
    return rand() < chance ? 1 : 0;
  }

  function computeBossEvoStage(zone, bossLv) {
    const lv = bossLv || (zone && zone.bossLv) || 1;
    const zId = zone && zone.id ? zone.id : "";
    if (lv >= 32 || zId === "sanctuaire" || zId === "abime") return 2;
    if (lv >= 15) return 1;
    return 0;
  }

  function computeMinibossEvoStage(zone, lv) {
    const level = lv || 1;
    const zId = zone && zone.id ? zone.id : "";
    if (level >= 32 || zId === "sanctuaire" || zId === "abime") return 2;
    if (level >= 15) return 1;
    return 0;
  }

  function pickMinibossSpecies(zone, rng, sectorIndex = 0, sectorCount = 1) {
    const pool = (zone && Array.isArray(zone.pool) && zone.pool.length > 0)
      ? zone.pool
      : ["aqua_slime", "leaf_sprout", "blaze_kitten"];
    const zMin = (zone && Array.isArray(zone.lvRange) && typeof zone.lvRange[0] === "number") ? zone.lvRange[0] : 3;
    const zMax = (zone && Array.isArray(zone.lvRange) && typeof zone.lvRange[1] === "number") ? zone.lvRange[1] : zMin;
    const progress = sectorCount > 1 ? Math.max(0, Math.min(1, sectorIndex / (sectorCount - 1))) : 1;
    // Miniboss renforcés : nettement au-dessus des patrouilles (+3 S1, +4 S2+), plafonnés sous le Boss
    const targetLv = Math.round(zMin + (zMax - zMin) * (0.55 + 0.45 * progress)) + (sectorIndex === 0 ? 3 : 4);
    const bossCap = (zone && typeof zone.bossLv === "number") ? Math.max(zMin + 2, zone.bossLv - 1) : (zMax + 3);
    const lv = Math.max(zMin + 2, Math.min(bossCap, targetLv));
    const isMetalRare = zone && (zone.rare === "orb_bot" || zone.rare === "gel_slime");
    const mbRareRate = isMetalRare
      ? Math.min(0.08, Math.max(0.06, Number(zone.rareChance) || 0.07))
      : 0.25;
    const rarePick = (zone && zone.rare && rng() < mbRareRate) ? zone.rare : null;
    const upperStart = Math.floor(pool.length * 0.45);
    const elitePool = pool.slice(upperStart);
    const pickElite = () => elitePool[Math.floor(rng() * elitePool.length)] || pool[pool.length - 1];
    const leadId = rarePick || pickElite();
    const secId = pickElite();
    const rand = typeof rng === "function" ? rng : Math.random;
    const shinyRate = typeof getShinyChance === "function" ? getShinyChance() : 0.03;
    const leadShiny = rand() < shinyRate;
    const secShiny = rand() < shinyRate;
    const leadStage = computeMinibossEvoStage(zone, lv);
    const secLv = Math.max(1, lv - 1);
    const secStage = Math.min(1, computePatrolEvoStage(secLv, rand));
    const group = [
      { speciesId: leadId, level: lv, shiny: leadShiny, evoStage: leadStage },
      { speciesId: secId, level: secLv, shiny: secShiny, evoStage: secStage }
    ];
    if (sectorIndex >= 1 || (zone && zone.id !== "prairie")) {
      const thirdId = pool[(pool.length - 1 - Math.floor(rng() * Math.max(1, Math.ceil(pool.length * 0.5)))) % pool.length];
      const thirdLv = Math.max(1, lv - 2);
      group.push({
        speciesId: thirdId,
        level: thirdLv,
        shiny: rand() < shinyRate,
        evoStage: Math.min(1, computePatrolEvoStage(thirdLv, rand))
      });
    }
    return {
      lv,
      leadId,
      leadShiny,
      leadEvoStage: leadStage,
      group
    };
  }

  function findAvoidableMidwaySpot(grid, startX, startY, goalX, goalY, passages, chests, pois, rng) {
    const MAP_SIZE = grid.length;
    const refX = (goalX >= 0) ? goalX : Math.floor(MAP_SIZE / 2);
    const refY = (goalY >= 0) ? goalY : 8;
    const midX = Math.round((startX + refX) * 0.5);
    const midY = Math.round((startY + refY) * 0.5);

    const countWalkableOrthNeighbors = (tx, ty) =>
      [[1, 0], [-1, 0], [0, 1], [0, -1]].reduce((n, [dx, dy]) => n + (isWalkable(grid, tx + dx, ty + dy) ? 1 : 0), 0);

    const isGoodTile = (tx, ty) => {
      if (tx < 4 || ty < 5 || tx > MAP_SIZE - 5 || ty > MAP_SIZE - 6) return false;
      const t = grid[ty][tx];
      if (!(t === T_FLOOR || t === T_GRASS || t === T_PATH)) return false;
      if (!isWalkable(grid, tx, ty) || countWalkableOrthNeighbors(tx, ty) < 2) return false;
      if (Math.hypot(tx - startX, ty - startY) < 6.0) return false;
      if (goalX >= 0 && goalY >= 0 && Math.hypot(tx - goalX, ty - goalY) < 5.0) return false;
      if (Array.isArray(passages) && passages.some(ps => Math.hypot(tx - ps.x, ty - ps.y) < 3.5)) return false;
      if (Array.isArray(chests) && chests.some(c => Math.hypot(c.x - tx, c.y - ty) < 3.5)) return false;
      if (Array.isArray(pois) && pois.some(p => Math.hypot(p.x - tx, p.y - ty) < 3.5)) return false;
      return findPath(grid, startX, startY, tx, ty).length > 0;
    };

    const sideSign = rng() < 0.5 ? -1 : 1;
    for (const latSign of [sideSign, -sideSign]) {
      for (const offset of [5, 6, 7, 4, 8]) {
        const candX = Math.max(4, Math.min(MAP_SIZE - 5, midX + latSign * offset));
        const candY = Math.max(5, Math.min(MAP_SIZE - 6, midY + Math.round((rng() - 0.5) * 4)));
        if (isGoodTile(candX, candY)) {
          return { x: candX, y: candY };
        }
        // Carve a small side alcove if needed while preserving bypass lanes
        if (candX > 4 && candY > 5 && candX < MAP_SIZE - 5 && candY < MAP_SIZE - 6) {
          const cur = grid[candY][candX];
          if (cur !== T_CAMP && cur !== T_ALTAR && cur !== T_PASSAGE) {
            grid[candY][candX] = cur === T_HAZARD ? T_BRIDGE : T_FLOOR;
            carveWalkableLane(grid, midX, midY, candX, candY, rng, 1);
            if (isGoodTile(candX, candY)) {
              return { x: candX, y: candY };
            }
          }
        }
      }
    }

    for (let i = 0; i < 120; i++) {
      const rx = 5 + Math.floor(rng() * (MAP_SIZE - 10));
      const ry = 7 + Math.floor(rng() * (MAP_SIZE - 14));
      if (isGoodTile(rx, ry)) {
        return { x: rx, y: ry };
      }
    }

    const fallbackX = Math.max(4, Math.min(MAP_SIZE - 5, startX + sideSign * 4));
    const fallbackY = Math.max(5, Math.min(MAP_SIZE - 6, Math.max(8, startY - 6)));
    carveWalkableLane(grid, startX, startY, fallbackX, fallbackY, rng, 2);
    if (!isWalkable(grid, fallbackX, fallbackY)) {
      grid[fallbackY][fallbackX] = grid[fallbackY][fallbackX] === T_HAZARD ? T_BRIDGE : T_FLOOR;
    }
    return { x: fallbackX, y: fallbackY };
  }

  function findAdjacentGuardianChestSpot(grid, mbX, mbY, startX, startY, goalX, goalY, passages, chests, pois) {
    const MAP_SIZE = grid.length;
    const orth = [[1, 0], [-1, 0], [0, -1], [0, 1]];
    const dirs = [...orth, [1, -1], [-1, -1], [1, 1], [-1, 1]];
    const isBlocked = (cx, cy) =>
      (cx === mbX && cy === mbY) || (cx === startX && cy === startY) ||
      (goalX >= 0 && goalY >= 0 && cx === goalX && cy === goalY) ||
      (Array.isArray(passages) && passages.some(ps => ps.x === cx && ps.y === cy)) ||
      (Array.isArray(chests) && chests.some(c => c.x === cx && c.y === cy)) ||
      (Array.isArray(pois) && pois.some(p => p.x === cx && p.y === cy));
    const leavesMbApproach = (cx, cy) => orth.some(([ox, oy]) => {
      const ax = mbX + ox, ay = mbY + oy;
      return !(ax === cx && ay === cy) && isWalkable(grid, ax, ay) && findPath(grid, startX, startY, ax, ay).length > 0;
    });

    for (const [dx, dy] of dirs) {
      const cx = mbX + dx, cy = mbY + dy;
      if (cx < 3 || cy < 4 || cx > MAP_SIZE - 4 || cy > MAP_SIZE - 5) continue;
      if (!isWalkable(grid, cx, cy) || grid[cy][cx] === T_GRASS || isBlocked(cx, cy)) continue;
      if (findPath(grid, startX, startY, cx, cy).length > 0 && leavesMbApproach(cx, cy)) return { x: cx, y: cy };
    }
    for (const [dx, dy] of dirs) {
      const cx = mbX + dx, cy = mbY + dy;
      if (cx < 3 || cy < 4 || cx > MAP_SIZE - 4 || cy > MAP_SIZE - 5) continue;
      if (isWalkable(grid, cx, cy) && grid[cy][cx] !== T_GRASS && !isBlocked(cx, cy)) return { x: cx, y: cy };
    }
    for (const [dx, dy] of orth) {
      const cx = mbX + dx, cy = mbY + dy;
      if (cx < 2 || cy < 2 || cx > MAP_SIZE - 3 || cy > MAP_SIZE - 3 || isBlocked(cx, cy)) continue;
      const cur = grid[cy][cx];
      if (cur === T_CAMP || cur === T_ALTAR || cur === T_PASSAGE) continue;
      grid[cy][cx] = cur === T_HAZARD ? T_BRIDGE : T_FLOOR;
      return { x: cx, y: cy };
    }
    const fbX = Math.max(2, Math.min(MAP_SIZE - 3, mbX + 1));
    if (grid[mbY] && grid[mbY][fbX] === T_GRASS) grid[mbY][fbX] = T_FLOOR;
    return { x: fbX, y: mbY };
  }

  function getRegionIconicEquipmentId(zoneId) {
    return (typeof REGION_ICONIC_EQUIPMENT !== "undefined" && REGION_ICONIC_EQUIPMENT[zoneId]) || null;
  }

  function generateMap(zone, sectorIndex = 0, runSeed = null) {
    let MAP_SIZE = WORLD_MAP_SIZE;
    const zoneId = zone && zone.id ? zone.id : "prairie";
    const connectedDef = getConnectedBiomeDef(zoneId);
    const sectorCount = getRegionSectorCount(zoneId);
    const clampedSector = Math.max(0, Math.min(sectorCount - 1, sectorIndex | 0));
    const effectiveRunSeed = runSeed || (window._WE.session && window._WE.session.runSeed) || "default_run";
    const rng = makeRng(buildSectorSeed(zoneId, clampedSector, effectiveRunSeed));
    let grid;
    let startX, startY, bossX, bossY;
    let passages, hasBoss, sectorMeta;
    let connectedArea = null;

    if (connectedDef && typeof connectedDef.buildArea === "function") {
      connectedArea = connectedDef.buildArea(clampedSector, zone, rng);
      MAP_SIZE = connectedArea.mapSize || WORLD_MAP_SIZE;
      grid = connectedArea.grid;
      startX = connectedArea.startX;
      startY = connectedArea.startY;
      bossX = connectedArea.bossX;
      bossY = connectedArea.bossY;
      passages = Array.isArray(connectedArea.passages) ? connectedArea.passages : [];
      hasBoss = Boolean(connectedArea.hasBoss);
      sectorMeta = connectedArea.sectorMeta || getSectorMeta(zoneId, clampedSector);
    } else {
      if (zone && zone.id === "prairie") {
        const built = generateMeadowPrairieMap(zone, MAP_SIZE, rng);
        grid = built.grid; startX = built.startX; startY = built.startY; bossX = built.bossX; bossY = built.bossY;
      } else if (zone && zone.id === "volcan") {
        const built = generateVolcanoMap(zone, MAP_SIZE, rng);
        grid = built.grid; startX = built.startX; startY = built.startY; bossX = built.bossX; bossY = built.bossY;
      } else if (zone && zone.id === "glacier") {
        const built = generateGlacierArchipelagoMap(zone, MAP_SIZE, rng);
        grid = built.grid; startX = built.startX; startY = built.startY; bossX = built.bossX; bossY = built.bossY;
      } else if (zone && zone.id === "foret") {
        const built = generateMysticForestMap(zone, MAP_SIZE, rng);
        grid = built.grid; startX = built.startX; startY = built.startY; bossX = built.bossX; bossY = built.bossY;
      } else if (zone && zone.id === "ruines") {
        const built = generateAncientRuinsMap(zone, MAP_SIZE, rng);
        grid = built.grid; startX = built.startX; startY = built.startY; bossX = built.bossX; bossY = built.bossY;
      } else if (zone && zone.id === "sanctuaire") {
        const built = generateAstralSanctuaryMap(zone, MAP_SIZE, rng);
        grid = built.grid; startX = built.startX; startY = built.startY; bossX = built.bossX; bossY = built.bossY;
      } else if (zone && zone.id === "abime") {
        const built = generateEternalAbyssMap(zone, MAP_SIZE, rng);
        grid = built.grid; startX = built.startX; startY = built.startY; bossX = built.bossX; bossY = built.bossY;
      } else {
        const built = generateMeadowPrairieMap(zone, MAP_SIZE, rng);
        grid = built.grid; startX = built.startX; startY = built.startY; bossX = built.bossX; bossY = built.bossY;
      }
      const sectorBuilt = applySectorLayoutAndPassages(zone, MAP_SIZE, rng, clampedSector, sectorCount, { grid, startX, startY, bossX, bossY });
      grid = sectorBuilt.grid;
      startX = sectorBuilt.startX;
      startY = sectorBuilt.startY;
      bossX = sectorBuilt.bossX;
      bossY = sectorBuilt.bossY;
      passages = sectorBuilt.passages;
      hasBoss = sectorBuilt.hasBoss;
      sectorMeta = sectorBuilt.sectorMeta;
    }
    const shardMat = (typeof FORGE_MATERIALS !== "undefined" && FORGE_MATERIALS.forge_shard) ? FORGE_MATERIALS.forge_shard : null;
    const chestGoldAmt = Math.max(10, Math.round(zone.goldReward * 0.28));
    const allowForgeShard = Boolean((connectedArea && connectedArea.allowForgeShard) || clampedSector >= 2);
    const rollChestReward = () => {
      const r = rng();
      if (allowForgeShard && r < 0.14) {
        return {
          type: "relic",
          relicId: "forge_shard",
          amount: 1,
          label: `${shardMat && shardMat.icon ? shardMat.icon : "🔩"} 1x ${shardMat ? shardMat.name : "Éclat de Forge"}`
        };
      }
      if (r < 0.72) return { type: "gold", amount: chestGoldAmt, label: `🪙 ${chestGoldAmt} Or` }; // 72% S1 / 58% S2+
      // 18% petits consommables (7% Herbe, 5% Rosée, 3% Bandage, 3% Fumigène)
      if (r < 0.79) return { type: "item", itemId: "herb", amount: 1, label: "🌿 Herbe Médicinale" };
      if (r < 0.84) return { type: "item", itemId: "mana_dew", amount: 1, label: "🫐 Rosée de Mana" };
      if (r < 0.87) return { type: "item", itemId: "camp_bandage", amount: 1, label: "🩹 Bandage de Camp" };
      if (r < 0.90) return { type: "item", itemId: "smoke_bomb", amount: 1, label: "💨 Bombe Fumigène" };
      // 8% consommables moyens (2.5% Potion, 2% Viande, 1.5% Infusion, 1% Éther, 1% Baie)
      if (r < 0.925) return { type: "item", itemId: "potion", amount: 1, label: "🧪 Potion PV" };
      if (r < 0.945) return { type: "item", itemId: "meat", amount: 1, label: "🍖 Viande Tendre" };
      if (r < 0.96) return { type: "item", itemId: "scale_brew", amount: 1, label: "🍵 Infusion d'Écaille" };
      if (r < 0.97) return { type: "item", itemId: "ether", amount: 1, label: "💧 Éther PM" };
      if (r < 0.98) return { type: "item", itemId: "fury_berry", amount: 1, label: "🌶️ Baie de Fougue" };
      // 2% très rares (1% Élixir de Soin, 1% Feuille d'Yggdrasil)
      if (r < 0.99) return { type: "item", itemId: "heal_elixir", amount: 1, label: "💉 Élixir de Soin" };
      return { type: "item", itemId: "yggdrasil_leaf", amount: 1, label: "🍃 Feuille d'Yggdrasil" };
    };
    const targetChestCount = (connectedArea && Number.isFinite(connectedArea.chestCount)) ? connectedArea.chestCount : 4;
    const chests = [];
    if (connectedArea && Array.isArray(connectedArea.chestSpots)) {
      for (const sp of connectedArea.chestSpots) {
        if (chests.length >= targetChestCount) break;
        if (sp && isWalkable(grid, sp.x, sp.y) && grid[sp.y][sp.x] !== T_GRASS && findPath(grid, startX, startY, sp.x, sp.y).length > 0 && !chests.some(c => c.x === sp.x && c.y === sp.y)) {
          chests.push({ id: `chest_${chests.length}`, x: sp.x, y: sp.y, opened: false, reward: rollChestReward() });
        }
      }
    }
    const sampleMargin = MAP_SIZE <= 32 ? 2 : 3;
    let tries = 0;
    while (chests.length < targetChestCount && tries < 600) {
      tries++;
      const tx = sampleMargin + Math.floor(rng() * (MAP_SIZE - sampleMargin * 2));
      const ty = sampleMargin + Math.floor(rng() * (MAP_SIZE - sampleMargin * 2));
      const t = grid[ty][tx];
      if ((t === T_FLOOR || t === T_PATH) && isWalkable(grid, tx, ty) && Math.hypot(tx - startX, ty - startY) > 4.5 && (!hasBoss || Math.hypot(tx - bossX, ty - bossY) > 4) && !passages.some(ps => Math.hypot(tx - ps.x, ty - ps.y) < 3.5) && findPath(grid, startX, startY, tx, ty).length > 0) {
        if (!chests.some(c => Math.hypot(c.x - tx, c.y - ty) < 4.5)) {
          const reward = rollChestReward();
          chests.push({ id: `chest_${chests.length}`, x: tx, y: ty, opened: false, reward });
        }
      }
    }

    const shinyRate = typeof getShinyChance === "function" ? getShinyChance() : 0.03;
    const sectorProgress = connectedArea
      ? (Number.isFinite(connectedArea.sectorProgress) ? connectedArea.sectorProgress : (connectedArea.isAnnex ? 0.85 : 0.35))
      : (sectorCount > 1 ? clampedSector / (sectorCount - 1) : 1);
    const weightedPool = buildSectorWeightedPool(zone.pool, sectorProgress);
    const levelBounds = getPatrolLevelBounds(zone, sectorProgress);
    const targetPatrolCount = (connectedArea && Number.isFinite(connectedArea.patrolCount)) ? connectedArea.patrolCount : 8;
    const areaLevelShift = (connectedArea && Number.isFinite(connectedArea.levelShift)) ? connectedArea.levelShift : 0;
    const monsters = [];
    tries = 0;
    while (monsters.length < targetPatrolCount && tries < 700) {
      tries++;
      const tx = sampleMargin + Math.floor(rng() * (MAP_SIZE - sampleMargin * 2));
      const ty = sampleMargin + Math.floor(rng() * (MAP_SIZE - sampleMargin * 2));
      const t = grid[ty][tx];
      const minMbClear = connectedArea && connectedArea.minibossSpot
        ? Math.hypot(tx - connectedArea.minibossSpot.x, ty - connectedArea.minibossSpot.y) >= 2.5
        : true;
      if ((t === T_FLOOR || t === T_GRASS || t === T_PATH) && isWalkable(grid, tx, ty) && Math.hypot(tx - startX, ty - startY) > 4.5 && (!hasBoss || Math.hypot(tx - bossX, ty - bossY) > 4) && !passages.some(ps => Math.hypot(tx - ps.x, ty - ps.y) < 3.2) && minMbClear && findPath(grid, startX, startY, tx, ty).length > 0) {
        if (!monsters.some(m => Math.hypot(m.x - tx, m.y - ty) < 3.8) && !chests.some(c => c.x === tx && c.y === ty)) {
          const isZoneMetalRare = zone && (zone.rare === "orb_bot" || zone.rare === "gel_slime");
          const effectiveRareChance = isZoneMetalRare
            ? Math.min(0.08, Math.max(0.06, Number(zone.rareChance) || 0.07))
            : (Number(zone.rareChance) || 0);
          const count = rng() < 0.45 ? 2 : 3;
          const group = [];
          const szInfo = (connectedDef && typeof connectedDef.findSubzoneAt === "function")
            ? connectedDef.findSubzoneAt(clampedSector, tx, ty)
            : null;
          const szShift = (szInfo && Number.isFinite(szInfo.lvOffset)) ? szInfo.lvOffset : 0;
          for (let k = 0; k < count; k++) {
            let spId = pickWeightedSpeciesFromPool(weightedPool, rng);
            if (zone.rare && rng() < effectiveRareChance && k === 0) spId = zone.rare;
            const rawLv = levelBounds.minLv + Math.floor(rng() * (levelBounds.maxLv - levelBounds.minLv + 1)) + areaLevelShift + szShift;
            const lv = Math.min(levelBounds.strictCeiling, rawLv);
            const isShiny = Math.random() < shinyRate;
            const evoStage = computePatrolEvoStage(lv, rng);
            group.push({ speciesId: spId, level: lv, shiny: isShiny, evoStage });
          }
          monsters.push({
            id: `mob_${monsters.length}`,
            x: tx,
            y: ty,
            fromX: tx,
            fromY: ty,
            visX: tx,
            visY: ty,
            moveProgress: 1,
            moveDuration: 0.28,
            homeX: tx,
            homeY: ty,
            alive: true,
            defeated: false,
            group,
            leadSpecies: group[0].speciesId,
            hasShiny: group.some(g => g.shiny),
            patrolTimer: 0.8 + rng() * 1.4,
            aggro: false,
            alertTimer: 0,
            spawnGrace: 0
          });
        }
      }
    }

    const bossGuard1Id = zone.pool[Math.max(0, zone.pool.length - 2)] || zone.pool[0];
    const bossGuard2Id = zone.pool[Math.max(0, zone.pool.length - 3)] || zone.pool[0];
    const bossGuard1Lv = Math.max(1, zone.bossLv - 1);
    const bossGuard2Lv = Math.max(1, zone.bossLv - 2);
    const bossGroup = [
      { speciesId: zone.boss, level: zone.bossLv, shiny: Math.random() < shinyRate, evoStage: computeBossEvoStage(zone, zone.bossLv) },
      { speciesId: bossGuard1Id, level: bossGuard1Lv, shiny: false, evoStage: Math.min(1, computeMinibossEvoStage(zone, bossGuard1Lv)) }
    ];
    if (zone.id !== "prairie") {
      bossGroup.push({
        speciesId: bossGuard2Id,
        level: bossGuard2Lv,
        shiny: false,
        evoStage: Math.min(1, computePatrolEvoStage(bossGuard2Lv, rng))
      });
    }
    const bossEntity = hasBoss ? {
      id: "zone_boss",
      x: bossX,
      y: bossY,
      defeated: false,
      group: bossGroup,
      leadSpecies: zone.boss
    } : null;

    const steleRoll = typeof rollZonedSteleSpawn === "function"
      ? rollZonedSteleSpawn(zone.id, rng)
      : { shouldSpawn: true, steleTier: "standard", label: "🗿 Stèle", name: "Stèle du Grimoire" };
    const poiCatalog = [
      { type: "shrine", label: "⚡ Autel", name: "Autel de Chance" }
    ];
    if (steleRoll && steleRoll.shouldSpawn) {
      poiCatalog.unshift({
        type: "stele",
        steleTier: steleRoll.steleTier || "standard",
        steleId: steleRoll.steleDef ? steleRoll.steleDef.id : undefined,
        zoneId: zone.id,
        targetRanks: Array.isArray(steleRoll.ranks) ? [...steleRoll.ranks] : undefined,
        bonusRank: steleRoll.bonusRank || null,
        accentColor: steleRoll.accentColor || null,
        label: steleRoll.label || "🗿 Stèle",
        name: steleRoll.name || "Stèle du Grimoire"
      });
    }
    const targetPoiCount = poiCatalog.length; // 1 Stèle (si éligible) + 1 Autel max (aucune Source en Aventure)
    const shuffledPoiTypes = [...poiCatalog];
    for (let i = shuffledPoiTypes.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [shuffledPoiTypes[i], shuffledPoiTypes[j]] = [shuffledPoiTypes[j], shuffledPoiTypes[i]];
    }

    const pois = [];
    if (connectedArea && Array.isArray(connectedArea.poiSpots)) {
      for (const sp of connectedArea.poiSpots) {
        if (pois.length >= targetPoiCount) break;
        if (sp && isWalkable(grid, sp.x, sp.y) && grid[sp.y][sp.x] !== T_GRASS && !chests.some(c => c.x === sp.x && c.y === sp.y) && findPath(grid, startX, startY, sp.x, sp.y).length > 0) {
          const meta = shuffledPoiTypes[pois.length % shuffledPoiTypes.length];
          const poiObj = { id: `poi_${pois.length}`, type: meta.type, label: meta.label, name: meta.name, x: sp.x, y: sp.y, used: false };
          if (meta.type === "stele") {
            poiObj.steleTier = meta.steleTier || "standard";
            if (meta.steleId) poiObj.steleId = meta.steleId;
            if (meta.zoneId) poiObj.zoneId = meta.zoneId;
            if (meta.targetRanks) poiObj.targetRanks = meta.targetRanks;
            if (meta.bonusRank) poiObj.bonusRank = meta.bonusRank;
            if (meta.accentColor) poiObj.accentColor = meta.accentColor;
          }
          pois.push(poiObj);
        }
      }
    }
    tries = 0;
    while (pois.length < targetPoiCount && tries < 700) {
      tries++;
      const tx = sampleMargin + Math.floor(rng() * (MAP_SIZE - sampleMargin * 2));
      const ty = sampleMargin + Math.floor(rng() * (MAP_SIZE - sampleMargin * 2));
      const t = grid[ty][tx];
      if ((t === T_FLOOR || t === T_PATH) &&
          isWalkable(grid, tx, ty) &&
          Math.hypot(tx - startX, ty - startY) > 6 &&
          (!hasBoss || Math.hypot(tx - bossX, ty - bossY) > 5) &&
          !passages.some(ps => Math.hypot(tx - ps.x, ty - ps.y) < 3.5) &&
          !chests.some(c => Math.hypot(c.x - tx, c.y - ty) < 4) &&
          !pois.some(p => Math.hypot(p.x - tx, p.y - ty) < 6) &&
          findPath(grid, startX, startY, tx, ty).length > 0) {
        const meta = shuffledPoiTypes[pois.length % shuffledPoiTypes.length];
        const poiObj = {
          id: `poi_${pois.length}`,
          type: meta.type,
          label: meta.label,
          name: meta.name,
          x: tx,
          y: ty,
          used: false
        };
        if (meta.type === "stele") {
          poiObj.steleTier = meta.steleTier || "standard";
          if (meta.steleId) poiObj.steleId = meta.steleId;
          if (meta.zoneId) poiObj.zoneId = meta.zoneId;
          if (meta.targetRanks) poiObj.targetRanks = meta.targetRanks;
          if (meta.bonusRank) poiObj.bonusRank = meta.bonusRank;
          if (meta.accentColor) poiObj.accentColor = meta.accentColor;
        }
        pois.push(poiObj);
      }
    }


    const wantMiniboss = !(connectedArea && connectedArea.hasMiniboss === false);
    let minibossEntity = null;
    let guardianChest = null;
    if (wantMiniboss) {
    const nextPsg = Array.isArray(passages) ? passages.find(ps => ps.direction === "next") : null;
    const goalX = hasBoss ? bossX : (nextPsg ? nextPsg.x : Math.floor(MAP_SIZE / 2));
    const goalY = hasBoss ? bossY : (nextPsg ? nextPsg.y : 8);
    const curatedMb = connectedArea && connectedArea.minibossSpot && isWalkable(grid, connectedArea.minibossSpot.x, connectedArea.minibossSpot.y) && findPath(grid, startX, startY, connectedArea.minibossSpot.x, connectedArea.minibossSpot.y).length > 0
      ? connectedArea.minibossSpot
      : null;
    const mbSpot = curatedMb || findAvoidableMidwaySpot(grid, startX, startY, goalX, goalY, passages, chests, pois, rng);
    const mbSpec = pickMinibossSpecies(zone, rng, clampedSector, sectorCount);
    minibossEntity = {
      id: `miniboss_s${clampedSector}`,
      name: (connectedArea && connectedArea.minibossName) || "Miniboss de Secteur",
      x: mbSpot.x,
      y: mbSpot.y,
      homeX: mbSpot.x,
      homeY: mbSpot.y,
      alive: true,
      defeated: false,
      engaged: false,
      aggro: false,
      spawnGrace: 0,
      group: mbSpec.group,
      leadSpecies: mbSpec.leadId,
      leadEvoStage: Number.isFinite(mbSpec.leadEvoStage) ? mbSpec.leadEvoStage : 0,
      hasShiny: mbSpec.leadShiny || mbSpec.group.some(g => g.shiny),
      isMiniboss: true
    };

    const curatedGSpot = connectedArea && connectedArea.guardianChestSpot && isWalkable(grid, connectedArea.guardianChestSpot.x, connectedArea.guardianChestSpot.y) && grid[connectedArea.guardianChestSpot.y][connectedArea.guardianChestSpot.x] !== T_GRASS && findPath(grid, startX, startY, connectedArea.guardianChestSpot.x, connectedArea.guardianChestSpot.y).length > 0
      ? connectedArea.guardianChestSpot
      : null;
    const gSpot = curatedGSpot || findAdjacentGuardianChestSpot(grid, mbSpot.x, mbSpot.y, startX, startY, goalX, goalY, passages, chests, pois);
    const baseGuardianGold = Math.max(25, Math.round((zone.goldReward || 90) * 0.55));
    const bonusRoll = rng();
    let bonusGold = baseGuardianGold;
    let bonusItemId = null;
    let bonusItemName = "";
    if (bonusRoll < 0.65) {
      // 65% : bourse d'Or majoritaire (+50% d'Or du Gardien au lieu d'un consommable)
      bonusGold = Math.round(baseGuardianGold * 1.5);
    } else {
      // 35% : consommable bonus (15% petits, 15% moyens, 5% très rares : 2.5% Élixir / 2.5% Feuille)
      bonusItemId =
        bonusRoll < 0.71 ? "herb" :
        bonusRoll < 0.75 ? "mana_dew" :
        bonusRoll < 0.775 ? "camp_bandage" :
        bonusRoll < 0.80 ? "smoke_bomb" :
        bonusRoll < 0.84 ? "potion" :
        bonusRoll < 0.875 ? "meat" :
        bonusRoll < 0.905 ? "scale_brew" :
        bonusRoll < 0.93 ? "ether" :
        bonusRoll < 0.95 ? "fury_berry" :
        bonusRoll < 0.975 ? "heal_elixir" :
        "yggdrasil_leaf";
      const bonusItemDef = (typeof SHOP_ITEMS !== "undefined" && SHOP_ITEMS[bonusItemId]) ? SHOP_ITEMS[bonusItemId] : null;
      bonusItemName = bonusItemDef ? `${bonusItemDef.icon ? bonusItemDef.icon + " " : ""}${bonusItemDef.name}` : bonusItemId;
    }
    const coreMat = (typeof FORGE_MATERIALS !== "undefined" && FORGE_MATERIALS.forge_core) ? FORGE_MATERIALS.forge_core : null;
    const gShardMat = (typeof FORGE_MATERIALS !== "undefined" && FORGE_MATERIALS.forge_shard) ? FORGE_MATERIALS.forge_shard : null;
    let guardianRelicId = null;
    let guardianRelicAmount = 0;
    let guardianRelicLabel = "";
    if (allowForgeShard) {
      const matRoll = rng();
      const coreThreshold = clampedSector >= 3 ? 0.30 : 0.18;
      if (matRoll < coreThreshold) {
        guardianRelicId = "forge_core";
        guardianRelicAmount = 1;
        const def = coreMat;
        guardianRelicLabel = ` + ${def && def.icon ? def.icon : "💠"} 1x ${def ? def.name : "Noyau de Forge"}`;
      } else if (matRoll < coreThreshold + 0.50) {
        guardianRelicId = "forge_shard";
        guardianRelicAmount = 1;
        const def = gShardMat;
        guardianRelicLabel = ` + ${def && def.icon ? def.icon : "🔩"} 1x ${def ? def.name : "Éclat de Forge"}`;
      }
    }
    const guardianReward = {
      type: "bundle",
      gold: bonusGold,
      label: bonusItemId
        ? `🪙 ${bonusGold} Or + 1x ${bonusItemName}${guardianRelicLabel}`
        : `🪙 ${bonusGold} Or${guardianRelicLabel}`
    };
    if (bonusItemId) {
      guardianReward.itemId = bonusItemId;
      guardianReward.amount = 1;
    }
    if (guardianRelicId && guardianRelicAmount > 0) {
      guardianReward.relicId = guardianRelicId;
      guardianReward.relicAmount = guardianRelicAmount;
    }
    guardianChest = {
      id: `guardian_chest_s${clampedSector}`,
      x: gSpot.x,
      y: gSpot.y,
      opened: false,
      guardedByMiniboss: true,
      minibossId: minibossEntity.id,
      reward: guardianReward
    };
    chests.push(guardianChest);

    // Écarter toute patrouille spawnée sur le Miniboss ou le Coffre du Gardien
    for (const m of monsters) {
      if ((m.x === mbSpot.x && m.y === mbSpot.y) || (m.x === gSpot.x && m.y === gSpot.y)) {
        for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
          const rx = m.x + dx, ry = m.y + dy;
          if (rx >= 3 && ry >= 5 && rx <= MAP_SIZE - 4 && ry <= MAP_SIZE - 5 && isWalkable(grid, rx, ry) &&
              !(rx === mbSpot.x && ry === mbSpot.y) && !(rx === gSpot.x && ry === gSpot.y) &&
              !chests.some(c => c.x === rx && c.y === ry) && !monsters.some(o => o !== m && o.x === rx && o.y === ry)) {
            m.x = m.fromX = m.visX = m.homeX = rx;
            m.y = m.fromY = m.visY = m.homeY = ry;
            break;
          }
        }
      }
    }
    }

    return {
      mapSize: MAP_SIZE, grid, startX, startY, bossX, bossY, chests, monsters, bossEntity, minibossEntity, guardianChest,
      fountains: [], pois, passages, hasBoss, sectorIndex: clampedSector, sectorCount, sectorMeta,
      isConnectedBiome: Boolean(connectedArea),
      isAnnex: Boolean(connectedArea && connectedArea.isAnnex),
      areaId: connectedArea ? connectedArea.areaId : null,
      themeHint: connectedArea ? connectedArea.themeHint : null,
      subzones: connectedArea ? connectedArea.subzones : null,
      patrolCount: targetPatrolCount,
      levelShift: areaLevelShift,
      sectorProgress,
      landmarks: connectedArea ? connectedArea.landmarks : null
    };
  }

  function respawnSectorPatrols(zone, sectorData, opts = null) {
    if (!zone || !sectorData || !Array.isArray(sectorData.grid)) return [];
    const grid = sectorData.grid;
    const MAP_SIZE = sectorData.mapSize || grid.length || WORLD_MAP_SIZE;
    const startX = Number.isFinite(sectorData.startX) ? sectorData.startX : Math.floor(MAP_SIZE / 2);
    const startY = Number.isFinite(sectorData.startY) ? sectorData.startY : MAP_SIZE - 5;
    const hasBoss = Boolean(sectorData.hasBoss);
    const bossX = Number.isFinite(sectorData.bossX) ? sectorData.bossX : startX;
    const bossY = Number.isFinite(sectorData.bossY) ? sectorData.bossY : startY;
    const passages = Array.isArray(sectorData.passages) ? sectorData.passages : [];
    const chests = Array.isArray(sectorData.chests) ? sectorData.chests : [];
    const pois = Array.isArray(sectorData.pois) ? sectorData.pois : [];
    const mb = sectorData.minibossEntity || null;
    const mbAlive = Boolean(mb && !mb.defeated);
    const rawAvoidX = (opts && Number.isFinite(opts.avoidX)) ? opts.avoidX : startX;
    const rawAvoidY = (opts && Number.isFinite(opts.avoidY)) ? opts.avoidY : startY;
    const avoidX = isWalkable(grid, rawAvoidX, rawAvoidY) ? rawAvoidX : startX;
    const avoidY = isWalkable(grid, rawAvoidX, rawAvoidY) ? rawAvoidY : startY;
    const defaultPatrols = Number.isFinite(sectorData.patrolCount) ? sectorData.patrolCount : (MAP_SIZE <= 32 ? 4 : 8);
    const targetCount = (opts && Number.isFinite(opts.targetCount)) ? Math.max(1, opts.targetCount | 0) : defaultPatrols;

    const sectorCount = sectorData.sectorCount || getRegionSectorCount(zone.id);
    const clampedSector = Math.max(0, Math.min(sectorCount - 1, (sectorData.sectorIndex || 0) | 0));
    const sectorProgress = sectorData.isConnectedBiome
      ? (Number.isFinite(sectorData.sectorProgress) ? sectorData.sectorProgress : (sectorData.isAnnex ? 0.85 : 0.35))
      : (sectorCount > 1 ? clampedSector / (sectorCount - 1) : 1);
    const weightedPool = buildSectorWeightedPool(zone.pool, sectorProgress);
    const levelBounds = getPatrolLevelBounds(zone, sectorProgress);
    const shinyRate = typeof getShinyChance === "function" ? getShinyChance() : 0.03;
    const isZoneMetalRare = zone && (zone.rare === "orb_bot" || zone.rare === "gel_slime");
    const effectiveRareChance = isZoneMetalRare
      ? Math.min(0.08, Math.max(0.06, Number(zone.rareChance) || 0.07))
      : (Number(zone.rareChance) || 0);

    const rng = Math.random;
    const sampleMargin = MAP_SIZE <= 32 ? 2 : 3;
    const monsters = [];
    let tries = 0;
    while (monsters.length < targetCount && tries < 700) {
      tries++;
      const tx = sampleMargin + Math.floor(rng() * (MAP_SIZE - sampleMargin * 2));
      const ty = sampleMargin + Math.floor(rng() * (MAP_SIZE - sampleMargin * 2));
      const t = grid[ty] && grid[ty][tx];
      if ((t === T_FLOOR || t === T_GRASS || t === T_PATH) &&
          isWalkable(grid, tx, ty) &&
          Math.hypot(tx - avoidX, ty - avoidY) > 5 &&
          Math.hypot(tx - startX, ty - startY) > 4 &&
          (!hasBoss || Math.hypot(tx - bossX, ty - bossY) > 4) &&
          !passages.some(ps => Math.hypot(tx - ps.x, ty - ps.y) < 3.5) &&
          (!mbAlive || Math.hypot(tx - mb.x, ty - mb.y) >= 2.5) &&
          !chests.some(c => c.x === tx && c.y === ty) &&
          !pois.some(p => p.x === tx && p.y === ty) &&
          !monsters.some(m => Math.hypot(m.x - tx, m.y - ty) < 4) &&
          findPath(grid, avoidX, avoidY, tx, ty).length > 0) {
        const count = rng() < 0.45 ? 2 : 3;
        const group = [];
        for (let k = 0; k < count; k++) {
          let spId = pickWeightedSpeciesFromPool(weightedPool, rng);
          if (zone.rare && rng() < effectiveRareChance && k === 0) spId = zone.rare;
          const rawLv = levelBounds.minLv + Math.floor(rng() * (levelBounds.maxLv - levelBounds.minLv + 1));
          const lv = Math.min(levelBounds.strictCeiling, rawLv);
          const isShiny = Math.random() < shinyRate;
          const evoStage = computePatrolEvoStage(lv, rng);
          group.push({ speciesId: spId, level: lv, shiny: isShiny, evoStage });
        }
        monsters.push({
          id: `mob_${monsters.length}`,
          x: tx,
          y: ty,
          fromX: tx,
          fromY: ty,
          visX: tx,
          visY: ty,
          moveProgress: 1,
          moveDuration: 0.28,
          homeX: tx,
          homeY: ty,
          alive: true,
          defeated: false,
          group,
          leadSpecies: group[0].speciesId,
          hasShiny: group.some(g => g.shiny),
          patrolTimer: 0.8 + rng() * 1.4,
          aggro: false,
          alertTimer: 0,
          spawnGrace: 0.5
        });
      }
    }
    return monsters;
  }

  /* --------------------------------------------------------------------------
     PROCEDURAL ASTRAL TOWER DUNGEON GENERATOR (28x28, 4-6 ROOMS + CORRIDORS)
     -------------------------------------------------------------------------- */
  function generateTowerFloorDungeon(floor) {
    const MAP_SIZE = TOWER_MAP_SIZE;
    const grid = Array.from({ length: MAP_SIZE }, () => Array(MAP_SIZE).fill(T_WALL));

    const targetRooms = 4 + Math.floor(Math.random() * 3); // 4 to 6 rectangular rooms
    const rooms = [];
    let attempts = 0;

    while (rooms.length < targetRooms && attempts < 250) {
      attempts++;
      const rw = 4 + Math.floor(Math.random() * 4); // 4..7
      const rh = 4 + Math.floor(Math.random() * 4); // 4..7
      const rx = 2 + Math.floor(Math.random() * (MAP_SIZE - rw - 4));
      const ry = 2 + Math.floor(Math.random() * (MAP_SIZE - rh - 4));

      const overlaps = rooms.some(r =>
        rx - 2 < r.x + r.w &&
        rx + rw + 2 > r.x &&
        ry - 2 < r.y + r.h &&
        ry + rh + 2 > r.y
      );
      if (!overlaps) {
        rooms.push({
          x: rx,
          y: ry,
          w: rw,
          h: rh,
          cx: Math.floor(rx + rw / 2),
          cy: Math.floor(ry + rh / 2)
        });
      }
    }

    // Fallback guaranteed rooms if random placement found fewer than 4
    if (rooms.length < 4) {
      rooms.length = 0;
      rooms.push(
        { x: 3, y: 20, w: 5, h: 5, cx: 5, cy: 22 },
        { x: 18, y: 19, w: 5, h: 5, cx: 20, cy: 21 },
        { x: 4, y: 4, w: 5, h: 5, cx: 6, cy: 6 },
        { x: 19, y: 3, w: 6, h: 6, cx: 22, cy: 6 }
      );
    }

    // Carve rooms with cosmic floor & golden rune trim
    for (const r of rooms) {
      for (let y = r.y; y < r.y + r.h; y++) {
        for (let x = r.x; x < r.x + r.w; x++) {
          const isEdge = x === r.x || x === r.x + r.w - 1 || y === r.y || y === r.y + r.h - 1;
          grid[y][x] = isEdge ? T_PATH : T_FLOOR;
        }
      }
    }

    // Connect rooms via Minimum Spanning Tree (Prim's) so all rooms are reachable
    const connected = [rooms[0]];
    const remaining = rooms.slice(1);
    while (remaining.length > 0) {
      let bestDist = Infinity;
      let bestFrom = null;
      let bestToIdx = -1;
      for (const c of connected) {
        for (let i = 0; i < remaining.length; i++) {
          const d = Math.hypot(c.cx - remaining[i].cx, c.cy - remaining[i].cy);
          if (d < bestDist) {
            bestDist = d;
            bestFrom = c;
            bestToIdx = i;
          }
        }
      }
      const target = remaining.splice(bestToIdx, 1)[0];
      connected.push(target);

      // Carve L-shaped astral corridor
      let x = bestFrom.cx;
      let y = bestFrom.cy;
      const horizFirst = Math.random() < 0.5;
      if (horizFirst) {
        while (x !== target.cx) {
          if (grid[y][x] === T_WALL) grid[y][x] = T_PATH;
          x += x < target.cx ? 1 : -1;
        }
        while (y !== target.cy) {
          if (grid[y][x] === T_WALL) grid[y][x] = T_PATH;
          y += y < target.cy ? 1 : -1;
        }
      } else {
        while (y !== target.cy) {
          if (grid[y][x] === T_WALL) grid[y][x] = T_PATH;
          y += y < target.cy ? 1 : -1;
        }
        while (x !== target.cx) {
          if (grid[y][x] === T_WALL) grid[y][x] = T_PATH;
          x += x < target.cx ? 1 : -1;
        }
      }
      if (grid[target.cy][target.cx] === T_WALL) grid[target.cy][target.cx] = T_PATH;
    }

    // Pick Start Room (rooms[0]) and Farthest Room as Staircase Room
    const startRoom = rooms[0];
    let bossRoom = rooms[rooms.length - 1];
    let maxDist = -1;
    for (let i = 1; i < rooms.length; i++) {
      const d = Math.hypot(rooms[i].cx - startRoom.cx, rooms[i].cy - startRoom.cy);
      if (d > maxDist) {
        maxDist = d;
        bossRoom = rooms[i];
      }
    }

    const startX = startRoom.cx;
    const startY = startRoom.cy;
    grid[startY][startX] = T_CAMP; // Astral Exit Portal ("Stop")

    const bossX = bossRoom.cx;
    const bossY = bossRoom.cy;
    grid[bossY][bossX] = T_ALTAR; // Astral Staircase (unlocked when Floor Guardian is defeated)

    // Floor Guardian (uses exact generateTowerFloorEnemies(floor))
    const floorEnemies = generateTowerFloorEnemies(floor);
    floorEnemies.forEach(e => discoverSpecies(e.speciesId));
    const bossEntity = {
      id: `tower_guardian_${floor}`,
      x: bossX,
      y: bossY,
      defeated: false,
      rawMonsters: floorEnemies,
      leadSpecies: floorEnemies[0].speciesId,
      isBossFloor: floor % 5 === 0
    };

    // Optional side rooms (1 to 2 rooms): Astral Chest (sometimes guarded) or Astral Fountain (35% HP/MP once/floor)
    const sideRooms = rooms.filter(r => r !== startRoom && r !== bossRoom);
    // Shuffle side rooms
    for (let i = sideRooms.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [sideRooms[i], sideRooms[j]] = [sideRooms[j], sideRooms[i]];
    }
    const activeSideRooms = sideRooms.slice(0, Math.min(2, sideRooms.length));

    const chests = [];
    const monsters = [];
    const fountains = [];
    const baseReward = getTowerFloorReward(floor);

    activeSideRooms.forEach((room, idx) => {
      const isFountain = idx === 1 ? Math.random() < 0.55 : (activeSideRooms.length === 1 && Math.random() < 0.4);
      if (isFountain) {
        grid[room.cy][room.cx] = T_FOUNTAIN;
        fountains.push({
          id: `fountain_${floor}_${idx}`,
          x: room.cx,
          y: room.cy,
          used: false
        });
      } else {
        // Astral Chest (+Shards, +Gold or +Evolution Jewels added to temporary tower chest)
        const rollChest = Math.random();
        const shardBonus = Math.max(1, Math.round(baseReward.shards * (0.28 + Math.random() * 0.22)));
        const goldBonus = Math.max(12, Math.round(baseReward.gold * (0.28 + Math.random() * 0.22)));
        const availJewels = Object.keys((baseReward && baseReward.jewels) || {});
        const pickedJewel = availJewels.length > 0 ? availJewels[Math.floor(Math.random() * availJewels.length)] : "evo_jewel_blue";
        const jQty = Math.max(1, Math.round((((baseReward && baseReward.jewels && baseReward.jewels[pickedJewel]) || 1) * 0.35)));
        const jDef = (typeof EVOLUTION_JEWELS !== "undefined" && EVOLUTION_JEWELS[pickedJewel]) ? EVOLUTION_JEWELS[pickedJewel] : null;
        const reward = rollChest < 0.35 && jDef
          ? { type: "jewels", jewels: { [pickedJewel]: jQty }, label: `${jDef.icon} +${jQty} ${jDef.name}` }
          : (rollChest < 0.70
            ? { type: "shards", amount: shardBonus, label: `💠 +${shardBonus} Éclats d'Éveil` }
            : { type: "tower_gold", amount: goldBonus, label: `🪙 +${goldBonus} Or Astral` });

        chests.push({
          id: `astral_chest_${floor}_${idx}`,
          x: room.cx,
          y: room.cy,
          opened: false,
          reward
        });

        // 65% chance the Astral Chest is guarded by a patrol
        if (Math.random() < 0.65) {
          const fullGroup = generateTowerFloorEnemies(Math.max(1, floor - 1));
          const patrolGroup = fullGroup.slice(0, Math.min(2, fullGroup.length));
          patrolGroup.forEach(e => {
            e.level = Math.max(8, e.level - 2);
            e.evoStage = Math.min(1, computePatrolEvoStage(e.level));
            discoverSpecies(e.speciesId);
          });
          // Place patrol 1 tile in front of the chest inside the room
          const candidates = [
            [room.cx, room.cy + 1],
            [room.cx, room.cy - 1],
            [room.cx + 1, room.cy],
            [room.cx - 1, room.cy]
          ];
          const spot = candidates.find(([px, py]) =>
            px > room.x && px < room.x + room.w - 1 &&
            py > room.y && py < room.y + room.h - 1 &&
            !(px === startX && py === startY)
          ) || [room.cx, room.cy];

          monsters.push({
            id: `tower_patrol_${floor}_${idx}`,
            x: spot[0],
            y: spot[1],
            fromX: spot[0],
            fromY: spot[1],
            visX: spot[0],
            visY: spot[1],
            moveProgress: 1,
            moveDuration: 0.28,
            homeX: spot[0],
            homeY: spot[1],
            defeated: false,
            rawMonsters: patrolGroup,
            leadSpecies: patrolGroup[0].speciesId,
            hasShiny: patrolGroup.some(g => g.shiny),
            patrolTimer: 0.9 + Math.random() * 1.2,
            roomBounds: room,
            aggro: false,
            alertTimer: 0,
            spawnGrace: 0
          });
        }
      }
    });

    return {
      mapSize: MAP_SIZE,
      grid,
      startX,
      startY,
      bossX,
      bossY,
      chests,
      monsters,
      bossEntity,
      fountains
    };
  }


  Object.assign(window._WE, {
    MULTI_SECTOR_CONFIG,
    getRegionSectorCount, getSectorMeta, createRunSeed, buildSectorSeed,
    computeBossEvoStage, generateMap, respawnSectorPatrols, generateTowerFloorDungeon
  });
})();
