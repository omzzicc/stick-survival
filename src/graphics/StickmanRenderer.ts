import Phaser from 'phaser';
import { JobDef } from '../data/jobs';
import { WeaponRenderer } from './WeaponRenderer';

export type DrawPose = 'idle' | 'attack' | 'dash' | 'skill';

export interface DrawOptions {
  job: JobDef;
  facing: number;
  pose: DrawPose;
  attackStep?: number;
  attackProgress?: number;
  skillProgress?: number;
}

export class StickmanRenderer {
  /** 단순 스틱맨 몸체 */
  static drawBody(g: Phaser.GameObjects.Graphics, facing: number, lean = 0, job?: JobDef) {
    const f = facing;
    const glow = job?.glow ?? 0xffffff;

    g.fillStyle(glow, 0.06);
    g.fillEllipse(lean, -38, 40, 78);

    g.lineStyle(5, 0xeeeeee, 1);
    g.beginPath();
    g.moveTo(lean, -22);
    g.lineTo(-12 * f + lean, 0);
    g.moveTo(lean, -22);
    g.lineTo(12 * f + lean, 0);
    g.strokePath();

    g.lineStyle(4, 0xeeeeee, 1);
    g.beginPath();
    g.moveTo(lean, -52);
    g.lineTo(lean, -22);
    g.moveTo(lean, -48);
    g.lineTo(-22 * f + lean, -36);
    g.moveTo(lean, -48);
    g.lineTo(22 * f + lean, -36);
    g.strokePath();

    g.fillStyle(0xeeeeee, 1);
    g.fillCircle(lean, -68, 14);
    g.fillStyle(0x111111, 1);
    g.fillCircle(lean + 4 * f, -70, 3);
  }

  static render(
    bodyGfx: Phaser.GameObjects.Graphics,
    weaponGfx: Phaser.GameObjects.Graphics,
    fxGfx: Phaser.GameObjects.Graphics,
    opts: DrawOptions
  ) {
    bodyGfx.clear();

    let lean = 0;
    if (opts.pose === 'attack' && opts.attackStep) {
      lean = opts.attackStep === 1 ? -8 * opts.facing : opts.attackStep === 2 ? 6 * opts.facing : 4 * opts.facing;
    }
    if (opts.pose === 'dash') lean = -12 * opts.facing;
    if (opts.pose === 'skill' && opts.job.throwStyle) lean = -6 * opts.facing;

    this.drawBody(bodyGfx, opts.facing, lean, opts.job);
    WeaponRenderer.draw(
      weaponGfx,
      fxGfx,
      opts.job,
      opts.facing,
      opts.pose,
      opts.attackStep ?? 1,
      opts.attackProgress ?? 0,
      opts.skillProgress ?? 0
    );
  }
}
