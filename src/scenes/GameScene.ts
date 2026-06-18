import Phaser from 'phaser';
import { GAME } from '../config';
import { getJob, JobId } from '../data/jobs';
import { getStage } from '../data/stages';
import { getDifficulty, cycleMult } from '../data/difficulty';
import { BOSS_DEFS } from '../data/bosses';
import { ENEMY_DEFS, EnemyType } from '../data/enemies';
import { Player } from '../entities/Player';
import { Enemy } from '../entities/Enemy';
import { CameraSystem } from '../systems/CameraSystem';
import { TouchControls } from '../ui/TouchControls';
import { GameHUD } from '../ui/GameHUD';
import { PauseOverlay } from '../ui/PauseOverlay';

export class GameScene extends Phaser.Scene {
  private player!: Player;
  private enemies: Enemy[] = [];
  private cameraSystem!: CameraSystem;
  private controls!: TouchControls;
  private hud!: GameHUD;
  private pauseOverlay!: PauseOverlay;

  private stage = 1;
  private cycle = 1;
  private difficulty = 5;
  private wave = 1;
  private maxWaves = 3;
  private waveActive = false;
  private spawnQueue: EnemyType[] = [];
  private spawnTimer = 0;
  private runGold = 0;
  private isDead = false;
  private isPaused = false;
  private selectedJobId: JobId = 'greatsword';
  private augmentIds: string[] = [];
  private stageDef = getStage(1);
  private bossSpawned = false;
  private waveRestTimer = 0;

  constructor() {
    super('GameScene');
  }

  init() {
    this.selectedJobId = (this.registry.get('selectedJob') as JobId) ?? 'greatsword';
    this.difficulty = (this.registry.get('difficulty') as number) ?? 5;
    this.cycle = (this.registry.get('cycle') as number) ?? 1;
    this.stage = (this.registry.get('stage') as number) ?? 1;
    this.augmentIds = (this.registry.get('augments') as string[]) ?? [];
    this.runGold = (this.registry.get('runGold') as number) ?? 0;
    this.stageDef = getStage(this.stage);
  }

  create() {
    this.isDead = false;
    this.isPaused = false;
    this.wave = 1;
    this.enemies = [];
    this.bossSpawned = false;
    this.waveRestTimer = 0;

    const job = getJob(this.selectedJobId);
    this.maxWaves = this.stageDef.isBoss ? 0 : this.stageDef.waves;

    this.drawWorld();
    this.player = new Player(this, GAME.WORLD_WIDTH * 0.25, job, this.augmentIds);
    this.cameras.main.setBounds(0, 0, GAME.WORLD_WIDTH, GAME.HEIGHT);
    this.cameraSystem = new CameraSystem(this.cameras.main, () => this.player.x);
    this.cameraSystem.snapToPlayer();

    this.controls = new TouchControls(this);
    this.hud = new GameHUD(this);
    this.createPauseButton();

    this.pauseOverlay = new PauseOverlay(
      this,
      () => {
        this.isPaused = false;
        this.controls.setEnabled(true);
      },
      () => this.scene.start('TitleScene')
    );

    this.scale.on('resize', () => this.controls.resize());

    this.events.on('enemy-killed', (gold: number) => {
      const diff = getDifficulty(this.difficulty);
      this.runGold += Math.floor(gold * diff.goldMult);
      this.registry.set('runGold', this.runGold);
    });

    if (this.stageDef.isBoss) {
      this.time.delayedCall(800, () => this.spawnBoss());
    } else {
      this.startWave();
    }
  }

  private createPauseButton() {
    const btn = this.add.container(GAME.WIDTH - 50, 50).setScrollFactor(0).setDepth(1100);
    const bg = this.add.circle(0, 0, 28, 0x334455, 0.85);
    bg.setStrokeStyle(2, 0xffffff, 0.4);
    const icon = this.add.text(0, 0, '⏸', { fontFamily: 'Arial', fontSize: '22px', color: '#fff' }).setOrigin(0.5);
    btn.add([bg, icon]);
    btn.setSize(56, 56);
    btn.setInteractive(new Phaser.Geom.Circle(0, 0, 28), Phaser.Geom.Circle.Contains);
    btn.on('pointerdown', () => this.togglePause());
  }

