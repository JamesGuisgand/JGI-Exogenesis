# Contribuer
Exécuter npm ci, npm test et npm run build avec Node 24. Les contributions originales suivent AGPL-3.0-only. Documenter les sources et les droits des médias. Tester un rechargement au milieu d’un calcul. Ne pas réordonner les tableaux référencés par les sauvegardes sans migration.

- Planète. Ajouter une entrée à worlds dans src/data.ts, puis les deux WebP id.webp et id-h.webp. Utiliser terrain.py pour générer un relief inédit. Ajouter le rayon aux éventuels calculs physiques et définir explicitement les objectifs dans goals. Ne pas déduire une atmosphère de la texture.
- Scénario. Ajouter une ligne avec un identifiant de terrain existant, un départ UTC, une mission et un indice initial. Mettre à jour la sélection d’incident dans events.ts et les tests de victoire. Les règles spécifiques de cette alpha utilisent encore certains indices numériques.
- Technologie. Ajouter à src/tech.ts un triplet nom, indice du parent ou −1, principe. Garder les parents avant les enfants. Un travail de recherche est encodé par le complément binaire de son indice.
- Installation. Ajouter un tuple à src/buildings.ts, une icône dans pics et les effets spécifiques dans economy.ts. Tester à puissance négative et stock nul.
- Événement. Modifier hazard dans src/events.ts à une frontière horaire. Utiliser g.t, jamais Date.now ou Math.random. Sauvegarder la durée restante et tester le passage hors ligne.
- Traduction. Les chaînes suivent français|anglais et les noms identiques ont une seule version. Pour une troisième langue, remplacer en par un indice dans App, étendre tr, le sélecteur et les libellés, vérifier les retours à la ligne à 360 px.
- Sauvegarde. Incrémenter v dans initial, ajouter une étape à restore, garder une fixture et vérifier lecture, export et relecture.

## Complément industriel
Créer les marchandises avec une clé immuable dans goods. Ajouter les espèces dans atoms et renseigner les nombres d’atomes. Pour chaque réaction, fournir deux côtés en coefficients molaires et un nombre de moles par lot. Une recette de traitement physique sans molécule référencée est définie en grammes. Une incohérence de masse lève une erreur à l’import du catalogue. Renseigner les sources, la validité, la maturité, le coût et les limites. Utiliser des lots dont la conversion produit des grammes entiers dans tous les profils. Ajouter les types de sites après les neuf historiques et définir leur identifiant dans buildings.ts. Ne pas déplacer les mesures sans migration. Tester les recettes, la visibilité par mode, les stocks vides, la saturation d’un seul sous-produit, le manque de puissance et un redémarrage.


## Contributions sur GitHub

Lire [AGENTS.md](AGENTS.md). Proposer les changements dans develop, avec une branche feature/ dédiée pour chaque évolution majeure. Joindre les résultats de tests et mettre à jour le journal de reprise.
