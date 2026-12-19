# Architecture V0.1
Le cœur TypeScript ne lit ni horloge système ni DOM. L’interface fournit un instant UNIX en millisecondes. Une partie est un instantané JSON autonome. Le temps simulé est un entier en millisecondes depuis le départ UTC. Les flux continus utilisent des entiers en unités fixes. Les changements discrets arrivent aux frontières horaires, aux fins de travaux ou aux échéances. Une pause consomme le reliquat de temps réel sans l’appliquer au monde.

- data, tech et buildings définissent les catalogues et profils.
- science, economy et population calculent les flux. events produit les incidents à partir du calendrier.
- engine ordonnance les flux et les décisions. save garde deux générations locales.
- Globe projette une sphère texturée avec rotation et éclairage indépendants de la logique. Rendu logiciel sur Canvas pour conserver un mode hors ligne sans dépendre de WebGL.
- React pilote les vues. Vite produit un paquet statique repris par Capacitor.

Risques prioritaires : divergence des reprises, horloge locale non fiable, stockage sous quota, coût de projection mobile, confusion entre une valeur locale et globale. Tests sur moteur pur, restauration, réseau coupé et écran réduit avant livraison.

## Contrat de reprise
Les grandeurs continues sont des entiers multipliés par 3 600 000. L’indice écologique est en dixièmes de point avant cette multiplication. Un débit horaire entier multiplié par les millisecondes simulées s’ajoute directement au stock. On calcule le premier franchissement représentable des seuils. On termine les projets, applique les migrations et incidents aux heures entières, évalue les automatismes puis les arrêts. Le calendrier réel borne en amont la durée à rejouer. Un intervalle après pause est consommé sans modifier la simulation. Les sauvegardes inactives sont avancées à leur réouverture.

Three.js fournit les vecteurs et rotations. Une projection orthographique inverse sur Canvas 2D détermine longitude et latitude pour chaque pixel de la sphère. Le cache conserve les textures décodées et la projection ne change qu’avec les paramètres visuels. Ce choix évite une dépendance obligatoire au contexte WebGL, au prix d’un coût CPU lors des rotations.
