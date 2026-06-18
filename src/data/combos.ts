import { HAND_ORIGIN, WEAPON_REACH } from './weaponMetrics';

export type HitboxKind = 'arc' | 'beam' | 'circle';

/** 무기 궤적 기반 판정 — StickmanRenderer 수치와 동기화 */
export interface HitboxDef {
  kind: HitboxKind;
  ox: number;
  oy: number;
  activeFrom: number;
  activeTo: number;
  // arc (근접 베기)
  angleStart?: number;
  angleEnd?: number;
  radius?: number;
  innerRadius?: number;
  // beam (찌르기·총·화살)
  length?: number;
  lengthStart?: number;
  lengthEnd?: number;
  thickness?: number;
  // circle (마법 폭발)
  oxEnd?: number;
  oyEnd?: number;
  radiusStart?: number;
  radiusEnd?: number;
}

export interface ComboHitDef {
  id: string;
  label: string;
  duration: number;
  damageMult: number;
  hitbox: HitboxDef;
  knockback?: number;
  pose?: 'up' | 'down' | 'sweep' | 'stab' | 'shoot' | 'cast';
}

const GS = WEAPON_REACH.greatsword;
const GN = WEAPON_REACH.gunslinger;
const DG = WEAPON_REACH.dagger;
const DB = WEAPON_REACH.dualblade;
const AR = WEAPON_REACH.archer;
const MG = WEAPON_REACH.mage;
const H = HAND_ORIGIN;

export const GREATSWORD_COMBO: ComboHitDef[] = [
  {
    id: 'up_slash',
    label: '↑베기',
    duration: 300,
    damageMult: 1.0,
    pose: 'up',
    hitbox: {
      kind: 'arc',
      ox: H.ox,
      oy: H.oy,
      angleStart: -140,
      angleEnd: -30,
      radius: GS.blade,
      innerRadius: 12,
      activeFrom: 0.12,
      activeTo: 0.92,
    },
  },
  {
    id: 'down_slash',
    label: '↓베기',
    duration: 340,
    damageMult: 1.15,
    pose: 'down',
    hitbox: {
      kind: 'arc',
      ox: H.ox,
      oy: H.oy,
      angleStart: -60,
      angleEnd: 80,
      radius: GS.blade + 6,
      innerRadius: 12,
      activeFrom: 0.12,
      activeTo: 0.92,
    },
  },
  {
    id: 'sweep',
    label: '↔휘두르기',
    duration: 420,
    damageMult: 1.45,
    pose: 'sweep',
    knockback: 120,
    hitbox: {
      kind: 'arc',
      ox: H.ox,
      oy: H.oy,
      angleStart: -100,
      angleEnd: 40,
      radius: GS.sweep,
      innerRadius: 14,
      activeFrom: 0.1,
      activeTo: 0.95,
    },
  },
];

export const GUN_COMBO: ComboHitDef[] = [
  {
    id: 'shot1',
    label: '단발',
    duration: 220,
    damageMult: 1.0,
    pose: 'shoot',
    hitbox: {
      kind: 'beam',
      ox: GN.muzzleOx,
      oy: GN.muzzleOy,
      lengthStart: 120,
      lengthEnd: 200,
      thickness: 28,
      activeFrom: 0.1,
      activeTo: 0.5,
    },
  },
  {
    id: 'shot2',
    label: '연사',
    duration: 260,
    damageMult: 0.85,
    pose: 'shoot',
    hitbox: {
      kind: 'beam',
      ox: GN.muzzleOx,
      oy: GN.muzzleOy,
      lengthStart: 140,
      lengthEnd: 230,
      thickness: 32,
      activeFrom: 0.1,
      activeTo: 0.5,
    },
  },
  {
    id: 'finisher',
    label: '강사',
    duration: 360,
    damageMult: 1.5,
    pose: 'shoot',
    knockback: 80,
    hitbox: {
      kind: 'beam',
      ox: GN.muzzleOx,
      oy: GN.muzzleOy,
      lengthStart: 180,
      lengthEnd: 300,
      thickness: 38,
      activeFrom: 0.12,
      activeTo: 0.55,
    },
  },
];

export const DAGGER_COMBO: ComboHitDef[] = [
  {
    id: 'stab1',
    label: '찌르기',
    duration: 200,
    damageMult: 0.95,
    pose: 'stab',
    hitbox: {
      kind: 'beam',
      ox: DG.handOx,
      oy: DG.handOy,
      lengthStart: 28,
      lengthEnd: DG.handOx + DG.blade + 18,
      thickness: 26,
      activeFrom: 0.2,
      activeTo: 0.75,
    },
  },
  {
    id: 'stab2',
    label: '역찌르기',
    duration: 220,
    damageMult: 1.05,
    pose: 'stab',
    hitbox: {
      kind: 'beam',
      ox: DG.handOx - 4,
      oy: DG.handOy + 4,
      lengthStart: 30,
      lengthEnd: DG.handOx + DG.blade + 14,
      thickness: 26,
      activeFrom: 0.2,
      activeTo: 0.75,
    },
  },
  {
    id: 'spin',
    label: '회전베기',
    duration: 380,
    damageMult: 1.35,
    pose: 'sweep',
    knockback: 60,
    hitbox: {
      kind: 'arc',
      ox: 0,
      oy: -38,
      angleStart: -130,
      angleEnd: 130,
      radius: 58,
      innerRadius: 8,
      activeFrom: 0.15,
      activeTo: 0.9,
    },
  },
];

