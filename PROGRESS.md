# Journal de reprise
## 01 • Référence
Les deux fichiers de la bibliothèque sont identiques octet pour octet aux livrables précédents. Archive extraite et versionnée sous v0.1.0-alpha.1 avec le HTML et dist. Avant modifications, 30 tests passent, HTML 1440 px et PWA 390 px hors ligne également. Le moteur simule la pression comme une consigne, les ventes minières sont forfaitaires, les stocks communs. Préserver la branche historique et créer la comptabilité 2400.

## 02 • Lots et transport
Trois campagnes 2400 ajoutées. Lots horaires en grammes et puissance partagée, stocks par colonie, priorités, batterie, fret et six routes. 19 recettes, fractions d’oxydes hypothétiques. Premier essai de pénurie corrigé après observation de la batterie : le délestage de MOXIE garde de quoi alimenter l’habitat une heure de plus. Vérifier la migration avant connexion de l’interface. Les coûts, créneaux et stocks ne sont pas des prévisions.

## 03 • Compatibilité
Les quatre démos V1 retrouvent leur calendrier. Sauvegardes V2 avec campagnes, types de sites et travaux à clés stables. Original conservé dans .original. Les 47 tests passent, dont réimport avec fret et recherches, et refus d’un fichier invalide. Les scénarios historiques restent en économie classique. Prochaine étape : interface industrielle, validation sur navigateur, laboratoire.

## 04 • Interface
Écran Industrie, laboratoire, marché, ateliers, réglages, prévisions et demos accessibles. Compilation Vite et essai du HTML local (1440 px), de la PWA hors réseau (390 px), de la saisie de commande, du changement de priorité et de l’import V1 réussis. Labo déconnecté de la partie. Les horaires sont des lots discrets, la grille est partagée. Reste à vérifier les combinaisons de modes et le démarrage en mode démontré.

## 05 • Modes et régression
Les 36 combinaisons monde × profil économique × science atteignent la victoire dans un test automatisé. En mode démontré la Lune commence avec extraction de glace et électrolyse, car la séparation idéale des oxydes est prospective. Les autres profils conservent leurs chaînes minérales. Mode simplifié à conversion complète. 51 tests validés à cette étape. Les livraisons bloquées sont à retester avec plusieurs pas après une libération manuelle de capacité.

## 06 • Distribution 0.2.0-alpha.1
57 tests moteur passent. Les deux essais Chromium passent sur ordinateur et en émulation tactile, avec navigation clavier, passage hors ligne, achat puis réception et import de l’ancienne démonstration. La limite réelle à 1 h 30 avec retour 24 heures après ne laisse passer qu’un seul lot. Vite a compilé la PWA et le fichier autonome. Capacitor 7 a synchronisé le projet Android. L’essai Gradle a échoué dès le téléchargement, SDK absent. Les documents distinguent les conversions idéales des résultats expérimentaux. La prochaine étape est la vérification Android, puis la stabilisation des stocks et des pressions partielles. Voir BUGS.md et TODO.md.


## Import de Industrial Genesis · 0.2.0-alpha.1

Le dépôt officiel est [JamesGuisgand/JGI-Exogenesis](https://github.com/JamesGuisgand/JGI-Exogenesis). Cet instantané est issu des sources de la distribution originale. Son identifiant Git d’archive est `92776c5390f0c43876c6de5f27ea947dc7707df2`. Les commits publics d’import sont datés de la publication. Les références d’archive identifient la provenance et ne sont pas des liens vers les commits publics.

Les 57 tests moteur sont passés. La compilation a reproduit le HTML original à l’octet près. Les essais Chromium à 1 440 px et à 390 px en émulation tactile, y compris la PWA hors connexion, ont réussi. [Rapport des essais](verification/publication-0.2.0-alpha.1.txt) · [Empreintes des livrables](verification/SHA256SUMS-0.2.0-alpha.1).

Pour reconstruire depuis Git avec Node.js 24, exécuter `npm ci`, `npm test` puis `npm run build`. Les fichiers compilés et les bundles Git des distributions sont exclus de l’arbre de sources. Les mentions de fichiers fournis dans le ZIP concernent la distribution originale. Voir [AGENTS.md](AGENTS.md) avant toute contribution.

Étape suivante prévue après les trois imports, préparer la V0.4 dans develop. Aucune fusion ultérieure dans main sans confirmation.
