/* =========================================
   ZEUN.B174 - 허접한 블록코딩 (blocks.js)
   ========================================= */
(function () {
  const C = window.ZeunCommon;
  C.initClock("#task-clock");
  C.initSfxToggle("#sfx-toggle-btn");
  C.initTheme("#theme-toggle-btn", { bindClick: true });

  /* 킹받는 8비트 효과음 합성기 (공용 AudioContext 사용) */
  function playAnnoyingBeep(freq = 740, dur = 0.14) {
    if (!C.isSfxEnabled()) return;
    const ctx = C.getAudioCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    osc.frequency.setValueAtTime(freq * 1.25, ctx.currentTime + dur * 0.5);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  }

  function playBoomSound() {
    if (!C.isSfxEnabled()) return;
    const ctx = C.getAudioCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(160, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(28, ctx.currentTime + 0.4);
    gain.gain.setValueAtTime(0.16, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.42);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.45);
  }

  function parseNum(val, fallback) {
    const n = parseFloat(val);
    return Number.isFinite(n) ? n : fallback;
  }

  /* 블록 데이터 & 작업대 렌더링 */
  const BLOCK_DEFS = {
    move:   { cls: "blk-motion",  icon: "play",    label: "오른쪽으로", defaultVal: "35", unit: "px 밀기", hasInput: true },
    jump:   { cls: "blk-motion",  icon: "bolt",    label: "갑자기 위로 폴짝 뛰기", hasInput: false },
    spin:   { cls: "blk-motion",  icon: "vortex",  label: "이유 없이", defaultVal: "90", unit: "도 돌리기", hasInput: true },
    fat:    { cls: "blk-looks",   icon: "bubble",  label: "뜬금없이 뚱뚱해지기", hasInput: false },
    say:    { cls: "blk-looks",   icon: "chat",    label: "말하기:", defaultVal: "어쩔티비", unit: "", hasInput: true, wide: true },
    beep:   { cls: "blk-sound",   icon: "music",   label: "킹받는 8비트 삑 소리", hasInput: false },
    wait:   { cls: "blk-control", icon: "clock",   label: "0.6초 멍때리기", hasInput: false },
    repeat: { cls: "blk-control", icon: "refresh", label: "바로 위 블록 대충", defaultVal: "3", unit: "번 반복", hasInput: true },
    bsod:   { cls: "blk-cursed",  icon: "dice",    label: "50% 확률 가짜 블루스크린", hasInput: false },
    boom:   { cls: "blk-cursed",  icon: "boom",    label: "아무 이유 없이 자폭하기", hasInput: false }
  };

  let scriptBlocks = [];
  let nextId = 1;
  let runToken = 0;
  let isRunning = false;
  let stopRequested = false;

  const consoleOut = document.getElementById("console-out");
  function logConsole(msg) {
    consoleOut.textContent += `\n${msg}`;
    consoleOut.scrollTop = consoleOut.scrollHeight;
  }

  function addBlock(type, valOverride) {
    const def = BLOCK_DEFS[type];
    scriptBlocks.push({
      id: nextId++,
      type,
      val: valOverride ?? def.defaultVal ?? "",
      tilt: ((Math.random() - 0.5) * 3.4).toFixed(2)
    });
    renderScript();
  }

  function renderScript() {
    const container = document.getElementById("script-container");
    document.getElementById("block-count-label").textContent = `${scriptBlocks.length}개`;
    container.innerHTML = "";

    scriptBlocks.forEach((blk, idx) => {
      const def = BLOCK_DEFS[blk.type];
      const el = document.createElement("div");
      el.className = `code-block ${def.cls} stacked-block`;
      el.dataset.id = blk.id;
      el.style.transform = `rotate(${blk.tilt}deg)`;

      const left = document.createElement("div");
      left.style.cssText = "display:flex; align-items:center; gap:5px; flex-wrap:wrap;";
      left.innerHTML = `<span style="display:inline-flex; align-items:center; gap:5px;">${C.icon(def.icon, 12)} ${def.label}</span>`;

      if (def.hasInput) {
        const inp = document.createElement("input");
        inp.className = `blk-input ${def.wide ? "wide" : ""}`;
        inp.value = blk.val;
        inp.setAttribute("aria-label", `${def.label} 값 입력`);
        inp.addEventListener("input", () => { blk.val = inp.value; });
        left.appendChild(inp);
        if (def.unit) {
          const u = document.createElement("span");
          u.textContent = def.unit;
          left.appendChild(u);
        }
      }

      const actions = document.createElement("div");
      actions.className = "blk-actions";
      actions.innerHTML = `
        <button type="button" class="blk-mini-btn" title="위로" aria-label="위로 이동">▲</button>
        <button type="button" class="blk-mini-btn" title="아래로" aria-label="아래로 이동">▼</button>
        <button type="button" class="blk-mini-btn" title="삭제" aria-label="블록 삭제">✕</button>
      `;
      const [upBtn, downBtn, delBtn] = actions.querySelectorAll("button");
      upBtn.addEventListener("click", () => {
        if (idx > 0) {
          [scriptBlocks[idx - 1], scriptBlocks[idx]] = [scriptBlocks[idx], scriptBlocks[idx - 1]];
          renderScript();
        }
      });
      downBtn.addEventListener("click", () => {
        if (idx < scriptBlocks.length - 1) {
          [scriptBlocks[idx + 1], scriptBlocks[idx]] = [scriptBlocks[idx], scriptBlocks[idx + 1]];
          renderScript();
        }
      });
      delBtn.addEventListener("click", () => {
        scriptBlocks.splice(idx, 1);
        renderScript();
      });

      el.appendChild(left);
      el.appendChild(actions);
      container.appendChild(el);
    });
  }

  document.querySelectorAll(".palette-item").forEach((item) => {
    item.addEventListener("click", () => addBlock(item.dataset.type));
  });

  /* 고양이 무대 상태 & 실행 엔진 */
  let cat = { x: 0, y: 0, rot: 0, sx: 1, sy: 1, dead: false };
  const catActor = document.getElementById("cat-actor");
  const catSvg = document.getElementById("cat-svg");
  const catBoom = document.getElementById("cat-boom");
  const catBubble = document.getElementById("cat-bubble");
  const bsodEl = document.getElementById("fake-bsod");
  let bubbleTimer;
  let bsodResolver = null;
  let bsodTimer = null;

  function dismissBsod() {
    if (bsodTimer) {
      clearTimeout(bsodTimer);
      bsodTimer = null;
    }
    bsodEl.style.display = "none";
    if (bsodResolver) {
      const done = bsodResolver;
      bsodResolver = null;
      done();
    }
  }

  function showBsod(ms) {
    dismissBsod();
    bsodEl.style.display = "block";
    return new Promise((resolve) => {
      bsodResolver = resolve;
      bsodTimer = setTimeout(dismissBsod, ms);
    });
  }

  bsodEl.addEventListener("click", dismissBsod);
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && bsodEl.style.display === "block") {
      dismissBsod();
    }
  });

  function updateCatVisual() {
    catActor.style.transform = `translate(${cat.x}px, ${cat.y}px) rotate(${cat.rot}deg) scale(${cat.sx}, ${cat.sy})`;
    catSvg.style.display = cat.dead ? "none" : "block";
    catBoom.style.display = cat.dead ? "block" : "none";
    document.getElementById("cat-coords").textContent = `X:${Math.round(cat.x)} Y:${Math.round(cat.y)}`;
  }

  function resetCat() {
    cat = { x: 0, y: 0, rot: 0, sx: 1, sy: 1, dead: false };
    catBubble.style.display = "none";
    updateCatVisual();
  }

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  async function executeSingle(blk, myRun) {
    if (myRun !== runToken || cat.dead) return;
    switch (blk.type) {
      case "move": {
        const dx = parseNum(blk.val, 35);
        cat.x += dx;
        if (cat.x > 130) {
          cat.x = -120;
          logConsole("[INFO] 고양이가 오른쪽 벽을 뚫고 왼쪽에서 나왔습니다.");
        } else if (cat.x < -130) {
          cat.x = 120;
          logConsole("[INFO] 고양이가 왼쪽 벽을 뚫고 오른쪽에서 나왔습니다.");
        }
        updateCatVisual();
        break;
      }
      case "jump": {
        cat.y -= 48;
        updateCatVisual();
        playAnnoyingBeep(520, 0.08);
        await sleep(220);
        if (myRun !== runToken || cat.dead) return;
        cat.y += 48;
        updateCatVisual();
        break;
      }
      case "spin": {
        cat.rot += parseNum(blk.val, 90);
        updateCatVisual();
        break;
      }
      case "fat": {
        cat.sx = Math.min(2.8, cat.sx + 0.35);
        cat.sy = Math.max(0.55, cat.sy - 0.08);
        updateCatVisual();
        logConsole("[WARN] 고양이가 물리 법칙을 무시하고 옆으로 불어났습니다.");
        break;
      }
      case "say": {
        catBubble.textContent = blk.val || "...";
        catBubble.style.display = "block";
        clearTimeout(bubbleTimer);
        bubbleTimer = setTimeout(() => { catBubble.style.display = "none"; }, 2200);
        break;
      }
      case "beep": {
        playAnnoyingBeep(620 + Math.random() * 420, 0.16);
        break;
      }
      case "wait": {
        logConsole("[INFO] 고양이가 0.6초 동안 인생을 고민합니다...");
        await sleep(600);
        break;
      }
      case "bsod": {
        if (Math.random() < 0.5) {
          logConsole("[FATAL] 50% 당첨! 가짜 블루스크린 발동!");
          await showBsod(2400);
        } else {
          logConsole("[LUCKY] 50% 회피 성공! 멀쩡합니다.");
        }
        break;
      }
      case "boom": {
        cat.dead = true;
        catBubble.style.display = "none";
        updateCatVisual();
        playBoomSound();
        logConsole("[BOOM] 고양이가 아무 이유 없이 자폭했습니다! [고양이 소생]을 누르세요.");
        break;
      }
    }
  }

  async function runScript() {
    if (scriptBlocks.length === 0) {
      logConsole("[ERROR] 블록이 0개입니다. 블록 팔레트에서 대충 눌러서 채우세요!");
      return;
    }
    const myRun = ++runToken;
    isRunning = true;
    stopRequested = false;
    dismissBsod();
    if (cat.dead) resetCat();
    consoleOut.textContent = "[▶ 실행 시작] 코드가 다소 허접해 보이지만 일단 돌립니다...";

    for (let i = 0; i < scriptBlocks.length; i++) {
      if (myRun !== runToken || cat.dead) break;
      const blk = scriptBlocks[i];
      const el = document.querySelector(`.stacked-block[data-id="${blk.id}"]`);
      document.querySelectorAll(".stacked-block").forEach((x) => x.classList.remove("running"));
      if (el) el.classList.add("running");

      if (blk.type === "repeat") {
        const prev = scriptBlocks[i - 1];
        const rawTimes = Math.round(parseNum(blk.val, 3));
        let times = Math.max(0, Math.min(10, rawTimes));
        if (!prev || prev.type === "repeat") {
          logConsole("[WARN] 위에 반복할 블록이 없어서 그냥 넘깁니다.");
        } else if (times === 0) {
          logConsole("[INFO] 0번 반복이라 쿨하게 건너뜁니다.");
        } else {
          if (times > 1 && Math.random() < 0.35) {
            times--;
            logConsole(`[LAZY] 귀찮아서 ${times + 1}번 대신 ${times}번만 반복합니다.`);
          }
          for (let k = 0; k < times; k++) {
            if (myRun !== runToken || cat.dead) break;
            await executeSingle(prev, myRun);
            if (myRun !== runToken || cat.dead) break;
            await sleep(260);
          }
        }
      } else {
        await executeSingle(blk, myRun);
      }

      if (myRun !== runToken) break;
      await sleep(340);
      if (myRun !== runToken) break;

      if (stopRequested) {
        logConsole("[STOP] 알겠습니다... 한 줄 더 실행했으니 이제 진짜 멈출게요.");
        break;
      }
    }

    if (myRun === runToken) {
      const wasStopped = stopRequested;
      isRunning = false;
      stopRequested = false;
      document.querySelectorAll(".stacked-block").forEach((x) => x.classList.remove("running"));
      if (!cat.dead && !wasStopped) {
        logConsole("[완료] 기적적으로 에러 없이 끝났습니다!");
      }
    }
  }

  document.getElementById("run-btn").addEventListener("click", runScript);

  document.getElementById("stop-btn").addEventListener("click", () => {
    if (!isRunning) {
      logConsole("[INFO] 실행 중인 블록이 없습니다.");
      return;
    }
    stopRequested = true;
    logConsole("[REFUSE] 싫은데요? 한 줄만 더 실행하고 멈출 건데요?");
  });

  document.getElementById("revive-btn").addEventListener("click", () => {
    runToken++;
    isRunning = false;
    stopRequested = false;
    dismissBsod();
    document.querySelectorAll(".stacked-block").forEach((x) => x.classList.remove("running"));
    resetCat();
    logConsole("[HEAL] 발그림 고양이를 억지로 소생시켰습니다.");
  });

  document.getElementById("clear-script-btn").addEventListener("click", () => {
    runToken++;
    isRunning = false;
    stopRequested = false;
    dismissBsod();
    scriptBlocks = [];
    renderScript();
    logConsole("[CLEAR] 모든 블록을 쓰레기통에 버렸습니다.");
  });

  // 스파게티 코드 변환기
  document.getElementById("export-code-btn").addEventListener("click", () => {
    const lines = [
      "# ZEUN_SCRATCH 자동 생성 스파게티 코드 (교수님 제발 보지 마세요)",
      "import pain_and_suffering as ps",
      "cat = ps.BadlyDrawnCat()",
      ""
    ];
    scriptBlocks.forEach((b) => {
      if (b.type === "move") lines.push(`cat.push_reluctantly(x=${parseNum(b.val, 35)})`);
      else if (b.type === "jump") lines.push("cat.jump_for_no_reason()");
      else if (b.type === "spin") lines.push(`cat.rotate_weirdly(${parseNum(b.val, 90)})`);
      else if (b.type === "fat") lines.push("cat.expand_horizontally()  # 물리법칙 무시");
      else if (b.type === "say") lines.push(`cat.say_shamelessly(${JSON.stringify(b.val || "어쩔티비")})`);
      else if (b.type === "beep") lines.push("ps.emit_annoying_8bit_beep()");
      else if (b.type === "wait") lines.push("ps.zone_out(0.6)");
      else if (b.type === "repeat") lines.push(`# TODO: 바로 위 줄을 대충 ${Math.round(parseNum(b.val, 3))}번 (아니면 말고) 반복`);
      else if (b.type === "bsod") lines.push("if ps.coin_flip(): ps.fake_bluescreen()");
      else if (b.type === "boom") lines.push("cat.self_destruct(reason=None)");
    });
    consoleOut.textContent = lines.join("\n");
  });

  // 프리셋 3종
  const PRESETS = {
    chaos: [
      ["say", "나 지금 신남"], ["jump"], ["spin", "120"], ["fat"], ["beep"], ["repeat", "3"]
    ],
    talk: [
      ["move", "40"], ["say", "어쩔티비"], ["beep"], ["wait"], ["say", "저쩔냉장고"], ["spin", "180"]
    ],
    boom: [
      ["say", "안녕히 계세요 여러분"], ["beep"], ["bsod"], ["boom"]
    ]
  };

  document.querySelectorAll(".preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      runToken++;
      isRunning = false;
      stopRequested = false;
      dismissBsod();
      resetCat();
      scriptBlocks = [];
      PRESETS[btn.dataset.preset].forEach(([t, v]) => addBlock(t, v));
      logConsole(`[PRESET] '${btn.textContent.trim()}' 불러오기 완료! [▶ 실행하기]를 누르세요.`);
    });
  });

  // 기본 샘플 4개 미리 깔아두기
  addBlock("say", "안녕 나는 발그림 고양이");
  addBlock("jump");
  addBlock("fat");
  addBlock("beep");
})();