export const DUAL_COMBO: ComboHitDef[] = [
  {
    id: 'r_slash',
    label: '오른검',
    duration: 200,
    damageMult: 0.85,
    pose: 'sweep',
    hitbox: {
      kind: 'arc',
      ox: DB.handOx,
      oy: DB.handOy,
      angleStart: -50,
      angleEnd: 40,
      radius: DB.blade + 20,
      innerRadius: 8,
      activeFrom: 0.15,
      activeTo: 0.8,
    },
  },
  {
    id: 'l_slash',
    label: '왼검',
    duration: 200,
    damageMult: 0.85,
    pose: 'sweep',
    hitbox: {
      kind: 'arc',
      ox: -DB.handOx,
      oy: DB.handOy,
      angleStart: 140,
      angleEnd: 230,
      radius: DB.blade + 20,
      innerRadius: 8,
      activeFrom: 0.15,
      activeTo: 0.8,
    },
  },
  {
    id: 'cross',
    label: 'X자베기',
    duration: 400,
    damageMult: 1.4,
    pose: 'sweep',
    knockback: 90,
    hitbox: {
      kind: 'arc',
      ox: 0,
      oy: -40,
      angleStart: -150,
      angleEnd: 150,
      radius: 68,
      innerRadius: 6,
      activeFrom: 0.12,
      activeTo: 0.9,
    },
  },
];

export const ARCHER_COMBO: ComboHitDef[] = [
  {
    id: 'arrow1',
    label: '약한 화살',
    duration: 280,
    damageMult: 1.0,
    pose: 'shoot',
    hitbox: {
      kind: 'beam',
      ox: AR.bowOx + 18,
      oy: AR.bowOy,
      lengthStart: AR.arrowStart,
      lengthEnd: 180,
      thickness: 22,
      activeFrom: 0.28,
      activeTo: 0.65,
    },
  },
  {
    id: 'arrow2',
    label: '중간 화살',
    duration: 300,
    damageMult: 1.1,
    pose: 'shoot',
    hitbox: {
      kind: 'beam',
      ox: AR.bowOx + 18,
      oy: AR.bowOy,
      lengthStart: 110,
      lengthEnd: 200,
      thickness: 24,
      activeFrom: 0.28,
      activeTo: 0.65,
    },
  },
  {
    id: 'power',
    label: '강한 화살',
    duration: 400,
    damageMult: 1.45,
    pose: 'shoot',
    knockback: 100,
    hitbox: {
      kind: 'beam',
      ox: AR.bowOx + 18,
      oy: AR.bowOy,
      lengthStart: AR.arrowStart,
      lengthEnd: AR.arrowEnd,
      thickness: 30,
      activeFrom: 0.3,
      activeTo: 0.7,
    },
  },
];

export const MAGE_COMBO: ComboHitDef[] = [
  {
    id: 'bolt1',
    label: '마법탄',
    duration: 300,
    damageMult: 1.0,
    pose: 'cast',
    hitbox: {
      kind: 'circle',
      ox: MG.orbStart,
      oy: MG.staffOy,
      oxEnd: MG.orbStart + 20,
      oyEnd: MG.staffOy,
      radiusStart: 22,
      radiusEnd: 32,
      activeFrom: 0.25,
      activeTo: 0.7,
    },
  },
  {
    id: 'bolt2',
    label: '이중탄',
    duration: 320,
    damageMult: 1.1,
    pose: 'cast',
    hitbox: {
      kind: 'circle',
      ox: MG.orbStart + 10,
      oy: MG.staffOy - 5,
      oxEnd: MG.orbEnd - 10,
      oyEnd: MG.staffOy,
      radiusStart: 26,
      radiusEnd: 38,
      activeFrom: 0.25,
      activeTo: 0.72,
    },
  },
  {
    id: 'explosion',
    label: '폭발탄',
    duration: 450,
    damageMult: 1.5,
    pose: 'cast',
    knockback: 110,
    hitbox: {
      kind: 'circle',
      ox: MG.orbStart + 15,
      oy: MG.staffOy,
      oxEnd: MG.orbEnd,
      oyEnd: MG.staffOy + 5,
      radiusStart: 35,
      radiusEnd: 72,
      activeFrom: 0.35,
      activeTo: 0.85,
    },
  },
];

const SN = WEAPON_REACH.sniper;
const SP = WEAPON_REACH.spear;
const SH = WEAPON_REACH.shield;
const AS = WEAPON_REACH.assassin;

