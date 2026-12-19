# Contrats logiciels V0.2

Le cœur TypeScript ne lit ni le DOM, ni l’heure courante durant les calculs, ni le réseau. Les actions passent par la même simulation dans le test Node, l’interface et les prévisions. Calendar et wall sont exprimés en millisecondes. L’année 2400, les dates historiques et les noms de campagnes sont décrits dans data.ts. Les trois nouvelles entrées sont ajoutées après les quatre anciennes.

| Module | Responsabilité |
|---|---|
| chemistry.ts | Espèces, références, coefficients, validation à l’enregistrement, conversions et profils |
| ledger.ts | Stocks locaux, historique des mouvements, capacités, réservoirs, identifiants de secteurs |
| factory.ts | Allocation de puissance, consommation et production des lots, marge et télémétrie |
| trade.ts | Tarification, quotas, arrivées, annulations, récurrences, transferts et affectation des gaz |
| economy.ts | Ancienne économie ou calcul du budget industriel en fonction de la présence du registre |
| engine.ts | Avancement, échéances, achèvement des travaux, victoire, automatismes, pauses |
| save.ts | Schéma, validation, migration, encodage, sauvegarde tournante |
| Industry.tsx et Lab.tsx | Atelier de calcul et pilotage des procédés, ancien laboratoire MOXIE |
| main.tsx et Globe.tsx | Vues React et projection orthographique inverse sur Canvas avec vecteurs Three.js |

## Chronologie

sync borne le temps écoulé par l’échéance réelle absolue. run choisit le minimum entre la fin de l’intervalle, la prochaine heure, les travaux, l’échéance simulée, le fret et les seuils continus. Les revenus et les anciennes variables à débit constant sont intégrés jusqu’à cet instant. À égalité, les livraisons sont traitées, puis le lot horaire le cas échéant, les travaux, la population et les incidents. Les automatismes et conditions de pause observent le résultat atomique de l’instant. Aucun pas postérieur n’est joué après arrêt. Le reliquat de temps réel est consommé. Les seuils de stocks portent sur les lots terminés. Une réaction produit et consomme d’un coup, sans débit continu entre deux clôtures.

Les sites actifs passent par priorité croissante puis par ordre de construction. Un poste en aval peut consommer la production d’un poste déjà servi ce même tour. La recette vérifie tous ses intrants, tous ses extrants et la puissance avant toute mutation. Un lot bloqué ne tire pas de courant industriel et supporte ses frais fixes. Les stocks saturés ne sont jamais tronqués quand un entrepôt s’arrête. Le stockage électrique excédentaire, lui, passe en pertes. L’usine ne réserve aucune matière pour le prochain tour.

## Unités et précision

- Les anciens soldes utilisent H = 3 600 000. Un crédit correspond à H unités, un débit en crédits/h multiplié par les millisecondes donne directement la variation entière. La pression utilise Pa × H. Le miroir historique d’eau vaut somme des grammes × 3 600. L’indice écologique utilise des dixièmes × H.
- Marchandises, gisements, historique et fret sont en grammes entiers. Saisie au gramme, affichage en kg. Les coefficients atomiques utilisent des masses molaires entières de référence. Les tests de conservation comparent des entiers avec tolérance nulle. Les arrondis portent sur le modèle de masse molaire et sur l’interface. Les coûts de contrat sont arrondis au crédit puis ventilés par différences cumulées. Les kW sont des puissances moyennes sur une heure. Les compteurs électriques détaillés sont en Wh, les cumuls affichés en kWh.
- Number.MAX_SAFE_INTEGER vaut 9 007 199 254 740 991. Un stock exact en g représente au plus environ 9,0 × 10¹² kg. Un seul pascal de gaz martien dépasse cette limite en grammes. Le jeu suit un réservoir extérieur exploitable borné et des échanges locaux entiers. Le calcul de masse globale utilise un flottant en kg pour les ordres de grandeur, sans y ajouter de petits lots. Pour V0.3, prévoir un fond atmosphérique séparé et des deltas en BigInt sérialisés en chaînes décimales. Ne jamais additionner des grammes à un total global arrondi.
- La navigation temporelle possède une résolution de 1 ms simulée. La date réelle est saisie dans le fuseau local puis figée comme instant absolu. Les estimations sur la durée d’un projet utilisent 365 jours par an.

## Sauvegardes et extension

Les identifiants des ressources, recettes, types de bâtiments et campagnes sont persistants. encode ajoute les clés de recherche et de travaux. restore reconstitue les indices attendus par le moteur historique. Le schéma v1 est converti en v2 avec registre industriel nul et calendrier d’origine. Les imports utilisent un nouvel emplacement. Le premier remplacement local d’une v1 garde le texte original sous .original, les générations précédentes sous .bak et un fichier primaire illisible sous .rejected si une restauration est possible. Sinon le remplacement est refusé.

La V2 pourra relier une région à des cases et remplacer les contrats par des colonies distantes. Aujourd’hui les villes portent un identifiant cN et des coordonnées en radians, leurs magasins une région rN. L’ordre des villes est append-only. Les règles et historiques utilisent encore des indices de mesures, à migrer avant réordonnancement. Aucune carte hexagonale, nation ou exploration FPS n’est chargée.
