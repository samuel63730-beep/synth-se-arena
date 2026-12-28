/* ============================================================================
   VILLAGE_WEST_INTERIORS.JS — Intérieurs des 4 Maisons des Jardins (V8.0-v32)
   Architecture calée sur chaque façade extérieure (v31) :
   - Barnabé (cottage_blue, 5x4 plain-pied)       : 1 étage jardinier chaleureux
   - Rosalie (cottage_red, 6x5 2 étages + balcon) : RDC floral + Étage balcon
   - Léon    (cottage_wood, 6x4 corps + appentis) : Atelier gauche + Logis droit
   - Céleste (cottage_green, 5x5 tour + serre)    : RDC Officine/Serre + Tourelle
   ============================================================================ */
window.VillageWestInteriors = (() => {
  "use strict";

  const GARDEN_INTERIOR_DEFS = {
    /* ------------------------------------------------------------------------
       1. MAISON DE BARNABÉ (cottage_blue — 5x4 plain-pied)
       ------------------------------------------------------------------------ */
    cottage_blue: {
      id: "cottage_blue",
      title: "🌻 Maison de Barnabé",
      accent: "#3b82f6",
      glowColor: "rgba(254,240,138,.17)",
      w: 12,
      h: 10,
      theme: { wall: "cream", floor: "parquet", frame: "wood", carpet: "green", counter: "wood" },
      floorStyle: "parquet",
      wallBase: "#f7f0df",
      wallWainscot: "#93c5fd",
      wallTrim: "#1d4ed8",
      carpet: { x0: 4, y0: 5, x1: 8, y1: 7, fill: "#dcfce7", border: "#16a34a", inner: "#bbf7d0" },
      spawn: { x: 5, y: 8, dir: "up" },
      companionSpawn: { x: 6, y: 8 },
      exitTiles: [[5, 9], [6, 9]],
      counters: [],
      props: [
        { type: "bed", x: 1, y: 2, h: 2 },
        { type: "nightstand", x: 2, y: 2 },
        { type: "bookshelf", x: 3, y: 2, inspect: {
          title: "Almanachs Horticoles",
          icon: "📚",
          role: "Bibliothèque de Barnabé",
          text: "Des dizaines de carnets de saisons annotés à l'encre bleue : cycles des pluies, semis d'automne et croquis de fleurs rares poussant près de l'étang.",
          statusLine: "🌻 Trente printemps de patience consignés page par page"
        }},
        { type: "pottingBench", x: 5, y: 2, w: 2, inspect: {
          title: "Table de Semis",
          icon: "🪴",
          role: "Atelier de Barnabé",
          text: "Des sachets de graines, de la terre noire encore humide et un éclat de pierre gravée trouvé sous le potager nord… Les motifs géométriques semblent bien plus anciens que le bourg.",
          statusLine: "🔎 Un fragment gravé repose à côté du sécateur"
        }},
        { type: "bookshelf", x: 8, y: 2 },
        { type: "shelfPotions", x: 9, y: 2 },
        { type: "plant", x: 10, y: 2 },
        { type: "barrel", x: 10, y: 4 },
        { type: "barrel", x: 10, y: 5 },
        { type: "planterBox", x: 1, y: 6, w: 2, inspect: {
          title: "Bacs à Boutures",
          icon: "🌱",
          role: "Pépinière intérieure",
          text: "De jeunes pousses de lavande et de menthe douce s'épanouissent à l'abri des courants d'air. L'odeur embaume toute la maison.",
          statusLine: "🌿 Terreau frais et jeunes feuilles vigoureuses"
        }},
        { type: "chair", x: 6, y: 6 },
        { type: "teaTable", x: 7, y: 6, inspect: {
          title: "Théière & Carnet",
          icon: "🫖",
          role: "Coin détente",
          text: "Une tisane à la verveine fume encore doucement dans une tasse en grès. Sur la nappe, un petit mot : « Penser à réparer la bordure de l'étang avec Léon. »",
          statusLine: "☕ Encore tiède"
        }},
        { type: "plant", x: 1, y: 8 },
        { type: "plant", x: 10, y: 8 }
      ],
      wallDecor: [
        { type: "window", x: 2 },
        { type: "flowerGarland", x: 4, w: 4 },
        { type: "window", x: 9 }
      ],
      npcs: []
    },

    /* ------------------------------------------------------------------------
       2A. MAISON DE ROSALIE — RDC (cottage_red — 6x5, 2 étages + balcon)
       ------------------------------------------------------------------------ */
    cottage_red: {
      id: "cottage_red",
      title: "🌷 Maison de Rosalie · RDC",
      accent: "#ec4899",
      glowColor: "rgba(251,207,232,.16)",
      w: 12,
      h: 10,
      theme: { wall: "cream", floor: "checkered", frame: "wood", carpet: "red", counter: "wood" },
      floorStyle: "checkered",
      wallBase: "#fdf2f8",
      wallWainscot: "#f9a8d4",
      wallTrim: "#be185d",
      carpet: { x0: 4, y0: 6, x1: 8, y1: 7, fill: "#9f1239", border: "#fbcfe8", inner: "#be185d" },
      spawn: { x: 6, y: 8, dir: "up" },
      companionSpawn: { x: 7, y: 8 },
      exitTiles: [[6, 9], [7, 9]],
      stairs: [
        {
          x: 10, y: 2, dir: "up", style: "wood",
          targetId: "cottage_red_f2",
          targetSpawn: { x: 10, y: 3, dir: "down" },
          label: "Étage · Balcon"
        }
      ],
      counters: [
        [5, 4], [6, 4], [7, 4]
      ],
      props: [
        { type: "flowerDisplay", x: 1, y: 2, inspect: {
          title: "Étal de Pivoines",
          icon: "💐",
          role: "Atelier Floral de Rosalie",
          text: "Des bouquets de pivoines, de roses sauvages et de lys blancs fraîchement coupés baignent dans des seaux en cuivre.",
          statusLine: "🌷 Parfum délicat de rosée matinale"
        }},
        { type: "flowerDisplay", x: 2, y: 2 },
        { type: "shelfPotions", x: 5, y: 2 },
        { type: "flowerDisplay", x: 6, y: 2 },
        { type: "shelfPotions", x: 7, y: 2 },
        { type: "plant", x: 8, y: 2 },
        { type: "pottingBench", x: 1, y: 5, w: 2, inspect: {
          title: "Établi de Composition",
          icon: "🎀",
          role: "Table de fleuriste",
          text: "Rubans de soie, sécateurs fins et pétales pressés s'étalent sur le bois ciré. Rosalie prépare les couronnes pour les jours de fête du village.",
          statusLine: "🌸 Des pétales de cerisier sèchent sur un buvard"
        }},
        { type: "flowerDisplay", x: 10, y: 5 },
        { type: "plant", x: 1, y: 8 },
        { type: "plant", x: 10, y: 8 }
      ],
      wallDecor: [
        { type: "window", x: 2 },
        { type: "flowerGarland", x: 4, w: 4 },
        { type: "window", x: 8 }
      ],
      npcs: []
    },

    /* ------------------------------------------------------------------------
       2B. MAISON DE ROSALIE — ÉTAGE (Chambre & Balcon fleuri)
       ------------------------------------------------------------------------ */
    cottage_red_f2: {
      id: "cottage_red_f2",
      title: "🌸 Maison de Rosalie · Étage",
      accent: "#f472b6",
      glowColor: "rgba(254,243,199,.22)",
      w: 12,
      h: 9,
      theme: { wall: "noble", floor: "parquet", frame: "wood", carpet: "amber", counter: "wood" },
      floorStyle: "parquet",
      wallBase: "#fff7ed",
      wallWainscot: "#fdba74",
      wallTrim: "#be185d",
      carpet: { x0: 4, y0: 4, x1: 7, y1: 6, fill: "#fef3c7", border: "#f59e0b", inner: "#fde68a" },
      sunbeams: [{ x: 5, w: 2, color: "rgba(254,249,195,.22)" }],
      spawn: { x: 10, y: 3, dir: "down" },
      companionSpawn: { x: 9, y: 3 },
      exitTiles: [],
      stairs: [
        {
          x: 10, y: 2, dir: "down", style: "wood",
          targetId: "cottage_red",
          targetSpawn: { x: 10, y: 3, dir: "down" },
          label: "RDC · Atelier"
        }
      ],
      counters: [],
      props: [
        { type: "bed", x: 1, y: 2, h: 2 },
        { type: "nightstand", x: 2, y: 2 },
        { type: "wardrobe", x: 3, y: 2 },
        { type: "flowerDisplay", x: 4, y: 2, inspect: {
          title: "Balcon Fleuri",
          icon: "🌺",
          role: "Vue sur les Jardins",
          text: "À travers la porte-fenêtre du balcon, on domine les toits des Jardins, les arches de rosiers et les reflets de l'étang aux nénuphars. Au loin, une brume argentée entoure toute l'île.",
          statusLine: "🌅 Vue imprenable depuis l'étage de Rosalie"
        }},
        { type: "flowerDisplay", x: 7, y: 2 },
        { type: "bookshelf", x: 8, y: 2, inspect: {
          title: "Herbier Illustré",
          icon: "📖",
          role: "Collection de Rosalie",
          text: "Des aquarelles minutieuses classent chaque fleur des Jardins. Une page est marquée d'un ruban rose : « Fleurs de brume — n'éclosent qu'à la rosée du large. »",
          statusLine: "🎨 Planches botaniques peintes à la main"
        }},
        { type: "chair", x: 4, y: 5 },
        { type: "teaTable", x: 5, y: 5 },
        { type: "chair", x: 6, y: 5 },
        { type: "chest", x: 8, y: 6 },
        { type: "plant", x: 1, y: 7 },
        { type: "plant", x: 10, y: 7 }
      ],
      wallDecor: [
        { type: "window", x: 2 },
        { type: "balconyDoor", x: 5, w: 2 },
        { type: "flowerGarland", x: 8, w: 2 }
      ],
      npcs: []
    },

    /* ------------------------------------------------------------------------
       3. ATELIER DE LÉON (cottage_wood — 6x4, Appentis gauche + Logis droit)
       ------------------------------------------------------------------------ */
    cottage_wood: {
      id: "cottage_wood",
      title: "🪵 Atelier & Logis de Léon",
      accent: "#ea580c",
      glowColor: "rgba(251,191,36,.16)",
      w: 13,
      h: 10,
      theme: { wall: "noble", floor: "parquet", frame: "wood", carpet: "amber", counter: "wood" },
      floorStyle: "parquet",
      floorZones: [
        { x0: 1, y0: 2, x1: 4, y1: 8, floor: "stone" }
      ],
      extraWalls: [
        [5, 2], [5, 3], [5, 4], [5, 7], [5, 8]
      ],
      wallBase: "#f5e6d3",
      wallWainscot: "#92400e",
      wallTrim: "#78350f",
      carpet: { x0: 7, y0: 5, x1: 10, y1: 7, fill: "#b45309", border: "#fde68a", inner: "#d97706" },
      spawn: { x: 8, y: 8, dir: "up" },
      companionSpawn: { x: 7, y: 8 },
      exitTiles: [[7, 9], [8, 9]],
      counters: [],
      props: [
        { type: "carpenterBench", x: 1, y: 2, w: 2, inspect: {
          title: "Établi & Plans de Léon",
          icon: "📐",
          role: "Appentis de menuiserie",
          text: "Entre les copeaux de cèdre et les ciseaux à bois repose un croquis jauni signé par son grand-père : des courbes de coque bien trop vastes pour un simple ponton… « Un jour, la quille reprendra la mer. »",
          statusLine: "⚓ Un vieux plan naval conservé avec soin"
        }},
        { type: "toolRack", x: 3, y: 2 },
        { type: "lumberStack", x: 1, y: 5, w: 2, inspect: {
          title: "Planches de Chêne & Cèdre",
          icon: "🪵",
          role: "Stock de charpente",
          text: "Du bois sec soigneusement empilé et raboté. C'est avec ces poutres que Léon entretient le pont de l'étang, les bancs du belvédère et les charpentes du bourg.",
          statusLine: "🪚 Odeur chaleureuse de résine et de sciure"
        }},
        { type: "barrel", x: 1, y: 8 },
        { type: "barrel", x: 2, y: 8 },
        { type: "bookshelf", x: 6, y: 2 },
        { type: "fireplace", x: 7, y: 2, w: 2, inspect: {
          title: "Âtre Crépitant",
          icon: "🔥",
          role: "Foyer du logis",
          text: "Quelques bûches de cèdre rougeoyantes réchauffent doucement le logis. Des copeaux secs sèchent dans un panier à côté du foyer.",
          statusLine: "✨ Une chaleur douce enveloppe la pièce"
        }},
        { type: "nightstand", x: 10, y: 2 },
        { type: "bed", x: 11, y: 2, h: 2 },
        { type: "chair", x: 7, y: 5 },
        { type: "teaTable", x: 8, y: 5 },
        { type: "chair", x: 9, y: 5 },
        { type: "chest", x: 11, y: 7 },
        { type: "plant", x: 6, y: 8 },
        { type: "plant", x: 11, y: 8 }
      ],
      wallDecor: [
        { type: "blueprintWall", x: 2, w: 2 },
        { type: "chimneyFlue", x: 7, w: 2 },
        { type: "window", x: 10 }
      ],
      npcs: []
    },

    /* ------------------------------------------------------------------------
       4A. HERBORISTERIE DE CÉLESTE — RDC (cottage_green — Tourelle + Officine + Serre)
       ------------------------------------------------------------------------ */
    cottage_green: {
      id: "cottage_green",
      title: "🍃 Herboristerie & Serre · RDC",
      accent: "#10b981",
      glowColor: "rgba(167,243,208,.18)",
      w: 13,
      h: 10,
      theme: { wall: "sage", floor: "parquet", frame: "wood", carpet: "green", counter: "wood" },
      floorStyle: "parquet",
      floorZones: [
        { x0: 1, y0: 2, x1: 3, y1: 8, floor: "stone" },
        { x0: 8, y0: 2, x1: 11, y1: 8, floor: "pasture_grass" }
      ],
      extraWalls: [
        [4, 2], [4, 3], [4, 4], [4, 7], [4, 8]
      ],
      sunbeams: [{ x: 8, w: 4, color: "rgba(167,243,208,.20)" }],
      wallBase: "#ecfdf5",
      wallWainscot: "#6ee7b7",
      wallTrim: "#047857",
      carpet: { x0: 5, y0: 5, x1: 7, y1: 7, fill: "#065f46", border: "#86efac", inner: "#047857" },
      spawn: { x: 6, y: 8, dir: "up" },
      companionSpawn: { x: 5, y: 8 },
      exitTiles: [[5, 9], [6, 9]],
      stairs: [
        {
          x: 1, y: 2, dir: "up", style: "stone",
          targetId: "cottage_green_f2",
          targetSpawn: { x: 2, y: 5, dir: "right" },
          label: "Étage · Tourelle"
        }
      ],
      counters: [],
      props: [
        { type: "cauldron", x: 3, y: 2, inspect: {
          title: "Chaudron d'Infusion",
          icon: "🧪",
          role: "Base de la Tourelle",
          text: "Une décoction émeraude frémit à feu doux dans ce chaudron de fonte. Céleste y prépare des baumes apaisants destinés à l'Infirmerie de Clara.",
          statusLine: "💚 Vapeurs d'eucalyptus, de sauge et de miel"
        }},
        { type: "barrel", x: 1, y: 8 },
        { type: "chest", x: 2, y: 8 },
        { type: "herbTable", x: 5, y: 2, w: 2, inspect: {
          title: "Comptoir d'Apothicaire",
          icon: "🌿",
          role: "Officine de Céleste",
          text: "Mortier de pierre, balances de précision et fioles étiquetées s'alignent en bon ordre. Chaque flacon porte la date de cueillette et le lieu du jardin.",
          statusLine: "⚗️ Préparations médicinales de première fraîcheur"
        }},
        { type: "medCabinet", x: 7, y: 2 },
        { type: "pottingBench", x: 9, y: 2, w: 2 },
        { type: "plant", x: 11, y: 2 },
        { type: "planterBox", x: 9, y: 5, w: 2, inspect: {
          title: "Serre aux Simples",
          icon: "🪴",
          role: "Verrière botanique",
          text: "Sous le toit de verre baigné de lumière, la chaleur humide permet de cultiver des plantes médicinales rares qui ne survivraient pas au vent salé du large.",
          statusLine: "☀️ L'air tiède sent la terre mouillée et l'églantier"
        }},
        { type: "plant", x: 11, y: 4 },
        { type: "planterBox", x: 9, y: 7, w: 2 },
        { type: "waterTrough", x: 8, y: 8 },
        { type: "plant", x: 11, y: 8 }
      ],
      wallDecor: [
        { type: "window", x: 2 },
        { type: "herbShelfWall", x: 5, w: 2 },
        { type: "greenhouseGlass", x: 8, w: 4 }
      ],
      npcs: []
    },

    /* ------------------------------------------------------------------------
       4B. HERBORISTERIE DE CÉLESTE — ÉTAGE (Tour d'Étude en pierre, 8x8)
       ------------------------------------------------------------------------ */
    cottage_green_f2: {
      id: "cottage_green_f2",
      title: "🗼 Tourelle de Céleste · Étage",
      accent: "#34d399",
      glowColor: "rgba(167,243,208,.18)",
      w: 8,
      h: 8,
      theme: { wall: "sage", floor: "stone", frame: "stone", carpet: "green", counter: "wood" },
      floorStyle: "stone",
      wallBase: "#d1fae5",
      wallWainscot: "#475569",
      wallTrim: "#059669",
      carpet: { x0: 2, y0: 3, x1: 4, y1: 5, fill: "#065f46", border: "#6ee7b7", inner: "#047857" },
      spawn: { x: 2, y: 5, dir: "right" },
      companionSpawn: { x: 3, y: 5 },
      exitTiles: [],
      stairs: [
        {
          x: 1, y: 5, dir: "down", style: "stone",
          targetId: "cottage_green",
          targetSpawn: { x: 1, y: 3, dir: "down" },
          label: "RDC · Officine"
        }
      ],
      counters: [],
      props: [
        { type: "bookshelf", x: 1, y: 2, inspect: {
          title: "Traités d'Alchimie Douce",
          icon: "📚",
          role: "Bibliothèque de la Tourelle",
          text: "Des ouvrages reliés de cuir vert détaillent les propriétés des plantes de l'île et les soins adaptés aux créatures blessées après un tournoi.",
          statusLine: "🍃 Recettes d'onguents et d'élixirs"
        }},
        { type: "grimoireStand", x: 3, y: 2, inspect: {
          title: "Herbier Ancien de la Tourelle",
          icon: "📜",
          role: "Manuscrit botanique",
          text: "Entre deux pages jaunies sont pressées des feuilles inconnues sur l'île. Une note en marge précise : « Semences rapportées d'outre-brume… avant que les routes maritimes ne se referment. »",
          statusLine: "✨ Les nervures des feuilles luisent encore légèrement"
        }},
        { type: "bookshelf", x: 6, y: 2 },
        { type: "nightstand", x: 5, y: 4 },
        { type: "bed", x: 6, y: 4, h: 2 },
        { type: "plant", x: 1, y: 6 },
        { type: "plant", x: 6, y: 6 }
      ],
      wallDecor: [
        { type: "window", x: 2 },
        { type: "herbShelfWall", x: 3, w: 2 },
        { type: "window", x: 5 }
      ],
      npcs: []
    }
  };

  if (typeof window !== "undefined" && window.VillageInteriorsData && window.VillageInteriorsData.INTERIOR_DEFS) {
    Object.assign(window.VillageInteriorsData.INTERIOR_DEFS, GARDEN_INTERIOR_DEFS);
  }

  return { GARDEN_INTERIOR_DEFS };
})();
