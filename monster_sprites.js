/* ============================================================================
 * SYNTHÈSE ARENA — monster_sprites.js (V1.4.2 — Lot E6 : Netteté HD pixel-art Scale2x 104×120)
 * Socle central de gestion des spritesheets monstres (Phase 2A : Evolving Creatures)
 * - Registre manifeste anti-404 (MONSTER_SPRITE_MANIFEST vide par défaut)
 * - Résolution hiérarchique : espèce+stade+Shiny -> espèce+stade+filtre -> archétype -> null
 * - Cache LRU borné (72 entrées) + machine d'états (idle | loading | ready | error)
 * - Préchargement asynchrone hors-RAF + pré-cuisson offscreen flashWhite hors-RAF
 * - Netteté pixel-art, cadrage proportionnel, ombre au sol, aura S/SS & éclat Shiny
 * - API drawToCanvas(...) & renderDomMarkup(...) 100 % rétrocompatible (fallback intact)
 * ============================================================================ */
(function (global) {
  "use strict";

  const VERSION = "1.4.2";
  const MAX_CACHE = 72;
  const DEFAULT_FPS = 6;
  const DEFAULT_PIVOT_X = 0.5;
  const DEFAULT_PIVOT_Y = 1.0;
  const MAX_CONCURRENT_LOADS = 6;
  const SHINY_CSS_FILTER = "hue-rotate(42deg) saturate(1.34) brightness(1.12) contrast(1.06) drop-shadow(0 0 3px rgba(253, 224, 71, 0.85)) drop-shadow(0 0 1px rgba(103, 232, 249, 0.65))";
  const SHINY_AURA_ONLY_FILTER = "brightness(1.06) contrast(1.04) drop-shadow(0 0 3px rgba(253, 224, 71, 0.82)) drop-shadow(0 0 1px rgba(103, 232, 249, 0.60))";
  const EVO1_CSS_FILTER = "hue-rotate(-14deg) saturate(1.22) brightness(1.05) drop-shadow(0 0 3px rgba(34, 211, 238, 0.84))";
  const EVO2_CSS_FILTER = "sepia(0.22) saturate(1.42) brightness(1.09) contrast(1.05) drop-shadow(0 0 4px rgba(250, 204, 21, 0.90))";
  const EVO1_SHINY_CSS_FILTER = "hue-rotate(42deg) saturate(1.40) brightness(1.14) contrast(1.06) drop-shadow(0 0 3px rgba(34, 211, 238, 0.88)) drop-shadow(0 0 2px rgba(253, 224, 71, 0.78))";
  const EVO2_SHINY_CSS_FILTER = "hue-rotate(42deg) sepia(0.14) saturate(1.48) brightness(1.16) contrast(1.06) drop-shadow(0 0 4px rgba(250, 204, 21, 0.92)) drop-shadow(0 0 1px rgba(103, 232, 249, 0.65))";
  const EVO1_AURA_ONLY_FILTER = "drop-shadow(0 0 3px rgba(34, 211, 238, 0.84))";
  const EVO2_AURA_ONLY_FILTER = "drop-shadow(0 0 4px rgba(250, 204, 21, 0.90))";
  const RANK_S_AURA_FILTER = "drop-shadow(0 0 2px rgba(251, 191, 36, 0.56))";
  const RANK_SS_AURA_FILTER = "drop-shadow(0 0 2.5px rgba(251, 191, 36, 0.64)) drop-shadow(0 0 1.5px rgba(56, 189, 248, 0.52))";
  const SILHOUETTE_CSS_FILTER = "brightness(0)";
  const SHINY_CRISP_FILTER = "hue-rotate(42deg) saturate(1.34) brightness(1.12) contrast(1.06)";
  const SHINY_ASSET_CRISP_FILTER = "brightness(1.06) contrast(1.04)";

  const STATES = Object.freeze({
    IDLE: "idle",
    LOADING: "loading",
    READY: "ready",
    ERROR: "error"
  });

  // Registre manifeste explicite : 0 requête réseau / 0 erreur 404 tant qu'aucun asset n'est enregistré
  const MONSTER_SPRITE_MANIFEST = Object.create(null);

  /* --------------------------------------------------------------------------
   * Hydratation compacte du Manifeste Pack Evolving Creatures (Lot 2A-7)
   * 258 espèces × 3 stades (s0/s1/s2) × 2 anims (idle/attack) = 1 548 PNG-8 HD (104×120 Scale2x)
   * Format compact : [id, fi, pi, fa, pa] (uniforme) ou [id, fi0,pi0,fa0,pa0, ...]
   * -------------------------------------------------------------------------- */
  const PACK_2A6_FRAME_W = 104;
  const PACK_2A6_FRAME_H = 120;
  const PACK_2A6_PIVOT_X = 0.5;
  const PACK_2A6_PIVOT_Y = 0.975;
  const PACK_2A6_ENTRIES = [
    ["shroom_strider",9,5.3,9,9.8],["blaze_kitten",8,6.5,7,8.6],["bog_frog",9,5.3,9,9.8],
    ["cloud_bunny",9,5.3,9,9.8],["fern_pup",9,5.3,9,9.8],["moss_frog",9,5.3,9,9.8],
    ["puff_pig",8,6.6,9,9.8],["spark_pup",8,6.6,9,9.8],["spot_frog",9,5.3,9,9.8],
    ["bat_imp",8,8.5,8,9.2],["halo_imp",9,5.3,9,9.8],["puddle_imp",9,5.3,9,9.8],
    ["aqua_slime",8,6.6,9,9.8],["blue_jelly",8,6.7,9,9.8],["boo_blob",8,8.5,8,9.2],
    ["fire_cap",9,5.3,9,9.8],
    ["gold_fish",8,6.7,9,9.8,8,6.7,9,9.8,9,5.3,9,9.8],
    ["puff_ball",8,6.6,9,9.8],["spotcap",8,6.6,9,9.8],["sprout_toad",9,5.3,9,9.8],
    ["tar_slime",8,6.6,9,9.8,8,6.6,9,9.8,9,5.3,9,9.8],
    ["bumble",8,8.5,8,9.2],["buzz_bee",8,8.5,8,9.2],["crystal_shell",9,5.3,9,9.8],
    ["dream_grub",8,6.0,9,9.8],["lantern_bug",9,5.3,9,9.8],["leaf_beetle",9,5.3,9,9.8],
    ["stone_slug",8,6.0,9,9.8],["bush_kid",9,5.3,9,9.8],["coral_bloom",8,6.6,9,9.8],
    ["ice_block",8,6.6,9,9.8],["leaf_sprout",9,5.3,9,9.8],
    ["little_oak",8,6.6,9,9.8,9,5.3,9,9.8,9,5.3,9,9.8],
    ["pebble_golem",9,5.3,9,9.8],["petal_bloom",8,6.6,9,9.8],
    ["rock_pile",8,6.6,9,9.8,8,6.6,9,9.8,9,5.3,9,9.8],
    ["stone_kid",9,5.3,9,9.8],["toaster_bot",8,6.6,9,9.8],["blush_chick",8,6.6,9,9.8],
    ["sky_duck",9,5.3,9,9.8],["big_frog",9,5.3,9,9.8],["bubble_seal",8,6.6,9,9.8],
    ["citrus_bunny",8,6.6,9,9.8],["comet_kit",9,5.3,9,9.8],["coral_pup",9,5.3,9,9.8],
    ["drill_mole",9,5.3,9,9.8],["ember_hedgehog",9,5.3,9,9.8],["fang_bat",8,8.5,8,9.2],
    ["ruby_fish",8,6.7,9,9.8],["lake_turtle",9,5.3,9,9.8],["river_newt",9,5.3,9,9.8],
    ["sea_pony",8,6.2,7,8.6],["candle_trio",8,6.6,9,9.8],["frost_imp",9,5.3,9,9.8],
    ["jester_imp",9,5.3,9,9.8],["splash_imp",9,5.3,9,9.8],["flame_blob",8,6.6,9,9.8],
    ["gloomcap",8,6.6,9,9.8],["hail_sprite",8,6.6,9,9.8],["lily_frog",8,6.6,9,9.8],
    ["pixie_puff",9,5.3,9,9.8],["polka_cap",9,5.3,9,9.8],["toadstool",9,5.3,9,9.8],
    ["antenna_bug",9,5.3,9,9.8],
    ["glow_bug",8,6.6,9,9.8,9,5.3,9,9.8,9,5.3,9,9.8],
    ["helm_crab",8,6.0,9,9.8],["shell_beetle",9,5.3,9,9.8],["spike_slug",8,6.0,9,9.8],
    ["venom_slug",8,6.0,9,9.8],["box_bot",9,5.3,9,9.8],
    ["cactus_pal",8,6.6,9,9.8,9,5.3,9,9.8,9,5.3,9,9.8],
    ["clay_golem",9,5.3,9,9.8],["ice_lotus",9,5.3,9,9.8],["pink_bloom",9,5.3,9,9.8],
    ["spell_book",8,8.5,8,9.2],["leaf_parrot",8,8.5,8,9.2],["petal_fairy",8,8.5,8,9.2],
    ["petal_sprite",8,8.5,8,9.2],["wing_fairy",8,8.5,8,9.2],["blossom_deer",9,5.3,9,9.8],
    ["burrow_bear",9,5.3,9,9.8],["ember_boar",9,5.3,9,9.8],["horned_fawn",9,5.3,9,9.8],
    ["reef_puffer",8,6.7,9,9.8],["sun_cub",9,5.3,9,9.8],["tiger_cub",9,5.3,9,9.8],
    ["coral_seahorse",8,6.7,9,9.8],
    ["wave_lizard",8,6.6,9,9.8,8,6.7,9,9.8,9,5.3,9,9.8],
    ["amethyst_imp",8,6.6,9,9.8],["frost_wisp",8,8.5,8,9.2],["leaf_witch",8,6.6,9,9.8],
    ["pale_ghoul",8,6.6,9,9.8],["patch_bear",9,5.3,9,9.8],["pink_imp",9,5.3,9,9.8],
    ["pumpkin_imp",8,6.6,9,9.8],["thorn_imp",9,5.3,9,9.8],["watcher_eye",8,8.5,8,9.2],
    ["cap_toad",9,5.3,9,9.8],["frost_axolotl",8,6.6,9,9.8],["jelly_squid",8,6.7,9,9.8],
    ["lilac_octo",8,6.7,9,9.8],["lily_toad",9,5.3,9,9.8],["pink_octo",8,6.7,9,9.8],
    ["rain_cloud",8,8.5,8,9.2],["shell_toad",9,5.3,9,9.8],["spore_jelly",8,6.6,9,9.8],
    ["bloom_beetle",9,5.3,9,9.8],
    ["dream_moth",8,6.0,9,9.8,8,6.0,9,9.8,8,8.5,8,9.2],
    ["miner_crab",9,5.3,9,9.8],["pirate_crab",9,5.3,9,9.8],["sand_worm",8,6.0,9,9.8],
    ["boulder_den",9,5.3,9,9.8],["gear_face",8,6.6,9,9.8],["ice_shard",9,5.3,9,9.8],
    ["snowman",8,6.6,9,9.8],["dusk_crow",9,5.3,9,9.8],["flamingo",9,5.3,9,9.8],
    ["hornbill",8,6.6,9,9.8],["rose_parrot",8,8.5,8,9.2],["star_sprite",8,8.5,8,9.2],
    ["antler_deer",9,5.3,9,9.8],["bubble_whale",8,6.7,9,9.8],["cactus_elk",8,6.6,9,9.8],
    ["dusk_fox",8,6.6,9,9.8,9,5.3,9,9.8,9,5.3,9,9.8],
    ["ember_bear",9,5.3,9,9.8],["hex_cat",9,5.3,9,9.8],["horn_fox",9,5.3,9,9.8],
    ["ninja_cat",9,5.3,9,9.8],["purple_bull",9,5.3,9,9.8],["ribbon_fox",9,5.3,9,9.8],
    ["rock_rhino",9,5.3,9,9.8],["sky_dolphin",8,6.7,9,9.8],["spike_puffer",8,6.7,9,9.8],
    ["sun_cat",8,6.6,9,9.8],
    ["volt_fox",8,6.6,9,9.8,9,5.3,9,9.8,9,5.3,9,9.8],
    ["yeti_cub",9,5.3,9,9.8],["dune_snake",8,6.0,9,9.8],["grass_dino",9,5.3,9,9.8],
    ["moss_croc",9,5.3,9,9.8],["moss_turtle",8,6.6,9,9.8],["pink_drake",9,5.3,9,9.8],
    ["shell_turtle",9,5.3,9,9.8],["venom_coil",8,6.0,9,9.8],["cyclops_octo",8,6.7,9,9.8],
    ["flame_spirit",8,8.5,8,9.2],["grin_pumpkin",9,5.3,9,9.8],["orb_bot",8,6.6,9,9.8],
    ["thunder_puff",8,8.5,8,9.2],["witchcap",9,5.3,9,9.8],["abyss_crab",8,6.6,9,9.8],
    ["crystal_crab",9,5.3,9,9.8],["frost_spider",9,5.3,9,9.8],["clockwork",8,6.6,9,9.8],
    ["crystal_rock",8,6.6,9,9.8],
    ["moss_golem",8,6.6,9,9.8,9,5.3,9,9.8,9,5.3,9,9.8],
    ["root_treant",9,5.3,9,9.8],["vine_brute",9,5.3,9,9.8],["plum_owl",8,6.6,9,9.8],
    ["sun_bird",8,8.5,8,9.2],["aqua_triton",9,5.3,9,9.8],["sunburst",8,6.6,9,9.8],
    ["thunder_sprite",9,5.3,9,9.8],["armor_shark",9,5.3,9,9.8],["bone_wolf",9,5.3,9,9.8],
    ["iron_cat",9,5.3,9,9.8],["reef_shark",8,6.7,9,9.8],["sand_tiger",9,5.3,9,9.8],
    ["frost_stego",9,5.3,9,9.8],["moss_drake",9,5.3,9,9.8],["pearl_serpent",8,6.7,9,9.8],
    ["plum_drake",9,5.3,9,9.8],["tide_drake",9,5.3,9,9.8],["bat_witch",8,8.5,8,9.2],
    ["hex_witch",8,6.6,9,9.8],["phantom_flame",8,8.5,8,9.2],
    ["rose_ogre",8,6.6,9,9.8,9,5.3,9,9.8,9,5.3,9,9.8],
    ["shade_bandit",9,5.3,9,9.8],["soul_flame",8,8.5,8,9.2],["gel_slime",8,6.6,9,9.8],
    ["lava_puff",8,6.6,9,9.8],["amethyst_golem",9,5.3,9,9.8],["elder_tree",9,5.3,9,9.8],
    ["glacier_golem",8,6.6,9,9.8,9,5.3,9,9.8,9,5.3,9,9.8],
    ["grove_elder",8,6.6,9,9.8,8,6.6,9,9.8,9,5.3,9,9.8],
    ["old_oak",8,6.6,9,9.8],["shell_brute",9,5.3,9,9.8],["tank_bot",9,5.3,9,9.8],
    ["angel_owl",8,8.5,8,9.2],["shield_owl",9,5.3,9,9.8],["storm_cloud",8,8.5,8,9.2],
    ["thunderhead",8,8.5,8,9.2],["leaf_kid",8,6.5,7,8.6],["many_eyes",8,6.6,9,9.8],
    ["sand_genie",8,8.5,8,9.2],["solar_eye",8,8.5,8,9.2],["desert_camel",8,6.5,7,8.6],
    ["digger_mole",8,6.5,7,8.6],["dusk_whale",8,6.7,9,9.8],["flower_mouse",8,6.5,7,8.6],
    ["frost_cat",8,6.5,7,8.6],["grin_shark",8,6.2,7,8.6],["halo_cat",8,6.5,7,8.6],
    ["mane_hound",8,6.5,7,8.6],["snow_hare",8,6.5,7,8.6],["woolly_ram",8,6.5,7,8.6],
    ["sea_serpent",8,6.7,9,9.8],["eye_wraith",8,8.5,8,9.2],["imp_lord",8,8.5,8,9.2],
    ["mage_ghost",8,8.5,8,9.2],["shadow_devil",9,5.3,9,9.8],["storm_wraith",8,8.5,8,9.2],
    ["witch_ghost",8,8.5,8,9.2],["bloom_toad",8,6.5,7,8.6],["ember_puff",8,6.5,7,8.6],
    ["horn_beetle",8,6.5,7,8.6],["ancient_oak",9,5.3,9,9.8],["magma_brute",8,6.6,9,9.8],
    ["steel_brute",8,6.6,9,9.8,9,5.3,9,9.8,9,5.3,9,9.8],
    ["dusk_bat",8,8.5,8,9.2],["pirate_penguin",8,6.5,7,8.6],["kitsune",8,6.5,7,8.6],
    ["pegacorn",8,6.5,7,8.6],["prism_beast",8,6.5,7,8.6],["star_fairy",8,6.5,7,8.6],
    ["void_star",8,6.6,9,9.8],["bloom_stag",8,6.5,7,8.6],["flame_fawn",8,6.5,7,8.6],
    ["forest_stag",8,6.5,7,8.6],
    ["glacier_beast",8,5.6,7,8.9,9,5.9,7,8.9,9,5.9,7,8.9],
    ["grove_bear",8,6.5,7,8.6],["shadow_wolf",8,6.5,7,8.6],["thunder_wolf",8,6.5,7,8.6],
    ["toxic_beast",8,6.5,7,8.6],["reef_dragon",8,6.5,7,8.6],["bone_knight",8,6.5,7,8.6],
    ["gloom_bun",8,6.5,7,8.6],["gloom_ghost",8,6.2,7,8.6],["spirit_candle",8,6.5,7,8.6],
    ["bubble_slime",8,5.1,7,8.6],["snow_puff",8,6.5,7,8.6],["toad_king",8,6.5,7,8.6],
    ["spider_mech",8,6.5,7,8.6],["swirl_snail",8,5.1,7,8.6],["giant_bloom",8,6.5,7,8.6],
    ["mech_golem",7,6.4,8,9.2,7,6.4,8,9.2,7,6.4,9,9.1],
    ["crest_penguin",8,6.5,7,8.6],["amanita",8,6.2,7,8.6],["kraken",8,6.7,7,8.9],
    ["moon_sprite",8,5.1,7,8.6],["inferno_fox",8,6.8,7,8.9],["frost_wyvern",8,6.5,7,8.6],
    ["night_drake",8,6.5,7,8.6],["sea_dragon",8,6.0,7,8.6],["hooded_wraith",8,6.2,7,8.6],
    ["granite_golem",8,6.5,7,8.6],["iron_knight",8,6.5,7,8.6],["griffin",8,6.5,7,8.6],
    ["phoenix",8,6.5,7,8.6]
  ];

  (function hydratePack2A6Manifest() {
    for (let i = 0; i < PACK_2A6_ENTRIES.length; i++) {
      const row = PACK_2A6_ENTRIES[i];
      const sid = row[0];
      const uniform = row.length === 5;
      for (let stg = 0; stg < 3; stg++) {
        const off = uniform ? 1 : (1 + stg * 4);
        const fi = row[off];
        const pi = row[off + 1];
        const fa = row[off + 2];
        const pa = row[off + 3];
        const idleKey = sid + "_s" + stg + "_idle";
        MONSTER_SPRITE_MANIFEST[idleKey] = {
          key: idleKey,
          src: (typeof window !== "undefined" && window.__SA_SPRITES__ && window.__SA_SPRITES__[idleKey]) || ("assets/monsters/" + idleKey + ".png"),
          fallbackSrc: (typeof window !== "undefined" && window.__SA_SPRITES__ && window.__SA_SPRITES__[idleKey]) ? ("assets/monsters/" + idleKey + ".png") : "",
          frameW: PACK_2A6_FRAME_W,
          frameH: PACK_2A6_FRAME_H,
          frames: fi,
          fps: pi,
          scale: 1,
          pivotX: PACK_2A6_PIVOT_X,
          pivotY: PACK_2A6_PIVOT_Y,
          offsetX: 0,
          offsetY: 0,
          anim: "idle",
          prebakeFlash: true,
          normalized: true,
          enabled: true
        };
        const atkKey = sid + "_s" + stg + "_attack";
        MONSTER_SPRITE_MANIFEST[atkKey] = {
          key: atkKey,
          src: (typeof window !== "undefined" && window.__SA_SPRITES__ && window.__SA_SPRITES__[atkKey]) || ("assets/monsters/" + atkKey + ".png"),
          fallbackSrc: (typeof window !== "undefined" && window.__SA_SPRITES__ && window.__SA_SPRITES__[atkKey]) ? ("assets/monsters/" + atkKey + ".png") : "",
          frameW: PACK_2A6_FRAME_W,
          frameH: PACK_2A6_FRAME_H,
          frames: fa,
          fps: pa,
          scale: 1,
          pivotX: PACK_2A6_PIVOT_X,
          pivotY: PACK_2A6_PIVOT_Y,
          offsetX: 0,
          offsetY: 0,
          anim: "attack",
          prebakeFlash: true,
          normalized: true,
          enabled: true
        };
      }
    }
  })();


  // Cache LRU borné (Map conserve l'ordre d'insertion : le plus ancien est en tête)
  const _cache = new Map();
  const _cropCache = new Map();

  // File de préchargement asynchrone hors-RAF + hydratation DOM réactive (.sa-mon-sprite-slot)
  const _pendingAutoKeys = new Set();
  let _flushTimer = null;
  let _activeLoads = 0;
  const _loadQueue = [];
  const _dirtyReactiveKeys = new Set();
  let _domHydrateRaf = null;

  // Compteurs diagnostics
  const _stats = {
    hits: 0,
    misses: 0,
    evictions: 0,
    flashBaked: 0,
    errors: 0
  };

  /* --------------------------------------------------------------------------
   * Utilitaires purs (zéro allocation DOM/Canvas)
   * -------------------------------------------------------------------------- */
  function clampStage(stage) {
    const n = Number(stage);
    if (!Number.isFinite(n) || n <= 0) return 0;
    if (n >= 2) return 2;
    return Math.floor(n);
  }

  function normAnim(anim) {
    if (typeof anim !== "string" || !anim.trim()) return "idle";
    return anim.trim().toLowerCase();
  }

  function escapeAttr(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/\x22/g, "&quot;")
      .replace(/\x27/g, "&#39;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function getSpeciesRecord(speciesId) {
    if (!speciesId) return null;
    if (typeof MONSTER_DB !== "undefined" && MONSTER_DB && MONSTER_DB[speciesId]) {
      return MONSTER_DB[speciesId];
    }
    if (global && global.MONSTER_DB && global.MONSTER_DB[speciesId]) {
      return global.MONSTER_DB[speciesId];
    }
    return null;
  }

  function getZonesSource() {
    if (typeof ADVENTURE_ZONES !== "undefined" && Array.isArray(ADVENTURE_ZONES)) {
      return ADVENTURE_ZONES;
    }
    if (global && Array.isArray(global.ADVENTURE_ZONES)) {
      return global.ADVENTURE_ZONES;
    }
    return null;
  }

  function normalizeMeta(key, raw) {
    if (!raw || typeof raw !== "object") return null;
    if (raw.enabled === false) return null;
    const src = typeof raw.src === "string" ? raw.src.trim() : "";
    if (!src) return null;
    const fallbackSrc = typeof raw.fallbackSrc === "string" ? raw.fallbackSrc.trim() : "";
    return {
      key: String(key),
      src: src,
      fallbackSrc: fallbackSrc && fallbackSrc !== src ? fallbackSrc : "",
      frameW: Number(raw.frameW) > 0 ? Math.floor(Number(raw.frameW)) : 0,
      frameH: Number(raw.frameH) > 0 ? Math.floor(Number(raw.frameH)) : 0,
      frames: Number(raw.frames) > 0 ? Math.floor(Number(raw.frames)) : 1,
      fps: Number(raw.fps) > 0 ? Number(raw.fps) : DEFAULT_FPS,
      scale: Number(raw.scale) > 0 ? Number(raw.scale) : 1,
      pivotX: Number.isFinite(Number(raw.pivotX)) ? Number(raw.pivotX) : DEFAULT_PIVOT_X,
      pivotY: Number.isFinite(Number(raw.pivotY)) ? Number(raw.pivotY) : DEFAULT_PIVOT_Y,
      offsetX: Number.isFinite(Number(raw.offsetX)) ? Number(raw.offsetX) : 0,
      offsetY: Number.isFinite(Number(raw.offsetY)) ? Number(raw.offsetY) : 0,
      anim: normAnim(raw.anim),
      prebakeFlash: raw.prebakeFlash !== false,
      normalized: Boolean(raw.normalized),
      enabled: true
    };
  }

  /* --------------------------------------------------------------------------
   * Gestion du Registre Manifeste (anti-404)
   * -------------------------------------------------------------------------- */
  function registerSprite(key, meta) {
    if (typeof key !== "string" || !key.trim()) return false;
    const cleanKey = key.trim();
    if (!meta || meta.enabled === false) {
      delete MONSTER_SPRITE_MANIFEST[cleanKey];
      evictKey(cleanKey);
      return false;
    }
    const normalized = normalizeMeta(cleanKey, meta);
    if (!normalized) return false;
    MONSTER_SPRITE_MANIFEST[cleanKey] = normalized;
    // Si une ancienne entrée cache pointait vers une autre URL, on l'invalide
    const existing = _cache.get(cleanKey);
    if (existing && (existing.src !== normalized.src || existing.fallbackSrc !== normalized.fallbackSrc)) {
      evictKey(cleanKey);
    }
    return true;
  }

  function registerManifest(manifestObj) {
    if (!manifestObj || typeof manifestObj !== "object") return 0;
    let count = 0;
    const keys = Object.keys(manifestObj);
    for (let i = 0; i < keys.length; i++) {
      if (registerSprite(keys[i], manifestObj[keys[i]])) {
        count++;
      }
    }
    return count;
  }

  function unregisterSprite(key) {
    if (typeof key !== "string" || !key) return false;
    const existed = Object.prototype.hasOwnProperty.call(MONSTER_SPRITE_MANIFEST, key);
    delete MONSTER_SPRITE_MANIFEST[key];
    evictKey(key);
    return existed;
  }

  function lookupManifest(key) {
    if (!key) return null;
    const entry = MONSTER_SPRITE_MANIFEST[key];
    if (!entry || entry.enabled === false) return null;
    return entry;
  }

  /* --------------------------------------------------------------------------
   * Résolution hiérarchique :
   * 1. espèce + stade (0/1/2) + Shiny dédié
   * 2. espèce + stade (0/1/2) (+ filtre Shiny auto si isShiny)
   * 3. archétype (sp.sprite) + stade (Shiny dédié puis standard + filtre Shiny)
   * 4. null -> fallback SVG / SPRITE_SHAPES / SpriteAtlas 100 % intact
   * -------------------------------------------------------------------------- */
  function findAnimVariant(prefix, anim) {
    let meta = lookupManifest(prefix + "_" + anim);
    if (meta) return { key: prefix + "_" + anim, meta: meta, resolvedAnim: anim };
    if (anim !== "idle") {
      meta = lookupManifest(prefix + "_idle");
      if (meta) return { key: prefix + "_idle", meta: meta, resolvedAnim: "idle" };
    }
    meta = lookupManifest(prefix);
    if (meta) return { key: prefix, meta: meta, resolvedAnim: meta.anim || "idle" };
    return null;
  }

  function resolveEntry(speciesId, opts) {
    if (!speciesId || typeof speciesId !== "string") return null;
    const o = opts || {};
    const stage = clampStage(o.evoStage != null ? o.evoStage : o.stage);
    const isShiny = Boolean(o.isShiny != null ? o.isShiny : o.shiny);
    const anim = normAnim(o.anim);
    const spAlias = getSpeciesRecord(speciesId);
    const resolvedId = (spAlias && spAlias.id && spAlias.id !== speciesId && !lookupManifest(speciesId + "_s" + stage + "_" + anim) && !lookupManifest(speciesId + "_s" + stage + "_idle"))
      ? spAlias.id
      : speciesId;

    // 1. Espèce + stade + Shiny dédié
    if (isShiny) {
      const hit = findAnimVariant(resolvedId + "_s" + stage + "_shiny", anim);
      if (hit) {
        return {
          key: hit.key,
          meta: hit.meta,
          tier: "species_shiny",
          stage: stage,
          isShiny: true,
          applyShinyFilter: false,
          resolvedAnim: hit.resolvedAnim
        };
      }
    }

    // 2. Espèce + stade (+ filtre Shiny auto si isShiny)
    const speciesHit = findAnimVariant(resolvedId + "_s" + stage, anim);
    if (speciesHit) {
      return {
        key: speciesHit.key,
        meta: speciesHit.meta,
        tier: "species",
        stage: stage,
        isShiny: isShiny,
        applyShinyFilter: isShiny,
        resolvedAnim: speciesHit.resolvedAnim
      };
    }

    // 3. Archétype (sp.sprite) + stade
    const sp = getSpeciesRecord(speciesId);
    const archetype = o.archetype || o.sprite || (sp && sp.sprite) || null;
    if (archetype) {
      const archBase = "_arch_" + archetype + "_s" + stage;
      if (isShiny) {
        const archShinyHit = findAnimVariant(archBase + "_shiny", anim);
        if (archShinyHit) {
          return {
            key: archShinyHit.key,
            meta: archShinyHit.meta,
            tier: "archetype_shiny",
            stage: stage,
            isShiny: true,
            applyShinyFilter: false,
            resolvedAnim: archShinyHit.resolvedAnim
          };
        }
      }
      const archHit = findAnimVariant(archBase, anim);
      if (archHit) {
        return {
          key: archHit.key,
          meta: archHit.meta,
          tier: "archetype",
          stage: stage,
          isShiny: isShiny,
          applyShinyFilter: isShiny,
          resolvedAnim: archHit.resolvedAnim
        };
      }
      // Repli archétype générique sans stade
      const archGeneric = findAnimVariant("_arch_" + archetype, anim);
      if (archGeneric) {
        return {
          key: archGeneric.key,
          meta: archGeneric.meta,
          tier: "archetype_generic",
          stage: stage,
          isShiny: isShiny,
          applyShinyFilter: isShiny,
          resolvedAnim: archGeneric.resolvedAnim
        };
      }
    }

    // 4. Aucun sprite enregistré -> fallback natif
    return null;
  }

  function getMeta(speciesId, opts) {
    return resolveEntry(speciesId, opts);
  }

  function isAvailable(speciesId, opts) {
    const resolved = resolveEntry(speciesId, opts);
    if (!resolved) return false;
    if (opts && opts.onlyReady) {
      const cached = _cache.get(resolved.key);
      return Boolean(cached && cached.state === STATES.READY && cached.img);
    }
    return true;
  }

  function isReady(speciesId, opts) {
    const resolved = resolveEntry(speciesId, opts);
    if (!resolved) return false;
    const cached = _cache.get(resolved.key);
    return Boolean(cached && cached.state === STATES.READY && cached.img);
  }

  /* --------------------------------------------------------------------------
   * Cache LRU borné (MAX_CACHE = 72) & Pré-cuisson offscreen flashWhite hors-RAF
   * -------------------------------------------------------------------------- */
  function releaseEntryResources(entry) {
    if (!entry) return;
    entry.img = null;
    entry.flashCanvas = null;
    entry.promise = null;
  }

  function evictKey(key) {
    const entry = _cache.get(key);
    if (!entry) return false;
    releaseEntryResources(entry);
    _cache.delete(key);
    return true;
  }

  function touchLRU(key, entry) {
    _cache.delete(key);
    entry.lastUsed = Date.now();
    _cache.set(key, entry);
  }

  function enforceCacheLimit() {
    while (_cache.size > MAX_CACHE) {
      let victimKey = null;
      for (const [k, v] of _cache.entries()) {
        if (v.state !== STATES.LOADING) {
          victimKey = k;
          break;
        }
      }
      if (victimKey === null) {
        victimKey = _cache.keys().next().value;
      }
      if (victimKey == null) break;
      evictKey(victimKey);
      _stats.evictions++;
    }
  }

  function getRarityTier(speciesId, opts) {
    const raw = (opts && typeof opts.rank === "string" && opts.rank)
      ? opts.rank
      : ((getSpeciesRecord(speciesId) || {}).rank || "");
    const up = String(raw).trim().toUpperCase();
    return (up === "SS" || up === "S") ? up : "";
  }

  function resolveSpriteCssFilter(stage, applyShinyFilter, isShiny, rarityTier, isNormalized) {
    if (isNormalized) {
      if (applyShinyFilter) return SHINY_CRISP_FILTER;
      if (isShiny) return SHINY_ASSET_CRISP_FILTER;
      return "";
    }
    if (applyShinyFilter) {
      if (stage === 1) return EVO1_SHINY_CSS_FILTER;
      if (stage === 2) return EVO2_SHINY_CSS_FILTER;
      return SHINY_CSS_FILTER;
    }
    if (isShiny) {
      if (stage === 1) return EVO1_AURA_ONLY_FILTER;
      if (stage === 2) return EVO2_AURA_ONLY_FILTER;
      return SHINY_AURA_ONLY_FILTER;
    }
    if (stage === 1) return EVO1_CSS_FILTER;
    if (stage === 2) return EVO2_CSS_FILTER;
    if (rarityTier === "SS") return RANK_SS_AURA_FILTER;
    if (rarityTier === "S") return RANK_S_AURA_FILTER;
    return "";
  }

  function drawCanvasUnderEffects(ctx, drawW, drawH, rarityTier, isShiny, t, drawGroundShadow) {
    const baseRx = Math.max(10, Math.round(drawW * 0.42));
    const baseRy = Math.max(3, Math.round(Math.min(6.5, drawH * 0.13)));
    const pulse = 0.88 + 0.12 * Math.sin((typeof t === "number" ? t : 0) * 3.2);

    if (drawGroundShadow) {
      ctx.save();
      ctx.fillStyle = "rgba(2, 6, 23, 0.38)";
      ctx.beginPath();
      ctx.ellipse(0, -1, baseRx, baseRy, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (rarityTier === "S" || rarityTier === "SS") {
      const auraRx = Math.round(baseRx * (rarityTier === "SS" ? 1.24 : 1.12));
      const auraRy = Math.max(4, Math.round(baseRy * (rarityTier === "SS" ? 1.35 : 1.22)));
      ctx.save();
      ctx.globalAlpha = (rarityTier === "SS" ? 0.85 : 0.72) * pulse;
      const g = ctx.createRadialGradient(0, -2, 1, 0, -2, auraRx);
      if (rarityTier === "SS") {
        g.addColorStop(0, "rgba(254, 240, 138, 0.38)");
        g.addColorStop(0.55, "rgba(56, 189, 248, 0.22)");
        g.addColorStop(1, "rgba(244, 63, 94, 0)");
      } else {
        g.addColorStop(0, "rgba(253, 224, 71, 0.32)");
        g.addColorStop(0.62, "rgba(245, 158, 11, 0.14)");
        g.addColorStop(1, "rgba(245, 158, 11, 0)");
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(0, -2, auraRx, auraRy, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = rarityTier === "SS" ? "rgba(254, 240, 138, 0.56)" : "rgba(251, 191, 36, 0.44)";
      ctx.beginPath();
      ctx.ellipse(0, -2, auraRx * 0.88, auraRy * 0.86, 0, 0, Math.PI * 2);
      ctx.stroke();
      if (rarityTier === "SS") {
        ctx.strokeStyle = "rgba(56, 189, 248, 0.42)";
        ctx.beginPath();
        ctx.ellipse(0, -2, auraRx * 1.02, auraRy * 1.0, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (isShiny) {
      const shRx = Math.round(baseRx * 1.06);
      const shRy = Math.max(3.5, Math.round(baseRy * 1.15));
      ctx.save();
      ctx.globalAlpha = 0.62 * pulse;
      const sg = ctx.createRadialGradient(0, -Math.round(drawH * 0.38), 1, 0, -Math.round(drawH * 0.38), Math.max(shRx, Math.round(drawH * 0.52)));
      sg.addColorStop(0, "rgba(254, 249, 195, 0.24)");
      sg.addColorStop(0.55, "rgba(103, 232, 249, 0.14)");
      sg.addColorStop(1, "rgba(103, 232, 249, 0)");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.ellipse(0, -Math.round(drawH * 0.38), Math.max(shRx, Math.round(drawW * 0.54)), Math.max(shRy * 2, Math.round(drawH * 0.48)), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function computeSpriteCropBox(img, frameW, frameH, frames) {
    if (!img || typeof document === "undefined" || !document.createElement) return null;
    const natW = img.naturalWidth || img.width || 0;
    const natH = img.naturalHeight || img.height || 0;
    const fw = frameW > 0 ? frameW : natW;
    const fh = frameH > 0 ? frameH : natH;
    const count = frames > 0 ? frames : 1;
    if (natW <= 0 || natH <= 0 || fw <= 0 || fh <= 0) return null;
    try {
      const c = document.createElement("canvas");
      c.width = natW;
      c.height = natH;
      const cctx = c.getContext("2d", { willReadFrequently: true }) || c.getContext("2d");
      if (!cctx) return null;
      cctx.imageSmoothingEnabled = false;
      cctx.clearRect(0, 0, natW, natH);
      cctx.drawImage(img, 0, 0, natW, natH);
      const data = cctx.getImageData(0, 0, natW, natH).data;
      let minX = fw;
      let minY = fh;
      let maxX = -1;
      let maxY = -1;
      const maxFrames = Math.max(1, Math.min(count, Math.floor(natW / fw) || 1));
      for (let f = 0; f < maxFrames; f++) {
        const baseX = f * fw;
        for (let y = 0; y < fh && y < natH; y++) {
          const rowOff = (y * natW + baseX) * 4;
          for (let x = 0; x < fw && (baseX + x) < natW; x++) {
            if (data[rowOff + x * 4 + 3] > 8) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }
      }
      if (maxX < minX || maxY < minY) {
        return { x: 0, y: 0, w: fw, h: fh, frameW: fw, frameH: fh, valid: false };
      }
      const pad = Math.max(1, Math.round(Math.min(fw, fh) / 52));
      const cropX = Math.max(0, minX - pad);
      const cropY = Math.max(0, minY - pad);
      const cropRight = Math.min(fw - 1, maxX + pad);
      const cropBottom = Math.min(fh - 1, maxY + pad);
      const cropW = Math.max(1, cropRight - cropX + 1);
      const cropH = Math.max(1, cropBottom - cropY + 1);
      return { x: cropX, y: cropY, w: cropW, h: cropH, frameW: fw, frameH: fh, valid: true };
    } catch (_) {
      return null;
    }
  }

  function createFlashOffscreen(img) {
    if (!img || typeof document === "undefined" || !document.createElement) return null;
    const w = img.naturalWidth || img.width || 0;
    const h = img.naturalHeight || img.height || 0;
    if (w <= 0 || h <= 0) return null;
    try {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const cctx = c.getContext("2d");
      if (!cctx) return null;
      cctx.imageSmoothingEnabled = false;
      cctx.clearRect(0, 0, w, h);
      cctx.drawImage(img, 0, 0, w, h);
      cctx.globalCompositeOperation = "source-in";
      cctx.fillStyle = "#ffffff";
      cctx.fillRect(0, 0, w, h);
      cctx.globalCompositeOperation = "source-over";
      _stats.flashBaked++;
      return c;
    } catch (_) {
      return null;
    }
  }

  function computeSheetGeometry(img, meta) {
    const natW = (img && (img.naturalWidth || img.width)) || 0;
    const natH = (img && (img.naturalHeight || img.height)) || 0;
    let frames = meta.frames > 0 ? meta.frames : 1;
    let frameW = meta.frameW > 0 ? meta.frameW : 0;
    let frameH = meta.frameH > 0 ? meta.frameH : natH;

    if (frameW <= 0 && natW > 0) {
      frameW = Math.max(1, Math.floor(natW / frames));
    }
    if (frameW > 0 && natW > 0 && meta.frames <= 1 && natW >= frameW * 2 && frameH > 0 && frameW === frameH) {
      frames = Math.max(1, Math.floor(natW / frameW));
    }
    if (frameH <= 0) frameH = frameW || 32;
    return { frameW: frameW, frameH: frameH, frames: frames };
  }

  /* --------------------------------------------------------------------------
   * Préchargement asynchrone hors-RAF avec file bornée
   * -------------------------------------------------------------------------- */
  function pumpLoadQueue() {
    while (_activeLoads < MAX_CONCURRENT_LOADS && _loadQueue.length > 0) {
      const job = _loadQueue.shift();
      runLoadJob(job);
    }
  }

  function runLoadJob(job) {
    const entry = job.entry;
    const meta = job.meta;
    if (entry.state === STATES.READY && entry.img) {
      job.resolve({ status: STATES.READY, key: entry.key, entry: entry });
      return;
    }
    if (typeof Image === "undefined") {
      entry.state = STATES.ERROR;
      entry.promise = null;
      _stats.errors++;
      job.resolve({ status: STATES.ERROR, key: entry.key, entry: entry });
      return;
    }

    _activeLoads++;
    entry.state = STATES.LOADING;

    const img = new Image();
    img.decoding = "async";

    img.onload = function () {
      _activeLoads = Math.max(0, _activeLoads - 1);
      const geom = computeSheetGeometry(img, meta);
      entry.img = img;
      entry.frameW = geom.frameW;
      entry.frameH = geom.frameH;
      entry.frames = geom.frames;
      entry.fps = meta.fps || DEFAULT_FPS;
      entry.cropBox = meta.normalized ? null : (_cropCache.get(entry.key) || computeSpriteCropBox(img, geom.frameW, geom.frameH, geom.frames));
      if (entry.cropBox) {
        _cropCache.set(entry.key, entry.cropBox);
      }
      entry.flashCanvas = meta.prebakeFlash ? createFlashOffscreen(img) : null;
      entry.state = STATES.READY;
      entry.promise = null;
      touchLRU(entry.key, entry);
      enforceCacheLimit();
      scheduleDomHydration(entry.key);
      job.resolve({ status: STATES.READY, key: entry.key, entry: entry });
      pumpLoadQueue();
    };

    let fallbackAttempted = false;
    let activeSrc = meta.src;
    img.onerror = function () {
      if (!fallbackAttempted) {
        const lateMappedSrc = (typeof window !== "undefined" && window.__SA_SPRITES__ && window.__SA_SPRITES__[entry.key]) || "";
        const fallbackSrc = meta.fallbackSrc || (lateMappedSrc && lateMappedSrc !== activeSrc ? lateMappedSrc : "");
        if (fallbackSrc && fallbackSrc !== activeSrc) {
          fallbackAttempted = true;
          activeSrc = fallbackSrc;
          img.src = fallbackSrc;
          return;
        }
      }
      _activeLoads = Math.max(0, _activeLoads - 1);
      entry.img = null;
      entry.flashCanvas = null;
      entry.state = STATES.ERROR;
      entry.errorCount++;
      entry.promise = null;
      _stats.errors++;
      job.resolve({ status: STATES.ERROR, key: entry.key, entry: entry });
      pumpLoadQueue();
    };

    img.src = activeSrc;
  }

  function loadByKey(key, meta) {
    if (!key || !meta) {
      return Promise.resolve({ status: "missing", key: null });
    }
    let entry = _cache.get(key);
    if (entry) {
      if (entry.state === STATES.READY && entry.img) {
        touchLRU(key, entry);
        return Promise.resolve({ status: STATES.READY, key: key, entry: entry });
      }
      if (entry.state === STATES.LOADING && entry.promise) {
        return entry.promise;
      }
      if (entry.state === STATES.ERROR) {
        // Évite de spammer le réseau sur un asset déjà en erreur
        return Promise.resolve({ status: STATES.ERROR, key: key, entry: entry });
      }
    } else {
      entry = {
        key: key,
        src: meta.src,
        state: STATES.IDLE,
        img: null,
        flashCanvas: null,
        frameW: meta.frameW || 0,
        frameH: meta.frameH || 0,
        frames: meta.frames || 1,
        fps: meta.fps || DEFAULT_FPS,
        errorCount: 0,
        lastUsed: Date.now(),
        promise: null
      };
      _cache.set(key, entry);
      enforceCacheLimit();
    }

    entry.promise = new Promise(function (resolve) {
      _loadQueue.push({ entry: entry, meta: meta, resolve: resolve });
      pumpLoadQueue();
    });
    return entry.promise;
  }

  function scheduleOffRafPreload(key, meta) {
    if (!key || !meta) return;
    const existing = _cache.get(key);
    if (existing && (existing.state === STATES.READY || existing.state === STATES.LOADING || existing.state === STATES.ERROR)) {
      return;
    }
    _pendingAutoKeys.add(key);
    if (_flushTimer === null) {
      _flushTimer = setTimeout(function () {
        _flushTimer = null;
        if (_pendingAutoKeys.size === 0) return;
        const keys = Array.from(_pendingAutoKeys);
        _pendingAutoKeys.clear();
        for (let i = 0; i < keys.length; i++) {
          const m = lookupManifest(keys[i]);
          if (m) loadByKey(keys[i], m);
        }
      }, 0);
    }
  }

  function preloadSpecies(speciesId, opts) {
    const resolved = resolveEntry(speciesId, opts);
    if (!resolved) {
      return Promise.resolve({ status: "missing", key: null });
    }
    return loadByKey(resolved.key, resolved.meta);
  }

  function preloadList(items, defaultOpts) {
    if (!Array.isArray(items) || items.length === 0) {
      return Promise.resolve({ total: 0, ready: 0, missing: 0, error: 0 });
    }
    const base = defaultOpts || {};
    const seen = new Set();
    const tasks = [];

    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (!it) continue;
      let speciesId = null;
      let opts = base;
      if (typeof it === "string") {
        speciesId = it;
      } else if (typeof it === "object") {
        speciesId = it.speciesId || it.id || it.species || null;
        opts = {
          evoStage: it.evoStage != null ? it.evoStage : (it.stage != null ? it.stage : base.evoStage),
          isShiny: it.isShiny != null ? it.isShiny : (it.shiny != null ? it.shiny : base.isShiny),
          anim: it.anim || base.anim || "idle",
          archetype: it.archetype || it.sprite || base.archetype
        };
      }
      if (!speciesId) continue;
      const resolved = resolveEntry(speciesId, opts);
      if (!resolved) {
        tasks.push(Promise.resolve({ status: "missing", key: null }));
        continue;
      }
      if (seen.has(resolved.key)) continue;
      seen.add(resolved.key);
      tasks.push(loadByKey(resolved.key, resolved.meta));
    }

    return Promise.all(tasks).then(function (results) {
      const summary = { total: results.length, ready: 0, missing: 0, error: 0 };
      for (let i = 0; i < results.length; i++) {
        const st = results[i] && results[i].status;
        if (st === STATES.READY) summary.ready++;
        else if (st === STATES.ERROR) summary.error++;
        else summary.missing++;
      }
      return summary;
    });
  }

  function preloadTeam(team, opts) {
    if (!Array.isArray(team) || team.length === 0) {
      return Promise.resolve({ total: 0, ready: 0, missing: 0, error: 0 });
    }
    return preloadList(team, opts);
  }

  function preloadCombat(combatOrUnits, opts) {
    const list = [];
    if (Array.isArray(combatOrUnits)) {
      for (let i = 0; i < combatOrUnits.length; i++) {
        if (combatOrUnits[i]) list.push(combatOrUnits[i]);
      }
    } else if (combatOrUnits && typeof combatOrUnits === "object") {
      const groups = [combatOrUnits.allies, combatOrUnits.enemies, combatOrUnits.units, combatOrUnits.party];
      for (let g = 0; g < groups.length; g++) {
        if (Array.isArray(groups[g])) {
          for (let i = 0; i < groups[g].length; i++) {
            if (groups[g][i]) list.push(groups[g][i]);
          }
        }
      }
    }
    if (list.length === 0) {
      return Promise.resolve({ total: 0, ready: 0, missing: 0, error: 0 });
    }
    // Précharge idle + attack (si déclaré dans le manifeste)
    const expanded = [];
    const includeAttack = !(opts && opts.includeAttack === false);
    for (let i = 0; i < list.length; i++) {
      const u = list[i];
      const sid = typeof u === "string" ? u : (u.speciesId || u.id || u.species);
      if (!sid) continue;
      const stage = typeof u === "object" ? clampStage(u.evoStage != null ? u.evoStage : u.stage) : 0;
      const shiny = typeof u === "object" ? Boolean(u.isShiny != null ? u.isShiny : u.shiny) : false;
      expanded.push({ speciesId: sid, evoStage: stage, isShiny: shiny, anim: "idle" });
      if (includeAttack) {
        expanded.push({ speciesId: sid, evoStage: stage, isShiny: shiny, anim: "attack" });
      }
    }
    return preloadList(expanded, opts);
  }

  function preloadBiome(zoneOrIndex, opts) {
    let zone = null;
    if (zoneOrIndex && typeof zoneOrIndex === "object") {
      zone = zoneOrIndex;
    } else {
      const zones = getZonesSource();
      if (zones) {
        if (typeof zoneOrIndex === "number" && zones[zoneOrIndex]) {
          zone = zones[zoneOrIndex];
        } else if (typeof zoneOrIndex === "string") {
          for (let i = 0; i < zones.length; i++) {
            if (zones[i] && (zones[i].id === zoneOrIndex || zones[i].key === zoneOrIndex || zones[i].name === zoneOrIndex)) {
              zone = zones[i];
              break;
            }
          }
        }
      }
    }

    const items = [];
    const seenIds = new Set();
    function pushId(id) {
      if (typeof id === "string" && id && !seenIds.has(id)) {
        seenIds.add(id);
        items.push({ speciesId: id, evoStage: 0, isShiny: false, anim: "idle" });
      }
    }

    if (zone) {
      const pools = [zone.monsters, zone.pool, zone.rarePool, zone.patrols, zone.spawns, zone.minibosses, zone.bosses];
      for (let p = 0; p < pools.length; p++) {
        const arr = pools[p];
        if (!Array.isArray(arr)) continue;
        for (let i = 0; i < arr.length; i++) {
          const v = arr[i];
          if (typeof v === "string") pushId(v);
          else if (v && typeof v === "object") pushId(v.speciesId || v.id);
        }
      }
      if (zone.boss) {
        if (typeof zone.boss === "string") pushId(zone.boss);
        else if (typeof zone.boss === "object") pushId(zone.boss.speciesId || zone.boss.id);
      }
      if (zone.miniboss) {
        if (typeof zone.miniboss === "string") pushId(zone.miniboss);
        else if (typeof zone.miniboss === "object") pushId(zone.miniboss.speciesId || zone.miniboss.id);
      }
    }

    // Compagnon ou équipe optionnelle passée via opts
    if (opts && Array.isArray(opts.team)) {
      for (let i = 0; i < opts.team.length; i++) {
        if (opts.team[i]) items.push(opts.team[i]);
      }
    }
    if (opts && opts.companion) {
      items.push(opts.companion);
    }

    return preloadList(items, opts);
  }

  /* --------------------------------------------------------------------------
   * Rendu Canvas synchrone (0 allocation en RAF, retourne boolean)
   * -------------------------------------------------------------------------- */
  /* --------------------------------------------------------------------------
   * Alignement pixel-perfect (v8.0 rendu pixel) : l'échelle effective d'un sprite est
   * arrondie pour qu'un bloc 2×2 du spritesheet tombe sur un nombre ENTIER de pixels
   * écran (donc 0 pixel plus large qu'un autre = contours nets). Taille quasi inchangée :
   * arrondi au plus proche, jamais plus de 5 % plus petit que l'échelle demandée.
   * -------------------------------------------------------------------------- */
  function getDeviceScale() {
    try {
      const d = (typeof window !== "undefined" && Number(window.devicePixelRatio) > 0) ? Number(window.devicePixelRatio) : 1;
      return Math.min(d, 3);
    } catch (_) {
      return 1;
    }
  }

  function snapSpriteScale(k, deviceScale) {
    if (!(k > 0)) return k;
    const s = deviceScale > 0 ? deviceScale : 1;
    const unit = 1 / (2 * s);
    let n = Math.max(1, Math.round(k / unit));
    if (n * unit < k * 0.95) n++;
    return n * unit;
  }

  function snapToDevice(v, deviceScale) {
    const s = deviceScale > 0 ? deviceScale : 1;
    return Math.round(v * s) / s;
  }

  function drawToCanvas(ctx, speciesId, dx, dy, dw, dh, opts) {
    if (!ctx || !speciesId) return false;
    const o = opts || {};
    const resolved = resolveEntry(speciesId, o);
    if (!resolved) {
      _stats.misses++;
      return false;
    }

    const entry = _cache.get(resolved.key);
    if (!entry || entry.state !== STATES.READY || !entry.img) {
      _stats.misses++;
      if ((!entry || entry.state === STATES.IDLE) && o.autoPreload !== false) {
        scheduleOffRafPreload(resolved.key, resolved.meta);
      }
      return false;
    }

    _stats.hits++;
    touchLRU(resolved.key, entry);

    const meta = resolved.meta;
    const frames = entry.frames > 0 ? entry.frames : 1;
    const fw = entry.frameW > 0 ? entry.frameW : (entry.img.naturalWidth || entry.img.width || 32);
    const fh = entry.frameH > 0 ? entry.frameH : (entry.img.naturalHeight || entry.img.height || 32);
    if (fw <= 0 || fh <= 0) return false;

    const nowSec = typeof o.time === "number"
      ? o.time
      : (typeof o.t === "number" ? o.t : ((typeof performance !== "undefined" ? performance.now() : Date.now()) * 0.001));

    let frameIdx = 0;
    if (frames > 1) {
      if (typeof o.frame === "number" && Number.isFinite(o.frame)) {
        frameIdx = Math.max(0, Math.min(frames - 1, Math.floor(o.frame)));
      } else {
        const fps = (typeof o.fps === "number" && o.fps > 0) ? o.fps : (entry.fps || DEFAULT_FPS);
        const rawIdx = Math.floor(Math.max(0, nowSec) * fps);
        frameIdx = o.loop === false ? Math.min(frames - 1, rawIdx) : (rawIdx % frames);
      }
    }

    const useAutoCrop = !meta.normalized && o.autoCrop !== false;
    const crop = useAutoCrop ? (entry.cropBox || _cropCache.get(resolved.key) || null) : null;
    const hasCrop = Boolean(crop && crop.valid && crop.w > 0 && crop.h > 0);
    const sx = Math.round(frameIdx * fw + (hasCrop ? crop.x : 0));
    const sy = Math.round(hasCrop ? crop.y : 0);
    const sw = Math.max(1, Math.round(hasCrop ? crop.w : fw));
    const sh = Math.max(1, Math.round(hasCrop ? crop.h : fh));

    // Rendu natif 104×120 (Étape 4) : 0 saut idle→attack, s0<s1<s2 strict ; autoCrop conservé pour non normalisés
    const scale = (meta.scale || 1) * (typeof o.scale === "number" && o.scale > 0 ? o.scale : 1);
    const stageFill = resolved.stage === 2 ? 1.10 : (resolved.stage === 1 ? 1.02 : 0.94);
    const maxCropMult = resolved.stage === 2 ? 3.10 : (resolved.stage === 1 ? 3.45 : 3.85);
    const rawRatio = Math.min(dw / sw, dh / sh) * scale * (hasCrop ? stageFill : 1);
    const maxCropRatio = Math.min(dw / fw, dh / fh) * scale * maxCropMult;
    const ratioFree = hasCrop ? Math.min(rawRatio, maxCropRatio) : rawRatio;
    let devScale = 1;
    if (o.pixelSnap !== false) {
      try {
        const tf = typeof ctx.getTransform === "function" ? ctx.getTransform() : null;
        if (tf && Number.isFinite(tf.a) && Math.abs(tf.a) > 0) devScale = Math.abs(tf.a);
      } catch (_) { devScale = 1; }
    }
    const ratio = (o.pixelSnap !== false) ? snapSpriteScale(ratioFree, devScale) : ratioFree;
    const drawW = Math.max(1 / devScale, snapToDevice(sw * ratio, devScale));
    const drawH = Math.max(1 / devScale, snapToDevice(sh * ratio, devScale));

    const rawPivotX = typeof o.pivotX === "number" ? o.pivotX : meta.pivotX;
    const rawPivotY = typeof o.pivotY === "number" ? o.pivotY : meta.pivotY;
    const pivotX = hasCrop
      ? Math.max(0.15, Math.min(0.85, (fw * rawPivotX - crop.x) / sw))
      : rawPivotX;
    const pivotY = hasCrop
      ? Math.max(0.55, Math.min(1.02, (fh * rawPivotY - crop.y) / sh))
      : rawPivotY;
    const offX = (meta.offsetX || 0) + (typeof o.offsetX === "number" ? o.offsetX : 0);
    const offY = (meta.offsetY || 0) + (typeof o.offsetY === "number" ? o.offsetY : 0);

    const anchorX = snapToDevice(dx + dw * rawPivotX + offX, devScale);
    const anchorY = snapToDevice(dy + dh * rawPivotY + offY, devScale);
    const drawX = snapToDevice(-drawW * pivotX, devScale);
    const drawY = snapToDevice(-drawH * pivotY, devScale);

    const useFlash = Boolean(o.flashWhite);
    const sourceImg = (useFlash && entry.flashCanvas) ? entry.flashCanvas : entry.img;
    const rarityTier = !o.silhouette ? getRarityTier(speciesId, o) : "";
    const showUnderFx = !o.silhouette && !useFlash && (
      o.groundShadow === true ||
      ((o.rarityAura === true || (o.rarityAura !== false && Math.max(dw, dh) >= 30)) && (rarityTier || resolved.isShiny))
    );

    ctx.save();
    try {
      ctx.imageSmoothingEnabled = false;
      if (typeof o.alpha === "number" && o.alpha >= 0 && o.alpha < 1) {
        ctx.globalAlpha *= o.alpha;
      }

      ctx.translate(anchorX, anchorY);

      if (showUnderFx) {
        const allowAura = o.rarityAura === true || (o.rarityAura !== false && Math.max(dw, dh) >= 30);
        drawCanvasUnderEffects(
          ctx,
          drawW,
          drawH,
          allowAura ? rarityTier : "",
          allowAura && resolved.isShiny,
          nowSec,
          o.groundShadow === true
        );
      }

      // Filtres Canvas (Silhouette, Flash, Shiny + Signature Évo I/II + Accent S/SS)
      if ("filter" in ctx) {
        if (o.silhouette) {
          ctx.filter = SILHOUETTE_CSS_FILTER;
        } else if (useFlash && !entry.flashCanvas) {
          ctx.filter = "brightness(0) invert(1)";
        } else if (!useFlash) {
          const combinedFilter = resolveSpriteCssFilter(resolved.stage, resolved.applyShinyFilter, resolved.isShiny, rarityTier, Boolean(meta.normalized));
          if (combinedFilter) {
            ctx.filter = combinedFilter;
          }
        }
      }

      if (o.flipX) {
        ctx.scale(-1, 1);
      }
      ctx.drawImage(sourceImg, sx, sy, sw, sh, drawX, drawY, drawW, drawH);
    } finally {
      ctx.restore();
    }

    return true;
  }

  /* --------------------------------------------------------------------------
   * Rendu DOM synchrone (retourne string HTML ou null pour repli renderMonsterSVG)
   * -------------------------------------------------------------------------- */
  function renderDomMarkup(speciesId, opts) {
    if (!speciesId) return null;
    const o = opts || {};
    const resolved = resolveEntry(speciesId, o);
    if (!resolved) return null;

    const cachedEntry = _cache.get(resolved.key);
    if (!cachedEntry || cachedEntry.state !== STATES.READY || !cachedEntry.img) {
      if (o.autoPreload !== false) {
        scheduleOffRafPreload(resolved.key, resolved.meta);
      }
      return null;
    }

    const meta = resolved.meta;
    const size = Number(o.size) > 0 ? Math.round(Number(o.size)) : 48;
    const frames = meta.frames > 0 ? meta.frames : 1;
    const fps = (typeof o.fps === "number" && o.fps > 0) ? o.fps : (meta.fps || DEFAULT_FPS);
    const animated = frames > 1 && o.animated !== false;
    const durationSec = (frames / Math.max(1, fps)).toFixed(3);
    const sp = getSpeciesRecord(speciesId);
    const rarityTier = !o.silhouette ? getRarityTier(speciesId, o) : "";

    const classes = ["sa-mon-sprite", "sa-mon-sprite--evo-" + resolved.stage];
    if (rarityTier === "S") classes.push("sa-mon-sprite--rank-s");
    else if (rarityTier === "SS") classes.push("sa-mon-sprite--rank-ss");
    if (resolved.applyShinyFilter) classes.push("sa-mon-sprite--shiny");
    else if (resolved.isShiny) classes.push("sa-mon-sprite--shiny-asset");
    if (o.silhouette) classes.push("sa-mon-sprite--silhouette");
    if (o.groundShadow === false) classes.push("sa-mon-sprite--no-shadow");
    if (typeof o.className === "string" && o.className.trim()) {
      classes.push(o.className.trim());
    }

    const filterParts = [];
    if (o.silhouette) {
      filterParts.push(SILHOUETTE_CSS_FILTER);
    } else {
      const domFilter = resolveSpriteCssFilter(resolved.stage, resolved.applyShinyFilter, resolved.isShiny, rarityTier, Boolean(meta.normalized));
      if (domFilter) {
        filterParts.push(domFilter);
      }
    }

    // Conservation du ratio natif (ex. 104×120 HD Scale2x) + auto-crop borné anti-débordement
    const fw = cachedEntry.frameW > 0 ? cachedEntry.frameW : (meta.frameW || PACK_2A6_FRAME_W);
    const fh = cachedEntry.frameH > 0 ? cachedEntry.frameH : (meta.frameH || PACK_2A6_FRAME_H);
    const baseH = size;
    const baseW = Math.max(1, Math.round(size * (fw / Math.max(1, fh))));
    // Gabarit DOM par stade (Lot E5b : sprites mieux présents en menus/cartes, S0 < S1 < S2)
    const preCropScale = resolved.stage === 2 ? 1.34 : (resolved.stage === 1 ? 1.72 : 2.25);
    const domFill = resolved.stage === 2 ? 0.98 : (resolved.stage === 1 ? 0.92 : 0.86);
    const domMaxZoom = resolved.stage === 2 ? 2.45 : (resolved.stage === 1 ? 2.85 : 3.35);

    const useDomCrop = !meta.normalized && o.autoCrop !== false;
    const cachedCrop = useDomCrop ? (cachedEntry.cropBox || _cropCache.get(resolved.key) || null) : null;
    if (useDomCrop && !cachedCrop && o.autoPreload !== false) {
      scheduleOffRafPreload(resolved.key, meta);
    }
    // Compensation marge haute 104×120 (s0<s1<s2 strict 258/258)
    const normDomScale = resolved.stage === 2 ? 1.22 : (resolved.stage === 1 ? 1.30 : 1.38);
    let finalScale = meta.normalized ? normDomScale : preCropScale;
    let shiftX = 0;
    let shiftY = 0;
    let shadowW = resolved.stage === 2 ? 74 : (resolved.stage === 1 ? 68 : 62);
    if (cachedCrop && cachedCrop.valid && cachedCrop.w > 0 && cachedCrop.h > 0) {
      const cfw = cachedCrop.frameW || fw;
      const cfh = cachedCrop.frameH || fh;
      const fitW = (cfh * domFill) / cachedCrop.w;
      const fitH = (cfh * domFill) / cachedCrop.h;
      const maxAllowed = Math.min(fitW, fitH);
      finalScale = Number(Math.max(0.92, Math.min(maxAllowed, domMaxZoom)).toFixed(3));
      const cropCenterX = (cachedCrop.x + cachedCrop.w * 0.5) / cfw;
      shiftX = Number(((0.5 - cropCenterX) * baseW * finalScale).toFixed(1));
      const bottomGap = Math.max(0, (cfh - (cachedCrop.y + cachedCrop.h)) / cfh);
      shiftY = Number((Math.max(0, bottomGap - 0.02) * baseH * finalScale * 0.65).toFixed(1));
      shadowW = Math.round(Math.max(48, Math.min(82, (cachedCrop.w * finalScale / cfh) * 92)));
    }

    const wrapStyles = [
      "width:" + size + "px",
      "height:" + size + "px",
      "--sa-shw:" + shadowW + "%"
    ];

    const imgClasses = ["sa-mon-sprite__img"];
    if (animated) imgClasses.push("sa-mon-sprite--anim");

    let renderW = meta.normalized ? Math.max(1, Math.round(baseW * finalScale)) : baseW;
    let renderH = meta.normalized ? Math.max(1, Math.round(baseH * finalScale)) : baseH;
    let cssScale = meta.normalized ? 1 : finalScale;

    // Pixel-perfect : échelle effective (px écran par pixel source) arrondie à un bloc 2×2 entier ;
    // plus de transform scale non entier (empreinte visuelle quasi identique, contours nets).
    if (o.pixelSnap !== false && fw > 0 && fh > 0) {
      const devScale = getDeviceScale();
      const kRaw = (meta.normalized ? renderH : baseH * finalScale) / fh;
      const kSnap = snapSpriteScale(kRaw, devScale);
      renderW = Number((fw * kSnap).toFixed(3));
      renderH = Number((fh * kSnap).toFixed(3));
      cssScale = 1;
      if (cachedCrop && cachedCrop.valid && cachedCrop.w > 0 && cachedCrop.h > 0) {
        const cfw2 = cachedCrop.frameW || fw;
        const cfh2 = cachedCrop.frameH || fh;
        const cropCenterX2 = (cachedCrop.x + cachedCrop.w * 0.5) / cfw2;
        shiftX = Number(snapToDevice((0.5 - cropCenterX2) * renderW, devScale).toFixed(3));
        const bottomGap2 = Math.max(0, (cfh2 - (cachedCrop.y + cachedCrop.h)) / cfh2);
        shiftY = Number(snapToDevice(Math.max(0, bottomGap2 - 0.02) * renderH * 0.65, devScale).toFixed(3));
      }
    }

    const imgStyles = [
      "width:" + renderW + "px",
      "height:" + renderH + "px",
      "background-image:url('" + escapeAttr(meta.src) + "')",
      "background-size:" + Number((frames * renderW).toFixed(3)) + "px " + renderH + "px",
      "--sa-frames:" + frames,
      "--sa-steps:" + Math.max(1, frames),
      "--sa-strip-end:-" + Number((frames * renderW).toFixed(3)) + "px",
      "--sa-fps:" + fps,
      "--sa-dur:" + durationSec + "s",
      "--sa-scale:" + cssScale,
      "--sa-tx:" + shiftX + "px",
      "--sa-ty:" + shiftY + "px"
    ];
    if (filterParts.length > 0) {
      imgStyles.push("filter:" + filterParts.join(" "));
    }

    const label = o.alt || (sp && sp.name) || speciesId;
    const glintHtml = (resolved.isShiny && !o.silhouette)
      ? '<i class="sa-mon-sprite__glint" aria-hidden="true"></i>'
      : "";

    return (
      '<span class="' + escapeAttr(classes.join(" ")) + '"' +
      ' role="img" aria-label="' + escapeAttr(label) + '"' +
      ' data-species="' + escapeAttr(speciesId) + '"' +
      ' data-stage="' + resolved.stage + '"' +
      (rarityTier ? ' data-rank="' + rarityTier + '"' : "") +
      (resolved.isShiny ? ' data-shiny="1"' : "") +
      ' style="' + wrapStyles.join(";") + '">' +
        '<span class="' + imgClasses.join(" ") + '" style="' + imgStyles.join(";") + '"></span>' +
        glintHtml +
      '</span>'
    );
  }

  function hydrateReactiveSlots() {
    _domHydrateRaf = null;
    if (_dirtyReactiveKeys.size === 0 || typeof document === "undefined") return;
    const keys = Array.from(_dirtyReactiveKeys);
    _dirtyReactiveKeys.clear();
    for (let k = 0; k < keys.length; k++) {
      const spriteKey = keys[k];
      const entry = _cache.get(spriteKey);
      if (!entry || entry.state !== STATES.READY || !entry.img) continue;
      const slots = document.querySelectorAll('.sa-mon-sprite-slot[data-sprite-key="' + spriteKey + '"]');
      for (let i = 0; i < slots.length; i++) {
        const slot = slots[i];
        const sid = slot.getAttribute("data-species") || "";
        if (!sid) continue;
        const size = Number(slot.getAttribute("data-size")) || 48;
        const stage = Number(slot.getAttribute("data-stage")) || 0;
        const isShiny = slot.getAttribute("data-shiny") === "1";
        const silhouette = slot.getAttribute("data-silhouette") === "1";
        const markup = renderDomMarkup(sid, {
          size: size,
          evoStage: stage,
          isShiny: isShiny,
          silhouette: silhouette,
          autoPreload: false
        });
        if (markup) {
          slot.outerHTML = markup;
        }
      }
    }
  }

  function scheduleDomHydration(spriteKey) {
    if (!spriteKey || typeof document === "undefined") return;
    _dirtyReactiveKeys.add(spriteKey);
    if (_domHydrateRaf !== null) return;
    if (typeof requestAnimationFrame === "function") {
      _domHydrateRaf = requestAnimationFrame(hydrateReactiveSlots);
    } else {
      _domHydrateRaf = setTimeout(hydrateReactiveSlots, 16);
    }
  }

  function renderReactiveSlot(speciesId, opts) {
    if (!speciesId) return null;
    const o = opts || {};
    const readyMarkup = renderDomMarkup(speciesId, o);
    if (readyMarkup) return readyMarkup;
    const resolved = resolveEntry(speciesId, o);
    if (!resolved) return null;
    const existing = _cache.get(resolved.key);
    if (existing && existing.state === STATES.ERROR) return null;
    if (!existing || existing.state === STATES.IDLE) {
      loadByKey(resolved.key, resolved.meta);
    }
    const size = Number(o.size) > 0 ? Math.round(Number(o.size)) : 48;
    const fallbackHtml = typeof o.fallbackHtml === "string" ? o.fallbackHtml : "";
    return (
      '<span class="sa-mon-sprite-slot"' +
      ' data-sprite-key="' + escapeAttr(resolved.key) + '"' +
      ' data-species="' + escapeAttr(speciesId) + '"' +
      ' data-stage="' + resolved.stage + '"' +
      ' data-size="' + size + '"' +
      (resolved.isShiny ? ' data-shiny="1"' : "") +
      (o.silhouette ? ' data-silhouette="1"' : "") +
      ' style="display:inline-flex;align-items:center;justify-content:center;width:' + size + 'px;height:' + size + 'px;vertical-align:middle;flex-shrink:0">' +
      fallbackHtml +
      '</span>'
    );
  }

  /* --------------------------------------------------------------------------
   * Maintenance & Diagnostics
   * -------------------------------------------------------------------------- */
  function clearCache() {
    for (const entry of _cache.values()) {
      releaseEntryResources(entry);
    }
    _cache.clear();
    _pendingAutoKeys.clear();
    if (_flushTimer !== null) {
      clearTimeout(_flushTimer);
      _flushTimer = null;
    }
    _loadQueue.length = 0;
  }

  function getStats() {
    const stateCounts = { idle: 0, loading: 0, ready: 0, error: 0 };
    for (const entry of _cache.values()) {
      if (stateCounts[entry.state] != null) stateCounts[entry.state]++;
    }
    return {
      version: VERSION,
      manifestCount: Object.keys(MONSTER_SPRITE_MANIFEST).length,
      cacheSize: _cache.size,
      maxCache: MAX_CACHE,
      activeLoads: _activeLoads,
      queuedLoads: _loadQueue.length,
      states: stateCounts,
      hits: _stats.hits,
      misses: _stats.misses,
      evictions: _stats.evictions,
      flashBaked: _stats.flashBaked,
      errors: _stats.errors
    };
  }

  /* --------------------------------------------------------------------------
   * Exposition publique : window.MonsterSprites
   * -------------------------------------------------------------------------- */
  const MonsterSprites = {
    VERSION: VERSION,
    CONSTANTS: Object.freeze({
      MAX_CACHE: MAX_CACHE,
      DEFAULT_FPS: DEFAULT_FPS,
      DEFAULT_PIVOT_X: DEFAULT_PIVOT_X,
      DEFAULT_PIVOT_Y: DEFAULT_PIVOT_Y,
      MAX_CONCURRENT_LOADS: MAX_CONCURRENT_LOADS,
      SHINY_CSS_FILTER: SHINY_CSS_FILTER,
      STATES: STATES
    }),
    MANIFEST: MONSTER_SPRITE_MANIFEST,
    registerSprite: registerSprite,
    registerManifest: registerManifest,
    unregisterSprite: unregisterSprite,
    isAvailable: isAvailable,
    isReady: isReady,
    getMeta: getMeta,
    preloadSpecies: preloadSpecies,
    preloadList: preloadList,
    preloadTeam: preloadTeam,
    preloadCombat: preloadCombat,
    preloadBiome: preloadBiome,
    drawToCanvas: drawToCanvas,
    renderDomMarkup: renderDomMarkup,
    renderReactiveSlot: renderReactiveSlot,
    clearCache: clearCache,
    getStats: getStats
  };

  global.MonsterSprites = MonsterSprites;
})(typeof window !== "undefined" ? window : globalThis);
