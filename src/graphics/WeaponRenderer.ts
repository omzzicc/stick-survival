import Phaser from 'phaser';
import { JobDef } from '../data/jobs';
import { DrawPose } from './StickmanRenderer';

export class WeaponRenderer {
  static draw(
    g: Phaser.GameObjects.Graphics,
    fx: Phaser.GameObjects.Graphics,
    job: JobDef,
    f: number,
    pose: DrawPose,
    step: number,
    progress: number,
    skillProgress = 0
  ) {
    g.clear();
    fx.clear();

    if (pose === 'skill' && job.throwStyle) {
      this.drawThrowPose(g, fx, job, f, skillProgress);
      return;
    }
    if (pose === 'attack') {
      this.drawAttack(g, fx, job, f, step, progress);
    } else if (pose === 'dash') {
      this.drawDashWind(fx, job, f);
      this.drawIdle(g, job, f);
    } else if (pose === 'skill') {
      this.drawSkillBurst(fx, job, f);
      this.drawIdle(g, job, f);
    } else {
      this.drawIdle(g, job, f);
    }
  }

  private static drawIdle(g: Phaser.GameObjects.Graphics, job: JobDef, f: number) {
    switch (job.id) {
      case 'greatsword':
        this.drawGreatsword(g, job, f, -42, 18, -72, 1);
        break;
      case 'gunslinger':
        this.drawRevolver(g, job, f, 16, -48, false);
        break;
      case 'dagger':
        this.drawDagger(g, job, f, 22, -44, false, 1);
        this.drawDagger(g, job, f, -6, -40, true, 0.7);
        break;
      case 'dualblade':
        this.drawKatana(g, job, f, 24, -46, false);
        this.drawKatana(g, job, f, -20, -44, true);
        break;
      case 'archer':
        this.drawLongbow(g, job, f, 0, -50, 0);
        break;
      case 'mage':
        this.drawArcaneStaff(g, job, f, 14, -56);
        break;
      case 'sniper':
        this.drawSniperRifle(g, job, f, 10, -48, false);
        break;
      case 'spear':
        this.drawSpear(g, job, f, 8, -46);
        break;
      case 'shield':
        this.drawShieldSet(g, job, f);
        break;
      case 'assassin':
        this.drawShuriken(g, job, f, 20, -44);
        break;
    }
  }

  private static drawAttack(
    g: Phaser.GameObjects.Graphics,
    fx: Phaser.GameObjects.Graphics,
    job: JobDef,
    f: number,
    step: number,
    progress: number
  ) {
    const p = Phaser.Math.Easing.Cubic.Out(progress);

    switch (job.id) {
      case 'greatsword': {
        const angles = [
          Phaser.Math.Linear(-140, -30, p),
          Phaser.Math.Linear(-60, 80, p),
          Phaser.Math.Linear(-100, 40, p),
        ];
        const lens = [72, 78, 92];
        const ang = angles[step - 1] * f;
        this.drawGreatswordSwing(g, fx, job, f, ang, lens[step - 1]);
        if (step === 3) this.drawSlashArc(fx, f, 8 * f, -48, ang, job.glow, 4);
        break;
      }
      case 'gunslinger':
        this.drawRevolver(g, job, f, 20, -46, true);
        if (progress > 0.12) {
          this.drawMuzzleBlast(fx, job, f, 58, -48, progress);
          this.drawBulletTrail(fx, job, f, 58, -48, 80 + p * 160);
        }
        break;
      case 'dagger': {
        const ext = 28 + p * 48;
        this.drawDagger(g, job, f, ext, -40 - p * 12, false, 1);
        this.drawStabTrail(fx, job, f, ext, -42, p);
        break;
      }
      case 'dualblade': {
        const ext = 26 + p * 44;
        this.drawKatana(g, job, f, ext, -42 - p * 8, false);
        this.drawKatana(g, job, f, -ext * 0.65, -40, true);
        this.drawSlashArc(fx, f, 10 * f, -42, (step === 3 ? 15 : 55) * f, job.glow, 3);
        break;
      }
      case 'archer':
        this.drawLongbow(g, job, f, -12 * p, -50, p);
        if (progress > 0.28) {
          const len = 90 + p * 130;
          this.drawArrowShot(fx, job, f, 22, -50, len, p);
        }
        break;
      case 'mage':
        this.drawArcaneStaff(g, job, f, 16, -55);
        this.drawMagicOrb(fx, job, f, 38 + p * 65, -54, p);
        break;
      case 'sniper':
        this.drawSniperRifle(g, job, f, 12, -48, progress > 0.2);
        if (progress > 0.35) this.drawBulletTrail(fx, job, f, 70, -48, 120 + p * 200);
        break;
      case 'spear': {
        const ext = 40 + p * 50;
        this.drawSpear(g, job, f, ext, -44 - p * 6);
        this.drawSlashArc(fx, f, 8 * f, -44, (step === 3 ? 0 : 40) * f, job.glow, 2);
        break;
      }
      case 'shield':
        this.drawShieldSet(g, job, f);
        if (step === 1) this.drawShieldBash(fx, job, f, p);
        else this.drawSlashArc(fx, f, 22 * f, -44, 45 * f, job.glow, 2);
        break;
      case 'assassin':
        this.drawShuriken(g, job, f, 22 + p * 30, -42);
        this.drawStabTrail(fx, job, f, 22, -42, p);
        break;
    }
  }

