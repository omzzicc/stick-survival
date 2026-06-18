import Phaser from 'phaser';
import { CAMERA, GAME } from '../config';

export class CameraSystem {
  private moveTimer = 0;
  private isFollowing = false;

  constructor(
    private camera: Phaser.Cameras.Scene2D.Camera,
    private getPlayerX: () => number
  ) {}

  update(delta: number, isMoving: boolean) {
    const cam = this.camera;
    const viewW = cam.width;
    const px = this.getPlayerX();
    const maxScroll = Math.max(0, GAME.WORLD_WIDTH - viewW);
    const targetScrollX = Phaser.Math.Clamp(px - viewW * 0.5, 0, maxScroll);
    const screenX = px - cam.scrollX;
    const edgeMargin = viewW * 0.12;

    // 플레이어가 화면 밖으로 나가기 직전이면 즉시 추적
    const nearEdge = screenX < edgeMargin || screenX > viewW - edgeMargin;

    if (isMoving) {
      this.moveTimer += delta;
      if (this.moveTimer >= CAMERA.FOLLOW_DELAY) {
        this.isFollowing = true;
      }
    } else {
      this.moveTimer = 0;
      // 멈춘 뒤에도 중앙에서 벗어나 있으면 계속 따라감
      if (Math.abs(px - (cam.scrollX + viewW * 0.5)) > 8) {
        this.isFollowing = true;
      }
    }

    if (nearEdge) {
      this.isFollowing = true;
    }

    if (this.isFollowing) {
      cam.scrollX = Phaser.Math.Linear(cam.scrollX, targetScrollX, CAMERA.FOLLOW_SPEED);
      if (
        !isMoving &&
        !nearEdge &&
        Math.abs(cam.scrollX - targetScrollX) < 0.5
      ) {
        cam.scrollX = targetScrollX;
        this.isFollowing = false;
      }
    }

    cam.scrollY = 0;
  }

  snapToPlayer() {
    const cam = this.camera;
    const px = this.getPlayerX();
    cam.scrollX = Phaser.Math.Clamp(px - cam.width * 0.5, 0, GAME.WORLD_WIDTH - cam.width);
    this.moveTimer = 0;
    this.isFollowing = false;
  }
}
