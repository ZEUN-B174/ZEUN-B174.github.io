/* =========================================
   ZEUN.B174 - Shared Utilities (common.js)
   ========================================= */
(function () {
  const STORAGE_DEEPWEB = "zeun_deepweb_status";
  const STORAGE_ACH = "zeun_achievements_v4";
  const STORAGE_THEME = "zeun_theme";

  const ACH_META = {
    prof: "🎓 교수님 방어",
    bulb: "💡 전기세 도둑",
    spin: "🌀 인간 원심분리기",
    trash: "🗑️ 삭제된 패킷",
    stamina: "🚂 개척력 넘침",
    vibe: "🤖 바이브 코더",
    konami: "🎮 고전 게이머",
    bday: "🎂 3월 2일 축하해",
    deepweb: "🕸️ 딥 웹 탐사자",
    goldrock: "✨ 황금 돌멩이",
    mangle: "🎛️ 음원 파괴자"
  };

  function initClock(selector) {
    const target = selector || "#task-clock";
    const el = document.querySelector(target);
    if (!el) return;
    const tick = () => {
      el.textContent = new Date().toTimeString().slice(0, 8);
    };
    tick();
    setInterval(tick, 1000);
  }

  function initTheme(btnSelector) {
    const btn = document.querySelector(btnSelector || "#theme-toggle-btn");
    const isDark = localStorage.getItem(STORAGE_THEME) === "dark";
    if (isDark) {
      document.body.classList.add("dark-mode");
      if (btn) btn.textContent = "☀️ 라이트";
    }
    return btn;
  }

  function ensureToastContainer() {
    let c = document.getElementById("toast-container");
    if (!c) {
      c = document.createElement("div");
      c.id = "toast-container";
      document.body.appendChild(c);
    }
    return c;
  }

  function showToast(title, desc) {
    const container = ensureToastContainer();
    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = `<strong>${title}</strong>${desc || ""}`;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transition = "opacity 0.4s";
      setTimeout(() => el.remove(), 400);
    }, 3200);
  }

  function getAchievements() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_ACH) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function renderAchievements(gridId, countId, fillId) {
    const list = getAchievements();
    const total = Object.keys(ACH_META).length;
    const countEl = document.getElementById(countId || "ach-count-label");
    const fillEl = document.getElementById(fillId || "ach-progress-fill");
    const gridEl = document.getElementById(gridId || "ach-grid");

    if (countEl) countEl.textContent = `${list.length} / ${total}`;
    if (fillEl) fillEl.style.width = `${(list.length / total) * 100}%`;
    if (gridEl) {
      gridEl.innerHTML = Object.entries(ACH_META)
        .map(([key, label]) => {
          const done = list.includes(key);
          return `<div class="ach-slot ${done ? "done" : ""}">${done ? `✅ ${label}` : "🔒 ???"}</div>`;
        })
        .join("");
    }
  }

  function unlockAchievement(id, customMsg) {
    if (!ACH_META[id]) return;
    const list = getAchievements();
    if (!list.includes(id)) {
      list.push(id);
      localStorage.setItem(STORAGE_ACH, JSON.stringify(list));
      renderAchievements();
      showToast(`🏆 업적 달성: ${ACH_META[id]}`, customMsg || "새로운 이스터에그를 발견했습니다!");
    } else if (customMsg) {
      showToast(ACH_META[id], customMsg);
    }
  }

  function isBirthdayToday() {
    const params = new URLSearchParams(window.location.search);
    if (params.get("bday") === "1") return true;
    const d = new Date();
    // JS getMonth()는 0-indexed: 0=1월, 1=2월, 2=3월
    return d.getMonth() === 2 && d.getDate() === 2;
  }

  function getDaysUntilBirthday() {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    let next = new Date(now.getFullYear(), 2, 2);
    if (today.getTime() === next.getTime()) return 0;
    if (today > next) {
      next = new Date(now.getFullYear() + 1, 2, 2);
    }
    return Math.round((next.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  }

  function spawnConfetti(count) {
    const total = count || 42;
    const colors = ["#ff7eb3", "#ffd166", "#7bdff2", "#a29bfe", "#00ff9d", "#ff6b6b"];
    for (let i = 0; i < total; i++) {
      const piece = document.createElement("span");
      piece.className = "confetti-piece";
      piece.style.left = `${Math.random() * 100}vw`;
      piece.style.background = colors[i % colors.length];
      piece.style.width = `${6 + Math.random() * 7}px`;
      piece.style.height = `${6 + Math.random() * 9}px`;
      piece.style.animationDuration = `${1.9 + Math.random() * 1.8}s`;
      piece.style.animationDelay = `${Math.random() * 0.4}s`;
      document.body.appendChild(piece);
      setTimeout(() => piece.remove(), 4200);
    }
  }

  function renderDirectoryTree(selector, opts) {
    const el = document.querySelector(selector || "#folder-tree");
    if (!el) return;
    const cfg = opts || {};
    const root = cfg.root || ".";
    const current = cfg.current || "";
    const cur = (key) => (current === key ? ' class="current"' : "");

    el.innerHTML = [
      `<li><a href="${root}/index.html"${cur("index")}>📁 C:\\ZEUN_HOME\\ (홈)</a></li>`,
      `<li><span class="tree-group-label">├─ 🕹️ WebGames\\</span></li>`,
      `<li class="tree-sub"><a href="${root}/games/juice.html"${cur("juice")}>├─ 🍹 쥬스 조합소</a></li>`,
      `<li class="tree-sub"><a href="${root}/games/metal.html"${cur("metal")}>├─ ⚔️ 블랙 메탈 신전</a></li>`,
      `<li class="tree-sub"><a href="${root}/games/aero.html"${cur("aero")}>├─ 🫧 프루티거 에어로</a></li>`,
      `<li class="tree-sub"><a href="${root}/games/blocks.html"${cur("blocks")}>├─ 🧱 허접한 블록코딩</a></li>`,
      `<li class="tree-sub"><a href="${root}/games/mangle.html"${cur("mangle")}>└─ 🎛️ 자작곡 고문실</a></li>`,
      `<li><a href="${root}/projects/xewnistan.html"${cur("xewnistan")}>├─ 🌌 XEWNISTAN.exe</a></li>`,
      `<li id="nav-lustyx"><a id="nav-lustyx-link" href="${root}/projects/lustyx.html"${cur("lustyx")}>├─ 🧪 Lustyx_Manual.txt</a></li>`,
      `<li id="nav-lustyx-web"><a href="https://zeun-b174.github.io/Lustyx/" target="_blank" rel="noopener">├─ 🌐 Lustyx_Website</a></li>`,
      `<li id="nav-play"><a href="https://zeun-b174.github.io/Lustyx/playground/" target="_blank" rel="noopener">├─ ▶ Lustyx_Playground</a></li>`,
      `<li><a href="https://github.com/ZEUN-B174" target="_blank" rel="noopener">└─ 🐙 GitHub (@ZEUN-B174)</a></li>`
    ].join("");
  }

  window.ZeunCommon = {
    STORAGE_DEEPWEB,
    STORAGE_ACH,
    STORAGE_THEME,
    ACH_META,
    initClock,
    initTheme,
    showToast,
    getAchievements,
    unlockAchievement,
    renderAchievements,
    renderDirectoryTree,
    isBirthdayToday,
    getDaysUntilBirthday,
    spawnConfetti
  };
})();
