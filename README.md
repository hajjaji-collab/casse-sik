# DOM Breaker — Casse-site

Un casse-briques sans dégâts réels : la balle démolit les composants d'une page web fictive. L'interface est construite avec React et Vite ; le moteur de jeu Canvas reste en JavaScript. La connexion à un compte n'est nécessaire que pour enregistrer un score dans le classement mondial.

**Jouer en ligne :** https://hajjaji-collab.github.io/casse-sik/

Pour une description détaillée du concept, des fonctionnalités, de l'architecture et du fonctionnement des comptes, consulte [APP_DESCRIPTION.md](./APP_DESCRIPTION.md).

Pour un parcours pas à pas, consulte le [guide d'utilisation](./GUIDE_UTILISATION.md).

## Lancer le jeu

Installe Node.js, puis depuis la racine du projet :

```powershell
npm install
npm run dev
```

Ouvre l'URL locale indiquée par Vite. Pour générer la version à héberger :

```powershell
npm run build
```

Publie le contenu du dossier `dist/` sur un hébergeur statique. Lance la partie avec le bouton à l'écran ou la barre d'espace.

- **Déplacer la raquette :** flèches gauche/droite, `A`/`D` ou souris.
- **Sur mobile :** boutons tactiles gauche/droite ou glisser sur le terrain.
- **Mettre en pause / reprendre :** `P` ou le bouton Pause.
- **Son :** optionnel, désactivé par défaut.

Démolis les composants, conserve tes trois vies et traverse les 20 niveaux. Les formations se densifient, davantage de briques sont renforcées, la balle accélère et la raquette rétrécit au fil de la progression. Le nombre affiché sur une brique renforcée indique les impacts qu'il lui reste. Chaque brique rapporte des points, les impacts successifs augmentent le combo et chaque niveau terminé donne un bonus. Le bonus final récompense les vies conservées.

## Comptes et classement mondial

Sans configuration, tu peux jouer sans compte et le classement local garde les 10 meilleurs scores dans le navigateur utilisé. Les scores locaux des comptes connectés sont séparés par utilisateur sur cet appareil. Pour activer l'inscription, la connexion et les scores mondiaux :

1. Crée un projet Neon, active **Data API** et **Managed Better Auth**, et active la connexion e-mail/mot de passe. Neon envoie les e-mails de confirmation et de récupération.
2. Ouvre l'éditeur SQL et exécute `neon-schema.sql`. Le script prépare la table, réserve la lecture et l'envoi des scores personnels aux comptes connectés, vérifie que chaque score appartient au compte connecté, et expose un classement public contenant uniquement le meilleur score de chaque joueur.
3. Récupère l'URL HTTPS du projet (hôte + nom de base, **sans** identifiants ni chaîne `postgres://`). En local, place-la dans `.env.local` à la racine du projet :

   ```dotenv
   VITE_NEON_URL=https://ep-xxx.c-2.eu-central-1.aws.neon.tech/neondb
   ```

   Cette URL de base est utilisée par le SDK pour dériver les URL Neon Auth et Data API. Pour le site hébergé, ajoute-la comme secret du dépôt GitHub : **Settings → Secrets and variables → Actions**, nom exact `VITE_NEON_URL`, puis relance le workflow de déploiement.
4. Dans la configuration Auth Neon, ajoute l'origine du jeu aux domaines de confiance (en local, par exemple `http://localhost:5173` ; en production, l'URL GitHub Pages). Les liens de récupération de mot de passe reviennent ainsi sur le jeu.
5. Publie le site, crée un compte via **Connexion / inscription**, puis vérifie que le panneau indique « Classement mondial · en ligne ». Une fois connecté·e, ton meilleur score personnel apparaît sous le classement. Les scores personnels sont liés à ton compte et ne sont pas publiés en entier ; seul ton meilleur résultat apparaît au classement.

N'ajoute jamais le mot de passe Postgres, une chaîne `postgres://`, ni une clé secrète dans `.env.local` avec le préfixe `VITE_`, car ces variables sont intégrées au code public du navigateur. `VITE_NEON_URL` est l'URL HTTPS publique de la base Neon, sans identifiants ; le SDK en déduit les URL Auth et Data API. Les mots de passe sont vérifiés par Neon Auth et la session est gérée par le SDK. Le lien « Mot de passe oublié ? » envoie un e-mail de récupération ; le changement de mot de passe connecté demande le mot de passe actuel. Les comptes protègent l'envoi des scores, mais le jeu ne vérifie pas les parties côté serveur : un joueur techniquement averti pourrait toujours falsifier un score. Une compétition à enjeux réels nécessiterait un backend avec validation des parties et protection contre les abus.

## Hébergement sur GitHub Pages

Le workflow `.github/workflows/deploy-pages.yml` construit et publie automatiquement le site à chaque push sur `main`. Dans le dépôt GitHub, active **Settings → Pages → Build and deployment → Source: GitHub Actions**. Le site sera alors disponible à l'adresse affichée dans le déploiement du workflow.

Le build utilise des chemins relatifs pour fonctionner sur le sous-chemin GitHub Pages. `config.js` lit `VITE_NEON_URL` au moment du build. Sans cette valeur, le jeu reste jouable mais les fonctions de compte et de classement mondial restent désactivées. Ne publie jamais le mot de passe de la base ni une URL `postgres://`.
