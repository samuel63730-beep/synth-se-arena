/* BIOME 8 — SANCTUAIRE ASTRAL (12 ZONES Z0..Z11 — v79c : 3 Îles Flottantes)
   Île 1 Forêt Bleue & Observatoire : Z0 Parvis | Z1 Colonnes | Z2 Bosquet | Z10 Observatoire (int.)
   Île 2 Temple des Rêves & Miroir  : Z3 Degrés | Z4 Voûtes | Z5 Jardins | Z6 Bassin Miroir
   Île 3 Viaduc & Sanctuaire Solaire: Z7 Cloître | Z8 Viaduc | Z9 Vestibule | Z11 Cœur d'Éther (Boss) */
window._WE = window._WE || {};
window._WE.CONNECTED_BIOMES = window._WE.CONNECTED_BIOMES || {};

(() => {
  "use strict";
  const {
    T_FLOOR, T_PATH, T_WALL, T_GRASS, T_HAZARD, T_BRIDGE, T_CAMP, T_ALTAR, T_FOUNTAIN, T_PASSAGE,
    findPath, pruneIsolatedWalkablePockets
  } = window._WE;

  const SIZES = [40, 40, 40, 40, 36, 38, 38, 38, 38, 36, 22, 32];

  /* 19 liaisons strictement bidirectionnelles : ponts de cristal + 4 paires de portails astraux */
  const Z0_N_TO_Z1 = { x: 20, y: 1 }, Z0_E_TO_Z2 = { x: 38, y: 20 };
  const Z1_S_TO_Z0 = { x: 20, y: 38 }, Z1_OBS = { x: 12, y: 12 }, Z1_E_TO_Z2 = { x: 38, y: 20 }, Z1_N_TO_Z3 = { x: 20, y: 1 }, Z1_W_TO_Z4 = { x: 6, y: 20 };
  const Z2_WS_TO_Z0 = { x: 1, y: 28 }, Z2_WN_TO_Z1 = { x: 1, y: 13 }, Z2_N_TO_Z3 = { x: 13, y: 1 }, Z2_NE_TO_Z5 = { x: 31, y: 7 };
  const Z3_S_TO_Z1 = { x: 20, y: 38 }, Z3_SE_TO_Z2 = { x: 31, y: 38 }, Z3_W_TO_Z4 = { x: 1, y: 20 }, Z3_E_TO_Z5 = { x: 38, y: 20 }, Z3_N_TO_Z6 = { x: 20, y: 1 };
  const Z4_E_TO_Z1 = { x: 29, y: 26 }, Z4_NE_TO_Z3 = { x: 34, y: 14 }, Z4_N_TO_Z6 = { x: 18, y: 1 };
  const Z5_SW_TO_Z2 = { x: 9, y: 31 }, Z5_W_TO_Z3 = { x: 1, y: 20 }, Z5_N_TO_Z7 = { x: 20, y: 6 };
  const Z6_SW_TO_Z4 = { x: 9, y: 36 }, Z6_S_TO_Z3 = { x: 19, y: 36 }, Z6_E_TO_Z7 = { x: 32, y: 19 }, Z6_N_TO_Z8 = { x: 19, y: 1 };
  const Z7_S_TO_Z5 = { x: 19, y: 31 }, Z7_W_TO_Z6 = { x: 6, y: 19 }, Z7_N_TO_Z8 = { x: 19, y: 1 }, Z7_NE_TO_Z9 = { x: 30, y: 1 };
  const Z8_S_TO_Z6 = { x: 16, y: 36 }, Z8_SE_TO_Z7 = { x: 28, y: 36 }, Z8_N_TO_Z9 = { x: 19, y: 1 };
  const Z9_S_TO_Z8 = { x: 15, y: 34 }, Z9_SW_TO_Z7 = { x: 25, y: 34 }, Z9_N_TO_Z11 = { x: 18, y: 1 };
  const Z10_EXIT = { x: 10, y: 20 }, Z11_S_TO_Z9 = { x: 15, y: 30 };

  const COORDS = {
    Z0_N_TO_Z1, Z0_E_TO_Z2, Z1_S_TO_Z0, Z1_OBS, Z1_E_TO_Z2, Z1_N_TO_Z3, Z1_W_TO_Z4,
    Z2_WS_TO_Z0, Z2_WN_TO_Z1, Z2_N_TO_Z3, Z2_NE_TO_Z5,
    Z3_S_TO_Z1, Z3_SE_TO_Z2, Z3_W_TO_Z4, Z3_E_TO_Z5, Z3_N_TO_Z6,
    Z4_E_TO_Z1, Z4_NE_TO_Z3, Z4_N_TO_Z6, Z5_SW_TO_Z2, Z5_W_TO_Z3, Z5_N_TO_Z7,
    Z6_SW_TO_Z4, Z6_S_TO_Z3, Z6_E_TO_Z7, Z6_N_TO_Z8, Z7_S_TO_Z5, Z7_W_TO_Z6, Z7_N_TO_Z8, Z7_NE_TO_Z9,
    Z8_S_TO_Z6, Z8_SE_TO_Z7, Z8_N_TO_Z9, Z9_S_TO_Z8, Z9_SW_TO_Z7, Z9_N_TO_Z11, Z10_EXIT, Z11_S_TO_Z9
  };

  const SANCTUAIRE_AREAS = [
    { id: "sanctuaire_parvis", name: "Parvis de l'Aube", role: "overworld", kind: "parvis", icon: "🌅", hasBoss: false, isAnnex: false,
      sub: "Île 1 · Promontoire flottant dans les étoiles, bivouac des pèlerins et ponts de cristal",
      hint: "Suivez les ponts de cristal vers l'Allée des Colonnes (N) ou le Bosquet d'Azur (E)." },
    { id: "sanctuaire_colonnes", name: "Allée des Colonnes", role: "overworld", kind: "colonnes", icon: "🏛️", hasBoss: false, isAnnex: false,
      sub: "Île 1 · Temple de l'Observatoire, fontaine céleste et portail astral vers l'Île 2",
      hint: "Visitez l'Observatoire (NO), prenez le portail lumineux (O) ou le pont de cristal (N)." },
    { id: "sanctuaire_bosquet", name: "Bosquet d'Azur", role: "overworld", kind: "bosquet", icon: "🌳", hasBoss: false, isAnnex: false,
      sub: "Île 1 · Archipel flottant d'arbres bleus lumineux, ponts de cristal et portail NE",
      hint: "Traversez la forêt bleue vers les Degrés (N) ou le portail des Jardins (NE)." },
    { id: "sanctuaire_degres", name: "Degrés Célestes", role: "overworld", kind: "degres", icon: "🪜", hasBoss: false, isAnnex: false,
      sub: "Île 2 · Terrasses flottantes autour de l'îlot du gardien reliées par quatre ponts",
      hint: "Montez au Bassin des Étoiles (N) ou explorez les Voûtes (O) et Jardins (E)." },
    { id: "sanctuaire_voutes", name: "Voûtes Astrales", role: "annex", kind: "voutes", icon: "🌌", hasBoss: false, isAnnex: true,
      sub: "Île 2 · Temple des Rêves flottant sur le vide violet, portail SE et ponts étoilés",
      hint: "Le portail lumineux (SE) ramène à l'Île 1 ; les ponts mènent aux Degrés (E) et au Miroir (N)." },
    { id: "sanctuaire_jardins", name: "Jardins Suspendus", role: "overworld", kind: "jardins", icon: "🌺", hasBoss: false, isAnnex: false,
      sub: "Île 2 · Six îlots fleuris suspendus dans les étoiles avec deux portails inter-îles",
      hint: "Empruntez le portail Nord vers le Cloître (Île 3) ou le portail SO vers le Bosquet (Île 1)." },
    { id: "sanctuaire_miroir", name: "Bassin des Étoiles", role: "overworld", kind: "miroir", icon: "🪞", hasBoss: false, isAnnex: false,
      sub: "Île 2 · Grand lac miroir cosmique, îlot sacré central et portail Est vers l'Île 3",
      hint: "Franchissez le pont du Viaduc (N) ou le portail lumineux (E) vers le Cloître Solaire." },
    { id: "sanctuaire_cloitre", name: "Cloître Solaire", role: "overworld", kind: "cloitre", icon: "☀️", hasBoss: false, isAnnex: false,
      sub: "Île 3 · Bastion cruciforme flottant, bivouac doré et deux portails venus de l'Île 2",
      hint: "Reposez-vous avant de traverser vers le Pont de l'Éther (N) ou le Vestibule (NE)." },
    { id: "sanctuaire_pont", name: "Pont de l'Éther", role: "overworld", kind: "pont", icon: "🌉", hasBoss: false, isAnnex: false,
      sub: "Île 3 · Grand viaduc suspendu dans l'abîme étoilé avec balcons de cristal Ouest et Est",
      hint: "Suivez la chaussée de cristal jusqu'au Vestibule des Astres (N)." },
    { id: "sanctuaire_vestibule", name: "Vestibule des Astres", role: "overworld", kind: "vestibule", icon: "✨", hasBoss: false, isAnnex: false,
      sub: "Île 3 · Esplanade solaire flottante ouvrant sur le Grand Portail Solaire",
      hint: "Préparez votre équipe puis franchissez le Grand Portail Solaire au Nord." },
    { id: "sanctuaire_observatoire", name: "Observatoire Céleste", role: "annex", kind: "interieur", icon: "🔭", hasBoss: false, isAnnex: true,
      sub: "Île 1 · Salle intérieure de l'astrolabe où veillent l'Oracle Aeliana et Lyros",
      hint: "Consultez l'Oracle Aeliana et le Gardien Lyros avant de ressortir au Sud." },
    { id: "sanctuaire_coeur", name: "Cœur d'Éther", role: "boss", kind: "sanctuaire", icon: "👁️", hasBoss: true, isAnnex: false,
      sub: "Île 3 · Île sommitale cosmique où trône l'entité solaire solar_eye",
      hint: "Franchissez le pont de cristal jusqu'à l'autel et défiez l'Œil Solaire." }
  ];

  const sz = (id, name, icon, lvOffset, x0, y0, x1, y1) => ({ id, name, icon, lvOffset, bounds: { x0, y0, x1, y1 } });
  const SUBZONES = [
    [sz("arche_aube", "Promontoire de l'Aube", "🌅", 0, 12, 26, 28, 37), sz("bivouac_aube", "Îlot des Pèlerins", "⛺", 0, 3, 20, 14, 31), sz("bassin_parvis", "Belvédère de Cristal", "🌉", 0, 26, 13, 38, 27), sz("seuil_colonnes", "Terrasse des Colonnes", "🏛️", 1, 10, 1, 30, 14)],
    [sz("parvis_obs", "Parvis de l'Observatoire", "🔭", 1, 5, 4, 18, 17), sz("fontaine_celeste", "Fontaine Céleste", "⛲", 1, 14, 14, 26, 27), sz("seuil_voutes", "Îlot du Portail", "🌀", 1, 2, 14, 11, 26), sz("douves_solaires", "Pont d'Aube", "🌉", 1, 12, 28, 28, 38)],
    [sz("rive_ouest_bosquet", "Îlots d'Azur", "🌳", 1, 1, 9, 13, 34), sz("camp_astral", "Clairière Astrale", "⛺", 1, 13, 13, 27, 27), sz("clairieres_nord", "Portail des Jardins", "🌀", 2, 22, 1, 38, 14)],
    [sz("terrasse_basse", "Terrasse de l'Aube", "🪜", 2, 6, 27, 36, 38), sz("ilot_gardien", "Îlot du Gardien", "⚔️", 2, 13, 13, 27, 27), sz("terrasse_haute", "Terrasse Solaire", "☀️", 3, 8, 1, 32, 12)],
    [sz("salle_reves_sud", "Îlot du Portail", "🌀", 2, 23, 20, 34, 32), sz("cisternes_astral", "Nef des Rêves", "🌌", 2, 3, 9, 25, 27), sz("sortie_miroir", "Seuil des Étoiles", "🪞", 3, 12, 1, 25, 10)],
    [sz("jardin_sud", "Terrasse du Portail SO", "🌀", 2, 3, 26, 16, 36), sz("coeur_jardins", "Îlots d'Or", "🌺", 3, 12, 13, 36, 26), sz("terrasse_nord_j", "Belvédère du Portail", "🌀", 3, 12, 1, 28, 11)],
    [sz("rive_sud_miroir", "Seuil du Miroir", "🪞", 3, 4, 27, 34, 36), sz("lac_etoiles", "Îlot des Étoiles", "✨", 3, 12, 12, 26, 26)],
    [sz("bivouac_solaire", "Bivouac Solaire", "⛺", 4, 2, 23, 25, 36), sz("galerie_bannieres", "Cloître Doré", "☀️", 4, 2, 1, 36, 22)],
    [sz("culee_sud_pont", "Culée du Vide", "🌉", 4, 8, 26, 34, 36), sz("viaduc_ether", "Viaduc de l'Éther", "✨", 4, 4, 1, 34, 25)],
    [sz("seuil_astres", "Seuil des Astres", "🏛️", 5, 8, 24, 32, 34), sz("portail_solaire", "Portail Solaire", "☀️", 5, 4, 1, 32, 23)],
    [sz("nef_oracle", "Cercle de l'Oracle", "🔮", 1, 2, 2, 11, 19), sz("carte_celeste", "Astrolabe Doré", "🔭", 1, 12, 2, 19, 19)],
    [sz("chaussee_ether", "Pont de Cristal", "🌉", 5, 11, 21, 20, 30), sz("autel_solaire", "Cœur Solaire", "👁️", 5, 4, 4, 26, 21)]
  ];

  /* --- UTILITAIRES PARTAGÉS --- */
  const createGrid = (n, fill) => Array.from({ length: n }, () => new Array(n).fill(fill));
  const inB = (g, x, y, m = 1) => x >= m && y >= m && x < g.length - m && y < g.length - m;
  const setT = (g, x, y, t) => { if (inB(g, x, y, 0)) g[y][x] = t; };
  function fillRect(g, x0, y0, x1, y1, t) {
    const n = g.length;
    for (let y = Math.max(0, Math.min(y0, y1)); y <= Math.min(n - 1, Math.max(y0, y1)); y++)
      for (let x = Math.max(0, Math.min(x0, x1)); x <= Math.min(n - 1, Math.max(x0, x1)); x++) g[y][x] = t;
  }
  function fillEllipse(g, cx, cy, rx, ry, t) {
    const n = g.length;
    for (let y = Math.max(1, Math.floor(cy - ry)); y <= Math.min(n - 2, Math.ceil(cy + ry)); y++)
      for (let x = Math.max(1, Math.floor(cx - rx)); x <= Math.min(n - 2, Math.ceil(cx + rx)); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.0) g[y][x] = t;
  }
  const drawCircle = (g, cx, cy, r, t) => fillEllipse(g, cx, cy, r, r, t);
  function drawThickLine(g, x0, y0, x1, y1, w, t, overHaz) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    const r0 = -Math.floor((w - 1) / 2), r1 = r0 + w - 1;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps, cx = Math.round(x0 + (x1 - x0) * f), cy = Math.round(y0 + (y1 - y0) * f);
      for (let dy = r0; dy <= r1; dy++) for (let dx = r0; dx <= r1; dx++) {
        const nx = cx + dx, ny = cy + dy;
        if (!inB(g, nx, ny, 1)) continue;
        if (overHaz && g[ny][nx] === T_HAZARD) g[ny][nx] = T_BRIDGE;
        else if (g[ny][nx] !== T_PASSAGE && g[ny][nx] !== T_BRIDGE && g[ny][nx] !== T_FOUNTAIN && g[ny][nx] !== T_WALL) g[ny][nx] = t;
      }
    }
  }
  const drawPath = (g, pts, w = 2, t = T_PATH, overHaz = true) => {
    for (let i = 0; i < pts.length - 1; i++) drawThickLine(g, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w, t, overHaz);
  };
  const sealBorder = g => { const n = g.length; for (let i = 0; i < n; i++) g[0][i] = g[n - 1][i] = g[i][0] = g[i][n - 1] = T_WALL; };
  const NON_BORDER_EXIT_KINDS = new Set(["astral_portal", "door_in", "door_exit", "vault_entry", "vault_exit", "boss_gate"]);
  /* Entoure la carte de vide étoilé continu, avec marqueurs T_WALL uniquement aux ouvertures de bord */
  function sealVoidBorder(g, passages, extraWalls) {
    const n = g.length;
    for (let i = 0; i < n; i++) g[0][i] = g[n - 1][i] = g[i][0] = g[i][n - 1] = T_HAZARD;
    if (Array.isArray(passages)) {
      for (const p of passages) {
        if (!p || NON_BORDER_EXIT_KINDS.has(p.kind)) continue;
        if (p.y <= 2) g[0][p.x] = T_WALL;
        if (p.y >= n - 3) g[n - 1][p.x] = T_WALL;
        if (p.x <= 2) g[p.y][0] = T_WALL;
        if (p.x >= n - 3) g[p.y][n - 1] = T_WALL;
      }
    }
    if (Array.isArray(extraWalls)) {
      for (const pt of extraWalls) {
        if (pt && inB(g, pt[0], pt[1], 0)) g[pt[1]][pt[0]] = T_WALL;
      }
    }
  }
  const protectRect = (arr, x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) arr.push({ x, y }); };
  function cleanCliffContours(g, prot) {
    const n = g.length, isProt = (x, y) => prot && prot.some(p => p.x === x && p.y === y);
    for (let pass = 0; pass < 4; pass++) {
      const toF = [], toW = [];
      for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) {
        if (isProt(x, y)) continue;
        const nW = g[y - 1][x] === T_WALL, sW = g[y + 1][x] === T_WALL, wW = g[y][x - 1] === T_WALL, eW = g[y][x + 1] === T_WALL;
        const cnt = (nW ? 1 : 0) + (sW ? 1 : 0) + (wW ? 1 : 0) + (eW ? 1 : 0);
        if (g[y][x] === T_WALL && (cnt <= 1 || (!wW && !eW) || (!nW && !sW))) toF.push([x, y]);
        else if (g[y][x] === T_FLOOR && cnt >= 3) toW.push([x, y]);
      }
      if (!toF.length && !toW.length) break;
      for (const [x, y] of toF) g[y][x] = T_FLOOR;
      for (const [x, y] of toW) g[y][x] = T_WALL;
    }
  }
  function cleanHazardSpecks(g) {
    const n = g.length;
    for (let pass = 0; pass < 4; pass++) {
      const toF = [];
      for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) {
        if (g[y][x] !== T_HAZARD) continue;
        const nH = g[y - 1][x] === T_HAZARD, sH = g[y + 1][x] === T_HAZARD, wH = g[y][x - 1] === T_HAZARD, eH = g[y][x + 1] === T_HAZARD;
        const cnt = (nH ? 1 : 0) + (sH ? 1 : 0) + (wH ? 1 : 0) + (eH ? 1 : 0);
        if (cnt <= 1 || (!wH && !eH) || (!nH && !sH)) toF.push([x, y]);
      }
      if (!toF.length) break;
      for (const [x, y] of toF) g[y][x] = T_FLOOR;
    }
  }
  function ensurePassage(g, list, o) {
    const w = o.width || 3, off0 = -Math.floor((w - 1) / 2), axis = o.axis || "x", ax = o.approachDx || 0, ay = o.approachDy || 0;
    for (let i = 0; i < w; i++) {
      const px = axis === "x" ? o.x + off0 + i : o.x, py = axis === "y" ? o.y + off0 + i : o.y;
      if (!inB(g, px, py, 0)) continue;
      g[py][px] = T_PASSAGE;
      list.push({ id: o.id + "_" + i, x: px, y: py, targetSectorIndex: o.target, direction: o.dir || "next", kind: o.kind || "path", label: o.label, destX: o.destX, destY: o.destY, destDir: o.destDir || "down" });
      for (let d = 1; d <= 2; d++) { const tx = px + ax * d, ty = py + ay * d; if (inB(g, tx, ty, 1) && g[ty][tx] !== T_PASSAGE) g[ty][tx] = T_PATH; }
    }
  }
  /* Pose un portail astral lumineux (id SANS suffixe _\d+ pour le halo & cercle runique dans le rendu) */
  function placeAstralPortal(g, list, o) {
    fillRect(g, o.x - 1, o.y - 1, o.x + 1, o.y + 1, T_PATH);
    const ax = o.approachDx || 0, ay = o.approachDy || 0;
    for (let d = 1; d <= 2; d++) {
      const tx = o.x + ax * d, ty = o.y + ay * d;
      if (inB(g, tx, ty, 1) && g[ty][tx] !== T_PASSAGE) g[ty][tx] = T_PATH;
    }
    g[o.y][o.x] = T_PASSAGE;
    list.push({
      id: o.id, x: o.x, y: o.y, targetSectorIndex: o.target, direction: o.dir || "next",
      kind: "astral_portal", label: o.label, destX: o.destX, destY: o.destY, destDir: o.destDir || "down"
    });
  }
  function collectBridgeSpans(g, style) {
    const n = g.length, seen = Array.from({ length: n }, () => new Uint8Array(n)), out = [];
    const dfs = (sx, sy) => {
      const q = [[sx, sy]];
      let x0 = sx, x1 = sx, y0 = sy, y1 = sy;
      seen[sy][sx] = 1;
      for (let i = 0; i < q.length; i++) {
        const [x, y] = q[i];
        if (x < x0) x0 = x; if (x > x1) x1 = x;
        if (y < y0) y0 = y; if (y > y1) y1 = y;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + dx, ny = y + dy;
          if (nx >= 0 && ny >= 0 && nx < n && ny < n && !seen[ny][nx] && g[ny][nx] === T_BRIDGE) {
            seen[ny][nx] = 1; q.push([nx, ny]);
          }
        }
      }
      let hazX = 0, hazY = 0;
      for (const [x, y] of q) {
        if (x > 0 && g[y][x - 1] === T_HAZARD) hazX++;
        if (x < n - 1 && g[y][x + 1] === T_HAZARD) hazX++;
        if (y > 0 && g[y - 1][x] === T_HAZARD) hazY++;
        if (y < n - 1 && g[y + 1][x] === T_HAZARD) hazY++;
      }
      out.push(box(x0, y0, x1, y1, { orient: hazX >= hazY ? "v" : "h", style: style || "crystal" }));
    };
    for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) if (g[y][x] === T_BRIDGE && !seen[y][x]) dfs(x, y);
    return out;
  }
  function isSafeDecorTile(g, x, y) {
    if (!inB(g, x, y, 1)) return false;
    const t = g[y][x];
    if (t === T_WALL || t === T_HAZARD || t === T_BRIDGE || t === T_PASSAGE || t === T_ALTAR || t === T_CAMP || t === T_FOUNTAIN) return false;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (inB(g, nx, ny, 0) && g[ny][nx] === T_BRIDGE) return false;
    }
    return true;
  }
  function filterDecorList(g, list, blocked) {
    if (!Array.isArray(list)) return [];
    const seen = new Set();
    return list.filter(it => {
      if (!isSafeDecorTile(g, it.x, it.y)) return false;
      const k = it.x + "," + it.y;
      if ((blocked && blocked.has(k)) || seen.has(k)) return false;
      seen.add(k);
      if (blocked) blocked.add(k);
      return true;
    });
  }
  function sanitizeLandmarks(g, lm, reserved) {
    const blocked = new Set();
    for (const p of reserved || []) {
      if (!p || typeof p.x !== "number" || typeof p.y !== "number") continue;
      if (p.kind === "astral_portal") {
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) blocked.add((p.x + dx) + "," + (p.y + dy));
      } else {
        blocked.add(p.x + "," + p.y);
      }
    }
    const keys = ["pillars", "obelisks", "statues", "trees", "crystals", "braziers", "lanterns", "banners", "props", "signs"];
    for (const k of keys) if (lm[k]) lm[k] = filterDecorList(g, lm[k], blocked);
    return lm;
  }
  function clearGrassUnderDecors(g, lm, chests, pois, extra) {
    const clearList = ls => { if (Array.isArray(ls)) for (const it of ls) if (it && inB(g, it.x, it.y, 0) && g[it.y][it.x] === T_GRASS) g[it.y][it.x] = T_FLOOR; };
    if (lm) ["pillars", "obelisks", "statues", "trees", "crystals", "braziers", "lanterns", "banners", "props", "signs", "fences", "npcSpots"].forEach(k => clearList(lm[k]));
    clearList(chests); clearList(pois); clearList(extra);
  }

  const placeChest = (arr, x, y, ex) => arr.push(ex ? Object.assign({ x, y }, ex) : { x, y });
  const placePoi = (arr, x, y, type, ex) => arr.push(ex ? Object.assign({ x, y, type }, ex) : { x, y, type });
  function ensureReachable(g, sx, sy, tx, ty) {
    if (!inB(g, tx, ty, 1)) return;
    if (g[ty][tx] === T_WALL || g[ty][tx] === T_HAZARD) g[ty][tx] = T_FLOOR;
    if (sx === tx && sy === ty) return;
    const p = findPath(g, sx, sy, tx, ty);
    if (!p || !p.length) drawThickLine(g, sx, sy, tx, ty, 2, T_PATH, true);
  }
  function makeResult(idx, g, startX, startY, o) {
    const a = SANCTUAIRE_AREAS[idx], chestSpots = o.chestSpots || [], poiSpots = o.poiSpots || [], passages = o.passages || [];
    const targets = [...passages.map(p => ({ x: p.x, y: p.y })), ...chestSpots, ...poiSpots];
    if (o.landmarks && o.landmarks.npcSpots) for (const n of o.landmarks.npcSpots) targets.push({ x: n.x, y: n.y });
    if (o.hasBoss && o.bossX >= 0) targets.push({ x: o.bossX, y: o.bossY });
    if (o.minibossSpot) targets.push(o.minibossSpot);
    if (o.guardianChestSpot) targets.push(o.guardianChestSpot);
    if (o.campSpot) { g[o.campSpot.y][o.campSpot.x] = T_CAMP; targets.push(o.campSpot); }
    if (o.fountainSpot) { g[o.fountainSpot.y][o.fountainSpot.x] = T_FOUNTAIN; targets.push(o.fountainSpot); }
    for (const pt of targets) ensureReachable(g, startX, startY, pt.x, pt.y);
    const restore = () => {
      for (const p of passages) g[p.y][p.x] = T_PASSAGE;
      if (o.campSpot) g[o.campSpot.y][o.campSpot.x] = T_CAMP;
      if (o.fountainSpot) g[o.fountainSpot.y][o.fountainSpot.x] = T_FOUNTAIN;
      if (o.hasBoss && o.bossX >= 0) g[o.bossY][o.bossX] = T_ALTAR;
    };
    restore(); pruneIsolatedWalkablePockets(g, startX, startY); restore(); cleanHazardSpecks(g);
    return {
      mapSize: g.length, grid: g, startX, startY,
      bossX: o.hasBoss ? o.bossX : -1, bossY: o.hasBoss ? o.bossY : -1,
      hasBoss: Boolean(o.hasBoss), hasMiniboss: Boolean(o.minibossSpot),
      minibossSpot: o.minibossSpot || null, guardianChestSpot: o.guardianChestSpot || null,
      chestSpots, poiSpots, passages,
      sectorMeta: { sectorIndex: idx, sectorCount: SANCTUAIRE_AREAS.length, id: a.id, name: a.name, role: a.role, kind: a.kind, icon: a.icon, hasBoss: a.hasBoss, isConnectedBiome: true, isAnnex: a.isAnnex },
      isConnectedBiome: true, isAnnex: a.isAnnex, areaId: a.id, themeHint: a.id, subzones: SUBZONES[idx],
      patrolCount: o.patrolCount !== undefined ? o.patrolCount : 3, chestCount: chestSpots.length,
      levelShift: o.levelShift || 0, sectorProgress: o.sectorProgress || 0, allowForgeShard: Boolean(o.allowForgeShard), landmarks: o.landmarks || {}
    };
  }
  const pts = (...a) => a.reduce((r, v, i) => (i % 2 ? r : [...r, { x: v, y: a[i + 1] }]), []);
  const tk = arr => arr.map(([x, y, kind]) => ({ x, y, kind }));
  const box = (x0, y0, x1, y1, ex) => Object.assign({ x0, y0, x1, y1 }, ex || {});

  /* === Z0 — PARVIS DE L'AUBE (40×40, Île 1 Sud) === */
  function buildZ0() {
    const g = createGrid(SIZES[0], T_HAZARD), passages = [], chests = [], pois = [];
    // Trèfle d'îles flottantes sur le vide étoilé + îlot Ouest du bivouac + îlots trésors NO/NE
    fillEllipse(g, 20, 32, 6.8, 4.8, T_FLOOR);
    fillEllipse(g, 20, 19, 8.6, 6.6, T_FLOOR);
    fillEllipse(g, 20, 8, 7.2, 4.8, T_FLOOR);
    fillEllipse(g, 32, 20, 5.2, 4.8, T_FLOOR);
    fillEllipse(g, 9, 26, 4.8, 4.4, T_FLOOR);
    fillEllipse(g, 9, 11, 4.5, 4.2, T_FLOOR);
    fillEllipse(g, 32, 9, 4.4, 4.0, T_FLOOR);
    // Palier d'angle propre pour le pont Ouest vers l'îlot trésor NO
    fillRect(g, 8, 19, 10, 20, T_FLOOR);
    // Touches de flore bleue lumineuse uniquement sur les îlots herbeux (jamais sur le marbre central)
    fillEllipse(g, 9, 10, 2.0, 1.6, T_GRASS);
    fillEllipse(g, 32, 10, 2.0, 1.6, T_GRASS);
    fillEllipse(g, 6, 26, 1.5, 1.3, T_GRASS);
    fillEllipse(g, 33, 22, 1.4, 1.2, T_GRASS);
    // Ponts de cristal reliant les îlots + sorties N (Z1) et E (Z2)
    drawPath(g, [[20, 35], [20, 1]], 3, T_PATH, true);
    drawPath(g, [[20, 20], [38, 20]], 3, T_PATH, true);
    drawPath(g, [[20, 26], [9, 26]], 3, T_PATH, true);
    drawPath(g, [[15, 19], [9, 19], [9, 11]], 2, T_PATH, true);
    drawPath(g, [[24, 9], [32, 9]], 2, T_PATH, true);
    fillRect(g, 18, 17, 22, 21, T_PATH);
    // Chaussée Sud continue & allée Ouest du bivouac en dalles continues (seul le vrai pont sur le vide reste T_BRIDGE)
    fillRect(g, 14, 25, 21, 27, T_PATH);
    fillRect(g, 11, 19, 11, 20, T_PATH);
    setT(g, 27, 10, T_PATH);
    cleanHazardSpecks(g);

    ensurePassage(g, passages, { id: "s_z0_to_z1", axis: "x", x: Z0_N_TO_Z1.x, y: Z0_N_TO_Z1.y, approachDy: 1, target: 1, dir: "next", kind: "bridge", label: "🏛️ Allée des Colonnes", destX: Z1_S_TO_Z0.x, destY: Z1_S_TO_Z0.y - 2, destDir: "up" });
    ensurePassage(g, passages, { id: "s_z0_to_z2", axis: "y", x: Z0_E_TO_Z2.x, y: Z0_E_TO_Z2.y, approachDx: -1, target: 2, dir: "next", kind: "bridge", label: "🌳 Bosquet d'Azur", destX: Z2_WS_TO_Z0.x + 2, destY: Z2_WS_TO_Z0.y, destDir: "right" });
    sealVoidBorder(g, passages);

    const startX = 20, startY = 33, campSpot = { x: 9, y: 26 };
    placeChest(chests, 6, 12); placeChest(chests, 33, 8); placeChest(chests, 31, 23);
    placePoi(pois, 16, 32, "stele"); placePoi(pois, 24, 16, "shrine");

    const lm = sanitizeLandmarks(g, {
      bridges: collectBridgeSpans(g, "crystal"),
      runeCircles: [{ x: 20, y: 32, r: 44, style: "cyan" }, { x: 20, y: 19, r: 40, style: "cyan" }],
      pillars: pts(17, 34, 23, 34, 17, 6, 23, 6, 35, 17, 35, 23),
      obelisks: pts(15, 16, 25, 16),
      trees: tk([[6, 24, "dojo_blue"], [11, 29, "dojo_blue"], [12, 22, "dojo_blue"], [27, 17, "dojo_blue"], [15, 7, "dojo_blue"], [25, 7, "dojo_blue"], [34, 17, "dojo_blue"], [11, 12, "dojo_blue"], [30, 11, "golden"]]),
      crystals: pts(15, 31, 25, 31, 13, 21, 27, 22, 34, 22),
      braziers: pts(17, 30, 23, 30, 17, 18, 23, 18, 17, 9, 23, 9, 7, 27),
      lanterns: pts(12, 24, 29, 17, 29, 23),
      banners: pts(18, 10, 22, 10, 18, 29, 22, 29),
      props: tk([[10, 23, "glow_mushroom"], [15, 34, "astral_urn"], [25, 33, "star_shard"], [29, 16, "glow_mushroom"]]),
      signs: [{ x: 23, y: 32, text: "N : Observatoire · E : Bosquet d'Azur" }]
    }, [...passages, ...chests, ...pois, campSpot, { x: startX, y: startY }]);
    clearGrassUnderDecors(g, lm, chests, pois, [campSpot]);
    // Sécurité : zéro herbe sur la terrasse centrale en marbre argent-bleu
    for (let y = 14; y <= 24; y++) for (let x = 14; x <= 26; x++) if (g[y][x] === T_GRASS) g[y][x] = T_FLOOR;

    return makeResult(0, g, startX, startY, {
      campSpot, chestSpots: chests, poiSpots: pois, passages, patrolCount: 3, levelShift: 0, sectorProgress: 0.04, landmarks: lm
    });
  }

  /* === Z1 — ALLÉE DES COLONNES (40×40, Île 1 Cœur & Observatoire) === */
  function buildZ1() {
    const g = createGrid(SIZES[1], T_HAZARD), passages = [], chests = [], pois = [];
    // Grande île centrale (Observatoire + Fontaine) + îlot portail Ouest + 2 îlots trésors + seuils S/E/N
    fillEllipse(g, 20, 20, 10.6, 8.8, T_FLOOR);
    fillRect(g, 8, 5, 16, 16, T_FLOOR);
    fillEllipse(g, 20, 33, 6.2, 4.4, T_FLOOR);
    fillEllipse(g, 20, 7, 6.6, 4.2, T_FLOOR);
    fillEllipse(g, 33, 20, 5.2, 4.8, T_FLOOR);
    fillEllipse(g, 6, 20, 4.2, 4.2, T_FLOOR); // Îlot du portail astral vers Île 2 (Z4)
    fillEllipse(g, 31, 9, 4.8, 4.2, T_FLOOR);
    fillEllipse(g, 31, 32, 4.8, 4.2, T_FLOOR);
    // Temple de l'Observatoire (7×7 murs + parvis 7×4)
    fillRect(g, 9, 5, 15, 11, T_WALL);
    fillRect(g, 9, 12, 15, 15, T_PATH);
    // Comble le trou carré de vide au NE entre l'île centrale et l'îlot trésor NE (raccord harmonieux)
    fillRect(g, 24, 10, 27, 13, T_FLOOR);
    // Touches de flore bleue lumineuse uniquement dans les massifs jardins dédiés (jamais sur le parvis/colonnade)
    fillEllipse(g, 26, 13, 1.5, 1.2, T_GRASS);
    fillEllipse(g, 26, 26, 1.6, 1.2, T_GRASS);
    fillEllipse(g, 33, 11, 1.4, 1.2, T_GRASS);
    fillEllipse(g, 33, 30, 1.3, 1.1, T_GRASS);
    // Chaussées & ponts de cristal
    drawPath(g, [[20, 38], [20, 1]], 3, T_PATH, true);
    drawPath(g, [[6, 20], [38, 20]], 3, T_PATH, true);
    drawPath(g, [[12, 14], [12, 20]], 3, T_PATH, true);
    drawPath(g, [[26, 17], [31, 17], [31, 9]], 2, T_PATH, true);
    drawPath(g, [[26, 23], [31, 23], [31, 32]], 2, T_PATH, true);
    fillRect(g, 18, 18, 22, 22, T_PATH);
    cleanHazardSpecks(g);

    ensurePassage(g, passages, { id: "s_z1_to_z0", axis: "x", x: Z1_S_TO_Z0.x, y: Z1_S_TO_Z0.y, approachDy: -1, target: 0, dir: "prev", kind: "bridge", label: "🌅 Parvis de l'Aube", destX: Z0_N_TO_Z1.x, destY: Z0_N_TO_Z1.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "s_z1_to_z3", axis: "x", x: Z1_N_TO_Z3.x, y: Z1_N_TO_Z3.y, approachDy: 1, target: 3, dir: "next", kind: "bridge", label: "🪜 Degrés Célestes", destX: Z3_S_TO_Z1.x, destY: Z3_S_TO_Z1.y - 2, destDir: "up" });
    ensurePassage(g, passages, { id: "s_z1_to_z2", axis: "y", x: Z1_E_TO_Z2.x, y: Z1_E_TO_Z2.y, approachDx: -1, target: 2, dir: "next", kind: "bridge", label: "🌳 Bosquet d'Azur", destX: Z2_WN_TO_Z1.x + 2, destY: Z2_WN_TO_Z1.y, destDir: "right" });
    placeAstralPortal(g, passages, { id: "s_portal_z1_z4", x: Z1_W_TO_Z4.x, y: Z1_W_TO_Z4.y, approachDx: 1, target: 4, dir: "next", label: "🌌 Portail : Voûtes Astrales", destX: 27, destY: 26, destDir: "left" });
    for (let i = 0; i < 3; i++) {
      g[12][11 + i] = T_PASSAGE;
      passages.push({ id: "s_z1_to_z10_" + i, x: 11 + i, y: 12, targetSectorIndex: 10, direction: "next", kind: "door_in", label: "🔭 Observatoire Céleste", destX: Z10_EXIT.x, destY: Z10_EXIT.y - 2, destDir: "up" });
    }
    sealVoidBorder(g, passages);

    const startX = 20, startY = 34, fountainSpot = { x: 20, y: 20 };
    const npcSpots = [{ id: "heraut_caelum", name: "Héraut Caelum", role: "herald", x: 16, y: 14, dir: "right" }];
    placeChest(chests, 32, 7); placeChest(chests, 32, 34); placeChest(chests, 13, 25);
    placePoi(pois, 16, 17, "shrine"); placePoi(pois, 24, 16, "stele");

    const lm = sanitizeLandmarks(g, {
      observatoryBuilding: box(9, 5, 15, 11, { doorX0: 11, doorX1: 13, doorY: 12, parvisX0: 9, parvisY0: 12, parvisX1: 15, parvisY1: 15 }),
      fountain: { x: 20, y: 20, style: "astral" },
      bridges: collectBridgeSpans(g, "crystal"),
      runeCircles: [{ x: 12, y: 14, r: 30, style: "gold" }, { x: 20, y: 20, r: 62, style: "cyan" }],
      pillars: pts(17, 10, 23, 10, 17, 15, 23, 15, 17, 25, 23, 25, 17, 30, 23, 30, 17, 34, 23, 34, 34, 17, 34, 23),
      obelisks: pts(17, 18, 23, 18, 17, 22, 23, 22),
      trees: tk([[12, 23, "dojo_blue"], [28, 8, "dojo_blue"], [28, 33, "dojo_blue"], [16, 32, "dojo_blue"], [25, 31, "dojo_blue"], [26, 11, "dojo_blue"]]),
      crystals: pts(29, 10, 29, 30, 14, 26, 26, 25),
      braziers: pts(10, 15, 14, 15, 18, 7, 22, 7, 18, 27, 22, 27, 4, 18, 4, 22, 8, 18, 8, 22),
      lanterns: pts(16, 29, 24, 29, 33, 18, 33, 22),
      banners: pts(17, 8, 23, 8, 18, 32, 22, 32, 9, 14, 15, 14),
      props: tk([[9, 15, "astral_urn"], [15, 15, "star_shard"], [29, 15, "celestial_sundial"]]),
      npcSpots,
      signs: [{ x: 23, y: 31, text: "O : Portail Île 2 · N : Degrés · E : Bosquet" }]
    }, [...passages, ...chests, ...pois, ...npcSpots, fountainSpot, { x: startX, y: startY }]);

    clearGrassUnderDecors(g, lm, chests, pois, [fountainSpot]);
    // Sécurité : zéro herbe sur le parvis de l'Observatoire, la place de la Fontaine et le sanctuaire du Portail Ouest
    for (let y = 12; y <= 15; y++) for (let x = 9; x <= 15; x++) if (g[y][x] === T_GRASS) g[y][x] = T_FLOOR;
    for (let y = 16; y <= 24; y++) for (let x = 16; x <= 24; x++) if (g[y][x] === T_GRASS) g[y][x] = T_FLOOR;
    for (let y = 17; y <= 23; y++) for (let x = 3; x <= 9; x++) if (g[y][x] === T_GRASS) g[y][x] = T_FLOOR;

    return makeResult(1, g, startX, startY, {
      fountainSpot, chestSpots: chests, poiSpots: pois, passages, patrolCount: 2, levelShift: 1, sectorProgress: 0.13, landmarks: lm
    });
  }

  /* === Z2 — BOSQUET D'AZUR (40×40, Île 1 Forêt Bleue) === */
  function buildZ2() {
    const g = createGrid(SIZES[2], T_HAZARD), passages = [], chests = [], pois = [];
    // 6 îlots flottants harmonieux en forêt bleue (sans pics solitaires)
    fillEllipse(g, 7, 28, 5.6, 4.6, T_FLOOR);   // SO (depuis Z0)
    fillEllipse(g, 7, 13, 5.6, 4.6, T_FLOOR);   // NO (depuis Z1)
    fillEllipse(g, 20, 20, 6.6, 5.8, T_FLOOR);  // Centre (clairière astrale)
    fillEllipse(g, 13, 6, 5.3, 3.9, T_FLOOR);   // N (vers Z3)
    fillEllipse(g, 31, 7, 5.6, 4.5, T_FLOOR);   // NE (portail astral vers Z5 Île 2)
    fillEllipse(g, 32, 26, 5.6, 4.6, T_FLOOR);  // SE (îlot trésor)
    // Culées propres pour que TOUS les ponts T_BRIDGE soient 100 % droits et rectangulaires
    fillRect(g, 15, 12, 16, 17, T_FLOOR);       // Promenade NO ↔ Centre
    fillRect(g, 15, 23, 16, 29, T_FLOOR);       // Promenade SO ↔ Centre
    fillRect(g, 30, 19, 32, 22, T_FLOOR);       // Belvédère Est (carrefour NE / SE / Centre)
    // Allées en marbre argent-bleu sur les îlots + parvis du camp et du portail NE
    fillRect(g, 2, 27, 12, 29, T_PATH);
    fillRect(g, 2, 12, 12, 14, T_PATH);
    fillRect(g, 12, 2, 14, 12, T_PATH);
    fillRect(g, 15, 5, 17, 7, T_PATH);          // Départ pont N → NE
    fillRect(g, 15, 12, 16, 29, T_PATH);        // Promenade Ouest de l'îlot central
    fillRect(g, 17, 17, 23, 23, T_PATH);        // Place centrale 7×7 (clairière astrale)
    fillRect(g, 17, 19, 26, 21, T_PATH);        // Allée centrale Est
    fillRect(g, 30, 19, 32, 26, T_PATH);        // Allée Belvédère Est → îlot SE
    fillRect(g, 26, 5, 28, 7, T_PATH);          // Arrivée pont N → NE
    fillRect(g, 29, 5, 33, 9, T_PATH);          // Socle 5×5 du portail astral NE
    fillRect(g, 30, 10, 32, 11, T_PATH);        // Accès Sud du portail NE
    // 5 ponts de cristal strictement rectangulaires (zéro L-shape)
    fillRect(g, 13, 12, 14, 14, T_BRIDGE);      // Pont NO ↔ Centre
    fillRect(g, 13, 27, 14, 29, T_BRIDGE);      // Pont SO ↔ Centre
    fillRect(g, 18, 5, 25, 7, T_BRIDGE);        // Pont N ↔ NE
    fillRect(g, 27, 19, 29, 21, T_BRIDGE);      // Pont Centre ↔ Belvédère Est
    fillRect(g, 30, 12, 32, 18, T_BRIDGE);      // Pont Belvédère Est ↔ Portail NE
    // Élimine les pics solitaires de 1 case en bordure d'îlot
    for (let pass = 0; pass < 3; pass++) {
      const toH = [];
      for (let y = 1; y < 39; y++) for (let x = 1; x < 39; x++) {
        if (g[y][x] !== T_FLOOR) continue;
        const isL = (tx, ty) => inB(g, tx, ty, 0) && g[ty][tx] !== T_HAZARD && g[ty][tx] !== T_WALL;
        if ((isL(x, y - 1) ? 1 : 0) + (isL(x, y + 1) ? 1 : 0) + (isL(x - 1, y) ? 1 : 0) + (isL(x + 1, y) ? 1 : 0) <= 1) toH.push([x, y]);
      }
      if (!toH.length) break;
      for (const [x, y] of toH) g[y][x] = T_HAZARD;
    }
    cleanHazardSpecks(g);
    // Clairières de haute herbe bleue lumineuse (STRICTEMENT loin des dalles, ponts et décors)
    fillEllipse(g, 5.5, 30.8, 1.8, 1.1, T_GRASS);
    fillEllipse(g, 8.8, 30.8, 1.5, 1.0, T_GRASS);
    fillEllipse(g, 5.5, 15.6, 1.5, 1.0, T_GRASS);
    fillEllipse(g, 31.8, 29.0, 2.0, 1.2, T_GRASS);
    fillEllipse(g, 9.8, 6.8, 1.2, 1.1, T_GRASS);
    // Garde l'herbe hors des allées, du socle portail et de la place centrale
    for (let y = 1; y < 39; y++) for (let x = 1; x < 39; x++) {
      if (g[y][x] !== T_GRASS) continue;
      if ((x >= 16 && x <= 24 && y >= 16 && y <= 24) || (x >= 28 && x <= 34 && y >= 4 && y <= 10)) g[y][x] = T_FLOOR;
    }

    ensurePassage(g, passages, { id: "s_z2_to_z0", axis: "y", x: Z2_WS_TO_Z0.x, y: Z2_WS_TO_Z0.y, approachDx: 1, target: 0, dir: "prev", kind: "bridge", label: "🌅 Parvis de l'Aube", destX: Z0_E_TO_Z2.x - 2, destY: Z0_E_TO_Z2.y, destDir: "left" });
    ensurePassage(g, passages, { id: "s_z2_to_z1", axis: "y", x: Z2_WN_TO_Z1.x, y: Z2_WN_TO_Z1.y, approachDx: 1, target: 1, dir: "prev", kind: "bridge", label: "🏛️ Allée des Colonnes", destX: Z1_E_TO_Z2.x - 2, destY: Z1_E_TO_Z2.y, destDir: "left" });
    ensurePassage(g, passages, { id: "s_z2_to_z3", axis: "x", x: Z2_N_TO_Z3.x, y: Z2_N_TO_Z3.y, approachDy: 1, target: 3, dir: "next", kind: "bridge", label: "🪜 Degrés Célestes", destX: Z3_SE_TO_Z2.x, destY: Z3_SE_TO_Z2.y - 2, destDir: "up" });
    placeAstralPortal(g, passages, { id: "s_portal_z2_z5", x: Z2_NE_TO_Z5.x, y: Z2_NE_TO_Z5.y, approachDy: 1, target: 5, dir: "next", label: "🌺 Portail : Jardins Suspendus", destX: 9, destY: 29, destDir: "up" });
    sealVoidBorder(g, passages);

    const startX = 6, startY = 28, campSpot = { x: 20, y: 20 };
    placeChest(chests, 34, 28); placeChest(chests, 35, 5); placeChest(chests, 10, 5);
    placePoi(pois, 18, 23, "stele"); placePoi(pois, 22, 16, "shrine");

    const lm = sanitizeLandmarks(g, {
      bridges: collectBridgeSpans(g, "crystal"),
      runeCircles: [
        { x: 20, y: 20, r: 54, style: "cyan" },
        { x: 31, y: 7, r: 52, style: "violet" }
      ],
      trees: tk([
        [4, 25, "bt_blue"], [10, 31, "dojo_blue"], [4, 10, "bt_purp"], [10, 16, "dojo_blue"],
        [15, 3, "bt_blue"], [10, 9, "dojo_blue"],
        [19, 15, "bt_blue"], [24, 16, "bt_purp"], [24, 24, "bt_blue"], [19, 25, "dojo_blue"],
        [29, 28, "bt_blue"], [35, 23, "bt_purp"], [35, 27, "dojo_blue"],
        [27, 9, "dojo_blue"], [35, 9, "bt_purp"]
      ]),
      crystals: pts(17, 15, 25, 22, 29, 24, 27, 4),
      pillars: pts(11, 3, 15, 3, 29, 4, 33, 4),
      braziers: pts(18, 18, 22, 18, 29, 9, 33, 9),
      lanterns: pts(5, 26, 9, 26, 5, 11, 9, 11, 29, 23, 33, 23),
      banners: pts(17, 17, 23, 17),
      props: tk([
        [18, 22, "astral_urn"], [22, 22, "star_shard"],
        [30, 27, "glow_mushroom"], [34, 25, "purp_mushroom"],
        [7, 25, "glow_mushroom"], [7, 15, "purp_mushroom"],
        [9, 4, "glow_mushroom"], [25, 18, "glow_mushroom"]
      ]),
      signs: [{ x: 18, y: 24, text: "N : Degrés · NE : Portail Jardins (Île 2)" }]
    }, [...passages, ...chests, ...pois, campSpot, { x: startX, y: startY }]);

    clearGrassUnderDecors(g, lm, chests, pois, [campSpot]);
    // Sécurité absolue : zéro herbe sur la place centrale 7×7, le socle portail NE 5×5 et leurs bordures
    for (let y = 17; y <= 23; y++) for (let x = 17; x <= 23; x++) if (g[y][x] === T_GRASS) g[y][x] = T_FLOOR;
    for (let y = 5; y <= 9; y++) for (let x = 29; x <= 33; x++) if (g[y][x] === T_GRASS) g[y][x] = T_FLOOR;

    return makeResult(2, g, startX, startY, {
      campSpot, chestSpots: chests, poiSpots: pois, passages, patrolCount: 3, levelShift: 1, sectorProgress: 0.22, landmarks: lm
    });
  }

  /* === Z3 — DEGRÉS CÉLESTES (40×40, Île 2 Entrée Sud & Miniboss) === */
  function buildZ3() {
    const g = createGrid(SIZES[3], T_HAZARD), passages = [], chests = [], pois = [];
    // 3 paliers flottants autour d'un îlot octogonal du gardien relié par 4 ponts de cristal
    fillEllipse(g, 20, 33, 14.5, 4.8, T_FLOOR); // Terrasse basse Sud (entrées Z1 & Z2)
    fillEllipse(g, 20, 20, 6.2, 5.8, T_FLOOR);  // Îlot octogonal du gardien (miniboss)
    fillRect(g, 16, 16, 24, 24, T_FLOOR);
    fillEllipse(g, 6, 20, 4.8, 5.4, T_FLOOR);   // Aile Ouest (vers Z4)
    fillEllipse(g, 34, 20, 4.8, 5.4, T_FLOOR);  // Aile Est (vers Z5)
    fillEllipse(g, 20, 7, 11.8, 4.8, T_FLOOR);  // Terrasse haute Nord (vers Z6)
    // Touches de flore (parterres symétriques dégagés des allées et décors)
    fillRect(g, 13, 7, 15, 8, T_GRASS);
    fillRect(g, 25, 7, 27, 8, T_GRASS);
    fillRect(g, 14, 30, 16, 30, T_GRASS);
    fillRect(g, 24, 30, 26, 30, T_GRASS);
    fillRect(g, 32, 16, 34, 17, T_GRASS);
    fillRect(g, 32, 23, 34, 24, T_GRASS);
    // Quatre ponts de cristal cardinaux + liaisons latérales symétriques
    drawPath(g, [[20, 38], [20, 1]], 3, T_PATH, true);
    drawPath(g, [[1, 20], [38, 20]], 3, T_PATH, true);
    drawPath(g, [[31, 38], [31, 33], [20, 33]], 3, T_PATH, true);
    drawPath(g, [[6, 25], [6, 32], [13, 32]], 2, T_PATH, true);
    drawPath(g, [[33, 25], [33, 32], [27, 32]], 2, T_PATH, true);
    // Paliers propres aux pieds des 2 passerelles latérales (zéro coin en escalier)
    g[31][6] = T_PATH; g[31][7] = T_PATH;
    g[31][33] = T_PATH; g[31][34] = T_PATH;
    g[32][34] = T_PATH;
    cleanHazardSpecks(g);

    ensurePassage(g, passages, { id: "s_z3_to_z1", axis: "x", x: Z3_S_TO_Z1.x, y: Z3_S_TO_Z1.y, approachDy: -1, target: 1, dir: "prev", kind: "bridge", label: "🏛️ Allée des Colonnes", destX: Z1_N_TO_Z3.x, destY: Z1_N_TO_Z3.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "s_z3_to_z2", axis: "x", x: Z3_SE_TO_Z2.x, y: Z3_SE_TO_Z2.y, approachDy: -1, target: 2, dir: "prev", kind: "bridge", label: "🌳 Bosquet d'Azur", destX: Z2_N_TO_Z3.x, destY: Z2_N_TO_Z3.y + 2, destDir: "down" });
    ensurePassage(g, passages, { id: "s_z3_to_z4", axis: "y", x: Z3_W_TO_Z4.x, y: Z3_W_TO_Z4.y, approachDx: 1, target: 4, dir: "next", kind: "bridge", label: "🌌 Voûtes Astrales", destX: Z4_NE_TO_Z3.x - 2, destY: Z4_NE_TO_Z3.y, destDir: "left" });
    ensurePassage(g, passages, { id: "s_z3_to_z5", axis: "y", x: Z3_E_TO_Z5.x, y: Z3_E_TO_Z5.y, approachDx: -1, target: 5, dir: "next", kind: "bridge", label: "🌺 Jardins Suspendus", destX: Z5_W_TO_Z3.x + 2, destY: Z5_W_TO_Z3.y, destDir: "right" });
    ensurePassage(g, passages, { id: "s_z3_to_z6", axis: "x", x: Z3_N_TO_Z6.x, y: Z3_N_TO_Z6.y, approachDy: 1, target: 6, dir: "next", kind: "bridge", label: "🪞 Bassin des Étoiles", destX: Z6_S_TO_Z3.x, destY: Z6_S_TO_Z3.y - 2, destDir: "up" });
    sealVoidBorder(g, passages);

    const startX = 20, startY = 34, minibossSpot = { x: 20, y: 20 }, guardianChestSpot = { x: 23, y: 18 };
    placeChest(chests, 8, 34); placeChest(chests, 29, 6); placeChest(chests, 11, 6);
    placePoi(pois, 15, 32, "stele"); placePoi(pois, 25, 9, "shrine");

    const lm = sanitizeLandmarks(g, {
      bridges: collectBridgeSpans(g, "crystal"),
      runeCircles: [{ x: 20, y: 20, r: 52, style: "gold" }],
      stairs: [box(19, 3, 21, 5, { style: "astral" }), box(19, 9, 21, 11, { style: "astral" }), box(19, 29, 21, 31, { style: "astral" })],
      pillars: pts(16, 16, 24, 16, 16, 24, 24, 24, 16, 5, 24, 5, 16, 35, 24, 35),
      obelisks: pts(12, 31, 28, 31, 12, 9, 28, 9),
      statues: tk([[17, 10, "celestial"], [23, 10, "celestial"]]),
      trees: tk([[4, 17, "dojo_blue"], [36, 17, "dojo_blue"], [10, 34, "dojo_blue"]]),
      crystals: pts(15, 18, 25, 18, 15, 22, 25, 22, 4, 23, 36, 23),
      braziers: pts(17, 17, 23, 17, 17, 23, 23, 23, 18, 6, 22, 6, 4, 18, 36, 18),
      banners: pts(18, 31, 22, 31, 18, 8, 22, 8),
      props: tk([[14, 35, "astral_urn"], [26, 35, "astral_urn"], [13, 5, "astral_urn"], [27, 5, "celestial_sundial"]]),
      signs: [{ x: 23, y: 34, text: "O : Voûtes · E : Jardins · N : Bassin Miroir" }]
    }, [...passages, ...chests, ...pois, minibossSpot, guardianChestSpot, { x: startX, y: startY }]);
    clearGrassUnderDecors(g, lm, chests, pois, [minibossSpot, guardianChestSpot, { x: startX, y: startY }]);

    return makeResult(3, g, startX, startY, {
      minibossSpot, guardianChestSpot, chestSpots: chests, poiSpots: pois, passages, patrolCount: 4, levelShift: 2, sectorProgress: 0.31, landmarks: lm
    });
  }

  /* === Z4 — VOÛTES ASTRALES (36×36, Île 2 Aile Ouest — Temple des Rêves) === */
  function buildZ4() {
    const g = createGrid(SIZES[4], T_HAZARD), passages = [], chests = [], pois = [];
    // Temple des Rêves symétrique flottant dans le vide violet (zero pics solitaires, 5 ponts droits)
    fillRect(g, 13, 12, 23, 24, T_FLOOR); fillRect(g, 12, 13, 24, 23, T_FLOOR); // Nef centrale octogonale (18,18)
    fillRect(g, 14, 3, 22, 8, T_FLOOR);   fillRect(g, 15, 2, 21, 9, T_FLOOR);   // Seuil Nord (vers Z6)
    fillRect(g, 4, 15, 8, 21, T_FLOOR);   fillRect(g, 5, 14, 7, 22, T_FLOOR);   // Balcon Ouest (Trésor)
    fillRect(g, 15, 27, 21, 32, T_FLOOR); fillRect(g, 14, 28, 22, 31, T_FLOOR); // Balcon Sud (Trésor)
    fillRect(g, 28, 11, 33, 17, T_FLOOR); fillRect(g, 29, 10, 32, 16, T_FLOOR); // Aile Est (vers Z3)
    fillRect(g, 26, 23, 32, 29, T_FLOOR); fillRect(g, 25, 24, 33, 28, T_FLOOR); fillRect(g, 27, 22, 31, 30, T_FLOOR); // Îlot Portail SE octogonal (29,26)

    // 5 ponts de cristal strictement rectangulaires (balustrades uniquement sur le vide)
    fillRect(g, 17, 10, 19, 11, T_BRIDGE); // Pont Nord (Nef ↔ Seuil Z6)
    fillRect(g, 9, 17, 11, 19, T_BRIDGE);  // Pont Ouest (Nef ↔ Balcon Ouest)
    fillRect(g, 17, 25, 19, 26, T_BRIDGE); // Pont Sud (Nef ↔ Balcon Sud)
    fillRect(g, 25, 13, 27, 15, T_BRIDGE); // Pont Est (Nef ↔ Aile Z3)
    fillRect(g, 28, 18, 30, 21, T_BRIDGE); // Pont SE (Portail Z1 ↔ Aile Z3)

    // Allées cérémonielles de marbre argent-bleu & parvis sanctuaire
    fillRect(g, 17, 1, 19, 9, T_PATH);     // Allée Nord → Z6
    fillRect(g, 17, 12, 19, 24, T_PATH);   // Axe Nord-Sud de la Nef
    fillRect(g, 12, 17, 24, 19, T_PATH);   // Axe Est-Ouest de la Nef
    fillRect(g, 15, 15, 21, 21, T_PATH);   // Cœur sacré 7×7 de la Nef
    fillRect(g, 17, 27, 19, 31, T_PATH);   // Allée Balcon Sud
    fillRect(g, 5, 17, 8, 19, T_PATH);     // Allée Balcon Ouest
    fillRect(g, 20, 13, 24, 15, T_PATH);   // Embranchement Nef → Pont Est
    fillRect(g, 28, 13, 34, 15, T_PATH);   // Aile Est → passage Z3
    fillRect(g, 28, 15, 30, 17, T_PATH);   // Descente vers Pont SE
    fillRect(g, 28, 22, 30, 24, T_PATH);   // Arrivée Pont SE → Portail
    fillRect(g, 27, 24, 31, 28, T_PATH);   // Parvis du Portail SE 5×5

    // Deux jardinières symétriques bordées de pierre (aucune herbe parasite sur les dalles)
    fillRect(g, 13, 21, 14, 22, T_GRASS);
    fillRect(g, 22, 21, 23, 22, T_GRASS);
    cleanHazardSpecks(g);

    placeAstralPortal(g, passages, { id: "s_portal_z4_z1", x: Z4_E_TO_Z1.x, y: Z4_E_TO_Z1.y, approachDx: -1, target: 1, dir: "prev", label: "🏛️ Portail : Allée des Colonnes", destX: 8, destY: 20, destDir: "right" });
    ensurePassage(g, passages, { id: "s_z4_to_z3", axis: "y", x: Z4_NE_TO_Z3.x, y: Z4_NE_TO_Z3.y, approachDx: -1, target: 3, dir: "next", kind: "bridge", label: "🪜 Degrés Célestes", destX: Z3_W_TO_Z4.x + 2, destY: Z3_W_TO_Z4.y, destDir: "right" });
    ensurePassage(g, passages, { id: "s_z4_to_z6", axis: "x", x: Z4_N_TO_Z6.x, y: Z4_N_TO_Z6.y, approachDy: 1, target: 6, dir: "next", kind: "bridge", label: "🪞 Bassin des Étoiles", destX: Z6_SW_TO_Z4.x, destY: Z6_SW_TO_Z4.y - 2, destDir: "up" });
    sealVoidBorder(g, passages);

    const startX = 26, startY = 26;
    placeChest(chests, 5, 16); placeChest(chests, 18, 31); placeChest(chests, 14, 13);
    placePoi(pois, 18, 16, "stele"); placePoi(pois, 23, 19, "shrine");

    const lm = sanitizeLandmarks(g, {
      bridges: collectBridgeSpans(g, "crystal"),
      runeCircles: [{ x: 18, y: 18, r: 58, style: "violet" }],
      stairs: [box(17, 5, 19, 7, { style: "astral" })],
      pillars: pts(13, 12, 23, 12, 16, 2, 20, 2, 15, 29, 21, 29, 29, 11, 32, 11),
      obelisks: pts(13, 16, 23, 16, 13, 20),
      statues: tk([[16, 5, "throne"], [20, 5, "throne"], [15, 13, "dreamer"], [21, 13, "dreamer"]]),
      crystals: pts(5, 20, 7, 20, 16, 30, 20, 30, 32, 17, 26, 24, 32, 24, 26, 28, 32, 28),
      braziers: pts(16, 16, 20, 16, 16, 20, 20, 20, 27, 24, 31, 24, 27, 28, 31, 28, 16, 8, 20, 8, 33, 12, 33, 16),
      lanterns: pts(8, 16, 8, 20, 16, 24, 20, 24, 27, 22, 31, 22, 31, 16, 16, 28, 20, 28),
      banners: pts(15, 3, 21, 3, 16, 12, 20, 12),
      props: tk([[15, 15, "ether_basin"], [21, 15, "ether_basin"], [15, 21, "ether_basin"], [21, 21, "ether_basin"], [29, 12, "ether_basin"], [32, 12, "ether_basin"], [6, 15, "astral_urn"], [6, 21, "astral_urn"], [15, 31, "astral_urn"], [21, 31, "astral_urn"], [15, 23, "glow_mushroom"], [21, 23, "glow_mushroom"]])
    }, [...passages, ...chests, ...pois, { x: startX, y: startY }]);
    clearGrassUnderDecors(g, lm, chests, pois, [{ x: startX, y: startY }]);

    return makeResult(4, g, startX, startY, {
      chestSpots: chests, poiSpots: pois, passages, patrolCount: 3, levelShift: 2, sectorProgress: 0.40, landmarks: lm
    });
  }

  /* === Z5 — JARDINS SUSPENDUS (38×38, Île 2 Aile Est) === */
  function buildZ5() {
    const g = createGrid(SIZES[5], T_HAZARD), passages = [], chests = [], pois = [];
    // 6 îlots octogonaux symétriques aux bords francs (zéro pic solitaire)
    fillRect(g, 5, 28, 13, 34, T_FLOOR); fillRect(g, 6, 27, 12, 35, T_FLOOR);   // SO (portail retour Île 1 Z2)
    fillRect(g, 1, 16, 10, 24, T_FLOOR); fillRect(g, 2, 15, 9, 24, T_FLOOR);    // Ouest (pont vers Z3)
    fillRect(g, 14, 15, 26, 24, T_FLOOR); fillRect(g, 15, 14, 25, 24, T_FLOOR); // Cœur des Jardins d'Or (20,20)
    fillRect(g, 15, 3, 25, 9, T_FLOOR); fillRect(g, 16, 2, 24, 9, T_FLOOR);     // Nord (portail vers Île 3 Z7)
    fillRect(g, 30, 14, 35, 24, T_FLOOR); fillRect(g, 30, 15, 36, 23, T_FLOOR); // Est (îlot belvédère)
    fillRect(g, 23, 28, 34, 34, T_FLOOR); fillRect(g, 24, 27, 33, 35, T_FLOOR); // SE (îlot jardin trésor)

    // 6 ponts strictement droits et rectangulaires (3 cases de large, zéro L-shape)
    fillRect(g, 8, 25, 10, 26, T_BRIDGE);   // SO ↔ Ouest
    fillRect(g, 11, 19, 13, 21, T_BRIDGE);  // Ouest ↔ Cœur
    fillRect(g, 19, 10, 21, 13, T_BRIDGE);  // Cœur ↔ Nord
    fillRect(g, 27, 19, 29, 21, T_BRIDGE);  // Cœur ↔ Est
    fillRect(g, 31, 25, 33, 26, T_BRIDGE);  // Est ↔ SE
    fillRect(g, 14, 30, 22, 32, T_BRIDGE);  // Grand pont Sud SO ↔ SE

    // Allées de marbre doré + 2 socles de portails 5×5 + parvis central 7×7 de la fontaine
    fillRect(g, 7, 29, 11, 33, T_PATH);     // Socle 5×5 Portail SO (9,31)
    fillRect(g, 8, 27, 10, 28, T_PATH);     // Accès Nord du socle SO
    fillRect(g, 12, 30, 13, 32, T_PATH);    // Accès Est du socle SO → grand pont Sud
    fillRect(g, 1, 19, 10, 21, T_PATH);     // Promenade Ouest → passage Z3
    fillRect(g, 8, 22, 10, 24, T_PATH);     // Embranchement Ouest → pont SO
    fillRect(g, 17, 17, 23, 23, T_PATH);    // Parvis royal 7×7 (Fontaine centrale 20,20)
    fillRect(g, 19, 14, 21, 16, T_PATH);    // Allée Nord du parvis
    fillRect(g, 14, 19, 16, 21, T_PATH);    // Allée Ouest du parvis
    fillRect(g, 24, 19, 26, 21, T_PATH);    // Allée Est du parvis
    fillRect(g, 18, 4, 22, 8, T_PATH);      // Socle 5×5 Portail N (20,6)
    fillRect(g, 19, 9, 21, 9, T_PATH);      // Palier Sud du socle N
    fillRect(g, 30, 19, 34, 21, T_PATH);    // Promenade Est
    fillRect(g, 31, 22, 33, 24, T_PATH);    // Embranchement Est → pont SE
    fillRect(g, 23, 30, 33, 32, T_PATH);    // Promenade SE
    fillRect(g, 31, 27, 33, 29, T_PATH);    // Embranchement SE → pont Est

    // Massifs d'herbe haute turquoise/émeraude (strictement hors allées, ponts et portails)
    fillRect(g, 15, 15, 16, 17, T_GRASS); fillRect(g, 24, 15, 25, 17, T_GRASS);
    fillRect(g, 15, 22, 16, 24, T_GRASS); fillRect(g, 24, 22, 25, 24, T_GRASS);
    fillRect(g, 3, 16, 6, 17, T_GRASS);   fillRect(g, 3, 23, 6, 23, T_GRASS);
    fillRect(g, 31, 15, 32, 17, T_GRASS); fillRect(g, 35, 17, 35, 21, T_GRASS);
    fillRect(g, 24, 28, 28, 29, T_GRASS); fillRect(g, 25, 33, 28, 34, T_GRASS);
    cleanHazardSpecks(g);

    placeAstralPortal(g, passages, { id: "s_portal_z5_z2", x: Z5_SW_TO_Z2.x, y: Z5_SW_TO_Z2.y, approachDy: -1, target: 2, dir: "prev", label: "🌳 Portail : Bosquet d'Azur", destX: 31, destY: 9, destDir: "down" });
    ensurePassage(g, passages, { id: "s_z5_to_z3", axis: "y", x: Z5_W_TO_Z3.x, y: Z5_W_TO_Z3.y, approachDx: 1, target: 3, dir: "prev", kind: "bridge", label: "🪜 Degrés Célestes", destX: Z3_E_TO_Z5.x - 2, destY: Z3_E_TO_Z5.y, destDir: "left" });
    placeAstralPortal(g, passages, { id: "s_portal_z5_z7", x: Z5_N_TO_Z7.x, y: Z5_N_TO_Z7.y, approachDy: 1, target: 7, dir: "next", label: "☀️ Portail : Cloître Solaire", destX: 19, destY: 29, destDir: "up" });
    sealVoidBorder(g, passages);

    const startX = 9, startY = 28;
    placeChest(chests, 34, 15); placeChest(chests, 30, 34); placeChest(chests, 16, 6);
    placePoi(pois, 20, 15, "shrine"); placePoi(pois, 6, 22, "stele");

    const lm = sanitizeLandmarks(g, {
      bridges: collectBridgeSpans(g, "crystal"),
      runeCircles: [{ x: 20, y: 20, r: 58, style: "gold" }],
      trees: tk([
        [5, 29, "bt_blue"], [13, 34, "bt_purp"], [5, 33, "dojo_blue"],
        [2, 16, "dojo_blue"], [8, 16, "bt_blue"], [2, 23, "bt_purp"],
        [14, 16, "bt_blue"], [26, 16, "bt_purp"], [14, 23, "bt_purp"], [26, 23, "bt_blue"], [18, 24, "dojo_blue"], [22, 24, "dojo_blue"],
        [16, 3, "bt_purp"], [24, 3, "bt_blue"], [24, 8, "dojo_blue"],
        [31, 14, "dojo_blue"], [35, 23, "bt_purp"],
        [24, 27, "bt_blue"], [34, 33, "dojo_blue"], [24, 34, "bt_purp"]
      ]),
      crystals: pts(4, 16, 4, 23, 15, 15, 25, 15, 15, 7, 25, 7, 32, 16, 35, 17, 27, 28, 32, 34),
      pillars: pts(17, 4, 23, 4, 17, 8, 23, 8, 17, 17, 23, 17, 17, 23, 23, 23),
      statues: tk([[18, 15, "solar"], [22, 15, "solar"], [35, 20, "solar"]]),
      braziers: pts(7, 29, 11, 29, 7, 33, 11, 33, 18, 4, 22, 4, 18, 8, 22, 8, 18, 18, 22, 18, 18, 22, 22, 22),
      lanterns: pts(7, 27, 11, 27, 3, 18, 3, 22, 16, 24, 24, 24, 30, 18, 30, 22, 28, 33, 32, 33),
      banners: pts(18, 14, 22, 14, 13, 29, 13, 33),
      props: tk([
        [5, 17, "amber_mushroom"], [5, 22, "glow_mushroom"],
        [15, 24, "purp_mushroom"], [25, 24, "glow_mushroom"],
        [15, 18, "astral_urn"], [25, 18, "astral_urn"],
        [16, 8, "amber_mushroom"], [24, 6, "celestial_sundial"],
        [31, 17, "glow_mushroom"], [33, 17, "amber_mushroom"],
        [25, 29, "glow_mushroom"], [27, 34, "purp_mushroom"], [28, 28, "celestial_sundial"]
      ]),
      signs: [{ x: 16, y: 22, text: "N : Portail Île 3 · O : Degrés" }]
    }, [...passages, ...chests, ...pois, { x: startX, y: startY }, { x: 20, y: 20 }]);
    clearGrassUnderDecors(g, lm, chests, pois, [{ x: startX, y: startY }, { x: 20, y: 20 }]);
    // Sécurité absolue : zéro herbe sur les 2 socles de portails 5×5, le parvis central 7×7 ou toute allée
    for (let y = 1; y < SIZES[5] - 1; y++) for (let x = 1; x < SIZES[5] - 1; x++) {
      if (g[y][x] !== T_GRASS) continue;
      if ((x >= 7 && x <= 11 && y >= 29 && y <= 33) || (x >= 18 && x <= 22 && y >= 4 && y <= 8) || (x >= 17 && x <= 23 && y >= 17 && y <= 23)) g[y][x] = T_FLOOR;
    }

    return makeResult(5, g, startX, startY, {
      chestSpots: chests, poiSpots: pois, passages, patrolCount: 3, levelShift: 3, sectorProgress: 0.49, landmarks: lm
    });
  }

  /* === STUBS MARCHABLES Z6..Z11 (remplacés par biome_sanctuaire_ext.js) === */
  function buildZ6() {
    const N = SIZES[6], g = createGrid(N, T_HAZARD), p = [];
    fillEllipse(g, 19, 19, 7, 6.5, T_FLOOR); fillRect(g, 6, 31, 25, 36, T_FLOOR); fillRect(g, 14, 1, 24, 6, T_FLOOR); fillRect(g, 29, 16, 35, 22, T_FLOOR);
    drawPath(g, [[9, 36], [9, 32], [19, 32], [19, 1]], 3, T_PATH, true); drawPath(g, [[19, 19], [32, 19]], 3, T_PATH, true);
    ensurePassage(g, p, { id: "s_z6_bridge_z4", axis: "x", x: Z6_SW_TO_Z4.x, y: Z6_SW_TO_Z4.y, approachDy: -1, target: 4, dir: "prev", kind: "bridge", label: "🌌 Voûtes Astrales", destX: Z4_N_TO_Z6.x, destY: Z4_N_TO_Z6.y + 2, destDir: "down" });
    ensurePassage(g, p, { id: "s_z6_to_z3", axis: "x", x: Z6_S_TO_Z3.x, y: Z6_S_TO_Z3.y, approachDy: -1, target: 3, dir: "prev", kind: "bridge", label: "🪜 Degrés Célestes", destX: Z3_N_TO_Z6.x, destY: Z3_N_TO_Z6.y + 2, destDir: "down" });
    placeAstralPortal(g, p, { id: "s_portal_z6_z7", x: Z6_E_TO_Z7.x, y: Z6_E_TO_Z7.y, approachDx: -1, target: 7, dir: "next", label: "☀️ Portail : Cloître Solaire", destX: 8, destY: 19, destDir: "right" });
    ensurePassage(g, p, { id: "s_z6_to_z8", axis: "x", x: Z6_N_TO_Z8.x, y: Z6_N_TO_Z8.y, approachDy: 1, target: 8, dir: "next", kind: "bridge", label: "🌉 Pont de l'Éther", destX: Z8_S_TO_Z6.x, destY: Z8_S_TO_Z6.y - 2, destDir: "up" });
    sealVoidBorder(g, p);
    return makeResult(6, g, 19, 33, { chestSpots: pts(15, 18, 23, 18), poiSpots: [{ x: 19, y: 15, type: "shrine" }], passages: p, patrolCount: 3, levelShift: 3, sectorProgress: 0.58, allowForgeShard: true, landmarks: { stub: true } });
  }
  function buildZ7() {
    const N = SIZES[7], g = createGrid(N, T_HAZARD), p = [];
    fillEllipse(g, 19, 19, 10, 10, T_FLOOR); fillRect(g, 15, 28, 23, 34, T_FLOOR); fillRect(g, 3, 15, 9, 23, T_FLOOR); fillRect(g, 15, 1, 33, 6, T_FLOOR);
    drawPath(g, [[19, 31], [19, 1]], 3, T_PATH, true); drawPath(g, [[6, 19], [28, 19]], 3, T_PATH, true); drawPath(g, [[19, 10], [30, 10], [30, 1]], 3, T_PATH, true);
    placeAstralPortal(g, p, { id: "s_portal_z7_z5", x: Z7_S_TO_Z5.x, y: Z7_S_TO_Z5.y, approachDy: -1, target: 5, dir: "prev", label: "🌺 Portail : Jardins Suspendus", destX: 20, destY: 8, destDir: "down" });
    placeAstralPortal(g, p, { id: "s_portal_z7_z6", x: Z7_W_TO_Z6.x, y: Z7_W_TO_Z6.y, approachDx: 1, target: 6, dir: "prev", label: "🪞 Portail : Bassin des Étoiles", destX: 30, destY: 19, destDir: "left" });
    ensurePassage(g, p, { id: "s_z7_to_z8", axis: "x", x: Z7_N_TO_Z8.x, y: Z7_N_TO_Z8.y, approachDy: 1, target: 8, dir: "next", kind: "bridge", label: "🌉 Pont de l'Éther", destX: Z8_SE_TO_Z7.x, destY: Z8_SE_TO_Z7.y - 2, destDir: "up" });
    ensurePassage(g, p, { id: "s_z7_to_z9", axis: "x", x: Z7_NE_TO_Z9.x, y: Z7_NE_TO_Z9.y, approachDy: 1, target: 9, dir: "next", kind: "bridge", label: "✨ Vestibule des Astres", destX: Z9_SW_TO_Z7.x, destY: Z9_SW_TO_Z7.y - 2, destDir: "up" });
    sealVoidBorder(g, p);
    return makeResult(7, g, 19, 28, { campSpot: { x: 15, y: 24 }, chestSpots: pts(14, 14, 24, 14), poiSpots: [{ x: 19, y: 16, type: "shrine" }], passages: p, patrolCount: 3, levelShift: 4, sectorProgress: 0.67, allowForgeShard: true, landmarks: { stub: true } });
  }
  function buildZ8() {
    const N = SIZES[8], g = createGrid(N, T_HAZARD), p = [];
    fillRect(g, 11, 29, 32, 36, T_FLOOR); fillRect(g, 13, 1, 25, 8, T_FLOOR); fillRect(g, 13, 13, 25, 21, T_FLOOR);
    drawPath(g, [[16, 36], [16, 31], [19, 31], [19, 1]], 3, T_PATH, true); drawPath(g, [[28, 36], [28, 31], [19, 31]], 3, T_PATH, true);
    ensurePassage(g, p, { id: "s_z8_to_z6", axis: "x", x: Z8_S_TO_Z6.x, y: Z8_S_TO_Z6.y, approachDy: -1, target: 6, dir: "prev", kind: "bridge", label: "🪞 Bassin des Étoiles", destX: Z6_N_TO_Z8.x, destY: Z6_N_TO_Z8.y + 2, destDir: "down" });
    ensurePassage(g, p, { id: "s_z8_to_z7", axis: "x", x: Z8_SE_TO_Z7.x, y: Z8_SE_TO_Z7.y, approachDy: -1, target: 7, dir: "prev", kind: "bridge", label: "☀️ Cloître Solaire", destX: Z7_N_TO_Z8.x, destY: Z7_N_TO_Z8.y + 2, destDir: "down" });
    ensurePassage(g, p, { id: "s_z8_to_z9", axis: "x", x: Z8_N_TO_Z9.x, y: Z8_N_TO_Z9.y, approachDy: 1, target: 9, dir: "next", kind: "bridge", label: "✨ Vestibule des Astres", destX: Z9_S_TO_Z8.x, destY: Z9_S_TO_Z8.y - 2, destDir: "up" });
    sealVoidBorder(g, p);
    return makeResult(8, g, 19, 32, { chestSpots: pts(16, 18, 22, 18), poiSpots: [{ x: 19, y: 15, type: "stele" }], passages: p, patrolCount: 3, levelShift: 4, sectorProgress: 0.77, allowForgeShard: true, landmarks: { stub: true } });
  }
  function buildZ9() {
    const N = SIZES[9], g = createGrid(N, T_HAZARD), p = [];
    fillRect(g, 11, 1, 27, 34, T_FLOOR);
    drawPath(g, [[15, 34], [15, 22], [18, 22], [18, 1]], 3, T_PATH, true); drawPath(g, [[25, 34], [25, 22], [18, 22]], 3, T_PATH, true);
    ensurePassage(g, p, { id: "s_z9_to_z8", axis: "x", x: Z9_S_TO_Z8.x, y: Z9_S_TO_Z8.y, approachDy: -1, target: 8, dir: "prev", kind: "bridge", label: "🌉 Pont de l'Éther", destX: Z8_N_TO_Z9.x, destY: Z8_N_TO_Z9.y + 2, destDir: "down" });
    ensurePassage(g, p, { id: "s_z9_to_z7", axis: "x", x: Z9_SW_TO_Z7.x, y: Z9_SW_TO_Z7.y, approachDy: -1, target: 7, dir: "prev", kind: "bridge", label: "☀️ Cloître Solaire", destX: Z7_NE_TO_Z9.x, destY: Z7_NE_TO_Z9.y + 2, destDir: "down" });
    ensurePassage(g, p, { id: "s_z9_to_z11", axis: "x", x: Z9_N_TO_Z11.x, y: Z9_N_TO_Z11.y, approachDy: 1, target: 11, dir: "next", kind: "boss_gate", label: "👁️ Cœur d'Éther", destX: Z11_S_TO_Z9.x, destY: Z11_S_TO_Z9.y - 2, destDir: "up" });
    sealVoidBorder(g, p, [[15, 0], [16, 0], [17, 0], [18, 0], [19, 0], [20, 0], [21, 0]]);
    return makeResult(9, g, 18, 30, { chestSpots: pts(12, 12, 24, 12), poiSpots: [{ x: 18, y: 12, type: "shrine" }], passages: p, patrolCount: 3, levelShift: 5, sectorProgress: 0.88, allowForgeShard: true, landmarks: { stub: true } });
  }
  function buildZ10() {
    const g = createGrid(SIZES[10], T_WALL), p = [];
    fillRect(g, 2, 3, 19, 19, T_FLOOR); fillRect(g, 9, 6, 11, 19, T_PATH); sealBorder(g);
    ensurePassage(g, p, { id: "s_z10_to_z1", axis: "x", x: Z10_EXIT.x, y: Z10_EXIT.y, approachDy: -1, width: 2, target: 1, dir: "prev", kind: "door_exit", label: "🏛️ Allée des Colonnes", destX: Z1_OBS.x, destY: Z1_OBS.y + 2, destDir: "down" });
    return makeResult(10, g, 10, 17, {
      chestSpots: pts(4, 6, 17, 6), poiSpots: [{ x: 10, y: 8, type: "stele" }], passages: p, patrolCount: 0, levelShift: 1, sectorProgress: 0.18,
      landmarks: { stub: true, room: box(2, 3, 19, 19), npcSpots: [
        { id: "oracle_aeliana", name: "Oracle Aeliana", role: "oracle", x: 7, y: 9, dir: "down" },
        { id: "gardien_lyros", name: "Gardien Lyros", role: "guardian", x: 15, y: 11, dir: "left" }
      ] }
    });
  }
  function buildZ11() {
    const N = SIZES[11], g = createGrid(N, T_HAZARD), p = [];
    fillEllipse(g, 15, 13, 9.5, 8.6, T_FLOOR); fillRect(g, 12, 26, 18, 30, T_FLOOR);
    drawPath(g, [[15, 30], [15, 13]], 3, T_PATH, true); fillEllipse(g, 15, 13, 4, 3.8, T_PATH);
    ensurePassage(g, p, { id: "s_z11_to_z9", axis: "x", x: Z11_S_TO_Z9.x, y: Z11_S_TO_Z9.y, approachDy: -1, target: 9, dir: "prev", kind: "boss_gate", label: "✨ Vestibule des Astres", destX: Z9_N_TO_Z11.x, destY: Z9_N_TO_Z11.y + 2, destDir: "down" });
    sealVoidBorder(g, p, [[14, 31], [15, 31], [16, 31]]);
    return makeResult(11, g, 15, 27, { hasBoss: true, bossX: 15, bossY: 13, chestSpots: pts(8, 13, 22, 13), poiSpots: [{ x: 11, y: 17, type: "stele" }], passages: p, patrolCount: 0, levelShift: 5, sectorProgress: 1, allowForgeShard: true, landmarks: { stub: true, altarSpot: { x: 15, y: 13 } } });
  }

  const BUILDERS = [buildZ0, buildZ1, buildZ2, buildZ3, buildZ4, buildZ5, buildZ6, buildZ7, buildZ8, buildZ9, buildZ10, buildZ11];
  const findSubzoneAt = (i, x, y) => {
    const l = SUBZONES[i | 0] || SUBZONES[0];
    return l.find(s => x >= s.bounds.x0 && x <= s.bounds.x1 && y >= s.bounds.y0 && y <= s.bounds.y1) || l[l.length - 1] || null;
  };
  const buildArea = i => (BUILDERS[i | 0] || BUILDERS[0])();

  window._WE._sanctuaireBuildHelpers = Object.assign({
    BUILDERS, SUBZONES, SIZES, SANCTUAIRE_AREAS,
    createGrid, inB, setT, fillRect, drawCircle, fillEllipse,
    drawThickLine, drawPath, sealBorder, sealVoidBorder, cleanCliffContours, cleanHazardSpecks,
    protectRect, ensurePassage, placeAstralPortal, collectBridgeSpans, isSafeDecorTile,
    filterDecorList, sanitizeLandmarks, clearGrassUnderDecors, placeChest, placePoi, ensureReachable, makeResult
  }, COORDS);

  window._WE.CONNECTED_BIOMES.sanctuaire = Object.assign({
    zoneId: "sanctuaire", areas: SANCTUAIRE_AREAS, buildArea, findSubzoneAt
  }, COORDS);
})();
