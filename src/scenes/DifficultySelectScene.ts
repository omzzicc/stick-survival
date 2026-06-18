import Phaser from 'phaser';
import { DIFFICULTY_TIERS } from '../data/difficulty';

export class DifficultySelectScene extends Phaser.Scene {
  private level = 5;

  constructor() {
    super('DifficultySelectScene');
  }

  create() {
    const { width, height } = this.scale;
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x0a0a18, 0x0a0a18, 0x12122a, 0x12122a, 1);
    bg.fillRect(0, 0, width, height);

    this.add
      .text(width / 2, 50, '난이도 선택', {
        fontFamily: 'Arial Black, Arial',
        fontSize: '32px',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    const info = this.add
      .text(width / 2, height * 0.35, '', {
        fontFamily: 'Arial',
        fontSize: '18px',
        color: '#aaaacc',
        align: 'center',
      })
      .setOrigin(0.5);

    const sliderBg = this.add.graphics();
    const sliderKnob = this.add.circle(width / 2, height * 0.5, 16, 0xffaa44);
    sliderKnob.setInteractive({ useHandCursor: true });

    const drawSlider = () => {
      const tier = DIFFICULTY_TIERS[this.level - 1];
      info.setText(
        `Lv.${tier.level} ${tier.name}\n적 HP ×${tier.hpMult}  공격 ×${tier.atkMult}\n스폰 ×${tier.spawnMult}  보상 ×${tier.goldMult}`
      );
      sliderBg.clear();
      const sx = width * 0.15;
      const ex = width * 0.85;
      const y = height * 0.5;
      sliderBg.lineStyle(6, 0x334455, 1);
      sliderBg.lineBetween(sx, y, ex, y);
      for (let i = 1; i <= 10; i++) {
        const x = sx + ((ex - sx) * (i - 1)) / 9;
        sliderBg.fillStyle(i === this.level ? 0xffaa44 : 0x556677, 1);
        sliderBg.fillCircle(x, y, i === this.level ? 10 : 6);
      }
      sliderKnob.setPosition(sx + ((ex - sx) * (this.level - 1)) / 9, y);
    };

    drawSlider();

    for (let i = 1; i <= 10; i++) {
      const sx = width * 0.15;
      const ex = width * 0.85;
      const x = sx + ((ex - sx) * (i - 1)) / 9;
      const y = height * 0.5;
      const zone = this.add.zone(x, y, 60, 60).setInteractive();
      zone.on('pointerdown', () => {
        this.level = i;
        drawSlider();
      });
    }

    const backBtn = this.makeBtn(width * 0.15, height - 50, '← 직업 선택', 0x334455);
    backBtn.on('pointerdown', () => this.scene.start('JobSelectScene'));

    const startBtn = this.makeBtn(width * 0.85, height - 50, '전투 시작 →', 0x884422);
    startBtn.on('pointerdown', () => {
      this.registry.set('difficulty', this.level);
      this.registry.set('stage', 1);
      this.registry.set('cycle', 1);
      this.registry.set('augments', []);
      this.registry.set('runGold', 0);
      this.scene.start('GameScene');
    });

    drawSlider();
  }

  private makeBtn(x: number, y: number, label: string, color: number) {
    const c = this.add.container(x, y);
    const bg = this.add.graphics();
    bg.fillStyle(color, 0.9);
    bg.fillRoundedRect(-80, -22, 160, 44, 10);
    const text = this.add.text(0, 0, label, { fontFamily: 'Arial', fontSize: '15px', color: '#fff' }).setOrigin(0.5);
    c.add([bg, text]);
    c.setSize(160, 44);
    c.setInteractive(new Phaser.Geom.Rectangle(-80, -22, 160, 44), Phaser.Geom.Rectangle.Contains);
    return c;
  }
}