  private static drawThrowPose(
    g: Phaser.GameObjects.Graphics,
    fx: Phaser.GameObjects.Graphics,
    job: JobDef,
    f: number,
    p: number
  ) {
    const wind = Phaser.Math.Easing.Cubic.Out(p);
    switch (job.id) {
      case 'dagger':
        if (wind < 0.45) {
          this.drawDagger(g, job, f, 30 + wind * 20, -50 - wind * 10, false, 1);
          this.drawThrowWind(fx, job, f, 30, -48, wind * 30);
        }
        break;
      case 'dualblade':
        if (wind < 0.45) {
          this.drawKatana(g, job, f, 34 + wind * 18, -48, false);
          this.drawThrowWind(fx, job, f, 34, -46, wind * 35);
        }
        break;
      case 'archer':
        this.drawLongbow(g, job, f, -18, -50, 1);
        if (wind > 0.2) {
          this.drawArrowShot(fx, job, f, 28, -50, 40 + wind * 50, wind);
          this.drawThrowWind(fx, job, f, 28, -50, wind * 40);
        }
        break;
      case 'greatsword':
        if (wind < 0.5) {
          const ang = Phaser.Math.Linear(-20, -80, wind) * f;
          this.drawGreatswordSwing(g, fx, job, f, ang, 80);
          this.drawThrowWind(fx, job, f, 20 * f, -50, wind * 45);
        }
        break;
      default:
        this.drawIdle(g, job, f);
    }
  }

  // ── 대검 ──
  private static drawGreatsword(
    g: Phaser.GameObjects.Graphics,
    job: JobDef,
    f: number,
    x1: number,
    y1: number,
    y2: number,
    scale: number
  ) {
    const x2 = x1 + 38 * f * scale;
    g.lineStyle(10, 0x2a2a2a, 1);
    g.lineBetween(x1 * f, y1, x2, y2);
    g.lineStyle(7, job.color, 1);
    g.lineBetween(x1 * f + 2 * f, y1 + 1, x2 - 2 * f, y2 - 1);
    g.lineStyle(2, 0xffffff, 0.55);
    g.lineBetween(x1 * f + 4 * f, y1 + 2, x2 - 8 * f, y2 - 4);
    g.fillStyle(0x444455, 1);
    g.fillRect(x1 * f - 6, y1 - 2, 12, 16);
    g.fillStyle(job.accent, 1);
    g.fillRect(x1 * f - 8, y1 + 12, 16, 5);
    g.fillStyle(job.glow, 0.85);
    g.fillTriangle(x2, y2, x2 + 14 * f, y2 + 6, x2 + 14 * f, y2 - 6);
    g.lineStyle(2, 0xffffff, 0.7);
    g.lineBetween(x2 - 10 * f, y2 - 2, x2, y2);
  }

  private static drawGreatswordSwing(
    g: Phaser.GameObjects.Graphics,
    fx: Phaser.GameObjects.Graphics,
    job: JobDef,
    f: number,
    angleDeg: number,
    len: number
  ) {
    const rad = Phaser.Math.DegToRad(angleDeg);
    const sx = 8 * f;
    const sy = -48;
    const ex = sx + Math.cos(rad) * len;
    const ey = sy + Math.sin(rad) * len;
    g.lineStyle(12, 0x1a1a1a, 1);
    g.lineBetween(sx, sy, ex, ey);
    g.lineStyle(8, job.color, 1);
    g.lineBetween(sx, sy, ex, ey);
    g.lineStyle(2, 0xffffff, 0.65);
    g.lineBetween(sx + 2 * f, sy + 1, ex - 4 * f, ey - 2);
    g.fillStyle(job.glow, 0.8);
    g.fillCircle(ex, ey, 9);
    g.fillStyle(0xffffff, 0.5);
    g.fillCircle(ex - 2 * f, ey - 2, 3);
    fx.lineStyle(3, job.glow, 0.35);
    fx.strokeCircle(ex, ey, 14);
  }

