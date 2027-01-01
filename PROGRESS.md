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

## 07 • V0.2.1
Reprise du bundle 92776c5 et comparaison du HTML avec le ZIP. 57 tests moteur de référence, HTML 1440 et PWA 390 hors réseau réussis. Garde des lots interrompus, plafond de production électrique minimal et stock d’ouverture. Les arrivées à quai saturé restent en transit et la saturation est journalisée. Les clés des seuils et historiques sont sauvegardées. Trois nouvelles régressions passent. Le worker embarqué est à vérifier dans la compilation finale.

## 08 • Moteur V0.3
BigInt en grammes sérialisés en chaînes décimales, conversion explicite kg et t, Dalton, PV=nRT, atmosphère artificielle lunaire sans pression déduite. Capture, routage, ventilation, respiration et pertes scénarisées. 76 tests réussis, dont les anciennes campagnes. Simulation de 200 × 365 jours, contrôles annuels des masses et de la sauvegarde. L’ajout d’un habitat faisait chuter durablement la pression, désormais l’appoint de N₂ débite le magasin local. Prochaine étape : écrans et validation navigateur.

## 09 • Consultation, pilotage et démonstrations
Les cinq vues Atmosphère, les circuits par produit, les seuils locaux et le halo sont reliés au moteur. Les quatre sauvegardes passent un aller-retour et une reprise simulée. La réserve martienne est stable à 120 habitants, ce que contrôle le test avec le flux réel. 80 tests moteur, HTML 1 440 px et PWA 390 px tactile hors connexion, y compris injection de 1 g vérifiée dans le stockage. La synchronisation Android passe. Le téléchargement de Gradle échoue avant compilation. Prochaine étape de livraison, vérifier la reconstruction du ZIP et du dépôt.

## 10 • Validation alpha 1
Le fichier de référence V0.2 et le dépôt provenant de son archive ont été contrôlés avant modification. Le tag v0.2.1 précède le modèle v3. Les journaux de verification/ incluent les 57 tests de départ, 80 tests actuels, 1 752 000 lots de campagne martienne sur 200 années de 365 jours, les scénarios tactiles et l'erreur réseau de Gradle. Les quatre nouveaux JSON ont été importés dans les deux navigateurs de test. Chaque année du test long vérifie le bilan extérieur et un aller-retour JSON. La suite à exécuter sur appareil physique est détaillée dans TODO.md. Les lois de perte, la physiologie et le planificateur restent exploratoires.


## Import de Atmospheric Genesis · 0.3.0-alpha.1

