import * as THREE from "three";

const GRID = 20;
const CELL = 1;
const HALF = (GRID * CELL) / 2;
const TICK_MS = 130;

const canvas = document.getElementById("canvas");
const overlay = document.getElementById("overlay");
const gameOverEl = document.getElementById("gameover");
const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");
const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");
const finalScoreEl = document.getElementById("finalScore");

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x05060a);
scene.fog = new THREE.Fog(0x05060a, 25, 55);

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 200);
camera.position.set(0, 22, 18);
camera.lookAt(0, 0, 0);

const ambient = new THREE.AmbientLight(0x6f86b8, 0.45);
scene.add(ambient);

const keyLight = new THREE.DirectionalLight(0xffffff, 1.0);
keyLight.position.set(12, 24, 10);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.left = -16;
keyLight.shadow.camera.right = 16;
keyLight.shadow.camera.top = 16;
keyLight.shadow.camera.bottom = -16;
keyLight.shadow.camera.near = 1;
keyLight.shadow.camera.far = 60;
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0x7af7c2, 0.4);
rimLight.position.set(-10, 8, -10);
scene.add(rimLight);

const floorMat = new THREE.MeshStandardMaterial({
  color: 0x0f1422,
  roughness: 0.85,
  metalness: 0.1,
});
const floor = new THREE.Mesh(new THREE.PlaneGeometry(GRID * CELL, GRID * CELL), floorMat);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

const gridHelper = new THREE.GridHelper(GRID * CELL, GRID, 0x1f2a44, 0x141a2a);
gridHelper.position.y = 0.001;
scene.add(gridHelper);

const wallMat = new THREE.MeshStandardMaterial({
  color: 0x1a2540,
  emissive: 0x0a1325,
  roughness: 0.6,
  metalness: 0.2,
});
const wallH = 0.6;
const wallT = 0.15;
const walls = [
  new THREE.Mesh(new THREE.BoxGeometry(GRID * CELL + wallT * 2, wallH, wallT), wallMat),
  new THREE.Mesh(new THREE.BoxGeometry(GRID * CELL + wallT * 2, wallH, wallT), wallMat),
  new THREE.Mesh(new THREE.BoxGeometry(wallT, wallH, GRID * CELL), wallMat),
  new THREE.Mesh(new THREE.BoxGeometry(wallT, wallH, GRID * CELL), wallMat),
];
walls[0].position.set(0, wallH / 2, -HALF - wallT / 2);
walls[1].position.set(0, wallH / 2, HALF + wallT / 2);
walls[2].position.set(-HALF - wallT / 2, wallH / 2, 0);
walls[3].position.set(HALF + wallT / 2, wallH / 2, 0);
walls.forEach((w) => {
  w.castShadow = true;
  w.receiveShadow = true;
  scene.add(w);
});

const snakeGroup = new THREE.Group();
scene.add(snakeGroup);

const headMat = new THREE.MeshStandardMaterial({
  color: 0x7af7c2,
  emissive: 0x1c5a44,
  roughness: 0.3,
  metalness: 0.2,
});
const bodyMat = new THREE.MeshStandardMaterial({
  color: 0x5db8ff,
  emissive: 0x143052,
  roughness: 0.35,
  metalness: 0.25,
});

const ratFurMat = new THREE.MeshStandardMaterial({
  color: 0xb59883,
  roughness: 0.78,
  metalness: 0.05,
});
const ratEarMat = new THREE.MeshStandardMaterial({
  color: 0xe8a8a0,
  roughness: 0.6,
  metalness: 0.05,
});
const ratEyeMat = new THREE.MeshStandardMaterial({
  color: 0x080808,
  roughness: 0.15,
  metalness: 0.7,
});
const ratNoseMat = new THREE.MeshStandardMaterial({
  color: 0xd86b7e,
  roughness: 0.4,
});
const ratTailMat = new THREE.MeshStandardMaterial({
  color: 0xc99a8a,
  roughness: 0.55,
});

