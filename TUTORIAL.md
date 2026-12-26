# Premier contact • le guide d’Aurore

Au premier lancement, choisir **Apprendre à jouer**. Sur une installation existante, toucher le logo **EXOGENESIS** en haut à gauche. IRIS crée un emplacement distinct. La partie est en pause entre les commandes guidées. Elles utilisent le vrai moteur et incluent les avances indiquées.

1. Faire glisser Mars sur le terrain, toucher le bouton + puis le repère Aurore. Si le repère a disparu derrière le globe, recentrer avec la cible. Les trois coches activent le bouton.
2. Construire un parc et une batterie. Pour le quiz, multiplier les kW par les heures.
3. Extraire la glace et comparer les masses d’eau deux heures plus tard. La mine assure aussi la fusion.
4. Capturer du CO₂ et le séparer dans MOXIE. Le CO reste en stock, l’oxygène peut être livré à la cabine.
5. Rechercher les circuits fermés. Produire H₂ par électrolyse puis CH₄ par Sabatier.
6. Vendre du méthane, commander des pièces et suivre les délais. Le solde est crédité à destination.
7. Choisir le délestage ou la batterie pour quatre heures de poussière.
8. Régler la plage de redémarrage de la mine, tester l’arrêt à deux heures et une absence de trois jours sur une copie. Les paramètres réels restent disponibles dans Temps.
9. Déplacer les curseurs. Essayer 15 °C et 50 000 Pa. Ouvrir le calcul de fusion pour expérimenter avec les watts et la masse. Le dôme utilise ensuite le vrai stock de la ville.
10. Injecter 1 kg, comparer un miroir au témoin et choisir une orientation. Cette décision est inscrite dans le journal et laisse toutes les possibilités ouvertes.

**Commandes utiles** — 💡 parcourt trois niveaux d’indices puis revient à zéro. Le signe − réduit IRIS. Le bouton ↶ restaure le début du chapitre et annule les actions suivantes de cette partie. Le menu ••• relit les consignes et permet de déléguer les étapes restantes du chapitre au moteur. FR / EN change la langue. Les actions de construction peuvent aussi être entreprises manuellement en réduisant IRIS. Les commandes guidées groupent plusieurs opérations et n’évaluent pas toutes les solutions libres.

**À la fin** — choisir Continuer en partie libre. L’aide et les avances guidées cessent, sans suppression des stocks, des règles ou des installations. Le profil reste facile et simplifié. Le mode Découverte du menu est une autre partie avec un million de crédits et les recherches disponibles.

**Rejouer directement** — dans Archives, importer un fichier demos/iris/Aurore-01.json à Aurore-10.json du ZIP. Le chapitre commence dans un nouvel emplacement. Pour régénérer les dix exemples avec Node 24, exécuter node scripts/iris-demos.mjs demos/iris.

**Extension** — dans src/tutorial/engine.ts, ajouter titre et indice bilingues, puis des lignes [chapitre, id stable, problème, commande] et la transaction correspondante dans perform. Ajouter les contrôles à Iris.tsx et les essais à tests/iris.ts et tests/iris.mjs. Les anciennes positions sont numériques, prévoir une migration avant de réordonner les étapes ou de modifier la limite de restauration.
