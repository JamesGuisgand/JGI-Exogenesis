# JGI Exogenesis · 0.1.0-alpha.1

## Import de Genesis · 0.1.0-alpha.1

Le dépôt officiel est [JamesGuisgand/JGI-Exogenesis](https://github.com/JamesGuisgand/JGI-Exogenesis). Cet instantané est issu des sources de la distribution originale. Son identifiant Git d’archive est `c672387a96a309a03c7f3866886aeb4eae1c5948`. Les commits publics d’import sont datés de la publication. Les références d’archive identifient la provenance et ne sont pas des liens vers les commits publics.

Les 30 tests moteur sont passés. La compilation a reproduit le HTML original à l’octet près. Les essais Chromium à 1 440 px et à 390 px en émulation tactile, y compris la PWA hors connexion, ont réussi. [Rapport des essais](verification/publication-0.1.0-alpha.1.txt) · [Empreintes des livrables](verification/SHA256SUMS-0.1.0-alpha.1).

Pour reconstruire depuis Git avec Node.js 24, exécuter `npm ci`, `npm test` puis `npm run build`. Les fichiers compilés et les bundles Git des distributions sont exclus de l’arbre de sources. Les mentions de fichiers fournis dans le ZIP concernent la distribution originale. Voir [AGENTS.md](AGENTS.md) avant toute contribution.


Jeu de gestion planétaire libre en français et anglais. Aucun compte, publicité, paiement ou appel à un service de jeu. Code AGPL-3.0-only. Le projet est une première alpha jouable. La V1 scientifique est à construire.

## Jouer
Pour essayer directement le jeu sur ordinateur, ouvrir Exogenesis.html dans un navigateur moderne autorisant le stockage local. Les règles de stockage file:// dépendent du navigateur. Pour smartphone et installation hors ligne, privilégier la PWA.

L’interface démarre sur Mars. Archives ouvre les quatre scénarios et les trois profils. La roue dentée donne accès à la langue, au rendu réduit et à la température en kelvins. Tourner la sphère par glissement, zoomer par pincement, cliquer sur une balise pour gérer sa ville. Le viseur recentre la colonie active. Les cartes de minerais et de température sont des indices fictifs dérivés du relief.

Pour une première partie, suivre GAME_DESIGN.md. Les panneaux Construction et Recherche proposent une prévision à 24 h, calculée sans pause programmée sur une copie. Le temps continue dans les menus sauf en pause. Les dates internes sont UTC. Les échéances réelles sont saisies en heure locale puis enregistrées comme instants absolus. Les seuils de pression sont en Pa, le tableau de bord affiche des kPa.

**Essai immédiat de la pause**. Dans Archives, importer demos/Mars.json. La partie est en pause, la station de gaz est déjà construite et la règle est armée. Dans Temps, avancer de 1 jour. Vérifier 04:30 et 55 125 Pa dans les statistiques. L’avance manuelle fonctionne même en pause. Reprendre pour poursuivre. La Lune et les deux Terres ont aussi leurs exemples. L’import crée une nouvelle partie.

## Développement et tests
Node.js 24 et npm. Depuis le répertoire extrait, exécuter les commandes suivantes.

```sh
npm ci
npm test
npm run dev
npm run build
npx vite preview
```

Le build crée dist/ et Exogenesis.html. Le serveur de développement et la prévisualisation sont deux commandes persistantes à utiliser séparément. Python avec numpy, scipy et Pillow n’est nécessaire que pour recréer les textures par python terrain.py. Pour régénérer les sauvegardes, lancer node demos/create.mjs.

Pour rejouer les essais navigateur après compilation, lancer python3 -m http.server 8144 --directory dist dans un terminal puis CHROMIUM=/chemin/vers/chromium node tests/web.mjs dans un autre. Le test utilise un profil temporaire Playwright et ouvre uniquement le contenu local du projet. Les captures de diagnostic sont écrites dans /tmp.

## PWA et hébergement
Le dossier dist/ est directement publiable. Exemple local sans Node après extraction, avec python3 -m http.server 8086 --directory dist. Ouvrir http://localhost:8086/ et attendre le premier chargement. Pour installer sur téléphone, servir par HTTPS, ouvrir dans le navigateur, choisir Installer ou Ajouter à l’écran d’accueil, puis vérifier la réouverture hors ligne. Le manifeste et le service worker sont réservés au build hébergé. Les liens documentaires externes nécessitent le réseau. Garder la même origine pour retrouver les sauvegardes. Exporter le JSON avant de vider les données du navigateur, de changer de domaine ou de passer à Android.

Docker local, avec port limité à la boucle locale du serveur.

```sh
docker compose up -d --build
```

Exemple avec le Traefik existant de James. Vérifier le DNS, le nom du réseau Docker externe, le point d’entrée et le résolveur de certificats. Les valeurs suivantes sont des exemples.

```sh
EXO_DOMAIN=exogenesis.guisgand-james.fr TRAEFIK_NETWORK=traefik TRAEFIK_ENTRYPOINT=websecure TRAEFIK_RESOLVER=letsencrypt docker compose -f docker-compose.yml -f compose.traefik.yml up -d --build
```

L’image fournit aussi /exogenesis-source.tar.gz. En cas de redistribution ou de modification, maintenir l’accès aux sources correspondantes et les mentions de licence. Aucun déploiement distant n’a été réalisé.

## Android
Le répertoire android/ contient le projet Capacitor 7. Prévoir JDK 21, Android SDK plateforme 35, outils de compilation correspondants et accès initial aux dépôts Gradle. Configurer ANDROID_HOME ou android/local.properties avec le chemin du SDK local. Ne pas versionner ce fichier. Depuis la racine du projet, après npm ci, exécuter les commandes suivantes.

```sh
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
./gradlew bundleRelease
```

Sous Windows utiliser gradlew.bat. L’APK de test est attendu dans app/build/outputs/apk/debug/app-debug.apk depuis android/. Le bundle se trouve sous app/build/outputs/bundle/release/. Pour un AAB signé, ouvrir le projet avec npx cap open android depuis la racine et utiliser Generate Signed Bundle / APK, puis Android App Bundle avec une clé détenue localement. Aucun secret de signature dans le dépôt. Répéter la synchronisation après chaque build web. Aucun service Google requis par le moteur.

## État de validation
30 tests moteur, compilation TypeScript/Vite, synchronisation Capacitor et navigation Chromium à 1 440 et 390 px effectués. Redémarrage hors réseau à 390 px, persistance de recherche et import de démonstration vérifiés. Pas d’essais sur téléphone physique ni de validation Docker. L’essai Gradle a échoué pendant le téléchargement de la distribution (certificat TLS) et le SDK manque. Aucun APK ou AAB n’est fourni. Le téléchargement de sauvegarde dans WebView reste à tester.

## Limites à connaître
Le modèle commun reste simplifié dans tous les profils. Pas de conservation globale des matières, de biosphère détaillée, de stockage industriel complet ou de transport interplanétaire. Voir SCIENCE.md et SOURCES.md. Les événements suivent un calendrier déterministe. Une sauvegarde de secours est conservée lorsque le quota le permet. Éviter deux onglets modifiant la même partie. La reprise utilise l’horloge locale, sans serveur de temps. Un recul ou plus de 50 années simulées de rattrapage déclenchent une pause de précaution sans appliquer l’intervalle suspect. Les sauts d’horloge plus petits restent indiscernables d’une absence. Les avances manuelles sont limitées à 366 jours par action. Les conditions sont inclusives, avec une combinaison globale ET ou OU et une résolution de 1 ms simulée. La pression de test est celle du réseau d’habitats. Des seuils non représentables tombent au premier pas qui les franchit. Les historiques gardent 120 points et le journal 40 entrées.
