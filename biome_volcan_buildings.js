/* ============================================================================
   BIOME 5 — L'ASCENSION DU VOLCAN CENDRÉ : BÂTIMENTS & INTÉRIEURS (v75aq — Phase 1)
   100 % vrais sprites pixel-art (fdr_blacksmith, fdr_caves, fdr_dungeon, fdr_interior) :
   - Z0 & Z5 : Bivouacs (tente + brasier animé 8f)
   - Z1 : Grande Forge extérieure (sprite 7×8 complet fdr_blacksmith + fumée) & Arche Mine Est
   - Z3 / Z5 : Arches de Mine & Grand Portail de la Citadelle
   - Z7 : Autel circulaire du Boss magma_brute
   - Z8 : Intérieur chaleureux Grande Forge (hauts-fourneaux, enclumes, vitrines, couchettes, cartes)
   ============================================================================ */
(() => {
  "use strict";
  const WE = (window._WE = window._WE || {});
  const VH = WE._volcanRenderHelpers;
  if (!VH) return;

  const T_WALL    = WE.T_WALL    !== undefined ? WE.T_WALL    : 2;
  const T_CAMP    = WE.T_CAMP    !== undefined ? WE.T_CAMP    : 6;
  const T_ALTAR   = WE.T_ALTAR   !== undefined ? WE.T_ALTAR   : 7;
  const T_PASSAGE = WE.T_PASSAGE !== undefined ? WE.T_PASSAGE : 9;
  const T         = WE.TILE_PX || 32;
  const { ready, spr, sprClean, getBrazF, osc, drawVolcanFloor } = VH;

  function drawGlow(ctx, cx, cy, rad, rgb, a0) {
    const a = Number.isFinite(a0) ? Math.max(0, Math.min(1, a0)) : 0.25;
    ctx.save();
    const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, rad);
    g.addColorStop(0, `rgba(${rgb},${a.toFixed(2)})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /* 1. BIVOUACS VOLCANIQUES (Z0 & Z5 — T_CAMP) */
  function drawCampRelief(ctx, sx, sy, r, c, t) {
    const p = osc(t, 3.6, r + c);
    // Cercle discret au sol
    ctx.save();
    ctx.strokeStyle = `rgba(251, 191, 36, ${(0.28 + 0.18 * p).toFixed(2)})`;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.ellipse(sx + 16, sy + 20, 14, 9, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    // Ombre & tente de toile pourpre
    ctx.fillStyle = "rgba(12, 6, 10, 0.38)";
    ctx.fillRect(sx + 1, sy + 12, 22, 8);
    ctx.fillStyle = "#5c2024";
    ctx.beginPath();
    ctx.moveTo(sx + 11, sy - 6);
    ctx.lineTo(sx + 22, sy + 16);
    ctx.lineTo(sx + 0, sy + 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#923232";
    ctx.beginPath();
    ctx.moveTo(sx + 11, sy - 6);
    ctx.lineTo(sx + 20, sy + 16);
    ctx.lineTo(sx + 11, sy + 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#1d1318";
    ctx.fillRect(sx + 8, sy + 7, 6, 9);
    // Brasier 8 frames à droite de la tente
    drawGlow(ctx, sx + 22, sy + 18, 22, "251,146,60", 0.30 + 0.10 * p);
    sprClean(ctx, "v5.brazier_" + getBrazF(t), sx + 14, sy - 4, 20, 34);
    return true;
  }

  /* 2. Z1 — GRANDE FORGE EXTÉRIEURE (sprite 7×8 complet fdr_blacksmith) */
  function inRect(c, r, b) {
    return Boolean(b && c >= b.x0 && c <= b.x1 && r >= b.y0 && r <= b.y1);
  }

  function drawForgeParvisTile(ctx, sx, sy, r, c, fb) {
    if (!spr(ctx, (r + c) & 1 ? "v5.fstone_1" : "v5.fstone_0", sx, sy, T, T)) {
      ctx.fillStyle = "#4c4d5d"; ctx.fillRect(sx, sy, T, T);
    }
    ctx.fillStyle = "rgba(18, 12, 16, 0.25)";
    ctx.fillRect(sx, sy, T, 1);
    ctx.fillRect(sx, sy, 1, T);
    // Tapis de pierre plus clair devant la porte
    if (c >= fb.doorX0 && c <= fb.doorX1) {
      ctx.fillStyle = "rgba(251, 146, 60, 0.16)";
      ctx.fillRect(sx + 2, sy, T - 4, T);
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
    return true;
  }

  function drawForgeExtCanopy(ctx, sx, sy, r, c, t, theme, session) {
    const fb = session && session.landmarks && session.landmarks.forgeBuilding;
    if (!fb) return false;
    // Lueur chaleureuse de la double porte + fumée qui monte de la cheminée
    if (r === fb.doorY && c === fb.doorX0) {
      drawGlow(ctx, sx + T, sy + 18, 34, "251,146,60", 0.30 + 0.08 * osc(t, 5.2, 1));
      return true;
    }
    if (r === fb.y0 && c === fb.x0 + 1) {
      for (let i = 0; i < 4; i++) {
        const cyc = ((t || 0) * 0.45 + i * 0.25) % 1;
        const px = sx + 14 + Math.sin(cyc * 5 + i) * 6;
        const py = sy - 8 - cyc * 34;
        const rad = 6 + cyc * 10;
        ctx.fillStyle = `rgba(215, 208, 202, ${((1 - cyc) * 0.32).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(px, py, rad, 0, Math.PI * 2); ctx.fill();
      }
      return true;
    }
    return false;
  }

  /* 3. Z8 — INTÉRIEUR GRANDE FORGE DES CENDRES */
  function isZ8Furn(r, c) {
    return (r >= 3 && r <= 5 && c >= 6 && c <= 9) ||
      (r >= 3 && r <= 4 && c >= 3 && c <= 4) ||
      (r >= 3 && r <= 4 && c >= 11 && c <= 12) ||
      (r === 8 && c >= 4 && c <= 5) ||
      (r === 8 && c >= 7 && c <= 8) ||
      (r === 15 && c >= 3 && c <= 4) ||
      (r >= 15 && r <= 16 && c >= 15 && c <= 17) ||
      (r >= 4 && r <= 5 && c >= 17 && c <= 18) ||
      (r >= 7 && r <= 8 && c >= 17 && c <= 18);
  }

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
    return true;
  }

  function drawZ8Wall(ctx, sx, sy, r, c, t, session) {
    const splitX = (session && session.landmarks && session.landmarks.woodSplitX) || 13;
    if (isZ8Furn(r, c)) {
      if (r === 3 && c === 6) {
        sprClean(ctx, "v5.furnace_a", sx, sy - 6, 64, 96);
        drawGlow(ctx, sx + 32, sy + 64, 48, "251,146,60", 0.34 + 0.08 * osc(t, 6.2, 1));
      } else if (r === 3 && c === 8) {
        sprClean(ctx, "v5.furnace_b", sx, sy - 6, 64, 96);
        drawGlow(ctx, sx + 32, sy + 64, 48, "251,146,60", 0.34 + 0.08 * osc(t, 5.8, 2));
      } else if (r === 3 && c === 3) { sprClean(ctx, "v5.case_armor", sx, sy, 64, 64); }
      else if (r === 3 && c === 11) { sprClean(ctx, "v5.case_shield", sx, sy, 64, 64); }
      else if (r === 8 && c === 4) { sprClean(ctx, "v5.anvil_a", sx, sy + 2, 64, 30); }
      else if (r === 8 && c === 7) { sprClean(ctx, "v5.anvil_b", sx, sy + 2, 64, 30); }
      else if (r === 15 && c === 3) { sprClean(ctx, "v5.sword_rack", sx, sy, 64, 32); }
      else if (r === 15 && c === 15) {
        sprClean(ctx, "v5.workbench", sx, sy, 96, 64);
        sprClean(ctx, "v5.int_map_a", sx + 12, sy + 16, 26, 20);
        sprClean(ctx, "v5.int_map_b", sx + 44, sy + 14, 26, 20);
      } else if (r === 4 && c === 17) {
        sprClean(ctx, "v5.int_bunk_l", sx, sy, 32, 54);
        sprClean(ctx, "v5.int_bunk_r", sx + 32, sy, 32, 54);
      } else if (r === 7 && c === 17) {
        sprClean(ctx, "v5.int_bunk_alt_l", sx, sy, 32, 54);
        sprClean(ctx, "v5.int_bunk_alt_r", sx + 32, sy, 32, 54);
      }
      return true;
    }
    // Cloison & murs périphériques
    ctx.fillStyle = c >= splitX ? "#4a3326" : "#2d2a34";
    ctx.fillRect(sx, sy, T, T);
    if (r <= 2) {
      ctx.fillStyle = c >= splitX ? "#634330" : "#423e4c";
      ctx.fillRect(sx, sy + 16, T, 14);
      ctx.fillStyle = "rgba(0,0,0,0.35)";
      ctx.fillRect(sx, sy + T - 3, T, 3);
    }
    return true;
  }

  /* 4. ARCHES DE MINE, PORTAILS DE CITADELLE & AUTEL BOSS Z7 */
  function drawMineEntries(ctx, sx, sy, r, c, theme, session) {
    const me = session && session.landmarks && session.landmarks.mineEntries;
    if (!me) return false;
    for (let i = 0; i < me.length; i++) {
      const m = me[i];
      if (m.x === c && m.y === r) {
        sprClean(ctx, "v5.mine_arch", sx - 8, sy, 68, 56);
        return true;
      }
    }
    return false;
  }

  function drawZ7Altar(ctx, sx, sy, r, c, t, session) {
    const alt = (session && session.landmarks && session.landmarks.altarSpot) || { x: 15, y: 13 };
    if (c !== alt.x || r !== alt.y) return false;
    const p = osc(t, 3.2, 1);
    drawGlow(ctx, sx + 16, sy + 16, 68, "255,96,24", 0.32 + 0.12 * p);
    ctx.save();
    ctx.strokeStyle = `rgba(251, 146, 60, ${(0.55 + 0.30 * p).toFixed(2)})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(sx + 16, sy + 16, 26, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = `rgba(254, 240, 138, ${(0.40 + 0.25 * p).toFixed(2)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(sx + 16, sy + 16, 17, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    return true;
  }

  /* 5. API PUBLIQUE BRANCHÉE SUR BIOME_RENDERERS.volcan */
  WE.VOLCAN_BUILDINGS = {
    VERSION: "V8.0-v75aq",
    drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, theme) {
      const session = rc && rc.session;
      if (theme === "volcan_forge") return drawZ8GroundTile(ctx, sx, sy, r, c, tile, rc, session);
      if (theme === "volcan_forgerons" && session && session.landmarks && session.landmarks.forgeBuilding) {
        const fb = session.landmarks.forgeBuilding;
        if (r === fb.doorY && c >= fb.doorX0 && c <= fb.doorX1) {
          drawVolcanFloor(ctx, sx, sy, r, c, theme, session);
          return spr(ctx, `v5.forge_s_${c - fb.x0}_7`, sx, sy, T, T);
        }
        if (c >= fb.parvisX0 && c <= fb.parvisX1 && r >= fb.parvisY0 && r <= fb.parvisY1) {
          return drawForgeParvisTile(ctx, sx, sy, r, c, fb);
        }
      }
      return false;
    },
    drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, theme, session) {
      if (theme === "volcan_forge") return drawZ8Wall(ctx, sx, sy, r, c, t, session);
      if (theme === "volcan_forgerons") return drawForgeExtWall(ctx, sx, sy, r, c, t, theme, session);
      void nW; void sW; void wW; void eW;
      return false;
    },
    drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, theme, session) {
      if (theme === "volcan_forgerons") return drawForgeExtCanopy(ctx, sx, sy, r, c, t, theme, session);
      void nW; void sW; void wW; void eW;
      return false;
    },
    drawReliefTile(ctx, sx, sy, r, c, tile, rc, theme) {
      const session = rc && rc.session;
      const t = (rc && rc.t) || 0;
      if (tile === T_CAMP) return drawCampRelief(ctx, sx, sy, r, c, t);
      if (theme === "volcan_cratere" && tile === T_ALTAR) return drawZ7Altar(ctx, sx, sy, r, c, t, session);
      if (drawMineEntries(ctx, sx, sy, r, c, theme, session)) return true;
      if (theme === "volcan_citadelle" && tile === T_PASSAGE && r === 1 && c === 19) {
        sprClean(ctx, "v5.dgate_open", sx - 24, sy - 10, 80, 52);
        return true;
      }
      return false;
    }
  };
  void ready; void T_WALL;
})();
