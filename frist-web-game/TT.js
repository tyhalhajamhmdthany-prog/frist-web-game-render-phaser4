class GameScene extends Phaser.Scene {
    constructor() {
        super("GameScene");
    }

    create() {
        this.score = 0;
        this.gameWidth = 800;
        this.gameHeight = 480;

        this.add.text(400, 24, "Collect the Coin", {
            fontFamily: "Arial",
            fontSize: "28px",
            color: "#222222"
        }).setOrigin(0.5);

        this.scoreText = this.add.text(20, 65, "Score: 0", {
            fontFamily: "Arial",
            fontSize: "20px",
            color: "#222222"
        });

        // Player and coin are drawn with Phaser shapes; no image files are needed.
        this.player = this.add.rectangle(90, 120, 38, 38, 0x2474e8);
        this.physics.add.existing(this.player);
        this.player.body.setCollideWorldBounds(true);
        this.player.body.setAllowGravity(false);

        this.coin = this.add.circle(400, 240, 13, 0xffc928);
        this.physics.add.existing(this.coin, true);

        this.cursors = this.input.keyboard.createCursorKeys();

        this.physics.add.overlap(this.player, this.coin, () => {
            this.score += 1;
            this.scoreText.setText("Score: " + this.score);
            this.moveCoin();
        });

        this.add.text(400, 455, "Use the arrow keys to move", {
            fontFamily: "Arial",
            fontSize: "16px",
            color: "#555555"
        }).setOrigin(0.5);
    }

    moveCoin() {
        const x = Phaser.Math.Between(25, this.gameWidth - 25);
        const y = Phaser.Math.Between(90, this.gameHeight - 35);
        this.coin.setPosition(x, y);
        this.coin.body.updateFromGameObject();
    }

    update() {
        const speed = 230;
        let vx = 0;
        let vy = 0;

        if (this.cursors.left.isDown) vx = -speed;
        else if (this.cursors.right.isDown) vx = speed;

        if (this.cursors.up.isDown) vy = -speed;
        else if (this.cursors.down.isDown) vy = speed;

        if (vx !== 0 && vy !== 0) {
            vx *= Math.SQRT1_2;
            vy *= Math.SQRT1_2;
        }

        this.player.body.setVelocity(vx, vy);
    }
}

const config = {
    type: Phaser.AUTO,
    width: 800,
    height: 480,
    parent: "game-container",
    backgroundColor: "#eeeeee",
    physics: {
        default: "arcade",
        arcade: { debug: false }
    },
    scene: [GameScene]
};

new Phaser.Game(config);
