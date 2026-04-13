let grassImg,
  stoneImg,
  keyImg,
  heartImg,
  playerImg,
  tilesetImg,
  pathTile,
  wallTile,
  treeTile,
  doorImg,
  itemsImg,
  titleImg,
  riskySignImg;
let coinSound;
let coinAudio;
let heartAudio;
let bgMusic;
let levelUpAudio;
let rechargeAudio;
let wasChargingInSafeZone = false;
let keyFrames = [];
let heartFrames = [];
let achieveHeartFrames = [];
let pixelFont;

let achieveHeartsCollected = 0;
let achieveHeartsTotal = 0;
let heartPopupAlpha = 0;

const VIEW_W = 800;
const VIEW_H = 480;

let currentScreen = "start";
let allLevelsData;
let levelIndex = 0;
let level;
let player;
let cam;

let showSafeZoneMessage = false;
let safeZoneMessageUntil = 0;

let levelStartTime = 0;
let levelTimeLimitMs = 60000;
let levelFailed = false;
let lowTimeWarningStartMs = 0;

let showControls = false;

let introAlpha = 0;
let introFadeDone = false;
let introTextAlpha = 0;

let day1Alpha = 0;
let day1Phase = "in"; // "in" | "hold" | "out"

let day2Alpha = 0;
let day2Phase = "in";

let day3Alpha = 0;
let day3Phase = "in";

let loveParticles = [];
let timerPopups = [];
let prevKeysCollected = 0;

let tutorialStep = null;
let tutorialSeen = new Set();
let tutorialStartMs = 0;

let helpBtn = { x: 0, y: 0, w: 36, h: 36 };
let closeBtn = { x: 0, y: 0, w: 120, h: 36 };

function preload() {
  grassImg = loadImage("assets/tiles/grass.png");
  stoneImg = loadImage("assets/tiles/stone.png");
  tilesetImg = loadImage("assets/basic_necessities_tileset.png");
  doorImg = loadImage("assets/Door.png");
  itemsImg = loadImage("assets/Items.png");
  keyImg = loadImage("assets/key.png");
  heartImg = loadImage("assets/heart.png");
  playerImg = loadImage("assets/Char_Girl.png");
  titleImg = loadImage("assets/keep moving forward.png");
  riskySignImg = loadImage("assets/sign 3 - Edited.png");
  coinAudio = new Audio(
    "assets/Coin Collect SFX ROYALTY FREE SOUND EFFECTS - Sound SFX Centre (128k).mp3",
  );
  heartAudio = new Audio(
    "assets/8-Bit Powerup Sound Effects (Copyright Free) - Creator Assets (128k).mp3",
  );
  heartAudio.preload = "auto";
  heartAudio.currentTime = 7.5;
  bgMusic = new Audio(
    "assets/Monplaisir - Soundtrack ♫ NO COPYRIGHT 8-bit Music - Free Music (128k).mp3",
  );
  levelUpAudio = new Audio(
    "assets/Level Up Sound Effect - CPhT Fluke (128k).mp3",
  );
  levelUpAudio.preload = "auto";
  bgMusic.loop = true;
  bgMusic.volume = 0.5;

  coinAudio.volume = 0.4;
  heartAudio.volume = 0.05;
  levelUpAudio.volume = 0.1;

  rechargeAudio = new Audio("assets/RetroArcade8Bit.mp3");
  rechargeAudio.preload = "auto";
  rechargeAudio.volume = 0.12;
  rechargeAudio.addEventListener("timeupdate", () => {
    if (rechargeAudio.currentTime >= 58) {
      rechargeAudio.currentTime = 54;
    }
  });

  pixelFont = loadFont("assets/fonts/PressStart2P-Regular.ttf");
}

function setup() {
  createCanvas(
    document.documentElement.clientWidth,
    document.documentElement.clientHeight,
  );
  textFont(pixelFont);
  textSize(15);
  noSmooth();

  pathTile = tilesetImg.get(52, 112, 16, 16);

  for (let i = 0; i < 6; i++) {
    keyFrames.push(itemsImg.get(112, i * 16, 16, 16));
  }

  for (let i = 0; i < 6; i++) {
    heartFrames.push(itemsImg.get(32, i * 16, 16, 16));
  }

  for (let i = 0; i < 6; i++) {
    achieveHeartFrames.push(itemsImg.get(64, i * 16, 16, 16));
  }

  wallTile = tilesetImg.get(24, 112, 16, 16);
  treeTile = tilesetImg.get(144, 144, 32, 48);

  cam = new Camera2D(width, height);
  cam.zoom = 1.5;
  generateAndLoad();
}

