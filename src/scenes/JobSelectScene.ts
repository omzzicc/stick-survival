import Phaser from 'phaser';
import { JOBS, JobId } from '../data/jobs';
import { StickmanRenderer } from '../graphics/StickmanRenderer';

export class JobSelectScene extends Phaser.Scene {
  private selectedId: JobId = 'greatsword';
  private previewGfx!: Phaser.GameObjects.Graphics;
  private weaponGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private infoText!: Phaser.GameObjects.Text;
  private cards: Phaser.GameObjects.Container[] = [];

  constructor() {
    super('JobSelectScene');
  }

  create() {
    const { width, height } = this.scale;

    const bg = this.add.graphics();
    bg.fillGradientStyle(0x0a0a18, 0x0a0a18, 0x12122a, 0x12122a, 1);
    bg.fillRect(0, 0, width, height);

    this.add
      .text(width / 2, 40, '직업 선택', {
        fontFamily: 'Arial Black, Arial, sans-serif',
        fontSize: '32px',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    this.previewGfx = this.add.graphics();
    this.weaponGfx = this.add.graphics();
    this.fxGfx = this.add.graphics();

    const previewContainer = this.add.container(width * 0.5, height * 0.72);
    previewContainer.add([this.previewGfx, this.weaponGfx, this.fxGfx]);

    this.infoText = this.add
      .text(width * 0.5, height * 0.88, '', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '18px',
        color: '#ccccdd',
        align: 'center',
        wordWrap: { width: 280 },
      })
      .setOrigin(0.5);

    const cols = 5;
    const cardW = 150;
    const cardH = 72;
    const startX = width * 0.5 - ((cols - 1) * (cardW + 10)) / 2;
    const startY = height * 0.18;

    JOBS.forEach((job, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = startX + col * (cardW + 16);
      const y = startY + row * (cardH + 10);
      const card = this.makeJobCard(x, y, cardW, cardH, job.id);
      this.cards.push(card);
    });

    const backBtn = this.makeSmallBtn(80, height - 40, '← 뒤로', 0x334455);
    backBtn.on('pointerdown', () => this.scene.start('TitleScene'));

    const startBtn = this.makeSmallBtn(width - 100, height - 40, '전투 시작 →', 0x884422);
    startBtn.on('pointerdown', () => {
      this.registry.set('selectedJob', this.selectedId);
      this.scene.start('DifficultySelectScene');
    });

    this.selectJob(this.selectedId);

    this.tweens.add({
      targets: previewContainer,
      y: previewContainer.y - 8,
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  private makeJobCard(x: number, y: number, w: number, h: number, id: JobId) {
    const job = JOBS.find((j) => j.id === id)!;
    const container = this.add.container(x, y);
    const bg = this.add.graphics();
    const drawBg = (selected: boolean) => {
      bg.clear();
      bg.fillStyle(selected ? job.color : 0x222233, selected ? 0.35 : 0.85);
      bg.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
      bg.lineStyle(selected ? 3 : 1, selected ? job.accent : 0x444466, 1);
      bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
    };
    drawBg(false);

    const colorDot = this.add.circle(-w / 2 + 20, 0, 8, job.color);
    const name = this.add
      .text(0, -12, job.name, { fontFamily: 'Arial', fontSize: '20px', color: '#fff', fontStyle: 'bold' })
      .setOrigin(0.5);
    const weapon = this.add
      .text(0, 14, job.weapon, { fontFamily: 'Arial', fontSize: '14px', color: '#aaaacc' })
      .setOrigin(0.5);

    container.add([bg, colorDot, name, weapon]);
    container.setSize(w, h);
    container.setInteractive(
      new Phaser.Geom.Rectangle(-w / 2, -h / 2, w, h),
      Phaser.Geom.Rectangle.Contains
    );
    container.setData('jobId', id);
    container.setData('drawBg', drawBg);
    container.on('pointerdown', () => this.selectJob(id));
    return container;
  }

  private selectJob(id: JobId) {
    this.selectedId = id;
    const job = JOBS.find((j) => j.id === id)!;

    this.cards.forEach((card) => {
      const drawBg = card.getData('drawBg') as (s: boolean) => void;
      drawBg(card.getData('jobId') === id);
    });

    StickmanRenderer.render(this.previewGfx, this.weaponGfx, this.fxGfx, {
      job,
      facing: 1,
      pose: 'idle',
    });

    this.infoText.setText(
      `${job.name} (${job.weapon}) · ${job.role}\n패시브: ${job.passive}\n스킬: ${job.skillName} · HP ${job.maxHp} · 공격 ${job.baseAttack}\n콤보: ${job.combo.map((c) => c.label).join(' → ')}`
    );
  }

  private makeSmallBtn(x: number, y: number, label: string, color: number) {
    const container = this.add.container(x, y);
    const bg = this.add.graphics();
    bg.fillStyle(color, 0.9);
    bg.fillRoundedRect(-70, -22, 140, 44, 10);
    const text = this.add.text(0, 0, label, { fontFamily: 'Arial', fontSize: '16px', color: '#fff' }).setOrigin(0.5);
    container.add([bg, text]);
    container.setSize(140, 44);
    container.setInteractive(
      new Phaser.Geom.Rectangle(-70, -22, 140, 44),
      Phaser.Geom.Rectangle.Contains
    );
    return container;
  }
}
