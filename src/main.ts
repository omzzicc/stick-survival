import Phaser from 'phaser';
import { GAME } from './config';
import { TitleScene } from './scenes/TitleScene';
import { JobSelectScene } from './scenes/JobSelectScene';
import { DifficultySelectScene } from './scenes/DifficultySelectScene';
import { AugmentSelectScene } from './scenes/AugmentSelectScene';
import { ResultScene } from './scenes/ResultScene';
import { GameScene } from './scenes/GameScene';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: GAME.WIDTH,
  height: GAME.HEIGHT,
  backgroundColor: GAME.BG_COLOR,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: GAME.WIDTH,
    height: GAME.HEIGHT,
  },
  scene: [TitleScene, JobSelectScene, DifficultySelectScene, GameScene, AugmentSelectScene, ResultScene],
  input: {
    activePointers: 3,
  },
  render: {
    antialias: true,
    pixelArt: false,
  },
};

new Phaser.Game(config);