function generateAndLoad() {
  allLevelsData = {
    schemaVersion: 1,
    levels: [
      // ── LEVEL 1 ──────────────────────────────────────────────────
      {
        tileSize: 64,
        maze: [
          [
            1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
            1, 1, 1, 1, 1, 1, 1,
          ],
          [
            1, 2, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0,
            0, 0, 0, 0, 0, 0, 1,
          ],
          [
            1, 0, 1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 0, 1, 1, 0,
            1, 1, 1, 1, 1, 0, 1,
          ],
          [
            1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0,
            1, 0, 0, 0, 0, 0, 1,
          ],
          [
            1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0,
            1, 0, 1, 1, 1, 0, 1,
          ],
          [
            1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0,
            0, 0, 1, 0, 0, 0, 1,
          ],
          [
            1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1,
            1, 0, 1, 0, 1, 1, 1,
          ],
          [
            1, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0,
            1, 0, 0, 0, 1, 0, 1,
          ],
          [
            1, 0, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0,
            1, 1, 1, 0, 1, 0, 1,
          ],
          [
            1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0,
            0, 0, 0, 0, 1, 0, 1,
          ],
          [
            1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1,
            1, 1, 1, 0, 1, 0, 1,
          ],
          [
            1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0,
            0, 0, 1, 0, 0, 0, 1,
          ],
          [
            1, 0, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0,
            1, 0, 1, 1, 1, 0, 1,
          ],
          [
            1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0,
            0, 0, 0, 0, 1, 0, 1,
          ],
          [
            1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1,
            1, 1, 1, 0, 0, 0, 1,
          ],
          [
            1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
            0, 0, 0, 0, 0, 3, 1,
          ],
          [
            1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
            1, 1, 1, 1, 1, 1, 1,
          ],
        ],
        camera: { lerp: 0.14 },
        energy: {
          max: 100,
          lowThreshold: 35,
          dipMin: 10,
          dipMax: 18,
          dipEveryMinMs: 4000,
          dipEveryMaxMs: 5000,
          heartGain: 26,
          slowMultiplier: 0.3,
        },
        heartsCfg: { respawnMs: 10000, graceMs: 200 },
        keys: [
          { x: 6, y: 3 },
          { x: 18, y: 7 },
          { x: 22, y: 11 },
        ],
        hearts: [
          { x: 10, y: 5 },
          { x: 14, y: 9 },
          { x: 26, y: 13 },
        ],
        safeZones: [
          { x: 4, y: 5, r: 40 },
          { x: 16, y: 11, r: 40 },
          { x: 24, y: 3, r: 40 },
        ],
        safeZoneCfg: { chargeTimeMs: 5000, energyGain: 50 },
        timeLimitMs: 60000,
        achieveHearts: [
          { x: 24, y: 3 },
          { x: 28, y: 7 },
          { x: 8, y: 11 },
        ],
      },

      // ── LEVEL 2 ──────────────────────────────────────────────────
      {
        tileSize: 64,
        maze: [
          [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], // row 0
          [1, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1], // row 1
          [1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1], // row 2
          [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 1], // row 3
          [1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 0, 1, 1], // row 4
          [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1], // row 5
          [1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1], // row 6
          [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 1], // row 7
          [1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1], // row 8
          [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 1, 1], // row 9
          [1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 0, 1, 1], // row 10
          [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 1], // row 11
          [1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1], // row 12
          [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1], // row 13
          [1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1], // row 14
          [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 1], // row 15
          [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], // row 16
        ],
        camera: { lerp: 0.1 },
        energy: {
          max: 100,
          lowThreshold: 35,
          dipMin: 12,
          dipMax: 24,
          dipEveryMinMs: 3000,
          dipEveryMaxMs: 4500,
          heartGain: 26,
          slowMultiplier: 0.3,
        },
        heartsCfg: { respawnMs: 10000, graceMs: 200 },
        keys: [
          { x: 5, y: 1 },
          { x: 7, y: 5 },
          { x: 15, y: 9 },
        ],
        hearts: [
          { x: 9, y: 1 },
          { x: 4, y: 3 },
          { x: 8, y: 3 },
          { x: 13, y: 3 },
          { x: 5, y: 7 },
          { x: 11, y: 7 },
        ],
        safeZones: [
          { x: 3, y: 5, r: 40 },
          { x: 13, y: 7, r: 40 },
          { x: 4, y: 9, r: 40 },
        ],
        safeZoneCfg: { chargeTimeMs: 5000, energyGain: 50 },
        timeLimitMs: 90000,
        achieveHearts: [
          { x: 19, y: 5 },
          { x: 4, y: 9 },
          { x: 7, y: 13 },
        ],
      },

      // ── LEVEL 3 ──────────────────────────────────────────────────
      // Two paths from start (col 1, row 1):
      //   RISKY (tile 4): go RIGHT along the top — shorter, dark, drains energy fast, no recovery
      //   SAFE  (tile 0): go DOWN col 1 into the bottom half — longer, winding, has hearts + safe zones
      {
        tileSize: 64,
        maze: [
          [
            1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
            1, 1, 1, 1,
          ], // row 0
          [
            1, 2, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4,
            4, 1, 1, 1,
          ], // row 1  – risky top corridor
          [
            1, 0, 1, 4, 1, 1, 4, 1, 1, 4, 1, 1, 4, 1, 1, 4, 1, 1, 4, 1, 1, 4, 1,
            4, 1, 1, 1,
          ], // row 2  – safe col 1; risky branches
          [
            1, 0, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4,
            4, 4, 1, 1,
          ], // row 3  – risky corridor
          [
            1, 0, 1, 1, 1, 4, 1, 1, 1, 4, 1, 1, 1, 4, 1, 1, 1, 4, 1, 1, 1, 4, 1,
            1, 4, 1, 1,
          ], // row 4  – risky branches
          [
            1, 0, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4,
            4, 4, 1, 1,
          ], // row 5  – risky corridor
          [
            1, 0, 4, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
            1, 4, 1, 1,
          ], // row 6  – barrier
          [
            1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
            1, 4, 1, 1,
          ], // row 7  – full barrier; risky col 24
          [
            1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
            0, 4, 1, 1,
          ], // row 8  – safe entry horizontal
          [
            1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0,
            1, 4, 1, 1,
          ], // row 9  – safe verticals
          [
            1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0,
            1, 4, 1, 1,
          ], // row 10
          [
            1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
            1, 4, 1, 1,
          ], // row 11 – horizontal
          [
            1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0,
            1, 4, 1, 1,
          ], // row 12
          [
            1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0,
            1, 4, 1, 1,
          ], // row 13
          [
            1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
            1, 4, 1, 1,
          ], // row 14 – horizontal
          [
            1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0,
            1, 4, 1, 1,
          ], // row 15
          [
            1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0,
            1, 4, 1, 1,
          ], // row 16
          [
            1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
            1, 4, 1, 1,
          ], // row 17 – horizontal
          [
            1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0,
            1, 4, 1, 1,
          ], // row 18
          [
            1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0,
            1, 4, 1, 1,
          ], // row 19
          [
            1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
            1, 4, 1, 1,
          ], // row 20 – horizontal
          [
            1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0,
            0, 0, 3, 1,
          ], // row 21 – exit; door at col 25
          [
            1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
            1, 1, 1, 1,
          ], // row 22
        ],
        camera: { lerp: 0.09 },
        energy: {
          max: 100,
          lowThreshold: 35,
          dipMin: 8,
          dipMax: 18,
          dipEveryMinMs: 3000,
          dipEveryMaxMs: 4500,
          heartGain: 20,
          slowMultiplier: 0.3,
        },
        heartsCfg: { respawnMs: 10000, graceMs: 200 },
        keysNeeded: 3,
        keys: [
          { x: 6, y: 1 }, // risky – row 1 early
          { x: 14, y: 1 }, // risky – row 1 middle
          { x: 20, y: 3 }, // risky – row 3
          { x: 2, y: 9 }, // safe – near top
          { x: 10, y: 14 }, // safe – deep middle
          { x: 18, y: 19 }, // safe – near bottom
        ],
        hearts: [
          { x: 9, y: 5 }, // risky – row 5 detour
          { x: 4, y: 8 }, // safe – entry
          { x: 12, y: 11 }, // safe – first horizontal
          { x: 6, y: 15 }, // safe – mid vertical
          { x: 16, y: 17 }, // safe – lower horizontal
          { x: 8, y: 20 }, // safe – exit horizontal
        ],
        safeZones: [
          { x: 6, y: 9, r: 40 },
          { x: 14, y: 11, r: 40 },
          { x: 16, y: 18, r: 40 },
        ],
        safeZoneCfg: { chargeTimeMs: 5000, energyGain: 50 },
        timeLimitMs: 130000,
        achieveHearts: [
          { x: 4, y: 1 }, // risky – row 1
          { x: 10, y: 1 }, // risky – row 1
          { x: 16, y: 1 }, // risky – row 1
          { x: 22, y: 1 }, // risky – row 1
          { x: 6, y: 3 }, // risky – row 3
          { x: 14, y: 3 }, // risky – row 3
          { x: 20, y: 5 }, // risky – row 5
          { x: 8, y: 5 }, // risky – row 5
          { x: 4, y: 14 }, // safe path mid
          { x: 14, y: 19 }, // safe path deep
        ],
      },
    ],
  };

  achieveHeartsTotal = allLevelsData.levels.reduce(
    (sum, l) => sum + (l.achieveHearts ?? []).length,
    0,
  );

  loadLevel(0);
}

loadLevel(0);

function windowResized() {
  resizeCanvas(
    document.documentElement.clientWidth,
    document.documentElement.clientHeight,
  );
  cam.viewW = width;
  cam.viewH = height;
}

