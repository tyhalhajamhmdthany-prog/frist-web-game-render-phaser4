const player = document.getElementById("player");
const coin = document.getElementById("coin");
const scoreText = document.getElementById("score");
const game = document.getElementById("game");

let x = 50;
let y = 50;
let score = 0;

const step = 10;

document.addEventListener("keydown", function(event) {

    if (
        event.key === "ArrowUp" ||
        event.key === "ArrowDown" ||
        event.key === "ArrowLeft" ||
        event.key === "ArrowRight"
    ) {
        event.preventDefault();
    }

    if (event.key === "ArrowUp") {
        y -= step;
    }

    if (event.key === "ArrowDown") {
        y += step;
    }

    if (event.key === "ArrowLeft") {
        x -= step;
    }

    if (event.key === "ArrowRight") {
        x += step;
    }

    // منع المربع من الخروج من مساحة اللعبة
    x = Math.max(0, Math.min(x, game.clientWidth - player.offsetWidth));
    y = Math.max(0, Math.min(y, game.clientHeight - player.offsetHeight));

    // تحريك المربع الأزرق
    player.style.left = x + "px";
    player.style.top = y + "px";

    // التحقق من اصطدام المربع بالدائرة
    const playerLeft = x;
    const playerRight = x + player.offsetWidth;
    const playerTop = y;
    const playerBottom = y + player.offsetHeight;

    const coinLeft = coin.offsetLeft;
    const coinRight = coinLeft + coin.offsetWidth;
    const coinTop = coin.offsetTop;
    const coinBottom = coinTop + coin.offsetHeight;

    if (
        playerRight > coinLeft &&
        playerLeft < coinRight &&
        playerBottom > coinTop &&
        playerTop < coinBottom
    ) {
        // زيادة النقاط
        score++;
        scoreText.textContent = score;

        // نقل الدائرة لمكان جديد
        const maxX = game.clientWidth - coin.offsetWidth;
        const maxY = game.clientHeight - coin.offsetHeight;

        coin.style.left = Math.floor(Math.random() * (maxX + 1)) + "px";
        coin.style.top = Math.floor(Math.random() * (maxY + 1)) + "px";
    }

});