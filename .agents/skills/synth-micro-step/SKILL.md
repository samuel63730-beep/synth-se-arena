---
name: synth-micro-step
description: >-
  Use this skill whenever implementing a biome micro-step (A1, A2, B1, B2, B3, C1, C2),
  a visual polish pass, or any gameplay/world update in Synthèse Arena to follow the
  anti-saturation workflow, automated checks, SUIVI.md update, and safe live publication.
---

# Synthèse Arena — Procédure d'une Micro-Étape

## 1. Préparation (lecture minimale)

1. Lire `SUIVI.md` pour identifier la version active (ex. `v75ah`) et la micro-étape à réaliser (ex. `v76a`).
2. Lancer `python3 scripts/check_project.py` pour connaître les fichiers proches du plafond `80 000 B`.
3. N'ouvrir que les 1–2 fichiers directement concernés par la micro-étape. Ne jamais ouvrir `HISTORIQUE.md` ni lister tout `assets/`.

## 2. Gabarit des 6 micro-étapes d'un biome (Glacier 10 zones, Ruines 11, Sanctuaire 12)

Respecter **1 seule micro-étape par conversation** (`≤ 25–30 Ko` de code généré) :

- **`A1` (Data `Z0..Z4` + squelette `biome_<x>.js`, `≤ 30 Ko`, 0 PNG)** : métadonnées de toutes les zones du biome, builders `Z0..Z4`, passages/collisions/POI/coffres/miniboss, liaison `CONNECTED_BIOMES.<x>`, déclaration dans `index.html`.
- **`A2` (Data `Z5..Zmax` + vérification connectivité `N/N`, `+25–30 Ko`, 0 PNG)** : compléter les zones restantes (splitter dans `biome_<x>_ext.js` si le fichier risque de dépasser `65 Ko`) et vérifier via Node que les `N` zones sont toutes atteignables depuis `Z0` (BFS `N/N`).
- **`B1` (Images + Atlas uniquement, 0 rendu)** : activer la skill **`synth-tileset-export`** pour exporter les seuls PNG manquants et créer `biome_<x>_atlas.js` (`≤ 15 Ko`).
- **`B2` (Rendu Socle `biome_<x>_render.js`, `≤ 35 Ko`)** : sols, liquides animés, falaises, routes, ponts, branchement `BIOME_RENDERERS`.
- **`B3` (Rendu Décors `biome_<x>_render.js`, `+20–25 Ko`, total `≤ 68 Ko`)** : rochers, flore/cristaux, ambiance, particules, POI/coffres.
- **`C1` (Structures extérieures & grottes `biome_<x>_buildings.js`, `≤ 30 Ko`)**.
- **`C2` (Intérieurs + Sanctuaire Boss + Audit complet `N/N`, `+20–25 Ko`, total `≤ 60 Ko`)**.

## 3. Contrôles obligatoires avant mise en ligne

1. Exécuter `python3 scripts/check_project.py` → doit afficher **`OK`** (code de sortie `0`).
2. Si la micro-étape ajoute ou modifie des cartes (`biome_*.js`), exécuter un contrôle Node rapide vérifiant :
   - aucune erreur au chargement/build de chaque zone,
   - tous les passages `T_PASSAGE` pointent vers une zone et des coordonnées marchables,
   - toutes les zones du biome sont joignables en parcours en largeur (`N/N`).
3. Si un fichier dépasse `80 000 B`, le découper avant de commiter.

## 4. Clôture, mise à jour mémoire & publication sur `main`

1. Mettre à jour `SUIVI.md` :
   - Bandeau **Version en ligne active** avec le nouveau numéro (`v76a`, etc.).
   - État actuel (ajout concis de l'étape réalisée) et prochaine micro-étape.
   - Ligne de vigilance `65–80 Ko` (copiée depuis `python3 scripts/check_project.py --vigilance`).
   - Vérifier que `SUIVI.md` reste **`≤ 14 000` octets** (sinon archiver les anciens détails terminés dans `HISTORIQUE.md`).
2. Relancer `python3 scripts/check_project.py` (`0` erreur).
3. Commiter, tagger et publier sur `origin/main` :
   ```bash
   git add -A
   git commit -m "<version>: <résumé concis>"
   git tag -f <version>
   git push origin main --tags
   ```
4. Répondre à l'utilisateur en suivant strictement la section **6** de `AGENTS.md` (français simple, zéro jargon technique, modèle conseillé, message prêt à copier-coller pour la conversation suivante).