function drawStart() {
  background("#78a46a");
  textAlign(CENTER, BASELINE);

  const titleFloat = floor(sin(frameCount * 0.07) * 5);

  const imgW = 850;
  const imgH = titleImg ? imgW * (titleImg.height / titleImg.width) : 200;
  imageMode(CENTER);
  image(titleImg, width / 2, 300 + titleFloat, imgW, imgH);
  imageMode(CORNER);

  const stars = [
    { ox: -370, oy: -80, phase: 0, sz: 10 },
    { ox: 360, oy: -60, phase: 10, sz: 8 },
    { ox: -300, oy: 90, phase: 5, sz: 9 },
    { ox: 310, oy: 80, phase: 15, sz: 12 },
    { ox: -430, oy: 20, phase: 3, sz: 8 },
    { ox: 420, oy: 30, phase: 8, sz: 9 },
    { ox: -200, oy: -110, phase: 12, sz: 7 },
    { ox: 220, oy: -100, phase: 2, sz: 8 },
    { ox: -80, oy: 120, phase: 7, sz: 7 },
    { ox: 90, oy: 115, phase: 18, sz: 9 },
    { ox: -460, oy: -50, phase: 6, sz: 8 },
    { ox: 450, oy: -40, phase: 14, sz: 10 },
    { ox: -150, oy: 130, phase: 9, sz: 7 },
    { ox: 170, oy: 125, phase: 4, sz: 9 },
    { ox: 0, oy: -120, phase: 11, sz: 8 },
    { ox: -350, oy: -120, phase: 16, sz: 7 },
    { ox: 340, oy: -110, phase: 1, sz: 8 },
  ];

  noStroke();
  for (const s of stars) {
    const pulse = (sin(frameCount * 0.12 + s.phase) + 1) / 2;
    const sz = floor(s.sz * pulse) + 1;
    const alpha = 180 + pulse * 75;
    fill(255, 255, 255, alpha);
    const sx = width / 2 + s.ox;
    const sy = 220 + titleFloat + s.oy;
    rect(sx - sz, sy - 1, sz * 2 + 1, 3);
    rect(sx - 1, sy - sz, 3, sz * 2 + 1);
    rect(sx - 1, sy - 1, 3, 3);
  }

  const startW = 280;
  const startH = 65;
  const instrW = 200;
  const instrH = 45;
  const gap = 16;

  const startBtnX = width / 2 - startW / 2;
  const startBtnY = height - 180;
  const instrBtnX = width / 2 - instrW / 2;
  const instrBtnY = startBtnY + startH + gap;

  fill("#e0f8cf");
  noStroke();
  rect(startBtnX, startBtnY, startW, startH, 10);
  fill("#584422");
  textSize(22);
  textAlign(CENTER, CENTER);
  text("START GAME", startBtnX + startW / 2, startBtnY + startH / 2);

  fill("#e0f8cf");
  noStroke();
  rect(instrBtnX, instrBtnY, instrW, instrH, 8);
  fill("#584422");
  textSize(13);
  text("INSTRUCTIONS", instrBtnX + instrW / 2, instrBtnY + instrH / 2);
}

function drawDay1() {
  background(0);

  if (day1Phase === "in") {
    day1Alpha = min(day1Alpha + 3, 255);
    if (day1Alpha >= 255) day1Phase = "hold";
  } else if (day1Phase === "hold") {
    day1Alpha = 255;
    if (frameCount % 1 === 0) {
      if (!drawDay1.holdFrames) drawDay1.holdFrames = 0;
      drawDay1.holdFrames++;
      if (drawDay1.holdFrames > 40) {
        day1Phase = "out";
        drawDay1.holdFrames = 0;
      }
    }
  } else if (day1Phase === "out") {
    day1Alpha = max(day1Alpha - 3, 0);
    if (day1Alpha <= 0) {
      currentScreen = "intro";
      introAlpha = 255;
      introFadeDone = true;
      introTextAlpha = 0;
    }
  }

  fill(255, day1Alpha);
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(80);
  text("DAY 1", width / 2, height / 2);
  textStyle(NORMAL);
}

function drawDay2() {
  background(0);

  if (day2Phase === "in") {
    day2Alpha = min(day2Alpha + 3, 255);
    if (day2Alpha >= 255) day2Phase = "hold";
  } else if (day2Phase === "hold") {
    if (!drawDay2.holdFrames) drawDay2.holdFrames = 0;
    drawDay2.holdFrames++;
    if (drawDay2.holdFrames > 40) {
      day2Phase = "out";
      drawDay2.holdFrames = 0;
    }
  } else if (day2Phase === "out") {
    day2Alpha = max(day2Alpha - 3, 0);
    if (day2Alpha <= 0) {
      currentScreen = "intro2";
      introAlpha = 255;
      introFadeDone = true;
      introTextAlpha = 0;
    }
  }

  fill(255, day2Alpha);
  noStroke();
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(80);
  text("DAY 2", width / 2, height / 2);
  textStyle(NORMAL);
}

function drawDay3() {
  background(0);

  if (day3Phase === "in") {
    day3Alpha = min(day3Alpha + 3, 255);
    if (day3Alpha >= 255) day3Phase = "hold";
  } else if (day3Phase === "hold") {
    if (!drawDay3.holdFrames) drawDay3.holdFrames = 0;
    drawDay3.holdFrames++;
    if (drawDay3.holdFrames > 40) {
      day3Phase = "out";
      drawDay3.holdFrames = 0;
    }
  } else if (day3Phase === "out") {
    day3Alpha = max(day3Alpha - 3, 0);
    if (day3Alpha <= 0) {
      currentScreen = "intro3";
      introAlpha = 255;
      introFadeDone = true;
      introTextAlpha = 0;
    }
  }

  fill(255, day3Alpha);
  noStroke();
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(80);
  text("DAY 3", width / 2, height / 2);
  textStyle(NORMAL);
}

function drawIntro() {
  // Fade the start screen to black
  if (!introFadeDone) {
    drawStart();
    introAlpha = min(introAlpha + 6, 255);
    if (introAlpha >= 255) introFadeDone = true;
  }

  fill(0, introAlpha);
  noStroke();
  rect(0, 0, width, height);

  if (introFadeDone) {
    introTextAlpha = min(introTextAlpha + 4, 255);

    fill(255, introTextAlpha);
    noStroke();
    textAlign(LEFT, CENTER);
    textStyle(NORMAL);
    textSize(20);
    const tx = 370;
    text("5% of the world struggles with depression...", tx, height / 2 - 140);
    text("including rachel.", tx, height / 2 - 105);
    textSize(13);
    text(
      "Rachel wakes up already exhausted. Even the smallest tasks,",
      tx,
      height / 2 - 40,
    );
    text(
      "getting out of bed, getting dressed, stepping outside,",
      tx,
      height / 2 - 12,
    );
    text(
      "feel heavier than they should. The world hasn't changed,",
      tx,
      height / 2 + 16,
    );
    text(
      "but everything takes more effort. She moves slowly,",
      tx,
      height / 2 + 44,
    );
    text(
      "reminding herself that even small steps forward still count.",
      tx,
      height / 2 + 72,
    );

    fill(160, introTextAlpha);
    textSize(14);
    textAlign(CENTER, CENTER);
    text("click anywhere to continue", width / 2, height - 60);
  }
}

function drawIntro2() {
  background(0);

  introAlpha = min(introAlpha + 6, 255);
  if (introAlpha >= 255) introFadeDone = true;

  fill(0, introAlpha);
  noStroke();
  rect(0, 0, width, height);

  if (introFadeDone) {
    introTextAlpha = min(introTextAlpha + 4, 255);

    fill(255, introTextAlpha);
    noStroke();
    textAlign(LEFT, CENTER);
    textStyle(NORMAL);
    const tx2 = 370;
    textSize(20);
    text("A new day begins, but time feels", tx2, height / 2 - 140);
    text("like it's slipping away.", tx2, height / 2 - 105);
    textSize(13);
    text(
      "Hours pass quickly, yet Rachel feels like she's barely moved",
      tx2,
      height / 2 - 40,
    );
    text(
      "at all. Simple tasks take so much energy that the day never",
      tx2,
      height / 2 - 12,
    );
    text(
      "feels long enough. She feels the pressure of time, trying to",
      tx2,
      height / 2 + 16,
    );
    text(
      "keep up while everything inside her moves more slowly.",
      tx2,
      height / 2 + 44,
    );

    fill(160, introTextAlpha);
    textSize(14);
    textAlign(CENTER, CENTER);
    text("click anywhere to continue", width / 2, height - 60);
  }
}

