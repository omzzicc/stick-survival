import {
  ComboHitDef,
  GREATSWORD_COMBO,
  GUN_COMBO,
  DAGGER_COMBO,
  ARCHER_COMBO,
  MAGE_COMBO,
  DUAL_COMBO,
  SNIPER_COMBO,
  SPEAR_COMBO,
  SHIELD_COMBO,
  ASSASSIN_COMBO,
} from './combos';
import { AugmentModifiers } from './augments';

export type JobId =
  | 'greatsword'
  | 'gunslinger'
  | 'sniper'
  | 'dagger'
  | 'dualblade'
  | 'spear'
  | 'archer'
  | 'mage'
  | 'shield'
  | 'assassin';

export type SkillKind =
  | 'throw'
  | 'aoe'
  | 'sniper_aim'
  | 'shadow_dash'
  | 'storm_slash'
  | 'ground_slam'
  | 'spear_spin'
  | 'fan_shot'
  | 'chain_lightning'
  | 'shield_charge'
  | 'smoke_strike';

export interface JobDef {
  id: JobId;
  name: string;
  weapon: string;
  role: string;
  passive: string;
  skillName: string;
  color: number;
  accent: number;
  glow: number;
  combo: ComboHitDef[];
  baseAttack: number;
  maxHp: number;
  speedMult: number;
  skillKind: SkillKind;
  skillCooldown: number;
  throwStyle?: 'dagger' | 'katana' | 'arrow' | 'greatsword' | 'shuriken';
}

export const JOBS: JobDef[] = [
  {
    id: 'gunslinger',
    name: '총잡이',
    weapon: '권총',
    role: '원거리 DPS',
    passive: '이동 중 사격 명중 +15%',
    skillName: '연사',
    color: 0x44ccff,
    accent: 0xaaeeff,
    glow: 0x0088ff,
    combo: GUN_COMBO,
    baseAttack: 14,
    maxHp: 85,
    speedMult: 1.0,
    skillKind: 'aoe',
    skillCooldown: 5000,
  },
  {
    id: 'sniper',
    name: '저격수',
    weapon: '저격총',
    role: '원거리 버스트',
    passive: '치명타 +20%',
    skillName: '조준 사격',
    color: 0x33aaff,
    accent: 0x88ddff,
    glow: 0x0066cc,
    combo: SNIPER_COMBO,
    baseAttack: 28,
    maxHp: 75,
    speedMult: 0.85,
    skillKind: 'sniper_aim',
    skillCooldown: 6000,
  },
  {
    id: 'dagger',
    name: '단검사',
    weapon: '단검',
    role: '기동 / 암살',
    passive: '이동속도 +20%',
    skillName: '그림자 돌진',
    color: 0xcc66ff,
    accent: 0xee99ff,
    glow: 0x9900ff,
    combo: DAGGER_COMBO,
    baseAttack: 12,
    maxHp: 95,
    speedMult: 1.2,
    skillKind: 'shadow_dash',
    skillCooldown: 4500,
    throwStyle: 'dagger',
  },
  {
    id: 'dualblade',
    name: '쌍검사',
    weapon: '쌍검',
    role: '연타',
    passive: '공격속도 +25%',
    skillName: '폭풍 베기',
    color: 0xff4466,
    accent: 0xff8899,
    glow: 0xff0044,
    combo: DUAL_COMBO,
    baseAttack: 10,
    maxHp: 90,
    speedMult: 1.1,
    skillKind: 'storm_slash',
    skillCooldown: 5000,
  },
  {
    id: 'greatsword',
    name: '대검사',
    weapon: '대검',
    role: '탱커 / 광역',
    passive: '최대 HP +30%',
    skillName: '내려찍기',
    color: 0xff8844,
    accent: 0xffcc66,
    glow: 0xff4400,
    combo: GREATSWORD_COMBO,
    baseAttack: 22,
    maxHp: 120,
    speedMult: 0.9,
    skillKind: 'ground_slam',
    skillCooldown: 5500,
    throwStyle: 'greatsword',
  },
  {
    id: 'spear',
    name: '창병',
    weapon: '장창',
    role: '근접 컨트롤',
    passive: '거리 유지 시 피해 +15%',
    skillName: '회전 창',
    color: 0x44ddaa,
    accent: 0x88ffcc,
    glow: 0x00aa66,
    combo: SPEAR_COMBO,
    baseAttack: 18,
    maxHp: 105,
    speedMult: 0.95,
    skillKind: 'spear_spin',
    skillCooldown: 5000,
  },
  {
    id: 'archer',
    name: '궁수',
    weapon: '활',
    role: '원거리 지속',
    passive: '치명타 시 화살 +1',
    skillName: '다발 사격',
    color: 0x66ff88,
    accent: 0xaaffcc,
    glow: 0x00cc44,
    combo: ARCHER_COMBO,
    baseAttack: 16,
    maxHp: 80,
    speedMult: 1.0,
    skillKind: 'fan_shot',
    skillCooldown: 5000,
    throwStyle: 'arrow',
  },
  {
    id: 'mage',
    name: '마법사',
    weapon: '지팡이',
    role: '광역 마법',
    passive: '스킬 CD -15%',
    skillName: '번개 구체',
    color: 0x9966ff,
    accent: 0xcc99ff,
    glow: 0x6600ff,
    combo: MAGE_COMBO,
    baseAttack: 18,
    maxHp: 75,
    speedMult: 0.95,
    skillKind: 'chain_lightning',
    skillCooldown: 4250,
  },
  {
    id: 'shield',
    name: '방패병',
    weapon: '방패+검',
    role: '탱커/서포트',
    passive: '받는 피해 -20%',
    skillName: '방패 돌진',
    color: 0x33cc66,
    accent: 0x66dd88,
    glow: 0x009944,
    combo: SHIELD_COMBO,
    baseAttack: 16,
    maxHp: 130,
    speedMult: 0.88,
    skillKind: 'shield_charge',
    skillCooldown: 5500,
  },
  {
    id: 'assassin',
    name: '암살자',
    weapon: '수리검',
    role: '근접 암살',
    passive: '등 뒤 공격 2배',
    skillName: '연막',
    color: 0xaa44ff,
    accent: 0xcc88ff,
    glow: 0x7700cc,
    combo: ASSASSIN_COMBO,
    baseAttack: 14,
    maxHp: 88,
    speedMult: 1.15,
    skillKind: 'smoke_strike',
    skillCooldown: 5000,
    throwStyle: 'shuriken',
  },
];

export function getJob(id: JobId): JobDef {
  return JOBS.find((j) => j.id === id) ?? JOBS[0];
}

export function applyJobPassive(job: JobDef, mods: AugmentModifiers) {
  const m = { ...mods };
  switch (job.id) {
    case 'dagger':
      m.speedMult *= 1.2;
      break;
    case 'greatsword':
      m.maxHpBonus += Math.floor(job.maxHp * 0.3);
      break;
    case 'mage':
      m.skillCdMult *= 0.85;
      break;
    case 'shield':
      m.damageTakenMult *= 0.8;
      break;
    case 'sniper':
      m.critChance += 0.2;
      break;
  }
  return m;
}