Le dépôt officiel est [JamesGuisgand/JGI-Exogenesis](https://github.com/JamesGuisgand/JGI-Exogenesis). Cet instantané est issu des sources de la distribution originale. Son identifiant Git d’archive est `23d0efbd3a9686d1cd0f5cbea6dcd5934a5542d9`. Les commits publics d’import sont datés de la publication. Les références d’archive identifient la provenance et ne sont pas des liens vers les commits publics.

Les 80 tests moteur sont passés. La compilation a reproduit le HTML original à l’octet près. Les essais Chromium à 1 440 px et à 390 px en émulation tactile, y compris la PWA hors connexion, ont réussi. [Rapport des essais](verification/publication-0.3.0-alpha.1.txt) · [Empreintes des livrables](verification/SHA256SUMS-0.3.0-alpha.1).

Pour reconstruire depuis Git avec Node.js 24, exécuter `npm ci`, `npm test` puis `npm run build`. Les fichiers compilés et les bundles Git des distributions sont exclus de l’arbre de sources. Les mentions de fichiers fournis dans le ZIP concernent la distribution originale. Voir [AGENTS.md](AGENTS.md) avant toute contribution.

Étape suivante prévue après les trois imports, préparer la V0.4 dans develop. Aucune fusion ultérieure dans main sans confirmation.

## 13 • 19 décembre 2026 · feature/v0.4-climate-genesis
Base develop 40a9447 vérifiée par API et identité des 157 blobs, transport Git direct bloqué par TLS. 80 tests, build, Chromium bureau et tactile hors ligne OK. 200 années en 63,889 s sur le serveur. Correction des prélèvements mutualisés, des rejets et du filtre infini dans life, factory, atmosphere et save. Tests pilot sur la pause horaire et l'isolation. Prochaine étape, maillage et bilan radiatif. Support clinique et puissance restent simplifiés.
Étapes 2–5 • climate.ts, engine, save et tests. Maillage, énergie, eau, migration v4. Flux naturels isolés des injections dans les contrôles V0.3. Suite industrialisation.

Étapes 6–7 et 10 • missions, buildings, factory, atmosphere et engine. Digue, dôme et pompe associés au réseau existant. Tests des quatre victoires et du risque côtier. Suite interface et laboratoire.

## 26 décembre 2026 • Climate Genesis alpha

Étapes 8–12. Globe, ClimatePanel, forecast et projection.worker, tests web et bench4, version 0.4.0-alpha.1. Versions 2400 migrées au schéma 4. 98 tests moteur et contrôle de 200 années martiennes. Le rechargement rapide du globe pouvait terminer le décodage après démontage, désormais protégé. Rapports dans docs. Android bloqué par le téléchargement Gradle. Reprendre par les essais sur appareil et la validation énergétique multi-saison, voir BUGS et TODO.

## 26 décembre 2026 • V0.4.1 en cours
feature/v0.4.1-climate-stabilization depuis develop 4041a6c, arbre local cf62aced vérifié. Référence 98/98, build OK, 500 sites sur 720 h en 1998 ms. Git direct échoue sur TLS, accès authentifié via API. Prochaine étape, tutoriel sur une sauvegarde séparée. Limites observées dans forecast (décennie isolée), relief procédural et maillage fixe.
Étape 2a • IRIS, 27 étapes en dix chapitres. Deux solutions de crise validées avec sauvegarde après chaque étape. Audit Chromium hors ligne et 200 ans OK. Suite, interface de guidage et essais tactiles.
Étape 2b • menu, IRIS bilingue, diagnostic et reprise. Chromium fichier autonome, parcours par boutons des 27 étapes à 1440 et 390 px, quiz erroné et rechargement OK. Calibration de référence via tests/calibrate.mjs. Suite hydrologie, essais des profils et distribution.
Étapes 4 et 5 • intégration de trois grilles altimétriques dérivées avec sources vérifiées, D8, niveau océanique partagé. Tests des 84 configurations et calibration dans tests/profiles.mjs et tests/calibrate.mjs. Suite projections, Android et emballage.
Étapes 6–8 • depuis 13522eb, projection longue cumulative, seuils réglables, mini-expérience de fusion, découverte, scripts et documentation. Tests navigateur 1440 et 390 OK, PWA hors ligne OK, 84 cas de profils OK, dix démos relues, 200 ans OK. Capacitor sync OK, compilation interrompue au téléchargement Gradle, SDK Android absent. Reprendre par validation Windows et Android physique. Aucune publication dans main.

01/01/2027 • feature/v0.5-biosphere-genesis depuis develop 9fc9677. Cahier validé comme cible de travail, lot A. 104 tests de référence réussis, profils rejoués. Git HTTPS local bloqué par TLS, synchronisation via connecteur. Suite : serre et bilan des repas.

01/01/2027 • Lot B après 6ea74a8. Schéma 5, serre partagée, filtre, repas et exercice sur le moteur. 114/114 tests et build réussis. Suite intégrer les écrans et vérifier hors ligne.

01/01/2027 • feature/v0.5-biosphere-genesis, après f53e259. Lot C partiel. Biosphere.tsx, foodPlan.ts, sauvegardes et tutoriel, deux démos et guide docs/Biosphere.md. 117 tests et 28 rendus statiques OK, compilation web et cap sync OK. Chromium local absent, serveur inaccessible au navigateur distant. Prochaine action, recette interactive puis validation sur téléphone avant intégration. Lot D en attente.
