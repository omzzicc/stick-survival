import Phaser from 'phaser';
import { HitboxDef } from '../data/combos';

export interface HitContext {
  playerX: number;
  playerY: number;
  facing: number;
  progress: number;
}

export interface EnemyHitTarget {
  x: number;
  y: number;
  width: number;
  height: number;
}

export class HitboxSystem {
  static isActive(def: HitboxDef, progress: number): boolean {
    return progress >= def.activeFrom && progress <= def.activeTo;
  }

  private static easedT(def: HitboxDef, progress: number): number {
    const t = Phaser.Math.Clamp(
      (progress - def.activeFrom) / (def.activeTo - def.activeFrom),
      0,
      1
    );
    return Phaser.Math.Easing.Cubic.Out(t);
  }

  /** 적 몸통 AABB와 무기 판정 겹침 */
  static intersectsEnemy(def: HitboxDef, ctx: HitContext, enemy: EnemyHitTarget): boolean {
    if (!this.isActive(def, ctx.progress)) return false;

    const cx = enemy.x - ctx.playerX;
    const cy = enemy.y - ctx.playerY;
    const hw = enemy.width / 2;
    const hh = enemy.height;
    const eased = this.easedT(def, ctx.progress);
    const f = ctx.facing;

    switch (def.kind) {
      case 'arc':
        return this.arcHitsEnemy(def, eased, f, cx, cy, hw, hh);
      case 'beam':
        return this.beamHitsEnemy(def, eased, f, cx, cy, hw, hh);
      case 'circle':
        return this.circleHitsEnemy(def, eased, f, cx, cy, hw, hh);
      default:
        return false;
    }
  }

  private static enemySamples(cx: number, cy: number, hw: number, hh: number) {
    return [
      { x: cx, y: cy - hh * 0.5 },
      { x: cx - hw, y: cy - hh * 0.75 },
      { x: cx + hw, y: cy - hh * 0.75 },
      { x: cx - hw, y: cy - hh * 0.25 },
      { x: cx + hw, y: cy - hh * 0.25 },
      { x: cx, y: cy - hh * 0.85 },
      { x: cx, y: cy - hh * 0.15 },
    ];
  }

  private static arcHitsEnemy(
    def: HitboxDef,
    eased: number,
    f: number,
    cx: number,
    cy: number,
    hw: number,
    hh: number
  ): boolean {
    const handX = def.ox * f;
    const handY = def.oy;
    const tipAngle = Phaser.Math.Linear(def.angleStart!, def.angleEnd!, eased) * f;
    const rad = Phaser.Math.DegToRad(tipAngle);
    const len = def.radius ?? 60;
    const tipX = handX + Math.cos(rad) * len;
    const tipY = handY + Math.sin(rad) * len;
    const thick = 42;

    if (this.capsuleHitsRect(handX, handY, tipX, tipY, thick, cx, cy, hw, hh)) return true;

    const samples = this.enemySamples(cx, cy, hw, hh);
    for (const p of samples) {
      if (this.pointInArc(p.x, p.y, def, eased, f)) return true;
    }
    return false;
  }

  private static beamHitsEnemy(
    def: HitboxDef,
    eased: number,
    f: number,
    cx: number,
    cy: number,
    hw: number,
    hh: number
  ): boolean {
    const startX = def.ox * f;
    const oy = def.oy;
    const len = Phaser.Math.Linear(
      def.lengthStart ?? def.length ?? 50,
      def.lengthEnd ?? def.length ?? 50,
      eased
    );
    const endX = startX + len * f;
    const minX = Math.min(startX, endX);
    const maxX = Math.max(startX, endX);
    const half = (def.thickness ?? 24) / 2;
    const top = oy - half;
    const bottom = oy + half;
    const left = cx - hw;
    const right = cx + hw;
    const etop = cy - hh;
    const ebottom = cy;
    return right >= minX && left <= maxX && ebottom >= top && etop <= bottom;
  }

  private static circleHitsEnemy(
    def: HitboxDef,
    eased: number,
    f: number,
    cx: number,
    cy: number,
    hw: number,
    hh: number
  ): boolean {
    const centerX = Phaser.Math.Linear(def.ox, def.oxEnd ?? def.ox, eased) * f;
    const centerY = Phaser.Math.Linear(def.oy, def.oyEnd ?? def.oy, eased);
    const r = Phaser.Math.Linear(
      def.radiusStart ?? def.radius ?? 40,
      def.radiusEnd ?? def.radius ?? 40,
      eased
    );
    const nx = Phaser.Math.Clamp(cx, cx - hw, cx + hw);
    const ny = Phaser.Math.Clamp(cy - hh * 0.5, cy - hh, cy);
    return Math.hypot(nx - centerX, ny - centerY) <= r + hw * 0.5;
  }

