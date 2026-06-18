import Phaser from 'phaser';
import { GAME, PLAYER } from '../config';
import { ComboHitDef } from '../data/combos';
import { JobDef, applyJobPassive } from '../data/jobs';
import { computeModifiers, AugmentModifiers } from '../data/augments';
import { ComboSystem } from '../systems/ComboSystem';
import { HitboxSystem } from '../systems/HitboxSystem';
import { StickmanRenderer } from '../graphics/StickmanRenderer';
import { Enemy } from './Enemy';
import { SkillProjectile, ThrowStyle } from './SkillProjectile';

export class Player extends Phaser.GameObjects.Container {
  hp: number;
  maxHp: number;
  facing = 1;
  baseAttack: number;
  readonly job: JobDef;
  readonly mods: AugmentModifiers;
  combo: ComboSystem;
  projectiles: SkillProjectile[] = [];
  augmentIds: string[] = [];
  smokeActive = false;

  private bodyGfx: Phaser.GameObjects.Graphics;
  private weaponGfx: Phaser.GameObjects.Graphics;
  private fxGfx: Phaser.GameObjects.Graphics;
  private hitboxGfx: Phaser.GameObjects.Graphics;
  private invincible = false;
  private dashing = false;
  private dashTimer = 0;
  private dashCd = 0;
  private skillCd = 0;
  private skillMaxCd = 5000;
  private attackTimer = 0;
  private attackDuration = 0;
  private currentHit: ComboHitDef | null = null;
  private hitTargets = new Set<Enemy>();
  private skillActive = false;
  private skillTimer = 0;
  private skillDuration = 500;
  private skillExecuted = false;
  private chargeDashing = false;

  constructor(scene: Phaser.Scene, x: number, job: JobDef, augmentIds: string[] = []) {
    super(scene, x, GAME.GROUND_Y);
    this.job = job;
    this.augmentIds = augmentIds;
    this.mods = applyJobPassive(job, computeModifiers(augmentIds));
    this.maxHp = job.maxHp + this.mods.maxHpBonus;
    this.hp = this.maxHp;
    this.baseAttack = Math.floor(job.baseAttack * this.mods.attackMult);
    this.skillMaxCd = Math.floor(job.skillCooldown * this.mods.skillCdMult);
    this.combo = new ComboSystem(job.combo);

    this.bodyGfx = scene.add.graphics();
    this.weaponGfx = scene.add.graphics();
    this.fxGfx = scene.add.graphics();
    this.hitboxGfx = scene.add.graphics();
    this.add([this.bodyGfx, this.weaponGfx, this.fxGfx, this.hitboxGfx]);
    this.redraw('idle');
    scene.add.existing(this);
  }

  get dashMaxCd() {
    return Math.floor(PLAYER.DASH_COOLDOWN * this.mods.dashCdMult);
  }

  private redraw(pose: 'idle' | 'attack' | 'dash' | 'skill', progress = 0, skillProgress = 0) {
    StickmanRenderer.render(this.bodyGfx, this.weaponGfx, this.fxGfx, {
      job: this.job,
      facing: this.facing,
      pose,
      attackStep: this.combo.state.step,
      attackProgress: progress,
      skillProgress,
    });
  }

  tryAttack(): boolean {
    const hit = this.combo.tryAttack();
    if (!hit) return false;
    this.currentHit = hit;
    this.attackDuration = hit.duration;
    this.attackTimer = hit.duration;
    this.hitTargets.clear();
    return true;
  }

  tryDash(): boolean {
    if (this.dashing || this.chargeDashing || this.dashCd > 0 || this.combo.state.isAttacking) return false;
    this.dashing = true;
    this.dashTimer = PLAYER.DASH_DURATION;
    this.dashCd = this.dashMaxCd;
    this.invincible = true;
    this.scene.time.delayedCall(PLAYER.DASH_IFRAME, () => {
      if (!this.dashing && !this.chargeDashing) this.invincible = false;
    });
    return true;
  }

  trySkill(): boolean {
    if (this.skillCd > 0 || this.skillActive) return false;
    this.skillCd = this.skillMaxCd;
    this.skillActive = true;
    this.skillTimer = this.skillDuration;
    this.skillExecuted = false;
    return true;
  }

  private skillDamage(base = PLAYER.SKILL_DAMAGE): number {
    return Math.floor((base + this.baseAttack) * this.mods.skillDamageMult);
  }

  private launchProjectile(style: ThrowStyle, dmg?: number, pierce = false) {
    const proj = new SkillProjectile(
      this.scene,
      this.x + 28 * this.facing,
      this.y - 48,
      this.facing,
      this.job,
      style,
      dmg ?? this.skillDamage(),
      pierce
    );
    this.projectiles.push(proj);
  }

