let multiplier = 1;
let crashPoint = 0;
let startTime = 0;
let running = false;
let cashedOut = false;
let hasBet = false;
let betPlaced = false;

let balance = 10.00;
let betAmount = 1;
let history = [1.30, 1.70, 20.74];

let trailPoints = [];

// Elementi DOM
const sky = document.querySelector(".sky");
const planeWrapper = document.getElementById("planeWrapper");
const planeImg = document.getElementById("plane");

const multiplierEl = document.getElementById("floatingMultiplier");
const startBtn = document.getElementById("startBtn");
const cashoutBtn = document.getElementById("cashoutBtn");
const statusEl = document.getElementById("status");

const balanceEl = document.getElementById("balance");
const historyBar = document.getElementById("historyBar");

const canvas = document.getElementById("trailCanvas");
const ctx = canvas.getContext("2d");

const betButtons = document.querySelectorAll(".bet-btn");
const timerBar = document.getElementById("timerBar");

// =====================
// AGGIORNAMENTO INTERFACCIA
// =====================
function updateBalance() {
  balanceEl.textContent = balance.toFixed(2) + "€";
}

function updateCashoutButton() {
  if (running && hasBet && !cashedOut) {
    const potentialWin = (betAmount * multiplier).toFixed(2);
    cashoutBtn.textContent = `CASH OUT\n${potentialWin}€`;
  } else {
    cashoutBtn.textContent = 'CASH OUT';
  }
}

// =====================
// CRONOLOGIA ROUND
// =====================
function addHistory(v) {
  history.unshift(v);
  if (history.length > 10) history.pop();

  historyBar.innerHTML = "";

  history.forEach(x => {
    const el = document.createElement("div");
    el.classList.add("history-item");

    if (x < 2) el.classList.add("history-low");
    else if (x <= 10) el.classList.add("history-mid");
    else el.classList.add("history-high");

    el.textContent = x.toFixed(2) + "x";
    historyBar.appendChild(el);
  });
}

// =====================
// GESTIONE DIMENSIONI CANVAS
// =====================
function resizeCanvas() {
  canvas.width = sky.clientWidth;
  canvas.height = sky.clientHeight;
}
window.addEventListener("resize", resizeCanvas);

// =====================
// GENERATORE DI CRASH
// =====================
function generateCrashPoint() {
  let r = Math.random();
  return Math.min(1 / (1 - r * 0.999), 1000);
}

// =====================
// TIMER PROSSIMO ROUND
// =====================
function startNextRoundCountdown() {
  trailPoints = [];
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const h = sky.clientHeight || 600;
  const planeH = 40;
  const startY = h - planeH;
  
  planeWrapper.style.transform = `translate(0px, ${startY}px)`;
  
  multiplierEl.textContent = "1.00x";
  multiplierEl.classList.remove("crashed");

  let total = 7;
  let timeLeft = total;
  timerBar.style.width = "100%";

  const interval = setInterval(() => {
    timeLeft -= 0.1;
    timerBar.style.width = (timeLeft / total) * 100 + "%";

    if (timeLeft <= 0) {
      clearInterval(interval);
      timerBar.style.width = "0%";
      startGame();
    }
  }, 100);
}

// =====================
// AVVIO DEL ROUND
// =====================
function startGame() {
  running = true;
  cashedOut = false;

  crashPoint = generateCrashPoint();
  startTime = performance.now();

  startBtn.disabled = true;
  cashoutBtn.disabled = !hasBet;

  requestAnimationFrame(loop);
}