function drawIntro3() {
  background(0);

  introAlpha = min(introAlpha + 6, 255);
  if (introAlpha >= 255) introFadeDone = true;

  fill(0, introAlpha);
  noStroke();
  rect(0, 0, width, height);

  if (introFadeDone) {
    introTextAlpha = min(introTextAlpha + 4, 255);

    fill(255, introTextAlpha);
    noStroke();
    textAlign(LEFT, CENTER);
    textStyle(NORMAL);
    const tx3 = 370;
    textSize(20);
    text("Another day, another choice.", tx3, height / 2 - 140);
    textSize(13);
    text(
      "Rachel can push herself to move faster and risk losing all her",
      tx3,
      height / 2 - 40,
    );
    text(
      "energy, or take a slower, steadier path and worry about running",
      tx3,
      height / 2 - 12,
    );
    text(
      "out of time. Neither option feels right. Living with depression",
      tx3,
      height / 2 + 16,
    );
    text(
      "often means making these difficult choices—but no matter what,",
      tx3,
      height / 2 + 44,
    );
    text("Rachel keeps going, one step at a time.", tx3, height / 2 + 72);

    fill(160, introTextAlpha);
    textSize(14);
    textAlign(CENTER, CENTER);
    text("click anywhere to continue", width / 2, height - 60);
  }
}

function startMousePressed() {
  const startW = 280;
  const startH = 65;
  const instrW = 200;
  const instrH = 45;
  const gap = 16;
  const startBtnX = width / 2 - startW / 2;
  const startBtnY = height - 180;
  const instrBtnX = width / 2 - instrW / 2;
  const instrBtnY = startBtnY + startH + gap;

  if (
    mouseX >= startBtnX &&
    mouseX <= startBtnX + startW &&
    mouseY >= startBtnY &&
    mouseY <= startBtnY + startH
  ) {
    currentScreen = "day1";
    day1Alpha = 0;
    day1Phase = "in";
  }

  if (
    mouseX >= instrBtnX &&
    mouseX <= instrBtnX + instrW &&
    mouseY >= instrBtnY &&
    mouseY <= instrBtnY + instrH
  ) {
    showControls = true;
  }

  if (
    showControls &&
    mouseX > closeBtn.x &&
    mouseX < closeBtn.x + closeBtn.w &&
    mouseY > closeBtn.y &&
    mouseY < closeBtn.y + closeBtn.h
  ) {
    showControls = false;
  }
}

function loadLevel(i) {
  levelIndex = i;

  level = LevelLoader.fromLevelsJson(allLevelsData, i);
  level.heartImg = heartImg;
  level.keyImg = keyImg;

  player = new BlobPlayer();
  player.spawnFromLevel(level);

  cam.x = player.x;
  cam.y = player.y;
  cam.clampToWorld(level.w, level.h);

  showSafeZoneMessage = false;
  safeZoneMessageUntil = 0;
  loveParticles = [];
  timerPopups = [];
  prevKeysCollected = 0;
  wasChargingInSafeZone = false;
  rechargeAudio.pause();
  rechargeAudio.currentTime = 54;

  tutorialStep = null;
  tutorialStartMs = 0;

  levelStartTime = millis();
  levelTimeLimitMs = level.timeLimitMs ?? 60000;
  levelFailed = false;
  lowTimeWarningStartMs = 0;
}

