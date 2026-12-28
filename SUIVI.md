# SUIVI DE PROJET — SYNTHÈSE ARENA (V8.0 Modulaire)

> **Mémoire centrale active.** Lire **uniquement** ce fichier + les fichiers ciblés (§5). *(Archives : `HISTORIQUE.md`, ne jamais ouvrir.)*

---

## 1. Protocole Anti-Saturation, Garde-fou Taille & Intégrité

1. **Workflow 100 % mobile :** Livrer l'**archive `.zip` complète** (**59 fichiers** hors PNG : `index.html`, `styles.css`, `55` `.js`, `SUIVI.md`, `HISTORIQUE.md`, `1 548` PNG `assets/monsters/`, `34` PNG `assets/tiles/`, **`62` PNG temp. `_tilesets_ref/`** = **`1 703` entrées**).
2. **RÈGLE ANTI-SATURATION (CRITIQUE — 1 Micro-Étape = 1 Chat Neuf) :**
   - **Budget strict par discussion :** **1 seule micro-étape**, **`≤ 25–30 Ko` de code généré max** (`≤ 700` lignes), **`≤ 3` appels Python** (1: scan+SUIVI, 2: lecture ciblée/PIL, 3: écriture+vérif+zip). **Ne jamais enchaîner 2 micro-étapes dans le même chat.**
   - **Séparation PIL / Code :** **JAMAIS** d'inspection/export PNG (PIL) dans la même étape que l'écriture d'un fichier de rendu (`*_render.js` ou `*_buildings.js`).
   - **Pas de ré-export inutile :** vérifier d'abord la colonne *Déjà exportés* (§5) avant d'ouvrir `_tilesets_ref/`.
   - **Pas de gonflement de `tile_atlas.js` (`39,6 Ko`) :** chaque nouveau biome (Volcan→Sanctuaire) déclare ses feuilles/clés dans un petit fichier dédié `biome_<x>_atlas.js` (`≤ 15 Ko`) branché sur `MapEngine.SpriteAtlas` + `window.TileAtlas`.
3. **Seuils stricts (octets) :** Code (`.js`, `.html`, `.css`) **`≤ 80 000 B`** (vigilance `65 000 B`) · `SUIVI.md` **`≤ 14 000 B`**.
4. **Scan poids obligatoire (1er appel Python) :**
   ```python
   over = [(i.filename, i.file_size) for i in z.infolist()
           if not i.is_dir() and not i.filename.endswith(".png")
           and i.filename != "HISTORIQUE.md" and i.file_size > 80000]
   ```
   Si `over` non vide : **`⚠️ ALERTE POIDS > 80 000 OCTETS`** et découpage préalable.
5. **Règle d'ouverture minimale :** ne jamais lister `assets/monsters/`, `assets/tiles/` ou `_tilesets_ref/` en entier ; ouvrir uniquement 1–2 `.js` cibles par tranches + les seuls PNG de l'étape ; copie binaire pure (SHA-256 `100 %`) + contrôle syntaxe JS/HTML/CSS `0` erreur.
6. **Réponse ultra-concise :** (1) alerte poids + bilan 3–5 puces + contrôles syntaxe/SHA-256, (2) `.zip` téléchargeable, (3) modèle IA recommandé, (4) prompt suivant prêt à coller en bloc ```` ```text ... ``` ````.

---

## 2. Architecture active (55 fichiers de code + 2 docs)

