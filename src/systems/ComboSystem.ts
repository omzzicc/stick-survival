import { COMBO } from '../config';
import { ComboHitDef } from '../data/combos';

export interface ComboState {
  step: 0 | 1 | 2 | 3;
  windowTimer: number;
  bufferedInput: boolean;
  isAttacking: boolean;
}

export class ComboSystem {
  state: ComboState = {
    step: 0,
    windowTimer: 0,
    bufferedInput: false,
    isAttacking: false,
  };

  constructor(private hits: ComboHitDef[]) {}

  get currentHit(): ComboHitDef | null {
    if (this.state.step === 0) return null;
    return this.hits[this.state.step - 1] ?? null;
  }

  tryAttack(): ComboHitDef | null {
    if (this.state.isAttacking) {
      this.state.bufferedInput = true;
      return null;
    }

    const next = this.state.step === 0 ? 1 : Math.min(this.state.step + 1, 3);
    const hit = this.hits[next - 1];
    this.state.step = next as 1 | 2 | 3;
    this.state.isAttacking = true;
    this.state.windowTimer = 0;
    return hit;
  }

  onAnimEnd() {
    this.state.isAttacking = false;
    if (this.state.step >= 3) {
      this.reset();
      return;
    }
    this.state.windowTimer = COMBO.WINDOW;
    if (this.state.bufferedInput) {
      this.state.bufferedInput = false;
      return 'buffered' as const;
    }
  }

  update(delta: number) {
    if (this.state.windowTimer > 0 && !this.state.isAttacking) {
      this.state.windowTimer -= delta;
      if (this.state.windowTimer <= 0) this.reset();
    }
  }

  reset() {
    this.state.step = 0;
    this.state.windowTimer = 0;
    this.state.bufferedInput = false;
    this.state.isAttacking = false;
  }

  cancel() {
    this.reset();
  }
}
