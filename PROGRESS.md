# Journal de reprise


## Import de Genesis · 0.1.0-alpha.1

Le dépôt officiel est [JamesGuisgand/JGI-Exogenesis](https://github.com/JamesGuisgand/JGI-Exogenesis). Cet instantané est issu des sources de la distribution originale. Son identifiant Git d’archive est `c672387a96a309a03c7f3866886aeb4eae1c5948`. Les commits publics d’import sont datés de la publication. Les références d’archive identifient la provenance et ne sont pas des liens vers les commits publics.

Les 30 tests moteur sont passés. La compilation a reproduit le HTML original à l’octet près. Les essais Chromium à 1 440 px et à 390 px en émulation tactile, y compris la PWA hors connexion, ont réussi. [Rapport des essais](verification/publication-0.1.0-alpha.1.txt) · [Empreintes des livrables](verification/SHA256SUMS-0.1.0-alpha.1).

Pour reconstruire depuis Git avec Node.js 24, exécuter `npm ci`, `npm test` puis `npm run build`. Les fichiers compilés et les bundles Git des distributions sont exclus de l’arbre de sources. Les mentions de fichiers fournis dans le ZIP concernent la distribution originale. Voir [AGENTS.md](AGENTS.md) avant toute contribution.

Étape suivante prévue après les trois imports, préparer la V0.4 dans develop. Aucune fusion ultérieure dans main sans confirmation.
