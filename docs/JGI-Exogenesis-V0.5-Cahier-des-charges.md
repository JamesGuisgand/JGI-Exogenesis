# JGI Exogenesis • V0.5
## Biosphere Genesis

Cahier des charges fonctionnel et technique • Proposition du 1er janvier 2027

> Sur Mars, un convoi de nourriture arrive dans douze jours. Les réserves en couvrent neuf. Le joueur doit décider quoi cultiver, quelle industrie ralentir pour éclairer la serre et quand commander un complément. Le jeu doit expliquer le résultat de chaque décision.

### 01 / Ce que la version doit rendre possible

Le joueur passe d’une colonie ravitaillée à une colonie capable de produire une partie de son alimentation. Il peut suivre le carbone depuis le CO₂ d’un habitat jusqu’à une récolte, puis jusqu’à l’air expiré. Sur Terre, il observe comment une sécheresse modifie la végétation, les réserves d’eau et la vie des habitants.

**P0 • Première alpha jouable.** Livrer une chaîne complète sous abri, une population par colonie, les pénuries réversibles, la logistique, les automatismes, la migration et un mini-jeu guidé. Le joueur doit pouvoir réussir une mission sans connaître les équations.

**P1 • Version V0.5 complète.** Ajouter la végétation régionale, les rétroactions climatiques bornées, les évolutions démographiques lentes, trois missions de campagne et les projections comparatives. L’absence d’un lot P1 doit être signalée dans le nom et le bilan de l’alpha.

**P2 • Après stabilisation.** Étudier faune, réseaux trophiques complexes, cultures multiples par parcelle et sols détaillés. Reporter la génétique, les nations, les hexagones et l’exploration au sol.

### Décision de livraison

La première cible proposée est 0.5.0-alpha.1. Une partie doit survivre à une fermeture hors ligne, conserver ses stocks et expliquer une récolte ratée. Une interface seule ne valide aucun lot. Ce document fixe des exigences futures. Les durées de mission et seuils de recette restent à équilibrer.

---

## De la V0.4.1 à la première récolte

### 02 / Base de travail et compatibilité

Base contrôlée le 1er janvier 2027. La branche develop du dépôt JamesGuisgand/JGI-Exogenesis pointe sur 9fc967792fcdd340431850fc2e1b2b8aa36eaf2b. Le HTML fourni et la copie locale de référence ont le même SHA-256.

**Serres.** Dans src/factory.ts, le procédé green retire de l’eau et augmente g.bio. Remplacer ce traitement pour les campagnes industrielles. Conserver l’indice historique pour les anciennes conditions et expliquer sa nouvelle provenance. Aucun score ne peut alimenter un inventaire.

**Alimentation.** src/chemistry.ts définit déjà food, nut et bio. Dans src/life.ts, c.food représente une réserve de carbone utilisée par la respiration. Le stock commercial food et cette réserve ont des sens différents. Une ration distribuée doit quitter le magasin avant de devenir disponible dans l’habitat.

**Population.** src/population.ts contient une règle globale de migration. Distinguer sa portée historique des équipages locaux. En campagne moderne, dériver le total de la somme des résidents et afficher séparément les passagers en transit. Aucun habitant ne doit consommer deux fois.

**Géographie.** Conserver les 72 régions de calcul, les mailles de relief plus fines et leurs identifiants. Rattacher chaque exploitation à une colonie et une région. Faire la différence entre le climat extérieur, le microclimat de la serre et celui de l’habitat.

### Contrat de non-régression

Préserver les quatre scénarios historiques, les trois campagnes de 2400, les quatre défis climatiques, le parcours IRIS, les procédés industriels et les routes commerciales. Garder les anciennes victoires atteignables. Autoriser la poursuite d’une partie après victoire.

> Avant développement, actualiser develop et refaire cet inventaire. Si le code a évolué, consigner les écarts dans PROGRESS.md avant de modifier les règles.

---

## Première récolte sur Mars

### 03 / IRIS • Mini-jeu facultatif de 8 à 12 minutes

Accessible depuis l’accueil et la fin de Premier contact. Lancer une partie d’exercice isolée et rejouable, sans toucher à la campagne active. Montrer un objectif à la fois, le geste attendu et sa conséquence. Aucun décompte en temps réel.

**1 • Lire les réserves.** Le joueur sélectionne la base et compare la date de rupture à celle du cargo. IRIS valide la sélection du stock limitant. Un indice explique la différence entre quantité et jours d’autonomie.

**2 • Remettre la serre en service.** Le joueur affecte l’eau et les nutriments, puis choisit entre réduire la charge d’un atelier et utiliser la batterie. Validation lorsque la serre reçoit réellement la puissance nécessaire pendant un pas complet.

