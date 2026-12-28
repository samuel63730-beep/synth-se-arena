/* ============================================================================
   VILLAGE CENTRAL 2D — Données des Intérieurs & PNJ Métiers (Découpage 2B-4)
   ============================================================================ */
window.VillageInteriorsData = (() => {
  "use strict";

  const INTERIOR_DEFS = {
    infirmary: {
      id: "infirmary",
      title: "🏥 Infirmerie · Soins",
      accent: "#e11d48",
      w: 12,
      h: 10,
      floorStyle: "parquet",
      wallBase: "#f4f6f9",
      wallWainscot: "#fda4af",
      wallTrim: "#e11d48",
      carpet: { x0: 4, y0: 6, x1: 7, y1: 7, fill: "#dcfce7", border: "#34d399", inner: "#f0fdf4" },
      serviceSpot: { x: 5, y: 5 },
      spawn: { x: 5, y: 8, dir: "up" },
      companionSpawn: { x: 6, y: 8 },
      exitTiles: [[5, 9], [6, 9]],
      counters: [
        [4, 2], [7, 2],
        [4, 3], [7, 3],
        [4, 4], [5, 4], [6, 4], [7, 4]
      ],
      props: [
        { type: "plant", x: 1, y: 2 },
        { type: "plant", x: 10, y: 2 },
        { type: "plant", x: 1, y: 8 },
        { type: "plant", x: 10, y: 8 },
        { type: "healMachine", x: 5, y: 2 },
        { type: "medCabinet", x: 6, y: 2 },
        { type: "bed", x: 1, y: 3, h: 2 },
        { type: "bed", x: 10, y: 3, h: 2 },
        { type: "nightstand", x: 2, y: 3 },
        { type: "nightstand", x: 9, y: 3 }
      ],
      wallDecor: [
        { type: "window", x: 2 },
        { type: "medCross", x: 5, w: 2 },
        { type: "window", x: 9 }
      ],
      npcs: [
        {
          id: "infirmary_nurse",
          name: "Infirmière Clara",
          role: "Soigneuse de l'Infirmerie",
          icon: "🏥",
          x: 5,
          y: 3,
          dir: "down",
          tunic: "#f43f5e",
          trim: "#ffe4e6",
          skin: "#f8d4b0",
          hair: "#9f1239",
          hat: "nurse",
          service: "infirmary",
          counterZone: { x0: 4, x1: 7, y0: 4, y1: 4 }
        }
      ]
    },
    shop: {
      id: "shop",
      title: "🛒 Boutique · Marchand",
      accent: "#3b82f6",
      w: 12,
      h: 10,
      floorStyle: "checkered",
      wallBase: "#fbf4e4",
      wallWainscot: "#bfdbfe",
      wallTrim: "#2563eb",
      carpet: { x0: 4, y0: 6, x1: 7, y1: 7, fill: "#1d4ed8", border: "#facc15", inner: "#2563eb" },
      serviceSpot: { x: 5, y: 5 },
      spawn: { x: 5, y: 8, dir: "up" },
      companionSpawn: { x: 6, y: 8 },
      exitTiles: [[5, 9], [6, 9]],
      counters: [
        [4, 2], [7, 2],
        [4, 3], [7, 3],
        [4, 4], [5, 4], [6, 4], [7, 4]
      ],
      props: [
        { type: "shelfPotions", x: 1, y: 2 },
        { type: "shelfPotions", x: 2, y: 2 },
        { type: "shelfSeals", x: 5, y: 2 },
        { type: "shelfSeals", x: 6, y: 2 },
        { type: "shelfSeals", x: 9, y: 2 },
        { type: "shelfPotions", x: 10, y: 2 },
        { type: "rackMix", x: 1, y: 5 },
        { type: "rackMix", x: 2, y: 5 },
        { type: "rackSeals", x: 9, y: 5 },
        { type: "rackSeals", x: 10, y: 5 },
        { type: "plant", x: 1, y: 8 },
        { type: "plant", x: 10, y: 8 }
      ],
      wallDecor: [
        { type: "awning", x: 1, w: 10 },
        { type: "window", x: 3 },
        { type: "shopCrest", x: 5, w: 2 },
        { type: "window", x: 8 }
      ],
      npcs: [
        {
          id: "shop_merchant",
          name: "Marchand Barnabé",
          role: "Commerçant du Village",
          icon: "🛒",
          x: 5,
          y: 3,
          dir: "down",
          tunic: "#0f766e",
          trim: "#facc15",
          skin: "#ecc296",
          hair: "#3f2a1d",
          hat: "turban",
          service: "shop",
          counterZone: { x0: 4, x1: 7, y0: 4, y1: 4 }
        }
      ]
    },
    enclosure: {
      id: "enclosure",
      title: "🐾 Enclos · Réserve PC",
      accent: "#16a34a",
      glowColor: "rgba(187,247,208,.15)",
      w: 12,
      h: 10,
      floorStyle: "pasture",
      counterStyle: "enclosure",
      wallBase: "#f5efe0",
      wallWainscot: "#c2955d",
      wallTrim: "#15803d",
      carpet: { x0: 4, y0: 6, x1: 7, y1: 7, fill: "#dcfce7", border: "#16a34a", inner: "#bbf7d0" },
      serviceSpot: { x: 5, y: 5 },
      spawn: { x: 5, y: 8, dir: "up" },
      companionSpawn: { x: 6, y: 8 },
      exitTiles: [[5, 9], [6, 9]],
      counters: [
        [4, 2], [7, 2],
        [4, 3], [7, 3],
        [4, 4], [5, 4], [6, 4], [7, 4]
      ],
      props: [
        { type: "hayBale", x: 1, y: 2 },
        { type: "hayBale", x: 2, y: 2 },
        { type: "ledgerStand", x: 5, y: 2 },
        { type: "pcTerminal", x: 6, y: 2 },
        { type: "waterTrough", x: 9, y: 2 },
        { type: "hayBale", x: 10, y: 2 },
        { type: "enclosureFence", x: 1, y: 5 },
        { type: "enclosureFence", x: 2, y: 5 },
        { type: "enclosureFence", x: 9, y: 5 },
        { type: "enclosureFence", x: 10, y: 5 },
        { type: "petBowl", x: 2, y: 6 },
        { type: "petBowl", x: 9, y: 6 },
        { type: "plant", x: 1, y: 8 },
        { type: "plant", x: 10, y: 8 }
      ],
      wallDecor: [
        { type: "window", x: 2 },
        { type: "enclosureCrest", x: 5, w: 2 },
        { type: "window", x: 9 }
      ],
      npcs: [
        {
          id: "enclosure_keeper",
          name: "Gardien Léon",
          role: "Gardien de l'Enclos & Réserve PC",
          icon: "🐾",
          x: 5,
          y: 3,
          dir: "down",
          tunic: "#15803d",
          trim: "#fde047",
          skin: "#f1c27d",
          hair: "#78350f",
          hat: "straw",
          service: "enclosure",
          counterZone: { x0: 4, x1: 7, y0: 4, y1: 4 }
        }
      ]
    },
    synthesis: {
      id: "synthesis",
      title: "🔮 Sanctuaire · Synthèse",
      accent: "#7c3aed",
      glowColor: "rgba(192,132,252,.18)",
      w: 12,
      h: 10,
      floorStyle: "runic",
      counterStyle: "altar",
      wallBase: "#2e2246",
      wallWainscot: "#5b21b6",
      wallTrim: "#a78bfa",
      carpet: { x0: 4, y0: 6, x1: 7, y1: 7, fill: "#4c1d95", border: "#c084fc", inner: "#5b21b6" },
      serviceSpot: { x: 5, y: 5 },
      spawn: { x: 5, y: 8, dir: "up" },
      companionSpawn: { x: 6, y: 8 },
      exitTiles: [[5, 9], [6, 9]],
      counters: [
        [4, 4], [5, 4], [6, 4], [7, 4]
      ],
      props: [
        { type: "runePillar", x: 1, y: 2 },
        { type: "bookshelf", x: 2, y: 2 },
        { type: "bookshelf", x: 3, y: 2 },
        { type: "grimoireStand", x: 5, y: 2 },
        { type: "grimoireStand", x: 6, y: 2 },
        { type: "bookshelf", x: 8, y: 2 },
        { type: "bookshelf", x: 9, y: 2 },
        { type: "runePillar", x: 10, y: 2 },
        { type: "runeBrazier", x: 3, y: 4 },
        { type: "runeBrazier", x: 8, y: 4 },
        { type: "runePillar", x: 1, y: 7 },
        { type: "runePillar", x: 10, y: 7 }
      ],
      wallDecor: [
        { type: "stainedGlass", x: 2 },
        { type: "runeCrest", x: 5, w: 2 },
        { type: "stainedGlass", x: 9 }
      ],
      npcs: [
        {
          id: "synthesis_alchemist",
          name: "Alchimiste Lyra",
          role: "Gardienne de l'Autel Runique",
          icon: "🔮",
          x: 5,
          y: 3,
          dir: "down",
          tunic: "#5b21b6",
          trim: "#e9d5ff",
          skin: "#f5d0a9",
          hair: "#e2e8f0",
          hat: "hood",
          service: "synthesis",
          counterZone: { x0: 4, x1: 7, y0: 4, y1: 4 }
        }
      ]
    },
    forge: {
      id: "forge",
      title: "⚒️ Forge & Camp d'Entraîn.",
      accent: "#ea580c",
      glowColor: "rgba(251,146,60,.18)",
      w: 12,
      h: 10,
      floorStyle: "stone",
      counterStyle: "forge",
      wallBase: "#3b2f2f",
      wallWainscot: "#7c2d12",
      wallTrim: "#f97316",
      carpet: { x0: 4, y0: 6, x1: 7, y1: 7, fill: "#7c2d12", border: "#f59e0b", inner: "#9a3412" },
      serviceSpot: { x: 3, y: 5 },
      serviceSpots: [{ x: 3, y: 5 }, { x: 8, y: 5 }],
      spawn: { x: 5, y: 8, dir: "up" },
      companionSpawn: { x: 6, y: 8 },
      exitTiles: [[5, 9], [6, 9]],
      counters: [
        [2, 4], [3, 4], [4, 4],
        [7, 4], [8, 4], [9, 4]
      ],
      props: [
        { type: "forgeHearth", x: 1, y: 2 },
        { type: "forgeHearth", x: 2, y: 2 },
        { type: "anvil", x: 4, y: 2 },
        { type: "weaponRack", x: 5, y: 2 },
        { type: "weaponRack", x: 6, y: 2 },
        { type: "trainingDummy", x: 9, y: 2 },
        { type: "trainingDummy", x: 10, y: 2 },
        { type: "barrel", x: 1, y: 6 },
        { type: "trainingDummy", x: 10, y: 6 },
        { type: "plant", x: 1, y: 8 },
        { type: "plant", x: 10, y: 8 }
      ],
      wallDecor: [
        { type: "forgeBanner", x: 2, w: 2 },
        { type: "window", x: 5 },
        { type: "trainingBanner", x: 8, w: 2 }
      ],
      npcs: [
        {
          id: "forge_blacksmith",
          name: "Forgeron Borin",
          role: "Maître de la Forge",
          icon: "⚒️",
          x: 3,
          y: 3,
          dir: "down",
          tunic: "#9a3412",
          trim: "#fdba74",
          skin: "#eab676",
          hair: "#475569",
          hat: "bandana",
          service: "forge",
          counterZone: { x0: 2, x1: 4, y0: 4, y1: 4 }
        },
        {
          id: "forge_instructor",
          name: "Instructrice Kora",
          role: "Chef du Camp d'Entraînement",
          icon: "⛺",
          x: 8,
          y: 3,
          dir: "down",
          tunic: "#0369a1",
          trim: "#7dd3fc",
          skin: "#f5cfa0",
          hair: "#1e293b",
          hat: "headband",
          service: "training",
          counterZone: { x0: 7, x1: 9, y0: 4, y1: 4 }
        }
      ]
    },
    training: {
      id: "training",
      title: "⛺ Camp d'Entraînement",
      accent: "#0284c7",
      glowColor: "rgba(125,211,252,.15)",
      w: 12,
      h: 10,
      floorStyle: "parquet",
      counterStyle: "wood",
      wallBase: "#e8f1f8",
      wallWainscot: "#7dd3fc",
      wallTrim: "#0284c7",
      carpet: { x0: 3, y0: 6, x1: 8, y1: 7, fill: "#0369a1", border: "#38bdf8", inner: "#0284c7" },
      serviceSpot: { x: 5, y: 5 },
      spawn: { x: 5, y: 8, dir: "up" },
      companionSpawn: { x: 6, y: 8 },
      exitTiles: [[5, 9], [6, 9]],
      counters: [
        [4, 4], [5, 4], [6, 4], [7, 4]
      ],
      props: [
        { type: "trainingDummy", x: 1, y: 2 },
        { type: "trainingDummy", x: 2, y: 2 },
        { type: "weaponRack", x: 5, y: 2 },
        { type: "weaponRack", x: 6, y: 2 },
        { type: "trainingDummy", x: 9, y: 2 },
        { type: "trainingDummy", x: 10, y: 2 },
        { type: "barrel", x: 1, y: 6 },
        { type: "barrel", x: 10, y: 6 },
        { type: "plant", x: 1, y: 8 },
        { type: "plant", x: 10, y: 8 }
      ],
      wallDecor: [
        { type: "window", x: 2 },
        { type: "trainingBanner", x: 5, w: 2 },
        { type: "window", x: 9 }
      ],
      npcs: [
        {
          id: "training_instructor",
          name: "Instructrice Kora",
          role: "Chef du Camp d'Entraînement",
          icon: "⛺",
          x: 5,
          y: 3,
          dir: "down",
          tunic: "#0369a1",
          trim: "#7dd3fc",
          skin: "#f5cfa0",
          hair: "#1e293b",
          hat: "headband",
          service: "training",
          counterZone: { x0: 4, x1: 7, y0: 4, y1: 4 }
        }
      ]
    },
    hq: {
      id: "hq",
      title: "🏛️ Mairie · Intendance QG",
      accent: "#0f766e",
      glowColor: "rgba(254,240,138,.16)",
      w: 12,
      h: 10,
      floorStyle: "noble",
      counterStyle: "noble",
      wallBase: "#f5efe0",
      wallWainscot: "#99f6e4",
      wallTrim: "#0f766e",
      carpet: { x0: 4, y0: 5, x1: 7, y1: 8, fill: "#991b1b", border: "#fbbf24", inner: "#b91c1c" },
      serviceSpot: { x: 5, y: 5 },
      spawn: { x: 5, y: 8, dir: "up" },
      companionSpawn: { x: 6, y: 8 },
      exitTiles: [[5, 9], [6, 9]],
      counters: [
        [4, 2], [7, 2],
        [4, 3], [7, 3],
        [4, 4], [5, 4], [6, 4], [7, 4]
      ],
      props: [
        { type: "bookshelf", x: 1, y: 2 },
        { type: "bookshelf", x: 2, y: 2 },
        { type: "globeStand", x: 3, y: 2 },
        { type: "bookshelf", x: 5, y: 2 },
        { type: "bookshelf", x: 6, y: 2 },
        { type: "ledgerStand", x: 8, y: 2 },
        { type: "bookshelf", x: 9, y: 2 },
        { type: "bookshelf", x: 10, y: 2 },
        { type: "plant", x: 1, y: 5 },
        { type: "plant", x: 10, y: 5 },
        { type: "plant", x: 1, y: 8 },
        { type: "plant", x: 10, y: 8 }
      ],
      wallDecor: [
        { type: "window", x: 2 },
        { type: "worldMap", x: 4, w: 4 },
        { type: "window", x: 9 }
      ],
      npcs: [
        {
          id: "hq_steward",
          name: "Intendant Victor",
          role: "Intendant de la Mairie",
          icon: "🏛️",
          x: 5,
          y: 3,
          dir: "down",
          tunic: "#0f766e",
          trim: "#fbbf24",
          skin: "#f1c27d",
          hair: "#64748b",
          hat: "beret",
          service: "hq",
          counterZone: { x0: 4, x1: 7, y0: 4, y1: 4 }
        }
      ]
    },
    dojo: {
      id: "dojo",
      title: "🏠 Maison du Bourg",
      accent: "#d97706",
      glowColor: "rgba(253,230,138,.14)",
      w: 12,
      h: 10,
      floorStyle: "parquet",
      counterStyle: "hq",
      wallBase: "#f5ead6",
      wallWainscot: "#8b5a2b",
      wallTrim: "#4a2e16",
      carpet: { x0: 4, y0: 5, x1: 7, y1: 7, fill: "#fef3c7", border: "#9a6b43", inner: "#fde68a" },
      serviceSpot: { x: 5, y: 5 },
      spawn: { x: 5, y: 8, dir: "up" },
      companionSpawn: { x: 6, y: 8 },
      exitTiles: [[5, 9], [6, 9]],
      counters: [],
      props: [
        { type: "bookshelf", x: 1, y: 2 },
        { type: "bookshelf", x: 2, y: 2 },
        { type: "plant", x: 4, y: 2 },
        { type: "plant", x: 7, y: 2 },
        { type: "bed", x: 9, y: 2 },
        { type: "nightstand", x: 10, y: 2 },
        { type: "barrel", x: 1, y: 7 },
        { type: "plant", x: 10, y: 7 }
      ],
      wallDecor: [
        { type: "window", x: 3 },
        { type: "worldMap", x: 5, w: 2 },
        { type: "window", x: 8 }
      ],
      npcs: [
        {
          id: "villager_east",
          name: "Ancien Balthazar",
          role: "Habitant du Bourg",
          icon: "🏠",
          x: 5,
          y: 4,
          dir: "down",
          tunic: "#6b7280",
          trim: "#fde68a",
          skin: "#e0ac69",
          hair: "#cbd5e1",
          hat: "none",
          service: null,
          dialogue: "Installe-toi au chaud ! Cette maison servait autrefois de salle d'entraînement, mais Maître Kenji a désormais déplacé l'Arène du Dojo au Sanctuaire, tout au Nord du village.",
          statusLine: "🏠 Maison paisible du quartier Est"
        }
      ]
    },
    tower: {
      id: "tower",
      title: "🗼 Tour d'Éveil · Hall Astral",
      accent: "#38bdf8",
      glowColor: "rgba(56,189,248,.20)",
      w: 12,
      h: 10,
      floorStyle: "astral",
      counterStyle: "astral",
      wallBase: "#1e293b",
      wallWainscot: "#1d4ed8",
      wallTrim: "#38bdf8",
      carpet: { x0: 4, y0: 6, x1: 7, y1: 7, fill: "#1e3a8a", border: "#38bdf8", inner: "#1d4ed8" },
      serviceSpot: { x: 5, y: 5 },
      spawn: { x: 5, y: 8, dir: "up" },
      companionSpawn: { x: 6, y: 8 },
      exitTiles: [[5, 9], [6, 9]],
      counters: [
        [4, 4], [5, 4], [6, 4], [7, 4]
      ],
      props: [
        { type: "astralCrystal", x: 1, y: 2 },
        { type: "runePillar", x: 3, y: 2 },
        { type: "astralPortal", x: 5, y: 2 },
        { type: "astralPortal", x: 6, y: 2 },
        { type: "runePillar", x: 8, y: 2 },
        { type: "astralCrystal", x: 10, y: 2 },
        { type: "astralCrystal", x: 1, y: 6 },
        { type: "astralCrystal", x: 10, y: 6 }
      ],
      wallDecor: [
        { type: "stainedGlass", x: 2 },
        { type: "astralArch", x: 4, w: 4 },
        { type: "stainedGlass", x: 9 }
      ],
      npcs: [
        {
          id: "tower_guardian",
          name: "Gardien Orion",
          role: "Sentinelle Astrale de la Tour",
          icon: "🗼",
          x: 5,
          y: 3,
          dir: "down",
          tunic: "#1d4ed8",
          trim: "#7dd3fc",
          skin: "#f1c27d",
          hair: "#cbd5e1",
          hat: "helm",
          service: "tower",
          counterZone: { x0: 4, x1: 7, y0: 4, y1: 4 }
        }
      ]
    }
  };

  return { INTERIOR_DEFS };
})();
