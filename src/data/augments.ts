import { JobId } from './jobs';

export type AugmentSlot = 'S1' | 'S2' | 'S3' | 'ALL';
export type AugmentTier = 'silver' | 'gold' | 'prism';

export interface AugmentDef {
  id: string;
  name: string;
  desc: string;
  slot: AugmentSlot;
  tier: AugmentTier;
  jobs?: JobId[];
  attackMult?: number;
  speedMult?: number;
  maxHpBonus?: number;
  skillCdMult?: number;
  dashCdMult?: number;
  damageTakenMult?: number;
  comboDamageMult?: number;
  skillDamageMult?: number;
  critChance?: number;
}

export const AUGMENTS: AugmentDef[] = [
  { id: 'sharp_blade', name: '날카로운 칼날', desc: '공격력 +15%', slot: 'S1', tier: 'silver', attackMult: 1.15 },
  { id: 'quick_hands', name: '민첩한 손', desc: '이동속도 +12%', slot: 'ALL', tier: 'silver', speedMult: 1.12 },
  { id: 'iron_body', name: '강철 몸', desc: '최대 HP +25', slot: 'ALL', tier: 'silver', maxHpBonus: 25 },
  { id: 'combo_flow', name: '콤보 흐름', desc: '콤보 피해 +20%', slot: 'S1', tier: 'gold', comboDamageMult: 1.2 },
  { id: 'skill_haste', name: '스킬 가속', desc: '스킬 쿨다운 -20%', slot: 'S3', tier: 'gold', skillCdMult: 0.8 },
  { id: 'dash_master', name: '대시 달인', desc: '대시 쿨다운 -25%', slot: 'ALL', tier: 'gold', dashCdMult: 0.75 },
  { id: 'thick_skin', name: '두꺼운 피부', desc: '받는 피해 -15%', slot: 'ALL', tier: 'gold', damageTakenMult: 0.85 },
  { id: 'devastating', name: '파괴적 일격', desc: '스킬 피해 +35%', slot: 'S3', tier: 'gold', skillDamageMult: 1.35 },
  { id: 'critical_eye', name: '급소 포착', desc: '치명타 확률 +15%', slot: 'S1', tier: 'gold', critChance: 0.15 },
  { id: 'gs_might', name: '대검의 힘', desc: '공격력 +25%, 이동 -8%', slot: 'S1', tier: 'gold', jobs: ['greatsword'], attackMult: 1.25, speedMult: 0.92 },
  { id: 'gun_rapid', name: '속사 개조', desc: '콤보 피해 +30%', slot: 'S1', tier: 'gold', jobs: ['gunslinger'], comboDamageMult: 1.3 },
  { id: 'sniper_scope', name: '정밀 조준경', desc: '스킬 피해 +50%', slot: 'S3', tier: 'prism', jobs: ['sniper'], skillDamageMult: 1.5 },
  { id: 'dagger_shadow', name: '그림자 각', desc: '이동속도 +25%', slot: 'S2', tier: 'gold', jobs: ['dagger'], speedMult: 1.25 },
  { id: 'dual_fury', name: '쌍검의 분노', desc: '콤보 피해 +35%', slot: 'S1', tier: 'gold', jobs: ['dualblade'], comboDamageMult: 1.35 },
  { id: 'spear_reach', name: '장창 거리', desc: '공격력 +20%', slot: 'S1', tier: 'gold', jobs: ['spear'], attackMult: 1.2 },
  { id: 'archer_volley', name: '연속 사격', desc: '스킬 쿨다운 -30%', slot: 'S3', tier: 'gold', jobs: ['archer'], skillCdMult: 0.7 },
  { id: 'mage_arcane', name: '비전 충전', desc: '스킬 피해 +40%, 스킬 CD -15%', slot: 'S3', tier: 'prism', jobs: ['mage'], skillDamageMult: 1.4, skillCdMult: 0.85 },
  { id: 'shield_wall', name: '철벽', desc: '받는 피해 -25%, HP +30', slot: 'S2', tier: 'gold', jobs: ['shield'], damageTakenMult: 0.75, maxHpBonus: 30 },
  { id: 'assassin_mark', name: '암살 표식', desc: '공격력 +30%, 치명타 +20%', slot: 'S1', tier: 'prism', jobs: ['assassin'], attackMult: 1.3, critChance: 0.2 },
  { id: 'prism_power', name: '프리즘 각성', desc: '공격·스킬 피해 +20%', slot: 'ALL', tier: 'prism', attackMult: 1.2, skillDamageMult: 1.2 },
  { id: 'vitality', name: '활력', desc: '최대 HP +40', slot: 'S2', tier: 'silver', maxHpBonus: 40 },
  { id: 'swift_feet', name: '신속', desc: '이동속도 +18%', slot: 'S2', tier: 'gold', speedMult: 1.18 },
  { id: 'heavy_strike', name: '중타', desc: '공격력 +22%', slot: 'S1', tier: 'gold', attackMult: 1.22 },
  { id: 'cool_head', name: '냉정', desc: '스킬·대시 CD -15%', slot: 'ALL', tier: 'silver', skillCdMult: 0.85, dashCdMult: 0.85 },
  { id: 'finisher', name: '피니셔', desc: '콤보 3타 피해 +40%', slot: 'S1', tier: 'prism', comboDamageMult: 1.4 },
];

export function getAugment(id: string): AugmentDef | undefined {
  return AUGMENTS.find((a) => a.id === id);
}

export function rollAugmentChoices(jobId: JobId, count = 3, exclude: string[] = []): AugmentDef[] {
  const pool = AUGMENTS.filter(
    (a) => !exclude.includes(a.id) && (!a.jobs || a.jobs.includes(jobId))
  );
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

export interface AugmentModifiers {
  attackMult: number;
  speedMult: number;
  maxHpBonus: number;
  skillCdMult: number;
  dashCdMult: number;
  damageTakenMult: number;
  comboDamageMult: number;
  skillDamageMult: number;
  critChance: number;
}

export function computeModifiers(augmentIds: string[]): AugmentModifiers {
  const m: AugmentModifiers = {
    attackMult: 1,
    speedMult: 1,
    maxHpBonus: 0,
    skillCdMult: 1,
    dashCdMult: 1,
    damageTakenMult: 1,
    comboDamageMult: 1,
    skillDamageMult: 1,
    critChance: 0,
  };
  for (const id of augmentIds) {
    const a = getAugment(id);
    if (!a) continue;
    if (a.attackMult) m.attackMult *= a.attackMult;
    if (a.speedMult) m.speedMult *= a.speedMult;
    if (a.maxHpBonus) m.maxHpBonus += a.maxHpBonus;
    if (a.skillCdMult) m.skillCdMult *= a.skillCdMult;
    if (a.dashCdMult) m.dashCdMult *= a.dashCdMult;
    if (a.damageTakenMult) m.damageTakenMult *= a.damageTakenMult;
    if (a.comboDamageMult) m.comboDamageMult *= a.comboDamageMult;
    if (a.skillDamageMult) m.skillDamageMult *= a.skillDamageMult;
    if (a.critChance) m.critChance += a.critChance;
  }
  return m;
}

export const TIER_COLORS: Record<AugmentTier, number> = {
  silver: 0xaabbcc,
  gold: 0xffcc44,
  prism: 0xcc66ff,
};
