export class FPSLimiter {
  private targetFPS: number;
  private frameDuration: number;
  private lastFrameTime: number;

  constructor(targetFPS: number = 30) {
    this.targetFPS = targetFPS;
    this.frameDuration = 1000 / targetFPS;
    this.lastFrameTime = performance.now();
  }

  shouldRender(): boolean {
    const now = performance.now();
    const elapsed = now - this.lastFrameTime;

    if (elapsed >= this.frameDuration) {
      this.lastFrameTime = now - (elapsed % this.frameDuration);
      return true;
    }

    return false;
  }

  setTargetFPS(fps: number): void {
    this.targetFPS = fps;
    this.frameDuration = 1000 / fps;
  }

  getTargetFPS(): number {
    return this.targetFPS;
  }
}
