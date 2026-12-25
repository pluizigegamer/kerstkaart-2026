const snowCanvas = document.getElementById("snow");
const ctx = snowCanvas.getContext("2d");
const soundButton = document.getElementById("soundButton");
const soundIcon = document.getElementById("soundIcon");
const fireworksCanvas = document.getElementById("fireworks");
const fireworksCtx = fireworksCanvas.getContext("2d");
let fireworkWidth = 0;
let fireworkHeight = 0;
let fireworkParticles = [];
let pointerX = window.innerWidth / 2;
let pointerY = window.innerHeight / 2;

let width = 0;
let height = 0;
let flakes = [];
let soundEnabled = false;
let audioContext = null;

function resizeSnow() {
  width = window.innerWidth;
  height = window.innerHeight;
  const ratio = window.devicePixelRatio || 1;
  snowCanvas.width = width * ratio;
  snowCanvas.height = height * ratio;
  snowCanvas.style.width = `${width}px`;
  snowCanvas.style.height = `${height}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  const count = Math.min(520, Math.floor(width / 2.5));
  flakes = Array.from({ length: count }, () => createFlake(true));
}

function createFlake(randomY = false) {
  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : -12,
    radius: Math.random() * 2.2 + 0.6,
    speed: Math.random() * 0.75 + 0.25,
    drift: (Math.random() - 0.5) * 0.45,
    opacity: Math.random() * 0.5 + 0.25
  };
}

function resizeFireworks() {
  const ratio = window.devicePixelRatio || 1;
  fireworkWidth = window.innerWidth;
  fireworkHeight = window.innerHeight;
  fireworksCanvas.width = fireworkWidth * ratio;
  fireworksCanvas.height = fireworkHeight * ratio;
  fireworksCanvas.style.width = `${fireworkWidth}px`;
  fireworksCanvas.style.height = `${fireworkHeight}px`;
  fireworksCtx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function createBurst(x, y, colorOverride) {
  const colors = colorOverride ? [colorOverride] : ["#ffd98a", "#f1a6b5", "#a6d9cf", "#dfeaff", "#ffb36b"];
  const count = 70;
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.12;
    const speed = 2 + Math.random() * 5.5;
    fireworkParticles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      gravity: 0.035 + Math.random() * 0.025,
      drag: 0.985,
      life: 70 + Math.random() * 35,
      maxLife: 105,
      size: 1 + Math.random() * 2,
      color: colors[Math.floor(Math.random() * colors.length)],
      trail: Math.random() > 0.45
    });
  }
}

function animateFireworks() {
  fireworksCtx.clearRect(0, 0, fireworkWidth, fireworkHeight);
  for (let i = fireworkParticles.length - 1; i >= 0; i--) {
    const particle = fireworkParticles[i];
    particle.vx *= particle.drag;
    particle.vy *= particle.drag;
    particle.vy += particle.gravity;
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.life--;

    const alpha = Math.max(0, particle.life / particle.maxLife);
    fireworksCtx.beginPath();
    fireworksCtx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    fireworksCtx.fillStyle = particle.color;
    fireworksCtx.globalAlpha = alpha;
    fireworksCtx.fill();

    if (particle.trail) {
      fireworksCtx.beginPath();
      fireworksCtx.moveTo(particle.x, particle.y);
      fireworksCtx.lineTo(particle.x - particle.vx * 2.5, particle.y - particle.vy * 2.5);
      fireworksCtx.strokeStyle = particle.color;
      fireworksCtx.globalAlpha = alpha * 0.45;
      fireworksCtx.stroke();
    }

    if (particle.life <= 0) fireworkParticles.splice(i, 1);
  }
  fireworksCtx.globalAlpha = 1;
  requestAnimationFrame(animateFireworks);
}

function animateSnow() {
  ctx.clearRect(0, 0, width, height);
  for (let i = 0; i < flakes.length; i++) {
    const flake = flakes[i];
    flake.y += flake.speed;
    flake.x += flake.drift + Math.sin(flake.y * 0.01) * 0.08;

    if (flake.y > height + 12) flakes[i] = createFlake(false);
    if (flake.x > width + 12) flake.x = -12;
    if (flake.x < -12) flake.x = width + 12;

    ctx.beginPath();
    ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 252, 238, ${flake.opacity})`;
    ctx.fill();
  }
  requestAnimationFrame(animateSnow);
}

