import Phaser from 'phaser';
import { addGold, updateBestCycle } from '../data/meta';

export class ResultScene extends Phaser.Scene {
  constructor() {
    super('ResultScene');
  }

  init(data: { won: boolean; stage: number; cycle: number; gold: number }) {
    this.registry.set('resultData', data);
  }

  create() {
    const data = this.registry.get('resultData') as {
      won: boolean;
      stage: number;
      cycle: number;
      gold: number;
    };
    const { width, height } = this.scale;

    addGold(data.gold);
    if (data.won) updateBestCycle(data.cycle);

    const bg = this.add.graphics();
    bg.fillGradientStyle(0x0a0a18, 0x0a0a18, 0x1a1030, 0x1a1030, 1);
    bg.fillRect(0, 0, width, height);

    const title = data.won ? '런 클리어!' : 'GAME OVER';
    const color = data.won ? '#44ff88' : '#ff6666';

    this.add
      .text(width / 2, height * 0.25, title, {
        fontFamily: 'Arial Black, Arial',
        fontSize: '48px',
        color,
      })
      .setOrigin(0.5);

    this.add
      .text(
        width / 2,
        height * 0.42,
        `스테이지 ${data.stage}/20 · 회차 ${data.cycle}\n획득 골드: ${data.gold}`,
        { fontFamily: 'Arial', fontSize: '22px', color: '#ccccdd', align: 'center' }
      )
      .setOrigin(0.5);

    if (data.won) {
      const nextBtn = this.makeBtn(width / 2, height * 0.62, `회차 ${data.cycle + 1} 시작 (증강 리셋)`, 0x336655);
      nextBtn.on('pointerdown', () => {
        this.registry.set('cycle', data.cycle + 1);
        this.registry.set('stage', 1);
        this.registry.set('augments', []);
        this.registry.set('runGold', 0);
        this.scene.start('GameScene', { resume: true });
      });
    }

    const retryBtn = this.makeBtn(width / 2, height * 0.72, '다시 도전', 0x553344);
    retryBtn.on('pointerdown', () => {
      this.registry.set('stage', 1);
      this.registry.set('cycle', 1);
      this.registry.set('augments', []);
      this.registry.set('runGold', 0);
      this.scene.start('DifficultySelectScene');
    });

    const titleBtn = this.makeBtn(width / 2, height * 0.82, '타이틀로', 0x334455);
    titleBtn.on('pointerdown', () => this.scene.start('TitleScene'));
  }

  private makeBtn(x: number, y: number, label: string, color: number) {
    const c = this.add.container(x, y);
    const bg = this.add.graphics();
    bg.fillStyle(color, 0.9);
    bg.fillRoundedRect(-160, -24, 320, 48, 10);
    const text = this.add.text(0, 0, label, { fontFamily: 'Arial', fontSize: '17px', color: '#fff' }).setOrigin(0.5);
    c.add([bg, text]);
    c.setSize(320, 48);
    c.setInteractive(new Phaser.Geom.Rectangle(-160, -24, 320, 48), Phaser.Geom.Rectangle.Contains);
    return c;
  }
}
