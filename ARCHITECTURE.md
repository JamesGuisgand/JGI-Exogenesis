# Contrats logiciels V0.3

Le moteur s'exécute sous Node sans navigateur. Les modules React utilisent le même état que les tests. Voir docs/ARCHITECTURE-V02.md pour les contrats industriels initiaux. Les chemins ci-dessous sont relatifs à src.

## État et propriété

- data.ts compose la campagne et les clés de mesure. Le noyau utilise des indices denses. save.ts exporte les clés de règle et l'ordre des colonnes. Ne jamais réordonner une ancienne liste sans migration.
- atmosphere.ts conserve sky.world, sky.initial et sky.lost en grammes décimaux non signés. external débite ou crédite avec BigInt et renseigne le journal. initial sert de base différentielle. Les nombres SI affichés sont dérivés à la lecture. Ne jamais reconstruire le stock depuis la pression affichée.
- sky.rooms[i] appartient à cities[i]. Les masses locales, stocks, gaz récupérés, réserve de secours et poches utilisent des grammes entiers sûrs. Les pertes vers l'espace ont leur propre cumul. Les mesures d'activité ind.captured, injected, imports, exports, habitat, produced et le champ hérité air ne sont pas des inventaires supplémentaires. Les compartiments dissous n'ont pas encore de flux dynamique.
- chemistry.ts équilibre les réactions, buildings.ts déclare les machines, ledger.ts tient les stocks et trade.ts le fret. Un produit a une seule destination. Une commande en attente reste en transit. La provenance externe est un fournisseur simulé. Les magasins, le réseau pressurisé, la réserve et le ciel ne partagent pas leurs soldes.
- factory.ts évalue puissance et disponibilité avant validation du lot. life.ts exécute les routes et pompes, puis la respiration, l'appoint, l'épuration, les fuites et les pertes. Le journal de 120 mouvements est une fenêtre de diagnostic. Les courbes retiennent 120 observations espacées de 6 h.
- planner.ts calcule des scénarios sans exécuter de contrat. Atlas.tsx expose les expériences, règles de routage, graphiques et lexique. Globe.tsx applique un halo schématique. climateInput expose composition et masse. Les forçages, le couplage hydrique et les paramètres thermiques non modélisés sont null. Les identifiants de région et de ville restent prêts pour la logistique territoriale.

## Temps et compatibilité

La base de temps est la milliseconde simulée. H vaut 3 600 000. Les soldes historiques conservent leur facteur H. sync borne la reprise à l'heure réelle programmée. run découpe aux travaux, livraisons, seuils continus, dates et heures pleines. Les lots sont discrets. batches.ts mémorise l'état à l'ouverture, les minima de génération et de distribution et la signature active par site. Une interruption ou un changement de circuit observé en cours d'heure invalide ce lot. Les disponibilités initiales et la production en amont limitent les intrants des recettes. Les transferts manuels restent instantanés. Les lots simultanés sont ordonnés par priorité puis position stable. Un arrivage à la clôture ne crédite pas rétroactivement une heure d'injection.

À l'échéance, livraison puis industrie, fin de chantier, vie locale et population, événements et observation. Les seuils de gaz sont évalués après le lot entier et après les commandes du joueur. Les seuils n'interrompent pas les réactions à mi-lot. Un franchissement transitoire entre deux opérations d'un même lot n'est pas observable. Utiliser world.deltaKg pour les très faibles apports. La Lune n'a pas de pression extérieure exploitable. Les métriques room.* ciblent la ville du site ou la ville mémorisée dans la condition. Les anciennes statistiques de tête décrivent le premier réseau.

Les grandes avances explicites à partir de 30 jours et les longues reprises passent par advance.worker.ts quand le navigateur le permet. L'état est transféré par copie structurée et appliqué à la fin. Un échec du worker replie le calcul sur le fil principal. Pas de processus Android permanent.

## Migration

Les campagnes historiques v1 sont restaurées avec leurs identifiants initiaux et restent au format classique v2. Les campagnes industrielles v2 passent en v3. Les sauvegardes locales tournent sur .bak et la copie avant conversion reste sous .original. Un fichier importé est copié dans un nouvel emplacement. Les entrées invalides sont refusées.

Le fond est créé une seule fois depuis la référence du monde. Les anciens cumulés injected moins captured sont appliqués par espèce une seule fois. L'ancien air simplifié n'est jamais additionné au fond. Le premier habitat conserve la pression historique à l'arrondi au gramme près. Sa part O₂ est estimée depuis la pression initiale d'oxygène et les anciens ajouts, avec solde en N₂. Les autres sas commencent vides. Les réserves de jeu sont initialisées. Les anciennes séries manquantes sont complétées avec zéro, sans reconstitution rétrospective. La chronologie, les contrats et la recherche restent datés d'origine. Une heure ancienne partiellement écoulée sans preuve d'ouverture ne peut valider une production complète.

## Schéma 4

climate.ts porte la géométrie, l’énergie et les masses régionales. missions.ts relie le réseau électrique et les contrats aux objectifs. Le moteur appelle climateDay à minuit simulé, projectHour après le support de vie. Le calendrier historique n’est pas décalé. Les parties de 2400 antérieures reçoivent une grille de référence et un journal climatique vide au chargement. Les anciennes lignes génériques remappées à zéro pour les nouvelles métriques indiquent une absence de données. Copie .original avant remplacement local. Les campagnes classiques restent v2. Le laboratoire passe une copie à projection.worker avec repli synchrone. Les profils graphiques n’influencent pas les 72 cellules.
0.4.1 • Extension optionnelle iris des parties martiennes v4, checkpoint JSON non récursif généré à chaque chapitre. Vue Iris.tsx, règles tutorial/engine.ts, grille altimétrique générée dans elevations.ts. Les identifiants d’étapes servent aux interactions, progression numérique à migrer si le catalogue change.