export const SNIPER_COMBO: ComboHitDef[] = [
  {
    id: 'brace',
    label: '거치',
    duration: 280,
    damageMult: 0.9,
    pose: 'shoot',
    hitbox: {
      kind: 'beam',
      ox: SN.muzzleOx,
      oy: SN.muzzleOy,
      lengthStart: 80,
      lengthEnd: 140,
      thickness: 20,
      activeFrom: 0.35,
      activeTo: 0.7,
    },
  },
  {
    id: 'aim',
    label: '조준',
    duration: 320,
    damageMult: 1.1,
    pose: 'shoot',
    hitbox: {
      kind: 'beam',
      ox: SN.muzzleOx,
      oy: SN.muzzleOy,
      lengthStart: 120,
      lengthEnd: 200,
      thickness: 22,
      activeFrom: 0.4,
      activeTo: 0.75,
    },
  },
  {
    id: 'pierce',
    label: '관통탄',
    duration: 400,
    damageMult: 1.5,
    pose: 'shoot',
    knockback: 100,
    hitbox: {
      kind: 'beam',
      ox: SN.muzzleOx,
      oy: SN.muzzleOy,
      lengthStart: 160,
      lengthEnd: 340,
      thickness: 28,
      activeFrom: 0.45,
      activeTo: 0.8,
    },
  },
];

export const SPEAR_COMBO: ComboHitDef[] = [
  {
    id: 'thrust',
    label: '찌르기',
    duration: 240,
    damageMult: 1.0,
    pose: 'stab',
    hitbox: {
      kind: 'beam',
      ox: SP.handOx,
      oy: SP.handOy,
      lengthStart: 40,
      lengthEnd: SP.reach,
      thickness: 24,
      activeFrom: 0.2,
      activeTo: 0.75,
    },
  },
  {
    id: 'pull',
    label: '당기기',
    duration: 260,
    damageMult: 1.05,
    pose: 'stab',
    hitbox: {
      kind: 'beam',
      ox: SP.handOx,
      oy: SP.handOy + 4,
      lengthStart: 50,
      lengthEnd: SP.reach - 10,
      thickness: 28,
      activeFrom: 0.22,
      activeTo: 0.78,
    },
  },
  {
    id: 'spin',
    label: '창 돌려치기',
    duration: 420,
    damageMult: 1.4,
    pose: 'sweep',
    knockback: 90,
    hitbox: {
      kind: 'arc',
      ox: 0,
      oy: -40,
      angleStart: -160,
      angleEnd: 160,
      radius: SP.reach,
      innerRadius: 10,
      activeFrom: 0.15,
      activeTo: 0.9,
    },
  },
];

export const SHIELD_COMBO: ComboHitDef[] = [
  {
    id: 'bash',
    label: '방패 밀치기',
    duration: 220,
    damageMult: 0.95,
    pose: 'stab',
    hitbox: {
      kind: 'beam',
      ox: SH.shieldOx,
      oy: SH.shieldOy,
      lengthStart: 20,
      lengthEnd: 55,
      thickness: 40,
      activeFrom: 0.2,
      activeTo: 0.7,
    },
  },
  {
    id: 'slash',
    label: '검 베기',
    duration: 260,
    damageMult: 1.1,
    pose: 'sweep',
    hitbox: {
      kind: 'arc',
      ox: SH.swordOx,
      oy: SH.swordOy,
      angleStart: -40,
      angleEnd: 50,
      radius: 58,
      innerRadius: 8,
      activeFrom: 0.15,
      activeTo: 0.8,
    },
  },
  {
    id: 'combo_hit',
    label: '합동 강타',
    duration: 400,
    damageMult: 1.45,
    pose: 'sweep',
    knockback: 110,
    hitbox: {
      kind: 'arc',
      ox: 0,
      oy: -38,
      angleStart: -120,
      angleEnd: 80,
      radius: 70,
      innerRadius: 6,
      activeFrom: 0.12,
      activeTo: 0.88,
    },
  },
];

export const ASSASSIN_COMBO: ComboHitDef[] = [
  {
    id: 'throw',
    label: '투척',
    duration: 200,
    damageMult: 0.9,
    pose: 'shoot',
    hitbox: {
      kind: 'beam',
      ox: AS.handOx,
      oy: AS.handOy,
      lengthStart: 30,
      lengthEnd: AS.handOx + AS.blade + 20,
      thickness: 22,
      activeFrom: 0.25,
      activeTo: 0.7,
    },
  },
  {
    id: 'dash_stab',
    label: '돌진 찌르기',
    duration: 240,
    damageMult: 1.15,
    pose: 'stab',
    hitbox: {
      kind: 'beam',
      ox: AS.handOx,
      oy: AS.handOy,
      lengthStart: 40,
      lengthEnd: 75,
      thickness: 26,
      activeFrom: 0.2,
      activeTo: 0.75,
    },
  },
  {
    id: 'spin_cut',
    label: '회전 베기',
    duration: 380,
    damageMult: 1.4,
    pose: 'sweep',
    knockback: 70,
    hitbox: {
      kind: 'arc',
      ox: 0,
      oy: -40,
      angleStart: -140,
      angleEnd: 140,
      radius: 62,
      innerRadius: 8,
      activeFrom: 0.15,
      activeTo: 0.9,
    },
  },
];