// =====================
// MOTORE DI GIOCO (LOOP PRINCIPALE)
// =====================
function loop(now) {
  if (!running) return;

  const t = (now - startTime) / 1000;

  const growth = 0.06;
  multiplier = Math.exp(growth * t);
  multiplier = Math.max(1, Math.min(multiplier, 1000));
  multiplierEl.textContent = multiplier.toFixed(2) + "x";

  updateCashoutButton();

  const w = sky.clientWidth;
  const h = sky.clientHeight;
  const planeW = 65;
  const planeH = 40;

  let progressX = Math.min(t / 12, 0.99);
  let x = progressX * (w - planeW);

  let minY = h * 0.08;
  let maxY = h - planeH;

  let wave1 = Math.sin(t * 1.2) * 0.4;
  let wave2 = Math.cos(t * 0.6) * 0.3;
  let combinedWave = (wave1 + wave2 + 0.7) / 1.4;

  let intro = Math.min(t / 3, 1);

  let flightY = minY + (combinedWave * (maxY - minY));
  
  let y = maxY - (intro * (maxY - flightY));

  planeWrapper.style.transform = `translate(${x}px, ${y}px)`;

  const px = x + (planeW / 2);
  const py = y + (planeH / 2);
  trailPoints.push({ x: px, y: py });

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (trailPoints.length > 1) {
    ctx.beginPath();
    ctx.moveTo(trailPoints[0].x, h);
    for (let p of trailPoints) ctx.lineTo(p.x, p.y);
    ctx.lineTo(px, h);
    ctx.closePath();
    ctx.fillStyle = "rgba(235, 41, 61, 0.15)";
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(trailPoints[0].x, trailPoints[0].y);
    for (let p of trailPoints) ctx.lineTo(p.x, p.y);
    ctx.strokeStyle = "rgba(235, 41, 61, 0.85)";
    ctx.lineWidth = 4;
    ctx.stroke();
  }

  if (multiplier >= crashPoint) {
    endGame();
    return;
  }

  requestAnimationFrame(loop);
}

// =====================
// GESTIONE INCASSO
// =====================
function cashOut() {
  if (!running || cashedOut || !hasBet) return;

  cashedOut = true;
  const win = betAmount * multiplier;

  balance += win;
  updateBalance();

  statusEl.textContent = `💰 Hai incassato a ${multiplier.toFixed(2)}x`;
  cashoutBtn.disabled = true;
  cashoutBtn.textContent = 'CASH OUT';
}

// =====================
// FINE ROUND (ESPLOSIONE/VOLO VIA)
// =====================
function endGame() {
  running = false;

  addHistory(crashPoint);

  multiplierEl.textContent = crashPoint.toFixed(2) + "x";
  multiplierEl.classList.add("crashed");

  if (hasBet && !cashedOut) {
    statusEl.textContent = '❌ Aereo esploso - Puntata perduta';
  }

  hasBet = false;
  betPlaced = false;
  startBtn.disabled = false;
  cashoutBtn.disabled = true;
  cashoutBtn.textContent = 'CASH OUT';

  setTimeout(startNextRoundCountdown, 2000);
}

// =====================
// EVENTI PULSANTI
// =====================
startBtn.addEventListener("click", () => {
  if (betPlaced) return;
  
  hasBet = true;
  betPlaced = true;
  
  balance -= betAmount;
  updateBalance();
  
  startBtn.disabled = true;
  cashoutBtn.disabled = false;
  statusEl.textContent = "Scommessa piazzata - Puntata sottratta";
});

cashoutBtn.addEventListener("click", cashOut);

betButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    if (running) return;

    betAmount = Number(btn.dataset.bet);

    betButtons.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    statusEl.textContent = `Puntata selezionata: ${betAmount}€`;
  });
});

// =====================
// INIZIALIZZAZIONE ALL'AVVIO
// =====================
window.onload = () => {
  resizeCanvas();
  updateBalance();
  startNextRoundCountdown();
};
// =====================
// INIZIALIZZAZIONE ALL'AVVIO
// =====================
window.onload = () => {
  resizeCanvas();
  updateBalance();
  startNextRoundCountdown();
};

// =====================
// BOTTONE LOGOUT
// =====================
document.getElementById('logoutBtn').addEventListener('click', () => {
  // 1. Salva il saldo attuale (richiama la tua funzione esistente)
  if (typeof saveBalance === "function") {
    saveBalance();
  }
  
  // 2. Rimuove la sessione dell'utente corrente (NON elimina l'utente dal localStorage)
  localStorage.removeItem('currentUser');
  
  // 3. Reindirizza alla pagina di login
  window.location.href = 'login.html';
});