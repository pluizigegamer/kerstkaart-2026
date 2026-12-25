const snowCanvas = document.getElementById("snow");
const ctx = snowCanvas.getContext("2d");
const giftButton = document.getElementById("giftButton");
const modal = document.getElementById("modal");
const toastButton = document.getElementById("toastButton");
const toast = document.getElementById("toast");
const soundButton = document.getElementById("soundButton");
const soundIcon = document.getElementById("soundIcon");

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

  const count = Math.min(120, Math.floor(width / 8));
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

function openModal() {
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  playChime();
  launchConfetti();
}

function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

giftButton.addEventListener("click", openModal);
modal.querySelectorAll("[data-close]").forEach((element) => element.addEventListener("click", closeModal));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeModal();
});

let toastTimer;
toastButton.addEventListener("click", () => {
  closeModal();
  launchConfetti(180);
  toast.textContent = "Op jullie: fijne feestdagen & een geweldige 2027! 🥂";
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 4200);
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

window.addEventListener("resize", resizeSnow);

const cinematicWorld = document.querySelector(".cinematic-world");
function updateParallax(clientX, clientY) {
  if (!cinematicWorld) return;
  const horizontal = (clientX / window.innerWidth - 0.5) * 18;
  const vertical = (clientY / window.innerHeight - 0.5) * 12;
  cinematicWorld.style.setProperty("--mx", `${-horizontal}px`);
  cinematicWorld.style.setProperty("--my", `${-vertical}px`);
}

window.addEventListener("pointermove", (event) => updateParallax(event.clientX, event.clientY));
window.addEventListener("deviceorientation", (event) => {
  if (event.gamma == null || event.beta == null) return;
  updateParallax(window.innerWidth / 2 + event.gamma * 5, window.innerHeight / 2 + event.beta * 5);
});

resizeSnow();
animateSnow();
