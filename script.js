const worlds = [
  { name: "Aurora Wilds", description: "A quiet northern forest beneath dancing ribbons of light.", palette: "aurora", object: "forest" },
  { name: "Pink Horizon", description: "Soft peaks floating in a candy-colored afternoon sky.", palette: "candy", object: "crystal" },
  { name: "Blue Current", description: "An endless ocean where tiny islands drift and glow.", palette: "ocean", object: "island" },
  { name: "Sunset Mesa", description: "Warm clay ridges warmed by the last light of day.", palette: "sunset", object: "mesa" },
  { name: "Silver Moon", description: "A peaceful lunar garden made for midnight wandering.", palette: "moon", object: "moon" },
  { name: "Moss Hollow", description: "A hidden green valley filled with tiny wildflowers.", palette: "moss", object: "forest" }
];

const paletteStyles = {
  aurora: ["#b9c8a4", "#dfe7d1", "#9aaa70", "#71856e", "#edf0a7"],
  candy: ["#d8b4c3", "#f1cad5", "#dc9db3", "#9a789f", "#ffd89b"],
  ocean: ["#82b4b7", "#c8ded8", "#70a1a0", "#456f84", "#e7df9a"],
  sunset: ["#dfaa7e", "#f2d2a7", "#c98267", "#925f58", "#ffd16e"],
  moon: ["#929aab", "#c8ccd6", "#747b91", "#52596d", "#eef2c5"],
  moss: ["#9bb08b", "#d9dfb7", "#7f986b", "#58735a", "#dfe89a"]
};

let currentWorld = 0;
let activeTool = "sparkle";

const scene = document.getElementById("scene");
const title = document.getElementById("worldTitle");
const description = document.getElementById("worldDescription");
const number = document.getElementById("worldNumber");
const dots = document.getElementById("worldDots");
const creator = document.getElementById("creator");
const galleryGrid = document.getElementById("galleryGrid");

function createStars() {
  const stars = document.getElementById("stars");
  stars.innerHTML = "";
  for (let i = 0; i < 38; i++) {
    const star = document.createElement("span");
    star.className = "star";
    star.style.left = `${Math.random() * 100}%`;
    star.style.top = `${Math.random() * 48}%`;
    star.style.animationDelay = `${Math.random() * 2}s`;
    stars.appendChild(star);
  }
}

function renderDots() {
  dots.innerHTML = worlds.map((world, index) =>
    `<button class="world-dot ${index === currentWorld ? "active" : ""}" data-index="${index}" aria-label="Open ${world.name}"></button>`
  ).join("");
  dots.querySelectorAll(".world-dot").forEach(dot => {
    dot.addEventListener("click", () => showWorld(Number(dot.dataset.index)));
  });
}

function showWorld(index) {
  currentWorld = (index + worlds.length) % worlds.length;
  const world = worlds[currentWorld];
  title.textContent = world.name;
  description.textContent = world.description;
  number.textContent = String(currentWorld + 1).padStart(2, "0");
  const colors = paletteStyles[world.palette] || paletteStyles.aurora;
  scene.style.background = `linear-gradient(${colors[0]} 0%, ${colors[1]} 58%, ${colors[2]} 58%)`;
  scene.querySelector(".mountain-back").style.background = colors[3];
  scene.querySelector(".mountain-front").style.background = colors[3];
  scene.querySelector(".land").style.background = colors[2];
  scene.querySelector(".sun").style.background = colors[4];
  scene.querySelector(".world-object").style.background = world.palette === "ocean"
    ? "radial-gradient(circle at 50% 35%, #a7d0bc 0 8%, transparent 9%), #557f78"
    : world.palette === "sunset"
      ? "radial-gradient(circle at 50% 35%, #e6b66d 0 8%, transparent 9%), #8d6252"
      : `radial-gradient(circle at 50% 38%, ${colors[4]} 0 8%, transparent 9%), ${colors[3]}`;
  renderDots();
}

document.getElementById("previousWorld").addEventListener("click", () => showWorld(currentWorld - 1));
document.getElementById("nextWorld").addEventListener("click", () => showWorld(currentWorld + 1));

