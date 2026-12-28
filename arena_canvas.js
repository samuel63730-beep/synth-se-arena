/* ============================================================================
   ARENA CANVAS ENGINE (V4.1 — 60 FPS ANIMATED PIXEL-ART BATTLEFIELD)
   ============================================================================ */

const ArenaCanvas = (() => {
  const LOGICAL_W = 440;
  const LOGICAL_H = 276;

  const ENEMY_ROW_Y = 74;
  const ALLY_ROW_Y = 204;
  const ENEMY_FLOOR_Y = 92;
  const ALLY_FLOOR_Y = 222;

  const BIOME_FLOOR_STYLES = {
    prairie: { bandTop: "#14432e", bandBot: "#0b2419", trim: "#4ade80", padFill: "rgba(34, 197, 94, 0.22)", padStroke: "rgba(134, 239, 172, 0.55)" },
    foret: { bandTop: "#0d2b21", bandBot: "#061712", trim: "#34d399", padFill: "rgba(16, 185, 129, 0.20)", padStroke: "rgba(110, 231, 183, 0.50)" },
    marais: { bandTop: "#1c2b22", bandBot: "#0e1916", trim: "#84cc16", padFill: "rgba(101, 163, 13, 0.22)", padStroke: "rgba(163, 230, 53, 0.52)" },
    desert: { bandTop: "#3b2310", bandBot: "#1c1007", trim: "#f59e0b", padFill: "rgba(217, 119, 6, 0.24)", padStroke: "rgba(253, 230, 138, 0.58)" },
    volcan: { bandTop: "#2b1012", bandBot: "#140709", trim: "#fb923c", padFill: "rgba(239, 68, 68, 0.22)", padStroke: "rgba(253, 186, 116, 0.60)" },
    glacier: { bandTop: "#13334b", bandBot: "#091b29", trim: "#7dd3fc", padFill: "rgba(56, 189, 248, 0.22)", padStroke: "rgba(186, 230, 253, 0.60)" },
    ruines: { bandTop: "#231942", bandBot: "#110b24", trim: "#c084fc", padFill: "rgba(168, 85, 247, 0.22)", padStroke: "rgba(233, 213, 255, 0.55)" },
    sanctuaire: { bandTop: "#332812", bandBot: "#191308", trim: "#fde047", padFill: "rgba(250, 204, 21, 0.22)", padStroke: "rgba(254, 240, 138, 0.65)" },
    abime: { bandTop: "#280b2a", bandBot: "#120414", trim: "#fb7185", padFill: "rgba(244, 63, 94, 0.22)", padStroke: "rgba(240, 171, 252, 0.55)" },
    dojo: { bandTop: "#361522", bandBot: "#1b0a11", trim: "#f5b942", padFill: "rgba(245, 158, 11, 0.22)", padStroke: "rgba(253, 230, 138, 0.65)" },
    tower: { bandTop: "#181f42", bandBot: "#0c1024", trim: "#38bdf8", padFill: "rgba(99, 102, 241, 0.22)", padStroke: "rgba(165, 180, 252, 0.60)" }
  };

  const PROJECTILE_PALETTES = {
    fire: { core: "#fef9c3", outer: "#f97316", trail: "rgba(239, 68, 68, 0.62)", ring: "#fb923c" },
    ice: { core: "#ffffff", outer: "#38bdf8", trail: "rgba(125, 211, 252, 0.62)", ring: "#7dd3fc" },
    thunder: { core: "#ffffff", outer: "#facc15", trail: "rgba(253, 224, 71, 0.65)", ring: "#fde047" },
    light: { core: "#ffffff", outer: "#facc15", trail: "rgba(254, 240, 138, 0.72)", ring: "#fef08a" },
    dark: { core: "#f3e8ff", outer: "#9333ea", trail: "rgba(107, 33, 168, 0.72)", ring: "#c084fc" },
    heal: { core: "#ecfdf5", outer: "#4ade80", trail: "rgba(74, 222, 128, 0.62)", ring: "#86efac" },
    phys: { core: "#ffffff", outer: "#e2e8f0", trail: "rgba(148, 163, 184, 0.58)", ring: "#cbd5e1" }
  };

  const MAX_PARTICLES = 130;
  const MAX_PROJECTILES = 24;
  const MAX_FLOATING_TEXTS = 16;
  const MAX_SHOCKWAVES = 14;
  const MAX_SLASHES = 14;
  const TRAIL_CAP = 8;

  let canvas = null;
  let ctx = null;
  let rafId = null;
  let lastTime = 0;
  let inAnimationFrame = false;

  let particles = [];
  let currentBiome = "";
  let lastWaveSignature = "";
  let lastPreloadedCombatSig = "";
  let entryTimer = 0;
  let entryDuration = 0.42;

  const unitSlots = new Map();
  const activeUidsScratch = new Set();

  const activeTweens = [];
  const activeProjectiles = [];
  const activeParticles = [];
  const floatingTexts = [];
  const activeShockwaves = [];
  const activeSlashes = [];
  const screenShake = { time: 0, duration: 0, intensity: 0 };

  const spriteCache = new Map();

  function pushCapped(arr, item, maxLen) {
    if (arr.length >= maxLen) {
      const dropped = arr.shift();
      if (dropped && typeof dropped.resolve === "function") dropped.resolve();
    }
    arr.push(item);
  }

  function clearEffects() {
    while (activeTweens.length > 0) {
      const tw = activeTweens.pop();
      if (tw && tw.slot) {
        tw.slot.offsetX = 0;
        tw.slot.offsetY = 0;
        tw.slot.attackTimer = 0;
        tw.slot.attackDuration = 0;
      }
      if (tw && typeof tw.resolve === "function") tw.resolve();
    }
    while (activeProjectiles.length > 0) {
      const pr = activeProjectiles.pop();
      if (pr && typeof pr.resolve === "function") pr.resolve();
    }
    for (const slot of unitSlots.values()) {
      slot.attackTimer = 0;
      slot.attackDuration = 0;
    }
    activeParticles.length = 0;
    floatingTexts.length = 0;
    activeShockwaves.length = 0;
    activeSlashes.length = 0;
    screenShake.time = 0;
    screenShake.duration = 0;
    screenShake.intensity = 0;
  }

  function spawnParticle(x, y, vx, vy, life, size, color) {
    pushCapped(activeParticles, {
      x,
      y,
      vx,
      vy,
      life,
      maxLife: life,
      size,
      color
    }, MAX_PARTICLES);
  }

  function spawnShockwave(x, y, maxRadius, life, color) {
    pushCapped(activeShockwaves, {
      x,
      y,
      maxRadius,
      life,
      maxLife: life,
      color
    }, MAX_SHOCKWAVES);
  }

  function spawnSlash(x1, y1, x2, y2, life, color) {
    pushCapped(activeSlashes, {
      x1,
      y1,
      x2,
      y2,
      life,
      maxLife: life,
      color
    }, MAX_SLASHES);
  }

  function getSpeedMult() {
    return (typeof state !== "undefined" && state && state.combatSpeed === 2) ? 2 : 1;
  }

  function getBiomeKey() {
    if (typeof combat === "undefined" || !combat) return "prairie";
    if (combat.mode === "tower") return "tower";
    if (combat.mode === "dojo") return "dojo";
    return combat.zone?.id || "prairie";
  }

  function hslShiftHex(hex, hueDeg = 145) {
    let r = parseInt(hex.slice(1, 3), 16) / 255;
    let g = parseInt(hex.slice(3, 5), 16) / 255;
    let b = parseInt(hex.slice(5, 7), 16) / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;
    if (max === min) {
      h = s = 0;
    } else {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h /= 6;
    }
    h = ((h * 360 + hueDeg) % 360) / 360;
    s = Math.min(1, s * 1.25);
    l = Math.min(0.92, l * 1.06);

    function hue2rgb(p, q, t) {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    }
    let r2, g2, b2;
    if (s === 0) {
      r2 = g2 = b2 = l;
    } else {
      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;
      r2 = hue2rgb(p, q, h + 1 / 3);
      g2 = hue2rgb(p, q, h);
      b2 = hue2rgb(p, q, h - 1 / 3);
    }
    const toHex = x => Math.round(x * 255).toString(16).padStart(2, "0");
    return `#${toHex(r2)}${toHex(g2)}${toHex(b2)}`;
  }

  function getSpriteCanvas(speciesId, isShiny, evoStage, flashWhite = false) {
    const stg = Math.max(0, Math.min(2, evoStage || 0));
    const key = `${speciesId}|${isShiny ? 1 : 0}|${stg}|${flashWhite ? 1 : 0}`;
    if (spriteCache.has(key)) return spriteCache.get(key);
    // Aucun canvas offscreen n'est créé pendant la boucle RAF : mount() préchauffe les sprites.
    if (inAnimationFrame) {
      return spriteCache.get(`${speciesId}|${isShiny ? 1 : 0}|${stg}|0`) || null;
    }

    const sp = (typeof MONSTER_DB !== "undefined" && MONSTER_DB) ? MONSTER_DB[speciesId] : null;
    if (!sp) return null;
    const shape = SPRITE_SHAPES[sp.sprite] || SPRITE_SHAPES.slime;
    const pal = sp.palette;

    const px = 4;
    const off = document.createElement("canvas");
    off.width = 10 * px;
    off.height = 10 * px;
    const octx = off.getContext("2d");
    octx.imageSmoothingEnabled = false;

    for (let y = 0; y < shape.length; y++) {
      const row = shape[y];
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch === ".") continue;
        let fill = pal[ch] || "#ffffff";
        if (stg === 1 && ch === "2") fill = "#7dd3fc";
        if (stg === 2 && ch === "4") fill = "#fde047";
        if (isShiny && fill.startsWith("#")) fill = hslShiftHex(fill, 145);
        if (flashWhite) fill = "#ffffff";
        octx.fillStyle = fill;
        octx.fillRect(x * px, y * px, px, px);
      }
    }

    if (!flashWhite) {
      if (stg === 1) {
        octx.fillStyle = "#38bdf8";
        octx.fillRect(4 * px, 0, 2 * px, px);
        octx.fillStyle = "#e0f2fe";
        octx.fillRect(4 * px, 0, px, px);
      } else if (stg === 2) {
        octx.fillStyle = "#fbbf24";
        octx.fillRect(3 * px, 0, px, px);
        octx.fillRect(6 * px, 0, px, px);
        octx.fillStyle = "#fef08a";
        octx.fillRect(4 * px, 0, 2 * px, px);
      }
    }

    spriteCache.set(key, off);
    return off;
  }

  function warmUnitSprites() {
    if (inAnimationFrame) return;
    let rosterSig = "";
    for (const slot of unitSlots.values()) {
      const u = slot.unit;
      if (!u || !u.speciesId) continue;
      const stage = Math.max(0, Math.min(2, u.evoStage || 0));
      const shinyBit = u.shiny ? 1 : 0;
      rosterSig += `${u.uid || ""}:${u.speciesId}:${stage}:${shinyBit};`;
      const baseKey = `${u.speciesId}|${shinyBit}|${stage}|0`;
      const flashKey = `${u.speciesId}|${shinyBit}|${stage}|1`;
      if (!spriteCache.has(baseKey)) {
        getSpriteCanvas(u.speciesId, u.shiny, stage, false);
      }
      if (!spriteCache.has(flashKey)) {
        getSpriteCanvas(u.speciesId, u.shiny, stage, true);
      }
    }
    if (
      rosterSig &&
      rosterSig !== lastPreloadedCombatSig &&
      typeof window !== "undefined" &&
      window.MonsterSprites &&
      typeof window.MonsterSprites.preloadCombat === "function"
    ) {
      lastPreloadedCombatSig = rosterSig;
      if (typeof combat !== "undefined" && combat) {
        window.MonsterSprites.preloadCombat(combat);
      } else {
        const units = [];
        for (const slot of unitSlots.values()) {
          if (slot.unit) units.push(slot.unit);
        }
        if (units.length > 0) window.MonsterSprites.preloadCombat(units);
      }
    }
  }

  function initBiomeParticles(biome) {
    currentBiome = biome;
    particles = [];
    const count = 24;
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * LOGICAL_W,
        y: Math.random() * LOGICAL_H,
        vx: (Math.random() - 0.5) * 14,
        vy: biome === "volcan" || biome === "abime" ? -(12 + Math.random() * 22)
          : biome === "glacier" ? (14 + Math.random() * 18)
          : biome === "ruines" || biome === "foret" ? -(4 + Math.random() * 10)
          : (Math.random() - 0.5) * 8,
        size: 1.5 + Math.random() * 2.5,
        phase: Math.random() * Math.PI * 2,
        speed: 1.5 + Math.random() * 2.5
      });
    }
  }

  function drawArenaFloorAndStages(biome, t, entryProgress) {
    const style = BIOME_FLOOR_STYLES[biome] || BIOME_FLOOR_STYLES.prairie;

    const topGrad = ctx.createLinearGradient(0, 52, 0, 114);
    topGrad.addColorStop(0, style.bandTop);
    topGrad.addColorStop(1, "rgba(6, 12, 24, 0.28)");
    ctx.fillStyle = topGrad;
    ctx.fillRect(8, 52, LOGICAL_W - 16, 58);

    const botGrad = ctx.createLinearGradient(0, 178, 0, 250);
    botGrad.addColorStop(0, "rgba(6, 12, 24, 0.20)");
    botGrad.addColorStop(0.35, style.bandBot);
    botGrad.addColorStop(1, "rgba(4, 8, 18, 0.78)");
    ctx.fillStyle = botGrad;
    ctx.fillRect(8, 178, LOGICAL_W - 16, 72);

    ctx.strokeStyle = style.trim;
    ctx.globalAlpha = 0.10;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let gx = 44; gx < LOGICAL_W; gx += 44) {
      ctx.moveTo(gx, 52);
      ctx.lineTo(gx + (gx - LOGICAL_W / 2) * 0.08, 110);
      ctx.moveTo(gx, 178);
      ctx.lineTo(gx + (gx - LOGICAL_W / 2) * 0.14, 250);
    }
    ctx.stroke();

    ctx.globalAlpha = 0.38;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(10, 52);
    ctx.lineTo(LOGICAL_W - 10, 52);
    ctx.moveTo(10, 178);
    ctx.lineTo(LOGICAL_W - 10, 178);
    ctx.stroke();

    ctx.setLineDash([5, 5]);
    ctx.globalAlpha = 0.18;
    ctx.beginPath();
    ctx.moveTo(18, 138);
    ctx.lineTo(LOGICAL_W - 18, 138);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    const slideOffset = (1 - entryProgress) * 14;
    for (const slot of unitSlots.values()) {
      const u = slot.unit;
      const dead = !u || u.hp <= 0;
      const unitSize = (u && u.size) || 1;
      const multiCaseScale = unitSize >= 3 ? 1.85 : unitSize === 2 ? 1.45 : 1.0;
      const rx = Math.round(18 * multiCaseScale);
      const ry = unitSize >= 3 ? 6.5 : 4.5;
      const px = slot.baseX + (slot.isEnemy ? slideOffset : -slideOffset);
      const py = slot.isEnemy ? ENEMY_FLOOR_Y : ALLY_FLOOR_Y;

      ctx.save();
      if (dead) {
        ctx.globalAlpha *= 0.2;
      } else if (entryProgress < 1) {
        ctx.globalAlpha *= Math.max(0.15, entryProgress);
      }
      // Socle elliptique en plusieurs couches : ombre nette, volume et liseré lumineux.
      ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
      ctx.beginPath();
      ctx.ellipse(px + 1, py + 3, rx + 2, ry + 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = style.padFill;
      ctx.strokeStyle = style.padStroke;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.save();
      ctx.globalAlpha *= 0.42;
      ctx.strokeStyle = style.trim;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(px, py - 1, rx * 0.78, ry * 0.48, 0, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
      // Hachures de terrain prévisibles, sans allocation de canvas ni cache par frame.
      for (let mark = -2; mark <= 2; mark++) {
        const mx = px + mark * rx * 0.27;
        ctx.beginPath();
        ctx.moveTo(mx, py - ry * 0.28);
        ctx.lineTo(mx + 3, py + ry * 0.18);
        ctx.stroke();
      }
      ctx.restore();
      ctx.restore();
    }

    if (entryTimer > 0) {
      const pulse = Math.sin(entryProgress * Math.PI);
      ctx.save();
      ctx.globalAlpha = pulse * 0.35;
      ctx.fillStyle = style.trim;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      ctx.restore();
    }
  }

  function drawAtmosphericHorizon(biome) {
    if (biome === "dojo" || biome === "tower") return;
    const horizonY = 114;
    ctx.save();
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = biome === "volcan" ? "#1e1218" : biome === "glacier" ? "#d6f2fc" : biome === "abime" ? "#1b1036" : "#0e2f36";
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 8);
    for (let x = 0; x <= LOGICAL_W; x += 18) {
      const farRidge = horizonY - 12 + Math.sin(x * 0.019 + (biome.length || 1) * 1.7) * 9 + Math.cos(x * 0.043) * 4;
      ctx.lineTo(x, farRidge);
    }
    ctx.lineTo(LOGICAL_W, 162);
    ctx.lineTo(0, 162);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = biome === "volcan" ? "#07090d" : biome === "glacier" ? "#b9e8f7" : biome === "abime" ? "#080617" : "#071b20";
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 12);
    for (let x = 0; x <= LOGICAL_W; x += 20) {
      const ridge = horizonY + Math.sin(x * 0.027 + (biome.length || 1)) * 7 + Math.sin(x * 0.061) * 4;
      ctx.lineTo(x, ridge);
    }
    ctx.lineTo(LOGICAL_W, 164);
    ctx.lineTo(0, 164);
    ctx.closePath();
    ctx.fill();
    const haze = ctx.createLinearGradient(0, 96, 0, 174);
    haze.addColorStop(0, "rgba(255,255,255,0)");
    haze.addColorStop(0.5, biome === "volcan" ? "rgba(251,146,60,0.09)" : biome === "abime" ? "rgba(167,139,250,0.09)" : "rgba(190,225,240,0.09)");
    haze.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = 1;
    ctx.fillStyle = haze;
    ctx.fillRect(0, 96, LOGICAL_W, 78);
    ctx.restore();
  }

  function drawBiomeBackground(t, entryProgress) {
    const biome = getBiomeKey();
    if (biome !== currentBiome) initBiomeParticles(biome);

    if (biome === "prairie") {
      const sky = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
      sky.addColorStop(0, "#0c2430");
      sky.addColorStop(0.45, "#153d38");
      sky.addColorStop(1, "#0f2419");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      drawAtmosphericHorizon(biome);

      ctx.fillStyle = "#164e36";
      ctx.beginPath();
      ctx.moveTo(0, 115);
      ctx.quadraticCurveTo(110, 72, 230, 108);
      ctx.quadraticCurveTo(340, 136, LOGICAL_W, 88);
      ctx.lineTo(LOGICAL_W, LOGICAL_H);
      ctx.lineTo(0, LOGICAL_H);
      ctx.fill();

      ctx.fillStyle = "#113826";
      ctx.beginPath();
      ctx.moveTo(0, 145);
      ctx.quadraticCurveTo(160, 125, 300, 148);
      ctx.quadraticCurveTo(380, 160, LOGICAL_W, 138);
      ctx.lineTo(LOGICAL_W, LOGICAL_H);
      ctx.lineTo(0, LOGICAL_H);
      ctx.fill();

      ctx.fillStyle = "rgba(34, 197, 94, 0.27)";
      for (let gx = 16; gx < LOGICAL_W; gx += 34) {
        const gy = 132 + Math.sin(gx * 0.05) * 14;
        ctx.fillRect(gx, gy, 2, 5);
        ctx.fillRect(gx + 4, gy + 2, 2, 4);
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const glow = 0.35 + 0.65 * Math.abs(Math.sin(t * p.speed + p.phase));
        ctx.fillStyle = `rgba(190, 242, 100, ${glow.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (biome === "volcan") {
      const sky = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
      sky.addColorStop(0, "#1c0a0d");
      sky.addColorStop(0.5, "#2d1112");
      sky.addColorStop(1, "#170b0d");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      drawAtmosphericHorizon(biome);

      ctx.fillStyle = "#261215";
      ctx.beginPath();
      ctx.moveTo(0, 125);
      ctx.lineTo(75, 62);
      ctx.lineTo(145, 118);
      ctx.lineTo(225, 48);
      ctx.lineTo(310, 115);
      ctx.lineTo(385, 68);
      ctx.lineTo(LOGICAL_W, 120);
      ctx.lineTo(LOGICAL_W, LOGICAL_H);
      ctx.lineTo(0, LOGICAL_H);
      ctx.fill();

      const pulse = 0.65 + 0.35 * Math.sin(t * 2.5);
      ctx.strokeStyle = `rgba(249, 115, 22, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 134);
      ctx.quadraticCurveTo(140, 122, 260, 138);
      ctx.quadraticCurveTo(360, 150, LOGICAL_W, 128);
      ctx.stroke();

      ctx.strokeStyle = `rgba(253, 224, 71, ${(pulse * 0.7).toFixed(2)})`;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const alpha = 0.4 + 0.6 * Math.abs(Math.sin(t * p.speed + p.phase));
        ctx.fillStyle = p.phase > 3 ? `rgba(251, 146, 60, ${alpha.toFixed(2)})` : `rgba(239, 68, 68, ${alpha.toFixed(2)})`;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), Math.ceil(p.size), Math.ceil(p.size));
      }
    } else if (biome === "ruines") {
      const sky = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
      sky.addColorStop(0, "#120d24");
      sky.addColorStop(0.55, "#1f163b");
      sky.addColorStop(1, "#110d1f");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      drawAtmosphericHorizon(biome);

      const cols = [32, 115, 325, 402];
      for (let idx = 0; idx < cols.length; idx++) {
        const cx = cols[idx];
        const h = idx % 2 === 0 ? 110 : 82;
        const topY = 128 - h;
        ctx.fillStyle = "#2b214a";
        ctx.fillRect(cx - 10, topY, 20, h);
        ctx.fillStyle = "#3b2e63";
        ctx.fillRect(cx - 13, topY, 26, 6);
        ctx.fillRect(cx - 13, 122, 26, 6);
      }

      const mist = ctx.createLinearGradient(0, 100, 0, 155);
      mist.addColorStop(0, "rgba(168, 85, 247, 0)");
      mist.addColorStop(0.5, "rgba(168, 85, 247, 0.22)");
      mist.addColorStop(1, "rgba(168, 85, 247, 0)");
      ctx.fillStyle = mist;
      ctx.fillRect(0, 100, LOGICAL_W, 55);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const alpha = 0.35 + 0.65 * Math.abs(Math.sin(t * p.speed + p.phase));
        ctx.fillStyle = `rgba(216, 180, 254, ${alpha.toFixed(2)})`;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), 2.5, 2.5);
      }
    } else if (biome === "sanctuaire") {
      const sky = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
      sky.addColorStop(0, "#1b160c");
      sky.addColorStop(0.5, "#2e2412");
      sky.addColorStop(1, "#17130b");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      const rad = ctx.createRadialGradient(LOGICAL_W / 2, 70, 8, LOGICAL_W / 2, 70, 150);
      rad.addColorStop(0, "rgba(253, 224, 71, 0.28)");
      rad.addColorStop(1, "rgba(250, 204, 21, 0)");
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      drawAtmosphericHorizon(biome);

      ctx.strokeStyle = "rgba(250, 204, 21, 0.28)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(LOGICAL_W / 2, 132, 180, 24, 0, 0, Math.PI * 2);
      ctx.stroke();

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const tw = 0.2 + 0.8 * Math.abs(Math.sin(t * p.speed * 1.4 + p.phase));
        ctx.fillStyle = `rgba(254, 240, 138, ${tw.toFixed(2)})`;
        const sx = Math.round(p.x), sy = Math.round(p.y);
        ctx.fillRect(sx - 1, sy, 3, 1);
        ctx.fillRect(sx, sy - 1, 1, 3);
      }
    } else if (biome === "foret") {
      const sky = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
      sky.addColorStop(0, "#071a14");
      sky.addColorStop(0.5, "#0f2e24");
      sky.addColorStop(1, "#091c16");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      drawAtmosphericHorizon(biome);

      const trunks = [24, 96, 336, 408];
      for (let idx = 0; idx < trunks.length; idx++) {
        const tx = trunks[idx];
        ctx.fillStyle = idx % 2 === 0 ? "#132a21" : "#18362a";
        ctx.fillRect(tx - 12, 10, 24, 125);
        ctx.fillStyle = "#064e3b";
        ctx.beginPath();
        ctx.arc(tx, 26, 34, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const glow = 0.3 + 0.7 * Math.abs(Math.sin(t * p.speed + p.phase));
        ctx.fillStyle = `rgba(52, 211, 153, ${glow.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (biome === "glacier") {
      const sky = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
      sky.addColorStop(0, "#081826");
      sky.addColorStop(0.5, "#112d42");
      sky.addColorStop(1, "#0b1f30");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      drawAtmosphericHorizon(biome);

      ctx.fillStyle = "#1e4966";
      ctx.beginPath();
      ctx.moveTo(0, 128);
      ctx.lineTo(55, 58);
      ctx.lineTo(115, 118);
      ctx.lineTo(185, 46);
      ctx.lineTo(255, 115);
      ctx.lineTo(340, 52);
      ctx.lineTo(410, 118);
      ctx.lineTo(LOGICAL_W, 95);
      ctx.lineTo(LOGICAL_W, LOGICAL_H);
      ctx.lineTo(0, LOGICAL_H);
      ctx.fill();

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const a = 0.45 + 0.55 * Math.abs(Math.sin(t * p.speed + p.phase));
        ctx.fillStyle = `rgba(224, 242, 254, ${a.toFixed(2)})`;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), 2.5, 2.5);
      }
    } else if (biome === "abime") {
      const sky = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
      sky.addColorStop(0, "#120514");
      sky.addColorStop(0.5, "#240a26");
      sky.addColorStop(1, "#0f0412");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      drawAtmosphericHorizon(biome);

      const pulse = 0.4 + 0.35 * Math.sin(t * 2.2);
      ctx.strokeStyle = `rgba(244, 63, 94, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(LOGICAL_W / 2, 124, 175, 28, 0, 0, Math.PI * 2);
      ctx.stroke();

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const a = 0.35 + 0.65 * Math.abs(Math.sin(t * p.speed + p.phase));
        ctx.fillStyle = p.phase > 3 ? `rgba(244, 63, 94, ${a.toFixed(2)})` : `rgba(192, 132, 252, ${a.toFixed(2)})`;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), 2.5, 2.5);
      }
    } else if (biome === "dojo") {
      const sky = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
      sky.addColorStop(0, "#240d16");
      sky.addColorStop(0.5, "#331420");
      sky.addColorStop(1, "#1a0e14");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      const sway = Math.sin(t * 2) * 2.5;
      const banners = [28, LOGICAL_W - 52];
      for (let bIdx = 0; bIdx < banners.length; bIdx++) {
        const bx = banners[bIdx];
        ctx.fillStyle = "#be123c";
        ctx.beginPath();
        ctx.moveTo(bx, 12);
        ctx.lineTo(bx + 24, 12);
        ctx.lineTo(bx + 24 + sway, 86);
        ctx.lineTo(bx + 12 + sway, 98);
        ctx.lineTo(bx + sway, 86);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = "#f5b942";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = "#fde047";
        ctx.fillRect(bx + 9 + sway * 0.4, 42, 6, 6);
      }

      ctx.strokeStyle = "rgba(245, 185, 66, 0.45)";
      ctx.lineWidth = 2;
      ctx.strokeRect(14, 126, LOGICAL_W - 28, 2);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const a = 0.25 + 0.55 * Math.abs(Math.sin(t * p.speed + p.phase));
        ctx.fillStyle = `rgba(251, 191, 36, ${a.toFixed(2)})`;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
      }
    } else {
      const sky = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
      sky.addColorStop(0, "#090d1c");
      sky.addColorStop(0.5, "#141938");
      sky.addColorStop(1, "#0b0f24");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      for (let rIdx = 0; rIdx < 3; rIdx++) {
        const radius = 45 + rIdx * 42 + Math.sin(t * 1.8 + rIdx) * 6;
        ctx.strokeStyle = rIdx % 2 === 0 ? "rgba(56, 189, 248, 0.24)" : "rgba(168, 85, 247, 0.24)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(LOGICAL_W / 2, 122, radius * 1.45, radius * 0.42, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const a = 0.3 + 0.7 * Math.abs(Math.sin(t * p.speed + p.phase));
        ctx.fillStyle = p.phase > 3 ? `rgba(125, 211, 252, ${a.toFixed(2)})` : `rgba(196, 181, 253, ${a.toFixed(2)})`;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
      }
    }

    drawArenaFloorAndStages(biome, t, entryProgress);
  }

  function updateBiomeParticles(dt) {
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.x < 0) p.x += LOGICAL_W;
      if (p.x > LOGICAL_W) p.x -= LOGICAL_W;
      if (p.y < 0) p.y += LOGICAL_H;
      if (p.y > LOGICAL_H) p.y -= LOGICAL_H;
    }
  }

  function checkWaveEntryTransition() {
    if (typeof combat === "undefined" || !combat) {
      lastWaveSignature = "";
    lastPreloadedCombatSig = "";
      entryTimer = 0;
      return;
    }
    const biome = getBiomeKey();
    const wave = combat.wave || 1;
    const mode = combat.mode || "adventure";
    const firstEnemyUid = (combat.enemies && combat.enemies[0]) ? combat.enemies[0].uid : "";
    const sig = `${mode}|${biome}|${wave}|${firstEnemyUid}`;
    if (sig !== lastWaveSignature) {
      lastWaveSignature = sig;
      clearEffects();
      const speed = getSpeedMult();
      entryDuration = 0.42 / speed;
      entryTimer = entryDuration;
    }
  }

  function syncUnitSlots() {
    if (typeof combat === "undefined" || !combat) {
      unitSlots.clear();
      return;
    }

    checkWaveEntryTransition();
    activeUidsScratch.clear();

    const enemies = combat.enemies || [];
    const eCount = enemies.length;
    for (let i = 0; i < eCount; i++) {
      const e = enemies[i];
      activeUidsScratch.add(e.uid);
      const spacing = LOGICAL_W / (eCount + 1);
      const bx = Math.round(spacing * (i + 1));
      const by = ENEMY_ROW_Y;
      const existing = unitSlots.get(e.uid);
      if (existing) {
        existing.baseX = bx;
        existing.baseY = by;
        existing.isEnemy = true;
        existing.idx = i;
        existing.unit = e;
      } else {
        unitSlots.set(e.uid, {
          baseX: bx, baseY: by,
          offsetX: 0, offsetY: 0,
          recoilX: 0, recoilY: 0,
          flash: 0, attackTimer: 0, attackDuration: 0, isEnemy: true, idx: i, unit: e
        });
      }
    }

    const allies = combat.allies || [];
    const aCount = allies.length;
    for (let i = 0; i < aCount; i++) {
      const a = allies[i];
      activeUidsScratch.add(a.uid);
      const spacing = LOGICAL_W / (aCount + 1);
      const bx = Math.round(spacing * (i + 1));
      const by = ALLY_ROW_Y;
      const existing = unitSlots.get(a.uid);
      if (existing) {
        existing.baseX = bx;
        existing.baseY = by;
        existing.isEnemy = false;
        existing.idx = i;
        existing.unit = a;
      } else {
        unitSlots.set(a.uid, {
          baseX: bx, baseY: by,
          offsetX: 0, offsetY: 0,
          recoilX: 0, recoilY: 0,
          flash: 0, attackTimer: 0, attackDuration: 0, isEnemy: false, idx: i, unit: a
        });
      }
    }

    for (const uid of unitSlots.keys()) {
      if (!activeUidsScratch.has(uid)) unitSlots.delete(uid);
    }
    warmUnitSprites();
  }

  function drawRoundedRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function isUnitSelectable(slot) {
    if (!combat) return false;
    const u = slot.unit;
    const dead = u.hp <= 0;
    if (slot.isEnemy) {
      return (combat.phase === "target" || combat.phase === "scout_target") && !dead;
    } else {
      const isReviveItem = combat.phase === "item_target_ally" && combat.pendingItem === "yggdrasil_leaf";
      return (combat.phase === "target_ally" || combat.phase === "item_target_ally" || combat.phase === "impulse_target_ally")
        && (isReviveItem ? dead : !dead);
    }
  }

  function getBuffDebuffTag(u) {
    if (!u || !u.buffs) return null;
    const b = u.buffs;
    const hasBuff = (b.atk > 1.02) || (b.def > 1.02) || (b.agi > 1.02);
    const hasDebuff = (b.atk < 0.98) || (b.def < 0.98) || (b.agi < 0.98);
    if (hasBuff && hasDebuff) return { text: "⬆⬇", color: "#fbbf24" };
    if (hasBuff) return { text: "⬆BOOST", color: "#4ade80" };
    if (hasDebuff) return { text: "⬇AFFAIBLI", color: "#f87171" };
    return null;
  }

  function drawUnit(slot, t, entryProgress) {
    const u = slot.unit;
    const dead = u.hp <= 0;
    const isAct = !slot.isEnemy && combat.phase === "input" && combat.activeAllyIdx === slot.idx && !dead;
    const selectable = isUnitSelectable(slot);

    const phase = t * 4.2 + slot.idx * 1.7 + (slot.isEnemy ? 0 : 0.8);
    const idleBob = dead ? 0 : Math.sin(phase) * 2.2;
    const idleSway = dead ? 0 : Math.cos(phase * 0.5) * 0.9;
    const entrySlide = (1 - entryProgress) * (slot.isEnemy ? 16 : -16);

    const cx = slot.baseX + slot.offsetX + slot.recoilX + idleSway + entrySlide;
    const cy = slot.baseY + slot.offsetY + slot.recoilY + idleBob;

    ctx.save();
    if (dead) {
      ctx.globalAlpha *= 0.28;
    } else if (entryProgress < 1) {
      ctx.globalAlpha *= Math.max(0.15, entryProgress);
    }

    const unitSize = u.size || 1;
    const multiCaseScale = unitSize >= 3 ? 1.85 : unitSize === 2 ? 1.45 : 1.0;

    const rowCount = slot.isEnemy ? (combat.enemies?.length || 1) : (combat.allies?.length || 1);
    const cardW = unitSize >= 3
      ? (rowCount >= 2 ? 156 : 176)
      : unitSize === 2
        ? 144
        : (rowCount >= 3 ? 116 : 126);
    const cardH = slot.isEnemy ? 112 : 122;
    const cardX = Math.round(slot.baseX - cardW / 2);
    const cardY = Math.round(slot.baseY - (slot.isEnemy ? 56 : 58));

    drawRoundedRect(cardX, cardY, cardW, cardH, 8);
    if (isAct) {
      ctx.fillStyle = "rgba(34, 45, 64, 0.90)";
    } else if (selectable) {
      ctx.fillStyle = slot.isEnemy ? "rgba(69, 45, 16, 0.88)" : "rgba(6, 78, 59, 0.86)";
    } else {
      ctx.fillStyle = "rgba(15, 23, 42, 0.74)";
    }
    ctx.fill();
    // Double liseré supérieur façon cartouche DS biseauté.
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,0.30)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cardX + 8, cardY + 1);
    ctx.lineTo(cardX + cardW - 9, cardY + 1);
    ctx.lineTo(cardX + cardW - 4, cardY + 6);
    ctx.stroke();
    ctx.strokeStyle = "rgba(0,0,0,0.38)";
    ctx.beginPath();
    ctx.moveTo(cardX + 4, cardY + cardH - 5);
    ctx.lineTo(cardX + 9, cardY + cardH - 1);
    ctx.lineTo(cardX + cardW - 8, cardY + cardH - 1);
    ctx.stroke();
    ctx.restore();

    if (isAct) {
      const pulse = 0.65 + 0.35 * Math.sin(t * 7);
      ctx.strokeStyle = `rgba(245, 185, 66, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 2.5;
      ctx.shadowColor = "#f5b942";
      ctx.shadowBlur = 10;
    } else if (selectable) {
      const pulse = 0.65 + 0.35 * Math.sin(t * 8);
      ctx.strokeStyle = slot.isEnemy ? `rgba(250, 204, 21, ${pulse.toFixed(2)})` : `rgba(52, 211, 153, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 2;
    } else if (!slot.isEnemy && u.seal === "gold") {
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 1.8;
    } else if (!slot.isEnemy && u.seal === "silver") {
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1.8;
    } else {
      ctx.strokeStyle = "rgba(71, 85, 105, 0.65)";
      ctx.lineWidth = 1.2;
    }
    ctx.stroke();
    ctx.shadowBlur = 0;

    if (!dead && (isAct || selectable)) {
      const ringPulse = 0.55 + 0.45 * Math.sin(t * 8);
      ctx.save();
      ctx.strokeStyle = isAct
        ? `rgba(245, 185, 66, ${ringPulse.toFixed(2)})`
        : slot.isEnemy
          ? `rgba(250, 204, 21, ${ringPulse.toFixed(2)})`
          : `rgba(52, 211, 153, ${ringPulse.toFixed(2)})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(slot.baseX, slot.isEnemy ? ENEMY_FLOOR_Y : ALLY_FLOOR_Y, Math.round(21 * multiCaseScale), 6, 0, 0, Math.PI * 2);
      ctx.stroke();

      const ptrY = cardY - 6 + Math.sin(t * 9) * 2;
      ctx.fillStyle = isAct ? "#fbbf24" : (slot.isEnemy ? "#facc15" : "#34d399");
      ctx.beginPath();
      ctx.moveTo(slot.baseX - 4, ptrY - 4);
      ctx.lineTo(slot.baseX + 4, ptrY - 4);
      ctx.lineTo(slot.baseX, ptrY + 1);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    if (!dead && u.tension > 0) {
      const tensionTier = u.tension >= 100 ? 4 : u.tension >= 50 ? 3 : u.tension >= 20 ? 2 : u.tension >= 5 ? 1 : 0;
      const auraIntensity = [0.42, 0.58, 0.74, 0.9, 1][tensionTier];
      const flameR = 18 + tensionTier * 3 + Math.sin(t * 14 + slot.idx) * (2 + tensionTier * 0.6);
      const grad = ctx.createRadialGradient(cx, cy - 4, 4, cx, cy - 4, flameR);
      grad.addColorStop(0, `rgba(253, 224, 71, ${(0.42 * auraIntensity).toFixed(2)})`);
      grad.addColorStop(0.52, `rgba(249, 115, 22, ${(0.48 * auraIntensity).toFixed(2)})`);
      grad.addColorStop(1, "rgba(239, 68, 68, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy - 4, flameR, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      const baseAuraAlpha = ctx.globalAlpha;
      ctx.globalAlpha = baseAuraAlpha * auraIntensity * (0.35 + 0.2 * Math.sin(t * 8 + slot.idx));
      ctx.strokeStyle = tensionTier >= 3 ? "#fde047" : "#fb923c";
      ctx.lineWidth = tensionTier >= 3 ? 1.8 : 1.1;
      ctx.beginPath();
      ctx.ellipse(cx, slot.baseY + 8, 19 + tensionTier * 2, 4 + tensionTier * 0.35, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Flammes ascendantes courtes, déphasées par slot.
      for (let flame = 0; flame < tensionTier + 1; flame++) {
        const fx = cx + Math.sin(t * 5 + flame * 2.1 + slot.idx) * (8 + flame * 2);
        const fy = cy - 9 - ((t * (18 + flame * 3) + flame * 9) % 17);
        ctx.globalAlpha = baseAuraAlpha * auraIntensity * (0.25 + 0.18 * Math.sin(t * 10 + flame));
        ctx.fillStyle = tensionTier >= 3 ? "#fde68a" : "#fb923c";
        ctx.beginPath();
        ctx.ellipse(fx, fy, 1.5, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
    const evoStage = u.evoStage || 0;
    const sizeScale = (typeof EVO_CONFIG !== "undefined" && EVO_CONFIG[evoStage]) ? EVO_CONFIG[evoStage].sizeScale : 1;
    // Gabarit combat compensé pour sprites normalisés 104×120 (s0<s1<s2 strict, 0 rognage haut, 0 chevauchement)
    const baseSpriteDim = slot.isEnemy ? 56 : 52;
    const spriteMultiScale = unitSize >= 3 ? 1.36 : unitSize === 2 ? 1.20 : 1.0;
    const maxSpriteDim = unitSize >= 3
      ? (slot.isEnemy ? 78 : 76)
      : unitSize === 2
        ? (slot.isEnemy ? 74 : 72)
        : (slot.isEnemy ? 68 : 64);
    const drawDim = Math.min(maxSpriteDim, Math.round(baseSpriteDim * sizeScale * spriteMultiScale));
    const normEvoScale = evoStage === 2 ? 1.08 : (evoStage === 1 ? 1.04 : 1.00);
    const normBaseDim = slot.isEnemy ? 84 : 80;
    const normMultiScale = unitSize >= 3 ? 1.18 : unitSize === 2 ? 1.12 : 1.0;
    const normMaxDim = unitSize >= 3
      ? (slot.isEnemy ? 100 : 98)
      : unitSize === 2
        ? (slot.isEnemy ? 96 : 94)
        : (slot.isEnemy ? 92 : 88);
    const spriteDrawDim = Math.min(normMaxDim, Math.round(normBaseDim * normEvoScale * normMultiScale));

    const shadowY = slot.baseY + (slot.isEnemy ? 14 : 12);
    const shadowRx = Math.min(Math.round(cardW * 0.36), Math.round(Math.max(16, spriteDrawDim * 0.30)));
    ctx.beginPath();
    ctx.ellipse(cx, shadowY, shadowRx, 4.8, 0, 0, Math.PI * 2);
    ctx.fill();
    const breath = dead ? 1 : 1 + Math.sin(phase) * 0.035;
    const sw = Math.round(drawDim * breath);
    const sh = Math.round(drawDim * (2 - breath));
    const destX = Math.round(cx - sw / 2);
    const feetTargetY = cy + (slot.isEnemy ? (unitSize >= 2 ? 15 : 14) : 12);
    const destY = Math.round(feetTargetY - sh * 0.975);
    const isFlashWhite = slot.flash > 0;
    const unitAnim = (!dead && slot.attackTimer > 0) ? "attack" : "idle";
    const spriteDestX = Math.round(cx - spriteDrawDim / 2);
    const spriteDestY = Math.round(feetTargetY - spriteDrawDim * 0.975);
    const spriteTime = unitAnim === "attack"
      ? Math.max(0, (slot.attackDuration || 0) - (slot.attackTimer || 0))
      : t;

    let drewCustomSprite = false;
    if (typeof window !== "undefined" && window.MonsterSprites && typeof window.MonsterSprites.drawToCanvas === "function") {
      drewCustomSprite = window.MonsterSprites.drawToCanvas(ctx, u.speciesId, spriteDestX, spriteDestY, spriteDrawDim, spriteDrawDim, {
        evoStage,
        isShiny: Boolean(u.shiny),
        anim: unitAnim,
        flashWhite: isFlashWhite,
        flipX: Boolean(u.flipX),
        time: spriteTime,
        loop: unitAnim !== "attack",
        autoPreload: !inAnimationFrame
      }) === true;
    }

    let drewSprite = drewCustomSprite;
    if (!drewCustomSprite) {
      const spriteImg = getSpriteCanvas(u.speciesId, u.shiny, evoStage, isFlashWhite);
      if (spriteImg) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(spriteImg, destX, destY, sw, sh);
        drewSprite = true;
      }
    }

    if (drewSprite && u.shiny && !dead && !isFlashWhite) {
      const spAlpha = 0.45 + 0.55 * Math.abs(Math.sin(t * 5 + slot.idx));
      ctx.fillStyle = `rgba(254, 240, 138, ${spAlpha.toFixed(2)})`;
      const effDim = drewCustomSprite ? spriteDrawDim : drawDim;
      const sx = Math.round(cx + effDim * 0.28);
      const sy = Math.round(drewCustomSprite ? (spriteDestY + spriteDrawDim * 0.30) : (destY + sh * 0.18));
      ctx.fillRect(sx - 2, sy, 5, 1.5);
      ctx.fillRect(sx, sy - 2, 1.5, 5);
    }

    ctx.font = "bold 9px monospace";
    ctx.textBaseline = "top";
    ctx.textAlign = "left";
    ctx.fillStyle = slot.isEnemy ? "#fcd34d" : "#94a3b8";
    const stageTag = evoStage > 0 ? `★${evoStage}` : "";
    ctx.fillText(`Nv.${u.level}${stageTag}`, cardX + 5, cardY + 4);

    const isOwnedEnemy = slot.isEnemy && !dead && (
      typeof state !== "undefined" && state && (
        (Array.isArray(state.party) && state.party.some(m => m && m.speciesId === u.speciesId)) ||
        (Array.isArray(state.reserve) && state.reserve.some(m => m && m.speciesId === u.speciesId))
      )
    );
    if (isOwnedEnemy) {
      const obX = Math.round(cardX + cardW * 0.56);
      const obY = cardY + 8;
      ctx.save();
      ctx.fillStyle = "rgba(16, 185, 129, 0.94)";
      ctx.strokeStyle = "#ecfdf5";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(obX, obY, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#052e16";
      ctx.lineWidth = 1.5;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(obX - 2.3, obY + 0.1);
      ctx.lineTo(obX - 0.5, obY + 1.8);
      ctx.lineTo(obX + 2.5, obY - 1.8);
      ctx.stroke();
      ctx.restore();
    }

    const hasSeal = !slot.isEnemy && (u.seal === "gold" || u.seal === "silver");
    if (hasSeal) {
      ctx.textAlign = "center";
      ctx.font = "bold 7px monospace";
      ctx.fillStyle = u.seal === "gold" ? "#fde68a" : "#e2e8f0";
      ctx.fillText(u.seal === "gold" ? "OR" : "ARGENT", cardX + cardW * 0.52, cardY + 4);
      ctx.font = "bold 9px monospace";
    }

    ctx.font = "bold 9px monospace";
    ctx.textAlign = "right";
    if (slot.isEnemy) {
      const weakIcon = (typeof ELEMENTS !== "undefined" && ELEMENTS[u.weak]) ? ELEMENTS[u.weak].icon : "";
      if (u.defending && !dead) {
        ctx.fillStyle = "#38bdf8";
        ctx.fillText("🛡️", cardX + cardW - 5, cardY + 4);
        if (weakIcon) {
          ctx.font = "bold 8px monospace";
          ctx.fillStyle = "#e2e8f0";
          ctx.fillText(`${weakIcon}↓`, cardX + cardW - 5, cardY + 15);
        }
      } else {
        ctx.fillStyle = "#e2e8f0";
        ctx.fillText(`${weakIcon}↓`, cardX + cardW - 5, cardY + 4);
      }
    } else {
      if (u.defending && !dead) {
        ctx.fillStyle = "#38bdf8";
        ctx.fillText("🛡️", cardX + cardW - 5, cardY + 4);
        if (u.tension > 0) {
          const pillW = u.tension >= 100 ? 34 : 28;
          ctx.fillStyle = u.tension >= 50 ? "rgba(245, 158, 11, 0.34)" : "rgba(251, 146, 60, 0.24)";
          drawRoundedRect(cardX + cardW - pillW - 4, cardY + 14, pillW, 11, 4);
          ctx.fill();
          ctx.font = "bold 8px monospace";
          ctx.fillStyle = u.tension >= 50 ? "#fef08a" : "#fdba74";
          ctx.fillText(`🔥${u.tension}`, cardX + cardW - 6, cardY + 15);
        }
      } else if (u.tension > 0) {
        const pillW = u.tension >= 100 ? 36 : 30;
        ctx.fillStyle = u.tension >= 50 ? "rgba(245, 158, 11, 0.36)" : "rgba(251, 146, 60, 0.24)";
        drawRoundedRect(cardX + cardW - pillW - 4, cardY + 3, pillW, 11, 4);
        ctx.fill();
        ctx.fillStyle = u.tension >= 50 ? "#fef08a" : "#fdba74";
        ctx.fillText(`🔥${u.tension}`, cardX + cardW - 6, cardY + 4);
      }
    }

    const injCount = u.ref ? (u.ref.injuredBattles || 0) : (u.injuredBattles || 0);
    if (!slot.isEnemy && injCount > 0) {
      ctx.fillStyle = "#fda4af";
      ctx.font = "bold 8px monospace";
      if (hasSeal) {
        ctx.textAlign = "left";
        ctx.fillText(`🩹${injCount}`, cardX + 5, cardY + 15);
      } else {
        ctx.textAlign = "center";
        ctx.fillText(`🩹${injCount}`, slot.baseX, cardY + 4);
      }
    }

    ctx.font = "bold 9.5px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = u.shiny ? "#fef08a" : "#f8fafc";
    const maxChars = unitSize >= 3 ? 21 : unitSize === 2 ? 18 : 15;
    const namePrefix = u.shiny ? "✦" : "";
    const rawName = namePrefix + u.name;
    const dispName = rawName.length > maxChars ? rawName.slice(0, maxChars - 1) + "…" : rawName;
    ctx.fillText(dispName, slot.baseX, slot.baseY + (slot.isEnemy ? 20 : 16));

    const barW = cardW - 12;
    const barX = cardX + 6;
    const hpY = slot.baseY + (slot.isEnemy ? 32 : 27);
    const curHp = Math.max(0, Math.round(Number(u.hp) || 0));
    const maxHp = Math.max(1, Math.round(Number(u.maxHp) || 1));
    const hpPct = Math.max(0, Math.min(1, curHp / maxHp));

    ctx.fillStyle = "#090f1d";
    ctx.fillRect(barX, hpY, barW, 6);
    ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
    ctx.lineWidth = 0.7;
    ctx.strokeRect(barX, hpY, barW, 6);
    ctx.fillStyle = hpPct < 0.20 ? "#ef4444" : hpPct <= 0.50 ? "#facc15" : "#22c55e";
    ctx.fillRect(barX, hpY, Math.round(barW * hpPct), 6);
    ctx.fillStyle = "rgba(255,255,255,0.34)";
    ctx.fillRect(barX, hpY, Math.round(barW * hpPct), 2);

    if (!slot.isEnemy) {
      ctx.font = "bold 8px monospace";
      ctx.textBaseline = "top";
      ctx.textAlign = "right";
      ctx.fillStyle = "#86efac";
      ctx.fillText(`${curHp}/${maxHp}`, cardX + cardW - 6, hpY + 6);

      const bdTag = getBuffDebuffTag(u);
      ctx.textAlign = "left";
      if (bdTag && !dead) {
        ctx.fillStyle = bdTag.color;
        ctx.fillText(bdTag.text, barX, hpY + 6);
      } else {
        ctx.fillStyle = "#4ade80";
        ctx.fillText("PV", barX, hpY + 6);
      }

      const mpY = hpY + 16;
      let mpState;
      if (typeof getAllyMpDisplayState === "function") {
        mpState = getAllyMpDisplayState(slot.idx);
      } else {
        const safeMaxMp = Math.max(0, Math.round(Number(u.maxMp) || 0));
        const rawMp = Number.isFinite(Number(u.mp)) ? Math.round(Number(u.mp)) : 0;
        const safeCurMp = Math.max(0, safeMaxMp > 0 ? Math.min(safeMaxMp, rawMp) : rawMp);
        const rMp = (typeof getReservedMpForAlly === "function") ? Math.min(safeCurMp, Math.max(0, getReservedMpForAlly(slot.idx))) : 0;
        mpState = { curMp: safeCurMp, maxMp: safeMaxMp, reservedMp: rMp, availMp: Math.max(0, safeCurMp - rMp) };
      }
      const mpDenom = mpState.maxMp > 0 ? mpState.maxMp : 1;
      const curMpPct = mpState.maxMp > 0 ? Math.max(0, Math.min(1, mpState.curMp / mpDenom)) : 0;
      const availMpPct = mpState.maxMp > 0 ? Math.max(0, Math.min(1, mpState.availMp / mpDenom)) : 0;

      ctx.fillStyle = "#1e293b";
      ctx.fillRect(barX, mpY, barW, 5);
      if (mpState.reservedMp > 0 && mpState.curMp > mpState.availMp) {
        ctx.fillStyle = "rgba(250, 204, 21, 0.72)";
        ctx.fillRect(barX, mpY, Math.round(barW * curMpPct), 5);
      }
      const fillMpW = Math.round(barW * availMpPct);
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(barX, mpY, fillMpW, 5);
      if (fillMpW > 0) {
        ctx.fillStyle = "rgba(255,255,255,0.28)";
        ctx.fillRect(barX, mpY, fillMpW, 1);
      }

      ctx.font = "bold 8.5px monospace";
      ctx.textBaseline = "top";
      ctx.textAlign = "left";
      if (mpState.reservedMp > 0) {
        ctx.fillStyle = "#fde047";
        ctx.fillText(`PM→${mpState.availMp}`, barX, mpY + 6);
      } else {
        ctx.fillStyle = "#93c5fd";
        ctx.fillText("PM", barX, mpY + 6);
      }

      ctx.textAlign = "right";
      ctx.fillStyle = mpState.reservedMp > 0
        ? "#fde047"
        : (mpState.curMp === 0 && mpState.maxMp > 0 ? "#f87171" : "#7dd3fc");
      ctx.fillText(`${mpState.curMp}/${mpState.maxMp}`, cardX + cardW - 6, mpY + 6);
    } else if (!dead) {
      const bdTag = getBuffDebuffTag(u);
      if (bdTag) {
        ctx.font = "bold 8px monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = bdTag.color;
        ctx.fillText(bdTag.text, slot.baseX, hpY + 7);
      }
    }

    if (slot.isEnemy && !dead && combat && combat.phase === "target" && combat.pendingSkill && combat.pendingSkill.elem) {
      const skElem = combat.pendingSkill.elem;
      const isWeak = u.weak === skElem;
      const isResist = u.resist === skElem;
      if (isWeak || isResist) {
        const badgeText = isWeak ? "⚡ FAIBLE !" : "🛡️ RÉSISTE";
        const badgeW = isWeak ? 66 : 68;
        const badgeH = 14;
        const badgeX = Math.round(slot.baseX - badgeW / 2);
        const badgeY = Math.max(2, cardY - 8);

        drawRoundedRect(badgeX, badgeY, badgeW, badgeH, 4);
        ctx.fillStyle = isWeak ? "rgba(180, 83, 9, 0.96)" : "rgba(30, 41, 59, 0.95)";
        ctx.fill();
        ctx.strokeStyle = isWeak ? "#fde047" : "#94a3b8";
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.font = "bold 8.5px monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = isWeak ? "#fef08a" : "#cbd5e1";
        ctx.fillText(badgeText, slot.baseX, badgeY + badgeH / 2 + 0.5);
      }
    }

    ctx.restore();
  }

  function animMeleeDash(attackerUid, targetUid) {
    const atkSlot = unitSlots.get(attackerUid);
    const tgtSlot = unitSlots.get(targetUid);
    if (!atkSlot || !tgtSlot) return Promise.resolve();

    const speed = getSpeedMult();
    const duration = 0.24 / speed;
    atkSlot.attackTimer = Math.max(atkSlot.attackTimer || 0, duration);
    atkSlot.attackDuration = Math.max(atkSlot.attackDuration || 0, duration);
    const dx = (tgtSlot.baseX - atkSlot.baseX) * 0.78;
    const dy = (tgtSlot.baseY - atkSlot.baseY) * 0.78;

    const sx = atkSlot.baseX;
    const sy = atkSlot.baseY - 6;
    const ex = atkSlot.baseX + dx;
    const ey = atkSlot.baseY + dy - 6;
    const perpX = -(ey - sy) * 0.28;
    const perpY = (ex - sx) * 0.28;

    spawnSlash(ex - perpX, ey - perpY, ex + perpX, ey + perpY, 0.22 / speed, "#f8fafc");
    for (let i = 0; i < 6; i++) {
      const tFrac = i / 6;
      const px = sx + (ex - sx) * tFrac;
      const py = sy + (ey - sy) * tFrac;
      spawnParticle(
        px,
        py,
        (Math.random() - 0.5) * 40,
        (Math.random() - 0.5) * 40,
        0.22 / speed,
        2.5,
        i % 2 === 0 ? "#ffffff" : "#94a3b8"
      );
    }

    return new Promise(resolve => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        if (atkSlot) {
          atkSlot.offsetX = 0;
          atkSlot.offsetY = 0;
        }
        resolve();
      };
      const safetyTimer = setTimeout(finish, Math.max(120, Math.round(duration * 1000 + 180)));
      activeTweens.push({
        slot: atkSlot,
        dx,
        dy,
        elapsed: 0,
        duration,
        resolve: () => {
          clearTimeout(safetyTimer);
          finish();
        }
      });
    });
  }

  function animProjectile(fromUid, toUid, element = "fire", isAllTargets = false) {
    const fromSlot = unitSlots.get(fromUid);
    if (!fromSlot) return Promise.resolve();

    let targets = [];
    if (isAllTargets && typeof combat !== "undefined" && combat) {
      const refSlot = toUid ? unitSlots.get(toUid) : null;
      const targetSameSide = (element === "heal") || (refSlot && refSlot.isEnemy === fromSlot.isEnemy);
      const pool = targetSameSide
        ? (fromSlot.isEnemy ? combat.enemies : combat.allies)
        : (fromSlot.isEnemy ? combat.allies : combat.enemies);
      for (let i = 0; i < (pool ? pool.length : 0); i++) {
        if (pool[i] && pool[i].hp > 0) {
          const s = unitSlots.get(pool[i].uid);
          if (s) targets.push(s);
        }
      }
    } else {
      const tgtSlot = unitSlots.get(toUid);
      if (tgtSlot) targets = [tgtSlot];
    }
    if (targets.length === 0) return Promise.resolve();

    const speed = getSpeedMult();
    const duration = 0.29 / speed;
    fromSlot.attackTimer = Math.max(fromSlot.attackTimer || 0, duration);
    fromSlot.attackDuration = Math.max(fromSlot.attackDuration || 0, duration);
    const elem = element || "fire";
    const pal = PROJECTILE_PALETTES[elem] || PROJECTILE_PALETTES.fire;

    const promises = [];
    for (let i = 0; i < targets.length; i++) {
      const tSlot = targets[i];
      promises.push(new Promise(resolve => {
        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          resolve();
        };
        const safetyTimer = setTimeout(finish, Math.max(140, Math.round(duration * 1000 + 200)));
        pushCapped(activeProjectiles, {
          elem,
          pal,
          startX: fromSlot.baseX,
          startY: fromSlot.baseY - 6,
          endX: tSlot.baseX,
          endY: tSlot.baseY - 6,
          x: fromSlot.baseX,
          y: fromSlot.baseY - 6,
          elapsed: 0,
          duration,
          trailX: new Float32Array(TRAIL_CAP),
          trailY: new Float32Array(TRAIL_CAP),
          trailLen: 0,
          trailHead: 0,
          resolve: () => {
            clearTimeout(safetyTimer);
            finish();
          }
        }, MAX_PROJECTILES);
      }));
    }

    return Promise.all(promises);
  }

  function animHitEffect(targetUid, text = "", color = "#ffffff", isCritOrWeak = false) {
    const slot = unitSlots.get(targetUid);
    if (!slot) return;

    const speed = getSpeedMult();
    slot.flash = (isCritOrWeak ? 0.22 : 0.16) / speed;
    const recoilMag = isCritOrWeak ? 8.5 : 5.5;
    slot.recoilX = slot.isEnemy ? recoilMag : -recoilMag;
    slot.recoilY = slot.isEnemy ? -recoilMag * 0.55 : recoilMag * 0.55;

    if (isCritOrWeak) {
      screenShake.duration = 0.26 / speed;
      screenShake.time = screenShake.duration;
      screenShake.intensity = 7.8;
      spawnShockwave(slot.baseX, slot.baseY - 6, 35, 0.26 / speed, color || "#fde047");
      spawnShockwave(slot.baseX, slot.baseY - 6, 21, 0.18 / speed, "#ffffff");
      spawnSlash(slot.baseX - 18, slot.baseY - 22, slot.baseX + 18, slot.baseY + 8, 0.20 / speed, color || "#fde047");
      spawnSlash(slot.baseX + 16, slot.baseY - 20, slot.baseX - 16, slot.baseY + 6, 0.16 / speed, "#ffffff");
    } else {
      spawnShockwave(slot.baseX, slot.baseY - 6, 20, 0.18 / speed, color || "#e2e8f0");
      spawnSlash(slot.baseX - 11, slot.baseY - 14, slot.baseX + 11, slot.baseY + 4, 0.14 / speed, color || "#ffffff");
    }

    const burstCount = isCritOrWeak ? 22 : 12;
    const life = (isCritOrWeak ? 0.42 : 0.32) / speed;
    const size = isCritOrWeak ? 3.8 : 2.6;
    for (let i = 0; i < burstCount; i++) {
      const angle = (Math.PI * 2 * i) / burstCount + (Math.random() - 0.5) * 0.35;
      const spd = (55 + Math.random() * 95) * (isCritOrWeak ? 1.35 : 1.0);
      spawnParticle(
        slot.baseX,
        slot.baseY - 6,
        Math.cos(angle) * spd,
        Math.sin(angle) * spd,
        life,
        size,
        color
      );
    }

    if (text) {
      const tLife = (isCritOrWeak ? 0.96 : 0.84) / speed;
      pushCapped(floatingTexts, {
        x: slot.baseX,
        y: slot.baseY - 22,
        vy: isCritOrWeak ? -42 : -34,
        text,
        color,
        life: tLife,
        maxLife: tLife,
        baseScale: isCritOrWeak ? 1.32 : 1.04,
        isEmphasis: !!isCritOrWeak
      }, MAX_FLOATING_TEXTS);
    }
  }

  function updateAndDrawEffects(dt) {
    for (let i = activeTweens.length - 1; i >= 0; i--) {
      const tw = activeTweens[i];
      tw.elapsed += dt;
      const p = Math.min(1, tw.elapsed / tw.duration);
      const curve = Math.sin(p * Math.PI);
      tw.slot.offsetX = tw.dx * curve;
      tw.slot.offsetY = tw.dy * curve;
      if (p >= 1) {
        tw.slot.offsetX = 0;
        tw.slot.offsetY = 0;
        activeTweens.splice(i, 1);
        if (tw.resolve) tw.resolve();
      }
    }

    for (let i = activeShockwaves.length - 1; i >= 0; i--) {
      const sw = activeShockwaves[i];
      sw.life -= dt;
      if (sw.life <= 0) {
        activeShockwaves.splice(i, 1);
        continue;
      }
      const prog = 1 - Math.max(0, sw.life / sw.maxLife);
      const radius = 4 + (sw.maxRadius - 4) * (1 - Math.pow(1 - prog, 2));
      ctx.save();
      ctx.globalAlpha = Math.max(0, (1 - prog) * 0.78);
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = sw.maxRadius > 22 ? 2.4 : 1.6;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (let i = activeSlashes.length - 1; i >= 0; i--) {
      const sl = activeSlashes[i];
      sl.life -= dt;
      if (sl.life <= 0) {
        activeSlashes.splice(i, 1);
        continue;
      }
      const alpha = Math.max(0, sl.life / sl.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = sl.color;
      ctx.lineWidth = 3.2 * alpha + 0.8;
      ctx.beginPath();
      ctx.moveTo(sl.x1, sl.y1);
      ctx.lineTo(sl.x2, sl.y2);
      ctx.stroke();
      ctx.restore();
    }

    for (let i = activeProjectiles.length - 1; i >= 0; i--) {
      const pr = activeProjectiles[i];
      pr.elapsed += dt;
      const p = Math.min(1, pr.elapsed / pr.duration);

      if (pr.elem === "thunder") {
        pr.x = pr.endX;
        pr.y = pr.endY;
        drawThunderBolt(pr.endX, pr.endY, p);
      } else if (pr.elem === "heal") {
        pr.x = pr.endX;
        pr.y = pr.endY;
        drawHealShower(pr.endX, pr.endY, p);
      } else {
        pr.x = pr.startX + (pr.endX - pr.startX) * p;
        pr.y = pr.startY + (pr.endY - pr.startY) * p - Math.sin(p * Math.PI) * 20;
        pr.trailX[pr.trailHead] = pr.x;
        pr.trailY[pr.trailHead] = pr.y;
        pr.trailHead = (pr.trailHead + 1) % TRAIL_CAP;
        if (pr.trailLen < TRAIL_CAP) pr.trailLen++;
        drawElementProjectile(pr);
      }

      if (p >= 1) {
        if (pr.elem !== "heal") {
          spawnShockwave(pr.endX, pr.endY, 14, 0.16, pr.pal ? pr.pal.ring : "#ffffff");
        }
        activeProjectiles.splice(i, 1);
        if (pr.resolve) pr.resolve();
      }
    }

    if (activeParticles.length > 0) {
      ctx.save();
      for (let i = activeParticles.length - 1; i >= 0; i--) {
        const pt = activeParticles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vx *= 0.94;
        pt.vy *= 0.94;
        pt.life -= dt;
        if (pt.life <= 0) {
          activeParticles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.fillRect(Math.round(pt.x - pt.size * 0.5), Math.round(pt.y - pt.size * 0.5), pt.size, pt.size);
      }
      ctx.restore();
    }

    if (floatingTexts.length > 0) {
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let i = floatingTexts.length - 1; i >= 0; i--) {
        const ft = floatingTexts[i];
        const ageRatio = 1 - Math.max(0, ft.life / ft.maxLife);
        const speedFactor = 0.55 + 0.45 * (1 - ageRatio);
        ft.y += ft.vy * speedFactor * dt;
        ft.life -= dt;
        if (ft.life <= 0) {
          floatingTexts.splice(i, 1);
          continue;
        }
        const pop = ageRatio < 0.18 ? 1 + (0.18 - ageRatio) * 1.4 : 1;
        const alpha = ageRatio > 0.72 ? Math.max(0, (1 - ageRatio) / 0.28) : Math.min(1, ageRatio * 6 + 0.35);
        const pxSize = Math.round(13 * ft.baseScale * pop);
        ctx.globalAlpha = alpha;
        ctx.font = `900 ${pxSize}px monospace`;
        ctx.lineWidth = ft.isEmphasis ? 3.6 : 3;
        ctx.strokeStyle = "#000000";
        const rx = Math.round(ft.x);
        const ry = Math.round(ft.y);
        ctx.strokeText(ft.text, rx, ry);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, rx, ry);
      }
      ctx.restore();
    }
  }

  function drawElementProjectile(pr) {
    ctx.save();
    const pal = pr.pal || PROJECTILE_PALETTES[pr.elem] || PROJECTILE_PALETTES.fire;

    const count = pr.trailLen;
    const oldest = (pr.trailHead - count + TRAIL_CAP) % TRAIL_CAP;
    for (let idx = 0; idx < count; idx++) {
      const slotIdx = (oldest + idx) % TRAIL_CAP;
      const ratio = (idx + 1) / count;
      const r = 2.4 + ratio * 4.4;
      ctx.globalAlpha = ratio * 0.65;
      ctx.fillStyle = pal.trail;
      ctx.beginPath();
      ctx.arc(pr.trailX[slotIdx], pr.trailY[slotIdx], r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (pr.elem === "ice") {
      ctx.fillStyle = pal.outer;
      ctx.beginPath();
      ctx.moveTo(pr.x, pr.y - 10);
      ctx.lineTo(pr.x + 8, pr.y);
      ctx.lineTo(pr.x, pr.y + 10);
      ctx.lineTo(pr.x - 8, pr.y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = pal.core;
      ctx.fillRect(Math.round(pr.x - 2.5), Math.round(pr.y - 2.5), 5, 5);
    } else if (pr.elem === "light") {
      ctx.strokeStyle = pal.outer;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(pr.startX, pr.startY);
      ctx.lineTo(pr.x, pr.y);
      ctx.stroke();
      ctx.fillStyle = pal.core;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, 7.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (pr.elem === "dark") {
      ctx.fillStyle = "#090414";
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = pal.outer;
      ctx.lineWidth = 2.8;
      ctx.stroke();
      ctx.fillStyle = pal.core;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (pr.elem === "phys") {
      ctx.fillStyle = pal.outer;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pal.core;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, 3.8, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = pal.outer;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pal.core;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, 4.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawThunderBolt(tx, ty, progress) {
    ctx.save();
    const alpha = Math.sin(progress * Math.PI);
    ctx.globalAlpha = Math.max(0.25, alpha);
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 4;

    ctx.beginPath();
    ctx.moveTo(tx - 7, 0);
    ctx.lineTo(tx + 9, ty * 0.34);
    ctx.lineTo(tx - 8, ty * 0.66);
    ctx.lineTo(tx + 3, ty);
    ctx.stroke();

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
  }

  function drawHealShower(tx, ty, progress) {
    ctx.save();
    for (let s = 0; s < 7; s++) {
      const ox = Math.cos(s * 1.15 + progress * 4.5) * 18;
      const oy = -30 + progress * 36 + (s % 3) * 6;
      ctx.fillStyle = s % 2 === 0 ? "#4ade80" : "#bbf7d0";
      const sx = Math.round(tx + ox);
      const sy = Math.round(ty + oy);
      ctx.fillRect(sx - 2.5, sy, 6, 1.8);
      ctx.fillRect(sx, sy - 2.5, 1.8, 6);
    }
    ctx.restore();
  }

  function detachCanvasElement() {
    if (canvas) {
      canvas.removeEventListener("click", handleCanvasClick);
      delete canvas._arenaClickBound;
    }
    canvas = null;
    ctx = null;
  }

  function attachCanvas(el, resetEffects = false) {
    if (!el) return false;
    const changed = canvas !== el;
    if (changed) {
      if (canvas) {
        canvas.removeEventListener("click", handleCanvasClick);
        delete canvas._arenaClickBound;
      }
      canvas = el;
      if (resetEffects) {
        clearEffects();
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      canvas.width = LOGICAL_W * dpr;
      canvas.height = LOGICAL_H * dpr;
      ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.imageSmoothingEnabled = false;
      }
    } else if (!ctx) {
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.imageSmoothingEnabled = false;
      }
    }
    if (!canvas._arenaClickBound) {
      canvas.addEventListener("click", handleCanvasClick);
      canvas._arenaClickBound = true;
    }
    return changed;
  }

  function frame(now) {
    if (!canvas || !document.body.contains(canvas)) {
      const freshEl = document.getElementById("battle-canvas");
      if (freshEl) {
        attachCanvas(freshEl, true);
      } else {
        detachCanvasElement();
        clearEffects();
        rafId = null;
        return;
      }
    } else if (!canvas._arenaClickBound || !ctx) {
      attachCanvas(canvas, false);
    }
    if (!ctx) {
      rafId = requestAnimationFrame(frame);
      return;
    }
    const rawDt = (now - lastTime) / 1000;
    const dt = Number.isFinite(rawDt) ? Math.max(0, Math.min(0.05, rawDt)) : 0.016;
    lastTime = now;
    const t = now / 1000;

    if (entryTimer > 0) {
      entryTimer = Math.max(0, entryTimer - dt);
    }
    const entryProgress = entryDuration > 0 ? 1 - (entryTimer / entryDuration) : 1;

    updateBiomeParticles(dt);
    syncUnitSlots();

    const decay = Math.pow(0.001, dt);
    for (const slot of unitSlots.values()) {
      if (slot.flash > 0) slot.flash = Math.max(0, slot.flash - dt);
      if (slot.attackTimer > 0) {
        slot.attackTimer = Math.max(0, slot.attackTimer - dt);
        if (slot.attackTimer === 0) slot.attackDuration = 0;
      }
      if (Math.abs(slot.recoilX) > 0.05) slot.recoilX *= decay;
      else slot.recoilX = 0;
      if (Math.abs(slot.recoilY) > 0.05) slot.recoilY *= decay;
      else slot.recoilY = 0;
    }

    ctx.save();
    inAnimationFrame = true;
    try {
      if (screenShake.time > 0) {
        screenShake.time = Math.max(0, screenShake.time - dt);
        const mag = screenShake.intensity * (screenShake.time / Math.max(0.01, screenShake.duration));
        const sx = (Math.random() - 0.5) * 2 * mag;
        const sy = (Math.random() - 0.5) * 2 * mag;
        ctx.translate(sx, sy);
      }

      drawBiomeBackground(t, entryProgress);

      for (const slot of unitSlots.values()) {
        if (slot.isEnemy) drawUnit(slot, t, entryProgress);
      }
      for (const slot of unitSlots.values()) {
        if (!slot.isEnemy) drawUnit(slot, t, entryProgress);
      }

      try {
        updateAndDrawEffects(dt);
      } catch (e) {
        console.error("ArenaCanvas effect error:", e);
      }
    } catch (e) {
      console.error("ArenaCanvas frame error:", e);
    } finally {
      try {
        ctx.restore();
      } catch (e) {}
      inAnimationFrame = false;
    }

    if (canvas && document.body.contains(canvas)) {
      rafId = requestAnimationFrame(frame);
    } else {
      rafId = null;
    }
  }

  function handleCanvasClick(evt) {
    if (!canvas || typeof combat === "undefined" || !combat) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const touch = (evt.touches && evt.touches[0]) || (evt.changedTouches && evt.changedTouches[0]);
    const clientX = touch ? touch.clientX : evt.clientX;
    const clientY = touch ? touch.clientY : evt.clientY;
    const targetAspect = LOGICAL_W / LOGICAL_H;
    const boxAspect = rect.width / rect.height;
    let renderW = rect.width;
    let renderH = rect.height;
    let offsetX = 0;
    let offsetY = 0;
    if (Math.abs(boxAspect - targetAspect) > 0.005) {
      if (boxAspect > targetAspect) {
        renderW = rect.height * targetAspect;
        offsetX = (rect.width - renderW) * 0.5;
      } else {
        renderH = rect.width / targetAspect;
        offsetY = (rect.height - renderH) * 0.5;
      }
    }
    const localX = clientX - rect.left - offsetX;
    const localY = clientY - rect.top - offsetY;
    if (localX < 0 || localY < 0 || localX > renderW || localY > renderH) return;
    const x = (localX / renderW) * LOGICAL_W;
    const y = (localY / renderH) * LOGICAL_H;

    for (const slot of unitSlots.values()) {
      const unitSize = (slot.unit && slot.unit.size) || 1;
      const rowCount = slot.isEnemy ? (combat.enemies?.length || 1) : (combat.allies?.length || 1);
      const cardW = unitSize >= 3
        ? (rowCount >= 2 ? 156 : 176)
        : unitSize === 2
          ? 144
          : (rowCount >= 3 ? 116 : 126);
      const cardH = (slot.isEnemy ? 112 : 122) + 4;
      const cardX = slot.baseX - cardW / 2;
      const cardY = slot.baseY - (slot.isEnemy ? 56 : 58);
      if (x >= cardX && x <= cardX + cardW && y >= cardY && y <= cardY + cardH) {
        if (!isUnitSelectable(slot)) continue;
        if (slot.isEnemy && typeof confirmTarget === "function") {
          confirmTarget(slot.idx);
        } else if (!slot.isEnemy && typeof confirmAllyTarget === "function") {
          confirmAllyTarget(slot.idx);
        }
        return;
      }
    }
  }

  function mount() {
    const el = document.getElementById("battle-canvas");
    if (!el) return;

    attachCanvas(el, true);
    syncUnitSlots();
    warmUnitSprites();

    if (!rafId) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(frame);
    }
  }

  function unmount() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    inAnimationFrame = false;
    detachCanvasElement();
    clearEffects();
    unitSlots.clear();
    lastWaveSignature = "";
    entryTimer = 0;
  }

  return {
    mount,
    unmount,
    stopLoop: unmount,
    getSpriteCanvas,
    animMeleeDash,
    animProjectile,
    animHitEffect
  };
})();

function animMeleeDash(attackerUid, targetUid) {
  return ArenaCanvas.animMeleeDash(attackerUid, targetUid);
}
function animProjectile(fromUid, toUid, element, isAllTargets = false) {
  return ArenaCanvas.animProjectile(fromUid, toUid, element, isAllTargets);
}
function animHitEffect(targetUid, text, color, isCritOrWeak = false) {
  ArenaCanvas.animHitEffect(targetUid, text, color, isCritOrWeak);
}
