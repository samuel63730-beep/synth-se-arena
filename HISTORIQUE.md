# HISTORIQUE DU PROJET — SYNTHÈSE ARENA (Archives V7.4 → V8.0 Phase 1)

> **Fichier d'archive passive.** Ce document conserve l'historique complet des jalons terminés (V7.4 à V8.0 Phase 1) ainsi que les cahiers des charges des lots déjà clôturés, afin d'alléger `SUIVI.md` sans perdre aucune trace technique.  
> **Consigne pour l'IA assistante :** Ne pas lire ce fichier lors de l'exécution d'un lot courant, sauf besoin explicite de retrouver un détail historique. Le recopier en **binaire pur (SHA-256 identique)** dans chaque nouvelle archive `.zip`.

---

## 1. Jalons architecturaux livrés (V7.4 → V8.0 Phase 1)

### 1.1 Socle Gameplay, Économie & Combat (V7.4 → V7.7)
- **Refonte UI Mobile & Système DQM :**
  - Interface mobile responsive à onglets, fiches monstres à 3 sous-onglets (Stats/Évo, Équipement, Arbres de compétences).
  - **13 arbres de compétences** (`SKILL_TREES`) sur 3 paliers (`50 / 100 / 150 PC`), gain `+2 PC/niv.` (sans double attribution à la création), bonus `+4 / +8 PC` aux Évolutions I et II, héritage `50 % Parent A + 50 % Parent B` + reliquat en `inheritedFreePC`.
- **Audio & Habillage GBA/DS (Étapes 3A–3E) :**
  - Bande-son générative Web Audio API (`audio.js`) avec thèmes adaptatifs (`village`, `explore`, `combat`, `boss`, `tower`, `victory`, `defeat`) et bruitages 8-bit.
  - Arène de combat Canvas (`arena_canvas.js`) habillée façon Pokémon GBA/DS : décors par biome, socles ombrés, cartouches PV/PM, projectiles et ciblage tactile.
- **Équilibrage Économie, XP & Synthèse :**
  - Courbe XP calibrée (`×0.85` si niveau moyen ennemi ≤ 4, sinon `×0.65`, Tour `×0.65`), taux Shiny naturel fixé à **`0,65 %`** (`getShinyChance()`).
  - **Synthèse garantie à 100 %** (zéro échec), Sceaux Standard / Argent / Or, hérédité Shiny (`0,65 % / 25 % / 60 %`), Parchemin Doré (`forceGoldScroll`), modale Inventaire d'expédition.
  - **Combos élémentaires** (`fire ↔ ice`, `ice ↔ thunder`, `fire ↔ thunder`, `light ↔ dark` : `+18 %`, `+22 %` sous *Assaut Coordonné*, respectant `metal_body`) et **3 Postures** à l'Action Collective (*Garde Rapprochée* `-18 %` reçus, *Assaut Coordonné*, *Soutien & Tempo*).

### 1.2 Chantier Audit Technique V7.8 (10/10 lots — 11/12/2026)
- Audit complet de l'ensemble des modules et correction de **8 bugs critiques, 29 majeurs et 5 mineurs** :
  - `app_adventure_team.js` & `app_dojo_bestiary.js` : sécurisation des index/sauvegardes, pagination Bestiaire (36), import/export Base64 UTF-8 sûr.
  - `index.html` & `app_core.js` : fallback CSS hors-ligne, migration d'état `migrateState`, cohérence stats/évolutions (`getEvo1RequiredLevel`, restriction `evo_stone` à l'Évo I).
  - `combat_ui.js`, `combat_engine.js` & `arena_canvas.js` : plafonds Esquive (`35 %`) et Critique (`45 %`), réservation PM multi-actions, nettoyage `ArenaCanvas.unmount()`.
  - `audio.js`, `village.js` & `app_hq.js` : mise en pause propre sur `visibilitychange`, mise à jour en place des bandeaux QG sans remonter le canvas.
  - `world_biomes.js`, `world_gen.js`, `world_render.js`, `world_engine.js`, `data_core.js`, `data_monsters.js`, `data_world.js` & `app_synthesis.js` : unicité des 600 noms d'évolution et 171 recettes, 20/20 S et 8/8 SS `untameable: true`, séparation stricte `metal_body` vs `metal_armor`, idempotence `towerChest`.

