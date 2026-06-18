export type BossId = 'giant' | 'dual_captain' | 'mage_lord' | 'stick_lord';

export interface BossDef {
  id: BossId;
  name: string;
  hp: number;
  speed: number;
  damage: number;
  width: number;
  height: number;
  fill: number;
  outline: number;
  goldReward: number;
}

export const BOSS_DEFS: Record<BossId, BossDef> = {
  giant: {
    id: 'giant',
    name: '거대 스틱맨',
    hp: 800,
    speed: 70,
    damage: 18,
    width: 64,
    height: 120,
    fill: 0xff3333,
    outline: 0xff6666,
    goldReward: 120,
  },
  dual_captain: {
    id: 'dual_captain',
    name: '쌍검 군장',
    hp: 1200,
    speed: 100,
    damage: 22,
    width: 56,
    height: 100,
    fill: 0xff8800,
    outline: 0xffaa44,
    goldReward: 180,
  },
  mage_lord: {
    id: 'mage_lord',
    name: '마법 군주',
    hp: 1500,
    speed: 85,
    damage: 26,
    width: 58,
    height: 110,
    fill: 0x9933ff,
    outline: 0xcc66ff,
    goldReward: 240,
  },
  stick_lord: {
    id: 'stick_lord',
    name: '군주 스틱맨',
    hp: 2200,
    speed: 110,
    damage: 32,
    width: 72,
    height: 130,
    fill: 0xff0044,
    outline: 0xff4488,
    goldReward: 400,
  },
};
