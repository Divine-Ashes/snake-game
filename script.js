const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("score");
const bestScoreEl = document.getElementById("best-score");
const speedEl = document.getElementById("speed");
const startBtn = document.getElementById("start-btn");
const pauseBtn = document.getElementById("pause-btn");
const tipEl = document.getElementById("tip");

const gridSize = 20;
const tileCount = canvas.width / gridSize;

let snake;
let direction;
let nextDirection;
let food;
let score;
let bestScore = Number(localStorage.getItem("snake-best-score") || 0);
let speedLevel;
let stepMs;
let timer = null;
let isPaused = false;
let isRunning = false;

bestScoreEl.textContent = String(bestScore);

function resetGame() {
  snake = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 },
  ];
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  speedLevel = 1;
  stepMs = 170;
  isPaused = false;
  isRunning = true;
  pauseBtn.textContent = "暂停";
  placeFood();
  updatePanel();
  tipEl.textContent = "游戏中...";
  draw();
}

function placeFood() {
  while (true) {
    const x = Math.floor(Math.random() * tileCount);
    const y = Math.floor(Math.random() * tileCount);
    const onSnake = snake.some((part) => part.x === x && part.y === y);
    if (!onSnake) {
      food = { x, y };
      return;
    }
  }
}

function updatePanel() {
  scoreEl.textContent = String(score);
  bestScoreEl.textContent = String(bestScore);
  speedEl.textContent = String(speedLevel);
}

function increaseSpeed() {
  speedLevel += 1;
  stepMs = Math.max(70, stepMs - 10);
}

function gameLoop() {
  if (!isRunning || isPaused) return;

  direction = nextDirection;
  const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };

  const hitWall =
    head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount;
  const hitSelf = snake.some((part) => part.x === head.x && part.y === head.y);

  if (hitWall || hitSelf) {
    gameOver();
    return;
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score += 10;
    if (score > bestScore) {
      bestScore = score;
      localStorage.setItem("snake-best-score", String(bestScore));
    }
    increaseSpeed();
    placeFood();
  } else {
    snake.pop();
  }

  updatePanel();
  draw();
  restartTimer();
}

function restartTimer() {
  clearTimeout(timer);
  timer = setTimeout(gameLoop, stepMs);
}

function drawGrid() {
  ctx.strokeStyle = "#e5e7eb";
  ctx.lineWidth = 1;

  for (let i = 0; i <= tileCount; i += 1) {
    const p = i * gridSize;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, canvas.height);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(canvas.width, p);
    ctx.stroke();
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawGrid();

  ctx.fillStyle = "#dc2626";
  ctx.fillRect(food.x * gridSize + 2, food.y * gridSize + 2, gridSize - 4, gridSize - 4);

  snake.forEach((part, index) => {
    ctx.fillStyle = index === 0 ? "#115e59" : "#0f766e";
    ctx.fillRect(part.x * gridSize + 1, part.y * gridSize + 1, gridSize - 2, gridSize - 2);
  });
}

function gameOver() {
  isRunning = false;
  clearTimeout(timer);
  tipEl.textContent = `游戏结束，得分 ${score}。点击“开始/重开”再来一局。`;
}

function startGame() {
  clearTimeout(timer);
  resetGame();
  restartTimer();
}

function togglePause() {
  if (!isRunning) return;

  isPaused = !isPaused;
  pauseBtn.textContent = isPaused ? "继续" : "暂停";

  if (isPaused) {
    clearTimeout(timer);
    tipEl.textContent = "已暂停";
  } else {
    tipEl.textContent = "游戏中...";
    restartTimer();
  }
}

function setDirection(x, y) {
  if (!isRunning || isPaused) return;
  if (direction.x + x === 0 && direction.y + y === 0) return;
  nextDirection = { x, y };
}

window.addEventListener("keydown", (e) => {
  const key = e.key.toLowerCase();

  if (["arrowup", "arrowdown", "arrowleft", "arrowright", "w", "a", "s", "d"].includes(key)) {
    e.preventDefault();
  }

  if (key === "arrowup" || key === "w") setDirection(0, -1);
  if (key === "arrowdown" || key === "s") setDirection(0, 1);
  if (key === "arrowleft" || key === "a") setDirection(-1, 0);
  if (key === "arrowright" || key === "d") setDirection(1, 0);

  if (key === " ") {
    e.preventDefault();
    togglePause();
  }
});

startBtn.addEventListener("click", startGame);
pauseBtn.addEventListener("click", togglePause);

drawGrid();
tipEl.textContent = "点击“开始/重开”开始游戏。";