document.querySelectorAll(".tool").forEach(tool => {
  tool.addEventListener("click", () => {
    activeTool = tool.dataset.tool;
    document.querySelectorAll(".tool").forEach(item => item.classList.remove("active"));
    tool.classList.add("active");
  });
});

scene.addEventListener("pointerdown", event => {
  if (event.target.closest(".scene-tools")) return;
  const rect = scene.getBoundingClientRect();
  const effect = document.createElement("span");
  effect.className = `effect effect-${activeTool}`;
  if (activeTool === "sparkle") effect.textContent = "✦";
  if (activeTool === "flower") effect.textContent = "✿";
  effect.style.left = `${event.clientX - rect.left}px`;
  effect.style.top = `${event.clientY - rect.top}px`;
  scene.appendChild(effect);
  setTimeout(() => effect.remove(), 2100);
});

const navLinks = document.querySelectorAll(".nav-link");
const worldView = document.getElementById("worldView");
const galleryView = document.getElementById("galleryView");
const raceView = document.getElementById("raceView");
navLinks.forEach(link => {
  link.addEventListener("click", () => {
    navLinks.forEach(item => item.classList.remove("active"));
    link.classList.add("active");
    const showingGallery = link.dataset.view === "gallery";
    const showingRace = link.dataset.view === "race";
    worldView.classList.toggle("hidden", showingGallery);
    galleryView.classList.toggle("hidden", !showingGallery);
    raceView.classList.toggle("hidden", !showingRace);
    if (!showingRace && race.state === "running") pauseRace();
  });
});

const raceCanvas = document.getElementById("raceCanvas");
const raceContext = raceCanvas.getContext("2d");
const raceOverlay = document.getElementById("raceOverlay");
const raceOverlayEyebrow = document.getElementById("raceOverlayEyebrow");
const raceOverlayTitle = document.getElementById("raceOverlayTitle");
const raceOverlayText = document.getElementById("raceOverlayText");
const raceOverlayButton = document.getElementById("raceOverlayButton");
const racePauseButton = document.getElementById("racePause");
const raceStats = {
  score: document.getElementById("raceScore"),
  best: document.getElementById("raceBest"),
  coins: document.getElementById("raceCoins"),
  speed: document.getElementById("raceSpeed"),
  lives: document.getElementById("raceLives")
};
const raceRoad = { left: 174, width: 372, laneWidth: 124, playerY: 354 };
const laneCenter = lane => raceRoad.left + raceRoad.laneWidth * (lane + 0.5);

function loadRaceBest() {
  try {
    const best = Number(localStorage.getItem("doodle-race-best"));
    return Number.isFinite(best) && best > 0 ? best : 0;
  } catch {
    return 0;
  }
}

const race = {
  state: "ready",
  lane: 1,
  playerX: laneCenter(1),
  hazards: [],
  pickups: [],
  distance: 0,
  coins: 0,
  speed: 250,
  roadOffset: 0,
  hazardTimer: 1.2,
  pickupTimer: 1.4,
  lastFrame: 0,
  best: loadRaceBest(),
  lives: 3,
  invulnerable: 0,
  firstHazard: true
};

function raceScore() {
  return Math.floor(race.distance / 8) + race.coins * 25;
}

function updateRaceStats() {
  raceStats.score.textContent = raceScore().toLocaleString();
  raceStats.best.textContent = race.best.toLocaleString();
  raceStats.coins.textContent = String(race.coins);
  raceStats.speed.textContent = `${(race.speed / 250).toFixed(1)}x`;
  raceStats.lives.textContent = String(race.lives);
}

function showRaceOverlay(eyebrow, titleText, descriptionText, buttonText) {
  raceOverlayEyebrow.textContent = eyebrow;
  raceOverlayTitle.textContent = titleText;
  raceOverlayText.textContent = descriptionText;
  raceOverlayButton.textContent = buttonText;
  raceOverlay.classList.remove("hidden");
}

function startRace() {
  race.state = "running";
  race.lane = 1;
  race.playerX = laneCenter(1);
  race.hazards = [];
  race.pickups = [];
  race.distance = 0;
  race.coins = 0;
  race.speed = 250;
  race.roadOffset = 0;
  race.hazardTimer = 1.2;
  race.pickupTimer = 1.4;
  race.lastFrame = 0;
  race.lives = 3;
  race.invulnerable = 0;
  race.firstHazard = true;
  raceOverlay.classList.add("hidden");
  racePauseButton.disabled = false;
  racePauseButton.textContent = "Pause";
  updateRaceStats();
  drawRace();
  requestAnimationFrame(runRaceFrame);
}