function createRat() {
  const group = new THREE.Group();

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 14), ratFurMat);
  body.scale.set(1.6, 0.85, 0.95);
  body.position.set(-0.04, 0, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 14), ratFurMat);
  head.scale.set(1.1, 0.95, 1.0);
  head.position.set(0.30, 0.04, 0);
  head.castShadow = true;
  group.add(head);

  const earGeo = new THREE.SphereGeometry(0.075, 12, 10);
  const leftEar = new THREE.Mesh(earGeo, ratEarMat);
  leftEar.scale.set(0.45, 1.0, 1.0);
  leftEar.position.set(0.30, 0.20, -0.11);
  leftEar.castShadow = true;
  group.add(leftEar);
  const rightEar = new THREE.Mesh(earGeo, ratEarMat);
  rightEar.scale.set(0.45, 1.0, 1.0);
  rightEar.position.set(0.30, 0.20, 0.11);
  rightEar.castShadow = true;
  group.add(rightEar);

  const eyeG = new THREE.SphereGeometry(0.028, 12, 10);
  const leftEye = new THREE.Mesh(eyeG, ratEyeMat);
  leftEye.position.set(0.40, 0.06, -0.09);
  group.add(leftEye);
  const rightEye = new THREE.Mesh(eyeG, ratEyeMat);
  rightEye.position.set(0.40, 0.06, 0.09);
  group.add(rightEye);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), ratNoseMat);
  nose.position.set(0.46, -0.02, 0);
  group.add(nose);

  const tailPivot = new THREE.Group();
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.04, 0.42, 12), ratTailMat);
  tail.rotation.z = Math.PI / 2;
  tail.position.set(-0.21, 0, 0);
  tail.castShadow = true;
  tailPivot.add(tail);
  tailPivot.position.set(-0.38, 0.02, 0);
  group.add(tailPivot);

  group.userData.tail = tailPivot;
  group.userData.body = body;

  return group;
}

const foodMesh = createRat();
scene.add(foodMesh);

const foodLight = new THREE.PointLight(0xffb487, 0.55, 4, 2);
scene.add(foodLight);

const bodySphereGeo = new THREE.SphereGeometry(0.55, 20, 14);

function createBodySegment() {
  const mesh = new THREE.Mesh(bodySphereGeo, bodyMat);
  mesh.scale.set(1.0, 0.55, 1.0);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35, metalness: 0.1 });
const pupilMat = new THREE.MeshStandardMaterial({ color: 0x0a0a12, roughness: 0.2, metalness: 0.4 });
const tongueMat = new THREE.MeshStandardMaterial({
  color: 0xff3355,
  emissive: 0x5a0a1a,
  roughness: 0.4,
  metalness: 0.15,
});
const skullGeo = new THREE.SphereGeometry(0.45, 28, 20);
const snoutGeo = new THREE.SphereGeometry(0.30, 24, 16);
const eyeGeo = new THREE.SphereGeometry(0.13, 16, 16);
const pupilSlitGeo = new THREE.BoxGeometry(0.03, 0.18, 0.05);
const tongueStemGeo = new THREE.BoxGeometry(0.32, 0.05, 0.06);
const tongueForkGeo = new THREE.BoxGeometry(0.18, 0.05, 0.05);