**3 • Faire circuler l’air.** Relier la source de CO₂ à la serre et orienter l’O₂ vers un réservoir disponible. Afficher les flux nets et le seuil de sécurité de l’habitat. Refuser un prélèvement dangereux avec une explication.

**4 • Passer la nuit.** Une panne d’éclairage prévue dans le scénario réduit la production. Le joueur programme une pause sur réserve basse, avance le temps puis rétablit l’alimentation. Autoriser toute solution équivalente.

**5 • Servir la première ration.** Récolter à maturité, envoyer la fraction comestible au magasin et distribuer un repas. Valider sur les mouvements comptables. Montrer le sort des résidus et l’évolution des jours de réserve.

**6 • Tenir jusqu’au convoi.** Choisir une seconde récolte ou un achat complémentaire, puis avancer jusqu’à la livraison. Le bilan affiche repas locaux, importations, énergie et pénuries évitées. Une réussite donne un insigne local sans bonus économique.

> En cas d’échec, expliquer la première cause et proposer de reprendre avant la décision. Sauvegarder chaque étape, accepter les gestes manuels et permettre de quitter, reprendre ou ignorer le guide. Tester chaque chapitre après rechargement en français et en anglais.

---

## Produire, récolter et recycler

### 04 / Contrat de simulation • P0

**Unité agricole.** Enregistrer identifiant stable, surface en m², volume en m³, température en K, éclairage, énergie en Wh, humidité, état de culture, âge physiologique, matière sèche et réserves. Proposer deux profils de jeu, culture rapide à faible récolte et culture lente plus productive. Afficher le délai sous les conditions actuelles.

**Calcul horaire.** Allouer la puissance selon les priorités. Calculer une production potentielle selon la surface et la lumière utile. La limiter par la température, le CO₂ accessible, l’eau, les nutriments et les capacités de sortie. Réserver les flux concurrents dans un ordre stable, puis appliquer le lot entier réalisable. Conserver les fractions non utilisées.

**Comptabilité.** Utiliser les grammes entiers locaux et les grands réservoirs exacts existants. Une écriture porte date, source, destination, espèce, masse et procédé. Distinguer carbone, eau, azote et autres nutriments. Un engrais générique sans composition documentée ne fournit aucun élément par défaut.

> Cas de test proposé avec masses molaires arrondies du jeu • 44 g de CO₂ + 18 g de H₂O donnent 30 g d’équivalent CH₂O + 32 g d’O₂. Cette convention vérifie C, H et O. Elle ne décrit ni une plante entière ni la valeur nutritionnelle d’un repas.

**Respiration et récolte.** Débiter la respiration végétale même dans l’obscurité, dans la limite des réserves. Séparer fraction comestible, résidus et biomasse restante. Distinguer eau incorporée et eau transpirée, cette dernière rejoignant la vapeur locale. Interdire la récolte répétée d’un même lot.

**Boucle de retour.** Répartir les résidus entre traitement, stockage et rejet explicite. Le recyclage consomme de l’énergie et restitue au plus les éléments reçus. Une sortie saturée doit bloquer ou réduire le traitement. Aucun rendement inférieur à 100 % ne doit effacer de matière.

---

## Habitants et écosystèmes

### 05 / Vie locale, climat régional et limites scientifiques

**P0 • Une journée de colonie.** Afficher résidents, lits, eau potable, nourriture, air, température, puissance critique et autonomie. Calculer les besoins sur les personnes présentes. Débiter les rations une seule fois et transmettre à la respiration la fraction carbonée réellement disponible. Comptabiliser l’eau et les résidus associés.

**P0 • Pénuries progressives.** Prévenir avant rupture, puis distinguer rationnement, baisse d’activité et incident prolongé. Mémoriser la durée d’exposition et la récupération. Proposer importation, transfert, réaffectation électrique ou évacuation. Une panne isolée ne doit pas provoquer une disparition immédiate d’habitants.

**P1 • Démographie.** Distinguer arrivées, départs, naissances et décès dans le journal. Appliquer les changements naturels sur un pas mensuel avec reports fractionnaires. Contraindre les migrations par les places de transport et d’accueil. Vérifier la somme des mouvements à chaque clôture.

**P1 • Extérieur.** Par région, suivre couverture végétale, carbone vivant et mort, eau du sol, azote disponible et indicateur de diversité fonctionnelle. Chaque jour, calculer croissance, respiration, mortalité et décomposition. Les flux atmosphériques sont comptabilisés une seule fois. Un sol sec peut devenir limitant même si un océan est proche.

