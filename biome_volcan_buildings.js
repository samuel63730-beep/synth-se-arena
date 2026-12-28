/* ============================================================================
   BIOME 5 — L'ASCENSION DU VOLCAN CENDRÉ : BÂTIMENTS, ARCHES & PNJ (v75ar)
   100 % vrais sprites pixel-art (fdr_blacksmith, fdr_caves, fdr_dungeon, fdr_interior) :
   - Z1 : Grande Forge extérieure (7×7 + marches bois parvis), enseigne, fumée
          de cheminée & lueur porte permanentes (drawAtmosphere) + Apprenti Forgeron
   - Z1 / Z2 / Z3 / Z5 : Arches de Mine orientées (Nord / Est / Sud) avec lanternes
   - Z5 / Z6 : Grands Portails d'Obsidienne (dgate_open) centrés sur 3 cases
   - Z7 : Autel circulaire du Boss magma_brute (double cercle runique + 4 glyphes)
   - Z8 : Intérieur Grande Forge (murs fwall_*, double haut-fourneau, bacs charbon/trempe,
          enclumes, vitrines, râtelier, établi/cartes, étagères, table, couchettes,
          Maître-Forgeron Brann & Cheffe Prospectrice Ysolde animés)
   ============================================================================ */
(() => {
  "use strict";
  const WE = (window._WE = window._WE || {});
  const VH = WE._volcanRenderHelpers;
  if (!VH) return;

  const T_WALL    = WE.T_WALL    !== undefined ? WE.T_WALL    : 2;
  const T_ALTAR   = WE.T_ALTAR   !== undefined ? WE.T_ALTAR   : 7;
  const T_PASSAGE = WE.T_PASSAGE !== undefined ? WE.T_PASSAGE : 9;
  const T       = WE.TILE_PX || 32;
  const { spr, sprClean, drawGlow, drawShadow, osc, drawVolcanFloor, isWall } = VH;

  function inRect(c, r, b) {
    return Boolean(b && c >= b.x0 && c <= b.x1 && r >= b.y0 && r <= b.y1);
  }

  /* 1. PNJ PIXEL-ART ANIMÉS (FORGERON, PROSPECTRICE, APPRENTI) */
  function drawVolcanNpc(ctx, sx, sy, npc, t) {
    const bob = Math.sin((t || 0) * 3.1 + npc.x * 1.7 + npc.y * 0.9) > 0.35 ? -1 : 0;
    const x = Math.round(sx + 6), y = Math.round(sy - 4 + bob);
    drawShadow(ctx, sx + 16, sy + 27, 9, 3.8, 0.38);

    if (npc.role === "smith") {
      // Maître-Forgeron Brann : tablier cuir brun, barbe rousse, marteau de forge
      ctx.fillStyle = "#1c1315"; ctx.fillRect(x + 2, y + 25, 6, 5); ctx.fillRect(x + 12, y + 25, 6, 5); // bottes
      ctx.fillStyle = "#5c3422"; ctx.fillRect(x + 2, y + 13, 16, 13); // tablier
      ctx.fillStyle = "#8c5234"; ctx.fillRect(x + 5, y + 14, 10, 10);
      ctx.fillStyle = "#b45309"; ctx.fillRect(x + 1, y + 11, 18, 4);  // épaules/tunique
      ctx.fillStyle = "#f1c29b"; ctx.fillRect(x + 4, y + 3, 12, 9);   // visage
      ctx.fillStyle = "#1c1315"; ctx.fillRect(x + 6, y + 6, 2, 2); ctx.fillRect(x + 12, y + 6, 2, 2); // yeux
      ctx.fillStyle = "#9a3412"; ctx.fillRect(x + 3, y + 9, 14, 5);   // barbe rousse
      ctx.fillStyle = "#4a2511"; ctx.fillRect(x + 3, y + 1, 14, 4);   // bandeau/cheveux
      // Marteau tenu à droite
      ctx.fillStyle = "#78350f"; ctx.fillRect(x + 18, y + 12, 3, 12);
      ctx.fillStyle = "#94a3b8"; ctx.fillRect(x + 16, y + 9, 7, 5);
      ctx.fillStyle = "#e2e8f0"; ctx.fillRect(x + 16, y + 9, 7, 2);
    } else if (npc.role === "prospector") {
      // Cheffe Prospectrice Ysolde : chapeau d'exploratrice, cape grenat, lampe chaude
      ctx.fillStyle = "#291c1e"; ctx.fillRect(x + 3, y + 25, 5, 5); ctx.fillRect(x + 12, y + 25, 5, 5);
      ctx.fillStyle = "#7f1d1d"; ctx.fillRect(x + 2, y + 12, 16, 14); // manteau grenat
      ctx.fillStyle = "#b91c1c"; ctx.fillRect(x + 4, y + 13, 12, 11);
      ctx.fillStyle = "#d97706"; ctx.fillRect(x + 2, y + 19, 16, 2);  // ceinture
      ctx.fillStyle = "#f5d0b0"; ctx.fillRect(x + 5, y + 4, 10, 8);   // visage
      ctx.fillStyle = "#1c1315"; ctx.fillRect(x + 6, y + 7, 2, 2); ctx.fillRect(x + 12, y + 7, 2, 2);
      ctx.fillStyle = "#78350f"; ctx.fillRect(x + 1, y + 2, 18, 3);   // bord chapeau
      ctx.fillStyle = "#92400e"; ctx.fillRect(x + 4, y - 2, 12, 5);   // haut chapeau
      // Lanterne ambrée
      ctx.fillStyle = "#3f2e21"; ctx.fillRect(x - 3, y + 14, 5, 7);
      ctx.fillStyle = "#fde047"; ctx.fillRect(x - 2, y + 15, 3, 5);
    } else {
      // Apprenti forgeron / mineur à l'extérieur (Z1) : casque + pelle/pioche
      ctx.fillStyle = "#1e1b24"; ctx.fillRect(x + 3, y + 25, 5, 5); ctx.fillRect(x + 12, y + 25, 5, 5);
      ctx.fillStyle = "#475569"; ctx.fillRect(x + 3, y + 13, 14, 13);
      ctx.fillStyle = "#78350f"; ctx.fillRect(x + 5, y + 15, 10, 10);
      ctx.fillStyle = "#f1c29b"; ctx.fillRect(x + 5, y + 5, 10, 8);
      ctx.fillStyle = "#1c1315"; ctx.fillRect(x + 6, y + 8, 2, 2); ctx.fillRect(x + 12, y + 8, 2, 2);
      ctx.fillStyle = "#b45309"; ctx.fillRect(x + 3, y + 1, 14, 5);   // casque de mineur
      ctx.fillStyle = "#fef08a"; ctx.fillRect(x + 8, y + 2, 4, 3);    // lampe frontale
    }
  }

  /* 2. Z1 — GRANDE FORGE EXTÉRIEURE (7×7 solides + marches bois sur parvis) */
  function drawForgeParvisTile(ctx, sx, sy, r, c, fb) {
    if (!spr(ctx, (r + c) & 1 ? "v5.fstone_1" : "v5.fstone_0", sx, sy, T, T)) {
      ctx.fillStyle = "#4c4d5d"; ctx.fillRect(sx, sy, T, T);
    }
    ctx.fillStyle = "rgba(18, 12, 16, 0.22)";
    ctx.fillRect(sx, sy, T, 1);
    ctx.fillRect(sx, sy, 1, T);
    // Liseré extérieur pavé propre
    ctx.fillStyle = "#32313f";
    if (c === fb.parvisX0) ctx.fillRect(sx, sy, 3, T);
    if (c === fb.parvisX1) ctx.fillRect(sx + T - 3, sy, 3, T);
    if (r === fb.parvisY1) ctx.fillRect(sx, sy + T - 3, T, 3);
    // Tapis de pierre chaude devant les marches de la porte
    if (c >= fb.doorX0 && c <= fb.doorX1 && r >= fb.doorY) {
      ctx.fillStyle = "rgba(251, 146, 60, 0.16)";
      ctx.fillRect(sx + 2, sy, T - 4, T);
      ctx.fillStyle = "rgba(254, 215, 170, 0.18)";
      ctx.fillRect(sx + 4, sy, 2, T);
      ctx.fillRect(sx + T - 6, sy, 2, T);
    }
    return true;
  }

  function drawForgeExtWall(ctx, sx, sy, r, c, t, theme, session) {
    const fb = session && session.landmarks && session.landmarks.forgeBuilding;
    if (!fb || !inRect(c, r, fb)) return false;
    drawVolcanFloor(ctx, sx, sy, r, c, theme, session);
    const ox = c - fb.x0;
    const oy = r - fb.y0;
    if (spr(ctx, `v5.forge_s_${ox}_${oy}`, sx, sy, T, T)) return true;
    ctx.fillStyle = (oy < 3) ? "#b91c1c" : "#6b6e78";
    ctx.fillRect(sx, sy, T, T);
    void t;
    return true;
  }

  /* 3. Z8 — INTÉRIEUR GRANDE FORGE DES CENDRES (murs fwall_* + mobilier riche) */
  function drawZ8GroundTile(ctx, sx, sy, r, c, tile, rc, session) {
    const lm = session && session.landmarks;
    if (!lm) return false;
    drawVolcanFloor(ctx, sx, sy, r, c, "volcan_forge", session);
    if (tile === T_WALL) return true;
    // Tapis rouges décoratifs (fdr_interior int_rug_*)
    if (lm.rugs) {
      for (let i = 0; i < lm.rugs.length; i++) {
        const rg = lm.rugs[i];
        if (!inRect(c, r, rg)) continue;
        const ry = r === rg.y0 ? "t" : (r === rg.y1 ? "b" : "m");
        const rx = c === rg.x0 ? "l" : (c === rg.x1 ? "r" : "m");
        if (!sprClean(ctx, `v5.int_rug_${ry}${rx}`, sx, sy, T, T)) {
          ctx.fillStyle = "#7f1d1d"; ctx.fillRect(sx, sy, T, T);
        }
        return true;
      }
    }
    void rc;
    return true;
  }

  function drawZ8FurnAnchor(ctx, sx, sy, r, c, session) {
    const lm = session && session.landmarks;
    const fur = lm && lm.interiorProps;
    if (!fur) return false;
    for (let i = 0; i < fur.length; i++) {
      const f = fur[i];
      if (f.x === c && f.y === r) {
        if (f.kind === "workbench_maps") {
          sprClean(ctx, "v5.workbench", sx, sy, 96, 64);
          sprClean(ctx, "v5.int_map_a", sx + 10, sy + 16, 26, 20);
          sprClean(ctx, "v5.int_map_b", sx + 42, sy + 14, 26, 20);
          sprClean(ctx, "v5.int_map_c", sx + 66, sy + 20, 22, 16);
        } else if (f.kind === "bunk_pair") {
          sprClean(ctx, "v5.int_bunk_l", sx, sy - 6, 32, 54);
          sprClean(ctx, "v5.int_bunk_r", sx + 32, sy - 6, 32, 54);
        } else if (f.kind === "bunk_alt_pair") {
          sprClean(ctx, "v5.int_bunk_alt_l", sx, sy - 6, 32, 54);
          sprClean(ctx, "v5.int_bunk_alt_r", sx + 32, sy - 6, 32, 54);
        } else if (f.kind === "shelf_pair") {
          sprClean(ctx, "v5.int_shelf_a", sx, sy - 10, 32, 46);
          sprClean(ctx, "v5.int_shelf_b", sx + 32, sy - 10, 32, 46);
        } else if (f.kind === "table_pair") {
          sprClean(ctx, "v5.int_table_l", sx, sy, 32, 32);
          sprClean(ctx, "v5.int_table_r", sx + 32, sy, 32, 32);
        } else {
          const dw = f.w || 32, dh = f.h || 32;
          const ox = f.ox || 0, oy = f.oy || 0;
          sprClean(ctx, "v5." + f.kind, sx + ox, sy + oy, dw, dh);
        }
        return true;
      }
    }
    return false;
  }

  function drawZ8Wall(ctx, sx, sy, r, c, t, nW, sW, wW, eW, session) {
    const splitX = (session && session.landmarks && session.landmarks.woodSplitX) || 13;
    const room = (session && session.landmarks && session.landmarks.room) || { x0: 2, y0: 3, x1: 19, y1: 19 };
    const isInterior = c >= room.x0 && c <= room.x1 && r >= room.y0 && r <= room.y1;

    // Mobilier à empreinte solide (dessiné par-dessus le sol propre de la salle)
    if (isInterior && !(c === splitX && r <= 7)) {
      drawVolcanFloor(ctx, sx, sy, r, c, "volcan_forge", session);
      drawZ8FurnAnchor(ctx, sx, sy, r, c, session);
      void t;
      return true;
    }

    // Cloison basse centrale (pierre/bois)
    if (c === splitX && r >= room.y0 && r <= 7) {
      drawVolcanFloor(ctx, sx, sy, r, c, "volcan_forge", session);
      const key = (r === room.y0) ? "v5.fwall_t" : (r === 7 ? "v5.fwall_b" : "v5.fwall_m");
      if (!spr(ctx, key, sx, sy, T, T)) { ctx.fillStyle = "#5a4232"; ctx.fillRect(sx, sy, T, T); }
      ctx.fillStyle = "rgba(110, 68, 38, 0.22)";
      ctx.fillRect(sx, sy, T, T);
      return true;
    }

    // Vrais murs intérieurs pixel-art fwall_* tout autour de la salle
    const ssW = !session || isWall(session, r + 2, c);
    const hcol = (!wW) ? "l" : (!eW ? "r" : "");
    let k;
    if (!sW) k = "v5.fwall_b" + hcol;
    else if (!ssW) k = "v5.fwall_f" + hcol;
    else if (!nW) k = "v5.fwall_t" + hcol;
    else k = "v5.fwall_m" + hcol;
    if (!spr(ctx, k, sx, sy, T, T)) {
      ctx.fillStyle = c >= splitX ? "#4a3326" : "#2d2a34";
      ctx.fillRect(sx, sy, T, T);
    }
    // Teinte subtilement plus chaude côté quartiers bois
    if (c >= splitX) {
      ctx.fillStyle = "rgba(120, 68, 32, 0.16)";
      ctx.fillRect(sx, sy, T, T);
    } else if (r <= 1) {
      ctx.fillStyle = "rgba(22, 18, 28, 0.28)";
      ctx.fillRect(sx, sy, T, T);
    }
    return true;
  }

  /* 4. ARCHES DE MINE ORIENTÉES & PORTAILS DE CITADELLE (Z1, Z2, Z3, Z5, Z6) */
  function drawMineEntriesAt(ctx, sx, sy, r, c, session) {
    const me = session && session.landmarks && session.landmarks.mineEntries;
    if (!me) return false;
    for (let i = 0; i < me.length; i++) {
      const m = me[i];
      if (m.x === c && m.y === r) {
        if (m.dir === "N") {
          sprClean(ctx, "v5.mine_open", sx - 32, sy - 6, 96, 62);
        } else if (m.dir === "E") {
          // Cadre boisé Est + deux lanternes encadrant la voie ferrée
          ctx.fillStyle = "#3f2616";
          ctx.fillRect(sx + 10, sy - 14, 18, 48);
          ctx.fillStyle = "#181014";
          ctx.fillRect(sx + 16, sy - 8, 16, 40);
          ctx.fillStyle = "#6e4427";
          ctx.fillRect(sx + 8, sy - 18, 22, 7);
          sprClean(ctx, "v5.lantern_l", sx - 16, sy - 20, 34, 38);
          sprClean(ctx, "v5.lantern_l", sx - 16, sy + 14, 34, 38);
        } else {
          sprClean(ctx, "v5.mine_arch", sx - 32, sy - 12, 96, 60);
        }
        return true;
      }
    }
    return false;
  }

  function drawCitadelGateAt(ctx, sx, sy, r, c, session) {
    const cg = session && session.landmarks && session.landmarks.citadelGate;
    if (!cg || cg.x !== c || cg.y !== r) return false;
    sprClean(ctx, "v5.dgate_open", sx - 32, sy - 8, 96, 64);
    return true;
  }

  /* 5. AUTEL DU BOSS Z7 (DOUBLE CERCLE RUNIQUE & 4 GLYPHES) */
  function drawZ7Altar(ctx, sx, sy, r, c, t, session) {
    const alt = (session && session.landmarks && session.landmarks.altarSpot) || { x: 15, y: 13 };
    if (c !== alt.x || r !== alt.y) return false;
    const p = osc(t, 3.2, 1);
    const cx = sx + 16, cy = sy + 16;
    drawGlow(ctx, cx, cy, 82, "255,96,24", 0.34 + 0.14 * p);
    ctx.save();
    ctx.strokeStyle = `rgba(251, 146, 60, ${(0.60 + 0.30 * p).toFixed(2)})`;
    ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.arc(cx, cy, 30, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = `rgba(254, 240, 138, ${(0.45 + 0.30 * p).toFixed(2)})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(cx, cy, 19, 0, Math.PI * 2); ctx.stroke();
    // 4 glyphes cardinaux pulsants
    const ang = (t || 0) * 0.4;
    for (let i = 0; i < 4; i++) {
      const a = ang + i * Math.PI * 0.5;
      const gx = cx + Math.cos(a) * 24.5;
      const gy = cy + Math.sin(a) * 24.5;
      ctx.fillStyle = `rgba(254, 240, 138, ${(0.55 + 0.40 * p).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(gx, gy, 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    return true;
  }

  /* 6. EFFETS ATMOSPHÉRIQUES DES BÂTIMENTS (FUMÉE FORGE, FOURNEAUX, HALO CRATÈRE) */
  function drawBuildingsAtmosphere(rc, theme) {
    const ctx = rc && rc.ctx;
    const session = rc && rc.session;
    if (!ctx || !session) return;
    const camX = rc.camX || 0, camY = rc.camY || 0;
    const W = rc.viewW || 448, H = rc.viewH || 352;
    const t = rc.t || 0;
    const lm = session.landmarks || {};

    if (theme === "volcan_forgerons" && lm.forgeBuilding) {
      const fb = lm.forgeBuilding;
      // Lueur chaleureuse de la double porte + marches
      const dx = (fb.doorX0 + (fb.doorX1 - fb.doorX0 + 1) * 0.5) * T - camX;
      const dy = fb.doorY * T - camY + 12;
      if (dx > -80 && dy > -80 && dx < W + 80 && dy < H + 80) {
        drawGlow(ctx, dx, dy, 54, "251,146,60", 0.30 + 0.08 * osc(t, 5.2, 1));
      }
      // Panache de fumée sortant de la cheminée gauche (et légère brume à droite)
      const chx = (fb.x0 + 1) * T - camX + 16;
      const chy = fb.y0 * T - camY + 4;
      if (chx > -60 && chy > -90 && chx < W + 60 && chy < H + 60) {
        for (let i = 0; i < 5; i++) {
          const cyc = (t * 0.38 + i * 0.20) % 1;
          const px = chx + Math.sin(cyc * 4.8 + i) * 7 + cyc * 12;
          const py = chy - 4 - cyc * 46;
          const rad = 6 + cyc * 13;
          ctx.fillStyle = `rgba(222, 212, 206, ${((1 - cyc) * 0.34).toFixed(2)})`;
          ctx.beginPath(); ctx.arc(px, py, rad, 0, Math.PI * 2); ctx.fill();
        }
      }
    }

    if (theme === "volcan_forge") {
      // Lueurs chaudes des 2 hauts-fourneaux + petit fourneau
      const glowPts = [[7, 4.8, 72], [9, 4.8, 72], [11.5, 9.5, 42]];
      for (let i = 0; i < glowPts.length; i++) {
        const [gx, gy, rad] = glowPts[i];
        drawGlow(ctx, gx * T - camX, gy * T - camY, rad, "251,146,60", 0.28 + 0.10 * osc(t, 6.0, i));
      }
    }

    if (theme === "volcan_crete") {
      const cx = 19.5 * T - camX, cy = 19.5 * T - camY;
      drawGlow(ctx, cx, cy, 340, "255,95,28", 0.14 + 0.05 * osc(t, 2.2, 0));
    }

    if (theme === "volcan_cratere") {
      const cx = 16 * T - camX, cy = 14.5 * T - camY;
      drawGlow(ctx, cx, cy, 290, "255,80,24", 0.16 + 0.06 * osc(t, 2.6, 1));
    }
  }

  /* 6b. ENTRÉES DE GROTTES VOLCANIQUES CREUSÉES DANS LA FALAISE (Z0, Z1, Z4) */
  function drawCaveEntriesWall(ctx, sx, sy, r, c, theme, session) {
    const ces = session && session.landmarks && session.landmarks.caveEntries;
    if (!ces || !ces.length) return false;
    for (let i = 0; i < ces.length; i++) {
      const ce = ces[i];
      const st = ce.style || "ochre";
      const cp = st === "ash" ? "cliff_ash" : (st === "basalt" ? "cliff_basalt" : "cliff_ochre");
      const fb = st === "ash" ? "#7d5b5b" : (st === "basalt" ? "#4f3b3c" : "#8e5136");
      const archKey = "v5.cave_arch_" + st;
      if (r === ce.y - 2 && c >= ce.x - 1 && c <= ce.x + 1) {
        if (!spr(ctx, "v5." + cp + "_m" + ((c & 1) ? "1" : "0"), sx, sy, T, T)) {
          ctx.fillStyle = fb; ctx.fillRect(sx, sy, T, T);
        }
        return true;
      }
      if (r === ce.y - 1 && c >= ce.x - 1 && c <= ce.x + 1) {
        if (!spr(ctx, "v5." + cp + "_l" + ((c & 1) ? "1" : "0"), sx, sy, T, T)) {
          ctx.fillStyle = fb; ctx.fillRect(sx, sy, T, T);
        }
        ctx.save();
        ctx.beginPath();
        ctx.rect(sx, sy, T, T);
        ctx.clip();
        sprClean(ctx, archKey, sx - (c - (ce.x - 1)) * T, sy, T * 3, T * 2);
        ctx.restore();
        return true;
      }
      if (r === ce.y && (c === ce.x - 2 || c === ce.x + 2)) {
        drawVolcanFloor(ctx, sx, sy, r, c, theme, session);
        if (!spr(ctx, "v5." + cp + "_b" + ((c & 1) ? "1" : "0"), sx, sy, T, T)) {
          ctx.fillStyle = fb; ctx.fillRect(sx, sy, T, T);
        }
        return true;
      }
    }
    return false;
  }

  function drawCaveEntriesPassage(ctx, sx, sy, r, c, t, theme, session) {
    const ces = session && session.landmarks && session.landmarks.caveEntries;
    if (!ces || !ces.length) return false;
    void theme;
    for (let i = 0; i < ces.length; i++) {
      const ce = ces[i];
      if (r === ce.y && c >= ce.x - 1 && c <= ce.x + 1) {
        const archKey = "v5.cave_arch_" + (ce.style || "ochre");
        ctx.save();
        ctx.beginPath();
        ctx.rect(sx, sy, T, T);
        ctx.clip();
        sprClean(ctx, archKey, sx - (c - (ce.x - 1)) * T, sy - T, T * 3, T * 2);
        ctx.restore();
        if (c === ce.x) {
          drawGlow(ctx, sx + 16, sy + 14, 18, "251,146,60", 0.16 + 0.08 * osc(t, 3.2, 0));
          const oy = Math.sin((t || 0) * 4.2) * 1.4;
          ctx.save();
          ctx.strokeStyle = `rgba(254, 240, 138, ${(0.72 + 0.22 * osc(t, 3.8, 0)).toFixed(2)})`;
          ctx.lineWidth = 2.2;
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.beginPath();
          ctx.moveTo(sx + 10, sy + 22 + oy);
          ctx.lineTo(sx + 16, sy + 16 + oy);
          ctx.lineTo(sx + 22, sy + 22 + oy);
          ctx.stroke();
          ctx.restore();
        }
        return true;
      }
    }
    return false;
  }

  /* 7. API PUBLIQUE BRANCHÉE SUR BIOME_RENDERERS.volcan */
  WE.VOLCAN_BUILDINGS = {
    VERSION: "V8.0-v75aw",
    drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, theme) {
      const session = rc && rc.session;
      if (theme === "volcan_forge") return drawZ8GroundTile(ctx, sx, sy, r, c, tile, rc, session);
      if (theme === "volcan_forgerons" && session && session.landmarks && session.landmarks.forgeBuilding) {
        const fb = session.landmarks.forgeBuilding;
        if (r === fb.parvisY0 && c >= fb.x0 && c <= fb.x1) {
          drawForgeParvisTile(ctx, sx, sy, r, c, fb);
          // Dessiner le bas du sprite de la forge (marches en bois) par-dessus le parvis pavé
          spr(ctx, `v5.forge_s_${c - fb.x0}_7`, sx, sy, T, T);
          return true;
        }
        if (c >= fb.parvisX0 && c <= fb.parvisX1 && r >= fb.parvisY0 && r <= fb.parvisY1) {
          return drawForgeParvisTile(ctx, sx, sy, r, c, fb);
        }
      }
      return false;
    },
    drawGroundDecal(ctx, sx, sy, r, c, tile, rc, theme) {
      const session = rc && rc.session;
      if (!session) return false;
      const t = (rc && rc.t) || 0;
      const lm = session.landmarks;
      // Arches de mine et portails posés sur tuiles sol/passage
      drawMineEntriesAt(ctx, sx, sy, r, c, session);
      drawCitadelGateAt(ctx, sx, sy, r, c, session);
      // Dessin des PNJ vivants (Z8 Grande Forge, Z1 Parvis)
      if (lm && lm.npcSpots) {
        for (let i = 0; i < lm.npcSpots.length; i++) {
          const np = lm.npcSpots[i];
          if (np.x === c && np.y === r) drawVolcanNpc(ctx, sx, sy, np, t);
        }
      }
      void tile; void theme;
      return false;
    },
    drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, theme, session) {
      if (drawCaveEntriesWall(ctx, sx, sy, r, c, theme, session)) return true;
      if (theme === "volcan_forge") return drawZ8Wall(ctx, sx, sy, r, c, t, nW, sW, wW, eW, session);
      if (theme === "volcan_forgerons") return drawForgeExtWall(ctx, sx, sy, r, c, t, theme, session);
      return false;
    },
    drawWallDecor(ctx, sx, sy, r, c, t, theme, session) {
      drawMineEntriesAt(ctx, sx, sy, r, c, session);
      drawCitadelGateAt(ctx, sx, sy, r, c, session);
      void t; void theme;
    },
    drawWallCanopy() { return false; },
    drawReliefTile(ctx, sx, sy, r, c, tile, rc, theme) {
      const session = rc && rc.session;
      const t = (rc && rc.t) || 0;
      if (tile === T_PASSAGE && drawCaveEntriesPassage(ctx, sx, sy, r, c, t, theme, session)) return true;
      if (theme === "volcan_cratere" && tile === T_ALTAR) return drawZ7Altar(ctx, sx, sy, r, c, t, session);
      return false;
    },
    drawAtmosphere: drawBuildingsAtmosphere
  };
})();
