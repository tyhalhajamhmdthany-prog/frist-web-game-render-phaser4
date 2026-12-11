(() => {
    const boardElement = document.getElementById("gameBoard");
    const timerDisplay = document.getElementById("timer");
    const movesDisplay = document.getElementById("moves");
    const matchesDisplay = document.getElementById("matches");
    const message = document.getElementById("message");
    const restartButton = document.getElementById("restartBtn");

    const symbols = ["🍎", "🍓", "🍇", "🍒", "🍋", "🍉", "🍊", "🍍"];
    const CARD_BACK = 0x986bb0;
    const CARD_FRONT = 0xfff0fa;
    const CARD_MATCHED = 0xd8f2df;

    let sceneRef;
    let cards = [];
    let firstCard = null;
    let secondCard = null;
    let locked = false;
    let moves = 0;
    let matches = 0;
    let seconds = 0;
    let timerEvent = null;
    let timerStarted = false;
    let gameOver = false;

    function updateStats() {
        movesDisplay.textContent = String(moves);
        matchesDisplay.textContent = `${matches} / 8`;
        timerDisplay.textContent =
            `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
    }

    function startTimer() {
        if (timerStarted || gameOver || !sceneRef) return;
        timerStarted = true;
        timerEvent = sceneRef.time.addEvent({
            delay: 1000,
            loop: true,
            callback: () => {
                if (gameOver) return;
                seconds++;
                updateStats();
                if (seconds >= 60) endGame(false);
            }
        });
    }

    function setCardFace(card, face) {
        card.faceText.setText(face);
        card.faceText.setColor(face === "❓" ? "#ffffff" : "#333333");
        card.back.setFillStyle(
            card.matched ? CARD_MATCHED : (face === "❓" ? CARD_BACK : CARD_FRONT)
        );
    }

    function flipCard(card) {
        if (locked || gameOver || card.flipped || card.matched) return;

        startTimer();
        card.flipped = true;
        setCardFace(card, card.symbol);

        if (!firstCard) {
            firstCard = card;
            return;
        }

        secondCard = card;
        moves++;
        updateStats();

        if (firstCard.symbol === secondCard.symbol) {
            firstCard.matched = true;
            secondCard.matched = true;
            setCardFace(firstCard, firstCard.symbol);
            setCardFace(secondCard, secondCard.symbol);
            firstCard = null;
            secondCard = null;
            matches++;
            updateStats();

            [card, ...cards.filter(c => c.matched)].forEach(c => {
                c.back.setFillStyle(CARD_MATCHED);
            });

            if (matches === 8) endGame(true);
        } else {
            locked = true;
            sceneRef.time.delayedCall(900, () => {
                if (!firstCard || !secondCard || gameOver) return;
                firstCard.flipped = false;
                secondCard.flipped = false;
                setCardFace(firstCard, "❓");
                setCardFace(secondCard, "❓");
                firstCard = null;
                secondCard = null;
                locked = false;
            });
        }
    }

    function endGame(won) {
        if (gameOver) return;
        gameOver = true;
        locked = true;
        if (timerEvent) timerEvent.remove(false);

        if (won) {
            message.innerHTML = `<div class="result"><div class="trophy">🏆</div><h2>مبروك! فزتي باللعبة 🎉</h2><p>وجدتي كل الأزواج بنجاح!</p><p>المحاولات: ${moves}</p><p>الوقت: ${timerDisplay.textContent}</p></div>`;
            sceneRef.cameras.main.flash(350, 255, 240, 250);
        } else {
            seconds = 60;
            updateStats();
            message.innerHTML = `<div class="result"><div class="trophy">⏰</div><h2>انتهى الوقت! 😢</h2><p>للأسف ما كملتيش جميع الأزواج.</p><p>حاولي مرة ثانية!</p></div>`;
        }
    }

    function resetGame() {
        if (!sceneRef) return;
        if (timerEvent) timerEvent.remove(false);
        sceneRef.children.removeAll();
        cards = [];
        firstCard = null;
        secondCard = null;
        locked = false;
        moves = 0;
        matches = 0;
        seconds = 0;
        timerStarted = false;
        gameOver = false;
        message.innerHTML = "";
        updateStats();

        const shuffled = [...symbols, ...symbols].sort(() => Math.random() - 0.5);
        const width = sceneRef.scale.width;
        const cols = 4;
        const gap = 12;
        const cardWidth = (width - gap * 5) / cols;
        const cardHeight = Math.min(108, cardWidth * 0.88);
        const top = 18;

        shuffled.forEach((symbol, index) => {
            const row = Math.floor(index / cols);
            const col = index % cols;
            const x = gap + col * (cardWidth + gap) + cardWidth / 2;
            const y = top + row * (cardHeight + gap) + cardHeight / 2;

            const back = sceneRef.add.rectangle(x, y, cardWidth, cardHeight, CARD_BACK, 1)
                .setStrokeStyle(2, 0x80549a)
                .setInteractive({ useHandCursor: true });

            const faceText = sceneRef.add.text(x, y, "❓", {
                fontFamily: "Arial, sans-serif",
                fontSize: `${Math.max(27, Math.min(42, cardWidth * 0.43))}px`,
                color: "#ffffff"
            }).setOrigin(0.5);

            const card = { symbol, back, faceText, flipped: false, matched: false };
            back.on("pointerdown", () => flipCard(card));
            back.on("pointerover", () => {
                if (!card.flipped && !card.matched && !locked && !gameOver) back.setScale(1.035);
            });
            back.on("pointerout", () => back.setScale(1));
            cards.push(card);
        });
    }

    class MemoryScene extends Phaser.Scene {
        constructor() { super("MemoryScene"); }
        create() {
            sceneRef = this;
            resetGame();
            this.scale.on("resize", () => resetGame());
        }
    }

    const config = {
        type: Phaser.AUTO,
        parent: "gameBoard",
        width: 560,
        height: 4 * 108 + 5 * 12 + 18,
        backgroundColor: "#ffffff",
        scene: [MemoryScene],
        scale: {
            mode: Phaser.Scale.FIT,
            autoCenter: Phaser.Scale.CENTER_BOTH,
            width: 560,
            height: 4 * 108 + 5 * 12 + 18
        }
    };

    new Phaser.Game(config);
    restartButton.addEventListener("click", () => resetGame());
})();
