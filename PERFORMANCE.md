# Performances · V0.4.1

Mesures CPU sur le serveur Node 24.24.0, hors réseau et rendu. Lancer node tests/bench4.mjs. Les sites au-delà des sept premiers alternent mines et panneaux. Des ateliers peuvent être arrêtés, cette charge ne représente pas 500 chaînes saturées. La durée varie avec la contention.

| Volume | Référence 0.4.0 | Version 0.4.1 | Sauvegarde 0.4.1 |
|---|---:|---:|---:|
| 7 sites, 720 h | 281 ms | 155 à 183 ms | 125943 octets |
| 500 sites, 720 h | 1998 ms | 1120 à 1488 ms | 249768 octets |
| Mars, 1 752 000 h | 123779 ms | 122762 ms | contrôle annuel |

Les centrales sont filtrées avant de calculer le risque. Le bilan thermique regroupe les rejets industriels en un seul parcours. Le résultat sur 200 ans reste comparable. Les mesures ne suffisent pas à attribuer un gain précis à chaque modification. Les projections utilisent un worker et un repli synchrone. Les actions courtes d’IRIS restent synchrones. Aucun chiffre sur matériel Android. La consommation mémoire et la latence des workers restent à profiler.
