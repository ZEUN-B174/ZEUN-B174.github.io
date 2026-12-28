/* =========================================
   ZEUN.B174 - 24-EDO Microtonal Pitch Lab (24edo.js)
   ========================================= */
(function () {
  const C = window.ZeunCommon;
  C.initClock("#task-clock");
  C.renderDirectoryTree("#folder-tree", { root: "..", current: "24edo" });

  // 1. Config & Constants
  const STORAGE_BEST = "zeun_24edo_best_v1";
  const GAME_TOTAL_ROUNDS = 10;
  const BLACK_WIDTH_RATIO = 0.54;

  const MODE_LABELS = {
    standard: "24음 건반",
    fourChoice: "4지선다",
    binary: "12음 vs 미분음"
  };

  const MODE_DESC = {
    standard: "출제된 음의 음이름(옥타브 무관)을 2단 24-EDO 피아노 건반에서 클릭하세요.",
    fourChoice: "비슷한 50센트 격차를 지닌 4개 보기 중 올바른 음을 식별하세요.",
    binary: "방금 들린 음이 표준 12음(12-EDO)인지, 그 사이의 미분음(24-EDO Quarter-tone)인지 판별하세요."
  };

  const DIFFICULTIES = {
    easy: {
      label: "쉬움",
      shortLabel: "1옥타브",
      octaves: [4],
      rangeText: "C4 ~ B+¼4",
      count: 24,
      desc: "기준 4옥타브(C4~B+¼4)에서만 출제됩니다."
    },
    normal: {
      label: "보통",
      shortLabel: "2옥타브",
      octaves: [3, 4],
      rangeText: "C3 ~ B+¼4",
      count: 48,
      desc: "3~4옥타브(C3~B+¼4) 범위에서 무작위로 출제됩니다."
    },
    hard: {
      label: "어려움",
      shortLabel: "3옥타브",
      octaves: [3, 4, 5],
      rangeText: "C3 ~ B+¼5",
      count: 72,
      desc: "3~5옥타브(C3~B+¼5) 넓은 음역에서 출제됩니다."
    },
    extreme: {
      label: "극한",
      shortLabel: "5옥타브",
      octaves: [2, 3, 4, 5, 6],
      rangeText: "C2 ~ B+¼6",
      count: 120,
      desc: "극저음 C2부터 초고음 B+¼6까지 5옥타브 전 범위에서 출제됩니다."
    }
  };

  // Vector Stein-Zimmermann accidentals (1-bar half-sharp, 2-bar sharp, 3-bar three-quarter-sharp)
  const ACC_SVGS = {
    half: '<svg class="edo-acc" viewBox="0 0 10 14" aria-hidden="true"><line x1="5" y1="1.5" x2="5" y2="12.5" stroke-width="1.5"/><line x1="1.5" y1="5.6" x2="8.5" y2="4.0" stroke-width="1.7"/><line x1="1.5" y1="10.0" x2="8.5" y2="8.4" stroke-width="1.7"/></svg>',
    sharp: '<svg class="edo-acc" viewBox="0 0 11 14" aria-hidden="true"><line x1="3.6" y1="1.5" x2="3.6" y2="12.5" stroke-width="1.4"/><line x1="7.4" y1="1.2" x2="7.4" y2="12.2" stroke-width="1.4"/><line x1="1.2" y1="5.6" x2="9.8" y2="4.0" stroke-width="1.6"/><line x1="1.2" y1="10.0" x2="9.8" y2="8.4" stroke-width="1.6"/></svg>',
    threeq: '<svg class="edo-acc" viewBox="0 0 14 14" aria-hidden="true"><line x1="3.2" y1="1.6" x2="3.2" y2="12.6" stroke-width="1.35"/><line x1="7.0" y1="1.4" x2="7.0" y2="12.4" stroke-width="1.35"/><line x1="10.8" y1="1.2" x2="10.8" y2="12.2" stroke-width="1.35"/><line x1="1.0" y1="5.8" x2="13.0" y2="3.8" stroke-width="1.55"/><line x1="1.0" y1="10.2" x2="13.0" y2="8.2" stroke-width="1.55"/></svg>'
  };

  function renderNoteHtml(note, withOctave = false) {
    const oct = note.octave != null ? note.octave : 4;
    return `${note.letter}${ACC_SVGS[note.acc] || ""}${withOctave ? oct : ""}`;
  }

  const GRAND_BASE_URL = "https://tonejs.github.io/audio/salamander/";
  const GRAND_ANCHORS = [];
  for (let oct = 2; oct <= 6; oct++) {
    [
      { pc: 0,  note: "C"  },
      { pc: 6,  note: "Ds" },
      { pc: 12, note: "Fs" },
      { pc: 18, note: "A"  }
    ].forEach(({ pc, note }) => {
      GRAND_ANCHORS.push({
        octave: oct,
        file: `${note}${oct}.mp3`,
        freq: 440 * Math.pow(2, (pc - 18) / 24 + (oct - 4))
      });
    });
  }
  GRAND_ANCHORS.push({
    octave: 7,
    file: "C7.mp3",
    freq: 440 * Math.pow(2, (0 - 18) / 24 + (7 - 4))
  });

  const PIANO_MANUALS = [
    {
      isUpper: true,
      badgeTop: "+50¢",
      badgeSub: ACC_SVGS.half,
      whites: [1, 5, 9, 11, 15, 19, 23],
      blacks: [[3, 1], [7, 2], [13, 4], [17, 5], [21, 6]],
      whiteCls: "edo-pk-u-white",
      blackCls: "edo-pk-u-black"
    },
    {
      isUpper: false,
      badgeTop: "12음",
      badgeSub: "표준",
      whites: [0, 4, 8, 10, 14, 18, 22],
      blacks: [[2, 1], [6, 2], [12, 4], [16, 5], [20, 6]],
      whiteCls: "edo-pk-l-white",
      blackCls: "edo-pk-l-black"
    }
  ];

  // Octave 4 (C4 ~ B+¼4), A4 = 440 Hz (index 18)
  const NOTES_24EDO = [
    { index: 0,  letter: "C", acc: "",       name: "C4",   symbol: "C",   display: "C",            kr: "도",           cents: 0,    isMicro: false },
    { index: 1,  letter: "C", acc: "half",   name: "C+¼4", symbol: "C+¼", display: "반쪽 ♯ (+¼음)", kr: "도 +¼",        cents: 50,   isMicro: true  },
    { index: 2,  letter: "C", acc: "sharp",  name: "C♯4",  symbol: "C♯",  display: "C♯ / D♭",      kr: "도# / 레b",    cents: 100,  isMicro: false },
    { index: 3,  letter: "C", acc: "threeq", name: "C+¾4", symbol: "C+¾", display: "3/4 ♯ (+¾음)", kr: "도 +¾",        cents: 150,  isMicro: true  },
    { index: 4,  letter: "D", acc: "",       name: "D4",   symbol: "D",   display: "D",            kr: "레",           cents: 200,  isMicro: false },
    { index: 5,  letter: "D", acc: "half",   name: "D+¼4", symbol: "D+¼", display: "반쪽 ♯ (+¼음)", kr: "레 +¼",        cents: 250,  isMicro: true  },
    { index: 6,  letter: "D", acc: "sharp",  name: "D♯4",  symbol: "D♯",  display: "D♯ / E♭",      kr: "레# / 미b",    cents: 300,  isMicro: false },
    { index: 7,  letter: "D", acc: "threeq", name: "D+¾4", symbol: "D+¾", display: "3/4 ♯ (+¾음)", kr: "레 +¾",        cents: 350,  isMicro: true  },
    { index: 8,  letter: "E", acc: "",       name: "E4",   symbol: "E",   display: "E",            kr: "미",           cents: 400,  isMicro: false },
    { index: 9,  letter: "E", acc: "half",   name: "E+¼4", symbol: "E+¼", display: "반쪽 ♯ (+¼음)", kr: "미 +¼ (중립)", cents: 450,  isMicro: true  },
    { index: 10, letter: "F", acc: "",       name: "F4",   symbol: "F",   display: "F",            kr: "파",           cents: 500,  isMicro: false },
    { index: 11, letter: "F", acc: "half",   name: "F+¼4", symbol: "F+¼", display: "반쪽 ♯ (+¼음)", kr: "파 +¼",        cents: 550,  isMicro: true  },
    { index: 12, letter: "F", acc: "sharp",  name: "F♯4",  symbol: "F♯",  display: "F♯ / G♭",      kr: "파# / 솔b",    cents: 600,  isMicro: false },
    { index: 13, letter: "F", acc: "threeq", name: "F+¾4", symbol: "F+¾", display: "3/4 ♯ (+¾음)", kr: "파 +¾",        cents: 650,  isMicro: true  },
    { index: 14, letter: "G", acc: "",       name: "G4",   symbol: "G",   display: "G",            kr: "솔",           cents: 700,  isMicro: false },
    { index: 15, letter: "G", acc: "half",   name: "G+¼4", symbol: "G+¼", display: "반쪽 ♯ (+¼음)", kr: "솔 +¼",        cents: 750,  isMicro: true  },
    { index: 16, letter: "G", acc: "sharp",  name: "G♯4",  symbol: "G♯",  display: "G♯ / A♭",      kr: "솔# / 라b",    cents: 800,  isMicro: false },
    { index: 17, letter: "G", acc: "threeq", name: "G+¾4", symbol: "G+¾", display: "3/4 ♯ (+¾음)", kr: "솔 +¾",        cents: 850,  isMicro: true  },
    { index: 18, letter: "A", acc: "",       name: "A4",   symbol: "A",   display: "A (440Hz)",    kr: "라",           cents: 900,  isMicro: false },
    { index: 19, letter: "A", acc: "half",   name: "A+¼4", symbol: "A+¼", display: "반쪽 ♯ (+¼음)", kr: "라 +¼",        cents: 950,  isMicro: true  },
    { index: 20, letter: "A", acc: "sharp",  name: "A♯4",  symbol: "A♯",  display: "A♯ / B♭",      kr: "라# / 시b",    cents: 1000, isMicro: false },
    { index: 21, letter: "A", acc: "threeq", name: "A+¾4", symbol: "A+¾", display: "3/4 ♯ (+¾음)", kr: "라 +¾",        cents: 1050, isMicro: true  },
    { index: 22, letter: "B", acc: "",       name: "B4",   symbol: "B",   display: "B",            kr: "시",           cents: 1100, isMicro: false },
    { index: 23, letter: "B", acc: "half",   name: "B+¼4", symbol: "B+¼", display: "반쪽 ♯ (+¼음)", kr: "시 +¼ (중립)", cents: 1150, isMicro: true  }
  ];
  NOTES_24EDO.forEach((n) => {
    n.octave = 4;
    n.freq = 440 * Math.pow(2, (n.index - 18) / 24);
  });

  function createNoteInstance(pcIndex, octave = 4) {
    const base = NOTES_24EDO[pcIndex];
    const freq = 440 * Math.pow(2, (base.index - 18) / 24 + (octave - 4));
    return {
      ...base,
      octave,
      name: `${base.symbol}${octave}`,
      freq
    };
  }

  // 2. DOM References
  const $ = (id) => document.getElementById(id);

  const elTimbre = $("timbreSelect");
  const elVolume = $("volumeSlider");
  const elVolumeLabel = $("volumeLabel");

  const elTabTest = $("tabTestBtn");
  const elTabLab = $("tabLabBtn");
  const elTabGuide = $("tabGuideBtn");

  const elTestView = $("testView");
  const elLabView = $("labView");
  const elGuideView = $("guideView");

  const diffButtons = Array.from(document.querySelectorAll("[data-difficulty]"));
  const elDiffRangeBadge = $("diffRangeBadge");
  const elPadRangeTag = $("padRangeTag");

  const elModeStd = $("modeStandardBtn");
  const elModeFour = $("modeFourChoiceBtn");
  const elModeBin = $("modeBinaryBtn");
  const elModeDesc = $("modeDesc");

  const elStreakBadge = $("streakBadge");
  const elRoundText = $("currentRoundText");
  const elScoreText = $("scoreText");
  const elProgressBar = $("quizProgressBar");

  const elSideBest = $("side-best-score");
  const elSideDiff = $("side-difficulty");
  const elSideScore = $("side-score");
  const elSideMaxStreak = $("side-max-streak");

  const elPlayingTag = $("audioPlayingTag");
  const elScopeCanvas = $("scopeCanvas");
  const elVisPlaceholder = $("visualizerPlaceholder");
  const elPlayTargetBtn = $("playTargetBtn");
  const elResetTestBtn = $("resetTestBtn");

  const elFeedback = $("feedbackBanner");
  const elFeedbackIcon = $("feedbackIcon");
  const elFeedbackTitle = $("feedbackTitle");
  const elCentBadge = $("centErrorBadge");
  const elFeedbackDetail = $("feedbackDetail");
  const elCompareBtn = $("compareBothBtn");
  const elNextBtn = $("nextQuestionBtn");

  const elFull24Cont = $("full24GridContainer");
  const elFourCont = $("fourChoiceContainer");
  const elBinCont = $("binaryContainer");
  const elBinStdBtn = $("binStdBtn");
  const elBinMicroBtn = $("binMicroBtn");

  const elLabOctDown = $("labOctDownBtn");
  const elLabOctUp = $("labOctUpBtn");
  const elLabOctRange = $("labOctRangeLabel");
  const elLabKeyCount = $("labKeyCountBadge");
  const elLabSelectedName = $("labSelectedNoteName");
  const elAbDemoBtn = $("abDemoBtn");
  const elAbDemoLabel = $("abDemoLabel");
  const elKeyboardCont = $("keyboardContainer");

  const elInspectName = $("inspectNoteName");
  const elInspectAlt = $("inspectAltName");
  const elInspectFreq = $("inspectFreq");
  const elInspectFormula = $("inspectFormula");
  const elInspectCents = $("inspectCents");
  const elInspectType = $("inspectType");
  const elInspectComment = $("inspectComment");

  const elResultModal = $("resultModal");
  const elCloseModalBtn = $("closeResultModalBtn");
  const elResultEyebrow = $("resultModalEyebrow");
  const elRankTitle = $("resultRankTitle");
  const elRankDesc = $("resultRankDesc");
  const elFinalScore = $("finalScoreVal");
  const elFinalAcc = $("finalAccuracyVal");
  const elFinalErr = $("finalCentErrVal");
  const elStatZero = $("statZeroErr");
  const elStat50 = $("stat50Err");
  const elStat100 = $("stat100Err");
  const elShareBtn = $("shareResultBtn");
  const elRestartModalBtn = $("restartModalBtn");

  // 3. State
  let audioCtx = null;
  let masterGain = null;
  let analyser = null;
  let noiseBuffer = null;
  let visualizerStarted = false;
  let playingTagTimer = null;
  let seqTimers = [];
  const grandRawBuffers = new Map();
  const grandAudioBuffers = new Map();
  const grandDecoding = new Set();
  const grandFetching = new Set();

  let activeTab = "test";
  let currentMode = "standard";
  let currentDifficulty = "easy";
  let labVisibleOctaves = 1;
  let labStartOctave = 4;
  let labUserShifted = false;
  let labSelectedPc = 0;
  let labSelectedOctave = 4;
  let prevTargetKey = null;
  let currentRound = 1;
  let totalScore = 0;
  let currentStreak = 0;
  let maxStreak = 0;
  let targetNote = null;
  let lastUserChoice = null;
  let isQuestionAnswered = false;
  let roundHistory = [];
  let bestScores = loadBestScores();
  const labKeyMap = new Map();

  function clearSeqTimers() {
    seqTimers.forEach((id) => clearTimeout(id));
    seqTimers = [];
  }

  function scheduleSeq(fn, ms) {
    const id = setTimeout(() => {
      seqTimers = seqTimers.filter((t) => t !== id);
      fn();
    }, ms);
    seqTimers.push(id);
    return id;
  }

  function loadBestScores() {
    try {
      const parsed = JSON.parse(C.storageGet(STORAGE_BEST, "{}") || "{}");
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  function getBestScore(mode, diff) {
    const key = `${mode}_${diff}`;
    if (bestScores[key] != null) return Number(bestScores[key]) || 0;
    if (diff === "easy" && bestScores[mode] != null) return Number(bestScores[mode]) || 0;
    return 0;
  }

  function saveBestScore(mode, diff, score) {
    const key = `${mode}_${diff}`;
    if (score > getBestScore(mode, diff)) {
      bestScores[key] = score;
      C.storageSet(STORAGE_BEST, JSON.stringify(bestScores));
      updateSidebarStats();
      return true;
    }
    return false;
  }

  function updateSidebarStats() {
    const diff = DIFFICULTIES[currentDifficulty] || DIFFICULTIES.easy;
    elSideBest.textContent = `${getBestScore(currentMode, currentDifficulty)} pts`;
    if (elSideDiff) elSideDiff.textContent = `${diff.label} (${diff.shortLabel})`;
    elSideScore.textContent = `${totalScore} pts`;
    elSideMaxStreak.textContent = `${maxStreak} 연속`;
  }

  function decodeGrandBuffers() {
    if (!audioCtx) return;
    grandRawBuffers.forEach((raw, file) => {
      if (grandAudioBuffers.has(file) || grandDecoding.has(file)) return;
      grandDecoding.add(file);
      audioCtx.decodeAudioData(raw.slice(0))
        .then((decoded) => { grandAudioBuffers.set(file, decoded); })
        .catch(() => {})
        .finally(() => { grandDecoding.delete(file); });
    });
  }

  function preloadGrandOctaves(octaves) {
    if (typeof fetch !== "function" || !Array.isArray(octaves) || !octaves.length) return;
    const octSet = new Set(octaves);
    const maxOct = Math.max(...octaves);
    const topCFile = `C${maxOct + 1}.mp3`;
    GRAND_ANCHORS.forEach((a) => {
      if (!octSet.has(a.octave) && a.file !== topCFile) return;
      if (grandRawBuffers.has(a.file) || grandFetching.has(a.file)) return;
      grandFetching.add(a.file);
      fetch(GRAND_BASE_URL + a.file)
        .then((res) => (res.ok ? res.arrayBuffer() : null))
        .then((buf) => {
          if (!buf) return;
          grandRawBuffers.set(a.file, buf);
          decodeGrandBuffers();
        })
        .catch(() => {})
        .finally(() => { grandFetching.delete(a.file); });
    });
  }

  // 4. Audio Engine & CRT Oscilloscope
  function initAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) {
        C.showToast("오디오 미지원", "이 브라우저는 Web Audio API를 지원하지 않습니다.");
        return false;
      }
      audioCtx = new AC();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = parseFloat(elVolume.value);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 512;
      masterGain.connect(analyser);
      analyser.connect(audioCtx.destination);
      startVisualizer();
      decodeGrandBuffers();
    }
    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    return true;
  }

  function getNoiseBuffer() {
    if (noiseBuffer || !audioCtx) return noiseBuffer;
    const len = Math.floor(audioCtx.sampleRate * 0.04);
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    noiseBuffer = buf;
    return noiseBuffer;
  }

  function synthPiano(ctx, out, now, freq, duration) {
    const dur = Math.max(duration, 1.35);
    out.gain.setValueAtTime(0.75, now);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.Q.setValueAtTime(0.7, now);
    filter.frequency.setValueAtTime(Math.min(7500, freq * 11), now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(550, freq * 2.1), now + 0.45);

    const bodyEq = ctx.createBiquadFilter();
    bodyEq.type = "peaking";
    bodyEq.frequency.setValueAtTime(280, now);
    bodyEq.Q.setValueAtTime(1.0, now);
    bodyEq.gain.setValueAtTime(2.2, now);

    filter.connect(bodyEq);
    bodyEq.connect(out);

    const partials = [
      ["triangle", freq,          0.42, dur],
      ["sine",     freq * 1.0007, 0.40, dur],
      ["sine",     freq * 2.0005, 0.34, dur * 0.72],
      ["sine",     freq * 3.0018, 0.18, dur * 0.48],
      ["sine",     freq * 4.004,  0.10, dur * 0.32],
      ["sine",     freq * 5.008,  0.05, dur * 0.20],
      ["sine",     freq * 6.013,  0.025, dur * 0.14]
    ];
    partials.forEach(([type, pFreq, peak, decayDur]) => {
      const osc = ctx.createOscillator();
      const pg = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(pFreq, now);
      pg.gain.setValueAtTime(0.0001, now);
      pg.gain.linearRampToValueAtTime(peak, now + 0.004);
      pg.gain.exponentialRampToValueAtTime(0.0001, now + decayDur);
      osc.connect(pg);
      pg.connect(filter);
      osc.start(now);
      osc.stop(now + decayDur + 0.02);
    });

    const nb = getNoiseBuffer();
    if (nb) {
      const src = ctx.createBufferSource();
      src.buffer = nb;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(1800, now);
      bp.Q.setValueAtTime(1.2, now);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.045, now);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.02);
      src.connect(bp);
      bp.connect(ng);
      ng.connect(out);
      src.start(now);
      src.stop(now + 0.022);
    }
  }

  function synthWarm(ctx, out, now, freq, duration) {
    out.gain.linearRampToValueAtTime(0.7, now + 0.03);
    out.gain.exponentialRampToValueAtTime(0.3, now + 0.35);
    out.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    [["triangle", 1, 0.7], ["sine", 2, 0.25], ["sine", 3, 0.08]].forEach(([type, mult, vol]) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq * mult, now);
      g.gain.value = vol;
      osc.connect(g);
      g.connect(out);
      osc.start(now);
      osc.stop(now + duration);
    });
  }

  function synthSine(ctx, out, now, freq, duration) {
    out.gain.linearRampToValueAtTime(0.65, now + 0.05);
    out.gain.setValueAtTime(0.65, now + Math.max(0.06, duration - 0.1));
    out.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    osc.connect(out);
    osc.start(now);
    osc.stop(now + duration);
  }

  function synthStrings(ctx, out, now, freq, duration) {
    out.gain.linearRampToValueAtTime(0.5, now + 0.08);
    out.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(Math.min(12000, freq * 3.5), now);
    filter.connect(out);

    [["sawtooth", 1], ["triangle", 1.002]].forEach(([type, mult]) => {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(freq * mult, now);
      osc.connect(filter);
      osc.start(now);
      osc.stop(now + duration);
    });
  }

  function synthGrand(ctx, out, now, freq, duration) {
    let best = null;
    let bestDist = Infinity;
    GRAND_ANCHORS.forEach((a) => {
      if (!grandAudioBuffers.has(a.file)) return;
      const dist = Math.abs(Math.log2(freq / a.freq));
      if (dist < bestDist) {
        bestDist = dist;
        best = a;
      }
    });
    if (!best || bestDist > 0.5) {
      synthPiano(ctx, out, now, freq, duration);
      return;
    }

    const src = ctx.createBufferSource();
    src.buffer = grandAudioBuffers.get(best.file);
    src.playbackRate.setValueAtTime(freq / best.freq, now);
    src.connect(out);

    out.gain.setValueAtTime(0.95, now);
    out.gain.setValueAtTime(0.95, now + duration * 0.72);
    out.gain.exponentialRampToValueAtTime(0.0001, now + duration + 0.55);

    src.start(now);
    src.stop(now + duration + 0.6);
  }

  const TIMBRES = {
    grand: synthGrand,
    piano: synthPiano,
    warm: synthWarm,
    sine: synthSine,
    strings: synthStrings
  };

  function playTone(freq, duration = 1.0, onEnd = null) {
    if (!initAudio()) return;
    const now = audioCtx.currentTime;
    const voiceGain = audioCtx.createGain();
    voiceGain.connect(masterGain);
    voiceGain.gain.setValueAtTime(0.0001, now);

    const synth = TIMBRES[elTimbre.value] || synthGrand;
    synth(audioCtx, voiceGain, now, freq, duration);

    elPlayingTag.classList.add("is-playing");
    elPlayingTag.innerHTML = `<span class="edo-playing-dot"></span> ${freq.toFixed(1)} Hz 재생 중`;
    clearTimeout(playingTagTimer);
    playingTagTimer = setTimeout(() => {
      elPlayingTag.classList.remove("is-playing");
      elPlayingTag.innerHTML = `<span class="edo-playing-dot"></span> 대기 중`;
      if (onEnd) onEnd();
    }, duration * 1000);
  }

  function drawScopeBg(ctx, w, h, showCenterLine) {
    ctx.fillStyle = "#07140b";
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(74, 222, 128, 0.14)";
    ctx.lineWidth = 1;
    const stepX = Math.max(20, Math.round(28 * (window.devicePixelRatio || 1)));
    ctx.beginPath();
    for (let x = stepX; x < w; x += stepX) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
    }
    if (showCenterLine) {
      const mid = Math.round(h / 2) + 0.5;
      ctx.moveTo(0, mid); ctx.lineTo(w, mid);
    } else {
      const y1 = Math.round(h * 0.25) + 0.5;
      const y2 = Math.round(h * 0.75) + 0.5;
      ctx.moveTo(0, y1); ctx.lineTo(w, y1);
      ctx.moveTo(0, y2); ctx.lineTo(w, y2);
    }
    ctx.stroke();
  }

  function drawIdleScope() {
    if (!elScopeCanvas) return;
    const ctx = elScopeCanvas.getContext("2d");
    if (elScopeCanvas.width > 1 && elScopeCanvas.height > 1) {
      drawScopeBg(ctx, elScopeCanvas.width, elScopeCanvas.height, false);
    }
  }

  function resizeScopeCanvas() {
    if (!elScopeCanvas || !elScopeCanvas.parentElement) return;
    const rect = elScopeCanvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.floor(rect.width * dpr));
    const h = Math.max(1, Math.floor(rect.height * dpr));
    if (elScopeCanvas.width !== w || elScopeCanvas.height !== h) {
      elScopeCanvas.width = w;
      elScopeCanvas.height = h;
    }
    drawIdleScope();
  }

  function startVisualizer() {
    if (visualizerStarted || !elScopeCanvas || !analyser) return;
    visualizerStarted = true;
    const ctx = elScopeCanvas.getContext("2d");
    resizeScopeCanvas();

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    function draw() {
      requestAnimationFrame(draw);
      if (activeTab !== "test") return;

      const w = elScopeCanvas.width;
      const h = elScopeCanvas.height;
      if (w <= 1 || h <= 1) return;

      analyser.getByteTimeDomainData(dataArray);
      let isSilent = true;
      for (let i = 0; i < bufferLength; i++) {
        if (Math.abs(dataArray[i] - 128) > 3) { isSilent = false; break; }
      }

      if (isSilent) {
        drawScopeBg(ctx, w, h, false);
        elVisPlaceholder.style.opacity = "1";
        return;
      }

      elVisPlaceholder.style.opacity = "0";
      drawScopeBg(ctx, w, h, true);

      ctx.save();
      ctx.lineWidth = Math.max(2, (window.devicePixelRatio || 1) * 1.4);
      ctx.strokeStyle = "#4ade80";
      ctx.shadowColor = "rgba(74, 222, 128, 0.55)";
      ctx.shadowBlur = 6;
      ctx.beginPath();

      const sliceWidth = w / bufferLength;
      for (let i = 0, x = 0; i < bufferLength; i++, x += sliceWidth) {
        const y = ((dataArray[i] / 128.0) * h) / 2;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    }
    draw();
  }

  // 5. Shared Dual-Manual Piano Renderer
  function renderDualManualPiano(container, {
    onSelect,
    keyMap = null,
    startOctave = 4,
    octaves = 1,
    includeHighC = false,
    showOctaveMeta = true,
    showOctaveOnC = false
  }) {
    if (keyMap) keyMap.clear();
    container.innerHTML = "";

    const board = document.createElement("div");
    board.className = includeHighC ? `edo-dual-piano is-oct-${octaves}` : "edo-dual-piano";
    const totalWhites = octaves * 7 + (includeHighC ? 1 : 0);
    const u = 100 / totalWhites;
    const bw = (BLACK_WIDTH_RATIO * 100) / totalWhites;

    const createKey = (noteIdx, octave, cls, leftPct, widthPct, showCents) => {
      const n = createNoteInstance(noteIdx, octave);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.dataset.noteIndex = String(n.index);
      btn.dataset.noteOctave = String(n.octave);
      btn.className = `edo-pk ${cls}`;
      btn.style.left = `${leftPct}%`;
      btn.style.width = `${widthPct}%`;
      const showOct = showOctaveOnC && (n.index === 0 || n.index === 1);
      const noteHtml = renderNoteHtml(n, showOct);
      btn.title = showOctaveMeta
        ? `${n.symbol}${n.octave} (${n.kr}, ${n.cents}¢, ${n.freq.toFixed(1)} Hz)`
        : `${n.symbol} (${n.kr}, ${n.cents}¢)`;
      btn.innerHTML = showCents
        ? `<span class="edo-pk-sym">${noteHtml}</span><span class="edo-pk-sub">${n.cents}¢</span>`
        : `<span class="edo-pk-sym">${noteHtml}</span>`;
      btn.addEventListener("click", () => onSelect(n, btn));
      if (keyMap) keyMap.set(`${n.octave}_${n.index}`, btn);
      return btn;
    };

    PIANO_MANUALS.forEach((m) => {
      const row = document.createElement("div");
      row.className = "edo-manual-row";

      const badge = document.createElement("div");
      badge.className = `edo-manual-badge ${m.isUpper ? "is-upper" : "is-lower"}`;
      badge.innerHTML = `<span>${m.badgeTop}</span><span style="font-size:9px; opacity:0.85;">${m.badgeSub}</span>`;
      row.appendChild(badge);

      const keys = document.createElement("div");
      keys.className = `edo-manual-keys ${m.isUpper ? "is-upper" : "is-lower"}`;
      for (let o = 0; o < octaves; o++) {
        const oct = startOctave + o;
        m.whites.forEach((idx, i) => {
          keys.appendChild(createKey(idx, oct, m.whiteCls, (o * 7 + i) * u, u, true));
        });
        m.blacks.forEach(([idx, pos]) => {
          keys.appendChild(createKey(idx, oct, m.blackCls, (o * 7 + pos) * u - bw / 2, bw, false));
        });
      }
      if (includeHighC) {
        const topOct = startOctave + octaves;
        keys.appendChild(createKey(m.whites[0], topOct, m.whiteCls, octaves * 7 * u, u, true));
      }

      row.appendChild(keys);
      board.appendChild(row);
    });

    container.appendChild(board);
  }

  // 6. Tab, Mode & Quiz Controllers
  function switchTab(tab) {
    activeTab = tab;
    clearSeqTimers();

    elTestView.hidden = tab !== "test";
    elLabView.hidden = tab !== "lab";
    elGuideView.hidden = tab !== "guide";

    [[elTabTest, "test"], [elTabLab, "lab"], [elTabGuide, "guide"]].forEach(([btn, key]) => {
      const active = key === tab;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    if (tab === "test") requestAnimationFrame(resizeScopeCanvas);
    if (tab === "lab") requestAnimationFrame(() => renderLabKeyboard(false));
  }

  function setDifficulty(diffId, restart = true) {
    const diff = DIFFICULTIES[diffId];
    if (!diff) return;
    currentDifficulty = diffId;
    diffButtons.forEach((btn) => {
      const active = btn.dataset.difficulty === diffId;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    if (elDiffRangeBadge) elDiffRangeBadge.textContent = `${diff.rangeText} · ${diff.count}음`;
    if (elPadRangeTag) elPadRangeTag.textContent = `출제: ${diff.rangeText} (${diff.shortLabel})`;
    preloadGrandOctaves(diff.octaves);
    updateSidebarStats();
    if (restart) newTestRound(true);
  }

  function setGameMode(mode) {
    currentMode = mode;
    [[elModeStd, "standard"], [elModeFour, "fourChoice"], [elModeBin, "binary"]].forEach(([btn, key]) => {
      const active = key === mode;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    elModeDesc.textContent = MODE_DESC[mode] || MODE_DESC.standard;
    newTestRound(true);
  }

  function newTestRound(autoPlay) {
    clearSeqTimers();
    currentRound = 1;
    totalScore = 0;
    currentStreak = 0;
    maxStreak = 0;
    prevTargetKey = null;
    roundHistory = [];
    updateScoreboard();
    startQuestion(autoPlay);
  }

  function startQuestion(autoPlay) {
    clearSeqTimers();
    isQuestionAnswered = false;
    lastUserChoice = null;
    elFeedback.hidden = true;
    elFeedback.classList.remove("is-exact", "is-close", "is-miss");

    const diff = DIFFICULTIES[currentDifficulty] || DIFFICULTIES.easy;
    let pc = Math.floor(Math.random() * NOTES_24EDO.length);
    let oct = diff.octaves[Math.floor(Math.random() * diff.octaves.length)];
    if (`${pc}_${oct}` === prevTargetKey) {
      pc = Math.floor(Math.random() * NOTES_24EDO.length);
      oct = diff.octaves[Math.floor(Math.random() * diff.octaves.length)];
    }
    prevTargetKey = `${pc}_${oct}`;
    targetNote = createNoteInstance(pc, oct);
    updateInputContainers();
    updateScoreboard();

    if (autoPlay) {
      elVisPlaceholder.textContent = "소리 재생 시 실시간 파형 표시";
      scheduleSeq(() => { if (targetNote) playTone(targetNote.freq, 1.2); }, 220);
    } else {
      elVisPlaceholder.textContent = "▶ 음 듣기 (Space) 를 눌러 시작";
    }
  }

  function playCurrentQuestionNote() {
    if (!targetNote) return;
    elVisPlaceholder.textContent = "소리 재생 시 실시간 파형 표시";
    playTone(targetNote.freq, 1.2);
  }

  function updateInputContainers() {
    elFull24Cont.hidden = currentMode !== "standard";
    elFourCont.hidden = currentMode !== "fourChoice";
    elBinCont.hidden = currentMode !== "binary";

    if (currentMode !== "standard") elFull24Cont.innerHTML = "";
    if (currentMode !== "fourChoice") elFourCont.innerHTML = "";

    if (currentMode === "standard") {
      renderDualManualPiano(elFull24Cont, {
        onSelect: (n) => handleAnswerSelect(n),
        startOctave: 4,
        octaves: 1,
        includeHighC: false,
        showOctaveMeta: currentDifficulty === "easy",
        showOctaveOnC: false
      });
    } else if (currentMode === "fourChoice") {
      renderFourChoices();
    } else {
      [elBinStdBtn, elBinMicroBtn].forEach((btn) => {
        btn.disabled = false;
        btn.classList.remove("is-correct", "is-wrong");
      });
    }
  }

  function renderFourChoices() {
    elFourCont.innerHTML = "";
    const choices = [targetNote];
    const usedPc = new Set([targetNote.index]);
    const offsets = [-2, -1, 1, 2, -3, 3].sort(() => Math.random() - 0.5);

    for (const offset of offsets) {
      if (choices.length >= 4) break;
      const abs = targetNote.octave * 24 + targetNote.index + offset;
      const oct = Math.floor(abs / 24);
      const pc = ((abs % 24) + 24) % 24;
      if (!usedPc.has(pc)) {
        usedPc.add(pc);
        choices.push(createNoteInstance(pc, oct));
      }
    }
    choices.sort(() => Math.random() - 0.5);

    choices.forEach((n) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.dataset.noteIndex = String(n.index);
      btn.className = `edo-four-btn ${n.isMicro ? "is-micro" : "is-std"}`;
      btn.innerHTML = `
        <div>
          <div class="edo-four-title">
            <span class="edo-four-sym edo-symbol">${renderNoteHtml(n, false)}</span>
            <span style="font-size:12px; color:var(--muted);">(${n.kr})</span>
          </div>
          <div class="edo-four-sub">${n.isMicro ? "미분음 쿼터톤 (+50¢ 계열)" : "표준 12-EDO 반음 계열"}</div>
        </div>
        <div class="edo-four-right">
          <span class="edo-four-cents">${n.cents} Cents</span>
          <div class="edo-four-hz">${n.freq.toFixed(1)} Hz</div>
        </div>
      `;
      btn.addEventListener("click", () => handleAnswerSelect(n));
      elFourCont.appendChild(btn);
    });
  }

  function handleAnswerSelect(selectedNote) {
    if (isQuestionAnswered || !targetNote) return;
    isQuestionAnswered = true;

    let signedSteps = selectedNote.index - targetNote.index;
    if (signedSteps > 12) signedSteps -= 24;
    if (signedSteps < -12) signedSteps += 24;
    const compareAbs = targetNote.octave * 24 + targetNote.index + signedSteps;
    const compareOct = Math.floor(compareAbs / 24);
    const comparePc = ((compareAbs % 24) + 24) % 24;
    lastUserChoice = createNoteInstance(comparePc, compareOct);

    const diffSteps = Math.abs(selectedNote.index - targetNote.index);
    const centError = Math.min(diffSteps, 24 - diffSteps) * 50;

    let roundPts = 0;
    if (centError === 0) {
      roundPts = currentMode === "standard" ? 100 : 50;
      currentStreak++;
      if (currentStreak > maxStreak) maxStreak = currentStreak;
    } else if (centError === 50) {
      roundPts = currentMode === "standard" ? 40 : 15;
      currentStreak = 0;
    } else {
      currentStreak = 0;
    }

    totalScore += roundPts;
    roundHistory.push({ round: currentRound, target: targetNote, chosen: selectedNote, centError, pts: roundPts });

    const activeCont = currentMode === "standard" ? elFull24Cont : elFourCont;
    activeCont.querySelectorAll("button").forEach((b) => { b.disabled = true; });
    const targetBtn = activeCont.querySelector(`[data-note-index="${targetNote.index}"]`);
    const chosenBtn = activeCont.querySelector(`[data-note-index="${selectedNote.index}"]`);
    if (targetBtn) targetBtn.classList.add("is-correct");
    if (selectedNote.index !== targetNote.index && chosenBtn) chosenBtn.classList.add("is-wrong");

    showFeedback(centError, roundPts, selectedNote, targetNote, false, false);
    updateScoreboard();
  }

  function submitBinaryChoice(chosenIsMicro) {
    if (isQuestionAnswered || !targetNote) return;
    isQuestionAnswered = true;

    const isCorrect = chosenIsMicro === targetNote.isMicro;
    const centError = isCorrect ? 0 : 50;
    const roundPts = isCorrect ? 50 : 0;

    if (isCorrect) {
      currentStreak++;
      if (currentStreak > maxStreak) maxStreak = currentStreak;
    } else {
      currentStreak = 0;
    }

    totalScore += roundPts;
    roundHistory.push({
      round: currentRound,
      target: targetNote,
      chosen: { display: chosenIsMicro ? "미분음 (Quarter-tone)" : "12음 (Standard)", freq: targetNote.freq },
      centError,
      pts: roundPts
    });

    elBinStdBtn.disabled = true;
    elBinMicroBtn.disabled = true;
    (targetNote.isMicro ? elBinMicroBtn : elBinStdBtn).classList.add("is-correct");
    if (!isCorrect) (chosenIsMicro ? elBinMicroBtn : elBinStdBtn).classList.add("is-wrong");

    showFeedback(centError, roundPts, null, targetNote, true, isCorrect);
    updateScoreboard();
  }

  function showFeedback(centError, pts, chosen, target, isBinary, binaryCorrect) {
    elFeedback.hidden = false;
    elFeedback.classList.remove("is-exact", "is-close", "is-miss");

    if (isBinary) {
      elCompareBtn.hidden = true;
      const typeLabel = target.isMicro ? "24-EDO 쿼터톤 미분음" : "12-EDO 표준 음";
      const targetHtml = renderNoteHtml(target, true);
      if (binaryCorrect) {
        elFeedback.classList.add("is-exact");
        elFeedbackIcon.textContent = "✓";
        elFeedbackTitle.textContent = "정답입니다!";
        elCentBadge.textContent = `+${pts} pts`;
        elFeedbackDetail.innerHTML = `재생된 음: <span class="edo-symbol">${targetHtml}</span> (${target.cents}¢, ${target.freq.toFixed(1)} Hz) — ${C.escapeHtml(typeLabel)}`;
      } else {
        elFeedback.classList.add("is-miss");
        elFeedbackIcon.textContent = "✕";
        elFeedbackTitle.textContent = "오답입니다!";
        elCentBadge.textContent = "0 pts";
        elFeedbackDetail.innerHTML = `실제 정답은 <span class="edo-symbol">${targetHtml}</span> (${target.cents}¢)으로, ${C.escapeHtml(typeLabel)}이었습니다.`;
      }
    } else {
      elCompareBtn.hidden = false;
      const targetHtml = renderNoteHtml(target, true);
      const chosenHtml = renderNoteHtml(chosen, false);
      if (centError === 0) {
        elFeedback.classList.add("is-exact");
        elFeedbackIcon.textContent = "✓";
        elFeedbackTitle.textContent = "퍼펙트! 정확한 피치입니다";
        elCentBadge.textContent = `오차: 0¢ (+${pts} pts)`;
        elFeedbackDetail.innerHTML = `정답: <span class="edo-symbol">${targetHtml}</span> (${target.cents} Cents, ${target.freq.toFixed(1)} Hz)`;
      } else if (centError === 50) {
        elFeedback.classList.add("is-close");
        elFeedbackIcon.textContent = "≈";
        elFeedbackTitle.textContent = "근소한 차이! (단 1 쿼터톤 오차)";
        elCentBadge.textContent = `오차: 50¢ (+${pts} pts)`;
        elFeedbackDetail.innerHTML = `내 선택: <span class="edo-symbol">${chosenHtml}</span> vs 실제 정답: <span class="edo-symbol">${targetHtml}</span> (${target.freq.toFixed(1)} Hz)`;
      } else {
        elFeedback.classList.add("is-miss");
        elFeedbackIcon.textContent = "✕";
        elFeedbackTitle.textContent = "빗나갔습니다!";
        elCentBadge.textContent = `오차: ${centError}¢`;
        elFeedbackDetail.innerHTML = `내 선택: <span class="edo-symbol">${chosenHtml}</span> vs 실제 정답: <span class="edo-symbol">${targetHtml}</span> (${target.cents} Cents, ${target.freq.toFixed(1)} Hz)`;
      }
    }

    elNextBtn.textContent = currentRound >= GAME_TOTAL_ROUNDS ? "결과 보기 →" : "다음 문제 (Enter) →";
  }

  function playComparisonAudio() {
    if (!lastUserChoice || !targetNote) return;
    clearSeqTimers();
    C.showToast("비교 청음", `1st: 내 선택(${lastUserChoice.name}) → 2nd: 정답(${targetNote.name})`);
    playTone(lastUserChoice.freq, 0.8);
    scheduleSeq(() => { if (targetNote) playTone(targetNote.freq, 0.9); }, 1050);
  }

  function advanceToNextQuestion() {
    if (currentRound >= GAME_TOTAL_ROUNDS) showFinalResults();
    else { currentRound++; startQuestion(true); }
  }

  function updateScoreboard() {
    elRoundText.textContent = `Q ${currentRound}`;
    elScoreText.textContent = String(totalScore);
    elStreakBadge.innerHTML = `${C.icon("fire", 11)} ${currentStreak}연속 정답`;
    elProgressBar.style.width = `${(currentRound / GAME_TOTAL_ROUNDS) * 100}%`;
    updateSidebarStats();
  }

  function showFinalResults() {
    const zeroErr = roundHistory.filter((r) => r.centError === 0).length;
    const fiftyErr = roundHistory.filter((r) => r.centError === 50).length;
    const largeErr = roundHistory.filter((r) => r.centError > 50).length;
    const avgErr = roundHistory.length
      ? Math.round(roundHistory.reduce((acc, cur) => acc + cur.centError, 0) / roundHistory.length)
      : 0;
    const accuracy = Math.round((zeroErr / GAME_TOTAL_ROUNDS) * 100);

    const diff = DIFFICULTIES[currentDifficulty] || DIFFICULTIES.easy;
    if (elResultEyebrow) {
      elResultEyebrow.textContent = `24-EDO REPORT · ${diff.label} (${diff.shortLabel})`;
    }

    elStatZero.textContent = `${zeroErr}회`;
    elStat50.textContent = `${fiftyErr}회`;
    elStat100.textContent = `${largeErr}회`;
    elFinalScore.textContent = String(totalScore);
    elFinalAcc.textContent = `${accuracy}%`;
    elFinalErr.textContent = `${avgErr} ¢`;

    if (accuracy >= 90) {
      elRankTitle.textContent = "신인류 외계인 절대음감 (Microtone God)";
      elRankDesc.textContent = "기존 12음의 한계를 완전히 초월했습니다. 50센트 미분음의 미세한 주파수 격차마저 꿰뚫어 보는 경이로운 청각입니다!";
    } else if (accuracy >= 70 || avgErr <= 25) {
      elRankTitle.textContent = "24-EDO 쿼터톤 마스터";
      elRankDesc.textContent = "대다수의 절대음감 보유자도 실패하는 쿼터톤의 미세한 피치를 탁월하게 식별해냈습니다.";
    } else if (fiftyErr >= 4) {
      elRankTitle.textContent = "12음계 절대음감 보유자 (50센트 과도기)";
      elRankDesc.textContent = "기존 12음계 음감각은 매우 뛰어나지만, 반음과 반음 사이 50센트 미분음에서 뇌의 착각을 겪고 있습니다. 조금만 더 훈련하면 정복 가능합니다!";
    } else {
      elRankTitle.textContent = "12-EDO의 충실한 시민 (인간미 만점)";
      elRankDesc.textContent = "미분음의 세계는 낯설고 신기하죠! 24-EDO 건반 탭에서 건반을 눌러보며 귀를 단련해 보세요.";
    }

    if (saveBestScore(currentMode, currentDifficulty, totalScore)) {
      C.showToast("신기록 달성!", `현재 난이도·모드 최고점을 ${totalScore}점으로 경신했습니다.`);
    }
    elResultModal.hidden = false;
  }

  function closeResultModal() { elResultModal.hidden = true; }

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function shareTestResult() {
    const diff = DIFFICULTIES[currentDifficulty] || DIFFICULTIES.easy;
    const text = `[24-EDO 테스트 결과]\n난이도: ${diff.label} (${diff.shortLabel} · ${diff.rangeText}) | 모드: ${MODE_LABELS[currentMode]}\n점수: ${totalScore}점 | 정답률: ${elFinalAcc.textContent} | 평균오차: ${elFinalErr.textContent}\n칭호: ${elRankTitle.textContent}\n#24EDO #절대음감 #미분음테스트`;
    const done = () => C.showToast("복사 완료", "결과가 클립보드에 복사되었습니다!");
    const fail = () => C.showToast("복사 실패", "클립보드 접근에 실패했습니다.");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, () => (fallbackCopy(text) ? done() : fail()));
    } else {
      if (fallbackCopy(text)) done(); else fail();
    }
  }

  // 7. Interactive Lab Controller (Responsive 1–3 Octaves + High C)
  function flashKey(octave, pcIndex, ms = 220) {
    const btn = labKeyMap.get(`${octave}_${pcIndex}`);
    if (!btn) return;
    btn.classList.add("key-active");
    scheduleSeq(() => btn.classList.remove("key-active"), ms);
  }

  function inspectLabNote(n) {
    labSelectedPc = n.index;
    labSelectedOctave = n.octave;
    const octSuffix = n.octave === 4 ? "" : ` + (${n.octave} - 4)`;
    elLabSelectedName.innerHTML = `${renderNoteHtml(n, true)} (${n.freq.toFixed(2)} Hz)`;
    elInspectName.innerHTML = renderNoteHtml(n, true);
    elInspectAlt.textContent = `${n.display} · ${n.kr}`;
    elInspectFreq.textContent = `${n.freq.toFixed(2)} Hz`;
    elInspectFormula.textContent = `440 × 2^((${n.index} - 18) / 24${octSuffix})`;
    elInspectCents.textContent = `${n.cents} ¢`;

    elInspectType.textContent = n.isMicro ? "24-EDO 쿼터톤 미분음" : "12-EDO 표준 음";
    elInspectType.classList.toggle("amber", n.isMicro);
    elInspectType.classList.toggle("cyan", !n.isMicro);
    elInspectComment.textContent = n.isMicro
      ? (n.cents % 100 === 50 ? "표준 반음의 절반(+50¢)에 위치" : "3/4 샤프(+150¢)에 위치")
      : "기존 피아노 건반 및 조율과 일치";
  }

  function computeLabVisibleOctaves() {
    const scrollEl = elKeyboardCont && elKeyboardCont.parentElement;
    const mainEl = document.querySelector(".explorer-right");
    const availW = (scrollEl && scrollEl.clientWidth)
      || (mainEl ? mainEl.clientWidth - 32 : 0)
      || window.innerWidth;
    if (availW >= 900) return 3;
    if (availW >= 620) return 2;
    return 1;
  }

  function renderLabKeyboard(force = false) {
    const nextOctaves = computeLabVisibleOctaves();
    if (!labUserShifted) {
      labStartOctave = nextOctaves === 1 ? 4 : 3;
    }
    labStartOctave = Math.max(2, Math.min(7 - nextOctaves, labStartOctave));

    if (!force && nextOctaves === labVisibleOctaves && elKeyboardCont.childElementCount > 0) return;
    labVisibleOctaves = nextOctaves;

    const endOct = labStartOctave + labVisibleOctaves;
    const visOcts = [];
    for (let o = labStartOctave; o < endOct; o++) visOcts.push(o);
    preloadGrandOctaves(visOcts);

    renderDualManualPiano(elKeyboardCont, {
      keyMap: labKeyMap,
      startOctave: labStartOctave,
      octaves: labVisibleOctaves,
      includeHighC: true,
      showOctaveMeta: true,
      showOctaveOnC: true,
      onSelect: (n) => {
        flashKey(n.octave, n.index, 220);
        playTone(n.freq, 0.9);
        inspectLabNote(n);
      }
    });

    if (elLabOctRange) elLabOctRange.textContent = `C${labStartOctave} ~ C${endOct}`;
    if (elLabOctDown) elLabOctDown.disabled = labStartOctave <= 2;
    if (elLabOctUp) elLabOctUp.disabled = labStartOctave >= 7 - labVisibleOctaves;
    if (elLabKeyCount) {
      elLabKeyCount.textContent = `${labVisibleOctaves * 24 + 2} KEYS · ${labVisibleOctaves} OCT + C`;
    }

    const demoOct = (4 >= labStartOctave && 4 < endOct) ? 4 : labStartOctave;
    if (elAbDemoLabel) {
      elAbDemoLabel.innerHTML = `A/B 데모 (C${demoOct} vs C${ACC_SVGS.half}${demoOct})`;
    }
    if (labSelectedOctave < labStartOctave || labSelectedOctave > endOct) {
      labSelectedOctave = demoOct;
    }
    inspectLabNote(createNoteInstance(labSelectedPc, labSelectedOctave));
  }

  function shiftLabOctave(delta) {
    const maxStart = 7 - labVisibleOctaves;
    const next = Math.max(2, Math.min(maxStart, labStartOctave + delta));
    if (next === labStartOctave) return;
    labUserShifted = true;
    labStartOctave = next;
    renderLabKeyboard(true);
  }

  function playABComparisonDemo() {
    clearSeqTimers();
    const demoOct = (4 >= labStartOctave && 4 < labStartOctave + labVisibleOctaves) ? 4 : labStartOctave;
    const cBase = createNoteInstance(0, demoOct);
    const cUp = createNoteInstance(1, demoOct);
    C.showToast("A/B 청음 데모", `C${demoOct}(표준 0¢) → C+¼${demoOct}(쿼터톤 +50¢) 비교 중`);
    inspectLabNote(cBase);
    flashKey(cBase.octave, cBase.index, 750);
    playTone(cBase.freq, 0.8);
    scheduleSeq(() => {
      inspectLabNote(cUp);
      flashKey(cUp.octave, cUp.index, 900);
      playTone(cUp.freq, 1.0);
    }, 1000);
  }

  // 8. Event Wiring & Init
  [elTabTest, elTabLab, elTabGuide].forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });
  diffButtons.forEach((btn) => {
    btn.addEventListener("click", () => setDifficulty(btn.dataset.difficulty, true));
  });
  if (elLabOctDown) elLabOctDown.addEventListener("click", () => shiftLabOctave(-1));
  if (elLabOctUp) elLabOctUp.addEventListener("click", () => shiftLabOctave(1));
  [elModeStd, elModeFour, elModeBin].forEach((btn) => {
    btn.addEventListener("click", () => setGameMode(btn.dataset.mode));
  });
  elVolume.addEventListener("input", (e) => {
    const val = parseFloat(e.target.value);
    elVolumeLabel.textContent = `${Math.round(val * 100)}%`;
    if (masterGain) masterGain.gain.value = val;
  });

  elPlayTargetBtn.addEventListener("click", playCurrentQuestionNote);
  elResetTestBtn.addEventListener("click", () => newTestRound(true));
  elCompareBtn.addEventListener("click", playComparisonAudio);
  elNextBtn.addEventListener("click", advanceToNextQuestion);
  elBinStdBtn.addEventListener("click", () => submitBinaryChoice(false));
  elBinMicroBtn.addEventListener("click", () => submitBinaryChoice(true));
  elAbDemoBtn.addEventListener("click", playABComparisonDemo);
  elShareBtn.addEventListener("click", shareTestResult);
  elRestartModalBtn.addEventListener("click", () => { closeResultModal(); newTestRound(true); });
  elCloseModalBtn.addEventListener("click", closeResultModal);
  elResultModal.addEventListener("click", (e) => { if (e.target === elResultModal) closeResultModal(); });

  window.addEventListener("resize", () => {
    if (activeTab === "test") resizeScopeCanvas();
    if (activeTab === "lab") renderLabKeyboard(false);
  });
  if (typeof ResizeObserver === "function" && elKeyboardCont && elKeyboardCont.parentElement) {
    const labResizeObserver = new ResizeObserver(() => {
      if (activeTab === "lab") renderLabKeyboard(false);
    });
    labResizeObserver.observe(elKeyboardCont.parentElement);
  }
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !elResultModal.hidden) { closeResultModal(); return; }
    if (e.target && e.target.matches && e.target.matches("input, select, textarea")) return;
    if (activeTab !== "test" || !elResultModal.hidden) return;
    if (e.code === "Space") { e.preventDefault(); playCurrentQuestionNote(); }
    else if (e.key === "Enter" && isQuestionAnswered) { e.preventDefault(); advanceToNextQuestion(); }
  });

  setDifficulty("easy", false);
  renderLabKeyboard(true);
  newTestRound(false);
  resizeScopeCanvas();
})();
