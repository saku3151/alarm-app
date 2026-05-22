const alarms = [];

// ── 時計 ──────────────────────────────────────────
function tick() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const ss = String(now.getSeconds()).padStart(2, "0");
  document.getElementById("clock").textContent = `${hh}:${mm}:${ss}`;

  const days = ["日", "月", "火", "水", "木", "金", "土"];
  document.getElementById("date").textContent =
    `${now.getFullYear()}年${now.getMonth()+1}月${now.getDate()}日（${days[now.getDay()]}）`;

  checkAlarms(now);
}

setInterval(tick, 1000);
tick();

// ── アラームチェック ───────────────────────────────
function checkAlarms(now) {
  alarms.forEach((a) => {
    if (a.fired) return;
    if (now.getHours() === a.h && now.getMinutes() === a.m && now.getSeconds() === 0) {
      a.fired = true;
      playBeep();
      showModal(`${String(a.h).padStart(2,"0")}:${String(a.m).padStart(2,"0")}`);
      renderList();
    }
  });
}

// ── アラームセット ────────────────────────────────
function setAlarm() {
  const h = parseInt(document.getElementById("hour").value);
  const m = parseInt(document.getElementById("minute").value);

  if (isNaN(h) || isNaN(m) || h < 0 || h > 23 || m < 0 || m > 59) {
    alert("正しい時刻を入力してください。");
    return;
  }

  alarms.push({ h, m, fired: false });
  alarms.sort((a, b) => a.h * 60 + a.m - (b.h * 60 + b.m));
  renderList();
}

// ── 一覧描画 ──────────────────────────────────────
function renderList() {
  const list = document.getElementById("alarm-list");
  list.innerHTML = "";
  alarms.forEach((a, i) => {
    const time = `${String(a.h).padStart(2,"0")}:${String(a.m).padStart(2,"0")}`;
    const card = document.createElement("div");
    card.className = "alarm-card";
    card.innerHTML = `
      <div class="alarm-dot ${a.fired ? "fired" : ""}"></div>
      <div class="alarm-time">${time}</div>
      <div class="alarm-status ${a.fired ? "fired" : ""}">${a.fired ? "済" : "待機中"}</div>
      <button class="delete-btn" onclick="deleteAlarm(${i})">削除</button>
    `;
    list.appendChild(card);
  });
}

function deleteAlarm(i) {
  alarms.splice(i, 1);
  renderList();
}

// ── モーダル ──────────────────────────────────────
function showModal(time) {
  document.getElementById("modal-time").textContent = time;
  document.getElementById("modal").classList.remove("hidden");
}

function closeModal() {
  document.getElementById("modal").classList.add("hidden");
}

// ── 音 ────────────────────────────────────────────
function playBeep() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  let t = ctx.currentTime;
  for (let i = 0; i < 5; i++) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 880;
    osc.type = "sine";
    gain.gain.setValueAtTime(0.5, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
    osc.start(t);
    osc.stop(t + 0.5);
    t += 0.7;
  }
}