  private executeSkill(enemies: Enemy[]) {
    const kind = this.job.skillKind;
    const shake = () => this.scene.cameras.main.shake(100, 0.008);
    const flash = () =>
      this.scene.cameras.main.flash(100, (this.job.glow >> 16) & 0xff, (this.job.glow >> 8) & 0xff, this.job.glow & 0xff, false);

    switch (kind) {
      case 'throw':
        if (this.job.throwStyle) this.launchProjectile(this.job.throwStyle);
        shake();
        break;
      case 'aoe':
        this.hitAoE(enemies, 170, this.skillDamage());
        flash();
        shake();
        break;
      case 'sniper_aim': {
        const range = 400;
        enemies.forEach((e) => {
          if (e.hp <= 0) return;
          const lx = (e.x - this.x) * this.facing;
          if (lx > 40 && lx < range && Math.abs(e.y - this.y) < 70) {
            e.takeDamage(this.skillDamage(60), 150, this.facing > 0);
          }
        });
        this.scene.cameras.main.shake(150, 0.012);
        break;
      }
      case 'shadow_dash':
        this.chargeDashing = true;
        this.dashing = true;
        this.dashTimer = 280;
        this.invincible = true;
        this.x += 180 * this.facing;
        enemies.forEach((e) => {
          if (Math.abs(e.x - this.x) < 80) e.takeDamage(this.skillDamage(), 80, this.facing > 0);
        });
        shake();
        break;
      case 'storm_slash':
        for (let i = 0; i < 5; i++) {
          const ox = (i - 2) * 40;
          enemies.forEach((e) => {
            if (Math.abs(e.x - (this.x + ox)) < 55 && Math.abs(e.y - this.y) < 60) {
              e.takeDamage(this.skillDamage(20), 50, this.facing > 0);
            }
          });
        }
        flash();
        break;
      case 'ground_slam':
        this.hitAoE(enemies, 200, this.skillDamage(50), 220);
        this.scene.cameras.main.shake(200, 0.015);
        break;
      case 'spear_spin':
        this.hitAoE(enemies, 140, this.skillDamage(), 160);
        flash();
        break;
      case 'fan_shot':
        for (let i = -2; i <= 2; i++) {
          this.launchProjectile('arrow', Math.floor(this.skillDamage(25) * 0.7), true);
        }
        break;
      case 'chain_lightning': {
        const sorted = enemies
          .filter((e) => e.hp > 0)
          .sort((a, b) => Math.abs(a.x - this.x) - Math.abs(b.x - this.x));
        sorted.slice(0, 3).forEach((e, i) => {
          e.takeDamage(this.skillDamage(35 - i * 5), 60, this.facing > 0);
          this.spawnHitSpark(e.x, e.y - 40);
        });
        flash();
        break;
      }
      case 'shield_charge':
        this.chargeDashing = true;
        this.dashing = true;
        this.dashTimer = 350;
        this.invincible = true;
        this.x += 220 * this.facing;
        enemies.forEach((e) => {
          if (Math.abs(e.x - this.x) < 90) {
            e.takeDamage(this.skillDamage(), 200, this.facing > 0);
            e.knockbackVx = this.facing * 300;
          }
        });
        this.scene.cameras.main.shake(130, 0.01);
        break;
      case 'smoke_strike':
        this.smokeActive = true;
        this.invincible = true;
        this.scene.time.delayedCall(2000, () => {
          this.smokeActive = false;
          if (!this.dashing) this.invincible = false;
        });
        this.launchProjectile('shuriken', this.skillDamage(45));
        this.setAlpha(0.35);
        this.scene.time.delayedCall(2000, () => this.setAlpha(1));
        break;
    }
  }

  private hitAoE(enemies: Enemy[], range: number, damage: number, knockback = 180) {
    enemies.forEach((e) => {
      if (e.hp <= 0) return;
      if (Math.abs(e.x - this.x) < range && Math.abs(e.y - this.y) < 80) {
        e.takeDamage(damage, knockback, this.facing > 0);
      }
    });
  }

  updateProjectiles(delta: number, enemies: Enemy[]) {
    this.projectiles = this.projectiles.filter((p) => p.active && p.updateProjectile(delta, enemies));
  }