function pauseRace() {
  if (race.state !== "running") return;
  race.state = "paused";
  racePauseButton.textContent = "Resume";
  showRaceOverlay("PIT STOP", "Take a breather.", "Your roadster is waiting right where you left it.", "Resume race");
}

function resumeRace() {
  if (race.state !== "paused") return;
  race.state = "running";
  race.lastFrame = 0;
  raceOverlay.classList.add("hidden");
  racePauseButton.textContent = "Pause";
  requestAnimationFrame(runRaceFrame);
}

function endRace() {
  race.state = "over";
  racePauseButton.disabled = true;
  const score = raceScore();
  if (score > race.best) {
    race.best = score;
    try {
      localStorage.setItem("doodle-race-best", String(race.best));
    } catch {
      // The current race remains playable if browser storage is unavailable.
    }
  }
  updateRaceStats();
  showRaceOverlay("NICE DRIVE", `You scored ${score.toLocaleString()}.`, `${race.coins} stardust collected. Ready to take another lap?`, "Race again");
}

function steer(direction) {
  if (race.state !== "running") return;
  race.lane = Math.max(0, Math.min(2, race.lane + direction));
}

function runRaceFrame(timestamp) {
  if (race.state !== "running") return;
  const delta = race.lastFrame ? Math.min((timestamp - race.lastFrame) / 1000, 0.05) : 0;
  race.lastFrame = timestamp;
  updateRace(delta);
  drawRace();
  if (race.state === "running") requestAnimationFrame(runRaceFrame);
}

function updateRace(delta) {
  race.distance += race.speed * delta;
  race.speed = 250 + Math.min(race.distance * 0.045, 180);
  race.roadOffset = (race.roadOffset + race.speed * delta) % 72;
  race.playerX += (laneCenter(race.lane) - race.playerX) * Math.min(1, delta * 12);
  race.invulnerable = Math.max(0, race.invulnerable - delta);
  race.hazardTimer -= delta;
  race.pickupTimer -= delta;

  if (race.hazardTimer <= 0) {
    const lane = race.firstHazard
      ? (Math.random() < 0.5 ? 0 : 2)
      : Math.floor(Math.random() * 3);
    race.firstHazard = false;
    const colors = ["#f58b74", "#7ac7d2", "#e5bd70", "#b39add"];
    race.hazards.push({ x: laneCenter(lane), y: -56, color: colors[Math.floor(Math.random() * colors.length)] });
    race.hazardTimer = Math.max(0.82, 1.28 - (race.speed - 250) / 1700) + Math.random() * 0.38;
  }
  if (race.pickupTimer <= 0) {
    race.pickups.push({ x: laneCenter(Math.floor(Math.random() * 3)), y: -24, pulse: Math.random() * Math.PI * 2 });
    race.pickupTimer = 1.25 + Math.random() * 0.9;
  }

  race.hazards.forEach(car => { car.y += race.speed * delta; });
  race.pickups.forEach(pickup => {
    pickup.y += race.speed * delta;
    pickup.pulse += delta * 5;
  });

  if (race.invulnerable === 0) {
    const collision = race.hazards.find(car =>
      Math.abs(car.x - race.playerX) < 43 && Math.abs(car.y - raceRoad.playerY) < 48
    );
    if (collision) {
      race.hazards = race.hazards.filter(car => car !== collision);
      race.lives -= 1;
      race.invulnerable = 1.5;
      if (race.lives === 0) {
        endRace();
        return;
      }
    }
  }

  const collected = race.pickups.filter(pickup =>
    Math.abs(pickup.x - race.playerX) < 42 && Math.abs(pickup.y - raceRoad.playerY) < 34
  );
  race.coins += collected.length;
  race.hazards = race.hazards.filter(car => car.y < raceCanvas.height + 70);
  race.pickups = race.pickups.filter(pickup => pickup.y < raceCanvas.height + 30);
  updateRaceStats();
}

