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

1. Crée un projet Supabase et active le fournisseur e-mail dans **Authentication → Providers**. Supabase envoie les e-mails de confirmation et de récupération ; aucune clé d'API Gmail n'est nécessaire.
2. Ouvre l'éditeur SQL et exécute `supabase-schema.sql`. Le script prépare la table, réserve la lecture et l'envoi des scores personnels aux comptes connectés, vérifie que chaque score appartient au compte connecté, et expose un classement public contenant uniquement le meilleur score de chaque joueur.
3. Récupère l'URL du projet et la clé publique `anon` depuis les paramètres API de Supabase. En local, place-les dans `.env.local` à la racine du projet :

   ```dotenv
   VITE_SUPABASE_URL=https://ton-projet.supabase.co
   VITE_SUPABASE_ANON_KEY=ta-cle-publique-anon
   ```

   Pour le site hébergé, ajoute ces deux valeurs comme secrets du dépôt GitHub : **Settings → Secrets and variables → Actions**. Utilise exactement les noms `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`, puis relance le workflow de déploiement.
4. Dans **Authentication → URL Configuration**, ajoute l'URL du jeu aux URL de redirection autorisées (en local, par exemple `http://localhost:5173/`; en production, l'URL hébergée). Les liens de confirmation et de récupération de mot de passe reviennent ainsi sur le jeu.
5. Publie le site, crée un compte via **Connexion / inscription**, puis vérifie que le panneau indique « Classement mondial · en ligne ». Une fois connecté·e, ton meilleur score personnel apparaît sous le classement. Les scores personnels sont liés à ton compte et ne sont pas publiés en entier ; seul ton meilleur résultat apparaît au classement.

La clé `anon` est prévue pour être exposée dans un site web ; n'ajoute jamais de clé `service_role` dans `.env.local` ni dans une variable `VITE_`, car ces variables sont intégrées au code public du navigateur. Les mots de passe sont vérifiés par Supabase et la session est mémorisée dans le navigateur. Le lien « Mot de passe oublié ? » envoie un e-mail de récupération ; son lien sécurisé ouvre le formulaire de nouveau mot de passe. Les comptes protègent l'envoi des scores, mais le jeu ne vérifie pas les parties côté serveur : un joueur techniquement averti pourrait toujours falsifier un score. Une compétition à enjeux réels nécessiterait un backend avec validation des parties et protection contre les abus.

## Hébergement sur GitHub Pages

Le workflow `.github/workflows/deploy-pages.yml` construit et publie automatiquement le site à chaque push sur `main`. Dans le dépôt GitHub, active **Settings → Pages → Build and deployment → Source: GitHub Actions**. Le site sera alors disponible à l'adresse affichée dans le déploiement du workflow.

Le build utilise des chemins relatifs pour fonctionner sur le sous-chemin GitHub Pages. `config.js` lit les variables `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` au moment du build. Sans ces valeurs, le jeu reste jouable mais les fonctions de compte et de classement mondial restent désactivées. La clé `anon` est publique et sera intégrée au bundle du navigateur ; ne publie jamais de clé `service_role`.
