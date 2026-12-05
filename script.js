// ── Elementos ─────────────────────────────────
const clock   = document.getElementById("clock");
const input   = document.getElementById("alarmTime");
const btnSet  = document.getElementById("btnSet");
const btnStop = document.getElementById("btnStop");
const status  = document.getElementById("status");

// ── Estado ────────────────────────────────────
let alarmTime  = null;
let alarmAudio = null;
let tickInterval = null;

// ── Relógio em tempo real ─────────────────────
function updateClock() {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, "0");
  const m = String(now.getMinutes()).padStart(2, "0");
  const s = String(now.getSeconds()).padStart(2, "0");
  clock.textContent = `${h}:${m}:${s}`;

  if (alarmTime && `${h}:${m}` === alarmTime && s === "00") {
    triggerAlarm();
  }
}

// ── Definir alarme ────────────────────────────
function setAlarm() {
  const value = input.value;
  if (!value) {
    setStatus("Escolha um horário antes de definir.", "");
    return;
  }

  alarmTime = value;
  btnSet.disabled  = true;
  btnStop.disabled = false;
  setStatus(`Alarme definido para ${value} ⏰`, "active");
}

// ── Disparar alarme ───────────────────────────
function triggerAlarm() {
  clock.classList.add("ringing");
  setStatus("🔔 Alarme disparando!", "ringing");
  btnStop.disabled = false;

  // Gera beep via Web Audio API (sem precisar de arquivo de áudio)
  const ctx = new (window.AudioContext || window.webkitAudioContext)();

  function beep() {
    const osc  = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = "sine";
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.4, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.4);
  }

  beep();
  alarmAudio = setInterval(beep, 600);
}

// ── Parar alarme ──────────────────────────────
function stopAlarm() {
  alarmTime = null;
  clearInterval(alarmAudio);
  alarmAudio = null;

  clock.classList.remove("ringing");
  input.value      = "";
  btnSet.disabled  = false;
  btnStop.disabled = true;
  setStatus("Alarme parado.", "");

  setTimeout(() => setStatus("Nenhum alarme definido", ""), 2000);
}

// ── Helpers ───────────────────────────────────
function setStatus(msg, className) {
  status.textContent = msg;
  status.className   = className;
}

// ── Eventos ───────────────────────────────────
btnSet.addEventListener("click", setAlarm);
btnStop.addEventListener("click", stopAlarm);

// ── Inicia relógio ────────────────────────────
updateClock();
tickInterval = setInterval(updateClock, 1000);
