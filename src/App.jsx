import { useEffect, useState } from "react";

export default function App() {
  const [bootError, setBootError] = useState("");

  useEffect(() => {
    let active = true;

    import("../config.js")
      .then(() => import("../game.js"))
      .catch((error) => {
        console.error("Could not initialize DOM Breaker.", error);
        if (active) setBootError("Le jeu n'a pas démarré. Recharge la page ou consulte la console.");
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="page-shell">
      <header className="masthead">
        <div className="brand-group">
          <a className="brand" href="./" aria-label="DOM Breaker, accueil">
            <span className="brand-mark" aria-hidden="true">&lt;/&gt;</span>
            <span>DOM<span className="brand-accent">BREAKER</span></span>
          </a>
          <span className="brand-divider" aria-hidden="true" />
          <img className="partner-logo" src={`${import.meta.env.BASE_URL}capgemini-logo.png`} alt="Capgemini" />
        </div>
        <div className="masthead-actions">
          <p className="edition"><span className="status-dot" aria-hidden="true" />NUIT DE L'INFO <span className="edition-slash">/</span> CASSE-SITE</p>
          <span className="auth-indicator" id="auth-indicator">Invité·e</span>
          <button className="tool-button auth-account-open-button" id="auth-account-open-button" type="button" hidden>Mon compte</button>
          <button className="tool-button auth-open-button" id="auth-open-button" type="button">Connexion / inscription</button>
          <button className="tool-button auth-signout-button" id="auth-signout-button" type="button" hidden>Déconnexion</button>
        </div>
      </header>

      <section className="intro" aria-labelledby="page-title">
        <div className="intro-main">
          <p className="eyebrow"><span className="eyebrow-index">01</span> LE WEB N'A QU'À BIEN SE TENIR</p>
          <h1 id="page-title">Cette page<br /><span>est fragile.</span></h1>
          <p className="intro-copy">Une page web transformée en terrain de jeu. Vingt niveaux, des composants à démolir, et rien à réparer après.</p>
        </div>
        <div className="intro-sticker" aria-label="20 niveaux à démolir">
          <span className="sticker-number">20</span>
          <strong>NIVEAUX</strong>
          <small>un chantier après l'autre</small>
        </div>
      </section>

      <section className="game-panel" aria-label="Jeu DOM Breaker">
        <div className="game-toolbar">
          <div className="game-name">
            <span className="live-indicator" aria-hidden="true" />
            <span>site-en-construction.dev</span>
          </div>
          <div className="toolbar-actions">
            <span className="toolbar-caption">CHANTIER EN COURS</span>
            <button className="tool-button" id="sound-button" type="button" aria-pressed="false">Son : désactivé</button>
            <button className="tool-button" id="pause-button" type="button" aria-label="Mettre en pause" disabled>Pause <span aria-hidden="true">Ⅱ</span></button>
          </div>
        </div>

        <div className="scoreboard" aria-label="Statistiques de la partie">
          <div className="stat">
            <span className="stat-label">SCORE</span>
            <strong id="score-value">00000</strong>
          </div>
          <div className="stat stat-center">
            <span className="stat-label">NIVEAU</span>
            <strong id="level-value">01 <span>/ 20</span></strong>
          </div>
          <div className="stat stat-center combo-stat">
            <span className="stat-label">COMBO</span>
            <strong id="combo-value">x1</strong>
          </div>
          <div className="stat stat-right">
            <span className="stat-label">VIES</span>
            <strong id="lives-value" aria-label="3 vies">♥ ♥ ♥</strong>
          </div>
        </div>

        <div className="game-stage">
          <canvas id="game-canvas" width="960" height="600" aria-label="Terrain de casse-briques. Déplace la raquette avec les flèches ou la souris." />
          <div className="screen" id="game-screen" aria-live="polite">
            <div className="screen-card">
              <span className="screen-icon" id="screen-icon" aria-hidden="true">↗</span>
              <p className="eyebrow" id="screen-eyebrow">PRÊT·E À TOUT CASSER ?</p>
              <h2 id="screen-title">Le site est en ligne.</h2>
              <p id="screen-copy">À toi de jouer. Garde la balle en vie et démolis tous les composants !</p>
              <button className="primary-button" id="start-button" type="button">Lancer la partie <span aria-hidden="true">→</span></button>
            </div>
          </div>
        </div>

        <form className="leaderboard-form" id="leaderboard-form" hidden>
          <div className="player-name-fields" id="player-name-fields">
            <label htmlFor="player-name">Ton pseudo pour le classement</label>
            <input id="player-name" name="playerName" type="text" minLength="2" maxLength="16" autoComplete="nickname" placeholder="PixelNinja" required />
          </div>
          <div className="name-entry">
            <button className="submit-score-button" id="submit-score-button" type="submit">Enregistrer mon score</button>
          </div>
          <span className="form-status" id="form-status" role="status" />
        </form>

        <div className="mobile-controls" aria-label="Commandes tactiles">
          <button type="button" className="direction-button" data-direction="left" aria-label="Déplacer la raquette à gauche">←</button>
          <span>TOUCHE POUR BOUGER</span>
          <button type="button" className="direction-button" data-direction="right" aria-label="Déplacer la raquette à droite">→</button>
        </div>

        <div className="game-caption">
          <span><kbd>←</kbd> <kbd>→</kbd> ou <kbd>A</kbd> <kbd>D</kbd> <span className="caption-copy">déplacer</span></span>
          <span><kbd>Espace</kbd> <span className="caption-copy">lancer / reprendre</span></span>
          <span><kbd>P</kbd> <span className="caption-copy">pause</span></span>
        </div>
        <p className="scoring-note">100 pts par brique × niveau · bonus combo · +500 pts par niveau terminé. Les chiffres indiquent les impacts restants ; au fil des niveaux, les formations se densifient et la raquette rétrécit.</p>
      </section>

      {bootError && <p className="boot-error" role="alert">{bootError}</p>}

      <section className="leaderboard-panel" aria-labelledby="leaderboard-title">
        <div className="leaderboard-heading">
          <div>
            <p className="eyebrow"><span className="eyebrow-index">02</span> TABLEAU DES SCORES</p>
            <h2 id="leaderboard-title">Qui a le plus cassé ?</h2>
          </div>
          <span className="leaderboard-status" id="leaderboard-status" role="status">Chargement du classement…</span>
        </div>
        <ol className="leaderboard-list" id="leaderboard-list" aria-live="polite">
          <li className="leaderboard-empty">Pas encore de score. Lance une partie et inscris-toi au classement !</li>
        </ol>
        <p className="personal-score" id="personal-score" hidden />
        <p className="leaderboard-note" id="leaderboard-note">Pour le classement mondial, configure Neon. Sans configuration, tes résultats restent sur cet appareil.</p>
      </section>

      <footer className="page-footer">
        <span>OPÉRATION CASSE-SITE <span className="footer-slash">/</span> NUIT DE L'INFO</span>
        <span>Le vrai web reste intact <span aria-hidden="true">↗</span></span>
      </footer>
      <p className="sr-only" id="game-status" role="status" aria-live="polite" />

      <dialog className="auth-dialog" id="auth-dialog" aria-labelledby="auth-title">
        <div className="auth-dialog-header">
          <div>
            <p className="eyebrow"><span className="eyebrow-index">COMPTE</span> DOM BREAKER</p>
            <h2 id="auth-title">Connexion</h2>
          </div>
          <button className="dialog-close" id="auth-close-button" type="button" aria-label="Fermer">×</button>
        </div>
        <div className="auth-tabs" role="tablist" aria-label="Compte">
          <button className="auth-tab" type="button" role="tab" data-auth-mode="login" aria-selected="true">Connexion</button>
          <button className="auth-tab" type="button" role="tab" data-auth-mode="register" aria-selected="false">Inscription</button>
        </div>
        <form className="auth-form" id="auth-form">
          <div className="auth-field" id="auth-name-field" hidden>
            <label htmlFor="auth-display-name">Pseudo</label>
            <input id="auth-display-name" name="displayName" type="text" minLength="2" maxLength="16" autoComplete="nickname" placeholder="PixelNinja" />
          </div>
          <div className="auth-field">
            <label htmlFor="auth-email">Adresse e-mail</label>
            <input id="auth-email" name="email" type="email" maxLength="254" autoComplete="email" required />
          </div>
          <div className="auth-field">
            <label htmlFor="auth-password">Mot de passe</label>
            <input id="auth-password" name="password" type="password" minLength="8" autoComplete="current-password" required />
          </div>
          <div className="auth-field" id="auth-confirm-field" hidden>
            <label htmlFor="auth-confirm-password">Confirmer le mot de passe</label>
            <input id="auth-confirm-password" name="confirmPassword" type="password" minLength="8" autoComplete="new-password" />
          </div>
          <p className="auth-message" id="auth-message" role="status" aria-live="polite" />
          <button className="primary-button auth-submit-button" id="auth-submit-button" type="submit">Se connecter</button>
          <button className="auth-text-button" id="auth-recovery-open-button" type="button">Mot de passe oublié ?</button>
        </form>

        <form className="auth-recovery-form" id="auth-recovery-form" hidden>
          <p className="auth-section-copy">On t'envoie un lien de réinitialisation par e-mail. Aucun mot de passe ne sera demandé par e-mail.</p>
          <div className="auth-field">
            <label htmlFor="auth-recovery-email">Adresse e-mail du compte</label>
            <input id="auth-recovery-email" name="recoveryEmail" type="email" maxLength="254" autoComplete="email" required />
          </div>
          <p className="auth-message" id="auth-recovery-message" role="status" aria-live="polite" />
          <button className="primary-button" id="auth-recovery-submit" type="submit">Envoyer le lien</button>
          <button className="auth-text-button" id="auth-recovery-back-button" type="button">Retour à la connexion</button>
        </form>

        <section className="auth-account-panel" id="auth-account-panel" hidden>
          <p className="auth-section-copy" id="auth-account-message">Compte connecté.</p>
          <button className="primary-button" id="auth-change-password-open-button" type="button">Modifier mon mot de passe</button>
        </section>

        <form className="auth-change-password-form" id="auth-change-password-form" hidden>
          <p className="auth-section-copy">Choisis un nouveau mot de passe d'au moins 8 caractères.</p>
          <div className="auth-field" id="auth-current-password-field">
            <label htmlFor="auth-current-password">Mot de passe actuel</label>
            <input id="auth-current-password" name="currentPassword" type="password" minLength="8" autoComplete="current-password" />
          </div>
          <div className="auth-field">
            <label htmlFor="auth-new-password">Nouveau mot de passe</label>
            <input id="auth-new-password" name="newPassword" type="password" minLength="8" autoComplete="new-password" required />
          </div>
          <div className="auth-field">
            <label htmlFor="auth-new-password-confirm">Confirmer le nouveau mot de passe</label>
            <input id="auth-new-password-confirm" name="confirmNewPassword" type="password" minLength="8" autoComplete="new-password" required />
          </div>
          <p className="auth-message" id="auth-change-password-message" role="status" aria-live="polite" />
          <button className="primary-button" id="auth-change-password-submit" type="submit">Enregistrer le mot de passe</button>
          <button className="auth-text-button" id="auth-change-password-cancel-button" type="button">Annuler</button>
        </form>
        <p className="auth-footnote">Ton compte sert à enregistrer tes scores dans le classement mondial.</p>
      </dialog>

      <aside className="error-popup" id="error-popup" role="alert" aria-live="assertive" hidden>
        <span className="error-popup-icon" aria-hidden="true">!</span>
        <div className="error-popup-copy">
          <strong>Une erreur est survenue</strong>
          <p id="error-popup-message" />
        </div>
        <button className="error-popup-close" id="error-popup-close" type="button" aria-label="Fermer le message">×</button>
      </aside>
    </main>
  );
}
