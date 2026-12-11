class GameScene extends Phaser.Scene {
    constructor() {
        super("GameScene");
    }

    preload() {
        this.load.image("player", "assets/player.png");
    }

    create() {
        this.add.text(20, 20, "Arrow keys: move", {
            fontFamily: "Arial",
            fontSize: "20px",
            color: "#000000"
        });

        this.player = this.physics.add.image(400, 240, "player");
        this.player.setCollideWorldBounds(true);
        this.player.setDamping(true);
        this.player.setDrag(0.001);
        this.player.setMaxVelocity(220);

        this.cursors = this.input.keyboard.createCursorKeys();
    }

    update() {
        const speed = 220;
        let vx = 0;
        let vy = 0;

        if (this.cursors.left.isDown) vx = -speed;
        if (this.cursors.right.isDown) vx = speed;
        if (this.cursors.up.isDown) vy = -speed;
        if (this.cursors.down.isDown) vy = speed;

        const direction = new Phaser.Math.Vector2(vx, vy);

        if (direction.length() > 0) {
            direction.normalize().scale(speed);
        }

        this.player.setVelocity(direction.x, direction.y);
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

const game = new Phaser.Game(config);