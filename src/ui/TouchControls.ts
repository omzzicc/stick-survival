import Phaser from 'phaser';

export interface ControlState {
  left: boolean;
  right: boolean;
  attack: boolean;
  attackPressed: boolean;
  dash: boolean;
  dashPressed: boolean;
  skill: boolean;
  skillPressed: boolean;
}

interface BtnDef {
  key: string;
  xRatio: number;
  yRatio: number;
  size: number;
  label: string;
  color: number;
  showCd?: boolean;
}

export class TouchControls {
  readonly state: ControlState = {
    left: false,
    right: false,
    attack: false,
    attackPressed: false,
    dash: false,
    dashPressed: false,
    skill: false,
    skillPressed: false,
  };

  private container: Phaser.GameObjects.Container;
  private visuals = new Map<string, Phaser.GameObjects.Arc>();
  private labels = new Map<string, Phaser.GameObjects.Text>();
  private cdGfx: Phaser.GameObjects.Graphics;
  private cdText: Phaser.GameObjects.Text;
  private enabled = true;

  constructor(private scene: Phaser.Scene) {
    this.container = scene.add.container(0, 0).setScrollFactor(0).setDepth(2500);
    this.cdGfx = scene.add.graphics().setScrollFactor(0).setDepth(2501);
    this.cdText = scene.add
      .text(0, 0, '', { fontFamily: 'Arial', fontSize: '14px', color: '#ffffff', fontStyle: 'bold' })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(2502)
      .setVisible(false);
    this.buildButtons();
    this.setupKeyboard();
  }

  private get layout(): BtnDef[] {
    return [
      { key: 'left', xRatio: 0.09, yRatio: 0.84, size: 76, label: '◀', color: 0x334455 },
      { key: 'right', xRatio: 0.2, yRatio: 0.84, size: 76, label: '▶', color: 0x334455 },
      { key: 'dash', xRatio: 0.34, yRatio: 0.84, size: 68, label: '💨', color: 0x225566, showCd: true },
      { key: 'skill', xRatio: 0.88, yRatio: 0.68, size: 68, label: 'S', color: 0x553366, showCd: true },
      { key: 'attack', xRatio: 0.88, yRatio: 0.84, size: 96, label: '⚔', color: 0x884422 },
    ];
  }

  private btnPos(key: string) {
    const def = this.layout.find((d) => d.key === key)!;
    const { width, height } = this.scene.scale;
    return { x: width * def.xRatio, y: height * def.yRatio, size: def.size };
  }

  private buildButtons() {
    this.container.removeAll(true);
    this.visuals.clear();
    this.labels.clear();
    const { width, height } = this.scene.scale;

    for (const def of this.layout) {
      const x = width * def.xRatio;
      const y = height * def.yRatio;
      const hitRadius = def.size * 0.72;
      const bg = this.scene.add.circle(x, y, def.size / 2, def.color, 0.8);
      bg.setStrokeStyle(3, 0xffffff, 0.4);
      bg.setInteractive(new Phaser.Geom.Circle(0, 0, hitRadius), Phaser.Geom.Circle.Contains);
      const text = this.scene.add.text(x, y, def.label, {
        fontFamily: 'Arial, sans-serif',
        fontSize: `${Math.floor(def.size * 0.34)}px`,
        color: '#ffffff',
      });
      text.setOrigin(0.5).disableInteractive();
      bg.on('pointerdown', (p: Phaser.Input.Pointer) => {
        p.event?.stopPropagation();
        this.onDown(def.key);
      });
      bg.on('pointerup', () => this.onUp(def.key));
      bg.on('pointerupoutside', () => this.onUp(def.key));
      this.visuals.set(def.key, bg);
      this.labels.set(def.key, text);
      this.container.add([bg, text]);
    }
  }

  /** dashRatio/skillRatio: 0=쿨중, 1=사용가능 */
  updateCooldowns(dashRatio: number, skillRatio: number, dashMs: number, skillMs: number) {
    this.cdGfx.clear();
    this.drawBtnCooldown('dash', dashRatio, dashMs);
    this.drawBtnCooldown('skill', skillRatio, skillMs);

    const sp = this.btnPos('skill');
    if (skillRatio < 1) {
      const sec = (skillMs / 1000).toFixed(1);
      this.cdText.setText(sec).setPosition(sp.x, sp.y).setVisible(true);
    } else {
      this.cdText.setVisible(false);
    }
  }