- **Chargement (`index.html`, `9,2 Ko` + `styles.css`, `63,5 Ko`) :** ordre strict des `55` `.js` (`audio`, `data_*`, `monster_sprites`, `arena_canvas`, `combat_*`, `world_biomes*`, `biome_prairie`, `biome_foret`, `biome_marais`, `biome_desert`, `biome_volcan`, `world_gen`, `map_*`, `tile_atlas`, `biome_volcan_atlas`, `world_render_terrain`→`walls`→`biome_prairie_*`→`biome_foret_*`→`biome_marais_*`→`biome_desert_*`→`biome_volcan_render`→`biome_volcan_buildings`→`sprites`→`world_render`, `world_interactions`, `world_engine`, `village*`, `pause_menu`, `app_*`).
- **Ponts critiques :** `window._WE` (`CONNECTED_BIOMES` / `BIOME_RENDERERS` / `FORET_BUILDINGS` / `MARAIS_BUILDINGS` / `DESERT_BUILDINGS` / `VOLCAN_BUILDINGS`), `window._Village2DInternal` ↔ `Village2DRender`, `VillageInteriors` → `VillageInteriorsRender`, `window.TileAtlas` (`1181` clés + `26` sources) + `window.VolcanAtlas` (`627` clés `v5.*`, 4 PNG-8 dédiés + 4 partagés), `window.returnToVillageSpawn` + `ensureEmergencyWakeupState`, `registerOwnedSpecies()` / `getSpeciesObtainability()`.

---

## 3. Invariants stricts du jeu (à ne jamais casser)

- **Bestiaire, Régions & Croissance progressive des Biomes (Option B validée v70) :**
  - **`258` espèces** (`F→SS`), **`774` `EVO_NAMES` uniques**, **`215` recettes uniques**, **`38` S/SS `untameable: true`**, `metal_body` (`2`) vs `metal_armor` (`11`), **`7` Ensembles régionaux** (`FORGE_MATERIALS` dédupliqués), `HQ_BUILDINGS ×4`.
  - **`8` Régions d'Aventure + Tour (`+1 zone` par biome à partir du Désert) :**
    1. `prairie` (`3–5`, **7 zones** `Z0..Z6`) · 2. `foret` (`7–11`, **7 zones** `Z0..Z6`) · 3. `marais` (`12–16`, **7 zones** `Z0..Z6`, polish en passe finale) · 4. **`desert`** (`17–21`, **9 zones** `Z0..Z8`) · 5. **`volcan`** (`21–25`, **9 zones** `Z0..Z8`) · 6. **`glacier`** (`26–31`, **10 zones** `Z0..Z9`) · 7. **`ruines`** (`32–39`, **11 zones** `Z0..Z10`) · 8. **`sanctuaire`** (`41–56`, **12 zones** `Z0..Z11`).
- **Synthèse & DQM :** **`100 %` garantie**, Sceaux Standard/Argent/Or, Réserve **`30`**, Shiny **`0,65 % / 25 % / 60 %`** (`100 %` avec `prism_essence` `70 💠` si ≥1 parent Shiny), **`13` arbres** (`50/100/150 PC`), `+2 PC/niv.`, `+4/+8 PC` Évo I/II, héritage `50 % + 50 %` + `inheritedFreePC`, `evo_stone` Évo I (`50 💠`).
- **Combat, Tension & Progression :** **Tension intacte** (tactique + dressage) ; Magie/Souffle linéaires ; Esquive `35 %` & Critique `45 %` ; réservation PM + `curMp/maxMp` ; `13` Talents = **`102 PMa`** = **`9` Dojos** (`5..18`, sans objets en Dojo) ; Tour *Stop ou Encore* avec **Prisme-Arc dès l'étage 25**.
- **Exploration, Village, UI & Audio :** `.rpg-fullscreen-mode` (`100dvh`, `0 chiffre` permanent, `#pause-overlay` `z-[35]` < `#modal-overlay` `z-40`) ; pas de compagnon suiveur ; **Village complet** (`11` bât., `14` salles actives, `14` PNJ) ; `ensureEmergencyWakeupState` jamais gratuit ; Web Audio (`setMusicState`, `setMusicDucked`, `stopMusic`).

---

## 4. État actuel (V8.0-v75ah — Gros Rochers & Chemins Désert)

