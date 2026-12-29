# SUIVI DE PROJET — SYNTHÈSE ARENA (V8.0 Modulaire)

> **Version en ligne active :** `v79h` (branche `main`, en ligne sur https://samuel63730-beep.github.io/synth-se-arena/)
> **Mémoire centrale active.** Lire **uniquement** ce fichier + les fichiers ciblés (§5). Règles automatiques & communication : `AGENTS.md` · Guides d'étapes : `.agents/skills/`. *(Archives : `HISTORIQUE.md`, ne jamais ouvrir.)*

---

## 1. Protocole Automatisé, Anti-Saturation & Garde-fou Taille

1. **Workflow 100 % GitHub + Antigravity (jeu déjà en ligne sur `main`) :** plus de `.zip` manuel. Toute étape validée est vérifiée par `python3 scripts/check_project.py`, commitée sur `main`, taggée (`vXX`) et poussée automatiquement.
2. **RÈGLE ANTI-SATURATION (1 Micro-Étape = 1 Chat Neuf) :**
   - **Budget strict par discussion :** **1 seule micro-étape**, **`≤ 25–30 Ko`** de code généré (`≤ 700` lignes). Ne pas enchaîner 2 micro-étapes dans le même chat.
   - **Séparation PIL / Code :** **JAMAIS** d'inspection/export PNG (PIL) dans la même étape que l'écriture d'un fichier de rendu (`*_render.js` ou `*_buildings.js`).
   - **Pas de ré-export inutile :** vérifier d'abord la colonne *Déjà exportés* (§5) avant d'ouvrir `_tilesets_ref/`.
   - **Pas de gonflement de `tile_atlas.js` (`39,8 Ko`) :** chaque nouveau biome (Glacier→Sanctuaire) déclare ses feuilles/clés dans un petit fichier dédié `biome_<x>_atlas.js` (`≤ 15 Ko`) branché sur `MapEngine.SpriteAtlas` + `window.TileAtlas`.
3. **Seuils stricts & contrôle obligatoire :** Code (`.js`, `.html`, `.css`) **`≤ 80 000 B`** (vigilance `65 000 B`) · `SUIVI.md` **`≤ 14 000 B`**. Lancer **`python3 scripts/check_project.py`** (`0` erreur) avant tout push sur `main`.
4. **Ouverture minimale :** ne jamais lister `assets/monsters/`, `assets/tiles/` ou `_tilesets_ref/` en entier ; ouvrir uniquement 1–2 fichiers cibles.
5. **Réponse utilisateur :** appliquer strictement `AGENTS.md` (français simple sans jargon technique, version en ligne active, bilan concret, modèle IA conseillé, message prêt à copier-coller).

---

## 2. Architecture active (73 fichiers JS + index/css + 2 docs)

- **Chargement (`index.html`, `10,1 Ko` + `styles.css`, `63,5 Ko`) :** ordre strict des `73` `.js` (`audio`, `data_*`, `monster_sprites`, `arena_canvas`, `combat_*`, `world_biomes*`, `biome_prairie`, `biome_foret`, `biome_marais`, `biome_desert`, `biome_volcan`, `biome_glacier`, `biome_glacier_ext`, `biome_ruines`, `biome_ruines_ext`, `biome_sanctuaire`, `biome_sanctuaire_ext`, `world_gen`, `map_*`, `tile_atlas`, `biome_volcan_atlas`, `biome_glacier_atlas`, `biome_ruines_atlas`, `biome_sanctuaire_atlas`, `world_render_terrain`→`walls`→`biome_prairie_*`→`biome_foret_*`→`biome_marais_*`→`biome_desert_*`→`biome_volcan_render`→`biome_volcan_buildings`→`biome_volcan_castle`→`biome_glacier_render`→`biome_glacier_buildings`→`biome_ruines_render`→`biome_ruines_buildings`→`biome_sanctuaire_render`→`biome_sanctuaire_buildings`→`sprites`→`world_render`, `world_interactions`, `world_engine`, `village*` incl. `village_hub_render`/`village_hub`, `pause_menu`, `app_*`).
- **Ponts critiques :** `window._WE` (`CONNECTED_BIOMES` / `BIOME_RENDERERS` / `FORET_BUILDINGS` / `MARAIS_BUILDINGS` / `DESERT_BUILDINGS` / `VOLCAN_BUILDINGS` / `VOLCAN_CASTLE` / `GLACIER_BUILDINGS` / `RUINES_BUILDINGS` / `SANCTUAIRE_BUILDINGS`), `window._Village2DInternal` ↔ `Village2DRender`, `window.VillageHub` ↔ `VillageHubRender`, `VillageInteriors` → `VillageInteriorsRender`, `window.TileAtlas` (`1181` clés + `26` sources) + `window.VolcanAtlas` (`v78o`, 5 PNG-8 dédiés + 5 partagés) + `window.GlacierAtlas` (`584` clés `g6.*`, 2 PNG-8 dédiés + 4 partagés) + `window.RuinesAtlas` (`824` clés `r7.*`, 4 PNG-8 dédiés + 5 partagés) + `window.SanctuaireAtlas` (`840` clés `s8.*`, 5 PNG-8 dédiés + 5 partagés), `window.returnToVillageSpawn` + `ensureEmergencyWakeupState`, `registerOwnedSpecies()` / `getSpeciesObtainability()`.

---

## 3. Invariants stricts du jeu (à ne jamais casser)

- **Bestiaire, Régions & Croissance progressive des Biomes (Option B validée v70) :**
  - **`258` espèces** (`F→SS`), **`774` `EVO_NAMES` uniques**, **`215` recettes uniques**, **`38` S/SS `untameable: true`**, `metal_body` (`2`) vs `metal_armor` (`11`), **`7` Ensembles régionaux** (`FORGE_MATERIALS` dédupliqués), `HQ_BUILDINGS ×4`.
  - **`8` Régions d'Aventure + Tour (`+1 zone` par biome à partir du Désert) :**
    1. `prairie` (`3–5`, **7 zones** `Z0..Z6`) · 2. `foret` (`7–11`, **7 zones** `Z0..Z6`) · 3. `marais` (`12–16`, **7 zones** `Z0..Z6`, polish en passe finale) · 4. **`desert`** (`17–21`, **10 zones** `Z0..Z9`) · 5. **`volcan`** (`21–25`, **10 zones** `Z0..Z9`) · 6. **`glacier`** (`26–31`, **10 zones** `Z0..Z9`) · 7. **`ruines`** (`32–39`, **11 zones** `Z0..Z10`) · 8. **`sanctuaire`** (`41–56`, **12 zones** `Z0..Z11`).
- **Synthèse & DQM :** **`100 %` garantie**, Sceaux Standard/Argent/Or, Réserve **`30`**, Shiny **`0,65 % / 25 % / 60 %`** (`100 %` avec `prism_essence` `70 💠` si ≥1 parent Shiny), **`13` arbres** (`50/100/150 PC`), `+2 PC/niv.`, `+4/+8 PC` Évo I/II, héritage `50 % + 50 %` + `inheritedFreePC`, `evo_stone` Évo I (`50 💠`).
- **Combat, Tension & Progression :** **Tension intacte** (tactique + dressage) ; Magie/Souffle linéaires ; Esquive `35 %` & Critique `45 %` ; réservation PM + `curMp/maxMp` ; `13` Talents = **`102 PMa`** = **`9` Dojos** (`5..18`, sans objets en Dojo) ; Tour *Stop ou Encore* avec **Prisme-Arc dès l'étage 25**.
- **Exploration, Village, UI & Audio :** `.rpg-fullscreen-mode` (`100dvh`, `0 chiffre` permanent, `#pause-overlay` `z-[35]` < `#modal-overlay` `z-40`) ; pas de compagnon suiveur ; **Village complet** (`11` bât., `14` salles actives, `14` PNJ) ; `ensureEmergencyWakeupState` jamais gratuit ; Web Audio (`setMusicState`, `setMusicDucked`, `stopMusic`).

---

## 4. État actuel (V8.0-v79h — Grotte du Dojo organique & accès refondus ✅)

- **Grotte du Dojo (`v79h`, `village_sanctuary.js` + `village_render.js` + `village.js`) ✅ :** Entrée Nord du Village sculptée en massif rocheux naturel (mousse, 2 plans de profondeur, lueur cyan, étiquette dégagée du bandeau `Village Central`, clic direct sur l'ouverture) ; caverne intérieure organique `22×20` (`ROW_SPANS`, parois arrondies, `2` bassins bioluminescents continus sans raccord, `114` cases BFS `0` isolée, `0` doublon) ; sortie Sud fluide vers la lumière du jour (chevron `▼`, étiquette en bas, tap direct pour sortir, `0` erreur JS, vérifié visuellement).
- **Carrefour des Horizons (`v79g`, `village_hub.js` + `village_hub_render.js`) ✅ :** Hub 100 % terrestre en étoile au Sud du Village (remplace le Port) : Arche Nord, Relais des Voyageurs, Étal, **Panneau des Routes** (carte des 8 régions), **grande place octogonale pavée & Rose des Vents à 8 branches**, **4 poteaux directionnels**, **Belvédère Sud** (table d'orientation panoramique, sphère lumineuse, falaise sur vallée brumeuse, Longue-vue), **4 PNJ voyageurs**, bocage verdoyant, papillons/oiseaux, **8 routes thématiques rayonnantes** (Prairie, Forêt, Marais, Désert, Volcan, Glacier, Ruines, Sanctuaire — sans mer ni bateaux ni phare), verrous à chaînes & cadenas toujours visibles, BFS `8/8` (`306` cases, `0` erreur JS, vérifié visuellement).
- **Socle 2B→v60 ✅ :** `258` lignées/`774` formes (`1 548` PNG), Village « Croix Royale 32×26 » + Grotte du Dojo (`v79h` ✅), **Prairie** (`v35→v58`, 7 zones, BFS `7/7`), **Forêt** (`v49→v59`, 7 zones, BFS `7/7`).
- **Biome 3 Marais (v61→v69) ⏸️ :** `biome_marais*.js` (7 zones, BFS `7/7`, Boss `venom_coil`). Figé ; reprise en passe finale.
- **Biome 4 Désert (`v70→v72`, polish `v75aa→v75ap`) ✅ :** `10` zones `Z0..Z9` (BFS `10/10`, Boss `sand_tiger`), Grotte `Z8`, `Z9` *Lac Souterrain*, Relais `Z7`.
- **Biome 5 Volcan Cendré (`v75aq→v75az`, `v78j→v78p`) ✅ :** **`10` zones `Z0..Z9`** (BFS `10/10`, Boss `magma_brute`), `biome_volcan_render.js` (`75,7 Ko`), `biome_volcan_buildings.js` (`73,1 Ko`), `biome_volcan_castle.js`. **`v78o`/`v78p`** : `Z5` *Citadelle d'Obsidienne* + `Z9` *Salle du Château* + arches alignées `T=32` ✅.
- **Biome 6 Glacier (`v76a→v76h`, vérifié `Z0..Z9`) ✅ :** `10` zones (BFS `10/10`, Boss `snow_hare`), `biome_glacier_atlas.js` (`14,0 Ko`), `biome_glacier_render.js` (`70,1 Ko`), `biome_glacier_buildings.js` (`57,9 Ko`).
- **Biome 7 Ruines (`v77a→v77h`, 100 % clos `Z0..Z10`) ✅ :** `biome_ruines.js` (`46,7 Ko`) + `biome_ruines_ext.js` (`30,9 Ko`, `11` zones, BFS `11/11`, Boss `steel_brute`), `biome_ruines_atlas.js` (`12,5 Ko`, `824` clés `r7.*`), `biome_ruines_render.js` (`71,5 Ko`), `biome_ruines_buildings.js` (`58,3 Ko`).
- **Biome 8 Sanctuaire Astral (`v78a→v78h`, `v79b→v79f` ✅) :** `biome_sanctuaire.js` (`51,3 Ko`) + `biome_sanctuaire_ext.js` (`24,3 Ko`, `12` zones, BFS `12/12`, Boss `solar_eye`) + `biome_sanctuaire_atlas.js` (`12,7 Ko`, `840` clés `s8.*`) + `biome_sanctuaire_render.js` (`76,3 Ko`) + `biome_sanctuaire_buildings.js` (`61,8 Ko`). **`v79d`** : bleu nuit & or. **`v79f`** : vide refondu — mer de nuages parallaxe 3 couches sans raccord, `6` îlots lointains, rebords rocheux continus & cascades lumineuses (`2–5`/zone ext., `0` en Z10), vérifié visuellement (`0` erreur).
- **Passages de zone (`v78m`) ✅ :** Halo néon retiré, ouvertures propres à fondu doux, chevrons lisibles (`0` erreur JS).
- **Passes corrections antérieures ✅ :** Prairie `v75c→v75f`, Forêt `v75g→v75p`, Marais `v75q→v75z` *(archivé dans `HISTORIQUE.md`)*.
- **Prochaine étape :**
  1. **Passe de correction finale biome par biome** — commencer par le **Biome 3 Marais** (`7` zones), avant le contrôle global + suppression de `_tilesets_ref/`.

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
| **6. Glacier** | **`10`** | `fdr_winter_village`, `fdr_water`, `fdr_caves`, `fdr_interior`, `fd_winter_village`, `fd_caves_minerals_medium` | *(Export B1 ✅ `v76c`)* |
| **7. Ruines** | **`11`** | `fdr_dungeon`, `fdr_castle`, `fdr_caves`, `fdr_interior`, `fdr_water`, `fdr_dungeon_animations`, `fd_dungeon`, `fd_dungeon_doors`, `fd_castle` | *(Export B1 ✅ `v77c`)* |
| **8. Sanctuaire** | **`12`** | `fdr_castle`, `fdr_enchanted_forest`, `fdr_enchanted_grounds`, `fdr_interior`, `fdr_water`, `fdr_enchanted_forest_blue`, `fdr_enchanted_grounds_blue`, `fd_dreams`, `fd_animated_dream`, `fd_castle_animations` | *(Export B1 ✅ `v78c`)* |

### Ordre des chantiers après les 8 Biomes
1. **Passe de correction finale biome par biome** (dont Marais) + suppression de `_tilesets_ref/`.
2. **Zone Hub des entrées de Biomes** (`v79g` ✅ — *Carrefour des Horizons*, accès distinct Tour de l'Éveil).
3. **PNJ, Narration & Quêtes secondaires** (~20 habitants, Carnet, mini-tuto, Dojo = Épreuve des Fondateurs).
4. **Refonte UI, Icônes, VFX, Audio & Sprites** (Lots V3 → V2 → V4/V5).
5. **Continent Apocalyptique + Lot V7** (~30 zones, Essences/Stigmates, Boss & Monstres `258+`).

### Vigilance poids (`65–80 Ko`) — Fichiers proches du plafond
`biome_marais_render.js` (`79,5 Ko`), `biome_foret_render.js` (`79,0 Ko`), `app_adventure_team.js` (`77,8 Ko`), `village.js` (`77,2 Ko`), `biome_sanctuaire_render.js` (`76,3 Ko`), `biome_desert.js` (`76,1 Ko`), `biome_prairie_render.js` (`76,0 Ko`), `biome_volcan_render.js` (`75,7 Ko`), `app_synthesis.js` (`74,1 Ko`), `biome_volcan_buildings.js` (`73,1 Ko`), `map_renderer.js` (`73,1 Ko`), `biome_desert_render.js` (`72,8 Ko`), `biome_ruines_render.js` (`71,5 Ko`), `world_render.js` (`71,0 Ko`), `data_core.js` (`71,0 Ko`), `arena_canvas.js` (`70,3 Ko`), `biome_glacier_render.js` (`70,1 Ko`), `app_dojo_bestiary.js` (`69,2 Ko`), `biome_prairie_buildings.js` (`69,2 Ko`), `world_gen.js` (`69,2 Ko`), `combat_ui.js` (`68,2 Ko`), `world_interactions.js` (`67,7 Ko`), `village_render.js` (`66,4 Ko`), `data_monsters.js` (`65,7 Ko`), `map_engine.js` (`65,7 Ko`).
