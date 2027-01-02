/* ============================================================================
   CARREFOUR DES HORIZONS — MODULE BIOMES & TRANSITIONS (V8.0-v83u)
   Rendu 100 % raccord aux vraies tuiles et palettes Z0 des 8 biomes, avec
   transitions alpha organiques multi-couches, dalles progressives et décors
   étagés (léger → intermédiaire → dense) sans aucune coupure rectiligne.
   ============================================================================ */
window.VillageHubBiomesRender = (() => {
  "use strict";

  const ME = (typeof window !== "undefined" && window.MapEngine) ? window.MapEngine : null;
  const MR = (typeof window !== "undefined" && window.MapRenderer)
    ? window.MapRenderer
    : ((ME && typeof ME.getMapRenderer === "function") ? ME.getMapRenderer() : null);

  function drawAtlas(g, key, dx, dy, dw, dh, opts) {
    if (!key) return false;
    if (MR && typeof MR.drawAtlasSprite === "function") return MR.drawAtlasSprite(g, key, dx, dy, dw, dh, opts);
    const atlas = (ME && ME.SpriteAtlas) || (typeof window !== "undefined" ? window.SpriteAtlas : null);
    if (!atlas || (typeof atlas.isReady === "function" && !atlas.isReady(key))) return false;
    if (typeof atlas.drawTile === "function" && atlas.drawTile(g, key, dx, dy, dw, dh, opts)) return true;
    return typeof atlas.draw === "function" ? Boolean(atlas.draw(g, key, dx, dy, dw, dh, opts)) : false;
  }

  function hash2(x, y) {
    return (((x * 374761393 + y * 668265263) ^ (x * y * 1274126177)) >>> 0) % 256;
  }

  function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }

  // Palettes thématiques alignées sur les vraies zones Z0 des 8 biomes
  const STYLES = {
    prairie:    { roadBase: "#cbb17c", roadAlt: "#be9f6a", roadEdge: "#4ade80", post: "#5c3418", gateColor: "rgba(134,239,172,0.50)", gateDeep: "rgba(22,101,52,0.82)",  lightIn: "rgba(187,247,208,0.34)", lightMid: "rgba(74,222,128,0.14)",  pillBorder: "#4ade80", pillText: "#dcfce7" },
    foret:      { roadBase: "#5a4632", roadAlt: "#4b3827", roadEdge: "#34d399", post: "#2e1f14", gateColor: "rgba(16,185,129,0.50)",  gateDeep: "rgba(6,78,59,0.86)",    lightIn: "rgba(110,231,183,0.32)", lightMid: "rgba(16,185,129,0.14)",  pillBorder: "#34d399", pillText: "#d1fae5" },
    marais:     { roadBase: "#564d3b", roadAlt: "#463e2f", roadEdge: "#84cc16", post: "#262319", gateColor: "rgba(132,204,22,0.46)",  gateDeep: "rgba(42,60,22,0.88)",   lightIn: "rgba(190,242,100,0.28)", lightMid: "rgba(101,163,13,0.14)",  pillBorder: "#84cc16", pillText: "#ecfccb" },
    desert:     { roadBase: "#d8aa62", roadAlt: "#c7974f", roadEdge: "#f59e0b", post: "#6e4726", gateColor: "rgba(245,158,11,0.52)",  gateDeep: "rgba(146,64,14,0.86)",  lightIn: "rgba(253,224,71,0.32)",  lightMid: "rgba(245,158,11,0.14)",  pillBorder: "#f59e0b", pillText: "#fef3c7" },
    volcan:     { roadBase: "#8f6b5f", roadAlt: "#6f5048", roadEdge: "#f97316", post: "#3d2622", gateColor: "rgba(249,115,22,0.54)",  gateDeep: "rgba(92,32,26,0.90)",   lightIn: "rgba(251,146,60,0.46)",  lightMid: "rgba(220,38,38,0.20)",   pillBorder: "#fb923c", pillText: "#ffedd5" },
    glacier:    { roadBase: "#a9c5dc", roadAlt: "#92b4d0", roadEdge: "#bae6fd", post: "#385673", gateColor: "rgba(125,211,252,0.52)", gateDeep: "rgba(28,74,112,0.84)",  lightIn: "rgba(186,230,253,0.42)", lightMid: "rgba(56,189,248,0.18)",  pillBorder: "#38bdf8", pillText: "#e0f2fe" },
    ruines:     { roadBase: "#dcd2bc", roadAlt: "#c8bda4", roadEdge: "#e2c275", post: "#6e6350", gateColor: "rgba(226,194,117,0.48)", gateDeep: "rgba(58,48,34,0.88)",   lightIn: "rgba(253,230,138,0.38)", lightMid: "rgba(217,178,96,0.16)",  pillBorder: "#e2c275", pillText: "#fef3c7" },
    sanctuaire: { roadBase: "#2b4269", roadAlt: "#1e3252", roadEdge: "#facc15", post: "#13233d", gateColor: "rgba(125,211,252,0.48)", gateDeep: "rgba(15,28,54,0.90)",   lightIn: "rgba(254,240,138,0.44)", lightMid: "rgba(96,165,250,0.18)",  pillBorder: "#facc15", pillText: "#fefce8" }
  };

  // Matières de transition organiques entre la place pavée, la pelouse et chaque biome Z0
  const BLEND_CFG = {
    prairie:    { spillA: "118,174,78",  spillB: "194,174,116", plazaDust: "114,168,78",  edgeDark: "66,94,38",   edgeAcc: "#86efac", fog: "rgba(38,94,48,0.62)",  stoneTint: "#d5cfa8" },
    foret:      { spillA: "42,88,52",    spillB: "88,68,46",    plazaDust: "54,102,58",   edgeDark: "26,48,30",   edgeAcc: "#34d399", fog: "rgba(12,48,36,0.74)",  stoneTint: "#b4bda9" },
    marais:     { spillA: "72,82,46",    spillB: "58,64,38",    plazaDust: "82,92,50",    edgeDark: "36,42,24",   edgeAcc: "#84cc16", fog: "rgba(32,48,22,0.78)",  stoneTint: "#a9af96" },
    desert:     { spillA: "218,176,104", spillB: "198,150,82",  plazaDust: "214,168,96",  edgeDark: "138,92,38",  edgeAcc: "#f59e0b", fog: "rgba(146,84,32,0.64)", stoneTint: "#dfc696" },
    volcan:     { spillA: "148,96,72",   spillB: "98,66,58",    plazaDust: "128,84,64",   edgeDark: "52,28,24",   edgeAcc: "#f97316", fog: "rgba(68,26,22,0.82)",  stoneTint: "#a69288" },
    glacier:    { spillA: "212,232,248", spillB: "168,202,228", plazaDust: "198,224,246", edgeDark: "70,108,142", edgeAcc: "#bae6fd", fog: "rgba(28,74,112,0.68)", stoneTint: "#d4e4f2" },
    ruines:     { spillA: "184,170,142", spillB: "148,136,112", plazaDust: "198,184,146", edgeDark: "74,64,48",   edgeAcc: "#e2c275", fog: "rgba(62,52,38,0.78)",  stoneTint: "#d4cbb4" },
    sanctuaire: { spillA: "32,76,104",   spillB: "56,92,138",   plazaDust: "140,186,232", edgeDark: "22,38,68",   edgeAcc: "#facc15", fog: "rgba(16,32,62,0.80)",  stoneTint: "#c4cee0" }
  };

  // Couleurs des 4 poteaux directionnels de la place centrale (Ruines harmonisé calcaire/or)
  const SIGN_LABELS = [
    { colors: ["#4ade80", "#84cc16"], dirs: [-1, -1] }, // NO : Prairie & Marais
    { colors: ["#34d399", "#f59e0b"], dirs: [1, 1] },   // NE : Forêt & Désert
    { colors: ["#fb923c", "#e2c275"], dirs: [-1, 0] },  // SO : Volcan & Ruines
    { colors: ["#38bdf8", "#facc15"], dirs: [1, 0] }    // SE : Glacier & Sanctuaire
  ];

  // Rendu d'une tuile brute Z0 authentique pour chaque biome (0 clé factice)
  function drawBiomeRawTile(g, id, tx, ty, isLane, TILE, depth01, px, py) {
    const h = hash2(tx * 11 + 5, ty * 13 + 7);
    const d = clamp01(depth01);

    if (id === "prairie") {
      if (isLane) {
        if (!drawAtlas(g, h % 2 ? "b1.dirt_a" : "b1.dirt_b", px, py, TILE, TILE)) {
          g.fillStyle = h % 2 ? "#c7aa74" : "#d1b57e"; g.fillRect(px, py, TILE, TILE);
        }
        if (h % 5 === 0) drawAtlas(g, h % 2 ? "b1.pebble_a" : "b1.pebble_b", px + (h % 12), py + ((h >> 2) % 12), 18, 18);
      } else {
        if (!drawAtlas(g, h % 2 ? "b1.grass_a" : "b1.grass_b", px, py, TILE, TILE)) {
          if (!drawAtlas(g, "village.grass", px, py, TILE, TILE)) {
            g.fillStyle = h % 2 ? "#62a13e" : "#6db047"; g.fillRect(px, py, TILE, TILE);
          }
        }
        if (h % 4 === 0) {
          const fl = ["b1.flower_y", "b1.flower_p", "b1.flower_b", "b1.flower_w"][h % 4];
          drawAtlas(g, fl, px + 4 + (h % 10), py + 4 + ((h >> 3) % 10), 16, 16);
        }
      }
      return;
    }

    if (id === "foret") {
      if (isLane) {
        if (!drawAtlas(g, h % 2 ? "f2.dirt_a" : "f2.dirt_b", px, py, TILE, TILE)) {
          g.fillStyle = h % 2 ? "#5a4632" : "#4b3827"; g.fillRect(px, py, TILE, TILE);
        }
        g.fillStyle = "rgba(16,185,129,0.06)"; g.fillRect(px, py, TILE, TILE);
      } else {
        if (!drawAtlas(g, h % 2 ? "f2.floor_a" : "f2.floor_b", px, py, TILE, TILE)) {
          g.fillStyle = h % 2 ? "#1f5a38" : "#184c2f"; g.fillRect(px, py, TILE, TILE);
        }
        if (h % 5 === 0) drawAtlas(g, h % 2 ? "f2.fern_a" : "f2.fern_b", px + 4 + (h % 8), py + 4 + ((h >> 2) % 8), 20, 20);
        else if (h % 7 === 0) drawAtlas(g, "f2.flower_y", px + 8, py + 8, 16, 16);
        else if (h % 9 === 0) drawAtlas(g, "f2.shroom_p1", px + 6, py + 10, 16, 16);
      }
      return;
    }

    if (id === "marais") {
      if (!drawAtlas(g, h % 2 ? "m3.floor_a" : "m3.floor_b", px, py, TILE, TILE)) {
        g.fillStyle = h % 2 ? "#3b4728" : "#313c21"; g.fillRect(px, py, TILE, TILE);
      }
      if (isLane) {
        if (d < 0.45) {
          // Dalles humides / pierres de gué près de la place
          g.fillStyle = "rgba(42,50,28,0.22)"; g.fillRect(px, py, TILE, TILE);
          drawAtlas(g, h % 2 ? "m3.step_a" : "m3.step_b", px, py, TILE, TILE);
          if (h % 3 === 0) drawAtlas(g, "m3.pebble_a", px + 6, py + 8, 16, 16);
        } else {
          // Caillebotis de bois vieilli en approchant du marais profond
          if (!drawAtlas(g, h % 2 ? "m3.wood_a" : "m3.wood_b", px, py, TILE, TILE)) {
            g.fillStyle = h % 2 ? "#564532" : "#493a29"; g.fillRect(px, py, TILE, TILE);
          }
          g.fillStyle = "rgba(38,44,24,0.22)"; g.fillRect(px, py, TILE, TILE);
          g.fillStyle = "rgba(24,20,14,0.28)"; g.fillRect(px, py, TILE, 2); g.fillRect(px, py + TILE - 2, TILE, 2);
        }
      } else {
        if (h % 4 === 0) drawAtlas(g, "m3.tuft_0", px + 5 + (h % 6), py + 6 + ((h >> 2) % 6), 18, 18);
        else if (h % 5 === 0) drawAtlas(g, "m3.pebble_a", px + 6, py + 8, 16, 16);
        if (h % 3 === 0) {
          g.fillStyle = "rgba(58,82,36,0.34)";
          g.beginPath(); g.ellipse(px + 10 + (h % 12), py + 12 + ((h >> 2) % 10), 8, 4.5, 0, 0, Math.PI * 2); g.fill();
          g.fillStyle = "rgba(163,210,98,0.16)";
          g.fillRect(px + 8 + (h % 10), py + 11 + ((h >> 2) % 9), 5, 1.5);
        }
      }
      return;
    }

    if (id === "desert") {
      if (isLane) {
        if (!drawAtlas(g, h % 2 ? "d4.ochre_0" : "d4.ochre_1", px, py, TILE, TILE)) {
          g.fillStyle = h % 2 ? "#d8aa62" : "#c7974f"; g.fillRect(px, py, TILE, TILE);
        }
        g.fillStyle = "rgba(254,243,199,0.10)"; g.fillRect(px, py, TILE, TILE);
      } else {
        const k = h % 5 === 0 ? "d4.gsand_" + (h % 2) : "d4.sand_" + (h % 4);
        if (!drawAtlas(g, k, px, py, TILE, TILE)) {
          g.fillStyle = h % 2 ? "#d1a65b" : "#dfb971"; g.fillRect(px, py, TILE, TILE);
        }
        if (h % 5 === 0) drawAtlas(g, h % 2 ? "d4.peb_a" : "d4.peb_b", px + 6, py + 8, 16, 16);
        else if (h % 8 === 0) drawAtlas(g, "d4.flw_gold", px + 8, py + 8, 16, 16);
      }
      return;
    }

    if (id === "volcan") {
      if (isLane) {
        const k = d < 0.50 ? "v5.ash_rose_" + (h % 3) : "v5.ash_plat_" + (h % 3);
        if (!drawAtlas(g, k, px, py, TILE, TILE)) {
          g.fillStyle = d < 0.50 ? "#8f6b5f" : "#6b5552"; g.fillRect(px, py, TILE, TILE);
        }
        if (d > 0.40 && h % 4 === 0) {
          g.fillStyle = "rgba(249,115,22,0.22)";
          g.fillRect(px + 6 + (h % 14), py + 8 + ((h >> 2) % 12), 4, 2);
          g.fillStyle = "rgba(253,224,71,0.26)";
          g.fillRect(px + 7 + (h % 14), py + 8 + ((h >> 2) % 12), 2, 1);
        }
      } else {
        const k = d < 0.55
          ? (h % 2 ? "v5.warm_soil_" + (h % 3) : "v5.ochre_mesa_" + (h % 4))
          : (h % 2 ? "v5.dark_soil_" + (h % 3) : "v5.basalt_" + (h % 4));
        if (!drawAtlas(g, k, px, py, TILE, TILE)) {
          g.fillStyle = d < 0.55 ? "#9e6248" : "#443233"; g.fillRect(px, py, TILE, TILE);
        }
        if (h % 4 === 0) drawAtlas(g, "v5.pebble_ash_" + (h % 4), px + 6 + (h % 8), py + 6 + ((h >> 2) % 8), 16, 16);
        if (d > 0.50 && h % 5 === 0) {
          g.fillStyle = "rgba(234,88,12,0.34)";
          g.fillRect(px + 8 + (h % 12), py + 10 + ((h >> 2) % 10), 5, 1.5);
          g.fillStyle = "rgba(253,224,71,0.36)";
          g.fillRect(px + 10 + (h % 12), py + 10 + ((h >> 2) % 10), 2, 1);
        }
      }
      return;
    }

    if (id === "glacier") {
      if (isLane) {
        const k = d < 0.50 ? "g6.f_frost_" + (h % 4) : "g6.f_ice_" + (h % 4);
        if (!drawAtlas(g, k, px, py, TILE, TILE)) {
          g.fillStyle = d < 0.50 ? "#b8d4ea" : "#9bc6e5"; g.fillRect(px, py, TILE, TILE);
        }
        if (d > 0.35 && h % 5 === 0) drawAtlas(g, "g6.snow_speck_" + (h % 4), px + 8, py + 8, 16, 16);
      } else {
        const k = h % 2 ? "g6.snow_" + (h % 4) : "g6.f_snow_" + (h % 4);
        if (!drawAtlas(g, k, px, py, TILE, TILE)) {
          g.fillStyle = h % 2 ? "#cfe7f7" : "#bcdbf0"; g.fillRect(px, py, TILE, TILE);
        }
        if (h % 4 === 0) drawAtlas(g, "g6.snow_drift_" + (h % 4), px + 6, py + 8, 20, 20);
        else if (h % 3 === 0) drawAtlas(g, "g6.snow_speck_" + (h % 4), px + 8, py + 8, 16, 16);
      }
      return;
    }

    if (id === "ruines") {
      // 100 % Z0 ruines_portique : calcaire doré, dalle antique & mousse émeraude (0 violet)
      if (isLane) {
        const lk = h % 3 === 0 ? "r7.sol_light_c" : (h % 2 ? "r7.sol_plaza_c" : "r7.rd_fg_0");
        if (!drawAtlas(g, lk, px, py, TILE, TILE)) {
          g.fillStyle = h % 2 ? "#dcd2bc" : "#c8bda4"; g.fillRect(px, py, TILE, TILE);
        }
        g.fillStyle = "rgba(250,240,210,0.08)"; g.fillRect(px, py, TILE, TILE);
      } else {
        const fk = h % 3 === 0 ? "r7.sol_warm_c" : (h % 2 ? "r7.w_cf_0" : "r7.rc_fw_0");
        if (!drawAtlas(g, fk, px, py, TILE, TILE)) {
          g.fillStyle = h % 2 ? "#cfc4ab" : "#bfb49b"; g.fillRect(px, py, TILE, TILE);
        }
        if (h % 4 === 0) drawAtlas(g, h % 2 ? "r7.pebble_0" : "r7.rubble_0", px + 6 + (h % 8), py + 6 + ((h >> 2) % 8), 18, 18);
        if (h % 3 === 0) {
          g.fillStyle = "rgba(62,118,64,0.34)";
          g.fillRect(px + (h % 18) + 2, py + ((h >> 2) % 18) + 2, 6, 4);
          g.fillRect(px + (h % 16) + 5, py + ((h >> 2) % 16) + 5, 4, 3);
        }
      }
      return;
    }

    // sanctuaire : Z0 sanctuaire_parvis (sarcelle féérique, nuages azur & reflets or)
    if (isLane) {
      const sk = h % 4 === 0 ? "s8.cf_w_" + (h % 4) : (h % 2 ? "s8.cloud_b_c" : "s8.sky_floor_" + (h % 3));
      if (!drawAtlas(g, sk, px, py, TILE, TILE)) {
        g.fillStyle = h % 2 ? "#2b4269" : "#223659"; g.fillRect(px, py, TILE, TILE);
      }
      g.fillStyle = "rgba(250,204,21,0.06)"; g.fillRect(px, py, TILE, TILE);
    } else {
      const sfk = h % 4 === 0 ? "s8.cf_s_" + (h % 4) : (h % 2 ? "s8.egb_teal_c" : "s8.egb_cyan_c");
      if (!drawAtlas(g, sfk, px, py, TILE, TILE)) {
        g.fillStyle = h % 2 ? "#17334b" : "#1e4058"; g.fillRect(px, py, TILE, TILE);
      }
      if (h % 5 === 0) drawAtlas(g, "s8.flw_b_" + (h % 4), px + 6, py + 8, 18, 18);
      else if (h % 7 === 0) drawAtlas(g, "s8.bmush_s_" + (h % 4), px + 6, py + 8, 18, 18);
    }
  }

  // Construit le masque organique (plaza progressive + pelouses ondulées, portail plein 100 %)
  function buildOrganicMask(road, ox, oy, ow, oh, TILE) {
    const mc = document.createElement("canvas");
    mc.width = ow; mc.height = oh;
    const m = mc.getContext("2d");
    const e = road.enclave;
    const gr = road.gateRect;
    const t0 = road.triggers[0], t1 = road.triggers[1];

    // 1. Base de dégradé longitudinal depuis l'intérieur de la place jusqu'au portail
    if (road.dir === "west") {
      const edgeX = 7 * TILE - ox;
      const grad = m.createLinearGradient(edgeX + 1.15 * TILE, 0, edgeX - 1.65 * TILE, 0);
      grad.addColorStop(0, "rgba(255,255,255,0)");
      grad.addColorStop(0.42, "rgba(255,255,255,0.48)");
      grad.addColorStop(0.78, "rgba(255,255,255,0.88)");
      grad.addColorStop(1, "rgba(255,255,255,1)");
      m.fillStyle = grad;
      m.fillRect(0, 0, ow, oh);
      // Pleine opacité garantie sur la moitié profonde + gateRect
      m.fillStyle = "#fff";
      m.fillRect(0, 0, Math.max(0, edgeX - 1.55 * TILE), oh);
      // Lobes organiques qui avancent doucement vers la place (casse toute ligne droite)
      for (let i = 0; i < 8; i++) {
        const hh = hash2(i * 19 + 3, e.y0 * 7 + 11);
        const ly = (e.y0 + 0.15 + (i / 7) * (e.y1 - e.y0 + 0.7)) * TILE - oy;
        const isLaneY = (ly + oy) >= t0[1] * TILE && (ly + oy) <= (t1[1] + 1) * TILE;
        const lx = edgeX + (isLaneY ? 0.35 : -0.15) * TILE + ((hh % 18) - 9);
        const rx = 20 + (hh % 18), ry = 16 + ((hh >> 2) % 12);
        const rg = m.createRadialGradient(lx, ly, 2, lx, ly, rx);
        rg.addColorStop(0, `rgba(255,255,255,${isLaneY ? 0.56 : 0.40})`);
        rg.addColorStop(1, "rgba(255,255,255,0)");
        m.save(); m.translate(lx, ly); m.scale(1, ry / rx); m.fillStyle = rg; m.beginPath(); m.arc(0, 0, rx, 0, Math.PI * 2); m.fill(); m.restore();
      }
      // Fondu doux des flancs Nord/Sud dans la pelouse
      m.globalCompositeOperation = "destination-in";
      const topIn = (e.y0 + 0.05) * TILE - oy;
      const botIn = (e.y1 + 0.95) * TILE - oy;
      const vy = m.createLinearGradient(0, 0, 0, oh);
      vy.addColorStop(0, "rgba(255,255,255,0)");
      vy.addColorStop(clamp01((topIn + 14) / oh), "rgba(255,255,255,1)");
      vy.addColorStop(clamp01((botIn - 14) / oh), "rgba(255,255,255,1)");
      vy.addColorStop(1, "rgba(255,255,255,0)");
      m.fillStyle = vy; m.fillRect(0, 0, ow, oh);
      // Protéger la route pure dans gateRect à 100 %
      m.globalCompositeOperation = "source-over";
      m.fillStyle = "#fff";
      m.fillRect(gr.x0 * TILE - ox, gr.y0 * TILE - oy, (gr.x1 - gr.x0 + 1) * TILE, (gr.y1 - gr.y0 + 1) * TILE);
    } else if (road.dir === "east") {
      const edgeX = 21 * TILE - ox;
      const grad = m.createLinearGradient(edgeX - 1.15 * TILE, 0, edgeX + 1.65 * TILE, 0);
      grad.addColorStop(0, "rgba(255,255,255,0)");
      grad.addColorStop(0.42, "rgba(255,255,255,0.48)");
      grad.addColorStop(0.78, "rgba(255,255,255,0.88)");
      grad.addColorStop(1, "rgba(255,255,255,1)");
      m.fillStyle = grad;
      m.fillRect(0, 0, ow, oh);
      m.fillStyle = "#fff";
      m.fillRect(Math.min(ow, edgeX + 1.55 * TILE), 0, ow, oh);
      for (let i = 0; i < 8; i++) {
        const hh = hash2(i * 17 + 9, e.y0 * 11 + 5);
        const ly = (e.y0 + 0.15 + (i / 7) * (e.y1 - e.y0 + 0.7)) * TILE - oy;
        const isLaneY = (ly + oy) >= t0[1] * TILE && (ly + oy) <= (t1[1] + 1) * TILE;
        const lx = edgeX - (isLaneY ? 0.35 : -0.15) * TILE + ((hh % 18) - 9);
        const rx = 20 + (hh % 18), ry = 16 + ((hh >> 2) % 12);
        const rg = m.createRadialGradient(lx, ly, 2, lx, ly, rx);
        rg.addColorStop(0, `rgba(255,255,255,${isLaneY ? 0.56 : 0.40})`);
        rg.addColorStop(1, "rgba(255,255,255,0)");
        m.save(); m.translate(lx, ly); m.scale(1, ry / rx); m.fillStyle = rg; m.beginPath(); m.arc(0, 0, rx, 0, Math.PI * 2); m.fill(); m.restore();
      }
      m.globalCompositeOperation = "destination-in";
      const topIn = (e.y0 + 0.05) * TILE - oy;
      const botIn = (e.y1 + 0.95) * TILE - oy;
      const vy = m.createLinearGradient(0, 0, 0, oh);
      vy.addColorStop(0, "rgba(255,255,255,0)");
      vy.addColorStop(clamp01((topIn + 14) / oh), "rgba(255,255,255,1)");
      vy.addColorStop(clamp01((botIn - 14) / oh), "rgba(255,255,255,1)");
      vy.addColorStop(1, "rgba(255,255,255,0)");
      m.fillStyle = vy; m.fillRect(0, 0, ow, oh);
      m.globalCompositeOperation = "source-over";
      m.fillStyle = "#fff";
      m.fillRect(gr.x0 * TILE - ox, gr.y0 * TILE - oy, (gr.x1 - gr.x0 + 1) * TILE, (gr.y1 - gr.y0 + 1) * TILE);
    } else {
      // south (Ruines & Sanctuaire)
      const edgeY = 22 * TILE - oy;
      const grad = m.createLinearGradient(0, edgeY - 1.15 * TILE, 0, edgeY + 1.65 * TILE);
      grad.addColorStop(0, "rgba(255,255,255,0)");
      grad.addColorStop(0.42, "rgba(255,255,255,0.48)");
      grad.addColorStop(0.78, "rgba(255,255,255,0.88)");
      grad.addColorStop(1, "rgba(255,255,255,1)");
      m.fillStyle = grad;
      m.fillRect(0, 0, ow, oh);
      m.fillStyle = "#fff";
      m.fillRect(0, Math.min(oh, edgeY + 1.55 * TILE), ow, oh);
      for (let i = 0; i < 8; i++) {
        const hh = hash2(e.x0 * 13 + 7, i * 23 + 3);
        const lx = (e.x0 + 0.15 + (i / 7) * (e.x1 - e.x0 + 0.7)) * TILE - ox;
        const isLaneX = (lx + ox) >= t0[0] * TILE && (lx + ox) <= (t1[0] + 1) * TILE;
        const ly = edgeY - (isLaneX ? 0.35 : -0.15) * TILE + ((hh % 16) - 8);
        const rx = 18 + (hh % 14), ry = 20 + ((hh >> 2) % 16);
        const rg = m.createRadialGradient(lx, ly, 2, lx, ly, ry);
        rg.addColorStop(0, `rgba(255,255,255,${isLaneX ? 0.56 : 0.40})`);
        rg.addColorStop(1, "rgba(255,255,255,0)");
        m.save(); m.translate(lx, ly); m.scale(rx / ry, 1); m.fillStyle = rg; m.beginPath(); m.arc(0, 0, ry, 0, Math.PI * 2); m.fill(); m.restore();
      }
      m.globalCompositeOperation = "destination-in";
      const leftIn = (e.x0 + 0.05) * TILE - ox;
      const rightIn = (e.x1 + 0.95) * TILE - ox;
      const vx = m.createLinearGradient(0, 0, ow, 0);
      vx.addColorStop(0, "rgba(255,255,255,0)");
      vx.addColorStop(clamp01((leftIn + 14) / ow), "rgba(255,255,255,1)");
      vx.addColorStop(clamp01((rightIn - 14) / ow), "rgba(255,255,255,1)");
      vx.addColorStop(1, "rgba(255,255,255,0)");
      m.fillStyle = vx; m.fillRect(0, 0, ow, oh);
      m.globalCompositeOperation = "source-over";
      m.fillStyle = "#fff";
      m.fillRect(gr.x0 * TILE - ox, gr.y0 * TILE - oy, (gr.x1 - gr.x0 + 1) * TILE, (gr.y1 - gr.y0 + 1) * TILE);
    }
    return mc;
  }

  // Dalles pavées du Carrefour qui s'espacent et se patinent sur ~2.4 tuiles dans chaque biome
  function drawProgressiveSteppingStones(g, road, TILE) {
    const id = road.id;
    const bc = BLEND_CFG[id] || BLEND_CFG.prairie;
    const stone = (sx, sy, sw, sh, blendAmt, rot) => {
      g.save();
      g.translate(Math.round(sx + sw * 0.5), Math.round(sy + sh * 0.5));
      if (rot) g.rotate(rot);
      const hw = sw * 0.5, hh = sh * 0.5;
      g.fillStyle = "rgba(42,36,28,0.28)";
      g.fillRect(-hw + 1, -hh + 1.5, sw, sh);
      g.fillStyle = blendAmt > 0.55 ? bc.stoneTint : "#d4c8ae";
      g.fillRect(-hw, -hh, sw, sh);
      if (blendAmt > 0.15) {
        g.fillStyle = `rgba(${bc.plazaDust},${(blendAmt * 0.36).toFixed(2)})`;
        g.fillRect(-hw, -hh, sw, sh);
      }
      g.fillStyle = "rgba(255,252,240,0.34)";
      g.fillRect(-hw + 1, -hh, Math.max(1, sw - 2), 1.5);
      g.restore();
    };
    // Dalles rangées du seuil (0..0.7T) → mi-chemin (0.8..1.6T) → éparses (1.7..2.4T)
    const stones = [
      // Seuil proche (d = -0.15 .. 0.65)
      [-2, -23, 13, 13, 0.10, 0.02], [-4, -4, 14, 13, 0.08, -0.02], [-1, 12, 13, 12, 0.12, 0.03],
      [13, -18, 12, 11, 0.24, -0.04], [14, 2, 12, 12, 0.26, 0.02], [16, 17, 10, 10, 0.32, -0.03],
      // Mi-chemin (d = 0.8 .. 1.6)
      [29, -14, 10, 10, 0.45, 0.06], [31, 4, 11, 9, 0.48, -0.05], [44, -6, 9, 9, 0.60, 0.07], [46, 13, 8, 8, 0.62, -0.06],
      // Pierres éparses (d = 1.7 .. 2.4)
      [60, -10, 7, 7, 0.78, 0.10], [68, 7, 6, 6, 0.84, -0.08]
    ];
    const scatter = (fx, fy, i) => {
      if (id === "prairie") { g.fillStyle = i % 2 ? "#f9a8d4" : "#fef08a"; g.fillRect(fx, fy, 2, 2); g.fillStyle = "#4d7c0f"; g.fillRect(fx + 3, fy + 2, 2, 3); }
      else if (id === "foret") { g.fillStyle = i % 2 ? "#78350f" : "#34d399"; g.fillRect(fx, fy, 3, 2); g.fillStyle = "#166534"; g.fillRect(fx + 4, fy + 2, 3, 2); }
      else if (id === "marais") { g.fillStyle = "rgba(77,124,15,0.40)"; g.beginPath(); g.ellipse(fx, fy, 5, 3, 0, 0, Math.PI * 2); g.fill(); }
      else if (id === "desert") { g.fillStyle = "rgba(234,192,116,0.52)"; g.fillRect(fx - 3, fy, 8, 2); g.fillStyle = "rgba(180,126,56,0.34)"; g.fillRect(fx + 1, fy + 3, 4, 1.5); }
      else if (id === "volcan") { g.fillStyle = "rgba(148,96,72,0.44)"; g.beginPath(); g.ellipse(fx, fy, 5, 3, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = "#4b3835"; g.fillRect(fx + 2, fy + 1, 2.5, 2); }
      else if (id === "glacier") { g.fillStyle = "rgba(236,248,255,0.68)"; g.beginPath(); g.ellipse(fx, fy, 5.5, 3, 0, 0, Math.PI * 2); g.fill(); }
      else if (id === "ruines") { g.fillStyle = "#c8bda4"; g.fillRect(fx, fy, 4, 3); g.fillStyle = "rgba(62,118,64,0.45)"; g.fillRect(fx + 4, fy + 2, 3, 2); }
      else { g.fillStyle = "rgba(250,204,21,0.54)"; g.fillRect(fx, fy, 2, 2); g.fillStyle = "rgba(125,211,252,0.44)"; g.fillRect(fx + 4, fy + 2, 2, 2); }
    };

    if (road.dir === "west" || road.dir === "east") {
      const sgn = road.dir === "west" ? -1 : 1;
      const ex = road.dir === "west" ? 7 * TILE : 21 * TILE;
      const my = (road.triggers[0][1] + 1) * TILE;
      // Douce poussière de biome qui remonte jusque ~1.6 tuile sur la place
      const pg = g.createLinearGradient(ex + sgn * 8, my, ex - sgn * 52, my);
      pg.addColorStop(0, `rgba(${bc.plazaDust},0.34)`);
      pg.addColorStop(1, `rgba(${bc.plazaDust},0)`);
      g.fillStyle = pg;
      g.fillRect(sgn < 0 ? ex - 8 : ex - 52, my - TILE - 8, 60, TILE * 2 + 16);
      stones.forEach(([d, oy, w, h, b, rot]) => stone(sgn < 0 ? ex - d - w : ex + d, my + oy, w, h, b, rot * sgn));
      for (let i = 0; i < 12; i++) {
        const hh = hash2(ex + i * 13, my + i * 17);
        scatter(ex - sgn * ((hh % 50) - 8), my - 28 + (hh % 56), i);
      }
    } else {
      const mx = (road.triggers[0][0] + 1) * TILE;
      const ey = 22 * TILE;
      const pg = g.createLinearGradient(mx, ey + 8, mx, ey - 52);
      pg.addColorStop(0, `rgba(${bc.plazaDust},0.34)`);
      pg.addColorStop(1, `rgba(${bc.plazaDust},0)`);
      g.fillStyle = pg;
      g.fillRect(mx - TILE - 8, ey - 52, TILE * 2 + 16, 60);
      stones.forEach(([d, oy, w, h, b, rot]) => stone(mx + oy, ey + d, h, w, b, rot));
      for (let i = 0; i < 12; i++) {
        const hh = hash2(mx + i * 15, ey + i * 11);
        scatter(mx - 28 + (hh % 56), ey - ((hh % 50) - 8), i);
      }
    }
  }

  // Fondu brumeux progressif à l'extrémité de chaque route (gateRect)
  function drawGateFade(g, road, TILE) {
    const gr = road.gateRect, bc = BLEND_CFG[road.id] || BLEND_CFG.prairie, st = STYLES[road.id] || STYLES.prairie;
    const x = gr.x0 * TILE, y = gr.y0 * TILE, w = (gr.x1 - gr.x0 + 1) * TILE, h = (gr.y1 - gr.y0 + 1) * TILE;
    const grad = road.dir === "west" ? g.createLinearGradient(x + w, y, x, y)
      : road.dir === "east" ? g.createLinearGradient(x, y, x + w, y)
      : g.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, "rgba(0,0,0,0)");
    grad.addColorStop(0.58, bc.fog);
    grad.addColorStop(1, st.gateDeep);
    g.fillStyle = grad;
    g.fillRect(x, y, w, h);
  }

  // Appelée APRÈS le pavage de la place : fusion organique + dalles progressives + fondu de sortie
  function drawBlendedBiomeZone(g, road, TILE, hub) {
    const e = road.enclave, gr = road.gateRect;
    const t0 = road.triggers[0], t1 = road.triggers[1];
    let xMin, xMax, yMin, yMax;
    if (road.dir === "west") {
      xMin = 0; xMax = (7 + 1.55) * TILE;
      yMin = Math.max(0, (e.y0 - 0.9) * TILE);
      yMax = Math.min(hub.H * TILE, (e.y1 + 1.9) * TILE);
    } else if (road.dir === "east") {
      xMin = (21 - 1.55) * TILE; xMax = hub.W * TILE;
      yMin = Math.max(0, (e.y0 - 0.9) * TILE);
      yMax = Math.min(hub.H * TILE, (e.y1 + 1.9) * TILE);
    } else {
      xMin = Math.max(0, (e.x0 - 0.9) * TILE);
      xMax = Math.min(hub.W * TILE, (e.x1 + 1.9) * TILE);
      yMin = (22 - 1.55) * TILE; yMax = hub.H * TILE;
      // Ne pas déborder sur la rambarde du Belvédère (x=12..15)
      if (e.x1 < 12) xMax = Math.min(xMax, 11.9 * TILE);
      if (e.x0 > 15) xMin = Math.max(xMin, 16.1 * TILE);
    }
    const ox = Math.floor(xMin), oy = Math.floor(yMin);
    const ow = Math.max(1, Math.ceil(xMax - ox)), oh = Math.max(1, Math.ceil(yMax - oy));

    const tmp = document.createElement("canvas");
    tmp.width = ow; tmp.height = oh;
    const tc = tmp.getContext("2d");
    tc.imageSmoothingEnabled = false;

    const tx0 = Math.floor(ox / TILE), tx1 = Math.floor((ox + ow - 1) / TILE);
    const ty0 = Math.floor(oy / TILE), ty1 = Math.floor((oy + oh - 1) / TILE);
    for (let ty = ty0; ty <= ty1; ty++) {
      for (let tx = tx0; tx <= tx1; tx++) {
        let isLane, depth01;
        if (road.dir === "west") {
          isLane = ty >= t0[1] && ty <= t1[1];
          depth01 = clamp01((7 - (tx + 0.5)) / 6.0);
        } else if (road.dir === "east") {
          isLane = ty >= t0[1] && ty <= t1[1];
          depth01 = clamp01(((tx + 0.5) - 21) / 6.0);
        } else {
          isLane = tx >= t0[0] && tx <= t1[0];
          depth01 = clamp01(((ty + 0.5) - 22) / 6.0);
        }
        drawBiomeRawTile(tc, road.id, tx, ty, isLane, TILE, depth01, tx * TILE - ox, ty * TILE - oy);
      }
    }

    const mask = buildOrganicMask(road, ox, oy, ow, oh, TILE);
    tc.globalCompositeOperation = "destination-in";
    tc.drawImage(mask, 0, 0);
    tc.globalCompositeOperation = "source-over";

    g.drawImage(tmp, ox, oy);
    drawProgressiveSteppingStones(g, road, TILE);
    drawGateFade(g, road, TILE);
  }

  // Normalise les 6 emplacements de décor en { near, mid, deep } du bord de la place vers le fond
  function getOrderedSlots(road) {
    const ft = road.frameTop, fb = road.frameBot;
    if (road.dir === "south") {
      return { nearT: ft[0], midT: ft[1], deepT: ft[2], nearB: fb[0], midB: fb[1], deepB: fb[2] };
    }
    return { nearT: ft[2], midT: ft[1], deepT: ft[0], nearB: fb[2], midB: fb[1], deepB: fb[0] };
  }

  // Décors thématiques étagés (léger en near → intermédiaire en mid → dense en deep)
  function drawBiomeProps(g, road, TILE, tSec, brFrame, stFrame) {
    const f4 = Math.floor(tSec * 5) % 4;
    const f5 = Math.floor(tSec * 4) % 5;
    const f8 = Math.floor(tSec * 6) % 8;
    const put = (key, pt, w, h, ox, oy) => {
      if (!pt) return;
      drawAtlas(g, key, pt[0] * TILE + (ox || 0), pt[1] * TILE + (oy || 0), w, h);
    };
    const { nearT, midT, deepT, nearB, midB, deepB } = getOrderedSlots(road);

    if (road.id === "prairie") {
      return [
        { y: (nearT[1] + 0.92) * TILE, draw: () => put("b1.vil_sign_l", nearT, 28, 28, 2, 2) },
        { y: (nearB[1] + 0.92) * TILE, draw: () => { put("b1.flower_y", nearB, 22, 22, 1, 8); put("b1.flower_p", nearB, 20, 20, 11, 10); } },
        { y: (midT[1] + 0.92) * TILE,  draw: () => put("b1.bush_a", midT, 32, 32, 0, 2) },
        { y: (midB[1] + 0.92) * TILE,  draw: () => put("village.garden_tree_blossom", midB, 38, 54, -3, -24) },
        { y: (deepT[1] + 0.92) * TILE, draw: () => put("b1.tree_a", deepT, 38, 56, -3, -26) },
        { y: (deepB[1] + 0.92) * TILE, draw: () => put("b1.tree_b", deepB, 38, 56, -3, -26) }
      ];
    }
    if (road.id === "foret") {
      return [
        { y: (nearT[1] + 0.92) * TILE, draw: () => { put("f2.fern_a", nearT, 24, 24, 2, 6); put("f2.flower_y", nearT, 18, 18, 13, 12); } },
        { y: (nearB[1] + 0.92) * TILE, draw: () => put("f2.bush_grn_a", nearB, 32, 32, 0, 2) },
        { y: (midT[1] + 0.92) * TILE,  draw: () => put("f2.menhir_a", midT, 24, 48, 4, -16) },
        { y: (midB[1] + 0.92) * TILE,  draw: () => { put("f2.bush_grn_b", midB, 30, 30, 0, 2); put("f2.shroom_p1", midB, 18, 18, 14, 14); } },
        { y: (deepT[1] + 0.92) * TILE, draw: () => put("f2.tree_grn_a", deepT, 38, 56, -3, -26) },
        { y: (deepB[1] + 0.92) * TILE, draw: () => put("f2.tree_blu_a", deepB, 38, 56, -3, -26) }
      ];
    }
    if (road.id === "marais") {
      return [
        { y: (nearT[1] + 0.92) * TILE, draw: () => { put("m3.areed_" + (f4 % 3), nearT, 24, 24, 0, 6); put("village.water_lily_a", nearT, 20, 20, 12, 12); } },
        { y: (nearB[1] + 0.92) * TILE, draw: () => { put("m3.rock_a", nearB, 32, 24, 0, 6); put("m3.tuft_0", nearB, 18, 18, 14, 12); } },
        { y: (midT[1] + 0.92) * TILE,  draw: () => put("m3.stump_a", midT, 32, 16, 0, 12) },
        { y: (midB[1] + 0.92) * TILE,  draw: () => put("m3.brazier_" + f4, midB, 24, 48, 4, -18) },
        { y: (deepT[1] + 0.92) * TILE, draw: () => put("m3.tree_tall_a", deepT, 48, 64, -8, -32) },
        { y: (deepB[1] + 0.92) * TILE, draw: () => put("m3.tree_wide_a", deepB, 48, 48, -8, -18) }
      ];
    }
    if (road.id === "desert") {
      return [
        { y: (nearT[1] + 0.92) * TILE, draw: () => put("d4b.col_gold", nearT, 24, 36, 4, -6) },
        { y: (nearB[1] + 0.92) * TILE, draw: () => put("d4b.stall_jars", nearB, 32, 25, 0, 5) },
        { y: (midT[1] + 0.92) * TILE,  draw: () => { put("d4.cactus_ta", midT, 24, 36, 4, -6); put("d4.flw_gold", midT, 16, 16, 14, 14); } },
        { y: (midB[1] + 0.92) * TILE,  draw: () => put("d4b.tbraz_" + f4, midB, 24, 44, 4, -14) },
        { y: (deepT[1] + 0.92) * TILE, draw: () => put("d4.palm_a", deepT, 44, 44, -6, -14) },
        { y: (deepB[1] + 0.92) * TILE, draw: () => put("d4.spire_a", deepB, 24, 48, 4, -18) }
      ];
    }
    if (road.id === "volcan") {
      return [
        { y: (nearT[1] + 0.92) * TILE, draw: () => { put("v5.rock_ash_0", nearT, 22, 22, 2, 8); put("v5.rock_0", nearT, 18, 18, 13, 12); } },
        { y: (nearB[1] + 0.92) * TILE, draw: () => put("v5.banner_" + f4, nearB, 24, 46, 4, -16) },
        { y: (midT[1] + 0.92) * TILE,  draw: () => put("v5.pedestal_fire_" + f4, midT, 26, 26, 3, 4) },
        { y: (midB[1] + 0.92) * TILE,  draw: () => put("v5.rc_braz_" + f8, midB, 24, 48, 4, -18) },
        { y: (deepT[1] + 0.92) * TILE, draw: () => put("v5.cone_ash_" + f4, deepT, 28, 28, 2, 2) },
        { y: (deepB[1] + 0.92) * TILE, draw: () => { put("v5.boulder_a", deepB, 34, 34, -1, -2); put("v5.lavapot_ash_" + f4, deepB, 22, 22, 10, 10); } }
      ];
    }
    if (road.id === "glacier") {
      return [
        { y: (nearT[1] + 0.92) * TILE, draw: () => put("g6.hsign_a", nearT, 32, 32, 0, 0) },
        { y: (nearB[1] + 0.92) * TILE, draw: () => put("g6.lamp_1", nearB, 22, 44, 5, -14) },
        { y: (midT[1] + 0.92) * TILE,  draw: () => { put("g6.bush_snow_0", midT, 22, 22, 1, 8); put("g6.snow_rock_0", midT, 20, 20, 12, 10); } },
        { y: (midB[1] + 0.92) * TILE,  draw: () => put("g6.brazier_" + f8, midB, 22, 44, 5, -14) },
        { y: (deepT[1] + 0.92) * TILE, draw: () => put("g6.pine_round_a", deepT, 38, 38, -3, -8) },
        { y: (deepB[1] + 0.92) * TILE, draw: () => put("g6.cry_tall_" + f4, deepB, 24, 48, 4, -18) }
      ];
    }
    if (road.id === "ruines") {
      // Z0 ruines_portique : calcaire doré, lanternes de cité, stèles & arbres émeraude
      return [
        { y: (nearT[1] + 0.92) * TILE, draw: () => put("r7.sol_lantern_l", nearT, 32, 32, 0, -2) },
        { y: (nearB[1] + 0.92) * TILE, draw: () => put("r7.sol_mono_1", nearB, 32, 32, 0, -2) },
        { y: (midT[1] + 0.92) * TILE,  draw: () => put("r7.c_brazier_w_" + f8, midT, 22, 44, 5, -14) },
        { y: (midB[1] + 0.92) * TILE,  draw: () => put("r7.pil_w_md", midB, 24, 48, 4, -18) },
        { y: (deepT[1] + 0.92) * TILE, draw: () => put("r7.pil_w_3", deepT, 26, 52, 3, -22) },
        { y: (deepB[1] + 0.92) * TILE, draw: () => { put("r7.em_tree_a", deepB, 38, 56, -3, -26); put("r7.rc_banner_g_" + f5, deepB, 20, 40, -10, -10); } }
      ];
    }
    // sanctuaire (Z0 sanctuaire_parvis : sarcelle féérique, bleu nuit & or)
    return [
      { y: (nearT[1] + 0.92) * TILE, draw: () => { put("s8.lantern_vt_" + (stFrame % 4), nearT, 20, 20, 6, 4); put("s8.flw_b_0", nearT, 18, 18, 13, 13); } },
      { y: (nearB[1] + 0.92) * TILE, draw: () => { put("s8.d_stele_v_0", nearB, 22, 44, 5, -14); put("s8.bmush_s_0", nearB, 18, 18, 14, 14); } },
      { y: (midT[1] + 0.92) * TILE,  draw: () => put("s8.braz_rb_" + f4, midT, 24, 24, 4, 4) },
      { y: (midB[1] + 0.92) * TILE,  draw: () => { put("s8.d_pillar_v", midB, 22, 54, 5, -24); put("s8.braz_rg_" + f4, midB, 18, 18, 14, 12); } },
      { y: (deepT[1] + 0.92) * TILE, draw: () => put("s8.d_angel_v", deepT, 26, 50, 3, -20) },
      { y: (deepB[1] + 0.92) * TILE, draw: () => put("s8.bt_blue_" + (Math.floor(tSec * 2) % 5), deepB, 46, 60, -7, -30) }
    ];
  }

  // Épaules de portail en bout de route alignées sur les clés Z0 de chaque biome
  function drawBiomeGateFrame(g, road, TILE, tSec) {
    const gr = road.gateRect, id = road.id, f4 = Math.floor(tSec * 5) % 4;
    const isS = road.dir === "south", isW = road.dir === "west";
    const ax = isS ? (gr.x0 - 0.9) * TILE : (isW ? 0.1 * TILE : 26.8 * TILE);
    const bx = isS ? (gr.x1 + 1.0) * TILE : ax;
    const ay = isS ? (gr.y0 - 0.1) * TILE : (gr.y0 - 0.85) * TILE;
    const by = isS ? ay : (gr.y1 + 0.65) * TILE;
    const put = (k, x, y, w, h) => drawAtlas(g, k, x, y, w, h);
    const shoulder = (x, y, idx) => {
      if (id === "prairie") { put(idx ? "b1.tree_b" : "b1.tree_a", x - 4, y - 22, 38, 56); }
      else if (id === "foret") { put(idx ? "f2.tree_blu_a" : "f2.tree_grn_a", x - 4, y - 22, 40, 56); }
      else if (id === "marais") { put(idx ? "m3.tree_wide_a" : "m3.tree_tall_a", x - 8, idx ? y - 14 : y - 28, 48, idx ? 48 : 64); }
      else if (id === "desert") { put(idx ? "d4.spire_a" : "d4.palm_a", x - (idx ? -4 : 6), y - 16, idx ? 26 : 44, idx ? 50 : 44); }
      else if (id === "volcan") {
        put(idx ? "v5.rock_ash_0" : "v5.boulder_a", x + (idx ? 4 : 0), y + (idx ? 8 : 0), idx ? 26 : 34, idx ? 26 : 34);
      } else if (id === "glacier") {
        put(idx ? "g6.cry_tall_" + f4 : "g6.pine_round_a", x + (idx ? 4 : -2), y - 16, idx ? 26 : 38, idx ? 48 : 38);
      } else if (id === "ruines") {
        put(idx ? "r7.em_tree_b" : "r7.pil_w_3", x + (idx ? -4 : 2), y - 22, idx ? 38 : 26, idx ? 56 : 52);
      } else {
        put(idx ? "s8.bt_blue_" + (Math.floor(tSec * 2) % 5) : "s8.d_pillar_v", x + (idx ? -8 : 4), y - (idx ? 28 : 22), idx ? 46 : 22, idx ? 60 : 54);
      }
    };
    const items = [
      { y: ay + (isS ? 32 : 24), draw: () => shoulder(ax, ay, 0) },
      { y: by + 32, draw: () => shoulder(bx, by, 1) }
    ];
    if (id === "volcan") {
      const gx = isS ? (gr.x0 + 1) * TILE : (isW ? 0.35 * TILE : 27.65 * TILE);
      const gy = isS ? (gr.y1 + 0.5) * TILE : (gr.y0 + 1) * TILE;
      items.push({
        y: gy - 18,
        draw: () => {
          const p = 0.20 + 0.08 * Math.sin(tSec * 3.8);
          g.fillStyle = `rgba(249,115,22,${p.toFixed(2)})`;
          g.beginPath(); g.ellipse(gx, gy, isS ? 26 : 12, isS ? 12 : 26, 0, 0, Math.PI * 2); g.fill();
        }
      });
    }
    return items;
  }

  // Particules locales propres à chaque accès de biome (Ruines : poussières dorées & touche azur)
  function drawLocalBiomeEffects(g, ROADS, TILE, tSec) {
    g.save();
    for (const r of ROADS) {
      const x0 = r.enclave.x0 * TILE, y0 = r.enclave.y0 * TILE;
      const w = (r.enclave.x1 - r.enclave.x0 + 1) * TILE;
      const h = (r.enclave.y1 - r.enclave.y0 + 1) * TILE;
      const kind = (r.atm && r.atm.particle) || "breeze";
      for (let i = 0; i < 5; i++) {
        const ph = i * 1.37 + r.enclave.x0 * 0.4 + r.enclave.y0 * 0.3;
        let px, py, col, sz = 2.5, al = 0.72;
        if (kind === "embers") {
          px = x0 + ((i * 31 + Math.sin(tSec * 2.2 + ph) * 14) % w + w) % w;
          py = y0 + h - ((tSec * 20 + i * 24) % h);
          col = (i % 2 === 0) ? "#fb923c" : "#fde047"; al = 0.85;
        } else if (kind === "snow") {
          px = x0 + ((i * 33 + Math.sin(tSec * 1.4 + ph) * 12) % w + w) % w;
          py = y0 + ((tSec * 16 + i * 26) % h);
          col = "#f0f9ff"; sz = 2.6; al = 0.85;
        } else if (kind === "sand") {
          px = x0 + ((tSec * 28 + i * 32) % w);
          py = y0 + ((i * 23 + Math.sin(tSec * 2.8 + ph) * 8) % h + h) % h;
          col = "#fde68a"; sz = 2.2; al = 0.68;
        } else if (kind === "fireflies") {
          px = x0 + 16 + ((i * 29 + Math.sin(tSec * 1.3 + ph) * 16) % Math.max(16, w - 32) + Math.max(16, w - 32)) % Math.max(16, w - 32);
          py = y0 + 16 + ((i * 21 + Math.cos(tSec * 1.1 + ph) * 12) % Math.max(16, h - 32) + Math.max(16, h - 32)) % Math.max(16, h - 32);
          col = "#6ee7b7"; sz = 2.8; al = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(tSec * 4.5 + ph));
        } else if (kind === "spores") {
          px = x0 + ((i * 27 + Math.sin(tSec * 1.1 + ph) * 10) % w + w) % w;
          py = y0 + h - ((tSec * 10 + i * 21) % h);
          col = "#bef264"; sz = 2.6; al = 0.45 + 0.35 * Math.sin(tSec * 3.0 + ph);
        } else if (kind === "runes") {
          px = x0 + 12 + ((i * 24 + Math.cos(tSec * 1.4 + ph) * 8) % Math.max(16, w - 24) + Math.max(16, w - 24)) % Math.max(16, w - 24);
          py = y0 + h - ((tSec * 12 + i * 28) % h);
          col = i === 4 ? "#7dd3fc" : (i % 2 === 0 ? "#fde68a" : "#e2c275");
          sz = 2.5; al = 0.36 + 0.44 * (0.5 + 0.5 * Math.sin(tSec * 3.4 + ph));
        } else if (kind === "stars") {
          px = x0 + 14 + ((i * 23 + Math.sin(tSec * 0.9 + ph) * 7) % Math.max(16, w - 28) + Math.max(16, w - 28)) % Math.max(16, w - 28);
          py = y0 + 14 + ((i * 29 + Math.cos(tSec * 0.8 + ph) * 7) % Math.max(16, h - 28) + Math.max(16, h - 28)) % Math.max(16, h - 28);
          col = "#fef08a"; sz = 2.6; al = 0.30 + 0.65 * (0.5 + 0.5 * Math.sin(tSec * 5.2 + ph));
        } else {
          px = x0 + ((tSec * 14 + i * 32) % w);
          py = y0 + ((i * 24 + Math.sin(tSec * 1.8 + ph) * 10) % h + h) % h;
          col = (i % 2 === 0) ? "#fbcfe8" : "#fef08a"; sz = 2.4; al = 0.72;
        }
        g.globalAlpha = al;
        g.fillStyle = col;
        g.fillRect(Math.round(px), Math.round(py), sz, sz);
      }
    }
    g.restore();
  }

  return {
    STYLES,
    BLEND_CFG,
    SIGN_LABELS,
    drawBiomeRawTile,
    drawBlendedBiomeZone,
    drawBiomeProps,
    drawBiomeGateFrame,
    drawLocalBiomeEffects
  };
})();
