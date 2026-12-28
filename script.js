const symbols = ["🍒", "🍋", "🍊", "🔔", "⭐", "7️⃣"];
const payouts = {
  "🍒": 30,
  "🍋": 40,
  "🍊": 50,
  "🔔": 80,
  "⭐": 120,
  "7️⃣": 250,
};

const BET = 10;
let coins = 100;
let spinning = false;

const coinsEl = document.getElementById("coins");
const messageEl = document.getElementById("message");
const spinBtn = document.getElementById("spinBtn");
const reelEls = [
  document.getElementById("reel1"),
  document.getElementById("reel2"),
  document.getElementById("reel3"),
];

function pickSymbol() {
  return symbols[Math.floor(Math.random() * symbols.length)];
}

function updateUI() {
  coinsEl.textContent = coins;
  spinBtn.disabled = spinning || coins < BET;
}

function spinReel(reelEl, durationMs) {
  return new Promise((resolve) => {
    const timer = setInterval(() => {
      reelEl.textContent = pickSymbol();
    }, 70);

    setTimeout(() => {
      clearInterval(timer);
      const finalSymbol = pickSymbol();
      reelEl.textContent = finalSymbol;
      resolve(finalSymbol);
    }, durationMs);
  });
}

spinBtn.addEventListener("click", async () => {
  if (spinning || coins < BET) return;

  spinning = true;
  coins -= BET;
  messageEl.textContent = "릴이 돌아가는 중...";
  updateUI();

  // 릴이 왼쪽부터 차례대로 멈추도록 시간차를 둡니다.
  const results = await Promise.all([
    spinReel(reelEls[0], 700),
    spinReel(reelEls[1], 1100),
    spinReel(reelEls[2], 1500),
  ]);

  const [a, b, c] = results;
  if (a === b && b === c) {
    const reward = payouts[a];
    coins += reward;
    messageEl.textContent = `${a} 3개 일치! +${reward}코인 획득`;
  } else if (a === b || b === c || a === c) {
    coins += 15;
    messageEl.textContent = "2개 일치! +15코인 획득";
  } else {
    messageEl.textContent = coins < BET ? "코인이 부족합니다. 새로고침하면 초기화됩니다." : "아쉽네요! 다시 돌려보세요.";
  }

  spinning = false;
  updateUI();
});

updateUI();
