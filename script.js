document.addEventListener("DOMContentLoaded", () => {
  // screens
  const startScreen = document.getElementById("startScreen");
  const nameScreen = document.getElementById("nameScreen");
  const gameScreen = document.getElementById("gameScreen");

  // buttons
  const playButton = document.getElementById("playButton");
  const startGameButton = document.getElementById("startGameButton");
  const resetGameButton = document.getElementById("resetGameButton");
  const helpButton = document.getElementById("helpButton");

  // help modal
  const helpModal = document.getElementById("helpModal");
  const closeHelpButton = document.getElementById("closeHelpButton");

  // game over modal
  const gameOverModal = document.getElementById("gameOverModal");
  const winnerText = document.getElementById("winnerText");
  const newGameSameButton = document.getElementById("newGameSameButton");
  const newGameChangeButton = document.getElementById("newGameChangeButton");

  // player entry
  const playerOneInput = document.getElementById("playerOneInput");
  const playerTwoInput = document.getElementById("playerTwoInput");

  // scoreboard
  const playerOneDisplay = document.getElementById("playerOneDisplay");
  const playerTwoDisplay = document.getElementById("playerTwoDisplay");
  const timerDisplay = document.getElementById("timerDisplay");

  // letters
  const playerOneLetters = document.getElementById("playerOneLetters");
  const playerTwoLetters = document.getElementById("playerTwoLetters");

  // status
  const statusText = document.getElementById("statusText");

  // court setup
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const canvasWidth = canvas.width;
  const canvasHeight = canvas.height;

  // game state
  let gameState = {
    playerOneName: "Player 1",
    playerTwoName: "Player 2",
    currentPlayer: 1,
    playerOneScore: 0,
    playerTwoScore: 0,
    mode: "start",
  };

  // timer
  let timerInterval = null;
  let timeRemaining = 15;
  let timerPaused = false;

  // basketball properties
  let ball = {
    x: 150,
    y: canvasHeight - 100,
    radius: 12,
  };

  // hoop properties
  let hoop = {
    x: canvasWidth - 120,
    y: 200,
    width: 60,
    height: 10,
  };

  // aim properties
  let aimAngle = -45;
  let angleLocked = false;

  // power properties
  let power = 0;
  let isCharging = false;

  // physics properties
  let velocityX = 0;
  let velocityY = 0;
  let gravity = 0.4;
  let animationId = null;

  // horse rules properties
  let challengeActive = false;
  let challengeX = 0;
  let challengeY = 0;
  let challengeSetter = null;

  // original shot position properties
  let shotOriginX = 0;
  let shotOriginY = 0;

  // timer logic
  function startTimer() {
    timeRemaining = 15;
    updateTimerDisplay();
    clearInterval(timerInterval);

    timerInterval = setInterval(() => {
      if (timerPaused) return;
      timeRemaining--;
      updateTimerDisplay();

      if (timeRemaining <= 0) {
        clearInterval(timerInterval);
        handleTimeOut();
      }
    }, 1000);
  }

  function updateTimerDisplay() {
    timerDisplay.textContent = timeRemaining;
  }

  function handleTimeOut() {
    statusText.textContent = "Time's up! Shot Missed.";
    switchTurn();
  }

  // switch turns
  function switchTurn() {
    gameState.currentPlayer = gameState.currentPlayer === 1 ? 2 : 1;

    angleLocked = false;
    power = 0;
    isCharging = false;

    document.getElementById("powerbar").style.height = "0%";

    updateActivePlayerHighlight();

    const currentName =
      gameState.currentPlayer === 1
        ? gameState.playerOneName
        : gameState.playerTwoName;

    statusText.textContent = `${currentName}: Choose your shooting spot.`;

    gameState.mode = "chooseSpot";

    // if copying a shot, force same location
    if (challengeActive) {
      ball.x = challengeX;
      ball.y = challengeY;

      statusText.textContent = "Match the shot from the same spot!";

      // allow player to aim immediately
      gameState.mode = "aim";
    } else {
      ball.x = 150;
      ball.y = canvasHeight - 100;

      statusText.textContent = `${currentName}: Choose your shooting spot.`;

      gameState.mode = "chooseSpot";
    }

    drawScene();
    startTimer();
  }

  // letter assignmnet
  function addLetterToCurrentPlayer() {
    if (gameState.currentPlayer === 1) {
      gameState.playerOneScore++;

      if (gameState.playerOneScore === 5) {
        showGameOver(gameState.playerOneName);
        return;
      }
    } else {
      gameState.playerTwoScore++;

      if (gameState.playerTwoScore === 5) {
        showGameOver(gameState.playerTwoName);
        return;
      }
    }

    updateLetterDisplay();
  }

  // scene control
  function showScreen(screen) {
    startScreen.classList.remove("active");
    nameScreen.classList.remove("active");
    gameScreen.classList.remove("active");
    screen.classList.add("active");
  }

  // start button
  playButton.addEventListener("click", () => {
    gameState.mode = "nameEntry";
    showScreen(nameScreen);
  });

  startGameButton.addEventListener("click", () => {
    gameState.playerOneName = playerOneInput.value || "Player 1";
    gameState.playerTwoName = playerTwoInput.value || "Player 2";

    playerOneDisplay.textContent = gameState.playerOneName;
    playerTwoDisplay.textContent = gameState.playerTwoName;

    gameState.currentPlayer = 1;
    gameState.mode = "chooseSpot";

    showScreen(gameScreen);
    drawScene();
    startTimer();
  });

  // reset game
  resetGameButton.addEventListener("click", () => {
    // reset scores
    gameState.playerOneScore = 0;
    gameState.playerTwoScore = 0;

    updateLetterDisplay();

    // reset challenge
    challengeActive = false;

    // reset player
    gameState.currentPlayer = 1;
    updateActivePlayerHighlight();

    // reset ball
    ball.x = 150;
    ball.y = canvasHeight - 100;

    // reset game mode
    gameState.mode = "chooseSpot";

    statusText.textContent = `${gameState.playerOneName}: Choose your shooting spot.`;

    drawScene();
    startTimer();
  });

  // new game with same players
  newGameSameButton.addEventListener("click", () => {
    gameOverModal.classList.remove("modal-show");

    gameState.playerOneScore = 0;
    gameState.playerTwoScore = 0;
    updateLetterDisplay();

    gameState.currentPlayer = 1;
    updateActivePlayerHighlight();

    switchTurn();
  });

  // new game with new players
  if (newGameChangeButton) {
    newGameChangeButton.addEventListener("click", () => {
      gameOverModal.classList.remove("modal-show");
      showScreen(nameScreen);
    });
  }

  // help button
  helpButton.addEventListener("click", () => {
    helpModal.classList.add("show");
  });

  // close help
  closeHelpButton.addEventListener("click", () => {
    helpModal.classList.remove("show");
  });

  // ball movement on court
  canvas.addEventListener("click", (event) => {
    if (gameState.mode !== "chooseSpot") return;

    // prevents moving the ball if copying a shot
    if (challengeActive) return;

    const rect = canvas.getBoundingClientRect();
    ball.x = event.clientX - rect.left;
    ball.y = event.clientY - rect.top;

    gameState.mode = "aim";
    statusText.textContent = "Now aim your shot.";
    drawScene();
  });

  canvas.addEventListener("mousemove", (event) => {
    if (gameState.mode !== "aim" || angleLocked) return;

    const rect = canvas.getBoundingClientRect();
    const mouseY = event.clientY - rect.top;

    const deltaY = mouseY - ball.y;

    aimAngle = -90 + (deltaY / canvasHeight) * 180;
    aimAngle = Math.max(-150, Math.min(-30, aimAngle));

    drawScene();
  });

  canvas.addEventListener("mousedown", () => {
    if (gameState.mode !== "aim") return;

    angleLocked = true;
    gameState.mode = "power";
    isCharging = true;
    power = 0;

    statusText.textContent = "Drag vertically to build power.";
  });

  document.addEventListener("mousemove", (event) => {
    if (gameState.mode !== "power" || !isCharging) return;

    const rect = canvas.getBoundingClientRect();
    const mouseY = event.clientY - rect.top;

    const deltaY = ball.y - mouseY;
    power = Math.max(0, Math.min(100, deltaY));

    document.getElementById("powerbar").style.height = power + "%";
  });

  document.addEventListener("mouseup", () => {
    if (gameState.mode !== "power") return;
    isCharging = false;
    shootBall();
  });

  function shootBall() {
    // store where shot started
    shotOriginX = ball.x;
    shotOriginY = ball.y;

    const radians = (aimAngle * Math.PI) / 180;
    const force = power * 0.2;

    velocityX = force * Math.cos(radians);
    velocityY = force * Math.sin(radians);

    gameState.mode = "shooting";
    document.getElementById("powerbar").style.height = "0%";
    animateShot();
  }

  function animateShot() {
    animationId = requestAnimationFrame(animateShot);

    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    drawCourt();
    drawHoop();

    velocityY += gravity; // apply gravity

    // updates position
    ball.x += velocityX;
    ball.y += velocityY;

    drawBall();

    // bounce off left wall
    if (ball.x < ball.radius) {
      ball.x = ball.radius;
      velocityX *= -0.7;
    }

    // bounce off right wall
    if (ball.x > canvasWidth - ball.radius) {
      ball.x = canvasWidth - ball.radius;
      velocityX *= -0.7;
    }

    // bounce off top
    if (ball.y < ball.radius) {
      ball.y = ball.radius;
      velocityY *= -0.7;
    }

    // backboard collision
    let backboardX = hoop.x + hoop.width - 5;
    let backboardTop = hoop.y - 40;
    let backboardBottom = hoop.y + 30;

    if (
      ball.x + ball.radius > backboardX &&
      ball.x - ball.radius < backboardX + 10 &&
      ball.y > backboardTop &&
      ball.y < backboardBottom
    ) {
      velocityX *= -0.8;
      ball.x = backboardX - ball.radius;
    }

    // rim detection
    if (
      ball.x > hoop.x &&
      ball.x < hoop.x + hoop.width &&
      ball.y > hoop.y &&
      ball.y < hoop.y + hoop.height
    ) {
      cancelAnimationFrame(animationId);
      handleMadeShot();
      return;
    }

    // stops the ball if it hits the ground
    if (ball.y > canvasHeight - ball.radius) {
      cancelAnimationFrame(animationId);
      handleMissedShot();
    }
  }

  // shot result handlers
  function handleMadeShot() {
    statusText.textContent = "Shot Made!";

    ctx.fillStyle = "gold";
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius + 5, 0, Math.PI * 2);
    ctx.fill();

    // if no challenge exists, create one
    if (!challengeActive) {
      challengeActive = true;
      challengeX = shotOriginX;
      challengeY = shotOriginY;
      challengeSetter = gameState.currentPlayer;
    } else {
      // challenge was matched
      challengeActive = false;
    }

    setTimeout(() => {
      velocityX = 0;
      velocityY = 0;
      switchTurn();
    }, 1000);
  }

  function handleMissedShot() {
    statusText.textContent = "Missed Shot!";

    // only give a letter if a challenge exists
    if (challengeActive && gameState.currentPlayer !== challengeSetter) {
      addLetterToCurrentPlayer();
      challengeActive = false;
    }

    setTimeout(() => {
      switchTurn();
    }, 1000);
  }

  // game over function
  function showGameOver(winnername) {
    statusText.textContent = `${winnerName} wins the game!`;

    clearInterval(timerInterval);
    gameState.mode = "gameOver";

    winnerText.textContent = `${winnerName} Wins!`;
    gameOverModal.classList.add("modal-show");
  }

  // draw functions
  function drawCourt() {
    ctx.fillStyle = "#e6c28b";
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  }

  function drawHoop() {
    // rim
    ctx.fillStyle = "red";
    ctx.fillRect(hoop.x, hoop.y, hoop.width, hoop.height);

    // backboard
    ctx.fillStyle = "#888";
    ctx.fillRect(hoop.x + hoop.width - 5, hoop.y - 40, 10, 70);
  }

  function drawBall() {
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fillStyle = "orange";
    ctx.fill();
    ctx.closePath();
  }

  function drawAimLine() {
    if (gameState.mode !== "aim") return;

    const radians = (aimAngle * Math.PI) / 180;
    const endX = ball.x + 120 * Math.cos(radians);
    const endY = ball.y + 120 * Math.sin(radians);

    ctx.beginPath();
    ctx.moveTo(ball.x, ball.y);
    ctx.lineTo(endX, endY);
    ctx.strokeStyle = "black";
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  function drawScene() {
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    drawCourt();
    drawHoop();
    drawBall();
    drawAimLine();
  }

  function updateLetterDisplay() {
    playerOneLetters.textContent = generateLetterString(
      gameState.playerOneScore,
    );
    playerTwoLetters.textContent = generateLetterString(
      gameState.playerTwoScore,
    );
  }

  function generateLetterString(score) {
    const letters = ["H", "O", "R", "S", "E"];
    let result = "";

    for (let i = 0; i < letters.length; i++) {
      if (i < score) {
        result += letters[i] + " ";
      } else {
        result += "_ ";
      }
    }
    return result.trim();
  }

  function updateActivePlayerHighlight() {
    playerOneDisplay.classList.remove("active-player");
    playerTwoDisplay.classList.remove("active-player");

    if (gameState.currentPlayer === 1) {
      playerOneDisplay.classList.add("active-player");
    } else {
      playerTwoDisplay.classList.add("active-player");
    }
  }
});
