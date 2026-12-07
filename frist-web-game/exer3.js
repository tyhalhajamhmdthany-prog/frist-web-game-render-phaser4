const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreText = document.getElementById("scoreText");
const statusText = document.getElementById("statusText");
const resetButton = document.getElementById("resetButton");

const playerSize = 30;
const coinSize = 16;
const step = 10;
const targetScore = 5;

let playerX = 50;
let playerY = 50;

let coinX = 200;
let coinY = 150;

let score = 0;
let gameWon = false;

function drawGame() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Player: a filled square.
    ctx.fillStyle = "#222";

    ctx.fillRect(
        playerX,
        playerY,
        playerSize,
        playerSize
    );

    // Coin: an outlined circle, centered inside its hitbox.
    ctx.beginPath();

    ctx.arc(
        coinX + coinSize / 2,
        coinY + coinSize / 2,
        coinSize / 2,
        0,
        Math.PI * 2
    );

    ctx.strokeStyle = "#111";
    ctx.lineWidth = 3;
    ctx.stroke();
}

function checkCollision() {

    return (
        playerX < coinX + coinSize &&
        playerX + playerSize > coinX &&
        playerY < coinY + coinSize &&
        playerY + playerSize > coinY
    );
}

function placeCoin() {

    let attempts = 0;

    do {
        coinX = Math.random() * (canvas.width - coinSize);
        coinY = Math.random() * (canvas.height - coinSize);

        attempts += 1;

    } while (checkCollision() && attempts < 100);

    // Safe fallback if a random location overlaps the player repeatedly.
    if (checkCollision()) {
        coinX = canvas.width - coinSize;
        coinY = canvas.height - coinSize;
    }
}

function updateScore() {

    scoreText.textContent =
        "Score: " + score + " / " + targetScore;
}

function checkCoin() {

    if (!checkCollision()) return;

    score += 1;

    updateScore();

    if (score >= targetScore) {

        gameWon = true;

        statusText.textContent =
            "You win! Press Reset game to play again.";

        return;
    }

    statusText.textContent =
        "Coin collected. Find the next one.";

    placeCoin();
}

function movePlayer(dx, dy) {

    if (gameWon) return;

    playerX += dx * step;
    playerY += dy * step;

    // Clamp the player so the square stays inside the Canvas.
    playerX = Math.max(
        0,
        Math.min(playerX, canvas.width - playerSize)
    );

    playerY = Math.max(
        0,
        Math.min(playerY, canvas.height - playerSize)
    );

    checkCoin();

    drawGame();
}

document.addEventListener("keydown", function (event) {

    const moves = {
        ArrowRight: [1, 0],
        ArrowLeft: [-1, 0],
        ArrowDown: [0, 1],
        ArrowUp: [0, -1]
    };

    if (!(event.key in moves)) return;

    event.preventDefault();

    if (event.repeat) return;

    movePlayer(
        moves[event.key][0],
        moves[event.key][1]
    );

});

resetButton.addEventListener("click", function () {

    playerX = 50;
    playerY = 50;

    score = 0;
    gameWon = false;

    statusText.textContent = "Collect the coin.";

    placeCoin();

    updateScore();

    drawGame();
});

// Start game.
updateScore();
drawGame();