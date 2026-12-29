/* ============================================================================
   TOWER RENDER — RENDU ARCHITECTURAL V8.0 DE LA TOUR D'ÉVEIL (5 PALIERS)
   Enregistre tower_azur, tower_runes, tower_cloitre, tower_basalte et
   tower_celeste dans window._WE.BIOME_RENDERERS en utilisant exclusivement
   les atlas déjà chargés (s8.*, r7.*, v5.* — zéro export PNG supplémentaire).
   ============================================================================ */
(() => {
  "use strict";

  const WE = (window._WE = window._WE || {});
  WE.BIOME_RENDERERS = WE.BIOME_RENDERERS || {};

  const T_FLOOR = WE.T_FLOOR !== undefined ? WE.T_FLOOR : 0;
  const T_PATH = WE.T_PATH !== undefined ? WE.T_PATH : 1;
  const T_WALL = WE.T_WALL !== undefined ? WE.T_WALL : 2;
  const T_HAZARD = WE.T_HAZARD !== undefined ? WE.T_HAZARD : 4;
  const T_BRIDGE = WE.T_BRIDGE !== undefined ? WE.T_BRIDGE : 5;
  const T_CAMP = WE.T_CAMP !== undefined ? WE.T_CAMP : 6;
  const T_ALTAR = WE.T_ALTAR !== undefined ? WE.T_ALTAR : 7;
  const T_FOUNTAIN = WE.T_FOUNTAIN !== undefined ? WE.T_FOUNTAIN : 8;

  const T = (window.MapEngine && window.MapEngine.CONSTANTS && window.MapEngine.CONSTANTS.TILE_PX) || 32;
  const TH = WE._terrainHelpers || {};
  const tileHash = TH.tileHash || ((r, c, s) => {
    let h = ((r * 374761393) ^ (c * 668265263) ^ ((s || 0) * 1442695041)) >>> 0;
    return ((h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0) ^ (h >>> 16)) >>> 0;
  });

  const getAtlas = () => (window.MapEngine && window.MapEngine.SpriteAtlas) || window.SpriteAtlas || null;
  const fr = (ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const osc = (t, spd, ph) => 0.5 + 0.5 * Math.sin((t || 0) * spd + (ph || 0));
  const p9 = (n, s, w, e) => !n && !w ? "tl" : !n && !e ? "tr" : !s && !w ? "bl" : !s && !e ? "br" : !n ? "t" : !s ? "b" : !w ? "l" : !e ? "r" : "c";
  const isWalk = tile => tile !== T_WALL && tile !== T_HAZARD;

  const STRATUM_STYLES = {
    tower_azur: {
      bg: "#070b1e", floorCol: "#1e2e52", pathCol: "#2d4575",
      floorKeys: ["s8.cf_s_0", "s8.cf_s_1", "s8.cf_s_2", "s8.cf_s_3"],
      pathKeys: ["s8.cloud_b_c", "s8.sky_floor_0", "s8.sky_floor_1", "s8.sky_floor_2"],
      hazardPrefix: "s8.ethb_", hazardFrames: 4, hazardRim: "#7dd3fc", hazardBase: "#0a1638",
      wallTop: "#273b66", wallHi: "#7dd3fc", wallFace: "#1c2b4d", wallDark: "#121c36", wallRim: "#0a1126", mortar: "#0e1730",
      trim: "#38bdf8", glowRgb: "56,189,248", rug: "rug_blue",
      pillar: "s8.d_pillar_v", arch: "s8.d_arch_v", statue: "s8.d_angel_v", stair: "s8.d_stair_v",
      banner: "s8.banner_sg_0", braz: "s8.braz_vb_", alc: "s8.alc_vb_", orb: "s8.orb_vb_",
      crests: ["s8.crest_s_0", "s8.crest_s_1", "s8.crest_s_2", "s8.crest_s_3", "s8.crest_s_4"],
      stars: ["s8.star_v_0", "s8.star_v_1", "s8.star_v_2", "s8.star_v_3"],
      runeAnim: "r7.rune_wing_lit_",
      bridgeDeck: "#37558c", bridgeHi: "#bae6fd", bridgeDk: "#172547", bridgeRail: "#38bdf8",
      tint: "rgba(18, 42, 92, 0.10)", moteRgb: "165,228,255", moteKind: "stars"
    },
    tower_runes: {
      bg: "#0b0720", floorCol: "#261f47", pathCol: "#3a2e69",
      floorKeys: ["r7.df_b_0", "r7.df_b_1", "r7.df_b_2", "r7.df_b_3", "r7.df_b_4", "r7.df_b_5", "r7.df_b_6"],
      pathKeys: ["s8.marble_v_c", "r7.rd_fp_0", "r7.rd_fp_1", "r7.rd_fp_2", "r7.rd_fp_3", "r7.rd_fp_4"],
      hazardPrefix: "s8.ethp_", hazardFrames: 4, hazardRim: "#c084fc", hazardBase: "#140933",
      wallTop: "#332863", wallHi: "#c4b5fd", wallFace: "#241b4a", wallDark: "#171133", wallRim: "#0c081f", mortar: "#130d2b",
      trim: "#a855f7", glowRgb: "192,132,252", rug: "rug_dark",
      pillar: "r7.pil_b_3", arch: "r7.darch_b", statue: "s8.d_angel_v", stair: "s8.d_stair_v",
      banner: "s8.banner_sr_0", braz: "s8.braz_vo_", alc: "s8.alc_vo_", orb: "s8.orb_vo_",
      crests: ["s8.crest_s_0", "s8.crest_s_1", "s8.crest_s_2", "s8.crest_s_3", "s8.crest_s_4"],
      stars: ["s8.star_v_0", "s8.star_v_1", "s8.star_v_2", "s8.star_v_3"],
      runeAnim: "r7.rune_tri_lit_",
      bridgeDeck: "#443478", bridgeHi: "#e9d5ff", bridgeDk: "#1c1338", bridgeRail: "#c084fc",
      tint: "rgba(44, 18, 92, 0.14)", moteRgb: "216,180,254", moteKind: "runes"
    },
    tower_cloitre: {
      bg: "#120d1c", floorCol: "#362b42", pathCol: "#4d3e54",
      floorKeys: ["s8.cf_w_0", "s8.cf_w_1", "s8.cf_w_2", "s8.cf_w_3"],
      pathKeys: ["s8.cloud_p_c", "s8.gold_floor_0", "s8.gold_floor_1", "s8.gold_floor_2"],
      hazardPrefix: "s8.ethb_", hazardFrames: 4, hazardRim: "#fde047", hazardBase: "#16102b",
      wallTop: "#4d3e52", wallHi: "#fde68a", wallFace: "#382c3d", wallDark: "#241b29", wallRim: "#120c17", mortar: "#1f1724",
      trim: "#f59e0b", glowRgb: "250,204,21", rug: "rug_red",
      pillar: "s8.d_pillar_w", arch: "s8.d_arch_w", statue: "s8.d_angel_w", stair: "s8.d_stair_w",
      banner: "s8.banner_wg_0", braz: "s8.braz_ro_", alc: "s8.alc_ro_", orb: "s8.orb_vo_",
      crests: ["s8.crest_w_0", "s8.crest_w_1", "s8.crest_w_2", "s8.crest_w_3", "s8.crest_w_4"],
      stars: ["s8.star_r_0", "s8.star_r_1", "s8.star_r_2", "s8.star_r_3"],
      runeAnim: "r7.rune_arch_lit_",
      bridgeDeck: "#6b5046", bridgeHi: "#fef08a", bridgeDk: "#2b1d1c", bridgeRail: "#f59e0b",
      tint: "rgba(92, 54, 18, 0.10)", moteRgb: "254,230,150", moteKind: "gold"
    },
    tower_basalte: {
      bg: "#12080a", floorCol: "#2d2326", pathCol: "#453334",
      floorKeys: ["r7.df_s_0", "r7.df_s_1", "r7.df_s_2", "r7.df_s_3", "r7.df_s_4", "r7.df_s_5", "r7.df_s_6"],
      pathKeys: ["r7.rd_fd_0", "r7.rd_fd_1", "r7.rd_fd_2", "r7.rd_fd_3", "r7.rd_fd_4"],
      hazardPrefix: "v5.dlava_", hazardFrames: 4, hazardRim: "#fb923c", hazardBase: "#421108",
      wallTop: "#3f3030", wallHi: "#f97316", wallFace: "#2b1f21", wallDark: "#1b1315", wallRim: "#0e0809", mortar: "#140d0f",
      trim: "#fb923c", glowRgb: "249,115,22", rug: "rug_red",
      pillar: "r7.pil_s_3", arch: "r7.darch_s", statue: "s8.d_angel_w", stair: "s8.d_stair_w",
      banner: "s8.banner_wr_0", braz: "s8.braz_ro_", alc: "s8.alc_ro_", orb: "s8.orb_vo_",
      crests: ["s8.crest_w_0", "s8.crest_w_1", "s8.crest_w_2", "s8.crest_w_3", "s8.crest_w_4"],
      stars: ["s8.star_r_0", "s8.star_r_1", "s8.star_r_2", "s8.star_r_3"],
      runeAnim: "r7.rune_tri_lit_",
      bridgeDeck: "#57403e", bridgeHi: "#fdba74", bridgeDk: "#241717", bridgeRail: "#f97316",
      tint: "rgba(110, 28, 12, 0.14)", moteRgb: "253,164,88", moteKind: "embers"
    },
    tower_celeste: {
      bg: "#090a24", floorCol: "#252957", pathCol: "#383c75",
      floorKeys: ["s8.marble_r_c", "s8.cf_w_0", "s8.cf_w_2", "s8.cf_s_1"],
      pathKeys: ["s8.cloud_p_c", "s8.gold_floor_0", "s8.cloud_b_c", "s8.sky_floor_0"],
      hazardPrefix: "s8.ethp_", hazardFrames: 4, hazardRim: "#fef08a", hazardBase: "#120c38",
      wallTop: "#33316b", wallHi: "#fef08a", wallFace: "#23214f", wallDark: "#161438", wallRim: "#0b0921", mortar: "#12102e",
      trim: "#fde047", glowRgb: "253,224,71", rug: "rug_blue",
      pillar: "s8.d_pillar_w", arch: "s8.d_arch_w", statue: "s8.d_angel_w", stair: "s8.d_stair_w",
      banner: "s8.banner_wg_0", braz: "s8.braz_vo_", alc: "s8.alc_vo_", orb: "s8.orb_vb_",
      crests: ["s8.crest_w_0", "s8.crest_w_1", "s8.crest_w_2", "s8.crest_w_3", "s8.crest_w_4"],
      stars: ["s8.star_r_0", "s8.star_r_1", "s8.star_r_2", "s8.star_r_3"],
      runeAnim: "r7.rune_wing_lit_",
      bridgeDeck: "#4d468a", bridgeHi: "#fef9c3", bridgeDk: "#1d1842", bridgeRail: "#fde047",
      tint: "rgba(38, 22, 82, 0.08)", moteRgb: "255,244,196", moteKind: "prism"
    }
  };

  let _atlasesRequested = false;

  function ensureLoaded() {
    if (_atlasesRequested) return;
    _atlasesRequested = true;
    try {
      if (window.SanctuaireAtlas && typeof window.SanctuaireAtlas.loadAll === "function") window.SanctuaireAtlas.loadAll();
      if (window.RuinesAtlas && typeof window.RuinesAtlas.loadAll === "function") window.RuinesAtlas.loadAll();
      if (window.VolcanAtlas && typeof window.VolcanAtlas.loadAll === "function") window.VolcanAtlas.loadAll();
    } catch (_e) { /* defensive */ }
  }

  function drawTileKey(ctx, key, dx, dy, dw, dh) {
    const a = getAtlas();
    if (!a || !key) return false;
    if (typeof a.hasTile === "function" && !a.hasTile(key)) return false;
    if (typeof a.drawTile === "function") {
      return Boolean(a.drawTile(ctx, key, Math.round(dx), Math.round(dy), Math.round(dw), Math.round(dh)));
    }
    return false;
  }

  function drawWallFace(ctx, sx, sy, st, nW, wW, eW, r, c) {
    // 2.5D masonry south-facing wall block
    fr(ctx, st.wallRim, sx, sy, T, T);
    fr(ctx, st.wallTop, sx, sy, T, 9);
    fr(ctx, st.wallFace, sx, sy + 9, T, 19);
    fr(ctx, st.wallDark, sx, sy + 28, T, 4);
    // Top bevel highlights
    if (!nW) fr(ctx, st.wallHi, sx, sy, T, 2);
    if (!wW) fr(ctx, st.wallHi, sx, sy, 1.5, 9);
    if (!eW) fr(ctx, st.wallDark, sx + T - 1.5, sy, 1.5, 9);
    // Accent cornice stripe
    fr(ctx, st.trim, sx, sy + 8, T, 1.5);
    // Mortar brick joints
    const off = (r + c) % 2 === 0 ? 0 : 8;
    fr(ctx, st.mortar, sx, sy + 18, T, 1);
    fr(ctx, st.mortar, sx + 7 + (off % 8), sy + 9, 1, 9);
    fr(ctx, st.mortar, sx + 22 - (off % 6), sy + 9, 1, 9);
    fr(ctx, st.mortar, sx + 14 - (off % 5), sy + 18, 1, 10);
    // Base grounding rim
    fr(ctx, st.wallRim, sx, sy + T - 1, T, 1);
  }

  function drawWallCrown(ctx, sx, sy, st, nW, wW, eW) {
    fr(ctx, st.bg, sx, sy, T, T);
    fr(ctx, st.wallDark, sx + (wW ? 0 : 1), sy + (nW ? 0 : 1), T - (wW ? 0 : 1) - (eW ? 0 : 1), T - (nW ? 0 : 1));
    if (!nW) fr(ctx, st.wallHi, sx + (wW ? 0 : 1), sy, T - (wW ? 0 : 1) - (eW ? 0 : 1), 2);
    if (!wW) fr(ctx, st.wallHi, sx, sy, 1.5, T);
    if (!eW) fr(ctx, st.wallRim, sx + T - 1.5, sy, 1.5, T);
  }

  function drawWallDecorSprite(ctx, sx, sy, decor, st, t, r, c) {
    const f4 = Math.floor((t || 0) * 5 + r * 0.4 + c * 0.7) % 4;
    if (decor === "brazier") {
      if (!drawTileKey(ctx, st.braz + f4, sx + 4, sy + 4, 24, 24)) {
        fr(ctx, "#334155", sx + 11, sy + 18, 10, 10);
        fr(ctx, st.trim, sx + 13, sy + 12 + (f4 % 2), 6, 6);
      }
      return;
    }
    if (decor === "banner") {
      drawTileKey(ctx, st.banner, sx + 5, sy - 6, 22, 36);
      return;
    }
    if (decor === "alcove") {
      drawTileKey(ctx, st.alc + f4, sx + 5, sy - 4, 22, 34);
      return;
    }
    if (decor === "crystal") {
      const f8 = Math.floor((t || 0) * 4 + c) % 8;
      if (!drawTileKey(ctx, "r7.crystal_" + f8, sx + 6, sy - 4, 20, 32)) {
        ctx.fillStyle = st.trim;
        ctx.beginPath(); ctx.moveTo(sx + 16, sy + 6); ctx.lineTo(sx + 21, sy + 19); ctx.lineTo(sx + 16, sy + 26); ctx.lineTo(sx + 11, sy + 19); ctx.closePath(); ctx.fill();
      }
      return;
    }
    if (decor === "arch_boss") {
      drawTileKey(ctx, st.arch, sx - 8, sy - 16, 48, 48);
      return;
    }
    if (decor === "statue") {
      drawTileKey(ctx, st.statue, sx + 5, sy - 12, 22, 40);
    }
  }

  function makeRenderer(themeId) {
    const st = STRATUM_STYLES[themeId] || STRATUM_STYLES.tower_azur;

    return {
      skipWallCastShadow: true,
      ensureLoaded,

      drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc) {
        const t = rc.t || 0;
        const h = tileHash(r, c, 91);

        if (tile === T_HAZARD) {
          fr(ctx, st.hazardBase, sx, sy, T, T);
          const f = Math.floor(t * 2.6 + (r + c) * 0.2) % st.hazardFrames;
          const pos = p9(nb[0] === T_HAZARD, nb[1] === T_HAZARD, nb[2] === T_HAZARD, nb[3] === T_HAZARD);
          drawTileKey(ctx, st.hazardPrefix + pos + "_" + f, sx, sy, T, T);
          // Crisp glowing rim adjacent to walkable ground or walls
          if (nb[0] !== T_HAZARD) fr(ctx, st.hazardRim, sx, sy, T, 2);
          if (nb[1] !== T_HAZARD) fr(ctx, st.hazardRim, sx, sy + T - 2, T, 2);
          if (nb[2] !== T_HAZARD) fr(ctx, st.hazardRim, sx, sy, 2, T);
          if (nb[3] !== T_HAZARD) fr(ctx, st.hazardRim, sx + T - 2, sy, 2, T);
          if ((h % 7) === 0) {
            const p = osc(t, 3.2, h);
            ctx.fillStyle = st.hazardPrefix === "v5.dlava_"
              ? `rgba(253, 224, 71, ${(0.35 + 0.45 * p).toFixed(2)})`
              : `rgba(224, 242, 254, ${(0.30 + 0.50 * p).toFixed(2)})`;
            ctx.fillRect(sx + 6 + (h % 18), sy + 6 + ((h >>> 4) % 18), 2, 2);
          }
          return true;
        }

        if (tile === T_BRIDGE) {
          // Draw animated abyss underneath bridge edge
          fr(ctx, st.hazardBase, sx, sy, T, T);
          const f = Math.floor(t * 2.6 + (r + c) * 0.2) % st.hazardFrames;
          drawTileKey(ctx, st.hazardPrefix + "c_" + f, sx, sy, T, T);
          const horiz = (isWalk(nb[2]) && nb[2] !== T_BRIDGE) || (isWalk(nb[3]) && nb[3] !== T_BRIDGE) ||
                        (nb[0] === T_HAZARD || nb[1] === T_HAZARD);
          if (horiz) {
            fr(ctx, st.bridgeDk, sx, sy + 2, T, T - 4);
            fr(ctx, st.bridgeDeck, sx, sy + 4, T, T - 8);
            fr(ctx, st.bridgeHi, sx, sy + 4, T, 1.5);
            for (let px = 4; px < T; px += 8) fr(ctx, st.bridgeDk, sx + px, sy + 4, 1, T - 8);
            if (nb[0] === T_HAZARD) {
              fr(ctx, st.bridgeRail, sx, sy, T, 3);
              fr(ctx, st.bridgeHi, sx, sy, T, 1);
            }
            if (nb[1] === T_HAZARD) {
              fr(ctx, st.bridgeRail, sx, sy + T - 3, T, 3);
              fr(ctx, st.bridgeDk, sx, sy + T - 1, T, 1);
            }
          } else {
            fr(ctx, st.bridgeDk, sx + 2, sy, T - 4, T);
            fr(ctx, st.bridgeDeck, sx + 4, sy, T - 8, T);
            fr(ctx, st.bridgeHi, sx + 4, sy, 1.5, T);
            for (let py = 4; py < T; py += 8) fr(ctx, st.bridgeDk, sx + 4, sy + py, T - 8, 1);
            if (nb[2] === T_HAZARD) {
              fr(ctx, st.bridgeRail, sx, sy, 3, T);
              fr(ctx, st.bridgeHi, sx, sy, 1, T);
            }
            if (nb[3] === T_HAZARD) {
              fr(ctx, st.bridgeRail, sx + T - 3, sy, 3, T);
              fr(ctx, st.bridgeDk, sx + T - 1, sy, 1, T);
            }
          }
          return true;
        }

        if (tile === T_WALL) {
          fr(ctx, st.bg, sx, sy, T, T);
          return true;
        }

        const isPath = tile === T_PATH;
        const pool = isPath ? st.pathKeys : st.floorKeys;
        fr(ctx, isPath ? st.pathCol : st.floorCol, sx, sy, T, T);
        const key = pool[h % pool.length];
        drawTileKey(ctx, key, sx, sy, T, T);
        // Subtle architectural border on path edges next to floor/wall
        if (isPath) {
          ctx.fillStyle = `rgba(${st.glowRgb}, 0.14)`;
          if (nb[0] === T_FLOOR) ctx.fillRect(sx, sy, T, 1.5);
          if (nb[1] === T_FLOOR) ctx.fillRect(sx, sy + T - 1.5, T, 1.5);
          if (nb[2] === T_FLOOR) ctx.fillRect(sx, sy, 1.5, T);
          if (nb[3] === T_FLOOR) ctx.fillRect(sx + T - 1.5, sy, 1.5, T);
        }
        return true;
      },

      drawGroundDecal(ctx, sx, sy, r, c, tile, rc) {
        const sess = rc.session;
        const meta = sess && sess.towerMeta;
        const grid = sess && sess.grid;
        const t = rc.t || 0;

        // Soft cast shadows from N / W / NW walls
        if (grid) {
          const nW = r > 0 && grid[r - 1] && grid[r - 1][c] === T_WALL;
          const wW = c > 0 && grid[r] && grid[r][c - 1] === T_WALL;
          const nwW = r > 0 && c > 0 && grid[r - 1] && grid[r - 1][c - 1] === T_WALL;
          if (nW) { fr(ctx, "rgba(0,0,0,0.34)", sx, sy, T, 5); fr(ctx, "rgba(0,0,0,0.14)", sx, sy + 5, T, 4); }
          if (wW) { fr(ctx, "rgba(0,0,0,0.22)", sx, sy + (nW ? 5 : 0), 4, T - (nW ? 5 : 0)); }
          if (!nW && !wW && nwW) { fr(ctx, "rgba(0,0,0,0.14)", sx, sy, 6, 6); }
        }

        if (!meta) return;

        // Royal 9-slice carpets in start, boss & vault rooms
        if (Array.isArray(meta.rooms)) {
          for (let i = 0; i < meta.rooms.length; i++) {
            const cp = meta.rooms[i].carpet;
            if (!cp || c < cp.x0 || c > cp.x1 || r < cp.y0 || r > cp.y1) continue;
            const pos = p9(r > cp.y0, r < cp.y1, c > cp.x0, c < cp.x1);
            if (!drawTileKey(ctx, "s8." + st.rug + "_" + pos, sx, sy, T, T)) {
              fr(ctx, "rgba(120, 40, 60, 0.55)", sx, sy, T, T);
            }
            if (r === cp.y0) fr(ctx, "rgba(253,224,71,0.45)", sx, sy, T, 1);
            if (r === cp.y1) fr(ctx, "rgba(253,224,71,0.45)", sx, sy + T - 1, T, 1);
            if (c === cp.x0) fr(ctx, "rgba(253,224,71,0.45)", sx, sy, 1, T);
            if (c === cp.x1) fr(ctx, "rgba(253,224,71,0.45)", sx + T - 1, sy, 1, T);
            break;
          }
        }

        // Floor decals (runes, crests, grates, stars)
        const dk = meta.floorDecals && meta.floorDecals[`${c},${r}`];
        if (dk) {
          if (dk === "rune") {
            const f4 = Math.floor(t * 4) % 4;
            drawTileKey(ctx, st.runeAnim + f4, sx + 4, sy + 4, 24, 24);
          } else if (dk === "crest") {
            const ck = st.crests[(r + c) % st.crests.length];
            drawTileKey(ctx, ck, sx + 4, sy + 4, 24, 24);
          } else if (dk === "grate") {
            drawTileKey(ctx, "r7.floor_grate_" + ((r + c) % 6), sx, sy, T, T);
          } else if (dk === "star") {
            const sk = st.stars[(r * 3 + c) % st.stars.length];
            drawTileKey(ctx, sk, sx + 6, sy + 6, 20, 20);
          }
        }

        // Ritual glow ring around Boss Altar tile
        if (sess.bossX >= 0 && sess.bossY >= 0) {
          const dist = Math.hypot(c - sess.bossX, r - sess.bossY);
          if (dist > 0.5 && dist <= 2.3) {
            const p = osc(t, 3.5, dist);
            ctx.save();
            if (meta.isPrismTier) {
              const hue = Math.floor((t * 70 + dist * 60) % 360);
              ctx.fillStyle = `hsla(${hue}, 90%, 65%, ${(0.09 + 0.06 * p).toFixed(2)})`;
            } else if (meta.isBossFloor) {
              ctx.fillStyle = `rgba(250, 204, 21, ${(0.11 + 0.07 * p).toFixed(2)})`;
            } else {
              ctx.fillStyle = `rgba(${st.glowRgb}, ${(0.08 + 0.05 * p).toFixed(2)})`;
            }
            ctx.fillRect(sx, sy, T, T);
            ctx.restore();
          }
        }
      },

      drawReliefTile(ctx, sx, sy, r, c, tile, rc, extra) {
        const t = rc.t || 0;
        const p = osc(t, 4.6, r + c);
        const f4 = Math.floor(t * 4) % 4;

        if (tile === T_CAMP) {
          const canExtract = Boolean(extra && extra.canExtract);
          ctx.save();
          // Runic portal base
          ctx.fillStyle = "rgba(6, 10, 26, 0.62)";
          ctx.beginPath(); ctx.ellipse(sx + 16, sy + 18, 14, 10, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = canExtract ? st.trim : "#64748b";
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(sx + 16, sy + 17, 12.5, 8.5, 0, 0, Math.PI * 2); ctx.stroke();
          if (canExtract) {
            drawTileKey(ctx, "s8.ether_orb_" + f4, sx + 2, sy - 2, 28, 28);
            for (let i = 0; i < 4; i++) {
              const ang = t * 2.2 + i * (Math.PI * 0.5);
              ctx.fillStyle = "#e0f2fe";
              ctx.fillRect(Math.round(sx + 15 + Math.cos(ang) * 11), Math.round(sy + 16 + Math.sin(ang) * 7.5), 2.5, 2.5);
            }
          } else {
            ctx.fillStyle = "rgba(71, 85, 105, 0.35)";
            ctx.beginPath(); ctx.ellipse(sx + 16, sy + 17, 9, 6, 0, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.moveTo(sx + 10, sy + 13); ctx.lineTo(sx + 22, sy + 21); ctx.moveTo(sx + 22, sy + 13); ctx.lineTo(sx + 10, sy + 21); ctx.stroke();
          }
          ctx.restore();
          return true;
        }

        if (tile === T_ALTAR) {
          const unlocked = Boolean(extra && extra.unlocked);
          ctx.save();
          if (unlocked) {
            ctx.fillStyle = `rgba(250, 204, 21, ${(0.20 + 0.16 * p).toFixed(2)})`;
            ctx.beginPath(); ctx.ellipse(sx + 16, sy + 18, 15, 10, 0, 0, Math.PI * 2); ctx.fill();
          }
          if (!drawTileKey(ctx, st.stair, sx - 2, sy - 8, 36, 40)) {
            fr(ctx, "#334155", sx + 4, sy + 2, 24, 28);
          }
          if (!unlocked) {
            ctx.strokeStyle = `rgba(216, 180, 254, ${(0.65 + 0.35 * p).toFixed(2)})`;
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(sx + 6, sy + 6); ctx.lineTo(sx + 26, sy + 26);
            ctx.moveTo(sx + 26, sy + 6); ctx.lineTo(sx + 6, sy + 26);
            ctx.stroke();
          } else {
            const ay = sy + 2 + Math.round(Math.sin(t * 5.2) * 2.2);
            ctx.fillStyle = "#fef08a";
            ctx.beginPath();
            ctx.moveTo(sx + 16, ay - 4); ctx.lineTo(sx + 22, ay + 2);
            ctx.lineTo(sx + 19, ay + 2); ctx.lineTo(sx + 16, ay - 1);
            ctx.lineTo(sx + 13, ay + 2); ctx.lineTo(sx + 10, ay + 2);
            ctx.closePath(); ctx.fill();
          }
          ctx.restore();
          return true;
        }

        if (tile === T_FOUNTAIN) {
          const fObj = extra && extra.fountain;
          const used = Boolean((extra && extra.used) || (fObj && fObj.used));
          const kind = (fObj && fObj.kind) || "fountain";
          ctx.save();
          ctx.fillStyle = "rgba(0,0,0,0.42)";
          ctx.beginPath(); ctx.ellipse(sx + 16, sy + 22, 13, 6, 0, 0, Math.PI * 2); ctx.fill();

          if (kind === "mana") {
            drawTileKey(ctx, used ? "r7.ped_db_0" : ("r7.ped_lb_" + f4), sx + 2, sy + 2, 28, 28);
            if (!used) {
              const bob = Math.round(Math.sin(t * 4.2) * 2);
              drawTileKey(ctx, "s8.orb_vb_" + f4, sx + 8, sy - 6 + bob, 16, 16);
              ctx.fillStyle = `rgba(96, 165, 250, ${(0.25 + 0.20 * p).toFixed(2)})`;
              ctx.beginPath(); ctx.ellipse(sx + 16, sy + 16, 11, 7, 0, 0, Math.PI * 2); ctx.fill();
            }
          } else if (kind === "blessing") {
            drawTileKey(ctx, "s8.d_altar_w_0", sx, sy - 2, 32, 32);
            if (!used) {
              ctx.fillStyle = `rgba(250, 204, 21, ${(0.22 + 0.18 * p).toFixed(2)})`;
              ctx.beginPath(); ctx.ellipse(sx + 16, sy + 16, 13, 8, 0, 0, Math.PI * 2); ctx.fill();
              drawTileKey(ctx, "r7.ped_lg_" + f4, sx + 8, sy - 4, 16, 16);
            } else {
              fr(ctx, "rgba(15, 23, 42, 0.45)", sx + 6, sy + 6, 20, 20);
            }
          } else {
            // Classic crystalline Astral Fountain (returns false to let crisp default draw if wanted? No, enhanced!)
            ctx.fillStyle = used ? "#334155" : "#64748b";
            ctx.beginPath(); ctx.ellipse(sx + 16, sy + 19, 13, 8, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = used ? "#475569" : "#e2e8f0";
            ctx.beginPath(); ctx.ellipse(sx + 16, sy + 17, 12.2, 7.2, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = used ? "#1e293b" : "#0284c7";
            ctx.beginPath(); ctx.ellipse(sx + 16, sy + 17, 9.5, 5.2, 0, 0, Math.PI * 2); ctx.fill();
            if (!used) {
              ctx.fillStyle = "#38bdf8";
              ctx.beginPath(); ctx.ellipse(sx + 16, sy + 16.5, 7.4, 3.8, 0, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = `rgba(224,242,254,${(0.45 + 0.40 * p).toFixed(2)})`;
              ctx.lineWidth = 1.2;
              ctx.beginPath(); ctx.ellipse(sx + 16, sy + 16.5, 4 + p * 3.2, 1.8 + p * 1.4, 0, 0, Math.PI * 2); ctx.stroke();
              const jetH = 5 + Math.sin(t * 7.2) * 1.4;
              fr(ctx, "#bae6fd", sx + 15, sy + 9 - jetH, 2, jetH + 6);
              fr(ctx, "#ffffff", sx + 15, sy + 8 - jetH, 2, 2);
            }
          }
          ctx.restore();
          return true;
        }
        return false;
      },

      drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW) {
        const meta = WE.session && WE.session.towerMeta;
        const isolated = !nW && !sW && !wW && !eW;

        if (isolated) {
          fr(ctx, st.floorCol, sx, sy, T, T);
          ctx.fillStyle = "rgba(0,0,0,0.42)";
          ctx.beginPath(); ctx.ellipse(sx + 16, sy + 26, 11, 4.5, 0, 0, Math.PI * 2); ctx.fill();
          if (!drawTileKey(ctx, st.pillar, sx + 5, sy - 14, 22, 42)) {
            drawWallFace(ctx, sx, sy, st, false, false, false, r, c);
          }
          return true;
        }

        if (!sW) {
          drawWallFace(ctx, sx, sy, st, nW, wW, eW, r, c);
          const decor = meta && meta.wallDecor && meta.wallDecor[`${c},${r}`];
          if (decor) drawWallDecorSprite(ctx, sx, sy, decor, st, t, r, c);
        } else {
          drawWallCrown(ctx, sx, sy, st, nW, wW, eW);
        }
        return true;
      },

      drawWallCanopy(ctx, sx, sy) {
        fr(ctx, st.wallTop, sx, sy, T, 6);
        fr(ctx, st.wallHi, sx, sy, T, 1.5);
        fr(ctx, st.trim, sx, sy + 5, T, 1);
        return true;
      },

      drawAtmosphere(rc) {
        const ctx = rc.ctx;
        const sess = rc.session;
        const viewW = rc.viewW || 448;
        const viewH = rc.viewH || 352;
        const t = rc.t || 0;
        const meta = sess && sess.towerMeta;

        ctx.save();
        // Subtle stratum tint
        fr(ctx, st.tint, 0, 0, viewW, viewH);

        // Soft radial lights on visible braziers, portal, altar & active fountains
        if (meta && Array.isArray(meta.lightSources)) {
          for (let i = 0; i < meta.lightSources.length; i++) {
            const ls = meta.lightSources[i];
            const lx = ls.x * T + 16 - rc.camX;
            const ly = ls.y * T + 16 - rc.camY;
            if (lx < -80 || ly < -80 || lx > viewW + 80 || ly > viewH + 80) continue;
            let rad = 52;
            let col = st.glowRgb;
            let alpha = 0.14;
            if (ls.kind === "brazier") { rad = 46; col = st.moteKind === "embers" ? "251,146,60" : st.glowRgb; alpha = 0.16 + 0.04 * osc(t, 6.2, i); }
            else if (ls.kind === "boss_arch") { rad = 68; col = meta.isBossFloor ? "250,204,21" : st.glowRgb; alpha = 0.20 + 0.05 * osc(t, 3.8, 1); }
            else if (ls.kind === "portal") { rad = 54; col = "56,189,248"; alpha = 0.16 + 0.05 * osc(t, 4.1, 2); }
            else if (ls.kind === "altar") { rad = 60; col = (sess.bossEntity && sess.bossEntity.defeated) ? "250,204,21" : "192,132,252"; alpha = 0.20; }
            else if (ls.kind === "mana") { rad = 48; col = "96,165,250"; alpha = 0.18; }
            else if (ls.kind === "blessing") { rad = 52; col = "250,204,21"; alpha = 0.20; }
            const g = ctx.createRadialGradient(lx, ly, 4, lx, ly, rad);
            g.addColorStop(0, `rgba(${col}, ${alpha.toFixed(2)})`);
            g.addColorStop(1, `rgba(${col}, 0)`);
            ctx.fillStyle = g;
            ctx.fillRect(lx - rad, ly - rad, rad * 2, rad * 2);
          }
        }

        // Ambient floating particles (stratum themed)
        const count = (meta && meta.isPrismTier) ? 26 : 18;
        for (let i = 0; i < count; i++) {
          const seed = i * 97.3;
          const px = ((seed * 13.7 + Math.sin(t * 0.45 + seed) * 26 + viewW) % viewW);
          const py = ((seed * 29.1 - t * (st.moteKind === "embers" ? 20 : 9)) % viewH + viewH) % viewH;
          const a = (0.28 + 0.40 * osc(t, 2.5, seed)).toFixed(2);
          if (meta && meta.isPrismTier && i % 3 === 0) {
            ctx.fillStyle = `hsla(${Math.floor((t * 50 + i * 42) % 360)}, 92%, 74%, ${a})`;
          } else {
            ctx.fillStyle = `rgba(${st.moteRgb}, ${a})`;
          }
          ctx.fillRect(Math.round(px), Math.round(py), i % 4 === 0 ? 3 : 2, i % 4 === 0 ? 3 : 2);
        }

        // Soft edge vignette + golden border pulse on Boss floors (x5)
        const vg = ctx.createRadialGradient(viewW * 0.5, viewH * 0.5, Math.min(viewW, viewH) * 0.34, viewW * 0.5, viewH * 0.5, Math.max(viewW, viewH) * 0.72);
        vg.addColorStop(0, "rgba(0,0,0,0)");
        vg.addColorStop(1, "rgba(4,6,18,0.40)");
        ctx.fillStyle = vg;
        ctx.fillRect(0, 0, viewW, viewH);

        if (meta && meta.isBossFloor) {
          ctx.strokeStyle = `rgba(250, 204, 21, ${(0.24 + 0.14 * osc(t, 2.6, 0)).toFixed(2)})`;
          ctx.lineWidth = 3;
          ctx.strokeRect(1.5, 1.5, viewW - 3, viewH - 3);
        }
        ctx.restore();
      }
    };
  }

  Object.keys(STRATUM_STYLES).forEach(id => {
    WE.BIOME_RENDERERS[id] = makeRenderer(id);
  });
})();
