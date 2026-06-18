import { EnemyType } from './enemies';
import { BossId } from './bosses';

export interface StageDef {
  stage: number;
  chapter: number;
  isBoss: boolean;
  waves: number;
  maxConcurrent: number;
  enemyPool: EnemyType[];
  stageMult: number;
  bossId?: BossId;
  note?: string;
}

export const STAGES: StageDef[] = [
  { stage: 1, chapter: 1, isBoss: false, waves: 3, maxConcurrent: 6, enemyPool: ['zombie'], stageMult: 0.6 },
  { stage: 2, chapter: 1, isBoss: false, waves: 3, maxConcurrent: 7, enemyPool: ['zombie', 'runner'], stageMult: 0.7 },
  { stage: 3, chapter: 1, isBoss: false, waves: 3, maxConcurrent: 8, enemyPool: ['zombie', 'runner'], stageMult: 0.8 },
  { stage: 4, chapter: 1, isBoss: false, waves: 4, maxConcurrent: 9, enemyPool: ['zombie', 'runner', 'archer'], stageMult: 0.9 },
  { stage: 5, chapter: 1, isBoss: true, waves: 0, maxConcurrent: 1, enemyPool: [], stageMult: 1.0, bossId: 'giant' },
  { stage: 6, chapter: 2, isBoss: false, waves: 4, maxConcurrent: 10, enemyPool: ['zombie', 'runner', 'archer', 'shielder'], stageMult: 1.0 },
  { stage: 7, chapter: 2, isBoss: false, waves: 4, maxConcurrent: 11, enemyPool: ['zombie', 'runner', 'archer', 'shielder'], stageMult: 1.1 },
  { stage: 8, chapter: 2, isBoss: false, waves: 4, maxConcurrent: 12, enemyPool: ['zombie', 'runner', 'archer', 'shielder'], stageMult: 1.2 },
  { stage: 9, chapter: 2, isBoss: false, waves: 5, maxConcurrent: 13, enemyPool: ['zombie', 'runner', 'archer', 'shielder', 'bomber'], stageMult: 1.3 },
  { stage: 10, chapter: 2, isBoss: true, waves: 0, maxConcurrent: 1, enemyPool: [], stageMult: 1.4, bossId: 'dual_captain' },
  { stage: 11, chapter: 3, isBoss: false, waves: 5, maxConcurrent: 14, enemyPool: ['zombie', 'runner', 'archer', 'shielder', 'bomber'], stageMult: 1.4 },
  { stage: 12, chapter: 3, isBoss: false, waves: 5, maxConcurrent: 15, enemyPool: ['zombie', 'runner', 'archer', 'shielder', 'bomber'], stageMult: 1.5 },
  { stage: 13, chapter: 3, isBoss: false, waves: 5, maxConcurrent: 16, enemyPool: ['zombie', 'runner', 'archer', 'shielder', 'bomber', 'elite'], stageMult: 1.6 },
  { stage: 14, chapter: 3, isBoss: false, waves: 5, maxConcurrent: 17, enemyPool: ['zombie', 'runner', 'archer', 'shielder', 'bomber', 'elite'], stageMult: 1.7 },
  { stage: 15, chapter: 3, isBoss: true, waves: 0, maxConcurrent: 1, enemyPool: [], stageMult: 1.8, bossId: 'mage_lord' },
  { stage: 16, chapter: 4, isBoss: false, waves: 5, maxConcurrent: 18, enemyPool: ['zombie', 'runner', 'archer', 'shielder', 'bomber', 'elite'], stageMult: 1.8 },
  { stage: 17, chapter: 4, isBoss: false, waves: 5, maxConcurrent: 19, enemyPool: ['zombie', 'runner', 'archer', 'shielder', 'bomber', 'elite'], stageMult: 1.9 },
  { stage: 18, chapter: 4, isBoss: false, waves: 5, maxConcurrent: 20, enemyPool: ['zombie', 'runner', 'archer', 'shielder', 'bomber', 'elite'], stageMult: 2.0, note: 'both_sides' },
  { stage: 19, chapter: 4, isBoss: false, waves: 5, maxConcurrent: 22, enemyPool: ['zombie', 'runner', 'archer', 'shielder', 'bomber', 'elite'], stageMult: 2.1 },
  { stage: 20, chapter: 4, isBoss: true, waves: 0, maxConcurrent: 1, enemyPool: [], stageMult: 2.5, bossId: 'stick_lord' },
];

export function getStage(n: number): StageDef {
  return STAGES.find((s) => s.stage === n) ?? STAGES[0];
}
