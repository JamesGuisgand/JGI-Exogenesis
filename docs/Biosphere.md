# Biosphere Genesis • 0.5.0-alpha.1 non publiée

## Jouer

Télécharger le HTML et l’ouvrir dans un navigateur moderne avec stockage local. Depuis une partie, toucher le logo pour retrouver l’accueil. Premier contact reste disponible pour apprendre à manipuler le globe. Première récolte ouvre un exercice distinct qui conserve le dernier choix validé dans exo.firstCrop.v5. La campagne suit toujours sa propre horloge. La mettre en pause avant le tutoriel si nécessaire.

La base compte 120 résidents et 583,2 kg de nourriture. Le convoi arrivera au jour 12. Observer les stocks, activer les serres, récupérer le CO₂, programmer une pause sur batterie, récolter et choisir entre une livraison supplémentaire et la poursuite des cultures. Un mauvais choix explique le risque et laisse réessayer. Les deux fichiers Premiere-Recolte et Avant-Panne du dossier demos sont des instantanés libres sans instructions IRIS.

## Campagne

1. Choisir une campagne de 2400. Dans Biosphère, vérifier la colonie et lancer Circuits fermés, puis Biomes pilotes. Laisser passer le temps de recherche. Construire une serre et laisser au moins 28 kW disponibles par niveau.
2. Prévoir eau, nutriments et place pour le stockage de l’oxygène. Le filtre de la ville récupère le CO₂ des habitants. Une première heure sans apport est possible. À défaut, approvisionner le stock industriel. Les anciennes villes sans nutriments peuvent importer depuis la Terre ou transférer entre villes. Le marché terrestre ne permet pas une commande depuis la Terre elle-même.
3. Choisir le cycle avant de semer et laisser la récolte automatique activée, ou désactiver Auto pour récolter manuellement. Choisir la priorité aux rations pour observer immédiatement leur distribution. Les résidus vont au stock de biomasse. Un recycleur alimenté peut les oxyder.
4. Dans Temps, régler le seuil de récolte prête à 1 en mode manuel. En automatique, utiliser plutôt les kilogrammes cumulés. Dans le laboratoire de Biosphère, comparer sept jours avec et sans fret terrestre. Le bilan correspond à l’instant du clic et respecte les arrêts simulés. Le scénario serre active les serres déjà construites.

## Tests réalisés le 01/01/2027

- Node 24, 104 tests V0.4.1 puis 117 tests réussis sur cette branche. Inclut 10 000 lots, saturation, coupure électrique, recyclage, repas, migration, arrêt hors ligne, 720 h fractionnées, prévision courte et quatre chemins IRIS.
- node tests/render.mjs vérifie 28 rendus statiques React en français et anglais. Les scripts tests/harvest.mjs, tests/web.mjs et tests/iris.mjs nécessitent Chromium. Le lanceur local existe sans son binaire. Le navigateur distant ne peut pas accéder au serveur local. Aucun résultat visuel, tactile ou hors ligne navigateur validé ici.
- tests/profiles.mjs a terminé les 36 démarrages et 48 victoires climatiques. tests/calibrate.mjs exécuté. Lecture de 12 démos dont 2 nouvelles. tests/bench4.mjs, un passage sur cet hôte, 720 h en 206 ms avec 7 sites et 2 190 ms avec 500 sites. Sauvegarde à 500 sites de 251 531 octets. Mesure indicative hors appareil mobile.
- npm run build et synchronisation Capacitor Android réussis. SDK et distribution Gradle locale absents. Aucun APK, AAB ni essai sur téléphone.

## État de développement

La campagne utilise encore les affectations horaires de personnel V0.4.1. La courbe de pénurie agit via les incidents existants. Les rendements sont des conventions de jeu. Aucun score de végétation global ne peut servir de ration. La végétation régionale, la démographie autonome, les trois nouveaux contrats et les boucles climatiques restent à développer. Le laboratoire alimentaire court est synchrone et peut ralentir les grandes parties.
