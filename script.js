const symbols = ["🍒", "🍋", "🍊", "🔔", "⭐", "7️⃣"];
const multipliers = {
  "🍒": 3,
  "🍋": 4,
  "🍊": 5,
  "🔔": 8,
  "⭐": 12,
  "7️⃣": 25,
};
const PAIR_MULTIPLIER = 1.5;
const START_COINS = 100;

let coins = START_COINS;
let bet = 10;
let spinning = false;
let soundOn = true;
let audioCtx = null;

const coinsEl = document.getElementById("coins");
const messageEl = document.getElementById("message");
const spinBtn = document.getElementById("spinBtn");
const resetBtn = document.getElementById("resetBtn");
const soundBtn = document.getElementById("soundBtn");
const paytableList = document.getElementById("paytableList");
const betBtns = Array.from(document.querySelectorAll(".bet-btn"));
const reelEls = [
  document.getElementById("reel1"),
  document.getElementById("reel2"),
  document.getElementById("reel3"),
];

function playTone(freq, durationSec, type = "sine", delaySec = 0) {
  if (!soundOn) return;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;

  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }

  const now = audioCtx.currentTime + delaySec;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + durationSec);
}

function playWinSound(isTriple) {
  const notes = isTriple ? [523, 659, 784, 1047] :;
  notes.forEach((n, idx) => playTone(n, 0.14, "triangle", idx * 0.08));
}

function pickSymbol() {
  return symbols[Math.floor(Math.random() * symbols.length)];
}

function renderPaytable() {
  const rows = [...symbols]
    .reverse()
    .map((s) => `<li><span>${s} ${s} ${s} (x${multipliers[s]})</span><strong>+${Math.round(bet * multipliers[s])}코인</strong></li>`);
  rows.push(`<li><span>아무 심볼 2개 일치 (x${PAIR_MULTIPLIER})</span><strong>+${Math.round(bet * PAIR_MULTIPLIER)}코인</strong></li>`);
  paytableList.innerHTML = rows.join("");
}

function updateUI() {
  coinsEl.textContent = coins;
  spinBtn.textContent = `돌리기 (${bet}코인)`;
  spinBtn.disabled = spinning || coins < bet;
  resetBtn.hidden = spinning || coins >= 5;

  betBtns.forEach((btn) => {
    const value = Number(btn.dataset.bet);
    btn.classList.toggle("active", value === bet);
    btn.disabled = spinning || value > coins;
  });

  renderPaytable();
}

function spinReel(reelEl, durationMs, stopPitch) {
  return new Promise((resolve) => {
    const timer = setInterval(() => {
      reelEl.textContent = pickSymbol();
    }, 70);

    setTimeout(() => {
      clearInterval(timer);
      const finalSymbol = pickSymbol();
      reelEl.textContent = finalSymbol;
      playTone(stopPitch, 0.09, "square");
      resolve(finalSymbol);
    }, durationMs);
  });
}

soundBtn.addEventListener("click", () => {
  soundOn = !soundOn;
  soundBtn.textContent = soundOn ? "소리 켜짐" : "소리 꺼짐";
  soundBtn.setAttribute("aria-pressed", String(soundOn));
});

betBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    if (spinning) return;
    bet = Number(btn.dataset.bet);
    playTone(420, 0.05, "sine");
    updateUI();
  });
});

resetBtn.addEventListener("click", () => {
  coins = START_COINS;
  bet = 10;
  messageEl.textContent = "코인이 100개로 초기화되었습니다.";
  playTone(523, 0.1, "triangle");
  updateUI();
});

spinBtn.addEventListener("click", async () => {
  if (spinning || coins < bet) return;

  spinning = true;
  coins -= bet;
  messageEl.textContent = "릴이 돌아가는 중...";
  playTone(260, 0.08, "sawtooth");
  updateUI();

  const results = await Promise.all([
    spinReel(reelEls[0], 700, 330),
    spinReel(reelEls[1], 1100, 392),
    spinReel(reelEls[2], 1500, 440),
  ]);

  const [a, b, c] = results;
  if (a === b && b === c) {
    const reward = Math.round(bet * multipliers[a]);
    coins += reward;
    messageEl.textContent = `${a} 3개 일치! +${reward}코인 획득`;
    playWinSound(true);
  } else if (a === b || b === c || a === c) {
    const reward = Math.round(bet * PAIR_MULTIPLIER);
    coins += reward;
    messageEl.textContent = `2개 일치! +${reward}코인 획득`;
    playWinSound(false);
  } else {
    messageEl.textContent =
      coins < 5
        ? "코인이 부족합니다. 아래 버튼으로 다시 시작하세요."
        : "아쉽네요! 다시 돌려보세요.";
    playTone(180, 0.16, "sawtooth");
  }

  spinning = false;
  updateUI();
});

updateUI();