**P1 • Rétroactions.** Coupler couverture et albédo, évapotranspiration et chaleur latente, ruissellement et infiltration. Transmettre les flux au pas climatique suivant. Comparer à une exécution sans végétation. Éviter un second forçage thermique du CO₂ déjà pris en compte.

> Terre • Initialiser un état régional documenté. Mars • Favoriser les milieux contrôlés, vérifier les conditions locales avant toute implantation extérieure. Lune • Préserver le régime exosphérique et les longues nuits. Aucune couleur verte automatique à partir de la pression globale.

Les paramètres physiologiques, les coûts et les rendements de 2400 exigent des fiches distinctes. Sourcer les données avant calibration. Identifier les hypothèses, les marges d’incertitude et les cas hors domaine.

---

## Piloter la biosphère

### 06 / Interface, économie et missions P1

**Vue débutant.** Afficher en premier les jours de nourriture, la prochaine récolte et le principal obstacle. Un appui sur « Pourquoi ? » montre le flux concerné, l’installation et deux actions possibles avec coût et délai. Les alertes associent texte, icône et couleur.

**Vue experte.** Présenter les flux bruts et nets, la consommation électrique, les pertes, les échanges d’air et les courbes sur 24 heures, 30 jours et un an. Sur le globe, ajouter végétation, eau des sols, stress hydrique et production agricole. Distinguer visuellement surface extérieure et culture sous abri.

**Décision économique.** Comparer coût par kilogramme comestible livré, fret, énergie, maintenance, eau et coût d’arrêt d’autres productions. Calculer l’autonomie à partir des stocks disponibles et du déficit net. Afficher « stable au rythme actuel » si le déficit est nul. Séparer arrivages attendus et stocks acquis.

**Laboratoire.** Comparer sur copies isolées les stratégies importation, serre et solution mixte. Afficher les hypothèses, les dates de rupture et les variations du budget. Aucune projection ne modifie la partie ni son hasard. Signaler les horizons où le calcul est réduit.

### Trois contrats de campagne à équilibrer

**Terre • Après la sécheresse.** Répartir l’eau entre deux villes et un bassin agricole. Traverser 90 jours secs sans rupture potable puis restaurer la couverture initiale du bassin pendant 30 jours. Comparer irrigation et réduction des prélèvements.

**Mars • Le garde-manger.** Après un retard de fret, produire localement au moins la moitié des rations consommées pendant 30 jours sans repas manqué. Déduire les aliments importés revendus ou reconditionnés.

**Lune • Quatorze nuits en une.** Préparer des réserves avant 336 heures sans solaire direct. Maintenir les services vitaux et nourrir tous les résidents. Autoriser la mise en veille des cultures. Afficher l’énergie restante et le délai de redémarrage.

> Chaque victoire exige une colonie habitée. Figer les effectifs de référence au départ et interdire une victoire par évacuation totale. Les chiffres ci-dessus constituent des cibles de jeu à vérifier sur les douze profils.

---

## Temps, sauvegardes et architecture

### 07 / Contraintes transversales

**Moteur.** Conserver TypeScript indépendant de React. Isoler les bilans, cultures, repas, dynamique régionale et objectifs. Réutiliser les interfaces industrie, atmosphère, hydrologie et transport. Un seul propriétaire par stock. Décrire les cultures, coûts, restrictions et traductions dans des catalogues à identifiants stables.

**Horloge.** Fractionner les avances aux dates programmées, livraisons, fins de lots et événements. À une même clôture, traiter les arrivées dues, réserver les besoins vitaux, allouer l’énergie, exécuter les transformations puis publier les bilans. Documenter l’ordre précis et les seuils vérifiés après chaque transaction.

**Arrêts.** Ajouter réserve alimentaire, récolte disponible, manque d’eau, panne de serre, stress régional et perte de population. Combiner ET ou OU. Employer deux seuils pour le redémarrage des équipements. Respecter les dates exactes et le premier pas représentable des flux discrets. Une pause ne doit jamais créditer un lot incomplet.

**Migration vers le schéma 5.** Copier l’original avant conversion, contrôler la version et les unités, préserver les dates, objectifs, réglages et journaux. Ne pas convertir g.bio en récolte ni interpréter c.food comme des grammes de repas. Consigner séparément les anciens stocks. Une nouvelle série commence à la migration avec les données antérieures marquées indisponibles.

**Reprise.** Rejouer depuis le dernier état valide avec ordre stable, reports et générateur sauvegardés. Contrôler les retours d’horloge. Refuser les sauvegardes invalides sans écrasement. Charger, exporter puis recharger sans changer un seul stock.

**Distribution.** Garder React, Vite, Three.js, Canvas, Capacitor, Docker, Nginx et Traefik. Interface tactile dès 360 px, profils graphiques légers, textes FR et EN hors ligne. Exécuter les calculs longs en worker avec repli découpé et progression visible.

