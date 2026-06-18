import Phaser from 'phaser';
import { JobId } from '../data/jobs';
import { rollAugmentChoices, AugmentDef, TIER_COLORS } from '../data/augments';

export class AugmentSelectScene extends Phaser.Scene {
  private choices: AugmentDef[] = [];

  constructor() {
    super('AugmentSelectScene');
  }

  create() {
    const { width, height } = this.scale;
    const jobId = (this.registry.get('selectedJob') as JobId) ?? 'greatsword';
    const owned: string[] = this.registry.get('augments') ?? [];
    this.choices = rollAugmentChoices(jobId, 3, owned);

    const bg = this.add.graphics();
    bg.fillStyle(0x000000, 0.85);
    bg.fillRect(0, 0, width, height);

    this.add
      .text(width / 2, 50, `스테이지 ${this.registry.get('stage')} 클리어!`, {
        fontFamily: 'Arial Black, Arial',
        fontSize: '28px',
        color: '#ffaa44',
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, 95, '증강체를 1개 선택하세요', {
        fontFamily: 'Arial',
        fontSize: '20px',
        color: '#ccccdd',
      })
      .setOrigin(0.5);

    const cardW = 280;
    const gap = 40;
    const startX = width / 2 - (cardW * 3 + gap * 2) / 2 + cardW / 2;

    this.choices.forEach((aug, i) => {
      const x = startX + i * (cardW + gap);
      const y = height * 0.48;
      const card = this.makeCard(x, y, cardW, 220, aug);
      card.on('pointerdown', () => this.pick(aug.id));
    });
  }

  private makeCard(x: number, y: number, w: number, h: number, aug: AugmentDef) {
    const c = this.add.container(x, y);
    const tierColor = TIER_COLORS[aug.tier];
    const bg = this.add.graphics();
    bg.fillStyle(0x1a1a2e, 0.95);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
    bg.lineStyle(3, tierColor, 1);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);

    const tierLabel = this.add
      .text(0, -h / 2 + 24, aug.tier.toUpperCase(), {
        fontFamily: 'Arial',
        fontSize: '13px',
        color: `#${tierColor.toString(16).padStart(6, '0')}`,
      })
      .setOrigin(0.5);
    const name = this.add
      .text(0, -20, aug.name, { fontFamily: 'Arial Black, Arial', fontSize: '22px', color: '#fff', align: 'center', wordWrap: { width: w - 24 } })
      .setOrigin(0.5);
    const slot = this.add
      .text(0, 10, `[${aug.slot}]`, { fontFamily: 'Arial', fontSize: '14px', color: '#888899' })
      .setOrigin(0.5);
    const desc = this.add
      .text(0, 55, aug.desc, { fontFamily: 'Arial', fontSize: '15px', color: '#bbbccc', align: 'center', wordWrap: { width: w - 30 } })
      .setOrigin(0.5);

    c.add([bg, tierLabel, name, slot, desc]);
    c.setSize(w, h);
    c.setInteractive(new Phaser.Geom.Rectangle(-w / 2, -h / 2, w, h), Phaser.Geom.Rectangle.Contains);
    return c;
  }

  private pick(id: string) {
    const owned: string[] = [...(this.registry.get('augments') ?? [])];
    owned.push(id);
    this.registry.set('augments', owned);
    const stage: number = this.registry.get('stage') ?? 1;
    this.registry.set('stage', stage + 1);
    this.scene.start('GameScene', { resume: true });
  }
}
