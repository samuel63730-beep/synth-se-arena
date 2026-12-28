/* ============================================================================
   BIOME 3 — MARAIS BRUMEUX (BÂTIMENTS, CRYPTES Z2/Z5 & INTÉRIEUR Z6 — V8.0-v67)
   Module séparé lié après biome_marais_render.js :
   - Maison de la Sorcière (façade Z1 + intérieur Z6),
   - Grotte Crypte des Vases (Z2 : dalles lisses propres sans grille),
   - Crypte du Boss (Z5 : enceinte 3-rangs symétrique, vitraux fendus G/D, autel runique).
   ============================================================================ */
(function () {
  "use strict";

  const WE = window._WE = window._WE || {};
  const S = WE._maraisShared;
  if (!S) return;

  const {
    TILE_PX, WITCH_COLS,
    spr, sprClean, tileHash, inBox, isRockyCell,
    getLandmarks, isGridWall, drawSoftShadow, drawRadialGlow,
    drawMarshBaseFloor, findMarshSolidProp, drawMarshSolidPropSprite
  } = S;

  function drawMarshBossAltar(ctx, sx, sy, bossAlive, t) {
    const pulse = 0.65 + 0.35 * Math.sin(t * 3.2);
    ctx.save();
    const rad = bossAlive ? 42 + 4 * pulse : 26;
    const grad = ctx.createRadialGradient(sx + 16, sy + 16, 4, sx + 16, sy + 16, rad);
    grad.addColorStop(0, bossAlive ? "rgba(163, 230, 53, 0.36)" : "rgba(74, 222, 128, 0.14)");
    grad.addColorStop(0.65, bossAlive ? "rgba(52, 211, 153, 0.14)" : "rgba(30, 80, 60, 0.06)");
    grad.addColorStop(1, "rgba(20, 83, 45, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(sx + 16, sy + 16, rad, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = bossAlive
      ? "rgba(163, 230, 53, " + (0.42 + 0.18 * pulse).toFixed(2) + ")"
      : "rgba(120, 150, 138, 0.22)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(sx + 16, sy + 20, 22, 13, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(sx + 16, sy + 20, 15, 8.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    drawSoftShadow(ctx, sx + 16, sy + 27, 19, 6.5, 0.50);
    sprClean(ctx, "m3.dsarc_b", sx - 6, sy - 6, 44, 34);
    if (bossAlive) {
      const f = Math.floor(t * 4.8) & 3;
      sprClean(ctx, "m3.raltar_" + f, sx + 6, sy - 26, 20, 36);
      drawRadialGlow(ctx, sx + 16, sy - 14, 18 + 3 * pulse, "163,230,53", 0.38);
    }
    return true;
  }

  function drawWitchHouseFacadeTile(ctx, sx, sy, r, c, cab, t) {
    const dc = c - cab.x0;
    const dr = r - cab.y0;
    if (dc < 0 || dc >= WITCH_COLS.length || dr < 0 || dr > 5) return false;
    const pulse = 0.5 + 0.5 * Math.sin(t * 3.1 + dc * 1.3);

    if (dr <= 3) {
      drawMarshBaseFloor(ctx, sx, sy, r, c, "marais_tourbiere");
      spr(ctx, "m3.wh_" + dr + "_" + dc, sx, sy, TILE_PX, TILE_PX);
      if (dr === 0 && dc === 3) {
        spr(ctx, "m3.wh_peak_l", sx, sy - TILE_PX, TILE_PX, TILE_PX);
        ctx.fillStyle = "rgba(18, 10, 28, 0.34)";
        ctx.fillRect(sx + 10, sy - TILE_PX + 12, TILE_PX - 10, TILE_PX - 12);
      }
      if (dr === 0 && dc === 4) {
        spr(ctx, "m3.wh_peak_r", sx, sy - TILE_PX, TILE_PX, TILE_PX);
        ctx.fillStyle = "rgba(18, 10, 28, 0.34)";
        ctx.fillRect(sx, sy - TILE_PX + 12, TILE_PX - 10, TILE_PX - 12);
      }
      ctx.fillStyle = dr <= 2 ? "rgba(16, 10, 26, 0.38)" : "rgba(18, 14, 28, 0.42)";
      ctx.fillRect(sx, sy, TILE_PX, TILE_PX);

      if (dr === 0 && dc === 6) {
        ctx.fillStyle = "rgba(10, 8, 16, 0.48)";
        ctx.fillRect(sx + 3, sy + 13, 26, 5);
        spr(ctx, "m3.chimney_shaft", sx + 4, sy + 2, 24, 14);
        spr(ctx, "m3.chimney_cap", sx + 4, sy - 16, 24, 22);
        ctx.fillStyle = "rgba(22, 16, 30, 0.35)";
        ctx.fillRect(sx + 4, sy - 16, 24, 30);
      }
      if (dr === 2 && dc === 4) {
        spr(ctx, "m3.win_small_l", sx - 12, sy + 6, 24, 24);
        ctx.fillStyle = "rgba(132, 204, 22, " + (0.42 + 0.14 * pulse).toFixed(2) + ")";
        ctx.fillRect(sx - 7, sy + 11, 14, 14);
      }
      if (dr === 3) {
        if (dc === 1 || dc === 6) {
          spr(ctx, "m3.win_dark", sx + 4, sy + 5, 24, 24);
          ctx.fillStyle = dc === 1
            ? "rgba(168, 85, 247, " + (0.45 + 0.14 * pulse).toFixed(2) + ")"
            : "rgba(132, 204, 22, " + (0.45 + 0.14 * pulse).toFixed(2) + ")";
          ctx.fillRect(sx + 9, sy + 10, 14, 14);
        } else if (dc === 0) {
          sprClean(ctx, "m3.hw_web_a", sx + 2, sy + 4, 20, 20);
        } else if (dc === 7) {
          sprClean(ctx, "m3.hw_web_b", sx + 10, sy + 4, 20, 20);
        }
      }
      return true;
    }

    if (dr === 4) {
      spr(ctx, "m3.wh_w0_" + dc, sx, sy, TILE_PX, TILE_PX);
      ctx.fillStyle = "rgba(16, 14, 24, 0.48)";
      ctx.fillRect(sx, sy, TILE_PX, TILE_PX);

      if (dc === 1 || dc === 6) {
        spr(ctx, "m3.win_lit", sx + 3, sy + 4, 26, 26);
        ctx.fillStyle = "rgba(132, 204, 22, " + (0.42 + 0.14 * pulse).toFixed(2) + ")";
        ctx.fillRect(sx + 8, sy + 9, 16, 16);
      }
      if (dc === 3 || dc === 4) {
        ctx.fillStyle = "#1c1622";
        ctx.fillRect(sx, sy + TILE_PX - 9, TILE_PX, 9);
        ctx.fillStyle = "#4c3b5c";
        ctx.fillRect(sx, sy + TILE_PX - 8, TILE_PX, 2);
        if (dc === 4) sprClean(ctx, "m3.hw_skull_a", sx - 9, sy + 10, 18, 18);
      }
      if (dc === 2 || dc === 5) {
        const lx = dc === 2 ? sx + 18 : sx + 4;
        ctx.fillStyle = "#191520";
        ctx.fillRect(lx + 2, sy + 13, 6, 10);
        ctx.fillStyle = "rgba(163, 230, 53, " + (0.76 + 0.22 * pulse).toFixed(2) + ")";
        ctx.fillRect(lx + 3, sy + 15, 4, 6);
      }
      if (dc === 0) sprClean(ctx, "m3.hw_web_b", sx + 2, sy + 2, 18, 18);
      if (dc === 7) sprClean(ctx, "m3.hw_web_a", sx + 12, sy + 2, 18, 18);
      return true;
    }

    spr(ctx, "m3.wh_w1_" + dc, sx, sy, TILE_PX, TILE_PX);
    ctx.fillStyle = "rgba(14, 14, 22, 0.46)";
    ctx.fillRect(sx, sy, TILE_PX, TILE_PX);
    ctx.fillStyle = "rgba(8, 10, 14, 0.34)";
    ctx.fillRect(sx, sy + TILE_PX - 4, TILE_PX, 4);
    return true;
  }

  function drawBossCryptWallTile(ctx, sx, sy, r, c, box, session) {
    const lm = getLandmarks(session);
    const isCW = (rr, cc) => inBox(rr, cc, box) && isGridWall(session, rr, cc) && !findMarshSolidProp(lm, rr, cc);
    const n = isCW(r - 1, c), s = isCW(r + 1, c), w = isCW(r, c - 1), e = isCW(r, c + 1);
    const s2 = isCW(r + 2, c);
    let key = "m3.dw_top";
    if (!s) key = !w ? "m3.dw_bl" : (!e ? "m3.dw_br" : "m3.dw_bm");
    else if (!s2) key = !w ? "m3.dw_fl" : (!e ? "m3.dw_fr" : "m3.dw_fm");
    else if (!n) key = !w ? "m3.dw_tl" : (!e ? "m3.dw_tr" : "m3.dw_tm");
    else if (!w) key = "m3.dw_ml";
    else if (!e) key = "m3.dw_mr";
    else {
      const se = isCW(r + 1, c + 1), sw = isCW(r + 1, c - 1);
      const s2e = isCW(r + 2, c + 1), s2w = isCW(r + 2, c - 1);
      const ne = isCW(r - 1, c + 1), nw = isCW(r - 1, c - 1);
      if (!se) key = "m3.dw_itl_b";
      else if (!sw) key = "m3.dw_itr_b";
      else if (!s2e) key = "m3.dw_itl_t";
      else if (!s2w) key = "m3.dw_itr_t";
      else if (!ne) key = "m3.dw_ibl";
      else if (!nw) key = "m3.dw_ibr";
    }

    spr(ctx, key, sx, sy, TILE_PX, TILE_PX);
    ctx.fillStyle = "rgba(12, 16, 22, 0.36)";
    ctx.fillRect(sx, sy, TILE_PX, TILE_PX);

    // Mousse et fissures organiques sur les parois anciennes de la crypte
    const h = tileHash(r, c, 911);
    if (s && s2 && (h % 5) === 0 && key === "m3.dw_top") {
      ctx.fillStyle = "rgba(44, 74, 46, 0.32)";
      ctx.fillRect(sx + 4 + (h % 10), sy + 6 + ((h >> 3) % 10), 10 + (h % 6), 5);
    } else if (!s && (h % 4) === 1 && !(r === 8 && c >= 13 && c <= 20)) {
      ctx.fillStyle = "rgba(38, 66, 42, 0.28)";
      ctx.fillRect(sx + 3 + (h % 12), sy + TILE_PX - 9, 9, 6);
    }

    // Façade Nord intérieure uniquement (r=8, c=12..21) : 2 vitraux symétriques + niches barrées centrales
    if (r === 8 && !s) {
      if (c === 13 || c === 19) {
        sprClean(ctx, "m3.gw_l", sx, sy - 20, TILE_PX, 50);
        ctx.fillStyle = "rgba(132, 204, 22, 0.14)";
        ctx.fillRect(sx + 8, sy - 6, TILE_PX - 8, 22);
      } else if (c === 14 || c === 20) {
        sprClean(ctx, "m3.gw_r", sx, sy - 20, TILE_PX, 50);
        ctx.fillStyle = "rgba(132, 204, 22, 0.14)";
        ctx.fillRect(sx, sy - 6, TILE_PX - 8, 22);
      } else if (c === 16 || c === 17) {
        sprClean(ctx, "m3.darch_bar", sx + 3, sy + 2, 26, 26);
      }
    }


    if (!s) {
      ctx.fillStyle = "rgba(6, 8, 12, 0.38)";
      ctx.fillRect(sx, sy + TILE_PX - 3, TILE_PX, 3);
    }
    return true;
  }

  function drawCryptFloor(ctx, sx, sy, r, c, session) {
    const lm = getLandmarks(session);
    const ff = lm && lm.funeraryFloor;
    const h = tileHash(r, c, 409);
    if (ff && inBox(r, c, ff)) {
      const isBorder = (r === ff.y0 || r === ff.y1 || c === ff.x0 || c === ff.x1);
      const sk = isBorder
        ? ((h & 1) ? "m3.flag_dark_a" : "m3.flag_dark_b")
        : ["m3.dcob_a", "m3.dcob_b", "m3.dcob_c", "m3.dcob_d"][h & 3];
      spr(ctx, sk, sx, sy, TILE_PX, TILE_PX);
      ctx.fillStyle = isBorder ? "rgba(16, 24, 26, 0.28)" : "rgba(18, 28, 26, 0.24)";
      ctx.fillRect(sx, sy, TILE_PX, TILE_PX);
      // Joints de dalles anciens et rebord biseauté autour du parvis du Miniboss
      ctx.strokeStyle = "rgba(8, 12, 14, 0.32)";
      ctx.lineWidth = 1;
      ctx.strokeRect(sx + 0.5, sy + 0.5, TILE_PX - 1, TILE_PX - 1);
      if (r === ff.y0) { ctx.fillStyle = "rgba(175, 195, 188, 0.24)"; ctx.fillRect(sx, sy, TILE_PX, 2); }
      if (r === ff.y1) { ctx.fillStyle = "rgba(6, 10, 12, 0.48)"; ctx.fillRect(sx, sy + TILE_PX - 3, TILE_PX, 3); }
      if (c === ff.x0) { ctx.fillStyle = "rgba(175, 195, 188, 0.20)"; ctx.fillRect(sx, sy, 2, TILE_PX); }
      if (c === ff.x1) { ctx.fillStyle = "rgba(6, 10, 12, 0.42)"; ctx.fillRect(sx + TILE_PX - 2, sy, 2, TILE_PX); }
      return;
    }
    const keys = ["m3.cfloor_0", "m3.cfloor_1", "m3.cfloor_2"];
    spr(ctx, keys[h % keys.length], sx, sy, TILE_PX, TILE_PX);
    ctx.fillStyle = "rgba(12, 22, 18, 0.16)";
    ctx.fillRect(sx, sy, TILE_PX, TILE_PX);
  }

  function findCryptSolidProp(lm, r, c) {
    if (!lm) return null;
    if (lm.braziers) {
      for (let i = 0; i < lm.braziers.length; i++) {
        const b = lm.braziers[i];
        if (b.x === c && b.y === r) return { type: "brazier", idx: i, ref: b };
      }
    }
    if (lm.cryptStalagmites) {
      for (let i = 0; i < lm.cryptStalagmites.length; i++) {
        const s = lm.cryptStalagmites[i];
        if (s.x === c && s.y === r) return { type: "stalagmite", idx: i, ref: s };
      }
    }
    if (lm.cryptBoulders) {
      for (let i = 0; i < lm.cryptBoulders.length; i++) {
        const k = lm.cryptBoulders[i];
        if (k.x === c && k.y === r) return { type: "boulder", idx: i, ref: k };
      }
    }
    if (lm.cryptRelics) {
      for (let i = 0; i < lm.cryptRelics.length; i++) {
        const rl = lm.cryptRelics[i];
        if (rl.x === c && rl.y === r) return { type: "relic", idx: i, ref: rl };
      }
    }
    return null;
  }

  function isCryptRockWall(session, lm, r, c) {
    if (!isGridWall(session, r, c)) return false;
    return !findCryptSolidProp(lm, r, c);
  }

  function drawCryptWall(ctx, sx, sy, r, c, t, session) {
    const lm = getLandmarks(session);
    const prop = findCryptSolidProp(lm, r, c);
    if (prop) {
      drawCryptFloor(ctx, sx, sy, r, c, session);
      if (prop.type === "brazier") {
        const bf = Math.floor((t || 0) * 5.2 + prop.idx) & 3;
        drawSoftShadow(ctx, sx + 16, sy + 27, 10, 4, 0.42);
        sprClean(ctx, (prop.ref.tall ? "m3.brazier_" : "m3.dbowl_") + bf, sx + 4, sy - 14, 24, 44);
      } else if (prop.type === "stalagmite") {
        const sk = ["m3.cstal_a", "m3.cstal_b", "m3.cstal_c", "m3.cstal_d"][prop.idx & 3];
        drawSoftShadow(ctx, sx + 16, sy + 27, 11, 4.2, 0.40);
        sprClean(ctx, sk, sx + 4, sy - 14, 24, 44);
      } else if (prop.type === "relic") {
        const k = prop.ref.kind;
        if (k === "pillar") {
          drawSoftShadow(ctx, sx + 16, sy + 28, 12, 4.5, 0.44);
          sprClean(ctx, "m3.dcol_med", sx + 4, sy - 20, 24, 50);
        } else if (k === "sarc") {
          drawSoftShadow(ctx, sx + 16, sy + 26, 15, 5, 0.42);
          sprClean(ctx, "m3.dsarc_b", sx - 6, sy + 1, 44, 30);
        } else {
          drawSoftShadow(ctx, sx + 16, sy + 27, 11, 4.2, 0.42);
          sprClean(ctx, "m3.hw_obelisk_a", sx + 5, sy - 18, 22, 46);
        }
      } else {
        drawSoftShadow(ctx, sx + 16, sy + 26, 12, 4.5, 0.38);
        sprClean(ctx, "m3.crock_" + (prop.ref.kind || 1), sx + 2, sy + 2, 28, 28);
      }
      return true;
    }

    const n  = isCryptRockWall(session, lm, r - 1, c);
    const s  = isCryptRockWall(session, lm, r + 1, c);
    const w  = isCryptRockWall(session, lm, r, c - 1);
    const e  = isCryptRockWall(session, lm, r, c + 1);
    const s2 = isCryptRockWall(session, lm, r + 2, c);
    const s3 = isCryptRockWall(session, lm, r + 3, c);

    let key = "m3.rwall_top";
    if (!s) {
      key = (!w && e) ? "m3.rwall_bl" : ((w && !e) ? "m3.rwall_br" : "m3.rwall_bm");
    } else if (!s2) {
      key = (!w && e) ? "m3.rwall_fl" : ((w && !e) ? "m3.rwall_fr" : "m3.rwall_fm");
    } else if (!s3) {
      key = (!w && e) ? "m3.rwall_ll" : ((w && !e) ? "m3.rwall_lr" : "m3.rwall_lm");
    } else if (!n) {
      key = (!w && e) ? "m3.rwall_tl" : ((w && !e) ? "m3.rwall_tr" : "m3.rwall_tm");
    } else if (!w) {
      key = "m3.rwall_ml";
    } else if (!e) {
      key = "m3.rwall_mr";
    } else {
      const se  = isCryptRockWall(session, lm, r + 1, c + 1);
      const sw  = isCryptRockWall(session, lm, r + 1, c - 1);
      const s2e = isCryptRockWall(session, lm, r + 2, c + 1);
      const s2w = isCryptRockWall(session, lm, r + 2, c - 1);
      const s3e = isCryptRockWall(session, lm, r + 3, c + 1);
      const s3w = isCryptRockWall(session, lm, r + 3, c - 1);
      const ne  = isCryptRockWall(session, lm, r - 1, c + 1);
      const nw  = isCryptRockWall(session, lm, r - 1, c - 1);
      if (!se)       key = "m3.rwall_itl_b";
      else if (!sw)  key = "m3.rwall_itr_b";
      else if (!s2e) key = "m3.rwall_itl_f";
      else if (!s2w) key = "m3.rwall_itr_f";
      else if (!s3e) key = "m3.rwall_itl_t";
      else if (!s3w) key = "m3.rwall_itr_t";
      else if (!ne)  key = "m3.rwall_ibl";
      else if (!nw)  key = "m3.rwall_ibr";
    }

    if (!n || (!s && (!w || !e))) drawCryptFloor(ctx, sx, sy, r, c, session);
    spr(ctx, key, sx, sy, TILE_PX, TILE_PX);
    if (!s) {
      ctx.fillStyle = "rgba(8, 12, 10, 0.28)";
      ctx.fillRect(sx, sy + TILE_PX - 3, TILE_PX, 3);
    }
    return true;
  }

  function drawWitchRugTile(ctx, sx, sy, r, c, rg) {
    if (!inBox(r, c, rg)) return false;
    const isT = r === rg.y0, isB = r === rg.y1, isL = c === rg.x0, isR = c === rg.x1;
    const rk = (isT ? "t" : (isB ? "b" : "")) + (isL ? "l" : (isR ? "r" : "")) || "c";
    if (!spr(ctx, "interior.fdr.carpet.purple." + rk, sx, sy, TILE_PX, TILE_PX)) {
      spr(ctx, "m3.rug_" + rk, sx, sy, TILE_PX, TILE_PX);
    }
    ctx.fillStyle = "rgba(18, 8, 28, 0.24)";
    ctx.fillRect(sx, sy, TILE_PX, TILE_PX);
    return true;
  }

  function drawCabaneFloor(ctx, sx, sy, r, c, tile, lm) {
    const variant = (((c * 7 + r * 13) & 3) === 0) ? 1 : 0;
    const isStoneApron = (r >= 4 && r <= 5 && c >= 9 && c <= 12) || (r >= 7 && r <= 9 && c >= 9 && c <= 12);
    if (isStoneApron) {
      if (!spr(ctx, variant ? "m3.smooth_b" : "m3.smooth_a", sx, sy, TILE_PX, TILE_PX)) {
        spr(ctx, variant ? "m3.istone_b" : "m3.istone_a", sx, sy, TILE_PX, TILE_PX);
      }
      ctx.fillStyle = "rgba(14, 10, 22, 0.34)";
      ctx.fillRect(sx, sy, TILE_PX, TILE_PX);
    } else {
      spr(ctx, ((r + c) & 1) ? "m3.wood_a" : "m3.wood_b", sx, sy, TILE_PX, TILE_PX);
      ctx.fillStyle = "rgba(18, 12, 26, 0.36)";
      ctx.fillRect(sx, sy, TILE_PX, TILE_PX);
    }
    if (lm && lm.rugs) {
      for (let i = 0; i < lm.rugs.length; i++) {
        if (drawWitchRugTile(ctx, sx, sy, r, c, lm.rugs[i])) break;
      }
    }
    const ex = lm && lm.exitDoor;
    if (ex && r === ex.y && (c === ex.x0 || c === ex.x1)) {
      spr(ctx, c === ex.x0 ? "interior.fdr.exit_mat.l" : "interior.fdr.exit_mat.r", sx, sy + 4, TILE_PX, TILE_PX - 6);
    }
    if (r === 4 && c >= 3 && c <= 18) {
      ctx.fillStyle = "rgba(8, 6, 14, 0.34)";
      ctx.fillRect(sx, sy, TILE_PX, 6);
    }
  }

  function drawCabaneDecal(ctx, sx, sy, r, c, tile, t, lm) {
    // 1. Cercle arcanique gravé sur les dalles autour du chaudron central (c=9..12, r=7..9)
    if (r === 8 && c === 10) {
      const pulse = 0.5 + 0.5 * Math.sin((t || 0) * 2.6);
      ctx.save();
      const cx = sx + TILE_PX, cy = sy + 16;
      ctx.strokeStyle = "rgba(168, 85, 247, " + (0.28 + 0.14 * pulse).toFixed(2) + ")";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 52, 34, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "rgba(163, 230, 53, " + (0.22 + 0.12 * pulse).toFixed(2) + ")";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 42, 26, 0, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const ang = (i * Math.PI) / 3 + (t || 0) * 0.18;
        const rx = cx + Math.cos(ang) * 47;
        const ry = cy + Math.sin(ang) * 30;
        ctx.fillStyle = (i & 1) ? "rgba(163, 230, 53, 0.42)" : "rgba(192, 132, 252, 0.42)";
        ctx.fillRect(rx - 2, ry - 2, 4, 4);
      }
      ctx.restore();
    }
    // 2. Détails narratifs au sol (taches de potions, parchemins, herbes séchées, toiles d'angles)
    if (r === 11 && c === 5) {
      ctx.save();
      ctx.fillStyle = "rgba(132, 204, 22, 0.24)";
      ctx.beginPath(); ctx.ellipse(sx + 14, sy + 12, 8, 4.5, 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(168, 85, 247, 0.22)";
      ctx.beginPath(); ctx.ellipse(sx + 23, sy + 19, 5, 3, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (r === 11 && c === 16) {
      ctx.fillStyle = "rgba(218, 202, 168, 0.52)";
      ctx.fillRect(sx + 7, sy + 10, 10, 8);
      ctx.fillStyle = "rgba(92, 68, 52, 0.50)";
      ctx.fillRect(sx + 9, sy + 12, 6, 1.5);
      ctx.fillRect(sx + 9, sy + 15, 5, 1.5);
      ctx.fillStyle = "rgba(205, 186, 152, 0.46)";
      ctx.fillRect(sx + 18, sy + 17, 8, 6);
    } else if (r === 5 && (c === 9 || c === 12)) {
      ctx.fillStyle = "rgba(74, 124, 58, 0.34)";
      ctx.fillRect(sx + 8, sy + 12, 9, 4);
      ctx.fillStyle = "rgba(142, 98, 66, 0.32)";
      ctx.fillRect(sx + 12, sy + 18, 7, 3);
    } else if (r === 17 && c === 3) {
      sprClean(ctx, "m3.hw_web_b", sx + 2, sy + 10, 16, 16);
    } else if (r === 17 && c === 18) {
      sprClean(ctx, "m3.hw_web_a", sx + 14, sy + 10, 16, 16);
    }
  }

  function drawCabaneWall(ctx, sx, sy, r, c, t, nW, sW, wW, eW, lm) {
    const solidProp = findMarshSolidProp(lm, r, c);
    if (solidProp) {
      drawCabaneFloor(ctx, sx, sy, r, c, 0, lm);
      drawMarshSolidPropSprite(ctx, sx, sy, solidProp, t);
      return true;
    }
    const bed = lm && lm.bed;
    if (bed && r === bed.y && c >= bed.x0 && c <= bed.x1) {
      drawCabaneFloor(ctx, sx, sy, r, c, 0, lm);
      if (c === bed.x1) {
        const bx = sx - TILE_PX;
        drawSoftShadow(ctx, bx + 32, sy + 27, 26, 6, 0.36);
        spr(ctx, "m3.i_bed_dark", bx + 2, sy - 10, 60, 42);
        ctx.fillStyle = "rgba(88, 28, 135, 0.24)";
        ctx.fillRect(bx + 6, sy + 4, 52, 22);
      }
      return true;
    }
    if (lm && lm.cabaneProps) {
      for (let i = 0; i < lm.cabaneProps.length; i++) {
        const cp = lm.cabaneProps[i];
        if (cp.x === c && cp.y === r) {
          drawCabaneFloor(ctx, sx, sy, r, c, 0, lm);
          drawSoftShadow(ctx, sx + 16, sy + 27, 11, 4.2, 0.34);
          if (cp.kind === "bottles_a" || cp.kind === "bottles_b") {
            sprClean(ctx, "m3.i_" + cp.kind, sx + 5, sy - 10, 22, 40);
          } else if (cp.kind === "barrel_herb") {
            spr(ctx, "interior.prop.barrel", sx + 4, sy + 2, 24, 26);
            spr(ctx, "interior.prop.shelfPotions", sx + 6, sy - 8, 20, 18);
          } else if (cp.kind === "nightstand") {
            spr(ctx, "interior.prop.nightstand", sx + 4, sy + 2, 24, 26);
            const bf = Math.floor((t || 0) * 5.0) & 3;
            sprClean(ctx, "m3.dbowl_" + bf, sx + 9, sy - 10, 14, 22);
          } else if (cp.kind === "pot_plant") {
            sprClean(ctx, "m3.i_pot_plant", sx + 5, sy - 10, 22, 40);
          } else if (cp.kind === "crystal") {
            spr(ctx, "interior.prop.astralCrystal", sx + 3, sy - 6, 26, 34);
            drawRadialGlow(ctx, sx + 16, sy + 8, 20, "168,85,247", 0.28 + 0.08 * Math.sin((t || 0) * 3.5));
          } else {
            spr(ctx, "interior.prop.ledgerStand", sx + 4, sy - 2, 24, 30);
          }
          return true;
        }
      }
    }
    const ca = lm && lm.cauldron;
    if (ca && r === ca.y && (c === ca.x || c === ca.x1)) {
      drawCabaneFloor(ctx, sx, sy, r, c, 0, lm);
      if (c === ca.x1) {
        const bx = sx - TILE_PX;
        drawSoftShadow(ctx, bx + 32, sy + 28, 25, 6.5, 0.38);
        spr(ctx, "m3.i_alchemy", bx + 2, sy - 12, 60, 42);
        spr(ctx, "interior.prop.runeBrazier", bx + 18, sy - 12, 28, 28);
        const vf = Math.floor(t * 4.4) & 3;
        sprClean(ctx, "m3.avent_" + vf, bx + 20, sy - 24, 24, 24);
        drawRadialGlow(ctx, bx + 32, sy, 26, "132,204,22", 0.34 + 0.10 * Math.sin(t * 4.2));
      }
      return true;
    }
    const al = lm && lm.alchemyTable;
    if (al && r === al.y && c >= al.x0 && c <= al.x1) {
      drawCabaneFloor(ctx, sx, sy, r, c, 0, lm);
      if (c === al.x1) {
        const bx = sx - TILE_PX;
        drawSoftShadow(ctx, bx + 32, sy + 27, 26, 5.5, 0.32);
        spr(ctx, "m3.i_alchemy", bx, sy - 14, TILE_PX * 2, 46);
        spr(ctx, "interior.prop.shelfPotions", bx + 8, sy - 8, 22, 22);
        sprClean(ctx, "m3.hw_pump_sm", bx + 38, sy - 6, 18, 18);
      }
      return true;
    }
    const md = lm && lm.mapDesk;
    if (md && r === md.y && c >= md.x0 && c <= md.x1) {
      drawCabaneFloor(ctx, sx, sy, r, c, 0, lm);
      if (c === md.x1) {
        const bx = sx - TILE_PX;
        drawSoftShadow(ctx, bx + 32, sy + 27, 26, 5.5, 0.32);
        spr(ctx, "m3.i_sideboard", bx, sy - 4, TILE_PX * 2, 34);
        spr(ctx, "interior.prop.grimoireStand", bx + 8, sy - 10, 22, 22);
        sprClean(ctx, "m3.hw_skull_a", bx + 39, sy - 8, 18, 18);
      }
      return true;
    }
    if (lm && lm.crates) {
      for (let i = 0; i < lm.crates.length; i++) {
        if (lm.crates[i].x === c && lm.crates[i].y === r) {
          drawCabaneFloor(ctx, sx, sy, r, c, 0, lm);
          drawSoftShadow(ctx, sx + 16, sy + 27, 11, 4.5, 0.32);
          if (r === 15) {
            spr(ctx, "interior.prop.barrel", sx + 4, sy + 2, 24, 26);
            sprClean(ctx, "m3.hw_skull_b", sx + 8, sy - 5, 16, 16);
          } else {
            sprClean(ctx, "m3.crate_a", sx + 3, sy + 2, 26, 26);
            sprClean(ctx, "m3.hw_pump_carv", sx + 7, sy - 5, 18, 18);
          }
          return true;
        }
      }
    }
    if (r >= 2 && r <= 3 && c >= 3 && c <= 18) {
      const hPos = c === 3 ? "l" : (c === 18 ? "r" : "m");
      const vPos = r === 2 ? "top" : "bot";
      if (!spr(ctx, "interior.fdr.wall.runic." + vPos + "." + hPos, sx, sy, TILE_PX, TILE_PX)) {
        spr(ctx, "m3.hw_goth_wall", sx, sy, TILE_PX, TILE_PX);
      }
      ctx.fillStyle = "rgba(16, 10, 24, 0.42)";
      ctx.fillRect(sx, sy, TILE_PX, TILE_PX);

      if (r === 3 && c === 11) {
        spr(ctx, "m3.i_fireplace", sx - TILE_PX, sy - TILE_PX + 2, TILE_PX * 2, TILE_PX * 2);
        const bf = Math.floor(t * 5.0) & 3;
        sprClean(ctx, "m3.brazier_" + bf, sx - 10, sy - 6, 20, 34);
        drawRadialGlow(ctx, sx, sy + 12, 26, "132,204,22", 0.34 + 0.10 * Math.sin(t * 4.5));
      }
      if (r === 2 && (c === 7 || c === 14)) {
        spr(ctx, "m3.hw_goth_win", sx + 4, sy + 6, 24, 24);
        ctx.fillStyle = "rgba(132, 204, 22, 0.24)";
        ctx.fillRect(sx + 8, sy + 10, 16, 16);
      }
      if (r === 3 && (c === 5 || c === 17)) {
        spr(ctx, "m3.i_bookshelf", sx - TILE_PX + 2, sy - 10, TILE_PX * 2 - 4, 40);
      }
      if (r === 2 && (c === 8 || c === 13)) {
        spr(ctx, c === 8 ? "m3.i_shelf_a" : "m3.i_shelf_b", sx + 4, sy + 6, 24, 24);
      }
      if (r === 2 && c === 15) {
        spr(ctx, "interior.prop.worldMap", sx + 4, sy + 6, 24, 24);
      }
      if (r === 2 && c === 6) {
        spr(ctx, "interior.prop.runeCrest", sx + 4, sy + 6, 24, 24);
      }
      if (r === 2 && c === 3) sprClean(ctx, "m3.hw_web_a", sx + 2, sy + 2, 22, 22);
      if (r === 2 && c === 18) sprClean(ctx, "m3.hw_web_b", sx + 8, sy + 2, 22, 22);
      return true;
    }
    if (r === 19 && c === 9)  { spr(ctx, "interior.fdr.frame.stone.door_l", sx, sy, TILE_PX, TILE_PX); return true; }
    if (r === 19 && c === 12) { spr(ctx, "interior.fdr.frame.stone.door_r", sx, sy, TILE_PX, TILE_PX); return true; }
    if (nW && sW && wW && eW) {
      ctx.fillStyle = "#100c16";
      ctx.fillRect(sx, sy, TILE_PX, TILE_PX);
      return true;
    }
    if (!spr(ctx, "interior.fdr.frame.stone.c", sx, sy, TILE_PX, TILE_PX)) {
      ctx.fillStyle = "#1c1724";
      ctx.fillRect(sx, sy, TILE_PX, TILE_PX);
    }
    ctx.fillStyle = "rgba(10, 8, 16, 0.45)";
    ctx.fillRect(sx, sy, TILE_PX, TILE_PX);
    return true;
  }

  function drawCabaneAtmosphere(rc) {
    const { ctx, camX, camY, t } = rc;
    const cw = ctx.canvas.width, ch = ctx.canvas.height;
    ctx.save();
    const vg = ctx.createRadialGradient(cw * 0.5, ch * 0.48, Math.min(cw, ch) * 0.22, cw * 0.5, ch * 0.5, Math.max(cw, ch) * 0.68);
    vg.addColorStop(0, "rgba(18, 10, 28, 0.04)");
    vg.addColorStop(1, "rgba(8, 5, 16, 0.46)");
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, cw, ch);

    ctx.globalCompositeOperation = "lighter";
    const lights = [
      { x: 10.5, y: 3.5, rad: 96, rgb: "132,204,22", a: 0.24 },
      { x: 10.5, y: 8.0, rad: 104, rgb: "163,230,53", a: 0.28 },
      { x: 4.5,  y: 10.0, rad: 64, rgb: "168,85,247", a: 0.20 },
      { x: 16.5, y: 10.0, rad: 64, rgb: "192,132,252", a: 0.18 },
      { x: 8,    y: 12,   rad: 52, rgb: "251,146,60", a: 0.20 },
      { x: 13,   y: 12,   rad: 52, rgb: "251,146,60", a: 0.20 },
      { x: 8,    y: 15,   rad: 52, rgb: "251,146,60", a: 0.20 },
      { x: 13,   y: 15,   rad: 52, rgb: "251,146,60", a: 0.20 },
      { x: 5,    y: 13,   rad: 44, rgb: "251,191,36", a: 0.18 },
      { x: 18,   y: 7,    rad: 54, rgb: "168,85,247", a: 0.22 }
    ];
    for (let i = 0; i < lights.length; i++) {
      const L = lights[i];
      const px = L.x * TILE_PX - camX + 16;
      const py = L.y * TILE_PX - camY + 12;
      if (px < -120 || py < -120 || px > cw + 120 || py > ch + 120) continue;
      const flick = L.a * (0.88 + 0.12 * Math.sin(t * 4.1 + i * 1.9));
      drawRadialGlow(ctx, px, py, L.rad, L.rgb, flick);
    }
    ctx.restore();
  }


  function drawWitchHouseThreshold(ctx, sx, sy, r, c, cab) {
    const doorL = cab.doorX;
    const doorR = cab.doorX2;
    const stepY = cab.y1 + 1;
    if (r === stepY && (c === doorL || c === doorR)) {
      const isL = c === doorL;
      // Perron en dalles sombres avec rebord de pierre et contremarche sous la double porte
      spr(ctx, isL ? "m3.dcob_a" : "m3.dcob_b", sx, sy, TILE_PX, TILE_PX - 4);
      ctx.fillStyle = "rgba(22, 16, 30, 0.44)";
      ctx.fillRect(sx, sy, TILE_PX, TILE_PX - 4);
      ctx.fillStyle = "rgba(182, 174, 198, 0.24)";
      ctx.fillRect(sx + (isL ? 2 : 0), sy + 1, TILE_PX - 2, 2);
      ctx.fillStyle = "#1a1520";
      ctx.fillRect(sx + (isL ? 1 : 0), sy + TILE_PX - 6, TILE_PX - 1, 5);
      ctx.fillStyle = "rgba(6, 8, 12, 0.42)";
      ctx.fillRect(sx + (isL ? 2 : 0), sy + TILE_PX - 1, TILE_PX - 2, 2);
      ctx.fillStyle = "#261f30";
      if (isL) ctx.fillRect(sx, sy, 3, TILE_PX - 2);
      else ctx.fillRect(sx + TILE_PX - 3, sy, 3, TILE_PX - 2);
      return true;
    }
    if (r === stepY && (c === doorL - 1 || c === doorR + 1)) {
      const isL = c === doorL - 1;
      spr(ctx, isL ? "m3.step_a" : "m3.step_b", sx + (isL ? 10 : 2), sy + 6, 20, 20);
      return false;
    }
    if (r === stepY + 1 && (c === doorL || c === doorR)) {
      const isL = c === doorL;
      spr(ctx, isL ? "m3.step_b" : "m3.step_a", sx + (isL ? 5 : 7), sy + 4, 20, 20);
      return false;
    }
    return false;
  }

  function drawCascadeWaterColumn(ctx, sx, sy, isWfL, r, t, isTopLip, isBase) {
    const x0 = sx + (isWfL ? 5 : 0);
    const w0 = TILE_PX - 5;
    const edgeX = isWfL ? x0 - 3 : sx + TILE_PX - 5;
    ctx.save();

    // 1. Bord rocheux humide sculpté qui encadre la chute dans la falaise
    ctx.fillStyle = "rgba(14, 22, 19, 0.68)";
    ctx.fillRect(edgeX, sy, 3, TILE_PX);
    ctx.fillStyle = "rgba(30, 46, 40, 0.52)";
    ctx.fillRect(isWfL ? edgeX - 1 : edgeX + 3, sy, 2, TILE_PX);

    // 2. Corps de la chute : dégradé eau de source sombre -> turquoise mousseux
    const grad = ctx.createLinearGradient(sx, sy, sx, sy + TILE_PX);
    grad.addColorStop(0, "rgba(28, 60, 56, 0.94)");
    grad.addColorStop(0.5, "rgba(39, 80, 74, 0.95)");
    grad.addColorStop(1, "rgba(52, 102, 92, 0.96)");
    ctx.fillStyle = grad;
    ctx.fillRect(x0, sy, w0, TILE_PX);

    // Profondeur sur le côté extérieur du torrent
    const sideGrad = ctx.createLinearGradient(
      isWfL ? x0 : x0 + w0, sy,
      isWfL ? x0 + 8 : x0 + w0 - 8, sy
    );
    sideGrad.addColorStop(0, "rgba(12, 24, 22, 0.52)");
    sideGrad.addColorStop(1, "rgba(12, 24, 22, 0)");
    ctx.fillStyle = sideGrad;
    ctx.fillRect(isWfL ? x0 : x0 + w0 - 8, sy, 8, TILE_PX);

    // 3. Rubans d'eau translucides & filets d'écume animés à vitesses variées
    const speed1 = (t * 48) % TILE_PX;
    const speed2 = (t * 68) % TILE_PX;
    ctx.fillStyle = "rgba(186, 242, 226, 0.34)";
    for (let i = 0; i < 3; i++) {
      const lx = x0 + 3 + i * 8 + Math.sin(t * 2.5 + i + r) * 1.1;
      const ly = sy + ((speed1 + i * 11 + r * 7) % TILE_PX);
      const h = Math.min(10, sy + TILE_PX - ly);
      if (h > 1) ctx.fillRect(lx, ly, 2.5, h);
    }
    ctx.fillStyle = "rgba(236, 253, 245, 0.42)";
    for (let i = 0; i < 2; i++) {
      const lx = x0 + 6 + i * 11;
      const ly = sy + ((speed2 + i * 15 + (isWfL ? 3 : 9)) % TILE_PX);
      const h = Math.min(7, sy + TILE_PX - ly);
      if (h > 1) ctx.fillRect(lx, ly, 2, h);
    }
    // Légère lueur émeraude des sources du marais
    ctx.fillStyle = "rgba(163, 230, 53, 0.16)";
    ctx.fillRect(x0 + (isWfL ? 7 : 3), sy, w0 - 10, TILE_PX);

    // 4. Crête mousseuse arrondie au déversement supérieur
    if (isTopLip) {
      ctx.fillStyle = "rgba(236, 253, 245, 0.64)";
      ctx.fillRect(x0 + (isWfL ? 1 : 0), sy, w0 - 1, 3.5);
      ctx.fillStyle = "rgba(186, 242, 226, 0.42)";
      ctx.fillRect(x0 + (isWfL ? 2 : 0), sy + 3.5, w0 - 2, 3);
    }

    // 5. Brume et bouillonnement doux au pied de la chute
    if (isBase) {
      const pulse = Math.sin(t * 3.8 + (isWfL ? 0 : 1.4)) * 1.5;
      const mg = ctx.createLinearGradient(sx, sy + TILE_PX - 9, sx, sy + TILE_PX);
      mg.addColorStop(0, "rgba(236, 253, 245, 0)");
      mg.addColorStop(1, "rgba(236, 253, 245, 0.56)");
      ctx.fillStyle = mg;
      ctx.fillRect(x0 - 1, sy + TILE_PX - 9, w0 + 1, 9);
      ctx.fillStyle = "rgba(236, 253, 245, 0.46)";
      ctx.beginPath();
      ctx.ellipse(x0 + w0 * 0.5 + pulse, sy + TILE_PX - 2, w0 * 0.46, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawRavineCascadeCliffTile(ctx, sx, sy, r, c, themeHint, t) {
    const isWfCol = (c >= 4 && c <= 5) || (c >= 26 && c <= 27);
    const isWfL = (c === 4 || c === 26);
    const isWest = (c <= 6);
    // Hors bordure carte (c<0 ou c>31) considéré continu pour éviter tout coin arrondi coupé au bord de l'écran
    const sameSideCliff = (cc) => (isWest ? (cc <= 6) : (cc >= 25));
    const ltC = sameSideCliff(c - 1);
    const rtC = sameSideCliff(c + 1);
    const hK = !ltC ? "l" : (!rtC ? "r" : "m");
    const h = tileHash(r, c, 811);

    // 1. Sommet boisé continu (r=0..5, raccordé en plateau aux épaulements c=7 / c=24 uniquement sur r=0..2)
    if (r <= 5) {
      drawMarshBaseFloor(ctx, sx, sy, r, c, themeHint);
      const isBot = (r === 5);
      const pW = (c === 0) ? true : (c === 25 ? (r <= 2) : true);
      const pE = (c === 31) ? true : (c === 6 ? (r <= 2) : true);
      const pSE = (r === 2 && c === 6) ? false : true;
      const pSW = (r === 2 && c === 25) ? false : true;
      let pk = "m3.cplat_c";
      if (isBot && !pW) pk = "m3.cplat_bl";
      else if (isBot && !pE) pk = "m3.cplat_br";
      else if (isBot) pk = "m3.cplat_bm";
      else if (!pW) pk = "m3.cplat_ml";
      else if (!pE) pk = "m3.cplat_mr";
      else if (!pSE) pk = "m3.cplat_ibr";
      else if (!pSW) pk = "m3.cplat_ibl";
      spr(ctx, pk, sx, sy, TILE_PX, TILE_PX);

      // Source naturelle des Sources Noires (r=2 résurgence, r=3 vasque, r=4..5 chenal) — clippé par tuile (zéro couture/double alpha)
      if (isWfCol && r >= 2) {
        const cx = isWfL ? sx + TILE_PX : sx;
        ctx.save();
        ctx.beginPath();
        ctx.rect(sx, sy, TILE_PX, TILE_PX);
        ctx.clip();
        if (r === 2) {
          // Bouche de résurgence rocheuse ouvrant vers la vasque r=3 (demi-largeurs 22/18/13 raccordées pixel-exact)
          ctx.fillStyle = "#162420";
          ctx.beginPath();
          ctx.ellipse(cx, sy + TILE_PX, 22, 13, 0, Math.PI, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#21423d";
          ctx.beginPath();
          ctx.ellipse(cx, sy + TILE_PX, 18, 10, 0, Math.PI, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#2c5b53";
          ctx.beginPath();
          ctx.ellipse(cx, sy + TILE_PX, 13, 7, 0, Math.PI, Math.PI * 2);
          ctx.fill();
          const pFlow = (t * 14) % 4;
          ctx.fillStyle = "rgba(186, 242, 226, 0.42)";
          ctx.beginPath();
          ctx.ellipse(cx, sy + TILE_PX - 2 + pFlow * 0.4, 8, 2.2, 0, 0, Math.PI * 2);
          ctx.fill();
          // Rochers moussus strictement sur l'arc extérieur de chaque tuile (jamais recouverts par la tuile voisine)
          sprClean(ctx, isWfL ? "m3.rock_b" : "m3.rock_a", sx + (isWfL ? -1 : 13), sy + 7, 20, 17);
          sprClean(ctx, isWfL ? "m3.rock_c" : "m3.rock_d", sx + (isWfL ? 13 : 1), sy + 1, 18, 15);
          sprClean(ctx, isWfL ? "m3.tuft_1" : "m3.tuft_2", sx + (isWfL ? 0 : 20), sy + 20, 12, 10);
        } else if (r === 3) {
          // Vasque continue : haut ±22/18/13 (raccord r=2) -> bassin arrondi -> bas ±29/27/24 (raccord r=4)
          ctx.fillStyle = "#162420";
          ctx.fillRect(cx - 22, sy, 44, 11);
          ctx.beginPath();
          ctx.ellipse(cx, sy + 16, 29, 15, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillRect(cx - 29, sy + 16, 58, 16);
          ctx.fillStyle = "#21423d";
          ctx.fillRect(cx - 18, sy, 36, 11);
          ctx.beginPath();
          ctx.ellipse(cx, sy + 16, 27, 13, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillRect(cx - 27, sy + 16, 54, 16);
          ctx.fillStyle = "#2c5b53";
          ctx.fillRect(cx - 13, sy, 26, 11);
          ctx.beginPath();
          ctx.ellipse(cx, sy + 16, 24, 11, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillRect(cx - 24, sy + 16, 48, 16);
          // Lueur émeraude & double onde concentrique centrées sur cx (1 passe par moitié)
          ctx.fillStyle = "rgba(163, 230, 53, 0.14)";
          ctx.beginPath();
          ctx.ellipse(cx, sy + 15, 16, 7.5, 0, 0, Math.PI * 2);
          ctx.fill();
          const rp1 = (t * 1.7) % 1;
          const rp2 = (rp1 + 0.5) % 1;
          ctx.strokeStyle = "rgba(210, 248, 236, " + ((1 - rp1) * 0.50).toFixed(2) + ")";
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.ellipse(cx, sy + 13, 3 + rp1 * 15, 1.8 + rp1 * 7, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = "rgba(180, 240, 224, " + ((1 - rp2) * 0.36).toFixed(2) + ")";
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.ellipse(cx, sy + 13, 3 + rp2 * 15, 1.8 + rp2 * 7, 0, 0, Math.PI * 2);
          ctx.stroke();
          // Galets sur les coins hauts en herbe (hors de l'eau)
          sprClean(ctx, isWfL ? "m3.pebble_a" : "m3.pebble_b", sx + (isWfL ? 0 : 21), sy + 1, 11, 9);
        } else {
          // Chenal symétrique centré sur cx (±29 berge sombre, ±27 eau, ±24 cœur) raccordé au déversoir r=6
          ctx.fillStyle = "#162420";
          ctx.fillRect(cx - 29, sy, 58, TILE_PX);
          ctx.fillStyle = "#22443f";
          ctx.fillRect(cx - 27, sy, 54, TILE_PX);
          ctx.fillStyle = "#2e5d54";
          ctx.fillRect(cx - 24, sy, 48, TILE_PX);
          ctx.fillStyle = "rgba(163, 230, 53, 0.12)";
          ctx.fillRect(cx - 18, sy, 36, TILE_PX);
          const off = (t * 30) % TILE_PX;
          ctx.fillStyle = "rgba(196, 246, 230, 0.38)";
          ctx.fillRect(cx - 18, sy + ((off + r * 9) % (TILE_PX - 5)), 9, 2.4);
          ctx.fillRect(cx + 8, sy + ((off + r * 9 + 11) % (TILE_PX - 5)), 9, 2.4);
          ctx.fillRect(cx - 5, sy + ((off + 18) % (TILE_PX - 4)), 10, 2);
          if (r === 5) {
            // Crête d'écume continue au bord du déversoir (raccord exact avec r=6 isTopLip)
            ctx.fillStyle = "rgba(236, 253, 245, 0.62)";
            ctx.fillRect(cx - 26, sy + TILE_PX - 4, 52, 4);
            ctx.fillStyle = "rgba(186, 242, 226, 0.36)";
            ctx.fillRect(cx - 24, sy + TILE_PX - 7, 48, 3);
          }
        }
        ctx.restore();
      } else {
        // Arbres et végétation proprement ancrés à l'intérieur du sommet (dégagés autour de la source)
        if (r === 1 && (c === 2 || c === 29)) {
          sprClean(ctx, c === 2 ? "m3.tree_tall_b" : "m3.tree_tall_a", sx - 10, sy - 26, 52, 62);
        } else if (r === 2 && (c === 1 || c === 30)) {
          sprClean(ctx, c === 1 ? "m3.tree_wide_a" : "m3.tree_wide_b", sx - 10, sy - 20, 52, 52);
        } else if (r === 4 && (c === 2 || c === 29)) {
          drawSoftShadow(ctx, sx + 16, sy + 21, 9, 3.5, 0.30);
          sprClean(ctx, c === 2 ? "m3.rock_a" : "m3.rock_b", sx + 4, sy + 7, 22, 17);
        } else if (r === 3 && (c === 3 || c === 28)) {
          sprClean(ctx, c === 3 ? "m3.stump_a" : "m3.stump_b", sx + 4, sy + 9, 24, 14);
        } else if (r === 2 && (c === 3 || c === 28)) {
          sprClean(ctx, "m3.tuft_" + (h & 3), sx + 6, sy + 10, 16, 14);
        } else if (pk === "m3.cplat_c" && (h % 3) === 0) {
          sprClean(ctx, "m3.tuft_" + (h & 3), sx + 6, sy + 8, 18, 15);
        }
      }
      return true;
    }

    // 2. Paroi haute & 1re chute d'eau (r=6..7) — zéro rocher collé sur la falaise
    if (r === 6 || r === 7) {
      if (!ltC || !rtC) drawMarshBaseFloor(ctx, sx, sy, r, c, themeHint);
      spr(ctx, "m3.cliff_" + (r === 6 ? "t" : "b") + hK, sx, sy, TILE_PX, TILE_PX);
      if (r === 6 && !isWfCol) {
        // Légère mousse pendante & micro-strates de tourbe
        ctx.fillStyle = "rgba(34, 60, 32, 0.54)";
        ctx.fillRect(sx + 5 + (h % 6), sy, 3, 4 + (h % 4));
        ctx.fillRect(sx + 18 + ((h >> 2) % 5), sy, 3, 3 + ((h >> 1) % 3));
      } else if (r === 7 && !isWfCol && hK === "m") {
        ctx.fillStyle = "rgba(10, 18, 14, 0.22)";
        ctx.fillRect(sx + 4 + (h % 6), sy + 14, 10 + (h % 5), 1.5);
      }
      if (isWfCol) {
        drawCascadeWaterColumn(ctx, sx, sy, isWfL, r, t, r === 6, r === 7);
      }
      return true;
    }

    // 3. Palier intermédiaire & bassin de réception organique (r=8..9)
    if (r === 8 || r === 9) {
      drawMarshBaseFloor(ctx, sx, sy, r, c, themeHint);
      const pk = r === 8
        ? (!ltC ? "m3.cplat_ml" : (!rtC ? "m3.cplat_mr" : "m3.cplat_c"))
        : (!ltC ? "m3.cplat_bl" : (!rtC ? "m3.cplat_br" : "m3.cplat_bm"));
      spr(ctx, pk, sx, sy, TILE_PX, TILE_PX);
      if (r === 8) {
        const ao = ctx.createLinearGradient(sx, sy, sx, sy + 6);
        ao.addColorStop(0, "rgba(6, 10, 8, 0.42)");
        ao.addColorStop(1, "rgba(6, 10, 8, 0)");
        ctx.fillStyle = ao;
        ctx.fillRect(sx, sy, TILE_PX, 6);
      }
      if (isWfCol) {
        ctx.save();
        const x0 = sx + (isWfL ? 3 : 0);
        const w0 = TILE_PX - 3;
        // Bassin creusé dans la pierre avec berges arrondies
        ctx.fillStyle = "#162420";
        ctx.fillRect(x0 - 1, sy, w0 + 1, TILE_PX);
        ctx.fillStyle = "#224540";
        ctx.fillRect(x0 + (isWfL ? 2 : 0), sy, w0 - 2, TILE_PX);
        ctx.fillStyle = "#2e5e55";
        ctx.fillRect(x0 + (isWfL ? 5 : 0), sy, w0 - 5, TILE_PX);
        if (r === 8) {
          // Remous d'impact de la chute haute
          const rp = (t * 2.5) % 1;
          ctx.fillStyle = "rgba(236, 253, 245, 0.34)";
          ctx.beginPath();
          ctx.ellipse(isWfL ? sx + TILE_PX - 2 : sx + 2, sy + 7, 13, 6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "rgba(220, 252, 231, " + ((1 - rp) * 0.50).toFixed(2) + ")";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.ellipse(isWfL ? sx + TILE_PX - 2 : sx + 2, sy + 9, 4 + rp * 10, 2 + rp * 5, 0, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          // Flux vers le déversoir de la grande chute basse
          const off = (t * 36) % TILE_PX;
          ctx.fillStyle = "rgba(190, 242, 224, 0.38)";
          ctx.fillRect(x0 + (isWfL ? 8 : 4), sy + ((off + c * 5) % (TILE_PX - 6)), 10, 2.5);
          ctx.fillStyle = "rgba(236, 253, 245, 0.58)";
          ctx.fillRect(x0 + (isWfL ? 2 : 0), sy + TILE_PX - 4, w0 - 2, 4);
        }
        ctx.restore();
      } else if (r === 8 && (c === 1 || c === 30)) {
        sprClean(ctx, c === 1 ? "m3.stump_a" : "m3.stump_b", sx + 4, sy + 8, 24, 15);
      } else if (r === 9 && (c === 2 || c === 29)) {
        sprClean(ctx, "m3.tuft_" + (h & 3), sx + 6, sy + 8, 18, 15);
      } else if (r === 8 && (c === 3 || c === 28)) {
        sprClean(ctx, (c === 3) ? "m3.pebble_a" : "m3.pebble_b", sx + 8, sy + 10, 14, 12);
      }
      return true;
    }

    // 4. Paroi basse & grande chute d'eau animée vers la rivière (r=10..11)
    if (!ltC || !rtC || r === 11) drawMarshBaseFloor(ctx, sx, sy, r, c, themeHint);
    spr(ctx, "m3.cliff_" + (r === 10 ? "t" : "b") + hK, sx, sy, TILE_PX, TILE_PX);
    if (r === 10 && !isWfCol) {
      ctx.fillStyle = "rgba(34, 60, 32, 0.54)";
      ctx.fillRect(sx + 5 + (h % 6), sy, 3, 4 + (h % 4));
      ctx.fillRect(sx + 18 + ((h >> 2) % 5), sy, 3, 3 + ((h >> 1) % 3));
    }
    if (r === 11 && !isWfCol) {
      // Ombre portée dégradée organique au pied de la falaise (sans rochers incrustés dans la paroi)
      const sg = ctx.createLinearGradient(sx, sy + TILE_PX - 6, sx, sy + TILE_PX + 2);
      sg.addColorStop(0, "rgba(6, 10, 8, 0)");
      sg.addColorStop(0.65, "rgba(6, 10, 8, 0.36)");
      sg.addColorStop(1, "rgba(6, 10, 8, 0)");
      ctx.fillStyle = sg;
      ctx.fillRect(sx, sy + TILE_PX - 6, TILE_PX, 8);
    }
    if (isWfCol) {
      drawCascadeWaterColumn(ctx, sx, sy, isWfL, r, t, r === 10, r === 11);
    }
    return true;
  }

  WE.MARAIS_BUILDINGS = {
    drawMarshBossAltar,
    drawWitchHouseFacadeTile,
    drawWitchHouseThreshold,
    drawRavineCascadeCliffTile,
    drawBossCryptWallTile,
    drawCryptFloor,
    drawCryptWall,
    drawCabaneFloor,
    drawCabaneDecal,
    drawCabaneWall,
    drawCabaneAtmosphere
  };
})();
