---
name: synth-tileset-export
description: >-
  Use this skill during a B1 micro-step in Synthèse Arena when extracting missing
  PNG tilesets from _tilesets_ref/ into assets/tiles/fdr/ and creating a dedicated
  biome_<x>_atlas.js file without bloating tile_atlas.js.
---

# Synthèse Arena — Export Tilesets & Atlas (`B1` uniquement)

## Règles strictes

1. **Jamais de rendu dans la même étape :** cette étape ne produit que les PNG-8 manquants dans `assets/tiles/fdr/` et le fichier `biome_<x>_atlas.js` (`≤ 15 Ko`).
2. **Ne jamais ré-exporter un PNG déjà présent dans `assets/tiles/fdr/`.**
3. **Ne jamais grossir `tile_atlas.js`** : chaque nouveau biome (Glacier, Ruines, Sanctuaire) déclare ses propres feuilles/clés dans `biome_<x>_atlas.js` connecté à `MapEngine.SpriteAtlas` + `window.TileAtlas` (suivre le modèle de `biome_volcan_atlas.js`).

## Table de référence des PNG à exporter par biome

| Biome | Déjà présents dans `assets/tiles/fdr/` (ne pas toucher) | Seuls PNG à exporter depuis `_tilesets_ref/` |
|---|---|---|
| **6. Glacier** | `fdr_winter_village`, `fdr_water`, `fdr_caves`, `fdr_interior` | `FD_Winter_Village`, `FD_Caves_Minerals_Medium` (2) |
| **7. Ruines** | `fdr_dungeon`, `fdr_castle`, `fdr_caves` | `FDR_Dungeon_Animations`, `FD_Dungeon`, `FD_Dungeon_Doors`, `FD_Castle` (4) |
| **8. Sanctuaire** | `fdr_castle`, `fdr_enchanted_forest`, `fdr_enchanted_grounds` | `FDR_Enchanted_Forest_Blue`, `FDR_Enchanted_Grounds_Blue`, `FD_Dreams`, `FD_Animated_Dream`, `FD_Castle_Animations` (5) |

## Étapes d'exécution

1. Localiser uniquement les fichiers cibles du biome dans `_tilesets_ref/` ou dans la bibliothèque privée `../synth-se-arena-assets/` en consultant son sommaire `../synth-se-arena-assets/CATALOGUE.md` (ne jamais lister tous les dossiers d'images en bloc).
2. Inspecter leurs dimensions et tuiles utiles avec Pillow (Python), puis exporter en **PNG-8 optimisé** (`quantize` / palette propre avec transparence préservée) dans `assets/tiles/fdr/` sous des noms minuscules cohérents (`fd_winter_village.png`, etc.).
3. Créer `biome_<x>_atlas.js` (`≤ 15 Ko`) en suivant la convention de `biome_volcan_atlas.js`.
4. Ajouter `<script src="biome_<x>_atlas.js"></script>` dans `index.html` juste après le dernier `biome_*_atlas.js`.
5. Vérifier avec `python3 scripts/check_project.py`, mettre à jour `SUIVI.md`, puis commiter, tagger et pousser sur `main`.
