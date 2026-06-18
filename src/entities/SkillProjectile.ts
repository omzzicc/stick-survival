import Phaser from 'phaser';
import { JobDef } from '../data/jobs';
import { Enemy } from '../entities/Enemy';

export type ThrowStyle = 'dagger' | 'katana' | 'arrow' | 'greatsword' | 'shuriken';

export class SkillProjectile extends Phaser.GameObjects.Container {
  private gfx: Phaser.GameObjects.Graphics;
  private trailGfx: Phaser.GameObjects.Graphics;
  private speed: number;
  private damage: number;
  private knockback: number;
  private hitRadius: number;
  private style: ThrowStyle;
  private job: JobDef;
  private hitSet = new Set<Enemy>();
  private alive = true;
  private trail: { x: number; y: number; a: number }[] = [];

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    facing: number,
    job: JobDef,
    style: ThrowStyle,
    damage: number,
    private pierce = false
  ) {
    super(scene, x, y);
    this.job = job;
    this.style = style;
    this.damage = damage;
    this.knockback = style === 'greatsword' ? 180 : style === 'arrow' ? 120 : 90;
    this.speed = style === 'arrow' ? 720 : style === 'greatsword' ? 520 : 580;
    this.hitRadius = style === 'greatsword' ? 36 : style === 'arrow' ? 18 : 22;
    this.setScale(facing, 1);

    this.trailGfx = scene.add.graphics();
    this.gfx = scene.add.graphics();
    this.add([this.trailGfx, this.gfx]);
    this.drawWeapon();
    scene.add.existing(this);
  }

  private drawWeapon() {
    const g = this.gfx;
    const j = this.job;
    g.clear();
    switch (this.style) {
      case 'dagger':
        g.lineStyle(4, j.color, 1);
        g.lineBetween(-16, 4, 18, -14);
        g.fillStyle(j.accent, 1);
        g.fillTriangle(18, -14, 28, -11, 18, -6);
        g.fillStyle(j.glow, 0.8);
        g.fillCircle(18, -14, 4);
        break;
      case 'katana':
        g.lineStyle(4, j.color, 1);
        g.lineBetween(-14, 6, 22, -16);
        g.lineStyle(1, 0xffffff, 0.8);
        g.lineBetween(-10, 4, 16, -14);
        g.fillStyle(j.glow, 0.75);
        g.fillCircle(22, -16, 4);
        break;
      case 'arrow':
        g.lineStyle(3, j.accent, 1);
        g.lineBetween(-20, 0, 20, 0);
        g.fillStyle(j.glow, 1);
        g.fillTriangle(20, 0, 8, -5, 8, 5);
        break;
      case 'greatsword':
        g.lineStyle(8, j.color, 1);
        g.lineBetween(-20, 8, 24, -20);
        g.fillStyle(j.glow, 0.85);
        g.fillTriangle(24, -20, 36, -14, 24, -8);
        break;
      case 'shuriken':
        g.fillStyle(j.color, 1);
        g.fillTriangle(0, -10, 12, 0, 0, 10);
        g.fillTriangle(0, -10, -12, 0, 0, 10);
        g.fillStyle(j.glow, 0.8);
        g.fillCircle(0, 0, 4);
        break;
    }
  }

  updateProjectile(delta: number, enemies: Enemy[]): boolean {
    if (!this.alive) return false;

    const dx = this.speed * (delta / 1000) * Math.sign(this.scaleX);
    this.x += dx;

    this.trail.unshift({ x: 0, y: 0, a: 0.7 });
    if (this.trail.length > 12) this.trail.pop();
    for (let i = 0; i < this.trail.length; i++) {
      this.trail[i].x -= dx * (i + 1) * 0.15;
      this.trail[i].a = 0.55 - i * 0.04;
    }
    this.drawWindTrail();

    enemies.forEach((e) => {
      if (e.hp <= 0 || this.hitSet.has(e)) return;
      const hitY = e.y - e.def.height * 0.5;
      if (
        Math.abs(e.x - this.x) < this.hitRadius + e.def.width / 2 &&
        Math.abs(hitY - this.y) < 48
      ) {
        this.hitSet.add(e);
        e.takeDamage(this.damage, this.knockback, this.scaleX > 0);
        this.spawnHitFx(e.x, hitY);
        if (this.style !== 'arrow' && this.style !== 'shuriken' && !this.pierce) {
          this.alive = false;
          this.destroy();
        }
      }
    });

    if (this.x < -100 || this.x > 6200) {
      this.alive = false;
      this.destroy();
    }
    return this.alive;
  }

  private drawWindTrail() {
    const t = this.trailGfx;
    const j = this.job;
    t.clear();
    for (let i = 0; i < this.trail.length; i++) {
      const p = this.trail[i];
      const w = 28 - i * 2;
      t.lineStyle(4 - i * 0.2, j.glow, p.a);
      t.lineBetween(p.x - w, p.y - 3, p.x + 4, p.y - 3);
      t.lineBetween(p.x - w, p.y + 3, p.x + 4, p.y + 3);
      t.lineStyle(1, 0xffffff, p.a * 0.3);
      t.lineBetween(p.x - w * 0.6, p.y, p.x, p.y);
    }
    t.fillStyle(j.glow, 0.15);
    t.fillEllipse(-8, 0, 40, 14);
  }

  private spawnHitFx(x: number, y: number) {
    const p = this.scene.add.graphics();
    p.fillStyle(this.job.glow, 0.9);
    p.fillCircle(0, 0, 12);
    p.setPosition(x, y);
    this.scene.tweens.add({
      targets: p,
      alpha: 0,
      scaleX: 2.2,
      scaleY: 2.2,
      duration: 180,
      onComplete: () => p.destroy(),
    });
  }
}
