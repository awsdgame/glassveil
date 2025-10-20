const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const TILE_SIZE = 50;
const GRID_W = Math.floor(canvas.width / TILE_SIZE);
const GRID_H = Math.floor(canvas.height / TILE_SIZE);

let grid = [];
let player = { x: Math.floor(GRID_W / 2), y: Math.floor(GRID_H / 2), steps: 0 };
const keys = { w: false, a: false, s: false, d: false };
const statusText = document.getElementById("statusText");

function createGrid() {
  grid = [];
  for (let y = 0; y < GRID_H; y++) {
    const row = [];
    for (let x = 0; x < GRID_W; x++) {
      row.push({
        state: 1, // 1 = bright, 0.5 = dim, 0.2 = cracked, 0 = gone
        decay: Math.random() * 0.5 + 0.5
      });
    }
    grid.push(row);
  }
}

function lightPulse() {
  grid.forEach(row => row.forEach(tile => {
    if (Math.random() < 0.15) tile.state = Math.min(1, tile.state + 0.3);
  }));
}

document.addEventListener("keydown", e => {
  if (e.key.toLowerCase() in keys) keys[e.key.toLowerCase()] = true;
});
document.addEventListener("keyup", e => {
  if (e.key.toLowerCase() in keys) keys[e.key.toLowerCase()] = false;
});

function movePlayer() {
  let dx = 0, dy = 0;
  if (keys.w) dy = -1;
  if (keys.s) dy = 1;
  if (keys.a) dx = -1;
  if (keys.d) dx = 1;

  if (dx !== 0 || dy !== 0) {
    const newX = player.x + dx;
    const newY = player.y + dy;

    if (grid[newY] && grid[newY][newX] && grid[newY][newX].state > 0) {
      player.x = newX;
      player.y = newY;
      player.steps++;
      let tile = grid[player.y][player.x];
      tile.state = Math.max(0, tile.state - 0.2 * tile.decay);
    } else {
      // Fell into void
      gameOver();
    }
  }
}

function gameOver() {
  ctx.fillStyle = "rgba(0,0,0,0.7)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#bdf";
  ctx.font = "28px monospace";
  ctx.textAlign = "center";
  ctx.fillText("You fell through the veil.", canvas.width / 2, canvas.height / 2);
  cancelAnimationFrame(animation);
}

function drawGrid() {
  for (let y = 0; y < GRID_H; y++) {
    for (let x = 0; x < GRID_W; x++) {
      const tile = grid[y][x];
      if (tile.state <= 0) continue;
      const brightness = tile.state * 255;
      ctx.fillStyle = `rgba(${brightness},${brightness * 0.9},255,${tile.state})`;
      ctx.fillRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
    }
  }
}

function drawPlayer() {
  ctx.beginPath();
  ctx.arc(
    player.x * TILE_SIZE + TILE_SIZE / 2,
    player.y * TILE_SIZE + TILE_SIZE / 2,
    TILE_SIZE / 3,
    0,
    Math.PI * 2
  );
  ctx.fillStyle = "#fff";
  ctx.shadowBlur = 15;
  ctx.shadowColor = "#bdf";
  ctx.fill();
  ctx.shadowBlur = 0;
}

let pulseTimer = 0;
let animation;
function update() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawGrid();
  drawPlayer();
  movePlayer();

  pulseTimer++;
  if (pulseTimer % 600 === 0) lightPulse();

  statusText.textContent = `Steps Before Fade: ${player.steps}`;
  animation = requestAnimationFrame(update);
}

createGrid();
update();