  private drawBtnCooldown(key: string, ratio: number, _ms: number) {
    if (ratio >= 1) return;
    const { x, y, size } = this.btnPos(key);
    const r = size / 2 + 2;
    const start = -Math.PI / 2;
    const end = start + Math.PI * 2 * (1 - ratio);
    this.cdGfx.fillStyle(0x000000, 0.55);
    this.cdGfx.beginPath();
    this.cdGfx.moveTo(x, y);
    this.cdGfx.arc(x, y, r, start, end, true);
    this.cdGfx.closePath();
    this.cdGfx.fillPath();
    this.cdGfx.lineStyle(3, 0xffffff, 0.35);
    this.cdGfx.strokeCircle(x, y, r);
  }

  private onDown(key: string) {
    if (!this.enabled) return;
    const bg = this.visuals.get(key);
    const label = this.labels.get(key);
    if (bg) bg.setFillStyle(bg.fillColor, 1);
    label?.setScale(0.92);
    if (key === 'left') this.state.left = true;
    if (key === 'right') this.state.right = true;
    if (key === 'attack') {
      this.state.attack = true;
      this.state.attackPressed = true;
    }
    if (key === 'dash') {
      this.state.dash = true;
      this.state.dashPressed = true;
    }
    if (key === 'skill') {
      this.state.skill = true;
      this.state.skillPressed = true;
    }
    if (navigator.vibrate) navigator.vibrate(10);
  }

  private onUp(key: string) {
    const bg = this.visuals.get(key);
    const label = this.labels.get(key);
    if (bg) bg.setFillStyle(bg.fillColor, 0.8);
    label?.setScale(1);
    if (key === 'left') this.state.left = false;
    if (key === 'right') this.state.right = false;
    if (key === 'attack') this.state.attack = false;
    if (key === 'dash') this.state.dash = false;
    if (key === 'skill') this.state.skill = false;
  }

  private setupKeyboard() {
    const kb = this.scene.input.keyboard;
    if (!kb) return;
    const hold = (code: string, set: (v: boolean) => void) => {
      const key = kb.addKey(code);
      key.on('down', () => { if (this.enabled) set(true); });
      key.on('up', () => set(false));
    };
    const press = (code: string, setHeld: (v: boolean) => void, setPressed: () => void) => {
      const key = kb.addKey(code);
      key.on('down', () => { if (!this.enabled) return; setHeld(true); setPressed(); });
      key.on('up', () => setHeld(false));
    };
    hold('A', (v) => (this.state.left = v));
    hold('D', (v) => (this.state.right = v));
    hold('LEFT', (v) => (this.state.left = v));
    hold('RIGHT', (v) => (this.state.right = v));
    press('J', (v) => (this.state.attack = v), () => (this.state.attackPressed = true));
    press('Z', (v) => (this.state.attack = v), () => (this.state.attackPressed = true));
    press('K', (v) => (this.state.dash = v), () => (this.state.dashPressed = true));
    press('X', (v) => (this.state.dash = v), () => (this.state.dashPressed = true));
    press('L', (v) => (this.state.skill = v), () => (this.state.skillPressed = true));
    press('C', (v) => (this.state.skill = v), () => (this.state.skillPressed = true));
  }

  consumePresses() {
    if (!this.enabled) return { attack: false, dash: false, skill: false };
    const attack = this.state.attackPressed;
    const dash = this.state.dashPressed;
    const skill = this.state.skillPressed;
    this.state.attackPressed = false;
    this.state.dashPressed = false;
    this.state.skillPressed = false;
    return { attack, dash, skill };
  }

  setEnabled(on: boolean) {
    this.enabled = on;
    if (!on) {
      this.state.left = false;
      this.state.right = false;
      this.state.attack = false;
      this.state.dash = false;
      this.state.skill = false;
    }
  }

  resize() {
    this.buildButtons();
  }
}
