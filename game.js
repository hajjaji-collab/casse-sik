(() => {
  "use strict";

  const WIDTH = 960;
  const HEIGHT = 600;
  const TOTAL_LEVELS = 20;
  const LEADERBOARD_LIMIT = 10;
  const LOCAL_SCORES_KEY = "dom-breaker-scores-v1";
  const AUTH_SESSION_KEY = "dom-breaker-auth-session-v1";
  const canvas = document.querySelector("#game-canvas");
  const context = canvas.getContext("2d");
  const screen = document.querySelector("#game-screen");
  const startButton = document.querySelector("#start-button");
  const scoreValue = document.querySelector("#score-value");
  const levelValue = document.querySelector("#level-value");
  const comboValue = document.querySelector("#combo-value");
  const livesValue = document.querySelector("#lives-value");
  const pauseButton = document.querySelector("#pause-button");
  const soundButton = document.querySelector("#sound-button");
  const gameStatus = document.querySelector("#game-status");
  const screenIcon = document.querySelector("#screen-icon");
  const screenEyebrow = document.querySelector("#screen-eyebrow");
  const screenTitle = document.querySelector("#screen-title");
  const screenCopy = document.querySelector("#screen-copy");
  const leaderboardForm = document.querySelector("#leaderboard-form");
  const playerNameInput = document.querySelector("#player-name");
  const playerNameFields = document.querySelector("#player-name-fields");
  const submitScoreButton = document.querySelector("#submit-score-button");
  const formStatus = document.querySelector("#form-status");
  const leaderboardStatus = document.querySelector("#leaderboard-status");
  const leaderboardList = document.querySelector("#leaderboard-list");
  const leaderboardNote = document.querySelector("#leaderboard-note");
  const personalScore = document.querySelector("#personal-score");
  const errorPopup = document.querySelector("#error-popup");
  const errorPopupMessage = document.querySelector("#error-popup-message");
  const errorPopupClose = document.querySelector("#error-popup-close");
  const errorPopupHome = errorPopup.parentElement;
  const authIndicator = document.querySelector("#auth-indicator");
  const authAccountOpenButton = document.querySelector("#auth-account-open-button");
  const authOpenButton = document.querySelector("#auth-open-button");
  const authSignoutButton = document.querySelector("#auth-signout-button");
  const authDialog = document.querySelector("#auth-dialog");
  const authCloseButton = document.querySelector("#auth-close-button");
  const authForm = document.querySelector("#auth-form");
  const authTitle = document.querySelector("#auth-title");
  const authTabs = [...document.querySelectorAll(".auth-tab")];
  const authNameField = document.querySelector("#auth-name-field");
  const authDisplayNameInput = document.querySelector("#auth-display-name");
  const authEmail = document.querySelector("#auth-email");
  const authPassword = document.querySelector("#auth-password");
  const authConfirmField = document.querySelector("#auth-confirm-field");
  const authConfirmPassword = document.querySelector("#auth-confirm-password");
  const authMessage = document.querySelector("#auth-message");
  const authSubmitButton = document.querySelector("#auth-submit-button");
  const authRecoveryOpenButton = document.querySelector("#auth-recovery-open-button");
  const authRecoveryForm = document.querySelector("#auth-recovery-form");
  const authRecoveryEmail = document.querySelector("#auth-recovery-email");
  const authRecoveryMessage = document.querySelector("#auth-recovery-message");
  const authRecoverySubmit = document.querySelector("#auth-recovery-submit");
  const authRecoveryBackButton = document.querySelector("#auth-recovery-back-button");
  const authAccountPanel = document.querySelector("#auth-account-panel");
  const authAccountMessage = document.querySelector("#auth-account-message");
  const authChangePasswordOpenButton = document.querySelector("#auth-change-password-open-button");
  const authChangePasswordForm = document.querySelector("#auth-change-password-form");
  const authNewPassword = document.querySelector("#auth-new-password");
  const authNewPasswordConfirm = document.querySelector("#auth-new-password-confirm");
  const authChangePasswordMessage = document.querySelector("#auth-change-password-message");
  const authChangePasswordSubmit = document.querySelector("#auth-change-password-submit");
  const authChangePasswordCancelButton = document.querySelector("#auth-change-password-cancel-button");
  const palette = ["#55a9e3", "#77bce9", "#8cc9ee", "#7198d5", "#9ab9e8", "#72c8c6"];

  const paddle = { x: WIDTH / 2 - 64, y: HEIGHT - 49, width: 128, height: 13, speed: 610 };
  const ball = { x: WIDTH / 2, y: paddle.y - 11, radius: 9, vx: 0, vy: 0, speed: 350 };
  const keys = new Set();
  const particles = [];
  let bricks = [];
  let state = "ready";
  let score = 0;
  let combo = 0;
  let lives = 3;
  let level = 1;
  let soundEnabled = false;
  let audioContext = null;
  let previousFrame = 0;
  let lastAnnouncement = "";
  let scoreSubmitted = false;
  let authSession = null;
  let authMode = "login";
  let recoveryFormVisible = false;
  let changePasswordFormVisible = false;
  let authRequestInFlight = false;
  const onlineConfig = window.DOM_BREAKER_CONFIG || {};
  const supabaseUrl = typeof onlineConfig.supabaseUrl === "string" ? onlineConfig.supabaseUrl.replace(/\/+$/, "") : "";
  const supabaseAnonKey = typeof onlineConfig.supabaseAnonKey === "string" ? onlineConfig.supabaseAnonKey.trim() : "";
  const hasOnlineLeaderboard = Boolean(supabaseUrl && supabaseAnonKey);

  function showError(message) {
    if (!message) return;
    errorPopupMessage.textContent = String(message);
    placeErrorPopup();
    errorPopup.hidden = false;
  }

  function hideError() {
    errorPopup.hidden = true;
    errorPopupMessage.textContent = "";
  }

  function placeErrorPopup() {
    if (authDialog.open) {
      authDialog.insertBefore(errorPopup, authDialog.querySelector(".auth-tabs"));
      errorPopup.classList.add("error-popup-in-dialog");
      return;
    }

    errorPopupHome.append(errorPopup);
    errorPopup.classList.remove("error-popup-in-dialog");
  }

  function showAuthDialog() {
    if (!authDialog.open) authDialog.showModal();
    placeErrorPopup();
  }

  function localScoresKey() {
    const userId = authSession && authSession.user && authSession.user.id;
    return userId ? `${LOCAL_SCORES_KEY}:${userId}` : LOCAL_SCORES_KEY;
  }

  function makeBricks() {
    const columns = 10;
    const rows = 5 + Math.ceil(level / 2);
    const compactLayout = level >= 10;
    const gap = compactLayout ? 5 : 9;
    const left = 43;
    const top = compactLayout ? 74 : 96;
    const brickWidth = (WIDTH - left * 2 - gap * (columns - 1)) / columns;
    const brickHeight = compactLayout ? 21 : 27;
    paddle.width = Math.max(72, 128 - (level - 1) * 3);

    bricks = [];
    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        if (level === 1 && row >= 4) continue;

        const distanceFromCenter = Math.abs(column - (columns - 1) / 2);
        const patternScore = (row * 7 + column * 3) % 10;
        const patternKeepsBrick = level === 1
          || (level === 2 && (row + column) % 5 !== 0)
          || (level === 3 && distanceFromCenter <= Math.ceil((rows - row) / 2) + 2)
          || (level === 4 && (row % 2 === 0 || column % 2 === 0))
          || (level >= 5 && patternScore < Math.min(10, 7 + Math.floor((level - 5) / 4)));
        if (!patternKeepsBrick) continue;

        const reinforcedBricks = Math.min(8, Math.floor(level / 2));
        const hp = 1
          + Number(level >= 2 && patternScore < reinforcedBricks)
          + Number(level >= 8 && patternScore === 0);
        bricks.push({
          x: left + column * (brickWidth + gap),
          y: top + row * (brickHeight + gap),
          width: brickWidth,
          height: brickHeight,
          color: palette[(row + level - 1) % palette.length],
          hp,
          maxHp: hp,
          label: ["NAV", "CARD", "IMG", "API", "CSS", "404"][(column + row) % 6],
        });
      }
    }
  }

  function resetBall() {
    paddle.x = WIDTH / 2 - paddle.width / 2;
    ball.x = WIDTH / 2;
    ball.y = paddle.y - ball.radius - 1;
    ball.vx = 0;
    ball.vy = 0;
    ball.speed = Math.min(350 + (level - 1) * 18, 620);
  }

  function updateScreen(nextState, message = "") {
    state = nextState;
    const copy = {
      ready: {
        icon: "↗",
        eyebrow: level === 1 && score === 0 ? "PRÊT·E À TOUT CASSER ?" : `NIVEAU ${String(level).padStart(2, "0")} / ${TOTAL_LEVELS} — À TOI DE JOUER`,
        title: level === 1 && score === 0 ? "Le site est en ligne." : "Nouveau chantier !",
        copy: message || "Garde la balle en jeu et démolis tous les composants !",
        button: level === 1 && score === 0 ? "Lancer la partie" : "Continuer",
      },
      paused: {
        icon: "Ⅱ",
        eyebrow: "PETITE PAUSE",
        title: "Le chantier attend.",
        copy: "Reprends quand tu es prêt·e. Le site ne va pas se casser tout seul !",
        button: "Reprendre",
      },
      playing: {
        icon: "↗",
        eyebrow: "PARTIE EN COURS",
        title: "La partie continue.",
        copy: "Garde la balle en jeu et démolis tous les composants !",
        button: "Reprendre",
      },
      lost: {
        icon: "↻",
        eyebrow: "FIN DE PARTIE",
        title: "Oups, la balle s'est échappée.",
        copy: `Score : ${String(score).padStart(5, "0")} points. Inscris ton pseudo au classement !`,
        button: "Rejouer",
      },
      won: {
        icon: "✦",
        eyebrow: "MISSION ACCOMPLIE",
        title: "Le site est en miettes !",
        copy: `Campagne terminée ! Score : ${String(score).padStart(5, "0")} points. Inscris ton pseudo au classement !`,
        button: "Rejouer",
      },
    }[nextState];

    screenIcon.textContent = copy.icon;
    screenEyebrow.textContent = copy.eyebrow;
    screenTitle.textContent = copy.title;
    screenCopy.textContent = copy.copy;
    startButton.innerHTML = `${copy.button} <span aria-hidden="true">→</span>`;
    screen.hidden = nextState === "playing";
    leaderboardForm.hidden = nextState !== "lost" && nextState !== "won" || scoreSubmitted;
    updateScoreEntryForm();
    if (nextState === "lost" || nextState === "won") {
      formStatus.textContent = "";
    }
    pauseButton.disabled = nextState !== "playing" && nextState !== "paused";
    pauseButton.innerHTML = nextState === "paused" ? 'Reprendre <span aria-hidden="true">▶</span>' : 'Pause <span aria-hidden="true">Ⅱ</span>';
    pauseButton.setAttribute("aria-label", nextState === "paused" ? "Reprendre la partie" : "Mettre en pause");

    if (lastAnnouncement !== nextState) {
      gameStatus.textContent = copy.title;
      lastAnnouncement = nextState;
    }
  }

  function updateHud() {
    scoreValue.textContent = String(score).padStart(5, "0");
    levelValue.innerHTML = `${String(level).padStart(2, "0")} <span>/ ${String(TOTAL_LEVELS).padStart(2, "0")}</span>`;
    comboValue.textContent = `x${Math.max(combo, 1)}`;
    livesValue.textContent = `${"♥ ".repeat(Math.max(lives, 0))}${"♡ ".repeat(3 - Math.max(lives, 0))}`.trim();
    livesValue.setAttribute("aria-label", `${lives} ${lives > 1 ? "vies" : "vie"}`);
  }

  function startGame() {
    if (state === "lost" || state === "won") {
      score = 0;
      combo = 0;
      lives = 3;
      level = 1;
      scoreSubmitted = false;
      leaderboardForm.reset();
      updateScreen("ready");
      makeBricks();
      resetBall();
      updateHud();
    }
    if (state === "paused") {
      updateScreen("playing");
      return;
    }
    if (state === "ready") {
      ball.vx = (Math.random() < 0.5 ? -1 : 1) * ball.speed * 0.45;
      ball.vy = -ball.speed * 0.89;
      updateScreen("playing");
      if (soundEnabled) {
        initialiseAudio();
      }
    }
  }

  function togglePause() {
    if (state === "playing") {
      updateScreen("paused");
    } else if (state === "paused") {
      updateScreen("playing");
    }
  }

  function initialiseAudio() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      soundEnabled = false;
      soundButton.setAttribute("aria-pressed", "false");
      soundButton.textContent = "Son indisponible";
      gameStatus.textContent = "Le son n'est pas disponible dans ce navigateur.";
      return;
    }
    if (!audioContext) {
      audioContext = new AudioContextClass();
    }
    if (audioContext.state === "suspended") {
      audioContext.resume();
    }
  }

  function playTone(frequency, duration = 0.055) {
    if (!soundEnabled || !audioContext || audioContext.state !== "running") return;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.045, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
  }

  function addParticles(x, y, color, count = 10) {
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 70 + Math.random() * 190;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.35 + Math.random() * 0.35,
        maxLife: 0.7,
        size: 2 + Math.random() * 3,
        color,
      });
    }
  }

  function getLocalScores() {
    try {
      const saved = JSON.parse(window.localStorage.getItem(localScoresKey()) || "[]");
      return Array.isArray(saved) ? saved.filter((entry) =>
        entry &&
        typeof entry.player_name === "string" &&
        Number.isFinite(entry.score) &&
        Number.isInteger(entry.level_reached),
      ) : [];
    } catch (error) {
      console.error("Could not read the local leaderboard.", error);
      showError("Impossible de lire les scores enregistrés sur cet appareil.");
      return [];
    }
  }

  function saveLocalScore(entry) {
    try {
      const scores = [...getLocalScores(), entry]
        .sort((a, b) => b.score - a.score)
        .slice(0, LEADERBOARD_LIMIT);
      window.localStorage.setItem(localScoresKey(), JSON.stringify(scores));
      return scores;
    } catch (error) {
      console.error("Could not save the local leaderboard.", error);
      throw new Error("Impossible d'enregistrer le score sur cet appareil.");
    }
  }

  function renderLeaderboard(entries) {
    leaderboardList.replaceChildren();
    if (!entries.length) {
      const empty = document.createElement("li");
      empty.className = "leaderboard-empty";
      empty.textContent = "Pas encore de score. Lance une partie et inscris-toi au classement !";
      leaderboardList.append(empty);
      return;
    }

    entries.slice(0, LEADERBOARD_LIMIT).forEach((entry, index) => {
      const row = document.createElement("li");
      row.className = "leaderboard-row";
      const rank = document.createElement("span");
      rank.className = "leaderboard-rank";
      rank.textContent = `#${String(index + 1).padStart(2, "0")}`;
      const player = document.createElement("span");
      player.className = "leaderboard-player";
      player.textContent = entry.player_name;
      const reachedLevel = document.createElement("span");
      reachedLevel.className = "leaderboard-level";
      reachedLevel.textContent = `Niv. ${entry.level_reached}`;
      const points = document.createElement("span");
      points.className = "leaderboard-score";
      points.textContent = `${Number(entry.score).toLocaleString("fr-FR")} pts`;
      row.append(rank, player, reachedLevel, points);
      leaderboardList.append(row);
    });
  }

  function supabaseHeaders(accessToken = supabaseAnonKey) {
    return {
      apikey: supabaseAnonKey,
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    };
  }

  function authDisplayName(user = authSession && authSession.user) {
    const metadataName = user && user.user_metadata && user.user_metadata.display_name;
    const emailName = user && typeof user.email === "string" ? user.email.split("@")[0] : "";
    const candidate = String(metadataName || emailName || "Player")
      .replace(/[^\p{L}\p{N}_ -]/gu, "")
      .trim()
      .slice(0, 16);
    return candidate.length >= 2 ? candidate : "Player";
  }

  function updateScoreEntryForm() {
    const authenticatedLeaderboard = hasOnlineLeaderboard && Boolean(authSession);
    const accountLeaderboard = hasOnlineLeaderboard && !authSession;
    playerNameFields.hidden = authenticatedLeaderboard || accountLeaderboard;
    playerNameInput.required = !hasOnlineLeaderboard;
    playerNameInput.disabled = hasOnlineLeaderboard;

    if (authenticatedLeaderboard) {
      submitScoreButton.textContent = "Envoyer mon score en ligne";
    } else if (accountLeaderboard) {
      submitScoreButton.textContent = "Se connecter pour envoyer";
    } else {
      submitScoreButton.textContent = "Enregistrer mon score";
    }
  }

  function updateAccountUi() {
    const authenticated = Boolean(authSession && authSession.access_token);
    authIndicator.textContent = authenticated ? `Connecté·e : ${authDisplayName()}` : "Invité·e";
    authAccountOpenButton.hidden = !authenticated;
    authOpenButton.hidden = authenticated;
    authSignoutButton.hidden = !authenticated;
    authTabs.forEach((tab) => {
      tab.hidden = authenticated || recoveryFormVisible;
    });
    authForm.hidden = authenticated || recoveryFormVisible;
    authRecoveryForm.hidden = authenticated || !recoveryFormVisible;
    authRecoveryOpenButton.hidden = authenticated || authMode !== "login" || recoveryFormVisible;
    authAccountPanel.hidden = !authenticated || changePasswordFormVisible;
    authChangePasswordForm.hidden = !authenticated || !changePasswordFormVisible;
    authRecoverySubmit.disabled = !hasOnlineLeaderboard || authRequestInFlight;
    authChangePasswordSubmit.disabled = !hasOnlineLeaderboard || authRequestInFlight;
    if (authenticated) {
      authMessage.textContent = "";
    } else if (!hasOnlineLeaderboard) {
      authSubmitButton.disabled = true;
      authMessage.textContent = "Inscription indisponible : le service de comptes n'est pas configuré. Le jeu reste accessible sans compte.";
      authRecoveryMessage.textContent = "La réinitialisation nécessite aussi la configuration Supabase.";
    } else {
      authSubmitButton.disabled = authRequestInFlight;
      if (authMessage.textContent.startsWith("La connexion et l'inscription nécessitent")) {
        authMessage.textContent = "";
      }
    }
    updateScoreEntryForm();
  }

  function setAuthMode(mode) {
    authMode = mode;
    recoveryFormVisible = false;
    changePasswordFormVisible = false;
    authTitle.textContent = mode === "register" ? "Créer un compte" : "Connexion";
    authNameField.hidden = mode !== "register";
    authConfirmField.hidden = mode !== "register";
    authDisplayNameInput.required = mode === "register";
    authConfirmPassword.required = mode === "register";
    authPassword.autocomplete = mode === "register" ? "new-password" : "current-password";
    authSubmitButton.textContent = mode === "register" ? "Créer mon compte" : "Se connecter";
    authTabs.forEach((tab) => {
      tab.setAttribute("aria-selected", String(tab.dataset.authMode === mode));
    });
    updateAccountUi();
  }

  function openAuthDialog() {
    showAuthDialog();
    if (!hasOnlineLeaderboard) {
      authMessage.textContent = "Inscription indisponible : le service de comptes n'est pas configuré. Le jeu reste accessible sans compte.";
    }
  }

  function openPasswordRecovery() {
    recoveryFormVisible = true;
    authTitle.textContent = "Réinitialiser le mot de passe";
    authRecoveryEmail.value = authEmail.value.trim();
    authRecoveryMessage.textContent = hasOnlineLeaderboard
      ? "Saisis l'adresse de ton compte pour recevoir un lien sécurisé."
      : "La réinitialisation nécessite la configuration du service de comptes.";
    updateAccountUi();
    showAuthDialog();
    authRecoveryEmail.focus();
  }

  function openPasswordChange() {
    changePasswordFormVisible = true;
    authChangePasswordMessage.textContent = "";
    updateAccountUi();
    authNewPassword.focus();
  }

  function cancelPasswordChange() {
    changePasswordFormVisible = false;
    authChangePasswordForm.reset();
    authChangePasswordMessage.textContent = "";
    updateAccountUi();
  }

  function readStoredAuthSession() {
    try {
      const saved = JSON.parse(window.localStorage.getItem(AUTH_SESSION_KEY) || "null");
      if (
        saved &&
        typeof saved.access_token === "string" &&
        typeof saved.refresh_token === "string" &&
        Number.isFinite(saved.expires_at) &&
        saved.user &&
        typeof saved.user.id === "string"
      ) {
        return saved;
      }
      return null;
    } catch (error) {
      console.error("Could not read the saved account session.", error);
      showError("Impossible de lire la session enregistrée sur cet appareil.");
      return null;
    }
  }

  function persistAuthSession(payload) {
    if (
      !payload ||
      typeof payload.access_token !== "string" ||
      typeof payload.refresh_token !== "string" ||
      !payload.user ||
      typeof payload.user.id !== "string"
    ) {
      throw new Error("Supabase n'a pas renvoyé une session de connexion complète.");
    }
    const expiresIn = Number(payload.expires_in);
    authSession = {
      access_token: payload.access_token,
      refresh_token: payload.refresh_token,
      expires_at: Date.now() + (Number.isFinite(expiresIn) && expiresIn > 0 ? expiresIn : 3600) * 1000,
      user: payload.user,
    };
    try {
      window.localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(authSession));
    } catch (error) {
      console.error("Could not persist the account session.", error);
      authMessage.textContent = "Connecté·e pour cette session, mais le navigateur ne peut pas mémoriser le compte.";
      showError("La connexion est active, mais le navigateur n'a pas pu mémoriser la session.");
    }
    updateAccountUi();
  }

  function clearAuthSession() {
    authSession = null;
    try {
      window.localStorage.removeItem(AUTH_SESSION_KEY);
    } catch (error) {
      console.error("Could not clear the saved account session.", error);
      showError("La session n'a pas pu être supprimée du stockage local.");
    }
    updateAccountUi();
  }

  async function parseSupabaseAuthResponse(response) {
    const responseText = await response.text();
    let responseBody = {};
    if (responseText) {
      try {
        responseBody = JSON.parse(responseText);
      } catch (error) {
        throw new Error("Le service de compte a renvoyé une réponse illisible.");
      }
    }
    if (!response.ok) {
      throw new Error(
        responseBody.msg ||
        responseBody.message ||
        responseBody.error_description ||
        responseBody.error ||
        `La requête de compte a échoué (${response.status}).`,
      );
    }
    return responseBody;
  }

  async function supabaseAuthRequest(path, body, accessToken = supabaseAnonKey, method = "POST") {
    const response = await fetch(`${supabaseUrl}${path}`, {
      method,
      headers: supabaseHeaders(accessToken),
      body: JSON.stringify(body),
    });
    return parseSupabaseAuthResponse(response);
  }

  async function supabaseAuthGet(path, accessToken = supabaseAnonKey) {
    const response = await fetch(`${supabaseUrl}${path}`, {
      headers: supabaseHeaders(accessToken),
    });
    return parseSupabaseAuthResponse(response);
  }

  async function refreshAuthSession() {
    if (!authSession || !authSession.refresh_token) {
      throw new Error("La session a expiré. Reconnecte-toi.");
    }
    const refreshed = await supabaseAuthRequest(
      "/auth/v1/token?grant_type=refresh_token",
      { refresh_token: authSession.refresh_token },
    );
    persistAuthSession(refreshed);
    return authSession.access_token;
  }

  async function validAccessToken() {
    if (!authSession) throw new Error("Connecte-toi pour envoyer ton score au classement mondial.");
    if (authSession.expires_at <= Date.now() + 30000) {
      try {
        return await refreshAuthSession();
      } catch (error) {
        clearAuthSession();
        throw error;
      }
    }
    return authSession.access_token;
  }

  function readPasswordRecoveryLink() {
    const query = new URLSearchParams(window.location.search);
    const hash = new URLSearchParams(window.location.hash.slice(1));
    if ((query.get("type") || hash.get("type")) !== "recovery") return null;

    const tokenHash = query.get("token_hash") || hash.get("token_hash");
    const accessToken = hash.get("access_token");
    const refreshToken = hash.get("refresh_token");
    window.history.replaceState({}, "", window.location.pathname);

    if (tokenHash) return { tokenHash };
    if (accessToken && refreshToken) {
      return {
        accessToken,
        refreshToken,
        expiresIn: hash.get("expires_in"),
      };
    }
    return { invalid: true };
  }

  async function resolvePasswordRecoverySession(recoveryLink) {
    if (recoveryLink.tokenHash) {
      return supabaseAuthRequest("/auth/v1/verify", {
        type: "recovery",
        token_hash: recoveryLink.tokenHash,
      });
    }
    if (recoveryLink.accessToken && recoveryLink.refreshToken) {
      const user = await supabaseAuthGet("/auth/v1/user", recoveryLink.accessToken);
      return {
        access_token: recoveryLink.accessToken,
        refresh_token: recoveryLink.refreshToken,
        expires_in: recoveryLink.expiresIn,
        user,
      };
    }
    throw new Error("Le lien de réinitialisation est incomplet ou invalide.");
  }

  async function initializeAuth() {
    if (hasOnlineLeaderboard) {
      const recoveryLink = readPasswordRecoveryLink();
      if (recoveryLink) {
        try {
          const recoverySession = await resolvePasswordRecoverySession(recoveryLink);
          changePasswordFormVisible = true;
          persistAuthSession(recoverySession);
          authAccountMessage.textContent = "Lien vérifié. Choisis maintenant un nouveau mot de passe.";
          authChangePasswordMessage.textContent = "Ton lien est valide. Enregistre ton nouveau mot de passe.";
          showAuthDialog();
        } catch (error) {
          console.error("Could not verify the password recovery link.", error);
          recoveryFormVisible = true;
          authTitle.textContent = "Lien de réinitialisation invalide";
          updateAccountUi();
          authRecoveryMessage.textContent = `${error.message} Demande un nouveau lien pour continuer.`;
          showError(error.message);
          showAuthDialog();
        }
      } else {
        authSession = readStoredAuthSession();
        if (authSession && authSession.expires_at <= Date.now() + 30000) {
          try {
            await refreshAuthSession();
          } catch (error) {
            console.error("Could not refresh the account session.", error);
            clearAuthSession();
            authMessage.textContent = "Ta session a expiré. Connecte-toi à nouveau.";
            showError("Ta session a expiré. Connecte-toi à nouveau.");
          }
        }
      }
    }
    updateAccountUi();
    await loadLeaderboard();
  }

  async function handleAuthSubmit(event) {
    event.preventDefault();
    if (!hasOnlineLeaderboard) {
      openAuthDialog();
      return;
    }
    if (authRequestInFlight) return;

    const email = authEmail.value.trim().toLowerCase();
    const password = authPassword.value;
    const displayName = authDisplayNameInput.value.trim().replace(/\s+/g, " ");
    if (authMode === "register") {
      if (!/^[\p{L}\p{N}_ -]{2,16}$/u.test(displayName)) {
        authMessage.textContent = "Le pseudo doit contenir 2 à 16 lettres, chiffres, espaces, tirets ou soulignés.";
        showError(authMessage.textContent);
        authDisplayNameInput.focus();
        return;
      }
      if (password !== authConfirmPassword.value) {
        authMessage.textContent = "Les mots de passe ne correspondent pas.";
        showError(authMessage.textContent);
        authConfirmPassword.focus();
        return;
      }
    }

    authRequestInFlight = true;
    authSubmitButton.disabled = true;
    authMessage.textContent = authMode === "register" ? "Création du compte…" : "Connexion…";
    try {
      if (authMode === "register") {
        const result = await supabaseAuthRequest("/auth/v1/signup", {
          email,
          password,
          data: { display_name: displayName },
        });
        if (result.access_token) {
          persistAuthSession(result);
          authDialog.close();
          await loadLeaderboard();
        } else {
          authEmail.value = email;
          setAuthMode("login");
          authMessage.textContent = "Compte créé. Vérifie ton e-mail, puis connecte-toi.";
        }
      } else {
        const result = await supabaseAuthRequest("/auth/v1/token?grant_type=password", {
          email,
          password,
        });
        persistAuthSession(result);
        authDialog.close();
        await loadLeaderboard();
      }
    } catch (error) {
      console.error("Account authentication failed.", error);
      authMessage.textContent = error.message;
      showError(error.message);
    } finally {
      authRequestInFlight = false;
      updateAccountUi();
    }
  }

  async function handlePasswordRecoverySubmit(event) {
    event.preventDefault();
    if (!hasOnlineLeaderboard) {
      authRecoveryMessage.textContent = "Le service de comptes n'est pas configuré.";
      showError(authRecoveryMessage.textContent);
      return;
    }
    if (authRequestInFlight) return;

    const email = authRecoveryEmail.value.trim().toLowerCase();
    if (!email) {
      authRecoveryMessage.textContent = "Saisis l'adresse e-mail de ton compte.";
      showError(authRecoveryMessage.textContent);
      authRecoveryEmail.focus();
      return;
    }

    authRequestInFlight = true;
    authRecoverySubmit.disabled = true;
    authRecoveryMessage.textContent = "Envoi du lien sécurisé…";
    try {
      const redirectTo = new URL("./", window.location.href).href;
      await supabaseAuthRequest(
        `/auth/v1/recover?redirect_to=${encodeURIComponent(redirectTo)}`,
        { email },
      );
      authRecoveryMessage.textContent = "Si cette adresse est associée à un compte, un lien de réinitialisation vient d'être envoyé.";
    } catch (error) {
      console.error("Could not send the password recovery email.", error);
      authRecoveryMessage.textContent = error.message;
      showError(error.message);
    } finally {
      authRequestInFlight = false;
      updateAccountUi();
    }
  }

  async function handlePasswordChangeSubmit(event) {
    event.preventDefault();
    if (!hasOnlineLeaderboard || !authSession) {
      authChangePasswordMessage.textContent = "Connecte-toi ou ouvre le lien sécurisé reçu par e-mail pour continuer.";
      showError(authChangePasswordMessage.textContent);
      return;
    }
    if (authRequestInFlight) return;
    if (authNewPassword.value !== authNewPasswordConfirm.value) {
      authChangePasswordMessage.textContent = "Les mots de passe ne correspondent pas.";
      showError(authChangePasswordMessage.textContent);
      authNewPasswordConfirm.focus();
      return;
    }

    authRequestInFlight = true;
    authChangePasswordSubmit.disabled = true;
    authChangePasswordMessage.textContent = "Mise à jour du mot de passe…";
    try {
      const accessToken = await validAccessToken();
      await supabaseAuthRequest(
        "/auth/v1/user",
        { password: authNewPassword.value },
        accessToken,
        "PUT",
      );
      authChangePasswordForm.reset();
      changePasswordFormVisible = false;
      authAccountMessage.textContent = "Mot de passe mis à jour.";
      authChangePasswordMessage.textContent = "";
      updateAccountUi();
    } catch (error) {
      console.error("Could not update the account password.", error);
      authChangePasswordMessage.textContent = error.message;
      showError(error.message);
    } finally {
      authRequestInFlight = false;
      updateAccountUi();
    }
  }

  async function signOut() {
    if (!authSession) return;
    let message = "Tu es déconnecté·e.";
    try {
      const token = await validAccessToken();
      const response = await fetch(`${supabaseUrl}/auth/v1/logout`, {
        method: "POST",
        headers: supabaseHeaders(token),
      });
      if (!response.ok) throw new Error(`La déconnexion distante a échoué (${response.status}).`);
    } catch (error) {
      console.error("Could not revoke the Supabase session.", error);
      message = "Déconnecté·e sur cet appareil ; la session distante n'a pas pu être révoquée.";
      showError(message);
    }
    clearAuthSession();
    setAuthMode("login");
    authMessage.textContent = message;
    showAuthDialog();
    await loadLeaderboard();
  }

  async function loadPersonalBest() {
    if (!hasOnlineLeaderboard || !authSession || !authSession.user || !authSession.user.id) {
      personalScore.hidden = true;
      return;
    }

    try {
      const accessToken = await validAccessToken();
      const response = await fetch(
        `${supabaseUrl}/rest/v1/rpc/get_my_best_score`,
        {
          method: "POST",
          headers: supabaseHeaders(accessToken),
          body: JSON.stringify({}),
        },
      );
      if (!response.ok) throw new Error(`Impossible de charger tes scores (${response.status}).`);
      const scores = await response.json();
      if (!Array.isArray(scores)) throw new Error("La réponse des scores personnels est invalide.");
      const best = scores[0];
      personalScore.textContent = best
        ? `Ton meilleur score : ${Number(best.score).toLocaleString("fr-FR")} pts · niveau ${best.level_reached}.`
        : "Tu n'as pas encore de score mondial enregistré.";
      personalScore.hidden = false;
    } catch (error) {
      console.error("Could not load this player's best score.", error);
      personalScore.hidden = true;
      showError("Impossible de charger tes scores personnels. Le classement mondial reste consultable.");
    }
  }

  async function loadLeaderboard() {
    if (!hasOnlineLeaderboard) {
      personalScore.hidden = true;
      renderLeaderboard(getLocalScores());
      leaderboardStatus.textContent = "Classement local";
      leaderboardNote.textContent = "Pour partager les scores entre joueurs du monde entier, configure Supabase (voir README). En attendant, les résultats restent sur cet appareil.";
      return;
    }

    try {
      const response = await fetch(
        `${supabaseUrl}/rest/v1/rpc/get_global_leaderboard`,
        {
          method: "POST",
          headers: supabaseHeaders(),
          body: JSON.stringify({}),
        },
      );
      if (!response.ok) throw new Error(`Leaderboard request failed (${response.status}).`);
      const scores = await response.json();
      if (!Array.isArray(scores)) throw new Error("Leaderboard response was not a score list.");
      renderLeaderboard(scores);
      leaderboardStatus.textContent = "Classement mondial · en ligne";
      leaderboardNote.textContent = "Le meilleur score de chaque joueur est partagé dans le classement mondial.";
      await loadPersonalBest();
    } catch (error) {
      console.error("Could not load the worldwide leaderboard.", error);
      personalScore.hidden = true;
      renderLeaderboard(getLocalScores());
      leaderboardStatus.textContent = "Hors ligne · scores locaux";
      leaderboardNote.textContent = "Le classement mondial est momentanément inaccessible. Les scores enregistrés sur cet appareil restent disponibles.";
      showError("Le classement mondial est inaccessible pour le moment. Tes scores locaux restent disponibles.");
    }
  }

  async function submitScore(event) {
    event.preventDefault();
    if (scoreSubmitted) return;

    if (hasOnlineLeaderboard && !authSession) {
      formStatus.textContent = "Connecte-toi ou crée un compte pour envoyer ton score au classement mondial.";
      openAuthDialog();
      return;
    }

    const playerName = hasOnlineLeaderboard
      ? authDisplayName()
      : playerNameInput.value.trim().replace(/\s+/g, " ");
    if (!hasOnlineLeaderboard && (playerName.length < 2 || playerName.length > 16 || !/^[\p{L}\p{N}_ -]+$/u.test(playerName))) {
      formStatus.textContent = "Utilise 2 à 16 lettres, chiffres, espaces, tirets ou soulignés.";
      showError(formStatus.textContent);
      playerNameInput.focus();
      return;
    }

    let accessToken = "";
    if (hasOnlineLeaderboard) {
      try {
        accessToken = await validAccessToken();
      } catch (error) {
        formStatus.textContent = error.message;
        showError(error.message);
        return;
      }
    }

    submitScoreButton.disabled = true;
    formStatus.textContent = "Enregistrement du score…";
    const entry = {
      player_name: playerName,
      score,
      level_reached: level,
    };

    try {
      saveLocalScore(entry);
    } catch (error) {
      formStatus.textContent = error.message;
      showError(error.message);
      submitScoreButton.disabled = false;
      return;
    }

    if (hasOnlineLeaderboard) {
      try {
        const response = await fetch(`${supabaseUrl}/rest/v1/leaderboard_scores`, {
          method: "POST",
          headers: { ...supabaseHeaders(accessToken), Prefer: "return=minimal" },
          body: JSON.stringify({ ...entry, user_id: authSession.user.id }),
        });
        if (!response.ok) throw new Error(`Score submission failed (${response.status}).`);
        formStatus.textContent = "Score envoyé au classement mondial !";
        leaderboardStatus.textContent = "Classement mondial · en ligne";
      } catch (error) {
        console.error("Could not submit the score to the worldwide leaderboard.", error);
        formStatus.textContent = "Score gardé sur cet appareil ; envoi mondial impossible pour le moment.";
        leaderboardStatus.textContent = "Hors ligne · scores locaux";
        showError("Le score n'a pas pu être envoyé au classement mondial. Une copie locale a été conservée.");
      }
    } else {
      formStatus.textContent = "Score enregistré sur cet appareil. Le classement mondial n'est pas encore configuré.";
    }

    scoreSubmitted = true;
    leaderboardForm.hidden = true;
    await loadLeaderboard();
  }

  function updateGame(delta) {
    if (keys.has("ArrowLeft") || keys.has("a")) paddle.x -= paddle.speed * delta;
    if (keys.has("ArrowRight") || keys.has("d")) paddle.x += paddle.speed * delta;
    paddle.x = Math.max(12, Math.min(WIDTH - paddle.width - 12, paddle.x));

    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const particle = particles[i];
      particle.x += particle.vx * delta;
      particle.y += particle.vy * delta;
      particle.vy += 260 * delta;
      particle.life -= delta;
      if (particle.life <= 0) particles.splice(i, 1);
    }

    if (state !== "playing") return;

    const oldX = ball.x;
    const oldY = ball.y;
    ball.x += ball.vx * delta;
    ball.y += ball.vy * delta;

    if (ball.x - ball.radius < 10) {
      ball.x = 10 + ball.radius;
      ball.vx = Math.abs(ball.vx);
      playTone(235);
    } else if (ball.x + ball.radius > WIDTH - 10) {
      ball.x = WIDTH - 10 - ball.radius;
      ball.vx = -Math.abs(ball.vx);
      playTone(235);
    }
    if (ball.y - ball.radius < 10) {
      ball.y = 10 + ball.radius;
      ball.vy = Math.abs(ball.vy);
      playTone(235);
    }

    const hitsPaddle =
      ball.vy > 0 &&
      ball.y + ball.radius >= paddle.y &&
      oldY + ball.radius <= paddle.y + paddle.height &&
      ball.x + ball.radius >= paddle.x &&
      ball.x - ball.radius <= paddle.x + paddle.width;
    if (hitsPaddle) {
      ball.y = paddle.y - ball.radius;
      const hitPosition = (ball.x - (paddle.x + paddle.width / 2)) / (paddle.width / 2);
      const angle = hitPosition * 1.05;
      ball.vx = ball.speed * Math.sin(angle);
      ball.vy = -Math.abs(ball.speed * Math.cos(angle));
      addParticles(ball.x, paddle.y, "#0066b3", 5);
      playTone(440);
    }

    for (const brick of bricks) {
      if (
        brick.hp <= 0 ||
        ball.x + ball.radius < brick.x ||
        ball.x - ball.radius > brick.x + brick.width ||
        ball.y + ball.radius < brick.y ||
        ball.y - ball.radius > brick.y + brick.height
      ) {
        continue;
      }

      const overlapX = Math.min(ball.x + ball.radius - brick.x, brick.x + brick.width - (ball.x - ball.radius));
      const overlapY = Math.min(ball.y + ball.radius - brick.y, brick.y + brick.height - (ball.y - ball.radius));
      if (overlapX < overlapY) {
        ball.vx = oldX < brick.x ? -Math.abs(ball.vx) : Math.abs(ball.vx);
      } else {
        ball.vy = oldY < brick.y ? -Math.abs(ball.vy) : Math.abs(ball.vy);
      }

      brick.hp -= 1;
      combo += 1;
      if (brick.hp <= 0) {
        score += 100 * level + Math.min(combo - 1, 4) * 25 * level;
        addParticles(brick.x + brick.width / 2, brick.y + brick.height / 2, brick.color, 12);
      } else {
        score += 35 * level + Math.min(combo - 1, 4) * 10 * level;
        addParticles(ball.x, ball.y, brick.color, 5);
      }
      updateHud();
      playTone(brick.hp > 0 ? 310 : 620);
      break;
    }

    if (bricks.every((brick) => brick.hp <= 0)) {
      score += 500 * level;
      if (level === TOTAL_LEVELS) {
        score += lives * 500;
        updateHud();
        updateScreen("won");
      } else {
        level += 1;
        combo = 0;
        makeBricks();
        resetBall();
        updateHud();
        updateScreen("ready", "Niveau terminé ! La suite du site t'attend.");
      }
    } else if (ball.y - ball.radius > HEIGHT) {
      lives -= 1;
      combo = 0;
      updateHud();
      if (lives <= 0) {
        updateScreen("lost");
      } else {
        resetBall();
        updateScreen("ready", `La balle s'est échappée, mais il te reste ${lives} ${lives > 1 ? "vies" : "vie"}.`);
      }
    }
  }

  function drawBackground() {
    const gradient = context.createLinearGradient(0, 0, 0, HEIGHT);
    gradient.addColorStop(0, "#f8fcff");
    gradient.addColorStop(1, "#eaf4fd");
    context.fillStyle = gradient;
    context.fillRect(0, 0, WIDTH, HEIGHT);

    context.strokeStyle = "rgba(39, 101, 151, 0.075)";
    context.lineWidth = 1;
    for (let x = 30; x < WIDTH; x += 38) {
      context.beginPath();
      context.moveTo(x, 0);
      context.lineTo(x, HEIGHT);
      context.stroke();
    }
    for (let y = 16; y < HEIGHT; y += 38) {
      context.beginPath();
      context.moveTo(0, y);
      context.lineTo(WIDTH, y);
      context.stroke();
    }

    context.fillStyle = "rgba(38, 104, 158, 0.2)";
    for (let i = 0; i < 38; i += 1) {
      const x = (i * 197 + 31) % WIDTH;
      const y = (i * 113 + 51) % HEIGHT;
      context.fillRect(x, y, 2, 2);
    }
  }

  function roundedRect(x, y, width, height, radius) {
    context.beginPath();
    context.roundRect(x, y, width, height, radius);
  }

  function drawBricks() {
    for (const brick of bricks) {
      if (brick.hp <= 0) continue;
      context.save();
      roundedRect(brick.x, brick.y, brick.width, brick.height, 7);
      context.fillStyle = brick.color;
      context.globalAlpha = brick.hp < brick.maxHp ? 0.54 : 0.94;
      context.fill();
      context.globalAlpha = 1;
      context.fillStyle = "rgba(16, 55, 87, 0.16)";
      roundedRect(brick.x + 5, brick.y + 5, 6, 6, 3);
      context.fill();
      context.fillStyle = "rgba(16, 55, 87, 0.58)";
      context.font = "800 9px Consolas, monospace";
      context.textAlign = "right";
      context.textBaseline = "middle";
      context.fillText(brick.label, brick.x + brick.width - 8, brick.y + brick.height / 2);
      if (brick.maxHp > 1) {
        const centerX = brick.x + brick.width / 2;
        const centerY = brick.y + brick.height / 2;
        context.fillStyle = "rgba(255, 255, 255, 0.9)";
        context.beginPath();
        context.arc(centerX, centerY, 7, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = "#17456b";
        context.font = "800 9px Consolas, monospace";
        context.textAlign = "center";
        context.textBaseline = "middle";
        context.fillText(String(brick.hp), centerX, centerY);
      }
      context.restore();
    }
  }

  function drawPaddle() {
    context.save();
    context.shadowColor = "rgba(0, 102, 179, 0.4)";
    context.shadowBlur = 18;
    roundedRect(paddle.x, paddle.y, paddle.width, paddle.height, 7);
    context.fillStyle = "#0066b3";
    context.fill();
    context.restore();

    context.fillStyle = "rgba(255, 255, 255, 0.94)";
    context.font = "800 8px Consolas, monospace";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText("</>", paddle.x + paddle.width / 2, paddle.y + paddle.height / 2);
  }

  function drawBall() {
    context.save();
    context.shadowColor = "rgba(236, 156, 31, 0.48)";
    context.shadowBlur = 16;
    context.beginPath();
    context.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    context.fillStyle = "#ffb12e";
    context.fill();
    context.restore();
  }

  function drawParticles() {
    for (const particle of particles) {
      context.globalAlpha = Math.max(0, particle.life / particle.maxLife);
      context.fillStyle = particle.color;
      context.fillRect(particle.x, particle.y, particle.size, particle.size);
    }
    context.globalAlpha = 1;
  }

  function draw() {
    drawBackground();
    drawBricks();
    drawPaddle();
    drawBall();
    drawParticles();
  }

  function frame(timestamp) {
    const delta = Math.min((timestamp - (previousFrame || timestamp)) / 1000, 0.033);
    previousFrame = timestamp;
    updateGame(delta);
    draw();
    window.requestAnimationFrame(frame);
  }

  function movePaddleTo(clientX) {
    const bounds = canvas.getBoundingClientRect();
    const x = ((clientX - bounds.left) / bounds.width) * WIDTH;
    paddle.x = Math.max(12, Math.min(WIDTH - paddle.width - 12, x - paddle.width / 2));
  }

  startButton.addEventListener("click", startGame);
  leaderboardForm.addEventListener("submit", submitScore);
  pauseButton.addEventListener("click", togglePause);
  authAccountOpenButton.addEventListener("click", openAuthDialog);
  authOpenButton.addEventListener("click", openAuthDialog);
  authCloseButton.addEventListener("click", () => authDialog.close());
  authDialog.addEventListener("close", placeErrorPopup);
  errorPopupClose.addEventListener("click", hideError);
  authSignoutButton.addEventListener("click", signOut);
  authRecoveryOpenButton.addEventListener("click", openPasswordRecovery);
  authRecoveryForm.addEventListener("submit", handlePasswordRecoverySubmit);
  authRecoveryBackButton.addEventListener("click", () => setAuthMode("login"));
  authChangePasswordOpenButton.addEventListener("click", openPasswordChange);
  authChangePasswordForm.addEventListener("submit", handlePasswordChangeSubmit);
  authChangePasswordCancelButton.addEventListener("click", cancelPasswordChange);
  authTabs.forEach((tab) => {
    tab.addEventListener("click", () => setAuthMode(tab.dataset.authMode));
  });
  authForm.addEventListener("submit", handleAuthSubmit);
  authDialog.addEventListener("click", (event) => {
    if (event.target === authDialog) authDialog.close();
  });
  soundButton.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundButton.setAttribute("aria-pressed", String(soundEnabled));
    soundButton.textContent = soundEnabled ? "Son : activé" : "Son : désactivé";
    if (soundEnabled) initialiseAudio();
  });

  canvas.addEventListener("pointermove", (event) => movePaddleTo(event.clientX));
  canvas.addEventListener("pointerdown", (event) => {
    movePaddleTo(event.clientX);
    if (state === "ready") startGame();
  });

  document.querySelectorAll(".direction-button").forEach((button) => {
    const direction = button.dataset.direction === "left" ? "ArrowLeft" : "ArrowRight";
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      keys.add(direction);
    });
    const stopMoving = () => keys.delete(direction);
    button.addEventListener("pointerup", stopMoving);
    button.addEventListener("pointercancel", stopMoving);
    button.addEventListener("lostpointercapture", stopMoving);
  });

  window.addEventListener("keydown", (event) => {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (["ArrowLeft", "ArrowRight", " "].includes(key)) event.preventDefault();
    if (key === " " && !event.repeat) startGame();
    if (key === "p" && !event.repeat) togglePause();
    keys.add(key);
  });
  window.addEventListener("keyup", (event) => {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    keys.delete(key);
  });
  window.addEventListener("blur", () => keys.clear());

  makeBricks();
  resetBall();
  updateHud();
  setAuthMode("login");
  updateAccountUi();
  updateScreen("ready");
  initializeAuth();
  window.requestAnimationFrame(frame);
})();
