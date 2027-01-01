# SUIVI DE PROJET — SYNTHÈSE ARENA (V8.0 Modulaire)

> **Version en ligne active :** `v81f` (branche `main`, https://samuel63730-beep.github.io/synth-se-arena/)
> **Mémoire centrale active.** Lire **uniquement** ce fichier + les fichiers ciblés (§5). Règles : `AGENTS.md` · Guides : `.agents/skills/`. *(Archives : `HISTORIQUE.md`, ne jamais ouvrir.)*

---

## 1. Protocole Automatisé, Anti-Saturation & Garde-fou Taille

1. **Workflow 100 % GitHub + Antigravity (jeu déjà en ligne sur `main`) :** plus de `.zip`. Étape vérifiée via `python3 scripts/check_project.py`, commitée, taggée (`vXX`) et poussée automatiquement.
2. **RÈGLE ANTI-SATURATION (1 Micro-Étape = 1 Chat Neuf) :**
   - **Budget strict :** **1 micro-étape**, **`≤ 25–30 Ko`** de code (`≤ 700` lignes).
   - **Séparation PIL / Code :** jamais d'export PNG avec l'écriture d'un `*_render.js` / `*_buildings.js`.
   - **Pas de ré-export inutile :** vérifier la colonne *Déjà exportés* (§5) avant d'ouvrir `_tilesets_ref/`.
   - **Pas de gonflement de `tile_atlas.js` (`39,8 Ko`) :** chaque biome déclare ses clés dans `biome_<x>_atlas.js` (`≤ 15 Ko`) branché sur `MapEngine.SpriteAtlas` + `window.TileAtlas`.
3. **Seuils stricts :** Code (`.js`, `.html`, `.css`) **`≤ 80 000 B`** (vigilance `65 000 B`) · `SUIVI.md` **`≤ 14 000 B`**. Lancer **`python3 scripts/check_project.py`** (`0` erreur) avant push.
4. **Ouverture minimale :** ne jamais lister `assets/monsters/`, `assets/tiles/` ou `_tilesets_ref/` en entier ; ouvrir uniquement 1–2 fichiers cibles.
5. **Réponse utilisateur :** appliquer `AGENTS.md` (français simple sans jargon, version active, bilan concret, modèle IA conseillé, message copier-coller).

---

## 2. Architecture active (104 fichiers JS + index/css + 2 docs)

- **Chargement (`index.html`, `11,6 Ko` + `styles.css`, `63,5 Ko`) :** ordre strict des `104` `.js` (`audio`, `data_*`, `monster_sprites`, `arena_canvas`, `combat_*`, `world_biomes*`, `biome_prairie`, `biome_foret`, `biome_marais`, `biome_desert`, `biome_volcan`, `biome_glacier*`, `biome_ruines*`, `biome_sanctuaire*`, `world_gen`, `tower_gen`, `map_*`, `tile_atlas`, `biome_volcan_atlas`, `biome_glacier_atlas`, `biome_ruines_atlas`, `biome_sanctuaire_atlas`, `world_render_terrain`→`walls`→`biome_prairie_*`→`biome_foret_*`→`biome_marais_*`→`biome_desert_*`→`biome_volcan_render`→`biome_volcan_buildings`→`biome_volcan_castle`→`biome_volcan_boss`→`biome_volcan_forge`→`biome_glacier_*` (incl. `refuge`, `caverne`, `crevasses`, `pinede`, `corniche`, `bastion`, `pic`)→`biome_ruines_*` (incl. `solar`, `cour`, `archives`, `aqueduc`, `cloitre`, `cryptes`, `remparts`, `engrenages`, `parvis`, `antichambre`, `trone`)→`biome_sanctuaire_*` (incl. `astral`, `observatoire`, `bosquet`, `degres`, `voutes`, `jardins`, `miroir`, `cloitre`, `pont`)→`tower_render`→`sprites`→`world_render`, `world_interactions`, `world_engine`, `village*` incl. `village_hub_render`/`village_hub`, `pause_menu`, `app_*`).
- **Ponts critiques :** `window._WE` (`CONNECTED_BIOMES` / `BIOME_RENDERERS` / `FORET_BUILDINGS` / `MARAIS_BUILDINGS` / `DESERT_BUILDINGS` / `VOLCAN_BUILDINGS` / `VOLCAN_CASTLE` / `VOLCAN_BOSS` / `VOLCAN_FORGE` / `GLACIER_BUILDINGS` / `GLACIER_REFUGE` / `GLACIER_CAVERNE` / `GLACIER_CREVASSES` / `GLACIER_PINEDE` / `GLACIER_CORNICHE` / `GLACIER_BASTION` / `GLACIER_PIC` / `RUINES_BUILDINGS` / `RUINES_SOLAR` / `RUINES_COUR` / `RUINES_ARCHIVES` / `RUINES_AQUEDUC` / `RUINES_CLOITRE` / `RUINES_CRYPTES` / `RUINES_REMPARTS` / `RUINES_ENGRENAGES` / `RUINES_PARVIS` / `RUINES_ANTICHAMBRE` / `RUINES_TRONE` / `SANCTUAIRE_BUILDINGS` / `SANCTUAIRE_ASTRAL` / `SANCTUAIRE_OBSERVATOIRE` / `SANCTUAIRE_BOSQUET` / `SANCTUAIRE_DEGRES` / `SANCTUAIRE_VOUTES` / `SANCTUAIRE_JARDINS` / `SANCTUAIRE_MIROIR` / `SANCTUAIRE_CLOITRE` / `SANCTUAIRE_PONT`), `window._Village2DInternal` ↔ `Village2DRender`, `window.VillageHub` ↔ `VillageHubRender`, `VillageInteriors` → `VillageInteriorsRender`, `window.TileAtlas` (`1181` clés + `26` sources) + `VolcanAtlas` (`v78o`) + `GlacierAtlas` (`821` `g6.*`) + `RuinesAtlas` (`1319` `r7.*`) + `SanctuaireAtlas` (`978` `s8.*`, `v81d`), `returnToVillageSpawn` + `ensureEmergencyWakeupState`, `registerOwnedSpecies()` / `getSpeciesObtainability()`.

---

## 3. Invariants stricts du jeu (à ne jamais casser)

- **Bestiaire, Régions & Progression (Option B v70) :**
  - **`258` espèces** (`F→SS`), **`774` `EVO_NAMES`**, **`215` recettes**, **`38` S/SS `untameable: true`**, `metal_body` (`2`) vs `metal_armor` (`11`), **`7` Ensembles régionaux**, `HQ_BUILDINGS ×4`.
  - **`8` Régions d'Aventure + Tour :** 1. `prairie` (`3–5`, **7**) · 2. `foret` (`7–11`, **7**) · 3. `marais` (`12–16`, **7**) · 4. `desert` (`17–21`, **10**) · 5. `volcan` (`21–25`, **10**) · 6. `glacier` (`26–31`, **10**) · 7. `ruines` (`32–39`, **11**) · 8. `sanctuaire` (`41–56`, **12**).
- **Synthèse & DQM :** **`100 %` garantie**, Sceaux Standard/Argent/Or, Réserve **`30`**, Shiny **`0,65 % / 25 % / 60 %`** (`100 %` avec `prism_essence` `70 💠` si ≥1 parent Shiny), **`13` arbres** (`50/100/150 PC`), `+2 PC/niv.`, `+4/+8 PC` Évo I/II, héritage `50 % + 50 %` + `inheritedFreePC`, `evo_stone` Évo I (`50 💠`).
- **Combat, Tension & Progression :** **Tension intacte** ; Magie/Souffle linéaires ; Esquive `35 %` & Critique `45 %` ; réservation PM + `curMp/maxMp` ; `13` Talents = **`102 PMa`** = **`9` Dojos** (`5..18`, sans objets) ; Tour *Stop ou Encore* (**Prisme-Arc dès l'étage 25**).
- **Exploration, Village, UI & Audio :** `.rpg-fullscreen-mode` (`100dvh`, `0 chiffre` permanent, `#pause-overlay` `z-[35]` < `#modal-overlay` `z-40`) ; pas de compagnon suiveur ; **Village complet** (`11` bât., `14` salles, `14` PNJ) ; `ensureEmergencyWakeupState` jamais gratuit ; Web Audio (`setMusicState`, `setMusicDucked`, `stopMusic`).

---

## 4. État actuel (V8.0-v81f — Sanctuaire Vraies Tuiles 5/6 ✅)

- **Tour d'Éveil (`v79o`) ✅ :** `30×30`, 5 paliers cycliques ×5, fontaines/mana/autels/coffres, BFS `50/50`.
- **Carrefour des Horizons (`v79j`) ✅ :** `28×29` (`298/298` BFS, `8/8` accès), `4` PNJ. **Grotte du Dojo (`v79h`) ✅ :** `22×20` (`114` cases).
- **Socle 2B→v60 ✅ :** `258` lignées/`774` formes (`1 548` PNG), Village « Croix Royale 32×26 », **Prairie** (`7/7`), **Forêt** (`7/7`).
- **Biome 3 Marais ✅ :** `7` zones (BFS `7/7`, Boss `venom_coil`), terminé.
- **Biome 4 Désert ✅ :** `10` zones `Z0..Z9` (BFS `10/10`, Boss `sand_tiger`).
- **Biome 5 Volcan ✅ :** `10` zones `Z0..Z9` (BFS `10/10`, Boss `magma_brute`), `render`/`buildings`/`castle`/`boss`/`forge`.
- **Biome 6 Glacier (`v79p→v80t`, Clos 10/10) ✅ :** `10/10` (BFS `10/10`, Boss `snow_hare`), Refuge Z8, chalets/ponts/fontaine Z0..Z6, Bastion Z7 & Pic Z9 **100 % vraies tuiles**. **`v80t` ✅ :** polish final Z3/Z6/Z7, herbe retirée sous tous les décors (`Z0..Z9`), audit `10/10` `0` anomalie.
- **Biome 7 Ruines (`v77a→v81a`, Clos 11/11) ✅ :** `11/11` (BFS `11/11`, `34` liens, Boss `steel_brute`), **`biome_ruines_atlas.js` (`18,5 Ko`, `1319` `r7.*`, `0` OOB)**, `11` modules **100 % vraies tuiles** (`solar`/`cour`/`archives`/`aqueduc`/`cloitre`/`cryptes`/`remparts`/`engrenages`/`parvis`/`antichambre`/`trone`), audit `11/11` `0` anomalie.
- **Biome 8 Sanctuaire (`v78a→v81f`) :** `12` zones (BFS `12/12`, Boss `solar_eye`), **`biome_sanctuaire_atlas.js` (`14,5 Ko`, `978` `s8.*`, `0` OOB)**, **`v81f` (`5/6`) ✅** : `astral` (`Z0`/`Z1`), `observatoire` (`Z10`), `bosquet` (`Z2`), `degres` (`Z3`), `voutes` (`Z4`), `jardins` (`Z5`), `miroir` (`Z6`), `cloitre` (`Z7`), `pont` (`Z8`) **100 % vraies tuiles**, `0` herbe sous décor Z0–Z8/Z10.
- **Passages (`v78m`) ✅ · Passes ant. ✅** *(archivé `HISTORIQUE.md`)*.

### Grand Arc — Sanctuaire Astral : Passage en Vraies Tuiles (`5/6` en cours)
- **`1/6` (`v81b`) ✅ :** Atlas enrichi (`957` `s8.*`, `0` OOB), socle `WE.SANCTUAIRE_ASTRAL` (`biome_sanctuaire_astral.js`), Z0 *Parvis de l'Aube* & Z1 *Allée des Colonnes* (Observatoire ext., Fontaine Céleste, ponts de cristal, décors & Héraut Caelum `npc_tower`) en vraies tuiles ; `0` herbe sous décor Z0/Z1, BFS `12/12`.
- **`2/6` (`v81c`) ✅ :** Atlas tapis `rug_*_m` (`960` `s8.*`, `0` OOB), `clearGrassUnderDecors` (Z0/Z1/Z2), Z10 *Observatoire Céleste* (`biome_sanctuaire_observatoire.js`, int. 100 % vraies tuiles + Oracle Aeliana & Gardien Lyros, 0 effet ext.) & Z2 *Bosquet d'Azur* (`biome_sanctuaire_bosquet.js`), `0` herbe sous décor Z0/Z1/Z2/Z10, BFS `12/12`.
- **`3/6` (`v81d`) ✅ :** Atlas escaliers 9-slice `dstair_w/v_*` (`978` `s8.*`, `0` OOB), `clearGrassUnderDecors` (Z3/Z4), Z3 *Degrés Célestes* (`biome_sanctuaire_degres.js`, terrasses or/azur, escaliers 9-slice, ponts or/cristal) & Z4 *Voûtes Astrales* (`biome_sanctuaire_voutes.js`, temple des rêves violet, feux/champignons/statues oniriques), `0` herbe sous décor Z0–Z4/Z10, BFS `12/12`.
- **`4/6` (`v81e`) ✅ :** `clearGrassUnderDecors` (Z5/Z6), Z5 *Jardins Suspendus* (`biome_sanctuaire_jardins.js`, 6 terrasses émeraude/or, ponts dorés sans rambarde en travers, braseros/lanternes/fleurs) & Z6 *Bassin des Étoiles* (`biome_sanctuaire_miroir.js`, escaliers 9-slice azur, lac miroir scintillant & autel miroir central animé), `0` herbe sous décor Z0–Z6/Z10, BFS `12/12`.
- **`5/6` (`v81f`) ✅ :** `clearGrassUnderDecors` (Z7/Z8), Z7 *Cloître Solaire* (`biome_sanctuaire_cloitre.js`, cour or/ivoire, escaliers 9-slice dorés, ponts dorés sans rambarde en travers, bivouac solaire animé, murs dorés) & Z8 *Pont de l'Éther* (`biome_sanctuaire_pont.js`, escaliers 9-slice azur, viaduc principal et ponts transversaux, abîme étoilé & transition dorée au Nord), `0` herbe sous décor Z0–Z8/Z10, BFS `12/12`, `0` OOB.
- **`6/6` (à faire) :** Z9 *Vestibule des Astres* & Z11 *Cœur d'Éther* (Boss `solar_eye`) + audit final `12/12`.

- **Prochaine étape :** **Biome 8 Sanctuaire — Vraies Tuiles `6/6` (Z9 Vestibule des Astres & Z11 Cœur d'Éther + audit final `12/12`)**.

---

## 5. Procédure Standard Anti-Saturation (6 Micro-Étapes par Biome) & Table PNG

### Gabarit obligatoire pour Biomes 6→8 (Glacier `10` zones, Ruines `11`, Sanctuaire `12`)
- **`A1` (Data `Z0..Z4`, `≤ 30 Ko`, 0 PNG)** → **`A2` (Data `Z5..Zmax` + BFS `N/N`, `+25–30 Ko`, 0 PNG)** *(splitter si >65 Ko)*.
- **`B1` (PIL PNG absents → PNG-8 + `biome_<x>_atlas.js` `≤ 15 Ko`)** : 0 rendu.
- **`B2` (Rendu Socle `biome_<x>_render.js` `≤ 35 Ko`)** → **`B3` (Décors, total `≤ 68 Ko`)**.
- **`C1` (Structures ext. & grottes `biome_<x>_buildings.js` `≤ 30 Ko`)** → **`C2` (Intérieurs + Boss + Audit `N/N`, total `≤ 60 Ko`)**.

### Table fixe Biome → Zones & PNG `_tilesets_ref/`
| Biome | Zones | Déjà dans `assets/tiles/fdr/` ✅ | Export `B1` restant |
|---|---|---|---|
| **1–4** | `7/7/7/8` | Tous exportés (`v35→v72`) | *(Prairie ✅, Forêt ✅, Marais ✅, Désert ✅)* |
| **5. Volcan** | **`10`** | `fdr_caves`, `fdr_overworld`, `fdr_blacksmith`, `fdr_interior`, `fd_mountains*`, `fd_dungeon_lava`, `fd_lava_anim`, `fdr_castle`, `fd_castle` | *(Clos ✅)* |
| **6. Glacier** | **`10`** | `fdr_winter_village`, `fdr_water`, `fdr_caves`, `fdr_interior`, `fd_winter_village`, `fd_caves_minerals_medium` | *(Clos `v76c` ✅)* |
| **7. Ruines** | **`11`** | `fdr_dungeon*`, `fdr_castle`, `fdr_caves`, `fdr_interior`, `fdr_water`, `fd_dungeon*`, `fd_castle`, `fdr_city`, `fd_animated_water_city`, `fd_animated_water`, `fdr_laboratory` (+ part. `fdr_grasslands`, `fdr_ground`, `fdr_village`, `fdr_blacksmith`) | *(Clos `v80q` ✅)* |
| **8. Sanctuaire** | **`12`** | `fdr_castle`, `fdr_enchanted_*`, `fdr_interior`, `fdr_water`, `fd_dreams`, `fd_animated_dream`, `fd_castle_animations` | *(Clos `v78c` ✅)* |

### Ordre des chantiers après les 8 Biomes
1. **Passe de correction finale : Sanctuaire** *(Prairie, Forêt, Marais, Désert, Volcan, Glacier & Ruines ✅)* + suppression de `_tilesets_ref/`.
2. **Zone Hub des entrées de Biomes** (`v79g` ✅ — *Carrefour des Horizons*, accès Tour de l'Éveil).
3. **PNJ, Narration & Quêtes secondaires** (~20 habitants, Carnet, mini-tuto, Dojo = Épreuve des Fondateurs).
4. **Refonte UI, Icônes, VFX, Audio & Sprites** (Lots V3 → V2 → V4/V5).
5. **Continent Apocalyptique + Lot V7** (~30 zones, Essences/Stigmates, Boss & Monstres `258+`).

### Vigilance poids (`65–80 Ko`) — Fichiers proches du plafond
`biome_marais_render.js` (`79,5 Ko`), `biome_foret_render.js` (`79,0 Ko`), `village_hub_render.js` (`78,4 Ko`), `app_adventure_team.js` (`77,8 Ko`), `biome_sanctuaire_render.js` (`77,2 Ko`), `village.js` (`77,2 Ko`), `biome_volcan_render.js` (`76,7 Ko`), `biome_desert.js` (`76,1 Ko`), `biome_prairie_render.js` (`76,0 Ko`), `biome_glacier_render.js` (`75,2 Ko`), `app_synthesis.js` (`74,1 Ko`), `biome_glacier.js` (`73,2 Ko`), `biome_volcan_buildings.js` (`73,2 Ko`), `map_renderer.js` (`73,1 Ko`), `biome_desert_render.js` (`72,8 Ko`), `biome_ruines_render.js` (`72,6 Ko`), `world_render.js` (`72,4 Ko`), `data_core.js` (`71,0 Ko`), `arena_canvas.js` (`70,3 Ko`), `world_interactions.js` (`70,1 Ko`), `app_dojo_bestiary.js` (`69,2 Ko`), `biome_prairie_buildings.js` (`69,2 Ko`), `combat_ui.js` (`68,2 Ko`), `biome_ruines.js` (`67,8 Ko`), `biome_volcan.js` (`67,5 Ko`), `village_render.js` (`66,4 Ko`), `data_monsters.js` (`65,7 Ko`), `map_engine.js` (`65,7 Ko`).