  private togglePause() {
    if (this.isDead) return;
    if (this.isPaused) {
      this.isPaused = false;
      this.pauseOverlay.hide();
    } else {
      this.isPaused = true;
      this.controls.setEnabled(false);
      this.pauseOverlay.show();
    }
  }

  private drawWorld() {
    const g = this.add.graphics();
    g.fillGradientStyle(0x0a0a18, 0x0a0a18, 0x12122a, 0x12122a, 1);
    g.fillRect(0, 0, GAME.WORLD_WIDTH, GAME.HEIGHT);
    g.fillStyle(0x1a1a2e, 1);
    g.fillRect(0, GAME.GROUND_Y, GAME.WORLD_WIDTH, GAME.HEIGHT - GAME.GROUND_Y);
    g.lineStyle(2, 0x333355, 0.8);
    g.lineBetween(0, GAME.GROUND_Y, GAME.WORLD_WIDTH, GAME.GROUND_Y);
    for (let i = 0; i < 28; i++) {
      const x = i * 220 + 80;
      const h = 60 + (i % 4) * 20;
      g.fillStyle(0x0d0d1a, 1);
      g.fillRect(x, GAME.GROUND_Y - h, 40, h);
    }
  }

  private getScaling() {
    const diff = getDifficulty(this.difficulty);
    const cMult = cycleMult(this.cycle);
    const sMult = this.stageDef.stageMult;
    return {
      hp: sMult * diff.hpMult * cMult,
      atk: sMult * diff.atkMult * cMult,
      speed: diff.speedMult,
      spawn: diff.spawnMult,
    };
  }

  private startWave() {
    this.waveActive = true;
    this.spawnQueue = this.buildWaveSpawn();
    this.spawnTimer = 300;
  }

  private buildWaveSpawn(): EnemyType[] {
    const pool = this.stageDef.enemyPool;
    if (pool.length === 0) return [];
    const scale = this.getScaling();
    const baseCount = Math.floor((4 + this.wave + this.stage * 0.5) * scale.spawn);
    const cap = this.stageDef.maxConcurrent;
    const count = Phaser.Math.Clamp(baseCount, 3, cap * this.wave);
    const list: EnemyType[] = [];
    for (let i = 0; i < count; i++) {
      list.push(pool[i % pool.length]);
    }
    if (this.stageDef.note === 'both_sides' && this.wave === this.maxWaves) {
      list.push(pool[0], pool[1]);
    }
    return list;
  }

  private spawnEnemy(type: EnemyType, fromLeft?: boolean) {
    const cam = this.cameras.main;
    const left = fromLeft ?? Math.random() > 0.5;
    const margin = 100;
    const x = left ? cam.scrollX - margin : cam.scrollX + cam.width + margin;
    const enemy = new Enemy(this, x, ENEMY_DEFS[type]);
    const sc = this.getScaling();
    enemy.applyScaling(sc.hp, sc.atk, sc.speed);
    this.enemies.push(enemy);
  }

  private spawnBoss() {
    if (this.bossSpawned || !this.stageDef.bossId) return;
    this.bossSpawned = true;
    this.waveActive = true;
    const boss = BOSS_DEFS[this.stageDef.bossId];
    const cam = this.cameras.main;
    const x = cam.scrollX + cam.width + 120;
    const enemy = new Enemy(this, x, boss, true);
    const sc = this.getScaling();
    enemy.applyScaling(sc.hp, sc.atk, sc.speed);
    this.enemies.push(enemy);
    this.cameras.main.shake(300, 0.015);
    this.add
      .text(GAME.WIDTH / 2, 120, `⚠ ${boss.name}`, {
        fontFamily: 'Arial Black, Arial',
        fontSize: '28px',
        color: '#ff4444',
      })
      .setScrollFactor(0)
      .setDepth(950)
      .setOrigin(0.5);
  }

