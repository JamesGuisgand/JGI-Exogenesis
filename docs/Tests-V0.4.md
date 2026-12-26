# Validation de Climate Genesis

Base develop 40a9447, 80 tests. Stabilisation ef681ea, 83 tests. Moteur régional 63773de, 89 tests. Missions 59439f0, 94 tests. Suite alpha, 98 tests Node. Exécuter npm ci puis npm test et npm run build avec Node 24.

- Temps réel, arrêt à 18 h depuis 14 h, retour après trois jours, horloge et reprise sans dette. Arrêt de chantier à 4 h. Le bilan climatique ne change qu’aux frontières de 24 h. Le franchissement continu entre journées n’est pas résolu.
- Trois corps sur 3650 journées thermiques chacun. Égalité stricte en grammes pour les réservoirs d’eau et de CO₂, température dans la garde numérique 0–500 K. Cette garde détecte les divergences et ne valide pas une température physique. Erreur relative de surface sous 10⁻¹², résidu énergétique local sous 10⁻⁵ J/m² pour tolérer les arrondis flottants. Point triple à 0,01 Pa près, effet du CO₂, fonte et déplacement de la glace flottante.
- Test martien de 200 ans sur 1 752 000 heures, contrôles annuels des sauvegardes et du bilan intégrant les flux naturels. Le test d’argon retranche également ce flux pour isoler les seules livraisons. Migration v3, démonstrations anciennes, quatre victoires en économie facile. Projection isolée comparée à 24 h et 30 jours.
- Navigateur avec dist sur le port 8144 et CHROMIUM défini, lancer node tests/web.mjs. Le script couvre le fichier autonome à 1440 px, la PWA tactile à 390 px, les importations et le laboratoire. Une dépendance circulaire et un démontage du canvas pendant le décodage ont été corrigés durant les essais.
- Capacitor 7 synchronisé. Tentatives assembleDebug et bundleRelease bloquées au téléchargement de Gradle 8.11.1. Aucune validation Android native, ni test physique, ni test de déploiement VPS.