> Contraintes permanentes • AGPL-3.0-only, jeu gratuit et autonome, aucune publicité, aucun achat, compte ou service distant obligatoire. Préserver la version HTML autonome et la PWA.

---

## Recette et critères de sortie

### 08 / Tests à automatiser avant livraison

**T01 • Conservation.** Rejouer le lot de référence puis 10 000 lots fractionnés. Comparer C, H, O et N par compartiment, entrées et sorties incluses. Écart inexpliqué exigé de zéro gramme, reports compris. Vérifier aussi la fermeture du bilan énergétique selon une tolérance justifiée et publiée.

**T02 • Contraintes.** Couper successivement lumière, puissance, CO₂, eau et nutriments. Saturer chaque sortie. Vérifier les causes affichées, l’absence de stock négatif et la reprise sans double production. Tester la respiration nocturne et le retour des eaux.

**T03 • Deux colonies.** Couper le ravitaillement d’une seule base. Suivre une cargaison jusqu’à l’arrivée et un repas jusqu’aux rejets. Vérifier qu’aucun débit ne frappe l’autre colonie. Tester décès, départ et arrivée sur une même période.

**T04 • Hors connexion.** Quitter à 14 h avec arrêt à 18 h et revenir trois jours après. Comparer à quatre heures réelles à vitesse identique. La partie doit rester en pause. Refaire le test avec changement de fuseau, arrêt sur stock bas et récolte en cours.

**T05 • Déterminisme.** Comparer 720 heures continues, 30 avances journalières et une reprise après fermeture. Exiger les mêmes événements et stocks, puis confronter les projections courtes à la partie. Tester la migration des schémas 1 à 4 et un fichier corrompu.

**T06 • Climat.** Rejouer les trois mondes sur un an puis sur une longue durée. Comparer au témoin sans couplage. Contrôler les bornes, la stabilité des mailles, l’absence de création d’eau et la cohérence du bilan radiatif.

**T07 • Jouabilité.** Croiser trois difficultés économiques et quatre profils scientifiques. Exécuter les 36 départs et les trois nouvelles missions dans les douze combinaisons. Vérifier les anciennes victoires. La difficulté ne change jamais la stœchiométrie.

**T08 • Accessibilité.** Terminer IRIS en FR et EN au clavier et au toucher, hors ligne, avec sauvegarde et reprise. Cible proposée pour un essai utilisateur — quatre débutants sur cinq terminent sans aide extérieure. Consigner les étapes bloquantes.

---

## Plan de réalisation

### 09 / Ordre des travaux et preuves attendues

**Lot A • Référence.** Lire dans l’ordre AGENTS.md, README.md, CHANGELOG.md, ROADMAP.md et PROGRESS.md, puis BUGS.md, TODO.md, SCIENCE.md et SOURCES.md. Vérifier origin en lecture et écriture. Actualiser develop avant de créer feature/v0.5-biosphere-genesis. Rejouer les tests existants et archiver les mesures.

**Lot B • Première boucle.** Livrer le registre des transferts et la migration, puis une serre martienne reliée à l’air, à l’eau, au réseau et à une colonie. Démontrer une récolte consommée, une pénurie et une reprise. Valider T01 à T05.

**Lot C • Première alpha.** Finaliser les aides, IRIS, l’écran Biosphère et les automatismes. Fournir une sauvegarde au début de l’exercice et une autre avant la panne. Valider T08 et les anciennes campagnes. Indiquer clairement les éléments P1 encore absents.

**Lot D • Campagnes.** Activer le couplage régional et la démographie lente, les trois missions et le laboratoire. Valider T06 et T07, puis rejouer toute la recette. Distinguer les technologies démontrées, prospectives et spéculatives. Prévoir une voie logistique pour les profils les plus restrictifs.

**Lot E • Performances.** Comparer V0.4.1 et V0.5 sur le même appareil, avec 500 installations sur 720 heures et cinq répétitions. Publier médiane, mémoire maximale, taille des sauvegardes et durée des blocages. Étudier toute régression supérieure à 20 %. Distinguer Chromium tactile, émulateur et Poco M7 physique.

### Dossier de livraison

Fournir HTML autonome, ZIP des sources, PWA, démonstrations, guide bilingue, rapports scientifique, de tests et de performances, et SHA-256. Joindre APK et AAB uniquement après compilation réussie. Documenter les essais réellement effectués.

Tester avant chaque commit et actualiser les documents de reprise, les sources et le journal des modifications. Utiliser exclusivement JamesGuisgand/JGI-Exogenesis. Préserver l’historique, sans force-push ni publication automatique. Toute fusion dans main exige une autorisation explicite.