### 1.3 Socle V8.0 Modulaire & Plein Écran RPG (`8.0-1` → `8.0-7A` — 12/12/2026)
- **`8.0-1` :** Découpage du module village en `village_data.js` (données pures `window.VillageData`) + `village.js` (contrôleur `Village2D`).
- **`8.0-2` :** Parité visuelle et caméra 32 px (`448×352`) entre le Village Central et l'Exploration Aventure, avec pipeline de rendu 5 couches préparé pour `window.SpriteAtlas`.
- **`8.0-3` & `8.0-4` :** Création du moteur d'intérieurs `village_interiors.js` (`window.VillageInteriors`), ajout de l'Enclos à Monstres (`enclosure`), déploiement des **9 salles intérieures & 10 PNJ métiers**, et création de la sortie physique sud unique (`EXIT_GATE`).
- **`8.0-5` :** Implémentation du **Mode Plein Écran RPG** (`.rpg-fullscreen-mode`, `100dvh`, **0 chiffre** affiché à l'écran de jeu permanent) et création de `pause_menu.js` (`window.PauseMenu`, 16 méthodes publiques, bascule réversible Barre classique via `synthese_arena_classic_hud_v1`).
- **`8.0-6A` & `8.0-6B` :** Audio RPG enrichi (`"interior"`, `setMusicDucked`, 5 nouveaux SFX : `door`, `pause_open`, `pause_close`, `wakeup`, `exit_gate`) et boucle de retour unifiée (`returnToVillageSpawn`, `ensureEmergencyWakeupState`, `exitCombatToVillageSpawn`).
- **`8.0-7A` :** Démarrage, import et reset 100 % ancrés dans le Village 2D, bouton `PauseMenu.returnToVillage`, et encart d'état Expédition/Tour dans l'entrée `Statut` du menu.

### 1.4 Phase 1 — Stabilisation & Moteur 2D Unifié (`P1-1` → `P1-6` + `P1-3A/B/C` — 12/12/2026, 100 % terminée)
- **`P1-1` (`index.html`, `app_adventure_team.js`) :** Correction du layout Flexbox en mode Plein Écran RPG, ajout d'une barre tactile de sélection des 7 régions et sécurisation via `getSafeDojoCleared()`.
- **`P1-2` (`world_engine.js`) :** Correction de la détection des monstres en exploration (`postBattleGrace: 0`, `sanitizeExploreEntities`, purge des verrous `engaged` orphelins, `safeDt`, recalage sur `visibilitychange`).
- **`P1-4` (`data_core.js`) :** Renommage immersif RPG des 12 équipements dans `SHOP_ITEMS` tout en conservant les IDs techniques et les 4 objets `legacyOnly: true` (`eq_vampire`, `eq_swift`, `eq_fury`, `eq_guardian`).
- **`P1-5` (`village_data.js`, `village.js`) :** Suppression du portique `adventure` en doublon devant la Boutique et raccordement de l'allée sud `y = 21` (`x = 8..22`).
- **`P1-6` (`village_data.js`, `village.js`) :** Retrait des raccourcis ouvrant directement les bâtiments sur les 6 PNJ extérieurs du village (conservation des dialogues d'ambiance et quêtes).
- **`P1-3A` (`map_engine.js`, `index.html`) :** Création du moteur graphique et de contrôle 2D commun `window.MapEngine` (33,25 Ko) et ajout des styles CSS `.me-joystick-*`.
- **`P1-3B` (`village.js`, `village_interiors.js`) :** Branchement du Village Central et des 9 Intérieurs sur `window.MapEngine` (0 erreur syntaxe, SHA-256 20/20).
- **`P1-3C` (`world_render.js`, `world_engine.js`) :** Branchement de l'Exploration 2D et de la Tour d'Éveil sur `window.MapEngine` et clôture du reliquat `8.0-7B` (`dpr`/`screenToTile`, tap-to-move via `findPathBFS`, masquage `0 chiffre` en plein écran ; 0 erreur syntaxe, SHA-256 20/20).

---

## 2. Cahiers des charges archivés des lots clôturés (Phase 1B : `P1B-1` → `P1B-4`)

- **`P1B-1` (Clôturé) — Jauge & chiffres PM en combat (`arena_canvas.js`, `combat_ui.js`) :** Synchronisation complète des PM réels (`curMp/maxMp`) et disponibles après réservation multi-actions (`getAllyMpDisplayState`), cartouches Canvas rehaussées (`cardH: 116`) avec segment ambre de réservation et hitbox alignée.
- **`P1B-2` (Clôturé) — Engagement des Miniboss en Exploration 2D (`world_gen.js`, `world_engine.js`) :** Placement garanti praticable (`countWalkableOrthNeighbors >= 2`), interdiction de superposition avec le coffre gardé, engagement assuré par contact, tap-to-move (`allowAdjacentGoal: true`) et touche/bouton Action.
- **`P1B-3` (Clôturé) — Coffres solides, icône d'ouverture & overlay butin (`world_engine.js`, `world_render.js`) :** Collision solide sur tous les coffres, suppression de l'ouverture automatique au passage, icône contextuelle pulsée (`0 chiffre`) et panneau de récompense `#explore-chest-overlay`.
- **`P1B-4` (Clôturé) — Talent de Dresseur « Fuite » & rééquilibrage PMa (`data_core.js`, `data_world.js`) :** Ajout du 13e talent `tactical_escape` (*Repli Stratégique*, 3 rangs : `1/2/3 PMa` = `6 PMa`, bonus `+12 % / +24 % / +36 %`) et ajustement des 9 tournois Dojo à **`102 PMa` au total** (`5, 6, 8, 9, 11, 13, 15, 17, 18`).

---

## 2. Archives déplacées depuis `SUIVI.md` (Purge post-2A-9)

### 3.2 Journal détaillé des dernières sessions (Phase 1B : `P1B-1` → `P1B-11`)
- **`P1B-1` (12/12/2026) — Fix jauge & chiffres PM en combat :**
  - **Fichiers modifiés :** `combat_ui.js` (59,0 Ko), `arena_canvas.js` (62,4 Ko).
  - **Ajouts / Modifs :** `COMBAT_ORDER_INPUT_PHASES`, `getAllyMpDisplayState(allyIdx)`, `getReservedMpForAlly()` limité aux phases de saisie d'ordres (supprime la double soustraction pendant `animating`), bornage entier `hp`/`maxHp`/`mp`/`maxMp` dans `buildCombatUnit()` & Éther (`confirmAllyTarget`), affichage `💧 curMp/maxMp PM` (+ `(disp. availMp)` si réservation multi-actions) dans les bandeaux `input` & `skill_select`, cartouches alliées rehaussées (`cardH: 116`, barre PM `5 px` + segment ambre réservé + libellé `PM`/`PM→disp` et compteur réel `curMp/maxMp` lisible sans rognage, hitbox `handleCanvasClick` alignée).
  - **Contrôles :** Syntaxe JS 0 erreur (`arena_canvas.js`, `combat_ui.js`) · SHA-256 **20/20** sur les fichiers de code non touchés.
- **`P1B-2` (12/12/2026) — Fix Miniboss impossible à combattre en Exploration 2D :**
  - **Fichiers modifiés :** `world_gen.js` (52,7 Ko), `world_engine.js` (88,9 Ko).
  - **Ajouts / Modifs :** `world_gen.js` : `countWalkableOrthNeighbors >= 2` dans `findAvoidableMidwaySpot` (repli largeur 2), interdiction du chevauchement `(mbX, mbY)` + préservation d'une case d'approche dans `findAdjacentGuardianChestSpot`, init `alive/defeated/engaged/aggro/spawnGrace` sur `minibossEntity` et écartement des patrouilles sur le Miniboss/coffre gardé. `world_engine.js` : ajout `isMinibossAlive()`, `isPlayerNearMiniboss()`, `isPlayerNearGuardedChest()`, `engageMiniboss(reason)` ; vérification Miniboss **avant** les coffres dans `checkTileInteractions` ; engagement garanti par contact (`stepMove`/`checkTileInteractions`/`updatePatrols`), tap-to-move (`findTappedTarget`/`handleTapTile` `allowAdjacentGoal: true` + `onPathArrived`) et touche Action / bouton `#explore-interact-btn` (`handleActionInput`/`updateInteractButton`/`interactWithNearbyPoi`, 0 chiffre) ; `alive = false` dans `onBattleWon`, recul sûr + purge verrous dans `onBattleFled`/`sanitizeExploreEntities`.
  - **Contrôles :** Syntaxe JS 0 erreur (`world_gen.js`, `world_engine.js`) · SHA-256 **20/20** sur les fichiers de code non touchés.
- **`P1B-3` (12/12/2026) — Coffres solides + icône d'ouverture contextuelle + overlay butin :**
  - **Fichiers modifiés :** `world_engine.js` (96,5 Ko), `world_render.js` (103,8 Ko).
  - **Ajouts / Modifs :** `world_engine.js` : helpers `escHtml`, `getChestAt`, `hasChestAt`, `isChestGuarded`, `getNearbyUnopenedChest`, `faceTile`, `resolveLootMeta`, `detachChestOverlayKey`, `openChest`, `showChestLootOverlay`, `closeChestLootOverlay` (ajouté sur `WorldExplore`) + overlay `#explore-chest-overlay` ; retrait du reliquat mort `isPlayerStepping` et de l'ouverture auto dans `checkTileInteractions` ; collision solide sur tous les coffres (fermés/ouverts) dans `stepMove`, `ME.findPathBFS` (`allowAdjacentGoal: true`), `findNearestSafeSpot` et `onBattleFled` ; ouverture explicite (ou défi Miniboss si gardé) par tap sur coffre adjacent, bulle flottante `(ch.x, ch.y - 1)`, `#explore-interact-btn` (`🔑 Ouvrir le coffre` / `👑 Ouvrir le Coffre` / `🔒 Défier le Gardien`, 0 chiffre) ou Action clavier, avec panneau de butin soigné. `world_render.js` : `isChestLockedByMiniboss`, `drawChestInteractIcons` (cadre pulsant + bulle clé dorée / cadenas ambre-rouge, 0 chiffre, dans `renderHudLayer`), rendu distinct coffre ouvert/gardé dans `drawChestEntity`.
  - **Contrôles :** Syntaxe JS 0 erreur (`world_engine.js`, `world_render.js`) · SHA-256 **20/20** sur les fichiers de code non touchés.
- **`P1B-4` (12/12/2026) — Talent de Dresseur « Fuite » & rééquilibrage des PMa :**
  - **Fichiers modifiés :** `data_core.js` (61,2 Ko), `data_world.js` (45,2 Ko).
  - **Ajouts / Modifs :** `data_core.js` : ajout du 13e talent `tactical_escape` (« Repli Stratégique », icône `💨`, branche `command`, `maxRank: 3`, `costs: [1, 2, 3]` = `6 PMa`, `values: [0, 12, 24, 36]` soit `+12 % / +24 % / +36 %` fuite) dans `TRAINER_TALENTS` + cas `tactical_escape` dans `formatTalentRankEffect` ; 12 IDs/coûts historiques intacts (100 % compatible sauvegardes). `data_world.js` : rééquilibrage progressif `pmaFirst` + `unlockText` des 9 `DOJO_TOURNAMENTS` (`5, 6, 8, 9, 11, 13, 15, 17, 18` = **102 PMa**, +1 PMa sur Dojos 0, 2, 3, 4, 5, 6).
  - **Contrôles :** Syntaxe JS 0 erreur (`data_core.js`, `data_world.js`) · Bilan PMa exact (**102 / 102**, écart 0) · Invariants OK · SHA-256 **20/20** sur les fichiers de code non touchés.

- **`P1B-5` (13/12/2026) — Monstres de Métal façon Dragon Quest :**
  - **Fichiers modifiés :** `data_monsters.js` (113,1 Ko), `combat_engine.js` (77,4 Ko).
  - **Ajouts / Modifs :** PV 4/6 (croissance 0,1), DEF/AGL relevées, `xpBonus` 200/700 ; `getCritChance`, seul un critique physique perce (DEF ignorée), normal 0–1 (1–2 si ATK ≥ 150), magie/souffle 0 ; `tryMetalFlee` 24 % (`unit.fled`, hors Dojo, Boss, Miniboss, Gardien Tour exploré) sans XP ni Or ; XP ×6 (`combat.metalXp`, Tour : `getTowerMetalXp`).
  - **Contrôles :** Syntaxe JS 0 erreur · simulation dégâts/fuite OK · SHA-256 **21/21** non touchés. Pas de test en jeu réel.
- **`P1B-6` (13/12/2026) — Fuite du joueur en combat :**
  - **Fichiers modifiés :** `combat_engine.js` (80,2 Ko), `combat_ui.js` (59,4 Ko).
  - **Ajouts :** `getFleeBlockReason()`, `getFleeChance()`, `attemptFlee()`, `combat.fleeFails` ; bouton « 🏃 Fuir (X %) » en phase `input`. Bloqué : Dojo, Boss de région, Gardien Tour (Miniboss fuyable).
  - **Formule :** 50 + AGL `(alliés/ennemis - 1) × 40` borné ±20 + talent + 15 par échec, borné 25–95 ; 100 % si talent rang 3 et bonus AGL +20. Échec : ordres en attente annulés, riposte ennemie.
  - **Contrôles :** Syntaxe 0 erreur · simulation Node avec bouchons OK · SHA-256 **21/21** non touchés. Pas de test en jeu réel.
- **`P1B-7` (13/12/2026) — Retrait « Vue Rapide » & PNJ promeneurs :**
  - **Fichiers modifiés :** `app_hq.js` (46,4 Ko), `village_data.js` (42,8 Ko).
  - **Modifs :** bascule `#hq-view-switcher` retirée ; `setHqViewMode()` conservée mais force `"village"` ; panneaux du Camp gardés en repli si `Village2D` est absent. PNJ (id intacts) : Odilon (charbonnier), Maëlys (cueilleuse), Barnabé (colporteur), Firmin (veilleur), Eudoxie (conteuse), Anselme (ancien dresseur), dialogues réécrits.
  - **Contrôles :** Syntaxe 0 erreur · rendu/dialogues simulés sous Node · SHA-256 **21/21**. Pas de test en jeu réel.

- **`P1B-8` (13/12/2026) — Bouton « ☰ Menu » & renommage du menu :**
  - **Fichiers modifiés :** `pause_menu.js` (40,6 Ko), `index.html` (63,9 Ko).
  - **Ajouts / Modifs :** bouton `#btn-pause-menu` conservé, libellé `☰ Menu`, `aria-label="Ouvrir le menu"`, infobulle `Menu (Échap)` ; bouton élargi en pilule compacte en haut à droite, respect `safe-area-inset-top`, opacité réduite hors survol/focus et retour visuel actif ; titre principal `MENU` et pictogramme `☰`, libellé de fermeture neutralisé. Les 7 entrées, `window.PauseMenu`, hooks audio, `Échap`, dot de notification, bascule Barre classique et overlay `z-[35]` sont préservés.
  - **Contrôles :** syntaxe JS 0 erreur (`pause_menu.js`) · parsing HTML/CSS 0 erreur (`index.html`) · SHA-256 **21/21** fichiers non touchés identiques.

- **`P1B-9` (13/12/2026) — Déplacement 2D mobile au suivi du doigt :**
  - **Fichiers modifiés :** `map_engine.js`, `index.html`.
  - **Ajouts / Modifs :** `createInputController` utilise par défaut `follow_finger` : vecteur continu calculé depuis le centre écran du personnage (ou `getPlayerScreenPosition` si fourni), zone morte `20 px`, repère `.me-touch-guide`, masquage du joystick fixe ; tap court conservé (`< 240 ms`, `< 14 px`), clavier et cycles reset/blur/visibilité conservés. Mode `floating_joystick` conservé avec ancrage flottant au toucher. `createCamera` adopte `verticalFocusRatio: 0.60` par défaut sur grandes cartes et conserve le centrage des petites salles / bornes.
  - **Contrôles :** `node --check` JS 0 erreur ; parsing HTML OK (22 scripts), parsing CSS 0 erreur ; SHA-256 **21/21** fichiers non touchés identiques. Test tactile réel smartphone restant à effectuer.

- **`P1B-10` (13/12/2026) — Refonte UX gestion Équipe & Réserve :**
  - **Fichiers modifiés :** `app_adventure_team.js` (≈73,1 Ko) ; `SUIVI.md`.
  - **Ajouts / Modifs :** Équipe active compacte avec PV/PM et actions « Remplacer » / « Fiche » ; Réserve avec ajout direct, permutation guidée et tri/filtre ; fiche détaillée déplacée en modale, sous-onglets et fonctions métier conservés.
  - **Invariants :** Réserve 30, `!locked` + restitution équipement, `openAdventureInventory`, barre tactile 7 régions et `getSafeDojoCleared()` conservés ; `index.html` intact.
  - **Contrôles :** `node --check` 0 erreur ; vérifications statiques des invariants OK ; SHA-256 **22/22** fichiers non touchés identiques.

- **`P1B-11` (13/12/2026) — Refonte UX & correctifs affichage Menu Synthèse :**
  - **Fichiers modifiés :** `app_synthesis.js`, `SUIVI.md` ; `index.html` intact (aucune CSS nécessaire).
  - **Ajouts / Modifs :** parcours mobile structuré en étapes ; filtres Grimoire « Toutes / Découvertes / Indices / Faisables » ; bouton « Pré-remplir » sur les recettes faisables (parents déverrouillés + prérequis) ; distinction explicite « Recette spéciale » / « Synthèse générique » ; retrait du parchemin si la lignée est déjà dorée et activation seulement pour les recettes Or nécessitant réellement le parchemin ; panneaux, cartes et actions adaptés aux petits écrans ; libellé d'action « Lancer la Synthèse (100 % garantie) » ; échappement renforcé des libellés dynamiques.
  - **Invariants préservés :** moteur de synthèse et `getSynthesisResults()` non modifiés ; consommation du parchemin uniquement si utile ; taux Shiny `0,65 % / 25 % / 60 %` inchangés ; garde Réserve `30` inchangée ; `state.recipeHints` reste échappé via `escapeSynthHtml()` ; catalogue externe des 171 recettes non modifié.
  - **Contrôles :** `node --check app_synthesis.js` = 0 erreur ; contrôles statiques des invariants OK ; SHA-256 **22/22** fichiers non touchés identiques ; archive 24 fichiers à la racine. `index.html` non modifié.



- **`P1B-Audit-Fix` (13/12/2026) — Audit complet & correctifs transverses fin de Phase 1B :**
  - **Fichiers modifiés (9 code + `SUIVI.md`) :** `map_engine.js`, `village_interiors.js`, `village.js`, `world_engine.js`, `app_adventure_team.js`, `app_synthesis.js`, `village_data.js`, `app_dojo_bestiary.js`, `index.html`.
  - **Correctifs `P1B-9` :** ajout `Viewport.worldToScreen` + branchement `getPlayerScreenPosition` sur Village, 9 Intérieurs (`VillageInteriors.getPlayerWorldPos`) et Exploration 2D ; séparation nette tap court vs maintien/glissement (`followHoldDelayMs: 165 ms`, `tapMaxDist`) et recalcul live du vecteur dans `getVector()`.
  - **Correctifs `P1B-10` :** rafraîchissement live de la modale Fiche (`#team-detail-modal-body`) à chaque action/sous-onglet, suppression du cache périmé, fermeture du picker sur `moveToParty`, bouton `evo_stone` restreint strictement à `evoStage === 0`.
  - **Correctifs `P1B-11` :** case Parchemin Doré fonctionnelle sur toute synthèse non-dorée (jamais gaspillée si déjà Dorée) ; `prefillSynthRecipe()` parcourt toutes les paires déverrouillées valides (priorité sans parchemin).
  - **Correctifs `P1B-7` & `P1B-8` :** renommage du colporteur promeneur `Barnabé` → `Gaspard` (zéro doublon avec Marchand Barnabé), `protectPctByLevel` → `protectedPctByLevel` dans `village.js`, retrait mention « Vue Rapide » dans l'Encyclopédie (`app_dojo_bestiary.js`), `aria-label="Menu"` sur `#pause-overlay` et `safe-area-inset-top` rétabli sur `#btn-pause-menu` en `@media (max-height: 660px)`.
  - **Contrôles :** validation lexicale/syntaxique statique Python (brace/paren/bracket/string/template balance, 0 erreur ; `node` absent du conteneur d'audit), parsing HTML/CSS 0 erreur, vérification invariants & SHA-256 **14/14** fichiers non touchés identiques. Test terrain smartphone restant à effectuer.

- **`1C-1` (13/12/2026) — Socle Physique & Contrôles 2D Unique (`map_engine.js`, `index.html`) :**
  - **Fichiers modifiés :** `map_engine.js` (~57,4 Ko, `VERSION: "1.1.0"`), `index.html` (~65,6 Ko), `SUIVI.md`.
  - **Ajouts / Modifs :** `CONSTANTS` enrichi (`MOVE_SPEED: 4.8` cases/s, `PLAYER_RADIUS: 0.30`, `CORNER_SLIDE_ASSIST: 0.36`, `FOLLOWER_DISTANCE: 0.85`, `FOLLOWER_SMOOTH: 12`, `TOUCH_DEADZONE_PX: 24`, `TOUCH_MAX_RADIUS_PX: 108`, `TOUCH_HOLD_DELAY_MS: 165`) ; primitives physiques unifiées `checkCollision()`, `updateSmoothMovement()` (sous-pas anti-tunneling + glissement automatique sur les angles + orientation avec hystérésis), `createMover()` et `createFollower()` (sillage fluide) ; précision tactile mobile améliorée (`follow_finger` avec zone morte `24 px`, rayon `108 px`, courbe progressive `t^1.35`, guide GPU `translate3d` avec états `.is-deadzone` / `.is-active`, `setMode()` / `getMode()` persisté, repli `touch*` sans `PointerEvent`).
  - **Rétrocompatibilité & Contrôles :** 100 % des méthodes existantes de `window.MapEngine` préservées ; validation lexicale/syntaxique JS & simulation physique Python (vitesse `4,8` cases/s, glissement d'angles, tactile) = 0 erreur ; parsing HTML/CSS `index.html` = 0 erreur ; SHA-256 **21/21** fichiers de code non touchés identiques.
- **`1C-2` (13/12/2026) — Création du Moteur Graphique Unique `map_renderer.js` :**
  - **Fichiers créés / modifiés :** `map_renderer.js` (**nouveau**, 69,6 Ko, `window.MapRenderer` `v1.0.0`), `map_engine.js` (57,8 Ko, `v1.2.0`), `index.html` (64,1 Ko), `SUIVI.md`.
  - **Ajouts / Modifs :** `window.MapRenderer` centralise le point d'entrée `SpriteAtlas` (`getAtlas`, `hasAtlasSprite`, `drawAtlasSprite`, `resolveSpriteKey`), les personnages unifiés (`drawTrainer`/`drawPlayer`, `drawCompanion`, `drawMonsterSprite`, `drawNpc`, `drawEyes`, `getCompanionElementColors`), ombres & halos (`drawShadow`, `drawGroundShadow`, `drawAuraRing`), tuiles de base (`BaseTiles`, `createTileCache`), particules/ambiances/empreintes (`createParticleSystem`, `spawnBurst`, `createAmbientField` 10 presets, `createFootprintPool`), éclairage/atmosphère/fondus (`drawRadialLight`, `drawLightsPass`, `drawAmbientGlow`, `drawCloudShadows`, `drawVignette`, `createFadeController`, `drawFadeOverlay`), bulles/icônes `0 chiffre` (`sanitizeNoDigitText`, `drawInteractBubble`, `drawChestInteractIcon`, `drawEmotionBubble`, `drawAlertBadge`, `drawFloatingLabel`, `drawZoneHeaderPlate`) et le pipeline 5 couches (`prepareCanvas`, `renderPipeline`, `createScenePipeline`). `map_engine.js` ajoute `Renderer.drawFade` et `getMapRenderer()` ; `index.html` charge `map_renderer.js` immédiatement après `map_engine.js`.
  - **Rétrocompatibilité & Contrôles :** 100 % des scènes actuelles préservées avant migrations `1C-3`→`1C-6` ; validation lexicale/syntaxique statique JS (`map_renderer.js`, `map_engine.js`) = 0 erreur (`node` absent du conteneur), parsing HTML/CSS `index.html` = 0 erreur (22 scripts `.js`), SHA-256 **21/21** fichiers non touchés identiques ; archive complète **25 fichiers** à la racine.

- **`1C-3` (13/12/2026) — Migration Rendu Aventure & Tour sur `map_renderer.js` :**
  - **Fichiers modifiés :** `world_render.js` (**86,9 Ko**, -14.4 Ko), `SUIVI.md` (`map_renderer.js` et `world_biomes.js` intacts, aucun ajout ni doublon nécessaire).
  - **Ajouts / Modifs :** branchement complet de `world_render.js` sur `window.MapRenderer` (`isRpgFullscreenMode`, `sanitizeNoDigitText`, `drawAtlasSprite`, `makeOffscreen16`, `paintPixelGrid`, `fillRoundedBox`, `createAmbientField`, `createParticleSystem`/`spawnBurst`, `createFootprintPool` sur `session._footprintPool` réinitialisé au changement de `session.grid`, `drawRadialLight`, `drawCloudShadows`, `drawVignette`, `drawGroundShadow`, `drawTrainer` sans double rebond, `drawMonsterSprite`, `drawCompanion` + bulle émotion, `drawChestInteractIcon`, `drawFloatingLabel`, `prepareCanvas`, `renderPipeline`).
  - **Purge doublons :** suppression de `TRAINER_PALETTE`, `TRAINER_SPRITES`, `COMPANION_EL_FALLBACK`, `getCompanionElementColors`, `drawFollowerEmotionBubble`, `spawnExploreParticle`, `FOOTPRINT_DURATION` et des rendus dupliqués (coffres/badges/nuages/vignette/atlas). Physique `stepMove`, 7 biomes, Tour, mini-radar et contrat `window._WE` préservés à 100 %.
  - **Contrôles :** validation syntaxique JS (`world_render.js` : analyse lexicale/délimiteurs = 0 erreur), vérification ponts `window._WE` & appels `MapRenderer` OK, SHA-256 **23/23** fichiers non touchés strictement identiques ; archive complète **25 fichiers** à la racine.
- **`1C-4` (13/12/2026) — Migration Physique Aventure & Tour sur `map_engine.js` :**
  - **Fichiers modifiés :** `world_engine.js` (**105.4 Ko**), `world_render.js` (**86.6 Ko**), `SUIVI.md` (`map_engine.js` intact, aucun ajout nécessaire).
  - **Ajouts / Modifs (`world_engine.js`) :** remplacement du déplacement case par case par `MapEngine.createMover` (`4,8` cases/s, rayon `0,30`, glissement d'angles `0,36`) et `MapEngine.createFollower` (`0,85`, `smooth: 12`) via `ensureMotionControllers()`, `syncPlayerAndFollowerFromControllers()`, `snapPlayerAndFollower()`, `clearPlayerPath()`, `isExploreWalkable()`, `engagePatrolMob()` et `updateMovement(dt)` (exposé sur `window._WE`) ; pilotage continu via `inputCtrl.getVector()` et tap-to-move fluide `ME.findPathBFS` + `mover.setPath()` avec déclenchement exact de `onPathArrived()` à l'arrivée ; maintien `p.visX`/`p.visY` continus + `p.x`/`p.y` entiers (`tileX`/`tileY`) + `p.moving` + `p.walkPhase = p.step * Math.PI * 2` ; appels `mover.setPosition` + `followerCtrl.snapTo` dans `start`, `startTower`, `transitionToSector`, `teleportToSectorDirect`, `teleportToIndex` et `onBattleFled` ; `window._WE.stepMove` & `WorldExplore.nudge` rétrocompatibles.
  - **Ajouts / Modifs (`world_render.js`) :** `drawFrame` délègue la physique à `window._WE.updateMovement(dt)` sans écraser `visX`/`visY` ; `renderReliefLayer` synchronise les hautes herbes (`T_GRASS`) sur chevauchement continu (`< 0,62`) + `pMoving`/`fMoving` ; `drawTrainer` utilise `moving` + `walkPhase` (sans passer `step` brut à `resolveWalkCycle`) ; `drawCompanionFollower` suit `f.visX`/`f.visY`/`f.moving`.
  - **Invariants préservés & Contrôles :** coffres solides + icônes `0 chiffre` + `#explore-chest-overlay`, Miniboss (contact continu `<= 0,68`, tap, coffre gardé, recul sûr après fuite), patrouilles (contact continu `<= 0,62`), Stèles (`state.recipeHints`), empreintes au changement de tuile, passages de secteur (`sectorTransitionGuard`), extraction, Tour (`session.towerChest`) et contrat `window._WE`/`WorldExplore` intacts ; validation syntaxique JS = 0 erreur (`world_engine.js`, `world_render.js`) ; SHA-256 **22/22** fichiers non touchés identiques ; archive **25 fichiers** à la racine.

### 3.3 Points de vigilance & Architecture cible (Post-retours terrain Phase 1B)
- **Diagnostic Moteur 2D (raison de la Phase 1C) :** `map_engine.js` (40 Ko) n'est actuellement qu'une boîte à outils partagée. Trois moteurs de rendu et deux physiques cohabitent encore : `village.js` (96 Ko, mouvement flottant ~7,2 cases/s), `village_interiors.js` (95 Ko, 2e moteur interne) et `world_render.js` + `world_engine.js` (104 Ko + 97 Ko, mouvement case par case `stepMove` ~7,7 cases/s). La **Phase 1C** unifie tout sous `map_engine.js` (physique/contrôles) + `map_renderer.js` (rendu unique) pour le Village, les 9 Intérieurs, les 7 Biomes, la Tour et toute future zone.
- **Plafonds modulaires :** `data_monsters.js` (113,1 Ko), `world_render.js` (103,8 Ko), `world_engine.js` (96,5 Ko), `village.js` (95,8 Ko) et `village_interiors.js` (94,3 Ko) approchent les seuils : la Phase 1C va alléger `world_render.js`, `village.js` et `village_interiors.js`, et la Phase 1E préparera le découpage de `data_monsters.js` avant les Phases 2 et 3.
- **Mémo conditionnel `P1-1B` :** À ignorer sauf si des régions restent verrouillées (`🔒`) après victoire Dojo lors des essais terrain (cibles le cas échéant : `combat_engine.js` + `app_core.js`).


---

## 3. Tableaux directeurs clôturés (Phases 1C → 1F)

### 4.2 Tableau directeur — Chantier 1 : Phase 1C (Moteur 2D Unique — `8 étapes`)

| Lot | Statut | Objectif précis | Fichiers cibles | Difficulté | Modèle conseillé |
| :---: | :---: | :--- | :--- | :---: | :--- |
| **`1C-1`** | `[x]` | **Socle Physique & Contrôles unique** : vitesse réduite (~4,8 cases/s au lieu de 7,5), déplacement continu fluide avec glissement d'angles, réglage tactile clair (zone morte, guide visuel, bascule suivi du doigt / joystick flottant). | `map_engine.js`, `index.html` | Moyenne | **Gemini Hydrogène — Max** |
| **`1C-2`** | `[x]` | **Création du Moteur Graphique Unique `map_renderer.js`** : centraliser Dresseur, Compagnon, ombres, tuiles de base, pipeline 5 couches, particules, éclairage, fondus, bulles/icônes et point d'entrée `SpriteAtlas`. | `map_renderer.js` *(nouveau)*, `map_engine.js`, `index.html` | Élevée | **Gemini Neon — Max** |
| **`1C-3`** | `[x]` | **Migration Rendu Aventure & Tour sur `map_renderer.js`** : déléguer le rendu générique (Dresseur, Compagnon, ombres, atlas) et purger les doublons dans `world_render.js`. | `world_render.js`, `map_renderer.js`, `world_biomes.js` | Élevée | **Gemini Neon — Moyen** |
| **`1C-4`** | `[x]` | **Migration Physique Aventure & Tour** : remplacer `stepMove` case par case par la physique fluide unique de `map_engine.js` en préservant coffres solides, miniboss, stèles, patrouilles et extraction. | `world_engine.js`, `map_engine.js`, `world_render.js` | Critique | **Gemini Neon — Max** |
| **`1C-5`** | `[x]` | **Migration Village Extérieur sur le moteur unique** : brancher `village.js` sur `map_renderer.js` + physique unique (même rendu, Dresseur, vitesse et toucher que l'Aventure) et purger son moteur dupliqué. | `village.js`, `village_data.js`, `map_renderer.js`, `map_engine.js` | Élevée | **Gemini Neon — Moyen** |
| **`1C-6`** | `[x]` | **Migration des 9 Intérieurs sur le moteur unique** : brancher `village_interiors.js` sur `map_renderer.js` + physique unique et purger son 3e moteur dupliqué. | `village_interiors.js`, `village.js`, `map_renderer.js`, `map_engine.js` | Élevée | **Gemini Neon — Moyen** |
| **`1C-7`** | `[x]` | **Unification du Shell Canvas & Transitions** : harmoniser les transitions Village ↔ Intérieur ↔ Aventure ↔ Tour (ratio caméra, fondu, API d'enregistrement de zone prête pour ajouts futurs). | `index.html`, `village.js`, `world_engine.js`, `map_engine.js`, `app_core.js` | Moyenne | **Gemini Hydrogène — Max** |
| **`1C-Audit`** | `[x]` | **Audit transverse Moteur 2D Unique** : contrôle intégral collisions, portes, coffres, miniboss, tactile, veille mobile et absence de fuites RAF. | Tous les fichiers 2D touchés | Critique | **Gemini Neon — Max** |

### 4.3 Tableau directeur — Chantier 2 : Phase 1D (Gameplay, Équipements & Économie — `7 étapes`)

| Lot | Statut | Objectif précis & Calibrage cible | Fichiers cibles | Difficulté | Modèle conseillé |
| :---: | :---: | :--- | :--- | :---: | :--- |
| **`1D-1`** | `[x]` | **UX Synthèse & Grimoire** : afficher le nom de base/lignée sous les noms évolués ; au clic sur une recette débloquée, remonter automatiquement les 2 parents éligibles en tête de liste en surbrillance dorée. | `app_synthesis.js` | Faible | **Gemini Hydrogène — Moyen** |
| **`1D-2`** | `[x]` | **Catalogue Équipements (7 Ensembles régionaux uniquement)** : supprimer les 4 `legacyOnly` + `eq_astral` (migration douce sauvegarde + remplacement récompense Dojo) et renommer les 7 restants en *Ensemble du Griffon*, *Ensemble Sylvestre*, *Ensemble de Braise*, *Ensemble de Givre*, *Ensemble des Ruines*, *Ensemble Astral*, *Ensemble de l'Abîme*. | `data_core.js`, `data_world.js`, `app_core.js`, `app_adventure_team.js` | Moyenne | **Gemini Hydrogène — Max** |
| **`1D-3`** | `[x]` | **Matériaux régionaux, Forge exigeante & Démantèlement** : 7 matériaux exclusifs par région (*Plume du Griffon*, etc.) dropables uniquement dans leur région respective, courbe d'amélioration Forge plus exigeante, et bouton **Démanteler** (exemplaires non équipés) restituant ~30–40 % du matériau régional. | `data_core.js`, `app_hq.js`, `world_engine.js`, `combat_engine.js`, `app_core.js` | Élevée | **Gemini Neon — Moyen** |
| **`1D-4`** | `[x]` | **Rééquilibrage des PM** : aplatir la croissance `maxMp` dans `computeStats()` (notamment `+N`/Sceaux/Évos) et recalibrer les coûts en PM des paliers moyens/hauts des 13 arbres (`SKILL_TREES`) pour rendre la gestion des PM significative à haut niveau. | `app_core.js`, `data_core.js`, `combat_engine.js` | Moyenne | **Gemini Hydrogène — Max** |
| **`1D-5`** | `[x]` | **Gluants de Métal façon Dragon Quest** : monter le taux de fuite (`METAL_FLEE_CHANCE` ~45–50 %/tour), abaisser fortement le taux d'apparition sur carte (~6–8 %), et garantir leur **disparition définitive de la carte** dès qu'ils fuient (sans XP ni Or). | `combat_engine.js`, `data_world.js`, `world_gen.js`, `world_engine.js` | Moyenne | **Gemini Hydrogène — Moyen** |
| **`1D-6`** | `[x]` | **Économie globale : Or, Boutique (Or + Éclats) & Infirmerie** : prix des 7 Ensembles en boutique rehaussés (~800 à 8 500 Or) + coût mixte en **Éclats d'Éveil** (~5 à 45 Éclats), ajustement gains d'Or, et `getInfirmaryCost()` indexé sur la **puissance réelle** (Rang `F→SS` + Niveau + Évo + `+N` + blessures) avec garde-fou anti-blocage. | `data_core.js`, `app_core.js`, `combat_engine.js`, `app_hq.js` | Moyenne | **Gemini Hydrogène — Max** |
| **`1D-Audit`** | `[x]` | **Audit transversal Phase 1D** : tests chiffrés (PM, Or, Infirmerie, Forge, Métal) + compatibilité des sauvegardes existantes. | Fichiers de la Phase 1D | Élevée | **Gemini Neon — Moyen** |

### 4.4 Tableau directeur — Chantiers 3 & 4 : Phases 1E & 1F (`6 étapes`)

| Lot | Statut | Objectif précis | Fichiers cibles | Difficulté | Modèle conseillé |
| :---: | :---: | :--- | :--- | :---: | :--- |
| **`1E-1`** | `[x]` | **Cartographie intégrale & détection code mort** : scanner les 23 fichiers de code pour lister fonctions mortes, doublons, CSS obsolètes, poids des fichiers et ponts inter-fichiers. | Tous les fichiers `.js` / `.html` | Élevée | **Gemini Neon — Moyen** |
| **`1E-2`** | `[x]` | **Grand nettoyage, cohérence inter-fichiers & découpage propre (Clôture Phase 1E)** : bug DOM Pause/Dialogue corrigé, code mort purgé, `data_monsters.js` et `world_engine.js` scindés proprement (`25` fichiers code, tous `< 95 Ko`), 100 % invariants & SHA-256 validés. | `index.html`, `pause_menu.js`, `village.js`, `app_hq.js`, `data_core.js`, `data_monsters*.js`, `world_*.js` | Critique | **Gemini Neon — Max** |
| **`1F-1`** | `[x]` | **Audit & Simulation Python complète de l'équilibrage (Ouverture Phase 1F)** : modélisation complète sur formules réelles (7 Régions, 9 Dojos, Tour 1→50, PM, Gluants de Métal, Économie/Forge/QG/Infirmerie) ; 5 anomalies majeures chiffrées et plans d'action livrés pour `1F-2` & `1F-3`. | Lecture seule code · `SUIVI.md` uniquement (`26/26` SHA-256) | Élevée | **Gemini Neon — Max** |
| **`1F-2`** | `[x]` | **Réglage Difficulté, XP & Ennemis** : courbe Tour `1→50` lissée/plafonnée (`lv <= 99`, scaling dissocié PV/ATK-DEF/AGI), *rocket tag* corrigé (`skillCoeff` + AoE `×0.82` + PV Boss `×1.65` / Miniboss `×1.35` / Dojo R2 `×1.25` & R3 `×1.45`), Évo I Boss/Miniboss à `lv >= 15` (`Évo II >= 32`), `+5` PM base sur les 4 starters Rang F, Gluants de Métal `×9` exemptés de `0.65`. | `data_world.js`, `combat_ui.js`, `app_core.js`, `combat_engine.js`, `world_gen.js`, `data_monsters.js` | Moyenne | **Gemini Hydrogène — Max** |
| **`1F-3`** | `[x]` | **Réglage Loots, Ressources & Rythme** : drop Ensembles coffres ord. `0.30 → 0.08` + Gardien `0.35`, matériaux régionaux coffres ord. `35 %` (`1` u.) & patrouilles `25 %` (`~2,9` runs/Ensemble), QG paliers `7→10` `-20 %` (`433 530 Or`), Éclats Tour `F10+` `-20 %` (`794` cumulés `F01→F50`). | `data_core.js`, `data_world.js`, `world_gen.js`, `world_interactions.js`, `combat_engine.js` | Moyenne | **Gemini Hydrogène — Moyen** |
| **`1F-Audit`** | `[x]` | **Stress-test final d'équilibrage** : relancer les simulations Python après correctifs pour valider l'absence de mur de farm ou d'effet boule de neige. | Fichiers de la Phase 1F | Élevée | **Gemini Neon — Moyen** |


---

## 4. Journaux de livraison détaillés (`1C-5` → `2A-8`)

### Journal de livraison — Lot `1C-5` (Migration Village Extérieur sur `map_renderer.js` + `map_engine.js`)
- **Fichiers modifiés :** `village.js` (87588 o, contre 95 932 o avant purge des doublons) + `SUIVI.md`.
- **Fichiers non touchés (23/25) :** empreintes SHA-256 vérifiées à 100 % identiques (`village_data.js`, `map_renderer.js`, `map_engine.js`, `village_interiors.js`, etc.).
- **Modifications clés dans `village.js` :**
  - **Rendu unifié (`window.MapRenderer`) :** branchement de `drawTrainer` (via `moving` + `walkPhase = (player.step || 0) * Math.PI * 2`, sans jamais passer `step` brut à `resolveWalkCycle`), `drawCompanion` (résolution automatique du meneur d'équipe + sprite/repli élémentaire), `drawNpc` (6 PNJ extérieurs + accessoires/coiffes + badges/bulles `0 chiffre`), `drawShadow`, `drawAlertBadge`, `drawInteractBubble`, `createAmbientField({ preset: "village" })`, `drawVignette`, `drawZoneHeaderPlate` (garde `0 chiffre` en mode Plein Écran RPG via `MR.isRpgFullscreenMode()`), `prepareCanvas` et `renderPipeline`. Purge complète de `drawEyes`, des rendus procéduraux dupliqués Dresseur/Compagnon/PNJ et de la boucle de particules dupliquée.
  - **Physique fluide unique (`window.MapEngine`) :** remplacement de la marche case par case (~7,2 cases/s) par `ME.createMover` (`4,8` cases/s, rayon `0,30`, glissement d'angles `0,36`) + `ME.createFollower` (`0,85`, lissage `12`), pilotés par `inputCtrl.getVector()` et le tap-to-move fluide (`ME.findPathBFS` + `mover.setPath()` avec recalcul automatique si un PNJ barre la route). Caméra harmonisée sur `MC.CAMERA_SMOOTH` (`10`). Déclenchement des portes et de `EXIT_GATE` adapté à la marche continue sans rebond.
  - **Zéro régression :** préservation intégrale des 8 bâtiments, des 9 intérieurs (`VillageInteriors` + ponts `applyCardinalInput`/transitions), de la sortie sud `EXIT_GATE`, des 6 PNJ promeneurs (Odilon, Maëlys, Gaspard, Firmin, Eudoxie, Anselme) + leurs dialogues, du Panneau des Quêtes, de l'audio (`setMusicState` / `stopMusic`) et du contrat public `window.Village2D`.
- **Validation :** contrôle lexical & équilibrage syntaxique JS Python (1954 lignes) OK (0 erreur), 0 fuite de symboles supprimés, intégrité SHA-256 confirmée sur les 23 fichiers non modifiés.

---

### Journal de livraison — Lot `1C-6` (Migration des 9 Intérieurs sur `map_renderer.js` + `map_engine.js`)
- **Fichiers modifiés :** `village_interiors.js` (90019 o, contre 94 614 o avant purge du 3e moteur de rendu dupliqué), `village.js` (87623 o, pour brancher `inputCtrl.getVector()` directement dans `VI.update`) + `SUIVI.md`.
- **Fichiers non touchés (22/25) :** empreintes SHA-256 vérifiées à 100 % identiques (`map_renderer.js`, `map_engine.js`, `village_data.js`, `index.html`, etc.).
- **Modifications clés dans `village_interiors.js` & `village.js` :**
  - **Rendu unifié (`window.MapRenderer`) :** branchement de `drawTrainer` (via `moving` + `walkPhase = (player.step || 0) * Math.PI * 2`, sans jamais passer `step` brut), `drawCompanion` (résolution auto du meneur + halo élémentaire/shiny), `drawNpc` (10 PNJ métiers, coiffes/accessoires, `idleBob: true`, badge `heal` `+` sur l'Infirmerie, bulle `chat` `0 chiffre`), `drawShadow`, `drawVignette`, `drawZoneHeaderPlate` (garde `0 chiffre` via `MR.isRpgFullscreenMode()`), `createFadeController`/`drawFadeOverlay`, `createParticleSystem`, `prepareCanvas` et `renderPipeline`. Purge complète du 3e moteur de rendu dupliqué (`drawEyes`, rendus procéduraux Dresseur/Compagnon/PNJ).
  - **Physique fluide unique (`window.MapEngine`) :** remplacement de la marche case par case interne par `ME.createMover` (`4,8` cases/s, rayon `0,30`, glissement d'angles `0,36`) + `ME.createFollower` (`0,85`, lissage `12`), pilotés par le vecteur continu `inputCtrl.getVector()` transmis depuis `village.js` (`VI.update(ts, dtSafe, viVec)` + pont rétrocompatible `setInputVector` / `applyCardinalInput`) et le tap-to-move fluide (`ME.findPathBFS` + `mover.setPath()`). Sortie sur tapis `T_EXIT` sécurisée (`canAutoExit`) en marche continue comme en tap-to-move.
  - **Zéro régression :** préservation intégrale des 9 intérieurs (Infirmerie, Boutique, Enclos, Sanctuaire Synthèse, Forge, QG, Taverne/Maison, Dojo, Tour d'Éveil), de leurs décors/comptoirs/éclairages, des 10 PNJ et dialogues métiers, des transitions `onExitComplete`, du mode Plein Écran RPG (`0 chiffre`), de l'audio et du contrat public `window.VillageInteriors`.
- **Validation :** contrôle lexical & équilibrage syntaxique JS OK (0 erreur), 0 fuite de symboles supprimés, intégrité SHA-256 confirmée sur les 22 fichiers non modifiés.

---

### Journal de livraison — Lot `1C-7` (Unification du Shell Canvas & Transitions)
- **Fichiers modifiés :** `map_engine.js` (62,5 Ko, `v1.3.0`), `village.js` (90,5 Ko), `world_engine.js` (110,1 Ko), `app_core.js` (88,5 Ko), `index.html` (66,1 Ko) + `SUIVI.md`.
- **Fichiers non touchés (19/25) :** empreintes SHA-256 vérifiées à 100 % identiques (`map_renderer.js`, `village_interiors.js`, `village_data.js`, `world_render.js`, `world_biomes.js`, `world_gen.js`, `pause_menu.js`, `audio.js`, etc.).
- **Modifications clés :**
  - **API Registre de Zones (`map_engine.js` `v1.3.0`) :** ajout de `registerZone`, `getZone`, `listZones`, `unregisterZone` et `CONSTANTS.CAMERA_VERTICAL_FOCUS_RATIO` (`0.60`), pré-alimentés par `village_central`, les 9 `interior_<id>`, `awakening_tower` et les 7 `adventure_<id>` avec viewport logique `448×352`, tuile `32 px`, fondu `180 ms` et métadonnées de spawn/musique.
  - **Transitions & Fondus unifiés (`village.js`, `world_engine.js`) :** ajout de `triggerVillageFadeIn` / `getVillageFadeAlpha` (sans double superposition avec `VillageInteriors.isTransitioning()`) et `triggerExploreFadeIn` + `MR.drawFadeOverlay` sur `start`, `startTower`, `transitionToSector`, `teleportToSectorDirect`, `teleportToIndex` et `enterWithSpawn` ; alignement caméra sur `verticalFocusRatio: 0.60`.
  - **Nettoyage strict des RAF & contrôleurs (`village.js`, `world_engine.js`, `app_core.js`, `index.html`) :** `stopLoop({ keepMusic })` systématique au montage/démarrage (`mount`, `start`, `startTower`), garde `Village2D.isActive()` dans `switchTab`, démontage défensif `ArenaCanvas.unmount()` / `WorldExplore.stopLoop()` dans `returnToVillageSpawn`, et règles CSS unifiées `.sa-2d-viewport` / `.sa-2d-canvas` (`touch-action: none`, `image-rendering: pixelated`) préservant le mode Plein Écran RPG (`0 chiffre`).
- **Validation :** contrôle lexical & syntaxique JS/HTML/CSS = 0 erreur, intégrité SHA-256 confirmée sur les 19 fichiers non modifiés ; archive complète 25 fichiers à la racine.

---

### Journal de livraison — Lot `1C-Audit` (Audit transverse Moteur 2D Unique — Clôture Phase 1C)
- **Périmètre audité (8 fichiers Phase 1C + ponts inter-fichiers) :** `map_engine.js`, `map_renderer.js`, `world_render.js`, `world_engine.js`, `village.js`, `village_interiors.js`, `app_core.js`, `index.html` (+ vérification lecture seule des ponts `village_data.js`, `world_biomes.js`, `world_gen.js`, `pause_menu.js`, `combat_engine.js`, `app_hq.js`).
- **Fichiers corrigés (4 code + `SUIVI.md`) :** `map_engine.js` (64550 o), `world_render.js` (89010 o), `world_engine.js` (110943 o), `village.js` (91548 o). **20/24 autres fichiers non touchés** (SHA-256 100 % identiques).
- **Correctifs ciblés appliqués :**
  - **Veille mobile & Caméra (`map_engine.js`, `world_render.js`) :** pause/reprise réelle de la boucle `requestAnimationFrame` dans `createLoop` sur `document.hidden` (annule le RAF en veille, évite tout tick/batterie en arrière-plan et reprend proprement au réveil) ; exposition de `camera.verticalFocusRatio` (`0.60`) dans `createCamera` et alignement de `ensureExploreCamera` + seuil de snap dans `world_render.js`.
  - **Transitions, Fondus & Zéro fuite (`world_engine.js`, `village.js`) :** ajout des `triggerExploreFadeIn()` manquants sur `teleportToSectorDirect` et `teleportToIndex`, garde post-`drawFrame` avant `drawFadeOverlay`, appel `detachChestOverlayKey()` en tête de `renderView()` (anti-fuite `keydown`), classes unifiées `sa-2d-viewport` / `sa-2d-canvas` sur Exploration ; suppression du flash noir résiduel à la sortie d'Infirmerie après `infirmary_wakeup` (`clearVillageFade()` dès l'entrée dans un intérieur via `enterBuilding`) ; alignement d'horloge `performance.now()` sur `doorCooldownUntil`.
  - **Étanchéité des entrées derrière Menu/Modales (`village.js`, `world_engine.js`) :** ajout de `isVillageOverlayBlocking()` et `isExploreOverlayBlocking()` bloquant déplacements clavier/stick et déclenchements de portes/POI lorsque `☰ Menu`, `#modal-overlay` ou `#explore-chest-overlay` sont ouverts.
- **Validation :** contrôle lexical & équilibrage syntaxique JS (4 fichiers modifiés, 0 erreur), parsing HTML/CSS `index.html` OK, 100 % des ponts publics & invariants validés (mode Plein Écran RPG `0 chiffre`, 7 régions, Village + 9 Intérieurs, Tour d'Éveil, audio, sauvegardes), SHA-256 **20/20** fichiers non touchés identiques ; archive complète **25 fichiers** à la racine. **Phase 1C clôturée.**

---

### Journal de livraison — Lot `1D-1` (UX Synthèse & Grimoire — Ouverture Phase 1D)
- **Fichiers modifiés :** `app_synthesis.js` (60199 o, contre 53 291 o) + `SUIVI.md`.
- **Fichiers non touchés (23/25) :** empreintes SHA-256 vérifiées à 100 % identiques (`data_core.js`, `data_monsters.js`, `data_world.js`, `app_core.js`, `combat_engine.js`, `index.html`, etc.).
- **Modifications clés dans `app_synthesis.js` :**
  - **Nom d'espèce de base / lignée sur monstres évolués (`renderAltarPedestal`, `eligibleHtml`) :** lorsqu'un monstre possède `evoStage > 0` (Évo I ou Évo II), affichage systématique d'une sous-ligne compacte `Lignée : <MONSTER_DB[speciesId].name>` (échappée via `escapeSynthHtml()`) sous son nom évolué dans les piédestaux de l'Autel Runique (Parents A/B) et sur toutes les cartes du sélecteur `ÉLIGIBLES (N.10+)`.
  - **Ciblage de recette débloquée dans le Grimoire (`focusSynthRecipeParents`, `clearSynthRecipeHighlight`, `isMonsterEligibleForRecipeParent`) :**
    - Au clic sur une ligne de recette débloquée du Grimoire, activation de `synthHighlightedRecipeKey` (avec badge `✨ Ciblage actif` sur la recette, préservation du bouton `Pré-remplir` via `event.stopPropagation()`, et défilement doux vers `#synth-eligible-panel`).
    - Promotion automatique en tête de la liste de sélection des 2 parents éligibles (`PARENT 1` et `PARENT 2`, suivis des éventuels doublons éligibles, tout en respectant les filtres `synthRankFilter` et le tri `synthSortBy`), habillés d'une surbrillance dorée haute lisibilité sur mobile (`border-amber-400 bg-amber-950/35 ring-2 ring-amber-300/80`) + bandeau de suivi `✨ Recette ciblée` avec bouton `✖ Retirer`.
  - **Invariants 100 % préservés :** synthèse `100 %` garantie, `getSynthesisResults()` intact, `171` recettes inchangées, hérédité Shiny (`0,65 % / 25 % / 60 %`), Parchemin Doré (jamais consommé si déjà Lignée Dorée), garde `RESERVE_CAP = 30` et échappement HTML `escapeSynthHtml()`.
- **Validation :** contrôle syntaxique JS (`node --check` + parseur lexical Python) = `0` erreur ; intégrité SHA-256 confirmée sur les `23` fichiers non modifiés ; archive complète `25` fichiers à la racine.

### Journal de livraison — Lot `1D-2` (Catalogue Équipements — 7 Ensembles régionaux uniquement)
- **Fichiers modifiés :** `data_core.js` (59584 o), `data_world.js` (45233 o), `app_core.js` (89652 o), `app_adventure_team.js` (75554 o) + `SUIVI.md`.
- **Fichiers non touchés (20/25) :** empreintes SHA-256 vérifiées à 100 % identiques (`data_monsters.js`, `combat_engine.js`, `app_hq.js`, `app_synthesis.js`, `index.html`, `HISTORIQUE.md`, etc.).
- **Modifications clés :**
  - **Purge & Renommage des 7 Ensembles régionaux (`data_core.js`) :** suppression des 4 équipements `legacyOnly` (`eq_vampire`, `eq_swift`, `eq_fury`, `eq_guardian`) et de `eq_astral` dans `SHOP_ITEMS` (7 équipements conservés), et renommage en *Ensemble du Griffon* (`eq_griffon_plume`), *Ensemble Sylvestre* (`eq_sylvestre_bark`), *Ensemble de Braise* (`eq_cinder_core`), *Ensemble de Givre* (`eq_glacier_shard`), *Ensemble des Ruines* (`eq_ruins_sigil`), *Ensemble Astral* (`eq_astral_halo`) et *Ensemble de l'Abîme* (`eq_abyss_fang`) ; ajout de `LEGACY_EQUIPMENT_MIGRATION`.
  - **Migration douce & Récompenses Dojo (`app_core.js`, `data_world.js`, `app_adventure_team.js`) :** `migrateState()` convertit automatiquement tout exemplaire équipé ou en inventaire d'un équipement supprimé vers son Ensemble régional correspondant en conservant le rang de Forge max (`Math.max`) et purge les anciennes clés (zéro crash, zéro perte silencieuse) ; remplacement dans `DOJO_TOURNAMENTS` des récompenses `eq_vampire` → `eq_cinder_core` (*Ensemble de Braise*), `eq_astral` → `eq_astral_halo` (*Ensemble Astral*) et `eq_fury` → `eq_abyss_fang` (*Ensemble de l'Abîme*) ; libellés régionaux harmonisés dans `app_adventure_team.js`.
- **Validation :** `node --check` = 0 erreur sur les 4 fichiers JS modifiés, simulation Node de migration de sauvegarde & récompenses Dojo OK, SHA-256 **20/20** fichiers non touchés identiques ; archive complète **25 fichiers** à la racine.

---

### Journal de livraison — Lot `1D-3` (Matériaux régionaux, Forge exigeante & Démantèlement)
- **Fichiers modifiés :** `data_core.js` (64487 o), `app_core.js` (89987 o), `app_hq.js` (53459 o), `world_engine.js` (111660 o), `combat_engine.js` (81345 o) + `SUIVI.md`.
- **Fichiers non touchés (19/25) :** empreintes SHA-256 vérifiées à 100 % identiques (`data_monsters.js`, `data_world.js`, `app_adventure_team.js`, `app_synthesis.js`, `index.html`, `HISTORIQUE.md`, etc.).
- **Modifications clés :**
  - **7 matériaux régionaux exclusifs (`data_core.js`, `app_core.js`) :** ajout dans `FORGE_MATERIALS` de `mat_griffon_plume` (*Plume du Griffon*, `prairie`), `mat_sylvestre_bark` (*Écorce Sylvestre*, `foret`), `mat_cinder_core` (*Cœur de Braise*, `volcan`), `mat_glacier_shard` (*Éclat de Givre*, `glacier`), `mat_ruins_sigil` (*Sigille des Ruines*, `ruines`), `mat_astral_halo` (*Halo Astral*, `sanctuaire`) et `mat_abyss_fang` (*Croc de l'Abîme*, `abime`), avec tables `REGION_FORGE_MATERIAL`, `EQUIPMENT_FORGE_MATERIAL` et helpers `getRegionalMaterialForRegion()` / `getRegionalMaterialForEquipment()`. Initialisation dans `defaultState().relics` et `migrateState()` (compatibilité totale sauvegardes existantes et affichage automatique dans l'Inventaire via `FORGE_MATERIALS`).
  - **Drops strictement régionaux (`world_engine.js`, `combat_engine.js`) :** chaque matériau régional tombe uniquement dans sa région respective en Aventure : coffres standards (`60 %`, `1–2`), coffres de Gardien (`100 %`, `2–3`, sécurisés au camp), patrouilles (`40 %`, `1–2`), Miniboss (`100 %`, `2`) et Boss de région (`100 %`, `3`). Aucun drop hors région, ni au Dojo, ni dans la Tour d'Éveil.
  - **Courbe d'amélioration Forge exigeante (`data_core.js`, `app_hq.js`) :** ajout de `FORGE_UPGRADE_CURVE` (`+1` à `+10` : `260`→`4 800` Or avant remise Forge, `1`→`10` matériaux régionaux pour un total de `48`, plus `1`→`4` Éclats de Forge de `+1` à `+6` puis `1`→`3` Noyaux de Forge de `+7` à `+10`). Suppression du contournement 100 % Or dans `canAffordForgeUpgrade()` et `upgradeEquipmentForge()`, et affichage en temps réel du stock des 7 matériaux régionaux + prérequis colorés dans la Forge.
  - **Démantèlement d'équipements (`data_core.js`, `app_hq.js`) :** ajout de `getEquipmentDismantleYield()`, `promptDismantleEquipment()` et `confirmDismantleEquipment()` avec bouton **🔨 Démanteler** sur chaque exemplaire non équipé en inventaire (`state.inventory[eqId] > 0`), restituant **~35 %** du matériau régional investi (base `3` + cumul des rangs `+1..+N`) ainsi qu'un appoint d'Éclats de Forge, avec modale de confirmation, préservation des pièces équipées et du rang `+N`, et sauvegarde immédiate.
- **Validation :** contrôle lexical & équilibrage syntaxique JS Python = `0` erreur sur les 5 fichiers JS modifiés, vérification mathématique courbe `+1`→`+10` & ratios démantèlement (`33 %–38 %`) OK, SHA-256 **19/19** fichiers non touchés identiques ; archive complète **25 fichiers** à la racine.

---

### Journal de livraison — Lot `1D-4` (Rééquilibrage des PM — `maxMp` & coûts `SKILL_TREES`)
- **Fichiers modifiés :** `app_core.js` (90533 o), `data_core.js` (64497 o), `combat_engine.js` (82325 o) + `SUIVI.md`.
- **Fichiers non touchés (21/25) :** empreintes SHA-256 vérifiées à 100 % identiques (`data_monsters.js`, `data_world.js`, `combat_ui.js`, `arena_canvas.js`, `world_engine.js`, `index.html`, `HISTORIQUE.md`, etc.).
- **Modifications clés :**
  - **Aplatissement de `maxMp` (`app_core.js`) :** dans `computeStats()`, conservation intégrale du confort début de partie (`N.1` à `N.13` inchangés) puis amortissement progressif au-delà de `N.13` (`mpLvMult = 12 + (lvMult - 12) * 0.58`), réduction de l'inflation liée au `+N` (`mpPlusMult` `+0,9 %`/niv. jusqu'à `+40` puis `+0,4 %`, plafond `1,44×` au lieu de `2,80×`), aux Sceaux (`+5 %` Argent / `+10 %` Or au lieu de `+10 % / +20 %`) et aux Évolutions I/II (`mpEvoMult = 1 + (evoMult - 1) * 0.45`, bonus `mainPoolBonus` `"mp"` à `×0,55`). Clamp strict `m.mp <= maxMp` ajouté dans `normalizeMon()` pour la compatibilité des sauvegardes existantes.
  - **Recalibrage des 13 arbres (`data_core.js`) :** ajustement ciblé des coûts `mp` des compétences de paliers moyens (`8–16 PM`) et hauts (`14–36 PM`) dans `SKILL_TREES` (*Lame Sacrée* `18`, *Brasier* `24`, *Foudre Divine* `25`, *Soin de Groupe* `16`, *Rayon Pur* `22`, *Cri de Tension* `14`, *Coup du Bourreau* `16`, *Souffle Astral* `26`, *Jugement Noir* `25`, *Cataclysme* `34`, *Bénédiction Divine* `22`, *Fureur Souveraine* `26`, *Supernova* `28`, *Singularité* `36`), créant un arbitrage tactique net face aux attaques économes (`4–6 PM`) et valorisant les passifs `PM +15/+40`, l'Éther et le *Halo Astral*.
  - **Cohérence combat & IA (`combat_engine.js`) :** réservation de PM sur les colosses `SS` multi-actions (`performEnemyAI(e, actionIdx, actionCount)` préservant assez de PM pour les sous-actions suivantes), clamp strict `0 <= mp <= maxMp` et `0 <= hp <= maxHp` dans `syncAlliesToState()` pour la conservation inter-combats, et plancher `Math.max(1, ...)` sur l'Éther inter-manches.
  - **Invariants 100 % préservés :** formules linéaires Magie/Souffle (`mpPower = maxMp * 0.75`), 13 arbres (`50 / 100 / 150 PC`), Tension, plafonds Esquive `35 %` / Critique `45 %` et `metal_body` intacts.
- **Validation :** contrôle syntaxique JS (`node --check` + parseur lexical Python) = `0` erreur, simulation chiffrée `N.1 / N.30 / N.60+` validée, SHA-256 **21/21** fichiers non touchés identiques ; archive complète **25 fichiers** à la racine.

---

### Journal de livraison — Lot `1D-5` (Gluants de Métal façon Dragon Quest)
- **Fichiers modifiés :** `combat_engine.js` (84360 o), `data_world.js` (45233 o), `world_gen.js` (53230 o), `world_engine.js` (114717 o) + `SUIVI.md`.
- **Fichiers non touchés (20/25) :** empreintes SHA-256 vérifiées à 100 % identiques (`data_core.js`, `data_monsters.js`, `app_core.js`, `app_hq.js`, `app_synthesis.js`, `index.html`, `HISTORIQUE.md`, etc.).
- **Modifications clés :**
  - **Taux de fuite façon Dragon Quest (`combat_engine.js`) :** passage de `METAL_FLEE_CHANCE` de `24 %` à **`48 %` par tour** (`48,0 %` au tour 1, `73,0 %` cumulé sur 2 tours, `85,9 %` sur 3 tours) pour tout monstre `metal_body` hors Dojo, Boss de région et Gardien de la Tour. Aucun XP, aucun Or, aucun bonus Métal `×6`, aucun don de Cabane à Gluants ni drop de matériau régional lorsqu'un Gluant de Métal fuit (`e.fled`) ou en cas de fuite totale (`allEnemiesFled`).
  - **Rareté d'apparition sur carte (`data_world.js`, `world_gen.js`) :** réduction de `rareChance` dans `ADVENTURE_ZONES` à **`7 %`** (`volcan`, `glacier`, `sanctuaire`) et **`8 %`** (`ruines`, `abime`), avec alignement du plafond `effectiveRareChance` (`6–8 %`) sur les patrouilles et les Miniboss de secteur dans `world_gen.js`.
  - **Disparition définitive de la carte après fuite (`combat_engine.js`, `world_engine.js`) :** ajout de `WorldExplore.onEntityEscaped(entityId)` et `markEntityPermanentlyRemoved(entityId)` : dès qu'un groupe de Gluants de Métal fuit en Exploration (région ou patrouille de Tour), l'entité/patrouille est immédiatement marquée `defeated = true` et `alive = false` (retirée définitivement de la carte, sans réengagement ni loot). Si un Gluant de Métal fuit dans un groupe mixte puis que le joueur fuit à son tour, `onBattleFled()` purge définitivement le Gluant de Métal de la patrouille (et supprime la patrouille si elle devient vide).
  - **Invariants 100 % préservés :** règles de dégâts `metal_body` (`1` dégât normal, critiques physiques perce-armure, *Tueur de Métal*), multiplicateur `METAL_XP_MULT = 6` uniquement si vaincu, coffres solides, Miniboss, Stèles, extraction et contrat `window._WE` / `WorldExplore`.
- **Validation :** contrôle syntaxique JS (`node --check`) = `0` erreur sur les 4 fichiers JS modifiés, simulation chiffrée (taux de fuite `48 %/tour`, spawn `7–8 %`, disparition carte) validée, SHA-256 **20/20** fichiers non touchés identiques ; archive complète **25 fichiers** à la racine.

---

### Journal de livraison — Lot `1D-6` (Économie globale : Or, Boutique Or + Éclats & Infirmerie)
- **Fichiers modifiés :** `data_core.js` (66298 o), `app_core.js` (96966 o), `combat_engine.js` (84970 o), `app_hq.js` (54703 o) + `SUIVI.md`.
- **Fichiers non touchés (20/25) :** empreintes SHA-256 vérifiées à 100 % identiques (`data_monsters.js`, `data_world.js`, `combat_ui.js`, `arena_canvas.js`, `world_engine.js`, `index.html`, `HISTORIQUE.md`, etc.).
- **Modifications clés :**
  - **Boutique Or + Éclats d'Éveil (`data_core.js`, `app_core.js`, `app_hq.js`) :** rehaussement des prix des 7 Ensembles régionaux dans `SHOP_ITEMS` (`850`→`8 500` Or) avec ajout d'un coût mixte `shardPrice` en Éclats d'Éveil (`5`→`45` Éclats : Prairie `850 Or + 5 💠`, Forêt `1 450 Or + 10 💠`, Volcan `2 300 Or + 15 💠`, Glacier `3 400 Or + 22 💠`, Ruines `4 800 Or + 28 💠`, Sanctuaire `6 500 Or + 36 💠`, Abîme `8 500 Or + 45 💠`) ; helpers `getShopItemCost()` / `canAffordShopItem()`, affichage double coût avec retour visuel par ressource manquante dans `openShopModal()`, contrôle & déduction des deux monnaies + `updateHUD()` dans `buyItem()`, et rappel du coût Boutique dans la Forge (`app_hq.js`).
  - **Calibrage des gains d'Or (`data_core.js`, `combat_engine.js`) :** ajout de `RANK_GOLD_MULT` et `computeEnemyGoldReward(enemy, species)` indexant les gains d'Or en combat sur le niveau (`12 + lv*5.5` + courbe progressive au-delà du N.10), le Rang (`F→SS`, `1.00×`→`1.56×`), l'Évolution (`+12 %`/stade) et le statut Boss/Miniboss (`1.35×`/`1.20×`), complété par l'échelonnement des primes d'Expédition/Boss régional et des patrouilles hauts étages de Tour (~`4,4` à `8` combats par Ensemble régional, sans mur de farm).
  - **Infirmerie indexée sur la puissance réelle + Garde-fou (`app_core.js`, `app_hq.js`) :** ajout de `INFIRMARY_RANK_MULT`, `computeMonsterInfirmaryCare()` et `getInfirmaryCostDetails()` / `getInfirmaryCost()` indexant le soin sur le Rang (`F→SS`), le Niveau, le stade d'Évolution (`0/1/2`), le rang `+N`, le Sceau et la gravité réelle (blessures `injuredBattles` + ratio PV/PM manquants), avec **garde-fou anti-blocage** plafonnant la facture à `0` Or (si bourse vide) ou `80 %` de l'Or disponible lorsque `state.gold < rawCost`, et affichage détaillé par monstre + bandeau garde-fou dans l'Infirmerie (`app_hq.js` & `renderRecoveryCareBanner()`).
- **Validation :** contrôle lexical & équilibrage syntaxique JS = `0` erreur sur les 4 fichiers modifiés, simulation chiffrée (Boutique, gains Or, barème Infirmerie + garde-fou) validée, SHA-256 **20/20** fichiers non touchés identiques ; archive complète **25 fichiers** à la racine.

---

### Journal de livraison — Lot `1D-Audit` (Audit transversal Phase 1D & Compatibilité sauvegardes — Clôture Phase 1D)
- **Fichiers modifiés :** `app_core.js` (96274 o), `combat_engine.js` (84238 o) + `SUIVI.md`.
- **Fichiers non touchés (22/25) :** empreintes SHA-256 vérifiées à 100 % identiques (`app_synthesis.js`, `data_core.js`, `data_world.js`, `data_monsters.js`, `app_adventure_team.js`, `app_hq.js`, `world_engine.js`, `world_gen.js`, `index.html`, `HISTORIQUE.md`, etc.).
- **Anomalies détectées & corrigées :**
  - **Bug critique (`app_core.js` — `openShopModal()`) :** lors du Lot `1D-6`, le bloc d'affichage mixte Or + Éclats avait été collé par erreur dans `consumablesHtml` (en référençant `equippedCount`, `totalOwned`, `inBag` non définis → **`ReferenceError` à l'ouverture de la Boutique**), tandis que `equipmentHtml` était resté sur l'ancien bouton Or seul sans vérification ni affichage de `shardPrice`. **Corrigé :** `consumablesHtml` restauré proprement (Or seul + `it.desc`) et bloc bi-monnaie (`shardCost`, `hasGold && hasShards`, `priceBreakdownHtml`, bouton `🪙 + 💠`) transféré dans `equipmentHtml`.
  - **Code mort (`combat_engine.js` — `getCritChance`, `calcDamage`, `applyLifestealIfAny`) :** suppression des 5 branches résiduelles des anciens équipements supprimés en `1D-2` (`eq_fury`, `eq_swift`, `eq_astral`, `eq_guardian`, `eq_vampire`), garantissant zéro référence fantôme hors table de migration `LEGACY_EQUIPMENT_MIGRATION`.
- **Résultats de la batterie de tests chiffrés & simulations (`1D-1` → `1D-6`) :**
  - **Migration sauvegarde (`v31`/`v32` → `1D`) :** fusion d'inventaire validée (`eq_vampire` + `eq_abyss_fang`), conservation `Math.max` des rangs de Forge (`+6`/`+4`/`+5`), migration complète `party`/`reserve`, clamp `mp <= maxMp` et initialisation des `16` clés `relics`.
  - **Courbe `maxMp` (`1D-4`) :** `20` (N.1) → `56` (N.13) → `104` (N.30 +10 Arg É1) → `220` (N.60 +30 Or É2) → `312` (N.80 +60 Or É2) ; coûts `SKILL_TREES` et réservation PM colosses `SS` validés.
  - **Forge `+1..+10` & Démantèlement (`1D-3`) :** cumul `19 460` Or brut, `48` matériaux régionaux, `13` Éclats de Forge, `7` Noyaux de Forge ; restitution Démantèlement `33,3 %–37,5 %` sur exemplaires non équipés *(point de vigilance noté pour Phase 1F : calibrage du démantèlement d'un exemplaire neuf quand le rang global `+N` est élevé)*.
  - **Gluants de Métal (`1D-5`) :** fuite `48,0 %` T1 / `72,96 %` T2 / `85,94 %` T3, spawn `7–8 %`, disparition carte définitive (`onEntityEscaped` + `markEntityPermanentlyRemoved` + `fledMetalSpecies`) sans XP ni Or.
  - **Économie, Boutique & Infirmerie (`1D-6`) :** 7 Ensembles (`850..8 500` Or + `5..45` Éclats, ~`2,8` à `6,3` combats de vague 3 par Ensemble), Infirmerie puissance réelle (`30` Or début → `556` Or mid → `8 337` Or endgame 3 blessés) et garde-fou anti-blocage vérifié (`0` Or à sec, `40` Or si `50` Or en poche).
- **Validation :** contrôle lexical & équilibrage syntaxique JS Python = `0` erreur sur `app_core.js` et `combat_engine.js`, SHA-256 **22/22** fichiers non touchés identiques ; archive complète **25 fichiers** à la racine. **Phase 1D officiellement clôturée.**

---

### Journal de livraison — Lot `1E-1` (Cartographie intégrale & détection code mort — Ouverture Phase 1E)
- **Date :** 13/12/2026 · **Mode :** Audit statique en lecture seule (aucune ligne de code modifiée).
- **Fichier modifié :** `SUIVI.md` uniquement.
- **Fichiers non touchés (24/25) :** empreintes SHA-256 vérifiées à **100 % identiques** sur les 22 `.js`, `index.html` et `HISTORIQUE.md`.

#### 1. Cartographie intégrale des 23 fichiers de code (`1 604,8 Ko` au total hors docs)
- **Ordre de chargement validé (`index.html`, 22 scripts locaux + Tailwind CDN) :** `audio.js` → `data_core.js` → `data_monsters.js` → `data_world.js` → `arena_canvas.js` → `combat_ui.js` → `combat_engine.js` → `world_biomes.js` → `world_gen.js` → `map_engine.js` → `map_renderer.js` → `world_render.js` → `world_engine.js` → `village_data.js` → `village_interiors.js` → `village.js` → `pause_menu.js` → `app_core.js` → `app_adventure_team.js` → `app_synthesis.js` → `app_hq.js` → `app_dojo_bestiary.js` (`0` script orphelin).
- **Métriques globales :** `888` fonctions déclarées (`822` noms uniques), `11` globals `window.*` tous consommés (`0` orphelin), `26` DOM IDs statiques HTML, `51` DOM IDs dynamiques JS, `53` DOM IDs référencés, `31` clés globales `state.*` (hors variables locales `var state` d'entités dans `map_engine.js`).
- **Fichiers lourds (> 85 Ko) :**
  - **`world_engine.js` (`112,0 Ko`, `2 739 L`, `79` fonctions)** — **seuil 110 Ko dépassé (découpage prioritaire en `1E-2`)**.
  - **`data_monsters.js` (`110,5 Ko`, `1 454 L`, `MONSTER_DB` 200 espèces + `RANK_ORDER`)** — **seuil 110 Ko dépassé (découpage prioritaire en `1E-2`)**.
  - *Sous surveillance (85–95 Ko, découpage non urgent) :* `app_core.js` (`94,0 Ko`, `2 257 L`), `village.js` (`89,4 Ko`, `2 047 L`), `village_interiors.js` (`88,2 Ko`, `2 014 L`), `world_render.js` (`86,9 Ko`, `1 975 L`).
- **Ponts inter-fichiers critiques :** `window.MapEngine` (utilisé par les 4 moteurs 2D), `window._WE` (pont interne `world_biomes.js` ↔ `world_gen.js` ↔ `world_render.js` ↔ `world_engine.js` ↔ `pause_menu.js`), `window.PauseMenu`, `window.VillageData`, `window.VillageInteriors`, `window.returnToVillageSpawn` / `window.ensureEmergencyWakeupState`, `window.setMusicState` / `window.setMusicDucked` / `window.stopMusic`.

#### 2. Contrôle des invariants jeu (100 % conformes)
- **Bestiaire & Synthèse :** `MONSTER_DB` = **`200` espèces** (`data_monsters.js`), `EVO_NAMES` = **`600` noms (`600` uniques, `0` doublon)** (`data_core.js`), `SYNTHESIS_RECIPES` = **`171` recettes** (`data_world.js`).
- **Compétences, Combat & Monde :** `SKILL_TREES` = **`13` arbres** (`data_core.js`), `EQUIPMENT` = **`7` ensembles régionaux** (`data_core.js`), `ADVENTURE_ZONES` = **`7` régions** (`data_world.js`), `DOJO_TOURNAMENTS` = **`9` tournois** (`data_world.js`), **Tension** intacte (`28` références `combat_engine.js`), **Audio** intact (`window.setMusicState`, `window.stopMusic`, `window.setMusicDucked`).

#### 3. Détection code mort, anomalies DOM, CSS & doublons (Classés pour `1E-2`)
- **À CORRIGER (Anomalie fonctionnelle détectée) :**
  - **`pause_menu.js:L496` — Mismatch DOM ID `#village2d-dialogue` :** `isDialogueOrTransitionActive()` cherche `document.getElementById("village2d-dialogue")` + `.classList.contains("hidden")`, alors que `village_data.js:L656` crée `#village2d-dialogue-box` masqué par `style.display = "none"`. Résultat : la touche `Échap` peut ouvrir le menu Pause par-dessus un dialogue PNJ actif. **Correctif `1E-2` :** cibler `#village2d-dialogue-box` et tester `dlg.style.display !== "none"`.
- **SÛR À PURGER (`1E-2`) :**
  - **Fonctions mortes (`0` appel JS/HTML) :**
    1. `hasReadyVillageQuest()` (`village.js:L298–L301`) — jamais appelée (seul `getNpcReadyQuest()` est utilisé).
    2. `setHqViewMode()` (`app_hq.js:L77–L80`) — vestige de l'ancien basculeur Camp/Village 2D.
  - **Référence DOM morte :** `village.js:L1754–L1755` (`document.getElementById("village2d-launch")`) — nettoyage résiduel d'un ancien bouton flottant supprimé.
  - **Classes CSS obsolètes (`index.html`, `7` sélecteurs custom non référencés dans HTML ni JS) :** `.active-turn-card` (`L778`), `.stat-num` (`L385`, garder `.font-stat`), `.monster-sprite` (`L1255–L1258`), `.hp-bar` (`L1267`), `.mp-bar` (`L1268`), `.xp-bar` (`L1269`), `.mastery-bar` (`L1270`).
- **À VÉRIFIER EN `1E-2` :**
  - `canAffordShopItem()` (`data_core.js:L1085–L1090`) — `0` appel actuellement ; soit la brancher dans `app_core.js` (`openShopModal` / achat) pour mutualiser le contrôle bi-monnaie Or + Éclats, soit la supprimer si jugée redondante.
  - `window.exitCombatToVillageSpawn` (`combat_engine.js:L1271`) — exposée sur `window` mais appelée uniquement dans `combat_engine.js` (garder l'export par sécurité pour compatibilité future ou documenter).
- **À CONSERVER (Faux positifs écartés) :**
  - Les `6` IDs `nav-adventure`..`nav-bestiary` (`index.html`) sont résolus dynamiquement par `"nav-" + t` (`app_core.js:L1840`).
  - Les `33` classes CSS dynamiques (`arena-bg-*`, `eq-rank-*`, `family-bg-*`, `rank-*`, `bg-purple-900`) et les `9` utilitaires Tailwind fallback hors-ligne (`.m-0`, `.mr-2`, `.w-32`, `.h-32`, `.max-h-64`, `.right-36`, `.z-30`, `.opacity-95`, `.brightness-125`).
  - Les `var` locaux dans `map_engine.js` (scopes de fonctions internes à l'IIFE, aucun doublon global réel).

#### 4. Plan de découpage propre des fichiers lourds (pour `1E-2`)
1. **`data_monsters.js` (`110,5 Ko` → 2 fichiers ~`55 Ko` chacun, 0 impact consommateur) :**
   - `data_monsters.js` : conserve `const MONSTER_DB = Ellipsis;` pour les Rangs `F`, `E`, `D`, `C` (`L1–L133`, ~`55 Ko`).
   - `data_monsters_high.js` *(nouveau, chargé juste après `data_monsters.js` dans `index.html`)* : injecte les Rangs `B`, `A`, `S`, `SS` via `Object.assign(MONSTER_DB, Ellipsis);` + `const RANK_ORDER = [...]` (~`55 Ko`).
2. **`world_engine.js` (`112,0 Ko` → 2 fichiers ~`56 Ko` chacun via le pont existant `window._WE`) :**
   - `world_interactions.js` *(nouveau, chargé juste avant `world_engine.js` dans `index.html`)* : regroupe coffres & loots (`openChest`, `showChestLootOverlay`, `secureLootToState`), POIs & extraction (`checkTileInteractions`, `triggerPoiInteraction`, `promptExtractToCamp`, `cashOutTowerFromExplore`, `extractSuccessfully`, `mergeFloorGainIntoTowerChest`), issues de combat & IA patrouilles (`onBattleWon`, `onBattleFled`, `onEntityEscaped`, `markEntityPermanentlyRemoved`, `updatePatrols`, `findMobChaseStep`).
   - `world_engine.js` : conserve le cycle de vie (`start`, `startTower`, `stopLoop`), la physique/mouvement (`ensureMotionControllers`, `updateMovement`, `stepMove`, `syncUnifiedInput`, `handleTapTile`), les transitions/téléportation (`transitionToSector`, `teleportToSectorDirect`, `openTeleportModal`) et `renderView`.

---

### Journal de livraison — Lot `1E-2` (Grand nettoyage, cohérence inter-fichiers & découpage propre — Clôture Phase 1E)
- **Date :** 13/12/2026 · **Statut :** **Phase 1E CLÔTURÉE (`2 / 2` lots validés)** · **Architecture résultante :** `27` fichiers à la racine (`25` fichiers de code + `SUIVI.md` + `HISTORIQUE.md`), **aucun fichier > 95 Ko** (maximum : `app_core.js` à `94,0 Ko`).
- **Fichiers modifiés (8) :** `pause_menu.js`, `village.js`, `app_hq.js`, `data_core.js`, `index.html`, `data_monsters.js`, `world_engine.js`, `SUIVI.md`.
- **Fichiers créés (2) :** `data_monsters_high.js` (`49,0 Ko`), `world_interactions.js` (`58,9 Ko`).
- **Fichiers non touchés (17/17) :** empreintes SHA-256 vérifiées à **100 % identiques** (`HISTORIQUE.md`, `app_core.js`, `app_adventure_team.js`, `app_synthesis.js`, `app_dojo_bestiary.js`, `arena_canvas.js`, `audio.js`, `combat_engine.js`, `combat_ui.js`, `data_world.js`, `map_engine.js`, `map_renderer.js`, `village_data.js`, `village_interiors.js`, `world_biomes.js`, `world_gen.js`, `world_render.js`).

#### 1. Correctif DOM & Purge du code mort
- **Correctif DOM (`pause_menu.js`) :** `isDialogueOrTransitionActive()` cible désormais `document.getElementById("village2d-dialogue-box")` avec test `dlg.style.display !== "none"` (au lieu de `#village2d-dialogue` + `.classList.contains("hidden")`), empêchant `Échap` d'ouvrir le menu Pause par-dessus un dialogue PNJ actif.
- **Code mort purgé :**
  - `village.js` : suppression de `hasReadyVillageQuest()` (`0` appel) et du vestige `#village2d-launch`.
  - `app_hq.js` : suppression de `setHqViewMode()` (`0` appel ; `hqViewMode` conservé pour `isVillage2DActiveView()`).
  - `data_core.js` : suppression de `canAffordShopItem()` (`0` appel ; tranché en faveur de la purge car `app_core.js` contrôle déjà `state.gold` et `state.awakeningShards` séparément dans `openShopModal()` et `buyItem()` pour des badges et toasts distincts par monnaie, ce qui laisse `app_core.js` 100 % intact).
  - `index.html` : suppression des `7` classes CSS obsolètes (`.active-turn-card` + son `@keyframes pulseGold` orphelin, `.stat-num` en gardant `.font-stat`, `.monster-sprite` + descendants, `.hp-bar`, `.mp-bar`, `.xp-bar`, `.mastery-bar`). Les `33` classes dynamiques et les `9` fallbacks Tailwind hors-ligne sont 100 % conservés.

#### 2. Découpage propre des 2 fichiers > 110 Ko
1. **`data_monsters.js` (`110,5 Ko`) → `data_monsters.js` (`61,8 Ko`) + `data_monsters_high.js` (`49,0 Ko`) :**
   - `data_monsters.js` regroupe `const MONSTER_DB = { ... };` pour **toutes les `117` espèces Rangs F (`29`), E (`30`), D (`29`) et C (`29`)** (historiques + extension).
   - `data_monsters_high.js` (chargé juste après `data_monsters.js` dans `index.html`) injecte **toutes les `83` espèces Rangs B (`28`), A (`27`), S (`20`) et SS (`8`)** via `Object.assign(MONSTER_DB, { ... });` puis déclare `const RANK_ORDER = ["F", "E", "D", "C", "B", "A", "S", "SS"];`.
   - Total vérifié : `117 + 83 = 200` espèces strictement identiques à l'original (`0` impact consommateur).
2. **`world_engine.js` (`112,0 Ko`) → `world_interactions.js` (`58,9 Ko`) + `world_engine.js` (`58,5 Ko`) :**
   - `world_interactions.js` (chargé juste avant `world_engine.js` dans `index.html`) expose `window._WE.createInteractions(WE_CORE)` avec les **`40` fonctions** coffres & overlay, POIs/Stèles, extraction & `towerChest`, issues de combat (`onBattleWon`, `onBattleFled`, `onEntityEscaped`, `markEntityPermanentlyRemoved`, `discardLootOnDefeat`, `closeOnTowerDefeat`) et IA patrouilles (`updatePatrols`, `findMobChaseStep`, `canMobStepTo`, `startMobStep`) + `chestOverlayKeyHandler`.
   - `world_engine.js` conserve les **`35` fonctions cœur** (boucle, physique/mouvement, transitions/téléportation, `renderView`) et câble `window._WE.createInteractions` via des accesseurs live (`get/set session`, `get mover`, `get/set lastTime`) et les `10` fonctions cœur requises, sans aucune altération de la façade `WorldExplore` (`22` méthodes).

#### 3. Validation automatisée (Python)
- **Syntaxe JS :** `0` erreur sur les `24` fichiers `.js` + contrôle exhaustif des symboles du pont `world_interactions.js` ↔ `world_engine.js` (`0` symbole manquant).
- **Invariants 100 % conformes :** `MONSTER_DB` = `200` espèces (`117` F–C + `83` B–SS) + `RANK_ORDER`, `EVO_NAMES` = `600` uniques (`0` doublon), `SYNTHESIS_RECIPES` = `171`, `SKILL_TREES` = `13`, `REGION_ICONIC_EQUIPMENT` = `7` Ensembles régionaux, `ADVENTURE_ZONES` = `7` régions, `DOJO_TOURNAMENTS` = `9` tournois, Tension (`28` refs) & Audio intacts.
- **Intégrité :** `17 / 17` fichiers non touchés à SHA-256 100 % identiques ; `index.html` charge les `24` scripts locaux dans l'ordre exact.

---

### Journal de livraison — Lot `1F-1` (Audit & Simulation Python complète de l'équilibrage — Ouverture Phase 1F)
- **Date :** 13/12/2026 · **Mode :** Audit & Simulation mathématique en **lecture seule sur le code** (aucune ligne `.js` ni `.html` modifiée).
- **Fichier modifié :** `SUIVI.md` uniquement.
- **Fichiers non touchés (26/26) :** empreintes SHA-256 vérifiées à **100 % identiques** sur les `24` `.js`, `index.html` et `HISTORIQUE.md`.
- **Périmètre analysé (formules exactes extraites) :** `data_core.js`, `data_monsters.js`, `data_monsters_high.js`, `data_world.js`, `combat_engine.js`, `combat_ui.js`, `world_gen.js`, `world_interactions.js`, `app_core.js`, `app_hq.js`.

#### 1. Résultats chiffrés — Courbe XP, Régions & Gluants de Métal
- **Rythme XP en exploration (`xpForNextLevel(lv) = floor(20 * lv^1.56)`, `progressionXpMult = 0.85` niv ≤ 4 puis `0.65`) :** progression fluide et bien étagée sur les 7 Régions (patrouille moyenne de `2,55` monstres) :
  - **Prairie (N3–5) :** `76 XP/mob` → **`2,3` combats/niv** · `59 Or/mob` · ~`1 215 Or` & `26,4` mat. rég./run standard.
  - **Forêt (N7–11) :** `146 XP/mob` → **`4,2` combats/niv** · `158 Or/mob` · ~`2 794 Or`/run.
  - **Volcan (N12–17) :** `236 XP/mob` → **`5,2` combats/niv** · `270 Or/mob` · ~`4 672 Or`/run.
  - **Glacier (N18–24) :** `360 XP/mob` → **`6,4` combats/niv** · `513 Or/mob` · ~`10 216 Or`/run.
  - **Ruines (N25–31) :** `459 XP/mob` → **`7,9` combats/niv** · `732 Or/mob` · ~`14 521 Or`/run.
  - **Sanctuaire (N32–44) :** `614 XP/mob` → **`9,5` combats/niv** · `1 140 Or/mob` · ~`23 043 Or`/run.
  - **Abîme (N46–60) :** `836 XP/mob` → **`11,7` combats/niv** · `1 826 Or/mob` · ~`43 466 Or`/run.
- **Anomalie Gluants de Métal (`METAL_XP_MULT = 6`, `METAL_FLEE_CHANCE = 0.48`, spawn `7–8 %`) :**
  - `Gluant de Métal` (`xpBonus = 200`) ne rapporte que **`780 XP`** après `×0,65` → `0,57` niveau au Niv. 15 (`req = 1 366`) et `0,21` niveau au Niv. 28 (`req = 3 619`).
  - `Roi Gluant Métal` (`xpBonus = 700`) ne rapporte que **`2 730 XP`** → `0,47` niveau au Niv. 38 (`req = 5 827`) et `0,26` niveau au Niv. 55 (`req = 10 375`). Trop faible pour un ennemi ultra-rare qui fuit à `48 %`/tour.

#### 2. Résultats chiffrés — Combats, Létalité, Endurance PM & Tour d'Éveil (`1 → 50`)
- **Anomalie CRITIQUE #1 — Tour d'Éveil (`1 → 50`) : mur mathématique infranchissable dès F25–F35 :**
  - Triple empilement non borné : `lv = 12 + (f-1)*3` (dépasse le plafond joueur `99` dès **F30 = Niv. 101**, atteint **Niv. 161 en F50**), `plus = floor((f-1)/2)` (`+26` en F50) **ET** `floorScale = 1 + (f-1)*0.045` (`×3,21` dans `combat_ui.js:L16`).
  - Face à une **équipe Endgame MAX (3× Rang S Niv. 99 `+15` Sceau Or Évo II, `~5 387 PV / 2 904 ATK`)**, les simulations Monte Carlo (`80–120` essais) donnent :
    - **F15 :** `100 %` win (`1,0` tour) · **F20 :** `98,8 %` win (`1,1` tour)
    - **F25 (1er palier Joyaux Prisme-Arc) :** **`35,0 %` win** (Boss Rang S à `8 742 PV / 4 723 ATK`)
    - **F30 :** **`3,8 %` win** (`11 720 PV / 6 336 ATK`)
    - **F35 :** **`0,0 %` win** (Colosse SS à **`53 689 PV / 16 073 ATK`**, soit `×10 PV` / `×5,5 ATK` du joueur maxé !)
    - **F50 (projection) :** Colosse SS à **`105 454 PV / 31 652 ATK`** (`×19,6 PV` / `×10,9 ATK`).
- **Anomalie CRITIQUE #2 — Effet « Rocket Tag » (combats de `1,0–1,8` tour) du mid au late-game :**
  - Alors que la **Prairie** offre des combats tactiques (`3,6–5,1` tours), la durée s'effondre dès la **Forêt** (`1,9` tour), **Volcan** (`1,8` tour), **Glacier** (`1,1` tour), **Sanctuaire** (`1,1` tour), **Abîme** (`1,0` tour) et **Dojos 4 → 8** (`1,0–1,1` tour).
  - **Cause racine (`combat_engine.js:L349–353`) :** `spellBase = atk*0.55 + maxMp*0.75 + lv*1.5` multiplié par `skillCoeff = 0.85 + power/75` (jusqu'à **`×2,78`** sur `Singularité` en **AoE** `all_enemies`) face à seulement `0.35 * def` → one-shot quasi systématique Tour 1 selon l'AGI, neutralisant soins et gestion PM.
- **Anomalie MAJEURE #3 — Pic de difficulté précoce & contraste PM :**
  - **Miniboss Prairie (Niv. 6) :** `computeMinibossEvoStage` (`world_gen.js:L558`) force **Évo I (`+18 %` stats)** dès le Niv. 6 → taux de victoire de **`59,2 %`** seulement contre une équipe Niv. 5, et **`70–85 %` de OOM** en Prairie (monstres F/E trop courts en PM de base).
  - **Dojo 2 (Épreuve des Gluants, Niv. 25) :** `66,7 %` win (pic modéré lié aux restrictions de famille).
  - **Endurance PM mid/late-game :** une fois passé Niv. 35, `maxMp` grimpe de `231` (N35) à `659` (N65 S) et `1 431–1 654` (N80 Colosses SS 3 actions/tour = `13–15` tours de spam ultime), ne devenant jamais limitant à cause des combats de `1` tour.

#### 3. Résultats chiffrés — Économie globale, Boutique, Forge, QG, Infirmerie & Tour
- **Infirmerie (saine et bien équilibrée) :** `0,36–1,10` combat pour un soin 50 % PV/PM (`30 Or` en Prairie → `1 470 Or` en Abîme), `0,86–2,64` combats après un wipe complet (`72 Or` → `3 529 Or`), protégée par le garde-fou anti-blocage `80 %` max.
- **Anomalie ÉCONOMIQUE #4 — Drop coffre des 7 Ensembles trop rapide & Forge +10 trop courte en matériaux régionaux :**
  - `world_gen.js:L781` tire `rng() < 0.30` sur chacun des `4` coffres d'un secteur → **`76 %`/secteur**, soit **`99,7 %` de drop gratuit dès le 1er run** (4 secteurs), rendant l'achat Boutique (`27 800 Or + 161 Éclats` pour les 7 Ensembles) presque inutile (d'autant que Dojos 2/4/5 offrent déjà Braise, Astral et Abîme).
  - Forge `+1 → +10` d'un Ensemble coûte `19 460 Or` (Forge N1) / `14 594 Or` (Forge N10 `-25 %`), **`48` matériaux régionaux**, **`13` Éclats de Forge** et **`7` Noyaux de Forge**. Or un run complet rapporte **`40,2` à `58,7` matériaux régionaux** (`0,82` à `1,20` run seulement pour maxer `+10` !), contre `1,52` à `2,11` runs pour les `7` Noyaux de Forge.
- **QG (4 bâtiments Niv. 1 → 10) :** coût total **`518 580 Or`** (`training` `128 610`, `forge` `139 260`, `slimeHut` `116 760`, `vault` `133 950`) — cohérent en très long terme mais légèrement raide sur les paliers `7 → 10`.
- **Tour d'Éveil (récompenses cumulées 1 → palier STOP) :**
  - `1 → F05` : `1 512 Or`, `30 Éclats`, `24 B`
  - `1 → F10` : `6 419 Or`, `88 Éclats`, `63 B / 3 R`
  - `1 → F15` : `16 719 Or`, `174 Éclats`, `119 B / 20 R`
  - `1 → F20` : `34 442 Or`, `290 Éclats`, `188 B / 50 R / 2 D`
  - `1 → F25` : `62 207 Or`, `438 Éclats`, `261 B / 91 R / 10 D / 2 P` (très généreux en Éclats vs Reliques à `15–30 Éclats` une fois la Tour rééquilibrée jusqu'à F50).

#### 4. Plan de réglages chiffrés prêt à implémenter (`1F-2` & `1F-3`)
- **Pour `1F-2` (Difficulté, XP & Ennemis — sans toucher à la Tension ni aux invariants) :**
  1. **Tour d'Éveil (`data_world.js` + `combat_ui.js`) :** plafonner et lisser `lv = Math.min(99, Math.round(10 + (f - 1) * 1.8))` (F1=10, F15=35, F25=53, F40=80, F50=98), `plus = Math.floor((f - 1) / 3)` (`+0 → +16`), et réduire `floorScale` (`combat_ui.js:L16`) de `0.045`/étage à **`+0.025` PV / `+0.014` ATK-DEF / `+0.012` AGI** par étage (soit F50 ≈ `×2,22 PV` / `×1,69 ATK-DEF`, franchissable et tactique pour une équipe Endgame optimisée).
  2. **Éliminer le *Rocket Tag* (`combat_engine.js` + `combat_ui.js`) :** adoucir le multiplicateur magique/souffle (`skillCoeff = 0.72 + mult / 110` au lieu de `0.85 + mult / 75`, + facteur `0.82` sur les sorts `all_enemies` pour valoriser les frappes monocibles sur boss), et appliquer un bonus PV dédié aux **Boss de région (`×1.65`)**, **Miniboss (`×1.35`)** et **chefs de manche Dojo (`×1.25` manche 2, `×1.45` manche 3)** afin de cibler **4 à 7 tours** sur les affrontements majeurs.
  3. **Lisser l'early-game (`world_gen.js` + `combat_ui.js` + `data_monsters.js`) :** ne passer les Miniboss/Boss en **Évo I** qu'à partir du **Niv. 15** (et Évo II dès Niv. 32), évitant le mur Niv. 6 en Prairie (`59 %` → `>85 %`), et ajouter `+5 PM` de base aux espèces Rang F de départ (`gluant_bleu`, `louveteau`, `bebe_drake`, `diablotin`) pour réduire le OOM en Prairie sans gonfler le late-game.
  4. **Revaloriser les Gluants de Métal (`combat_engine.js`) :** exempter les ennemis `metal_body` du multiplicateur `progressionXpMult = 0.65` et ajuster `METAL_XP_MULT` de `6` à **`9`** (soit `Gluant de Métal = 1 800 XP` ≈ `1,3` niv. au N15 ; `Roi Gluant Métal = 6 300 XP` ≈ `1,1` niv. au N38, tout en gardant `METAL_FLEE_CHANCE = 0.48`).
- **Pour `1F-3` (Loots, Ressources & Rythme) :**
  1. **Drop des 7 Ensembles (`world_gen.js`) :** abaisser la proba d'Ensemble dans les coffres ordinaires de `0.30` à **`0.08`** par coffre (max 1/secteur, ~`28 %`/secteur) ou transférer un taux de `0.35` sur le Coffre du Gardien, rendant l'achat Boutique (Or + Éclats) pertinent comme voie déterministe.
  2. **Rythme Forge `+1 → +10` (`world_interactions.js` + `combat_engine.js`) :** viser **`2,5` à `3,5` runs complets** par Ensemble en abaissant le drop de matériaux régionaux sur coffres normaux (`60 % → 35 %`, `1` unité) et patrouilles (`40 % → 25 %`), tout en maintenant les gains forts sur Miniboss (`2`), coffres Gardiens (`2`) et Boss (`3`).
  3. **Lissage QG & Éclats Tour (`data_core.js` + `data_world.js`) :** réduire de `15–20 %` les coûts QG paliers `7 → 10` (`~425 000 Or` au total), et calibrer les Éclats Tour (`baseShards` `-20 %` sur F10+) pour accompagner la nouvelle accessibilité des étages `25 → 50`.

---

### Journal de livraison — Lot `1F-2` (Réglage Difficulté, XP & Ennemis — Phase 1F)
- **Date :** 14/12/2026 · **Fichiers modifiés (6 code + `SUIVI.md`) :** `data_world.js`, `combat_ui.js`, `app_core.js`, `combat_engine.js`, `world_gen.js`, `data_monsters.js`.
- **Fichiers non touchés (20/27) :** empreintes SHA-256 vérifiées à **100 % identiques** sur les `19` autres fichiers `.js`/`.html` et `HISTORIQUE.md`.
- **Modifications clés :**
  - **Tour d'Éveil (`data_world.js`, `combat_ui.js`, `app_core.js`, `combat_engine.js`) :** `lv = Math.min(99, Math.round(10 + (f - 1) * 1.8))`, `plus = Math.floor((f - 1) / 3)`, scaling dissocié dans `buildCombatUnit()` (`hpScale = 1 + (f-1)*0.025`, `statScale = 1 + (f-1)*0.014`, `agiScale = 1 + (f-1)*0.012`), alignement de `getCalibratedTowerFloor()` et du log `continueTowerNextFloor()`.
  - **Fin du *Rocket Tag* (`combat_engine.js`, `combat_ui.js`) :** `skillCoeff = 0.72 + (mult / 110)` (au lieu de `0.85 + mult / 75`), facteur `0.82` sur les attaques `all_enemies` (`isAoe`), et multiplicateurs PV dédiés (`hpMult` dans `buildCombatUnit`) : Boss de région `×1.65`, Miniboss `×1.35` (exploration & vague 3 expédition), chefs de manche Dojo `×1.25` (manche 2) et `×1.45` (manche 3).
  - **Lissage début de partie (`world_gen.js`, `combat_ui.js`, `data_monsters.js`) :** seuils d'évolution Boss/Miniboss relevés à `lv >= 15` (Évo I) et `lv >= 32` (Évo II), garde `Number.isFinite(mbSpec.leadEvoStage)` sur `leadEvoStage`, et `+5` PM de base sur les 4 starters Rang F (`gluant_bleu` 16, `louveteau` 13, `bebe_drake` 14, `diablotin` 19).
  - **Gluants de Métal (`combat_engine.js`) :** `METAL_XP_MULT = 9` (au lieu de `6`) et exemption de `rawMetalXp` du facteur `progressionXpMult = 0.65` (`1 800 XP` / `6 300 XP`), en conservant intactes toutes les règles `metal_body`, `METAL_FLEE_CHANCE = 0.48` et la Tension.
- **Validation Python :** syntaxe JS `0` erreur (6/6 fichiers), 100 % invariants validés, mini-simulation Monte Carlo avant/après validée (Prairie Miniboss win rate relevé & OOM réduit, Boss/Dojos `4–7` tours, Tour `F25–F50` franchissable en Endgame), SHA-256 `20/20` non touchés identiques.

- **`1F-3` (14/12/2026) — Réglage Loots, Ressources & Rythme :**
  - **Fichiers modifiés :** `world_gen.js` (53,2 Ko), `world_interactions.js` (60,3 Ko), `combat_engine.js` (84,7 Ko), `data_core.js` (65,9 Ko), `data_world.js` (45,3 Ko).
  - **Ajouts / Modifs :** `world_gen.js` : taux de drop des 7 Ensembles régionaux dans `generateMap()` abaissé de `0.30 → 0.08` par coffre ordinaire (max 1/secteur) et taux dédié `0.35` (`0.45 → 0.35`) sur `guardianChest` si non encore placé dans le secteur. `world_interactions.js` & `combat_engine.js` : matériaux régionaux sur coffres ordinaires (`60 % → 35 %`, `1` unité fixe) et patrouilles (`40 % → 25 %`), en préservant Miniboss (`2`), coffres Gardiens (`2`) et Boss (`3`) → `~2,9` runs complets par Ensemble `+1 → +10` (`48` matériaux). `data_core.js` : coûts Or paliers `7 → 10` des 4 bâtiments `HQ_BUILDINGS` réduits de `-20 %` (`518 580 Or → 433 530 Or`, paliers `1 → 6` inchangés). `data_world.js` : `shardFloorScale = f >= 10 ? 0.80 : 1.0` sur `baseShards` dans `getTowerFloorReward(floor)` (`-20 %` dès `F10+`, Joyaux et Prisme-Arc `F25+` inchangés).
  - **Contrôles :** Syntaxe JS `0` erreur, invariants `100 %` validés (`200` espèces, `600` `EVO_NAMES`, `171` recettes, `13` arbres, `7` Ensembles, `7` zones, `9` Dojos = `102 PMa`, Tension & Audio intacts), SHA-256 `21/21` non touchés identiques.

### Journal de livraison — Lot `1F-Audit` (Stress-test final d'équilibrage & clôture Phase 1F)
- **Date :** 14/12/2026 · **Fichiers modifiés (`0` code + `SUIVI.md` uniquement) :** `SUIVI.md`.
- **Fichiers non touchés (`26/27`) :** empreintes SHA-256 vérifiées à **100 % identiques** sur les `25` fichiers `.js`/`.html` et `HISTORIQUE.md` (aucun micro-ajustement code requis : zéro mur de farm, zéro effet boule de neige, zéro régression).
- **Résultats de la simulation intégrée Phase 1F (`1F-2` + `1F-3`) :**
  - **7 Régions (`ADVENTURE_ZONES`) :** Boss `×1.65` / Miniboss `×1.35`, seuils Évo I (`lv >= 15`) & Évo II (`lv >= 32`), `+5` PM starters Rang F (`16 / 13 / 14 / 19`) → Prairie Boss Niv. 5 franchi (`100 %`, `~4,0` tours, OOM `17,5 %`) ; progression fluide `R1 → R7` sans mur de farm.
  - **9 Dojos (`102 PMa`) :** chefs de manche `×1.25` (R2) & `×1.45` (R3) → rythme tactique `2–5` tours sur `D2 → D9` ; `D1` Coupe Novice valide l'incitation au Niv. 10 / Rang E (`33,8 %` en pur Rang F Niv. 9).
  - **Tour d'Éveil `F01 → F50` :** formule `lv = min(99, round(10 + (f-1)*1.8))`, `plus = floor((f-1)/3)` et scaling dissocié (`hpScale +2,5 %`, `statScale +1,4 %`, `agiScale +1,2 %`) cohérents entre `data_world.js`, `app_core.js`, `combat_ui.js` et `combat_engine.js` → `F50` (`98+16`) franchissable en Endgame calibré (`SS Lv99 +60`, Sceau Or, Forge `+10`, `~2,8` tours).
  - **Économie & Loots (`1F-3`) :** Ensembles (`8 %` coffre ord. max 1/secteur + `35 %` Gardien → `~49,4 %`/secteur, `~69,3 %`/run 3 secteurs) ; matériaux régionaux (`35 %` coffre ord., `25 %` patrouilles → `~15,15`/run, `~3,17` runs par Ensemble `+1 → +10` pour `48` matériaux) ; QG `1 → 10` = `433 530 Or` + Forge `7` Ensembles (`-25 %` Niv. 10) = `102 165 Or` (total `535 695 Or`, bien couvert par Régions + Dojos + Tour `F01 → F50` = `435 123 Or` hors talents) ; Éclats Tour `F01 → F50` réduits de `-19,1 %` (`1 616 → 1 307` hors talents via `shardFloorScale = 0.80` dès `F10+`, Prisme-Arc `F25+` intact) ; Gluants de Métal `×9` exemptés de `0.65`.
- **Contrôles finaux :** Syntaxe JS `24/24` fichiers `0` erreur ; invariants `100 %` validés (`200` espèces `MONSTER_DB`, `EVO_NAMES` `0` doublon, `171` recettes, `13` arbres, `7` régions, `9` Dojos = `102 PMa`, Évasion `35 %`, Crit `45 %`, `metal_body`/`metal_armor` séparés, réservation PM colosses, Tension et Audio Web Audio intacts) ; SHA-256 `26/26` non touchés identiques. **Phase 1F officiellement clôturée.**


---
### Journal de livraison — Lot `2A-1` (Cadrage & Architecture Refonte Bestiaire *Evolving Creatures* — Ouverture Phase 2)
- **Date :** 14/12/2026 · **Fichiers modifiés (`0` code + `SUIVI.md` uniquement) :** `SUIVI.md`.
- **Fichiers non touchés (`26/27`) :** empreintes SHA-256 vérifiées à **100 % identiques** sur les `25` fichiers `.js`/`.html` et `HISTORIQUE.md` (lot 100 % lecture seule sur le code).
- **1. Cartographie des 3 pipelines de rendu monstres (`200` espèces, `8` familles, `24` gabarits `sprite` actuels) :**
  - **Pipeline DOM / HTML (`data_core.js:L659`) :** `renderMonsterSVG(speciesId, size, silhouette, isShiny, evoStage)` concentrant **27 occurrences sur 9 fichiers** (`app_adventure_team.js`: 5, `app_synthesis.js`: 5, `app_dojo_bestiary.js`: 4, `village.js`: 4, `app_hq.js`: 3, `app_core.js`: 2, `combat_engine.js`: 2, `data_core.js`: 1, `pause_menu.js`: 1). Un seul pont en tête de `renderMonsterSVG` met à niveau toute l'UI sans modifier les appelants.
  - **Pipeline Canvas Combat 3v3 (`arena_canvas.js` + `combat_ui.js`) :** `getSpriteCanvas(speciesId, isShiny, evoStage, flashWhite)` (`L189`, offscreen `40×40` depuis `SPRITE_SHAPES`, garde `inAnimationFrame` anti-allocation), `warmUnitSprites()` (`L244`) et `drawUnit(slot, t, entryProgress)` (`L825`). `combat_ui.js` calcule uniquement `evoStage`/`isShiny` dans `buildCombatUnit()` (`L4`) sans rendu direct.
  - **Pipeline Canvas 2D Monde (`map_renderer.js` + `world_render.js` + `village*.js`) :** `MR.drawMonsterSprite(ctx, speciesId, x, y, opts)` (`L448`, hook `SpriteAtlas` prêt) et `MR.drawCompanion(ctx, x, y, opts)` (`L496`), consommés par `world_render.js` (`drawMonsterTileSprite` `L823`, `drawCompanionFollower` `L837`), `village.js` (`L1159`) et `village_interiors.js` (`L1464`).
- **2. Architecture cible (`monster_sprites.js`) & convention assets :**
  - **Module dédié `window.MonsterSprites`** (`monster_sprites.js`, chargé dans `index.html` entre `data_world.js` et `arena_canvas.js`) : zéro alourdissement des fichiers existants (`< 110 Ko`).
  - **Convention assets (`assets/monsters/`) :** spritesheets PNG horizontales `assets/monsters/{speciesId}_s{0|1|2}_{anim}.png` (`anim` : `idle`, `attack` optionnel) ; variante Shiny dédiée optionnelle `{speciesId}_s{0|1|2}_shiny_{anim}.png` ou recoloration Shiny CSS/Canvas automatique pour maîtriser le poids mobile ; repli optionnel par archétype `assets/monsters/_archetypes/{sprite}_s{0|1|2}_{anim}.png` puis **repli ultime 100 % rétrocompatible** sur SVG / `SPRITE_SHAPES`.
  - **Manifeste & Cache mobile :** `MONSTER_SPRITE_MANIFEST` déclare explicitement les PNG disponibles (**0 requête 404** si le dossier `assets/` est vide ou partiel) ; cache `LRU` borné (`64–80` images), états `idle|loading|ready|error`, préchargement hors-RAF (`preload`, `preloadCombat`, `preloadBiome`), pré-rendu `flashWhite` offscreen hors-RAF, appels `drawToCanvas()` / `renderDomMarkup()` strictement synchrones en boucle d'affichage.
- **3. Contrôles :** SHA-256 **26/26** fichiers non touchés identiques · aucun invariant touché (Tension, `200` espèces, `600` `EVO_NAMES`, `171` recettes, `13` arbres, sauvegardes et mode Plein Écran RPG `0 chiffre` intacts).

---

### Journal de livraison — Lot `2A-2` (Socle `monster_sprites.js` & Registre Manifeste — Phase 2A)
- **Date :** 14/12/2026 · **Fichiers créés/modifiés (`2` code + `SUIVI.md`) :** `monster_sprites.js` (nouveau, `30,1 Ko`), `index.html` (`+1` ligne `<script src="monster_sprites.js"></script>` entre `data_world.js` et `arena_canvas.js`), `SUIVI.md`.
- **Fichiers non touchés (`25/25`) :** empreintes SHA-256 vérifiées à **100 % identiques** sur les `24` autres `.js` et `HISTORIQUE.md`. Archive portée de `27` à **`28` fichiers à la racine**.
- **1. Module `window.MonsterSprites` (`monster_sprites.js`, `v1.0.0`) :**
  - **Manifeste anti-404 (`MONSTER_SPRITE_MANIFEST`) :** initialisé vide par défaut (`0` requête HTTP / `0` erreur 404 tant que les PNG ne sont pas déposés en `2A-6`), extensible à chaud via `registerSprite(key, meta)`, `registerManifest(obj)` et `unregisterSprite(key)`.
  - **Résolution hiérarchique (`getMeta` / `isAvailable` / `isReady`) :** `espèce+stade(0/1/2)+Shiny` → `espèce+stade(+filtre Shiny auto)` → `archétype sp.sprite+stade` → `null` (repli natif SVG / `SPRITE_SHAPES` / `SpriteAtlas`).
  - **Cache LRU borné (`MAX_CACHE = 72`) & préchargement hors-RAF :** machine d'états `idle | loading | ready | error`, file bornée (`6` chargements concurrents max), méthodes `preloadSpecies`, `preloadList`, `preloadTeam`, `preloadCombat`, `preloadBiome`, pré-cuisson offscreen `flashWhite` hors-RAF à la réception `img.onload`, zéro allocation en boucle RAF.
  - **API de rendu 100 % rétrocompatible :** `drawToCanvas(ctx, speciesId, dx, dy, dw, dh, opts)` (retourne `false` sans PNG prêt → fallback intact, `imageSmoothingEnabled = false`, support `flashWhite`, Shiny, `silhouette`, `flipX`, pivot & animation frame) et `renderDomMarkup(speciesId, opts)` (retourne `null` sans entrée manifeste → `renderMonsterSVG` intact), plus `clearCache()` et `getStats()`.
- **2. Contrôles :** syntaxe JS/HTML validée (`0` erreur), ordre de chargement `index.html` contrôlé (`data_world.js` → `monster_sprites.js` → `arena_canvas.js`), SHA-256 **25/25** fichiers non touchés identiques, aucun invariant touché (Tension, `200` espèces, `600` `EVO_NAMES`, `171` recettes, `13` arbres, sauvegardes et mode Plein Écran RPG intacts).

---

### Journal de livraison — Lot `2A-3` (Branchement Combat 3v3 `ArenaCanvas` — Phase 2A)
- **Date :** 14/12/2026 · **Fichiers modifiés (`1` code + `SUIVI.md`) :** `arena_canvas.js` (`63,9 Ko`), `SUIVI.md`.
- **Fichiers non touchés (`26/26`) :** empreintes SHA-256 vérifiées à **100 % identiques** sur les `24` autres `.js`, `index.html` et `HISTORIQUE.md`. Archive conservée à **`28` fichiers à la racine**.
- **Modifications clés dans `arena_canvas.js` :**
  - **Préchargement combat hors-RAF (`warmUnitSprites()`, `lastPreloadedCombatSig`) :** appel défensif à `window.MonsterSprites.preloadCombat(combat)` dédupliqué par signature de vague/équipe (`rosterSig`), sans allocation répétée dans la boucle 60 FPS et avec conservation intégrale du préchauffage `getSpriteCanvas` (`baseKey` / `flashKey`).
  - **Rendu prioritaire dans `drawUnit(slot, t, entryProgress)` :** appel synchrone à `window.MonsterSprites.drawToCanvas(ctx, u.speciesId, destX, destY, sw, sh, { evoStage, isShiny, anim, flashWhite, flipX, time: t, autoPreload: !inAnimationFrame })` (`anim` piloté par `slot.attackTimer` sur `animMeleeDash` & `animProjectile`, `"attack"` / `"idle"`). Si `drawToCanvas` retourne `false`, repli exact à 100 % sur `getSpriteCanvas` / `SPRITE_SHAPES`.
  - **Invariants 100 % préservés :** aura & étincelles Shiny, animations d'entrée/respiration/lunge/recul/KO, jauge et flammes de **Tension** intactes, cartouches PV/PM + segment de réservation PM des colosses SS, projectiles, flottants et ciblage tactile `handleCanvasClick`.
- **Contrôles :** syntaxe JS `0` erreur (`arena_canvas.js`), SHA-256 **`26/26`** fichiers non touchés strictement identiques.

---

### Journal de livraison — Lot `2A-4` (Branchement Monde 2D & Compagnon — Phase 2A)
- **Date :** 14/12/2026 · **Fichiers modifiés (`2` code + `SUIVI.md`) :** `map_renderer.js` (`70.7 Ko`), `world_render.js` (`90.9 Ko`), `SUIVI.md`.
- **Fichiers non touchés (`25/25`) :** empreintes SHA-256 vérifiées à **100 % identiques** sur les `23` autres `.js`, `index.html` et `HISTORIQUE.md`. Archive conservée à **`28` fichiers à la racine**.
- **Modifications clés :**
  - **`world_render.js` (`scheduleExploreBiomePreload`, `drawMonsterTileSprite`) :** déclenchement défensif et dédupliqué (`_lastExploreSpritePreloadSig`) hors-RAF (`setTimeout(..., 0)`) de `window.MonsterSprites.preloadBiome(...)` + `preloadList(...)` (zone/biome, équipe, compagnon meneur, patrouilles, miniboss et boss avec leurs `evoStage`/`isShiny`) ; transmission de `anim: "idle"`, `time: t` et `flipX` à `MR.drawMonsterSprite`.
  - **`map_renderer.js` (`drawMonsterSprite`, `drawCompanion`) :** appel synchrone prioritaire à `window.MonsterSprites.drawToCanvas(...)` avec `evoStage`, `isShiny`, `anim: "idle"`, `flipX` et `time` pour tous les monstres 2D et le compagnon suiveur (Village, 9 Intérieurs, Exploration). Si `drawToCanvas` retourne `false`, repli exact à 100 % sur `SpriteAtlas` → `ArenaCanvas.getSpriteCanvas` → dessin procédural.
  - **Invariants 100 % préservés :** ombres au sol, halos élémentaires/Shiny, bulles d'alerte/émotion `0 chiffre`, hautes herbes (`T_GRASS`), collisions et physique fluide `MapEngine`.
- **Contrôles :** syntaxe JS `0` erreur (`map_renderer.js`, `world_render.js`), SHA-256 **`25/25`** fichiers non touchés identiques.

---

### Journal de livraison — Lot `2A-5` (Branchement UI DOM globale & Bestiaire — Phase 2A)
- **Date :** 14/12/2026 · **Fichiers modifiés (`3` code + `SUIVI.md`) :** `data_core.js` (`64.6 Ko`), `index.html` (`65.0 Ko`), `app_dojo_bestiary.js` (`62.3 Ko`), `SUIVI.md`.
- **Fichiers non touchés (`24/24`) :** empreintes SHA-256 vérifiées à **100 % identiques** sur les `23` autres `.js` et `HISTORIQUE.md`. Archive conservée à **`28` fichiers à la racine**.
- **Modifications clés :**
  - **`data_core.js` (`renderMonsterSVG`) :** délégation prioritaire à `window.MonsterSprites.renderDomMarkup(speciesId, { size, silhouette, isShiny, evoStage })` (couvrant automatiquement les 27 appels UI sur 9 fichiers) avec repli à `100 %` sur le SVG procédural existant si le retour est `null`.
  - **`index.html` :** ajout des styles CSS `.sa-mon-sprite` (`image-rendering: pixelated`, animation `@keyframes saMonSpriteStrip` via `steps(var(--sa-frames))`, variantes `--evo-1/--evo-2`, `--shiny`, `--silhouette`) en préservant le mode Plein Écran RPG (`0 chiffre`).
  - **`app_dojo_bestiary.js` (`openBestiaryDetail`) :** ajout d'un sélecteur interactif de prévisualisation des stades (`Base / Évo I / Évo II`) + bascule `Normale / ✨ Shiny` dans la fiche détail Bestiaire via `renderMonsterSVG` (clic sur les boutons ou sur les cartes de lignée), sans altérer la pagination `36` ni le filtre Shiny.
- **Contrôles :** syntaxe JS/HTML `0` erreur (`data_core.js`, `index.html`, `app_dojo_bestiary.js`), SHA-256 **`24/24`** fichiers non touchés identiques.

---

### Journal de livraison — Lot `2A-6` (Inspection du pack PNG *Evolving Creatures*, classification intégrale `258` espèces & optimisation mobile — Phase 2A)
- **Date :** 14/12/2026 · **Fichiers ajoutés/modifiés (`0` code + `assets/monsters/*` + `SUIVI.md`) :**
  - Dossier **`assets/monsters/`** : **`1 548` spritesheets PNG-8 optimisées sans perte** (`258` espèces × `3` stades `s0/s1/s2` × `2` animations `idle` & `attack`, nommage `{speciesId}_s{0|1|2}_{idle|attack}.png`, format `52×60 px`, pivot `(26, 58)` → `pivotX: 0.5, pivotY: 0.9667`) + **`assets/monsters/catalog_2a6.json`** (`282.5 Ko`, index machine-readable complet pour `2A-7`/`2A-8`).
  - **`SUIVI.md`** mis à jour (`§3.1`, `§4.5`, Journal `2A-6` + catalogue complet `258` espèces, `§5` pour `2A-7`).
- **Fichiers non touchés (`27/27`, dont `26/26` fichiers `.js`/`.html` + `HISTORIQUE.md`) :** empreintes SHA-256 vérifiées à **100 % identiques** — zéro régression possible sur le jeu V8.0 actif.
- **1. Inventaire exhaustif & Méthode de classification :**
  - Le pack complet *Evolving Creatures v6* (MEKAI GAMES) contient exactement **`258` espèces × `3` stades = `774` personnages** (`Earth`: 22, `Fire`: 27, `Frost`: 30, `Grass`: 46, `Light`: 39, `Metal`: 11, `Shadow`: 45, `Water`: 38 ; `0` fichier manquant). **100 % des `258` espèces** ont été retenues selon la consigne utilisateur.
  - **Planches-contacts & Analyse morphologique PIL :** génération de 8 planches-contacts numérotées par élément (`PIL`) + extraction objective pixel-par-pixel sur les `774` sprites (boîte englobante S0/S1/S2, aire opaque `251 → 1 535 px`, facteur de croissance S0→S2, locomotion `kind`, élément & thème source MEKAI). *Transparence : l'environnement Python sandbox ne renvoyant pas d'aperçu visuel en retour de console, la classification s'appuie sur la combinaison vérifiée des métriques morphologiques PIL exactes (gabarit réel S0/S1/S2 et densité de silhouette), des métadonnées `.json` (`kind`, `type`) et des thèmes/noms officiels du pack.*
- **2. Optimisation PNG & Budget poids mobile :**
  - Conversion **sans perte pixel-exacte** (`0` pixel altéré vérifié sur `1 548 / 1 548` fichiers) en PNG-8 indexé exact (palette 48 couleurs MEKAI, `compress_level=9`).
  - **Poids spritesheets (`1 548` fichiers) :** `2780.6 Ko` brut → **`2179.6 Ko` (`2.13 Mo`, soit `-21.6 %`, `601.0 Ko` économisés)** tout en préservant une netteté pixel-art absolue.
  - **Conventions techniques pour `MONSTER_SPRITE_MANIFEST` (`2A-7`) :** `frameW: 52`, `frameH: 60`, `pivotX: 0.5`, `pivotY: 0.9667`, `frames` (`7`–`9`) et `fps` exacts par espèce/stade/animation directement lisibles dans `assets/monsters/catalog_2a6.json`.
- **3. Répartition équilibrée du Bestiaire V2 (`258` espèces / `774` formes) :**
  - **Rangs (`F → SS`) :** **F** : `40`, **E** : `39`, **D** : `40`, **C** : `40`, **B** : `32`, **A** : `29`, **S** : `26`, **SS** : `12`.
  - **8 Familles (`FAMILY_TRAITS` intactes) :** **Bête** : `64`, **Matière** : `39`, **Démon** : `36`, **Gluant** : `35`, **Insecte** : `24`, **Dragon** : `22`, **Oiseau** : `21`, **???** : `17`.
  - **Gabarits :** **`226` espèces `1` case** + **`32` colosses `2` cases** (dont `12/12` SS, `15/26` S et `5` colosses de Rang A à silhouette S2 `> 900 px`).
  - **Sauvages vs Exclusifs Synthèse :** **`169` sauvages** (**Forêt** : `37`, **Prairie** : `36`, **Glacier** : `31`, **Ruines** : `22`, **Volcan** : `21`, **Abîme** : `13`, **Sanctuaire** : `11`) + **`2` rares `metal_body`** (`orb_bot` Rang C Volcan & `gel_slime` Rang B Sanctuaire, préservant le Lot `1D-5` Gluants de Métal) + **`87` exclusifs Synthèse** répartis dès les bas rangs (**F** : `6`, **E** : `7`, **D** : `6`, **C** : `8`, **B** : `12`, **A** : `12`, **S** : `26`, **SS** : `12`).
  - **Trio Starter recommandé (`Prairie`, Rang F) :** `blaze_kitten` (Feu / Bête), `leaf_sprout` (Plante / Matière), `aqua_slime` (Eau / Gluant).
  - **Invariants S/SS :** **`26/26` Rang S** et **`12/12` Rang SS** marqués `untameable` + `Exclusif Synthèse`.


> *Note archive : le catalogue complet des `258` espèces (ex-L656–918 de `SUIVI.md`, `40,7 Ko`) n'est pas dupliqué ici car sa source de vérité intégrale est `assets/monsters/catalog_2a6.json`.*

### Journal de livraison — Lot `2A-7` (Création des `258` espèces, `774` `EVO_NAMES` uniques & peuplement `MONSTER_SPRITE_MANIFEST` — Phase 2A)
- **Date :** 14/12/2026 · **Fichiers modifiés (`4` code + `SUIVI.md`) :** `data_monsters.js` (`64.2 Ko`), `data_monsters_high.js` (`49.2 Ko`), `data_core.js` (`67.9 Ko`), `monster_sprites.js` (`40.1 Ko`).
- **`MONSTER_DB` (`258` espèces F→SS) :** `159` espèces F→C (`data_monsters.js`, `40` F / `39` E / `40` D / `40` C) + `99` espèces B→SS (`data_monsters_high.js`, `32` B / `29` A / `26` S / `12` SS) + table `MONSTER_TRAITS` (`12` talents supportés par `combat_engine.js`). Fourchettes de stats calibrées par rang et profilées sur `6` rôles (`Tank`, `Cogneur`, `Rapide`, `Mage`, `Soutien`, `Hybride`), `3` `archetype` (`guardian`/`striker`/`swift`), `13` arbres `SKILL_TREES`, **`2` `metal_body`** (`orb_bot` C `xpBonus: 320`, `gel_slime` B `xpBonus: 700`), **`11` `metal_armor`**, **`7` `metal_killer`**, **`38` S/SS `untameable: true`**, **`32` colosses `size: 2` / `actionsPerTurn: 2`** (`5` A, `15` S, `12` SS).
- **Pont de compatibilité temporaire (`LEGACY_SPECIES_BRIDGE`) :** `200` anciens IDs installés en propriétés **non-énumérables** sur `MONSTER_DB` & `EVO_NAMES` (`Object.keys(MONSTER_DB).length === 258`, `0` crash avant `2A-8`/`2A-9` sur `data_world.js`, `app_core.js`, `world_gen.js`, `world_interactions.js`).
- **`EVO_NAMES` (`data_core.js`) :** **`258 × 3 = 774` noms d'évolution français uniques (`0` doublon)** cohérents avec chaque espèce et ses 3 stades ; tout le reste de `data_core.js` strictement préservé.
- **`MONSTER_SPRITE_MANIFEST` (`monster_sprites.js` V1.1.0) :** hydratation compacte `PACK_2A6_ENTRIES` peuplant les **`1 548` entrées** (`258 × 3 × 2` PNG-8 `52×60 px`, pivot `(0.5, 0.9667)`, `frames`/`fps` exacts de `catalog_2a6.json`) + suivi d'alias `spAlias.id` dans `resolveEntry`.
- **Contrôles validés :** Syntaxe & parsing JS/JSON `0` erreur (`4/4` fichiers `< 110 Ko`), `1 548/1 548` chemins PNG existants (`0` 404), `0` doublon `EVO_NAMES`, **SHA-256 `100 %` identiques** sur les `22` autres fichiers de code, `HISTORIQUE.md`, `catalog_2a6.json` et les `1 548` PNG.

---

### Journal de livraison — Lot `2A-8` (Refonte du système de Synthèse & Recettes complexes `258` espèces — Phase 2A)
- **Date & contexte :** Clôture du Lot `2A-8` sur le socle V8.0 Modulaire (`258` espèces `MONSTER_DB`, `774` formes).
- **Fichier modifié (`1` fichier code + `SUIVI.md`) :**
  - `data_world.js` (`51.9 Ko`, `< 110 Ko`) :
    - Reconstruction complète de `SYNTHESIS_RECIPES` (`215` recettes sur les `258` nouveaux `speciesId`, **`0` ancien ID**, **`0` paire non orientée `{p1, p2}` dupliquée**, **`217/258` parents distincts** mobilisés).
    - **Chaînes multi-étapes progressives (`F → E → D → C → B → A → S → SS`) :**
      - *Tier 1–6 (`157` recettes standard)* : `100 %` des `49` exclusivités `F→A` (`6 F`, `7 E`, `6 D`, `8 C`, `12 B`, `12 A`) + les `2` rares `metal_body` (`orb_bot` [C] & `gel_slime` [B]) + recettes passerelles utiles (dont obtention croisée des 3 starters `blaze_kitten`, `leaf_sprout`, `aqua_slime`).
      - *Tier 7 (`41` recettes Rang S)* : `100 %` des `26` espèces `S` (`untameable`) avec `reqEvoStage: 1`, `reqMinLevel: 25` (`21`) ou `30` (`20`), dont **`8` recettes `reqSeal: "gold"`**.
      - *Tier 8 (`17` recettes Rang SS)* : `100 %` des `12` colosses `SS` (`untameable`) par chaînes `S + S`, avec `reqEvoStage: 2`, `reqMinLevel: 35` (`9`) ou `40` (`8`), dont **`11` recettes `reqSeal: "gold"`**.
    - Ajout de `SYNTHESIS_EXCLUSIVE_IDS` (`87` espèces `Exclusif Synthèse`) et verrouillage dans `getSynthesisResults()` (`!SYNTHESIS_EXCLUSIVE_IDS.has(m.id) && m.trait?.id !== "metal_body"`) afin qu'aucune exclusive `F→A` ni Gluant de Métal ne fuite dans les tirages génériques.
- **Validation automatisée (Python) :**
  - Parcours de graphe dirigé **BFS** depuis les `169` espèces Sauvages : **`258/258` espèces obtenables (100 %)** (`0` cycle bloquant, `0` espèce orpheline ; Profondeur `0`: `169`, `1`: `42`, `2`: `26`, `3`: `16`, `4`: `5`).
  - Contrôle lexical JS complet (`0` erreur) ; invariants intacts (Synthèse `100 %` garantie, Sceaux Standard/Argent/Or & `forceGoldScroll`, hérédité Shiny `0,65 % / 25 % / 60 %`, héritage PC `50/50 + inheritedFreePC`, plafond Réserve `30`) ; SHA-256 `100 %` identiques sur tous les autres fichiers.

---

## Archive Clôture Phase 2A — Journaux `2A-9 → 2A-Audit-2` & Tableau directeur `§4.5`

### Journal de livraison — Lot `2A-Audit-2` (Audit Rendu 3 Pipelines, Invariants & Clôture Phase 2A — Partie 3/3)
- **Date & périmètre :** 14/12/2026 · Audit Python silencieux (`monster_sprites.js`, `arena_canvas.js`, `map_renderer.js`, `world_render.js`, `data_core.js`, `app_dojo_bestiary.js`, `combat_engine.js`, `combat_ui.js`, `audio.js`, `index.html`) · **Phase 2A clôturée**.
- **3 Pipelines de rendu :** `ArenaCanvas` (`preloadCombat`, `drawToCanvas` idle/attack, recul `recoilX/Y`, flash blanc, Shiny, repli), `MapRenderer`/`WorldRender` (`drawMonsterSprite`/`drawCompanion` + préchargement + replis `SpriteAtlas`/procédural), UI DOM/Bestiaire (`renderMonsterSVG` → `renderDomMarkup`, CSS `.sa-mon-sprite` + modificateurs équilibrés, prévisualisation stades `0/1/2` + Shiny) — **100 % conformes**.
- **Invariants §2.2 :** Tension intacte (`getTensionMult`/`nextTensionStep`), réservation & affichage numérique PM, Esquive `35 %` / Critique `45 %`, combos élémentaires (`+18 %/+22 %`), `metal_body`, dégâts `-10 %`, tempos `520/480 ms`, Audio (`setMusicState` dont `"interior"`, `setMusicDucked`, `stopMusic`, `document.hidden`, `boss` > `tower`, 5 SFX RPG) — **100 % conformes**.
- **Contrôles & intégrité :** **`0` anomalie détectée** (`0` fichier code modifié) · `25` JS + `index.html` = `0` erreur syntaxe (`26/26` `< 110 Ko`, max `app_core.js` `97,2 Ko`), SHA-256 `100 %` identiques sur les `1 576` autres fichiers.

### Journal de livraison — Lot `2A-Audit-1B` (Audit Synthèse, Régions, Dojos, Sauvegardes & Legacy IDs — Partie 2/3)
- **Date & périmètre :** 14/12/2026 · Audit Python silencieux (`data_world.js`, `app_core.js`, scan intégral des `.js` hors `LEGACY_SPECIES_BRIDGE`) + correctifs sur `world_gen.js` et `world_interactions.js`.
- **Synthèse & Progression :** `215/215` recettes valides (`0` paire dupliquée), **BFS `258/258` (`100 %`)** en `2` passes ; `7` Régions (`169/169` Sauvages conformes à `catalog_2a6.json` + `2` rares `metal_body` `orb_bot`/`gel_slime`, `0` `untameable` sauvage) ; `9` Dojos (`102 PMa`, `≤ 3` slots/round, contraintes valides) ; Tour dynamique & `3` starters conformes.
- **Migration & Correctifs (`5` anciens IDs résiduels éliminés) :** `LEGACY_SPECIES_BRIDGE` (`200/200` cibles valides, `0` chaîne, `migrateState()` idempotent). Corrigés : `world_gen.js` (replis `"aqua_slime"` / `["aqua_slime", "leaf_sprout", "blaze_kitten"]` + détection rares métal `"orb_bot"` / `"gel_slime"` sur miniboss et patrouilles) et `world_interactions.js` (retrait rare métal enfui `"orb_bot"` / `"gel_slime"`).
- **Contrôles & intégrité :** `0` ancien `speciesId` résiduel sur tous les `.js`, tailles `< 110 Ko` (`world_gen.js` `52,0 Ko`, `world_interactions.js` `58,9 Ko`), syntaxe JS `0` erreur, SHA-256 `100 %` identiques sur les `1 574` autres fichiers.

### Journal de livraison — Lot `2A-Audit-1A` (Audit Assets PNG & Bestiaire — Partie 1/3)
- **Date & périmètre :** 14/12/2026 · Audit Python silencieux sur `assets/monsters/*`, `monster_sprites.js`, `data_core.js`, `data_monsters.js`, `data_monsters_high.js`.
- **Assets PNG & Manifeste :** `1 548/1 548` PNG valides (`0` corrompu, `0` 404, `0` orphelin, dimensions `52×60×frames` conformes à `PACK_2A6_ENTRIES` & `catalog_2a6.json`), poids mobile `2,13 Mo` brut (`1,32 Mo` zip).
- **Bestiaire & Stats :** `258/258` espèces `MONSTER_DB` (`F:40, E:39, D:40, C:40, B:32, A:29, S:26, SS:12`), `774/774` `EVO_NAMES` uniques (`0` doublon, `0` écart stade 0), fourchettes BST/croissances cohérentes par rang & gabarit (`size 1/2`), `38/38` S/SS `untameable`, `2` `metal_body` (`orb_bot`, `gel_slime`), `11` `metal_armor`, `13/13` `SKILL_TREES` (`50/100/150 PC`).
- **Correctifs & intégrité :** **`0` anomalie détectée** (`0` fichier code modifié) · tailles `< 110 Ko` (`40,1` / `67,9` / `64,2` / `49,2 Ko`), syntaxe JS `0` erreur, SHA-256 `100 %` identiques sur les `1 576` autres fichiers.

### Journal de livraison — Lot `2A-9` (Reconnexion Régions, Dojos, Tour & Migration Sauvegarde — Phase 2A)
- **Date & contexte :** Clôture du Lot `2A-9` sur le socle V8.0 Modulaire (`258` espèces `MONSTER_DB`, `774` formes, `215` recettes).
- **Fichiers modifiés (`2` fichiers code + `SUIVI.md`) :**
  - `data_world.js` (`51.9 Ko`, `< 110 Ko`) :
    - Migration intégrale de `ADVENTURE_ZONES` (`7` Régions) sur les **`169` espèces `Sauvage`** de `catalog_2a6.json` triées par rang croissant selon leur biome (`Prairie` `36`, `Forêt` `37`, `Volcan` `20`, `Glacier` `31`, `Ruines` `22`, `Sanctuaire` `10`, `Abîme` `13`) + les **`2` rares `metal_body`** (`orb_bot` dans *Volcan Cendré*, `gel_slime` dans *Sanctuaire Astral*) + `7` boss régionaux capturables (`pixie_puff`, `moss_drake`, `magma_brute`, `snow_hare`, `steel_brute`, `solar_eye`, `many_eyes`), **`0` `untameable` sauvage**, **`0` ancien ID**.
    - Migration des **`9` tournois `DOJO_TOURNAMENTS`** (incluant `rounds`, `bonusMonster` et `unlockText` des Dojos `3` & `6` : `ember_bear` Niv. 15 `+2` et `sea_serpent` Niv. 20 `+5`) sur les `258` nouveaux `speciesId` avec respect strict de `maxRank`, `reqFamily` (`"Gluant"` au Dojo `2`, `"Dragon"` au Dojo `5`), `≤ 3` slots/round et **`102 PMa`** cumulés (`0` ancien ID) ; `generateTowerFloorEnemies` confirmée 100 % dynamique sur `MONSTER_DB`.
  - `app_core.js` (`98.7 Ko`, `< 110 Ko`) :
    - Alignement des `3` starters dans `initNewGame()` (`blaze_kitten`, `leaf_sprout`, `aqua_slime` dans `party` et `discovered`), **`0` ancien ID** dans tout le fichier.
    - Ajout dans `migrateState()` de la migration douce et idempotente des sauvegardes existantes via `LEGACY_SPECIES_BRIDGE` (`party[].speciesId`, `reserve[].speciesId`, `discovered[]`, `discoveredRecipes[]`, `recipeHints[]`, `fusionHints[]` et validation `companionUid`).
- **Validation automatisée (Python) :** `0` ancien ID dans `data_world.js` et `app_core.js`, `169/169` Sauvages + `2` rares présents dans `ADVENTURE_ZONES`, `9/9` Dojos valides, syntaxe JS `0` erreur, SHA-256 `100 %` identiques sur tous les autres fichiers.


---

### 4.5 Tableau directeur — Chantier 5 : Phase 2A — Refonte Complète du Bestiaire (*Evolving Creatures* `258` espèces / `774` formes, `11 étapes`)

| Lot | Statut | Objectif précis | Fichiers cibles | Difficulté | Modèle conseillé |
| :---: | :---: | :--- | :--- | :---: | :--- |
| **`2A-1`** | `[x]` | **Cadrage & Architecture Refonte Bestiaire (*Evolving Creatures*)** : cartographie des 3 pipelines de rendu (`renderMonsterSVG`, `ArenaCanvas`, `MapRenderer`/`WorldRender`), conception de `monster_sprites.js`, convention assets stades `0/1/2` + Shiny, stratégie cache/fallback. | Lecture seule code · `SUIVI.md` uniquement | Élevée | **Gemini Neon — Moyen** |
| **`2A-2`** | `[x]` | **Socle `monster_sprites.js` & Registre Manifeste** : création du module dédié `window.MonsterSprites` (manifeste anti-404, cache LRU borné, préchargement asynchrone hors-RAF, `drawToCanvas`, `renderDomMarkup`, fallback 100 % rétrocompatible) et déclaration dans `index.html`. | `monster_sprites.js` (nouveau), `index.html` | Élevée | **Gemini Neon — Moyen** |
| **`2A-3`** | `[x]` | **Branchement Combat 3v3 (`ArenaCanvas`)** : intégration de `MonsterSprites.drawToCanvas` dans `drawUnit()` et `preloadCombat` dans `warmUnitSprites()`, animations `idle`/`attack`/`hit`, flash blanc préchauffé, aura Shiny, préservation Tension & PM. | `arena_canvas.js` | Moyenne | **Gemini Hydrogène — Max** |
| **`2A-4`** | `[x]` | **Branchement Monde 2D & Compagnon** : connexion de `MR.drawMonsterSprite` et `MR.drawCompanion` à `MonsterSprites.drawToCanvas` (patrouilles, miniboss, boss, compagnon suiveur) avec repli `SpriteAtlas` & procédural intact. | `map_renderer.js`, `world_render.js` | Moyenne | **Gemini Hydrogène — Moyen** |
| **`2A-5`** | `[x]` | **Branchement UI DOM globale & Bestiaire** : pont central dans `renderMonsterSVG` vers `MonsterSprites.renderDomMarkup` (couvre les 9 fichiers UI automatiquement), CSS `.sa-mon-sprite` et prévisualisation stades `0/1/2` + Shiny dans le Bestiaire. | `data_core.js`, `index.html`, `app_dojo_bestiary.js` | Moyenne | **Gemini Hydrogène — Moyen** |
| **`2A-6`** | `[x]` | **Inspection du pack PNG, classification complète (`258` espèces) & optimisation mobile** : inventaire intégral des `258` lignées × `3` stades (`774` formes), planches-contacts PIL + analyse morphologique pixel-par-pixel, classification `F→SS` (8 familles, gabarit `1`/`2`, archétypes, sauvage vs exclusif synthèse dès F/E, `2` `metal_body`), optimisation sans perte de `1 548` PNG-8 (`idle`+`attack`) dans `assets/monsters/` + `catalog_2a6.json`. | `assets/monsters/*`, `SUIVI.md` | Critique | **Gemini Neon — Max** |
| **`2A-7`** | `[x]` | **Création des `258` espèces, `774` noms d'évolution & stats différenciées** : nommer chaque espèce et ses `3` stades (`EVO_NAMES`, `774` noms uniques, `0` doublon), définir des fourchettes de stats encadrées par rang (`F→SS`) avec archétypes variés (`Tank`, `Rapide`, `Mage`, `Cogneur`, `Soutien`, `Hybride`) et talents innés (`trait`) distincts (incluant `2` `metal_body`, `38` S/SS `untameable`, `13` exclusifs F/E), et peupler `MONSTER_SPRITE_MANIFEST` depuis `catalog_2a6.json`. | `data_core.js`, `data_monsters.js`, `data_monsters_high.js`, `monster_sprites.js` | Critique | **Gemini Neon — Max** |
| **`2A-8`** | `[x]` | **Refonte du système de Synthèse & Recettes complexes** : reconstruire `SYNTHESIS_RECIPES` pour le bestiaire `258` espèces avec chaînes multi-étapes (`A+B→C`, `C+D→E`), `87` exclusivités synthétisables dès le Rang F/E jusqu'aux `12` SS, seuils famille/rang et progression `F → SS` (`0` paire dupliquée). | `data_world.js`, `app_synthesis.js` *(si besoin)* | Élevée | **Gemini Neon — Max** |
| **`2A-9`** | `[x]` | **Reconnexion Régions, Dojos, Tour & Migration Sauvegarde** : mettre à jour les spawns des `7` Régions (`169` sauvages + `2` rares `metal_body`), `9` Dojos, Tour d'Éveil, starters (`blaze_kitten` / `leaf_sprout` / `aqua_slime`) et indices de Stèles sur les `258` nouveaux IDs, plus migration douce des anciens IDs de sauvegarde dans `migrateState()`. | `data_world.js`, `app_core.js` | Moyenne | **Gemini Hydrogène — Max** |
| **`2A-Audit-1A`** | `[x]` | **Audit Assets PNG & Bestiaire (Partie 1/3)** : contrôle Python silencieux `1 548/1 548` PNG vs `MONSTER_SPRITE_MANIFEST` (`0` 404, poids mobile, cohérence `catalog_2a6.json`), `258` espèces `MONSTER_DB`, `774` `EVO_NAMES` uniques (`0` doublon), fourchettes stats par rang, `38` S/SS `untameable`, `2` `metal_body` (`orb_bot`, `gel_slime`), `13` `SKILL_TREES` + correctifs ciblés. | `monster_sprites.js`, `data_core.js`, `data_monsters.js`, `data_monsters_high.js`, `assets/monsters/*` | Moyenne | **Gemini Neon — Moyen** |
| **`2A-Audit-1B`** | `[x]` | **Audit Synthèse, Régions, Dojos, Sauvegardes & Legacy IDs (Partie 2/3)** : contrôle Python silencieux des `215` recettes (BFS `100 %` depuis les `169` Sauvages, `0` doublon), `7` Régions (`169` Sauvages + `2` rares), `9` Dojos (`102 PMa`, `≤ 3` slots/round), Tour, starters, `migrateState()` idempotent + scan de tous les `.js` contre tout ancien ID résiduel (`world_gen.js`, `world_interactions.js`, etc.) + correctifs ciblés. | `data_world.js`, `app_core.js`, `world_gen.js`, `world_interactions.js` *(si besoin)* | Moyenne | **Gemini Neon — Moyen** |
| **`2A-Audit-2`** | `[x]` | **Audit Rendu 3 Pipelines, Invariants & Clôture Phase 2A (Partie 3/3)** : vérification des 3 pipelines de rendu (`ArenaCanvas`, `MapRenderer`/`WorldRender`, UI DOM/Bestiaire), animations `idle`/`attack`/Shiny/fallback, invariants §2.2 (Tension, PM, Esquive `35 %`, Critique `45 %`, Audio), tailles `< 110 Ko`, syntaxe JS/HTML, SHA-256 et clôture Phase 2A. | `arena_canvas.js`, `map_renderer.js`, `world_render.js`, `app_dojo_bestiary.js`, `index.html`, `SUIVI.md` | Moyenne | **Gemini Neon — Moyen** |

---

---

---

## 3. Archives Phase 2B (2B-1 → 2B-2), Nettoyage v8.0.2b2 & Spécifications Phase 3A

### 3.1 Journaux archivés (14/12/2026)
- **Nettoyage & Découpage modulaire (`v8.0.2b2-clean`, 14/12/2026) :**
  - Découpage de `app_core.js` (`97,18 Ko`, `2 345` lignes) en **3 modules cohésifs** chargés séquentiellement dans `index.html` sans aucun changement de noms de fonctions, variables, IDs DOM ou clés de sauvegarde : `app_core.js` (`28,3 Ko`, état global, factory monstres, stats, évolutions, XP), `app_save_quests.js` (`33,7 Ko`, quêtes du village, `initNewGame`, `migrateState`, `saveGame`/`loadGame`, découvertes Bestiaire), et `app_ui_shop.js` (`35,8 Ko`, Infirmerie, objets hors combat, HUD/modales/navigation, Boutique, `returnToVillageSpawn` & boot guards).
  - Suppression du fichier orphelin non référencé `assets/monsters/catalog_2a6.json` (`282,54 Ko` — artefact de build du lot `2A-6` déjà intégré dans `MONSTER_SPRITE_MANIFEST` de `monster_sprites.js`), conservant intactes les `1 548` sprites PNG-8 actives.
  - Allègement de `SUIVI.md` (`34,81 Ko` → `< 11 Ko`) avec archivage des détails historiques dans `HISTORIQUE.md`.
- **Lot `2B-2` (14/12/2026) :** Agrandissement net des sprites monstres par calcul/cache de bounding box non-transparente (`_cropCache` + `computeSpriteCropBox` dans `monster_sprites.js` V1.2.0, `imageSmoothingEnabled = false` + `--sa-crop-scale` DOM), distinction chromatique et aura nette **Évo I** (cyan-azur) vs **Évo II** (or solaire) cumulative avec le mode Shiny (`resolveSpriteCssFilter` + classes `.sa-mon-sprite--evo-1/2` dans `index.html`), et refonte visuelle des monstres sauvages, miniboss et boss en exploration (`world_render.js` : pleine échelle `1.06× / 1.18× / 1.32×`, ombre portée au sol calibrée et badge compact `élément + rang` sans aucun chiffre).
- **Lot `2B-1` (14/12/2026) :** Passage du Village Central 2D en vrai plein écran (`#village2d-mount` / `#village2d-screen` / `#village2d-viewport` en `flex-1` pleine hauteur disponible dans `#main-content`, `0` chiffre affiché sur l'écran de jeu, caméra centrée sur le dresseur `verticalFocusRatio: 0.50` + écouteur `resize`/`orientationchange` dans `app_hq.js`, `village_data.js`, `village.js`, `index.html`) et suppression propre du compagnon suiveur en Village (`village.js`) et en Exploration (`world_engine.js`, `world_render.js`) sans toucher à `state.party` ni `map_engine.js`.
- **Cadrage Phase 2B (14/12/2026) :** Pause volontaire de la Phase `3A` (`3A-1` validé) pour insérer **5 micro-lots de polissage (`2B-1` → `2B-5`)** : (1) Village plein écran + suppression du compagnon suiveur, (2) agrandissement des sprites monstres par auto-crop + distinction chromatique Évo I/II + visuel des monstres sauvages en exploration, (3) refonte visuelle/ergonomique de l'arène et de l'interface de combat, (4) achat de parchemins de recettes aléatoires par Rang à prix croissants + Stèles d'exploration raréfiées et calées sur le Rang de chaque région, (5) refonte ergonomie/clarté des menus (Synthèse, Grimoire en 1 clic, Équipe, Boutique/Forge, Menu Pause).

### 3.2 Architecture cible archivée — Phase 3A : Refonte Graphique 16×16 (*Adventure Begins*, 7 étapes)
- **Pont `window.SpriteAtlas` existant :**
  - `map_engine.js` (`window.MapEngine.SpriteAtlas` / `window.SpriteAtlas`) : `registerSheet`, `loadSheet`, `defineTile`, `defineTiles`, `registerPalette`, `isReady`, `getRecoloredTile`, `drawTile`, `clearCache`.
  - `map_renderer.js` (`MapEngine.Renderer`) : `getAtlas()`, `hasAtlasSprite(key)`, `drawAtlasSprite(ctx, key, dx, dy, dw, dh, opts)`, `resolveSpriteKey(namespace, id, variant)`.
  - Clés déjà branchées : `world.<biome>.floor/.path/.hazard/.bridge` (`world_render.js`, 8 thèmes), `village.lantern/.campfire/.building.<id>/.exit_gate` (`village.js`), `interior.<room>.tile.<t>/.counter` et `interior.prop.<type>/.exit_mat` (`village_interiors.js`).
- **Conventions & Budget mobile (`< 400 Ko`) :** Planches PNG-8 `16×16 px` dans `assets/tiles/` (`village_tiles.png`, `village_buildings.png`, `interiors_tiles.png`, `world_base.png`, `world_props.png`, `entities_16.png`) recolorisées à la volée via `registerPalette()` pour les 7 Biomes + `tower`, pilotées par `tile_atlas.js` (`TILE_ATLAS_MANIFEST` anti-404 avec repli 100 % procédural).
- **Tableau directeur Phase 3A (reprend après `2B-5`) :**
  - `3A-1` ✅ **Validé** : Cadrage & Architecture Refonte 16×16.
  - `3A-2` ⏸️ **En attente** : Socle `tile_atlas.js` + Manifeste anti-404 + Palettes 7 Biomes/Tour (`tile_atlas.js`, `index.html` — *Gemini Hydrogène — Max*).
  - `3A-3` ⏳ Planifié : Intégration & Découpage Planches *Adventure Begins* `< 400 Ko` (`assets/tiles/*.png`, `tile_atlas.js` — *Gemini Neon — Moyen*).
  - `3A-4` ⏳ Planifié : Raccordement Village Central 2D `28×24` (`village.js`, `tile_atlas.js` — *Gemini Hydrogène — Max*).
  - `3A-5` ⏳ Planifié : Raccordement 9 Intérieurs & Props (`village_interiors.js`, `tile_atlas.js` — *Gemini Hydrogène — Max*).
  - `3A-6` ⏳ Planifié : Raccordement 7 Biomes + Tour d'Éveil (`world_render.js`, `tile_atlas.js` — *Gemini Hydrogène — Max*).
  - `3A-Audit` ⏳ Planifié : Audit Fin de Phase 3A (`< 400 Ko`, pixel-perfect, invariants, SHA-256 — *Gemini Neon — Max*).

---

## Archive Phase C, Fix-1→Fix-6, Clean-1→Clean-3 & Phase D (Lot E1)

## 4. État actuel
- **Lot D1 — Unification totale du rendu PNG des monstres ✅ APPLIQUÉ :** ajout de `MonsterSprites.renderReactiveSlot()` + hydratation DOM 1-frame `requestAnimationFrame` (`scheduleDomHydration` / `hydrateReactiveSlots`) sur `img.onload` dans `monster_sprites.js`, branché dans `data_core.js` (`renderMonsterSVG`) avec `.sa-mon-sprite-slot` (`index.html`). Tout monstre non encore en cache déclenche son chargement prioritaire immédiat et remplace automatiquement le SVG temporaire par son sprite PNG animé (`assets/monsters/`) dès chargement (repli SVG conservé uniquement en cas d'erreur).
- **Lot C3 — Village, Exploration & Moteur de carte ✅ APPLIQUÉ :** audit sans régression des ponts (`_WE`, `_Village2DInternal`↔`Village2DRender`, `MapEngine`/`MapRenderer`/`TileAtlas`), des boucles et des transitions. Seul correctif : `map_engine.js` (tap canvas tactile déclenché 2× par l'écho souris `mousedown/mouseup` après `pointerdown/up`) → garde `isCompatMouseEcho` (800 ms). Aucun autre fichier de code modifié.
- **Lot C2 — Monstres & sprites :** cohérence vérifiée sur 258 espèces/IDs, 774 noms S0/S1/S2 uniques et 1 548 variantes sprite. `monster_sprites.js` : second chemin de chargement après erreur (`window.__SA_SPRITES__` / `assets/monsters/`), fallback SVG immédiat conservé. `app_synthesis.js` : suppression du doublon Shiny sur les fiches parents. Données, sauvegardes, progression, combat et règles de sceaux inchangés.
- **Lots Fix-5/Fix-6 (`v8.0.fix5_boot`/`fix6_boot`) ✅ APPLIQUÉS (ponts `_WE`) :** `isWalkable` & `findPath` (BFS 4 dirs) exportés par `world_biomes.js` et importés par `world_biomes_ext.js` ; `world_render.js` destructure `createExploreParticles`/`createCloudShadows`/`spawnFootprint`/`spawnExploreBurst` + `screenToTile` (doublon `spawnExploreBurst` retiré de `_renderHelpers`).
- **Lot Fix-4 (`v8.0.fix4_boot`) ✅ :** boot non bloquant sur `DOMContentLoaded` (+ garde `readyState`, filet `load`) dans `app_dojo_bestiary.js`/`app_ui_shop.js` ; conteneurs 2D flex anti-effondrement (`index.html`, `village.js`) + garde RAF sur `resizeHandler()` ; `monster_sprites.js` résout `window.__SA_SPRITES__[key]` sinon `assets/monsters/<key>.png`.
- **Lots Fix-2/Fix-3 ✅ :** sprites menus/Dojo (`saMonSpriteStrip`, `--sa-steps`, préchargement hors-RAF avec repli SVG ; `preloadCombat` au Dojo) ; Forge (`village.js`/`village_data.js` : `getForgeMaterialRequirement`, `canAffordForgeUpgrade`, stock détenu/requis toujours affiché).
- **Lot Fix-1 (`v8.0.fix1`) ✅ :** caméra dynamique plein écran (`Viewport.getDynamicLogicalSize`, `logicalH` adapté au ratio `320..920 px`) dans `map_engine.js`, `village_render.js`, `village_interiors.js`, `world_render.js`, `world_engine.js` ; intérieurs sans monstre suiveur + salle centrée ; `PauseMenu.syncShellMode()` dans `renderView()`, garde `floor >= 1` dans `startTower()`.

### État global & Feuille de route Phase 3A

- **Surveillance poids :** scan à chaque lot ; seuil critique `80 000 B`, vigilance `65 000 B`.
- **Phase 2B (`2B-1`→`2B-5` + Audit & Clôture) ✅ CLÔTURÉE.**
- **Coup de propre & Découpage modulaire :**
  - `Clean-1` ✅ Découpage Exploration (`world_biomes.js` + `world_biomes_ext.js`, `world_render_sprites.js` + `world_render.js`).
  - `Clean-2` ✅ Découpage Village & Combat : `village.js` (`63 889 B` → `village_render.js` `31 173 B` + `village.js` `63 383 B`) et `combat_engine.js` (`84 668 B` → `combat_engine.js` `35 245 B` + `combat_ai_end.js` `49 503 B`).
  - `Clean-3` ✅ Audit tri léger & validation pré-3A : 32/32 scripts ordonnés + Tailwind CDN, ponts `_WE` (63 clés), `_Village2DInternal`↔`Village2DRender` (24 props) et `combat_engine`↔`combat_ai_end` (0 chevauchement) 100 % intacts ; 0 doublon global, 0 règle CSS dupliquée, 0 erreur JS/HTML5, 0 alerte poids (`> 80 000 B`), SHA-256 `1582/1582` préservé.
- **Feuille de route Phase 3A — Refonte Graphique 16×16 (*Adventure Begins*, `< 400 Ko`) :**
  - `3A-1` ✅ Cadrage & Architecture 16×16 (`HISTORIQUE.md` §3.2).

---

## 5. Plan d'action avant Refonte Graphique (Phase 3A)
- **Phase C (`C1`–`C3`) ✅ CLÔTURÉE** (détails §6).
- **Phase D (`D1`–`D4c`) ✅ CLÔTURÉE** (prêt pour **Phase `3A-2`** : intégration tileset 16×16 *Adventure Begins*).


## 6. Historique des lots — Phase C
- **C3 — Village / intérieurs / exploration / moteur de carte :** ponts `_WE` (imports ⊂ exports + getters `session/canvas/ctx/rafId/rafToken/lastTime`), `_Village2DInternal` (32 propriétés lues, 0 manquante) et `TileAtlas`→`MapEngine.SpriteAtlas` (`defineTile/isReady/loadSheet/registerPalette` présents) vérifiés. Boucles : `createLoop` (jeton RAF + pause onglet caché), `mount()` Village appelle `stopLoop` avant remontage, `renderView()` Exploration détache `inputCtrl`/`loopCtrl` avant recréation, 0 `setTimeout` résiduel côté Village/intérieurs, `reset()` du contrôleur d'entrée purge timer/doigt/tap. Caméra mobile : `prepareCanvas` à chaque frame (Exploration/Village/intérieurs), `logicalH` borné `320..920`. Correctif : double tap tactile `map_engine.js`. Fichiers : `map_engine.js` (`65 719 B`), `SUIVI.md`.
- Contrôles C3 : `node --check` des 15 fichiers cibles, smoke test de chargement des 33 scripts dans l'ordre d'`index.html` (0 erreur, `_WE`/`Village2DRender`/`_Village2DInternal`/`MapEngine`/`MapRenderer`/`TileAtlas` présents, identique à C2), SHA-256 des inchangés, intégrité ZIP. Limite : pas de test sur appareil réel (tactile/orientation non exécutés).
- **C2 — Monstres / fiches / évolutions / sprites :** 258 IDs concordants, 774 noms S0/S1/S2 uniques, 1 548 variantes vérifiées. Sources sprites de repli après erreur et fallback SVG immédiat ; doublon Shiny des fiches parents supprimé. Sceaux et héritage inchangés. Fichiers : `monster_sprites.js`, `app_synthesis.js`, `SUIVI.md`.
- Contrôles : syntaxe JS, cohérence IDs/noms/stades, manifeste/assets, SHA-256 des fichiers inchangés et intégrité ZIP.
- **C1 — Interface / menus / modales / plein écran RPG :** états ARIA sécurisés, Escape limité aux modales dismissibles, fermeture modale avant `switchTab()`, ordre `z-[35]` < `z-40` préservé (`index.html`, `pause_menu.js`, `app_ui_shop.js`, `SUIVI.md`).

## 7. Lots correctifs transversaux (Phase D — pré-3A)
- **Lot D1 ✅ :** Unification rendu PNG réactif `.sa-mon-sprite-slot` (`monster_sprites.js`, `data_core.js`, `index.html`).
- **Lot D2 ✅ :** Calibrage mobile plein écran de l'écran de combat (`#combat-screen` flex `100%`, `.arena-stage-wrap` bornée `clamp(160px, 31dvh, 235px)`, ratio `440:276` + conversion clic `object-fit: contain` exacte dans `combat_ui.js`, `arena_canvas.js`, `index.html`).
- **Lot D3 ✅ :** Culling & viewport caméra dynamique mobile unifiés sur Exploration 2D & Tour d'Éveil (POIs, coffres, monstres, miniboss, prompts, badges flottants, minimap, `screenToTile`, `worldToScreen`, lumières radiales, vignette, nuages, particules, fondu) dans `world_render.js`, `world_render_sprites.js`, `world_engine.js`.
- **Lot D4a ✅ :** Scan Python statique du bloc **Données & Combat** (`data_core.js`, `data_monsters*.js`, `data_world.js`, `combat_*.js`, `arena_canvas.js`) croisé sur tout le projet : code très propre, 1 seul symbole mort 100 % certain supprimé (`getShopItemCost` dans `data_core.js`). 0 régression, 0 invariant touché, syntaxe JS OK.
- **Lot D4b ✅ :** Scan Python statique du bloc **Exploration, Village & UI** (`world_*.js`, `village*.js`, `map_*.js`, `app_*.js`, `index.html`) croisé sur tout le projet : 6 fonctions locales IIFE mortes supprimées (`drawRoundedRect` + `drawCompanion` dans `village_interiors.js`, `drawRoundedRectPath` + `drawCompanion` dans `village_render.js`, `getFollowerDiscoveryAlert` + `drawCompanionFollower` dans `world_render_sprites.js`) + 1 sélecteur CSS orphelin (`#village2d-shell` dans `index.html`). 0 régression, 0 pont `_WE`/`_Village2DInternal` touché, syntaxe OK.
- **Lot D4c ✅ (Clôture Phase D pré-3A) :** Audit global Python 100 % vert — `33/33` JS syntaxe OK & ordonnés dans `index.html`, `0` alerte poids (`> 80 000 B`, max `75 743 B`), invariants exacts (`258` espèces, `774` `EVO_NAMES` uniques, `215` recettes uniques, `38` `untameable`, `13` arbres, `7` régions, `9` Dojos = `102 PMa`, `1 548/1 548` PNG), ponts `_WE` (`60` exp / `0` manquant), `_Village2DInternal`↔`Village2DRender` (`28` props / `0` manquant) & `TileAtlas`↔`MapEngine`/`MapRenderer` intacts. Aucun fichier code modifié ; SHA-256 `1 583/1 583` préservé. **Phase D clôturée → prêt Phase 3A-2.**

---

## Archive Mini-Phase E (`E1`–`E6`) & Phase 3A (`3A-2` → `3A-Audit`) — Archivage Lot 3B-3

- **Mini-Phase E (`E1`–`E6`) ✅ CLÔTURÉE :** `E1` Déblocage Village (`PauseMenu.debugUnstuckToVillage()`), `E2` Cadrage Dojo & Enclos, `E3`/`E4b` UX Synthèse & Grimoire unifié, `E4`–`E6` HD pixel-art Scale2x `104×120` (`1 548` PNG) & agrandissement arène/carte.
- **Phase 3A (`3A-2` → `3A-Audit`) ✅ CLÔTURÉE :** `tile_atlas.js` (`389/389` clés mappées), `4` planches `assets/tiles/*.png`, raccordement Village Central `28×24`, `9` Intérieurs (`42/42` props, `9` PNJ), `7` Biomes + Tour + POI + Héros, audit transversal `33/33` JS `0` erreur.

---

## Archive Phases 3B, 3C & 3D-1→3D-2 (compacté depuis SUIVI.md lors de 3D-4)
## 5. Feuille de route active (Phase 3C clôturée ✅)
- **Phase 3B (`3B-1` → `3B-6`) ✅ CLÔTURÉE :** polish visuel Village/Intérieurs/Biomes, suppression des routes sous bâtiments, inversion Mairie `(11,8)` ↔ Tour d'Éveil `(11,2)` + sprite `96×96` flèche/cristal sans encoche, toits `synthesis`/`enclosure` fermés, portes extérieures alignées au pixel (`b.doorTiles`, `?v=3b6`) et refonte propreté des `9` intérieurs (`village_interiors.js` `76 473 B`) ; BFS Village `28×24` + `9/9` salles `100 %` connectés.
- **Phase 3C (`3C-1` → `3C-4`) ✅ CLÔTURÉE :** refonte visuelle complète des `8` biomes & Tour d'Éveil (escaliers/passages/POIs/coffres + `world.png?v=3c1`, sols/chemins organiques/liquides/ponts extraits dans `world_render_terrain.js`, murs/arbres/falaises/canopées/herbes hautes animées, ambiance/éclairages `BIOME_ATMOSPHERE` & 0 allocation chaude, audit Mode B 100 % vert).
- **Phase 3D-1 ✅ — Nettoyage & Polish Visuel du Village (`assets/tiles/village.png`, `tile_atlas.js`, `village_render.js`) :**
  - **Planche `assets/tiles/village.png` (`?v=3d1`, PNG-8 lossless `74` couleurs, palette d'origine 100 % conservée) :** pont `bridge` réorienté ouest-est raccordé sans couture, `tree` + `tree_canopy` fermés/arrondis sans coupe haute, `lantern` continu sans trou central, `campfire` détouré transparent sans bloc crème, `exit_gate` en pilier de pierre, `doormat` tissé net ; retraits des pixels d'herbe parasites dans les portes de `synthesis`/`enclosure`/`shop`, base `y=63` refermée et coins bas des bâtiments adoucis (`grass`/`path`/`plaza`/`water`/`tower` intacts).
  - **Rendu `village_render.js` :** eau de rivière animée (`4` frames sur base `village.water`) + berges arrondies, chemins & place pavée à transitions pixel-art `8` voisins (coins arrondis + bordure pierre), sous-bois continu sous les arbres périphériques, paillassons sans cadre bleu fluo permanent (halo doré à l'approche uniquement), sortie sud en piliers pierre + pilule compacte, ombres portées douces, étiquettes de bâtiments en pilules remontées en haut de toit, clôtures/panneaux harmonisés sur la palette `#483f3b`.
- **Phase 3D-1b ✅ — Pré-ajustements avant refonte Biomes :**
  - **Icône « déjà possédé » (`arena_canvas.js`) :** badge vectoriel émeraude `✓` affiché sur la carte de chaque ennemi dont l'espèce (`speciesId`) est actuellement présente dans `state.party` ou `state.reserve` ; disparaît automatiquement si le joueur ne possède plus l'espèce.
  - **Rareté matériaux régionaux / Plume du Griffon (`combat_ai_end.js`, `world_interactions.js`) :** combats normaux `25 %` (`×1–2`) → **`5 %` (`×1`)**, miniboss `100 % ×2` → **`35 % ×1`**, boss `×3` → **`×1`**, coffres normaux `35 %` → **`6 %`**, coffres de gardien `100 % ×2` → **`40 % ×1`**.
  - **Packs sources temporaires :** ajout de `_packs_sources/` (3 archives brutes) à supprimer après la refonte `3D-2` → `3D-9`.
- **Phase 3D-2 ✅ — Refonte visuelle complète de la Prairie des Débuts (`assets/tiles/world.png`, `tile_atlas.js`, `world_biomes.js`, `world_render_terrain.js`, `world_render_sprites.js`) :**
  - **Planche `assets/tiles/world.png` (`?v=3d2`, PNG-8 lossless `167` couleurs, lignes `y=16..143` 100 % bit-à-bit intactes) :** remplacement des `7` tuiles `world.prairie.*` (`floor`, `path`, `hazard`, `bridge`, `grass`, `wall`, `wall_canopy`) à partir d'`Adventure_Begins_OverworldTilesetPack1.0.1.zip` (`A1_Terrain_Cliffs`, `A2_Flora`, `AdventureBegins_A_Day`, `Animation_A_Day_1`) harmonisées sur la palette lumineuse du Village `3D-1` (`#95c52d`, `#f3edc8`, `#107f95`/`#09cad5`, `#ae7d1c`/`#d3a536`, `#264c31`/`#67914d`, contour `#483f3b`), avec détourage transparent propre sur `bridge`, `grass`, `wall` et `wall_canopy`.
  - **Rendu terrain `world_render_terrain.js` & sprites `world_render_sprites.js` :** ajout du helper `drawAtlasTile` (zéro allocation) et branchement effectif des tuiles `world.prairie.*` (fallback procédural conservé) — sol herbeux avec macro-variations lumineuses douces et micro-détails discrets (lisibilité monstres/objets préservée), chemins organiques `8` voisins clippés sur `world.prairie.path` + bordure terre/herbe douce, eau de rivière animée `4` temps sur base `world.prairie.hazard` + berges herbe/sable, pont bois `world.prairie.bridge` orienté N-S / E-O avec seuils de raccordement aux berges et piliers, arbres/canopées 2.5D et herbes hautes animées au passage du joueur ; palettes `prairie` harmonisées (`tile_atlas.js`, `world_biomes.js`, `world_render_terrain.js`, `world_render_sprites.js`). `_packs_sources/` conservé intact.
- **Phase 3D-3 ✅ — Refonte visuelle complète de la Forêt Sombre (`world_render_walls.js`, `world_render_sprites.js`, `world_render_terrain.js`, `index.html`, `assets/tiles/world.png`, `tile_atlas.js`, `world_biomes.js`) :**
  - **Garde-fou poids (découpage préalable 0 régression) :** extraction du rendu murs/canopées/herbes hautes (`WALL_BIOME_PALETTES`, `GRASS_BIOME_PALETTES`, `drawWallCastShadow` → `drawTallGrassForegroundBiome`) dans **`world_render_walls.js`** (`window._WE._wallHelpers`), lié dans `index.html` entre `world_render_terrain.js` et `world_render_sprites.js` ; `world_render_sprites.js` repasse de `79 506 B` à `~43 Ko`, tous les fichiers code `< 80 000 B`.
  - **Planche `assets/tiles/world.png` (`?v=3d3`, PNG-8 lossless `172` couleurs, toutes les autres lignes `y≠16..31` 100 % bit-à-bit intactes) :** remplacement des `7` tuiles `world.foret.*` (`floor`, `path`, `hazard`, `bridge`, `grass`, `wall`, `wall_canopy`) issues d'`Adventure_Begins_OverworldTilesetPack1.0.1.zip` (`A1_Terrain_Cliffs`, `A2_Flora`, `Animation_C_Night_1`) pour un sous-bois dense, humide et lisible (`#1f4530`/`#173625`, `#6f533a`/`#463120`, `#1a594d`/`#2c7a64`, pont bois moussu détouré, fougères transparentes, conifères/canopées 2.5D détourés).
  - **Rendu `world_render_terrain.js` & `world_render_walls.js` :** branchement effectif de `world.foret.*` (repli procédural intact) — sol moussu avec nappes d'ombre douces et micro-détails sous-bois lisibles, chemins organiques `8` voisins clippés + liserés moussus, marais animé `4` temps + nénuphars pixel-art + berges moussues, pont bois moussu orienté N-S / E-O raccordé avec seuils/piliers, conifères/canopées 2.5D et fougères animées au passage du joueur ; palettes `foret` harmonisées (`tile_atlas.js`, `world_biomes.js`, `world_render_terrain.js`, `world_render_walls.js`). `_packs_sources/` intact.
- **Prochaine étape (`3D-4`) :** refonte visuelle du **Volcan** (`volcan`) à partir des packs dans `_packs_sources/`.

---

## Archive Phases 3D-4 & 3D-5 (compacté depuis SUIVI.md lors de 3D-8)
- **Phase 3D-4 ✅ — Refonte visuelle complète du Volcan (`assets/tiles/world.png`, `tile_atlas.js`, `world_biomes.js`, `world_render_terrain.js`, `world_render_walls.js`) :**
  - **Planche `assets/tiles/world.png` (`?v=3d4`, PNG-8 lossless `170` couleurs, toutes les lignes `y≠32..47` 100 % bit-à-bit intactes) :** remplacement des `7` tuiles `world.volcan.*` (`floor`, `path`, `hazard`, `bridge`, `grass`, `wall`, `wall_canopy`) sur `y=32` à partir de `Cave_A.png` (`Adventure Inside 1.1.zip`) et des bases vagues/pont/touffes (`Adventure_Begins_OverworldTilesetPack1.0.1.zip`) — sol basalte sombre lisible (`#291a1b`/`#1e1314`), dalles cendrées (`#685e59`/`#8c8179`), lave incandescente (`#991b11`→`#fef08a`), pont fer/basalte vertical détouré (`32` px transparents + rivets braise), cendres/herbes braises transparentes, falaise basaltique 2.5D fissurée + corniche `wall_canopy` détourée (`y=10..15` transparent).
  - **Rendu `world_render_terrain.js` & `world_render_walls.js` :** branchement effectif de `world.volcan.*` (repli procédural conservé) — sol basalte à nappes d'ombre douces + fissures/braises discrètes, chemins `8` voisins clippés + galets basaltiques, lave animée `4` temps + bulles + berges basaltiques 2.5D, pont fer/basalte orienté N-S / E-O raccordé (seuils/piliers braise), falaises/corniches 2.5D et touffes cendres/braises animées au passage du joueur ; palettes `volcan` harmonisées (`tile_atlas.js`, `world_biomes.js`, `world_render_terrain.js`, `world_render_walls.js`). `_packs_sources/` intact.
- **Phase 3D-5 ✅ — Refonte visuelle complète du Glacier (`assets/tiles/world.png`, `tile_atlas.js`, `world_biomes.js`, `world_render_terrain.js`, `world_render_walls.js`) :**
  - **Planche `assets/tiles/world.png` (`?v=3d5`, PNG-8 lossless `179` couleurs, toutes les lignes `y≠48..63` 100 % bit-à-bit intactes) :** remplacement des `7` tuiles `world.glacier.*` (`floor`, `path`, `hazard`, `bridge`, `grass`, `wall`, `wall_canopy`) sur `y=48` — sol neige/givre mat contrasté (`#8cb1cf`/`#779dbc`/`#a8cae3`), dalles glacées (`#d8edfa`/`#b4d4ec`/`#5c84a8`), eau glaciale (`#0c3f66`→`#dcf5ff`), pont givré vertical détouré (`32` px transparents `x=0/15` + rivets cristal `#5fd4ff`), cristaux/herbes givrées transparentes (`51` px transparents), falaise de glace 2.5D fissurée + corniche `wall_canopy` détourée (`y=10..15` transparents).
  - **Rendu `world_render_terrain.js` & `world_render_walls.js` :** branchement effectif de `world.glacier.*` (repli procédural conservé) — sol neige/givre à nappes douces + congères/cristaux/fissures discrets, chemins `8` voisins clippés + liserés givrés, eau glaciale animée `4` temps + reflets obliques + berges givrées 2.5D, pont givré N-S/E-O raccordé (seuils/piliers givrés), falaises/corniches 2.5D et touffes cristallines animées au passage du joueur ; palettes `glacier` harmonisées (`tile_atlas.js`, `world_biomes.js`, `world_render_terrain.js`, `world_render_walls.js`). `_packs_sources/` intact.

## Phase 3D-6 & 3D-7 — Ruines Anciennes & Sanctuaire Doré (archivés lors de 3D-9)
- **Phase 3D-6 ✅ — Refonte visuelle complète des Ruines Anciennes (`assets/tiles/world.png`, `tile_atlas.js`, `world_biomes.js`, `world_render_terrain.js`, `world_render_walls.js`) :**
  - **Planche `assets/tiles/world.png` (`?v=3d6`, PNG-8 lossless `180` couleurs, toutes les lignes `y≠80..95` 100 % bit-à-bit intactes) :** remplacement des `7` tuiles `world.ruines.*` (`floor`, `path`, `hazard`, `bridge`, `grass`, `wall`, `wall_canopy`) sur `y=80` à partir de `B2_Plains_Ruins.png` (`Adventure_Begins_OverworldTilesetPack1.0.1.zip`) et des gabarits détourés — sol pierre ancienne ardoise/violette (`#241c38`/`#2d2346`/`#1b142b`), dalles runiques gravées (`#5e468a`/`#8a70bd`/`#3b285e`), gouffre arcanique (`#100924`→`#c084fc`), pont runique vertical détouré (`32` px transparents `x=0/15` + rivets `#e879f9`), ronces/cristaux arcaniques transparents (`51` px transparents + éclats `#38bdf8`), mur/colonnes de ruines 2.5D à rune gravée + corniche `wall_canopy` détourée (`y=10..15` transparents).
  - **Rendu `world_render_terrain.js` & `world_render_walls.js` :** branchement effectif de `world.ruines.*` (repli procédural conservé) — sol pierre ancienne à nappes douces + dalles brisées/lichen/runes discrets, chemins `8` voisins clippés + éclats runiques, gouffre arcanique animé `4` temps + volutes/braises + berges 2.5D, pont runique N-S/E-O raccordé (seuils/piliers runiques), murs/corniches 2.5D et ronces/cristaux animés au passage du joueur ; palettes `ruines` harmonisées (`tile_atlas.js`, `world_biomes.js`, `world_render_terrain.js`, `world_render_walls.js`). `_packs_sources/` intact.
- **Phase 3D-7 ✅ — Refonte visuelle complète du Sanctuaire Doré (`assets/tiles/world.png`, `tile_atlas.js`, `world_biomes.js`, `world_render_terrain.js`, `world_render_walls.js`) :**
  - **Planche `assets/tiles/world.png` (`?v=3d7`, PNG-8 lossless `177` couleurs, toutes les lignes `y≠96..111` 100 % bit-à-bit intactes) :** remplacement des `7` tuiles `world.sanctuaire.*` (`floor`, `path`, `hazard`, `bridge`, `grass`, `wall`, `wall_canopy`) sur `y=96` à partir de `CastleTown_A.png` (`(0,6)` dalles gravées, `(13,6)` colonnes cannelées), `B3_Desert.png` (`(6,4)` grain grès/marbre) et des gabarits détourés — sol marbre/grès sombre chaleureux (`#382a16`/`#47361c`/`#291e0f`), dalles dorées gravées (`#d49b24`/`#f5ce5c`/`#8c5a12`), bassin d'eau sacrée turquoise/or (`#0b4f6c`→`#38bdf8` + `#fef08a`), pont doré vertical détouré (`32` px transparents `x=0/15` + rivets `#fef08a`), roseaux/herbes dorées transparentes (`51` px transparents + touches `#86efac`), mur/colonnes de temple 2.5D à joyau solaire + corniche `wall_canopy` détourée (`y=10..15` transparents).
  - **Rendu `world_render_terrain.js` & `world_render_walls.js` :** branchement effectif de `world.sanctuaire.*` (repli procédural conservé) — sol marbre/grès à nappes douces + veines dorées/poussière solaire discrètes, chemins `8` voisins clippés + liserés dorés, eau sacrée animée `4` temps + caustiques or/turquoise + berges 2.5D, pont doré N-S/E-O raccordé (seuils/piliers dorés), murs/colonnes/corniches 2.5D et roseaux dorés animés au passage du joueur ; palettes `sanctuaire` harmonisées (`tile_atlas.js`, `world_biomes.js`, `world_render_terrain.js`, `world_render_walls.js`). `_packs_sources/` intact.

---

## Archive Phase 3D-8 & 3D-9 (compactée depuis SUIVI.md)

- **Phase 3D-8 ✅ — Refonte visuelle complète de l'Abîme (`assets/tiles/world.png`, `tile_atlas.js`, `world_biomes.js`, `world_render_terrain.js`, `world_render_walls.js`) :**
  - **Planche `assets/tiles/world.png` (`?v=3d8`, PNG-8 lossless `180` couleurs, toutes les lignes `y≠64..79` 100 % bit-à-bit intactes) :** remplacement des `7` tuiles `world.abime.*` (`floor`, `path`, `hazard`, `bridge`, `grass`, `wall`, `wall_canopy`) sur `y=64` à partir de `Cave_B.png` (`(1,22)` grain obsidienne), `CastleTown_B.png` (`(13,6)` dalles gravées symétriques) et des gabarits détourés — sol obsidienne sombre mat (`#150814`/`#1e0d1d`/`#2a1329`), dalles cramoisies/pourpres gravées (`#4a0b23`/`#7d1438`/`#b82552`), faille abyssale (`#08020a`→`#f43f5e`), pont obsidienne vertical détouré (`32` px transparents `x=0/15` + rivets `#fb7185`), ronces/épines cramoisies transparentes (`51` px transparents + touches `#c084fc`), falaise obsidienne 2.5D fissurée + corniche `wall_canopy` détourée (`110` px transparents, `y=10..15`).
  - **Rendu `world_render_terrain.js` & `world_render_walls.js` :** branchement effectif de `world.abime.*` (repli procédural conservé) — sol obsidienne à nappes douces + fissures/éclats discrets, chemins `8` voisins clippés + liserés cramoisis, vide abyssal animé `4` temps + braises + berges 2.5D, pont obsidienne N-S/E-O raccordé (seuils/piliers cramoisis), falaises/corniches 2.5D et ronces animées au passage du joueur ; palettes `abime` harmonisées (`tile_atlas.js`, `world_biomes.js`, `world_render_terrain.js`, `world_render_walls.js`). Compactage `3D-4`..`3D-5` dans `HISTORIQUE.md` ; `_packs_sources/` intact.
- **Phase 3D-9 ✅ — Refonte visuelle complète de la Tour d'Éveil & nettoyage final (`assets/tiles/world.png`, `tile_atlas.js`, `world_biomes.js`, `world_render_terrain.js`, `world_render_walls.js`) :**
  - **Planche `assets/tiles/world.png` (`?v=3d9`, PNG-8 lossless `183` couleurs, toutes les lignes `y≠112..127` 100 % bit-à-bit intactes) :** remplacement des `7` tuiles `world.tower.*` (`floor`, `path`, `hazard`, `bridge`, `grass`, `wall`, `wall_canopy`) sur `y=112` à partir de `CastleTown_A_Night.png` (`(1,1)` grain pierre astrale), `CastleTown_B_Night.png` (`(13,6)` dalles gravées symétriques) et des gabarits détourés — sol pierre astrale sombre mat (`#0e0c21`/`#151230`/`#1e1a42`), dalles gravées indigo (`#211c4d`/`#312c70`/`#4b4699`), gouffre astral (`#05040d`→`#818cf8`), pont astral vertical détouré (`32` px transparents `x=0/15`, rambardes `#f5b942` + rivets `#38bdf8`), cristaux/touffes astrales transparentes (`51` px transparents + touches `#fde68a`), mur/pilier de citadelle astrale 2.5D à corniche dorée et gemme cyan + corniche `wall_canopy` détourée (`110` px transparents, `y=10..15`).
  - **Rendu `world_render_terrain.js` & `world_render_walls.js` :** branchement effectif de `world.tower.*` (repli procédural conservé) — sol astral à nappes douces + dalles runiques/poussière stellaire, chemins `8` voisins clippés, gouffre astral animé `4` temps + étoiles scintillantes + berges 2.5D, pont astral N-S/E-O raccordé (seuils/piliers `#fde68a`/`#38bdf8`), murs/corniches 2.5D et touffes astrales animées au passage du joueur ; palettes `tower` harmonisées (`tile_atlas.js`, `world_biomes.js`, `world_render_terrain.js`, `world_render_walls.js`).
  - **Nettoyage & archivage :** suppression définitive des `3` archives temporaires `_packs_sources/` (`1 590` entrées finales) ; compactage `3D-6`..`3D-7` dans `HISTORIQUE.md`.

---

## Archive — Phase 3D & Correctifs V8.0 (déplacés depuis SUIVI.md)

- **Phase 3D-1 / 3D-1b ✅ :** polish Village (`village.png?v=3d1`, eau 4 temps, chemins 8 voisins, portes/paillassons) + icône « déjà possédé » (`arena_canvas.js`) + rareté matériaux régionaux (`5 %`/`35 %`/`6 %`/`40 %`) + `_packs_sources/` temporaires.
- **Phases 3D-2 & 3D-3 ✅ — Prairie (`?v=3d2`) & Forêt Sombre (`?v=3d3`) :** `14` tuiles `world.{prairie,foret}.*` (`y=0..31`), extraction `world_render_walls.js` et branchements terrain/murs.
- **Phases 3D-4 & 3D-5 ✅ — Volcan (`?v=3d4`) & Glacier (`?v=3d5`) :** `14` tuiles `world.{volcan,glacier}.*` (`y=32..63`), branchements terrain/murs et harmonisation palettes.
- **Phases 3D-6 & 3D-7 ✅ — Ruines Anciennes (`?v=3d6`) & Sanctuaire Doré (`?v=3d7`) :** `14` tuiles `world.{ruines,sanctuaire}.*` (`y=80..111`), branchements terrain/murs et harmonisation palettes.
- **Phases 3D-8 & 3D-9 ✅ — Abîme (`?v=3d8`) & Tour d'Éveil (`?v=3d9`) + nettoyage `_packs_sources/` :** `14` tuiles `world.{abime,tower}.*` (`y=64..79` & `112..127`), branchements terrain/murs, palettes harmonisées et suppression des `3` archives sources.
- **Phase 3D-Audit ✅ CLÔTURÉE (Mode B) :** audit transversal `3D-1`→`3D-9` **100 % vert** — `1 590` entrées, `0` `_packs_sources/`, `0` fichier >= `80 000 B` (vigilance `index.html` `79 104 B`, `village_interiors.js` `76 473 B`, `app_adventure_team.js` `75 743 B`), `world.png` (`128×144`, PNG-8 `183` coul., `8/8` biomes × `7` tuiles + `8` communes valides, `0` semi-transparence), `village.png` (`384×176`, PNG-8 `75` coul., `20/20` clés), ponts `window._WE` / `_terrainHelpers` / `_wallHelpers` / `_renderHelpers` / `Village2DRender` sans erreur d'ordre de chargement, `8/8` fallbacks procéduraux intacts, icône « déjà possédé » (`arena_canvas.js`) sécurisée, `35/35` JS syntaxe lexicale OK.
- **Correctif Aventure — Respawn patrouilles au changement d'étage ✅ (`world_gen.js`, `world_engine.js`) :**
  - `world_gen.js` : ajout et export `window._WE.respawnSectorPatrols(zone, sectorData, opts)` regénérant jusqu'à `8` nouvelles patrouilles fraîches (table pondérée du secteur, bornes de niveau, Shiny, rareté métal `6 %–8 %`) à distance sûre de l'arrivée (`> 5` cases de `avoidX/avoidY`, `> 4` cases départ/boss, `>= 3.5` passages, `>= 2.5` miniboss vivant, hors coffres/POI, atteignables via `findPath`).
  - `world_engine.js` : branchement dans `transitionToSector` et `teleportToSectorDirect` dès qu'on revient sur un secteur déjà mis en cache (`wasCached`), en préservant intacts `grid`, coffres, POI, Miniboss et Boss.
- **Équilibrage Combat — Jauge Collective ✅ (`combat_engine.js`, `combat_ui.js`) :**
  - **Charge ~2,2× plus lente :** gains réduits (`combat_engine.js` : action bonus `15→6`, attaque `10/18→4/8`, skill off. `8/16`/cible → `4/7` + `+1`/cible supp., soin `12→5`, buff `10→4`, tension `12→5`, défense `8→4`, coup reçu `6→3` ou `2` en AOE ; `combat_ui.js` : dressage `25/10→12/5` ; bonus Évo I/II intacts).
  - **Effets ajustés (`combat_ui.js`) :** `crit` (Assaut Critique : 100 % crit sans Tension bonus), `bastion` (Rempart Collectif : soin `40 %` retiré → pur buff `DEF +45 %` équipe, cap `1.8`), `tamer` (Appel du Dompteur : `x1,5` via `combat.tamerScoutTurn` sans impacter Viande Tendre `x2`).
- **Équilibrage Aventure — Retrait soins carte & rareté Ensembles régionaux ✅ (`world_gen.js`, `world_interactions.js`, `combat_ai_end.js`, `app_ui_shop.js`) :**
  - **Gestion PV/PM sur carte :** suppression de `spring` (`🌿 Source de Vitalité`, `+40 % PV/PM`) de `poiCatalog` (`world_gen.js`, `targetPoiCount = 2` → Stèle + Autel uniquement) et neutralisation de `poi.type === "spring"` dans `world_interactions.js` (Fontaine Astrale de la Tour d'Éveil intacte).
  - **Rareté stricte des `7` Ensembles régionaux (`REGION_ICONIC_EQUIPMENT`) :** retrait complet des coffres normaux (`8 % → 0 %`), du Coffre du Gardien (`35 % → 0 %`, `world_gen.js`) et de la Boutique (`app_ui_shop.js` : onglet `⚔️ Équip.` supprimé → boutique `3` rayons Objets/Parchemins/Reliques + blocage dans `buyItem`). Obtention exclusive : **`100 %` garanti au 1er kill du Boss de région**, puis (uniquement une fois ce Boss déjà vaincu dans `state.clearedZoneBosses`) **`10 %` en revanche Boss** et **`5 %` sur victoire Miniboss de secteur** (`combat_ai_end.js`).

---

## Archive — Chantier Visuel Monstres : Étape 1 (Pilote) & Étape 2 (Lots 01 → 10)

> *Archivé depuis `SUIVI.md` lors de la passe d'hygiène `3E-1` (compactage `< 14 000 B`).*

### Avancement Chantier Visuel Monstres — Étape 1 & Étape 2 (Lot 01)
- **Étape 1 (Pilote) validée :** Format natif **`104×120 px`** (compatibilité 100 % moteur sans aucune modification JS/HTML), **contour natif seul** (sans ajout 1 px), normalisation Pillow (auto-crop unifié `idle + attack` par stade, alignement sol, progression monotone `s0 < s1 < s2`, agrandissement `Scale2x` si `≥ 1,85×` sinon `Nearest Neighbor`, zéro flou, compression PNG-8 indexée sans perte `mode=P`).
- **Étape 2 — Lot 01 appliqué (`lot_01/` — 1/10 lots) :**
  - **26 lignées / 156 PNG** remplacés dans `assets/monsters/` (`Abyss_Crab` → `Boulder_Den`).
  - **Fichiers JS/HTML/tiles :** 0 fichier modifié (copie binaire intégrale).
  - **Vérification dimensions & frames :** 156/156 identiques au moteur actuel (`728×120`, `832×120`, `936×120`), 0 anomalie, 0 pixel rogné sur `attack`.
  - **Poids Lot 01 :** 249.7 Ko → 433.7 Ko (PNG-8 sans perte).
  - **Planche contact générée :** `lot_01_planche_controle_26lignees.png`.
- **Lot 02 appliqué (`lot_02/` — 2/10 lots) :**
  - **26 lignées / 156 PNG** remplacés dans `assets/monsters/` (`Box_Bot` → `Desert_Camel`).
  - **Fichiers JS/HTML/tiles :** 0 fichier modifié (copie binaire intégrale vérifiée SHA-256).
  - **Vérification dimensions, frames & format :** 156/156 identiques au moteur actuel (`104×120 px`/frame, `mode=P` PNG-8 sans perte, transparence index 0), progression strictement monotone `s0 < s1 < s2` sur 26/26 lignées, 0 anomalie, 0 pixel rogné sur `idle` et `attack`.
  - **Poids Lot 02 :** 242.3 Ko → 425.6 Ko (PNG-8 sans perte).
  - **Lignées plates/larges notées pour l'Étape 3 (Exceptions) :**
    - Prioritaires (`s2 < 60 %` car ratio très large) : `bubble_whale` (36%/43%/49%), `cyclops_octo` (40%/48%/54%), `comet_kit` (43%/52%/59%).
    - Secondaires (bridées en largeur `uW = 102 px`, `s2 = 60–62 %`) : `box_bot` (44%/53%/60%), `desert_camel` (45%/53%/60%), `burrow_bear` (46%/54%/62%), `candle_trio` (46%/54%/62%).
  - **Planche contact générée :** `lot_02_planche_controle.png`.
- **Lot 03 appliqué (`lot_03/` — 3/10 lots) :**
  - **26 lignées / 156 PNG** remplacés dans `assets/monsters/` (`Digger_Mole` → `Frost_Cat`).
  - **Fichiers JS/HTML/tiles :** 0 fichier modifié (copie binaire intégrale vérifiée SHA-256).
  - **Vérification dimensions, frames & format :** 156/156 identiques au moteur actuel (`104×120 px`/frame, `mode=P` PNG-8 sans perte, transparence index 0), progression strictement monotone `s0 < s1 < s2` sur 26/26 lignées, 0 anomalie, 0 pixel rogné sur `idle` et `attack`.
  - **Poids Lot 03 :** 262.9 Ko → 453.3 Ko (PNG-8 sans perte).
  - **Lignées plates/larges ou volantes notées pour l'Étape 3 (Exceptions) :**
    - Prioritaires (`s2 < 60 %` car ratio très large) : `drill_mole` (41%/49%/57%), `dusk_bat` (39%/48%/54%), `dusk_whale` (40%/48%/54%), `ember_bear` (44%/52%/59%).
    - Secondaires (bridées en largeur `uW = 102 px`, `s2 = 62–65 %`) : `digger_mole` (47%/56%/64%), `dream_grub` (48%/57%/65%), `ember_hedgehog` (46%/55%/62%), `ember_puff` (39%/46%/64%).
    - Volants/flottants (`yB_idle < 110`, à contrôler au sol en E3) : `dream_moth` (yB=107), `dusk_bat` (yB=106), `eye_wraith` (yB=107), `fang_bat` (yB=108), `flame_spirit` (yB=105).
  - **Planche contact générée :** `lot_03_planche_controle.png`.
- **Lot 04 appliqué (`lot_04/` — 4/10 lots) :**
  - **26 lignées / 156 PNG** remplacés dans `assets/monsters/` (`Frost_Imp` → `Helm_Crab`).
  - **Fichiers JS/HTML/tiles :** 0 fichier modifié (copie binaire intégrale vérifiée SHA-256).
  - **Vérification dimensions, frames & format :** 156/156 identiques au moteur actuel (`104×120 px`/frame, `mode=P` PNG-8 sans perte, transparence index 0), progression strictement monotone `s0 < s1 < s2` sur 26/26 lignées, 0 anomalie, 0 pixel rogné sur `idle` et `attack`.
  - **Poids Lot 04 :** 262.2 Ko → 451.8 Ko (PNG-8 sans perte).
  - **Lignées plates/larges ou volantes notées pour l'Étape 3 (Exceptions) :**
    - Prioritaires (`s2 < 60 %` car ratio très large) : `grin_shark` (39%/46%/56%), `glacier_beast` (42%/50%/57%).
    - Secondaires (bridées en largeur `uW = 102 px`, `s2 = 60–65 %`) : `frost_stego` (45%/53%/60%), `giant_bloom` (48%/57%/65%), `glow_bug` (48%/57%/65%), `griffin` (48%/57%/65%).
    - Volants/flottants (`yB_idle < 110`, à contrôler au sol en E3) : `frost_wisp` (yB=107/107/107), `gold_fish` (yB=106/105 en s0/s1, 117 en s2).
  - **Planche contact générée :** `lot_04_planche_controle.png`.
- **Lot 05 appliqué (`lot_05/` — 5/10 lots) :**
  - **26 lignées / 156 PNG** remplacés dans `assets/monsters/` (`Hex_Cat` → `Leaf_Witch`).
  - **Fichiers JS/HTML/tiles :** 0 fichier modifié (copie binaire intégrale vérifiée SHA-256).
  - **Vérification dimensions, frames & format :** 156/156 identiques au moteur actuel (`104×120 px`/frame, `mode=P` PNG-8 sans perte, transparence index 0), progression strictement monotone `s0 < s1 < s2` sur 26/26 lignées, 0 anomalie, 0 pixel rogné sur `idle` et `attack`.
  - **Poids Lot 05 :** 263.1 Ko → 447.3 Ko (PNG-8 sans perte).
  - **Lignées plates/larges ou volantes notées pour l'Étape 3 (Exceptions) :**
    - Prioritaires (`s2 < 60 %` car ratio très large) : `horn_beetle` (35/46/53%), `jelly_squid` (38/49/58%), `lantern_bug` (34/43/51%).
    - Secondaires (bridées en largeur `uW = 102 px`, `s2 = 60–65 %`) : `hex_cat` (42/55/66%), `ice_block` (41/54/63%), `leaf_beetle` (42/54/64%).
    - Volants/flottants (`yB_idle < 110`, à contrôler au sol en E3) : `imp_lord` (yB=109/108/107), `jelly_squid` (yB=109/109/109), `leaf_parrot` (yB=105/105/107).
  - **Planche contact générée :** `lot_05_planche_controle.png`.
- **Lot 06 appliqué (`lot_06/` — 6/10 lots) :**
  - **26 lignées / 156 PNG** remplacés dans `assets/monsters/` (`Lilac_Octo` → `Petal_Bloom`).
  - **Fichiers JS/HTML/tiles :** 0 fichier modifié (copie binaire intégrale vérifiée SHA-256).
  - **Vérification dimensions, frames & format :** 156/156 identiques au moteur actuel (`104×120 px`/frame, `mode=P` PNG-8 sans perte, transparence index 0), progression strictement monotone `s0 < s1 < s2` sur 26/26 lignées, 0 anomalie, 0 pixel rogné sur `idle` et `attack`.
  - **Poids Lot 06 :** 248.0 Ko → 432.1 Ko (PNG-8 sans perte).
  - **Lignées plates/larges ou volantes notées pour l'Étape 3 (Exceptions) :**
    - Prioritaires (`s2 < 60 %` car ratio très large) : `lilac_octo` (33/43/53%), `mech_golem` (36/47/56%), `miner_crab` (38/50/59%), `moss_frog` (33/43/52%), `pearl_serpent` (33/43/52%).
    - Secondaires (bridées en largeur `uW = 102 px`, `s2 = 62–66 %`) : `mane_hound` (36/46/62%), `moss_drake` (41/52/64%), `moss_golem` (42/54/64%), `lily_toad` (42/56/66%).
    - Volants/flottants (`yB_idle < 110`, à contrôler au sol en E3) : `lilac_octo` (yB=109/108/109), `mage_ghost` (yB=106/105/108), `pearl_serpent` (yB=109/109/110).
  - **Planche contact générée :** `lot_06_planche_controle.png`.
- **Lot 07 appliqué (`lot_07/` — 7/10 lots) :**
  - **26 lignées / 156 PNG** remplacés dans `assets/monsters/` (`Petal_Fairy` → `River_Newt`).
  - **Fichiers JS/HTML/tiles :** 0 fichier modifié (copie binaire intégrale vérifiée SHA-256).
  - **Vérification dimensions, frames & format :** 156/156 identiques au moteur actuel (`104×120 px`/frame, `mode=P` PNG-8 sans perte, transparence index 0), progression strictement monotone `s0 < s1 < s2` sur 26/26 lignées, 0 anomalie, 0 pixel rogné sur `idle` et `attack`.
  - **Poids Lot 07 :** 239.5 Ko → 427.6 Ko (PNG-8 sans perte).
  - **Lignées plates/larges ou volantes notées pour l'Étape 3 (Exceptions) :**
    - Prioritaires (`s2 < 60 %` car ratio très large) : `pink_octo` (38/48/57%), `pixie_puff` (38/50/59%), `reef_puffer` (36/47/55%).
    - Secondaires (bridées en largeur `uW = 102 px`, `s2 = 60–67 %`) : `pirate_crab` (41/53/62%), `polka_cap` (43/57/67%), `prism_beast` (43/57/67%), `purple_bull` (40/52/62%), `reef_shark` (42/54/64%), `ribbon_fox` (42/55/65%).
    - Volants/flottants (`yB_idle < 110`, à contrôler au sol en E3) : `petal_fairy` (yB=109/107/105), `petal_sprite` (yB=107/106/107), `phantom_flame` (yB=107/107/108), `pink_octo` (yB=109/109/109), `rain_cloud` (yB=106/107/107), `reef_puffer` (yB=108/109/110), `reef_shark` (yB=109/108/108).
  - **Planche contact générée :** `lot_07_planche_controle.png`.
- **Lot 08 appliqué (`lot_08/` — 8/10 lots) :**
  - **26 lignées / 156 PNG** remplacés dans `assets/monsters/` (`Rock_Pile` → `Snowman`).
  - **Fichiers JS/HTML/tiles :** 0 fichier modifié (copie binaire intégrale vérifiée SHA-256).
  - **Vérification dimensions, frames & format :** 156/156 identiques au moteur actuel (`104×120 px`/frame, `mode=P` PNG-8 sans perte, transparence index 0), progression strictement monotone `s0 < s1 < s2` sur 26/26 lignées, 0 anomalie, 0 pixel rogné sur `idle` et `attack`.
  - **Poids Lot 08 :** 246.1 Ko → 428.4 Ko (PNG-8 sans perte).
  - **Lignées plates/larges ou volantes notées pour l'Étape 3 (Exceptions) :**
    - Prioritaires (`s2 < 60 %` car ratio très large) : `rock_pile` (38/48/57%), `ruby_fish` (31/40/51%), `shell_brute` (37/48/56%), `sky_dolphin` (37/48/57%).
    - Secondaires (bridées en largeur `uW = 102 px`, `s2 = 60–67 %`) : `rock_rhino` (43/57/67%), `rose_ogre` (42/54/64%), `sand_tiger` (39/51/60%), `sand_worm` (43/57/67%), `shadow_wolf` (38/49/64%), `shield_owl` (42/55/65%), `snow_hare` (39/51/60%), `snow_puff` (42/54/68%).
    - Volants/flottants (`yB_idle < 110`, à contrôler au sol en E3) : `rose_parrot` (yB=108/108/105), `ruby_fish` (yB=109/108/109), `sand_genie` (yB=110/109/105), `sea_serpent` (yB=107/107/106), `sky_dolphin` (yB=110/109/107).
  - **Planche contact générée :** `lot_08_planche_controle.png`.
- **Lot 09 appliqué (`lot_09/` — 9/10 lots) :**
  - **25 lignées / 150 PNG** remplacés dans `assets/monsters/` (`Solar_Eye` → `Swirl_Snail`).
  - **Fichiers JS/HTML/tiles :** 0 fichier modifié (copie binaire intégrale vérifiée SHA-256).
  - **Vérification dimensions, frames & format :** 150/150 identiques au moteur actuel (`104×120 px`/frame, `mode=P` PNG-8 sans perte, transparence index 0), progression strictement monotone `s0 < s1 < s2` sur 25/25 lignées, 0 anomalie, 0 pixel rogné sur `idle` et `attack`.
  - **Poids Lot 09 :** 234.2 Ko → 411.8 Ko (PNG-8 sans perte).
  - **Lignées plates/larges ou volantes notées pour l'Étape 3 (Exceptions) :**
    - Prioritaires (`s2 < 60 %` car ratio très large) : `spider_mech` (33/42/50%), `spike_puffer` (33/43/52%), `spike_slug` (31/40/48%).
    - Secondaires (bridées en largeur `uW = 102 px`, `s2 = 60–68 %`) : `spell_book` (42/54/63%), `spore_jelly` (43/57/68%), `steel_brute` (41/53/63%), `stone_kid` (43/56/67%), `stone_slug` (42/56/68%).
    - Volants/flottants (`yB_idle < 110`, à contrôler au sol en E3) : `solar_eye` (yB=107/106/108), `soul_flame` (yB=106/107/105), `spell_book` (yB=108/107/107), `spike_puffer` (yB=108/108/109), `star_sprite` (yB=107/107/107), `storm_cloud` (yB=109/108/106), `storm_wraith` (yB=108/107/107), `sun_bird` (yB=107/106/106).
  - **Planche contact générée :** `lot_09_planche_controle.png`.
- **Lot 10 appliqué (`lot_10/` — 10/10 lots — CLÔTURE ÉTAPE 2) :**
  - **25 lignées / 150 PNG** remplacés dans `assets/monsters/` (`Tank_Bot` → `Yeti_Cub`).
  - **Fichiers JS/HTML/tiles :** 0 fichier modifié (copie binaire intégrale vérifiée SHA-256).
  - **Vérification dimensions, frames & format :** 150/150 identiques au moteur actuel (`104×120 px`/frame, `mode=P` PNG-8 sans perte, transparence index 0), progression strictement monotone `s0 < s1 < s2` sur 25/25 lignées, 0 anomalie, 0 pixel rogné sur `idle` et `attack`.
  - **Poids Lot 10 :** 233.8 Ko → 413.7 Ko (PNG-8 sans perte).
  - **Lignées plates/larges ou volantes notées pour l'Étape 3 (Exceptions) :**
    - Prioritaires (`s2 < 60 %` car ratio très large) : `tank_bot` (36/47/55%), `tar_slime` (34/43/59%), `thunder_wolf` (38/50/59%), `woolly_ram` (37/48/56%).
    - Secondaires (bridées en largeur `uW = 102 px`, `s2 = 60–67 %`) : `toxic_beast` (39/51/60%), `volt_fox` (43/56/67%), `wave_lizard` (36/47/62%), `yeti_cub` (39/51/60%).
    - Volants/flottants (`yB_idle < 110`, à contrôler au sol en E3) : `thunder_puff` (yB=106/107/108), `thunderhead` (yB=106/108/106), `watcher_eye` (yB=104/105/107), `wave_lizard` (yB=117/107/117), `wing_fairy` (yB=107/106/107), `witch_ghost` (yB=107/107/105).
  - **Planche contact générée :** `lot_10_planche_controle.png`.
- **Bilan Étape 2 complète :** **258/258 lignées (774 formes, 1 548/1 548 PNG)** normalisées en `104×120 px` (`mode=P`, contour natif, `Scale2x`/NN, zéro flou, 0 régression code).
- **Prochaine étape :** Passer à l'**Étape 3 (Exceptions)** pour ajuster au cas par cas les lignées prioritaires plates/larges et les créatures volantes/flottantes listées sur les lots 01 → 10, puis **Étape 4** (vérification rendu Canvas/Bestiaire).

---

## Archive Biome 4 — Désert des Mirages (v70 → v72)

- **v70 ✅ (Biome 4 — Désert des Mirages, Étape A : Intégration Option B 8 Régions + Topologie 8 Zones `Z0..Z7`) :**
  - **Option B (`8` Régions jouables) :** insertion de `desert` (*Désert des Mirages*, `reqDojo: 1`, `lvRange: [17, 21]`, Boss `sand_tiger` niv. `24 +3`, `20` espèces désertiques natives, `stele_desert_mirages` rang `D/C`) en position 4 de `ADVENTURE_ZONES` avec recalage harmonieux `volcan` (`21–25`), `glacier` (`26–31`), `ruines` (`32–39`), `sanctuaire` (`41–56`). **`258/258` espèces obtenables**, `7` Ensembles régionaux intacts (stock Forge dédupliqué dans `app_hq.js`), Carte du Monde SVG dynamique 8 régions + bannière Désert (`app_adventure_team.js` maintenu à `77,8 Ko`).
  - **Socle Audio/UI/Rendu complet :** gamme `phrygian` (`audio.js`), arène ambrée (`arena_canvas.js`), vents de sable doré (`map_renderer.js`), palette/atmosphère/berges d'oasis/pontons (`tile_atlas.js`, `world_biomes.js`, `world_render*.js`).
  - **Topologie `biome_desert.js` (`8` zones `Z0..Z7` en double boucle, BFS `8/8` `100 %`, boussole fidèle, passages 2-cases) :** `Z0` Porte des Dunes (`44×44`, camp, mesa→`Z2`) · `Z1` Oasis (`34×34`, Relais→`Z7`) · `Z2` Caverne (`28×28`) · `Z3` Grand Erg (`44×44`) · `Z4` Canyon (`32×32`) · `Z5` Vallée des Rois (`36×36`, camp `7,15`) · `Z6` Temple Solaire (`26×26`, Boss `sand_tiger`) · `Z7` Relais (`22×22`).
- **v71 ✅ (Biome 4 — Désert des Mirages, Étape B : Terrain, Eau d'Oasis, Falaises 3D & Végétation FDR/FD) :**
  - **Planches PNG-8 sans perte (`0` px `#ee1c24`)** dans `assets/tiles/fdr/` : `fd_desert.png`, `fd_desert_ground.png`, `fd_desert_water.png`, `fd_desert_anim.png` + `370` clés `d4.*` dans `tile_atlas.js`.
  - **Atlas & Rendu (`tile_atlas.js` `33,3 Ko` + `biome_desert_render.js` `66,8 Ko`, relié dans `index.html`) :** `8` renderers `Z0..Z7` (`skipWallCastShadow: true`), dunes/pistes autotilées, eau d'oasis animée 4 frames + cascades `Z4`, pontons `+5 px`, falaises 3D continues (`Z0/Z4/Z5`), végétation/props triés en Y.
- **v72 ✅ (Biome 4 — Désert des Mirages, Étape C : Bâtiments, Intérieur Relais, Caverne des Sables & Temple Solaire Boss) :**
  - **Planche PNG-8 sans perte** `assets/tiles/fdr/fd_desert_houses.png` (`7.8 Ko`, `30` couleurs, `0` pixel `#ee1c24`, `max_diff = 0`) + `139` clés `d4b.*` vérifiées au pixel dans `tile_atlas.js` (`fd_desert_houses`, `fdr_dungeon`, `fdr_caves`, `fdr_interior`).
  - **Module `biome_desert_buildings.js` (`52.2 Ko` ≤ `65 Ko`, `window._WE.DESERT_BUILDINGS`, relié après `biome_desert_render.js`) :** porche Caverne `Z0` + souterrain `Z2`, Relais en adobe `Z1` (`[20..27×5..10]`) + intérieur `Z7`, Colonnade `Z3`, Obélisques `Z5` et Temple Solaire `Z6` (`[10..23×6..20]`, Boss `sand_tiger` en `20,13`). Alignement `8/8` vérifié.


## Archive condensée depuis SUIVI.md (lors de v75ab)
- **Passe Corrections Biome 3 Marais — `v75q→v75x` ✅ :** Promontoire `Z0` (`v75q→v75u`), Grotte `Z2` (`v75v`), Grande Falaise & Cascades `Z4` (`v75w`) + **`v75x` Raccords Falaise & Source des Cascades `Z4`** (`biome_marais.js`, `biome_marais_render.js`, `biome_marais_buildings.js`) : raccords plateau/paroi `Z4` sans fentes (`abutsHigher`), berge Nord dégagée, source 3 étages. **`v75y` Source Z4 & Hautes Herbes Marais** (`biome_marais_buildings.js`, `biome_marais_render.js`) : source `Z4` clippée par tuile (`r=2..5`, raccords exacts `±22/18/13`→`±29/27/24`, zéro trait noir central ni double alpha/recouvrement rochers) et hautes herbes Marais alignées Forêt/Prairie (tuile `m3.tgrass_em` ancrée sans saut/fente, `drawMarshTallGrassFg` en brins organiques sans bloc rectangulaire opaque sur le joueur). **`v75z` Rochers Cryptes `Z2`/`Z5`** (`biome_marais.js`, `biome_marais_buildings.js`) : en `Z2` (*Crypte des Vases*), les 2 rochers collés dans la paroi Nord (`(8,4)` et `(20,4)`) sont recalés sur sol dégagé (`(9,5)` et `(16,5)`, BFS OK) ; en `Z5` (*Crypte du Sanctuaire*), suppression des rochers incrustés dans les angles de murs de `drawBossCryptWallTile`.
