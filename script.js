const timers = {};
let currentBoss = "xianren"; // 預設是仙人娃娃

document.addEventListener("DOMContentLoaded", () => {
  const input = document.getElementById("channelInput");

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      startTimer();
    }
  });

  // 預設選中仙人娃娃
  setBossType("xianren");
});

function setBossType(type) {
  currentBoss = type;

  document.getElementById("btn-xianren").classList.remove("selected");
  document.getElementById("btn-balrog").classList.remove("selected");

  if (type === "xianren") {
    document.getElementById("btn-xianren").classList.add("selected");
  } else if (type === "balrog") {
    document.getElementById("btn-balrog").classList.add("selected");
  }
}

function startTimer() {
  const input = document.getElementById("channelInput");
  const channel = parseInt(input.value);

  if (isNaN(channel) || channel < 1 || channel > 5000) {
    alert("請輸入 1~5000 的頻道號碼");
    return;
  }

  const key = `${channel}-${currentBoss}`;
  if (timers[key]) {
    alert(`頻道 ${channel} 已存在 (${currentBoss})`);
    return;
  }

  let duration = 3 * 60 * 60; // 3 小時
  if (currentBoss === "balrog") {
    duration = 9 * 60 * 60; // 9 小時
  }

  const now = new Date();
  const endTime = new Date(now.getTime() + duration * 1000);

  timers[key] = { channel, endTime, boss: currentBoss };

  createTimerBox(channel, currentBoss);
  updateTimer(key);

  input.value = ""; // 輸入後清空欄位
}

function createTimerBox(channel, boss) {
  const key = `${channel}-${boss}`;
  const container = document.getElementById("timers");

  const box = document.createElement("div");
  box.className = "timer-box";
  box.id = `box-${key}`;

  const bossLabel = boss === "xianren" ? "仙人娃娃" : "巴洛古";

  box.innerHTML = `
    <h3 id="title-${key}">頻道 ${channel}</h3>
    <p><strong>${bossLabel}</strong></p>
    <p id="time-${key}">計算中...</p>
    <button onclick="add60Seconds('${key}')">加速 60 秒</button>
    <button onclick="deleteTimer('${key}')">刪除</button>
  `;

  box.addEventListener("click", () => {
    console.log(`你點了頻道 ${channel} - ${bossLabel}`);
  });

  container.appendChild(box);
}

function updateTimer(key) {
  const timer = timers[key];
  if (!timer) return;

  const now = new Date();
  const diff = Math.floor((timer.endTime - now) / 1000);

  const p = document.getElementById(`time-${key}`);
  const box = document.getElementById(`box-${key}`);

  if (!p || !box) return;

  box.classList.remove("yellow", "red");

  if (diff <= 0) {
    p.textContent = "⏰ 已到時間";
    box.classList.add("red");
    return;
  }

  // 黃色：最早可能重生點
  let earlyRespawn = 0;
  if (timer.boss === "xianren") {
    earlyRespawn = 3 * 60 * 60 - (2 * 60 + 38) * 60; // 22 分鐘
    if (diff <= earlyRespawn) box.classList.add("yellow");
  } else if (timer.boss === "balrog") {
    earlyRespawn = 9 * 60 * 60 - (6 * 60 + 45) * 60; // 2 小時15分
    if (diff <= earlyRespawn) box.classList.add("yellow");
  }

  if (diff <= 60) {
    box.classList.remove("yellow");
    box.classList.add("red");
  }

  p.textContent = `剩餘：${formatTime(diff)}`;
  setTimeout(() => updateTimer(key), 1000);
}

function formatTime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${h}時 ${m}分 ${s}秒`;
}

function add60Seconds(key) {
  if (timers[key]) {
    timers[key].endTime = new Date(timers[key].endTime.getTime() - 60 * 1000);
    updateTimer(key);
  }
}

function deleteTimer(key) {
  delete timers[key];
  const box = document.getElementById(`box-${key}`);
  if (box) box.remove();
}

function decreaseAllChannels() {
  const updatedTimers = {};
  const oldKeys = Object.keys(timers);

  // 先把所有舊視窗刪除
  for (const key of oldKeys) {
    const box = document.getElementById(`box-${key}`);
    if (box) box.remove();
  }

  // 減頻道號碼並更新資料
  for (const key of oldKeys) {
    const { channel, endTime, boss } = timers[key];
    const newChannel = channel - 1;

    if (newChannel < 1) continue;

    const newKey = `${newChannel}-${boss}`;
    updatedTimers[newKey] = { channel: newChannel, endTime, boss };
  }

  // 清空原 timers 物件，並用更新後的取代
  for (const k in timers) {
    delete timers[k];
  }
  Object.assign(timers, updatedTimers);

  // 重新建立視窗跟倒數
  for (const key in timers) {
    createTimerBox(timers[key].channel, timers[key].boss);
    updateTimer(key);
  }
}
