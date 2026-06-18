import Phaser from 'phaser';

export class PauseOverlay {
  private container: Phaser.GameObjects.Container;
  private visible = false;
  private onResume: () => void;
  private onTitle: () => void;

  constructor(
    scene: Phaser.Scene,
    onResume: () => void,
    onTitle: () => void
  ) {
    this.onResume = onResume;
    this.onTitle = onTitle;
    const { width, height } = scene.scale;

    this.container = scene.add.container(0, 0).setScrollFactor(0).setDepth(3000).setVisible(false);

    const dim = scene.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.65);
    const panel = scene.add.graphics();
    panel.fillStyle(0x1a1a2e, 0.95);
    panel.fillRoundedRect(width / 2 - 180, height / 2 - 120, 360, 240, 16);
    panel.lineStyle(3, 0x6688aa, 0.8);
    panel.strokeRoundedRect(width / 2 - 180, height / 2 - 120, 360, 240, 16);

    const title = scene.add
      .text(width / 2, height / 2 - 70, '⏸ 일시정지', {
        fontFamily: 'Arial Black, Arial',
        fontSize: '32px',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    const resumeBtn = this.makeBtn(scene, width / 2, height / 2, '계속하기', 0x336655, () => this.hide());
    const titleBtn = this.makeBtn(scene, width / 2, height / 2 + 70, '타이틀로', 0x553344, () => this.onTitle());

    this.container.add([dim, panel, title, resumeBtn, titleBtn]);
  }

  private makeBtn(
    scene: Phaser.Scene,
    x: number,
    y: number,
    label: string,
    color: number,
    cb: () => void
  ) {
    const c = scene.add.container(x, y);
    const bg = scene.add.graphics();
    bg.fillStyle(color, 0.95);
    bg.fillRoundedRect(-120, -24, 240, 48, 10);
    const text = scene.add
      .text(0, 0, label, { fontFamily: 'Arial', fontSize: '20px', color: '#fff' })
      .setOrigin(0.5);
    c.add([bg, text]);
    c.setSize(240, 48);
    c.setInteractive(new Phaser.Geom.Rectangle(-120, -24, 240, 48), Phaser.Geom.Rectangle.Contains);
    c.on('pointerdown', cb);
    return c;
  }

  show() {
    if (this.visible) return;
    this.visible = true;
    this.container.setVisible(true);
  }

  hide() {
    if (!this.visible) return;
    this.visible = false;
    this.container.setVisible(false);
    this.onResume();
  }

  isPaused() {
    return this.visible;
  }
}