function draw() {
  if (currentScreen === "start") {
    drawStart();
    if (showControls) drawControlsOverlay();
    return;
  }

  if (currentScreen === "day1") {
    drawDay1();
    return;
  }

  if (currentScreen === "intro") {
    drawIntro();
    return;
  }

  if (currentScreen === "day2") {
    drawDay2();
    return;
  }

  if (currentScreen === "intro2") {
    drawIntro2();
    return;
  }

  if (currentScreen === "day3") {
    drawDay3();
    return;
  }

  if (currentScreen === "intro3") {
    drawIntro3();
    return;
  }

  if (currentScreen === "end") {
    drawEnd();
    return;
  }

  if (currentScreen === "lose") {
    drawLose();
    return;
  }

  if (player.levelComplete) {
    levelIndex++;

    if (levelIndex === 1) {
      currentScreen = "day2";
      day2Alpha = 0;
      day2Phase = "in";
      return;
    } else if (levelIndex === 2) {
      currentScreen = "day3";
      day3Alpha = 0;
      day3Phase = "in";
      return;
    } else if (levelIndex < allLevelsData.levels.length) {
      loadLevel(levelIndex);
      return;
    } else {
      currentScreen = "end";
      return;
    }
  }

  const elapsed = millis() - levelStartTime;
  if (levelIndex !== 0 && elapsed >= levelTimeLimitMs) {
    levelFailed = true;
    currentScreen = "lose";
    return;
  }

  background(0);

  // Pause timer while tutorial is open
  if (tutorialStep) {
    levelStartTime += deltaTime;
  }

  // ── Tutorial triggers (level 2: timer warning)
  if (levelIndex === 1 && !tutorialStep) {
    if (!tutorialSeen.has("timer") && player.isMoving) {
      triggerTutorial("timer");
    }
  }

  // ── Tutorial triggers (level 3: two paths)
  if (levelIndex === 2 && !tutorialStep) {
    if (!tutorialSeen.has("paths") && player.isMoving) {
      triggerTutorial("paths");
    }
  }

  // ── Tutorial triggers (level 1 only)
  if (levelIndex === 0 && !tutorialStep) {
    const now = millis();
    if (!tutorialSeen.has("move") && now - levelStartTime > 1500) {
      triggerTutorial("move");
    } else if (
      !tutorialSeen.has("medicine") &&
      level.hearts.some((h) => h.collected)
    ) {
      triggerTutorial("medicine");
    } else if (!tutorialSeen.has("key") && player.keysCollected > 0) {
      triggerTutorial("key");
    } else if (
      !tutorialSeen.has("achHeart") &&
      level.achieveHearts.some((h) => h.collected)
    ) {
      triggerTutorial("achHeart");
    } else if (!tutorialSeen.has("safeZone") && player.isChargingInSafeZone) {
      triggerTutorial("safeZone");
    }
  }

  if (!tutorialStep) player.update(level);

  if (player.keysCollected > prevKeysCollected) {
    const pCol = Math.floor(player.x / level.tileSize);
    const pRow = Math.floor(player.y / level.tileSize);
    const onRiskyTile = levelIndex === 2 && level.maze[pRow]?.[pCol] === 4;

    if ((levelIndex === 1 || levelIndex === 2) && !onRiskyTile) {
      levelTimeLimitMs -= 5000;
      const sx = cam.zoom * (player.x - cam.x) + width / 2;
      const sy = cam.zoom * (player.y - cam.y) + height / 2;
      timerPopups.push({ x: sx, y: sy, vy: -1.5, alpha: 255 });
    }

    if (levelIndex === 1 && !tutorialSeen.has("keyTime")) {
      triggerTutorial("keyTime");
    }
  }
  prevKeysCollected = player.keysCollected;

  if (player.isChargingInSafeZone && !wasChargingInSafeZone) {
    rechargeAudio.currentTime = 54;
    rechargeAudio.play();
  } else if (!player.isChargingInSafeZone && wasChargingInSafeZone) {
    rechargeAudio.pause();
    rechargeAudio.currentTime = 54;
  }
  wasChargingInSafeZone = player.isChargingInSafeZone;

  level.updateTimers();
  level.updateDoor(player);

  cam.follow(player.x, player.y, level.camLerp);
  cam.clampToWorld(level.w, level.h);

  cam.begin();
  level.drawWorld();

  const ts = level.tileSize;
  const rows = level.maze.length;
  let doorDrawn = false;
  let playerDrawn = false;
  const doorBaseY = level.door.y + level.door.h * 0.5;
  const playerBaseY = player.y + player.r;

  for (let r = 0; r < rows; r++) {
    const rowBaseY = (r + 1) * ts;

    if (!doorDrawn && doorBaseY <= rowBaseY) {
      level.drawDoor();
      doorDrawn = true;
    }
    if (!playerDrawn && playerBaseY <= rowBaseY) {
      player.draw();
      playerDrawn = true;
    }

    level.drawTreeRow(r);
  }

  if (!doorDrawn) level.drawDoor();
  if (!playerDrawn) player.draw();

  if (levelIndex === 2) drawRiskySign();

  // Collect achievement hearts
  for (const h of level.achieveHearts) {
    if (h.collected) continue;
    if (dist(player.x, player.y, h.x, h.y) <= player.r + h.r) {
      h.collected = true;
      achieveHeartsCollected++;
      heartPopupAlpha = 255;
      const _hsnd = new Audio("assets/RetroArcade8Bit.mp3");
      _hsnd.volume = 0.4;
      _hsnd.currentTime = 3.7;
      const _hStop = () => {
        if (_hsnd.currentTime >= 5.3) {
          _hsnd.pause();
          _hsnd.removeEventListener("timeupdate", _hStop);
        }
      };
      _hsnd.addEventListener("timeupdate", _hStop);
      _hsnd.play();
    }
  }

  // Spawn love hearts when recharging in safe zone
  if (player.isChargingInSafeZone) {
    if (frameCount % 10 === 0) {
      loveParticles.push({
        x: player.x + random(-20, 20),
        y: player.y + player.r,
        vx: random(-0.6, 0.6),
        vy: random(-1.8, -1.0),
        alpha: 255,
        frame: floor(random(heartFrames.length)),
        sz: random(18, 30),
      });
    }
  }

  // Update and draw love heart particles
  for (let i = loveParticles.length - 1; i >= 0; i--) {
    const p = loveParticles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.alpha -= 4;
    if (p.alpha <= 0) {
      loveParticles.splice(i, 1);
      continue;
    }
    tint(60, 200, 80, p.alpha);
    imageMode(CENTER);
    image(heartFrames[p.frame], p.x, p.y, p.sz, p.sz);
    imageMode(CORNER);
    noTint();
  }

  cam.end();

  drawHUD();

  // Draw -5s timer popups
  for (let i = timerPopups.length - 1; i >= 0; i--) {
    const p = timerPopups[i];
    p.y += p.vy;
    p.alpha -= 3;
    if (p.alpha <= 0) {
      timerPopups.splice(i, 1);
      continue;
    }
    noStroke();
    fill(255, 60, 60, p.alpha);
    textAlign(CENTER, CENTER);
    textStyle(BOLD);
    textSize(28);
    text("-5s", p.x, p.y);
    textStyle(NORMAL);
  }

  drawHelpButton();
  drawSafeZoneMessage();

  // Low time warning — red flash + caution label (text fades after 3s)
  if (levelIndex !== 0) {
    const _timeLeft = (levelTimeLimitMs - (millis() - levelStartTime)) / 1000;
    if (_timeLeft <= 10 && _timeLeft > 0) {
      if (lowTimeWarningStartMs === 0) lowTimeWarningStartMs = millis();
      const _pulse = (sin(frameCount * 0.35) + 1) / 2;
      noStroke();
      fill(255, 0, 0, _pulse * 100);
      rect(0, 0, width, height);

      const _elapsed = millis() - lowTimeWarningStartMs;
      const _textAlpha = constrain(map(_elapsed, 2000, 4000, 255, 0), 0, 255);
      if (_textAlpha > 0) {
        fill(255, 30, 30, _textAlpha);
        textAlign(CENTER, CENTER);
        textStyle(BOLD);
        textSize(32);
        text("! CAUTION !", width / 2, height / 2 - 24);
        textSize(15);
        text("TIME IS LOW", width / 2, height / 2 + 18);
        textStyle(NORMAL);
      }
    }
  }

  // Heart collection popup
  if (heartPopupAlpha > 0) {
    const hSize = 44;
    const _hty = 44;
    const _htx = width / 2 - 10;
    const _hstr = `${achieveHeartsCollected}/${achieveHeartsTotal}`;
    push();
    imageMode(CENTER);
    tint(255, 60, 80, heartPopupAlpha);
    image(achieveHeartFrames[0], width / 2 - 60, _hty, hSize, hSize);
    noTint();
    textAlign(LEFT, CENTER);
    textSize(26);
    fill(0, heartPopupAlpha);
    for (let _ox = -2; _ox <= 2; _ox++) {
      for (let _oy = -2; _oy <= 2; _oy++) {
        if (_ox === 0 && _oy === 0) continue;
        text(_hstr, _htx + _ox, _hty + _oy);
      }
    }
    fill(255, 80, 80, heartPopupAlpha);
    text(_hstr, _htx, _hty);
    pop();
    heartPopupAlpha = max(0, heartPopupAlpha - 0.5);
  }

  if (tutorialStep) {
    const _titles = {
      move: "HOW TO MOVE",
      medicine: "MEDICINE",
      achHeart: "LOVE",
      key: "KEYS",
      safeZone: "RECHARGE STATION",
      timer: "WATCH THE CLOCK",
      keyTime: "TASKS TAKE TIME",
      paths: "TWO PATHS",
    };
    const _line1 = {
      move: "Use WASD or Arrow Keys to move.",
      medicine: "Collect medicine to restore energy.",
      achHeart: "Collect hearts for achievements.",
      key: "Collect keys to unlock the door.",
      safeZone: "Stand here to fully recharge.",
      timer: "A timer has been added for extra pressure.",
      keyTime: "Collecting a key deducts time from the clock.",
      paths: "The SAFE PATH (below) is longer but preserves energy.",
    };
    const _line2 = {
      move: "Explore the world!",
      medicine: "Find them around the map.",
      achHeart: "Find all of them to win!",
      key: "You need 3 keys per level.",
      safeZone: "Your energy fills over time.",
      timer: "Run out of time and it's game over!",
      keyTime: "For people with depression, even small tasks",
      paths: "The RISKY PATH (above) is quicker but drains",
    };
    const _line3 = {
      keyTime: "take time and energy.",
      paths: "your energy fast. Choose wisely.",
    };

    const _cx = width / 2;
    const _cy = height / 2;
    const _bw = 780;
    const _bh = _line3[tutorialStep] ? 280 : 240;
    const _bx = _cx - _bw / 2;
    const _by = _cy - _bh / 2;

    fill(0, 0, 0, 180);
    noStroke();
    rect(_bx, _by, _bw, _bh, 16);

    noStroke();
    fill(255, 220, 0);
    textAlign(CENTER, CENTER);
    textSize(20);
    text(_titles[tutorialStep] || tutorialStep, _cx, _by + 55);

    fill(255);
    textSize(13);
    text(_line1[tutorialStep] || "", _cx, _by + 115);
    text(_line2[tutorialStep] || "", _cx, _by + 148);
    if (_line3[tutorialStep]) {
      text(_line3[tutorialStep], _cx, _by + 178);
    }

    fill(255, 80, 80);
    textSize(11);
    text("click anywhere to continue", _cx, _by + _bh - 28);
  }

  if (showControls) {
    drawControlsOverlay();
  }
}

