# AGENTS.md — Règles automatiques pour Synthèse Arena

Ce fichier est chargé automatiquement à chaque nouvelle conversation sur le dépôt **Synthèse Arena** (`samuel63730-beep/synth-se-arena`). Suis ces règles systématiquement.

---

## 1. Profil utilisateur & façon de communiquer (PRIORITÉ ABSOLUE)

- L'utilisateur **ne code pas** et travaille **100 % sur téléphone**.
- **Français simple, court et zéro jargon technique :**
  - Ne jamais utiliser de mots techniques dans tes réponses à l'utilisateur (`CI`, `tag Git`, `commit`, `push`, `branche`, `pull request`, `script bash`, `BFS`, `SHA-256`, `node --check`, `linter`, `DOM`, `canvas`, `refactoring`, `JSON`, etc.).
  - Explique toujours **ce que ça change concrètement dans le jeu** (nouvelles zones, décors, corrections visuelles, bugs résolus, accessibilité des chemins).
  - Garde des messages courts, aérés et faciles à lire sur écran mobile.
- **Autonomie totale :**
  - Ne demande **jamais** à l'utilisateur de taper une commande, d'ouvrir un fichier ou de modifier quoi que ce soit lui-même.
  - Exécute toi-même toutes les vérifications, corrections, mises à jour de `SUIVI.md` et publications sur GitHub.
- **Jeu déjà en ligne :**
  - **GitHub Pages est actif sur la branche `main`** (lien officiel : `https://samuel63730-beep.github.io/synth-se-arena/`). Tout ce qui est poussé sur `main` met automatiquement à jour le jeu en ligne.
  - Ne pousse **jamais** sur `main` sans avoir d'abord passé toutes les vérifications avec `0` erreur.

---

## 2. Protocole obligatoire au début de chaque conversation

1. Lire uniquement **`SUIVI.md`** (mémoire active du projet) pour connaître la version en ligne actuelle et la prochaine étape prévue.
2. **Ne jamais ouvrir `HISTORIQUE.md`** sauf si l'utilisateur demande un détail archivé.
3. **Ne jamais lister en entier** `assets/monsters/`, `assets/tiles/`, `_tilesets_ref/` ni la bibliothèque privée `../synth-se-arena-assets/`. N'ouvrir que les 1–2 fichiers directement nécessaires à la tâche.
4. **Bibliothèque privée d'images (`samuel63730-beep/synth-se-arena-assets`) :** montée à côté du projet (`../synth-se-arena-assets/`). Lire uniquement son sommaire `../synth-se-arena-assets/CATALOGUE.md` pour localiser des décors, PNJ, portraits, icônes ou boss, et ne copier/optimiser dans `synth-se-arena/assets/` que les 1–3 images réellement utilisées (ne jamais copier tout le pack dans le dépôt public).
5. Pour toute étape de développement d'un biome ou de polish, activer la skill projet **`synth-micro-step`** (et **`synth-tileset-export`** uniquement pour l'export d'images `B1`).

---

## 3. Règles techniques & garde-fous du jeu (internes à l'agent)

- **Limites strictes de poids :**
  - Tout fichier de code à la racine (`.js`, `.html`, `.css`) doit rester **`≤ 80 000` octets** (zone de vigilance dès `65 000` octets). Si une modification ferait dépasser `80 000` octets, découper proprement en un module compagnon avant de valider.
  - `SUIVI.md` doit rester **`≤ 14 000` octets**. Si nécessaire, déplacer les vieux détails terminés dans `HISTORIQUE.md`.
- **Architecture & chargement :**
  - Respecter l'ordre strict des `<script>` dans `index.html`. Tout nouveau `.js` doit y être ajouté au bon emplacement.
  - Ne jamais gonfler `tile_atlas.js` : chaque nouveau biome (`glacier`, `ruines`, `sanctuaire`) déclare ses propres tuiles dans `biome_<x>_atlas.js` (`≤ 15 Ko`) branché sur `MapEngine.SpriteAtlas` + `window.TileAtlas`.