  updateCombat(delta: number, enemies: Enemy[]) {
    this.combo.update(delta);
    if (this.dashCd > 0) this.dashCd -= delta;
    if (this.skillCd > 0) this.skillCd -= delta;

    if (this.skillActive) {
      const skillProgress = 1 - this.skillTimer / this.skillDuration;
      this.redraw('skill', 0, skillProgress);
      this.skillTimer -= delta;
      if (!this.skillExecuted && skillProgress >= 0.45) {
        this.skillExecuted = true;
        this.executeSkill(enemies);
      }
      if (this.skillTimer <= 0) this.skillActive = false;
    }

    if (this.dashing) {
      this.dashTimer -= delta;
      this.redraw('dash');
      if (this.dashTimer <= 0) {
        this.dashing = false;
        this.chargeDashing = false;
        if (!this.smokeActive) this.invincible = false;
      }
    }

    if (this.attackTimer > 0) {
      const progress = 1 - this.attackTimer / this.attackDuration;
      this.redraw('attack', progress);
      this.attackTimer -= delta;
      this.checkHit(enemies);
      if (this.attackTimer <= 0) {
        const result = this.combo.onAnimEnd();
        this.currentHit = null;
        this.hitboxGfx.clear();
        this.redraw('idle');
        if (result === 'buffered') this.tryAttack();
      }
    } else if (!this.dashing && !this.skillActive) {
      this.redraw('idle');
    }

    this.updateProjectiles(delta, enemies);
  }

  private checkHit(enemies: Enemy[]) {
    if (!this.currentHit) return;
    const progress = 1 - this.attackTimer / this.attackDuration;
    const ctx = { playerX: this.x, playerY: this.y, facing: this.facing, progress };
    const hb = this.currentHit.hitbox;
    HitboxSystem.drawDebug(this.hitboxGfx, hb, ctx, this.job.glow);

    const damage = this.baseAttack * this.currentHit.damageMult * this.mods.comboDamageMult;

    enemies.forEach((e) => {
      if (this.hitTargets.has(e) || e.hp <= 0) return;
      const target = { x: e.x, y: e.y, width: e.def.width, height: e.def.height };
      if (HitboxSystem.intersectsEnemy(hb, ctx, target)) {
        let dmg = damage;
        const behind = (this.facing > 0 && e.x < this.x) || (this.facing < 0 && e.x > this.x);
        if (this.job.id === 'assassin' && behind) dmg *= 2;
        if (Math.random() < this.mods.critChance) dmg *= 2;
        this.hitTargets.add(e);
        const facingEnemy = (this.facing > 0 && e.x > this.x) || (this.facing < 0 && e.x < this.x);
        e.takeDamage(dmg, this.currentHit!.knockback ?? 40, this.facing > 0, facingEnemy);
        this.scene.cameras.main.shake(90, this.currentHit!.damageMult * 0.005);
        this.spawnHitSpark(e.x, e.y - e.def.height * 0.5);
      }
    });
  }

  private spawnHitSpark(x: number, y: number) {
    const p = this.scene.add.graphics();
    p.fillStyle(this.job.glow, 0.9);
    p.fillCircle(0, 0, 10);
    p.setPosition(x, y);
    this.scene.tweens.add({
      targets: p,
      alpha: 0,
      scaleX: 2,
      scaleY: 2,
      duration: 200,
      onComplete: () => p.destroy(),
    });
  }

  move(dir: number, delta: number) {
    if (dir !== 0) this.facing = dir > 0 ? 1 : -1;
    let speed = PLAYER.SPEED * this.job.speedMult * this.mods.speedMult;
    if (this.dashing) speed = PLAYER.DASH_SPEED;
    if (this.combo.state.isAttacking) speed *= 0.55;
    this.x += dir * speed * (delta / 1000);
    this.x = Phaser.Math.Clamp(this.x, 40, GAME.WORLD_WIDTH - 40);
  }

  takeDamage(amount: number): boolean {
    if (this.invincible || this.hp <= 0) return false;
    const dmg = Math.floor(amount * this.mods.damageTakenMult);
    this.hp -= dmg;
    this.invincible = true;
    this.scene.time.delayedCall(400, () => {
      if (!this.smokeActive) this.invincible = false;
    });
    this.setAlpha(0.5);
    this.scene.time.delayedCall(100, () => this.setAlpha(this.smokeActive ? 0.35 : 1));
    return true;
  }

  get dashCooldownRatio() {
    return 1 - Math.max(0, this.dashCd) / this.dashMaxCd;
  }

  get skillCooldownRatio() {
    return 1 - Math.max(0, this.skillCd) / this.skillMaxCd;
  }

  get skillCooldownMs() {
    return Math.max(0, this.skillCd);
  }

  get dashCooldownMs() {
    return Math.max(0, this.dashCd);
  }

  get comboStep() {
    return this.combo.state.step;
  }
}