function drawRoundedRect(context, x, y, width, height, radius) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.lineTo(x + width - radius, y);
  context.quadraticCurveTo(x + width, y, x + width, y + radius);
  context.lineTo(x + width, y + height - radius);
  context.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  context.lineTo(x + radius, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - radius);
  context.lineTo(x, y + radius);
  context.quadraticCurveTo(x, y, x + radius, y);
  context.closePath();
}

function drawCar(x, y, color, isPlayer) {
  const context = raceContext;
  context.save();
  context.translate(x, y);
  context.fillStyle = "rgba(0, 0, 0, 0.34)";
  context.beginPath();
  context.ellipse(0, 22, 28, 12, 0, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#101517";
  drawRoundedRect(context, -23, -25, 9, 20, 4);
  context.fill();
  drawRoundedRect(context, 14, -25, 9, 20, 4);
  context.fill();
  drawRoundedRect(context, -23, 8, 9, 20, 4);
  context.fill();
  drawRoundedRect(context, 14, 8, 9, 20, 4);
  context.fill();

  const body = context.createLinearGradient(-22, 0, 22, 0);
  body.addColorStop(0, color);
  body.addColorStop(0.5, isPlayer ? "#e5f8c5" : "#ffffff");
  body.addColorStop(1, color);
  context.fillStyle = body;
  context.shadowColor = isPlayer ? "rgba(181, 237, 130, 0.45)" : "rgba(0, 0, 0, 0.25)";
  context.shadowBlur = isPlayer ? 16 : 6;
  drawRoundedRect(context, -20, -32, 40, 64, 11);
  context.fill();
  context.shadowBlur = 0;
  context.fillStyle = isPlayer ? "#355148" : "#334247";
  drawRoundedRect(context, -14, -17, 28, 24, 7);
  context.fill();
  context.fillStyle = "rgba(211, 240, 231, 0.82)";
  drawRoundedRect(context, -12, -14, 24, 10, 4);
  context.fill();
  context.fillStyle = isPlayer ? "#f8f2bf" : "#ffd8a1";
  context.fillRect(-14, -29, 7, 3);
  context.fillRect(7, -29, 7, 3);
  context.restore();
}

function drawRace() {
  const context = raceContext;
  const width = raceCanvas.width;
  const height = raceCanvas.height;
  context.clearRect(0, 0, width, height);

  const background = context.createLinearGradient(0, 0, 0, height);
  background.addColorStop(0, "#1c3938");
  background.addColorStop(1, "#101b20");
  context.fillStyle = background;
  context.fillRect(0, 0, width, height);

  for (let index = 0; index < 19; index++) {
    const y = (index * 37 + race.roadOffset * 0.22) % (height + 30) - 15;
    const leftWidth = 28 + (index * 17) % 64;
    const rightWidth = 30 + (index * 23) % 72;
    context.fillStyle = index % 2 ? "#29413a" : "#233832";
    context.fillRect(0, y, raceRoad.left - 10, 24);
    context.fillRect(raceRoad.left + raceRoad.width + 10, y, width, 24);
    context.fillStyle = "rgba(226, 205, 137, 0.48)";
    context.fillRect(raceRoad.left - 42 - leftWidth / 2, y + 6, 3, 3);
    context.fillRect(raceRoad.left + raceRoad.width + 40 + rightWidth / 2, y + 14, 3, 3);
  }

  context.fillStyle = "#d4bd78";
  context.fillRect(raceRoad.left - 7, 0, 7, height);
  context.fillRect(raceRoad.left + raceRoad.width, 0, 7, height);
  context.fillStyle = "#293238";
  context.fillRect(raceRoad.left, 0, raceRoad.width, height);
  context.fillStyle = "#323d41";
  context.fillRect(raceRoad.left + 5, 0, raceRoad.width - 10, height);

  context.fillStyle = "rgba(237, 239, 211, 0.68)";
  for (let lane = 1; lane < 3; lane++) {
    const x = raceRoad.left + raceRoad.laneWidth * lane - 2;
    for (let y = race.roadOffset - 72; y < height; y += 72) {
      context.fillRect(x, y, 4, 36);
    }
  }

  race.pickups.forEach(pickup => {
    const glow = 10 + Math.sin(pickup.pulse) * 3;
    context.save();
    context.shadowColor = "#ffe58a";
    context.shadowBlur = glow;
    context.fillStyle = "#ffd76b";
    context.beginPath();
    context.arc(pickup.x, pickup.y, 11, 0, Math.PI * 2);
    context.fill();
    context.shadowBlur = 0;
    context.fillStyle = "#fff8d5";
    context.font = "bold 15px sans-serif";
    context.textAlign = "center";
    context.fillText("+", pickup.x, pickup.y + 5);
    context.restore();
  });

  race.hazards.forEach(car => drawCar(car.x, car.y, car.color, false));
  if (race.invulnerable === 0 || Math.floor(race.invulnerable * 12) % 2 === 0) {
    drawCar(race.playerX, raceRoad.playerY, "#b8e889", true);
  }
}

raceOverlayButton.addEventListener("click", () => {
  if (race.state === "paused") resumeRace();
  else startRace();
});
racePauseButton.addEventListener("click", () => {
  if (race.state === "running") pauseRace();
  else if (race.state === "paused") resumeRace();
});
document.getElementById("steerLeft").addEventListener("click", () => steer(-1));
document.getElementById("steerRight").addEventListener("click", () => steer(1));
window.addEventListener("keydown", event => {
  if (raceView.classList.contains("hidden")) return;
  if (event.code === "Space") {
    event.preventDefault();
    if (race.state === "running") pauseRace();
    else if (race.state === "paused") resumeRace();
    return;
  }
  if (event.repeat) return;
  if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") {
    event.preventDefault();
    steer(-1);
  } else if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") {
    event.preventDefault();
    steer(1);
  }
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && race.state === "running") pauseRace();
});
updateRaceStats();
drawRace();

