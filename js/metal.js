/* =========================================
   ZEUN.B174 - TRVE KVLT SHRINE (metal.js)
   ========================================= */
(function () {
  const C = window.ZeunCommon;
  C.renderDirectoryTree("#folder-tree", { root: "..", current: "metal" });
  C.initClock("#task-clock");
  C.initSfxToggle("#sfx-toggle-btn");

  /* 내장 유튜브 주크박스 컨트롤 */
  const jukeboxWrap = document.getElementById("jukebox-wrap");
  const ytPlayer = document.getElementById("yt-player");
  const nowPlayingTitle = document.getElementById("now-playing-title");
  const ytDirectLink = document.getElementById("yt-direct-link");
  const trackCards = document.querySelectorAll(".track-card");

  trackCards.forEach((card) => {
    const btn = card.querySelector(".play-track-btn");
    btn.addEventListener("click", () => {
      const vid = card.dataset.vid;
      const label = card.dataset.label;

      trackCards.forEach((c) => {
        c.classList.remove("playing");
        c.querySelector(".play-track-btn").innerHTML = `${C.icon("play", 12)} 여기서 바로 재생`;
      });

      card.classList.add("playing");
      btn.innerHTML = `${C.icon("fire", 12)} 재생 중...`;
      nowPlayingTitle.textContent = label;
      ytDirectLink.href = `https://www.youtube.com/watch?v=${vid}`;
      ytPlayer.src = `https://www.youtube-nocookie.com/embed/${vid}?autoplay=1&rel=0`;
      jukeboxWrap.style.display = "block";
      jukeboxWrap.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  });

  document.getElementById("close-jukebox-btn").addEventListener("click", () => {
    ytPlayer.src = "";
    jukeboxWrap.style.display = "none";
    trackCards.forEach((c) => {
      c.classList.remove("playing");
      c.querySelector(".play-track-btn").innerHTML = `${C.icon("play", 12)} 여기서 바로 재생`;
    });
  });

  /* 블랙 메탈 '나뭇가지 로고' 프로시저럴 생성기 */
  const canvas = document.getElementById("metal-canvas");
  const ctx = canvas.getContext("2d");
  const logoInput = document.getElementById("logo-text");
  const chaosSlider = document.getElementById("chaos-slider");
  const chaosVal = document.getElementById("chaos-val");

  function drawBranch(x, y, len, angle, depth, width) {
    if (depth <= 0 || len < 4) return;
    const nx = x + Math.cos(angle) * len;
    const ny = y + Math.sin(angle) * len;
    const mx = (x + nx) / 2 + (Math.random() - 0.5) * len * 0.35;
    const my = (y + ny) / 2 + (Math.random() - 0.5) * len * 0.35;

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(mx, my, nx, ny);
    ctx.lineWidth = width;
    ctx.stroke();

    const sx = canvas.width - x;
    const smx = canvas.width - mx;
    const snx = canvas.width - nx;
    ctx.beginPath();
    ctx.moveTo(sx, y);
    ctx.quadraticCurveTo(smx, my, snx, ny);
    ctx.lineWidth = width;
    ctx.stroke();

    const branches = Math.random() > 0.35 ? 2 : 1;
    for (let i = 0; i < branches; i++) {
      drawBranch(nx, ny, len * (0.62 + Math.random() * 0.2), angle + (Math.random() - 0.5) * 1.15, depth - 1, Math.max(0.6, width * 0.65));
    }
  }

  function renderMetalLogo() {
    const text = (logoInput.value.trim() || "ZEUN").toUpperCase();
    const chaos = parseInt(chaosSlider.value, 10);
    chaosVal.textContent = chaos;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#030304";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const grad = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, 10, canvas.width / 2, canvas.height / 2, 260);
    grad.addColorStop(0, "rgba(127, 29, 29, 0.28)");
    grad.addColorStop(1, "rgba(3, 3, 4, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    ctx.strokeStyle = "#f3ece1";
    ctx.lineCap = "round";
    for (let i = 0; i < 5 + chaos * 3; i++) {
      drawBranch(cx - Math.random() * 190, cy + (Math.random() - 0.5) * 46, 18 + chaos * 3.5 + Math.random() * 16, Math.random() * Math.PI * 2, Math.min(4, Math.ceil(chaos / 2.5)), 2.2);
    }

    const fontSize = Math.max(36, Math.min(72, Math.floor(440 / Math.max(4, text.length))));
    ctx.font = `900 italic ${fontSize}px "Times New Roman", "Batang", serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.lineWidth = 6;
    ctx.strokeStyle = "#030304";
    ctx.strokeText(text, cx, cy);
    ctx.fillStyle = "#f8f5f0";
    ctx.fillText(text, cx, cy);

    ctx.strokeStyle = "#f8f5f0";
    for (let i = 0; i < chaos * 9; i++) {
      const x = cx + (Math.random() - 0.5) * Math.min(460, text.length * fontSize * 0.72);
      const y = cy + (Math.random() - 0.5) * (fontSize * 0.8);
      const spikeLen = 10 + Math.random() * (chaos * 4.5);
      const dir = Math.random() > 0.5 ? -Math.PI / 2 : Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (Math.random() - 0.5) * 14, y + Math.sin(dir) * spikeLen);
      ctx.lineWidth = 0.7 + Math.random() * 1.4;
      ctx.stroke();
    }

    ctx.fillStyle = "rgba(3, 3, 4, 0.7)";
    for (let i = 0; i < chaos * 45; i++) {
      ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 2, 2);
    }
  }

  logoInput.addEventListener("input", renderMetalLogo);
  chaosSlider.addEventListener("input", renderMetalLogo);
  document.getElementById("redraw-btn").addEventListener("click", () => {
    C.playSfx("metal");
    renderMetalLogo();
  });
  document.querySelectorAll(".preset-btn").forEach((b) => {
    b.addEventListener("click", () => {
      C.playSfx("metal");
      logoInput.value = b.dataset.word;
      renderMetalLogo();
    });
  });
  document.getElementById("save-logo-btn").addEventListener("click", () => {
    C.playSfx("click");
    const a = document.createElement("a");
    a.download = `kvlt-${logoInput.value.trim() || "zeun"}.png`;
    a.href = canvas.toDataURL("image/png");
    a.click();
  });
  renderMetalLogo();

  /* 컴공 x 오리엔탈 블랙 메탈 곡 제목 생성기 */
  const adjectives = [
    "Eternal", "Cursed", "Bloody", "Forbidden", "Abyssal", "Unholy", "Frozen",
    "Obsidian", "Crimson", "Shattered", "Nameless", "Ancient", "Ashen", "Silent",
    "Blasphemous", "Infinite", "Screaming", "Hollow", "Corrupted", "Wretched",
    "Nocturnal", "Forgotten", "Merciless", "Profane", "Dying", "Desolate"
  ];
  const csConcepts = [
    "Segfault", "NullPointer", "Merge Conflict", "Stack Overflow", "Deadlock",
    "Recursive Descent", "Memory Leak", "Syntax Error", "Buffer Overflow",
    "Race Condition", "Garbage Collector", "Kernel Panic", "Missing Semicolon",
    "Uninitialized Pointer", "Force Push", "Blue Screen", "Bitcrusher",
    "TypeError", "Fatal Exception", "Infinite Loop", "Broken Build",
    "Dangling Pointer", "Unhandled Promise", "Zombie Process", "Core Dump",
    "Branchless Hell", "Spaghetti AST", "Lustyx Compiler", "Git Rebase"
  ];
  const kvltNouns = [
    "Dungeon Keys", "Sandstorm", "Catacombs", "Pharaoh", "Eclipse", "Sarcophagus",
    "Ashes", "Serpent", "Minaret", "Citadel", "Oblivion", "Mirage", "Crown",
    "Covenant", "Oath", "Prophecy", "Throne", "Altar", "Labyrinth", "Blade",
    "Necropolis", "Dust", "Tempest", "Dune"
  ];
  const places = [
    "in Alexandria", "of the Frozen Basement", "Beneath the Desert Moon",
    "Before the 23:59 Deadline", "of the Imaginary Sea", "in the Pitch-Black Terminal",
    "of the Broken Cell", "Without Backup", "Inside the Abyssal Server Rack",
    "Beyond the Firewall Gate", "Under the Crimson Eclipse", "of the Damned Repository",
    "in the Catacombs of Production", "at 04:00 AM", "of the Forgotten Commit",
    "Beneath the Silicon Wastes", "Across the Bahraini Night", "of the Dead Mainline",
    "Inside the Recursive Tomb", "Among the Screaming Fans", "in /dev/null",
    "of the Sunken Campus", "Under Zero Documentation", "Above the Burning GPU"
  ];
  const suffixes = [
    "(Demo '98)", "Pt. II", "— Rehearsal Tape", "(Unplugged)", "[LIVE AT B174]",
    "(Raw Mix)", "(666 Hz)", "— Final_v3_RealFinal", "(0ms Attack)",
    "(No Unit Tests)", "— Instrumental", "(Lost Cassette)"
  ];
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  let lastGenTitle = "";

  function generateKvltTitle() {
    const patterns = [
      () => `${pick(adjectives)} ${pick(csConcepts)} ${pick(places)}`,
      () => `${pick(kvltNouns)} of the ${pick(adjectives)} ${pick(csConcepts)}`,
      () => `666 ${pick(csConcepts)}s ${pick(places)}`,
      () => `${pick(adjectives)} ${pick(kvltNouns)} // ${pick(csConcepts)} ${pick(suffixes)}`
    ];
    let title = "";
    for (let i = 0; i < 6; i++) {
      title = `† ${pick(patterns)()} †`;
      if (title !== lastGenTitle) break;
    }
    lastGenTitle = title;
    return title;
  }

  document.getElementById("gen-track-btn").addEventListener("click", () => {
    C.playSfx("metal");
    document.getElementById("track-gen-out").textContent = generateKvltTitle();
  });
})();
