/* =========================================
   ZEUN.B174 - Shared Utilities & Audio Engine
   ========================================= */
(function () {
  const STORAGE_DEEPWEB = "zeun_deepweb_status";
  const STORAGE_ACH = "zeun_achievements_v4";
  const STORAGE_THEME = "zeun_theme";
  const STORAGE_SFX = "zeun_sfx_enabled";
  const STORAGE_KONAMI_COINS = "zeun_konami_coins";

  const ACH_META = {
    prof: "교수님 방어",
    bulb: "전기세 도둑",
    spin: "인간 원심분리기",
    trash: "삭제된 패킷",
    stamina: "개척력 넘침",
    vibe: "바이브 코더",
    konami: "고전 게이머",
    bday: "3월 2일 축하해",
    deepweb: "딥 웹 탐사자",
    goldrock: "황금 돌멩이",
    mangle: "음원 파괴자",
    overload: "믹서 폭파범"
  };

  function storageGet(key, fallback) {
    try {
      const val = localStorage.getItem(key);
      return val === null ? (fallback !== undefined ? fallback : null) : val;
    } catch {
      return fallback !== undefined ? fallback : null;
    }
  }

  function storageSet(key, val) {
    try {
      localStorage.setItem(key, String(val));
      return true;
    } catch {
      return false;
    }
  }

  function storageRemove(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch {
      return false;
    }
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function icon(name, size) {
    const s = size || 14;
    const PIXEL_ICONS = window.ZeunIcons || {};
    const body = PIXEL_ICONS[name] || PIXEL_ICONS.globe || "";
    return `<svg class="px-svg" width="${s}" height="${s}" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${body}</svg>`;
  }

  function hydrateIcons(scope) {
    const root = scope || document;
    root.querySelectorAll("[data-icon]").forEach((el) => {
      const name = el.getAttribute("data-icon");
      const size = Number(el.getAttribute("data-size")) || 14;
      el.innerHTML = icon(name, size);
      el.removeAttribute("data-icon");
    });
  }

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

  function prefersReducedMotion() {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function setThemeBtnContent(btn, isDark) {
    if (!btn) return;
    btn.innerHTML = isDark ? `${icon("sun", 13)} 라이트` : `${icon("moon", 13)} 다크`;
    btn.setAttribute("aria-pressed", String(Boolean(isDark)));
  }

  function initTheme(btnSelector, opts) {
    const btn = document.querySelector(btnSelector || "#theme-toggle-btn");
    const isDark = storageGet(STORAGE_THEME) === "dark";
    document.documentElement.classList.toggle("dark-mode", isDark);
    document.body.classList.toggle("dark-mode", isDark);
    setThemeBtnContent(btn, isDark);
    if (opts && opts.bindClick && btn) {
      btn.addEventListener("click", () => {
        const nextDark = !document.body.classList.contains("dark-mode");
        document.documentElement.classList.toggle("dark-mode", nextDark);
        document.body.classList.toggle("dark-mode", nextDark);
        storageSet(STORAGE_THEME, nextDark ? "dark" : "light");
        setThemeBtnContent(btn, nextDark);
        playSfx("click");
      });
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
    if (!c.hasAttribute("role")) c.setAttribute("role", "status");
    if (!c.hasAttribute("aria-live")) c.setAttribute("aria-live", "polite");
    if (!c.hasAttribute("aria-atomic")) c.setAttribute("aria-atomic", "false");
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
      const parsed = JSON.parse(storageGet(STORAGE_ACH, "[]") || "[]");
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
          return `<div class="ach-slot ${done ? "done" : ""}">${done ? `${icon("trophy", 11)} ${label}` : `${icon("lock", 11)} ???`}</div>`;
        })
        .join("");
    }
  }

  function unlockAchievement(id, customMsg) {
    if (!ACH_META[id]) return;
    const list = getAchievements();
    if (!list.includes(id)) {
      list.push(id);
      storageSet(STORAGE_ACH, JSON.stringify(list));
      renderAchievements();
      playSfx("achievement");
      showToast(`${icon("trophy", 12)} 업적 달성: ${ACH_META[id]}`, customMsg || "새로운 이스터에그를 발견했습니다!");
    } else if (customMsg) {
      showToast(ACH_META[id], customMsg);
    }
  }

  function renderDirectoryTree(selector, opts) {
    const el = document.querySelector(selector || "#folder-tree");
    if (!el) return;
    const cfg = opts || {};
    const root = cfg.root || ".";
    const current = cfg.current || "";
    const cur = (key) => (current === key ? ' class="current" aria-current="page"' : "");

    el.innerHTML = [
      `<li><a href="${root}/index.html"${cur("index")}>${icon("home", 13)} 홈 (Surface)</a></li>`,
      `<li><span class="tree-group-label">${icon("gamepad", 12)} WEB GAMES</span></li>`,
      `<li class="tree-sub"><a href="${root}/games/juice.html"${cur("juice")}>${icon("cup", 13)} 쥬스 조합소</a></li>`,
      `<li class="tree-sub"><a href="${root}/games/metal.html"${cur("metal")}>${icon("sword", 13)} 블랙 메탈 신전</a></li>`,
      `<li class="tree-sub"><a href="${root}/games/aero.html"${cur("aero")}>${icon("bubble", 13)} 프루티거 에어로</a></li>`,
      `<li class="tree-sub"><a href="${root}/games/blocks.html"${cur("blocks")}>${icon("blocks", 13)} 허접한 블록코딩</a></li>`,
      `<li class="tree-sub"><a href="${root}/games/mangle.html"${cur("mangle")}>${icon("mixer", 13)} 자작곡 고문실</a></li>`,
      `<li class="tree-sub"><a href="${root}/games/24edo.html"${cur("24edo")}>${icon("pitch", 13)} 24-EDO 음감 테스트</a></li>`,
      `<li><span class="tree-group-label">${icon("folder", 12)} PROJECTS</span></li>`,
      `<li class="tree-sub"><a href="${root}/projects/xewnistan.html"${cur("xewnistan")}>${icon("planet", 13)} XEWNISTAN</a></li>`,
      `<li class="tree-sub" id="nav-lustyx"><a id="nav-lustyx-link" href="${root}/projects/lustyx.html"${cur("lustyx")}>${icon("flask", 13)} Lustyx 가이드</a></li>`,
      `<li class="tree-sub" id="nav-lustyx-web"><a href="https://zeun-b174.github.io/Lustyx/" target="_blank" rel="noopener">${icon("globe", 13)} Lustyx 웹사이트</a></li>`,
      `<li class="tree-sub" id="nav-play"><a href="https://zeun-b174.github.io/Lustyx/playground/" target="_blank" rel="noopener">${icon("play", 13)} Lustyx 플레이그라운드</a></li>`,
      `<li><a href="https://github.com/ZEUN-B174" target="_blank" rel="noopener">${icon("github", 13)} GitHub (@ZEUN-B174)</a></li>`
    ].join("");
  }

  function isBirthdayToday() {
    const params = new URLSearchParams(window.location.search);
    if (params.get("bday") === "1") return true;
    const d = new Date();
    // JS getMonth()는 0-indexed: 0=1월, 1=2월, 2=3월
    return d.getMonth() === 2 && d.getDate() === 2;
  }

  function getDaysUntilBirthday() {
    if (isBirthdayToday()) return 0;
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
    if (prefersReducedMotion()) return;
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

  /* 공용 레트로 Web Audio 효과음 엔진 (자작곡 고문실 제외) */
  let sfxCtx = null;

  function isSfxEnabled() {
    return storageGet(STORAGE_SFX) !== "off";
  }

  function setSfxBtnContent(btn, enabled) {
    if (!btn) return;
    btn.innerHTML = enabled
      ? `${icon("speaker", 13)} 효과음 ON`
      : `${icon("mute", 13)} 효과음 OFF`;
    btn.setAttribute("aria-pressed", String(Boolean(enabled)));
  }

  function setSfxEnabled(on) {
    storageSet(STORAGE_SFX, on ? "on" : "off");
    document.querySelectorAll("#sfx-toggle-btn").forEach((b) => setSfxBtnContent(b, on));
  }

  function initSfxToggle(selector) {
    const btn = document.querySelector(selector || "#sfx-toggle-btn");
    if (!btn) return null;
    setSfxBtnContent(btn, isSfxEnabled());
    btn.addEventListener("click", () => {
      const next = !isSfxEnabled();
      setSfxEnabled(next);
      if (next) playSfx("pop");
    });
    return btn;
  }

  function getSfxCtx() {
    try {
      if (!sfxCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        sfxCtx = new AC();
      }
      if (sfxCtx.state === "suspended") sfxCtx.resume().catch(() => {});
      return sfxCtx;
    } catch {
      return null;
    }
  }

  function sfxTone(ctx, freq, endFreq, dur, type, vol, delay) {
    const t0 = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || "triangle";
    osc.frequency.setValueAtTime(Math.max(40, freq), t0);
    if (endFreq && endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t0 + dur);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(vol || 0.06, t0 + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function playSfx(type, opts) {
    if (!isSfxEnabled()) return;
    const ctx = getSfxCtx();
    if (!ctx) return;
    try {
      const o = opts || {};
      switch (type) {
        case "click":
          sfxTone(ctx, 640, 420, 0.045, "square", 0.032);
          break;
        case "key":
          sfxTone(ctx, 880, 720, 0.03, "triangle", 0.035);
          break;
        case "pop":
          sfxTone(ctx, 420 + Math.random() * 120, 880 + Math.random() * 160, 0.09, "sine", 0.075);
          break;
        case "chime":
        case "bday":
          [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => sfxTone(ctx, f, f, 0.22, "triangle", 0.055, i * 0.065));
          break;
        case "achievement":
          [587.33, 880, 1174.66].forEach((f, i) => sfxTone(ctx, f, f, 0.24, "square", 0.045, i * 0.08));
          break;
        case "spin": {
          const rpm = Math.min(2000, o.rpm || 200);
          const base = 240 + rpm * 0.42;
          sfxTone(ctx, base, base * 1.45, 0.085, "sawtooth", 0.038);
          break;
        }
        case "poweroff":
          sfxTone(ctx, 520, 68, 0.42, "sawtooth", 0.07);
          sfxTone(ctx, 260, 48, 0.45, "square", 0.035, 0.03);
          break;
        case "poweron":
          sfxTone(ctx, 180, 120, 0.04, "square", 0.05);
          sfxTone(ctx, 140, 560, 0.28, "triangle", 0.06, 0.05);
          break;
        case "breach":
          [660, 440, 290, 160, 95].forEach((f, i) => sfxTone(ctx, f, f * 0.72, 0.14, "sawtooth", 0.055, i * 0.09));
          break;
        case "unlock":
          sfxTone(ctx, 523.25, 523.25, 0.11, "triangle", 0.065, 0);
          sfxTone(ctx, 783.99, 783.99, 0.2, "triangle", 0.07, 0.09);
          break;
        case "error":
          sfxTone(ctx, 320, 300, 0.1, "square", 0.045, 0);
          sfxTone(ctx, 220, 195, 0.18, "square", 0.048, 0.1);
          break;
        case "boing":
          sfxTone(ctx, 280, 620, 0.11, "sine", 0.065);
          break;
        case "knock":
          sfxTone(ctx, 190, 72, 0.075, "triangle", 0.095);
          break;
        case "rock":
          sfxTone(ctx, 1120 + Math.random() * 240, 680, 0.055, "square", 0.038);
          break;
        case "gacha":
          [523.25, 659.25, 783.99, 987.77, 1318.5].forEach((f, i) => sfxTone(ctx, f, f, 0.3, "triangle", 0.058, i * 0.06));
          break;
        case "mix":
          sfxTone(ctx, 260, 520, 0.1, "sawtooth", 0.035, 0);
          sfxTone(ctx, 380, 660, 0.1, "sawtooth", 0.035, 0.08);
          sfxTone(ctx, 640, 980, 0.14, "sine", 0.06, 0.16);
          break;
        case "magic":
          [698.46, 880, 1046.5, 1396.91].forEach((f, i) => sfxTone(ctx, f, f * 1.02, 0.2, "sine", 0.05, i * 0.045));
          break;
        case "bell":
          sfxTone(ctx, 1318.5, 1318.5, 0.38, "sine", 0.075, 0);
          sfxTone(ctx, 2637, 2637, 0.22, "sine", 0.03, 0);
          break;
        case "fail":
          sfxTone(ctx, 340, 290, 0.14, "triangle", 0.065, 0);
          sfxTone(ctx, 260, 175, 0.26, "triangle", 0.065, 0.14);
          break;
        case "metal":
          sfxTone(ctx, 110, 98, 0.28, "sawtooth", 0.05, 0);
          sfxTone(ctx, 164.81, 146.83, 0.28, "sawtooth", 0.04, 0.01);
          sfxTone(ctx, 66, 55, 0.34, "square", 0.03, 0.02);
          break;
        case "dream":
          [329.63, 493.88, 659.25].forEach((f, i) => sfxTone(ctx, f, f * 1.01, 0.42, "sine", 0.045, i * 0.05));
          break;
        default:
          sfxTone(ctx, 600, 480, 0.04, "triangle", 0.04);
      }
    } catch {
      // ignore audio errors
    }
  }

  function initNavBack(scope) {
    const root = scope || document;
    root.querySelectorAll("[data-nav-back]").forEach((btn) => {
      if (btn.dataset.navBackBound === "1") return;
      btn.dataset.navBackBound = "1";
      btn.addEventListener("click", () => {
        playSfx("click");
        const fallback = btn.getAttribute("data-nav-back") || "../index.html";
        let canGoBack = false;
        if (window.history.length > 1 && document.referrer) {
          try {
            const ref = new URL(document.referrer);
            const cur = window.location;
            const sameSite = cur.protocol === "file:"
              ? ref.protocol === "file:"
              : ref.origin === cur.origin;
            if (sameSite && ref.href !== cur.href) {
              canGoBack = true;
            }
          } catch {
            canGoBack = false;
          }
        }
        if (canGoBack) {
          window.history.back();
        } else {
          window.location.href = fallback;
        }
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      hydrateIcons();
      initNavBack();
    });
  } else {
    hydrateIcons();
    initNavBack();
  }

  window.ZeunCommon = {
    STORAGE_DEEPWEB,
    STORAGE_ACH,
    STORAGE_THEME,
    STORAGE_SFX,
    STORAGE_KONAMI_COINS,
    ACH_META,
    storageGet,
    storageSet,
    storageRemove,
    escapeHtml,
    icon,
    hydrateIcons,
    setThemeBtnContent,
    initClock,
    initTheme,
    initNavBack,
    isSfxEnabled,
    setSfxEnabled,
    initSfxToggle,
    getAudioCtx: getSfxCtx,
    playSfx,
    showToast,
    getAchievements,
    unlockAchievement,
    renderAchievements,
    renderDirectoryTree,
    isBirthdayToday,
    getDaysUntilBirthday,
    prefersReducedMotion,
    spawnConfetti
  };
})();
