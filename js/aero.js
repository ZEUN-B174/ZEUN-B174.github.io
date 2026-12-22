/* =========================================
   ZEUN.B174 - Frutiger Aero 2008 (aero.js)
   ========================================= */
(function () {
  const C = window.ZeunCommon;
  C.renderDirectoryTree("#folder-tree", { root: "..", current: "aero" });

  /* 1. Web Audio API — 맑은 아쿠아 효과음 합성기 (공용 AudioContext 사용) */
  let soundOn = C.isSfxEnabled();
  const aeroSoundBtn = document.getElementById("sound-toggle-btn");
  function syncSoundBtn() {
    aeroSoundBtn.innerHTML = soundOn
      ? `${C.icon("speaker", 13)} 효과음 ON`
      : `${C.icon("mute", 13)} 효과음 OFF`;
    aeroSoundBtn.setAttribute("aria-pressed", String(soundOn));
  }
  syncSoundBtn();

  function playBloop(baseFreq = 520, endFreq = 980, dur = 0.14) {
    if (!soundOn) return;
    const ctx = C.getAudioCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(baseFreq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(endFreq, ctx.currentTime + dur);
    gain.gain.setValueAtTime(0.14, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  }

  function playAeroChord() {
    if (!soundOn) return;
    const ctx = C.getAudioCtx();
    if (!ctx) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      const t = ctx.currentTime + i * 0.055;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.58);
    });
  }

  aeroSoundBtn.addEventListener("click", () => {
    soundOn = !soundOn;
    C.setSfxEnabled(soundOn);
    syncSoundBtn();
    if (soundOn) playBloop(480, 920);
  });

  /* 2. 테마 전환 & 실시간 아날로그 시계 */
  document.querySelectorAll(".theme-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.body.classList.remove("theme-aqua", "theme-eco", "theme-aurora");
      if (btn.dataset.theme) document.body.classList.add(btn.dataset.theme);
      document.querySelectorAll(".theme-btn").forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-pressed", "true");
      playAeroChord();
    });
  });

  function updateClocks() {
    const now = new Date();
    const s = now.getSeconds();
    const m = now.getMinutes();
    const h = now.getHours();
    document.getElementById("hand-sec").style.transform = `rotate(${s * 6}deg)`;
    document.getElementById("hand-min").style.transform = `rotate(${m * 6 + s * 0.1}deg)`;
    document.getElementById("hand-hour").style.transform = `rotate(${(h % 12) * 30 + m * 0.5}deg)`;
    document.getElementById("task-clock").textContent = now.toTimeString().slice(0, 8);
    document.getElementById("digital-date").textContent =
      `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, "0")}.${String(now.getDate()).padStart(2, "0")} · 맑음 22°C`;
  }
  updateClocks();
  setInterval(updateClocks, 1000);

  /* 3. 떠다니는 비눗방울 터뜨리기 */
  const bubbleLayer = document.getElementById("bubble-layer");
  let popCount = 0;

  function createSoapBubble(force) {
    if (!force && (document.hidden || C.prefersReducedMotion() || bubbleLayer.childElementCount >= 24)) return;
    const b = document.createElement("div");
    b.className = "soap-bubble";
    const size = 28 + Math.random() * 44;
    b.style.width = `${size}px`;
    b.style.height = `${size}px`;
    b.style.left = `${Math.random() * 94}%`;
    b.style.setProperty("--drift", `${(Math.random() - 0.5) * 110}px`);
    const dur = 7 + Math.random() * 6;
    b.style.animationDuration = `${dur}s`;

    b.addEventListener("click", (e) => {
      e.stopPropagation();
      popCount++;
      document.getElementById("pop-count").textContent = popCount;
      playBloop(450 + Math.random() * 220, 1100 + Math.random() * 350, 0.12);

      const ring = document.createElement("div");
      ring.className = "pop-ring";
      ring.style.width = `${size}px`;
      ring.style.height = `${size}px`;
      ring.style.left = `${e.clientX - size / 2}px`;
      ring.style.top = `${e.clientY - size / 2}px`;
      document.body.appendChild(ring);
      setTimeout(() => ring.remove(), 360);
      b.remove();
    });

    bubbleLayer.appendChild(b);
    setTimeout(() => b.remove(), dur * 1000);
  }

  setInterval(() => createSoapBubble(false), 1500);
  for (let i = 0; i < 5; i++) setTimeout(() => createSoapBubble(false), i * 350);

  document.getElementById("spawn-bubbles-btn").addEventListener("click", () => {
    playAeroChord();
    for (let i = 0; i < 8; i++) setTimeout(() => createSoapBubble(true), i * 90);
  });

  /* 4. 2008년 미래 오브 */
  const orbQuotes = [
    { icon: "sparkle", text: "\"2026년엔 모든 컴퓨터가 투명 유리판으로 되어 있을 거야!\"" },
    { icon: "bubble", text: "\"플랫 디자인이 뭐죠? 버튼엔 무조건 반짝이는 젤리 광택이 들어가야 합니다.\"" },
    { icon: "fish", text: "\"모니터 속 열대어가 오늘도 당신의 평온한 웹 서핑을 응원합니다.\"" },
    { icon: "leaf", text: "\"자연과 기술의 조화 — 초록 언덕과 파란 하늘, 그리고 유리 UI.\"" },
    { icon: "sword", text: "\"잠깐, 방금 옆방에서 이집트 블랙 메탈 소리가 들린 것 같은데요...?\"" }
  ];
  let orbIdx = 0;
  document.getElementById("future-orb").addEventListener("click", () => {
    const q = orbQuotes[orbIdx % orbQuotes.length];
    document.getElementById("orb-quote").innerHTML = `${C.icon(q.icon, 13)} ${q.text}`;
    orbIdx++;
    playAeroChord();
  });

  /* 5. 인터랙티브 유리 어항 (Canvas, dt 기반 프레임 독립 + NaN 가드) */
  const canvas = document.getElementById("aquarium-canvas");
  const ctx = canvas.getContext("2d");
  const addFishBtn = document.getElementById("add-fish-btn");
  const MAX_FISH = 25;

  const fishPalettes = [
    { body: "#ff7b00", stripe: "#ffffff", fin: "#ffb703" },
    { body: "#0077ff", stripe: "#fde047", fin: "#38bdf8" },
    { body: "#ff4d8d", stripe: "#ffe4f0", fin: "#ff85b3" },
    { body: "#22d3ee", stripe: "#ffffff", fin: "#67e8f9" },
    { body: "#facc15", stripe: "#fb923c", fin: "#fef08a" }
  ];

  let fishes = [];
  let foods = [];
  let tankBubbles = [];
  let airOn = true;
  let tick = 0;
  let lastTs = 0;
  let tankW = 740;
  let tankH = 400;

  function syncFishBtn() {
    if (fishes.length >= MAX_FISH) {
      addFishBtn.disabled = true;
      addFishBtn.innerHTML = `${C.icon("fish", 13)} 열대어 MAX (${MAX_FISH})`;
    } else {
      addFishBtn.disabled = false;
      addFishBtn.innerHTML = `${C.icon("fish", 13)} 열대어 추가 (<span id="fish-count">${fishes.length}</span>)`;
    }
  }

  function addFish(x, y) {
    const p = fishPalettes[Math.floor(Math.random() * fishPalettes.length)];
    fishes.push({
      x: x ?? 80 + Math.random() * (tankW - 160),
      y: y ?? 50 + Math.random() * (tankH - 110),
      vx: (Math.random() > 0.5 ? 1 : -1) * (0.9 + Math.random() * 1.1),
      vy: (Math.random() - 0.5) * 0.4,
      size: 16 + Math.random() * 9,
      color: p,
      phase: Math.random() * Math.PI * 2
    });
    syncFishBtn();
  }

  function resizeAquarium() {
    const nextW = Math.max(300, Math.round(canvas.clientWidth || 740));
    const nextH = Math.max(300, Math.round(canvas.clientHeight || 400));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const bw = Math.round(nextW * dpr);
    const bh = Math.round(nextH * dpr);
    tankW = nextW;
    tankH = nextH;
    if (canvas.width !== bw || canvas.height !== bh) {
      canvas.width = bw;
      canvas.height = bh;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fishes.forEach((f) => {
      f.x = Math.max(30, Math.min(tankW - 30, f.x));
      f.y = Math.max(30, Math.min(tankH - 45, f.y));
    });
  }

  resizeAquarium();
  window.addEventListener("resize", resizeAquarium);

  for (let i = 0; i < 5; i++) addFish();

  function dropFood(x, y) {
    for (let i = 0; i < 4; i++) {
      foods.push({
        x: x + (Math.random() - 0.5) * 26,
        y: y + (Math.random() - 0.5) * 10,
        vy: 0.45 + Math.random() * 0.35
      });
    }
    playBloop(620, 420, 0.1);
  }

  canvas.addEventListener("click", (e) => {
    const rect = canvas.getBoundingClientRect();
    const sx = (e.clientX - rect.left) * (tankW / rect.width);
    const sy = (e.clientY - rect.top) * (tankH / rect.height);
    dropFood(sx, sy);
  });

  document.getElementById("feed-btn").addEventListener("click", () => {
    dropFood(120 + Math.random() * (tankW - 240), 28);
  });

  addFishBtn.addEventListener("click", () => {
    if (fishes.length >= MAX_FISH) return;
    addFish();
    playBloop(420, 880, 0.14);
  });

  document.getElementById("air-btn").addEventListener("click", (e) => {
    airOn = !airOn;
    e.currentTarget.setAttribute("aria-pressed", String(airOn));
    e.currentTarget.innerHTML = airOn
      ? `${C.icon("bubble", 13)} 기포기: ON`
      : `${C.icon("bubble", 13)} 기포기: OFF`;
    playBloop(500, airOn ? 840 : 340, 0.1);
  });

  function drawAquarium(ts) {
    const dt = lastTs ? Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000)) : 1 / 60;
    lastTs = ts || 0;
    const step = dt * 60;

    const w = tankW;
    const h = tankH;
    tick += 0.04 * step;
    ctx.clearRect(0, 0, w, h);

    // 수중 배경 그라데이션
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#7ee8ff");
    bg.addColorStop(0.45, "#14b5e0");
    bg.addColorStop(1, "#005c8a");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // 햇살 빛줄기
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const sx = 90 + i * 185 + Math.sin(tick * 0.6 + i) * 18;
      const ray = ctx.createLinearGradient(sx, 0, sx + 40, h);
      ray.addColorStop(0, "rgba(255,255,255,0.28)");
      ray.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = ray;
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx + 65, 0);
      ctx.lineTo(sx + 130, h);
      ctx.lineTo(sx + 25, h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // 바닥 모래 & 흔들리는 수초
    ctx.fillStyle = "rgba(245, 232, 195, 0.85)";
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.quadraticCurveTo(w * 0.3, h - 26, w * 0.6, h - 14);
    ctx.quadraticCurveTo(w * 0.85, h - 4, w, h - 20);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    [0.10, 0.16, 0.84, 0.90].map((r) => Math.round(w * r)).forEach((px, idx) => {
      ctx.strokeStyle = idx % 2 === 0 ? "#22c55e" : "#4ade80";
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(px, h - 10);
      ctx.quadraticCurveTo(px + Math.sin(tick + idx) * 14, h - 55, px + Math.cos(tick + idx) * 10, h - 95);
      ctx.stroke();
    });

    // 기포기 (프레임 독립 확률)
    if (airOn && Math.random() < 1 - Math.pow(0.75, step)) {
      tankBubbles.push({ x: 85 + (Math.random() - 0.5) * 16, y: h - 18, r: 2 + Math.random() * 4, vy: 1 + Math.random() * 1.2 });
    }
    tankBubbles = tankBubbles.filter((b) => b.y > -10);
    tankBubbles.forEach((b) => {
      b.y -= b.vy * step;
      b.x += Math.sin(tick * 2 + b.y * 0.05) * 0.4 * step;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.85)";
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    // 먹이 업데이트 & 그리기
    foods = foods.filter((f) => f.y < h - 14);
    foods.forEach((f) => {
      f.y += f.vy * step;
      ctx.beginPath();
      ctx.arc(f.x, f.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = "#fde047";
      ctx.fill();
      ctx.strokeStyle = "#b45309";
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    // 열대어 업데이트 & 그리기
    fishes.forEach((fish) => {
      if (foods.length > 0) {
        let nearest = foods[0];
        let bestDist = Infinity;
        foods.forEach((f) => {
          const d = Math.hypot(f.x - fish.x, f.y - fish.y);
          if (d < bestDist) { bestDist = d; nearest = f; }
        });
        if (bestDist > 0.001 && bestDist < 220) {
          fish.vx += ((nearest.x - fish.x) / bestDist) * 0.14 * step;
          fish.vy += ((nearest.y - fish.y) / bestDist) * 0.14 * step;
        }
        if (bestDist < fish.size + 4) {
          foods = foods.filter((f) => f !== nearest);
          playBloop(680, 1120, 0.09);
          tankBubbles.push({ x: fish.x, y: fish.y - 6, r: 4, vy: 1.5 });
        }
      }

      const speed = Math.hypot(fish.vx, fish.vy);
      if (speed > 2.6) { fish.vx = (fish.vx / speed) * 2.6; fish.vy = (fish.vy / speed) * 2.6; }
      fish.x += fish.vx * step;
      fish.y += (fish.vy + Math.sin(tick * 1.5 + fish.phase) * 0.2) * step;

      if (fish.x < 30) { fish.x = 30; fish.vx = Math.abs(fish.vx); }
      if (fish.x > w - 30) { fish.x = w - 30; fish.vx = -Math.abs(fish.vx); }
      if (fish.y < 28) { fish.y = 28; fish.vy = Math.abs(fish.vy); }
      if (fish.y > h - 40) { fish.y = h - 40; fish.vy = -Math.abs(fish.vy); }

      ctx.save();
      ctx.translate(fish.x, fish.y);
      if (fish.vx < 0) ctx.scale(-1, 1);

      const s = fish.size;
      const wag = Math.sin(tick * 5 + fish.phase) * 4;

      ctx.fillStyle = fish.color.fin;
      ctx.beginPath();
      ctx.moveTo(-s * 0.8, 0);
      ctx.lineTo(-s * 1.45, -s * 0.55 + wag);
      ctx.lineTo(-s * 1.45, s * 0.55 + wag);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = fish.color.body;
      ctx.beginPath();
      ctx.ellipse(0, 0, s, s * 0.58, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = fish.color.stripe;
      ctx.beginPath();
      ctx.ellipse(-s * 0.15, 0, s * 0.18, s * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "rgba(255,255,255,0.4)";
      ctx.beginPath();
      ctx.ellipse(s * 0.1, -s * 0.22, s * 0.55, s * 0.16, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(s * 0.48, -s * 0.1, s * 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#062238";
      ctx.beginPath();
      ctx.arc(s * 0.52, -s * 0.1, s * 0.08, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    });

    requestAnimationFrame(drawAquarium);
  }

  requestAnimationFrame(drawAquarium);
})();