function drawRiskySign() {
  const ts = level.tileSize;

  // Place the sign at the entrance of the hard path (col 1, between row 1 and row 2)
  const sx = ts * 2.5; // just right of start, entrance to risky top corridor
  const sy = ts * 0.7; // above row 1

  const signW = ts * 1.5;
  const signH = signW * (riskySignImg.height / riskySignImg.width);

  push();
  imageMode(CENTER);
  image(riskySignImg, sx, sy, signW, signH);

  textFont(pixelFont);
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(12);
  noStroke();
  fill(255);
  text("RISKY", sx + signW * 0.03, sy + signH * 0.01);
  textStyle(NORMAL);
  pop();
}

function drawKey(x, y, label) {
  const w = 36;
  const h = 30;

  fill(255);
  stroke(0, 80);
  rect(x, y - h / 2, w, h, 6);

  fill(0);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(14);
  text(label, x + w / 2, y);
}

function drawControlsOverlay() {
  fill(0, 160);
  rect(0, 0, width, height);

  const boxW = 1200;
  const boxH = 560;
  const boxX = width / 2 - boxW / 2;
  const boxY = height / 2 - boxH / 2;

  fill(255, 235);
  stroke(40);
  strokeWeight(2);
  rect(boxX, boxY, boxW, boxH, 16);
  noStroke();

  // ── vertical divider ──────────────────────────────────────
  const colMid = boxX + boxW / 2;
  stroke(0, 50);
  strokeWeight(1);
  line(colMid, boxY + 20, colMid, boxY + boxH - 20);
  noStroke();

  // ── LEFT COLUMN: Controls ─────────────────────────────────
  const leftCX = boxX + boxW / 4;

  fill(0);
  textAlign(CENTER);
  textStyle(BOLD);
  textSize(20);
  text("CONTROLS", leftCX, boxY + 44);
  textStyle(NORMAL);

  const rowStart = boxY + 82;
  const spacing = 44;
  const keyStartX = boxX + 40;
  const moveTextX = boxX + 150;

  const keyRows = [
    { keys: ["→", "D"], label: "Move Right" },
    { keys: ["←", "A"], label: "Move Left" },
    { keys: ["↑", "W"], label: "Move Up" },
    { keys: ["↓", "S"], label: "Move Down" },
    { keys: ["+"], label: "Zoom In" },
    { keys: ["-"], label: "Zoom Out" },
  ];

  for (let i = 0; i < keyRows.length; i++) {
    const ry = rowStart + i * spacing;
    const kr = keyRows[i];
    drawKey(keyStartX, ry, kr.keys[0]);
    if (kr.keys[1]) drawKey(keyStartX + 46, ry, kr.keys[1]);
    fill(0);
    textAlign(LEFT, CENTER);
    textSize(14);
    text(kr.label, moveTextX, ry);
    if (i < keyRows.length - 1) {
      stroke(0, 35);
      strokeWeight(1);
      line(boxX + 20, ry + 22, colMid - 20, ry + 22);
      noStroke();
    }
  }

  // ── RIGHT COLUMN: Game Info ───────────────────────────────
  const rightCX = colMid + boxW / 4;
  const rightEdge = boxX + boxW - 30;
  const labelX = colMid + 28;

  fill(0);
  textAlign(CENTER);
  textStyle(BOLD);
  textSize(20);
  text("GAME INFO", rightCX, boxY + 44);
  textStyle(NORMAL);

  // Goal line
  fill(30);
  textSize(12);
  textAlign(CENTER);
  text("Collect 3 KEYS to unlock the exit door", rightCX, boxY + 74);
  stroke(0, 45);
  strokeWeight(1);
  line(colMid + 20, boxY + 86, rightEdge, boxY + 86);
  noStroke();

  // Mechanic rows
  const mechanics = [
    {
      label: "ENERGY",
      color: [125, 207, 0],
      desc: "Your mental capacity — keep it up!",
    },
    {
      label: "LOW ENERGY",
      color: [207, 0, 0],
      desc: "Movement slows & screen darkens",
    },
    {
      label: "MEDICINE",
      color: [0, 160, 60],
      desc: "Green symbol — collect to restore energy",
    },
    {
      label: "SAFE ZONES",
      color: [80, 160, 255],
      desc: "Blue circles — stand here to fully recharge",
    },
    {
      label: "HEARTS",
      color: [220, 50, 50],
      desc: "Hidden collectibles — earn achievements",
    },
    {
      label: "KEYS",
      color: [200, 160, 0],
      desc: "Collect 3 per level to open the door",
    },
  ];

  const mechStartY = boxY + 108;
  const mechSpacing = 68;

  for (let i = 0; i < mechanics.length; i++) {
    const m = mechanics[i];
    const my = mechStartY + i * mechSpacing;

    fill(...m.color);
    textStyle(BOLD);
    textSize(15);
    textAlign(LEFT, BASELINE);
    text(m.label, labelX, my);

    fill(50);
    textStyle(NORMAL);
    textSize(12);
    textAlign(LEFT, BASELINE);
    text(m.desc, labelX, my + 22);

    if (i < mechanics.length - 1) {
      stroke(0, 35);
      strokeWeight(1);
      line(colMid + 20, my + 36, rightEdge, my + 36);
      noStroke();
    }
  }

  // ── Footer ────────────────────────────────────────────────
  fill(60);
  textSize(11);
  textAlign(CENTER);
  textStyle(NORMAL);
  text("Press H anytime to toggle this screen", width / 2, boxY + boxH - 44);

  closeBtn.x = width / 2 - closeBtn.w / 2;
  closeBtn.y = boxY + boxH - 30;

  fill(210);
  noStroke();
  rect(closeBtn.x, closeBtn.y, closeBtn.w, closeBtn.h, 10);
  fill(0);
  textSize(13);
  text("CLOSE", width / 2, closeBtn.y + 19);
}

function drawHelpButton() {
  helpBtn.x = width - 50;
  helpBtn.y = 12;

  fill(255);
  stroke(0);
  rect(helpBtn.x, helpBtn.y, helpBtn.w, helpBtn.h, 8);

  fill(0);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(18);
  text("?", helpBtn.x + helpBtn.w / 2, helpBtn.y + helpBtn.h / 2);
}

function outlineText(str, x, y) {
  fill(0);
  for (let ox = -2; ox <= 2; ox++) {
    for (let oy = -2; oy <= 2; oy++) {
      if (ox === 0 && oy === 0) continue;
      text(str, x + ox, y + oy);
    }
  }
  fill(255);
  text(str, x, y);
}

