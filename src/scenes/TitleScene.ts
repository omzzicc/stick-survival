import Phaser from 'phaser';

export class TitleScene extends Phaser.Scene {
  constructor() {
    super('TitleScene');
  }

  create() {
    const { width, height } = this.scale;

    const bg = this.add.graphics();
    bg.fillGradientStyle(0x0a0a18, 0x0a0a18, 0x1a1030, 0x1a1030, 1);
    bg.fillRect(0, 0, width, height);

    for (let i = 0; i < 40; i++) {
      const x = Phaser.Math.Between(0, width);
      const y = Phaser.Math.Between(0, height);
      const s = Phaser.Math.FloatBetween(1, 3);
      bg.fillStyle(0xffffff, Phaser.Math.FloatBetween(0.1, 0.4));
      bg.fillCircle(x, y, s);
    }

    this.add
      .text(width / 2, height * 0.28, 'STICK SURVIVAL', {
        fontFamily: 'Arial Black, Arial, sans-serif',
        fontSize: '52px',
        color: '#ffaa44',
        stroke: '#ff4400',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, height * 0.38, '스틱맨 서바이벌', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '24px',
        color: '#aaaacc',
      })
      .setOrigin(0.5);

    const startBtn = this.makeButton(width / 2, height * 0.58, 280, 64, '게임 시작', 0x884422);
    startBtn.on('pointerdown', () => this.scene.start('JobSelectScene'));

    this.add
      .text(width / 2, height * 0.85, '10직업 · 20스테이지 · 증강체 · 4보스', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '16px',
        color: '#666688',
      })
      .setOrigin(0.5);

    this.tweens.add({
      targets: startBtn,
      scaleX: 1.04,
      scaleY: 1.04,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  private makeButton(x: number, y: number, w: number, h: number, label: string, color: number) {
    const container = this.add.container(x, y);
    const bg = this.add.graphics();
    bg.fillStyle(color, 0.9);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
    bg.lineStyle(3, 0xffcc66, 0.8);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);
    const text = this.add
      .text(0, 0, label, {
        fontFamily: 'Arial, sans-serif',
        fontSize: '26px',
        color: '#ffffff',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    container.add([bg, text]);
    container.setSize(w, h);
    container.setInteractive(
      new Phaser.Geom.Rectangle(-w / 2, -h / 2, w, h),
      Phaser.Geom.Rectangle.Contains
    );
    return container;
  }
}