function createHead() {
  const group = new THREE.Group();

  const skull = new THREE.Mesh(skullGeo, headMat);
  skull.scale.set(1.4, 0.55, 0.95);
  skull.position.set(0.0, 0, 0);
  skull.castShadow = true;
  skull.receiveShadow = true;
  group.add(skull);

  const snout = new THREE.Mesh(snoutGeo, headMat);
  snout.scale.set(1.5, 0.55, 0.78);
  snout.position.set(0.42, -0.03, 0);
  snout.castShadow = true;
  snout.receiveShadow = true;
  group.add(snout);

  const eyeY = 0.15;
  const eyeZ = 0.30;
  const eyeX = 0.15;
  const leftEye = new THREE.Mesh(eyeGeo, eyeWhiteMat);
  const rightEye = new THREE.Mesh(eyeGeo, eyeWhiteMat);
  leftEye.position.set(eyeX, eyeY, -eyeZ);
  rightEye.position.set(eyeX, eyeY, eyeZ);
  group.add(leftEye, rightEye);

  const leftPupil = new THREE.Mesh(pupilSlitGeo, pupilMat);
  const rightPupil = new THREE.Mesh(pupilSlitGeo, pupilMat);
  leftPupil.position.set(eyeX, eyeY, -0.45);
  rightPupil.position.set(eyeX, eyeY, 0.45);
  group.add(leftPupil, rightPupil);

  const tongue = new THREE.Group();
  const stem = new THREE.Mesh(tongueStemGeo, tongueMat);
  stem.position.set(0.16, 0, 0);
  tongue.add(stem);
  const fork1 = new THREE.Mesh(tongueForkGeo, tongueMat);
  fork1.position.set(0.38, 0, 0.06);
  fork1.rotation.y = -0.55;
  tongue.add(fork1);
  const fork2 = new THREE.Mesh(tongueForkGeo, tongueMat);
  fork2.position.set(0.38, 0, -0.06);
  fork2.rotation.y = 0.55;
  tongue.add(fork2);
  tongue.position.set(0.62, -0.10, 0);
  group.add(tongue);
  group.userData.tongue = tongue;

  return group;
}

function headAngle(dx, dz) {
  return Math.atan2(-dz, dx);
}

const state = {
  snake: [],
  meshes: [],
  dir: { x: 1, z: 0 },
  pendingDir: { x: 1, z: 0 },
  food: { x: 0, z: 0 },
  score: 0,
  best: Number(localStorage.getItem("snake_best") || 0),
  running: false,
  lastTick: 0,
};

bestEl.textContent = `Best: ${state.best}`;

function gridToWorld(gx, gz) {
  return { x: gx * CELL - HALF + CELL / 2, z: gz * CELL - HALF + CELL / 2 };
}

function placeFood() {
  const occupied = new Set(state.snake.map((s) => `${s.x},${s.z}`));
  let x, z;
  do {
    x = Math.floor(Math.random() * GRID);
    z = Math.floor(Math.random() * GRID);
  } while (occupied.has(`${x},${z}`));
  state.food = { x, z };
  const w = gridToWorld(x, z);
  foodMesh.position.set(w.x, 0.22, w.z);
  foodMesh.rotation.y = Math.random() * Math.PI * 2;
  foodLight.position.set(w.x, 0.9, w.z);
}

function resetSnake() {
  state.meshes.forEach((m) => snakeGroup.remove(m));
  state.meshes = [];
  state.snake = [
    { x: Math.floor(GRID / 2) - 1, z: Math.floor(GRID / 2) },
    { x: Math.floor(GRID / 2) - 2, z: Math.floor(GRID / 2) },
    { x: Math.floor(GRID / 2) - 3, z: Math.floor(GRID / 2) },
  ];
  state.snake.forEach((seg, i) => {
    let mesh;
    if (i === 0) {
      mesh = createHead();
      mesh.rotation.y = headAngle(1, 0);
    } else {
      mesh = createBodySegment();
    }
    const w = gridToWorld(seg.x, seg.z);
    mesh.position.set(w.x, 0.45, w.z);
    snakeGroup.add(mesh);
    state.meshes.push(mesh);
  });
  state.dir = { x: 1, z: 0 };
  state.pendingDir = { x: 1, z: 0 };
}

function setScore(n) {
  state.score = n;
  scoreEl.textContent = `Score: ${n}`;
  if (n > state.best) {
    state.best = n;
    localStorage.setItem("snake_best", String(n));
    bestEl.textContent = `Best: ${n}`;
  }
}

