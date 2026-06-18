export interface DifficultyTier {
  level: number;
  name: string;
  hpMult: number;
  atkMult: number;
  spawnMult: number;
  speedMult: number;
  goldMult: number;
}

export const DIFFICULTY_TIERS: DifficultyTier[] = [
  { level: 1, name: '견습', hpMult: 0.5, atkMult: 0.5, spawnMult: 0.7, speedMult: 0.8, goldMult: 0.8 },
  { level: 2, name: '쉬움', hpMult: 0.6, atkMult: 0.6, spawnMult: 0.75, speedMult: 0.85, goldMult: 0.8 },
  { level: 3, name: '보통-', hpMult: 0.7, atkMult: 0.7, spawnMult: 0.8, speedMult: 0.9, goldMult: 0.8 },
  { level: 4, name: '보통', hpMult: 0.8, atkMult: 0.8, spawnMult: 0.85, speedMult: 0.95, goldMult: 0.8 },
  { level: 5, name: '표준', hpMult: 1.0, atkMult: 1.0, spawnMult: 1.0, speedMult: 1.0, goldMult: 1.0 },
  { level: 6, name: '도전', hpMult: 1.15, atkMult: 1.15, spawnMult: 1.1, speedMult: 1.05, goldMult: 1.0 },
  { level: 7, name: '어려움', hpMult: 1.3, atkMult: 1.3, spawnMult: 1.2, speedMult: 1.1, goldMult: 1.0 },
  { level: 8, name: '매우 어려움', hpMult: 1.5, atkMult: 1.5, spawnMult: 1.3, speedMult: 1.15, goldMult: 1.3 },
  { level: 9, name: '극한', hpMult: 1.8, atkMult: 1.8, spawnMult: 1.45, speedMult: 1.2, goldMult: 1.5 },
  { level: 10, name: '악몽', hpMult: 2.2, atkMult: 2.2, spawnMult: 1.6, speedMult: 1.3, goldMult: 1.8 },
];

export function getDifficulty(level: number): DifficultyTier {
  return DIFFICULTY_TIERS.find((d) => d.level === level) ?? DIFFICULTY_TIERS[4];
}

export function cycleMult(cycle: number): number {
  return 1 + (cycle - 1) * 0.15;
}