function openCreator() { creator.showModal(); }
document.getElementById("openCreator").addEventListener("click", openCreator);
document.getElementById("openCreatorGallery").addEventListener("click", openCreator);
document.getElementById("closeCreator").addEventListener("click", () => creator.close());

function loadCustomWorlds() {
  try { return JSON.parse(localStorage.getItem("doodle-worlds") || "[]"); }
  catch { return []; }
}

function saveCustomWorld(world) {
  const customWorlds = loadCustomWorlds();
  customWorlds.unshift(world);
  localStorage.setItem("doodle-worlds", JSON.stringify(customWorlds));
}

function renderGallery() {
  const customWorlds = loadCustomWorlds();
  galleryGrid.innerHTML = "";
  worlds.slice(0, 5).forEach(world => galleryGrid.appendChild(createGalleryCard(world)));
  customWorlds.forEach(world => galleryGrid.appendChild(createGalleryCard(world)));
}

function createGalleryCard(world) {
  const card = document.createElement("button");
  card.className = "gallery-card";
  const colors = paletteStyles[world.palette] || paletteStyles.aurora;
  card.style.background = `linear-gradient(145deg, ${colors[3]}, ${colors[1]})`;
  card.innerHTML = `<span class="mini-world"></span><strong>${escapeHTML(world.name)}</strong>`;
  card.addEventListener("click", () => {
    const index = worlds.findIndex(item => item.name === world.name);
    if (index >= 0) showWorld(index);
    else {
      worlds.push({ name: world.name, description: "A world you imagined and brought to life.", palette: world.palette, object: "custom" });
      showWorld(worlds.length - 1);
    }
    document.querySelector('[data-view="world"]').click();
  });
  return card;
}

function escapeHTML(value) {
  const element = document.createElement("span");
  element.textContent = value;
  return element.innerHTML;
}

document.getElementById("creatorForm").addEventListener("submit", event => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = new FormData(form);
  const name = data.get("name").trim();
  if (!name) return;
  const world = {
    name,
    palette: data.get("palette"),
    tools: data.getAll("tools")
  };
  saveCustomWorld(world);
  worlds.push({ name, description: "A world you imagined and brought to life.", palette: world.palette, object: "custom" });
  showWorld(worlds.length - 1);
  renderGallery();
  creator.close();
  form.reset();
  document.querySelector('[data-view="world"]').click();
});

loadCustomWorlds().forEach(world => {
  worlds.push({ name: world.name, description: "A world you imagined and brought to life.", palette: world.palette, object: "custom" });
});
createStars();
renderDots();
renderGallery();
showWorld(0);

