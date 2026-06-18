export type EnemyType = 'zombie' | 'runner' | 'archer' | 'shielder' | 'bomber' | 'elite';

export interface EnemyDef {
  type: EnemyType;
  label: string;
  hp: number;
  speed: number;
  damage: number;
  fill: number;
  outline: number;
  width: number;
  height: number;
  ranged?: boolean;
  range?: number;
  projectileSpeed?: number;
  shielded?: boolean;
  explodes?: boolean;
  elite?: boolean;
}

export const ENEMY_DEFS: Record<EnemyType, EnemyDef> = {
  zombie: {
    type: 'zombie',
    label: '좀비',
    hp: 30,
    speed: 90,
    damage: 8,
    fill: 0xff3333,
    outline: 0xff6666,
    width: 36,
    height: 72,
  },
  runner: {
    type: 'runner',
    label: '러너',
    hp: 22,
    speed: 160,
    damage: 6,
    fill: 0xff8800,
    outline: 0xffaa44,
    width: 32,
    height: 68,
  },
  archer: {
    type: 'archer',
    label: '궁수',
    hp: 24,
    speed: 70,
    damage: 10,
    fill: 0x66ff33,
    outline: 0x99ff66,
    width: 34,
    height: 70,
    ranged: true,
    range: 320,
    projectileSpeed: 380,
  },
  shielder: {
    type: 'shielder',
    label: '방패병',
    hp: 55,
    speed: 75,
    damage: 12,
    fill: 0x33cc66,
    outline: 0x66dd88,
    width: 42,
    height: 76,
    shielded: true,
  },
  bomber: {
    type: 'bomber',
    label: '폭탄병',
    hp: 28,
    speed: 110,
    damage: 20,
    fill: 0xffdd00,
    outline: 0xffff66,
    width: 34,
    height: 68,
    explodes: true,
  },
  elite: {
    type: 'elite',
    label: '엘리트',
    hp: 80,
    speed: 120,
    damage: 16,
    fill: 0x9933ff,
    outline: 0xcc66ff,
    width: 44,
    height: 84,
    elite: true,
  },
};
