/* =========================================
   ZEUN.B174 - Lustyx Project Page (lustyx.js)
   ========================================= */
(function () {
  const C = window.ZeunCommon;
  C.renderDirectoryTree("#folder-tree", { root: "..", current: "lustyx" });
  C.initClock("#task-clock");
  C.initSfxToggle("#sfx-toggle-btn");
  C.initTheme("#theme-toggle-btn", { bindClick: true });

  // 창 안에서 플레이그라운드 iframe 토글
  const embedWrap = document.getElementById("embed-wrap");
  const frame = document.getElementById("playground-frame");
  const embedBtn = document.getElementById("toggle-embed-btn");
  let embedOpen = false;

  embedBtn.addEventListener("click", () => {
    embedOpen = !embedOpen;
    C.playSfx("click");
    if (embedOpen) {
      if (!frame.src) frame.src = "https://zeun-b174.github.io/Lustyx/playground/";
      embedWrap.style.display = "block";
      embedBtn.textContent = "✕ 플레이그라운드 닫기";
      embedBtn.setAttribute("aria-expanded", "true");
    } else {
      embedWrap.style.display = "none";
      embedBtn.innerHTML = `${C.icon("screen", 12)} 이 창 안에서 플레이그라운드 열기`;
      embedBtn.setAttribute("aria-expanded", "false");
    }
  });

  // 변명 컴파일러
  const excuses = [
    "\"교수님, 이것은 단순 장난이 아니라 재귀 하강 파서와 클로저 스코프 구현 실습입니다.\"",
    "\"키워드 이름만 조금 독특할 뿐, 내부 AST와 런타임 환경은 지극히 학술적입니다.\"",
    "\"Pyodide WebAssembly 포팅과 VSCode 확장 개발 경험을 쌓기 위함이었습니다.\"",
    "\"제발 보지 말아주세요... 아니, 보셨다면 A+만 주시면 감사하겠습니다.\""
  ];
  let excuseIdx = 0;

  document.getElementById("compile-excuse-btn").addEventListener("click", () => {
    C.playSfx("key");
    const out = document.getElementById("terminal-out");
    const line = excuses[excuseIdx % excuses.length];
    excuseIdx++;
    out.textContent =
      `$ lx run excuse_compiler.lx\n` +
      `[LEXER] 토큰 분석 완료...\n` +
      `[PARSER] AST 생성 성공 (0 errors, 99 warnings)\n` +
      `[OUTPUT] ${line}`;
  });

  // 교수님 모드 (플레이그라운드 즉시 은폐!)
  let isProf = false;
  const profBtn = document.getElementById("prof-btn");
  profBtn.addEventListener("click", () => {
    isProf = !isProf;
    C.playSfx("click");
    profBtn.classList.toggle("active", isProf);
    profBtn.setAttribute("aria-pressed", String(isProf));
    profBtn.innerHTML = `${C.icon("grad", 13)} ${isProf ? "교수님 ON" : "교수님 모드"}`;

    if (isProf) {
      embedOpen = false;
      embedWrap.style.display = "none";
      embedBtn.innerHTML = `${C.icon("screen", 12)} 이 창 안에서 플레이그라운드 열기`;
      embedBtn.setAttribute("aria-expanded", "false");
      document.getElementById("win-title").innerHTML = `${C.icon("doc", 14)} Compiler Research — Academic Report`;
      document.getElementById("side-emoji").innerHTML = C.icon("doc", 38);
      document.getElementById("page-heading").textContent = "Custom-DSL Interpreter";
      document.getElementById("ver-tag").textContent = "Research";
      document.getElementById("page-desc").textContent =
        "외부 파서 제너레이터에 의존하지 않고 순수 Python으로 어휘 분석, 구문 분석, AST 평가기 및 예외 처리를 구현한 프로그래밍 언어론 연구 프로젝트입니다.";
      document.getElementById("playground-section").style.display = "none";
      document.getElementById("excuse-row").style.display = "none";
      document.getElementById("nav-lustyx-web").style.display = "none";
      document.getElementById("nav-play").style.display = "none";
      document.getElementById("nav-lustyx-link").innerHTML = `${C.icon("doc", 13)} Compiler Report`;
      document.getElementById("addr-input").value = "https://zeun-b174.github.io/projects/compiler-research.html";
      document.getElementById("task-label").textContent = "/projects/compiler-research.html";
    } else {
      document.getElementById("win-title").innerHTML = `${C.icon("flask", 14)} Lustyx (.lx) — ZEUN Web Browser`;
      document.getElementById("side-emoji").innerHTML = C.icon("flask", 38);
      document.getElementById("page-heading").textContent = "Lustyx (.lx)";
      document.getElementById("ver-tag").textContent = "Esolang";
      document.getElementById("page-desc").textContent =
        "바이브코딩과 컴공 감성이 만나 탄생한 조금 수상한 난해한 언어 인터프리터. 의외로 진짜 풀스펙입니다.";
      document.getElementById("playground-section").style.display = "block";
      document.getElementById("excuse-row").style.display = "grid";
      document.getElementById("nav-lustyx-web").style.display = "list-item";
      document.getElementById("nav-play").style.display = "list-item";
      document.getElementById("nav-lustyx-link").innerHTML = `${C.icon("flask", 13)} Lustyx 가이드`;
      document.getElementById("addr-input").value = "https://zeun-b174.github.io/projects/lustyx.html";
      document.getElementById("task-label").textContent = "/projects/lustyx.html";
    }
  });
})();