function playTone(frequency, delay = 0, duration = 0.18) {
  if (!soundEnabled) return;
  const start = audioContext.currentTime + delay;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(0.08, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.03);
}

function playChime() {
  [523.25, 659.25, 783.99, 1046.5].forEach((tone, index) => playTone(tone, index * 0.13, 0.32));
}

soundButton.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  soundButton.setAttribute("aria-pressed", String(soundEnabled));
  soundIcon.textContent = soundEnabled ? "♫" : "♪";
  if (soundEnabled) {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    playChime();
  }
});

function launchConfetti(amount = 90) {
  const colors = ["#b93232", "#d4ad62", "#f4edda", "#315d42", "#89a58b"];
  for (let i = 0; i < amount; i++) {
    const piece = document.createElement("span");
    piece.style.cssText = `
      position: fixed;
      z-index: 25;
      left: ${Math.random() * 100}vw;
      top: -20px;
      width: ${Math.random() * 8 + 5}px;
      height: ${Math.random() * 13 + 7}px;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      border-radius: ${Math.random() > 0.5 ? "50%" : "1px"};
      pointer-events: none;
      transform: rotate(${Math.random() * 360}deg);
    `;
    document.body.appendChild(piece);

    const duration = Math.random() * 1800 + 2200;
    const endX = (Math.random() - 0.5) * 260;
    const endY = window.innerHeight + 50;
    const spin = (Math.random() - 0.5) * 900;

    piece.animate([
      { transform: `translate(0, 0) rotate(0deg)`, opacity: 1 },
      { transform: `translate(${endX}px, ${endY}px) rotate(${spin}deg)`, opacity: 0.9 }
    ], { duration, easing: "cubic-bezier(.12,.58,.38,1)", fill: "forwards" });

    setTimeout(() => piece.remove(), duration + 100);
  }
}

window.addEventListener("resize", () => {
  resizeSnow();
  resizeFireworks();
});

const photoStage = document.querySelector(".photo-stage");
const moodButton = document.getElementById("moodButton");
const moodIcon = document.getElementById("moodIcon");

moodButton?.addEventListener("click", () => {
  const warm = photoStage.classList.toggle("warm");
  moodButton.setAttribute("aria-pressed", String(warm));
  moodIcon.textContent = warm ? "●" : "◐";
  playChime();
});

function updateParallax(clientX, clientY) {
  if (!photoStage) return;
  const x = (clientX / window.innerWidth - 0.5) * -12;
  const y = (clientY / window.innerHeight - 0.5) * -8;
  photoStage.style.setProperty("--pointer-x", `${x}px`);
  photoStage.style.setProperty("--pointer-y", `${y}px`);
}

window.addEventListener("pointermove", (event) => {
  pointerX = event.clientX;
  pointerY = event.clientY;
  updateParallax(event.clientX, event.clientY);
});

window.addEventListener("pointerdown", (event) => {
  if (event.target.closest("button")) return;
  createBurst(event.clientX, event.clientY);
  playTone(180 + Math.random() * 220, 0, 0.12);
});

window.addEventListener("deviceorientation", (event) => {
  if (event.gamma == null || event.beta == null) return;
  updateParallax(window.innerWidth / 2 + event.gamma * 5, window.innerHeight / 2 + event.beta * 5);
});

resizeSnow();
resizeFireworks();
animateSnow();
animateFireworks();

setInterval(() => {
  const x = fireworkWidth * (0.18 + Math.random() * 0.64);
  const y = fireworkHeight * (0.12 + Math.random() * 0.38);
  createBurst(x, y);
  if (Math.random() > 0.58) {
    setTimeout(() => createBurst(x + (Math.random() - 0.5) * 180, y + (Math.random() - 0.5) * 100), 260);
  }
}, 2200);
