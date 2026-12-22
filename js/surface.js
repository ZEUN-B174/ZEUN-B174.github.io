/* =========================================
   ZEUN.B174 - Surface Web Logic (surface.js)
   ========================================= */
(function () {
  const C = window.ZeunCommon;
  const originalTitle = "ZEUN Web | 제언";

  let isRoutingToDeepWeb = false;
  let isProfMode = false;
  let isBlackout = false;

  C.initClock("#task-clock");
  C.initSfxToggle("#sfx-toggle-btn");
  C.renderDirectoryTree("#folder-tree", { root: ".", current: "index" });

  function applySavedState() {
    const saved = localStorage.getItem(C.STORAGE_DEEPWEB);
    const badge = document.getElementById("survivor-badge");
    const menu = document.getElementById("unlocked-menu");
    if (saved === "normal" || saved === "hacker") {
      badge.style.display = "inline-flex";
      badge.style.alignItems = "center";
      badge.style.gap = "4px";
      badge.innerHTML = saved === "hacker"
        ? `${C.icon("terminal", 11)} 루트 해커`
        : `${C.icon("onion", 11)} 딥 웹 탐사자`;
      menu.style.display = "block";
    } else {
      badge.style.display = "none";
      menu.style.display = "none";
    }
    C.renderAchievements();
  }
  applySavedState();

  // 콘솔 이스터에그
  console.log("%c[F12] 개발자 도구를 열어보셨군요! 컴공의 향기가 납니다.", "color:#7b6be6; font-size:16px; font-weight:bold;");
  console.log("%c표면 웹 너머 비밀 아지트에 접속하려면 connectDeepWeb() 를 입력해 보세요 :3", "color:#00aa66; font-size:13px;");
  window.connectDeepWeb = function () {
    enterDeepWeb("콘솔에서 심층 라우팅 명령(connectDeepWeb)을 실행하셨습니다.");
  };

  // 탭 이탈 제목 변화
  document.addEventListener("visibilitychange", () => {
    document.title = document.hidden ? "저 버리고 가시는 거예요...? :3" : originalTitle;
  });

  // 윈도우 장식 버튼
  document.getElementById("fake-close-btn").addEventListener("click", () => {
    C.playSfx("error");
    C.showToast("✕ 닫기 거부", "이 창은 닫을 수 없습니다. 저랑 더 놀아요 :3");
  });
  document.getElementById("fake-min-btn").addEventListener("click", () => {
    C.playSfx("click");
    C.showToast("_ 최소화 실패", "최소화하기엔 너무 존재감이 큽니다.");
  });
  document.getElementById("fake-max-btn").addEventListener("click", () => {
    C.playSfx("click");
    C.showToast("□ 최대화", "이미 화면 꽉 차게 최대화되어 있습니다!");
  });
  const startMenuBtn = document.getElementById("start-menu-btn");
  if (startMenuBtn) {
    startMenuBtn.addEventListener("click", () =>
      C.showToast("ZEUN Web", "좌측 SECRETS.log 의 ??? 를 전부 찾아보세요! 주소창도 수상할지도...?")
    );
  }

  // 주소창 딥 웹 진입
  const urlInput = document.getElementById("fake-url-input");
  function handleAddressGo() {
    const val = urlInput.value.trim().toLowerCase();
    const keywords = ["b174", "onion", "deep", "zeun://", "딥웹", "비밀", "basement", "hideout", "b1f"];
    if (keywords.some((k) => val.includes(k))) {
      enterDeepWeb("주소창에서 .onion 심층 노드를 직접 호출하셨군요... 연결합니다.");
    } else {
      C.playSfx("error");
      C.showToast(`${C.icon("globe", 13)} ZEUN 탐색기`, "어디 가시게요? 여기 말고 b174.onion 같은 건... 모릅니다 :3");
    }
  }
  document.getElementById("fake-go-btn").addEventListener("click", handleAddressGo);
  urlInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") handleAddressGo();
  });

  // 교수님 모드
  const profBtn = document.getElementById("prof-mode-btn");
  profBtn.addEventListener("click", () => {
    isProfMode = !isProfMode;
    C.playSfx("click");
    profBtn.classList.toggle("active", isProfMode);
    profBtn.innerHTML = `${C.icon("grad", 13)} ${isProfMode ? "교수님 ON" : "교수님 모드"}`;
    if (isProfMode) {
      document.getElementById("bio-text").textContent =
        "컴퓨터공학을 전공하며 소프트웨어 아키텍처와 컴파일러 이론을 성실히 탐구하는 학부생입니다.";
      document.getElementById("focus-text").textContent = "전공 심화 학습 및 프로젝트 고도화";
      document.getElementById("stamina-stat").innerHTML = `${C.icon("doc", 13)} 학점 관리 진행 중`;
      document.getElementById("xewnistan-desc").textContent =
        "Python(Ren'Py) 기반 상태 머신과 확률적 이벤트 트리를 적용한 턴제 전략 어드벤처 프로젝트입니다.";
      document.getElementById("lustyx-title").innerHTML = `${C.icon("doc", 16)} Custom-DSL Interpreter`;
      document.getElementById("lustyx-pill").textContent = "v1.2.1 · Compiler";
      document.getElementById("lustyx-desc").textContent =
        "렉시컬 스코프, 클로저, 객체지향 상속 및 구조화 예외 처리를 외부 의존성 없이 구현한 재귀 하강 인터프리터 연구 프로젝트입니다.";
      document.getElementById("lustyx-links").style.visibility = "hidden";
      document.getElementById("nav-lustyx").style.display = "none";
      document.getElementById("nav-lustyx-web").style.display = "none";
      document.getElementById("nav-play").style.display = "none";
      document.getElementById("trashcan-btn").style.visibility = "hidden";
      C.unlockAchievement("prof", "교수님 시야로부터 Lustyx를 완벽하게 은폐했습니다!");
    } else {
      document.getElementById("bio-text").textContent =
        "컴퓨터공학을 전공하며 게임과 프로그래밍, 그림, 작곡, 그리고 수상한 웹 장난감들을 만드는 대학생입니다.";
      document.getElementById("focus-text").textContent = "XEWNISTAN 안 던지고 개발 중";
      document.getElementById("stamina-stat").innerHTML = `${C.icon("train", 13)} 개척력 <span class="nf-bar">[██████████]</span> 240 / 240`;
      document.getElementById("xewnistan-desc").textContent =
        "자각몽 기계 '드림링크'로 변화무쌍한 꿈세계(허수의 바다)를 탐사하는 Ren'Py 기반 턴제 로그라이트 게임. 정신력이 HP를 대체하며 이성치에 따라 스킬과 이벤트가 변합니다.";
      document.getElementById("lustyx-title").innerHTML = `${C.icon("flask", 16)} Lustyx (.lx)`;
      document.getElementById("lustyx-pill").textContent = "v1.2.1 · Esolang";
      document.getElementById("lustyx-desc").textContent =
        "바이브코딩으로 만든 조금 이상한 난해한 프로그래밍 언어 인터프리터... 인데 렉시컬 스코프·클로저·OOP·동시성·예외 처리까지 지원하고 웹 플레이그라운드와 VSCode 확장까지 있습니다.";
      document.getElementById("lustyx-links").style.visibility = "visible";
      document.getElementById("nav-lustyx").style.display = "list-item";
      document.getElementById("nav-lustyx-web").style.display = "list-item";
      document.getElementById("nav-play").style.display = "list-item";
      document.getElementById("trashcan-btn").style.visibility = "visible";
    }
  });

  // 생일(3월 2일) 이벤트
  const bdayStat = document.getElementById("birthday-stat");
  const realBday = C.isBirthdayToday();

  function updateBdayStatLabel() {
    if (C.isBirthdayToday()) {
      bdayStat.innerHTML = `${C.icon("cake", 13)} 오늘 생일! (03.02)`;
    } else {
      const days = C.getDaysUntilBirthday();
      bdayStat.innerHTML = `${C.icon("cake", 13)} 3월 2일 (D-${days})`;
    }
  }
  updateBdayStatLabel();

  function setBirthdayMode(on, celebrate) {
    document.body.classList.toggle("birthday-mode", on);
    if (on && celebrate) {
      C.spawnConfetti(48);
    }
  }

  if (realBday) {
    setBirthdayMode(true, true);
    setTimeout(() => {
      C.showToast(`${C.icon("cake", 13)} HAPPY BIRTHDAY ZEUN!`, "오늘은 3월 2일, 제언의 생일입니다! 상단 배너의 촛불을 꺼보세요!");
    }, 500);
  }

  function triggerBirthdayPreview() {
    const isNowOn = !document.body.classList.contains("birthday-mode");
    setBirthdayMode(isNowOn, isNowOn);
    C.playSfx(isNowOn ? "bday" : "click");
    if (isNowOn && !realBday) {
      const days = C.getDaysUntilBirthday();
      C.showToast(`${C.icon("cake", 13)} 생일 이벤트 미리보기`, `실제 생일(3월 2일)까지 D-${days} 남았지만 미리 축하 파티를 열었습니다!`);
    }
  }

  bdayStat.addEventListener("click", triggerBirthdayPreview);
  document.getElementById("close-bday-banner-btn").addEventListener("click", () => {
    C.playSfx("click");
    setBirthdayMode(false, false);
  });
  document.getElementById("blow-candles-btn").addEventListener("click", () => {
    C.spawnConfetti(60);
    C.playSfx("bday");
    C.unlockAchievement("bday", `후우~ 촛불을 껐습니다! 제언의 3월 2일을 축하해주셔서 고마워요! ${C.icon("cake", 13)}`);
  });

  // 다크모드 (6연타 정전 손전등)
  const themeBtn = C.initTheme("#theme-toggle-btn");
  const blackoutOverlay = document.getElementById("blackout-overlay");
  let themeClicks = 0;
  let themeResetTimer;

  function updateBlackoutBeam(x, y) {
    if (!isBlackout) return;
    blackoutOverlay.style.setProperty("--bx", `${x}px`);
    blackoutOverlay.style.setProperty("--by", `${y}px`);
  }
  window.addEventListener("mousemove", (e) => updateBlackoutBeam(e.clientX, e.clientY));
  window.addEventListener(
    "touchmove",
    (e) => {
      if (e.touches[0]) updateBlackoutBeam(e.touches[0].clientX, e.touches[0].clientY);
    },
    { passive: true }
  );

  function setBlackout(on) {
    isBlackout = on;
    document.body.classList.toggle("blackout-mode", on);
  }

  themeBtn.addEventListener("click", (e) => {
    if (isRoutingToDeepWeb) return;
    const isDark = document.body.classList.toggle("dark-mode");
    localStorage.setItem(C.STORAGE_THEME, isDark ? "dark" : "light");
    C.setThemeBtnContent(themeBtn, isDark);

    themeClicks++;
    clearTimeout(themeResetTimer);
    themeResetTimer = setTimeout(() => {
      themeClicks = 0;
    }, 2400);
    if (themeClicks === 4) {
      C.playSfx("error");
      C.showToast(`${C.icon("bulb", 13)} 경고`, "스위치 그렇게 딸깍거리면 전구 나가요...");
    }
    if (themeClicks >= 6) {
      themeClicks = 0;
      updateBlackoutBeam(e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight / 2);
      setBlackout(true);
      C.playSfx("poweroff");
      C.unlockAchievement("bulb", `${C.icon("bolt", 13)} 펑! 전구가 나갔습니다! 손전등으로 어둠 속 두꺼비집과 야광 단서를 찾으세요.`);
    } else {
      C.playSfx("click");
    }
  });
  document.getElementById("breaker-btn").addEventListener("click", () => {
    setBlackout(false);
    C.playSfx("poweron");
    C.showToast(`${C.icon("bolt", 13)} 전력 복구`, "두꺼비집을 다시 올렸습니다!");
  });

  // 아바타 원심분리기 회전 이스터에그
  const avatarImg = document.getElementById("avatar-img");
  const rpmBadge = document.getElementById("rpm-badge");
  const bubble = document.getElementById("speech-bubble");
  let bubbleTimer;
  let spinAngle = 0;
  let spinRpm = 0;
  let spinRaf = null;
  let lastSpinTs = 0;
  let ejectAccum = 0;
  let spinUnlocked = false;
  let settling = false;
  let settleStartAngle = 0;
  let settleTargetAngle = 0;
  let settleStartTs = 0;
  let settleDuration = 500;

  function showAvatarBubble(text, ms) {
    bubble.textContent = text;
    bubble.classList.add("show");
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => bubble.classList.remove("show"), ms || 1500);
  }

  function spawnSpinParticle(x, y, angleRad, speed) {
    const symbols = ["vortex", "star", "sparkle", "heart", "bolt"];
    const p = document.createElement("span");
    p.className = "pop-particle";
    const size = Math.round(14 + Math.random() * 10);
    p.innerHTML = C.icon(symbols[Math.floor(Math.random() * symbols.length)], size);
    p.style.left = `${x}px`;
    p.style.top = `${y}px`;
    p.style.lineHeight = "1";
    document.body.appendChild(p);
    const dist = 70 + speed * 85 + Math.random() * 60;
    requestAnimationFrame(() => {
      p.style.transform = `translate(${Math.cos(angleRad) * dist}px, ${Math.sin(angleRad) * dist}px) rotate(${(Math.random() - 0.5) * 420}deg) scale(0.35)`;
      p.style.opacity = "0";
    });
    setTimeout(() => p.remove(), 880);
  }

  function spawnOverdriveBurst() {
    const rect = avatarImg.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    for (let i = 0; i < 24; i++) {
      const ang = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.2;
      spawnSpinParticle(cx, cy, ang, 1.4);
    }
    document.body.classList.add("shaking");
    setTimeout(() => document.body.classList.remove("shaking"), 280);
  }

  function stepSpin(ts) {
    if (!lastSpinTs) lastSpinTs = ts;
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastSpinTs) / 1000));
    lastSpinTs = ts;

    // 정면(360° 배수)으로 자연스럽게 감속 안착
    if (settling) {
      const p = Math.min(1, (ts - settleStartTs) / settleDuration);
      const ease = 1 - Math.pow(1 - p, 3);
      const angle = settleStartAngle + (settleTargetAngle - settleStartAngle) * ease;
      const scale = 1 + 0.02 * (1 - ease);
      avatarImg.style.transform = `rotate(${angle.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
      avatarImg.style.filter = "none";
      rpmBadge.style.opacity = String((1 - p).toFixed(2));
      if (p >= 1) {
        resetSpin();
        return;
      }
      spinRaf = requestAnimationFrame(stepSpin);
      return;
    }

    // 1 RPM = 6 deg/sec
    spinAngle = (spinAngle + spinRpm * 6 * dt) % 360000;
    spinRpm *= Math.pow(0.56, dt);

    if (spinRpm < 28) {
      settling = true;
      settleStartTs = ts;
      settleStartAngle = spinAngle;
      const rem = ((spinAngle % 360) + 360) % 360;
      if (rem < 35 && spinRpm < 14) {
        settleTargetAngle = spinAngle - rem;
      } else {
        settleTargetAngle = spinAngle + (360 - rem);
      }
      settleDuration = Math.min(850, Math.max(300, Math.abs(settleTargetAngle - spinAngle) * 2.5));
      spinRaf = requestAnimationFrame(stepSpin);
      return;
    }

    const blurPx = spinRpm > 450 ? Math.min(3.5, (spinRpm - 450) / 360) : 0;
    const stretch = 1 + Math.min(0.12, spinRpm / 12000);
    avatarImg.style.transform = `rotate(${spinAngle}deg) scale(${stretch})`;
    avatarImg.style.filter = blurPx > 0.1
      ? `blur(${blurPx.toFixed(2)}px) saturate(${(1 + spinRpm / 1600).toFixed(2)})`
      : "none";

    const roundedRpm = Math.round(spinRpm);
    rpmBadge.style.opacity = "1";
    rpmBadge.innerHTML = `${C.icon("vortex", 12)} ${roundedRpm} RPM`;
    rpmBadge.classList.add("show");
    rpmBadge.classList.toggle("overdrive", spinRpm >= 1000);

    // 500 RPM 이상에서 원심력으로 이모지 사출
    if (spinRpm >= 500) {
      ejectAccum += dt * (spinRpm / 180);
      while (ejectAccum >= 1) {
        ejectAccum -= 1;
        const rect = avatarImg.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const rad = Math.random() * Math.PI * 2;
        spawnSpinParticle(cx + Math.cos(rad) * 44, cy + Math.sin(rad) * 44, rad, spinRpm / 1200);
      }
    }

    spinRaf = requestAnimationFrame(stepSpin);
  }

  function resetSpin() {
    if (spinRaf) {
      cancelAnimationFrame(spinRaf);
      spinRaf = null;
    }
    settling = false;
    spinRpm = 0;
    spinAngle = 0;
    lastSpinTs = 0;
    ejectAccum = 0;
    avatarImg.style.transform = "rotate(0deg) scale(1)";
    avatarImg.style.filter = "none";
    rpmBadge.style.opacity = "1";
    rpmBadge.classList.remove("show", "overdrive");
  }

  avatarImg.addEventListener("click", () => {
    if (isRoutingToDeepWeb) return;
    if (settling) {
      const p = Math.min(1, (performance.now() - settleStartTs) / settleDuration);
      const ease = 1 - Math.pow(1 - p, 3);
      spinAngle = settleStartAngle + (settleTargetAngle - settleStartAngle) * ease;
      settling = false;
      rpmBadge.style.opacity = "1";
    }
    spinRpm = Math.min(2400, spinRpm + 150 + Math.min(180, spinRpm * 0.14));
    C.playSfx("spin", { rpm: spinRpm });

    if (spinRpm >= 1000) {
      showAvatarBubble("1000 RPM 돌파!! 탈수 완료!!", 1900);
      if (!spinUnlocked) {
        spinUnlocked = true;
        spawnOverdriveBurst();
        C.unlockAchievement("spin", `${C.icon("vortex", 13)} 1000 RPM 돌파! 제언을 인간 원심분리기로 만들어버렸습니다!`);
      }
    } else if (spinRpm >= 700) {
      showAvatarBubble("원심력 미쳤다!! 날아갈 것 같아요!!", 1400);
    } else if (spinRpm >= 300) {
      showAvatarBubble("어지러워요 그만 돌려요!!", 1400);
    } else {
      showAvatarBubble("어, 돌아가는데요?", 1300);
    }

    if (!spinRaf) {
      lastSpinTs = 0;
      spinRaf = requestAnimationFrame(stepSpin);
    }
  });

  // 쓰레기통, 개척력, 바이브, 코나미 코드
  let trashCount = 0;
  const trashLines = [
    "평범한 쓰레기통이다. 하지만 왠지 뒤져보고 싶다...",
    "눅눅한 감자칩 부스러기와 깨진 패킷 조각이 보인다.",
    `${C.icon("trash", 13)} [삭제된 패킷] 획득! (메모: '딥 웹 방화벽 접근 키: B174')`
  ];
  document.getElementById("trashcan-btn").addEventListener("click", () => {
    trashCount++;
    C.playSfx("click");
    const msg = trashLines[Math.min(trashCount - 1, trashLines.length - 1)];
    if (trashCount >= 3) C.unlockAchievement("trash", msg);
    else C.showToast(`${C.icon("trash", 13)} 쓰레기통 조사`, msg);
  });

  document.getElementById("stamina-stat").addEventListener("click", () => {
    if (!isProfMode) C.unlockAchievement("stamina", "앗, 개척력 넘쳤네... (유물 캐러 가야 함)");
  });
  document.getElementById("vibe-chip").addEventListener("click", () =>
    C.unlockAchievement("vibe", "AI를 정중하게(?) 설득해서 개발합니다.")
  );

  const konamiSeq = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  let konamiIdx = 0;
  window.addEventListener("keydown", (e) => {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (key === konamiSeq[konamiIdx]) {
      konamiIdx++;
      if (konamiIdx === konamiSeq.length) {
        konamiIdx = 0;
        const flash = document.getElementById("gacha-flash");
        flash.classList.add("boom");
        setTimeout(() => flash.classList.remove("boom"), 700);
        C.playSfx("gacha");
        C.unlockAchievement("konami", `${C.icon("sparkle", 13)} 황금빛 5성 가챠 이펙트! (하지만 픽뚫입니다)`);
      }
    } else {
      konamiIdx = 0;
    }
  });

  // 바닥(©) 5회 클릭 -> 딥 웹 게이트 진입
  let copyCount = 0;
  const copyTrigger = document.getElementById("copyright-trigger");
  const copyLines = [
    "© 2026 ZEUN (밟지 마세요)",
    "© 2026 ZEUN (신호 노이즈...)",
    "© 2026 ZEUN (프로토콜 균열 중!!)",
    "© 2026 ZEUN (한 번만 더?)"
  ];
  copyTrigger.addEventListener("click", () => {
    if (isRoutingToDeepWeb) return;
    copyCount++;
    C.playSfx("click");
    if (copyCount < 5) {
      copyTrigger.textContent = copyLines[copyCount - 1];
    } else {
      enterDeepWeb("작업표시줄 경계가 뚫려 딥 웹 게이트로 리다이렉트됩니다.");
    }
  });

  function enterDeepWeb(reason) {
    if (isRoutingToDeepWeb) return;
    isRoutingToDeepWeb = true;
    setBlackout(false);
    C.playSfx("breach");
    document.body.classList.add("shaking");
    document.querySelectorAll(".fallable").forEach((el, idx) => {
      setTimeout(() => {
        el.style.filter = "hue-rotate(120deg) contrast(1.4)";
        el.style.transform = `translate(${(Math.random() - 0.5) * 90}px, 18px) skewX(${(Math.random() - 0.5) * 10}deg)`;
        el.style.opacity = "0.18";
      }, idx * 40);
    });
    const overlay = document.getElementById("deepweb-transition");
    document.getElementById("transition-reason").textContent = reason;
    setTimeout(() => {
      document.body.classList.remove("shaking");
      overlay.classList.add("active");
    }, 650);
    setTimeout(() => {
      window.location.href = "./deepweb/index.html";
    }, 1850);
  }

  // 기록 초기화
  document.getElementById("reset-save-btn").addEventListener("click", () => {
    localStorage.removeItem(C.STORAGE_DEEPWEB);
    localStorage.removeItem(C.STORAGE_ACH);
    setBlackout(false);
    resetSpin();
    spinUnlocked = false;
    copyCount = 0;
    trashCount = 0;
    copyTrigger.textContent = "© 2026 ZEUN";
    applySavedState();
    C.playSfx("click");
    C.showToast(`${C.icon("refresh", 13)} 초기화 완료`, "모든 업적과 딥 웹 접속 기록을 지웠습니다.");
  });
})();
