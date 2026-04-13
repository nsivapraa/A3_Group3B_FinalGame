class WorldLevel {
  constructor(levelJson) {
    this.tileSize = levelJson.tileSize ?? 64;
    this.maze = levelJson.maze ?? [];

    const rows = this.maze.length;
    const cols = rows > 0 ? this.maze[0].length : 0;
    this.w = cols * this.tileSize;
    this.h = rows * this.tileSize;

    this.theme = Object.assign(
      { bg: "#F0F0F0", blob: "#1478FF" },
      levelJson.theme ?? {},
    );
    this.camLerp = levelJson.camera?.lerp ?? 0.12;

    const startCell = this.findFirstCellWithValue(2);
    this.start = startCell
      ? {
          x: startCell.x * this.tileSize + this.tileSize / 2,
          y: startCell.y * this.tileSize + this.tileSize / 2,
          r: levelJson.start?.r ?? 26,
        }
      : Object.assign({ x: 120, y: 120, r: 26 }, levelJson.start ?? {});

    const doorCell = this.findFirstCellWithValue(3);
    if (doorCell) {
      this.door = {
        x: doorCell.x * this.tileSize - this.tileSize * 1.0,
        y: doorCell.y * this.tileSize - this.tileSize * 1.0,
        w: this.tileSize * 2,
        h: this.tileSize * 2,
      };
    } else {
      const d = levelJson.door ?? {
        x: this.w - 120,
        y: this.h - 180,
        w: 48,
        h: 90,
      };
      this.door = { x: d.x, y: d.y, w: d.w ?? 48, h: d.h ?? 90 };
    }

    this.keysNeeded = levelJson.keysNeeded ?? (levelJson.keys ?? []).length;

    this.keys = (levelJson.keys ?? []).map((k) => ({
      x:
        Number.isInteger(k.x) && Number.isInteger(k.y)
          ? k.x * this.tileSize + this.tileSize / 2
          : k.x,
      y:
        Number.isInteger(k.x) && Number.isInteger(k.y)
          ? k.y * this.tileSize + this.tileSize / 2
          : k.y,
      r: k.r ?? 12,
      collected: false,
    }));

    this.heartsCfg = {
      respawnMs: levelJson.heartsCfg?.respawnMs ?? 6000,
      graceMs: levelJson.heartsCfg?.graceMs ?? 200,
    };

    this.hearts = (levelJson.hearts ?? []).map((h) => {
      return {
        x:
          Number.isInteger(h.x) && Number.isInteger(h.y)
            ? h.x * this.tileSize + this.tileSize / 2
            : h.x,
        y:
          Number.isInteger(h.x) && Number.isInteger(h.y)
            ? h.y * this.tileSize + this.tileSize / 2
            : h.y,
        r: h.r ?? 12,
        collected: false,
        respawnAt: 0,
        recentlyAvailableUntil: 0,
      };
    });

    this.safeZoneCfg = {
      chargeTimeMs: levelJson.safeZoneCfg?.chargeTimeMs ?? 10000,
      energyGain: levelJson.safeZoneCfg?.energyGain ?? 35,
    };

    this.safeZones = (levelJson.safeZones ?? []).map((z) => ({
      x:
        Number.isInteger(z.x) && Number.isInteger(z.y)
          ? z.x * this.tileSize + this.tileSize / 2
          : z.x,
      y:
        Number.isInteger(z.x) && Number.isInteger(z.y)
          ? z.y * this.tileSize + this.tileSize / 2
          : z.y,
      r: z.r ?? 40,
    }));

    this.achieveHearts = (levelJson.achieveHearts ?? []).map((h) => ({
      x: Number.isInteger(h.x) && Number.isInteger(h.y)
        ? h.x * this.tileSize + this.tileSize / 2
        : h.x,
      y: Number.isInteger(h.x) && Number.isInteger(h.y)
        ? h.y * this.tileSize + this.tileSize / 2
        : h.y,
      r: h.r ?? 12,
      collected: false,
    }));

    this.doorAnimFrame = 0;
    this.doorAnimTimer = 0;
    this.doorAnimSpeed = 10;
    this.doorAnimating = false;
    this.doorOpen = false;

    this.energyCfg = Object.assign(
      {
        max: 100,
        lowThreshold: 35,
        dipMin: 12,
        dipMax: 26,
        dipEveryMinMs: 2200,
        dipEveryMaxMs: 5200,
        heartGain: 18,
        slowMultiplier: 0.55,
      },
      levelJson.energy ?? {},
    );
  }

  updateTimers() {
    const now = millis();
    for (const h of this.hearts) {
      if (h.collected && h.respawnAt > 0 && now >= h.respawnAt) {
        h.collected = false;
        h.respawnAt = 0;
        h.recentlyAvailableUntil = now + this.heartsCfg.graceMs;
      }
    }
  }

  findFirstCellWithValue(val) {
    for (let y = 0; y < this.maze.length; y++) {
      for (let x = 0; x < this.maze[0].length; x++) {
        if (this.maze[y][x] === val) return { x, y };
      }
    }
    return null;
  }

  isWallCell(cx, cy) {
    if (cy < 0 || cy >= this.maze.length) return true;
    if (cx < 0 || cx >= this.maze[0].length) return true;
    return this.maze[cy][cx] === 1;
  }

  drawWorld() {
    this.drawBackground();
    this.drawMaze();
    this.drawSafeZones();
    this.drawKeys();
    this.drawHearts();
    this.drawAchieveHearts();
    this.drawEdgeVignette();
  }

  drawEdgeVignette() {
    const fade = this.tileSize * 3;

    const edges = [
      { x1: 0, y1: 0, x2: fade, y2: 0, w: fade, h: this.h, dir: "x" },
      {
        x1: this.w,
        y1: 0,
        x2: this.w - fade,
        y2: 0,
        w: fade,
        h: this.h,
        dir: "x",
        fromRight: true,
      },
      { x1: 0, y1: 0, x2: 0, y2: fade, w: this.w, h: fade, dir: "y" },
      {
        x1: 0,
        y1: this.h,
        x2: 0,
        y2: this.h - fade,
        w: this.w,
        h: fade,
        dir: "y",
        fromBottom: true,
      },
    ];

    drawingContext.save();
    for (const e of edges) {
      let g;
      if (e.dir === "x") {
        g = drawingContext.createLinearGradient(e.x1, 0, e.x2, 0);
      } else {
        g = drawingContext.createLinearGradient(0, e.y1, 0, e.y2);
      }
      g.addColorStop(0, "rgba(0,0,0,0.7)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      drawingContext.fillStyle = g;
      if (e.fromRight) {
        drawingContext.fillRect(this.w - e.w, 0, e.w, e.h);
      } else if (e.fromBottom) {
        drawingContext.fillRect(0, this.h - e.h, e.w, e.h);
      } else {
        drawingContext.fillRect(e.x1, e.y1, e.w, e.h);
      }
    }
    drawingContext.restore();
  }

  drawBackground() {
    noStroke();
    fill(this.theme.bg);
    rect(0, 0, this.w, this.h);
  }

  drawMaze() {
    const ts = this.tileSize;
    imageMode(CORNER);
    for (let r = 0; r < this.maze.length; r++) {
      for (let c = 0; c < this.maze[0].length; c++) {
        const v = this.maze[r][c];
        if (v === 1) {
          image(wallTile, c * ts, r * ts, ts, ts);
        } else if (v === 4) {
          image(pathTile, c * ts, r * ts, ts, ts);
          noStroke();
          fill(80, 0, 0, 150);
          rect(c * ts, r * ts, ts, ts);
        } else {
          image(pathTile, c * ts, r * ts, ts, ts);
        }
      }
    }
  }

  drawTrees() {
    this.drawTreeRow(0, this.maze.length);
  }

  drawTreeRow(r) {
    const ts = this.tileSize;
    const tw = ts;
    const th = ts * 1.5;
    imageMode(CORNER);
    for (let c = 0; c < this.maze[0].length; c++) {
      if (this.maze[r][c] === 1) {
        image(treeTile, c * ts + (ts - tw) / 2, r * ts + (ts - th), tw, th);
      }
    }
  }

  drawKeys() {
    push();
    imageMode(CENTER);
    const scale = 3;
    const frame = floor(frameCount / 8) % keyFrames.length;
    tint(255, 220, 0);
    for (const k of this.keys) {
      if (k.collected) continue;
      const floatOffset = sin(frameCount * 0.04 + k.x) * 2;
      push();
      drawingContext.shadowBlur = 25;
      drawingContext.shadowColor = "rgba(255, 215, 0, 0.8)";
      image(keyFrames[frame], k.x, k.y + floatOffset, k.r * scale, k.r * scale);
      pop();
    }
    noTint();
    pop();
  }

  drawHearts() {
    push();
    imageMode(CENTER);
    const frame = floor(frameCount / 8) % heartFrames.length;
    tint(0, 120, 40);
    for (const h of this.hearts) {
      if (h.collected) continue;
      const floatOffset = sin(frameCount * 0.05 + h.x) * 4;
      image(heartFrames[frame], h.x, h.y + floatOffset, h.r * 2.5, h.r * 2.5);
    }
    noTint();
    pop();
  }

  drawAchieveHearts() {
    push();
    imageMode(CENTER);
    const frame = floor(frameCount / 8) % achieveHeartFrames.length;
    for (const h of this.achieveHearts) {
      if (h.collected) continue;
      const floatOffset = sin(frameCount * 0.06 + h.x) * 5;
      tint(255, 60, 80);
      drawingContext.save();
      drawingContext.shadowBlur = 20;
      drawingContext.shadowColor = "rgba(255, 80, 80, 0.9)";
      image(achieveHeartFrames[frame], h.x, h.y + floatOffset, h.r * 3.5, h.r * 3.5);
      drawingContext.restore();
    }
    noTint();
    pop();
  }

  drawSafeZones() {
    push();
    noStroke();

    for (const z of this.safeZones) {
      const pulse = sin(frameCount * 0.05 + z.x * 0.01) * 8;

      fill(80, 160, 255, 70);
      ellipse(z.x, z.y, (z.r + pulse) * 2);

      fill(80, 160, 255, 120);
      ellipse(z.x, z.y, z.r * 1.4);

      fill(180, 220, 255, 160);
      ellipse(z.x, z.y, z.r * 0.7);
    }

    pop();
  }

  updateDoor(player) {
    if (this.doorOpen) return;

    const nearDoor = BlobPlayer.overlap(
      {
        x: player.x - player.r,
        y: player.y - player.r,
        w: player.r * 2,
        h: player.r * 2,
      },
      this.door,
    );

    if (
      !this.doorAnimating &&
      nearDoor &&
      player.keysCollected >= player.keysNeeded
    ) {
      this.doorAnimating = true;
      if (typeof levelUpAudio !== "undefined") {
        levelUpAudio.currentTime = 0;
        levelUpAudio.play();
      }
    }

    if (this.doorAnimating) {
      this.doorAnimTimer++;
      if (this.doorAnimTimer >= this.doorAnimSpeed) {
        this.doorAnimTimer = 0;
        if (this.doorAnimFrame < 3) {
          this.doorAnimFrame++;
        } else {
          this.doorOpen = true;
        }
      }
    }
  }

  drawDoor() {
    push();
    imageMode(CORNER);
    const frameSize = 48;
    const sx = this.doorAnimFrame * frameSize;
    image(
      doorImg,
      this.door.x,
      this.door.y,
      this.door.w,
      this.door.h,
      sx,
      0,
      frameSize,
      frameSize,
    );
    pop();
  }
}
