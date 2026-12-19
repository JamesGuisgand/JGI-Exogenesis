# JGI Exogenesis · Atmospheric Genesis · 0.3.0-alpha.1

## Jouer et télécharger

Chaque préversion contient le HTML autonome et le ZIP original. Pour jouer, télécharger le HTML et l’ouvrir dans un navigateur moderne. Pour développer, partir de la branche [develop](https://github.com/JamesGuisgand/JGI-Exogenesis/tree/develop) du dépôt officiel. Les bundles des ZIP conservent les anciens identifiants Git. Ne pas pousser leurs tags sur ce dépôt.

- [Atmospheric Genesis · v0.3.0-alpha.1](https://github.com/JamesGuisgand/JGI-Exogenesis/releases/tag/v0.3.0-alpha.1) · [80 tests](https://github.com/JamesGuisgand/JGI-Exogenesis/blob/40a9447c128f2e4014439a5fb56b5e67b05108c9/verification/publication-0.3.0-alpha.1.txt)
- [Industrial Genesis · v0.2.0-alpha.1](https://github.com/JamesGuisgand/JGI-Exogenesis/releases/tag/v0.2.0-alpha.1) · [57 tests](https://github.com/JamesGuisgand/JGI-Exogenesis/blob/61be1771667483fe4ebef1acb00d8600917dbd42/verification/publication-0.2.0-alpha.1.txt)
- [Genesis · v0.1.0-alpha.1](https://github.com/JamesGuisgand/JGI-Exogenesis/releases/tag/v0.1.0-alpha.1) · [30 tests](https://github.com/JamesGuisgand/JGI-Exogenesis/blob/b18100679b87272083100614937635f5cf427979/verification/publication-0.1.0-alpha.1.txt)

## Import de Atmospheric Genesis · 0.3.0-alpha.1

Le dépôt officiel est [JamesGuisgand/JGI-Exogenesis](https://github.com/JamesGuisgand/JGI-Exogenesis). Cet instantané est issu des sources de la distribution originale. Son identifiant Git d’archive est `23d0efbd3a9686d1cd0f5cbea6dcd5934a5542d9`. Les commits publics d’import sont datés de la publication. Les références d’archive identifient la provenance et ne sont pas des liens vers les commits publics.

Les 80 tests moteur sont passés. La compilation a reproduit le HTML original à l’octet près. Les essais Chromium à 1 440 px et à 390 px en émulation tactile, y compris la PWA hors connexion, ont réussi. [Rapport des essais](verification/publication-0.3.0-alpha.1.txt) · [Empreintes des livrables](verification/SHA256SUMS-0.3.0-alpha.1).

Pour reconstruire depuis Git avec Node.js 24, exécuter `npm ci`, `npm test` puis `npm run build`. Les fichiers compilés et les bundles Git des distributions sont exclus de l’arbre de sources. Les mentions de fichiers fournis dans le ZIP concernent la distribution originale. Voir [AGENTS.md](AGENTS.md) avant toute contribution.


Jeu de gestion planétaire libre en français et anglais. Aucun compte, publicité, paiement ou appel à un service de jeu. Code AGPL-3.0-only. Le projet est une première alpha jouable. La V1 scientifique est à construire.

## Jouer
Pour essayer directement le jeu sur ordinateur, ouvrir Exogenesis-V0.3.html dans un navigateur moderne autorisant le stockage local. Les règles de stockage file:// dépendent du navigateur. Pour smartphone et installation hors ligne, privilégier la PWA.

La première partie commence sur Mars en 2400. Archives propose trois campagnes de 2400 et quatre scénarios historiques. La roue dentée donne accès à la langue, au rendu réduit et à la température en kelvins. Tourner la sphère par glissement, zoomer par pincement, cliquer sur une balise pour gérer sa ville. Le viseur recentre la colonie active. Les cartes de minerais et de température sont des indices fictifs dérivés du relief.

Pour une première partie, suivre GAME_DESIGN.md. Les panneaux Construction et Recherche proposent une prévision à 24 h, calculée sans pause programmée sur une copie. Le temps continue dans les menus sauf en pause. Les dates internes sont UTC. Les échéances réelles sont saisies en heure locale puis enregistrées comme instants absolus. Les seuils de pression sont en Pa, le tableau de bord affiche des kPa.

**Essai immédiat de la pause**. Dans Archives, importer demos/Mars.json. La partie est en pause, la station de gaz est déjà construite et la règle est armée. Dans Temps, avancer de 1 jour. Vérifier 04:30 et 55 125 Pa dans les statistiques. L’avance manuelle fonctionne même en pause. Reprendre pour poursuivre. La Lune et les deux Terres ont aussi leurs exemples. L’import crée une nouvelle partie.

## Expérimenter avec l’atmosphère

Dans Environnement, choisir **Atmosphère**. La vue Extérieur affiche le mélange global. Cliquer sur une espèce pour afficher ses grammes, puis injecter une masse prise dans les stocks. Le menu des unités bascule entre fractions molaires, ppm, Pa, kg et mol. Comparer Δ kg avec Δ Pa. Le cercle est toujours en fractions molaires. Les valeurs sont mises à jour dès le transfert.

**Habitat** permet de choisir la ville, examiner l’air intérieur et régler la ventilation ou une fuite. L’expérience V et T n’affecte pas la partie. **Flux** retrace les échanges et leurs origines. **Projet** compare une composition cible et les moyens industriels. **Lexique** explique les équations. Les boutons du réseau local ouvrent chaque installation. Dans Circuit de matière, choisir une destination par produit. Pour une régulation, choisir par exemple Habitat O₂ en Pa dans Automatisation, puis un seuil bas et un seuil haut. Dans Temps, les conditions de pause sont indépendantes de cette régulation.

### Quatre essais en pause dans le dossier demos

Importer chaque JSON par Archives. Une avance manuelle fonctionne pendant la pause.

| Fichier | Expérience à réaliser |
|---|---|
| Mars-Habitat.json | Avancer de 12 h. MOXIE alimente la réserve de 120 personnes. Les flux s’équilibrent à 2,88 kg/h. Le CO finit par saturer son stockage, prévoir une exportation. La nourriture est finie. |
| Mars-Pression.json | Avancer de 30 jours pour s’arrêter à la livraison de 80 kg d’argon. Consulter Ar dans Flux. Avancer de dix lots pour injecter le fret. Le captage concomitant de CO₂ peut dominer le bilan global. Comparer avec la cible fictive de 637 Pa. |
| Lune-Recyclage.json | Observer la récupération d’une fuite de 0,02 %/h, puis désactiver l’enveloppe et comparer le gaz artificiel extérieur. |
| Terre-Composition.json | Lire CO₂ en ppm et comparer masse captée, séquestration et variations exactes. La concentration initiale est fictive. |

Le modèle atmosphérique s’applique aux campagnes de 2400. Il ne prédit pas la température. Les seuils de santé, le halo et les pertes sont des indicateurs de jeu. SCIENCE.md détaille les équations. L’ancienne simulation est conservée pour les parties historiques.

## Première production en 2400

Ouvrir **Industrie → Stocks** puis choisir **Avancer au lot**. Sur Mars, au profil prospectif, le collecteur prélève 12 kg de CO₂ extérieur. L’usine en convertit 7,92 kg et stocke 2,88 kg d’O₂ et 5,04 kg de CO. Les 4,08 kg de CO₂ restants sont disponibles pour le lot suivant. Surveiller le CO, dont la saturation immobilise MOXIE.

Dans **Marché**, choisir une destination, **Exporter**, Oxygène et 80 kg. Le fret est débité tout de suite et la vente encaissée à réception. Dans **Temps**, créer une règle Livraison avant d’avancer. Pour acheter de l’électronique sur Mars, sélectionner Terre comme fournisseur. L’importation consomme un quota commun à cette route et à ses exportations. **Ateliers** ouvre le réglage de priorité, l’amélioration, la recette et les seuils automatiques. **Budget** distingue les ventes payées de la marge théorique. Le **Labo** calcule les masses et les besoins d’énergie sans lancer de machine.

Les trois démos de compatibilité V0.2 suivantes sont en pause et s’importent dans Archives. Une avance manuelle reste disponible en pause.
- demos/Mars-MOXIE.json contient 12 lots martiens avec captage et production d’O₂.
- demos/Lune-Export.json contient une chaîne régolithe, tri et raffinage. 20 kg de fer sont en transit vers la Terre.
- demos/Terre-Sabatier.json contient deux colonies, une liaison commerciale récurrente depuis la Lune et les réactifs de Sabatier.

## Reprendre le développement

Les branches de référence sont `main` pour les versions validées et `develop` pour les travaux en cours. Chaque évolution majeure part de `develop` dans une branche `feature/`.

## Développement et tests
Node.js 24 et npm. Depuis le répertoire extrait, exécuter les commandes suivantes.

```sh
npm ci
npm test
npm run dev
npm run build
npx vite preview
```

Le build crée dist/ et Exogenesis-V0.3.html. Le serveur de développement et la prévisualisation sont deux commandes persistantes à utiliser séparément. Python avec numpy, scipy et Pillow n’est nécessaire que pour recréer les textures par python terrain.py. Pour régénérer les sauvegardes, lancer node demos/atmosphere.mjs.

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

## Reproduire les essais complémentaires

Après npm run build, exécuter node tests/centuries.mjs pour les 200 années de 365 jours. Pour les essais navigateur, démarrer python -m http.server 8144 --directory dist dans un terminal et exécuter CHROMIUM=/chemin/vers/chromium node tests/web.mjs dans un autre. Le test écrit ses captures sous /tmp.

## État de validation

Les résultats moteur et navigateur figurent dans verification/. Chromium a exécuté le fichier HTML local à 1 440 px et la PWA hors réseau en émulation tactile à 390 px. Le projet Android a été synchronisé, sans compilation aboutie. Le SDK manque et Gradle ne peut pas récupérer sa distribution depuis cette machine. Ni smartphone physique, ni moteur Docker, ni VPS testés ici. La PWA et le fichier local sont deux supports de stockage distincts.

## Limites

Les lots sont horaires et atomiques. Les ateliers doivent être actifs sans changement de configuration pendant tout le lot. Les installations qui viennent d’être construites à cette même heure attendent le lot suivant. Une livraison bloquée est retentée aux heures pleines. Les fermetures ne nécessitent pas de processus en arrière-plan. Un recul d’horloge ou un saut supérieur à 50 années simulées déclenche une pause de sécurité. Les sauts plus courts restent indiscernables d’une absence. Les avances explicites sont limitées à 366 jours par action. Ne pas ouvrir simultanément deux onglets sur la même partie.

Les cartes sont fictives et les campagnes ne partagent pas leurs inventaires. Les échanges sont des contrats avec des fournisseurs simulés. Le mode démontré filtre les procédés selon le principe observé, sans certifier la filière entière ni les performances hors Terre. Lire SCIENCE.md et BUGS.md pour les autres hypothèses.
