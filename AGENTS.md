# JGI Exogenesis — Règles permanentes de développement

Ces règles s’appliquent à toute mission, à toute branche et à toutes les versions futures du projet.

## Au début de chaque mission

1. Lire intégralement, dans cet ordre, [AGENTS.md](AGENTS.md), [README.md](README.md), [CHANGELOG.md](CHANGELOG.md), [ROADMAP.md](ROADMAP.md) et [PROGRESS.md](PROGRESS.md). Consulter également BUGS.md et TODO.md avant de reprendre le travail.
2. Utiliser exclusivement le dépôt [JamesGuisgand/JGI-Exogenesis](https://github.com/JamesGuisgand/JGI-Exogenesis), source officielle du projet. Ne jamais consulter ni modifier un autre dépôt GitHub. Vérifier les destinations de lecture et d’écriture de `origin` avant tout échange. Ne pas énumérer les autres dépôts du compte.
3. Vérifier `git status --short --branch`. Préserver le travail local et les modifications non validées. Récupérer la dernière version avant chaque développement avec `git fetch origin --tags`. Mettre à jour la branche concernée par avance rapide lorsque possible, puis relire les documents modifiés en amont. Vérifier à nouveau les tests de référence.
4. Si le dépôt est vide, inaccessible ou si les historiques divergent, documenter la situation. Ne jamais écraser une branche ni reconstruire le projet depuis zéro sans autorisation. L’import initial des versions historiques nécessite une mission explicite.

## Branches, commits et publications

- Réserver `main` aux versions validées. Demander et obtenir une confirmation explicite avant chaque fusion dans `main`. Ne pas contourner cette confirmation par un envoi direct ou une fusion automatique.
- Utiliser `develop` pour les travaux en cours. Créer à partir de `develop` à jour une branche distincte `feature/<nom-court>` pour chaque évolution majeure. Réintégrer les évolutions testées dans `develop`.
- Créer des commits réguliers, explicites et cohérents. Regrouper les changements par objectif. Examiner les fichiers indexés et exécuter les tests avant chaque commit, y compris documentaire. Corriger les échecs avant de valider.
- Maintenir README.md, CHANGELOG.md et ROADMAP.md à jour. Consigner les changements en attente dans une section non publiée.
- Ne jamais effectuer de force-push, y compris avec `--force-with-lease`. Ne jamais supprimer l’historique Git, réécrire l’historique partagé, déplacer ou supprimer un tag publié. Corriger par un nouveau commit.
- Respecter SemVer, y compris pour les préversions telles que `0.3.0-alpha.1`. Créer un tag Git `v<version>` sur le commit validé de chaque version publiée. Ne pas publier automatiquement. Vérifier la branche et les références envoyées, sans envoi global des branches ni des tags.
- Ne jamais publier de données confidentielles. Contrôler notamment les différences indexées, archives, historiques à importer, journaux, fichiers locaux, identifiants, jetons et clés de signature. Utiliser des données fictives pour les démonstrations.
- Respecter la licence AGPL-3.0 du projet (`AGPL-3.0-only`). Conserver les mentions, les licences des ressources et l’accès au code source correspondant. Préserver la gratuité, le fonctionnement hors connexion et l’indépendance des services commerciaux.

## Continuité du développement

Après chaque étape importante et avant une interruption prévisible, notamment en cas de limite d’utilisation, mettre à jour PROGRESS.md. Indiquer la date, la branche, le dernier commit connu, le travail effectué, les fichiers en cours, les tests réellement exécutés et leurs résultats, les hypothèses, les blocages et la prochaine action prioritaire.

Enregistrer les modifications disponibles sur la branche de développement lorsque possible. Pour une évolution majeure, conserver les travaux en cours sur sa branche `feature/` jusqu’à validation. Exécuter les tests avant le commit de reprise. Si le commit ou la synchronisation sont impossibles, conserver les fichiers locaux et indiquer précisément ce qui reste à enregistrer ou à envoyer. À la reprise, comparer l’état réel avec PROGRESS.md avant de poursuivre.

## Contrôles techniques du projet

- Utiliser Node.js 24 et `npm ci` pour installer les dépendances. Exécuter `npm test` avant chaque commit et `npm run build` pour contrôler la compilation. Modifier les sources TypeScript, jamais le HTML compilé.
- Préserver les campagnes, les calendriers, les sauvegardes historiques, les démos V0.2 utilisées comme jeux d’essai, le tag `v0.2.1` et les tests de non-régression. Documenter et tester chaque migration. Conserver les contrôles de la dernière milliseconde et de la file de fret.
- Vérifier la reprise hors connexion et la conservation des éléments. Les grammes planétaires sont des chaînes décimales. Utiliser `external` pour les échanges et rejouer `node tests/centuries.mjs` pour les changements du moteur concernés.
- Documenter les sources par recette. Distinguer observations, résultats calculés, hypothèses et technologies spéculatives. Conserver les anciens modèles dans `docs/`. Ne pas anticiper la V2 ou la V3 sans mission correspondante.
- Pour les vues et les livraisons, servir `dist/` sur le port 8144 et exécuter `node tests/web.mjs` avec `CHROMIUM` pointant sur le navigateur. Vérifier la PWA hors réseau, la suite moteur complète et la reconstruction depuis les sources, y compris depuis `history.bundle` lorsque fourni. Ne déclarer que les vérifications effectivement réalisées.
V0.4 en préparation • Contrôler les bilans par ville et les réservoirs planétaires séparément.
V0.4 • Tester également les 72 cellules, les quatre missions et les projections isolées. Exécuter node tests/bench4.mjs pour toute modification de performances.
0.4.1 • Rejouer tests/iris.mjs, tests/profiles.mjs et tests/calibrate.mjs. Ne pas modifier les grilles générées sans scripts/relief.py et les contrôles de provenance.

0.5 • Rejouer node tests/render.mjs et node tests/harvest.mjs avec les contrôles V0.4.1. Respecter les bilans documentés dans SCIENCE.md.