  // ── 총 ──
  private static drawRevolver(
    g: Phaser.GameObjects.Graphics,
    job: JobDef,
    f: number,
    x: number,
    y: number,
    firing: boolean
  ) {
    g.fillStyle(0x222233, 1);
    g.fillRoundedRect(x * f - 8, y - 6, 26, 14, 3);
    g.fillStyle(job.color, 1);
    g.fillRect(x * f + 16 * f, y - 4, 18 * f, 8);
    g.fillStyle(0x888899, 1);
    g.fillRect(x * f + 2, y + 6, 8, 10);
    g.fillStyle(job.accent, 0.9);
    g.fillCircle(x * f + 6, y + 2, 4);
    if (firing) {
      g.fillStyle(job.glow, 1);
      g.fillRect(x * f + 32 * f, y - 6, 10 * f, 12);
    }
  }

  private static drawMuzzleBlast(
    fx: Phaser.GameObjects.Graphics,
    job: JobDef,
    f: number,
    x: number,
    y: number,
    progress: number
  ) {
    const s = 12 + progress * 10;
    fx.fillStyle(job.glow, 0.9);
    fx.fillCircle(x * f, y, s);
    fx.fillStyle(0xffffff, 0.75);
    fx.fillCircle(x * f, y, s * 0.45);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      fx.lineStyle(2, job.glow, 0.5);
      fx.lineBetween(x * f, y, x * f + Math.cos(a) * s * 1.4, y + Math.sin(a) * s * 0.8);
    }
  }

  private static drawBulletTrail(
    fx: Phaser.GameObjects.Graphics,
    job: JobDef,
    f: number,
    x: number,
    y: number,
    len: number
  ) {
    for (let i = 0; i < 4; i++) {
      const ox = i * 18 * f;
      fx.lineStyle(4 - i, job.glow, 0.6 - i * 0.12);
      fx.lineBetween((x + ox) * f, y, (x + ox + len * 0.3) * f, y);
    }
  }

  // ── 단검 ──
  private static drawDagger(
    g: Phaser.GameObjects.Graphics,
    job: JobDef,
    f: number,
    x: number,
    y: number,
    mirror: boolean,
    scale: number
  ) {
    const mf = mirror ? -f : f;
    const tipX = (x + 32 * scale) * mf;
    const tipY = y - 20 * scale;
    g.lineStyle(5, 0x333344, 1);
    g.lineBetween(x * mf, y, tipX, tipY);
    g.lineStyle(3, job.color, 1);
    g.lineBetween(x * mf + f, y, tipX - f, tipY + 1);
    g.fillStyle(job.accent, 1);
    g.fillTriangle(tipX, tipY, tipX + 10 * mf, tipY - 3, tipX + 10 * mf, tipY + 5);
    g.fillStyle(job.glow, 0.6);
    g.fillCircle(tipX, tipY, 3);
    g.fillStyle(0x553366, 1);
    g.fillRect(x * mf - 4, y + 2, 8, 10);
  }

  // ── 카타나 (쌍검) ──
  private static drawKatana(
    g: Phaser.GameObjects.Graphics,
    job: JobDef,
    f: number,
    x: number,
    y: number,
    mirror: boolean
  ) {
    const mf = mirror ? -f : f;
    const tipX = (x + 36) * mf;
    const tipY = y - 22;
    g.lineStyle(4, 0x222233, 1);
    g.lineBetween(x * mf, y + 4, tipX, tipY);
    g.lineStyle(3, job.color, 1);
    g.lineBetween(x * mf, y + 3, tipX - f, tipY + 1);
    g.lineStyle(1, 0xffffff, 0.8);
    g.lineBetween(x * mf + 2 * mf, y + 2, tipX - 6 * mf, tipY);
    g.fillStyle(job.accent, 1);
    g.fillRect(x * mf - 5, y + 4, 10, 4);
    g.fillStyle(job.glow, 0.7);
    g.fillCircle(tipX, tipY, 4);
  }

  // ── 활 ──
  private static drawLongbow(
    g: Phaser.GameObjects.Graphics,
    job: JobDef,
    f: number,
    pull: number,
    y: number,
    tension: number
  ) {
    const bx = 6 * f;
    g.lineStyle(5, 0x5a3a1a, 1);
    g.beginPath();
    g.arc(bx, y, 38, Phaser.Math.DegToRad(-88), Phaser.Math.DegToRad(88), false);
    g.strokePath();
    g.lineStyle(2, job.accent, 0.9);
    g.beginPath();
    g.arc(bx, y, 36, Phaser.Math.DegToRad(-88), Phaser.Math.DegToRad(88), false);
    g.strokePath();
    const sx = bx - pull * 18 * f;
    g.lineStyle(2, 0xdddddd, 1);
    g.lineBetween(bx, y - 36, sx, y);
    g.lineBetween(sx, y, bx, y + 36);
    if (tension > 0.3) {
      g.fillStyle(job.glow, 0.3 + tension * 0.4);
      g.fillCircle(sx, y, 4 + tension * 4);
    }
  }

  private static drawArrowShot(
    fx: Phaser.GameObjects.Graphics,
    job: JobDef,
    f: number,
    x: number,
    y: number,
    len: number,
    power: number
  ) {
    const ex = (x + len) * f;
    const sx = x * f;
    fx.lineStyle(3, job.accent, 1);
    fx.lineBetween(sx, y, ex, y);
    fx.lineStyle(2, 0xffffff, 0.7);
    fx.lineBetween(sx + 8 * f, y - 1, ex - 12 * f, y - 1);
    fx.fillStyle(job.glow, 0.9);
    fx.fillTriangle(ex, y, ex - 12 * f, y - 5, ex - 12 * f, y + 5);
    for (let i = 1; i <= 3; i++) {
      fx.lineStyle(2, job.glow, 0.4 - i * 0.08);
      fx.lineBetween(sx - i * 14 * f, y, sx - i * 14 * f + 8 * f, y);
    }
    fx.fillStyle(job.glow, 0.25 * power);
    fx.fillEllipse(sx - 20 * f, y, 30, 8);
  }

  // ── 지팡이 ──
  private static drawArcaneStaff(
    g: Phaser.GameObjects.Graphics,
    job: JobDef,
    f: number,
    x: number,
    y: number
  ) {
    g.lineStyle(6, 0x3a2a5a, 1);
    g.lineBetween(x * f, y + 32, x * f, y - 38);
    g.lineStyle(3, job.color, 0.9);
    g.lineBetween(x * f, y + 28, x * f, y - 34);
    g.fillStyle(job.glow, 0.95);
    g.fillCircle(x * f, y - 42, 11);
    g.lineStyle(2, job.accent, 1);
    g.strokeCircle(x * f, y - 42, 11);
    g.fillStyle(0xffffff, 0.6);
    g.fillCircle(x * f - 2 * f, y - 44, 4);
    for (let i = 0; i < 3; i++) {
      const a = (Date.now() / 300 + i * 2.1) % (Math.PI * 2);
      g.fillStyle(job.glow, 0.35);
      g.fillCircle(x * f + Math.cos(a) * 16, y - 42 + Math.sin(a) * 16, 3);
    }
  }

  private static drawMagicOrb(
    fx: Phaser.GameObjects.Graphics,
    job: JobDef,
    f: number,
    x: number,
    y: number,
    p: number
  ) {
    const r = 10 + p * 16;
    fx.fillStyle(job.glow, 0.25);
    fx.fillCircle(x * f, y, r + 12);
    fx.fillStyle(job.color, 0.9);
    fx.fillCircle(x * f, y, r);
    fx.fillStyle(0xffffff, 0.75);
    fx.fillCircle(x * f - 3 * f, y - 3, r * 0.35);
  }

  // ── 이펙트 ──
  private static drawSlashArc(
    fx: Phaser.GameObjects.Graphics,
    f: number,
    ox: number,
    oy: number,
    angleDeg: number,
    color: number,
    count: number
  ) {
    for (let i = 0; i < count; i++) {
      const a = angleDeg - i * 16 * f;
      const rad = Phaser.Math.DegToRad(a);
      const len = 55 - i * 11;
      fx.lineStyle(5 - i, color, 0.55 - i * 0.1);
      fx.lineBetween(ox, oy, ox + Math.cos(rad) * len, oy + Math.sin(rad) * len);
    }
  }

  private static drawStabTrail(
    fx: Phaser.GameObjects.Graphics,
    job: JobDef,
    f: number,
    x: number,
    y: number,
    p: number
  ) {
    for (let i = 0; i < 3; i++) {
      fx.lineStyle(3, job.glow, 0.45 - i * 0.1);
      fx.lineBetween((x - i * 12) * f, y, (x + 20 + p * 30 - i * 12) * f, y - 4);
    }
  }

  private static drawThrowWind(
    fx: Phaser.GameObjects.Graphics,
    job: JobDef,
    f: number,
    x: number,
    y: number,
    spread: number
  ) {
    for (let i = 0; i < 5; i++) {
      const oy = (i - 2) * 6;
      fx.lineStyle(3, job.glow, 0.35 - i * 0.04);
      fx.lineBetween((x - spread) * f, y + oy, (x + spread * 0.5) * f, y + oy);
      fx.lineStyle(1, 0xffffff, 0.2);
      fx.lineBetween((x - spread * 0.7) * f, y + oy - 2, (x) * f, y + oy - 2);
    }
  }

  private static drawDashWind(fx: Phaser.GameObjects.Graphics, job: JobDef, f: number) {
    fx.fillStyle(job.glow, 0.2);
    for (let i = 1; i <= 5; i++) {
      fx.fillEllipse(-22 * i * f, -42, 20, 48);
    }
  }

  private static drawSkillBurst(fx: Phaser.GameObjects.Graphics, job: JobDef, f: number) {
    const pulse = 50 + Math.sin(Date.now() / 80) * 10;
    fx.lineStyle(3, job.glow, 0.65);
    fx.strokeCircle(42 * f, -32, pulse);
    fx.fillStyle(job.glow, 0.12);
    fx.fillCircle(42 * f, -32, pulse + 8);
  }

  private static drawSniperRifle(g: Phaser.GameObjects.Graphics, job: JobDef, f: number, x: number, y: number, scope: boolean) {
    g.fillStyle(0x222233, 1);
    g.fillRect(x * f - 8, y - 5, 50, 10);
    g.fillStyle(job.color, 1);
    g.fillRect(x * f + 40 * f, y - 4, 24 * f, 8);
    if (scope) {
      g.lineStyle(3, job.accent, 1);
      g.strokeCircle(x * f + 10, y - 12, 8);
    }
  }

  private static drawSpear(g: Phaser.GameObjects.Graphics, job: JobDef, f: number, x: number, y: number) {
    g.lineStyle(4, 0x554433, 1);
    g.lineBetween(x * f, y + 20, (x + 55) * f, y - 30);
    g.lineStyle(3, job.color, 1);
    g.lineBetween(x * f, y + 18, (x + 52) * f, y - 28);
    g.fillStyle(job.glow, 0.85);
    g.fillTriangle((x + 55) * f, y - 30, (x + 65) * f, y - 26, (x + 55) * f, y - 22);
  }

  private static drawShieldSet(g: Phaser.GameObjects.Graphics, job: JobDef, f: number) {
    g.fillStyle(0x336655, 0.9);
    g.fillRoundedRect(-18 * f, -58, 14, 50, 4);
    g.lineStyle(2, job.accent, 1);
    g.strokeRoundedRect(-18 * f, -58, 14, 50, 4);
    g.lineStyle(4, job.color, 1);
    g.lineBetween(20 * f, -40, 48 * f, -58);
    g.fillStyle(job.glow, 0.7);
    g.fillCircle(48 * f, -58, 5);
  }

  private static drawShieldBash(fx: Phaser.GameObjects.Graphics, job: JobDef, f: number, p: number) {
    fx.lineStyle(4, job.glow, 0.5);
    fx.strokeCircle(-10 * f + p * 20 * f, -42, 20 + p * 15);
  }

  private static drawShuriken(g: Phaser.GameObjects.Graphics, job: JobDef, f: number, x: number, y: number) {
    g.fillStyle(job.color, 1);
    g.fillTriangle(x * f, y - 8, (x + 14) * f, y, x * f, y + 8);
    g.fillTriangle(x * f, y - 8, (x - 14) * f, y, x * f, y + 8);
    g.fillStyle(job.glow, 0.8);
    g.fillCircle(x * f, y, 4);
  }
}