- **Socle 2B→v60 ✅ :** `258` lignées/`774` formes (`1 548` PNG), Village « Croix Royale 32×26 » + Jardins + Sanctuaire Dojo, **Biome 1 Prairie** (`v35→v58`, 7 zones, BFS `7/7`), **Biome 2 Forêt** (`v49→v59`, 7 zones, BFS `7/7`).
- **Biome 3 Marais (v61→v69) ⏸️ :** `biome_marais*.js` (7 zones `Z0..Z6`, BFS `7/7`, Boss `venom_coil`). Figé sur consigne utilisateur ; reprise en passe finale.
- **Biome 4 Désert (`v70→v72`, polish `v75aa→v75ae`) ✅ :** `8` Régions, `biome_desert*.js` (`9` zones `Z0..Z8`, BFS `9/9`, `40` `T_PASSAGE`, Boss `sand_tiger`, `515` clés `d4.*/d4b.*`). **`v75aa`** : vrais rochers `16×16` `fd_desert.png` + affleurements `Z3`. **`v75ab` (Refonte Topologie Est→Ouest)** : `Z0` bivouac/arrivée SE, crête centrale, chott en croissant NO (sans grotte, sorties O→`Z1` et N→`Z3`) ; `Z1` à gauche de `Z0`, lagune Sud asymétrique & Relais NO `[5..12×4..9]`→`Z7`, sorties N→`Z4` & O→`Z5` ; `Z3` colonnade SO en L, **Mesa NE `[29..37×5..10]`→`Z2` Caverne en S** & sortie O→`Z4` ; `Z4` (`34×34`) falaise Nord continue à **grande cataracte centrale unique (`7` cases `14..20`)**, bassin à îlot & sortie O→`Z5` ; `Z5` voie E→O à double canal sacré & bivouac Ouest→`Z6` Temple inversé E→O (portail Est `x=15`, Boss `5,13`). **`v75ac` (Perf)** : gardes `_registered`/`_dimsSynced`/`_sheetsRequested`. **`v75ad` (Grotte Cataracte `Z8`)** : `biome_desert.js` (`Z4_CAVERN_TO_Z8` `26..27,10` à droite de la cascade + `cavernMouth`/`mesaRect` + `buildDesertGrotteCataracte` `26×26`, vasque, 2 pontons, Miniboss *Gardien des Infiltrations*, `3` coffres, `2` POI, BFS `9/9`). **`v75ae`** : Falaise Nord `Z3` (`ERG_NORTH_CLIFF_Y`, bouche `Z2` imbriquée, `drawErgNorthCliffTile`). **`v75af`** : Falaise Nord `Z4` (`CANYON_NORTH_CLIFF_Y`, cascade & grotte `Z8`). **`v75ag`** : `biome_desert_render.js` (rochers sans `d4.rock_f`, affleurements Z3, bordures propres). **`v75ah`** : `biome_desert_render.js` (`isPlainDeepBorderWall`/`isGiantBorderRock` + retrait `drawDesertBaseFloor` redondant dans `drawDesertWallTile` : gros rochers `64×64` intacts) + `biome_desert.js` (garde `T_PATH` dans `placeSolidProps`, props/POI dégagés des chemins, raccord piste Nord↔camp `Z0`, ponts `Z1`/`Z5`, `Z2`/`Z7`, BFS `9/9`).
- **Biome 5 Volcan Cendré — Étape A ✅ (`v73`, `biome_volcan.js` `57,8 Ko`, BFS `9/9`) :**
  - `Z0` *Pied des Cendres* (`44×44`, bivouac `7,21`, falaise Sud + porche→`Z2`), `Z1` *Avant-Poste Basaltique* (`36×36`, Forge + parvis), `Z2` *Boyau Magmatique* (`28×28`), `Z3` *Champs de Scories* (`44×44`), `Z4` *Gorges d'Obsidienne* (`34×34`), `Z5` *Caldeira Bouillonnante* (`38×38`), `Z6` *Remparts de Basalte* (`36×36`, bivouac `7,11`), `Z7` *Cœur du Cratère* (`28×28`, douve magma, enceinte continue, Boss `magma_brute`), `Z8` *Forge des Cendres* (`22×22`, annexe intérieure).
