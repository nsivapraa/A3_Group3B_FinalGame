class MazeGenerator {
  // Generates a maze grid using iterative DFS (no stack overflow risk)
  // cols/rows must be odd for clean room/wall structure
  static generate(cols, rows) {
    if (cols % 2 === 0) cols++;
    if (rows % 2 === 0) rows++;

    const maze = Array.from({ length: rows }, () => new Array(cols).fill(1));
    const visited = Array.from({ length: rows }, () => new Array(cols).fill(false));

    const stack = [[1, 1]];
    maze[1][1] = 0;
    visited[1][1] = true;

    while (stack.length > 0) {
      const [x, y] = stack[stack.length - 1];
      const neighbors = [];

      for (const [dx, dy] of [[0, -2], [0, 2], [-2, 0], [2, 0]]) {
        const nx = x + dx, ny = y + dy;
        if (nx > 0 && nx < cols - 1 && ny > 0 && ny < rows - 1 && !visited[ny][nx]) {
          neighbors.push([nx, ny, x + dx / 2, y + dy / 2]);
        }
      }

      if (neighbors.length > 0) {
        const [nx, ny, wx, wy] = neighbors[Math.floor(Math.random() * neighbors.length)];
        maze[wy][wx] = 0;
        maze[ny][nx] = 0;
        visited[ny][nx] = true;
        stack.push([nx, ny]);
      } else {
        stack.pop();
      }
    }

    // Start top-left, door bottom-right
    maze[1][1] = 2;
    maze[rows - 2][cols - 2] = 3;

    return maze;
  }

  // Pick random open cells (value 0) away from start and door, excluding taken spots
  static randomPositions(maze, count, exclude = []) {
    const rows = maze.length, cols = maze[0].length;
    const taken = new Set(exclude.map(p => `${p.x},${p.y}`));
    const open = [];
    for (let r = 1; r < rows - 1; r++) {
      for (let c = 1; c < cols - 1; c++) {
        if (maze[r][c] !== 0) continue;
        if (taken.has(`${c},${r}`)) continue;
        const dStart = Math.abs(c - 1) + Math.abs(r - 1);
        const dDoor  = Math.abs(c - (cols - 2)) + Math.abs(r - (rows - 2));
        if (dStart > 6 && dDoor > 6) open.push({ x: c, y: r });
      }
    }
    // Shuffle
    for (let i = open.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [open[i], open[j]] = [open[j], open[i]];
    }
    return open.slice(0, count);
  }

  // Build a full level-data object compatible with LevelLoader
  static buildLevel(cols, rows, tileSize) {
    const maze = MazeGenerator.generate(cols, rows);
    const keys   = MazeGenerator.randomPositions(maze, 3);
    const hearts = MazeGenerator.randomPositions(maze, 7, keys);

    return {
      levels: [{
        tileSize,
        maze,
        camera: { lerp: 0.14 },
        energy: {
          max: 100, lowThreshold: 35,
          dipMin: 10, dipMax: 18,
          dipEveryMinMs: 2000, dipEveryMaxMs: 4000,
          heartGain: 26, slowMultiplier: 0.3
        },
        heartsCfg: { respawnMs: 10000, graceMs: 200 },
        keys,
        hearts
      }]
    };
  }
}
