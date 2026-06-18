/** StickmanRenderer와 동일한 기준점 — 히트박스·무기 비주얼 공유 */
export const HAND_ORIGIN = { ox: 8, oy: -48 };

export const WEAPON_REACH = {
  greatsword: { blade: 70, sweep: 90 },
  gunslinger: { muzzleOx: 55, muzzleOy: -48 },
  dagger: { handOx: 20, handOy: -42, blade: 38 },
  dualblade: { handOx: 18, handOy: -44, blade: 34 },
  archer: { bowOx: 20, bowOy: -50, arrowStart: 80, arrowEnd: 200 },
  mage: { staffOx: 18, staffOy: -55, orbStart: 40, orbEnd: 100 },
  sniper: { scopeOx: 20, scopeOy: -48, muzzleOx: 62, muzzleOy: -48 },
  spear: { handOx: 12, handOy: -46, reach: 85 },
  shield: { shieldOx: -8, shieldOy: -42, swordOx: 22, swordOy: -44 },
  assassin: { handOx: 18, handOy: -44, blade: 32 },
} as const;
