import Phaser from 'phaser';
import { EnemyDef } from '../data/enemies';
import { BossDef } from '../data/bosses';
import { GAME } from '../config';

export type EnemyConfig = EnemyDef | (BossDef & { type?: never });

export class Enemy extends Phaser.GameObjects.Container {
  hp: number;
  maxHp: number;
  readonly def: EnemyDef;
  readonly isBoss: boolean;
  readonly bossName?: string;
  private bodyGfx: Phaser.GameObjects.Graphics;
  private hpBar: Phaser.GameObjects.Graphics;
  hitCooldown = 0;
  knockbackVx = 0;
  private shootTimer = 0;
  goldDrop = 5;

  constructor(scene: Phaser.Scene, x: number, config: EnemyConfig, isBoss = false) {
    super(scene, x, GAME.GROUND_Y);
    this.isBoss = isBoss;

    if (isBoss) {
      const b = config as BossDef;
      this.bossName = b.name;
      this.goldDrop = b.goldReward;
      this.def = {
        type: 'elite',
        label: b.name,
        hp: b.hp,
        speed: b.speed,
        damage: b.damage,
        fill: b.fill,
        outline: b.outline,
        width: b.width,
        height: b.height,
        elite: true,
      };
    } else {
      this.def = config as EnemyDef;
      this.goldDrop = this.def.elite ? 15 : this.def.explodes ? 8 : 5;
    }

    this.hp = this.def.hp;
    this.maxHp = this.def.hp;

    this.bodyGfx = scene.add.graphics();
    this.hpBar = scene.add.graphics();
    this.add([this.bodyGfx, this.hpBar]);
    this.setSize(this.def.width, this.def.height);
    this.drawBody();
    this.drawHp();
    scene.add.existing(this);
  }

  applyScaling(hpMult: number, atkMult: number, speedMult: number) {
    this.maxHp = Math.floor(this.maxHp * hpMult);
    this.hp = this.maxHp;
    (this.def as { hp: number; damage: number; speed: number }).hp = this.maxHp;
    (this.def as { damage: number }).damage = Math.floor(this.def.damage * atkMult);
    (this.def as { speed: number }).speed = Math.floor(this.def.speed * speedMult);
    this.drawHp();
  }

  private drawBody() {
    const g = this.bodyGfx;
    const d = this.def;
    g.clear();
    const w = d.width;
    const h = d.height;

    if (this.isBoss) {
      g.fillStyle(d.fill, 0.3);
      g.fillEllipse(0, -h * 0.45, w * 1.4, h * 1.1);
    }

    g.fillStyle(d.fill, 1);
    g.lineStyle(this.isBoss ? 4 : 3, d.outline, 1);
    g.fillRoundedRect(-w / 2, -h, w, h, this.isBoss ? 8 : 4);
    g.strokeRoundedRect(-w / 2, -h, w, h, this.isBoss ? 8 : 4);

    g.fillStyle(0xffffff, 1);
    g.fillCircle(0, -h + 12, this.isBoss ? 12 : 8);
    g.fillStyle(0x111111, 1);
    g.fillCircle(2, -h + 12, this.isBoss ? 4 : 3);

    if (d.type === 'runner') {
      g.lineStyle(4, d.outline, 1);
      g.lineBetween(-8, -h * 0.5, 8, -h * 0.35);
    }
    if (d.shielded) {
      g.fillStyle(0x448866, 0.9);
      g.fillRoundedRect(-w / 2 - 8, -h * 0.7, 10, h * 0.55, 3);
    }
    if (d.ranged) {
      g.lineStyle(3, d.outline, 1);
      g.lineBetween(8, -h * 0.55, 22, -h * 0.5);
    }
    if (d.explodes) {
      g.fillStyle(0xff0000, 0.8);
      g.fillCircle(0, -h * 0.4, 6);
    }
    if (d.elite && !this.isBoss) {
      g.lineStyle(2, 0xffffff, 0.6);
      g.strokeCircle(0, -h * 0.5, w * 0.55);
    }
  }

  private drawHp() {
    const g = this.hpBar;
    g.clear();
    const ratio = this.hp / this.maxHp;
    const bw = this.def.width;
    const barH = this.isBoss ? 8 : 5;
    const yOff = this.isBoss ? 16 : 10;
    g.fillStyle(0x222222, 0.9);
    g.fillRect(-bw / 2, -this.def.height - yOff, bw, barH);
    g.fillStyle(this.isBoss ? 0xff4444 : 0xff4444, 1);
    g.fillRect(-bw / 2, -this.def.height - yOff, bw * ratio, barH);
  }

  takeDamage(amount: number, knockback = 0, fromRight: boolean, facingPlayer = true) {
    if (this.hp <= 0) return false;
    let dmg = amount;
    if (this.def.shielded && facingPlayer) dmg *= 0.5;
    this.hp -= dmg;
    this.drawHp();
    this.knockbackVx = (fromRight ? -1 : 1) * knockback;
    this.setAlpha(0.4);
    this.scene.time.delayedCall(60, () => this.setAlpha(1));
    if (this.hp <= 0) {
      if (this.def.explodes) this.explode();
      this.scene.events.emit('enemy-killed', this.goldDrop);
      this.die();
      return true;
    }
    return false;
  }

  private explode() {
    this.scene.cameras.main.shake(120, 0.01);
    const ring = this.scene.add.graphics();
    ring.lineStyle(4, 0xffaa00, 0.8);
    ring.strokeCircle(this.x, this.y - 30, 60);
    this.scene.tweens.add({ targets: ring, alpha: 0, duration: 300, onComplete: () => ring.destroy() });
  }

  private die() {
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      scaleX: this.isBoss ? 1.3 : 1.2,
      scaleY: 0.5,
      duration: this.isBoss ? 400 : 200,
      onComplete: () => this.destroy(),
    });
  }

  updateAI(playerX: number, _playerY: number, delta: number): number {
    if (this.hp <= 0) return 0;

    const dir = playerX >= this.x ? 1 : -1;
    const dist = Math.abs(playerX - this.x);
    let speed = this.def.speed * (delta / 1000);

    if (this.def.ranged && dist < (this.def.range ?? 300) && dist > 180) {
      speed = 0;
      this.shootTimer -= delta;
      if (this.shootTimer <= 0) {
        this.shootTimer = 1200;
        return this.def.damage;
      }
    } else {
      this.x += dir * speed + this.knockbackVx * (delta / 1000);
    }

    this.knockbackVx = Phaser.Math.Linear(this.knockbackVx, 0, 0.08);
    this.setScale(dir, 1);
    if (this.hitCooldown > 0) this.hitCooldown -= delta;
    return 0;
  }

  canHitPlayer(playerX: number, playerY: number): boolean {
    if (this.hitCooldown > 0 || this.hp <= 0) return false;
    const dx = Math.abs(this.x - playerX);
    const dy = Math.abs(this.y - playerY);
    const reach = this.isBoss ? 50 : 36;
    return dx < reach && dy < 60;
  }

  applyHitToPlayer(): number {
    this.hitCooldown = this.isBoss ? 600 : 800;
    return this.def.damage;
  }
}