  private static capsuleHitsRect(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    thickness: number,
    cx: number,
    cy: number,
    hw: number,
    hh: number
  ): boolean {
    const half = thickness / 2;
    const corners = [
      [cx - hw, cy - hh],
      [cx + hw, cy - hh],
      [cx - hw, cy],
      [cx + hw, cy],
      [cx, cy - hh * 0.5],
    ];
    for (const [px, py] of corners) {
      if (this.pointToSegmentDist(px, py, x1, y1, x2, y2) <= half) return true;
    }
    return this.pointToSegmentDist(cx, cy - hh * 0.5, x1, y1, x2, y2) <= half + hw;
  }

  private static pointToSegmentDist(
    px: number,
    py: number,
    x1: number,
    y1: number,
    x2: number,
    y2: number
  ): number {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.hypot(px - x1, py - y1);
    let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
    t = Phaser.Math.Clamp(t, 0, 1);
    const nx = x1 + t * dx;
    const ny = y1 + t * dy;
    return Math.hypot(px - nx, py - ny);
  }

  private static pointInArc(
    cx: number,
    cy: number,
    def: HitboxDef,
    eased: number,
    f: number
  ): boolean {
    const ox = def.ox * f;
    const oy = def.oy;
    const dx = cx - ox;
    const dy = cy - oy;
    const dist = Math.hypot(dx, dy);
    const inner = def.innerRadius ?? 0;
    const outer = (def.radius ?? 60) + 20;
    if (dist < inner || dist > outer) return false;

    const start = def.angleStart! * f;
    const tip = Phaser.Math.Linear(def.angleStart!, def.angleEnd!, eased) * f;
    const sweepStart = Math.min(start, tip);
    const sweepEnd = Math.max(start, tip);
    const ang = Phaser.Math.RadToDeg(Math.atan2(dy, dx));
    return this.angleInSweep(ang, sweepStart, sweepEnd);
  }

  private static angleInSweep(ang: number, start: number, end: number): boolean {
    const norm = (a: number) => ((a % 360) + 360) % 360;
    const a = norm(ang);
    const s = norm(start);
    const e = norm(end);
    if (s <= e) return a >= s && a <= e;
    return a >= s || a <= e;
  }

  static drawDebug(
    g: Phaser.GameObjects.Graphics,
    def: HitboxDef,
    ctx: HitContext,
    color: number
  ) {
    g.clear();
    if (!this.isActive(def, ctx.progress)) return;

    const eased = this.easedT(def, ctx.progress);
    const f = ctx.facing;
    g.lineStyle(2, color, 0.4);

    if (def.kind === 'beam') {
      const startX = def.ox * f;
      const oy = def.oy;
      const len = Phaser.Math.Linear(
        def.lengthStart ?? 50,
        def.lengthEnd ?? 50,
        eased
      );
      const endX = startX + len * f;
      const minX = Math.min(startX, endX);
      const maxX = Math.max(startX, endX);
      const half = (def.thickness ?? 24) / 2;
      g.strokeRect(minX, oy - half, maxX - minX, def.thickness ?? 24);
    } else if (def.kind === 'arc') {
      const handX = def.ox * f;
      const handY = def.oy;
      const tipAngle = Phaser.Math.Linear(def.angleStart!, def.angleEnd!, eased) * f;
      const rad = Phaser.Math.DegToRad(tipAngle);
      const len = def.radius ?? 60;
      const tipX = handX + Math.cos(rad) * len;
      const tipY = handY + Math.sin(rad) * len;
      g.lineStyle(8, color, 0.25);
      g.lineBetween(handX, handY, tipX, tipY);
      g.lineStyle(2, color, 0.5);
      g.strokeCircle(tipX, tipY, 6);
    } else if (def.kind === 'circle') {
      const centerX = Phaser.Math.Linear(def.ox, def.oxEnd ?? def.ox, eased) * f;
      const centerY = Phaser.Math.Linear(def.oy, def.oyEnd ?? def.oy, eased);
      const r = Phaser.Math.Linear(
        def.radiusStart ?? 40,
        def.radiusEnd ?? 40,
        eased
      );
      g.strokeCircle(centerX, centerY, r);
    }
  }
}
