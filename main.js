import * as THREE from "https://unpkg.com/three@0.164.1/build/three.module.js";

// Basic 2D shooter built with Three.js using an orthographic camera.

const GAME_WIDTH = 16; // world units (x)
const GAME_HEIGHT = 9; // world units (y)

let scene, camera, renderer;
let player;
let bullets = [];
let enemies = [];
let lastTime = 0;
let spawnAccumulator = 0;
let spawnInterval = 1.1;
let isRunning = false;

// Game state
let score = 0;
let lives = 3;
let wave = 1;

// Input
const input = {
  left: false,
  right: false,
  up: false,
  down: false,
  shoot: false,
};

let shootCooldown = 0;
const SHOOT_COOLDOWN = 0.18;

const hudScore = document.getElementById("score-value");
const hudLives = document.getElementById("lives-value");
const hudWave = document.getElementById("wave-value");
const overlay = document.getElementById("overlay");
const startButton = document.getElementById("start-button");

startButton.addEventListener("click", () => {
  resetGame();
  overlay.classList.add("hidden");
  isRunning = true;
});

function resetGame() {
  score = 0;
  lives = 3;
  wave = 1;
  bullets = [];
  enemies = [];
  spawnAccumulator = 0;
  spawnInterval = 1.1;
  shootCooldown = 0;
  updateHUD();

  if (player) {
    scene.remove(player.mesh);
  }
  player = createPlayer();
  scene.add(player.mesh);
}

function updateHUD() {
  hudScore.textContent = score.toString();
  hudLives.textContent = lives.toString();
  hudWave.textContent = wave.toString();
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function createPlayer() {
  const group = new THREE.Group();

  const bodyGeom = new THREE.ConeGeometry(0.35, 0.9, 16);
  const bodyMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
  });
  const body = new THREE.Mesh(bodyGeom, bodyMat);
  body.rotation.z = Math.PI / 2;
  group.add(body);

  const glowGeom = new THREE.CircleGeometry(0.5, 24);
  const glowMat = new THREE.MeshBasicMaterial({
    color: 0x0ea5e9,
    transparent: true,
    opacity: 0.25,
  });
  const glow = new THREE.Mesh(glowGeom, glowMat);
  glow.position.z = -0.01;
  group.add(glow);

  // Player starts near the bottom center for top-to-bottom gameplay
  group.position.set(0, -GAME_HEIGHT / 2 + 1.5, 0);

  return {
    mesh: group,
    speed: 8,
    radius: 0.5,
  };
}

function createBullet(x, y) {
  // Thin vertical bullet that travels upward
  const geom = new THREE.BoxGeometry(0.06, 0.18, 0.01);
  const mat = new THREE.MeshBasicMaterial({
    color: 0xf97316,
  });
  const mesh = new THREE.Mesh(geom, mat);
  mesh.position.set(x, y + 0.7, 0);

  return {
    mesh,
    speed: 16,
    width: 0.06,
    height: 0.18,
  };
}

function createEnemy() {
  const radius = 0.45 + Math.random() * 0.25;
  const geom = new THREE.CircleGeometry(radius, 24);
  const mat = new THREE.MeshBasicMaterial({
    color: 0xf472b6,
  });
  const mesh = new THREE.Mesh(geom, mat);

  // Enemies spawn at the top and fall downward
  const x = (Math.random() - 0.5) * (GAME_WIDTH - 1.5);
  const y = GAME_HEIGHT / 2 + radius + 0.3;
  mesh.position.set(x, y, 0);

  const speed = 2.4 + Math.random() * wave * 0.4;

  return {
    mesh,
    speed,
    radius,
  };
}

function initThree() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x020617);

  const aspect = GAME_WIDTH / GAME_HEIGHT;
  const height = GAME_HEIGHT / 2;
  const width = height * aspect;

  camera = new THREE.OrthographicCamera(
    -width,
    width,
    height,
    -height,
    -10,
    10
  );
  camera.position.set(0, 0, 5);
  camera.lookAt(0, 0, 0);

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(window.innerWidth, window.innerHeight);

  const root = document.getElementById("game-root");
  root.appendChild(renderer.domElement);

  window.addEventListener("resize", onWindowResize);

  player = createPlayer();
  scene.add(player.mesh);

  const stars = new THREE.Group();
  const starGeom = new THREE.BufferGeometry();
  const starCount = 220;
  const positions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * GAME_WIDTH * 1.4;
    positions[i * 3 + 1] = (Math.random() - 0.5) * GAME_HEIGHT * 1.4;
    positions[i * 3 + 2] = -1;
  }
  starGeom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0x64748b,
    size: 0.03,
  });
  const starField = new THREE.Points(starGeom, starMat);
  stars.add(starField);
  scene.add(stars);
}

function onWindowResize() {
  renderer.setSize(window.innerWidth, window.innerHeight);
}

