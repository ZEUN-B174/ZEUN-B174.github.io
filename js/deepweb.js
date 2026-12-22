/* =========================================
   ZEUN.B174 - Deep Web Logic (deepweb.js)
   Handles both gate (deepweb/index.html) and hideout (deepweb/hideout.html)
   ========================================= */
(function () {
  const C = window.ZeunCommon;
  const scriptEl = document.currentScript || document.querySelector('script[src*="deepweb.js"]');
  const page = (scriptEl && scriptEl.getAttribute("data-page")) || "gate";

  if (page === "gate") initGate();
  else initHideout();

  /* =========================================
     [1] 딥 웹 게이트 (deepweb/index.html)
     ========================================= */
  function initGate() {
    console.log("%c🕸️ [B174.ONION] 방화벽 게이트에 도착했습니다.", "color:#00ff9d; font-size:15px; font-weight:bold;");
    console.log("%c콘솔에 bypassFirewall() 을 입력하면 즉시 우회됩니다.", "color:#a855f7; font-size:13px;");

    window.bypassFirewall = function () {
      localStorage.setItem(C.STORAGE_DEEPWEB, "hacker");
      C.unlockAchievement("deepweb", "💻 F12 루트 우회 성공! 비밀 아지트로 이동합니다.");
      setTimeout(() => {
        window.location.href = "./hideout.html";
      }, 650);
    };

    const locks = { p1: false, p2: false, p3: false };
    let keyChases = 0;
    let knockCount = 0;
    let hasChip = false;
    let lightOn = false;

    // 실시간 탐사자 수 미세 변동
    setInterval(() => {
      const el = document.getElementById("fake-visitor-num");
      if (!el) return;
      el.textContent = Math.max(1, parseInt(el.textContent, 10) + (Math.random() > 0.35 ? 2 : -1));
    }, 1500);

    function updateExitDoor() {
      const count = Object.values(locks).filter(Boolean).length;
      document.getElementById("exit-progress").textContent = `해제된 보안 노드: ${count} / 3`;
      const panel = document.getElementById("exit-panel");
      const btn = document.getElementById("exit-door-btn");
      panel.classList.toggle("ready", count === 3);
      btn.disabled = count !== 3;
      btn.textContent = count === 3 ? "🕸️ 비밀 아지트 접속 (ENTER HIDEOUT)" : "🔒 아지트 포털이 잠겨 있습니다";
    }

    // NODE 01: 패킷 스캐너 손전등 & 암호 B174
    const wall = document.getElementById("secret-wall");
    document.getElementById("toggle-light-btn").addEventListener("click", (e) => {
      lightOn = !lightOn;
      wall.classList.toggle("lit", lightOn);
      e.target.textContent = lightOn ? "🔦 패킷 스캐너 끄기" : "🔦 패킷 스캐너 켜기";
    });
    function moveLight(cx, cy) {
      if (!lightOn) return;
      const r = wall.getBoundingClientRect();
      wall.style.setProperty("--mx", `${cx - r.left}px`);
      wall.style.setProperty("--my", `${cy - r.top}px`);
    }
    wall.addEventListener("mousemove", (e) => moveLight(e.clientX, e.clientY));
    wall.addEventListener(
      "touchmove",
      (e) => {
        if (e.touches[0]) moveLight(e.touches[0].clientX, e.touches[0].clientY);
      },
      { passive: true }
    );

    const codeInput = document.getElementById("code-input");
    function checkCode() {
      if (locks.p1) return;
      const val = codeInput.value.trim().toUpperCase();
      if (val === "B174" || val === "174") {
        locks.p1 = true;
        document.getElementById("box-1").classList.add("solved");
        document.getElementById("status-1").textContent = "🔓 해제됨";
        document.getElementById("log-1").textContent = "철컥! 블랙월 인증에 성공했습니다.";
        updateExitDoor();
      } else {
        document.getElementById("log-1").textContent = "ACCESS DENIED — 접근 키가 틀렸습니다.";
      }
    }
    document.getElementById("code-submit-btn").addEventListener("click", checkCode);
    codeInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") checkCode();
    });

    // NODE 02: 도망치는 세션 키
    const keyArena = document.getElementById("key-arena");
    const runawayKey = document.getElementById("runaway-key");
    const tauntLines = [
      "잡아봐라~",
      "느려요!",
      "어딜 만지려고!",
      "슬슬 핑 지연되는데...",
      "잠깐만요 타임!",
      "헥헥... 패킷 손실... 그냥 가져가세요..."
    ];
    function dodgeKey() {
      if (locks.p2 || keyChases >= 6) return;
      keyChases++;
      const maxX = Math.max(6, keyArena.clientWidth - runawayKey.offsetWidth - 10);
      const maxY = Math.max(6, keyArena.clientHeight - runawayKey.offsetHeight - 10);
      runawayKey.style.left = `${Math.max(6, Math.random() * maxX)}px`;
      runawayKey.style.top = `${Math.max(6, Math.random() * maxY)}px`;
      document.getElementById("log-2").textContent = tauntLines[Math.min(keyChases - 1, tauntLines.length - 1)];
    }
    runawayKey.addEventListener("mouseenter", dodgeKey);
    runawayKey.addEventListener("click", (e) => {
      if (locks.p2) return;
      const isKeyboard = e.detail === 0;
      if (!isKeyboard && keyChases < 6) {
        dodgeKey();
        return;
      }
      locks.p2 = true;
      runawayKey.disabled = true;
      runawayKey.textContent = "🔑 토큰 획득 완료";
      document.getElementById("box-2").classList.add("solved");
      document.getElementById("status-2").textContent = "🔓 해제됨";
      document.getElementById("log-2").textContent = isKeyboard
        ? "어?! 키보드 꼼수 인정합니다."
        : "지친 세션 키를 잡았습니다!";
      updateExitDoor();
    });

    // NODE 03: 방화벽 두드리기 & 별 수호자
    const knockMessages = [
      "핑 전송. 방화벽이 미동도 안 합니다.",
      "암호 없이 두드린다고 열릴 리가 없죠.",
      "어? 패킷 필터가 흔들리는데요?",
      "진짜 부서질 것 같은데...",
      "콰직!! 경첩이 떨어지며 [🍟 눅눅한 감자칩] 드롭!"
    ];
    document.getElementById("knock-safe-btn").addEventListener("click", () => {
      if (hasChip) return;
      knockCount++;
      const msg = knockMessages[Math.min(Math.floor((knockCount - 1) / 2), 4)];
      document.getElementById("log-3").textContent = `(${knockCount}/9) ${msg}`;
      if (knockCount >= 9) {
        hasChip = true;
        document.getElementById("knock-safe-btn").disabled = true;
        document.getElementById("feed-star-btn").disabled = false;
      }
    });
    document.getElementById("feed-star-btn").addEventListener("click", () => {
      if (!hasChip || locks.p3) return;
      locks.p3 = true;
      document.getElementById("feed-star-btn").disabled = true;
      document.getElementById("box-3").classList.add("solved");
      document.getElementById("status-3").textContent = "🔓 해제됨";
      document.getElementById("log-3").textContent = "⭐: 냠냠... 맛있네요! 아지트 포털 열어드릴게요 :3";
      updateExitDoor();
    });

    // 아지트 입장
    document.getElementById("exit-door-btn").addEventListener("click", () => {
      if (localStorage.getItem(C.STORAGE_DEEPWEB) !== "hacker") {
        localStorage.setItem(C.STORAGE_DEEPWEB, "normal");
      }
      C.unlockAchievement("deepweb", "🕸️ 방화벽 3개를 모두 뚫고 비밀 아지트에 입장했습니다!");
      setTimeout(() => {
        window.location.href = "./hideout.html";
      }, 400);
    });

    document.getElementById("emergency-exit-btn").addEventListener("click", () => {
      window.location.href = "../index.html";
    });
  }

  /* =========================================
     [2] 비밀 아지트 (deepweb/hideout.html)
     ========================================= */
  function initHideout() {
    const saved = localStorage.getItem(C.STORAGE_DEEPWEB);
    const pill = document.getElementById("access-status-pill");
    if (saved === "hacker") {
      pill.textContent = "💻 F12 루트 해커 인증됨";
    } else if (saved === "normal") {
      pill.textContent = "✅ 방화벽 돌파 탐사자 인증됨";
    } else {
      pill.textContent = "👀 URL 직통 침입자(?)";
    }

    // 아지트 도달 시 업적 자동 확인
    C.unlockAchievement("deepweb");
    C.renderAchievements();

    // 탭 전환
    const tabs = document.querySelectorAll(".note-tab");
    const panes = document.querySelectorAll(".note-pane");
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const key = tab.getAttribute("data-tab");
        tabs.forEach((t) => t.classList.toggle("active", t === tab));
        panes.forEach((p) => p.classList.toggle("active", p.id === `pane-${key}`));
      });
    });

    // 03.02 타임캡슐
    const ddayText = document.getElementById("capsule-dday-text");
    const secretMsg = document.getElementById("bday-secret-msg");
    if (C.isBirthdayToday()) {
      ddayText.textContent = "🎉 오늘은 진짜 3월 2일! 타임캡슐 봉인이 자동으로 풀렸습니다!";
      secretMsg.classList.add("open");
    } else {
      const days = C.getDaysUntilBirthday();
      ddayText.textContent = `다음 3월 2일 생일까지 D-${days} 남았습니다. (궁금하면 미리 열어볼 수도 있어요!)`;
    }
    document.getElementById("open-capsule-btn").addEventListener("click", () => {
      secretMsg.classList.add("open");
      C.spawnConfetti(50);
      C.unlockAchievement("bday", "🎂 03.02 타임캡슐을 열었습니다! 축하 고마워요!");
    });

    // 인터랙티브 터미널
    const termOut = document.getElementById("term-output");
    const termIn = document.getElementById("term-input");

    function appendTerm(text, cls) {
      const div = document.createElement("div");
      div.className = `dw-term-line ${cls || ""}`;
      div.textContent = text;
      termOut.appendChild(div);
      termOut.scrollTop = termOut.scrollHeight;
    }

    function runCommand(raw) {
      const input = raw.trim();
      if (!input) return;
      appendTerm(`zeun@b174:~$ ${input}`, "cmd");
      const cmd = input.toLowerCase();

      if (cmd === "help") {
        appendTerm(
          [
            "Available commands:",
            "  help          - 명령어 목록",
            "  whoami        - 주인장 프로필 요약",
            "  ls            - 숨겨진 파일 목록",
            "  cat secret.txt- 비밀 메시지 열람",
            "  play 1 | 2    - 자작곡 고문실로 이동 (1: Harlot, 2: KILL YOURSELF)",
            "  birthday      - 3월 2일 생일 D-day 확인",
            "  achievements  - 업적 달성 현황",
            "  surface       - 표면 웹으로 돌아가기",
            "  clear         - 터미널 지우기"
          ].join("\n")
        );
      } else if (cmd === "whoami") {
        appendTerm("ZEUN (제언) | Genderfluid (he/they) | INFP | CS Major | Game Dev / Art / Music / HSR");
      } else if (cmd === "ls") {
        appendTerm("secret.txt   harlot_v4.mp3   kill_yourself_v3low.wav   xewnistan.draft   bday_0302.enc");
      } else if (cmd === "cat secret.txt") {
        appendTerm("秘密: XEWNISTAN 이번엔 제발 안 던지고 완성할 거임 (진짜로) (아마도)");
      } else if (cmd === "play 1") {
        appendTerm("🎛️ 자작곡 고문실(Harlot in Phantasmagoria)로 이동합니다...");
        setTimeout(() => {
          window.location.href = "../games/mangle.html?track=0";
        }, 450);
      } else if (cmd === "play 2") {
        appendTerm("🎛️ 자작곡 고문실(KILL YOURSELF)로 이동합니다...");
        setTimeout(() => {
          window.location.href = "../games/mangle.html?track=1";
        }, 450);
      } else if (cmd === "birthday") {
        const d = C.getDaysUntilBirthday();
        appendTerm(d === 0 ? "🎂 TODAY IS 03.02! HAPPY BIRTHDAY ZEUN!" : `🎂 Next birthday (03.02): D-${d}`);
      } else if (cmd === "achievements") {
        const list = C.getAchievements();
        const total = Object.keys(C.ACH_META).length;
        appendTerm(`Unlocked: ${list.length} / ${total} (${list.join(", ") || "none"})`);
      } else if (cmd === "surface") {
        appendTerm("Redirecting to surface web...");
        setTimeout(() => {
          window.location.href = "../index.html";
        }, 400);
      } else if (cmd === "clear") {
        termOut.innerHTML = "";
      } else if (cmd.startsWith("sudo")) {
        appendTerm("sudo: Nice try. You are not in the sudoers file. This incident will be reported to 제언.", "err");
      } else {
        appendTerm(`bash: ${input}: command not found (try 'help')`, "err");
      }
    }

    document.getElementById("term-run-btn").addEventListener("click", () => {
      runCommand(termIn.value);
      termIn.value = "";
      termIn.focus();
    });
    termIn.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        runCommand(termIn.value);
        termIn.value = "";
      }
    });

    // 수상한 장난감 3종 (기존 B2F 계승)
    let rockCoins = 0;
    const gachaPool = [
      "🍟 눅눅한 감자칩 (N)",
      "📄 세미콜론 빠진 과제지 (N)",
      "🧦 한 짝만 있는 양말 (N)",
      "🔌 선 꼬인 이어폰 (R)",
      "🧪 미완성 Lustyx 스크립트 (R)",
      "🌌 꿈세계의 조약돌 (SR)"
    ];
    document.getElementById("mine-rock-btn").addEventListener("click", () => {
      rockCoins++;
      document.getElementById("rock-coins").textContent = rockCoins;
    });
    document.getElementById("roll-gacha-btn").addEventListener("click", () => {
      if (rockCoins < 5) {
        document.getElementById("gacha-result").textContent = "코인이 부족합니다! 돌을 더 캐세요.";
        return;
      }
      rockCoins -= 5;
      document.getElementById("rock-coins").textContent = rockCoins;
      if (Math.random() < 0.12) {
        const flash = document.getElementById("gacha-flash");
        flash.classList.add("boom");
        setTimeout(() => flash.classList.remove("boom"), 600);
        document.getElementById("gacha-result").textContent = "🌟 [SSR] 황금 돌멩이!! (놀랍게도 아무 기능 없음)";
        C.unlockAchievement("goldrock", "✨ 황금 돌멩이를 뽑으셨습니다! (쓸모는 없습니다)");
      } else {
        document.getElementById("gacha-result").textContent =
          `획득: ${gachaPool[Math.floor(Math.random() * gachaPool.length)]}`;
      }
    });

    const errorMsgs = [
      "치명적 오류: 내일 과제 마감입니다.",
      "Warning: 커피 수치가 위험 수준입니다.",
      "Error 404: 의욕을 찾을 수 없습니다.",
      "알림: 방금 저장 버튼 누르셨나요?",
      "System: 픽뚫 확률이 100%로 상승했습니다."
    ];
    let popupCount = 0;
    function updatePopupCount() {
      popupCount = document.querySelectorAll(".fake-popup").length;
      document.getElementById("popup-count").textContent = popupCount;
    }
    document.getElementById("spawn-popup-btn").addEventListener("click", () => {
      const div = document.createElement("div");
      div.className = "fake-popup";
      div.style.left = `${Math.max(10, Math.random() * (window.innerWidth - 280))}px`;
      div.style.top = `${Math.max(60, Math.random() * (window.innerHeight - 180))}px`;
      div.innerHTML = `
        <div class="fake-popup-bar"><span>⚠️ ZEUN_ERR.dll</span><span class="fp-close" style="cursor:pointer;">✕</span></div>
        <div class="fake-popup-body"><p style="margin-bottom:10px;">${errorMsgs[Math.floor(Math.random() * errorMsgs.length)]}</p><button type="button" class="fp-ok">확인 (눈물)</button></div>
      `;
      div.querySelector(".fp-close").addEventListener("click", () => {
        div.remove();
        updatePopupCount();
      });
      div.querySelector(".fp-ok").addEventListener("click", () => {
        div.remove();
        updatePopupCount();
      });
      document.body.appendChild(div);
      updatePopupCount();
    });
    document.getElementById("clear-popup-btn").addEventListener("click", () => {
      document.querySelectorAll(".fake-popup").forEach((el) => el.remove());
      updatePopupCount();
    });

    const fortunes = [
      "✨ 대길: 오늘은 오타 없이 한 번에 컴파일됩니다.",
      "🌀 중길: 버그가 생기지만 3분 만에 해결됩니다.",
      "🔥 소길: 깃 충돌이 나지만 다행히 백업이 있습니다.",
      "💀 흉: 분명 어제까진 돌아갔던 코드가 안 돌아갑니다.",
      "🚂 대흉: 개발하려다 스타레일 켜서 3시간 삭제됩니다."
    ];
    document.getElementById("fortune-btn").addEventListener("click", () => {
      document.getElementById("fortune-result").textContent =
        fortunes[Math.floor(Math.random() * fortunes.length)];
    });
  }
})();