- **Biome 5 Volcan Cendré — 100 % CLOS (`v73→v75b`) ✅ :** `biome_volcan.js` (`58,1 Ko`, `9/9` zones `Z0..Z8`, BFS `9/9`, `44` `T_PASSAGE`, `27` coffres, `18` POI, `2` bivouacs, Boss `magma_brute`), `biome_volcan_atlas.js` (`13,9 Ko`, `627` clés `v5.*`, 4 PNG-8 dédiés), `biome_volcan_render.js` (`56,2 Ko`, sols/lave 4f/falaises/décors/particules), `biome_volcan_buildings.js` (`43,3 Ko`, Forge `Z1/Z8`, grottes `Z0/Z2`, bastions `Z6`, Cœur du Cratère `Z7`). Audit `9/9` OK.
- **Passe Corrections Biome 3 Marais (`v75q→v75z`) ✅ :** Promontoire `Z0`, Grotte `Z2` (rochers décollés paroi Nord), Grande Falaise & Source 3 étages `Z4` (raccords clippés sans fente), hautes herbes organiques et angles murs Crypte Boss `Z5` propres *(détails archivés dans `HISTORIQUE.md`)*.
- **Passe Corrections Biome 2 Forêt (`v75g→v75p`, 100 % validé) ✅ :** Z0 tertre-bosquet Terrier, Z1 Cabane de l'Herboriste (lucarne centrée, sans voiles sombres ni mousse toit), Z2 Terrier inversé (entrée/sortie Sud), Z3 ruines 2.5D + pontons 2-cases, Z4 Ravine des Chutes, Z5 Arbre-Monde, collisions `T_WALL` (`20` props) & hautes herbes organiques.
- **Passe Corrections Biome 1 Prairie — `v75c→v75f` ✅ :** Z0 (lisière forestière Sud + sentier terrestre 2 cases, suppression sable, rivière 3 cases) ; Z4 *Vallon Sauvage* (ruisseau 3 cases, pont horizontal auto-orienté + garde-corps symétriques Z0/Z3/Z4/Z5, refonte des 2 ruines pierre/ardoise et centrage lucarne *Vieille Demeure*). Validé utilisateur.
- **Prochaine chaîne micro-atomique — Biome 6 Glacier (`10` zones `Z0..Z9`, `v76a→v78b`) :**
  1. **`v76a` (A1 — Data Glacier `Z0..Z4` + squelette `biome_glacier.js`, `≤ 30 Ko`, `0` PNG) :** métadonnées `10` zones (`glacier`, niv. `26–31`), builders `Z0..Z4`, passages/collisions/POI/coffres/miniboss, liaison `CONNECTED_BIOMES.glacier` + `index.html`.
  2. **`v76b` (A2 — Data Glacier `Z5..Z9` + BFS `10/10`)** → **`v77a` (B1 — 2 PNG + `biome_glacier_atlas.js`)** → **`v77b` (B2 — Rendu Socle)** → **`v77c` (B3 — Décors)** → **`v78a/b` (C1/C2 — Bâtiments & Boss)**.

---

## 5. Procédure Standard Anti-Saturation (6 Micro-Étapes par Biome) & Table PNG

### Gabarit obligatoire pour Biomes 6→8 (Glacier `10` zones, Ruines `11`, Sanctuaire `12`)
- **`A1` (Data zones `Z0..Z4` + squelette, `≤ 30 Ko`, 0 PNG)** → **`A2` (Data zones `Z5..Zmax` + BFS `N/N`, `+25–30 Ko`, 0 PNG)** *(splitter en `biome_<x>.js` + `biome_<x>_ext.js` si >65 Ko)*.
- **`B1` (PIL uniquement sur PNG absents de `assets/tiles/fdr/` → PNG-8 + `biome_<x>_atlas.js` `≤ 15 Ko`)** : 0 rendu.
- **`B2` (Rendu Socle `biome_<x>_render.js` `≤ 35 Ko`)** : sols, liquides animés, falaises, routes, ponts, hook `BIOME_RENDERERS`.
- **`B3` (Rendu Décors `biome_<x>_render.js` `+20–25 Ko`, total `≤ 68 Ko`)** : rochers, flore/cristaux, ambiance, particules, POI/coffres.
- **`C1` (Structures extérieures & grottes `biome_<x>_buildings.js` `≤ 30 Ko`)** → **`C2` (Intérieurs + Sanctuaire Boss + Audit complet `N/N`, `+20–25 Ko`, total `≤ 60 Ko`)**.

