/* =========================================
   ZEUN.B174 - XEWNISTAN Project Page (xewnistan.js)
   ========================================= */
(function () {
  const C = window.ZeunCommon;
  const LUCID_KEY = "zeun_xewnistan_lucid";

  C.renderDirectoryTree("#folder-tree", { root: "..", current: "xewnistan" });
  C.initClock("#task-clock");
  C.initSfxToggle("#sfx-toggle-btn");
  C.initTheme("#theme-toggle-btn", { bindClick: true });

  const savedLucid = parseInt(C.storageGet(LUCID_KEY, "1") || "1", 10);
  let lucidLv = Number.isFinite(savedLucid) && savedLucid >= 1 ? savedLucid : 1;
  let mp = 100;
  let san = 100;
  let depth = 0;

  const shell = document.getElementById("surface-view");
  const mpNum = document.getElementById("mp-num");
  const sanNum = document.getElementById("san-num");
  const depthNum = document.getElementById("depth-num");
  const lucidLvEl = document.getElementById("lucid-lv");
  const mpBar = document.getElementById("mp-bar");
  const sanBar = document.getElementById("san-bar");
  const encTitle = document.getElementById("enc-title");
  const encText = document.getElementById("enc-text");
  const choiceArea = document.getElementById("choice-area");

  lucidLvEl.textContent = lucidLv;

  const normalEvents = [
    {
      icon: "skull",
      title: "배회하는 악몽 조우",
      text: "검은 안개 형태의 악몽이 정신을 흐트려놓으려 다가옵니다!",
      c1: { label: "스킬로 맞서 싸운다 (정신력 -25, 이성치 -10)", mp: -25, san: -10, res: "정신력을 소모해 악몽을 격퇴했습니다!" },
      c2: { label: "이성을 깎아 집중 회피한다 (정신력 -10, 이성치 -30)", mp: -10, san: -30, res: "공격은 피했지만 이성이 크게 흔들립니다..." }
    },
    {
      icon: "wave",
      title: "잔잔한 물결의 제단",
      text: "허수의 바다 속에서 푸른 빛을 내는 물결을 발견했습니다.",
      c1: { label: "정신력을 회복한다 (정신력 +25, 이성치 -5)", mp: 25, san: -5, res: "푸른 물결이 지친 정신력을 채워줍니다." },
      c2: { label: "이성을 가다듬는다 (정신력 -10, 이성치 +25)", mp: -10, san: 25, res: "머리가 맑아지며 이성치가 안정되었습니다." }
    },
    {
      icon: "card",
      title: "수상한 아르카나 상자",
      text: "기묘한 문양이 새겨진 아르카나 상자가 놓여 있습니다.",
      c1: { label: "억지로 열어본다 (정신력 -30, 이성치 -25)", mp: -30, san: -25, res: "강렬한 파동에 정신력이 깎였지만, 희귀한 아르카나 기운을 느꼈습니다!" },
      c2: { label: "조심스럽게 지나간다 (정신력 -5, 이성치 +5)", mp: -5, san: 5, res: "안전하게 다음 구역으로 향했습니다." }
    }
  ];

  const distortedEvents = [
    {
      icon: "eye",
      title: "[이성 변이] 거꾸로 흐르는 허수의 바다",
      text: "이성치가 낮아 꿈의 법칙이 뒤틀렸습니다! 악몽이 오히려 아군처럼 말을 겁니다.",
      c1: { icon: "bolt", label: "변질된 스킬로 폭주 (정신력 -35, 이성치 -20)", mp: -35, san: -20, res: "치명타!! 엄청난 위력이었지만 정신력 반동이 심합니다!" },
      c2: { icon: "vortex", label: "악몽과 거래한다 (정신력 +20, 이성치 -25)", mp: 20, san: -25, res: "이성을 대가로 정신력을 빨아들였습니다. 이게 맞는 걸까...?" }
    },
    {
      icon: "sparkle",
      title: "[이성 변이] 리나트와 페르윈의 잡음",
      text: "드림링크 통신에 노이즈가 낍니다. \"거기 아직 제정신 맞지...?\"",
      c1: { label: "통신을 무시하고 심층으로 (정신력 -20, 이성치 -30)", mp: -20, san: -30, res: "주변 풍경이 완전히 왜곡되었지만 더 깊은 곳에 도달했습니다." },
      c2: { label: "긴급 안정화 펄스 (정신력 +15, 이성치 +35)", mp: 15, san: 35, res: "노이즈가 가라앉으며 이성치와 정신력이 조금 회복됩니다." }
    }
  ];

  function updateVisuals() {
    mp = Math.max(0, Math.min(100, mp));
    san = Math.max(0, Math.min(100, san));
    mpNum.textContent = mp;
    sanNum.textContent = san;
    depthNum.textContent = depth;
    lucidLvEl.textContent = lucidLv;
    mpBar.style.width = `${mp}%`;
    sanBar.style.width = `${san}%`;

    mpBar.style.background = mp <= 30
      ? "linear-gradient(90deg, #ef4444, #f97316)"
      : "linear-gradient(90deg, #3b82f6, #06b6d4)";

    if (san >= 70) {
      sanBar.style.background = "linear-gradient(90deg, #6c5ce7, #c084fc)";
      shell.style.filter = "none";
    } else if (san >= 40) {
      sanBar.style.background = "linear-gradient(90deg, #f59e0b, #ec4899)";
      shell.style.filter = "hue-rotate(30deg) contrast(1.05)";
    } else if (san > 0) {
      sanBar.style.background = "linear-gradient(90deg, #dc2626, #9333ea)";
      shell.style.filter = "hue-rotate(120deg) saturate(1.35) contrast(1.1)";
    } else {
      sanBar.style.background = "#ff0055";
      shell.style.filter = "hue-rotate(190deg) saturate(1.6) contrast(1.15)";
    }

    if (mp <= 0) {
      const gained = Math.max(1, Math.floor(depth / 2));
      lucidLv += gained;
      C.storageSet(LUCID_KEY, lucidLv);
      lucidLvEl.textContent = lucidLv;
      C.playSfx("fail");
      encTitle.innerHTML = `${C.icon("skull", 13)} GAME OVER — 정신력이 모두 소진되었습니다!`;
      encText.textContent = `심층 ${depth}F에서 드림링크 연결이 끊어졌습니다. 탐사 기록 덕분에 자각몽 레벨이 +${gained} 상승했습니다! (현재 Lv.${lucidLv})`;
      renderDefaultButtons(true);
    }
  }

  function renderDefaultButtons(gameOver = false) {
    choiceArea.innerHTML = "";
    if (!gameOver) {
      const nextBtn = document.createElement("button");
      nextBtn.className = "btn-retro primary";
      nextBtn.innerHTML = san <= 40
        ? `${C.icon("vortex", 12)} [변이 구역] 다음 꿈 노드 탐사`
        : `${C.icon("vortex", 12)} 다음 꿈 노드 탐사`;
      nextBtn.addEventListener("click", rollEvent);
      choiceArea.appendChild(nextBtn);
    }
    const wakeBtn = document.createElement("button");
    wakeBtn.className = gameOver ? "btn-retro primary" : "btn-retro";
    wakeBtn.innerHTML = gameOver
      ? `${C.icon("refresh", 12)} 자각몽 레벨 유지하고 다시 다이브`
      : `${C.icon("coffee", 12)} 드림링크 초기화`;
    wakeBtn.addEventListener("click", resetRun);
    choiceArea.appendChild(wakeBtn);
  }

  function rollEvent() {
    depth++;
    C.playSfx("dream");
    const pool = san <= 40 ? distortedEvents : normalEvents;
    const ev = pool[Math.floor(Math.random() * pool.length)];
    encTitle.innerHTML = `${C.icon(ev.icon, 13)} [${depth}F] ${ev.title}`;
    encText.textContent = ev.text;
    choiceArea.innerHTML = "";

    [ev.c1, ev.c2].forEach((opt) => {
      const b = document.createElement("button");
      b.className = "btn-retro";
      b.innerHTML = opt.icon
        ? `${C.icon(opt.icon, 12)} ${opt.label}`
        : opt.label;
      b.addEventListener("click", () => {
        mp += opt.mp;
        san += opt.san;
        if (mp > 0) C.playSfx("pop");
        encText.textContent = opt.res;
        renderDefaultButtons(false);
        updateVisuals();
      });
      choiceArea.appendChild(b);
    });
  }

  function resetRun() {
    mp = 100;
    san = 100;
    depth = 0;
    C.playSfx("chime");
    encTitle.innerHTML = `${C.icon("coffee", 13)} 새 다이브 준비 완료 (자각몽 Lv.${lucidLv})`;
    encText.textContent = "정신력과 이성치가 모두 100으로 회복되었습니다. 다시 허수의 바다를 탐사하세요!";
    renderDefaultButtons(false);
    updateVisuals();
  }

  document.getElementById("next-node-btn").addEventListener("click", rollEvent);
  document.getElementById("wake-btn").addEventListener("click", resetRun);
})();
