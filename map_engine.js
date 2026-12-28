/* Synthèse Arena — Moteur Physique, Graphique & Contrôles 2D Unifié (map_engine.js) — Lots 1C-1 / 1C-2 */
(function (global) {
"use strict";

var TOUCH_MODE_STORAGE_KEY = "synthese_arena_touch_mode_v1";

var CONSTANTS = Object.freeze({
NATIVE_TILE_PX: 16,
TILE_PX: 32,
VIEW_W: 448,
VIEW_H: 352,
MAX_DPR: 2,
FADE_MS: 180,
CAMERA_SMOOTH: 10,
CAMERA_VERTICAL_FOCUS_RATIO: 0.60,
MAX_DT: 0.05,
MOVE_SPEED: 4.8,
PLAYER_RADIUS: 0.30,
CORNER_SLIDE_ASSIST: 0.36,
FOLLOWER_DISTANCE: 0.85,
FOLLOWER_SMOOTH: 12,
TOUCH_DEADZONE_PX: 24,
TOUCH_MAX_RADIUS_PX: 108,
TOUCH_HOLD_DELAY_MS: 165,
KEY_DIRECTIONS: Object.freeze({
ArrowUp: Object.freeze({ dx: 0, dy: -1, dir: "up" }),
ArrowDown: Object.freeze({ dx: 0, dy: 1, dir: "down" }),
ArrowLeft: Object.freeze({ dx: -1, dy: 0, dir: "left" }),
ArrowRight: Object.freeze({ dx: 1, dy: 0, dir: "right" }),
z: Object.freeze({ dx: 0, dy: -1, dir: "up" }),
Z: Object.freeze({ dx: 0, dy: -1, dir: "up" }),
w: Object.freeze({ dx: 0, dy: -1, dir: "up" }),
W: Object.freeze({ dx: 0, dy: -1, dir: "up" }),
s: Object.freeze({ dx: 0, dy: 1, dir: "down" }),
S: Object.freeze({ dx: 0, dy: 1, dir: "down" }),
q: Object.freeze({ dx: -1, dy: 0, dir: "left" }),
Q: Object.freeze({ dx: -1, dy: 0, dir: "left" }),
a: Object.freeze({ dx: -1, dy: 0, dir: "left" }),
A: Object.freeze({ dx: -1, dy: 0, dir: "left" }),
d: Object.freeze({ dx: 1, dy: 0, dir: "right" }),
D: Object.freeze({ dx: 1, dy: 0, dir: "right" })
})
});

function clamp(v, min, max) {
return v < min ? min : (v > max ? max : v);
}

function sanitizeDt(dt) {
if (typeof dt !== "number" || !isFinite(dt) || dt < 0) return 0;
return dt > CONSTANTS.MAX_DT ? CONSTANTS.MAX_DT : dt;
}

function parseHexColor(hex) {
if (typeof hex !== "string") return null;
var s = hex.trim();
if (s.charAt(0) === "#") s = s.slice(1);
if (s.length === 3) {
s = s.charAt(0) + s.charAt(0) + s.charAt(1) + s.charAt(1) + s.charAt(2) + s.charAt(2);
}
if (s.length !== 6) return null;
var num = parseInt(s, 16);
if (isNaN(num)) return null;
return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function isDrawableSource(src) {
if (!src) return false;
if (typeof HTMLCanvasElement !== "undefined" && src instanceof HTMLCanvasElement) {
return src.width > 0 && src.height > 0;
}
if (typeof HTMLImageElement !== "undefined" && src instanceof HTMLImageElement) {
return Boolean(src.complete && src.naturalWidth > 0 && src.naturalHeight > 0);
}
if (typeof ImageBitmap !== "undefined" && src instanceof ImageBitmap) {
return src.width > 0 && src.height > 0;
}
return Boolean(src.width > 0 && src.height > 0);
}

/* ==========================================================================
   1. ATLAS SPRITES & RECOLORATION PALETTE (PRÊT PHASE 2 & PHASE 3)
   ========================================================================== */
function createSpriteAtlas() {
var sheets = Object.create(null);
var tiles = Object.create(null);
var palettes = Object.create(null);
var recolorCache = Object.create(null);

function registerSheet(sheetId, imageOrCanvas, opts) {
if (!sheetId || !imageOrCanvas) return false;
var o = opts || {};
sheets[sheetId] = {
id: String(sheetId),
source: imageOrCanvas,
tileW: o.tileW || CONSTANTS.NATIVE_TILE_PX,
tileH: o.tileH || CONSTANTS.NATIVE_TILE_PX,
ready: isDrawableSource(imageOrCanvas),
url: o.url || null
};
clearCache();
return true;
}

function loadSheet(sheetId, url, opts) {
if (!sheetId || !url || typeof Image === "undefined") {
return Promise.resolve({ ok: false, sheetId: sheetId, image: null });
}
var o = opts || {};
return new Promise(function (resolve) {
var img = new Image();
if (o.crossOrigin) img.crossOrigin = o.crossOrigin;
var settled = false;
function finish(ok) {
if (settled) return;
settled = true;
if (ok && isDrawableSource(img)) {
registerSheet(sheetId, img, {
tileW: o.tileW || CONSTANTS.NATIVE_TILE_PX,
tileH: o.tileH || CONSTANTS.NATIVE_TILE_PX,
url: url
});
resolve({ ok: true, sheetId: sheetId, image: img });
} else {
resolve({ ok: false, sheetId: sheetId, image: null });
}
}
img.onload = function () { finish(true); };
img.onerror = function () { finish(false); };
try {
img.src = url;
if (img.complete && img.naturalWidth > 0) {
finish(true);
}
} catch (_err) {
finish(false);
}
});
}

function defineTile(key, sheetId, sx, sy, sw, sh) {
if (!key || !sheetId) return false;
tiles[key] = {
key: String(key),
sheetId: String(sheetId),
sx: Number(sx) || 0,
sy: Number(sy) || 0,
sw: sw != null ? Number(sw) : CONSTANTS.NATIVE_TILE_PX,
sh: sh != null ? Number(sh) : CONSTANTS.NATIVE_TILE_PX
};
return true;
}

function defineTiles(sheetId, mapObj) {
if (!sheetId || !mapObj || typeof mapObj !== "object") return 0;
var count = 0;
var keys = Object.keys(mapObj);
for (var i = 0; i < keys.length; i++) {
var k = keys[i];
var def = mapObj[k];
if (!def) continue;
if (Array.isArray(def)) {
if (defineTile(k, sheetId, def[0], def[1], def[2], def[3])) count++;
} else if (typeof def === "object") {
if (defineTile(k, sheetId, def.sx, def.sy, def.sw, def.sh)) count++;
}
}
return count;
}

function registerPalette(paletteId, colorMap) {
if (!paletteId || !colorMap) return false;
var entry = { id: String(paletteId), fn: null, pairs: [], tolerance: 4 };
if (typeof colorMap === "function") {
entry.fn = colorMap;
} else if (typeof colorMap === "object") {
if (typeof colorMap.tolerance === "number") {
entry.tolerance = Math.max(0, colorMap.tolerance);
}
var sourceMap = colorMap.colors || colorMap;
var keys = Object.keys(sourceMap);
for (var i = 0; i < keys.length; i++) {
var fromKey = keys[i];
if (fromKey === "tolerance" || fromKey === "colors") continue;
var fromRgb = parseHexColor(fromKey);
var toRgb = parseHexColor(sourceMap[fromKey]);
if (fromRgb && toRgb) {
entry.pairs.push([fromRgb, toRgb]);
}
}
}
palettes[paletteId] = entry;
clearCache(paletteId);
return true;
}

function isReady(key) {
var def = tiles[key];
if (!def) return false;
var sheet = sheets[def.sheetId];
if (!sheet) return false;
if (!sheet.ready && isDrawableSource(sheet.source)) {
sheet.ready = true;
}
return Boolean(sheet.ready);
}

function getRecoloredTile(key, paletteId) {
if (!paletteId || !isReady(key)) return null;
var palette = palettes[paletteId];
if (!palette) return null;
var cacheKey = key + "::" + paletteId;
if (recolorCache[cacheKey]) return recolorCache[cacheKey];
if (typeof document === "undefined") return null;
var def = tiles[key];
var sheet = sheets[def.sheetId];
var off = document.createElement("canvas");
off.width = def.sw;
off.height = def.sh;
var octx = off.getContext("2d");
if (!octx) return null;
octx.imageSmoothingEnabled = false;
octx.drawImage(sheet.source, def.sx, def.sy, def.sw, def.sh, 0, 0, def.sw, def.sh);
try {
var imgData = octx.getImageData(0, 0, def.sw, def.sh);
var data = imgData.data;
var pairs = palette.pairs;
var tol = palette.tolerance;
var fn = palette.fn;
for (var i = 0; i < data.length; i += 4) {
var a = data[i + 3];
if (a === 0) continue;
var r = data[i], g = data[i + 1], b = data[i + 2];
if (fn) {
var res = fn(r, g, b, a);
if (res && res.length >= 3) {
data[i] = res[0];
data[i + 1] = res[1];
data[i + 2] = res[2];
if (res.length >= 4) data[i + 3] = res[3];
}
} else {
for (var p = 0; p < pairs.length; p++) {
var from = pairs[p][0];
if (
Math.abs(r - from[0]) <= tol &&
Math.abs(g - from[1]) <= tol &&
Math.abs(b - from[2]) <= tol
) {
var to = pairs[p][1];
data[i] = to[0];
data[i + 1] = to[1];
data[i + 2] = to[2];
break;
}
}
}
}
octx.putImageData(imgData, 0, 0);
} catch (_err) {
return null;
}
recolorCache[cacheKey] = off;
return off;
}

function drawTile(ctx, key, dx, dy, dw, dh, opts) {
if (!ctx || !isReady(key)) return false;
var def = tiles[key];
var sheet = sheets[def.sheetId];
var w = dw != null ? dw : CONSTANTS.TILE_PX;
var h = dh != null ? dh : CONSTANTS.TILE_PX;
var o = opts || {};
var src = sheet.source;
var sx = def.sx, sy = def.sy, sw = def.sw, sh = def.sh;
if (o.paletteId) {
var recolored = getRecoloredTile(key, o.paletteId);
if (recolored) {
src = recolored;
sx = 0;
sy = 0;
sw = recolored.width;
sh = recolored.height;
}
}
var hasTransform = Boolean(o.flipX || o.flipY || (o.alpha != null && o.alpha < 1));
if (hasTransform) {
ctx.save();
ctx.imageSmoothingEnabled = false;
if (o.alpha != null) ctx.globalAlpha *= clamp(o.alpha, 0, 1);
var tx = o.flipX ? dx + w : dx;
var ty = o.flipY ? dy + h : dy;
ctx.translate(tx, ty);
ctx.scale(o.flipX ? -1 : 1, o.flipY ? -1 : 1);
ctx.drawImage(src, sx, sy, sw, sh, 0, 0, w, h);
ctx.restore();
} else {
ctx.imageSmoothingEnabled = false;
ctx.drawImage(src, sx, sy, sw, sh, dx, dy, w, h);
}
return true;
}

function clearCache(paletteId) {
if (!paletteId) {
recolorCache = Object.create(null);
return;
}
var suffix = "::" + paletteId;
var keys = Object.keys(recolorCache);
for (var i = 0; i < keys.length; i++) {
if (keys[i].slice(-suffix.length) === suffix) {
delete recolorCache[keys[i]];
}
}
}

return {
registerSheet: registerSheet,
loadSheet: loadSheet,
defineTile: defineTile,
defineTiles: defineTiles,
registerPalette: registerPalette,
getRecoloredTile: getRecoloredTile,
isReady: isReady,
drawTile: drawTile,
clearCache: clearCache
};
}

var SpriteAtlas = createSpriteAtlas();
if (typeof global.SpriteAtlas === "undefined" || global.SpriteAtlas === null) {
global.SpriteAtlas = SpriteAtlas;
} else if (typeof global.SpriteAtlas === "object") {
var atlasMethods = Object.keys(SpriteAtlas);
for (var am = 0; am < atlasMethods.length; am++) {
var methodName = atlasMethods[am];
if (typeof global.SpriteAtlas[methodName] === "undefined") {
global.SpriteAtlas[methodName] = SpriteAtlas[methodName];
}
}
}

/* ==========================================================================
   2. VIEWPORT & CONVERSIONS ÉCRAN <-> MONDE <-> TUILE
   ========================================================================== */
var Viewport = {
getDpr: function (maxDpr) {
var cap = typeof maxDpr === "number" && maxDpr > 0 ? maxDpr : CONSTANTS.MAX_DPR;
var raw = (typeof global.devicePixelRatio === "number" && global.devicePixelRatio > 0)
? global.devicePixelRatio
: 1;
return Math.min(raw, cap);
},
getDynamicLogicalSize: function (canvas, opts) {
var o = opts || {};
var logicalW = o.logicalW > 0 ? o.logicalW : CONSTANTS.VIEW_W;
var logicalH = o.logicalH > 0 ? o.logicalH : CONSTANTS.VIEW_H;
if (o.autoAspect !== false && canvas && typeof canvas.getBoundingClientRect === "function") {
var rect = canvas.getBoundingClientRect();
if (rect && rect.width > 0 && rect.height > 0) {
var computedH = Math.round(logicalW * (rect.height / rect.width));
logicalH = clamp(computedH, 320, 920);
}
}
return { logicalW: logicalW, logicalH: logicalH };
},
setupCanvas: function (canvas, opts) {
if (!canvas) return null;
var o = opts || {};
var sz = Viewport.getDynamicLogicalSize(canvas, o);
var logicalW = sz.logicalW;
var logicalH = sz.logicalH;
var dpr = Viewport.getDpr(o.maxDpr);
var targetW = Math.round(logicalW * dpr);
var targetH = Math.round(logicalH * dpr);
if (canvas.width !== targetW) canvas.width = targetW;
if (canvas.height !== targetH) canvas.height = targetH;
var ctx = canvas.getContext("2d");
if (!ctx) return null;
ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
ctx.imageSmoothingEnabled = false;
return { ctx: ctx, dpr: dpr, logicalW: logicalW, logicalH: logicalH };
},
computeContentRect: function (canvas, logicalW, logicalH) {
if (!canvas || typeof canvas.getBoundingClientRect !== "function") return null;
var rect = canvas.getBoundingClientRect();
if (!rect || rect.width <= 0 || rect.height <= 0) return null;
var lw = logicalW > 0 ? logicalW : CONSTANTS.VIEW_W;
var lh = logicalH > 0 ? logicalH : CONSTANTS.VIEW_H;
var targetRatio = lw / lh;
var boxRatio = rect.width / rect.height;
var width = rect.width;
var height = rect.height;
var left = rect.left;
var top = rect.top;
if (Math.abs(boxRatio - targetRatio) > 0.001) {
if (boxRatio > targetRatio) {
width = rect.height * targetRatio;
left = rect.left + (rect.width - width) * 0.5;
} else {
height = rect.width / targetRatio;
top = rect.top + (rect.height - height) * 0.5;
}
}
return {
left: left,
top: top,
width: width,
height: height,
scaleX: lw / width,
scaleY: lh / height
};
},
screenToWorld: function (canvas, clientX, clientY, camera, opts) {
var o = opts || {};
var dynSz = Viewport.getDynamicLogicalSize(canvas, { logicalW: o.logicalW > 0 ? o.logicalW : (camera && camera.viewW > 0 ? camera.viewW : CONSTANTS.VIEW_W), logicalH: o.logicalH > 0 ? o.logicalH : (camera && camera.viewH > 0 ? camera.viewH : CONSTANTS.VIEW_H), autoAspect: o.autoAspect !== false });
var logicalW = dynSz.logicalW;
var logicalH = dynSz.logicalH;
var content = Viewport.computeContentRect(canvas, logicalW, logicalH);
if (!content) return null;
if (
clientX < content.left ||
clientX > content.left + content.width ||
clientY < content.top ||
clientY > content.top + content.height
) {
return null;
}
var logicalX = (clientX - content.left) * content.scaleX;
var logicalY = (clientY - content.top) * content.scaleY;
var camX = (camera && typeof camera.x === "number") ? camera.x : 0;
var camY = (camera && typeof camera.y === "number") ? camera.y : 0;
return {
x: logicalX + camX,
y: logicalY + camY,
logicalX: logicalX,
logicalY: logicalY
};
},
worldToScreen: function (canvas, worldX, worldY, camera, opts) {
var o = opts || {};
var dynSz = Viewport.getDynamicLogicalSize(canvas, { logicalW: o.logicalW > 0 ? o.logicalW : (camera && camera.viewW > 0 ? camera.viewW : CONSTANTS.VIEW_W), logicalH: o.logicalH > 0 ? o.logicalH : (camera && camera.viewH > 0 ? camera.viewH : CONSTANTS.VIEW_H), autoAspect: o.autoAspect !== false });
var logicalW = dynSz.logicalW;
var logicalH = dynSz.logicalH;
var content = Viewport.computeContentRect(canvas, logicalW, logicalH);
if (!content) return null;
var camX = (camera && typeof camera.x === "number") ? camera.x : 0;
var camY = (camera && typeof camera.y === "number") ? camera.y : 0;
var logicalX = worldX - camX;
var logicalY = worldY - camY;
return {
x: content.left + logicalX / content.scaleX,
y: content.top + logicalY / content.scaleY,
logicalX: logicalX,
logicalY: logicalY
};
},
screenToTile: function (canvas, clientX, clientY, camera, opts) {
var o = opts || {};
var world = Viewport.screenToWorld(canvas, clientX, clientY, camera, o);
if (!world) return null;
var tilePx = o.tilePx > 0
? o.tilePx
: (camera && camera.tilePx > 0 ? camera.tilePx : CONSTANTS.TILE_PX);
var col = Math.floor(world.x / tilePx);
var row = Math.floor(world.y / tilePx);
var mapW = o.mapW != null ? o.mapW : (camera && camera.mapTilesW ? camera.mapTilesW : 0);
var mapH = o.mapH != null ? o.mapH : (camera && camera.mapTilesH ? camera.mapTilesH : 0);
if (mapW > 0) {
if (col < 0 || col >= mapW) {
if (!o.clamp) return null;
col = clamp(col, 0, mapW - 1);
}
}
if (mapH > 0) {
if (row < 0 || row >= mapH) {
if (!o.clamp) return null;
row = clamp(row, 0, mapH - 1);
}
}
return {
col: col,
row: row,
worldX: world.x,
worldY: world.y,
logicalX: world.logicalX,
logicalY: world.logicalY
};
}
};

/* ==========================================================================
   3. CAMÉRA 2D LISSÉE
   ========================================================================== */
function createCamera(opts) {
var o = opts || {};
var defaultFocus = typeof CONSTANTS.CAMERA_VERTICAL_FOCUS_RATIO === "number"
? CONSTANTS.CAMERA_VERTICAL_FOCUS_RATIO : 0.60;
var initFocusRatio = typeof o.verticalFocusRatio === "number"
? clamp(o.verticalFocusRatio, 0.1, 0.9) : defaultFocus;
var cam = {
x: 0,
y: 0,
viewW: o.viewW > 0 ? o.viewW : CONSTANTS.VIEW_W,
viewH: o.viewH > 0 ? o.viewH : CONSTANTS.VIEW_H,
mapTilesW: o.mapTilesW > 0 ? o.mapTilesW : 14,
mapTilesH: o.mapTilesH > 0 ? o.mapTilesH : 11,
tilePx: o.tilePx > 0 ? o.tilePx : CONSTANTS.TILE_PX,
smooth: o.smooth > 0 ? o.smooth : CONSTANTS.CAMERA_SMOOTH,
verticalFocusRatio: initFocusRatio
};
function clampAxis(desired, mapPx, viewPx) {
if (mapPx <= viewPx) {
return -(viewPx - mapPx) * 0.5;
}
return clamp(desired, 0, mapPx - viewPx);
}
function computeTarget(targetPxX, targetPxY) {
var mapPxW = cam.mapTilesW * cam.tilePx;
var mapPxH = cam.mapTilesH * cam.tilePx;
var focusRatio = typeof cam.verticalFocusRatio === "number"
? clamp(cam.verticalFocusRatio, 0.1, 0.9) : defaultFocus;
var verticalOffset = mapPxH > cam.viewH ? cam.viewH * focusRatio : cam.viewH * 0.5;
return {
x: clampAxis(targetPxX - cam.viewW * 0.5, mapPxW, cam.viewW),
y: clampAxis(targetPxY - verticalOffset, mapPxH, cam.viewH)
};
}
cam.setBounds = function (mapTilesW, mapTilesH, tilePx) {
if (mapTilesW > 0) cam.mapTilesW = mapTilesW;
if (mapTilesH > 0) cam.mapTilesH = mapTilesH;
if (tilePx > 0) cam.tilePx = tilePx;
var mapPxW = cam.mapTilesW * cam.tilePx;
var mapPxH = cam.mapTilesH * cam.tilePx;
cam.x = clampAxis(cam.x, mapPxW, cam.viewW);
cam.y = clampAxis(cam.y, mapPxH, cam.viewH);
return cam;
};
cam.snapTo = function (targetPxX, targetPxY) {
var t = computeTarget(targetPxX, targetPxY);
cam.x = t.x;
cam.y = t.y;
return cam;
};
cam.follow = function (targetPxX, targetPxY, dt, instant) {
var t = computeTarget(targetPxX, targetPxY);
if (instant) {
cam.x = t.x;
cam.y = t.y;
return cam;
}
var safeDt = sanitizeDt(dt);
if (safeDt <= 0) return cam;
var alpha = 1 - Math.exp(-cam.smooth * safeDt);
cam.x += (t.x - cam.x) * alpha;
cam.y += (t.y - cam.y) * alpha;
if (Math.abs(t.x - cam.x) < 0.15) cam.x = t.x;
if (Math.abs(t.y - cam.y) < 0.15) cam.y = t.y;
return cam;
};
cam.getRenderOffset = function () {
return { x: Math.round(cam.x), y: Math.round(cam.y) };
};
cam.getVisibleTileBounds = function (pad) {
var p = typeof pad === "number" && pad >= 0 ? Math.floor(pad) : 1;
var minC = Math.max(0, Math.floor(cam.x / cam.tilePx) - p);
var maxC = Math.min(cam.mapTilesW - 1, Math.ceil((cam.x + cam.viewW) / cam.tilePx) + p);
var minR = Math.max(0, Math.floor(cam.y / cam.tilePx) - p);
var maxR = Math.min(cam.mapTilesH - 1, Math.ceil((cam.y + cam.viewH) / cam.tilePx) + p);
return { minC: minC, maxC: maxC, minR: minR, maxR: maxR };
};
cam.setBounds(cam.mapTilesW, cam.mapTilesH, cam.tilePx);
return cam;
}

/* ==========================================================================
   4. PIPELINE DE RENDU 5 COUCHES, PARTICULES & FONDU
   ========================================================================== */
function runLayer(ctx, fn, state) {
if (typeof fn !== "function") return;
ctx.save();
ctx.imageSmoothingEnabled = false;
fn(ctx, state);
ctx.restore();
}

var Renderer = {
renderPipeline: function (ctx, layers, state) {
if (!ctx || !layers) return;
var st = state || {};
ctx.imageSmoothingEnabled = false;
runLayer(ctx, layers.ground, st);
runLayer(ctx, layers.relief, st);
if (typeof layers.ySorted === "function") {
runLayer(ctx, layers.ySorted, st);
} else if (Array.isArray(layers.ySorted) && layers.ySorted.length > 0) {
var indexed = [];
for (var i = 0; i < layers.ySorted.length; i++) {
var item = layers.ySorted[i];
if (item && typeof item.draw === "function") {
indexed.push({ sortY: Number(item.sortY) || 0, idx: i, draw: item.draw });
}
}
indexed.sort(function (a, b) {
return a.sortY !== b.sortY ? a.sortY - b.sortY : a.idx - b.idx;
});
ctx.save();
ctx.imageSmoothingEnabled = false;
for (var j = 0; j < indexed.length; j++) {
indexed[j].draw(ctx, st);
}
ctx.restore();
}
runLayer(ctx, layers.overlay, st);
runLayer(ctx, layers.hud, st);
if (typeof st.fadeAlpha === "number" && st.fadeAlpha > 0.001) {
Renderer.drawFade(ctx, st.fadeAlpha, st.viewW > 0 ? st.viewW : CONSTANTS.VIEW_W, st.viewH > 0 ? st.viewH : CONSTANTS.VIEW_H, st.fadeColor);
}
},
drawFade: function (ctx, alpha, viewW, viewH, color) {
if (!ctx || typeof alpha !== "number" || alpha <= 0.001) return;
var w = viewW > 0 ? viewW : CONSTANTS.VIEW_W;
var h = viewH > 0 ? viewH : CONSTANTS.VIEW_H;
ctx.save();
if (color) {
ctx.globalAlpha = clamp(alpha, 0, 1);
ctx.fillStyle = color;
} else {
ctx.fillStyle = "rgba(8, 12, 22, " + clamp(alpha, 0, 1).toFixed(3) + ")";
}
ctx.fillRect(0, 0, w, h);
ctx.restore();
},
drawShadow: function (ctx, cx, cy, rx, ry, alpha) {
if (!ctx) return;
var a = typeof alpha === "number" ? clamp(alpha, 0, 1) : 0.28;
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
},
createParticleSystem: function (maxCount) {
var cap = maxCount > 0 ? Math.floor(maxCount) : 60;
var list = [];
return {
spawn: function (p) {
if (!p) return false;
if (list.length >= cap) list.shift();
var life = p.life > 0 ? p.life : 0.8;
list.push({
x: Number(p.x) || 0,
y: Number(p.y) || 0,
vx: Number(p.vx) || 0,
vy: Number(p.vy) || 0,
gravity: Number(p.gravity) || 0,
life: life,
maxLife: p.maxLife > 0 ? p.maxLife : life,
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
if (p.life <= 0) {
list.splice(i, 1);
continue;
}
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
clear: function () {
list.length = 0;
},
getCount: function () {
return list.length;
}
};
},
createFadeController: function (durationMs) {
var totalSec = (durationMs > 0 ? durationMs : CONSTANTS.FADE_MS) / 1000;
var halfSec = Math.max(0.02, totalSec * 0.5);
var phase = "idle"; // "idle" | "out" | "in"
var elapsed = 0;
var midpointCb = null;
var completeCb = null;
return {
trigger: function (onMidpoint, onComplete) {
phase = "out";
elapsed = 0;
midpointCb = typeof onMidpoint === "function" ? onMidpoint : null;
completeCb = typeof onComplete === "function" ? onComplete : null;
},
update: function (dt) {
if (phase === "idle") return;
var safeDt = sanitizeDt(dt);
if (safeDt <= 0) return;
elapsed += safeDt;
if (phase === "out" && elapsed >= halfSec) {
elapsed = 0;
phase = "in";
var cb = midpointCb;
midpointCb = null;
if (cb) cb();
} else if (phase === "in" && elapsed >= halfSec) {
elapsed = 0;
phase = "idle";
var done = completeCb;
completeCb = null;
if (done) done();
}
},
getAlpha: function () {
if (phase === "idle") return 0;
if (phase === "out") return clamp(elapsed / halfSec, 0, 1);
return clamp(1 - elapsed / halfSec, 0, 1);
},
isActive: function () {
return phase !== "idle";
},
reset: function () {
phase = "idle";
elapsed = 0;
midpointCb = null;
completeCb = null;
}
};
}
};

/* ==========================================================================
   5. PATHFINDING BFS 4-CONNEXE (TAP-TO-MOVE)
   ========================================================================== */
var BFS_DIRS = [
[0, -1],
[0, 1],
[-1, 0],
[1, 0]
];

function findPathBFS(startCol, startRow, goalCol, goalRow, isWalkable, opts) {
if (typeof isWalkable !== "function") return [];
var sCol = Math.floor(startCol);
var sRow = Math.floor(startRow);
var gCol = Math.floor(goalCol);
var gRow = Math.floor(goalRow);
if (sCol === gCol && sRow === gRow) return [];
var o = opts || {};
var maxNodes = o.maxNodes > 0 ? Math.floor(o.maxNodes) : 500;
var allowAdjacentGoal = Boolean(o.allowAdjacentGoal);
var goalWalkable = Boolean(isWalkable(gCol, gRow));
if (!goalWalkable && !allowAdjacentGoal) return [];
if (allowAdjacentGoal && !goalWalkable && (Math.abs(sCol - gCol) + Math.abs(sRow - gRow) === 1)) {
return [];
}
var startKey = sCol + "," + sRow;
var queue = [{ col: sCol, row: sRow }];
var head = 0;
var visited = Object.create(null);
var parent = Object.create(null);
visited[startKey] = true;
var reachedKey = null;
var explored = 0;
while (head < queue.length && explored < maxNodes) {
var cur = queue[head++];
explored++;
var curKey = cur.col + "," + cur.row;
if (cur.col === gCol && cur.row === gRow) {
reachedKey = curKey;
break;
}
if (allowAdjacentGoal && !goalWalkable && (Math.abs(cur.col - gCol) + Math.abs(cur.row - gRow) === 1)) {
reachedKey = curKey;
break;
}
for (var d = 0; d < 4; d++) {
var nc = cur.col + BFS_DIRS[d][0];
var nr = cur.row + BFS_DIRS[d][1];
var nKey = nc + "," + nr;
if (visited[nKey]) continue;
if (!isWalkable(nc, nr)) continue;
visited[nKey] = true;
parent[nKey] = curKey;
queue.push({ col: nc, row: nr });
}
}
if (!reachedKey) return [];
var path = [];
var traceKey = reachedKey;
while (traceKey && traceKey !== startKey) {
var parts = traceKey.split(",");
path.push({ col: parseInt(parts[0], 10), row: parseInt(parts[1], 10) });
traceKey = parent[traceKey];
}
path.reverse();
return path;
}

/* ==========================================================================
   6. PHYSIQUE DE DÉPLACEMENT FLUIDE UNIFIÉE & GLISSEMENT D'ANGLES (Lot 1C-1)
      Convention coordonnées : (x, y) = coin supérieur gauche de la tuile occupée
      (ex. x = 12, y = 14 => centre hitbox à (12.5, 14.5)).
   ========================================================================== */
function checkCollision(x, y, radius, isWalkable, opts) {
if (typeof isWalkable !== "function") return false;
var r = typeof radius === "number" && radius > 0 ? clamp(radius, 0.08, 0.48) : CONSTANTS.PLAYER_RADIUS;
var o = opts || {};
var cx = x + 0.5;
var cy = y + 0.5;
var minCol = Math.floor(cx - r);
var maxCol = Math.floor(cx + r);
var minRow = Math.floor(cy - r);
var maxRow = Math.floor(cy + r);
var rSq = (r - 1e-5) * (r - 1e-5);
for (var row = minRow; row <= maxRow; row++) {
for (var col = minCol; col <= maxCol; col++) {
if (o.mapW > 0 && (col < 0 || col >= o.mapW)) return true;
if (o.mapH > 0 && (row < 0 || row >= o.mapH)) return true;
if (!isWalkable(col, row)) {
var closestX = clamp(cx, col, col + 1);
var closestY = clamp(cy, row, row + 1);
var dx = cx - closestX;
var dy = cy - closestY;
if ((dx * dx + dy * dy) < rSq) {
return true;
}
}
}
}
return false;
}

function tryStepWithCornerSlide(curX, curY, stepX, stepY, radius, isWalkable, slideAssist, opts) {
var nx = curX + stepX;
var ny = curY + stepY;
if (!checkCollision(nx, ny, radius, isWalkable, opts)) {
return { x: nx, y: ny, slid: false };
}
var resX = curX;
var resY = curY;
var movedAny = false;
var slid = false;
var assist = typeof slideAssist === "number" ? clamp(slideAssist, 0, 0.48) : CONSTANTS.CORNER_SLIDE_ASSIST;

if (Math.abs(stepX) > 1e-6) {
if (!checkCollision(curX + stepX, resY, radius, isWalkable, opts)) {
resX = curX + stepX;
movedAny = true;
} else if (Math.abs(stepY) <= 1e-6 && assist > 0) {
// Glissement automatique autour d'un angle lors d'un déplacement horizontal pur
var tileY = Math.round(resY);
var offsetY = resY - tileY;
if (Math.abs(offsetY) <= assist) {
var nudgeDirY = offsetY >= 0 ? 1 : -1;
if (Math.abs(offsetY) < 0.02) {
// Tester quel côté de l'angle est dégagé
var canDown = !checkCollision(curX + stepX, tileY + 0.34, radius, isWalkable, opts);
var canUp = !checkCollision(curX + stepX, tileY - 0.34, radius, isWalkable, opts);
if (canDown && !canUp) nudgeDirY = 1;
else if (canUp && !canDown) nudgeDirY = -1;
else nudgeDirY = 0;
}
if (nudgeDirY !== 0) {
var slideAmtY = Math.min(Math.abs(stepX) * 0.92, 0.12);
var candY = resY + nudgeDirY * slideAmtY;
if (!checkCollision(resX, candY, radius, isWalkable, opts)) {
resY = candY;
slid = true;
movedAny = true;
if (!checkCollision(curX + stepX * 0.65, resY, radius, isWalkable, opts)) {
resX = curX + stepX * 0.65;
}
}
}
}
}
}

if (Math.abs(stepY) > 1e-6) {
if (!checkCollision(resX, resY + stepY, radius, isWalkable, opts)) {
resY = resY + stepY;
movedAny = true;
} else if (Math.abs(stepX) <= 1e-6 && assist > 0) {
// Glissement automatique autour d'un angle lors d'un déplacement vertical pur
var tileX = Math.round(resX);
var offsetX = resX - tileX;
if (Math.abs(offsetX) <= assist) {
var nudgeDirX = offsetX >= 0 ? 1 : -1;
if (Math.abs(offsetX) < 0.02) {
var canRight = !checkCollision(tileX + 0.34, resY + stepY, radius, isWalkable, opts);
var canLeft = !checkCollision(tileX - 0.34, resY + stepY, radius, isWalkable, opts);
if (canRight && !canLeft) nudgeDirX = 1;
else if (canLeft && !canRight) nudgeDirX = -1;
else nudgeDirX = 0;
}
if (nudgeDirX !== 0) {
var slideAmtX = Math.min(Math.abs(stepY) * 0.92, 0.12);
var candX = resX + nudgeDirX * slideAmtX;
if (!checkCollision(candX, resY, radius, isWalkable, opts)) {
resX = candX;
slid = true;
movedAny = true;
if (!checkCollision(resX, resY + stepY * 0.65, radius, isWalkable, opts)) {
resY = resY + stepY * 0.65;
}
}
}
}
}
}

return { x: resX, y: resY, moved: movedAny, slid: slid };
}

function resolveFacingDir(dx, dy, currentDir) {
var ax = Math.abs(dx);
var ay = Math.abs(dy);
if (ax < 1e-5 && ay < 1e-5) return currentDir || "down";
// Hystérésis légère (1.18) pour éviter le clignotement d'orientation sur les diagonales
if (currentDir === "left" || currentDir === "right") {
if (ay > ax * 1.18) return dy > 0 ? "down" : "up";
return dx > 0 ? "right" : "left";
}
if (currentDir === "up" || currentDir === "down") {
if (ax > ay * 1.18) return dx > 0 ? "right" : "left";
return dy > 0 ? "down" : "up";
}
return ax >= ay ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up");
}

function updateSmoothMovement(entity, inputVec, dt, isWalkable, opts) {
var emptyRes = {
moved: false,
dx: 0,
dy: 0,
blocked: false,
tileChanged: false,
prevTileX: entity ? Math.round(entity.x || 0) : 0,
prevTileY: entity ? Math.round(entity.y || 0) : 0,
tileX: entity ? Math.round(entity.x || 0) : 0,
tileY: entity ? Math.round(entity.y || 0) : 0
};
if (!entity) return emptyRes;

var o = opts || {};
var safeDt = sanitizeDt(dt);
var speed = o.speed > 0 ? o.speed : CONSTANTS.MOVE_SPEED;
var radius = typeof o.radius === "number" && o.radius > 0 ? o.radius : CONSTANTS.PLAYER_RADIUS;
var slideAssist = typeof o.cornerSlideAssist === "number" ? o.cornerSlideAssist : CONSTANTS.CORNER_SLIDE_ASSIST;
var startX = Number(entity.x) || 0;
var startY = Number(entity.y) || 0;
var prevTileX = Math.round(startX);
var prevTileY = Math.round(startY);

var vec = inputVec || { dx: 0, dy: 0, mag: 0 };
var hasManualInput = (Number(vec.mag) || 0) > 0 && (Math.abs(vec.dx) > 1e-5 || Math.abs(vec.dy) > 1e-5);
var wishDx = 0;
var wishDy = 0;
var wishSpeed = 0;

if (hasManualInput) {
if (Array.isArray(entity.path) && entity.path.length > 0 && !o.keepPath) {
entity.path.length = 0;
}
var len = Math.hypot(vec.dx, vec.dy) || 1;
var mag = clamp(Number(vec.mag) || 0, 0, 1);
wishDx = vec.dx / len;
wishDy = vec.dy / len;
wishSpeed = speed * mag;
entity.dir = resolveFacingDir(wishDx, wishDy, entity.dir);
} else if (Array.isArray(entity.path) && entity.path.length > 0) {
var wp = entity.path[0];
var wpX = Array.isArray(wp) ? Number(wp[0]) : Number(wp.col != null ? wp.col : wp.x);
var wpY = Array.isArray(wp) ? Number(wp[1]) : Number(wp.row != null ? wp.row : wp.y);
if (!isFinite(wpX) || !isFinite(wpY) || (typeof isWalkable === "function" && !isWalkable(Math.round(wpX), Math.round(wpY)))) {
entity.path.length = 0;
entity.moving = false;
entity.vx = 0;
entity.vy = 0;
return emptyRes;
}
var toWpX = wpX - startX;
var toWpY = wpY - startY;
var distWp = Math.hypot(toWpX, toWpY);
var maxTravel = speed * safeDt;
if (distWp <= Math.max(0.02, maxTravel)) {
entity.x = wpX;
entity.y = wpY;
entity.path.shift();
entity.dir = resolveFacingDir(toWpX, toWpY, entity.dir);
entity.moving = entity.path.length > 0 || safeDt > 0;
entity.step = (Number(entity.step) || 0) + safeDt * speed;
entity.vx = safeDt > 0 ? (wpX - startX) / safeDt : 0;
entity.vy = safeDt > 0 ? (wpY - startY) / safeDt : 0;
var newTX = Math.round(entity.x);
var newTY = Math.round(entity.y);
entity.tileX = newTX;
entity.tileY = newTY;
return {
moved: Math.hypot(entity.x - startX, entity.y - startY) > 1e-5,
dx: entity.x - startX,
dy: entity.y - startY,
blocked: false,
tileChanged: newTX !== prevTileX || newTY !== prevTileY,
prevTileX: prevTileX,
prevTileY: prevTileY,
tileX: newTX,
tileY: newTY
};
}
wishDx = toWpX / distWp;
wishDy = toWpY / distWp;
wishSpeed = speed;
entity.dir = resolveFacingDir(wishDx, wishDy, entity.dir);
} else {
entity.moving = false;
entity.vx = 0;
entity.vy = 0;
entity.tileX = prevTileX;
entity.tileY = prevTileY;
return emptyRes;
}

if (safeDt <= 0 || wishSpeed <= 0) {
entity.moving = hasManualInput || (Array.isArray(entity.path) && entity.path.length > 0);
return emptyRes;
}

var totalTravel = wishSpeed * safeDt;
var subSteps = Math.max(1, Math.ceil(totalTravel / 0.14));
var subDx = (wishDx * totalTravel) / subSteps;
var subDy = (wishDy * totalTravel) / subSteps;
var curX = startX;
var curY = startY;

for (var s = 0; s < subSteps; s++) {
var stepRes = tryStepWithCornerSlide(curX, curY, subDx, subDy, radius, isWalkable, slideAssist, o);
curX = stepRes.x;
curY = stepRes.y;
}

var deltaX = curX - startX;
var deltaY = curY - startY;
var actualDist = Math.hypot(deltaX, deltaY);
var blocked = actualDist < totalTravel * 0.12;

if (blocked && Array.isArray(entity.path) && entity.path.length > 0 && !hasManualInput) {
entity.path.length = 0;
}

entity.x = curX;
entity.y = curY;
entity.vx = safeDt > 0 ? deltaX / safeDt : 0;
entity.vy = safeDt > 0 ? deltaY / safeDt : 0;
entity.moving = actualDist > 1e-4 || hasManualInput;
if (actualDist > 1e-4) {
entity.step = (Number(entity.step) || 0) + actualDist;
}

var tileX = Math.round(curX);
var tileY = Math.round(curY);
entity.tileX = tileX;
entity.tileY = tileY;

return {
moved: actualDist > 1e-4,
dx: deltaX,
dy: deltaY,
blocked: blocked,
tileChanged: tileX !== prevTileX || tileY !== prevTileY,
prevTileX: prevTileX,
prevTileY: prevTileY,
tileX: tileX,
tileY: tileY
};
}

function createMover(opts) {
var o = opts || {};
var state = {
x: Number(o.x) || 0,
y: Number(o.y) || 0,
dir: o.dir || "down",
moving: false,
step: 0,
vx: 0,
vy: 0,
path: [],
tileX: Math.round(Number(o.x) || 0),
tileY: Math.round(Number(o.y) || 0)
};
var speed = o.speed > 0 ? o.speed : CONSTANTS.MOVE_SPEED;
var radius = typeof o.radius === "number" && o.radius > 0 ? o.radius : CONSTANTS.PLAYER_RADIUS;

function setPosition(x, y, dir) {
state.x = Number(x) || 0;
state.y = Number(y) || 0;
state.tileX = Math.round(state.x);
state.tileY = Math.round(state.y);
state.vx = 0;
state.vy = 0;
state.moving = false;
state.path.length = 0;
if (dir) state.dir = dir;
}

function setPath(nodes) {
state.path = Array.isArray(nodes) ? nodes.slice() : [];
}

function clearPath() {
state.path.length = 0;
}

function update(inputVec, dt, isWalkable, stepOpts) {
var merged = Object.assign({ speed: speed, radius: radius }, stepOpts || {});
return updateSmoothMovement(state, inputVec, dt, isWalkable, merged);
}

function getTile() {
return { col: Math.round(state.x), row: Math.round(state.y) };
}

return {
state: state,
setPosition: setPosition,
setPath: setPath,
clearPath: clearPath,
update: update,
getTile: getTile
};
}

function createFollower(opts) {
var o = opts || {};
var followDist = o.distance > 0 ? o.distance : CONSTANTS.FOLLOWER_DISTANCE;
var smooth = o.smooth > 0 ? o.smooth : CONSTANTS.FOLLOWER_SMOOTH;
var state = {
x: Number(o.x) || 0,
y: Number(o.y) || 0,
dir: o.dir || "down",
moving: false,
step: 0
};
var trail = [];

function snapTo(x, y, dir) {
state.x = Number(x) || 0;
state.y = Number(y) || 0;
if (dir) state.dir = dir;
state.moving = false;
trail.length = 0;
trail.push({ x: state.x, y: state.y });
}

function update(leaderX, leaderY, dt, leaderDir) {
var lx = Number(leaderX) || 0;
var ly = Number(leaderY) || 0;
var safeDt = sanitizeDt(dt);
if (trail.length === 0) {
trail.push({ x: lx, y: ly });
} else {
var head = trail[trail.length - 1];
if (Math.hypot(lx - head.x, ly - head.y) >= 0.08) {
trail.push({ x: lx, y: ly });
if (trail.length > 36) trail.shift();
}
}

// Trouver le point du sillage situé à ~followDist derrière le leader
var targetX = lx;
var targetY = ly;
var acc = 0;
var found = false;
for (var i = trail.length - 1; i > 0; i--) {
var p1 = trail[i];
var p0 = trail[i - 1];
var seg = Math.hypot(p1.x - p0.x, p1.y - p0.y);
if (acc + seg >= followDist) {
var remain = followDist - acc;
var ratio = seg > 1e-5 ? remain / seg : 0;
targetX = p1.x + (p0.x - p1.x) * ratio;
targetY = p1.y + (p0.y - p1.y) * ratio;
found = true;
break;
}
acc += seg;
}
if (!found && trail.length > 0) {
targetX = trail[0].x;
targetY = trail[0].y;
}

var dx = targetX - state.x;
var dy = targetY - state.y;
var dist = Math.hypot(dx, dy);
if (dist < 0.02 || safeDt <= 0) {
state.moving = false;
if (leaderDir && Math.hypot(lx - state.x, ly - state.y) < followDist * 1.15) {
state.dir = leaderDir;
}
return state;
}

var alpha = 1 - Math.exp(-smooth * safeDt);
var stepX = dx * alpha;
var stepY = dy * alpha;
state.x += stepX;
state.y += stepY;
state.moving = Math.hypot(stepX, stepY) > 0.002;
state.step += Math.hypot(stepX, stepY);
state.dir = resolveFacingDir(dx, dy, state.dir);
return state;
}

return {
state: state,
snapTo: snapTo,
update: update
};
}

/* ==========================================================================
   7. CONTRÔLEUR D'ENTRÉES UNIFIÉ (SUIVI DU DOIGT PRÉCIS, JOYSTICK, TAP, CLAVIER)
   ========================================================================== */
function isInputFocused(target) {
if (!target) return false;
var tag = target.tagName ? target.tagName.toUpperCase() : "";
return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || Boolean(target.isContentEditable);
}

function isModalOrPauseBlocking() {
if (typeof document !== "undefined") {
var modal = document.getElementById("modal-overlay");
if (modal && !modal.classList.contains("hidden")) {
var style = global.getComputedStyle ? global.getComputedStyle(modal) : modal.style;
if (!style || style.display !== "none") return true;
}
}
if (global.PauseMenu && typeof global.PauseMenu.isOpen === "function" && global.PauseMenu.isOpen()) {
return true;
}
return false;
}

function readPersistedTouchMode() {
try {
if (typeof global.localStorage !== "undefined") {
var v = global.localStorage.getItem(TOUCH_MODE_STORAGE_KEY);
if (v === "floating_joystick" || v === "follow_finger") return v;
}
} catch (_err) {}
return null;
}

function writePersistedTouchMode(mode) {
try {
if (typeof global.localStorage !== "undefined") {
global.localStorage.setItem(TOUCH_MODE_STORAGE_KEY, mode);
}
} catch (_err) {}
}

function createInputController(opts) {
var o = opts || {};
var deadzone = typeof o.deadzone === "number" ? clamp(o.deadzone, 0.05, 0.6) : 0.20;
var tapMaxDist = o.tapMaxDist > 0 ? o.tapMaxDist : 14;
var tapMaxMs = o.tapMaxMs > 0 ? Math.min(240, o.tapMaxMs) : 240;
var initialMode = o.mode === "floating_joystick"
? "floating_joystick"
: (o.mode === "follow_finger" ? "follow_finger" : (readPersistedTouchMode() || "follow_finger"));
var inputMode = initialMode;
var enabled = o.enabled !== false;

var fingerState = {
pending: false,
active: false,
pointerId: null,
startX: 0,
startY: 0,
x: 0,
y: 0,
dx: 0,
dy: 0,
mag: 0,
inDeadzone: false
};
var followHoldTimer = null;
var followHoldDelayMs = o.followHoldDelayMs > 0 ? o.followHoldDelayMs : CONSTANTS.TOUCH_HOLD_DELAY_MS;
var touchGuide = null;
var followDeadzonePx = o.followDeadzonePx > 0 ? o.followDeadzonePx : CONSTANTS.TOUCH_DEADZONE_PX;
var followMaxRadiusPx = o.followMaxRadiusPx > followDeadzonePx ? o.followMaxRadiusPx : CONSTANTS.TOUCH_MAX_RADIUS_PX;
var attached = false;
var keysDown = Object.create(null);

var joyState = {
active: false,
pointerId: null,
originX: 0,
originY: 0,
maxRadius: 36,
dx: 0,
dy: 0,
mag: 0
};
var joyEls = null;

var tapState = {
active: false,
pointerId: null,
startX: 0,
startY: 0,
startTime: 0
};

function resetKeys() {
keysDown = Object.create(null);
}

function updateKnobVisual(px, py, isActive) {
if (!joyEls) return;
if (isActive) {
joyEls.zone.classList.add("is-active");
} else {
joyEls.zone.classList.remove("is-active");
}
joyEls.knob.style.transform = "translate3d(" + Math.round(px) + "px, " + Math.round(py) + "px, 0)";
}

function resetJoystick() {
joyState.active = false;
joyState.pointerId = null;
joyState.dx = 0;
joyState.dy = 0;
joyState.mag = 0;
updateKnobVisual(0, 0, false);
if (joyEls && inputMode === "floating_joystick") {
joyEls.zone.style.left = "";
joyEls.zone.style.top = "";
joyEls.zone.style.bottom = "";
joyEls.zone.style.right = "";
}
}

function resetTap() {
tapState.active = false;
tapState.pointerId = null;
}

function clearFollowHoldTimer() {
if (followHoldTimer !== null) {
clearTimeout(followHoldTimer);
followHoldTimer = null;
}
}

function hideTouchGuide() {
if (!touchGuide) return;
touchGuide.classList.remove("is-active");
touchGuide.classList.remove("is-deadzone");
}

function renderTouchGuide(clientX, clientY, inDeadzone) {
if (!touchGuide) return;
touchGuide.style.transform = "translate3d(" + Math.round(clientX - 22) + "px, " + Math.round(clientY - 22) + "px, 0)";
if (inDeadzone) {
touchGuide.classList.remove("is-active");
touchGuide.classList.add("is-deadzone");
} else {
touchGuide.classList.remove("is-deadzone");
touchGuide.classList.add("is-active");
}
}

function resetFinger() {
clearFollowHoldTimer();
fingerState.pending = false;
fingerState.active = false;
fingerState.pointerId = null;
fingerState.dx = 0;
fingerState.dy = 0;
fingerState.mag = 0;
fingerState.inDeadzone = false;
hideTouchGuide();
}

function reset() {
resetKeys();
resetJoystick();
resetTap();
resetFinger();
}

function updateJoystickFromPoint(clientX, clientY) {
var rawX = clientX - joyState.originX;
var rawY = clientY - joyState.originY;
var dist = Math.hypot(rawX, rawY);
var maxR = joyState.maxRadius > 0 ? joyState.maxRadius : 36;
var clampedDist = Math.min(dist, maxR);
var nx = dist > 0.001 ? rawX / dist : 0;
var ny = dist > 0.001 ? rawY / dist : 0;
updateKnobVisual(nx * clampedDist, ny * clampedDist, true);
var normMag = clampedDist / maxR;
if (normMag < deadzone) {
joyState.dx = 0;
joyState.dy = 0;
joyState.mag = 0;
} else {
var linear = clamp((normMag - deadzone) / (1 - deadzone), 0, 1);
// Courbe douce à basse inclinaison pour micro-ajustements précis sur mobile
var scaled = Math.pow(linear, 1.25);
joyState.dx = nx * scaled;
joyState.dy = ny * scaled;
joyState.mag = scaled;
}
}

function onJoyPointerDown(e) {
if (!enabled || !joyEls) return;
if (joyState.active) return;
if (e.cancelable) e.preventDefault();
e.stopPropagation();
var rect = joyEls.base.getBoundingClientRect();
if (inputMode === "floating_joystick") {
joyEls.zone.style.left = e.clientX + "px";
joyEls.zone.style.top = e.clientY + "px";
joyEls.zone.style.bottom = "auto";
joyEls.zone.style.right = "auto";
rect = joyEls.base.getBoundingClientRect();
}
joyState.active = true;
joyState.pointerId = e.pointerId != null ? e.pointerId : "touch";
joyState.originX = rect.left + rect.width * 0.5;
joyState.originY = rect.top + rect.height * 0.5;
joyState.maxRadius = Math.max(22, rect.width * 0.40);
if (joyEls.zone.setPointerCapture && e.pointerId != null) {
try { joyEls.zone.setPointerCapture(e.pointerId); } catch (_err) {}
}
updateJoystickFromPoint(e.clientX, e.clientY);
}

function onJoyPointerMove(e) {
if (!joyState.active) return;
if (joyState.pointerId !== null && e.pointerId != null && e.pointerId !== joyState.pointerId) return;
if (e.cancelable) e.preventDefault();
updateJoystickFromPoint(e.clientX, e.clientY);
}

function onJoyPointerUp(e) {
if (!joyState.active) return;
if (joyState.pointerId !== null && e.pointerId != null && e.pointerId !== joyState.pointerId) return;
resetJoystick();
}

function onJoyTouchStart(e) {
if (!enabled || !joyEls || joyState.active || !e.changedTouches || !e.changedTouches.length) return;
var t = e.changedTouches[0];
if (e.cancelable) e.preventDefault();
e.stopPropagation();
if (inputMode === "floating_joystick") {
joyEls.zone.style.left = t.clientX + "px";
joyEls.zone.style.top = t.clientY + "px";
joyEls.zone.style.bottom = "auto";
joyEls.zone.style.right = "auto";
}
var rect = joyEls.base.getBoundingClientRect();
joyState.active = true;
joyState.pointerId = t.identifier;
joyState.originX = rect.left + rect.width * 0.5;
joyState.originY = rect.top + rect.height * 0.5;
joyState.maxRadius = Math.max(22, rect.width * 0.40);
updateJoystickFromPoint(t.clientX, t.clientY);
}

function onJoyTouchMove(e) {
if (!joyState.active || !e.changedTouches) return;
for (var i = 0; i < e.changedTouches.length; i++) {
var t = e.changedTouches[i];
if (t.identifier === joyState.pointerId) {
if (e.cancelable) e.preventDefault();
updateJoystickFromPoint(t.clientX, t.clientY);
break;
}
}
}

function onJoyTouchEnd(e) {
if (!joyState.active || !e.changedTouches) return;
for (var i = 0; i < e.changedTouches.length; i++) {
if (e.changedTouches[i].identifier === joyState.pointerId) {
resetJoystick();
break;
}
}
}

function isTapIgnoredTarget(target) {
if (!target || typeof target.closest !== "function") return false;
return Boolean(target.closest(".me-joystick-zone, button, a, input, [data-me-ignore-tap]"));
}

function isInputIgnored(target) {
return isTapIgnoredTarget(target);
}

function getFollowOrigin() {
if (typeof o.getPlayerScreenPosition === "function") {
var p = o.getPlayerScreenPosition();
if (p && isFinite(p.x) && isFinite(p.y)) return p;
}
var rect = o.canvas && o.canvas.getBoundingClientRect ? o.canvas.getBoundingClientRect() : null;
if (!rect) return { x: 0, y: 0 };
return { x: rect.left + rect.width * 0.5, y: rect.top + rect.height * 0.5 };
}

function updateFingerFromPoint(clientX, clientY) {
var origin = getFollowOrigin();
var dx = clientX - origin.x;
var dy = clientY - origin.y;
var dist = Math.hypot(dx, dy);
fingerState.x = clientX;
fingerState.y = clientY;
if (dist <= followDeadzonePx) {
fingerState.dx = 0;
fingerState.dy = 0;
fingerState.mag = 0;
fingerState.inDeadzone = true;
} else {
var span = Math.max(24, followMaxRadiusPx - followDeadzonePx);
var linear = clamp((dist - followDeadzonePx) / span, 0, 1);
// Courbe progressive t^1.35 : micro-pas précis près de la zone morte, vitesse pleine à distance
var magnitude = Math.pow(linear, 1.35);
fingerState.dx = dx / dist;
fingerState.dy = dy / dist;
fingerState.mag = magnitude;
fingerState.inDeadzone = false;
}
renderTouchGuide(clientX, clientY, fingerState.inDeadzone);
}

function activateFollowNow() {
if (!fingerState.pending || !enabled || isModalOrPauseBlocking()) {
resetFinger();
return;
}
clearFollowHoldTimer();
fingerState.pending = false;
fingerState.active = true;
resetTap();
updateFingerFromPoint(fingerState.x, fingerState.y);
}

function onFollowPointerDown(e) {
if (!enabled || inputMode !== "follow_finger" || isInputFocused(e.target) || isInputIgnored(e.target) || isModalOrPauseBlocking()) return;
if (e.pointerType === "mouse" && e.button !== 0) return;
clearFollowHoldTimer();
fingerState.pending = true;
fingerState.active = false;
fingerState.pointerId = e.pointerId != null ? e.pointerId : "mouse";
fingerState.startX = e.clientX;
fingerState.startY = e.clientY;
fingerState.x = e.clientX;
fingerState.y = e.clientY;
fingerState.dx = 0;
fingerState.dy = 0;
fingerState.mag = 0;
fingerState.inDeadzone = false;
followHoldTimer = setTimeout(activateFollowNow, followHoldDelayMs);
}

function onFollowPointerMove(e) {
if ((!fingerState.active && !fingerState.pending) || (fingerState.pointerId != null && e.pointerId != null && e.pointerId !== fingerState.pointerId)) return;
fingerState.x = e.clientX;
fingerState.y = e.clientY;
if (fingerState.pending) {
if (Math.hypot(e.clientX - fingerState.startX, e.clientY - fingerState.startY) >= tapMaxDist) {
activateFollowNow();
if (e.cancelable) e.preventDefault();
}
return;
}
if (e.cancelable) e.preventDefault();
updateFingerFromPoint(e.clientX, e.clientY);
}

function onFollowPointerUp(e) {
if ((!fingerState.active && !fingerState.pending) || (fingerState.pointerId != null && e.pointerId != null && e.pointerId !== fingerState.pointerId)) return;
resetFinger();
}

function onFollowTouchStart(e) {
if (!enabled || inputMode !== "follow_finger" || !e.changedTouches || !e.changedTouches.length) return;
if (isInputFocused(e.target) || isInputIgnored(e.target) || isModalOrPauseBlocking()) return;
var t = e.changedTouches[0];
clearFollowHoldTimer();
fingerState.pending = true;
fingerState.active = false;
fingerState.pointerId = t.identifier;
fingerState.startX = t.clientX;
fingerState.startY = t.clientY;
fingerState.x = t.clientX;
fingerState.y = t.clientY;
fingerState.dx = 0;
fingerState.dy = 0;
fingerState.mag = 0;
fingerState.inDeadzone = false;
followHoldTimer = setTimeout(activateFollowNow, followHoldDelayMs);
}

function onFollowTouchMove(e) {
if ((!fingerState.active && !fingerState.pending) || !e.changedTouches) return;
for (var i = 0; i < e.changedTouches.length; i++) {
var t = e.changedTouches[i];
if (t.identifier === fingerState.pointerId) {
fingerState.x = t.clientX;
fingerState.y = t.clientY;
if (fingerState.pending) {
if (Math.hypot(t.clientX - fingerState.startX, t.clientY - fingerState.startY) >= tapMaxDist) {
activateFollowNow();
if (e.cancelable) e.preventDefault();
}
return;
}
if (e.cancelable) e.preventDefault();
updateFingerFromPoint(t.clientX, t.clientY);
break;
}
}
}

function onFollowTouchEnd(e) {
if ((!fingerState.active && !fingerState.pending) || !e.changedTouches) return;
for (var i = 0; i < e.changedTouches.length; i++) {
if (e.changedTouches[i].identifier === fingerState.pointerId) {
resetFinger();
break;
}
}
}

var lastPointerEvtAt = 0;
function isCompatMouseEcho(e) {
if (!e) return false;
if (e.type === "pointerdown" || e.type === "pointerup") {
lastPointerEvtAt = Date.now();
return false;
}
return (e.type === "mousedown" || e.type === "mouseup") && (Date.now() - lastPointerEvtAt) < 800;
}

function onCanvasPointerDown(e) {
if (!enabled || !o.canvas || typeof o.onTapTile !== "function") return;
if (isCompatMouseEcho(e)) return;
if (e.button != null && e.button !== 0) return;
if (isTapIgnoredTarget(e.target) || isModalOrPauseBlocking()) return;
tapState.active = true;
tapState.pointerId = e.pointerId != null ? e.pointerId : "mouse";
tapState.startX = e.clientX;
tapState.startY = e.clientY;
tapState.startTime = Date.now();
}

function onCanvasPointerUp(e) {
if (isCompatMouseEcho(e)) return;
if (!tapState.active || !enabled || !o.canvas) {
resetTap();
return;
}
if (e.pointerId != null && tapState.pointerId !== e.pointerId) return;
var dist = Math.hypot(e.clientX - tapState.startX, e.clientY - tapState.startY);
var elapsed = Date.now() - tapState.startTime;
resetTap();
if (dist >= tapMaxDist || elapsed >= tapMaxMs) return;
if (isModalOrPauseBlocking()) return;
var cam = typeof o.getCamera === "function" ? o.getCamera() : o.camera;
var vOpts = typeof o.getViewportOpts === "function" ? o.getViewportOpts() : o.viewportOpts;
var tile = Viewport.screenToTile(o.canvas, e.clientX, e.clientY, cam, vOpts);
if (tile && typeof o.onTapTile === "function") {
o.onTapTile(tile.col, tile.row, tile);
}
}

function onCanvasPointerCancel() {
resetTap();
}

function onKeyDown(e) {
if (!enabled) return;
if (isInputFocused(e.target) || isModalOrPauseBlocking()) return;
if (typeof o.shouldIgnoreKey === "function" && o.shouldIgnoreKey(e)) return;
var dirInfo = CONSTANTS.KEY_DIRECTIONS[e.key];
if (dirInfo) {
keysDown[e.key] = true;
if (e.key.indexOf("Arrow") === 0 && e.cancelable) e.preventDefault();
return;
}
if (e.key === "Enter" || e.key === " " || e.key === "Spacebar" || e.key === "e" || e.key === "E") {
if (typeof o.onAction === "function") {
if (e.cancelable) e.preventDefault();
o.onAction(e);
}
}
}

function onKeyUp(e) {
if (keysDown[e.key]) delete keysDown[e.key];
}

function onWindowBlur() {
reset();
}

function onVisibilityChange() {
if (typeof document !== "undefined" && document.hidden) {
reset();
}
}

function syncModeDom() {
if (joyEls) {
if (inputMode === "follow_finger") {
joyEls.zone.classList.add("me-joystick-hidden");
joyEls.zone.classList.remove("me-joystick-floating");
} else {
joyEls.zone.classList.remove("me-joystick-hidden");
joyEls.zone.classList.add("me-joystick-floating");
}
}
if (inputMode !== "follow_finger") {
hideTouchGuide();
} else if (attached && typeof document !== "undefined" && !touchGuide) {
touchGuide = document.createElement("div");
touchGuide.className = "me-touch-guide";
touchGuide.setAttribute("aria-hidden", "true");
(document.body || document.documentElement).appendChild(touchGuide);
}
}

function setMode(nextMode, persist) {
var resolved = nextMode === "floating_joystick" ? "floating_joystick" : "follow_finger";
if (resolved === inputMode) return inputMode;
reset();
inputMode = resolved;
syncModeDom();
if (persist !== false) writePersistedTouchMode(inputMode);
return inputMode;
}

function getMode() {
return inputMode;
}

function mountJoystick(containerEl) {
unmountJoystick();
if (!containerEl || typeof document === "undefined") return null;
var zone = document.createElement("div");
zone.className = "me-joystick-zone";
zone.setAttribute("aria-hidden", "true");
var base = document.createElement("div");
base.className = "me-joystick-base";
var knob = document.createElement("div");
knob.className = "me-joystick-knob";
base.appendChild(knob);
zone.appendChild(base);
containerEl.appendChild(zone);
joyEls = { container: containerEl, zone: zone, base: base, knob: knob };
syncModeDom();
if (typeof global.PointerEvent !== "undefined") {
zone.addEventListener("pointerdown", onJoyPointerDown, { passive: false });
zone.addEventListener("pointermove", onJoyPointerMove, { passive: false });
zone.addEventListener("pointerup", onJoyPointerUp);
zone.addEventListener("pointercancel", onJoyPointerUp);
} else {
zone.addEventListener("touchstart", onJoyTouchStart, { passive: false });
zone.addEventListener("touchmove", onJoyTouchMove, { passive: false });
zone.addEventListener("touchend", onJoyTouchEnd);
zone.addEventListener("touchcancel", onJoyTouchEnd);
}
return zone;
}

function unmountJoystick() {
resetJoystick();
if (!joyEls) return;
var zone = joyEls.zone;
if (typeof global.PointerEvent !== "undefined") {
zone.removeEventListener("pointerdown", onJoyPointerDown);
zone.removeEventListener("pointermove", onJoyPointerMove);
zone.removeEventListener("pointerup", onJoyPointerUp);
zone.removeEventListener("pointercancel", onJoyPointerUp);
} else {
zone.removeEventListener("touchstart", onJoyTouchStart);
zone.removeEventListener("touchmove", onJoyTouchMove);
zone.removeEventListener("touchend", onJoyTouchEnd);
zone.removeEventListener("touchcancel", onJoyTouchEnd);
}
if (zone.parentNode) zone.parentNode.removeChild(zone);
joyEls = null;
}

function attach() {
if (attached || typeof global.addEventListener !== "function") return;
attached = true;
syncModeDom();
global.addEventListener("keydown", onKeyDown);
global.addEventListener("keyup", onKeyUp);
global.addEventListener("blur", onWindowBlur);
if (typeof document !== "undefined") {
document.addEventListener("visibilitychange", onVisibilityChange);
}
if (o.canvas) {
if (typeof global.PointerEvent !== "undefined") {
o.canvas.addEventListener("pointerdown", onCanvasPointerDown);
o.canvas.addEventListener("pointerup", onCanvasPointerUp);
o.canvas.addEventListener("pointercancel", onCanvasPointerCancel);
o.canvas.addEventListener("pointerdown", onFollowPointerDown);
global.addEventListener("pointermove", onFollowPointerMove, { passive: false });
global.addEventListener("pointerup", onFollowPointerUp);
global.addEventListener("pointercancel", onFollowPointerUp);
} else {
o.canvas.addEventListener("mousedown", onCanvasPointerDown);
o.canvas.addEventListener("mouseup", onCanvasPointerUp);
o.canvas.addEventListener("touchstart", onFollowTouchStart, { passive: true });
global.addEventListener("touchmove", onFollowTouchMove, { passive: false });
global.addEventListener("touchend", onFollowTouchEnd);
global.addEventListener("touchcancel", onFollowTouchEnd);
}
}
}

function detach() {
reset();
if (!attached) return;
attached = false;
global.removeEventListener("keydown", onKeyDown);
global.removeEventListener("keyup", onKeyUp);
global.removeEventListener("blur", onWindowBlur);
if (typeof document !== "undefined") {
document.removeEventListener("visibilitychange", onVisibilityChange);
}
if (o.canvas) {
if (typeof global.PointerEvent !== "undefined") {
o.canvas.removeEventListener("pointerdown", onCanvasPointerDown);
o.canvas.removeEventListener("pointerup", onCanvasPointerUp);
o.canvas.removeEventListener("pointercancel", onCanvasPointerCancel);
o.canvas.removeEventListener("pointerdown", onFollowPointerDown);
global.removeEventListener("pointermove", onFollowPointerMove);
global.removeEventListener("pointerup", onFollowPointerUp);
global.removeEventListener("pointercancel", onFollowPointerUp);
} else {
o.canvas.removeEventListener("mousedown", onCanvasPointerDown);
o.canvas.removeEventListener("mouseup", onCanvasPointerUp);
o.canvas.removeEventListener("touchstart", onFollowTouchStart);
global.removeEventListener("touchmove", onFollowTouchMove);
global.removeEventListener("touchend", onFollowTouchEnd);
global.removeEventListener("touchcancel", onFollowTouchEnd);
}
}
unmountJoystick();
if (touchGuide && touchGuide.parentNode) touchGuide.parentNode.removeChild(touchGuide);
touchGuide = null;
}

function setEnabled(bool) {
enabled = Boolean(bool);
if (!enabled) reset();
}

function getVector() {
if (!enabled) return { dx: 0, dy: 0, mag: 0 };
var kx = 0;
var ky = 0;
var pressed = Object.keys(keysDown);
for (var i = 0; i < pressed.length; i++) {
var info = CONSTANTS.KEY_DIRECTIONS[pressed[i]];
if (info) {
kx += info.dx;
ky += info.dy;
}
}
if (kx !== 0 || ky !== 0) {
var kLen = Math.hypot(kx, ky);
return { dx: kx / kLen, dy: ky / kLen, mag: 1 };
}
if (inputMode === "follow_finger" && fingerState.active) {
updateFingerFromPoint(fingerState.x, fingerState.y);
if (fingerState.mag > 0) {
return { dx: fingerState.dx, dy: fingerState.dy, mag: fingerState.mag };
}
}
if (joyState.mag > 0) {
return { dx: joyState.dx, dy: joyState.dy, mag: joyState.mag };
}
return { dx: 0, dy: 0, mag: 0 };
}

function getCardinal() {
var v = getVector();
if (v.mag <= 0) return null;
if (Math.abs(v.dx) >= Math.abs(v.dy)) {
return v.dx > 0 ? "right" : "left";
}
return v.dy > 0 ? "down" : "up";
}

function isMoving() {
return getVector().mag > 0;
}

return {
attach: attach,
detach: detach,
mountJoystick: mountJoystick,
unmountJoystick: unmountJoystick,
reset: reset,
setEnabled: setEnabled,
setMode: setMode,
getMode: getMode,
getVector: getVector,
getCardinal: getCardinal,
isMoving: isMoving
};
}

/* ==========================================================================
   8. BOUCLE RAF DÉTERMINISTE
   ========================================================================== */
function createLoop(tickFn) {
var running = false;
var rafId = null;
var rafToken = 0;
var lastTime = 0;

function isDocHidden() {
return typeof document !== "undefined" && Boolean(document.hidden);
}

function onVisibilityChange() {
lastTime = 0;
if (!running) return;
if (isDocHidden()) {
rafToken++;
if (rafId !== null && typeof global.cancelAnimationFrame === "function") {
global.cancelAnimationFrame(rafId);
}
rafId = null;
} else if (rafId === null && typeof global.requestAnimationFrame === "function") {
rafToken++;
rafId = global.requestAnimationFrame(frame);
}
}

function frame(now) {
var myToken = rafToken;
if (!running || isDocHidden()) {
rafId = null;
lastTime = 0;
return;
}
var dt = 0;
if (lastTime > 0) {
dt = sanitizeDt((now - lastTime) / 1000);
}
lastTime = now;
if (typeof tickFn === "function") {
tickFn(dt, now);
}
if (running && rafToken === myToken && !isDocHidden()) {
rafId = global.requestAnimationFrame(frame);
} else if (rafToken === myToken) {
rafId = null;
}
}

function start() {
if (running) return false;
running = true;
rafToken++;
lastTime = 0;
if (typeof document !== "undefined") {
document.addEventListener("visibilitychange", onVisibilityChange);
}
if (!isDocHidden() && typeof global.requestAnimationFrame === "function") {
rafId = global.requestAnimationFrame(frame);
}
return true;
}

function stop() {
if (!running && rafId === null) return false;
running = false;
rafToken++;
lastTime = 0;
if (rafId !== null && typeof global.cancelAnimationFrame === "function") {
global.cancelAnimationFrame(rafId);
}
rafId = null;
if (typeof document !== "undefined") {
document.removeEventListener("visibilitychange", onVisibilityChange);
}
return true;
}

function isRunning() {
return running;
}

return {
start: start,
stop: stop,
isRunning: isRunning
};
}

/* ==========================================================================
   9. REGISTRE LÉGER DE ZONES & SCÈNES 2D (PRÊT CARTES & INTÉRIEURS FUTURS)
   ========================================================================== */
var zoneRegistry = Object.create(null);
var zoneOrder = [];

function cloneZoneEntry(entry) {
  if (!entry) return null;
  var copy = {
    id: entry.id,
    kind: entry.kind,
    label: entry.label,
    icon: entry.icon,
    viewW: entry.viewW,
    viewH: entry.viewH,
    tilePx: entry.tilePx,
    mapW: entry.mapW,
    mapH: entry.mapH,
    music: entry.music,
    ambientPreset: entry.ambientPreset,
    fadeMs: entry.fadeMs,
    spawn: entry.spawn ? { x: entry.spawn.x, y: entry.spawn.y, dir: entry.spawn.dir || "down" } : null,
    meta: entry.meta ? Object.assign({}, entry.meta) : {}
  };
  if (typeof entry.onEnter === "function") copy.onEnter = entry.onEnter;
  if (typeof entry.onExit === "function") copy.onExit = entry.onExit;
  if (typeof entry.onUpdate === "function") copy.onUpdate = entry.onUpdate;
  if (typeof entry.onRender === "function") copy.onRender = entry.onRender;
  return copy;
}

function registerZone(idOrSpec, maybeSpec) {
  var id = "";
  var spec = null;
  if (idOrSpec && typeof idOrSpec === "object") {
    spec = idOrSpec;
    id = spec.id != null ? String(spec.id).trim() : "";
  } else {
    id = idOrSpec != null ? String(idOrSpec).trim() : "";
    spec = (maybeSpec && typeof maybeSpec === "object") ? maybeSpec : {};
  }
  if (!id) return null;

  var prev = zoneRegistry[id] || null;
  var spawnSrc = spec.spawn !== undefined ? spec.spawn : (prev ? prev.spawn : null);
  var entry = {
    id: id,
    kind: typeof spec.kind === "string" && spec.kind ? spec.kind : (prev ? prev.kind : "custom"),
    label: typeof spec.label === "string" && spec.label ? spec.label : (prev ? prev.label : id),
    icon: typeof spec.icon === "string" ? spec.icon : (prev ? prev.icon : ""),
    viewW: (typeof spec.viewW === "number" && spec.viewW > 0) ? spec.viewW : (prev ? prev.viewW : CONSTANTS.VIEW_W),
    viewH: (typeof spec.viewH === "number" && spec.viewH > 0) ? spec.viewH : (prev ? prev.viewH : CONSTANTS.VIEW_H),
    tilePx: (typeof spec.tilePx === "number" && spec.tilePx > 0) ? spec.tilePx : (prev ? prev.tilePx : CONSTANTS.TILE_PX),
    mapW: (typeof spec.mapW === "number" && spec.mapW > 0) ? spec.mapW : (prev ? prev.mapW : null),
    mapH: (typeof spec.mapH === "number" && spec.mapH > 0) ? spec.mapH : (prev ? prev.mapH : null),
    music: spec.music !== undefined ? spec.music : (prev ? prev.music : null),
    ambientPreset: spec.ambientPreset !== undefined ? spec.ambientPreset : (prev ? prev.ambientPreset : null),
    fadeMs: (typeof spec.fadeMs === "number" && spec.fadeMs > 0) ? spec.fadeMs : (prev ? prev.fadeMs : CONSTANTS.FADE_MS),
    spawn: (spawnSrc && typeof spawnSrc === "object")
      ? { x: Number(spawnSrc.x) || 0, y: Number(spawnSrc.y) || 0, dir: spawnSrc.dir || "down" }
      : null,
    meta: Object.assign({}, prev ? prev.meta : {}, (spec.meta && typeof spec.meta === "object") ? spec.meta : {}),
    onEnter: typeof spec.onEnter === "function" ? spec.onEnter : (prev ? prev.onEnter : null),
    onExit: typeof spec.onExit === "function" ? spec.onExit : (prev ? prev.onExit : null),
    onUpdate: typeof spec.onUpdate === "function" ? spec.onUpdate : (prev ? prev.onUpdate : null),
    onRender: typeof spec.onRender === "function" ? spec.onRender : (prev ? prev.onRender : null)
  };

  if (!prev) {
    zoneOrder.push(id);
  }
  zoneRegistry[id] = entry;
  return cloneZoneEntry(entry);
}

function getZone(id) {
  if (id == null) return null;
  var key = String(id).trim();
  if (!key || !zoneRegistry[key]) return null;
  return cloneZoneEntry(zoneRegistry[key]);
}

function listZones(filterKind) {
  var kind = typeof filterKind === "string" && filterKind ? filterKind : null;
  var out = [];
  for (var i = 0; i < zoneOrder.length; i++) {
    var entry = zoneRegistry[zoneOrder[i]];
    if (!entry) continue;
    if (kind && entry.kind !== kind) continue;
    out.push(cloneZoneEntry(entry));
  }
  return out;
}

function unregisterZone(id) {
  if (id == null) return false;
  var key = String(id).trim();
  if (!key || !zoneRegistry[key]) return false;
  delete zoneRegistry[key];
  var idx = zoneOrder.indexOf(key);
  if (idx !== -1) zoneOrder.splice(idx, 1);
  return true;
}

function getMapRenderer() {
return global.MapRenderer || null;
}

global.MapEngine = Object.freeze({
VERSION: "1.3.0",
CONSTANTS: CONSTANTS,
SpriteAtlas: SpriteAtlas,
Viewport: Viewport,
createCamera: createCamera,
Renderer: Renderer,
getMapRenderer: getMapRenderer,
findPathBFS: findPathBFS,
checkCollision: checkCollision,
updateSmoothMovement: updateSmoothMovement,
createMover: createMover,
createFollower: createFollower,
createInputController: createInputController,
createLoop: createLoop,
registerZone: registerZone,
getZone: getZone,
listZones: listZones,
unregisterZone: unregisterZone
});
})(typeof window !== "undefined" ? window : globalThis);