function startGame() {
  overlay.classList.add("hidden");
  gameOverEl.classList.add("hidden");
  resetSnake();
  setScore(0);
  placeFood();
  state.running = true;
  state.lastTick = performance.now();
}

function endGame() {
  state.running = false;
  finalScoreEl.textContent = `Score: ${state.score}`;
  gameOverEl.classList.remove("hidden");
}

function tick() {
  state.dir = state.pendingDir;
  const head = state.snake[0];
  const next = { x: head.x + state.dir.x, z: head.z + state.dir.z };

  if (next.x < 0 || next.x >= GRID || next.z < 0 || next.z >= GRID) {
    endGame();
    return;
  }
  for (let i = 0; i < state.snake.length - 1; i++) {
    if (state.snake[i].x === next.x && state.snake[i].z === next.z) {
      endGame();
      return;
    }
  }

  const ate = next.x === state.food.x && next.z === state.food.z;

  state.snake.unshift(next);

  if (state.meshes.length > 0) {
    const oldHead = state.meshes[0];
    snakeGroup.remove(oldHead);
    const bodyMesh = createBodySegment();
    bodyMesh.position.copy(oldHead.position);
    snakeGroup.add(bodyMesh);
    state.meshes[0] = bodyMesh;
  }

  const headGroup = createHead();
  const w = gridToWorld(next.x, next.z);
  headGroup.position.set(w.x, 0.45, w.z);
  headGroup.rotation.y = headAngle(state.dir.x, state.dir.z);
  snakeGroup.add(headGroup);
  state.meshes.unshift(headGroup);

  if (!ate) {
    state.snake.pop();
    const old = state.meshes.pop();
    snakeGroup.remove(old);
  } else {
    setScore(state.score + 1);
    placeFood();
  }
}

const DIRS = {
  ArrowUp: { x: 0, z: -1 },
  ArrowDown: { x: 0, z: 1 },
  ArrowLeft: { x: -1, z: 0 },
  ArrowRight: { x: 1, z: 0 },
  KeyW: { x: 0, z: -1 },
  KeyS: { x: 0, z: 1 },
  KeyA: { x: -1, z: 0 },
  KeyD: { x: 1, z: 0 },
};

window.addEventListener("keydown", (e) => {
  if (e.code === "Enter" || e.code === "Space") {
    if (!gameOverEl.classList.contains("hidden") || !overlay.classList.contains("hidden")) {
      e.preventDefault();
      startGame();
      return;
    }
  }
  const d = DIRS[e.code];
  if (!d) return;
  e.preventDefault();
  if (d.x === -state.dir.x && d.z === -state.dir.z) return;
  state.pendingDir = d;
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", startGame);

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const t = performance.now();
  if (state.running && t - state.lastTick >= TICK_MS) {
    state.lastTick = t;
    tick();
  }

  const e = clock.getElapsedTime();
  foodMesh.position.y = 0.22 + Math.sin(e * 4) * 0.02;
  if (foodMesh.userData.tail) {
    foodMesh.userData.tail.rotation.y = Math.sin(e * 5.5) * 0.5;
  }
  if (foodMesh.userData.body) {
    const breath = 1 + Math.sin(e * 3) * 0.05;
    foodMesh.userData.body.scale.set(1.6, 0.85 * breath, 0.95);
  }
  foodLight.intensity = 0.5 + Math.sin(e * 4) * 0.12;

  const head = state.meshes[0];
  if (head && head.userData && head.userData.tongue) {
    const flickPhase = (e * 2.2) % 1;
    const flick = flickPhase < 0.35 ? Math.sin(flickPhase / 0.35 * Math.PI) : 0;
    head.userData.tongue.scale.x = 0.4 + flick * 1.1;
    head.userData.tongue.visible = flick > 0.05;
  }

  renderer.render(scene, camera);
}
animate();
