export interface SaveData {
  gold: number;
  bestCycle: number;
}

const KEY = 'stickGame_save';

const DEFAULT: SaveData = { gold: 0, bestCycle: 0 };

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT };
    return { ...DEFAULT, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT };
  }
}

export function writeSave(data: SaveData) {
  localStorage.setItem(KEY, JSON.stringify(data));
}