  update(_time: number, delta: number) {
    if (this.isDead || this.isPaused) return;

    const { attack, dash, skill } = this.controls.consumePresses();
    if (attack) this.player.tryAttack();
    if (dash) this.player.tryDash();
    if (skill) this.player.trySkill();

    let moveDir = 0;
    if (this.controls.state.left) moveDir -= 1;
    if (this.controls.state.right) moveDir += 1;
    if (dash && this.player.facing !== 0) moveDir = this.player.facing;
    this.player.move(moveDir, delta);
    this.player.updateCombat(delta, this.enemies);

    this.controls.updateCooldowns(
      this.player.dashCooldownRatio,
      this.player.skillCooldownRatio,
      this.player.dashCooldownMs,
      this.player.skillCooldownMs
    );

    this.enemies = this.enemies.filter((e) => e.active);

    let rangedDmg = 0;
    this.enemies.forEach((e) => {
      rangedDmg += e.updateAI(this.player.x, this.player.y, delta);
      if (e.canHitPlayer(this.player.x, this.player.y)) {
        if (this.player.takeDamage(e.applyHitToPlayer())) {
          this.cameras.main.shake(100, 0.008);
          if (this.player.hp <= 0) this.onDeath();
        }
      }
    });
    if (rangedDmg > 0 && this.player.takeDamage(rangedDmg)) {
      if (this.player.hp <= 0) this.onDeath();
    }

    this.trackKills();
    this.updateWave(delta);
    this.cameraSystem.update(delta, moveDir !== 0);
    this.hud.update(
      this.player,
      this.stage,
      this.wave,
      this.maxWaves,
      this.cycle,
      this.difficulty,
      this.stageDef.isBoss
    );
  }

  private trackKills() {
    // gold tracked via enemy goldDrop on death - hook via polling dead enemies
  }

  private updateWave(delta: number) {
    if (this.waveRestTimer > 0) {
      this.waveRestTimer -= delta;
      return;
    }
    if (!this.waveActive) return;

    if (!this.stageDef.isBoss && this.spawnQueue.length > 0) {
      this.spawnTimer -= delta;
      if (this.spawnTimer <= 0) {
        const bothSides = this.stageDef.note === 'both_sides';
        this.spawnEnemy(this.spawnQueue.shift()!, bothSides ? this.spawnQueue.length % 2 === 0 : undefined);
        this.spawnTimer = 350 + Math.random() * 350;
      }
    }

    const alive = this.enemies.filter((e) => e.hp > 0);
    if (alive.length === 0 && (this.stageDef.isBoss ? this.bossSpawned : this.spawnQueue.length === 0)) {
      this.waveActive = false;
      if (this.stageDef.isBoss) {
        this.onStageClear();
        return;
      }
      if (this.wave >= this.maxWaves) {
        this.onStageClear();
      } else {
        this.wave++;
        this.waveRestTimer = 3000;
        this.time.delayedCall(3000, () => this.startWave());
      }
    }
  }

  private onStageClear() {
    const diff = getDifficulty(this.difficulty);
    this.runGold += Math.floor(20 * this.stage * diff.goldMult);
    this.registry.set('runGold', this.runGold);

    if (this.stage >= 20) {
      this.scene.start('ResultScene', { won: true, stage: 20, cycle: this.cycle, gold: this.runGold });
      return;
    }
    this.scene.start('AugmentSelectScene');
  }

  private onDeath() {
    this.isDead = true;
    this.controls.setEnabled(false);
    this.scene.start('ResultScene', {
      won: false,
      stage: this.stage,
      cycle: this.cycle,
      gold: this.runGold,
    });
  }
}
