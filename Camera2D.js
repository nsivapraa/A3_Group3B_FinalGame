class Camera2D {
  constructor(viewW, viewH) {
    this.viewW = viewW;
    this.viewH = viewH;
    // x,y = world position to center the camera on
    this.x = 0;
    this.y = 0;
    this.zoom = 1.0;
  }

  follow(targetX, targetY, lerpAmt) {
    this.x = lerp(this.x, targetX, lerpAmt);
    this.y = lerp(this.y, targetY, lerpAmt);
  }

  clampToWorld(worldW, worldH) {
    const halfW = this.viewW / (2 * this.zoom);
    const halfH = this.viewH / (2 * this.zoom);
    this.x = constrain(this.x, halfW, worldW - halfW);
    this.y = constrain(this.y, halfH, worldH - halfH);
  }

  begin() {
    push();
    // Translate to screen center, scale, then offset by world target
    translate(this.viewW / 2, this.viewH / 2);
    scale(this.zoom);
    translate(-this.x, -this.y);
  }

  end() {
    pop();
  }
}
