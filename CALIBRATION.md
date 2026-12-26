# Vérification climatique 0.4.1

Lancer node tests/calibrate.mjs. Le test isole les flux naturels des parties 2400, sans usine active ni évolution économique. Moyennes pondérées par surface de la sixième année de 365 jours, ou 687 jours pour Mars. Il ne reconstitue pas le climat historique observé.

| Corps | Température moyenne K | Extrêmes des moyennes journalières K | Soleil W/m² |
|---|---:|---:|---:|
| Mars | 208,83 | 155,62 à 234,61 | 147,81 |
| Lune | 243,81 | 36,47 à 376,59 | 335,90 |
| Terre | 289,30 | 248,40 à 300,38 | 338,69 |

Le contrôle vise 210 K sur Mars à 10 K près et 288 K sur Terre à 5 K près. Ce sont des garde-fous de régression pour un modèle gris à 72 régions. L’écart d’insolation à 340 W/m² sur Terre reste sous 2 %, tolérance de quadrature du maillage grossier. Avec le relief antérieur, la Terre donnait 287,51 K. Les paramètres radiatifs n’ont pas été forcés pour annuler l’écart. Sur la Lune les repères équatoriaux de 400 K de jour et 100 K de nuit sont locaux. Le minimum de la grille inclut un piège froid imposé. La chaleur stockée et les extrêmes restent à calibrer sur données Diviner. Ces résultats ne valident pas les rétroactions climatiques.

Pour reconstruire le relief, Python 3.11+, NumPy, Pillow et curl, lancer python scripts/relief.py depuis la racine. Prévoir environ 500 Mo de téléchargement et plusieurs Go de RAM. Les grilles source ne sont pas nécessaires pour jouer. La réduction par cosinus de latitude génère trois rasters de 144 × 72 valeurs en mètres. Le globe lit ces altitudes, le moteur recalcule des moyennes par maille de 30°. Les nouvelles parties terrestres utilisent les mailles de moyenne négative comme mer connectée. Cela exclut des côtes, îles et bassins locaux. Les anciennes parties conservent leurs altitudes et masses, la couche de relief donne le référentiel moderne.
