# Performances • 26 décembre 2026

Mesures Node 24.24.0 sur le serveur de développement partagé. Commande `node tests/bench4.mjs`. Deux exécutions après optimisation du contrôle d’inondation, sans échauffement imposé. Temps muraux pour 720 heures, hors sérialisation.

| Configuration Mars | Essai 1 | Essai 2 | JSON octets |
|---|---:|---:|---:|
| 7 sites | 351 ms | 183 ms | 125769 |
| 500 sites | 1722 ms | 1544 ms | 249594 |

Le second parc alterne mines et panneaux après les sept sites initiaux. Plusieurs ateliers s’arrêtent sur limites du réseau ou des stocks. Il ne représente pas 500 chaînes intégralement actives. Un premier essai avant élimination du balayage des digues dans les régions sèches prenait 4899 ms. La charge du serveur varie. Ces essais ne mesurent ni le débit de rendu ni le surcoût de transfert du worker sur Android.

Le contrôle martien sur 200 ans a pris 131,389 s, contre 63,889 s lors de l’audit V0.3. Les machines et la charge ne sont pas garanties identiques. Les longues projections et avances utilisent des workers avec repli synchrone. Ne pas extrapoler ces chiffres au Poco M7. À mesurer sur appareil, mémoire, débit d’images, autonomie et latence de sauvegarde.