### Table fixe Biome → Zones & PNG `_tilesets_ref/` (ne jamais ré-exporter ce qui est déjà dans `assets/tiles/fdr/`)
| Biome | Zones | Déjà dans `assets/tiles/fdr/` ✅ | Seuls PNG à exporter depuis `_tilesets_ref/` (`B1`) |
|---|---|---|---|
| **1–4** | `7/7/7/8` | Tous exportés (`v35→v72`) | *(Prairie ✅, Forêt ✅, Marais ⏸️, Désert ✅)* |
| **5. Volcan** | **`9`** | `fdr_caves`, `fdr_overworld`, `fdr_blacksmith`, `fdr_interior`, `fd_mountains`, `fd_mountains_anim`, `fd_dungeon_lava`, `fd_lava_anim` | *(Volcan 100 % clos `v75b` ✅)* |
| **6. Glacier** | **`10`** | `fdr_winter_village`, `fdr_water`, `fdr_caves`, `fdr_interior` | `FD_Winter_Village`, `FD_Caves_Minerals_Medium` **(2)** |
| **7. Ruines** | **`11`** | `fdr_dungeon`, `fdr_castle`, `fdr_caves` | `FDR_Dungeon_Animations`, `FD_Dungeon`, `FD_Dungeon_Doors`, `FD_Castle` **(4)** |
| **8. Sanctuaire** | **`12`** | `fdr_castle`, `fdr_enchanted_forest`, `fdr_enchanted_grounds` | `FDR_Enchanted_Forest_Blue`, `FDR_Enchanted_Grounds_Blue`, `FD_Dreams`, `FD_Animated_Dream`, `FD_Castle_Animations` **(5)** |

### Ordre des chantiers après les 8 Biomes
1. **Passe de correction finale biome par biome** (dont Marais) + suppression de `_tilesets_ref/`.
2. **Zone Hub des entrées de Biomes** (accès distinct Tour de l'Éveil).
3. **PNJ, Narration & Quêtes secondaires** (~20 habitants, Carnet, mini-tuto, Dojo = Épreuve des Fondateurs).
4. **Refonte UI, Icônes, VFX, Audio & Sprites** (Lots V3 → V2 → V4/V5).
5. **Continent Apocalyptique + Lot V7** (~30 zones, Essences/Stigmates, Boss & Monstres `258+`).

### Vigilance poids (`65–80 Ko`) — Fichiers proches du plafond
`app_adventure_team.js` (`77,8 Ko`), `biome_prairie_render.js` (`74,5 Ko`), `village.js` (`74,8 Ko`), `app_synthesis.js` (`74,1 Ko`), `map_renderer.js` (`73,1 Ko`), `biome_foret_render.js` (`72,8 Ko`), `data_core.js` (`71,0 Ko`), `world_render.js` (`70,6 Ko`), `arena_canvas.js` (`70,3 Ko`), `app_dojo_bestiary.js` (`69,2 Ko`), `world_gen.js` (`69,2 Ko`), `biome_marais_render.js` (`68,3 Ko`), `combat_ui.js` (`68,2 Ko`), `world_interactions.js` (`67,7 Ko`), `biome_desert_render.js` (`66,8 Ko`), `biome_prairie_buildings.js` (`66,7 Ko`), `data_monsters.js` (`65,7 Ko`), `map_engine.js` (`65,7 Ko`).
