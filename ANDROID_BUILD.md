# Compiler sur Windows 11

Installer Node.js 24 et un JDK 21, puis Android SDK Platform 35, Platform Tools et Build Tools via Android Studio. Définir JAVA_HOME et ANDROID_HOME ou utiliser le chemin par défaut %LOCALAPPDATA%\Android\Sdk. Vérifier java -version et node -v dans PowerShell. Depuis la racine extraite, exécuter :

```powershell
.\scripts\Build-Android.ps1
```

Le script exécute npm ci, les tests, le build, Capacitor puis assembleDebug et bundleRelease. Utiliser -Sdk pour un répertoire personnalisé. Pour un poste déjà approvisionné, -Offline active les caches npm et Gradle. Le wrapper doit déjà disposer de la distribution, car il peut tenter un téléchargement avant de traiter ce paramètre. Le téléchargement standard de Gradle peut rediriger vers son hébergeur GitHub. Aucun dépôt tiers n’a été ouvert pour cette mission.

Le fichier de test attendu est android/app/build/outputs/apk/debug/app-debug.apk. Le bundle attendu est android/app/build/outputs/bundle/release/app-release.aab. Sans configuration privée, le bundle n’est pas signé pour la publication. Aucune clé de distribution fournie. Le script ne publie rien. Vérifier les empreintes imprimées à la fin.

Sur le Poco M7, installer la version Debug localement puis contrôler le tactile, les deux orientations, le démarrage sans réseau, la reprise après fermeture forcée pendant la tempête, la conservation de la sauvegarde et le passage en jeu libre. Mesurer les temps avant de choisir la qualité graphique. Cette recette reste à exécuter sur Windows et Android physique. Le serveur dispose de Java 21 mais pas du SDK 35 configuré. Les deux tâches Gradle ont échoué avant compilation au téléchargement de Gradle 8.11.1.