function setupInput() {
  window.addEventListener("keydown", (e) => {
    switch (e.code) {
      case "ArrowLeft":
      case "KeyA":
        input.left = true;
        break;
      case "ArrowRight":
      case "KeyD":
        input.right = true;
        break;
      case "ArrowUp":
      case "KeyW":
        input.up = true;
        break;
      case "ArrowDown":
      case "KeyS":
        input.down = true;
        break;
      case "Space":
        input.shoot = true;
        e.preventDefault();
        break;
      default:
        break;
    }
  });

  window.addEventListener("keyup", (e) => {
    switch (e.code) {
      case "ArrowLeft":
      case "KeyA":
        input.left = false;
        break;
      case "ArrowRight":
      case "KeyD":
        input.right = false;
        break;
      case "ArrowUp":
      case "KeyW":
        input.up = false;
        break;
      case "ArrowDown":
      case "KeyS":
        input.down = false;
        break;
      case "Space":
        input.shoot = false;
        break;
      default:
        break;
    }
  });
}

function updatePlayer(dt) {
  if (!player) return;
  const p = player.mesh.position;
  let vx = 0;
  let vy = 0;
  if (input.left) vx -= 1;
  if (input.right) vx += 1;
  if (input.up) vy += 1;
  if (input.down) vy -= 1;

  const len = Math.hypot(vx, vy);
  if (len > 0) {
    vx /= len;
    vy /= len;
  }

  const speed = player.speed;
  p.x += vx * speed * dt;
  p.y += vy * speed * dt;

  p.x = clamp(p.x, -GAME_WIDTH / 2 + 1, GAME_WIDTH / 2 - 1);
  p.y = clamp(p.y, -GAME_HEIGHT / 2 + 1, GAME_HEIGHT / 2 - 1);

  shootCooldown -= dt;
  if (input.shoot && shootCooldown <= 0) {
    const bullet = createBullet(p.x, p.y);
    bullets.push(bullet);
    scene.add(bullet.mesh);
    shootCooldown = SHOOT_COOLDOWN;
  }
}

function updateBullets(dt) {
  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    // Bullets travel upward
    b.mesh.position.y += b.speed * dt;

    if (b.mesh.position.y > GAME_HEIGHT / 2 + 2) {
      scene.remove(b.mesh);
      bullets.splice(i, 1);
    }
  }
}

function updateEnemies(dt) {
  spawnAccumulator += dt;
  if (spawnAccumulator >= spawnInterval) {
    spawnAccumulator -= spawnInterval;
    const enemy = createEnemy();
    enemies.push(enemy);
    // Add enemy meshes to the scene so they are visible
    scene.add(enemy.mesh);
    const difficultyScale = clamp(1 + wave * 0.05, 1, 2.2);
    spawnInterval = clamp(1.1 / difficultyScale, 0.45, 1.2);
  }

  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    // Enemies fall toward the bottom
    e.mesh.position.y -= e.speed * dt;

    if (e.mesh.position.y < -GAME_HEIGHT / 2 - 2) {
      scene.remove(e.mesh);
      enemies.splice(i, 1);
      loseLife();
    }
  }
}

function loseLife() {
  lives -= 1;
  updateHUD();
  if (lives <= 0) {
    gameOver();
  }
}

function gameOver() {
  isRunning = false;
  overlay.classList.remove("hidden");
  overlay.querySelector("p").textContent = `Game over. Final score: ${score}`;
  overlay.querySelector(".hint").textContent =
    "Press Start Game to try again.";
}

function checkCollisions() {
  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    const ex = e.mesh.position.x;
    const ey = e.mesh.position.y;

    const px = player.mesh.position.x;
    const py = player.mesh.position.y;
    const distToPlayer = Math.hypot(ex - px, ey - py);
    if (distToPlayer < e.radius + player.radius * 0.9) {
      scene.remove(e.mesh);
      enemies.splice(i, 1);
      loseLife();
      continue;
    }

    let destroyed = false;
    for (let j = bullets.length - 1; j >= 0; j--) {
      const b = bullets[j];
      const bx = b.mesh.position.x;
      const by = b.mesh.position.y;

      const dx = bx - ex;
      const dy = by - ey;
      if (dx * dx + dy * dy < (e.radius + 0.15) * (e.radius + 0.15)) {
        scene.remove(e.mesh);
        scene.remove(b.mesh);
        enemies.splice(i, 1);
        bullets.splice(j, 1);
        score += 10;
        if (score % 80 === 0) {
          wave += 1;
        }
        updateHUD();
        destroyed = true;
        break;
      }
    }

    if (destroyed) continue;
  }
}

function loop(timestamp) {
  requestAnimationFrame(loop);

  const t = timestamp / 1000;
  const dt = lastTime ? Math.min(t - lastTime, 0.05) : 0;
  lastTime = t;

  if (isRunning) {
    updatePlayer(dt);
    updateBullets(dt);
    updateEnemies(dt);
    checkCollisions();
  }

  renderer.render(scene, camera);
}

function main() {
  initThree();
  setupInput();
  updateHUD();
  requestAnimationFrame(loop);
}

main();

