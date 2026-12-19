# Portée physique de l’alpha
Les expériences numériques sont séparées de la progression. Ce jeu ne dimensionne pas un système habitable. Les limites de la littérature et les données de départ figurent dans SOURCES.md.

## Atmosphère
Pression extérieure fixée par le scénario. La pression intérieure représente une consigne commune aux habitats. Des réservoirs importés abstraits apportent 250 Pa/h par station alimentée jusqu’à 100 kPa. Avec une fraction molaire postulée de 0,21, pO₂ = 0,21 P. La toxicité, la ventilation, la pression partielle de CO₂, les fuites et l’incendie restent indéterminés. Aucune conclusion médicale ne peut être tirée de cette multiplication.

Sur une sphère de rayon R avec atmosphère mince et g uniforme, la masse additionnelle donnant ΔP vaut approximativement 4πR² ΔP/g. Un pascal sur Mars représente environ 3,92 × 10¹³ kg. MOXIE change la composition locale du gaz et ne crée aucune masse. Le laboratoire multiplie un débit de pointe par une durée et un effectif, puis conserve la masse par stœchiométrie idéale avec masses molaires arrondies. Deux molécules de CO₂ donnent deux CO et un O₂. L’énergie, le stockage, le traitement du CO et la fiabilité ne sont pas inclus. Ce n’est pas une prévision de production industrielle.

## Énergie et climat
Le bilan électrique instantané additionne production, charges et indisponibilité en kW. Tout déficit suspend les lignes productives, sans modéliser de réserves électriques ni les courbes d’ensoleillement. La température régionale terrestre utilise une sensibilité ludique de −0,04 °C par point restauré au-delà du départ. Le futur à 19 °C est inventé. Aucune prédiction climatique n’est faite. Les surfaces célestes et la phase d’éclairage sont artistiques.

La fonction radiated calcule σT⁴ pour un corps noir isotherme, en W/m² avec T en K. Elle n’est pas couplée aux campagnes. Pour une V1, tester d’abord C dT/dt = (1−A)S/4 − εσT⁴ + F, où C est la capacité surfacique, A l’albédo, S l’irradiance, ε l’émissivité effective et F les autres flux. Le facteur 4 est le rapport surface sphérique/disque. Vérifier équilibre, stabilité au pas de temps et conservation avant d’ajouter transport régional et saisons.

## Eau, populations et limites
Les stations puisent dans un réservoir extérieur non quantifié. Eau en kg, demande résidentielle horaire arrondie au supérieur et recyclage plafonné à 75 %. Un test de décomposition idéale de l’eau vérifie le ratio simplifié 1:8. Il ne valide pas toute l’économie. L’écosystème est un indice de 0 à 100. Les serres le font progresser et les poussières minières le réduisent. Les migrations horaires dépendent de la capacité, de l’eau, de la puissance et de la pression. Les autres processus biologiques et géochimiques sont absents.

## À valider avant V1
Constituer des réservoirs en kg, volumes et températures avec PV=nRT dans le domaine du gaz parfait. Déduire les pressions partielles par espèce et documenter les écarts. Conserver les flux entre réservoirs et tracer les imports, exports et rejets. Quantifier erreur d’intégration, résidus et sensibilité aux inventaires inconnus. Ajouter les données de dose, l’eau accessible, les cycles C/N, l’altimétrie réelle et des scénarios témoins avant toute qualification scientifique des profils.