function drawHUD() {
  const pad = 14;
  const t = player.energy / player.energyMax;

  const a = map(t, 1, 0, 0, 220) / 255;
  const screenX = cam.zoom * (player.x - cam.x) + width / 2;
  const screenY = cam.zoom * (player.y - cam.y) + height / 2;
  const innerR = 70 * cam.zoom;
  const outerR = 150 * cam.zoom;

  const grad = drawingContext.createRadialGradient(
    screenX,
    screenY,
    innerR,
    screenX,
    screenY,
    outerR,
  );
  grad.addColorStop(0, `rgba(0,0,0,0)`);
  grad.addColorStop(1, `rgba(0,0,0,${a})`);

  drawingContext.save();
  drawingContext.fillStyle = grad;
  drawingContext.fillRect(0, 0, width, height);
  drawingContext.restore();

  noStroke();
  textStyle(BOLD);
  textAlign(LEFT, TOP);
  textSize(20);

  const keysText = `Keys: ${player.keysCollected}/${player.keysNeeded}`;
  outlineText(keysText, pad, pad);

  if (levelIndex !== 0) {
    const timeLeft = max(
      0,
      ceil((levelTimeLimitMs - (millis() - levelStartTime)) / 1000),
    );
    outlineText(`Time: ${timeLeft}s`, pad, pad + 26);
  }

  const barX = pad;
  const barY = pad + 58;
  const barW = 220;
  const barH = 18;

  fill(80);
  rect(barX, barY, barW, barH, 6);

  fill(180);
  rect(barX, barY, barW * t, barH, 6);

  textSize(18);
  outlineText("Energy", barX, barY + 24);

  if (player.isChargingInSafeZone) {
    const safeBarX = barX;
    const safeBarY = barY + 50;
    const safeBarW = 220;
    const safeBarH = 12;

    fill(60);
    rect(safeBarX, safeBarY, safeBarW, safeBarH, 6);

    fill(0, 255, 180);
    rect(safeBarX, safeBarY, safeBarW * player.safeZoneProgress, safeBarH, 6);

    textSize(12);
    outlineText("Recharging...", safeBarX, safeBarY + 16);
  }

  textSize(18);
  textAlign(LEFT, BOTTOM);
  outlineText("+ / - to zoom in and out", pad, height - pad);
}

function keyPressed() {
  if (currentScreen === "start") {
    if (keyCode === ENTER) currentScreen = "game";
    return;
  }

  if (currentScreen === "end" || currentScreen === "lose") {
    if (key === "r" || key === "R") {
      levelIndex = 0;
      achieveHeartsCollected = 0;
      tutorialSeen = new Set();
      currentScreen = "start";
    }
    return;
  }

  if (key === "p" || key === "P") {
    levelIndex++;

    if (levelIndex === 1) {
      currentScreen = "day2";
      day2Alpha = 0;
      day2Phase = "in";
    } else if (levelIndex === 2) {
      currentScreen = "day3";
      day3Alpha = 0;
      day3Phase = "in";
    } else if (levelIndex >= allLevelsData.levels.length) {
      currentScreen = "end";
    }
  }

  if (key === "e" || key === "E") {
    currentScreen = "end";
  }

  if (key === "h" || key === "H") {
    showControls = !showControls;
  }

  if (key === "r" || key === "R") {
    loadLevel(levelIndex);
  }

  if (key === "=" || key === "+") {
    cam.zoom = constrain(cam.zoom + 0.1, 0.5, 2.0);
  }
  if (key === "-" || key === "_") {
    const minZoom = min(
      width / (level.maze[0].length * level.tileSize),
      height / (level.maze.length * level.tileSize),
    );
    cam.zoom = constrain(cam.zoom - 0.1, minZoom, 2.0);
  }
}

function mousePressed() {
  if (bgMusic && bgMusic.paused) bgMusic.play();

  if (tutorialStep) {
    if (canDismissTutorial()) dismissTutorial();
    return;
  }

  if (currentScreen === "start") {
    startMousePressed();
    return;
  }

  if (currentScreen === "intro") {
    if (introFadeDone) {
      currentScreen = "game";
      loadLevel(levelIndex);
    }
    return;
  }

  if (currentScreen === "intro2") {
    if (introFadeDone) {
      currentScreen = "game";
      loadLevel(levelIndex);
    }
    return;
  }

  if (currentScreen === "intro3") {
    if (introFadeDone) {
      currentScreen = "game";
      loadLevel(levelIndex);
    }
    return;
  }

  if (currentScreen === "end" || currentScreen === "lose") {
    endMousePressed();
    return;
  }

  if (
    mouseX > helpBtn.x &&
    mouseX < helpBtn.x + helpBtn.w &&
    mouseY > helpBtn.y &&
    mouseY < helpBtn.y + helpBtn.h
  ) {
    showControls = true;
  }

  if (
    showControls &&
    mouseX > closeBtn.x &&
    mouseX < closeBtn.x + closeBtn.w &&
    mouseY > closeBtn.y &&
    mouseY < closeBtn.y + closeBtn.h
  ) {
    showControls = false;
  }
}

function triggerTutorial(id) {
  tutorialStep = id;
  tutorialSeen.add(id);
  tutorialStartMs = millis();
}

function canDismissTutorial() {
  return millis() - tutorialStartMs > 600; // must be visible for at least 600ms
}

function dismissTutorial() {
  tutorialStep = null;
}

function drawSafeZoneMessage() {
  if (!showSafeZoneMessage) return;

  if (millis() > safeZoneMessageUntil) {
    showSafeZoneMessage = false;
    return;
  }

  const boxW = 500;
  const boxH = 50;
  const boxX = width / 2 - boxW / 2;
  const boxY = 30;

  fill(0, 180);
  noStroke();
  rect(boxX, boxY, boxW, boxH, 10);

  fill(255);
  textAlign(CENTER, CENTER);
  textSize(14);
  text("Safe Zone: recharge here", width / 2, boxY + boxH / 2);
}