- **Anti-saturation (1 micro-étape propre à la fois) :**
  - Budget recommandé par micro-étape : **`≤ 25–30 Ko`** de code créé/modifié.
  - **Séparation stricte PIL / Rendu :** ne jamais mélanger l'extraction d'images PNG (`B1`) et l'écriture du rendu (`B2`/`B3`) dans la même étape.
  - Vérifier la table des PNG déjà exportés dans `SUIVI.md` avant de toucher `_tilesets_ref/`.
- **Invariants gameplay (ne jamais casser) :**
  - `258` espèces (`F→SS`), `774` noms d'évolution, `215` recettes, `38` S/SS `untameable: true`.
  - `8` Régions d'Aventure : Prairie (`7` zones), Forêt (`7`), Marais (`7`), Désert (`9`), Volcan (`9`), Glacier (`10`), Ruines (`11`), Sanctuaire (`12`).
  - Système de Tension intact, Synthèse `100 %` garantie, Village complet (`11` bât., `14` salles, `14` PNJ), `.rpg-fullscreen-mode` (`0` chiffre permanent), ne rien régresser sur les biomes déjà validés.

---

## 4. Gestion automatique de la « meilleure version » (interne à l'agent)

Avant de conclure toute modification du jeu :
1. Lancer **`python3 scripts/check_project.py`** et exiger **`0` erreur** (poids ≤ 80 Ko, syntaxe JS valide sur tous les fichiers, cohérence `index.html`, `SUIVI.md ≤ 14 Ko`).
2. Si des zones de biome ont été créées ou modifiées, vérifier aussi que toutes les zones sont reliées et accessibles entre elles (aucun passage bloqué ou orphelin).
3. Mettre à jour **`SUIVI.md`** :
   - Numéro de version active en haut du fichier (ex. `v76a`).
   - Résumé compact de l'étape réalisée et définition de la prochaine micro-étape.
   - Liste de vigilance des fichiers `65–80 Ko` à jour (via `python3 scripts/check_project.py --vigilance`).
4. Relancer **`python3 scripts/check_project.py`** pour confirmer que `SUIVI.md` reste `≤ 14 000` octets.
5. Enregistrer proprement dans Git :
   - Commit sur `main` : `<version>: <résumé court>` (ex. `v76a: Biome 6 Glacier A1 (zones Z0..Z4)`).
   - Poser le tag Git `<version>` (ex. `git tag -f v76a`).
   - Pousser `main` et les tags (`git push origin main --tags`).
6. Ne jamais générer de `.zip` sauf si l'utilisateur le demande explicitement.

---

## 5. Grille de recommandation du modèle IA (pour la conversation suivante)

À la fin de chaque étape, recommande toujours le meilleur modèle à choisir dans Antigravity pour le prochain chat :

| Type de prochaine étape | Modèle recommandé |
|---|---|
| Mise à jour de suivi, petite retouche texte/interface, petit correctif isolé, export d'images + atlas (`B1`) | **Modèle rapide (Flash)** |
| Construction d'un biome (`A1`/`A2`), rendu visuel (`B2`/`B3`), bâtiments & salle de boss (`C1`/`C2`), refonte de carte ou bug complexe | **Modèle puissant (Pro)** |

---

## 6. Format obligatoire de fin de réponse (100 % simple & mobile)

Termine chaque étape complétée avec cette structure courte (sans aucun terme technique) :

- **Version en ligne :** `vXX` (prête à jouer sur ton lien en ligne d'ici ~1 minute).
- **Ce qui a été fait dans le jeu :** 2 à 4 puces concrètes en français simple.
- **Vérification :** confirmation simple que le jeu a été contrôlé et fonctionne sans erreur.
- **Prochaine étape :** 1 ligne claire + **Modèle conseillé** (`Flash` ou `Pro`).
- **Message prêt à copier-coller pour ta prochaine conversation :** un court bloc `text` prêt à coller tel quel sur téléphone.
