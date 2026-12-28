/* Synthèse Arena — Moteur Graphique 2D Unique (map_renderer.js) — Lot 1C-2 */
(function (global) {
  "use strict";

  var ME = global.MapEngine || null;
  var MC = (ME && ME.CONSTANTS) ? ME.CONSTANTS : {};

  var TILE_PX = MC.TILE_PX || 32;
  var HALF_TILE = TILE_PX * 0.5;
  var NATIVE_TILE_PX = MC.NATIVE_TILE_PX || 16;
  var VIEW_W = MC.VIEW_W || 448;
  var VIEW_H = MC.VIEW_H || 352;
  var FADE_MS = MC.FADE_MS || 180;
  var MAX_DT = MC.MAX_DT || 0.05;

  var COMPANION_ELEMENT_COLORS = Object.freeze({
    fire: Object.freeze(["#f97316", "#fed7aa", "#c2410c"]),
    water: Object.freeze(["#38bdf8", "#bae6fd", "#0284c7"]),
    ice: Object.freeze(["#67e8f9", "#ecfeff", "#0891b2"]),
    thunder: Object.freeze(["#facc15", "#fef9c3", "#ca8a04"]),
    nature: Object.freeze(["#4ade80", "#bbf7d0", "#15803d"]),
    earth: Object.freeze(["#d97706", "#fde68a", "#92400e"]),
    wind: Object.freeze(["#34d399", "#a7f3d0", "#059669"]),
    light: Object.freeze(["#fde047", "#fef9c3", "#d97706"]),
    dark: Object.freeze(["#a855f7", "#e9d5ff", "#6b21a8"]),
    neutral: Object.freeze(["#94a3b8", "#e2e8f0", "#475569"])
  });
  var DEFAULT_COMPANION_COLORS = COMPANION_ELEMENT_COLORS.water;

  var CONSTANTS = Object.freeze({
    TILE_PX: TILE_PX,
    HALF_TILE: HALF_TILE,
    NATIVE_TILE_PX: NATIVE_TILE_PX,
    VIEW_W: VIEW_W,
    VIEW_H: VIEW_H,
    FADE_MS: FADE_MS,
    COMPANION_ELEMENT_COLORS: COMPANION_ELEMENT_COLORS,
    DEFAULT_COMPANION_COLORS: DEFAULT_COMPANION_COLORS
  });

  function clamp(v, min, max) {
    return v < min ? min : (v > max ? max : v);
  }

  function sanitizeDt(dt) {
    if (typeof dt !== "number" || !isFinite(dt) || dt < 0) return 0;
    return dt > MAX_DT ? MAX_DT : dt;
  }

  function tileHash(x, y, salt) {
    var s = salt || 0;
    return Math.abs(((x | 0) * 73856093) ^ ((y | 0) * 19349663) ^ (s * 83492791)) >>> 0;
  }

  /* ==========================================================================
     1. GARDE PLEIN ÉCRAN (0 CHIFFRE) & UTILITAIRES CANVAS BAS NIVEAU
     ========================================================================== */
  function isRpgFullscreenMode() {
    if (typeof document === "undefined") return false;
    var shell = document.getElementById("app-shell");
    return Boolean(shell && shell.classList && shell.classList.contains("rpg-fullscreen-mode"));
  }

  function sanitizeNoDigitText(text, opts) {
    if (typeof text !== "string") return "";
    var o = opts || {};
    var enforce = o.force === true || isRpgFullscreenMode();
    if (!enforce || !/\d/.test(text)) return text;
    var cleaned = text
      .replace(/\s*[×xX]?\s*\d+(?:[.,]\d+)?(?:\s*\/\s*\d+(?:[.,]\d+)?)?\s*%?/g, "")
      .replace(/\bNv\.?\s*/gi, "")
      .replace(/\(\s*\)/g, "")
      .replace(/\s*[·•|-]\s*$/g, "")
      .replace(/\s{2,}/g, " ")
      .trim();
    return cleaned || (o.fallback != null ? String(o.fallback) : "●");
  }

  function fr(ctx, x, y, w, h, fill) {
    if (!ctx) return;
    if (fill != null) ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
  }

  function drawRoundedRectPath(ctx, x, y, w, h, r) {
    if (!ctx) return;
    var rad = Math.max(0, Math.min(Number(r) || 0, w * 0.5, h * 0.5));
    if (typeof ctx.roundRect === "function") {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, rad);
      return;
    }
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  function fillRoundedBox(ctx, x, y, w, h, rTL, rTR, rBR, rBL) {
    if (!ctx) return;
    var tl = Math.max(0, Number(rTL) || 0);
    var tr = Math.max(0, rTR != null ? Number(rTR) || 0 : tl);
    var br = Math.max(0, rBR != null ? Number(rBR) || 0 : tl);
    var bl = Math.max(0, rBL != null ? Number(rBL) || 0 : tr);
    ctx.beginPath();
    ctx.moveTo(x + tl, y);
    ctx.lineTo(x + w - tr, y);
    if (tr > 0) ctx.quadraticCurveTo(x + w, y, x + w, y + tr);
    ctx.lineTo(x + w, y + h - br);
    if (br > 0) ctx.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
    ctx.lineTo(x + bl, y + h);
    if (bl > 0) ctx.quadraticCurveTo(x, y + h, x, y + h - bl);
    ctx.lineTo(x, y + tl);
    if (tl > 0) ctx.quadraticCurveTo(x, y, x + tl, y);
    ctx.closePath();
    ctx.fill();
  }

  function makeOffscreenCanvas(w, h, drawFn) {
    if (typeof document === "undefined") return null;
    var c = document.createElement("canvas");
    c.width = w > 0 ? Math.round(w) : TILE_PX;
    c.height = h > 0 ? Math.round(h) : TILE_PX;
    var g = c.getContext("2d");
    if (g) {
      g.imageSmoothingEnabled = false;
      if (typeof drawFn === "function") drawFn(g, c.width, c.height);
    }
    return c;
  }

  function makeOffscreen16(drawFn) {
    return makeOffscreenCanvas(NATIVE_TILE_PX, NATIVE_TILE_PX, drawFn);
  }

  function paintPixelGrid(ctx, rows, palette, scale, ox, oy, flipX) {
    if (!ctx || !Array.isArray(rows) || !palette) return;
    var sc = scale > 0 ? scale : 1;
    var baseX = ox || 0;
    var baseY = oy || 0;
    for (var r = 0; r < rows.length; r++) {
      var row = rows[r];
      if (!row) continue;
      var cols = row.length;
      for (var c = 0; c < cols; c++) {
        var ch = row[flipX ? (cols - 1 - c) : c];
        if (ch === "." || ch === " ") continue;
        var col = palette[ch];
        if (!col) continue;
        ctx.fillStyle = col;
        ctx.fillRect(baseX + c * sc, baseY + r * sc, sc, sc);
      }
    }
  }

  /* ==========================================================================
     2. POINT D'ENTRÉE UNIQUE SPRITEATLAS (PRÊT PHASE 3 PNG 16x16 / SPRITESHEETS)
     ========================================================================== */
  function getAtlas() {
    var meAtlas = ME && ME.SpriteAtlas ? ME.SpriteAtlas : null;
    var winAtlas = global.SpriteAtlas || null;
    return meAtlas || winAtlas || null;
  }

  function hasAtlasSprite(key) {
    if (!key) return false;
    var meAtlas = ME && ME.SpriteAtlas ? ME.SpriteAtlas : null;
    if (meAtlas && typeof meAtlas.isReady === "function" && meAtlas.isReady(key)) return true;
    var winAtlas = global.SpriteAtlas || null;
    if (!winAtlas || winAtlas.ready === false) return false;
    if (winAtlas !== meAtlas && typeof winAtlas.isReady === "function" && winAtlas.isReady(key)) return true;
    if (typeof winAtlas.get === "function" && winAtlas.get(key)) return true;
    return Boolean(winAtlas.sprites && winAtlas.sprites[key]);
  }

  function drawAtlasSprite(ctx, key, dx, dy, dw, dh, opts) {
    if (!ctx || !key) return false;
    var w = dw != null ? dw : TILE_PX;
    var h = dh != null ? dh : TILE_PX;
    var meAtlas = ME && ME.SpriteAtlas ? ME.SpriteAtlas : null;
    if (meAtlas && typeof meAtlas.drawTile === "function") {
      if (meAtlas.drawTile(ctx, key, dx, dy, w, h, opts)) return true;
    }
    var winAtlas = global.SpriteAtlas || null;
    if (!winAtlas || winAtlas.ready === false) return false;
    if (winAtlas !== meAtlas && typeof winAtlas.drawTile === "function") {
      if (winAtlas.drawTile(ctx, key, dx, dy, w, h, opts)) return true;
    }
    if (typeof winAtlas.draw === "function") {
      return Boolean(winAtlas.draw(ctx, key, dx, dy, w, h, opts));
    }
    var entry = typeof winAtlas.get === "function"
      ? winAtlas.get(key, opts)
      : (winAtlas.sprites && winAtlas.sprites[key]);
    var img = entry && (entry.image || entry.img || entry);
    if (!img || (typeof img.complete === "boolean" && !img.complete)) return false;
    var o = opts || {};
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (typeof o.alpha === "number" && o.alpha < 1) ctx.globalAlpha *= clamp(o.alpha, 0, 1);
    if (o.flipX || o.flipY) {
      ctx.translate(o.flipX ? dx + w : dx, o.flipY ? dy + h : dy);
      ctx.scale(o.flipX ? -1 : 1, o.flipY ? -1 : 1);
      if (entry.sw && entry.sh) {
        ctx.drawImage(img, entry.sx || 0, entry.sy || 0, entry.sw, entry.sh, 0, 0, w, h);
      } else {
        ctx.drawImage(img, 0, 0, w, h);
      }
    } else if (entry.sw && entry.sh) {
      ctx.drawImage(img, entry.sx || 0, entry.sy || 0, entry.sw, entry.sh, dx, dy, w, h);
    } else {
      ctx.drawImage(img, dx, dy, w, h);
    }
    ctx.restore();
    return true;
  }

  function resolveSpriteKey(namespace, id, variant) {
    var base = namespace ? (String(namespace) + "." + String(id || "")) : String(id || "");
    return variant != null && variant !== "" ? (base + "." + String(variant)) : base;
  }

  /* ==========================================================================
     3. OMBRES PORTÉES & HALOS AU SOL UNIFIÉS
     ========================================================================== */
  function drawShadow(ctx, cx, cy, rx, ry, alpha) {
    if (!ctx) return;
    var a = typeof alpha === "number" ? clamp(alpha, 0, 1) : 0.36;
    if (ME && ME.Renderer && typeof ME.Renderer.drawShadow === "function") {
      ME.Renderer.drawShadow(ctx, cx, cy, rx, ry, a);
      return;
    }
    ctx.save();
    ctx.fillStyle = "rgba(8, 12, 24, " + a + ")";
    ctx.beginPath();
    if (typeof ctx.ellipse === "function") {
      ctx.ellipse(cx, cy, Math.max(1, rx), Math.max(1, ry), 0, 0, Math.PI * 2);
    } else {
      ctx.arc(cx, cy, Math.max(1, rx), 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.restore();
  }

  function drawGroundShadow(ctx, px, py, opts) {
    if (!ctx) return;
    var o = opts || {};
    var tilePx = o.tilePx > 0 ? o.tilePx : TILE_PX;
    var rx = o.rx != null ? o.rx : 9.5;
    var ry = o.ry != null ? o.ry : 4;
    var offsetY = o.offsetY != null ? o.offsetY : 27;
    var alpha = o.alpha != null ? o.alpha : 0.38;
    var cx = o.coordMode === "center" ? px : (px + tilePx * 0.5);
    var cy = o.coordMode === "center" ? (py + (o.centerOffsetY != null ? o.centerOffsetY : 11)) : (py + offsetY);
    drawShadow(ctx, cx, cy, rx, ry, alpha);
  }

  function drawAuraRing(ctx, cx, cy, rx, ry, color, alpha, lineWidth) {
    if (!ctx) return;
    ctx.save();
    ctx.strokeStyle = color || "#fde047";
    ctx.globalAlpha = typeof alpha === "number" ? clamp(alpha, 0, 1) : 0.4;
    ctx.lineWidth = lineWidth > 0 ? lineWidth : 1.4;
    ctx.beginPath();
    if (typeof ctx.ellipse === "function") {
      ctx.ellipse(cx, cy, Math.max(1, rx), Math.max(1, ry), 0, 0, Math.PI * 2);
    } else {
      ctx.arc(cx, cy, Math.max(1, rx), 0, Math.PI * 2);
    }
    ctx.stroke();
    ctx.restore();
  }

  /* ==========================================================================
     4. PERSONNAGES UNIFIÉS : DRESSEUR, COMPAGNON, MONSTRES & PNJ
     ========================================================================== */
  function drawEyes(ctx, cx, y, dir) {
    if (!ctx) return;
    var xs = dir === "left" ? [-5, -1] : (dir === "right" ? [-1, 3] : [-4, 2]);
    var gOff = dir === "right" ? 1 : 0;
    for (var i = 0; i < xs.length; i++) {
      var ox = xs[i];
      fr(ctx, cx + ox, y, 2, 3, "#182030");
      fr(ctx, cx + ox + gOff, y, 1, 1, "#ffffff");
    }
  }

  function resolveWalkCycle(opts) {
    var o = opts || {};
    var walking = Boolean(o.moving || o.walking);
    if (!walking && typeof o.rawProg === "number" && o.rawProg < 0.999) {
      walking = true;
    }
    var phase = 0;
    var leg = 0;
    var bob = 0;
    if (walking) {
      if (typeof o.step === "number" && isFinite(o.step)) {
        phase = Math.floor(Math.abs(o.step) / 3) % 4;
        leg = phase === 1 ? 2 : (phase === 3 ? -2 : 0);
        bob = (phase === 1 || phase === 3) ? -1 : 0;
      } else if (typeof o.walkPhase === "number" && isFinite(o.walkPhase)) {
        var s = Math.sin(o.walkPhase);
        leg = Math.round(s * 2);
        bob = Math.abs(leg) > 0 ? -1 : 0;
        phase = leg > 0 ? 1 : (leg < 0 ? 3 : 0);
      } else if (typeof o.rawProg === "number" && isFinite(o.rawProg) && o.rawProg < 1) {
        var sinP = Math.sin(o.rawProg * Math.PI * 2);
        leg = Math.round(sinP * 2);
        bob = -Math.round(Math.sin(o.rawProg * Math.PI) * 1.5);
        phase = leg > 0 ? 1 : (leg < 0 ? 3 : 0);
      }
    }
    if (typeof o.walkBob === "number" && isFinite(o.walkBob)) {
      bob = -Math.abs(Math.round(o.walkBob));
    }
    return { walking: walking, phase: phase, leg: leg, bob: bob };
  }

  function drawTrainer(ctx, x, y, opts) {
    if (!ctx) return;
    var o = opts || {};
    var tilePx = o.tilePx > 0 ? o.tilePx : TILE_PX;
    var dir = (o.dir === "up" || o.dir === "left" || o.dir === "right") ? o.dir : "down";
    var isCenter = o.coordMode === "center";
    var px = Math.round(isCenter ? x : (x + tilePx * 0.5));
    var py = Math.round(isCenter ? y : (y + tilePx * 0.5));
    var cyc = resolveWalkCycle(o);
    var leg = cyc.leg;
    var y0 = py + cyc.bob;
    var hasAlpha = typeof o.alpha === "number" && o.alpha < 1;

    if (hasAlpha) {
      ctx.save();
      ctx.globalAlpha *= clamp(o.alpha, 0, 1);
    }

    if (o.shadow !== false) {
      drawShadow(ctx, px, py + 11, 9.5, 4, o.shadowAlpha != null ? o.shadowAlpha : 0.38);
    }

    var atlasKey = o.atlasKey || "common.trainer";
    var atlasOpts = {
      dir: dir,
      walking: cyc.walking,
      phase: cyc.phase,
      step: o.step || 0,
      prog: o.rawProg != null ? o.rawProg : 1
    };
    if (
      drawAtlasSprite(ctx, atlasKey + "." + dir, px - tilePx * 0.5, y0 - tilePx * 0.5, tilePx, tilePx, atlasOpts) ||
      drawAtlasSprite(ctx, atlasKey, px - tilePx * 0.5, y0 - tilePx * 0.5, tilePx, tilePx, atlasOpts)
    ) {
      if (hasAlpha) ctx.restore();
      return;
    }

    // Sac d'aventurier (dos et profils)
    if (dir === "up") {
      fr(ctx, px - 6, y0 - 2, 12, 9, "#182030");
      fr(ctx, px - 5, y0 - 1, 10, 7, "#d97706");
      fr(ctx, px - 4, y0 + 1, 8, 2, "#fde68a");
    } else if (dir === "left") {
      fr(ctx, px + 4, y0 - 2, 5, 8, "#182030");
      fr(ctx, px + 5, y0 - 1, 3, 6, "#d97706");
    } else if (dir === "right") {
      fr(ctx, px - 9, y0 - 2, 5, 8, "#182030");
      fr(ctx, px - 8, y0 - 1, 3, 6, "#d97706");
    }

    // Jambes & bottes rouges
    var lL = Math.max(0, leg);
    var lR = Math.max(0, -leg);
    fr(ctx, px - 6, py + 5 + lL, 5, 6, "#182030");
    fr(ctx, px + 1, py + 5 + lR, 5, 6, "#182030");
    fr(ctx, px - 5, py + 6 + lL, 3, 3, "#334155");
    fr(ctx, px + 2, py + 6 + lR, 3, 3, "#334155");
    fr(ctx, px - 5, py + 8 + lL, 3, 2, "#dc2626");
    fr(ctx, px + 2, py + 8 + lR, 3, 2, "#dc2626");

    // Veste bleue, plastron blanc & ceinture dorée
    fr(ctx, px - 8, y0 - 3, 16, 10, "#182030");
    fr(ctx, px - 7, y0 - 2, 14, 8, "#2563eb");
    fr(ctx, px - 6, y0 - 2, 6, 4, "#3b82f6");
    fr(ctx, px - 2, y0 - 2, 4, 8, "#f8fafc");
    fr(ctx, px - 6, y0 + 3, 12, 2, "#f59e0b");

    // Bras animés
    fr(ctx, px - 10, y0 - 2 - leg, 3, 7, "#182030");
    fr(ctx, px + 7, y0 - 2 + leg, 3, 7, "#182030");
    fr(ctx, px - 9, y0 - 1 - leg, 2, 4, "#2563eb");
    fr(ctx, px + 7, y0 - 1 + leg, 2, 4, "#2563eb");
    fr(ctx, px - 9, y0 + 3 - leg, 2, 2, "#f5cfa0");
    fr(ctx, px + 7, y0 + 3 + leg, 2, 2, "#f5cfa0");

    // Tête, cheveux & yeux
    fr(ctx, px - 7, y0 - 13, 14, 11, "#182030");
    fr(ctx, px - 6, y0 - 12, 12, 9, "#f5cfa0");
    if (dir === "up") {
      fr(ctx, px - 6, y0 - 12, 12, 9, "#27272a");
    } else {
      fr(ctx, px - 6, y0 - 11, 2, 4, "#27272a");
      fr(ctx, px + 4, y0 - 11, 2, 4, "#27272a");
      drawEyes(ctx, px, y0 - 8, dir);
    }

    // Casquette rouge emblématique
    fr(ctx, px - 8, y0 - 16, 16, 6, "#182030");
    fr(ctx, px - 7, y0 - 15, 14, 4, "#dc2626");
    fr(ctx, px - 6, y0 - 15, 8, 2, "#ef4444");
    if (dir !== "up") fr(ctx, px - 4, y0 - 13, 8, 2, "#ffffff");
    if (dir === "left") fr(ctx, px - 9, y0 - 12, 4, 2, "#b91c1c");
    else if (dir === "right") fr(ctx, px + 5, y0 - 12, 4, 2, "#b91c1c");
    else if (dir === "down") fr(ctx, px - 6, y0 - 11, 12, 1.5, "#b91c1c");

    if (hasAlpha) ctx.restore();
  }

  function getCompanionElementColors(leader) {
    var vd = global.VillageData || null;
    var db = (typeof global.MONSTER_DB === "object" && global.MONSTER_DB) ? global.MONSTER_DB : null;
    var sp = (leader && db && leader.speciesId) ? db[leader.speciesId] : null;
    var el = (sp && sp.element) || (leader && leader.element) || null;
    if (el && vd && vd.COMPANION_ELEMENT_COLORS && vd.COMPANION_ELEMENT_COLORS[el]) {
      return vd.COMPANION_ELEMENT_COLORS[el];
    }
    if (el && COMPANION_ELEMENT_COLORS[el]) {
      return COMPANION_ELEMENT_COLORS[el];
    }
    if (vd && vd.COMPANION_DEFAULT_COLORS) return vd.COMPANION_DEFAULT_COLORS;
    return DEFAULT_COMPANION_COLORS;
  }

  function resolveActiveLeader(explicitLeader) {
    if (explicitLeader) return explicitLeader;
    var st = global.state;
    if (st && Array.isArray(st.party) && st.party.length > 0) return st.party[0];
    return null;
  }

  function drawMonsterSprite(ctx, speciesId, x, y, opts) {
    if (!ctx) return;
    var o = opts || {};
    var tilePx = o.tilePx > 0 ? o.tilePx : TILE_PX;
    var scale = o.scale > 0 ? o.scale : 0.76;
    var isShiny = Boolean(o.isShiny);
    var evoStage = o.evoStage || 0;
    var isCenter = o.coordMode === "center";
    var px = Math.round(isCenter ? (x - tilePx * 0.5) : x);
    var py = Math.round(isCenter ? (y - tilePx * 0.5) : y);
    var cx = px + tilePx * 0.5;

    if (o.shadow !== false) {
      var shadowRx = Math.round(8.5 + (scale - 0.72) * 14);
      var shadowRy = Math.round(3.4 + (scale - 0.72) * 4.5);
      drawShadow(ctx, cx, py + (o.shadowOffsetY != null ? o.shadowOffsetY : 27), shadowRx, shadowRy, o.shadowAlpha != null ? o.shadowAlpha : 0.40);
    }

    var w = Math.round(tilePx * scale);
    var off = Math.round((tilePx - w) * 0.5);
    var drawY = py + off - 1 + (o.offsetY || 0);
    var ms = global.MonsterSprites;
    if (speciesId && ms && typeof ms.drawToCanvas === "function") {
      var mAnim = typeof o.anim === "string" ? o.anim : "idle";
      var mTime = typeof o.time === "number" ? o.time : (typeof o.t === "number" ? o.t : undefined);
      var normStageMult = evoStage === 2 ? 1.36 : (evoStage === 1 ? 1.44 : 1.54);
      var mw = Math.round(w * normStageMult);
      var mOffX = Math.round((tilePx - mw) * 0.5);
      var mFeetY = py + (o.shadowOffsetY != null ? o.shadowOffsetY : 28) + 1 + (o.offsetY || 0);
      var mDrawY = Math.round(mFeetY - mw * 0.975);
      if (ms.drawToCanvas(ctx, speciesId, px + mOffX, mDrawY, mw, mw, {
        evoStage: evoStage,
        isShiny: isShiny,
        anim: mAnim,
        flipX: Boolean(o.flipX),
        time: mTime
      })) {
        return;
      }
    }
    var atlasKey = o.atlasKey || (speciesId ? ("monster." + speciesId) : "");
    if (atlasKey && drawAtlasSprite(ctx, atlasKey, px + off, drawY, w, w, {
      speciesId: speciesId,
      isShiny: isShiny,
      evoStage: evoStage,
      flipX: Boolean(o.flipX)
    })) {
      return;
    }

    var ac = global.ArenaCanvas;
    if (speciesId && ac && typeof ac.getSpriteCanvas === "function") {
      var spr = ac.getSpriteCanvas(speciesId, isShiny, evoStage, Boolean(o.flipX));
      if (spr) {
        ctx.drawImage(spr, px + off, drawY, w, w);
        return;
      }
    }

    ctx.save();
    ctx.fillStyle = isShiny ? "#fde047" : (o.fallbackColor || "#f87171");
    ctx.beginPath();
    ctx.arc(cx, py + tilePx * 0.5 - 1, Math.max(5, Math.round(w * 0.36)), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCompanion(ctx, x, y, opts) {
    if (!ctx) return;
    var o = opts || {};
    var tilePx = o.tilePx > 0 ? o.tilePx : TILE_PX;
    var isCenter = o.coordMode === "center";
    var px = Math.round(isCenter ? x : (x + tilePx * 0.5));
    var pyBase = Math.round(isCenter ? y : (y + tilePx * 0.5));
    var tSec = typeof o.t === "number" ? o.t : (typeof o.anim === "number" ? (o.anim / 1000) : 0);
    var moving = Boolean(o.moving || o.walking);
    var hop = moving
      ? Math.abs(Math.sin(tSec * 11.7)) * 4.8
      : Math.sin(tSec * 3.8) * 1.4;
    var sh = Math.max(0.7, 1 - hop * 0.05);
    var leader = o.autoLeader === false ? (o.leader || null) : resolveActiveLeader(o.leader);
    var cols = getCompanionElementColors(leader);
    var bodyCol = cols[0];
    var lightCol = cols[1];
    var shadeCol = cols[2];
    var isShiny = Boolean(leader && leader.shiny);
    var speciesId = leader && leader.speciesId ? leader.speciesId : null;
    var evoStage = (leader && leader.evoStage) || 0;

    // Ombre réactive + halo élémentaire / shiny
    if (o.shadow !== false) {
      drawShadow(ctx, px, pyBase + 10, 8 * sh, 3.2 * sh, 0.36);
    }
    if (o.aura !== false) {
      var auraAlpha = isShiny ? (0.45 + 0.25 * Math.sin(tSec * 6.0)) : 0.34;
      drawAuraRing(ctx, px, pyBase + 10, 9.2 * sh, 3.7 * sh, isShiny ? "#fde047" : bodyCol, auraAlpha, 1.4);
    }

    var cy = Math.round(pyBase + 1 - hop);
    var tileLeft = Math.round(px - tilePx * 0.5);
    var tileTop = Math.round(pyBase - tilePx * 0.5 - hop);
    var preferMonster = o.preferMonsterSprite !== false && o.style !== "slime";

    var drewSprite = false;
    var msComp = global.MonsterSprites;
    var compAnim = typeof o.anim === "string" ? o.anim : "idle";
    var compFlipX = o.flipX != null ? Boolean(o.flipX) : (o.dir === "left");
    if (preferMonster && speciesId && msComp && typeof msComp.drawToCanvas === "function") {
      var csw = Math.round(tilePx * 0.78);
      var csoff = Math.round((tilePx - csw) * 0.5);
      if (msComp.drawToCanvas(ctx, speciesId, tileLeft + csoff, tileTop + csoff - 1, csw, csw, {
        evoStage: evoStage,
        isShiny: isShiny,
        anim: compAnim,
        flipX: compFlipX,
        time: tSec
      })) {
        drewSprite = true;
      }
    }

    var atlasOpts = {
      speciesId: speciesId,
      isShiny: isShiny,
      evoStage: evoStage,
      dir: o.dir || "down",
      moving: moving
    };

    if (!drewSprite) {
      if (speciesId && drawAtlasSprite(ctx, "monster." + speciesId, tileLeft + 2, tileTop + 2, tilePx - 4, tilePx - 4, atlasOpts)) {
        drewSprite = true;
      } else if (drawAtlasSprite(ctx, o.atlasKey || "common.companion", tileLeft + 2, tileTop + 2, tilePx - 4, tilePx - 4, atlasOpts)) {
        drewSprite = true;
      } else if (preferMonster && speciesId && global.ArenaCanvas && typeof global.ArenaCanvas.getSpriteCanvas === "function") {
        var spr = global.ArenaCanvas.getSpriteCanvas(speciesId, isShiny, evoStage, false);
        if (spr) {
          var sw = Math.round(tilePx * 0.78);
          var soff = Math.round((tilePx - sw) * 0.5);
          ctx.drawImage(spr, tileLeft + soff, tileTop + soff - 1, sw, sw);
          drewSprite = true;
        }
      }
    }

    if (!drewSprite) {
      // Repli procédural GBA/DS (Compagnon Gluant élémentaire)
      ctx.fillStyle = "#182030";
      ctx.beginPath();
      ctx.arc(px, cy, 8.5, 0, Math.PI * 2);
      ctx.fill();
      fr(ctx, px - 2, cy - 11, 4, 4, "#182030");
      ctx.fillStyle = shadeCol;
      ctx.beginPath();
      ctx.arc(px, cy, 7.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = bodyCol;
      ctx.beginPath();
      ctx.arc(px - 0.5, cy - 1, 6.2, 0, Math.PI * 2);
      ctx.fill();
      fr(ctx, px - 1, cy - 10, 2, 3, bodyCol);
      fr(ctx, px - 4, cy - 5, 3, 2, lightCol);
      drawEyes(ctx, px, cy - 1, "down");
      fr(ctx, px - 6, cy + 2, 2, 1.5, "rgba(251,113,133,0.7)");
      fr(ctx, px + 4, cy + 2, 2, 1.5, "rgba(251,113,133,0.7)");
    }

    if (o.alertType) {
      drawEmotionBubble(ctx, px, tileTop - 5, o.alertType, tSec);
    }
  }

  function drawNpc(ctx, x, y, npc, opts) {
    if (!ctx || !npc) return;
    var o = opts || {};
    var tilePx = o.tilePx > 0 ? o.tilePx : TILE_PX;
    var isCenter = o.coordMode === "center";
    var px = Math.round(isCenter ? x : (x + tilePx * 0.5));
    var py = Math.round(isCenter ? y : (y + tilePx * 0.5));
    var dir = (npc.dir === "up" || npc.dir === "left" || npc.dir === "right") ? npc.dir : "down";
    var tSec = typeof o.t === "number" ? o.t : (typeof o.anim === "number" ? (o.anim / 1000) : 0);
    var wp = o.walkPhase != null ? o.walkPhase : 0;
    var leg = wp === 1 ? 2 : (wp === 3 ? -2 : 0);
    var idleBob = o.idleBob ? Math.round(Math.sin(tSec * 2.38 + (npc.x || 0)) * 0.6) : 0;
    var y0 = py + ((wp === 1 || wp === 3) ? -1 : idleBob);

    if (o.isNear) {
      var ringAlpha = o.isAdjacent ? (0.55 + 0.2 * Math.sin(tSec * 6.2)) : 0.25;
      drawAuraRing(ctx, px, py + 10, 12, 5.5, o.isAdjacent ? "#fde047" : "#94a3b8", ringAlpha, o.isAdjacent ? 2 : 1.3);
    }

    if (o.shadow !== false) {
      drawShadow(ctx, px, py + 11, 9.5, 4, o.shadowAlpha != null ? o.shadowAlpha : 0.37);
    }

    var atlasKey = o.atlasKey || (npc.id ? ("npc." + npc.id) : "");
    if (!atlasKey || !drawAtlasSprite(ctx, atlasKey, px - 16, y0 - 16, tilePx, tilePx, { dir: dir, wp: wp })) {
      var lL = Math.max(0, leg);
      var lR = Math.max(0, -leg);
      var tunic = npc.tunic || "#3b82f6";
      var trim = npc.trim || "#f59e0b";
      var skin = npc.skin || "#f5cfa0";
      var hair = npc.hair || "#334155";
      var propKey = npc.service || npc.id || "";

      // Bottes
      fr(ctx, px - 6, py + 6 + lL, 5, 5, "#182030");
      fr(ctx, px + 1, py + 6 + lR, 5, 5, "#182030");
      fr(ctx, px - 5, py + 7 + lL, 3, 3, "#334155");
      fr(ctx, px + 2, py + 7 + lR, 3, 3, "#334155");

      // Tunique
      fr(ctx, px - 8, y0 - 3, 16, 11, "#182030");
      fr(ctx, px - 7, y0 - 2, 14, 9, tunic);
      fr(ctx, px - 7, y0 - 2, 5, 4, "rgba(255,255,255,0.17)");
      fr(ctx, px - 7, y0 + 3, 14, 2, trim);

      // Bras
      fr(ctx, px - 10, y0 - 2 - leg, 3, 8, "#182030");
      fr(ctx, px + 7, y0 - 2 + leg, 3, 8, "#182030");
      fr(ctx, px - 9, y0 - 1 - leg, 2, 4, tunic);
      fr(ctx, px + 7, y0 - 1 + leg, 2, 4, tunic);
      fr(ctx, px - 9, y0 + 3 - leg, 2, 2, skin);
      fr(ctx, px + 7, y0 + 3 + leg, 2, 2, skin);

      // Accessoires métier
      if (propKey === "blacksmith" || propKey === "forge") {
        fr(ctx, px + 8, y0 - 7, 6, 13, "#182030");
        fr(ctx, px + 10, y0 - 4, 2, 9, "#78350f");
        fr(ctx, px + 8, y0 - 6, 5, 4, "#cbd5e1");
      } else if (propKey === "tower_guard" || propKey === "tower") {
        fr(ctx, px + 9, y0 - 13, 4, 21, "#182030");
        fr(ctx, px + 10, y0 - 9, 2, 16, "#94a3b8");
        fr(ctx, px + 9, y0 - 12, 4, 4, "#38bdf8");
      } else if (propKey === "scholar" || propKey === "synthesis") {
        fr(ctx, px - 5, y0 - 1, 10, 7, "#182030");
        fr(ctx, px - 4, y0, 8, 5, "#a855f7");
        fr(ctx, px - 2, y0 + 2, 4, 1.5, "#fef08a");
      } else if (propKey === "merchant" || propKey === "shop") {
        fr(ctx, px - 11, y0 + 2, 5, 6, "#182030");
        fr(ctx, px - 10, y0 + 3, 3, 4, "#eab308");
      }

      // Tête & yeux
      fr(ctx, px - 7, y0 - 12, 14, 10, "#182030");
      fr(ctx, px - 6, y0 - 11, 12, 8, skin);
      if (dir === "up") fr(ctx, px - 6, y0 - 11, 12, 7, hair);
      else drawEyes(ctx, px, y0 - 8, dir);

      // Coiffes unifiées (extérieur + 9 intérieurs)
      fr(ctx, px - 8, y0 - 16, 16, 6, "#182030");
      if (npc.hat === "nurse") {
        fr(ctx, px - 7, y0 - 13, 14, 3, hair);
        fr(ctx, px - 5, y0 - 15, 10, 4, "#ffffff");
        fr(ctx, px - 1, y0 - 14.5, 2, 3, "#e11d48");
        fr(ctx, px - 2, y0 - 13.5, 4, 1.5, "#e11d48");
      } else if (npc.hat === "turban") {
        fr(ctx, px - 7, y0 - 15, 14, 4, "#facc15");
        fr(ctx, px - 5, y0 - 15, 6, 2, "#fef08a");
        fr(ctx, px - 1, y0 - 14, 2, 2, "#dc2626");
      } else if (npc.hat === "straw") {
        fr(ctx, px - 10, y0 - 13, 20, 3, "#182030");
        fr(ctx, px - 9, y0 - 12, 18, 2, "#eab308");
        fr(ctx, px - 6, y0 - 16, 12, 4, "#facc15");
        fr(ctx, px - 6, y0 - 13, 12, 1.5, "#15803d");
      } else if (npc.hat === "hood") {
        fr(ctx, px - 7, y0 - 15, 14, 5, "#4c1d95");
        fr(ctx, px - 5, y0 - 15, 8, 2, "#7c3aed");
      } else if (npc.hat === "bandana") {
        fr(ctx, px - 7, y0 - 15, 14, 3, hair);
        fr(ctx, px - 7, y0 - 12, 14, 2, "#ea580c");
      } else if (npc.hat === "headband") {
        fr(ctx, px - 7, y0 - 15, 14, 3, hair);
        fr(ctx, px - 7, y0 - 12, 14, 2, "#ef4444");
      } else if (npc.hat === "helm") {
        fr(ctx, px - 7, y0 - 15, 14, 4, "#64748b");
        fr(ctx, px - 5, y0 - 15, 5, 2, "#cbd5e1");
        fr(ctx, px - 2, y0 - 17, 4, 3, "#38bdf8");
      } else if (npc.hat === "beret") {
        fr(ctx, px - 8, y0 - 15, 16, 4, "#0f766e");
        fr(ctx, px - 5, y0 - 16, 10, 2, "#2dd4bf");
        fr(ctx, px + 3, y0 - 14, 3, 2, "#fbbf24");
      } else {
        fr(ctx, px - 7, y0 - 15, 14, 4, hair);
      }
    }

    if (o.badgeKind) {
      drawAlertBadge(ctx, px, py - 24, o.badgeKind, tSec);
    } else if (o.bubbleKind) {
      drawInteractBubble(ctx, px, py - 24, { kind: o.bubbleKind, active: Boolean(o.isAdjacent || o.active), t: tSec });
    }
  }

  /* ==========================================================================
     5. TUILES DE BASE & CACHE OFFSCREEN UNIFIÉS
     ========================================================================== */
  function createTileCache() {
    var store = Object.create(null);
    return {
      get: function (key, drawFn, size) {
        if (store[key]) return store[key];
        var sz = size > 0 ? size : TILE_PX;
        var cv = makeOffscreenCanvas(sz, sz, drawFn);
        if (cv) store[key] = cv;
        return cv;
      },
      has: function (key) {
        return Boolean(store[key]);
      },
      clear: function (prefix) {
        if (!prefix) {
          store = Object.create(null);
          return;
        }
        var keys = Object.keys(store);
        for (var i = 0; i < keys.length; i++) {
          if (keys[i].indexOf(prefix) === 0) delete store[keys[i]];
        }
      }
    };
  }

  var BaseTiles = {
    drawGrass: function (ctx, px, py, opts) {
      var o = opts || {};
      var sz = o.tilePx > 0 ? o.tilePx : TILE_PX;
      if (o.atlasKey && drawAtlasSprite(ctx, o.atlasKey, px, py, sz, sz, o.atlasOpts)) return;
      var base = o.base || "#64b252";
      var alt = o.alt || "#58a448";
      var hi = o.hi || "#86efac";
      var shade = o.shade || "#3f7d3a";
      var v = (o.variant != null ? o.variant : tileHash(px, py)) % 3;
      fr(ctx, px, py, sz, sz, base);
      fr(ctx, px + 4 + v * 6, py + 5 + v * 3, 6, 4, alt);
      fr(ctx, px + 18 - v * 4, py + 19, 7, 4, alt);
      fr(ctx, px + 7 + v * 4, py + 10, 2, 3, hi);
      fr(ctx, px + 22 - v * 3, py + 23, 2, 3, shade);
      if (o.flowers) {
        var fc = v === 0 ? "#fef08a" : (v === 1 ? "#f9a8d4" : "#bae6fd");
        fr(ctx, px + 10, py + 14, 3, 3, fc);
        fr(ctx, px + 11, py + 15, 1, 1, "#f59e0b");
        fr(ctx, px + 21, py + 8, 3, 3, "#ffffff");
        fr(ctx, px + 22, py + 9, 1, 1, "#f59e0b");
      }
    },

    drawPath: function (ctx, px, py, opts) {
      var o = opts || {};
      var sz = o.tilePx > 0 ? o.tilePx : TILE_PX;
      if (o.atlasKey && drawAtlasSprite(ctx, o.atlasKey, px, py, sz, sz, o.atlasOpts)) return;
      var plaza = Boolean(o.plaza);
      var base = o.base || (plaza ? "#d6c8ae" : "#dfc693");
      var stone = o.stone || (plaza ? "#c2b396" : "#cba96f");
      var hi = o.hi || (plaza ? "#efe6d4" : "#f2e1b6");
      fr(ctx, px, py, sz, sz, base);
      if (plaza) {
        fr(ctx, px, py + sz - 1, sz, 1, "rgba(68,54,36,0.22)");
        fr(ctx, px + sz - 1, py, 1, sz, "rgba(68,54,36,0.22)");
        fr(ctx, px + 2, py + 2, sz - 4, 2, hi);
        fr(ctx, px + 6, py + 16, 10, 2, stone);
      } else {
        var v = (o.variant != null ? o.variant : tileHash(px, py)) % 2;
        fr(ctx, px + 5 + v * 4, py + 7, 6, 3, stone);
        fr(ctx, px + 18 - v * 3, py + 20, 7, 3, stone);
        fr(ctx, px + 14, py + 13, 4, 2, hi);
      }
    },

    drawWater: function (ctx, px, py, opts) {
      var o = opts || {};
      var sz = o.tilePx > 0 ? o.tilePx : TILE_PX;
      var frame = (o.frame || 0) % 4;
      if (o.atlasKey && drawAtlasSprite(ctx, o.atlasKey, px, py, sz, sz, { frame: frame })) return;
      var deep = o.deep || "#2563eb";
      var mid = o.mid || "#3b82f6";
      var foam = o.foam || "#bae6fd";
      fr(ctx, px, py, sz, sz, deep);
      fr(ctx, px, py + 4, sz, sz - 8, mid);
      var shift = frame * 3;
      fr(ctx, px + ((4 + shift) % (sz - 8)), py + 8, 8, 2, foam);
      fr(ctx, px + ((16 - shift + sz) % (sz - 8)), py + 20, 7, 2, foam);
    },

    drawBridge: function (ctx, px, py, opts) {
      var o = opts || {};
      var sz = o.tilePx > 0 ? o.tilePx : TILE_PX;
      if (o.atlasKey && drawAtlasSprite(ctx, o.atlasKey, px, py, sz, sz, o.atlasOpts)) return;
      var vertical = Boolean(o.vertical);
      var plank = o.plank || "#a1622e";
      var hi = o.hi || "#d99b62";
      var dark = o.dark || "#5c3416";
      fr(ctx, px, py, sz, sz, dark);
      if (vertical) {
        for (var r = 1; r < sz - 1; r += 8) {
          fr(ctx, px + 3, py + r, sz - 6, 6, plank);
          fr(ctx, px + 3, py + r, sz - 6, 1.5, hi);
        }
        fr(ctx, px, py, 3, sz, "#3f220d");
        fr(ctx, px + sz - 3, py, 3, sz, "#3f220d");
      } else {
        for (var c = 1; c < sz - 1; c += 8) {
          fr(ctx, px + c, py + 3, 6, sz - 6, plank);
          fr(ctx, px + c, py + 3, 1.5, sz - 6, hi);
        }
        fr(ctx, px, py, sz, 3, "#3f220d");
        fr(ctx, px, py + sz - 3, sz, 3, "#3f220d");
      }
    },

    drawInteriorWall: function (ctx, px, py, opts) {
      var o = opts || {};
      var sz = o.tilePx > 0 ? o.tilePx : TILE_PX;
      if (o.atlasKey && drawAtlasSprite(ctx, o.atlasKey, px, py, sz, sz, o.atlasOpts)) return;
      var wallBase = o.wallBase || "#cbd5e1";
      var wallTrim = o.wallTrim || "#94a3b8";
      var wallWainscot = o.wallWainscot || "#64748b";
      var rowType = o.rowType || "border";
      if (rowType === "top") {
        fr(ctx, px, py, sz, sz, "#1e293b");
        fr(ctx, px, py + 4, sz, sz - 4, wallBase);
        fr(ctx, px, py + 4, sz, 5, wallTrim);
      } else if (rowType === "wainscot") {
        fr(ctx, px, py, sz, sz, wallBase);
        fr(ctx, px, py + 16, sz, 14, wallWainscot);
        fr(ctx, px, py + 15, sz, 2, wallTrim);
        fr(ctx, px, py + 29, sz, 3, "#475569");
      } else {
        fr(ctx, px, py, sz, sz, "#182030");
        fr(ctx, px + 2, py + 2, sz - 4, sz - 4, "#334155");
        fr(ctx, px + 4, py + 4, sz - 8, sz - 8, "#1e293b");
      }
    },

    drawInteriorFloor: function (ctx, px, py, opts) {
      var o = opts || {};
      var sz = o.tilePx > 0 ? o.tilePx : TILE_PX;
      if (o.atlasKey && drawAtlasSprite(ctx, o.atlasKey, px, py, sz, sz, o.atlasOpts)) return;
      var x = o.col != null ? o.col : 0;
      var y = o.row != null ? o.row : 0;
      var alt = ((x + y) % 2) === 0;
      var style = o.style || "tile";

      if (style === "parquet") {
        fr(ctx, px, py, sz, sz, alt ? "#e7d4b1" : "#dec79f");
        fr(ctx, px, py + 10, sz, 1, "rgba(120,76,34,0.18)");
        fr(ctx, px, py + 21, sz, 1, "rgba(120,76,34,0.18)");
        fr(ctx, px + (alt ? 10 : 20), py, 1, 10, "rgba(120,76,34,0.16)");
        fr(ctx, px + (alt ? 22 : 8), py + 11, 1, 10, "rgba(120,76,34,0.16)");
        fr(ctx, px + (alt ? 14 : 24), py + 22, 1, 10, "rgba(120,76,34,0.16)");
      } else if (style === "pasture") {
        if (o.isGrass) {
          fr(ctx, px, py, sz, sz, alt ? "#6ab25c" : "#5ea352");
          fr(ctx, px + 6, py + 8, 4, 2, "#86efac");
          fr(ctx, px + 18, py + 20, 4, 2, "#427c3d");
        } else {
          fr(ctx, px, py, sz, sz, alt ? "#dfc896" : "#d4b981");
          fr(ctx, px + 5, py + 7, 7, 2, "#f3e2b3");
          fr(ctx, px + 17, py + 19, 8, 2, "#b5955a");
        }
      } else if (style === "runic") {
        fr(ctx, px, py, sz, sz, alt ? "#31244d" : "#281d40");
        fr(ctx, px, py + sz - 1, sz, 1, "rgba(167,139,250,0.22)");
        fr(ctx, px + sz - 1, py, 1, sz, "rgba(167,139,250,0.22)");
        if ((x + y) % 3 === 0) fr(ctx, px + 13, py + 13, 6, 6, "rgba(192,132,252,0.18)");
      } else if (style === "stone") {
        fr(ctx, px, py, sz, sz, alt ? "#44403c" : "#3a3633");
        fr(ctx, px + 2, py + 2, sz - 4, 2, "rgba(255,255,255,0.08)");
        fr(ctx, px, py + sz - 1, sz, 1, "rgba(0,0,0,0.32)");
        fr(ctx, px + sz - 1, py, 1, sz, "rgba(0,0,0,0.32)");
      } else if (style === "noble") {
        fr(ctx, px, py, sz, sz, alt ? "#b8824c" : "#a8723e");
        fr(ctx, px, py + 15, sz, 1, "rgba(69,26,3,0.24)");
        fr(ctx, px + 15, py, 1, sz, "rgba(69,26,3,0.20)");
        fr(ctx, px + 2, py + 2, 10, 2, "rgba(254,243,199,0.22)");
      } else if (style === "tatami") {
        fr(ctx, px, py, sz, sz, alt ? "#d9cb96" : "#cfc086");
        fr(ctx, px, py, sz, 2, "#365314");
        fr(ctx, px, py + sz - 2, sz, 2, "#365314");
        fr(ctx, px + 4, py + 8, sz - 8, 1, "rgba(113,63,18,0.15)");
        fr(ctx, px + 4, py + 16, sz - 8, 1, "rgba(113,63,18,0.15)");
        fr(ctx, px + 4, py + 24, sz - 8, 1, "rgba(113,63,18,0.15)");
      } else if (style === "astral") {
        fr(ctx, px, py, sz, sz, alt ? "#172554" : "#1e293b");
        fr(ctx, px, py + sz - 1, sz, 1, "rgba(56,189,248,0.22)");
        fr(ctx, px + sz - 1, py, 1, sz, "rgba(56,189,248,0.22)");
        if ((x * 5 + y * 3) % 4 === 0) fr(ctx, px + 15, py + 15, 2, 2, "#7dd3fc");
      } else {
        fr(ctx, px, py, sz, sz, alt ? "#f5e8cc" : "#e3c998");
        fr(ctx, px + 1, py + 1, sz - 2, 2, alt ? "rgba(255,255,255,0.36)" : "rgba(255,255,255,0.16)");
        fr(ctx, px, py + sz - 1, sz, 1, "rgba(120,76,34,0.18)");
        fr(ctx, px + sz - 1, py, 1, sz, "rgba(120,76,34,0.18)");
      }
    },

    drawDoorMat: function (ctx, px, py, opts) {
      var o = opts || {};
      var sz = o.tilePx > 0 ? o.tilePx : TILE_PX;
      var tSec = typeof o.t === "number" ? o.t : 0;
      var accent = o.accent || "#f59e0b";
      var fill = o.fill || "#78350f";
      var dir = o.dir || "down";
      var pulse = 0.55 + 0.45 * Math.sin(tSec * 4.2);

      fr(ctx, px + 3, py + 5, sz - 6, sz - 10, "#182030");
      fr(ctx, px + 4, py + 6, sz - 8, sz - 12, fill);
      ctx.save();
      ctx.strokeStyle = accent;
      ctx.globalAlpha = 0.55 + 0.35 * pulse;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(px + 5.5, py + 7.5, sz - 11, sz - 15);
      // Chevron directionnel (0 chiffre)
      var cx = px + sz * 0.5;
      var cy = py + sz * 0.5;
      ctx.beginPath();
      if (dir === "up") {
        ctx.moveTo(cx - 4, cy + 2);
        ctx.lineTo(cx, cy - 2.5);
        ctx.lineTo(cx + 4, cy + 2);
      } else {
        ctx.moveTo(cx - 4, cy - 2);
        ctx.lineTo(cx, cy + 2.5);
        ctx.lineTo(cx + 4, cy - 2);
      }
      ctx.stroke();
      ctx.restore();
    }
  };

  /* ==========================================================================
     6. PARTICULES AMBIANTES, ÉCLATS & EMPREINTES DE PAS
     ========================================================================== */
  var AMBIENT_PRESETS = Object.freeze({
    village:    { count: 14, color: "rgba(254, 249, 195, 0.72)", glow: "rgba(254, 240, 138, 0.28)", vx: 9, vyMin: -8, vyMax: -3, sizeMin: 1.4, sizeMax: 2.8, shape: "glow" },
    interior:   { count: 10, color: "#fef9c3", glow: null, vx: 6, vyMin: -6, vyMax: -2, sizeMin: 1.2, sizeMax: 2.4, shape: "circle" },
    prairie:    { count: 16, color: "#fef08a", glow: "rgba(254, 240, 138, 0.22)", vx: 12, vyMin: -6, vyMax: 4, sizeMin: 1.2, sizeMax: 2.4, shape: "glow" },
    foret:      { count: 18, color: "#86efac", glow: "rgba(74, 222, 128, 0.24)", vx: 10, vyMin: 5, vyMax: 14, sizeMin: 1.4, sizeMax: 2.8, shape: "circle" },
    marais:     { count: 18, color: "#bef264", glow: "rgba(132, 204, 22, 0.28)", vx: 7, vyMin: -10, vyMax: -2, sizeMin: 1.4, sizeMax: 2.8, shape: "glow" },
    desert:     { count: 22, color: "#fde68a", glow: "rgba(245, 158, 11, 0.24)", vx: 22, vyMin: -5, vyMax: 5, sizeMin: 1.2, sizeMax: 2.4, shape: "circle" },
    volcan:     { count: 20, color: "#fb923c", glow: "rgba(251, 146, 60, 0.30)", vx: 14, vyMin: -24, vyMax: -10, sizeMin: 1.4, sizeMax: 2.8, shape: "glow" },
    glacier:    { count: 22, color: "#e0f2fe", glow: null, vx: 14, vyMin: 14, vyMax: 28, sizeMin: 1.4, sizeMax: 2.6, shape: "circle" },
    ruines:     { count: 16, color: "#c084fc", glow: "rgba(192, 132, 252, 0.26)", vx: 8, vyMin: -10, vyMax: -3, sizeMin: 1.4, sizeMax: 2.8, shape: "glow" },
    sanctuaire: { count: 18, color: "#fde047", glow: "rgba(253, 224, 71, 0.28)", vx: 7, vyMin: -12, vyMax: -4, sizeMin: 1.5, sizeMax: 2.8, shape: "glow" },
    abime:      { count: 20, color: "#fb7185", glow: "rgba(244, 63, 94, 0.28)", vx: 11, vyMin: -16, vyMax: -5, sizeMin: 1.4, sizeMax: 2.6, shape: "glow" },
    tower:      { count: 18, color: "#7dd3fc", glow: "rgba(56, 189, 248, 0.28)", vx: 8, vyMin: -14, vyMax: -4, sizeMin: 1.3, sizeMax: 2.6, shape: "glow" }
  });

  function createParticleSystem(maxCount) {
    if (ME && ME.Renderer && typeof ME.Renderer.createParticleSystem === "function") {
      return ME.Renderer.createParticleSystem(maxCount);
    }
    var cap = maxCount > 0 ? Math.floor(maxCount) : 60;
    var list = [];
    return {
      spawn: function (p) {
        if (!p) return false;
        if (list.length >= cap) list.shift();
        var life = p.life > 0 ? p.life : 0.8;
        list.push({
          x: Number(p.x) || 0, y: Number(p.y) || 0,
          vx: Number(p.vx) || 0, vy: Number(p.vy) || 0,
          gravity: Number(p.gravity) || 0,
          life: life, maxLife: p.maxLife > 0 ? p.maxLife : life,
          size: p.size > 0 ? p.size : 2,
          color: p.color || "#fef3c7",
          alpha: p.alpha != null ? clamp(p.alpha, 0, 1) : 0.85,
          shape: p.shape || "rect"
        });
        return true;
      },
      update: function (dt) {
        var safeDt = sanitizeDt(dt);
        if (safeDt <= 0 || list.length === 0) return;
        for (var i = list.length - 1; i >= 0; i--) {
          var p = list[i];
          p.life -= safeDt;
          if (p.life <= 0) { list.splice(i, 1); continue; }
          p.vy += p.gravity * safeDt;
          p.x += p.vx * safeDt;
          p.y += p.vy * safeDt;
        }
      },
      draw: function (ctx, camera) {
        if (!ctx || list.length === 0) return;
        var ox = camera ? Math.round(camera.x || 0) : 0;
        var oy = camera ? Math.round(camera.y || 0) : 0;
        ctx.save();
        for (var i = 0; i < list.length; i++) {
          var p = list[i];
          var ratio = clamp(p.life / p.maxLife, 0, 1);
          ctx.globalAlpha = p.alpha * ratio;
          ctx.fillStyle = p.color;
          var px = Math.round(p.x - ox);
          var py = Math.round(p.y - oy);
          if (p.shape === "circle") {
            ctx.beginPath();
            ctx.arc(px, py, p.size * 0.5, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillRect(px, py, p.size, p.size);
          }
        }
        ctx.restore();
      },
      clear: function () { list.length = 0; },
      getCount: function () { return list.length; }
    };
  }

  function spawnBurst(particleSystem, x, y, opts) {
    if (!particleSystem || typeof particleSystem.spawn !== "function") return;
    var o = opts || {};
    var count = o.count > 0 ? Math.floor(o.count) : 8;
    var speed = o.speed > 0 ? o.speed : 28;
    var colors = Array.isArray(o.colors) && o.colors.length > 0 ? o.colors : [o.color || "#fde047"];
    var gravity = o.gravity != null ? o.gravity : 28;
    var life = o.life > 0 ? o.life : 0.45;
    var size = o.size > 0 ? o.size : 2.5;
    var shape = o.shape || "rect";
    var upBias = o.upBias != null ? o.upBias : -8;
    for (var i = 0; i < count; i++) {
      var a = (Math.PI * 2 * i) / count + (o.jitter ? (Math.random() - 0.5) * 0.4 : 0);
      var sp = speed * (0.75 + Math.random() * 0.45);
      particleSystem.spawn({
        x: x + (o.spread ? (Math.random() - 0.5) * o.spread : 0),
        y: y + (o.spread ? (Math.random() - 0.5) * o.spread : 0),
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp + upBias,
        gravity: gravity,
        life: life * (0.8 + Math.random() * 0.35),
        maxLife: life * 1.15,
        size: size,
        color: colors[i % colors.length],
        alpha: o.alpha != null ? o.alpha : 0.92,
        shape: shape
      });
    }
  }

  function createAmbientField(opts) {
    var o = opts || {};
    var viewW = o.viewW > 0 ? o.viewW : VIEW_W;
    var viewH = o.viewH > 0 ? o.viewH : VIEW_H;
    var cfg = AMBIENT_PRESETS[o.preset] || AMBIENT_PRESETS.village;
    var count = o.count > 0 ? Math.floor(o.count) : cfg.count;
    var list = [];

    function seed() {
      list.length = 0;
      for (var i = 0; i < count; i++) {
        list.push({
          x: Math.random() * viewW,
          y: Math.random() * viewH,
          vx: (Math.random() - 0.5) * cfg.vx,
          vy: cfg.vyMin + Math.random() * (cfg.vyMax - cfg.vyMin),
          size: cfg.sizeMin + Math.random() * (cfg.sizeMax - cfg.sizeMin),
          phase: Math.random() * Math.PI * 2,
          freq: 1.4 + Math.random() * 2.0
        });
      }
    }

    seed();

    return {
      setPreset: function (presetId, newCount) {
        cfg = AMBIENT_PRESETS[presetId] || AMBIENT_PRESETS.village;
        count = newCount > 0 ? Math.floor(newCount) : cfg.count;
        seed();
      },
      reset: function () {
        seed();
      },
      update: function (dt) {
        var safeDt = sanitizeDt(dt);
        if (safeDt <= 0) return;
        for (var i = 0; i < list.length; i++) {
          var pt = list[i];
          pt.phase += safeDt * pt.freq;
          pt.x += (pt.vx + Math.cos(pt.phase * 0.8) * 5) * safeDt;
          pt.y += pt.vy * safeDt;
          if (pt.x < -10) pt.x = viewW + 8;
          else if (pt.x > viewW + 10) pt.x = -8;
          if (pt.y < -10) pt.y = viewH + 8;
          else if (pt.y > viewH + 10) pt.y = -8;
        }
      },
      draw: function (ctx, tSec) {
        if (!ctx || list.length === 0) return;
        var t = typeof tSec === "number" ? tSec : 0;
        ctx.save();
        for (var i = 0; i < list.length; i++) {
          var pt = list[i];
          var a = clamp(0.35 + 0.30 * Math.sin(t * pt.freq + pt.phase), 0.14, 0.72);
          ctx.globalAlpha = a;
          if (cfg.shape === "glow" && cfg.glow) {
            ctx.fillStyle = cfg.glow;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, pt.size * 2.1, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = cfg.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      },
      getCount: function () { return list.length; }
    };
  }

  function createFootprintPool(maxCount) {
    var cap = maxCount > 0 ? Math.floor(maxCount) : 28;
    var items = [];
    var cursor = 0;
    var toggle = false;
    return {
      spawn: function (worldX, worldY, dir, color) {
        toggle = !toggle;
        var offset = toggle ? -3.2 : 3.2;
        var isVert = dir === "up" || dir === "down";
        var fx = worldX + (isVert ? offset : 0);
        var fy = worldY + (isVert ? 0 : offset * 0.75);
        items[cursor % cap] = {
          x: fx,
          y: fy,
          life: 2.2,
          maxLife: 2.2,
          color: color || "rgba(15, 23, 42, 0.28)"
        };
        cursor++;
      },
      update: function (dt) {
        var safeDt = sanitizeDt(dt);
        if (safeDt <= 0) return;
        for (var i = 0; i < items.length; i++) {
          var fp = items[i];
          if (fp && fp.life > 0) fp.life = Math.max(0, fp.life - safeDt);
        }
      },
      draw: function (ctx, camX, camY) {
        if (!ctx || items.length === 0) return;
        var ox = Math.round(camX || 0);
        var oy = Math.round(camY || 0);
        ctx.save();
        for (var i = 0; i < items.length; i++) {
          var fp = items[i];
          if (!fp || fp.life <= 0) continue;
          ctx.globalAlpha = clamp(fp.life / fp.maxLife, 0, 1);
          ctx.fillStyle = fp.color;
          ctx.beginPath();
          ctx.ellipse(Math.round(fp.x - ox), Math.round(fp.y - oy), 2.5, 1.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      },
      clear: function () {
        items.length = 0;
        cursor = 0;
      }
    };
  }

  /* ==========================================================================
     7. ÉCLAIRAGE DYNAMIQUE, OMBRES DE NUAGES, VIGNETTE & FONDUS
     ========================================================================== */
  function drawRadialLight(ctx, cx, cy, radius, innerColor, midColor, outerColor, bounds) {
    if (!ctx || !(radius > 0)) return;
    var vw = (bounds && bounds.viewW > 0) ? bounds.viewW : VIEW_W;
    var vh = (bounds && bounds.viewH > 0) ? bounds.viewH : VIEW_H;
    if (cx + radius < 0 || cy + radius < 0 || cx - radius > vw || cy - radius > vh) return;
    var grad = ctx.createRadialGradient(cx, cy, 1, cx, cy, radius);
    grad.addColorStop(0, innerColor || "rgba(254, 240, 138, 0.34)");
    grad.addColorStop(0.45, midColor || "rgba(245, 158, 11, 0.14)");
    grad.addColorStop(1, outerColor || "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawLightsPass(ctx, lights, opts) {
    if (!ctx || !Array.isArray(lights) || lights.length === 0) return;
    var o = opts || {};
    var camX = o.camX || (o.camera ? Math.round(o.camera.x || 0) : 0);
    var camY = o.camY || (o.camera ? Math.round(o.camera.y || 0) : 0);
    var tSec = typeof o.t === "number" ? o.t : 0;
    var bounds = { viewW: o.viewW || VIEW_W, viewH: o.viewH || VIEW_H };

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (var i = 0; i < lights.length; i++) {
      var l = lights[i];
      if (!l || !(l.radius > 0)) continue;
      var pulse = l.pulse ? (1 + l.pulse * Math.sin(tSec * (l.freq || 4.8) + (l.phase || i))) : 1;
      var lx = l.screenSpace ? l.x : (l.x - camX);
      var ly = l.screenSpace ? l.y : (l.y - camY);
      if (typeof l.alpha === "number") ctx.globalAlpha = clamp(l.alpha, 0, 1);
      else ctx.globalAlpha = 1;
      drawRadialLight(ctx, lx, ly, l.radius * pulse, l.inner, l.mid, l.outer, bounds);
    }
    ctx.restore();
  }

  function drawAmbientGlow(ctx, rectX, rectY, rectW, rectH, cx, cy, radius, color) {
    if (!ctx || !(radius > 0)) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    var glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, radius);
    glow.addColorStop(0, color || "rgba(254, 240, 138, 0.16)");
    glow.addColorStop(1, "rgba(254, 240, 138, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(rectX, rectY, rectW, rectH);
    ctx.restore();
  }

  function drawCloudShadows(ctx, clouds, alpha) {
    if (!ctx || !Array.isArray(clouds) || clouds.length === 0) return;
    ctx.save();
    ctx.fillStyle = "rgba(4, 8, 18, " + (typeof alpha === "number" ? clamp(alpha, 0, 1) : 0.14) + ")";
    for (var i = 0; i < clouds.length; i++) {
      var cl = clouds[i];
      if (!cl) continue;
      ctx.beginPath();
      if (typeof ctx.ellipse === "function") {
        ctx.ellipse(cl.x, cl.y, cl.rx, cl.ry, cl.rot || 0, 0, Math.PI * 2);
      } else {
        ctx.arc(cl.x, cl.y, cl.rx, 0, Math.PI * 2);
      }
      ctx.fill();
    }
    ctx.restore();
  }

  function drawVignette(ctx, viewW, viewH, opts) {
    if (!ctx) return;
    var o = opts || {};
    var w = viewW > 0 ? viewW : VIEW_W;
    var h = viewH > 0 ? viewH : VIEW_H;
    var cx = w * 0.5;
    var cy = h * 0.5;
    var innerR = Math.min(w, h) * (o.innerRatio > 0 ? o.innerRatio : 0.43);
    var outerR = Math.hypot(cx, cy);
    var midAlpha = o.midAlpha != null ? clamp(o.midAlpha, 0, 1) : 0.10;
    var outerAlpha = o.outerAlpha != null ? clamp(o.outerAlpha, 0, 1) : 0.30;
    var rgb = o.rgb || "4, 7, 16";

    ctx.save();
    var vig = ctx.createRadialGradient(cx, cy, innerR, cx, cy, outerR);
    vig.addColorStop(0, "rgba(" + rgb + ", 0)");
    vig.addColorStop(0.70, "rgba(" + rgb + ", " + midAlpha + ")");
    vig.addColorStop(1, "rgba(" + rgb + ", " + outerAlpha + ")");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  function createFadeController(durationMs) {
    if (ME && ME.Renderer && typeof ME.Renderer.createFadeController === "function") {
      return ME.Renderer.createFadeController(durationMs);
    }
    var totalSec = (durationMs > 0 ? durationMs : FADE_MS) / 1000;
    var halfSec = Math.max(0.02, totalSec * 0.5);
    var phase = "idle";
    var elapsed = 0;
    var midpointCb = null;
    var completeCb = null;
    return {
      trigger: function (onMid, onDone) {
        phase = "out";
        elapsed = 0;
        midpointCb = typeof onMid === "function" ? onMid : null;
        completeCb = typeof onDone === "function" ? onDone : null;
      },
      update: function (dt) {
        if (phase === "idle") return;
        var s = sanitizeDt(dt);
        if (s <= 0) return;
        elapsed += s;
        if (phase === "out" && elapsed >= halfSec) {
          elapsed = 0;
          phase = "in";
          var cb = midpointCb;
          midpointCb = null;
          if (cb) cb();
        } else if (phase === "in" && elapsed >= halfSec) {
          elapsed = 0;
          phase = "idle";
          var dn = completeCb;
          completeCb = null;
          if (dn) dn();
        }
      },
      getAlpha: function () {
        if (phase === "idle") return 0;
        if (phase === "out") return clamp(elapsed / halfSec, 0, 1);
        return clamp(1 - elapsed / halfSec, 0, 1);
      },
      isActive: function () { return phase !== "idle"; },
      reset: function () { phase = "idle"; elapsed = 0; midpointCb = null; completeCb = null; }
    };
  }

  function drawFadeOverlay(ctx, alpha, viewW, viewH, color) {
    if (!ctx || typeof alpha !== "number" || alpha <= 0.001) return;
    if (ME && ME.Renderer && typeof ME.Renderer.drawFade === "function") {
      ME.Renderer.drawFade(ctx, alpha, viewW || VIEW_W, viewH || VIEW_H, color);
      return;
    }
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.fillStyle = color || "#080c16";
    ctx.fillRect(0, 0, viewW || VIEW_W, viewH || VIEW_H);
    ctx.restore();
  }

  /* ==========================================================================
     8. BULLES, ICÔNES CONTEXTUELLES & ÉTIQUETTES (GARANTIES 0 CHIFFRE)
     ========================================================================== */
  function drawPixelKeyGlyph(ctx, cx, top) {
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.arc(cx - 4.5, top + 9, 3.1, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#fde047";
    ctx.fillRect(cx - 1.5, top + 8.1, 9, 2);
    ctx.fillRect(cx + 3.5, top + 10, 1.8, 2.8);
    ctx.fillRect(cx + 6, top + 10, 1.8, 2.2);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(cx - 5.5, top + 7.2, 1.5, 1.5);
  }

  function drawPixelLockGlyph(ctx, cx, top) {
    ctx.strokeStyle = "#fde68a";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, top + 7, 3.2, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = "#f97316";
    ctx.fillRect(cx - 4.5, top + 7.5, 9, 7);
    ctx.strokeStyle = "#fed7aa";
    ctx.lineWidth = 0.9;
    ctx.strokeRect(cx - 4.5, top + 7.5, 9, 7);
    ctx.fillStyle = "#2b0b14";
    ctx.fillRect(cx - 1, top + 9.5, 2, 3);
  }

  function drawInteractBubble(ctx, cx, centerY, opts) {
    if (!ctx) return;
    var o = opts || {};
    var kind = o.kind || "chat";
    var tSec = typeof o.t === "number" ? o.t : 0;
    var active = o.active !== false;
    var bob = Math.round(Math.sin(tSec * (o.freq || 5.5) + (o.phase || 0)) * (o.bobAmp != null ? o.bobAmp : 2));
    var by = Math.round(centerY + bob);
    var w = o.w || (kind === "key" || kind === "lock" ? 24 : 22);
    var h = o.h || (kind === "key" || kind === "lock" ? 18 : 16);
    var left = Math.round(cx - w * 0.5);
    var top = Math.round(by - h * 0.5);

    var fill = o.fill || (
      kind === "lock" ? "rgba(44, 11, 20, 0.94)"
        : (kind === "key" ? "rgba(15, 23, 42, 0.94)"
          : (active ? "rgba(254, 243, 199, 0.96)" : "rgba(15, 23, 42, 0.88)"))
    );
    var stroke = o.stroke || (
      kind === "lock" ? "#fb923c"
        : (kind === "key" ? "#fde047"
          : (active ? "#f59e0b" : "#94a3b8"))
    );

    ctx.save();
    ctx.fillStyle = fill;
    fillRoundedBox(ctx, left, top, w, h, 5, 5, 5, 5);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.45;
    ctx.stroke();

    // Pointe vers l'entité
    if (o.tail !== false) {
      ctx.beginPath();
      ctx.moveTo(cx - 3.5, top + h - 0.5);
      ctx.lineTo(cx + 3.5, top + h - 0.5);
      ctx.lineTo(cx, top + h + 3.8);
      ctx.closePath();
      ctx.fill();
    }

    if (kind === "key") {
      drawPixelKeyGlyph(ctx, cx, top);
    } else if (kind === "lock") {
      drawPixelLockGlyph(ctx, cx, top);
    } else if (kind === "door") {
      ctx.strokeStyle = active ? "#92400e" : "#fde047";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(cx - 4, top + h * 0.5 + 2);
      ctx.lineTo(cx, top + h * 0.5 - 2.5);
      ctx.lineTo(cx + 4, top + h * 0.5 + 2);
      ctx.stroke();
    } else if (kind === "shiny") {
      ctx.fillStyle = "#fde047";
      ctx.fillRect(cx - 1, top + 4, 2, 8);
      ctx.fillRect(cx - 4, top + 7, 8, 2);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(cx - 1, top + 7, 2, 2);
    } else {
      var glyph = kind === "quest" ? "!"
        : (kind === "heal" ? "+"
          : (kind === "upgrade" ? "⬆"
            : (kind === "alert" ? "!" : "💬")));
      ctx.font = (kind === "chat" ? "10.5px sans-serif" : "900 11px sans-serif");
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = (kind === "heal") ? "#e11d48" : (active ? "#0f172a" : "#fef3c7");
      ctx.fillText(glyph, cx, top + h * 0.5 + 0.4);
    }
    ctx.restore();
  }

  function drawChestInteractIcon(ctx, sx, sy, opts) {
    if (!ctx) return;
    var o = opts || {};
    var tilePx = o.tilePx > 0 ? o.tilePx : TILE_PX;
    var guarded = Boolean(o.guarded);
    var tSec = typeof o.t === "number" ? o.t : 0;
    var pulse = 0.55 + 0.45 * Math.sin(tSec * 7);

    ctx.save();
    ctx.strokeStyle = guarded
      ? ("rgba(251, 146, 60, " + (0.55 + 0.4 * pulse).toFixed(2) + ")")
      : ("rgba(253, 224, 71, " + (0.55 + 0.4 * pulse).toFixed(2) + ")");
    ctx.lineWidth = 1.6;
    ctx.strokeRect(sx + 3, sy + 5, tilePx - 6, tilePx - 8);
    ctx.restore();

    drawInteractBubble(ctx, sx + tilePx * 0.5, sy - 11, {
      kind: guarded ? "lock" : "key",
      t: tSec,
      freq: 6,
      phase: o.phase || 0,
      bobAmp: 2,
      w: 24,
      h: 18,
      tail: true
    });
  }

  function drawEmotionBubble(ctx, cx, topY, alertType, tSec) {
    if (!ctx || !alertType) return;
    var t = typeof tSec === "number" ? tSec : 0;
    var bob = Math.round(Math.sin(t * 6.5) * 1.5);
    var bx = Math.round(cx);
    var by = Math.round(topY + bob);
    var w = 15;
    var h = 13;
    var left = bx - Math.floor(w * 0.5);
    var top = by - h;

    ctx.save();
    ctx.fillStyle = "rgba(10, 15, 28, 0.90)";
    ctx.fillRect(left + 1, top, w - 2, h);
    ctx.fillRect(left, top + 1, w, h - 2);
    ctx.fillRect(bx - 2, top + h, 4, 2);
    ctx.fillRect(bx - 1, top + h + 2, 2, 1);

    ctx.strokeStyle = alertType === "shiny" ? "#fde047" : "#f59e0b";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(left + 0.5, top + 0.5, w - 1, h - 1);

    if (alertType === "shiny") {
      ctx.fillStyle = "#fde047";
      ctx.fillRect(bx - 1, top + 3, 2, 7);
      ctx.fillRect(bx - 4, top + 6, 8, 2);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(bx - 1, top + 6, 2, 2);
      ctx.fillStyle = "#fef08a";
      ctx.fillRect(bx + 3, top + 3, 1, 1);
      ctx.fillRect(bx - 4, top + 9, 1, 1);
    } else {
      ctx.fillStyle = "#fbbf24";
      ctx.fillRect(bx - 1, top + 2, 2, 5);
      ctx.fillRect(bx - 1, top + 9, 2, 2);
    }
    ctx.restore();
  }

  function drawAlertBadge(ctx, cx, cy, kind, tSec) {
    if (!ctx) return;
    var t = typeof tSec === "number" ? tSec : 0;
    var y = cy + Math.sin(t * 5.2) * 2.2;
    var r = 8.5;
    var fill = "#f59e0b";
    var stroke = "#fef08a";
    var textCol = "#0f172a";
    var glyph = "!";

    if (kind === "infirmary" || kind === "alert") {
      fill = "#e11d48";
      stroke = "#fecdd3";
      textCol = "#ffffff";
      r = 9 + Math.sin(t * 6.5) * 1.4;
      glyph = "!";
    } else if (kind === "heal") {
      fill = "#e11d48";
      stroke = "#fecdd3";
      textCol = "#ffffff";
      glyph = "+";
    } else if (kind === "upgrade") {
      fill = "#10b981";
      stroke = "#fef08a";
      textCol = "#ffffff";
      glyph = "⬆";
    }

    ctx.save();
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(cx, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = textCol;
    ctx.font = "900 11.5px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(glyph, cx, y + 0.5);
    ctx.restore();
  }

  function drawFloatingLabel(ctx, text, cx, cy, opts) {
    if (!ctx || !text) return;
    var o = opts || {};
    var safeText = sanitizeNoDigitText(String(text), { force: o.noDigits === true });
    var vw = o.viewW || VIEW_W;
    var vh = o.viewH || VIEW_H;
    if (cx < -50 || cy < -24 || cx > vw + 50 || cy > vh + 24) return;
    ctx.save();
    ctx.font = o.font || "bold 9px monospace";
    var w = Math.ceil(ctx.measureText(safeText).width) + 10;
    var h = o.h || 15;
    var bx = Math.round(cx - w * 0.5);
    var by = Math.round(cy - h * 0.5);
    ctx.fillStyle = o.bgColor || "rgba(10, 15, 28, 0.86)";
    ctx.fillRect(bx, by, w, h);
    ctx.strokeStyle = o.borderColor || "#f59e0b";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(bx, by, w, h);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = o.textColor || "#fef3c7";
    ctx.fillText(safeText, cx, by + h * 0.5 + 0.5);
    ctx.restore();
  }

  function drawZoneHeaderPlate(ctx, title, opts) {
    if (!ctx || !title) return;
    var o = opts || {};
    var safeTitle = sanitizeNoDigitText(String(title), { force: o.noDigits === true, fallback: "Lieu" });
    var vw = o.viewW || VIEW_W;
    var bw = Math.min(vw - 16, o.maxWidth || 236);
    var x = o.x != null ? o.x : 7;
    var y = o.y != null ? o.y : 7;
    fr(ctx, x, y, bw + 2, 28, "#182030");
    fr(ctx, x + 2, y + 2, bw - 2, 24, "#f8fafc");
    fr(ctx, x + 4, y + 4, bw - 6, 20, "#0f172a");
    fr(ctx, x + 4, y + 4, 4, 20, o.accent || "#f59e0b");
    ctx.save();
    ctx.fillStyle = o.textColor || "#fff7d6";
    ctx.font = o.font || "bold 11.5px sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(safeTitle, x + 13, y + 14.5);
    ctx.restore();
  }

  /* ==========================================================================
     9. PIPELINE 5 COUCHES UNIFIÉ & ORCHESTRATEUR DE SCÈNE
     ========================================================================== */
  function prepareCanvas(canvas, opts) {
    if (!canvas) return null;
    var o = opts || {};
    var logicalW = o.logicalW > 0 ? o.logicalW : VIEW_W;
    var logicalH = o.logicalH > 0 ? o.logicalH : VIEW_H;
    var vp = (ME && ME.Viewport && typeof ME.Viewport.setupCanvas === "function")
      ? ME.Viewport.setupCanvas(canvas, { logicalW: logicalW, logicalH: logicalH, maxDpr: o.maxDpr })
      : { ctx: canvas.getContext("2d"), dpr: 1, logicalW: logicalW, logicalH: logicalH };
    if (vp && vp.ctx) {
      vp.ctx.imageSmoothingEnabled = false;
      if (o.clear !== false) vp.ctx.clearRect(0, 0, logicalW, logicalH);
    }
    return vp;
  }

  function runTranslatedLayer(ctx, fn, st, translateWorld) {
    if (typeof fn !== "function") return;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (translateWorld && st) {
      ctx.translate(-(st.camX || 0), -(st.camY || 0));
    }
    fn(ctx, st);
    ctx.restore();
  }

  function renderYSortedList(ctx, items, st, translateWorld) {
    if (!Array.isArray(items) || items.length === 0) return;
    var indexed = [];
    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      if (item && typeof item.draw === "function") {
        var sy = item.sortY != null ? Number(item.sortY) : (item.y != null ? Number(item.y) : 0);
        indexed.push({ sortY: isFinite(sy) ? sy : 0, idx: i, draw: item.draw });
      }
    }
    indexed.sort(function (a, b) {
      return a.sortY !== b.sortY ? a.sortY - b.sortY : a.idx - b.idx;
    });
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (translateWorld && st) {
      ctx.translate(-(st.camX || 0), -(st.camY || 0));
    }
    for (var j = 0; j < indexed.length; j++) {
      indexed[j].draw(ctx, st);
    }
    ctx.restore();
  }

  function renderPipeline(ctx, layers, state) {
    if (!ctx || !layers) return;
    var st = state || {};
    var fadeAlpha = typeof st.fadeAlpha === "number"
      ? st.fadeAlpha
      : (st.fadeController && typeof st.fadeController.getAlpha === "function" ? st.fadeController.getAlpha() : 0);

    var autoTranslate = Boolean(st.autoTranslateWorld || layers.autoTranslateWorld);

    if (!autoTranslate && ME && ME.Renderer && typeof ME.Renderer.renderPipeline === "function" && !Array.isArray(layers.ySorted)) {
      var passState = fadeAlpha !== st.fadeAlpha ? Object.assign({}, st, { fadeAlpha: fadeAlpha }) : st;
      ME.Renderer.renderPipeline(ctx, layers, passState);
      return;
    }

    ctx.imageSmoothingEnabled = false;
    runTranslatedLayer(ctx, layers.ground, st, autoTranslate);
    runTranslatedLayer(ctx, layers.relief, st, autoTranslate);
    if (typeof layers.ySorted === "function") {
      runTranslatedLayer(ctx, layers.ySorted, st, autoTranslate);
    } else if (Array.isArray(layers.ySorted)) {
      renderYSortedList(ctx, layers.ySorted, st, autoTranslate);
    }
    runTranslatedLayer(ctx, layers.overlay, st, autoTranslate && Boolean(layers.overlayInWorldSpace));
    runTranslatedLayer(ctx, layers.hud, st, false);

    if (fadeAlpha > 0.001) {
      drawFadeOverlay(ctx, fadeAlpha, st.viewW || VIEW_W, st.viewH || VIEW_H, st.fadeColor);
    }
  }

  function createScenePipeline(config) {
    var cfg = config || {};
    var logicalW = cfg.viewW > 0 ? cfg.viewW : VIEW_W;
    var logicalH = cfg.viewH > 0 ? cfg.viewH : VIEW_H;
    var tilePx = cfg.tilePx > 0 ? cfg.tilePx : TILE_PX;
    var camera = cfg.camera || (ME && typeof ME.createCamera === "function"
      ? ME.createCamera({
          viewW: logicalW,
          viewH: logicalH,
          tilePx: tilePx,
          mapTilesW: cfg.mapTilesW || 28,
          mapTilesH: cfg.mapTilesH || 24,
          smooth: cfg.cameraSmooth
        })
      : null);
    var particles = cfg.particles || createParticleSystem(cfg.maxParticles || 60);
    var ambient = cfg.ambientPreset ? createAmbientField({ preset: cfg.ambientPreset, viewW: logicalW, viewH: logicalH }) : null;
    var fadeCtrl = cfg.fadeController || createFadeController(cfg.fadeMs || FADE_MS);
    var cameraSnapped = false;

    function updateCamera(targetPxX, targetPxY, dt, snapNow) {
      if (!camera) return { x: 0, y: 0 };
      var far = Math.hypot((targetPxX - logicalW * 0.5) - camera.x, (targetPxY - logicalH * 0.5) - camera.y) > tilePx * 6;
      if (snapNow || !cameraSnapped || far) {
        camera.snapTo(targetPxX, targetPxY);
        cameraSnapped = true;
      } else {
        camera.follow(targetPxX, targetPxY, dt, false);
      }
      return camera.getRenderOffset ? camera.getRenderOffset() : { x: Math.round(camera.x || 0), y: Math.round(camera.y || 0) };
    }

    function render(canvas, dt, frameState) {
      var vp = prepareCanvas(canvas, { logicalW: logicalW, logicalH: logicalH, clear: cfg.clear !== false });
      if (!vp || !vp.ctx) return null;
      var safeDt = sanitizeDt(dt);
      var st = Object.assign({
        ctx: vp.ctx,
        canvas: canvas,
        viewW: logicalW,
        viewH: logicalH,
        vw: logicalW,
        vh: logicalH,
        tilePx: tilePx,
        dt: safeDt,
        camera: camera,
        particles: particles,
        ambient: ambient,
        fadeController: fadeCtrl
      }, frameState || {});

      if (!st.paused) {
        if (particles) particles.update(safeDt);
        if (ambient) ambient.update(safeDt);
        if (fadeCtrl) fadeCtrl.update(safeDt);
      }

      if (st.cameraTargetPx && camera) {
        var off = updateCamera(st.cameraTargetPx.x, st.cameraTargetPx.y, safeDt, Boolean(st.snapCamera));
        st.camX = off.x;
        st.camY = off.y;
        if (typeof camera.getVisibleTileBounds === "function") {
          var vis = camera.getVisibleTileBounds(st.boundsPad != null ? st.boundsPad : 0);
          st.vis = vis;
          st.x0 = vis.minC;
          st.x1 = vis.maxC;
          st.y0 = vis.minR;
          st.y1 = vis.maxR;
        }
      }

      st.fadeAlpha = typeof st.fadeAlpha === "number" ? st.fadeAlpha : (fadeCtrl ? fadeCtrl.getAlpha() : 0);

      var layers = cfg.layers || {};
      var wrappedLayers = {
        autoTranslateWorld: Boolean(layers.autoTranslateWorld),
        overlayInWorldSpace: Boolean(layers.overlayInWorldSpace),
        ground: layers.ground,
        relief: layers.relief,
        ySorted: layers.ySorted,
        overlay: function (g, rc) {
          if (typeof layers.overlay === "function") layers.overlay(g, rc);
          if (Array.isArray(rc.lights) && rc.lights.length > 0) {
            drawLightsPass(g, rc.lights, { camX: rc.camX || 0, camY: rc.camY || 0, t: rc.t || 0, viewW: logicalW, viewH: logicalH });
          }
          if (ambient) ambient.draw(g, rc.t || 0);
          if (particles) particles.draw(g, rc.particlesInScreenSpace ? null : camera);
          if (rc.vignette !== false && cfg.vignette !== false) {
            drawVignette(g, logicalW, logicalH, typeof rc.vignette === "object" ? rc.vignette : cfg.vignette);
          }
        },
        hud: layers.hud
      };

      renderPipeline(vp.ctx, wrappedLayers, st);
      return st;
    }

    return {
      camera: camera,
      particles: particles,
      ambient: ambient,
      fadeController: fadeCtrl,
      updateCamera: updateCamera,
      resetCameraSnap: function () { cameraSnapped = false; },
      render: render
    };
  }

  /* ==========================================================================
     10. EXPORT PUBLIC UNIFIÉ (window.MapRenderer)
     ========================================================================== */
  global.MapRenderer = Object.freeze({
    VERSION: "1.0.0",
    CONSTANTS: CONSTANTS,
    // Garde 0 chiffre & primitives
    isRpgFullscreenMode: isRpgFullscreenMode,
    sanitizeNoDigitText: sanitizeNoDigitText,
    tileHash: tileHash,
    fr: fr,
    drawRoundedRectPath: drawRoundedRectPath,
    fillRoundedBox: fillRoundedBox,
    makeOffscreenCanvas: makeOffscreenCanvas,
    makeOffscreen16: makeOffscreen16,
    paintPixelGrid: paintPixelGrid,
    // Point d'entrée SpriteAtlas
    SpriteAtlas: getAtlas(),
    getAtlas: getAtlas,
    hasAtlasSprite: hasAtlasSprite,
    drawAtlasSprite: drawAtlasSprite,
    resolveSpriteKey: resolveSpriteKey,
    // Ombres & halos
    drawShadow: drawShadow,
    drawGroundShadow: drawGroundShadow,
    drawAuraRing: drawAuraRing,
    // Personnages & créatures unifiés
    drawEyes: drawEyes,
    drawTrainer: drawTrainer,
    drawPlayer: drawTrainer,
    getCompanionElementColors: getCompanionElementColors,
    drawCompanion: drawCompanion,
    drawMonsterSprite: drawMonsterSprite,
    drawNpc: drawNpc,
    // Tuiles de base & cache
    createTileCache: createTileCache,
    BaseTiles: Object.freeze(BaseTiles),
    // Particules & empreintes
    AMBIENT_PRESETS: AMBIENT_PRESETS,
    createParticleSystem: createParticleSystem,
    spawnBurst: spawnBurst,
    createAmbientField: createAmbientField,
    createFootprintPool: createFootprintPool,
    // Éclairage, atmosphère & fondus
    drawRadialLight: drawRadialLight,
    drawLightsPass: drawLightsPass,
    drawAmbientGlow: drawAmbientGlow,
    drawCloudShadows: drawCloudShadows,
    drawVignette: drawVignette,
    createFadeController: createFadeController,
    drawFadeOverlay: drawFadeOverlay,
    // Bulles, icônes & étiquettes (0 chiffre)
    drawInteractBubble: drawInteractBubble,
    drawChestInteractIcon: drawChestInteractIcon,
    drawEmotionBubble: drawEmotionBubble,
    drawAlertBadge: drawAlertBadge,
    drawFloatingLabel: drawFloatingLabel,
    drawZoneHeaderPlate: drawZoneHeaderPlate,
    // Pipeline 5 couches & orchestrateur
    prepareCanvas: prepareCanvas,
    renderPipeline: renderPipeline,
    createScenePipeline: createScenePipeline
  });
})(typeof window !== "undefined" ? window : globalThis);
