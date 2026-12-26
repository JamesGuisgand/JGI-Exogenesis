# Validation de Premier contact

Base 4041a6c, 98 tests Node. La suite actuelle inclut les régressions et les vérifications dans tests/iris.ts et tests/terrain.ts.

| Commande | Contrôle |
|---|---|
| npm test | 104 tests, dont reprises et solutions de crise, drainage, projections |
| npm run build | TypeScript, Vite, service worker et HTML autonome |
| node tests/profiles.mjs | 36 démarrages de 48 heures sur les trois mondes et 48 victoires sur les quatre missions climatiques, pour 12 profils |
| node tests/iris.mjs | 27 actions par interface à 1440 et 390 px, quiz erroné, essai de phase invalide, rechargement pendant le chapitre 5, conversion libre |
| node tests/web.mjs | HTML local, PWA tactile hors réseau, importations et écrans existants |
| node tests/centuries.mjs | Bilan de masse annuel et sérialisation sur 200 ans martiens |
| node tests/calibrate.mjs | Garde-fous énergétiques des trois corps |
| node tests/bench4.mjs | Charge de 500 installations et prévision 24 h |
| node scripts/iris-demos.mjs | Dix sauvegardes, chacune réimportée et comparée avant écriture |

Pour les essais navigateur, définir CHROMIUM au chemin du binaire Chromium et servir dist sur 127.0.0.1:8144. L’essai tactile emploie les taps Playwright, avec glissement du globe à la souris. L’essai IRIS utilise le fichier autonome. L’essai hors réseau de la PWA contrôle le jeu classique après chargement du service worker. Ces essais ne mesurent ni la compréhension par un débutant ni l’ergonomie sur un vrai téléphone.

Les 36 démarrages vérifient population, trésorerie, eau et sauvegarde. Les 48 victoires utilisent une stratégie programmée avec le moteur, dont la validation explicite de l’étude après projection. Aucun de ces essais ne prouve l’équilibrage de toutes les stratégies. Les tests de migration et de pause du moteur sont conservés. Le contrôle 200 ans concerne le moteur après intégration du relief, avant la séparation de la fonction d’opacité commune au laboratoire.

Capacitor synchronisé. Les deux tâches Gradle ont échoué avant compilation. Pas de test Windows, d’APK, d’AAB ni de mesure sur Poco M7.
