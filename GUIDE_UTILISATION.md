# Guide d'utilisation — DOM Breaker

## Accéder au jeu

Ouvre [DOM Breaker](https://hajjaji-collab.github.io/casse-sik/) dans un navigateur récent. Le jeu fonctionne aussi sans compte.

Pour le lancer en local, installe Node.js, ouvre un terminal à la racine du projet et exécute :

```powershell
npm install
npm run dev
```

Ouvre ensuite l'adresse locale affichée par Vite.

## Lancer une partie

1. Clique sur **Lancer la partie** ou appuie sur **Espace**.
2. Déplace la raquette pour renvoyer la balle et démolir toutes les briques.
3. Garde tes vies : si la balle tombe, tu en perds une.
4. Termine un niveau pour passer au suivant. La campagne comporte 20 niveaux.
5. Si tu perds toutes tes vies ou termines la campagne, tu peux rejouer et enregistrer ton score.

Le terrain représente une page fictive : jouer ne modifie aucun vrai site web.

## Commandes

| Action | Commande |
| --- | --- |
| Déplacer la raquette | Flèches gauche/droite, `A`/`D` ou souris |
| Lancer ou reprendre | `Espace` ou bouton à l'écran |
| Mettre en pause ou reprendre | `P` ou bouton **Pause** |
| Sur téléphone ou tablette | Boutons gauche/droite ou glisser sur le terrain |
| Activer ou couper les effets sonores | Bouton **Son** |

Le son est facultatif et désactivé au départ. Il s'agit d'effets d'arcade générés pendant la partie, pas d'une musique de fond.

## Score et difficulté

- Chaque brique détruite rapporte des points ; les impacts successifs augmentent le combo.
- Chaque niveau terminé ajoute un bonus de 500 points multiplié par son numéro.
- Les vies restantes donnent un bonus à la fin de la campagne.
- Les nombres affichés sur certaines briques indiquent les impacts nécessaires pour les détruire.
- Au fil des niveaux, les formations deviennent plus denses, la balle accélère et la raquette rétrécit.

Le tableau de bord affiche le score, le niveau, le combo et les vies restantes.

## Enregistrer et consulter les scores

Après une partie, saisis un pseudo pour enregistrer le résultat. Sans configuration de classement mondial, les meilleurs scores sont conservés dans le navigateur utilisé ; ils ne sont donc pas partagés entre appareils.

L'inscription, la connexion et le classement mondial nécessitent une configuration Neon par l'équipe qui héberge le jeu. Sur le site actuellement publié, ces paramètres peuvent ne pas être renseignés : la création de compte et l'envoi de scores au classement mondial ne sont alors pas disponibles.

## En cas de problème

- Si le jeu ne démarre pas, recharge la page ou essaie avec un navigateur récent.
- Si les comptes ou le classement mondial sont indisponibles, tu peux quand même jouer : ces fonctions dépendent de la configuration Neon.
- Si le son ne se lance pas, vérifie que le bouton **Son** est activé et que le navigateur n'a pas bloqué le son de la page.