function drawScreenWithStars(titleText, subtitleText, btnText) {
  background("#78a46a");

  const titleFloat = floor(sin(frameCount * 0.07) * 5);

  const stars = [
    // centre cluster
    { ax: width / 2 - 370, ay: height / 2 - 80, phase: 0, sz: 10 },
    { ax: width / 2 + 360, ay: height / 2 - 60, phase: 10, sz: 8 },
    { ax: width / 2 - 300, ay: height / 2 + 90, phase: 5, sz: 9 },
    { ax: width / 2 + 310, ay: height / 2 + 80, phase: 15, sz: 12 },
    { ax: width / 2 - 430, ay: height / 2 + 20, phase: 3, sz: 8 },
    { ax: width / 2 + 420, ay: height / 2 + 30, phase: 8, sz: 9 },
    { ax: width / 2 - 200, ay: height / 2 - 110, phase: 12, sz: 7 },
    { ax: width / 2 + 220, ay: height / 2 - 100, phase: 2, sz: 8 },
    { ax: width / 2 - 80, ay: height / 2 + 120, phase: 7, sz: 7 },
    { ax: width / 2 + 90, ay: height / 2 + 115, phase: 18, sz: 9 },
    { ax: width / 2 - 460, ay: height / 2 - 50, phase: 6, sz: 8 },
    { ax: width / 2 + 450, ay: height / 2 - 40, phase: 14, sz: 10 },
    { ax: width / 2 - 150, ay: height / 2 + 130, phase: 9, sz: 7 },
    { ax: width / 2 + 170, ay: height / 2 + 125, phase: 4, sz: 9 },
    { ax: width / 2, ay: height / 2 - 120, phase: 11, sz: 8 },
    { ax: width / 2 - 350, ay: height / 2 - 120, phase: 16, sz: 7 },
    { ax: width / 2 + 340, ay: height / 2 - 110, phase: 1, sz: 8 },
    // top edge
    { ax: 60, ay: 30, phase: 2, sz: 7 },
    { ax: 180, ay: 60, phase: 7, sz: 6 },
    { ax: 320, ay: 20, phase: 13, sz: 8 },
    { ax: 500, ay: 50, phase: 4, sz: 7 },
    { ax: 700, ay: 25, phase: 9, sz: 6 },
    { ax: width - 80, ay: 40, phase: 3, sz: 8 },
    { ax: width - 220, ay: 70, phase: 17, sz: 7 },
    { ax: width - 380, ay: 30, phase: 6, sz: 6 },
    // bottom edge
    { ax: 80, ay: height - 40, phase: 5, sz: 7 },
    { ax: 250, ay: height - 70, phase: 11, sz: 6 },
    { ax: 450, ay: height - 30, phase: 8, sz: 8 },
    { ax: 650, ay: height - 60, phase: 2, sz: 7 },
    { ax: width - 100, ay: height - 35, phase: 14, sz: 7 },
    { ax: width - 300, ay: height - 65, phase: 1, sz: 6 },
    // left edge
    { ax: 30, ay: height / 2 - 160, phase: 9, sz: 7 },
    { ax: 50, ay: height / 2, phase: 4, sz: 6 },
    { ax: 25, ay: height / 2 + 150, phase: 12, sz: 7 },
    // right edge
    { ax: width - 30, ay: height / 2 - 170, phase: 6, sz: 7 },
    { ax: width - 45, ay: height / 2 + 10, phase: 15, sz: 6 },
    { ax: width - 30, ay: height / 2 + 160, phase: 3, sz: 7 },
  ];

  noStroke();
  for (const s of stars) {
    const pulse = (sin(frameCount * 0.12 + s.phase) + 1) / 2;
    const sz = floor(s.sz * pulse) + 1;
    const alpha = 180 + pulse * 75;
    fill(180, 255, 180, alpha);
    rect(s.ax - sz, s.ay - 1, sz * 2 + 1, 3);
    rect(s.ax - 1, s.ay - sz, 3, sz * 2 + 1);
    rect(s.ax - 1, s.ay - 1, 3, 3);
  }

  fill("#584422");
  textAlign(CENTER, CENTER);
  textSize(38);
  text(titleText, width / 2, height / 2 - 80 + titleFloat);

  textSize(16);
  text(subtitleText, width / 2, height / 2 + titleFloat);

  const btnW = 280;
  const btnH = 65;
  const btnX = width / 2 - btnW / 2;
  const btnY = height - 100;

  fill("#e0f8cf");
  noStroke();
  rect(btnX, btnY, btnW, btnH, 10);
  fill("#584422");
  textSize(18);
  text(btnText, btnX + btnW / 2, btnY + btnH / 2);
}

function drawEnd() {
  drawScreenWithStars("", "", "PLAY AGAIN");

  const endFloat = floor(sin(frameCount * 0.05) * 2);
  const endY = height / 6 + endFloat;

  // ── "YOU DID IT!" title
  fill("#584422");
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(64);
  for (let _ox = -5; _ox <= 5; _ox++) {
    for (let _oy = -5; _oy <= 5; _oy++) {
      if (_ox === 0 && _oy === 0) continue;
      text("YOU DID IT!", width / 2 + _ox, endY + _oy);
    }
  }
  fill(255);
  text("YOU DID IT!", width / 2, endY);
  textStyle(NORMAL);

  // ── Congrats line (centered, under title)
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(20);
  const _fixedTitleY = height / 6;
  text(
    "Congratulations! You kept moving and your mood is regulated.",
    width / 2,
    _fixedTitleY + 100,
  );

  // ── Achievement header: heart icon + counter
  const achY = _fixedTitleY + 195;
  const h = achieveHeartsCollected;
  const _achTally = h + " / " + achieveHeartsTotal;
  const _hIconSize = 64;

  const _iconX = width / 2 - 160;
  const _tallyX = width / 2 - 118;

  push();
  imageMode(CENTER);
  tint(255, 60, 80);
  image(achieveHeartFrames[0], _iconX, achY, _hIconSize, _hIconSize);
  noTint();
  pop();

  textAlign(LEFT, CENTER);
  textStyle(BOLD);
  textSize(40);
  fill("#584422");
  for (let _ox = -4; _ox <= 4; _ox++) {
    for (let _oy = -4; _oy <= 4; _oy++) {
      if (_ox === 0 && _oy === 0) continue;
      text(_achTally, _tallyX + _ox, achY + _oy);
    }
  }
  fill(255);
  text(_achTally, _tallyX, achY);
  textStyle(NORMAL);

  // ── Achievement message (centered, narrower lines, taller spacing)
  let _achLines;
  if (h === 0) {
    _achLines = [
      "YOU DIDN'T FIND MUCH SUPPORT ALONG THE WAY,",
      "AND EVERY STEP FELT HEAVIER BECAUSE OF IT. STILL, YOU KEPT GOING.",
      "EVEN WITHOUT MUCH LOVE TO HOLD ONTO, YOU FOUND A WAY TO MOVE FORWARD,",
      "AND THAT STRENGTH MATTERS.",
    ];
  } else if (h <= 4) {
    _achLines = [
      "YOU FOUND SMALL MOMENTS OF CARE ALONG THE WAY.",
      "THEY DIDN'T TAKE AWAY THE WEIGHT YOU WERE CARRYING, BUT THEY HELPED,",
      "EVEN IF JUST A LITTLE. SOMETIMES, EVEN THE SMALLEST BIT OF LOVE",
      "IS ENOUGH TO KEEP YOU MOVING.",
    ];
  } else if (h <= 8) {
    _achLines = [
      "YOU FOUND SUPPORT WHEN YOU NEEDED IT,",
      "AND IT HELPED CARRY YOU THROUGH THE HARDER MOMENTS.",
      "THE PATH WASN'T EASY, BUT THE LOVE YOU HELD ONTO",
      "GAVE YOU THE STRENGTH TO KEEP GOING.",
    ];
  } else {
    _achLines = [
      "YOU WERE SURROUNDED BY MOMENTS OF CARE AND SUPPORT.",
      "THEY DIDN'T MAKE THE JOURNEY EFFORTLESS, BUT THEY HELPED LIFT SOME OF THE WEIGHT.",
      "WITH THAT LOVE BESIDE YOU, MOVING FORWARD FELT POSSIBLE.",
    ];
  }

  fill("#584422");
  textStyle(BOLD);
  textSize(15);
  textAlign(CENTER, CENTER);
  const msgStartY = achY + 95;
  const _msgX = width / 2;
  for (let i = 0; i < _achLines.length; i++) {
    const _ly = msgStartY + i * 34;
    fill(255);
    text(_achLines[i], _msgX, _ly);
  }
  textStyle(NORMAL);
}

function drawLose() {
  drawScreenWithStars("", "", "TRY AGAIN");

  const loseFloat = floor(sin(frameCount * 0.05) * 2);
  const loseY = height / 4 + loseFloat;

  fill("#584422");
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(80);
  for (let _ox = -5; _ox <= 5; _ox++) {
    for (let _oy = -5; _oy <= 5; _oy++) {
      if (_ox === 0 && _oy === 0) continue;
      text("TIME'S UP!", width / 2 + _ox, loseY + _oy);
    }
  }
  fill(255);
  text("TIME'S UP!", width / 2, loseY);
  textStyle(NORMAL);

  fill("#584422");
  textSize(19);
  text(
    "rachel ran out of time for today, but don't worry,",
    width / 2,
    height / 2 - 20,
  );
  text("you can always try again tomorrow.", width / 2, height / 2 + 14);
}

function endMousePressed() {
  levelIndex = 0;
  achieveHeartsCollected = 0;
  heartPopupAlpha = 0;
  tutorialSeen = new Set();
  currentScreen = "start";
}
