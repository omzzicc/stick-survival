import { SaveData, loadSave, writeSave } from './save';

export function getGold(): number {
  return loadSave().gold;
}

export function addGold(amount: number) {
  const save = loadSave();
  save.gold += amount;
  writeSave(save);
}

export function updateBestCycle(cycle: number) {
  const save = loadSave();
  if (cycle > save.bestCycle) {
    save.bestCycle = cycle;
    writeSave(save);
  }
}

export function getBestCycle(): number {
  return loadSave().bestCycle;
}

export { loadSave, writeSave };
export type { SaveData };
