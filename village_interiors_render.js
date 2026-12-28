/* ============================================================================
   VILLAGE_INTERIORS_RENDER.JS — Synthèse Arena V8.0 (Lot V1-H)
   Rendu 5 couches dédié aux 9 intérieurs du village (planches FDR interior.png
   ?v=fdr1h : sols, murs à plinthes, cadres périmètre, tapis brodés 9-tranches,
   paillasson de sortie et comptoirs modulaires auto-connectés 4×4).
   ============================================================================ */
window.VillageInteriorsRender = (() => {
  "use strict";

  const ME = (typeof window !== "undefined" && window.MapEngine) ? window.MapEngine : null;
  const MR = (typeof window !== "undefined" && window.MapRenderer) ? window.MapRenderer : null;

  const ROOM_THEMES = Object.freeze({
    infirmary: { wall: "clinic", floor: "parquet",       frame: "wood",  carpet: "green",  counter: "clinic" },
    shop:      { wall: "cream",  floor: "checkered",     frame: "wood",  carpet: "blue",   counter: "wood"   },
    enclosure: { wall: "sage",   floor: "pasture",       frame: "wood",  carpet: "green",  counter: "wood"   },
    synthesis: { wall: "runic",  floor: "runic",         frame: "stone", carpet: "purple", counter: "altar"  },
    forge:     { wall: "forge",  floor: "stone",         frame: "stone", carpet: "forge",  counter: "forge"  },
    training:  { wall: "blue",   floor: "parquet",       frame: "wood",  carpet: "blue",   counter: "wood"   },
    hq:        { wall: "noble",  floor: "noble",         frame: "wood",  carpet: "red",    counter: "noble"  },
    dojo:      { wall: "cream",  floor: "parquet",       frame: "wood",  carpet: "amber",  counter: "wood"   },
    tower:     { wall: "astral", floor: "astral",        frame: "stone", carpet: "blue",   counter: "astral" }
  });

  const INTERIOR_NPC_CHAR_IDS = {
    hq: "npc_hq", hq_steward: "npc_hq",
    synthesis: "npc_synthesis", synthesis_alchemist: "npc_synthesis",
    dojo: "npc_dojo", dojo_master: "npc_dojo",
    tower: "npc_tower", tower_guardian: "npc_tower",
    infirmary: "npc_infirmary", infirmary_nurse: "npc_infirmary",
    forge: "npc_forge", forge_blacksmith: "npc_forge",
    shop: "npc_shop", shop_merchant: "npc_shop",
    enclosure: "npc_enclosure", enclosure_keeper: "npc_enclosure",
    training: "npc_training", training_instructor: "npc_training", forge_instructor: "npc_training"
  };

  const COUNTER_PALETTES = {
    infirmary: ["#f1f5f9", "#ffffff", "#fb7185", "#be123c"],
    clinic:    ["#f1f5f9", "#ffffff", "#fb7185", "#be123c"],
    shop:      ["#d99b52", "#f0be7a", "#92400e", "#5c280b"],
    enclosure: ["#c28e54", "#e3b982", "#78350f", "#451a03"],
    altar:     ["#581c87", "#a855f7", "#3b0764", "#1e1b4b"],
    forge:     ["#64748b", "#94a3b8", "#334155", "#1e293b"],
    wood:      ["#c98f4d", "#e8bb82", "#854d0e", "#522f08"],
    noble:     ["#92400e", "#d97706", "#5c280b", "#3b1706"],
    dojo:      ["#b91c1c", "#ef4444", "#7f1d1d", "#450a0a"],
    astral:    ["#1e40af", "#60a5fa", "#1e3a8a", "#0f172a"]
  };

  function getRoomTheme(def) {
    return (def && def.theme) || (def && ROOM_THEMES[def.id]) || ROOM_THEMES.shop;
  }

  function drawAtlasSprite(g, key, dx, dy, dw, dh, opts) {
    if (MR && typeof MR.drawAtlasSprite === "function") return MR.drawAtlasSprite(g, key, dx, dy, dw, dh, opts);
    const atlas = (ME && ME.SpriteAtlas) || (typeof window !== "undefined" ? window.SpriteAtlas : null);
    if (!atlas || !atlas.isReady(key)) return false;
    return atlas.drawTile(g, key, dx, dy, dw, dh, opts);
  }

  function drawShadow(g, cx, cy, rx, ry, alpha = 0.36) {
    g.fillStyle = `rgba(10,16,28,${alpha})`;
    g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fill();
  }

  function fr(g, x, y, w, h, fill) {
    g.fillStyle = fill;
    g.fillRect(x, y, w, h);
  }

  function getCharAtlasKey(charId, dir, frame) {
    if (!charId) return null;
    const TA = (typeof window !== "undefined" && window.TileAtlas) ? window.TileAtlas : null;
    if (TA && typeof TA.getCharKey === "function") return TA.getCharKey(charId, dir || "down", frame);
    const d = (dir === "up" || dir === "left" || dir === "right" || dir === "down") ? dir : "down";
    const f = Number.isFinite(frame) ? (((Math.floor(frame) % 3) + 3) % 3) : 1;
    return `char.${charId}.${d}.${f}`;
  }

  function drawTrainer(g, rc) {
    if (!MR || typeof MR.drawTrainer !== "function") return;
    const { player, roomOffX, roomOffY, tilePx: TILE } = rc;
    const walkFrame = player.moving ? [0, 1, 2, 1][Math.floor((player.step || 0) * 4) % 4] : 1;
    MR.drawTrainer(g, roomOffX + (player.x + 0.5) * TILE, roomOffY + (player.y + 0.5) * TILE, {
      coordMode: "center",
      tilePx: TILE,
      atlasKey: getCharAtlasKey("hero", player.dir || "up", walkFrame),
      dir: player.dir,
      moving: Boolean(player.moving),
      walkPhase: (player.step || 0) * Math.PI * 2
    });
  }

  function drawInteriorNpc(g, npc, anim, rc) {
    if (!MR || typeof MR.drawNpc !== "function") return;
    const { nearbyNpc, roomOffX, roomOffY, tilePx: TILE, partyNeedsCare } = rc;
    const isReady = Boolean(nearbyNpc && nearbyNpc.id === npc.id);
    const infAlert = npc.service === "infirmary" && Boolean(partyNeedsCare);
    const charId = INTERIOR_NPC_CHAR_IDS[npc.id] || INTERIOR_NPC_CHAR_IDS[npc.service] || null;
    const frame = isReady ? (Math.floor((anim || 0) / 380) % 2 === 0 ? 1 : 0) : 1;
    MR.drawNpc(g, roomOffX + (npc.x + 0.5) * TILE, roomOffY + (npc.y + 0.5) * TILE, npc, {
      coordMode: "center",
      tilePx: TILE,
      atlasKey: getCharAtlasKey(charId, npc.dir || "down", frame),
      t: (anim || 0) / 1000,
      idleBob: true,
      isNear: isReady,
      isAdjacent: isReady,
      badgeKind: infAlert ? "heal" : null,
      bubbleKind: (!infAlert && isReady) ? "chat" : null
    });
  }

  function getCounterTheme(def, cx) {
    if (def.id === "forge" && cx >= 7) return "wood";
    const t = getRoomTheme(def);
    return t.counter || "wood";
  }

  function drawCounterTile(g, cx, cy, def, anim, rc) {
    const { roomOffX, roomOffY, tilePx: TILE, tileAt, T_COUNTER } = rc;
    const px = roomOffX + cx * TILE, py = roomOffY + cy * TILE;
    const theme = getCounterTheme(def, cx);
    const isSame = (nx, ny) => tileAt(nx, ny) === T_COUNTER && getCounterTheme(def, nx) === theme;
    const hasN = isSame(cx, cy - 1);
    const hasS = isSame(cx, cy + 1);
    const hasW = isSame(cx - 1, cy);
    const hasE = isSame(cx + 1, cy);

    if (!hasS) fr(g, px, py + TILE - 2, TILE, 5, "rgba(10,14,24,.30)");

    const rIdx = (!hasN && !hasS) ? 0 : (!hasN && hasS) ? 1 : (hasN && hasS) ? 2 : 3;
    const cIdx = (!hasW && hasE) ? 0 : (hasW && hasE) ? 1 : (hasW && !hasE) ? 2 : 3;
    const fdrKey = `interior.fdr.counter.${theme}.${rIdx}_${cIdx}`;

    if (!drawAtlasSprite(g, fdrKey, px, py, TILE, TILE, { anim })) {
      const styleKey = (def.id === "forge" && cx >= 7) ? "wood" : (def.counterStyle || def.id);
      const [topC, hiC, frontC, botC] = COUNTER_PALETTES[styleKey] || COUNTER_PALETTES.shop;
      fr(g, px, py, TILE, TILE, "#182030");
      fr(g, px + 1, py + 1, TILE - 2, hasS ? TILE - 2 : 17, topC);
      fr(g, px + 2, py + 2, TILE - 4, 4, hiC);
      if (!hasS) {
        fr(g, px + 1, py + 18, TILE - 2, 12, frontC);
        fr(g, px + 1, py + 27, TILE - 2, 3, botC);
      }
    }

    if (def.id === "infirmary") {
      if (cy === 4 && cx === 4) {
        fr(g, px + 8, py + 5, 14, 10, "#182030"); fr(g, px + 9, py + 6, 12, 8, "#ffffff");
        fr(g, px + 14, py + 7, 2, 6, "#e11d48"); fr(g, px + 12, py + 9, 6, 2, "#e11d48");
      } else if (cy === 4 && cx === 7) {
        fr(g, px + 9, py + 5, 12, 10, "#182030"); fr(g, px + 10, py + 6, 10, 8, "#bae6fd"); fr(g, px + 12, py + 8, 6, 1.5, "#0284c7");
      }
    } else if (def.id === "shop") {
      if (cy === 4 && cx === 4) {
        fr(g, px + 7, py + 5, 16, 10, "#182030"); fr(g, px + 8, py + 6, 14, 8, "#fef3c7");
        fr(g, px + 10, py + 8, 10, 1.5, "#92400e"); fr(g, px + 10, py + 11, 7, 1.5, "#92400e");
      } else if (cy === 4 && cx === 7) {
        fr(g, px + 8, py + 6, 8, 9, "#182030"); fr(g, px + 9, py + 7, 6, 7, "#eab308");
        fr(g, px + 18, py + 5, 7, 10, "#182030"); fr(g, px + 19, py + 8, 5, 6, "#38bdf8"); fr(g, px + 20, py + 6, 3, 2, "#cbd5e1");
      }
    } else if (def.id === "enclosure" && cy === 4 && cx === 6) {
      fr(g, px + 6, py + 4, 20, 12, "#182030"); fr(g, px + 8, py + 6, 16, 8, "#0ea5e9");
      fr(g, px + 10, py + 8, 6, 2, "#e0f2fe"); fr(g, px + 18, py + 11, 4, 2, "#4ade80");
    } else if (theme === "altar" && (cx === 5 || cx === 6)) {
      const pulse = 0.55 + 0.45 * Math.sin((anim || 0) / 260 + cx);
      fr(g, px + 6, py + 6, 20, 8, `rgba(216,180,254,${pulse})`);
      fr(g, px + 10, py + 8, 12, 4, "#fef08a");
    } else if (theme === "astral" && (cx === 5 || cx === 6)) {
      const pulse = 0.5 + 0.45 * Math.sin((anim || 0) / 240 + cx);
      fr(g, px + 7, py + 6, 18, 8, `rgba(125,211,252,${pulse})`);
      fr(g, px + 12, py + 8, 8, 4, "#e0f2fe");
    } else if (def.id === "hq" && cy === 4 && (cx === 4 || cx === 7)) {
      fr(g, px + 7, py + 5, 16, 10, "#182030"); fr(g, px + 8, py + 6, 14, 8, "#fef3c7");
      fr(g, px + 10, py + 8, 10, 1.5, "#0f766e"); fr(g, px + 10, py + 11, 8, 1.5, "#b45309");
    } else if (def.id === "forge" && cy === 4 && cx === 2) {
      fr(g, px + 6, py + 6, 18, 6, "#182030"); fr(g, px + 8, py + 7, 14, 4, "#fb923c");
    }
  }

  function drawProp(g, p, anim, rc) {
    const { roomOffX, roomOffY, tilePx: TILE, healFxTimer } = rc;
    const partyNeedsCareSafe = () => Boolean(rc.partyNeedsCare);
    const px = roomOffX + p.x * TILE, py = roomOffY + p.y * TILE;
    const pw = TILE * (p.w || 1), ph = TILE * (p.h || 1);
    fr(g, px + 3, py + ph - 5, pw - 6, 6, "rgba(12,18,28,.22)");
    if (p.type === "plant") {
      drawShadow(g, px + 16, py + 27, 10, 4, 0.32);
      fr(g, px + 9, py + 18, 14, 10, "#182030"); fr(g, px + 10, py + 19, 12, 8, "#b45309");
      fr(g, px + 8, py + 16, 16, 4, "#182030"); fr(g, px + 9, py + 17, 14, 2, "#d97706");
      g.fillStyle = "#14532d"; g.beginPath(); g.arc(px + 16, py + 11, 10, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#16a34a"; g.beginPath(); g.arc(px + 15, py + 10, 8, 0, Math.PI * 2); g.arc(px + 10, py + 13, 5, 0, Math.PI * 2); g.arc(px + 22, py + 13, 5, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#4ade80"; g.beginPath(); g.arc(px + 13, py + 8, 4, 0, Math.PI * 2); g.arc(px + 19, py + 10, 3, 0, Math.PI * 2); g.fill();
    } else if (p.type === "bed") {
      fr(g, px + 3, py + 4, 28, 60, "rgba(12,18,28,.26)");
      fr(g, px + 2, py + 2, 28, 58, "#182030"); fr(g, px + 4, py + 4, 24, 9, "#92400e"); fr(g, px + 5, py + 5, 22, 3, "#d97706");
      fr(g, px + 4, py + 13, 24, 44, "#f8fafc"); fr(g, px + 6, py + 15, 20, 10, "#e2e8f0"); fr(g, px + 7, py + 14, 18, 9, "#ffffff");
      fr(g, px + 4, py + 28, 24, 28, "#f43f5e"); fr(g, px + 4, py + 28, 24, 4, "#fecdd3"); fr(g, px + 4, py + 53, 24, 4, "#be123c");
      fr(g, px + 14, py + 36, 4, 10, "rgba(255,255,255,.35)"); fr(g, px + 11, py + 39, 10, 4, "rgba(255,255,255,.35)");
    } else if (p.type === "nightstand") {
      fr(g, px + 5, py + 9, 22, 20, "rgba(12,18,28,.26)"); fr(g, px + 4, py + 6, 24, 22, "#182030");
      fr(g, px + 6, py + 8, 20, 9, "#d99b52"); fr(g, px + 6, py + 17, 20, 9, "#92400e"); fr(g, px + 14, py + 20, 4, 2, "#fde047");
      fr(g, px + 12, py + 2, 8, 7, "#182030"); fr(g, px + 13, py + 3, 6, 5, "#fef08a");
    } else if (p.type === "healMachine") {
      const alert = partyNeedsCareSafe(), pulse = 0.55 + 0.45 * Math.sin(anim / 200);
      fr(g, px + 2, py + 2, 28, 28, "#182030"); fr(g, px + 4, py + 4, 24, 24, "#cbd5e1"); fr(g, px + 5, py + 5, 22, 12, "#0f172a");
      const orbCol = healFxTimer > 0 ? "#fde047" : (alert ? `rgba(251,113,133,${pulse})` : "#4ade80");
      [9, 16, 23].forEach(ox => { g.fillStyle = orbCol; g.beginPath(); g.arc(px + ox, py + 11, 2.6, 0, Math.PI * 2); g.fill(); });
      fr(g, px + 6, py + 20, 20, 5, "#64748b"); fr(g, px + 8, py + 21, 5, 3, "#38bdf8"); fr(g, px + 19, py + 21, 5, 3, "#f43f5e");
    } else if (p.type === "medCabinet") {
      fr(g, px + 3, py + 2, 26, 28, "#182030"); fr(g, px + 5, py + 4, 22, 24, "#e2e8f0"); fr(g, px + 7, py + 6, 18, 12, "#bae6fd");
      fr(g, px + 9, py + 9, 3, 7, "#ef4444"); fr(g, px + 14, py + 8, 3, 8, "#22c55e"); fr(g, px + 19, py + 10, 3, 6, "#3b82f6");
      fr(g, px + 7, py + 20, 18, 6, "#94a3b8");
    } else if (p.type === "pcTerminal") {
      const pulse = 0.65 + 0.35 * Math.sin(anim / 240);
      fr(g, px + 3, py + 2, 26, 28, "#182030"); fr(g, px + 5, py + 4, 22, 24, "#cbd5e1");
      fr(g, px + 7, py + 6, 18, 12, "#0f172a"); fr(g, px + 8, py + 7, 16, 10, `rgba(56,189,248,${pulse})`);
      fr(g, px + 10, py + 9, 8, 2, "#e0f2fe"); fr(g, px + 10, py + 13, 12, 2, "#4ade80");
      fr(g, px + 7, py + 21, 18, 5, "#64748b"); fr(g, px + 21, py + 22, 3, 3, "#22c55e");
    } else if (p.type === "hayBale") {
      fr(g, px + 3, py + 10, 26, 19, "rgba(12,18,28,.26)");
      fr(g, px + 2, py + 7, 28, 20, "#182030"); fr(g, px + 4, py + 9, 24, 16, "#eab308");
      fr(g, px + 4, py + 9, 24, 5, "#fde047"); fr(g, px + 4, py + 21, 24, 4, "#a16207");
      fr(g, px + 10, py + 9, 2, 16, "#78350f"); fr(g, px + 20, py + 9, 2, 16, "#78350f");
    } else if (p.type === "waterTrough") {
      const wave = Math.round(Math.sin(anim / 260));
      fr(g, px + 2, py + 8, 28, 20, "#182030"); fr(g, px + 4, py + 10, 24, 16, "#78350f");
      fr(g, px + 6, py + 12, 20, 10, "#0284c7"); fr(g, px + 8 + wave, py + 14, 12, 2, "#7dd3fc");
      fr(g, px + 11 - wave, py + 18, 8, 2, "#bae6fd");
    } else if (p.type === "enclosureFence") {
      fr(g, px, py + 11, TILE, 5, "#182030"); fr(g, px, py + 20, TILE, 5, "#182030");
      fr(g, px + 1, py + 12, TILE - 2, 3, "#b45309"); fr(g, px + 1, py + 21, TILE - 2, 3, "#b45309");
      [3, 14, 24].forEach(fx => { fr(g, px + fx, py + 7, 5, 22, "#182030"); fr(g, px + fx + 1, py + 8, 3, 20, "#92400e"); fr(g, px + fx + 1, py + 8, 3, 3, "#d97706"); });
    } else if (p.type === "petBowl") {
      drawShadow(g, px + 16, py + 22, 10, 5, 0.28);
      g.fillStyle = "#182030"; g.beginPath(); g.ellipse(px + 16, py + 19, 9, 6, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#dc2626"; g.beginPath(); g.ellipse(px + 16, py + 19, 7.5, 4.5, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#92400e"; g.beginPath(); g.ellipse(px + 16, py + 17, 5.5, 3, 0, 0, Math.PI * 2); g.fill();
    } else if (p.type === "runePillar") {
      const pulse = 0.55 + 0.45 * Math.sin(anim / 280 + p.x);
      fr(g, px + 7, py + 2, 18, 28, "#182030"); fr(g, px + 9, py + 4, 14, 24, "#475569");
      fr(g, px + 10, py + 4, 5, 24, "#64748b"); fr(g, px + 6, py + 2, 20, 5, "#94a3b8"); fr(g, px + 6, py + 25, 20, 5, "#334155");
      fr(g, px + 14, py + 9, 4, 13, `rgba(192,132,252,${pulse})`); fr(g, px + 15, py + 11, 2, 9, "#f5d0fe");
    } else if (p.type === "bookshelf") {
      fr(g, px + 2, py + 1, 28, 29, "#182030"); fr(g, px + 4, py + 3, 24, 25, "#78350f");
      fr(g, px + 5, py + 12, 22, 2, "#b45309"); fr(g, px + 5, py + 21, 22, 2, "#b45309");
      const bCols = ["#dc2626", "#2563eb", "#7c3aed", "#16a34a", "#d97706"];
      [6, 10, 14, 18, 22].forEach((ox, idx) => {
        fr(g, px + ox, py + 5, 3, 7, bCols[idx % bCols.length]);
        fr(g, px + ox, py + 14, 3, 7, bCols[(idx + 2) % bCols.length]);
      });
    } else if (p.type === "grimoireStand") {
      fr(g, px + 9, py + 12, 14, 17, "#182030"); fr(g, px + 11, py + 14, 10, 13, "#78350f");
      fr(g, px + 5, py + 5, 22, 12, "#182030"); fr(g, px + 7, py + 7, 18, 8, "#fef3c7");
      fr(g, px + 15, py + 7, 2, 8, "#7c3aed"); fr(g, px + 9, py + 9, 5, 1.5, "#6d28d9"); fr(g, px + 18, py + 11, 5, 1.5, "#6d28d9");
    } else if (p.type === "runeBrazier") {
      const fl = Math.sin(anim / 140 + p.x) * 2;
      fr(g, px + 8, py + 15, 16, 13, "#182030"); fr(g, px + 10, py + 17, 12, 9, "#475569");
      g.fillStyle = "#a855f7"; g.beginPath(); g.arc(px + 16, py + 12 + fl * 0.4, 7, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#f5d0fe"; g.beginPath(); g.arc(px + 16, py + 11 + fl * 0.3, 3.5, 0, Math.PI * 2); g.fill();
    } else if (p.type === "forgeHearth") {
      const fl = Math.sin(anim / 110 + p.x) * 2;
      fr(g, px + 1, py + 1, 30, 29, "#182030"); fr(g, px + 3, py + 3, 26, 25, "#57534e");
      fr(g, px + 6, py + 9, 20, 16, "#1c1917"); fr(g, px + 8, py + 15, 16, 9, "#dc2626");
      fr(g, px + 10, py + 13 + fl * 0.5, 12, 8, "#f97316"); fr(g, px + 13, py + 15 - fl * 0.4, 6, 5, "#fef08a");
    } else if (p.type === "anvil") {
      drawShadow(g, px + 16, py + 26, 12, 4, 0.34);
      fr(g, px + 9, py + 17, 14, 10, "#182030"); fr(g, px + 11, py + 18, 10, 8, "#78350f");
      fr(g, px + 4, py + 8, 24, 10, "#182030"); fr(g, px + 6, py + 10, 20, 6, "#64748b"); fr(g, px + 7, py + 10, 14, 2, "#cbd5e1");
    } else if (p.type === "weaponRack") {
      fr(g, px + 3, py + 3, 26, 26, "#182030"); fr(g, px + 5, py + 5, 22, 22, "#78350f");
      fr(g, px + 6, py + 14, 20, 3, "#b45309");
      [9, 15, 21].forEach(ox => {
        fr(g, px + ox, py + 6, 2, 14, "#cbd5e1"); fr(g, px + ox - 1, py + 18, 4, 2, "#facc15"); fr(g, px + ox, py + 20, 2, 5, "#451a03");
      });
    } else if (p.type === "trainingDummy") {
      drawShadow(g, px + 16, py + 27, 9, 4, 0.32);
      fr(g, px + 13, py + 18, 6, 10, "#182030"); fr(g, px + 14, py + 19, 4, 8, "#78350f");
      fr(g, px + 6, py + 11, 20, 4, "#182030"); fr(g, px + 7, py + 12, 18, 2, "#b45309");
      fr(g, px + 10, py + 6, 12, 14, "#182030"); fr(g, px + 11, py + 7, 10, 12, "#d9b36c");
      fr(g, px + 11, py + 11, 10, 2, "#dc2626");
    } else if (p.type === "barrel") {
      drawShadow(g, px + 16, py + 27, 10, 4, 0.32);
      fr(g, px + 6, py + 6, 20, 22, "#182030"); fr(g, px + 8, py + 8, 16, 18, "#92400e");
      fr(g, px + 8, py + 11, 16, 2, "#475569"); fr(g, px + 8, py + 20, 16, 2, "#475569");
      fr(g, px + 9, py + 8, 14, 3, "#38bdf8");
    } else if (p.type === "globeStand" || p.type === "ledgerStand") {
      fr(g, px + 8, py + 16, 16, 13, "#182030"); fr(g, px + 10, py + 18, 12, 9, "#78350f");
      if (p.type === "globeStand") {
        g.fillStyle = "#182030"; g.beginPath(); g.arc(px + 16, py + 11, 8, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#0284c7"; g.beginPath(); g.arc(px + 16, py + 11, 6.5, 0, Math.PI * 2); g.fill();
        fr(g, px + 12, py + 8, 5, 4, "#22c55e"); fr(g, px + 17, py + 12, 4, 3, "#4ade80");
      } else {
        fr(g, px + 6, py + 6, 20, 11, "#182030"); fr(g, px + 8, py + 8, 16, 7, "#fef3c7");
        fr(g, px + 10, py + 10, 12, 1.5, "#0f766e"); fr(g, px + 10, py + 13, 8, 1.5, "#b45309");
      }
    } else if (p.type === "dojoLantern") {
      const glow = 0.75 + 0.25 * Math.sin(anim / 220 + p.x);
      fr(g, px + 10, py + 22, 12, 6, "#182030"); fr(g, px + 14, py + 16, 4, 8, "#451a03");
      fr(g, px + 8, py + 4, 16, 14, "#182030"); fr(g, px + 10, py + 6, 12, 10, `rgba(239,68,68,${glow})`);
      fr(g, px + 13, py + 8, 6, 6, "#fef08a");
    } else if (p.type === "trophyStand") {
      fr(g, px + 6, py + 14, 20, 15, "#182030"); fr(g, px + 8, py + 16, 16, 11, "#7f1d1d");
      fr(g, px + 11, py + 5, 10, 10, "#182030"); fr(g, px + 12, py + 6, 8, 7, "#facc15");
      fr(g, px + 14, py + 13, 4, 3, "#eab308");
    } else if (p.type === "astralCrystal") {
      const bob = Math.sin(anim / 260 + p.x + p.y) * 2.5;
      g.fillStyle = "rgba(56,189,248,.28)"; g.beginPath(); g.ellipse(px + 16, py + 27, 9, 3.5, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#182030"; g.beginPath();
      g.moveTo(px + 16, py + 2 + bob); g.lineTo(px + 24, py + 14 + bob); g.lineTo(px + 16, py + 25 + bob); g.lineTo(px + 8, py + 14 + bob); g.closePath(); g.fill();
      g.fillStyle = "#38bdf8"; g.beginPath();
      g.moveTo(px + 16, py + 4 + bob); g.lineTo(px + 22, py + 14 + bob); g.lineTo(px + 16, py + 23 + bob); g.lineTo(px + 10, py + 14 + bob); g.closePath(); g.fill();
      fr(g, px + 14, py + 9 + bob, 3, 6, "#e0f2fe");
    } else if (p.type === "astralPortal") {
      const pulse = 0.55 + 0.45 * Math.sin(anim / 200 + p.x);
      fr(g, px + 2, py + 2, 28, 28, "#0f172a");
      g.fillStyle = `rgba(56,189,248,${pulse})`; g.beginPath(); g.arc(px + 16, py + 16, 12, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#e0f2fe"; g.beginPath(); g.arc(px + 16, py + 16, 6 + pulse * 2, 0, Math.PI * 2); g.fill();
    } else if (p.type === "flowerDisplay") {
      fr(g, px + 3, py + 14, 26, 15, "#182030");
      fr(g, px + 5, py + 16, 22, 11, "#92400e");
      fr(g, px + 6, py + 17, 20, 4, "#b45309");
      const cols = ["#f472b6", "#fb7185", "#fde047", "#c084fc"];
      [8, 15, 22].forEach((ox, i) => {
        fr(g, px + ox, py + 10, 2, 8, "#15803d");
        g.fillStyle = "#16a34a"; g.beginPath(); g.arc(px + ox + 1, py + 12, 4, 0, Math.PI * 2); g.fill();
        g.fillStyle = cols[(i + p.x) % cols.length]; g.beginPath(); g.arc(px + ox + 1, py + 8, 4.2, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#fef9c3"; g.beginPath(); g.arc(px + ox + 1, py + 8, 1.5, 0, Math.PI * 2); g.fill();
      });
    } else if (p.type === "pottingBench") {
      fr(g, px + 2, py + 6, pw - 4, 24, "#182030");
      fr(g, px + 4, py + 8, pw - 8, 11, "#b45309");
      fr(g, px + 4, py + 8, pw - 8, 3, "#d97706");
      fr(g, px + 5, py + 19, 5, 9, "#78350f");
      fr(g, px + pw - 10, py + 19, 5, 9, "#78350f");
      fr(g, px + 10, py + 21, pw - 20, 4, "#92400e");
      fr(g, px + 9, py + 5, 10, 7, "#c2410c");
      g.fillStyle = "#22c55e"; g.beginPath(); g.arc(px + 14, py + 4, 5, 0, Math.PI * 2); g.fill();
      fr(g, px + 26, py + 9, 14, 7, "#57534e");
      fr(g, px + 28, py + 10, 10, 4, "#3f2a1d");
      if (pw >= 60) {
        fr(g, px + 45, py + 5, 10, 7, "#b45309");
        g.fillStyle = "#4ade80"; g.beginPath(); g.arc(px + 50, py + 4, 4.5, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#f472b6"; g.beginPath(); g.arc(px + 50, py + 3, 2, 0, Math.PI * 2); g.fill();
      }
    } else if (p.type === "planterBox") {
      fr(g, px + 2, py + 7, pw - 4, 22, "#182030");
      fr(g, px + 4, py + 9, pw - 8, 18, "#92400e");
      fr(g, px + 6, py + 11, pw - 12, 12, "#422006");
      for (let ox = 11; ox < pw - 10; ox += 12) {
        g.fillStyle = "#15803d"; g.beginPath(); g.arc(px + ox, py + 14, 5.5, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#4ade80"; g.beginPath(); g.arc(px + ox - 1, py + 12, 3.5, 0, Math.PI * 2); g.fill();
        if (((ox + p.y) % 2) === 0) {
          g.fillStyle = "#fde047"; g.beginPath(); g.arc(px + ox + 1, py + 11, 1.8, 0, Math.PI * 2); g.fill();
        }
      }
    } else if (p.type === "teaTable") {
      fr(g, px + 3, py + 6, 26, 22, "#182030");
      fr(g, px + 5, py + 8, 22, 14, "#d99b52");
      fr(g, px + 7, py + 10, 18, 10, "#fef3c7");
      fr(g, px + 6, py + 22, 4, 5, "#78350f");
      fr(g, px + 22, py + 22, 4, 5, "#78350f");
      fr(g, px + 11, py + 11, 7, 6, "#0284c7");
      fr(g, px + 13, py + 10, 3, 2, "#bae6fd");
      fr(g, px + 20, py + 14, 4, 4, "#f8fafc");
    } else if (p.type === "chair") {
      fr(g, px + 7, py + 6, 18, 22, "#182030");
      fr(g, px + 9, py + 8, 14, 8, "#92400e");
      fr(g, px + 10, py + 9, 12, 3, "#d97706");
      fr(g, px + 9, py + 16, 14, 7, "#b45309");
      fr(g, px + 9, py + 23, 4, 4, "#78350f");
      fr(g, px + 19, py + 23, 4, 4, "#78350f");
    } else if (p.type === "wardrobe") {
      fr(g, px + 2, py + 1, 28, 30, "#182030");
      fr(g, px + 4, py + 3, 24, 26, "#78350f");
      fr(g, px + 6, py + 5, 9, 22, "#92400e");
      fr(g, px + 17, py + 5, 9, 22, "#92400e");
      fr(g, px + 13, py + 15, 2, 3, "#fde047");
      fr(g, px + 17, py + 15, 2, 3, "#fde047");
    } else if (p.type === "chest") {
      fr(g, px + 4, py + 9, 24, 19, "#182030");
      fr(g, px + 6, py + 11, 20, 15, "#92400e");
      fr(g, px + 6, py + 11, 20, 6, "#b45309");
      fr(g, px + 6, py + 16, 20, 2, "#f59e0b");
      fr(g, px + 14, py + 15, 4, 5, "#fde047");
    } else if (p.type === "fireplace") {
      const flk = 0.72 + 0.28 * Math.sin(anim / 110);
      fr(g, px + 2, py + 1, pw - 4, 30, "#182030");
      fr(g, px + 4, py + 3, pw - 8, 26, "#64748b");
      fr(g, px + 4, py + 3, pw - 8, 5, "#94a3b8");
      fr(g, px + 11, py + 11, pw - 22, 17, "#1c1917");
      fr(g, px + 15, py + 22, pw - 30, 4, "#78350f");
      g.fillStyle = `rgba(249,115,22,${flk})`;
      g.beginPath(); g.arc(px + pw * 0.5, py + 21, 9, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#fde047";
      g.beginPath(); g.arc(px + pw * 0.5, py + 22, 4.5, 0, Math.PI * 2); g.fill();
    } else if (p.type === "carpenterBench") {
      fr(g, px + 2, py + 5, pw - 4, 25, "#182030");
      fr(g, px + 4, py + 7, pw - 8, 12, "#c28e54");
      fr(g, px + 4, py + 7, pw - 8, 3, "#e3b982");
      fr(g, px + 6, py + 19, 6, 9, "#78350f");
      fr(g, px + pw - 12, py + 19, 6, 9, "#78350f");
      fr(g, px + 9, py + 9, 18, 8, "#e0f2fe");
      fr(g, px + 11, py + 11, 14, 1.5, "#0284c7");
      fr(g, px + 11, py + 14, 10, 1.5, "#0284c7");
      fr(g, px + 36, py + 11, 14, 4, "#78350f");
      fr(g, px + 48, py + 9, 7, 7, "#94a3b8");
    } else if (p.type === "lumberStack") {
      fr(g, px + 2, py + 8, pw - 4, 20, "#182030");
      [10, 16, 22].forEach((oy, idx) => {
        fr(g, px + 4, py + oy, pw - 8, 4, idx % 2 === 0 ? "#b45309" : "#d97706");
        fr(g, px + 4, py + oy, 5, 4, "#f5d0a9");
        fr(g, px + pw - 9, py + oy, 5, 4, "#92400e");
      });
    } else if (p.type === "toolRack") {
      fr(g, px + 3, py + 2, 26, 28, "#182030");
      fr(g, px + 5, py + 4, 22, 24, "#78350f");
      fr(g, px + 7, py + 7, 18, 3, "#451a03");
      fr(g, px + 8, py + 10, 4, 14, "#cbd5e1");
      fr(g, px + 15, py + 10, 3, 13, "#94a3b8");
      fr(g, px + 15, py + 10, 3, 4, "#d97706");
      fr(g, px + 21, py + 10, 3, 14, "#e2e8f0");
    } else if (p.type === "herbTable") {
      fr(g, px + 2, py + 6, pw - 4, 24, "#182030");
      fr(g, px + 4, py + 8, pw - 8, 12, "#92400e");
      fr(g, px + 4, py + 8, pw - 8, 3, "#b45309");
      fr(g, px + 6, py + 20, 5, 8, "#78350f");
      fr(g, px + pw - 11, py + 20, 5, 8, "#78350f");
      fr(g, px + 10, py + 9, 10, 7, "#94a3b8");
      fr(g, px + 12, py + 10, 6, 3, "#4ade80");
      const vCols = ["#22c55e", "#f59e0b", "#a855f7", "#38bdf8"];
      for (let i = 0; i < 4 && (26 + i * 8) < pw - 6; i++) {
        fr(g, px + 26 + i * 8, py + 7, 5, 8, vCols[i]);
        fr(g, px + 27 + i * 8, py + 5, 3, 2, "#fde68a");
      }
    } else if (p.type === "cauldron") {
      const bub = Math.sin(anim / 190);
      drawShadow(g, px + 16, py + 27, 11, 4, 0.35);
      fr(g, px + 5, py + 11, 22, 16, "#182030");
      fr(g, px + 7, py + 13, 18, 12, "#334155");
      fr(g, px + 8, py + 11, 16, 5, "#10b981");
      g.fillStyle = "#6ee7b7";
      g.beginPath(); g.arc(px + 13, py + 11 - bub * 1.5, 2.2, 0, Math.PI * 2);
      g.arc(px + 19, py + 9 + bub * 1.5, 1.8, 0, Math.PI * 2); g.fill();
      fr(g, px + 9, py + 26, 4, 3, "#0f172a");
      fr(g, px + 19, py + 26, 4, 3, "#0f172a");
    } else {
      const isRack = p.type === "rackMix" || p.type === "rackSeals", isSeals = p.type === "shelfSeals" || p.type === "rackSeals";
      fr(g, px + 2, py + 5, 28, 26, "rgba(12,18,28,.24)"); fr(g, px + 1, py + (isRack ? 3 : 1), 30, isRack ? 27 : 29, "#182030");
      fr(g, px + 3, py + (isRack ? 5 : 3), 26, isRack ? 23 : 25, "#78350f");
      fr(g, px + 4, py + 12, 24, 2, "#b45309"); fr(g, px + 4, py + 22, 24, 2, "#b45309");
      const cols = isSeals ? ["#facc15", "#e2e8f0", "#f59e0b", "#c084fc"] : ["#ef4444", "#38bdf8", "#22c55e", "#f59e0b"];
      [5, 11, 17, 23].forEach((ox, idx) => {
        fr(g, px + ox, py + 6, 4, 6, cols[idx % cols.length]); fr(g, px + ox + 1, py + 5, 2, 1.5, "#ffffff");
        fr(g, px + ox, py + 16, 4, 6, cols[(idx + 2) % cols.length]); fr(g, px + ox + 1, py + 15, 2, 1.5, "#fef3c7");
      });
    }
  }


  function resolveFloorKind(def, theme, x, y) {
    if (def && Array.isArray(def.floorZones)) {
      for (let i = 0; i < def.floorZones.length; i++) {
        const z = def.floorZones[i];
        if (x >= z.x0 && x <= z.x1 && y >= z.y0 && y <= z.y1) return z.floor;
      }
    }
    return theme.floor;
  }

  function drawFloorTile(g, def, theme, x, y, px, py, TILE, anim) {
    const variant = (((x * 7 + y * 13) & 3) === 0) ? 1 : 0;
    const fKind = resolveFloorKind(def, theme, x, y);
    let key = null;
    if (fKind === "pasture") {
      const isGrass = (x <= 2 || x >= def.w - 3) && y >= 3 && y <= 7;
      key = `interior.fdr.floor.${isGrass ? "pasture_grass" : "pasture_dirt"}.${variant}`;
    } else if (fKind === "tatami") {
      key = "interior.fdr.floor.tatami.0";
    } else {
      key = `interior.fdr.floor.${fKind}.${variant}`;
    }
    if (drawAtlasSprite(g, key, px, py, TILE, TILE, { anim })) return;

    const alt = ((x + y) % 2) === 0;
    if (def.floorStyle === "parquet") fr(g, px, py, TILE, TILE, alt ? "#e7d4b1" : "#dec79f");
    else if (def.floorStyle === "pasture") fr(g, px, py, TILE, TILE, ((x <= 2 || x >= 9) && y >= 3 && y <= 7) ? (alt ? "#6ab25c" : "#5ea352") : (alt ? "#dfc896" : "#d4b981"));
    else if (def.floorStyle === "runic") fr(g, px, py, TILE, TILE, alt ? "#31244d" : "#281d40");
    else if (def.floorStyle === "stone") fr(g, px, py, TILE, TILE, alt ? "#44403c" : "#3a3633");
    else if (def.floorStyle === "noble") fr(g, px, py, TILE, TILE, alt ? "#b8824c" : "#a8723e");
    else if (def.floorStyle === "astral") fr(g, px, py, TILE, TILE, alt ? "#172554" : "#1e293b");
    else fr(g, px, py, TILE, TILE, alt ? "#f5e8cc" : "#e3c998");
  }

  function renderGroundLayer(rc) {
    const { ctx: g, def, anim, roomOffX, roomOffY, tilePx: TILE, grid, T_EXIT } = rc;
    const vw = rc.viewW || 448, vh = rc.viewH || 352;
    const theme = getRoomTheme(def);
    const frameKey = `interior.fdr.frame.${theme.frame}`;
    const wallKey = `interior.fdr.wall.${theme.wall}`;

    fr(g, 0, 0, vw, vh, "#0b1120");
    fr(g, roomOffX - 4, Math.max(0, roomOffY - 12), def.w * TILE + 8, def.h * TILE + 16, "#090d18");

    const crownH = 12;
    const crownY = roomOffY - crownH + 2;
    if (crownY >= -8) {
      drawAtlasSprite(g, `${frameKey}.tl`, roomOffX, crownY, TILE, TILE, { anim });
      for (let x = 1; x < def.w - 1; x++) {
        drawAtlasSprite(g, `${frameKey}.t`, roomOffX + x * TILE, crownY, TILE, crownH + 2, { anim });
      }
      drawAtlasSprite(g, `${frameKey}.tr`, roomOffX + (def.w - 1) * TILE, crownY, TILE, TILE, { anim });
    }

    const exTiles = def.exitTiles || [];
    const exMinX = exTiles.length ? Math.min(...exTiles.map(t => t[0])) : -1;
    const exMaxX = exTiles.length ? Math.max(...exTiles.map(t => t[0])) : -1;

    for (let y = 0; y < def.h; y++) {
      for (let x = 0; x < def.w; x++) {
        const px = roomOffX + x * TILE, py = roomOffY + y * TILE, t = grid[y][x];
        const isLeft = x === 0;
        const isRight = x === def.w - 1;
        const isBot = y === def.h - 1;

        if (isLeft && isBot) {
          if (!drawAtlasSprite(g, `${frameKey}.bl`, px, py, TILE, TILE, { anim })) fr(g, px, py, TILE, TILE, "#1e293b");
        } else if (isRight && isBot) {
          if (!drawAtlasSprite(g, `${frameKey}.br`, px, py, TILE, TILE, { anim })) fr(g, px, py, TILE, TILE, "#1e293b");
        } else if (isLeft) {
          if (!drawAtlasSprite(g, `${frameKey}.l`, px, py, TILE, TILE, { anim })) fr(g, px, py, TILE, TILE, "#1e293b");
        } else if (isRight) {
          if (!drawAtlasSprite(g, `${frameKey}.r`, px, py, TILE, TILE, { anim })) fr(g, px, py, TILE, TILE, "#1e293b");
        } else if (y === 0) {
          const hPos = (x === 1) ? "l" : (x === def.w - 2) ? "r" : "m";
          if (!drawAtlasSprite(g, `${wallKey}.top.${hPos}`, px, py, TILE, TILE, { anim })) {
            fr(g, px, py, TILE, TILE, def.wallBase || "#334155");
          }
        } else if (y === 1) {
          const hPos = (x === 1) ? "l" : (x === def.w - 2) ? "r" : "m";
          if (!drawAtlasSprite(g, `${wallKey}.bot.${hPos}`, px, py, TILE, TILE, { anim })) {
            fr(g, px, py, TILE, TILE, def.wallWainscot || "#1e293b");
          }
        } else if (isBot && t !== T_EXIT) {
          const nextIsExit = (x + 1 < def.w) && grid[y][x + 1] === T_EXIT;
          const prevIsExit = (x - 1 >= 0) && grid[y][x - 1] === T_EXIT;
          const bKey = nextIsExit ? `${frameKey}.door_l` : (prevIsExit ? `${frameKey}.door_r` : `${frameKey}.b`);
          if (!drawAtlasSprite(g, bKey, px, py, TILE, TILE, { anim })) {
            fr(g, px, py, TILE, TILE, "#182030");
          }
        } else if (t === 1) {
          const isStonePart = (theme.frame === "stone") || (def.id === "cottage_green");
          const pKey = isStonePart ? "interior.fdr.frame.stone.l" : "interior.fdr.frame.wood.l";
          if (!drawAtlasSprite(g, pKey, px, py, TILE, TILE, { anim })) {
            fr(g, px, py, TILE, TILE, isStonePart ? "#475569" : "#78350f");
          }
          fr(g, px + 2, py, TILE - 4, 4, isStonePart ? "rgba(226,232,240,.22)" : "rgba(253,230,138,.20)");
          fr(g, px, py + TILE - 4, TILE, 4, "rgba(15,23,42,.35)");
        } else {
          drawFloorTile(g, def, theme, x, y, px, py, TILE, anim);
          if (t === T_EXIT) {
            const matKey = (x === exMinX) ? "interior.fdr.exit_mat.l" : (x === exMaxX) ? "interior.fdr.exit_mat.r" : "interior.fdr.exit_mat.m";
            drawAtlasSprite(g, matKey, px, py + 4, TILE, TILE - 6, { anim });
          }
        }
      }
    }
  }

  function drawFdrCarpet(g, def, theme, roomOffX, roomOffY, TILE, anim) {
    const c = def.carpet;
    if (!c) return;
    const prefix = `interior.fdr.carpet.${theme.carpet || "red"}`;
    let drewAny = false;
    for (let y = c.y0; y <= c.y1; y++) {
      for (let x = c.x0; x <= c.x1; x++) {
        const isTop = y === c.y0, isBot = y === c.y1;
        const isLeft = x === c.x0, isRight = x === c.x1;
        let slice = "c";
        if (isTop && isLeft) slice = "tl";
        else if (isTop && isRight) slice = "tr";
        else if (isBot && isLeft) slice = "bl";
        else if (isBot && isRight) slice = "br";
        else if (isTop) slice = "t";
        else if (isBot) slice = "b";
        else if (isLeft) slice = "l";
        else if (isRight) slice = "r";
        if (drawAtlasSprite(g, `${prefix}.${slice}`, roomOffX + x * TILE, roomOffY + y * TILE, TILE, TILE, { anim })) {
          drewAny = true;
        }
      }
    }
    if (!drewAny) {
      const cx = roomOffX + c.x0 * TILE + 4, cy = roomOffY + c.y0 * TILE + 4;
      const cw = (c.x1 - c.x0 + 1) * TILE - 8, ch = (c.y1 - c.y0 + 1) * TILE - 8;
      fr(g, cx, cy, cw, ch, c.border); fr(g, cx + 3, cy + 3, cw - 6, ch - 6, c.fill); fr(g, cx + 7, cy + 7, cw - 14, ch - 14, c.inner);
    }
  }

  function renderReliefLayer(rc) {
    const { ctx: g, def, anim, roomOffX, roomOffY, tilePx: TILE, nearbyNpc } = rc;
    const theme = getRoomTheme(def);
    fr(g, roomOffX + TILE, roomOffY + 2 * TILE, (def.w - 2) * TILE, 6, "rgba(10,14,26,.22)");
    fr(g, roomOffX + TILE, roomOffY + 2 * TILE, 4, (def.h - 3) * TILE, "rgba(10,14,26,.14)");
    fr(g, roomOffX + (def.w - 1) * TILE - 4, roomOffY + 2 * TILE, 4, (def.h - 3) * TILE, "rgba(10,14,26,.14)");

    (def.wallDecor || []).forEach(wd => {
      const wx = roomOffX + wd.x * TILE;
      if (wd.type === "window") {
        fr(g, wx + 3, roomOffY + 14, 26, 26, "#182030"); fr(g, wx + 5, roomOffY + 16, 22, 22, "#7dd3fc");
        fr(g, wx + 7, roomOffY + 18, 7, 7, "#e0f2fe"); fr(g, wx + 17, roomOffY + 27, 7, 7, "#e0f2fe");
        fr(g, wx + 15, roomOffY + 16, 2, 22, "#182030"); fr(g, wx + 5, roomOffY + 26, 22, 2, "#182030");
        fr(g, wx + 2, roomOffY + 40, 28, 4, "#94a3b8"); fr(g, wx + 4, roomOffY + 2 * TILE + 2, 24, 14, "rgba(224,242,254,.16)");
      } else if (wd.type === "medCross") {
        const cx = wx + TILE, cy = roomOffY + 32;
        g.fillStyle = "#ffffff"; g.beginPath(); g.arc(cx, cy, 15, 0, Math.PI * 2); g.fill();
        g.strokeStyle = "#182030"; g.lineWidth = 2; g.stroke();
        fr(g, cx - 4, cy - 10, 8, 20, "#e11d48"); fr(g, cx - 10, cy - 4, 20, 8, "#e11d48");
      } else if (wd.type === "awning") {
        for (let ax = 0; ax < wd.w * TILE; ax += 16) fr(g, wx + ax, roomOffY + 6, 16, 10, ((ax / 16) % 2 === 0) ? "#2563eb" : "#f8fafc");
        fr(g, wx, roomOffY + 16, wd.w * TILE, 2, "#182030");
      } else if (wd.type === "shopCrest") {
        const cx = wx + TILE, cy = roomOffY + 34;
        fr(g, cx - 22, cy - 12, 44, 24, "#182030"); fr(g, cx - 20, cy - 10, 40, 20, "#1d4ed8"); fr(g, cx - 18, cy - 8, 36, 16, "#2563eb");
        g.fillStyle = "#fde047"; g.beginPath(); g.arc(cx, cy, 6.5, 0, Math.PI * 2); g.fill(); fr(g, cx - 2, cy - 4, 4, 8, "#b45309");
      } else if (wd.type === "enclosureCrest") {
        const cx = wx + TILE, cy = roomOffY + 32;
        fr(g, cx - 22, cy - 12, 44, 24, "#182030"); fr(g, cx - 20, cy - 10, 40, 20, "#15803d");
        g.fillStyle = "#fef08a"; g.beginPath(); g.arc(cx, cy + 2, 5.5, 0, Math.PI * 2); g.fill();
        [-7, -2.5, 2.5, 7].forEach(ox => { g.beginPath(); g.arc(cx + ox, cy - 5, 2.2, 0, Math.PI * 2); g.fill(); });
      } else if (wd.type === "stainedGlass") {
        fr(g, wx + 4, roomOffY + 12, 24, 30, "#182030"); fr(g, wx + 6, roomOffY + 14, 20, 26, "#4c1d95");
        fr(g, wx + 8, roomOffY + 16, 7, 11, "#a855f7"); fr(g, wx + 17, roomOffY + 16, 7, 11, "#38bdf8");
        fr(g, wx + 8, roomOffY + 29, 16, 9, "#f59e0b"); fr(g, wx + 15, roomOffY + 14, 2, 26, "#182030");
      } else if (wd.type === "runeCrest") {
        const cx = wx + TILE, cy = roomOffY + 32, p = 0.65 + 0.35 * Math.sin(anim / 260);
        g.strokeStyle = `rgba(216,180,254,${p})`; g.lineWidth = 2.5;
        g.beginPath(); g.arc(cx, cy, 14, 0, Math.PI * 2); g.stroke();
        g.fillStyle = "#c084fc"; g.beginPath(); g.arc(cx, cy, 6, 0, Math.PI * 2); g.fill();
        fr(g, cx - 2, cy - 2, 4, 4, "#fef08a");
      } else if (wd.type === "forgeBanner" || wd.type === "trainingBanner") {
        const isTr = wd.type === "trainingBanner", cx = wx + TILE, cy = roomOffY + 32;
        fr(g, cx - 20, cy - 13, 40, 26, "#182030"); fr(g, cx - 18, cy - 11, 36, 22, isTr ? "#0369a1" : "#9a3412");
        fr(g, cx - 14, cy - 7, 28, 14, isTr ? "#38bdf8" : "#f97316");
        fr(g, cx - 6, cy - 3, 12, 6, "#fef08a");
      } else if (wd.type === "worldMap") {
        const mw = (wd.w || 4) * TILE - 12;
        fr(g, wx + 6, roomOffY + 12, mw, 36, "#182030"); fr(g, wx + 8, roomOffY + 14, mw - 4, 32, "#f59e0b");
        fr(g, wx + 11, roomOffY + 17, mw - 10, 26, "#dbeafe");
        fr(g, wx + 18, roomOffY + 21, 26, 12, "#4ade80"); fr(g, wx + 54, roomOffY + 24, 34, 13, "#22c55e");
        fr(g, wx + 92, roomOffY + 20, 16, 10, "#eab308");
      } else if (wd.type === "dojoBanner") {
        fr(g, wx + 5, roomOffY + 10, 22, 36, "#182030"); fr(g, wx + 7, roomOffY + 12, 18, 32, "#dc2626");
        fr(g, wx + 13, roomOffY + 17, 6, 4, "#fef08a"); fr(g, wx + 12, roomOffY + 24, 8, 3, "#fef08a"); fr(g, wx + 14, roomOffY + 31, 4, 6, "#fef08a");
      } else if (wd.type === "dojoCrest") {
        const cx = wx + TILE, cy = roomOffY + 32;
        fr(g, cx - 22, cy - 12, 44, 24, "#182030"); fr(g, cx - 20, cy - 10, 40, 20, "#991b1b");
        fr(g, cx - 12, cy - 2, 24, 4, "#facc15"); fr(g, cx - 2, cy - 8, 4, 16, "#facc15");
      } else if (wd.type === "astralArch") {
        const aw = (wd.w || 4) * TILE - 8, p = 0.55 + 0.45 * Math.sin(anim / 240);
        fr(g, wx + 4, roomOffY + 10, aw, 42, "#0f172a");
        g.strokeStyle = `rgba(56,189,248,${p})`; g.lineWidth = 2; g.strokeRect(wx + 6, roomOffY + 12, aw - 4, 38);
        [18, 42, 68, 92].forEach((ox, i) => fr(g, wx + ox, roomOffY + 18 + (i % 2) * 10, 3, 3, "#e0f2fe"));
      } else if (wd.type === "balconyDoor") {
        const bw = (wd.w || 2) * TILE - 6;
        fr(g, wx + 3, roomOffY + 8, bw, 48, "#182030");
        fr(g, wx + 5, roomOffY + 10, bw - 4, 44, "#92400e");
        fr(g, wx + 8, roomOffY + 13, bw - 10, 34, "#7dd3fc");
        fr(g, wx + 10, roomOffY + 15, (bw - 16) * 0.5, 16, "#e0f2fe");
        fr(g, wx + 12 + (bw - 16) * 0.5, roomOffY + 15, (bw - 16) * 0.5, 16, "#bae6fd");
        fr(g, wx + 8, roomOffY + 35, bw - 10, 3, "#78350f");
        for (let rx = 12; rx < bw - 8; rx += 8) fr(g, wx + rx, roomOffY + 38, 2, 9, "#78350f");
        [14, 24, 34, 44].forEach((fx, i) => {
          if (fx < bw - 6) {
            g.fillStyle = i % 2 === 0 ? "#f472b6" : "#fb7185";
            g.beginPath(); g.arc(wx + fx, roomOffY + 35, 3, 0, Math.PI * 2); g.fill();
          }
        });
      } else if (wd.type === "greenhouseGlass") {
        const gw = (wd.w || 4) * TILE - 4;
        fr(g, wx + 2, roomOffY + 8, gw, 48, "#134e4a");
        fr(g, wx + 4, roomOffY + 10, gw - 4, 44, "#99f6e4");
        fr(g, wx + 6, roomOffY + 12, gw - 8, 22, "#ccfbf1");
        fr(g, wx + 6, roomOffY + 36, gw - 8, 16, "#5eead4");
        for (let gx = 0; gx <= (wd.w || 4); gx++) {
          fr(g, wx + gx * TILE + (gx === 0 ? 2 : -1), roomOffY + 8, 3, 48, "#0f766e");
        }
        fr(g, wx + 2, roomOffY + 33, gw, 3, "#0f766e");
        for (let lx = 14; lx < gw - 8; lx += 22) {
          g.fillStyle = "rgba(21,128,61,.35)";
          g.beginPath(); g.arc(wx + lx, roomOffY + 42, 8, 0, Math.PI * 2); g.fill();
        }
      } else if (wd.type === "flowerGarland") {
        const gw = (wd.w || 4) * TILE - 8;
        fr(g, wx + 4, roomOffY + 18, gw, 4, "#15803d");
        const cols = ["#f472b6", "#fde047", "#fb7185", "#93c5fd"];
        for (let fx = 10; fx < gw - 4; fx += 14) {
          g.fillStyle = "#16a34a"; g.beginPath(); g.arc(wx + 4 + fx, roomOffY + 21, 4.5, 0, Math.PI * 2); g.fill();
          g.fillStyle = cols[(fx / 14 | 0) % cols.length]; g.beginPath(); g.arc(wx + 4 + fx, roomOffY + 20, 2.6, 0, Math.PI * 2); g.fill();
        }
      } else if (wd.type === "blueprintWall") {
        const bw = (wd.w || 2) * TILE - 8;
        fr(g, wx + 4, roomOffY + 14, bw, 32, "#182030");
        fr(g, wx + 6, roomOffY + 16, bw - 4, 28, "#1d4ed8");
        fr(g, wx + 9, roomOffY + 20, bw - 10, 2, "#93c5fd");
        fr(g, wx + 12, roomOffY + 26, bw - 18, 8, "rgba(186,230,253,.35)");
        g.strokeStyle = "#e0f2fe"; g.lineWidth = 1.2; g.strokeRect(wx + 12.5, roomOffY + 26.5, bw - 19, 8);
      } else if (wd.type === "herbShelfWall") {
        const hw = (wd.w || 2) * TILE - 8;
        fr(g, wx + 4, roomOffY + 16, hw, 4, "#78350f");
        fr(g, wx + 4, roomOffY + 34, hw, 4, "#78350f");
        for (let hx = 10; hx < hw - 6; hx += 12) {
          fr(g, wx + 4 + hx, roomOffY + 20, 4, 10, "#15803d");
          fr(g, wx + 5 + hx, roomOffY + 28, 2, 3, "#a855f7");
          fr(g, wx + 4 + hx, roomOffY + 38, 5, 7, "#34d399");
        }
      } else if (wd.type === "chimneyFlue") {
        const cw = (wd.w || 2) * TILE - 12;
        fr(g, wx + 6, roomOffY + 2, cw, 56, "#182030");
        fr(g, wx + 8, roomOffY + 4, cw - 4, 52, "#475569");
        fr(g, wx + 10, roomOffY + 14, cw - 8, 3, "#64748b");
        fr(g, wx + 10, roomOffY + 30, cw - 8, 3, "#64748b");
        fr(g, wx + 10, roomOffY + 46, cw - 8, 3, "#64748b");
      }
    });

    drawFdrCarpet(g, def, theme, roomOffX, roomOffY, TILE, anim);

    const spots = Array.isArray(def.serviceSpots) ? def.serviceSpots : (def.serviceSpot ? [def.serviceSpot] : []);
    spots.forEach(sp => {
      const sx = roomOffX + sp.x * TILE, sy = roomOffY + sp.y * TILE;
      fr(g, sx + 4, sy + 4, TILE - 8, TILE - 8, `rgba(251,191,36,${0.18 + 0.12 * Math.sin(anim / 220)})`);
      g.strokeStyle = nearbyNpc ? "#f59e0b" : "rgba(251,191,36,.58)";
      g.lineWidth = nearbyNpc ? 2 : 1.2;
      g.strokeRect(sx + 4.5, sy + 4.5, TILE - 9, TILE - 9);
    });

    const exTiles = def.exitTiles || [];
    if (exTiles.length) {
      const minX = Math.min(...exTiles.map(t => t[0])), maxX = Math.max(...exTiles.map(t => t[0])), ey = exTiles[0][1];
      const rx = roomOffX + minX * TILE, ry = roomOffY + ey * TILE, rw = (maxX - minX + 1) * TILE;
      const bob = Math.sin(anim / 210) * 1.5;
      g.save();
      g.fillStyle = "rgba(15,23,42,.55)";
      g.fillRect(rx + rw * 0.5 - 24, ry + 11 + bob, 48, 12);
      g.fillStyle = "#fef08a";
      g.font = "900 9px sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText("▼ SORTIE", rx + rw * 0.5, ry + 17.5 + bob);
      g.restore();
    }

    (def.stairs || []).forEach(st => {
      const sx = roomOffX + st.x * TILE, sy = roomOffY + st.y * TILE;
      const isStone = st.style === "stone";
      fr(g, sx + 2, sy + 2, TILE - 4, TILE - 4, "#0f172a");
      if (isStone) {
        fr(g, sx + 4, sy + 4, TILE - 8, TILE - 8, "#334155");
        for (let i = 0; i < 5; i++) {
          const wStep = TILE - 10 - i * 2;
          const col = i % 2 === 0 ? "#94a3b8" : "#64748b";
          fr(g, sx + 5 + (st.dir === "up" ? i : 0), sy + 5 + i * 4.4, wStep, 3.6, col);
        }
        g.fillStyle = "#1e293b";
        g.beginPath(); g.arc(sx + (st.dir === "up" ? 8 : TILE - 8), sy + TILE * 0.5, 4, 0, Math.PI * 2); g.fill();
      } else {
        fr(g, sx + 4, sy + 4, TILE - 8, TILE - 8, "#451a03");
        for (let i = 0; i < 5; i++) {
          const stepCol = st.dir === "up"
            ? (i % 2 === 0 ? "#d99b52" : "#b45309")
            : (i % 2 === 0 ? "#92400e" : "#78350f");
          fr(g, sx + 6, sy + 5 + i * 4.5, TILE - 12, 3.6, stepCol);
        }
        fr(g, sx + 4, sy + 4, 2, TILE - 8, "#fde68a");
        fr(g, sx + TILE - 6, sy + 4, 2, TILE - 8, "#fde68a");
      }
      const bob = Math.sin(anim / 220) * 1.3;
      const tag = st.dir === "up" ? "▲ ÉTAGE" : "▼ RDC";
      g.save();
      g.fillStyle = "rgba(15,23,42,.78)";
      g.fillRect(sx - 6, sy - 11 + bob, TILE + 12, 11);
      g.fillStyle = "#fef08a";
      g.font = "900 8px sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(tag, sx + TILE * 0.5, sy - 5.2 + bob);
      g.restore();
    });

    if (rc.nearbyProp && rc.nearbyProp.inspect) {
      const p = rc.nearbyProp;
      const cx = roomOffX + (p.x + (p.w || 1) * 0.5) * TILE;
      const cy = roomOffY + p.y * TILE - 4 + Math.sin(anim / 200) * 2;
      g.save();
      g.fillStyle = "rgba(15,23,42,.82)";
      g.beginPath(); g.arc(cx, cy, 7, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#fde047"; g.lineWidth = 1.2; g.stroke();
      g.fillStyle = "#fef08a"; g.font = "900 9px sans-serif";
      g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText("✦", cx, cy + 0.5);
      g.restore();
    }
  }

  function renderYSortedLayer(rc) {
    const { ctx: g, def, anim, roomOffY, tilePx: TILE, npcs, player } = rc;
    const items = [];
    (def.props || []).forEach(p => items.push({ y: roomOffY + (p.y + (p.h || 1)) * TILE - 2, draw: () => drawProp(g, p, anim, rc) }));
    (def.counters || []).forEach(([cx, cy]) => items.push({ y: roomOffY + (cy + 1) * TILE - 2, draw: () => drawCounterTile(g, cx, cy, def, anim, rc) }));
    (npcs || []).forEach(n => items.push({ y: roomOffY + (n.y + 0.5) * TILE + 10, draw: () => drawInteriorNpc(g, n, anim, rc) }));
    if (player) items.push({ y: roomOffY + (player.y + 0.5) * TILE + 10, draw: () => drawTrainer(g, rc) });
    items.sort((a, b) => a.y - b.y);
    for (let i = 0; i < items.length; i++) items[i].draw();
  }

  function renderOverlayLayer(rc) {
    const { ctx: g, def, anim, roomOffX, roomOffY, tilePx: TILE, player, dustParticles, healParticles, healFxTimer } = rc;
    const vw = rc.viewW || 448, vh = rc.viewH || 352;
    g.save();
    g.globalCompositeOperation = "lighter";
    const glow = g.createRadialGradient(vw * 0.5, roomOffY + 3.5 * TILE, 12, vw * 0.5, roomOffY + 3.5 * TILE, 175);
    glow.addColorStop(0, def.glowColor || (def.id === "infirmary" ? "rgba(186,230,253,.14)" : "rgba(254,240,138,.16)"));
    glow.addColorStop(1, "rgba(254,240,138,0)");
    g.fillStyle = glow;
    g.fillRect(roomOffX, roomOffY, def.w * TILE, def.h * TILE);
    if (Array.isArray(def.sunbeams)) {
      def.sunbeams.forEach(sb => {
        const bx = roomOffX + sb.x * TILE;
        const bw = (sb.w || 2) * TILE;
        const grad = g.createLinearGradient(bx, roomOffY + TILE, bx + 18, roomOffY + (def.h - 2) * TILE);
        grad.addColorStop(0, sb.color || "rgba(254,249,195,.22)");
        grad.addColorStop(1, "rgba(254,249,195,0)");
        g.fillStyle = grad;
        g.beginPath();
        g.moveTo(bx + 4, roomOffY + TILE * 1.4);
        g.lineTo(bx + bw - 4, roomOffY + TILE * 1.4);
        g.lineTo(bx + bw + 14, roomOffY + (def.h - 1.4) * TILE);
        g.lineTo(bx - 6, roomOffY + (def.h - 1.4) * TILE);
        g.closePath();
        g.fill();
      });
    }
    if (healFxTimer > 0 && player) {
      const px = roomOffX + (player.x + 0.5) * TILE, py = roomOffY + (player.y + 0.5) * TILE;
      const hg = g.createRadialGradient(px, py, 4, px, py, 68);
      hg.addColorStop(0, `rgba(74,222,128,${Math.min(0.42, healFxTimer * 0.55)})`);
      hg.addColorStop(1, "rgba(74,222,128,0)");
      g.fillStyle = hg; g.beginPath(); g.arc(px, py, 68, 0, Math.PI * 2); g.fill();
    }
    g.restore();

    const tSec = anim / 1000;
    const pts = dustParticles || [];
    for (let i = 0; i < pts.length; i++) {
      const pt = pts[i];
      g.globalAlpha = 0.18 + 0.16 * Math.sin(tSec * pt.freq + pt.phase);
      g.fillStyle = "#fef9c3"; g.beginPath(); g.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2); g.fill();
    }
    if (healParticles) healParticles.draw(g, null);
    g.globalAlpha = 1;
    if (MR && typeof MR.drawVignette === "function") {
      MR.drawVignette(g, vw, vh, { innerRatio: 0.42, midAlpha: 0.08, outerAlpha: 0.28 });
    } else {
      const vig = g.createRadialGradient(vw * 0.5, vh * 0.5, 140, vw * 0.5, vh * 0.5, Math.hypot(vw * 0.5, vh * 0.5));
      vig.addColorStop(0, "rgba(4,7,16,0)"); vig.addColorStop(1, "rgba(4,7,16,.28)");
      g.fillStyle = vig; g.fillRect(0, 0, vw, vh);
    }
  }

  function renderHudLayer(rc) {
    const { ctx: g, def } = rc;
    const vw = rc.viewW || 448;
    if (MR && typeof MR.drawZoneHeaderPlate === "function") {
      MR.drawZoneHeaderPlate(g, def.title, {
        viewW: vw,
        maxWidth: 224,
        accent: def.accent || "#f59e0b",
        noDigits: typeof MR.isRpgFullscreenMode === "function" ? MR.isRpgFullscreenMode() : false
      });
      return;
    }
    const bw = Math.min(vw - 16, 224);
    fr(g, 7, 7, bw + 2, 28, "#182030"); fr(g, 9, 9, bw - 2, 24, "#f8fafc");
    fr(g, 11, 11, bw - 6, 20, "#0f172a"); fr(g, 11, 11, 4, 20, def.accent || "#f59e0b");
    g.fillStyle = "#fff7d6"; g.font = "bold 11.5px sans-serif"; g.textAlign = "left"; g.textBaseline = "middle";
    g.fillText(def.title, 20, 21.5);
  }

  function drawTransitionOverlay(g, alpha, vw, vh) {
    if (!g || alpha <= 0.005) return;
    if (MR && typeof MR.drawFadeOverlay === "function") {
      MR.drawFadeOverlay(g, alpha, vw || 448, vh || 352, "#080c16");
      return;
    }
    g.save();
    g.globalAlpha = Math.max(0, Math.min(1, alpha));
    g.fillStyle = "#080c16";
    g.fillRect(0, 0, vw || 448, vh || 352);
    g.restore();
  }

  return {
    ROOM_THEMES,
    getRoomTheme,
    renderGroundLayer,
    renderReliefLayer,
    renderYSortedLayer,
    renderOverlayLayer,
    renderHudLayer,
    drawTransitionOverlay
  };
})();
