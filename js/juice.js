/* =========================================
   ZEUN.B174 - 쥬스 조합소 (juice.js)
   ========================================= */
(function () {
  const C = window.ZeunCommon;
  C.renderDirectoryTree("#folder-tree", { root: "..", current: "juice" });
  C.initClock("#task-clock");
  C.initSfxToggle("#sfx-toggle-btn");
  C.initTheme("#theme-toggle-btn", { bindClick: true });

  // 쥬스 조합소 전용 둥근 카페 SVG 아이콘
  const CAFE_ICONS = {
    cup: '<circle cx="12" cy="12" r="10" fill="#ffe4ee"/><path d="M14.5 4l-1.5 5" stroke="#ff6b9d" stroke-width="2" stroke-linecap="round"/><path d="M7.5 9h9l-1.2 9.2a1.8 1.8 0 01-1.8 1.6h-3a1.8 1.8 0 01-1.8-1.6L7.5 9z" fill="#ff85b3" stroke="#7a3452" stroke-width="1.6" stroke-linejoin="round"/><ellipse cx="12" cy="9" rx="4.5" ry="1.3" fill="#fff0f5" stroke="#7a3452" stroke-width="1.3"/>',
    blueberry: '<circle cx="12" cy="13" r="7" fill="#5b5ce6" stroke="#2c2463" stroke-width="1.5"/><circle cx="9.8" cy="10.8" r="2" fill="#a5b4fc" opacity="0.8"/><path d="M9.5 6.2l2.5 1.8 2.5-1.8-1 2.8h-3z" fill="#4ade80" stroke="#166534" stroke-width="1.1"/>',
    strawberry: '<path d="M12 20c-4.5-2.5-7-6.5-6.5-10.5.3-2.5 3-3.5 6.5-3.5s6.2 1 6.5 3.5c.5 4-2 8-6.5 10.5z" fill="#ff4d7d" stroke="#7a1c3b" stroke-width="1.5"/><path d="M7.5 7.5c2 1.8 7 1.8 9 0-.8-1.8-2.6-3-4.5-3s-3.7 1.2-4.5 3z" fill="#4ade80" stroke="#166534" stroke-width="1.2"/><circle cx="10" cy="11.5" r=".9" fill="#fef08a"/><circle cx="14" cy="11.5" r=".9" fill="#fef08a"/><circle cx="12" cy="14.5" r=".9" fill="#fef08a"/>',
    milk: '<path d="M7.5 5h9l1 3v10.5a1.5 1.5 0 01-1.5 1.5h-8A1.5 1.5 0 016.5 18.5V8l1-3z" fill="#ffffff" stroke="#64748b" stroke-width="1.5" stroke-linejoin="round"/><rect x="7" y="10.5" width="10" height="4.5" fill="#7dd3fc"/><path d="M7.5 5l1.5-2h6l1.5 2" fill="#e0f2fe" stroke="#64748b" stroke-width="1.3"/>',
    drop: '<path d="M12 3.5c3.5 4.8 6 7.8 6 11a6 6 0 11-12 0c0-3.2 2.5-6.2 6-11z" fill="#38bdf8" stroke="#0369a1" stroke-width="1.5"/><path d="M9.5 13.5a2.6 2.6 0 001.5 2.8" fill="none" stroke="#e0f2fe" stroke-width="1.8" stroke-linecap="round"/>',
    leaf: '<path d="M5 17.5a7 7 0 0114 0v1a2 2 0 01-2 2H7a2 2 0 01-2-2v-1z" fill="#6ee7c8" stroke="#0f766e" stroke-width="1.4"/><path d="M8.5 11.2c1.2-.8 2.8-.9 4.2-.2" fill="none" stroke="#e6fff9" stroke-width="1.6" stroke-linecap="round"/><path d="M6.8 14.5c2 1.2 4.1-.4 5.8.8s3.1.9 4.8-.6" fill="none" stroke="#3b1d14" stroke-width="1.7" stroke-linecap="round"/><path d="M9.8 17.8l1.2-1.2M14.2 17.4l1-1.3M7.4 17.3l.9-.8" stroke="#4a2519" stroke-width="1.5" stroke-linecap="round"/><path d="M12 6.8c.5-2.1 2.2-3.4 4.1-3.3-.2 1.9-1.5 3.3-3.5 3.5" fill="#34d399" stroke="#0f766e" stroke-width="1.2" stroke-linejoin="round"/><path d="M11.7 6.8c-.4-1.6-1.6-2.7-3.1-2.7.1 1.5 1.1 2.6 2.7 2.8" fill="#6ee7b7" stroke="#0f766e" stroke-width="1.2" stroke-linejoin="round"/>',
    berrymix: '<circle cx="9" cy="14" r="5" fill="#5b5ce6" stroke="#2c2463" stroke-width="1.4"/><circle cx="15" cy="13.5" r="5" fill="#ff4d7d" stroke="#7a1c3b" stroke-width="1.4"/><path d="M10 6.5c1.5 1 2.5 1 4 0" fill="none" stroke="#22c55e" stroke-width="2" stroke-linecap="round"/>',
    rainbow: '<path d="M4 17a8 8 0 0116 0" fill="none" stroke="#ff6b9d" stroke-width="2.6" stroke-linecap="round"/><path d="M7 17a5 5 0 0110 0" fill="none" stroke="#fde047" stroke-width="2.4" stroke-linecap="round"/><path d="M10 17a2 2 0 014 0" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round"/>',
    sparkle: '<path d="M12 3l2.1 6.2L20 11l-5.9 1.8L12 19l-2.1-6.2L4 11l5.9-1.8L12 3z" fill="#facc15" stroke="#c084fc" stroke-width="1.3" stroke-linejoin="round"/>'
  };

  function cafeIcon(name, size) {
    const s = size || 16;
    const body = CAFE_ICONS[name];
    if (!body) return C.icon(name, s);
    return `<svg class="cafe-svg" width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
  }

  document.getElementById("cafe-hero-icon").innerHTML = cafeIcon("cup", 46);
  document.querySelectorAll("[data-cafe-icon]").forEach((el) => {
    el.innerHTML = cafeIcon(el.getAttribute("data-cafe-icon"), 16);
  });

  /* 공식 레시피 11종 (2021 원안 현대화 버전) */
  const RECIPES = [
    {
      id: "blueberry",
      icon: "blueberry",
      ings: ["blueberry"],
      magic: false,
      name: "블루베리 주스",
      label: "남성",
      desc: "블루베리만 깔끔하게 갈아 넣은 정통 과일 주스. 가장 익숙하고 대중적인 맛입니다.",
      orderHint: "\"가장 무난하고 익숙한 블루베리 한 가지만 들어간 주스로 주세요!\""
    },
    {
      id: "strawberry",
      icon: "strawberry",
      ings: ["strawberry"],
      magic: false,
      name: "딸기 주스",
      label: "여성",
      desc: "딸기만 듬뿍 담아낸 상큼한 주스. 블루베리 주스와 함께 대표적인 기본 메뉴입니다.",
      orderHint: "\"다른 건 빼고 상큼한 딸기만 100% 갈아 넣어 주세요!\""
    },
    {
      id: "milk",
      icon: "milk",
      ings: ["milk"],
      magic: false,
      name: "우유",
      label: "무성 · 에이젠더",
      desc: "블루베리도 딸기도 들어가지 않은 순백의 우유. 어느 쪽 과일 맛에도 속하지 않는 담백한 매력입니다.",
      orderHint: "\"과일 맛은 아예 빼고, 하얗고 고소한 기본 재료 하나만 담아주세요.\""
    },
    {
      id: "water",
      icon: "drop",
      ings: ["water"],
      magic: false,
      name: "물",
      label: "무성 · 젠더리스",
      desc: "가장 투명하고 군더더기 없는 기본 재료. 과일 맛은 없지만, 투명한 그 자체로 절대 빼놓을 수 없는 존재입니다.",
      orderHint: "\"아무 맛도 색도 없이 가장 투명하고 필수적인 기본 재료로 주세요.\""
    },
    {
      id: "mint",
      icon: "leaf",
      ings: ["mint"],
      magic: false,
      name: "민트초코",
      label: "중성 · 뉴트로이스",
      desc: "호불호가 확실히 갈리지만 독자적인 개성이 뚜렷한 재료. 기존 과일 맛과는 다른 중립 노선을 지향합니다.",
      orderHint: "\"과일 계열 말고, 호불호 확 갈리는 시원한 그 재료 하나만 주세요!\""
    },
    {
      id: "berryberry",
      icon: "berrymix",
      ings: ["blueberry", "strawberry"],
      magic: false,
      name: "베리베리 과일주스",
      label: "중성 · 인터섹스 / 안드로진",
      desc: "블루베리와 딸기가 함께 어우러진 믹스 주스. 두 재료가 섞여 특별해졌으며, 비율이 꼭 반반일 필요는 없습니다.",
      orderHint: "\"블루베리랑 딸기를 같이 갈아서 섞은 과일 주스로 주세요!\""
    },
    {
      id: "strawberry_milk",
      icon: "cup",
      ings: ["strawberry", "milk"],
      magic: false,
      name: "딸기우유",
      label: "데미걸",
      desc: "학창 시절 한 번쯤 마셔봤을 부드러운 딸기우유. 딸기의 느낌이 있지만 100% 딸기만은 아닌 미묘한 밸런스입니다.",
      orderHint: "\"딸기 맛인데 100% 딸기만은 아니고, 우유가 섞여 살짝 부드러운 음료 주세요!\""
    },
    {
      id: "blueberry_milk",
      icon: "blueberry",
      ings: ["blueberry", "milk"],
      magic: false,
      name: "블루베리 우유",
      label: "데미보이",
      desc: "블루베리 우유라니, 의외로 꽤 맛있을지도? 블루베리의 성향이 있지만 부드럽게 중화된 매력적인 조합입니다.",
      orderHint: "\"블루베리 맛인데 100%는 아니고, 우유를 섞어 중화한 의외의 조합으로 주세요!\""
    },
    {
      id: "whatisthis",
      icon: "rainbow",
      ings: ["blueberry", "strawberry", "milk", "water", "mint"],
      magic: false,
      name: "이게뭐지싶은 주스",
      label: "팬젠더",
      desc: "다섯 가지 기본 재료를 전부 한 컵에 담아버린 초대형 믹스. 모든 맛을 다 품은 가장 넓은 의미의 조화입니다.",
      orderHint: "\"고르기 귀찮으니까 가게에 있는 기본 재료 5가지를 전부 다 섞어주세요!\""
    },
    {
      id: "magic_berry",
      icon: "sparkle",
      ings: ["blueberry", "strawberry"],
      magic: true,
      name: "마법의 베리베리 주스",
      label: "바이젠더",
      desc: "베리베리 주스에 비율 마법을 걸었습니다! 두 재료가 섞이기도 하고, 때로는 한쪽 맛만 선명하게 남기도 합니다.",
      orderHint: "\"블루베리랑 딸기를 섞고, 비율 마법까지 걸어서 맛이 오가는 주스로 주세요!\""
    },
    {
      id: "magic_all",
      icon: "sparkle",
      ings: ["blueberry", "strawberry", "milk", "water", "mint"],
      magic: true,
      name: "마법의 이게뭐지싶은 주스",
      label: "젠더플루이드",
      desc: "모든 재료가 담긴 컵에 비율 마법을 걸었습니다. 날마다, 순간마다 맛이 달라지는 신비로운 주스입니다.",
      orderHint: "\"재료 5가지를 전부 넣고 비율 마법까지 걸어주세요! 날마다 맛이 바뀌는 그걸로요!\""
    }
  ];

  const ING_COLORS = {
    blueberry: "#5b5ce6",
    strawberry: "#ff5e8e",
    milk: "#f5f3ea",
    water: "#7dd3fc",
    mint: "#6fe7c8"
  };

  const DEX_KEY = "zeun_juice_dex_v1";
  let selected = new Set();
  let magicOn = false;
  let isOrderMode = false;
  let isBlending = false;
  let currentOrder = null;
  let streak = 0;

  function getDex() {
    try {
      const parsed = JSON.parse(C.storageGet(DEX_KEY, "[]") || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveDex(id) {
    const list = getDex();
    if (!list.includes(id)) {
      list.push(id);
      C.storageSet(DEX_KEY, JSON.stringify(list));
      renderDex();
      return true;
    }
    return false;
  }

  function renderDex() {
    const found = getDex();
    document.getElementById("dex-count-top").textContent = `${found.length} / ${RECIPES.length}`;
    document.getElementById("dex-count-side").textContent = `${found.length} / ${RECIPES.length}`;

    const grid = document.getElementById("dex-grid");
    grid.innerHTML = RECIPES.map((r, idx) => {
      const isFound = found.includes(r.id);
      return `
        <div class="dex-item ${isFound ? "found" : ""}" data-id="${r.id}"${isFound ? ' role="button" tabindex="0"' : ""}>
          <strong>${String(idx + 1).padStart(2, "0")}. ${isFound ? `${cafeIcon(r.icon, 15)} ${r.name}` : "??? (미발견)"}</strong>
          <span>${isFound ? r.label : "재료를 조합해 보세요"}</span>
        </div>
      `;
    }).join("");

    grid.querySelectorAll(".dex-item.found").forEach((el) => {
      const openItem = () => {
        const r = RECIPES.find((item) => item.id === el.dataset.id);
        if (r) showResult(`${cafeIcon(r.icon, 20)} ${r.name}`, r.label, r.desc);
      };
      el.addEventListener("click", openItem);
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openItem();
        }
      });
    });
  }

  function updateCupVisual() {
    const cup = document.getElementById("glass-cup");
    const liq = document.getElementById("cup-liquid");
    const arr = Array.from(selected);
    document.getElementById("selected-summary").innerHTML =
      `재료 ${arr.length}개${magicOn ? ` + ${C.icon("sparkle", 11)} 비율 마법` : ""}`;

    cup.classList.toggle("magic-on", magicOn);
    liq.classList.toggle("magic", magicOn && arr.length > 0);
    liq.classList.toggle("has-mint", selected.has("mint"));

    if (arr.length === 0) {
      liq.style.height = "0%";
      return;
    }
    liq.style.height = `${Math.min(92, 28 + arr.length * 14)}%`;
    const colors = arr.map((k) => ING_COLORS[k]);
    liq.style.background = colors.length === 1
      ? (arr[0] === "mint"
          ? "linear-gradient(180deg, #b8fced 0%, #6fe7c8 48%, #2dd4bf 100%)"
          : colors[0])
      : `linear-gradient(180deg, ${colors.join(", ")})`;
  }

  function showResult(nameHtml, tag, desc) {
    document.getElementById("res-name").innerHTML = nameHtml;
    const tagEl = document.getElementById("res-tag");
    if (tag) {
      tagEl.style.display = "inline-block";
      tagEl.textContent = tag;
    } else {
      tagEl.style.display = "none";
    }
    document.getElementById("res-desc").textContent = desc;
  }

  function clearCup() {
    selected.clear();
    magicOn = false;
    document.querySelectorAll(".ing-btn").forEach((b) => {
      b.classList.remove("selected");
      b.setAttribute("aria-pressed", "false");
    });
    const mBtn = document.getElementById("magic-toggle-btn");
    mBtn.classList.remove("selected");
    mBtn.setAttribute("aria-pressed", "false");
    mBtn.innerHTML = `${C.icon("sparkle", 13)} 비율 마법 걸기: OFF`;
    updateCupVisual();
  }

  function matchRecipe() {
    const arr = Array.from(selected).sort();
    return RECIPES.find((r) => {
      const target = [...r.ings].sort();
      return r.magic === magicOn && target.length === arr.length && target.every((v, i) => v === arr[i]);
    });
  }

  function getOffMenuResult() {
    const has = (k) => selected.has(k);
    if (selected.size === 1 && magicOn) {
      return { name: `${cafeIcon("sparkle", 18)} 반짝이는 단일 주스`, tag: "마법 낭비", desc: "비율 마법을 걸었지만 재료가 하나뿐이라 그냥 컵만 예쁘게 빛납니다." };
    }
    if (selected.size === 2 && has("water") && has("mint")) {
      return { name: `${cafeIcon("drop", 18)}${cafeIcon("leaf", 18)} 민트초코 헹군 물`, tag: "히든 괴식", desc: "민트초코를 물에 헹궈버렸습니다... 묘하게 치약 물 느낌이 납니다." };
    }
    if (selected.size === 2 && has("milk") && has("mint")) {
      return { name: `${cafeIcon("milk", 18)}${cafeIcon("leaf", 18)} 민트초코 라떼`, tag: "카페 신메뉴", desc: "의외로 카페에서 5,500원에 팔 법한 그럴듯한 비주얼이 완성됐습니다!" };
    }
    if (selected.size === 2 && has("milk") && has("water")) {
      return { name: `${cafeIcon("drop", 18)}${cafeIcon("milk", 18)} 연한 우유`, tag: "히든 조합", desc: "우유에 물을 타서 굉장히 밍밍해졌습니다. 투명함과 담백함 그 사이 어딘가." };
    }
    if (has("strawberry") && has("mint")) {
      return { name: `${cafeIcon("strawberry", 18)}${cafeIcon("leaf", 18)} 혼돈의 민초딸기`, tag: "실험작", desc: "상큼함과 화한 민트향이 컵 안에서 치열하게 영역 다툼을 벌이고 있습니다." };
    }
    return {
      name: `${C.icon("flask", 15)} 미지의 실험용 주스`,
      tag: "비공식 조합",
      desc: "공식 11종 레시피에는 없는 독창적인 조합입니다! 다른 재료나 비율 마법을 조절해 도감을 채워보세요."
    };
  }

  // 재료 & 마법 토글 이벤트
  document.querySelectorAll(".ing-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (isBlending) return;
      const key = btn.dataset.ing;
      C.playSfx("pop");
      if (selected.has(key)) {
        selected.delete(key);
        btn.classList.remove("selected");
        btn.setAttribute("aria-pressed", "false");
      } else {
        selected.add(key);
        btn.classList.add("selected");
        btn.setAttribute("aria-pressed", "true");
      }
      updateCupVisual();
    });
  });

  document.getElementById("magic-toggle-btn").addEventListener("click", (e) => {
    if (isBlending) return;
    magicOn = !magicOn;
    C.playSfx(magicOn ? "magic" : "click");
    e.currentTarget.classList.toggle("selected", magicOn);
    e.currentTarget.setAttribute("aria-pressed", String(magicOn));
    e.currentTarget.innerHTML = magicOn
      ? `${C.icon("sparkle", 13)} 비율 마법 걸기: ON`
      : `${C.icon("sparkle", 13)} 비율 마법 걸기: OFF`;
    updateCupVisual();
  });

  document.getElementById("clear-cup-btn").addEventListener("click", () => {
    if (isBlending) return;
    C.playSfx("click");
    clearCup();
  });

  // 주스 만들기! (350ms 블렌딩 애니메이션 완료 후 판정 및 컵 비우기)
  document.getElementById("mix-btn").addEventListener("click", () => {
    if (isBlending) return;
    if (selected.size === 0) {
      C.playSfx("error");
      showResult("컵이 비어 있습니다!", "", "최소 1개 이상의 재료를 선택해 주세요.");
      return;
    }

    isBlending = true;
    C.playSfx("mix");
    const cup = document.getElementById("glass-cup");
    cup.classList.add("blending");
    const matched = matchRecipe();
    const orderAtClick = currentOrder;
    const wasOrderMode = isOrderMode;

    setTimeout(() => {
      cup.classList.remove("blending");
      isBlending = false;

      if (wasOrderMode && orderAtClick) {
        if (matched && matched.id === orderAtClick.id) {
          streak++;
          document.getElementById("streak-num").textContent = streak;
          document.getElementById("streak-side").textContent = `${streak} 회`;
          const isNew = saveDex(matched.id);
          C.playSfx("bell");
          showResult(`${C.icon("check", 14)} 서빙 성공! — ${cafeIcon(matched.icon, 19)} ${matched.name}`, matched.label, matched.desc);
          C.showToast(`${C.icon("bell", 12)} 손님 대만족!`, isNew ? `신규 도감 등록 + ${streak}연속 성공!` : `정확한 주문이었습니다! (${streak}연속 성공)`);
          clearCup();
          pickNewOrder();
        } else {
          streak = 0;
          document.getElementById("streak-num").textContent = 0;
          document.getElementById("streak-side").textContent = "0 회";
          C.playSfx("fail");
          showResult(`${C.icon("stop", 14)} 손님이 주문한 맛이 아닙니다!`, "다시 시도", "손님의 주문을 다시 읽고 재료와 비율 마법을 맞춰보세요.");
        }
        return;
      }

      if (matched) {
        const isNew = saveDex(matched.id);
        showResult(`${cafeIcon(matched.icon, 20)} ${matched.name}`, matched.label, matched.desc);
        if (isNew) {
          C.playSfx("chime");
          C.showToast(`${C.icon("scroll", 12)} 새 레시피 발견!`, `${matched.name} (${matched.label}) 도감 등록!`);
        }
      } else {
        const off = getOffMenuResult();
        showResult(off.name, off.tag, off.desc);
      }
    }, 350);
  });

  // 모드 전환 (자유 제조 vs 손님 주문) — 직전 주문과 중복 방지
  function pickNewOrder() {
    const candidates = currentOrder && RECIPES.length > 1
      ? RECIPES.filter((r) => r.id !== currentOrder.id)
      : RECIPES;
    currentOrder = candidates[Math.floor(Math.random() * candidates.length)];
    document.getElementById("order-text").textContent = currentOrder.orderHint;
  }

  const freeBtn = document.getElementById("mode-free-btn");
  const orderBtn = document.getElementById("mode-order-btn");
  const orderPanel = document.getElementById("order-panel");

  freeBtn.addEventListener("click", () => {
    if (isBlending) return;
    C.playSfx("click");
    isOrderMode = false;
    freeBtn.classList.add("active");
    freeBtn.setAttribute("aria-pressed", "true");
    orderBtn.classList.remove("active");
    orderBtn.setAttribute("aria-pressed", "false");
    orderPanel.style.display = "none";
    document.getElementById("mix-btn").innerHTML = `${C.icon("vortex", 12)} 주스 만들기!`;
  });

  orderBtn.addEventListener("click", () => {
    if (isBlending) return;
    C.playSfx("bell");
    isOrderMode = true;
    orderBtn.classList.add("active");
    orderBtn.setAttribute("aria-pressed", "true");
    freeBtn.classList.remove("active");
    freeBtn.setAttribute("aria-pressed", "false");
    orderPanel.style.display = "block";
    document.getElementById("mix-btn").innerHTML = `${C.icon("bell", 12)} 손님에게 서빙!`;
    clearCup();
    pickNewOrder();
  });

  document.getElementById("skip-order-btn").addEventListener("click", () => {
    if (isBlending) return;
    C.playSfx("click");
    clearCup();
    pickNewOrder();
  });

  document.getElementById("reset-dex-btn").addEventListener("click", () => {
    if (isBlending) return;
    C.playSfx("click");
    C.storageRemove(DEX_KEY);
    renderDex();
    C.showToast(`${C.icon("refresh", 12)} 도감 초기화`, "쥬스 도감을 처음부터 다시 채울 수 있습니다.");
  });

  renderDex();
  updateCupVisual();
})();
