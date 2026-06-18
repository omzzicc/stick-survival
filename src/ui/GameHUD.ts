import Phaser from 'phaser';
import { Player } from '../entities/Player';
import { getDifficulty } from '../data/difficulty';
import { getAugment } from '../data/augments';

export class GameHUD {
  private hpBar: Phaser.GameObjects.Graphics;
  private skillCdGfx: Phaser.GameObjects.Graphics;
  private hudText: Phaser.GameObjects.Text;
  private jobLabel: Phaser.GameObjects.Text;
  private comboText: Phaser.GameObjects.Text;
  private skillLabel: Phaser.GameObjects.Text;
  private augmentText: Phaser.GameObjects.Text;
  private skillCdText: Phaser.GameObjects.Text;

  constructor(private scene: Phaser.Scene) {
    this.hpBar = scene.add.graphics().setScrollFactor(0).setDepth(900);
    this.skillCdGfx = scene.add.graphics().setScrollFactor(0).setDepth(900);
    this.hudText = scene.add
      .text(16, 12, '', { fontFamily: 'Arial', fontSize: '17px', color: '#cccccc' })
      .setScrollFactor(0).setDepth(900);
    this.jobLabel = scene.add
      .text(16, 58, '', { fontFamily: 'Arial', fontSize: '13px', color: '#ffaa44' })
      .setScrollFactor(0).setDepth(900);
    this.comboText = scene.add
      .text(800, 50, '', { fontFamily: 'Arial', fontSize: '22px', color: '#ffaa44' })
      .setScrollFactor(0).setDepth(900).setOrigin(0.5);
    this.skillLabel = scene.add
      .text(800, 620, '', { fontFamily: 'Arial', fontSize: '14px', color: '#aaaacc' })
      .setScrollFactor(0).setDepth(900).setOrigin(0.5);
    this.skillCdText = scene.add
      .text(800, 648, '', { fontFamily: 'Arial Black, Arial', fontSize: '20px', color: '#cc88ff' })
      .setScrollFactor(0).setDepth(900).setOrigin(0.5);
    this.augmentText = scene.add
      .text(16, 620, '', { fontFamily: 'Arial', fontSize: '12px', color: '#8899aa', wordWrap: { width: 320 } })
      .setScrollFactor(0).setDepth(900);
  }

  update(
    player: Player,
    stage: number,
    wave: number,
    maxWaves: number,
    cycle: number,
    difficulty: number,
    isBoss: boolean
  ) {
    const w = this.scene.scale.width;
    const cx = w / 2;
    const ratio = player.hp / player.maxHp;

    this.hpBar.clear();
    this.hpBar.fillStyle(0x222233, 0.9);
    this.hpBar.fillRoundedRect(16, 40, 200, 14, 4);
    this.hpBar.fillStyle(ratio > 0.3 ? 0x44cc66 : 0xff4444, 1);
    this.hpBar.fillRoundedRect(16, 40, 200 * ratio, 14, 4);

    const diff = getDifficulty(difficulty);
    const waveStr = isBoss ? 'BOSS' : `WAVE ${wave}/${maxWaves}`;
    this.hudText.setText(`STAGE ${stage}/20 · ${waveStr} · 회차 ${cycle} · 난이도 Lv.${difficulty} ${diff.name}`);
    this.jobLabel.setText(`${player.job.name} · ${player.job.weapon} · ${player.job.skillName}`);

    const step = player.comboStep;
    const hit = player.job.combo[step - 1];
    this.comboText.setText(step > 0 && hit ? `콤보 ${hit.label}` : '');
    this.comboText.setPosition(cx, 50);

    const skRatio = player.skillCooldownRatio;
    this.skillCdGfx.clear();
    const ringX = cx;
    const ringY = 635;
    const ringR = 28;
    this.skillCdGfx.lineStyle(4, 0x333355, 0.8);
    this.skillCdGfx.strokeCircle(ringX, ringY, ringR);
    if (skRatio < 1) {
      this.skillCdGfx.lineStyle(4, 0x9966ff, 1);
      this.skillCdGfx.beginPath();
      this.skillCdGfx.arc(ringX, ringY, ringR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * skRatio, false);
      this.skillCdGfx.strokePath();
      this.skillCdText.setText(`${(player.skillCooldownMs / 1000).toFixed(1)}s`).setPosition(ringX, ringY);
    } else {
      this.skillCdText.setText('READY').setColor('#66ff88').setPosition(ringX, ringY);
    }
    if (skRatio >= 1) this.skillCdText.setColor('#66ff88');
    else this.skillCdText.setColor('#cc88ff');

    this.skillLabel.setText(`S3 ${player.job.skillName}`).setPosition(cx, 600);

    const augLines = player.augmentIds.map((id) => {
      const a = getAugment(id);
      if (!a) return '';
      return `[${a.tier}] ${a.name}`;
    });
    this.augmentText.setText(augLines.length ? `증강: ${augLines.join(' · ')}` : '증강: 없음');
  }
}
