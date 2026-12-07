const gameBoard = document.getElementById("gameBoard");
const timerDisplay = document.getElementById("timer");
const movesDisplay = document.getElementById("moves");
const matchesDisplay = document.getElementById("matches");
const restartBtn = document.getElementById("restartBtn");
const message = document.getElementById("message");

const fruits = ["🍎", "🍓", "🍇", "🍒", "🍋", "🍉", "🍊", "🍍"];

let firstCard = null;
let secondCard = null;
let lockBoard = false;

let moves = 0;
let matches = 0;
let seconds = 0;
let timerInterval = null;
let timerStarted = false;
let gameOver = false;

// الأصوات
let audioContext;

function playSound(type) {
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;

        if (!audioContext) audioContext = new AudioContext();
        if (audioContext.state === "suspended") audioContext.resume();

        const sounds = {
            flip: [400, 0.08],
            match: [700, 0.18],
            win: [900, 0.5],
            lose: [180, 0.5]
        };

        const [frequency, duration] = sounds[type];

        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        oscillator.frequency.value = frequency;
        oscillator.type = "sine";

        gain.gain.setValueAtTime(0.15, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(
            0.001,
            audioContext.currentTime + duration
        );

        oscillator.start();
        oscillator.stop(audioContext.currentTime + duration);

    } catch (error) {
        console.log("الصوت غير متاح");
    }
}

// تشغيل الوقت: دقيقة واحدة فقط
function startTimer() {
    if (timerStarted || gameOver) return;

    timerStarted = true;

    timerInterval = setInterval(() => {

        if (gameOver) {
            clearInterval(timerInterval);
            return;
        }

        seconds++;

        let minutes = Math.floor(seconds / 60);
        let remainingSeconds = seconds % 60;

        timerDisplay.textContent =
            String(minutes).padStart(2, "0") + ":" +
            String(remainingSeconds).padStart(2, "0");

        if (seconds >= 60) {
            seconds = 60;
            loseGame();
            return;
        }

    }, 1000);
}

// إنشاء الكروت
function createGame() {
    clearInterval(timerInterval);

    firstCard = null;
    secondCard = null;
    lockBoard = false;

    moves = 0;
    matches = 0;
    seconds = 0;
    timerStarted = false;
    gameOver = false;

    timerDisplay.textContent = "00:00";
    movesDisplay.textContent = "0";
    matchesDisplay.textContent = "0 / 8";
    message.innerHTML = "";

    document.querySelectorAll(".confetti").forEach(item => item.remove());

    let cards = [...fruits, ...fruits];

    cards.sort(() => Math.random() - 0.5);

    gameBoard.innerHTML = "";

    cards.forEach(fruit => {
        const card = document.createElement("div");

        card.classList.add("card");
        card.dataset.fruit = fruit;
        card.textContent = "❓";

        card.addEventListener("click", () => flipCard(card));

        gameBoard.appendChild(card);
    });
}

// قلب الكرت
function flipCard(card) {
    if (
        lockBoard ||
        gameOver ||
        card.classList.contains("flipped") ||
        card.classList.contains("matched")
    ) return;

    startTimer();

    playSound("flip");

    card.textContent = card.dataset.fruit;
    card.classList.add("flipped");

    if (!firstCard) {
        firstCard = card;
        return;
    }

    secondCard = card;

    moves++;
    movesDisplay.textContent = moves;

    if (firstCard.dataset.fruit === secondCard.dataset.fruit) {

        matches++;
        matchesDisplay.textContent = matches + " / 8";

        firstCard.classList.add("matched");
        secondCard.classList.add("matched");

        playSound("match");

        firstCard = null;
        secondCard = null;

        if (matches === 8) {
            winGame();
        }

    } else {

        lockBoard = true;

        setTimeout(() => {
            if (gameOver) return;

            firstCard.textContent = "❓";
            secondCard.textContent = "❓";

            firstCard.classList.remove("flipped");
            secondCard.classList.remove("flipped");

            firstCard = null;
            secondCard = null;
            lockBoard = false;

        }, 1000);
    }
}

// الاحتفال
function celebrate() {
    for (let i = 0; i < 90; i++) {
        const piece = document.createElement("div");

        piece.classList.add("confetti");
        piece.textContent = ["🎉", "✨", "⭐", "🎊"][i % 4];

        piece.style.left = Math.random() * 100 + "vw";
        piece.style.animationDuration =
            (2 + Math.random() * 3) + "s";

        document.body.appendChild(piece);

        setTimeout(() => piece.remove(), 5000);
    }
}

// الفوز
function winGame() {
    if (gameOver) return;

    gameOver = true;
    lockBoard = true;

    clearInterval(timerInterval);

    playSound("win");
    celebrate();

    message.innerHTML = `
        <div class="result">
            <div class="trophy">🏆</div>
            <h2>مبروك! فزتي باللعبة 🎉</h2>
            <p>وجدتي كل الأزواج بنجاح!</p>
            <p>المحاولات: ${moves}</p>
            <p>الوقت: ${timerDisplay.textContent}</p>
        </div>
    `;
}

// الخسارة بعد دقيقة
function loseGame() {
    if (gameOver) return;

    gameOver = true;
    lockBoard = true;
    timerStarted = false;

    clearInterval(timerInterval);

    seconds = 60;
    timerDisplay.textContent = "01:00";

    playSound("lose");

    message.innerHTML = `
        <div class="result">
            <div class="trophy">⏰</div>
            <h2>انتهى الوقت! 😢</h2>
            <p>للأسف ما كملتيش جميع الأزواج.</p>
            <p>حاولي مرة ثانية!</p>
            <button onclick="createGame()">🔄 إعادة اللعب</button>
        </div>
    `;
}

// إعادة اللعب
restartBtn.addEventListener("click", createGame);

// بدء اللعبة
createGame();