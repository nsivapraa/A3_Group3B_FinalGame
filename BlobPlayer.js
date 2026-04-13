class BlobPlayer {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.r = 26;

    this.accel = 0.7;
    this.maxSpeed = 4.0;
    this.friction = 0.86;

    this.vx = 0;
    this.vy = 0;

    this.t = 0;
    this.tSpeed = 0.01;
    this.wobble = 7;
    this.points = 48;
    this.wobbleFreq = 0.9;

    this.energy = 100;
    this.energyMax = 100;
    this.lowThreshold = 35;
    this.heartGain = 18;
    this.slowMultiplier = 0.55;

    this.dipMin = 12;
    this.dipMax = 26;
    this.dipEveryMinMs = 2200;
    this.dipEveryMaxMs = 5200;
    this.nextDipAt = 0;

    this.keysCollected = 0;
    this.keysNeeded = 3;
    this.levelComplete = false;

    this.safeZoneTimer = 0;
    this.activeSafeZone = null;
    this.safeZoneReady = true;
    this.safeZoneProgress = 0;
    this.isChargingInSafeZone = false;

    this.frameW = 48;
    this.frameH = 48;
    this.animCol = 0;
    this.animTimer = 0;
    this.animSpeed = 8;
    this.idleRow = 2;
    this.idleCols = [0, 1, 2];
    this.walkRow = 1;
    this.walkCols = [0, 1, 2, 3, 4, 5, 6, 7];
    this.isMoving = false;
    this.wasMoving = false;
  }

  spawnFromLevel(level) {
    this.x = level.start.x;
    this.y = level.start.y;
    this.r = level.start.r;

    const e = level.energyCfg ?? {};
    this.energyMax = e.max ?? 100;
    this.energy = this.energyMax;
    this.lowThreshold = e.lowThreshold ?? 35;
    this.heartGain = e.heartGain ?? 18;
    this.slowMultiplier = e.slowMultiplier ?? 0.55;

    this.dipMin = e.dipMin ?? 12;
    this.dipMax = e.dipMax ?? 26;
    this.dipEveryMinMs = e.dipEveryMinMs ?? 2200;
    this.dipEveryMaxMs = e.dipEveryMaxMs ?? 5200;

    this.nextDipAt = millis() + random(this.dipEveryMinMs, this.dipEveryMaxMs);

    this.vx = 0;
    this.vy = 0;

    this.keysCollected = 0;
    this.keysNeeded = Math.max(1, level.keysNeeded ?? (level.keys ?? []).length);
    this.levelComplete = false;

    this.safeZoneTimer = 0;
    this.activeSafeZone = null;
    this.safeZoneReady = true;
    this.safeZoneProgress = 0;
    this.isChargingInSafeZone = false;
  }

  isLowEnergy() {
    return this.energy <= this.lowThreshold;
  }

  update(level) {
    if (
      !this.levelComplete &&
      millis() >= this.nextDipAt &&
      !this.isChargingInSafeZone
    ) {
      this.energy -= random(this.dipMin, this.dipMax);
      this.energy = constrain(this.energy, 0, this.energyMax);
      this.nextDipAt =
        millis() + random(this.dipEveryMinMs, this.dipEveryMaxMs);
    }

    // Extra continuous drain on hard path tiles (value 4)
    const pCol = Math.floor(this.x / level.tileSize);
    const pRow = Math.floor(this.y / level.tileSize);
    if (!this.levelComplete && level.maze[pRow]?.[pCol] === 4) {
      this.energy -= 0.085;
      this.energy = constrain(this.energy, 0, this.energyMax);
    }

    let mx = 0;
    let my = 0;
    if (keyIsDown(65) || keyIsDown(LEFT_ARROW)) mx -= 1;
    if (keyIsDown(68) || keyIsDown(RIGHT_ARROW)) mx += 1;
    if (keyIsDown(87) || keyIsDown(UP_ARROW)) my -= 1;
    if (keyIsDown(83) || keyIsDown(DOWN_ARROW)) my += 1;

    const slow = map(this.energy, 0, this.energyMax, this.slowMultiplier, 1);

    if (mx !== 0 || my !== 0) {
      const mag = sqrt(mx * mx + my * my);
      mx /= mag;
      my /= mag;
      this.vx += this.accel * mx * slow;
      this.vy += this.accel * my * slow;
    }

    this.vx *= this.friction;
    this.vy *= this.friction;

    const maxV = this.maxSpeed * slow;
    this.vx = constrain(this.vx, -maxV, maxV);
    this.vy = constrain(this.vy, -maxV, maxV);

    this.x += this.vx;
    this.y += this.vy;

    this.resolveCollisions(level);

    this.collectKeys(level);
    this.collectHearts(level);
    this.handleSafeZones(level);
    this.checkDoor(level);

    this.t += this.tSpeed;
  }

  collectKeys(level) {
    for (const k of level.keys) {
      if (k.collected) continue;
      if (dist(this.x, this.y, k.x, k.y) <= this.r + k.r) {
        k.collected = true;
        this.keysCollected += 1;
        if (typeof coinAudio !== "undefined") {
          coinAudio.currentTime = 0.7;
          coinAudio.play();
        }
      }
    }
  }

  collectHearts(level) {
    const now = millis();
    for (const h of level.hearts) {
      if (h.collected) continue;
      if (now < h.recentlyAvailableUntil) continue;

      if (dist(this.x, this.y, h.x, h.y) <= this.r + h.r) {
        h.collected = true;
        h.respawnAt = now + level.heartsCfg.respawnMs;

        this.energy += this.heartGain;
        this.energy = constrain(this.energy, 0, this.energyMax);

        if (typeof levelUpAudio !== "undefined") {
          levelUpAudio.currentTime = 0;
          levelUpAudio.play();
        }
      }
    }
  }

  handleSafeZones(level) {
    const now = millis();
    let insideZone = null;

    for (const z of level.safeZones ?? []) {
      if (dist(this.x, this.y, z.x, z.y) <= z.r) {
        insideZone = z;
        break;
      }
    }

    if (!insideZone) {
      this.activeSafeZone = null;
      this.safeZoneTimer = 0;
      this.safeZoneReady = true;
      this.safeZoneProgress = 0;
      this.isChargingInSafeZone = false;
      return;
    }

    this.isChargingInSafeZone = true;

    if (this.activeSafeZone !== insideZone) {
      this.activeSafeZone = insideZone;
      this.safeZoneTimer = now;
      this.safeZoneReady = true;
      this.safeZoneProgress = 0;

      if (
        typeof showSafeZoneMessage !== "undefined" &&
        typeof safeZoneMessageUntil !== "undefined"
      ) {
        showSafeZoneMessage = true;
        safeZoneMessageUntil = millis() + 3000;
      }

      return;
    }

    const elapsed = now - this.safeZoneTimer;
    this.safeZoneProgress = constrain(
      elapsed / level.safeZoneCfg.chargeTimeMs,
      0,
      1,
    );

    if (this.safeZoneReady && elapsed >= level.safeZoneCfg.chargeTimeMs) {
      this.energy = this.energyMax;
      this.safeZoneReady = false;
      this.safeZoneProgress = 1;
    }
  }

  checkDoor(level) {
    if (level.doorOpen) this.levelComplete = true;
  }

  static overlap(a, b) {
    return !(
      a.x + a.w < b.x ||
      a.x > b.x + b.w ||
      a.y + a.h < b.y ||
      a.y > b.y + b.h
    );
  }

  static clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  resolveCollisions(level) {
    if (!level.maze || level.maze.length === 0) return;

    const ts = level.tileSize;
    const minCx = Math.floor((this.x - this.r) / ts) - 1;
    const maxCx = Math.floor((this.x + this.r) / ts) + 1;
    const minCy = Math.floor((this.y - this.r) / ts) - 1;
    const maxCy = Math.floor((this.y + this.r) / ts) + 1;

    for (let iter = 0; iter < 2; iter++) {
      for (let cy = minCy; cy <= maxCy; cy++) {
        for (let cx = minCx; cx <= maxCx; cx++) {
          if (!level.isWallCell(cx, cy)) continue;

          const rectWorld = {
            x: cx * ts,
            y: cy * ts,
            w: ts,
            h: ts,
          };

          const res = BlobPlayer.resolveCircleRect(
            this.x,
            this.y,
            this.r,
            rectWorld,
          );
          if (res.overlap) {
            this.x += res.px;
            this.y += res.py;
          }
        }
      }
    }
  }

  static resolveCircleRect(cx, cy, r, rect) {
    const closestX = BlobPlayer.clamp(cx, rect.x, rect.x + rect.w);
    const closestY = BlobPlayer.clamp(cy, rect.y, rect.y + rect.h);

    let dx = cx - closestX;
    let dy = cy - closestY;
    let distSq = dx * dx + dy * dy;

    const inside =
      cx > rect.x &&
      cx < rect.x + rect.w &&
      cy > rect.y &&
      cy < rect.y + rect.h;

    if (inside) {
      const left = cx - rect.x;
      const right = rect.x + rect.w - cx;
      const top = cy - rect.y;
      const bottom = rect.y + rect.h - cy;

      const minAxis = Math.min(left, right, top, bottom);
      let px = 0;
      let py = 0;
      if (minAxis === left) px = this.r - left;
      else if (minAxis === right) px = -(this.r - right);
      else if (minAxis === top) py = this.r - top;
      else py = -(this.r - bottom);
      return { overlap: true, px, py };
    }

    if (distSq > r * r) return { overlap: false, px: 0, py: 0 };

    const dist = Math.max(1e-6, Math.sqrt(distSq));
    const pen = r - dist;
    const nx = dx / dist;
    const ny = dy / dist;
    return { overlap: true, px: nx * pen, py: ny * pen };
  }

  draw() {
    this.isMoving = abs(this.vx) > 0.2 || abs(this.vy) > 0.2;

    if (this.isMoving !== this.wasMoving) {
      this.animCol = 0;
      this.animTimer = 0;
      this.wasMoving = this.isMoving;
    }

    const frames = this.isMoving ? this.walkCols : this.idleCols;
    const row = this.isMoving ? this.walkRow : this.idleRow;

    this.animTimer++;
    if (this.animTimer >= this.animSpeed) {
      this.animTimer = 0;
      this.animCol = (this.animCol + 1) % frames.length;
    }

    const col = frames[this.animCol];
    const sx = col * this.frameW;
    const sy = row * this.frameH;

    push();
    imageMode(CENTER);

    let size = this.r * 4;
    let facingRight = this.vx >= 0;

    translate(this.x, this.y);
    if (!facingRight) scale(-1, 1);

    image(playerImg, 0, 0, size, size, sx, sy, this.frameW, this.frameH);
    pop();
  }
}
