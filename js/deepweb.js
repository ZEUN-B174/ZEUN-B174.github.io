/* =========================================
   ZEUN.B174 - Deep Web Logic (deepweb.js)
   Handles both gate (deepweb/index.html) and hideout (deepweb/hideout.html)
   ========================================= */
(function () {
  const C = window.ZeunCommon;
  C.initClock("#task-clock");
  C.initSfxToggle("#sfx-toggle-btn");
  const scriptEl = document.currentScript || document.querySelector('script[src*="deepweb.js"]');
  const page = (scriptEl && scriptEl.getAttribute("data-page")) || "gate";

  if (page === "gate") initGate();
  else initHideout();

  /* =========================================
     [1] 딥 웹 게이트 (deepweb/index.html)
     ========================================= */
  function initGate() {
    console.log("%c[B174.ONION] 방화벽 게이트에 도착했습니다.", "color:#00ff9d; font-size:15px; font-weight:bold;");
    console.log("%c콘솔에 bypassFirewall() 을 입력하면 즉시 우회됩니다.", "color:#a855f7; font-size:13px;");

    window.bypassFirewall = function () {
      C.storageSet(C.STORAGE_DEEPWEB, "hacker");
      C.unlockAchievement("deepweb", `${C.icon("terminal", 12)} F12 루트 우회 성공! 비밀 아지트로 이동합니다.`);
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
      btn.innerHTML = count === 3
        ? `${C.icon("unlock", 12)} 비밀 아지트 접속 (ENTER)`
        : `${C.icon("lock", 12)} 아지트 포털이 잠겨 있습니다`;
    }

    // NODE 01: 패킷 스캐너 손전등 & 암호 B174
    const wall = document.getElementById("secret-wall");
    document.getElementById("toggle-light-btn").addEventListener("click", (e) => {
      lightOn = !lightOn;
      C.playSfx("click");
      wall.classList.toggle("lit", lightOn);
      e.currentTarget.setAttribute("aria-pressed", String(lightOn));
      e.currentTarget.innerHTML = `${C.icon("sparkle", 12)} ${lightOn ? "패킷 스캐너 끄기" : "패킷 스캐너 켜기"}`;
    });
    function moveLight(cx, cy) {
      if (!lightOn) return;
      const r = wall.getBoundingClientRect();
      wall.style.setProperty("--mx", `${cx - r.left}px`);
      wall.style.setProperty("--my", `${cy - r.top}px`);
    }
    wall.addEventListener("mousemove", (e) => moveLight(e.clientX, e.clientY));
    wall.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches[0]) moveLight(e.touches[0].clientX, e.touches[0].clientY);
      },
      { passive: true }
    );
    wall.addEventListener(
      "touchmove",
      (e) => {
        if (lightOn) e.preventDefault();
        if (e.touches[0]) moveLight(e.touches[0].clientX, e.touches[0].clientY);
      },
      { passive: false }
    );

    const codeInput = document.getElementById("code-input");
    function checkCode() {
      if (locks.p1) return;
      const val = codeInput.value.trim().toUpperCase();
      if (val === "B174" || val === "174") {
        locks.p1 = true;
        C.playSfx("unlock");
        document.getElementById("box-1").classList.add("solved");
        document.getElementById("status-1").innerHTML = `${C.icon("unlock", 12)} 해제됨`;
        document.getElementById("log-1").textContent = "철컥! 블랙월 인증에 성공했습니다.";
        updateExitDoor();
      } else {
        C.playSfx("error");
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
    function clampKeyPosition() {
      const maxX = Math.max(6, keyArena.clientWidth - runawayKey.offsetWidth - 10);
      const maxY = Math.max(6, keyArena.clientHeight - runawayKey.offsetHeight - 10);
      const curLeft = parseFloat(runawayKey.style.left);
      const curTop = parseFloat(runawayKey.style.top);
      if (isFinite(curLeft)) runawayKey.style.left = `${Math.max(6, Math.min(maxX, curLeft))}px`;
      if (isFinite(curTop)) runawayKey.style.top = `${Math.max(6, Math.min(maxY, curTop))}px`;
    }
    window.addEventListener("resize", clampKeyPosition);

    function dodgeKey() {
      if (locks.p2 || keyChases >= 6) return;
      keyChases++;
      C.playSfx("boing");
      const maxX = Math.max(6, keyArena.clientWidth - runawayKey.offsetWidth - 10);
      const maxY = Math.max(6, keyArena.clientHeight - runawayKey.offsetHeight - 10);
      runawayKey.style.left = `${Math.max(6, Math.random() * maxX)}px`;
      runawayKey.style.top = `${Math.max(6, Math.random() * maxY)}px`;
      document.getElementById("log-2").textContent = tauntLines[Math.min(keyChases - 1, tauntLines.length - 1)];
    }
    runawayKey.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "mouse") dodgeKey();
    });
    runawayKey.addEventListener("click", (e) => {
      if (locks.p2) return;
      const isKeyboard = e.detail === 0;
      if (!isKeyboard && keyChases < 6) {
        dodgeKey();
        return;
      }
      locks.p2 = true;
      C.playSfx("unlock");
      runawayKey.disabled = true;
      runawayKey.innerHTML = `${C.icon("unlock", 12)} 토큰 획득 완료`;
      document.getElementById("box-2").classList.add("solved");
      document.getElementById("status-2").innerHTML = `${C.icon("unlock", 12)} 해제됨`;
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
      "콰직!! 경첩이 떨어지며 [눅눅한 감자칩] 드롭!"
    ];
    document.getElementById("knock-safe-btn").addEventListener("click", () => {
      if (hasChip) return;
      knockCount++;
      C.playSfx(knockCount >= 9 ? "unlock" : "knock");
      const msg = knockMessages[Math.min(Math.floor((knockCount - 1) / 2), 4)];
      document.getElementById("log-3").innerHTML = knockCount >= 9
        ? `(${knockCount}/9) 콰직!! 경첩이 떨어지며 [${C.icon("chip", 12)} 눅눅한 감자칩] 드롭!`
        : `(${knockCount}/9) ${msg}`;
      if (knockCount >= 9) {
        hasChip = true;
        document.getElementById("knock-safe-btn").disabled = true;
        document.getElementById("feed-star-btn").disabled = false;
      }
    });
    document.getElementById("feed-star-btn").addEventListener("click", () => {
      if (!hasChip || locks.p3) return;
      locks.p3 = true;
      C.playSfx("unlock");
      document.getElementById("feed-star-btn").disabled = true;
      document.getElementById("box-3").classList.add("solved");
      document.getElementById("status-3").innerHTML = `${C.icon("unlock", 12)} 해제됨`;
      document.getElementById("log-3").innerHTML = `${C.icon("star", 12)} : 냠냠... 맛있네요! 아지트 포털 열어드릴게요 :3`;
      updateExitDoor();
    });

    // 아지트 입장
    document.getElementById("exit-door-btn").addEventListener("click", () => {
      if (C.storageGet(C.STORAGE_DEEPWEB) !== "hacker") {
        C.storageSet(C.STORAGE_DEEPWEB, "normal");
      }
      C.playSfx("chime");
      C.unlockAchievement("deepweb", `${C.icon("onion", 12)} 방화벽 3개를 모두 뚫고 비밀 아지트에 입장했습니다!`);
      setTimeout(() => {
        window.location.href = "./hideout.html";
      }, 400);
    });
  }

  /* =========================================
     [2] 비밀 아지트 (deepweb/hideout.html)
     ========================================= */
  function initHideout() {
    console.log("%c[SIGNAL] 상단 주소창의 .onion available 게이트는 진짜입니다.", "color:#a855f7; font-size:13px; font-weight:bold;");
    console.log("%c진짜 딥 웹이 궁금하다면 Tor Browser로 눌러보세요. (주인장 PC가 켜져 있다면요...)", "color:#938bb8; font-size:12px;");

    // 실시간 셔터 영업 상태 확인 (Cloudflare Worker /status)
    const gateBtn = document.getElementById("onion-gate-btn");
    const statusLabel = document.getElementById("onion-status-label");
    if (gateBtn && statusLabel && typeof fetch === "function") {
      fetch("https://b174-gate.zeun-b174.workers.dev/status", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!data || typeof data.open !== "boolean") return;
          if (data.open) {
            gateBtn.classList.add("is-open");
            gateBtn.classList.remove("is-closed");
            statusLabel.textContent = ".onion · OPEN";
            gateBtn.title = "현재 영업 중! Tor Browser로 누르면 진짜 .onion 아카이브로 연결됩니다";
          } else {
            gateBtn.classList.add("is-closed");
            gateBtn.classList.remove("is-open");
            statusLabel.textContent = ".onion · CLOSED";
            gateBtn.title = "현재 셔터가 내려가 있습니다 (주인장 PC 오프라인)";
          }
        })
        .catch(() => {
          // 오프라인/차단 시 기본 .onion available 표기 유지
        });
    }

    let saved = C.storageGet(C.STORAGE_DEEPWEB);
    if (!saved) {
      saved = "intruder";
      C.storageSet(C.STORAGE_DEEPWEB, "intruder");
    }
    const pill = document.getElementById("access-status-pill");
    if (saved === "hacker") {
      pill.innerHTML = `${C.icon("terminal", 11)} F12 루트 해커 인증됨`;
    } else if (saved === "normal") {
      pill.innerHTML = `${C.icon("unlock", 11)} 방화벽 돌파 탐사자 인증됨`;
    } else {
      pill.innerHTML = `${C.icon("onion", 11)} URL 직통 침입자(?)`;
    }

    // 아지트 도달 시 업적 자동 확인
    C.unlockAchievement("deepweb");
    C.renderAchievements();

    // 탭 전환 (ARIA + 좌/우 화살표 키보드 내비게이션)
    const tabs = Array.from(document.querySelectorAll(".note-tab"));
    const panes = document.querySelectorAll(".note-pane");
    function activateTab(tab, focusTab) {
      const key = tab.getAttribute("data-tab");
      tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
      });
      panes.forEach((p) => p.classList.toggle("active", p.id === `pane-${key}`));
      if (focusTab) tab.focus();
    }
    tabs.forEach((tab, idx) => {
      tab.addEventListener("click", () => {
        C.playSfx("click");
        activateTab(tab, false);
      });
      tab.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          const dir = e.key === "ArrowRight" ? 1 : -1;
          const next = tabs[(idx + dir + tabs.length) % tabs.length];
          C.playSfx("click");
          activateTab(next, true);
        }
      });
    });

    // 03.02 타임캡슐
    const ddayText = document.getElementById("capsule-dday-text");
    const secretMsg = document.getElementById("bday-secret-msg");
    if (C.isBirthdayToday()) {
      ddayText.innerHTML = `${C.icon("sparkle", 12)} 오늘은 진짜 3월 2일! 타임캡슐 봉인이 자동으로 풀렸습니다!`;
      secretMsg.classList.add("open");
    } else {
      const days = C.getDaysUntilBirthday();
      ddayText.textContent = `다음 3월 2일 생일까지 D-${days} 남았습니다. (궁금하면 미리 열어볼 수도 있어요!)`;
    }
    document.getElementById("open-capsule-btn").addEventListener("click", () => {
      secretMsg.classList.add("open");
      C.spawnConfetti(50);
      C.playSfx("bday");
      C.unlockAchievement("bday", `${C.icon("cake", 12)} 03.02 타임캡슐을 열었습니다! 축하 고마워요!`);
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
      C.playSfx("key");
      appendTerm(`zeun@b174:~$ ${input}`, "cmd");
      const cmd = input.replace(/\s+/g, " ").toLowerCase();

      if (cmd === "help") {
        appendTerm(
          [
            "Available commands:",
            "  help          - 명령어 목록",
            "  whoami        - 주인장 프로필 요약",
            "  ls            - 숨겨진 파일 목록",
            "  cat secret.txt - 비밀 메시지 열람",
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
        appendTerm("[비밀] XEWNISTAN 이번엔 제발 안 던지고 완성할 거임 (진짜로) (아마도)");
      } else if (cmd === "play 1") {
        appendTerm("[DSP] 자작곡 고문실(Harlot in Phantasmagoria)로 이동합니다...");
        setTimeout(() => {
          window.location.href = "../games/mangle.html?track=0";
        }, 450);
      } else if (cmd === "play 2") {
        appendTerm("[DSP] 자작곡 고문실(KILL YOURSELF)로 이동합니다...");
        setTimeout(() => {
          window.location.href = "../games/mangle.html?track=1";
        }, 450);
      } else if (cmd === "birthday") {
        const d = C.getDaysUntilBirthday();
        appendTerm(d === 0 ? "[03.02] TODAY IS 03.02! HAPPY BIRTHDAY ZEUN!" : `[03.02] Next birthday (03.02): D-${d}`);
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
        C.playSfx("error");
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
    const konamiBonusRaw = C.storageGet(C.STORAGE_KONAMI_COINS);
    const konamiBonus = parseInt(konamiBonusRaw || "0", 10);
    if (konamiBonus > 0) {
      rockCoins += konamiBonus;
      document.getElementById("rock-coins").textContent = rockCoins;
      C.storageSet(C.STORAGE_KONAMI_COINS, "claimed");
      C.showToast(`${C.icon("star", 12)} 코나미 치트 보너스!`, `비밀 아지트 돌멩이 코인 +${konamiBonus}개 지급 완료!`);
    }
    const gachaPool = [
      { icon: "chip", label: "눅눅한 감자칩 (N)" },
      { icon: "doc", label: "세미콜론 빠진 과제지 (N)" },
      { icon: "rock", label: "그냥 길바닥 돌멩이 (N)" },
      { icon: "bolt", label: "선 꼬인 이어폰 (R)" },
      { icon: "flask", label: "미완성 Lustyx 스크립트 (R)" },
      { icon: "planet", label: "꿈세계의 조약돌 (SR)" }
    ];
    document.getElementById("mine-rock-btn").addEventListener("click", () => {
      rockCoins++;
      C.playSfx("rock");
      document.getElementById("rock-coins").textContent = rockCoins;
    });
    document.getElementById("roll-gacha-btn").addEventListener("click", () => {
      if (rockCoins < 5) {
        C.playSfx("error");
        document.getElementById("gacha-result").textContent = "코인이 부족합니다! 돌을 더 캐세요.";
        return;
      }
      rockCoins -= 5;
      document.getElementById("rock-coins").textContent = rockCoins;
      if (Math.random() < 0.12) {
        if (!C.prefersReducedMotion()) {
          const flash = document.getElementById("gacha-flash");
          flash.classList.add("boom");
          setTimeout(() => flash.classList.remove("boom"), 600);
        }
        C.playSfx("gacha");
        document.getElementById("gacha-result").innerHTML = `${C.icon("star", 12)} [SSR] 황금 돌멩이!! (놀랍게도 아무 기능 없음)`;
        C.unlockAchievement("goldrock", `${C.icon("sparkle", 12)} 황금 돌멩이를 뽑으셨습니다! (쓸모는 없습니다)`);
      } else {
        C.playSfx("pop");
        const item = gachaPool[Math.floor(Math.random() * gachaPool.length)];
        document.getElementById("gacha-result").innerHTML = `획득: ${C.icon(item.icon, 12)} ${item.label}`;
      }
    });

    const errorTitles = [
      "ZEUN_ERR.dll",
      "SLEEP_MANAGER.sys",
      "GPA_GUARD.exe",
      "GACHA_RATE.dll",
      "SEGFAULT_0302.vxd",
      "RENPY_SAVE.bak",
      "LUSTYX_AST.dll",
      "KERNEL_PANIC.sys",
      "CAFFEINE_DRIVER.drv",
      "GIT_CONFLICT.exe"
    ];
    const errorOkLabels = [
      "확인 (눈물)",
      "알겠습니다...",
      "Ctrl+S 누르기",
      "무시하고 코딩",
      "재부팅 거부",
      "일단 닫기",
      "살려주세요",
      "포기하기",
      "내일의 나에게 맡김",
      "Stack Overflow 검색"
    ];
    const errorMsgs = [
      "치명적 오류: 내일 과제 마감입니다.",
      "Warning: 커피 수치가 위험 수준입니다.",
      "Error 404: 의욕을 찾을 수 없습니다.",
      "알림: 방금 저장 버튼 누르셨나요?",
      "System: 픽뚫 확률이 100%로 상승했습니다.",
      "Segmentation fault (core dumped) — 원인은 당신의 눈꺼풀입니다.",
      "Fatal: git push --force 를 눌렀던 것 같습니다.",
      "Warning: 어제 분명 돌아갔던 코드가 오늘은 안 돌아갑니다.",
      "Error: '잠깐만 스타레일 일퀘만...'이 3시간 경과를 감지했습니다.",
      "Notice: 개척력이 240/240으로 넘쳤습니다. 유물을 캐세요.",
      "ParserError: Lustyx 스크립트가 주인의 멘탈을 해석할 수 없습니다.",
      "Ren'Py Traceback: XEWNISTAN 이번엔 진짜 안 던지는 거 맞죠?",
      "RuntimeError: 세미콜론 하나 찾느라 새벽 4시가 되었습니다.",
      "TypeError: undefined is not a valid reason to skip sleep.",
      "Critical: 콘솔에 console.log('여기까지 옴')이 47개 남아있습니다.",
      "Alert: 마감 10분 전, 교수님이 공지사항을 수정했습니다.",
      "OutOfMemoryError: 크롬 탭을 83개 열어두셨습니다.",
      "AudioEngine: 비트크러셔와 디스토션을 동시에 100%로 올렸습니다.",
      "Warning: 지금 누른 버튼이 무엇을 망가뜨릴지 아무도 모릅니다.",
      "Error 418: I'm a teapot. 커피 대신 보리차를 내려드립니다.",
      "System: TODO 주석의 평균 수명이 1년 6개월을 돌파했습니다.",
      "NullPointerException: 연휴 계획이 null을 반환했습니다.",
      "BackupAlert: final_진짜최종_v3_수정완료_찐막.zip 이 손상되었습니다.",
      "CompilerWarning: 변수명 temp2, aaaa, wtf 는 권장되지 않습니다.",
      "SecurityNotice: F12 개발자 도구를 열면 뭔가 보일지도 모릅니다.",
      "BatteryLow: 주인장의 집중력이 2% 남았습니다. 즉시 충전하세요.",
      "Windows 98: 키보드가 감지되지 않았습니다. F1 키를 눌러 계속하세요.",
      "Kernel: 사실 이 에러창을 닫아도 아무 일도 일어나지 않습니다.",
      "OnionNotice: 가짜 딥웹 말고 진짜 .onion 도 어딘가에 열려 있습니다. (Tor Browser 권장)"
    ];
    let popupCount = 0;
    let topPopupZ = 7000;
    function updatePopupCount() {
      popupCount = document.querySelectorAll(".fake-popup").length;
      document.getElementById("popup-count").textContent = popupCount;
    }
    document.getElementById("spawn-popup-btn").addEventListener("click", () => {
      const div = document.createElement("div");
      div.className = "fake-popup";
      div.style.left = `${Math.max(8, Math.random() * Math.max(10, window.innerWidth - 276))}px`;
      div.style.top = `${Math.max(60, Math.random() * Math.max(10, window.innerHeight - 180))}px`;
      div.style.zIndex = String(++topPopupZ);
      div.addEventListener("mousedown", () => {
        div.style.zIndex = String(++topPopupZ);
      });
      const title = errorTitles[Math.floor(Math.random() * errorTitles.length)];
      const msg = errorMsgs[Math.floor(Math.random() * errorMsgs.length)];
      const okText = errorOkLabels[Math.floor(Math.random() * errorOkLabels.length)];
      div.innerHTML = `
        <div class="fake-popup-bar">
          <span class="fake-popup-title">${C.icon("warn", 12)} ${title}</span>
          <button type="button" class="fp-close" aria-label="닫기">✕</button>
        </div>
        <div class="fake-popup-body">
          <p style="margin-bottom:12px;">${msg}</p>
          <button type="button" class="fp-ok">${okText}</button>
        </div>
      `;
      div.querySelector(".fp-close").addEventListener("click", () => {
        C.playSfx("click");
        div.remove();
        updatePopupCount();
      });
      div.querySelector(".fp-ok").addEventListener("click", () => {
        C.playSfx("click");
        div.remove();
        updatePopupCount();
      });
      document.body.appendChild(div);
      C.playSfx("error");
      updatePopupCount();
    });
    document.getElementById("clear-popup-btn").addEventListener("click", () => {
      C.playSfx("click");
      document.querySelectorAll(".fake-popup").forEach((el) => el.remove());
      updatePopupCount();
    });

    const fortunes = [
      { icon: "sparkle", text: "대길: 오늘은 오타 없이 한 번에 컴파일됩니다." },
      { icon: "vortex", text: "중길: 버그가 생기지만 3분 만에 해결됩니다." },
      { icon: "fire", text: "소길: 깃 충돌이 나지만 다행히 백업이 있습니다." },
      { icon: "skull", text: "흉: 분명 어제까진 돌아갔던 코드가 안 돌아갑니다." },
      { icon: "train", text: "대흉: 개발하려다 스타레일 켜서 3시간 삭제됩니다." }
    ];
    document.getElementById("fortune-btn").addEventListener("click", () => {
      C.playSfx("magic");
      const f = fortunes[Math.floor(Math.random() * fortunes.length)];
      document.getElementById("fortune-result").innerHTML = `${C.icon(f.icon, 12)} ${f.text}`;
    });
  }
})();
