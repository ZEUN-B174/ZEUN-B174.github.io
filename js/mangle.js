/* =========================================
   ZEUN_MANGLE.exe - Audio Torture DSP Lab
   Pure Web Audio API DSP Engine
   ========================================= */
(function () {
  const C = window.ZeunCommon;
  C.initClock("#task-clock");
  C.renderDirectoryTree("#folder-tree", { root: "..", current: "mangle" });

  const TRACKS = [
    {
      title: "Harlot in Phantasmagoria_v4",
      url: `../assets/audio/${encodeURIComponent("Harlot in Phantasmagoria_v4.mp3")}`,
      originalUrl: null,
      originalLabel: null
    },
    {
      title: "KILL YOURSELF_v3low",
      url: `../assets/audio/${encodeURIComponent("KILL YOURSELF_v3low.wav")}`,
      originalUrl: "https://youtu.be/7eTq9U7U4wM",
      originalLabel: "ZASARI - 카론의 뱃노래 | 24EDO"
    }
  ];

  // DSP 파라미터 상태
  const fx = {
    speed: 1.0,
    dist: 0,
    crush: 0,
    reverb: 0,
    echo: 0,
    pan: 0,
    filterType: "off",
    filterFreq: 4000,
    reverse: false,
    loop: true,
    volume: 0.6
  };

  // 라이브 글리치 패드 상태
  const pads = {
    stutter: false,
    tapestop: false,
    pitchup: false,
    overdrive: false
  };

  // DOM 참조
  const elModeLabel = document.getElementById("engine-mode-label");
  const elHudTrack = document.getElementById("hud-track");
  const elHudStatus = document.getElementById("hud-status");
  const elVisWrap = document.getElementById("vis-wrap");
  const canvas = document.getElementById("vis-canvas");
  const ctx2d = canvas.getContext("2d");

  const elSeek = document.getElementById("seek-bar");
  const elCur = document.getElementById("cur-time");
  const elDur = document.getElementById("dur-time");
  const elPlayBtn = document.getElementById("play-btn");
  const elStopBtn = document.getElementById("stop-btn");
  const elRevBtn = document.getElementById("reverse-btn");
  const elLoopBtn = document.getElementById("loop-btn");
  const elJumpBtn = document.getElementById("jump-btn");
  const elVol = document.getElementById("vol-slider");
  const elVolLabel = document.getElementById("vol-label");

  const elChaosFill = document.getElementById("chaos-meter-fill");
  const elChaosPct = document.getElementById("chaos-pct");
  const elChaosLabel = document.getElementById("chaos-label");
  const elMeltdownOverlay = document.getElementById("meltdown-overlay");
  const elRepairBtn = document.getElementById("repair-mixer-btn");
  const elDjRack = document.getElementById("dj-rack");
  const elTransportRow = document.getElementById("transport-row");
  const elOriginalBar = document.getElementById("original-track-bar");

  const elSpeed = document.getElementById("ctrl-speed");
  const elDist = document.getElementById("ctrl-dist");
  const elCrush = document.getElementById("ctrl-crush");
  const elReverb = document.getElementById("ctrl-reverb");
  const elEcho = document.getElementById("ctrl-echo");
  const elPan = document.getElementById("ctrl-pan");
  const elFilterType = document.getElementById("ctrl-filter-type");
  const elFilterFreq = document.getElementById("ctrl-filter-freq");

  const trackBtns = Array.from(document.querySelectorAll(".track-btn"));

  // 오디오 엔진 상태
  let audioCtx = null;
  let nodes = null;
  let bufferCache = new Map(); // key -> { forward, reverse, title, normGain }
  let activeKey = "0";
  let currentTitle = TRACKS[0].title;
  let currentFwdBuffer = null;
  let currentRevBuffer = null;
  let currentNormGain = 1.0;
  let currentSource = null;
  let isPlaying = false;
  let isLoading = false;
  let loadFailed = false;
  let loadSeq = 0;
  let playhead = 0; // 초 단위 (현재 활성 버퍼 기준)
  let duration = 0;
  let lastTickMs = 0;
  let panPhase = 0;
  let seeking = false;
  let stutterTimer = null;
  let mangleUnlocked = false;
  let lastCurveSig = "";

  // 과부하 폭☆8(Meltdown) 상태
  const OVERHEAT_LIMIT = 5.0;
  let overheatSec = 0;
  let lastWarnStep = -1;
  let isExploded = false;
  let explosionParticles = [];
  let explodeFlashAlpha = 0;

  function fmtTime(sec) {
    if (!isFinite(sec) || sec < 0) return "00:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function ensureAudioGraph() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    if (nodes) return nodes;

    // 트랙 평균 음량(RMS -13 dBFS) 자동 정규화 게인
    const trackNormGain = audioCtx.createGain();
    trackNormGain.gain.value = currentNormGain;

    const filterNode = audioCtx.createBiquadFilter();
    filterNode.type = "allpass";
    filterNode.frequency.value = 4000;

    const shaperNode = audioCtx.createWaveShaper();
    shaperNode.oversample = "2x";

    // 디스토션/크러셔 체감 음량 자동 감쇄 (Auto-Gain)
    const shaperGainNode = audioCtx.createGain();
    shaperGainNode.gain.value = 1;

    const dryGain = audioCtx.createGain();
    dryGain.gain.value = 1;

    const convolverNode = audioCtx.createConvolver();
    convolverNode.buffer = buildReverbIR(audioCtx, 2.6, 2.4);

    const reverbGain = audioCtx.createGain();
    reverbGain.gain.value = 0;

    const delayNode = audioCtx.createDelay(1.0);
    delayNode.delayTime.value = 0.28;

    const echoFeedback = audioCtx.createGain();
    echoFeedback.gain.value = 0.35;

    const echoGain = audioCtx.createGain();
    echoGain.gain.value = 0;

    const pannerNode = audioCtx.createStereoPanner
      ? audioCtx.createStereoPanner()
      : null;

    // 귀 찌르는 초고음 완화 필터 (highshelf)
    const safetyToneNode = audioCtx.createBiquadFilter();
    safetyToneNode.type = "highshelf";
    safetyToneNode.frequency.value = 5200;
    safetyToneNode.gain.value = 0;

    // 순수 클리핑 방지 브릭월 리미터 (원곡 다이내믹 보존)
    const limiterNode = audioCtx.createDynamicsCompressor();
    limiterNode.threshold.value = -1.0;
    limiterNode.knee.value = 1.0;
    limiterNode.ratio.value = 20;
    limiterNode.attack.value = 0.001;
    limiterNode.release.value = 0.12;

    // 최종 출력단 0ms 안전 천장 클리퍼 (±0.98 / -0.18 dBFS)
    const ceilingNode = audioCtx.createWaveShaper();
    ceilingNode.curve = buildCeilingCurve();
    ceilingNode.oversample = "2x";

    const analyserNode = audioCtx.createAnalyser();
    analyserNode.fftSize = 4096;
    analyserNode.smoothingTimeConstant = 0.8;
    analyserNode.minDecibels = -85;
    analyserNode.maxDecibels = -12;

    const masterGain = audioCtx.createGain();
    masterGain.gain.value = fx.volume * 1.35;

    // 그래프 연결 (최종 출력단: masterGain → limiterNode → ceilingNode → analyser → speakers)
    trackNormGain.connect(filterNode);
    filterNode.connect(shaperNode);
    shaperNode.connect(shaperGainNode);

    const prePan = pannerNode || safetyToneNode;
    shaperGainNode.connect(dryGain);
    dryGain.connect(prePan);

    shaperGainNode.connect(convolverNode);
    convolverNode.connect(reverbGain);
    reverbGain.connect(prePan);

    shaperGainNode.connect(delayNode);
    delayNode.connect(echoFeedback);
    echoFeedback.connect(delayNode);
    delayNode.connect(echoGain);
    echoGain.connect(prePan);

    if (pannerNode) pannerNode.connect(safetyToneNode);
    safetyToneNode.connect(masterGain);
    masterGain.connect(limiterNode);
    limiterNode.connect(ceilingNode);
    ceilingNode.connect(analyserNode);
    analyserNode.connect(audioCtx.destination);

    nodes = {
      trackNormGain,
      filterNode,
      shaperNode,
      shaperGainNode,
      dryGain,
      convolverNode,
      reverbGain,
      delayNode,
      echoFeedback,
      echoGain,
      pannerNode,
      safetyToneNode,
      limiterNode,
      ceilingNode,
      analyserNode,
      masterGain
    };

    applyDSP();
    return nodes;
  }

  function computeNormGain(audioBuffer) {
    const chCount = audioBuffer.numberOfChannels;
    const len = audioBuffer.length;
    if (!chCount || !len) return 1.0;

    // 긴 곡도 즉시 계산되도록 최대 약 120,000 샘플 간격 추출
    const step = Math.max(1, Math.floor(len / 120000));
    let sumSq = 0;
    let count = 0;
    let peak = 0;

    for (let ch = 0; ch < chCount; ch++) {
      const data = audioBuffer.getChannelData(ch);
      for (let i = 0; i < len; i += step) {
        const s = data[i];
        const a = Math.abs(s);
        if (a > peak) peak = a;
        sumSq += s * s;
        count++;
      }
    }

    const rms = Math.sqrt(sumSq / Math.max(1, count));
    if (rms < 1e-4) return 1.0;

    // 목표 평균 음량: -13 dBFS (약 0.2239)
    const targetRms = Math.pow(10, -13 / 20);
    let gain = targetRms / rms;
    gain = Math.max(0.35, Math.min(1.5, gain));
    if (peak > 0 && peak * gain > 0.95) {
      gain = 0.95 / peak;
    }
    return gain;
  }

  function buildReverbIR(ctx, seconds, decay) {
    const rate = ctx.sampleRate;
    const len = Math.floor(rate * seconds);
    const ir = ctx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
      }
    }
    return ir;
  }

  function makeReverseBuffer(ctx, srcBuf) {
    const rev = ctx.createBuffer(srcBuf.numberOfChannels, srcBuf.length, srcBuf.sampleRate);
    for (let ch = 0; ch < srcBuf.numberOfChannels; ch++) {
      const src = srcBuf.getChannelData(ch);
      const dst = rev.getChannelData(ch);
      const last = src.length - 1;
      for (let i = 0; i < src.length; i++) {
        dst[i] = src[last - i];
      }
    }
    return rev;
  }

  function ensureReverseBuffer() {
    if (currentRevBuffer) return currentRevBuffer;
    if (!currentFwdBuffer) return null;
    ensureAudioGraph();
    if (!audioCtx) return null;
    currentRevBuffer = makeReverseBuffer(audioCtx, currentFwdBuffer);
    const cached = activeKey !== null && bufferCache.get(activeKey);
    if (cached && cached.forward === currentFwdBuffer) {
      cached.reverse = currentRevBuffer;
    }
    return currentRevBuffer;
  }

  function buildCeilingCurve() {
    const samples = 2048;
    const curve = new Float32Array(samples);
    const knee = 0.90;
    const headroom = 0.08; // 최대 ±0.98 (-0.18 dBFS)
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / (samples - 1) - 1;
      const ax = Math.abs(x);
      if (ax <= knee) {
        curve[i] = x;
      } else {
        curve[i] = Math.sign(x) * (knee + headroom * Math.tanh((ax - knee) / headroom));
      }
    }
    return curve;
  }

  function calcDistDrive(distPct) {
    const d = Math.max(0, Math.min(100, distPct)) / 100;
    return d * 5 + d * d * 145; // 0%→0, 10%→1.95, 50%→38.8, 100%→150
  }

  function buildShaperCurve(distPct, crushPct) {
    const sig = `${Math.round(distPct)}_${Math.round(crushPct)}`;
    if (sig === lastCurveSig && nodes && nodes.shaperNode.curve) return null;
    lastCurveSig = sig;

    const samples = 1024;
    const curve = new Float32Array(samples);
    const k = calcDistDrive(distPct);
    const levels = crushPct > 0 ? Math.max(2, Math.round(32 - (crushPct / 100) * 29.5)) : 0;

    for (let i = 0; i < samples; i++) {
      let x = (i * 2) / samples - 1;
      if (k > 0) {
        x = ((Math.PI + k) * x) / (Math.PI + k * Math.abs(x));
      }
      if (levels >= 2) {
        x = Math.round(x * levels) / levels;
      }
      curve[i] = Math.max(-1, Math.min(1, x));
    }
    return curve;
  }

  function getEffectiveRate() {
    let r = fx.speed;
    if (pads.pitchup) r *= 1.6;
    return Math.min(3.5, Math.max(0.15, r));
  }

  function applyDSP() {
    const effDist = pads.overdrive ? 100 : fx.dist;
    const effCrush = pads.overdrive ? 85 : fx.crush;
    const effRate = getEffectiveRate();

    if (nodes && audioCtx) {
      const now = audioCtx.currentTime;

      // 필터
      if (fx.filterType === "off") {
        nodes.filterNode.type = "allpass";
        nodes.filterNode.frequency.setTargetAtTime(4000, now, 0.02);
        nodes.filterNode.Q.setTargetAtTime(0.7, now, 0.02);
      } else {
        nodes.filterNode.type = fx.filterType;
        nodes.filterNode.frequency.setTargetAtTime(fx.filterFreq, now, 0.02);
        nodes.filterNode.Q.setTargetAtTime(fx.filterType === "bandpass" ? 2.4 : 1.1, now, 0.02);
      }

      // Auto-Gain 감쇄 & 초고음 완화: 디스토션에만 연동 (커브 교체 직전 선반영)
      const k = calcDistDrive(effDist);
      const autoGain = Math.max(0.18, 1 / (1 + 0.65 * Math.log1p(k)));
      nodes.shaperGainNode.gain.cancelScheduledValues(now);
      if (autoGain < nodes.shaperGainNode.gain.value) {
        nodes.shaperGainNode.gain.setValueAtTime(autoGain, now);
      } else {
        nodes.shaperGainNode.gain.setTargetAtTime(autoGain, now, 0.02);
      }

      const targetTone = -(effDist / 100) * 8;
      nodes.safetyToneNode.gain.cancelScheduledValues(now);
      if (targetTone < nodes.safetyToneNode.gain.value) {
        nodes.safetyToneNode.gain.setValueAtTime(targetTone, now);
      } else {
        nodes.safetyToneNode.gain.setTargetAtTime(targetTone, now, 0.03);
      }

      // 디스토션 + 비트크러셔 커브 교체
      if (effDist === 0 && effCrush === 0) {
        lastCurveSig = "0_0";
        nodes.shaperNode.curve = null;
      } else {
        const c = buildShaperCurve(effDist, effCrush);
        if (c) nodes.shaperNode.curve = c;
      }

      // 리버브 / 에코 / 드라이 (합산 음량 폭증 방지)
      const revWet = fx.reverb / 100;
      const echoWet = fx.echo / 100;
      nodes.reverbGain.gain.setTargetAtTime(revWet * 0.75, now, 0.04);
      nodes.echoGain.gain.setTargetAtTime(echoWet * 0.52, now, 0.04);
      nodes.echoFeedback.gain.setTargetAtTime(Math.min(0.55, 0.15 + echoWet * 0.48), now, 0.04);
      nodes.dryGain.gain.setTargetAtTime(Math.max(0.32, 1 - revWet * 0.45), now, 0.04);

      // 마스터 볼륨 (60% 기본 편안함, 100% 시원하게 크게 출력)
      nodes.masterGain.gain.setTargetAtTime(fx.volume * 1.35, now, 0.02);
      nodes.trackNormGain.gain.setTargetAtTime(currentNormGain, now, 0.02);

      // 8D 패닝 off 시 중앙 복귀
      if (fx.pan === 0 && nodes.pannerNode) {
        nodes.pannerNode.pan.setTargetAtTime(0, now, 0.05);
      }

      // 재생 속도
      if (currentSource && !pads.tapestop) {
        currentSource.playbackRate.setTargetAtTime(effRate, now, 0.02);
      }
    }

    updateReadouts();
    updateChaosMeter();
  }

  function syncRangeFill(input) {
    if (!input) return;
    const min = parseFloat(input.min);
    const max = parseFloat(input.max);
    const val = parseFloat(input.value);
    const pct = Number.isFinite(min) && Number.isFinite(max) && max > min && Number.isFinite(val)
      ? Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100))
      : 0;
    input.style.setProperty("--fill", `${pct.toFixed(1)}%`);
  }

  function updateReadouts() {
    document.getElementById("val-speed").textContent = `${fx.speed.toFixed(2)}x`;
    document.getElementById("val-dist").textContent = `${fx.dist}%`;
    document.getElementById("val-crush").textContent = `${fx.crush}%`;
    document.getElementById("val-reverb").textContent = `${fx.reverb}%`;
    document.getElementById("val-echo").textContent = `${fx.echo}%`;
    document.getElementById("val-pan").textContent = `${fx.pan}%`;
    document.getElementById("val-filter-freq").textContent = `${fx.filterFreq} Hz`;
    elVolLabel.textContent = `${Math.round(fx.volume * 100)}%`;

    elSpeed.value = String(fx.speed);
    elDist.value = String(fx.dist);
    elCrush.value = String(fx.crush);
    elReverb.value = String(fx.reverb);
    elEcho.value = String(fx.echo);
    elPan.value = String(fx.pan);
    elFilterType.value = fx.filterType;
    elFilterFreq.value = String(fx.filterFreq);
    elVol.value = String(fx.volume);

    [elSpeed, elDist, elCrush, elReverb, elEcho, elPan, elFilterFreq, elVol, elSeek].forEach(syncRangeFill);

    elRevBtn.innerHTML = `${C.icon("rewind", 12)} 역재생: ${fx.reverse ? "ON" : "OFF"}`;
    elRevBtn.classList.toggle("active", fx.reverse);
    elRevBtn.setAttribute("aria-pressed", String(fx.reverse));
    elLoopBtn.innerHTML = `${C.icon("refresh", 12)} 반복: ${fx.loop ? "ON" : "OFF"}`;
    elLoopBtn.classList.toggle("active", fx.loop);
    elLoopBtn.setAttribute("aria-pressed", String(fx.loop));
  }

  function computeChaos() {
    let score = 0;
    score += Math.min(30, Math.abs(fx.speed - 1.0) * 32);
    if (fx.reverse) score += 20;
    score += (pads.overdrive ? 100 : fx.dist) * 0.25;
    score += (pads.overdrive ? 85 : fx.crush) * 0.25;
    score += fx.reverb * 0.16;
    score += fx.echo * 0.16;
    score += fx.pan * 0.14;
    if (fx.filterType !== "off") score += 12;
    if (pads.stutter || pads.tapestop || pads.pitchup) score += 14;
    return Math.min(100, Math.round(score));
  }

  function updateChaosMeter() {
    if (isExploded) {
      elChaosFill.style.setProperty("--chaos", "100%");
      elChaosPct.textContent = "ERR";
      elChaosLabel.innerHTML = `${C.icon("boom", 12)} 믹서가 폭☆8했습니다! 긴급 수리가 필요합니다.`;
      elVisWrap.classList.remove("chaos-shake", "overheating");
      elHudStatus.textContent = "MELTDOWN · SYSTEM DEAD";
      return;
    }

    const pct = computeChaos();
    elChaosFill.style.setProperty("--chaos", `${pct}%`);
    elChaosPct.textContent = `${pct}%`;

    let label = "정상 음원 (아직 멀쩡함)";
    if (pct >= 80) label = `${C.icon("skull", 12)} 곡 완전 붕괴 (귀 보호 중)`;
    else if (pct >= 55) label = `${C.icon("fire", 12)} 심각한 음질 변이 진행 중`;
    else if (pct >= 30) label = `${C.icon("vortex", 12)} 제법 맛있게 망가지는 중`;
    else if (pct >= 10) label = `${C.icon("sparkle", 12)} 살짝 양념 들어감`;
    elChaosLabel.innerHTML = label;

    elVisWrap.classList.toggle("chaos-shake", isPlaying && pct >= 70 && !C.prefersReducedMotion());
    if (overheatSec <= 0) {
      elHudStatus.textContent = `${isPlaying ? "PLAYING" : "IDLE"} · ${getEffectiveRate().toFixed(2)}x${fx.reverse ? " · REV" : ""}`;
    }

    if (pct >= 80 && !mangleUnlocked) {
      mangleUnlocked = true;
      C.unlockAchievement("mangle", `${C.icon("skull", 12)} 자작곡의 원형을 알아볼 수 없게 파괴했습니다!`);
    }
  }

  function updateTransportUI() {
    elPlayBtn.innerHTML = isPlaying ? `${C.icon("pause", 12)} 일시정지` : `${C.icon("play", 12)} 재생`;
    elPlayBtn.classList.toggle("active", isPlaying);
    elPlayBtn.setAttribute("aria-pressed", String(isPlaying));
    elHudTrack.textContent = currentTitle;
    if (isExploded) {
      elModeLabel.textContent = "ENGINE: MELTDOWN (폭☆8!)";
    } else if (isLoading) {
      elModeLabel.textContent = "ENGINE: LOADING...";
    } else if (loadFailed) {
      elModeLabel.textContent = "ENGINE: LOAD FAILED (DROP FILE)";
    } else {
      elModeLabel.textContent = "ENGINE: FULL WEB AUDIO DSP";
    }
    updateChaosMeter();
  }

  function playOverheatBeep(step) {
    ensureAudioGraph();
    if (!audioCtx || !nodes) return;
    try {
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(520 + step * 130, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.045, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
      osc.connect(gain);
      gain.connect(nodes.limiterNode);
      osc.start(now);
      osc.stop(now + 0.1);
    } catch {
      // ignore audio error
    }
  }

  function playExplosionSound() {
    ensureAudioGraph();
    if (!audioCtx || !nodes) return;
    try {
      const now = audioCtx.currentTime;
      const dest = nodes.limiterNode;

      // 1) 저음 서브베이스 폭발 드롭
      const sub = audioCtx.createOscillator();
      const subGain = audioCtx.createGain();
      sub.type = "sawtooth";
      sub.frequency.setValueAtTime(140, now);
      sub.frequency.exponentialRampToValueAtTime(24, now + 0.62);
      const subLP = audioCtx.createBiquadFilter();
      subLP.type = "lowpass";
      subLP.frequency.setValueAtTime(420, now);
      subLP.frequency.exponentialRampToValueAtTime(60, now + 0.62);
      subGain.gain.setValueAtTime(0.32, now);
      subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.68);
      sub.connect(subLP);
      subLP.connect(subGain);
      subGain.connect(dest);
      sub.start(now);
      sub.stop(now + 0.72);

      // 2) 치직 화이트 노이즈 파열음
      const noiseLen = Math.floor(audioCtx.sampleRate * 0.55);
      const noiseBuf = audioCtx.createBuffer(1, noiseLen, audioCtx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < noiseLen; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / noiseLen, 1.8);
      }
      const noise = audioCtx.createBufferSource();
      noise.buffer = noiseBuf;
      const noiseLP = audioCtx.createBiquadFilter();
      noiseLP.type = "bandpass";
      noiseLP.frequency.setValueAtTime(900, now);
      noiseLP.frequency.exponentialRampToValueAtTime(180, now + 0.5);
      noiseLP.Q.value = 0.8;
      const noiseGain = audioCtx.createGain();
      noiseGain.gain.setValueAtTime(0.35, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
      noise.connect(noiseLP);
      noiseLP.connect(noiseGain);
      noiseGain.connect(dest);
      noise.start(now);

      // 3) 짧은 전원 차단 스윕
      const zap = audioCtx.createOscillator();
      const zapGain = audioCtx.createGain();
      zap.type = "square";
      zap.frequency.setValueAtTime(780, now);
      zap.frequency.exponentialRampToValueAtTime(90, now + 0.28);
      zapGain.gain.setValueAtTime(0.08, now);
      zapGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
      zap.connect(zapGain);
      zapGain.connect(dest);
      zap.start(now);
      zap.stop(now + 0.32);
    } catch {
      // ignore audio error
    }
  }

  function playRepairSound() {
    ensureAudioGraph();
    if (!audioCtx || !nodes) return;
    try {
      const notes = [440, 587.33, 880];
      notes.forEach((f, i) => {
        const t = audioCtx.currentTime + i * 0.07;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.07, t + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
        osc.connect(gain);
        gain.connect(nodes.limiterNode);
        osc.start(t);
        osc.stop(t + 0.2);
      });
    } catch {
      // ignore audio error
    }
  }

  function spawnExplosionParticles() {
    explosionParticles = [];
    const colors = ["#ff2a85", "#facc15", "#f97316", "#ef4444", "#ffffff", "#00f5d4"];
    const cx = visW / 2;
    const cy = visH / 2;
    for (let i = 0; i < 55; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 70 + Math.random() * 260;
      const isSmoke = i >= 38;
      explosionParticles.push({
        x: cx + (Math.random() - 0.5) * 20,
        y: cy + (Math.random() - 0.5) * 14,
        vx: Math.cos(ang) * (isSmoke ? spd * 0.35 : spd),
        vy: Math.sin(ang) * (isSmoke ? spd * 0.25 : spd) - (isSmoke ? 45 : 30),
        size: isSmoke ? 10 + Math.random() * 14 : 3 + Math.random() * 6,
        color: isSmoke ? "rgba(70, 58, 78, 0.72)" : colors[Math.floor(Math.random() * colors.length)],
        life: isSmoke ? 1.4 + Math.random() * 0.9 : 0.65 + Math.random() * 0.75,
        age: 0,
        smoke: isSmoke
      });
    }
  }

  function triggerExplosion() {
    if (isExploded) return;
    isExploded = true;
    overheatSec = 0;
    lastWarnStep = -1;

    // 모든 라이브 패드 강제 해제 + 재생 중단
    stopStutter();
    pads.tapestop = false;
    pads.pitchup = false;
    pads.overdrive = false;
    document.querySelectorAll(".glitch-pad.held").forEach((b) => b.classList.remove("held"));
    stopPlayback();

    playExplosionSound();
    spawnExplosionParticles();
    if (!C.prefersReducedMotion()) {
      explodeFlashAlpha = 0.88;
      document.body.classList.add("shaking");
      setTimeout(() => document.body.classList.remove("shaking"), 420);
    }

    elVisWrap.classList.remove("overheating", "chaos-shake");
    elVisWrap.classList.add("exploded");
    elVisWrap.style.setProperty("--overheat", "0%");
    if (elDjRack) { elDjRack.classList.add("exploded-locked"); elDjRack.inert = true; }
    if (elTransportRow) { elTransportRow.classList.add("exploded-locked"); elTransportRow.inert = true; }
    if (elSeek) elSeek.disabled = true;
    if (elMeltdownOverlay) elMeltdownOverlay.hidden = false;

    updateTransportUI();
    C.unlockAchievement("overload", `${C.icon("boom", 12)} 파괴도 100%를 5초 버텨 믹서를 폭☆8시켰습니다!`);
    if (elRepairBtn) elRepairBtn.focus();
  }

  function repairMixer() {
    if (!isExploded) return;
    isExploded = false;
    overheatSec = 0;
    lastWarnStep = -1;
    explosionParticles = [];
    explodeFlashAlpha = 0;

    elVisWrap.classList.remove("exploded", "overheating", "chaos-shake");
    elVisWrap.style.setProperty("--overheat", "0%");
    if (elDjRack) { elDjRack.classList.remove("exploded-locked"); elDjRack.inert = false; }
    if (elTransportRow) { elTransportRow.classList.remove("exploded-locked"); elTransportRow.inert = false; }
    if (elSeek) elSeek.disabled = false;
    if (elMeltdownOverlay) elMeltdownOverlay.hidden = true;

    applyPreset("normal");
    playRepairSound();
    updateTransportUI();
    C.showToast(`${C.icon("wrench", 12)} 믹서 긴급 수리 완료`, "탄 냄새는 좀 나지만 모든 페이더를 정상 복구했습니다.");
  }

  if (elRepairBtn) {
    elRepairBtn.addEventListener("click", repairMixer);
  }

  function stopSourceNode() {
    if (currentSource) {
      currentSource.onended = null;
      try {
        currentSource.stop();
      } catch {
        // already stopped
      }
      try {
        currentSource.disconnect();
      } catch {
        // ignore
      }
      currentSource = null;
    }
  }

  function startSourceAt(offsetSec) {
    const buf = fx.reverse ? ensureReverseBuffer() : currentFwdBuffer;
    if (!buf) return;
    ensureAudioGraph();
    stopSourceNode();

    const safeOffset = Math.max(0, Math.min(buf.duration - 0.02, offsetSec || 0));
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    src.loop = fx.loop;
    src.playbackRate.value = pads.tapestop ? 0.06 : getEffectiveRate();
    src.connect(nodes.trackNormGain);

    src.onended = () => {
      if (currentSource !== src) return;
      currentSource = null;
      if (!fx.loop && !pads.stutter) {
        isPlaying = false;
        playhead = 0;
        updateTransportUI();
      }
    };

    currentSource = src;
    playhead = safeOffset;
    lastTickMs = performance.now();
    src.start(0, safeOffset);
    isPlaying = true;
    updateTransportUI();
  }

  function pausePlayback() {
    stopSourceNode();
    isPlaying = false;
    updateTransportUI();
  }

  function stopPlayback() {
    stopStutter();
    pausePlayback();
    playhead = 0;
    elSeek.value = "0";
    syncRangeFill(elSeek);
    elCur.textContent = "00:00";
    updateTransportUI();
  }

  function updateOriginalLinkUI(track) {
    if (!elOriginalBar) return;
    if (track === null) {
      elOriginalBar.hidden = true;
      elOriginalBar.innerHTML = "";
      return;
    }
    elOriginalBar.hidden = false;
    if (track && track.originalUrl) {
      elOriginalBar.innerHTML =
        `<span class="original-link-label">${C.icon("music", 12)} 원곡 최종본</span>` +
        `<a class="btn-retro original-yt-link" href="${track.originalUrl}" target="_blank" rel="noopener">${C.icon("play", 11)} ${C.escapeHtml(track.originalLabel)} (YouTube ↗)</a>`;
    } else {
      elOriginalBar.innerHTML =
        `<span class="original-unreleased">${C.icon("music", 12)} 원곡 링크: 아직 미공개 (작업본 데모)</span>`;
    }
  }

  function applyCachedTrack(idx, cached, autoPlay) {
    activeKey = String(idx);
    currentTitle = cached.title;
    currentFwdBuffer = cached.forward;
    currentRevBuffer = cached.reverse;
    currentNormGain = typeof cached.normGain === "number" ? cached.normGain : 1.0;
    if (nodes) nodes.trackNormGain.gain.value = currentNormGain;
    duration = cached.forward.duration;
    isLoading = false;
    loadFailed = false;
    elDur.textContent = fmtTime(duration);
    trackBtns.forEach((b, i) => b.classList.toggle("current", i === idx));
    updateOriginalLinkUI(TRACKS[idx]);
    updateTransportUI();
    if (autoPlay) startSourceAt(0);
  }

  async function loadBuiltinTrack(index, autoPlay) {
    const idx = Math.max(0, Math.min(TRACKS.length - 1, index));
    const track = TRACKS[idx];
    const key = String(idx);
    const seq = ++loadSeq;
    stopPlayback();
    updateOriginalLinkUI(track);

    if (bufferCache.has(key)) {
      applyCachedTrack(idx, bufferCache.get(key), autoPlay);
      return;
    }

    activeKey = key;
    currentTitle = track.title;
    currentFwdBuffer = null;
    currentRevBuffer = null;
    duration = 0;
    elDur.textContent = "00:00";
    trackBtns.forEach((b, i) => b.classList.toggle("current", i === idx));
    isLoading = true;
    loadFailed = false;
    updateTransportUI();

    try {
      const res = await fetch(track.url);
      if (seq !== loadSeq) return;
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const arr = await res.arrayBuffer();
      if (seq !== loadSeq) return;
      ensureAudioGraph();
      const fwd = await audioCtx.decodeAudioData(arr);
      if (seq !== loadSeq) return;
      const normGain = computeNormGain(fwd);
      const cached = { forward: fwd, reverse: null, title: track.title, normGain };
      bufferCache.set(key, cached);
      applyCachedTrack(idx, cached, autoPlay);
    } catch {
      if (seq !== loadSeq) return;
      isLoading = false;
      loadFailed = true;
      updateTransportUI();
      C.showToast(`${C.icon("warn", 12)} 음원 로드 실패`, "HTTP 서버/GitHub Pages에서 열거나 왼쪽 [내 음원]으로 파일을 직접 넣어주세요!");
    }
  }

  async function loadCustomFile(file) {
    if (!file) return;
    const seq = ++loadSeq;
    stopPlayback();
    currentFwdBuffer = null;
    currentRevBuffer = null;
    duration = 0;
    elDur.textContent = "00:00";
    isLoading = true;
    loadFailed = false;
    currentTitle = file.name;
    trackBtns.forEach((b) => b.classList.remove("current"));
    updateOriginalLinkUI(null);
    updateTransportUI();

    try {
      const arr = await file.arrayBuffer();
      if (seq !== loadSeq) return;
      ensureAudioGraph();
      const fwd = await audioCtx.decodeAudioData(arr);
      if (seq !== loadSeq) return;
      currentFwdBuffer = fwd;
      currentRevBuffer = null;
      currentNormGain = computeNormGain(fwd);
      if (nodes) nodes.trackNormGain.gain.value = currentNormGain;
      duration = fwd.duration;
      elDur.textContent = fmtTime(duration);
      isLoading = false;
      loadFailed = false;
      updateTransportUI();
      C.showToast(`${C.icon("folder", 12)} 커스텀 음원 로드 완료`, `${C.escapeHtml(file.name)} — 풀 Web Audio DSP 활성화!`);
      startSourceAt(0);
    } catch {
      if (seq !== loadSeq) return;
      isLoading = false;
      loadFailed = true;
      updateTransportUI();
      C.showToast(`${C.icon("warn", 12)} 파일 로드 실패`, "지원되는 오디오 파일(MP3/WAV/OGG 등)인지 확인해 주세요.");
    }
  }

  function warnNeedRepair() {
    C.playSfx("error");
    C.showToast(`${C.icon("boom", 12)} 믹서 고장 상태`, "먼저 [믹서 긴급 수리] 버튼을 눌러주세요!");
  }

  // 트랜스포트 이벤트
  elPlayBtn.addEventListener("click", () => {
    if (isExploded) { warnNeedRepair(); return; }
    if (isLoading) return;
    if (isPlaying) {
      pausePlayback();
      return;
    }
    ensureAudioGraph();
    if (!currentFwdBuffer) {
      loadBuiltinTrack(Number(activeKey) || 0, true);
    } else {
      startSourceAt(playhead);
    }
  });

  elStopBtn.addEventListener("click", () => {
    if (isExploded) return;
    stopPlayback();
  });

  elRevBtn.addEventListener("click", () => {
    if (isExploded) return;
    const wasPlaying = isPlaying;
    fx.reverse = !fx.reverse;
    if (duration > 0) {
      playhead = Math.max(0, Math.min(duration - 0.05, duration - playhead));
    }
    applyDSP();
    if (wasPlaying) startSourceAt(playhead);
  });

  elLoopBtn.addEventListener("click", () => {
    if (isExploded) return;
    fx.loop = !fx.loop;
    if (currentSource) currentSource.loop = fx.loop;
    updateReadouts();
  });

  elJumpBtn.addEventListener("click", () => {
    if (isExploded) return;
    if (duration <= 0) return;
    const target = Math.random() * Math.max(0.5, duration - 1);
    if (isPlaying) {
      startSourceAt(target);
    } else {
      playhead = target;
      elSeek.value = String((target / duration) * 100);
      syncRangeFill(elSeek);
      elCur.textContent = fmtTime(target);
    }
  });

  elSeek.addEventListener("input", () => {
    if (isExploded) return;
    seeking = true;
    syncRangeFill(elSeek);
    if (duration > 0) {
      elCur.textContent = fmtTime((parseFloat(elSeek.value) / 100) * duration);
    }
  });
  elSeek.addEventListener("change", () => {
    if (isExploded) { seeking = false; return; }
    if (duration > 0) {
      const target = (parseFloat(elSeek.value) / 100) * duration;
      if (isPlaying) {
        startSourceAt(target);
      } else {
        playhead = target;
      }
    }
    seeking = false;
  });
  ["pointerup", "mouseup", "touchend", "blur"].forEach((ev) => {
    elSeek.addEventListener(ev, () => {
      seeking = false;
    });
  });

  elVol.addEventListener("input", () => {
    if (isExploded) return;
    fx.volume = parseFloat(elVol.value);
    applyDSP();
  });

  // 트랙 선택 버튼
  trackBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (isExploded) { warnNeedRepair(); return; }
      const idx = Number(btn.dataset.track);
      loadBuiltinTrack(idx, true);
    });
  });

  // 커스텀 파일 업로드 & 드래그앤드롭
  const fileInput = document.getElementById("custom-file-input");
  const dropZone = document.getElementById("drop-zone");
  fileInput.addEventListener("change", () => {
    if (isExploded) { fileInput.value = ""; warnNeedRepair(); return; }
    const file = fileInput.files && fileInput.files[0];
    fileInput.value = "";
    if (file) loadCustomFile(file);
  });
  dropZone.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (isExploded) { warnNeedRepair(); return; }
      fileInput.click();
    }
  });
  dropZone.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropZone.classList.add("dragover");
  });
  dropZone.addEventListener("dragleave", () => dropZone.classList.remove("dragover"));
  dropZone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropZone.classList.remove("dragover");
    if (isExploded) { warnNeedRepair(); return; }
    if (e.dataTransfer.files && e.dataTransfer.files[0]) loadCustomFile(e.dataTransfer.files[0]);
  });

  // 정밀 DSP 슬라이더 연결
  elSpeed.addEventListener("input", () => { if (isExploded) return; fx.speed = parseFloat(elSpeed.value); applyDSP(); });
  elDist.addEventListener("input", () => { if (isExploded) return; fx.dist = parseInt(elDist.value, 10); applyDSP(); });
  elCrush.addEventListener("input", () => { if (isExploded) return; fx.crush = parseInt(elCrush.value, 10); applyDSP(); });
  elReverb.addEventListener("input", () => { if (isExploded) return; fx.reverb = parseInt(elReverb.value, 10); applyDSP(); });
  elEcho.addEventListener("input", () => { if (isExploded) return; fx.echo = parseInt(elEcho.value, 10); applyDSP(); });
  elPan.addEventListener("input", () => { if (isExploded) return; fx.pan = parseInt(elPan.value, 10); applyDSP(); });
  elFilterType.addEventListener("change", () => { if (isExploded) return; fx.filterType = elFilterType.value; applyDSP(); });
  elFilterFreq.addEventListener("input", () => { if (isExploded) return; fx.filterFreq = parseInt(elFilterFreq.value, 10); applyDSP(); });

  // 원클릭 밈 프리셋
  const PRESETS = {
    normal: { speed: 1.0, dist: 0, crush: 0, reverb: 0, echo: 0, pan: 0, filterType: "off", filterFreq: 4000, reverse: false },
    vapor: { speed: 0.78, dist: 0, crush: 0, reverb: 72, echo: 26, pan: 15, filterType: "lowpass", filterFreq: 3200, reverse: false },
    nightcore: { speed: 1.38, dist: 8, crush: 0, reverb: 12, echo: 0, pan: 0, filterType: "off", filterFreq: 6000, reverse: false },
    bathroom: { speed: 1.0, dist: 10, crush: 12, reverb: 95, echo: 42, pan: 0, filterType: "lowpass", filterFreq: 680, reverse: false },
    phone: { speed: 1.0, dist: 38, crush: 46, reverb: 8, echo: 0, pan: 0, filterType: "bandpass", filterFreq: 1350, reverse: false },
    "8d": { speed: 0.96, dist: 0, crush: 0, reverb: 58, echo: 18, pan: 85, filterType: "off", filterFreq: 5000, reverse: false }
  };

  function applyPreset(name) {
    if (isExploded) return;
    let target;
    if (name === "chaos") {
      const ftypes = ["off", "lowpass", "highpass", "bandpass"];
      target = {
        speed: Number((0.4 + Math.random() * 1.9).toFixed(2)),
        dist: 45 + Math.floor(Math.random() * 55),
        crush: 35 + Math.floor(Math.random() * 65),
        reverb: Math.floor(Math.random() * 95),
        echo: 25 + Math.floor(Math.random() * 55),
        pan: 40 + Math.floor(Math.random() * 60),
        filterType: ftypes[Math.floor(Math.random() * ftypes.length)],
        filterFreq: 320 + Math.floor(Math.random() * 4800),
        reverse: Math.random() > 0.45
      };
      C.showToast(`${C.icon("skull", 12)} 곡 완전 붕괴!`, "모든 DSP 파라미터가 폭주했습니다. (안전 리미터 작동 중)");
      if (!mangleUnlocked) {
        mangleUnlocked = true;
        C.unlockAchievement("mangle", `${C.icon("skull", 12)} 곡 완전 붕괴 버튼을 눌러버렸습니다!`);
      }
    } else {
      target = PRESETS[name] || PRESETS.normal;
    }

    const revChanged = fx.reverse !== target.reverse;
    Object.assign(fx, target);
    applyDSP();

    if (revChanged && isPlaying) {
      playhead = Math.max(0, Math.min(duration - 0.05, duration - playhead));
      startSourceAt(playhead);
    }
  }

  document.querySelectorAll("[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => applyPreset(btn.dataset.preset));
  });

  // 라이브 글리치 패드 헬퍼
  function bindHoldPad(id, onDown, onUp) {
    const btn = document.getElementById(id);
    let active = false;
    const start = (e) => {
      e.preventDefault();
      if (isExploded) return;
      if (active) return;
      active = true;
      btn.classList.add("held");
      onDown();
    };
    const end = () => {
      if (!active) return;
      active = false;
      btn.classList.remove("held");
      onUp();
    };
    btn.addEventListener("pointerdown", start);
    btn.addEventListener("pointerup", end);
    btn.addEventListener("pointerleave", end);
    btn.addEventListener("pointercancel", end);
    window.addEventListener("blur", end);
  }

  function stopStutter() {
    if (stutterTimer) {
      clearInterval(stutterTimer);
      stutterTimer = null;
    }
    pads.stutter = false;
  }

  bindHoldPad(
    "pad-stutter",
    () => {
      pads.stutter = true;
      if (isPlaying) {
        const anchor = playhead;
        stutterTimer = setInterval(() => {
          if (!isPlaying) return;
          startSourceAt(anchor);
        }, 95);
      }
      updateChaosMeter();
    },
    () => {
      stopStutter();
      updateChaosMeter();
    }
  );

  bindHoldPad(
    "pad-tapestop",
    () => {
      pads.tapestop = true;
      if (currentSource && audioCtx) {
        const now = audioCtx.currentTime;
        currentSource.playbackRate.cancelScheduledValues(now);
        currentSource.playbackRate.setValueAtTime(Math.max(0.08, currentSource.playbackRate.value), now);
        currentSource.playbackRate.exponentialRampToValueAtTime(0.06, now + 0.45);
      }
      updateChaosMeter();
    },
    () => {
      pads.tapestop = false;
      if (currentSource && audioCtx) {
        const now = audioCtx.currentTime;
        currentSource.playbackRate.cancelScheduledValues(now);
        currentSource.playbackRate.setTargetAtTime(getEffectiveRate(), now, 0.08);
      }
      updateChaosMeter();
    }
  );

  bindHoldPad(
    "pad-pitchup",
    () => {
      pads.pitchup = true;
      applyDSP();
    },
    () => {
      pads.pitchup = false;
      applyDSP();
    }
  );

  bindHoldPad(
    "pad-overdrive",
    () => {
      pads.overdrive = true;
      applyDSP();
    },
    () => {
      pads.overdrive = false;
      applyDSP();
    }
  );

  // 비주얼라이저 (HiDPI 대응 + 로그 스케일 96밴드) & 플레이헤드 적분 & 8D 패닝 루프
  const BAR_COUNT = 96;
  const freqData = new Uint8Array(2048);
  const waveData = new Uint8Array(2048);
  const smoothedBars = new Float32Array(BAR_COUNT);
  let visW = 760;
  let visH = 155;

  function resizeVisCanvas() {
    const rect = canvas.getBoundingClientRect();
    const nextW = Math.max(240, Math.round(rect.width || 760));
    const nextH = Math.max(100, Math.round(rect.height || 155));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    visW = nextW;
    visH = nextH;
    const bw = Math.round(nextW * dpr);
    const bh = Math.round(nextH * dpr);
    if (canvas.width !== bw || canvas.height !== bh) {
      canvas.width = bw;
      canvas.height = bh;
    }
    ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeVisCanvas();
  window.addEventListener("resize", resizeVisCanvas);

  function renderFrame(nowMs) {
    requestAnimationFrame(renderFrame);

    const rawDt = lastTickMs ? Math.max(0, (nowMs - lastTickMs) / 1000) : 0;
    const animDt = Math.min(0.05, rawDt || 1 / 60);

    // 플레이헤드 업데이트
    if (isPlaying && duration > 0) {
      const rate = pads.tapestop ? 0.12 : getEffectiveRate();
      if (!pads.stutter) {
        playhead += rawDt * rate;
        if (playhead >= duration) {
          if (fx.loop) playhead %= duration;
          else playhead = duration;
        }
      }
      if (!seeking) {
        elSeek.value = String((playhead / duration) * 100);
        syncRangeFill(elSeek);
        elCur.textContent = fmtTime(playhead);
      }
    }
    lastTickMs = nowMs;

    // 8D 자동 좌우 패닝 LFO (주사율 독립)
    if (nodes && nodes.pannerNode && fx.pan > 0 && isPlaying) {
      panPhase += animDt * (0.24 + (fx.pan / 100) * 5.1);
      nodes.pannerNode.pan.value = Math.sin(panPhase) * 0.92;
    }

    // 캔버스 렌더링 (예전 반투명 잔상 배경)
    const w = visW;
    const h = visH;
    const chaos = computeChaos();

    // 과부하 100% 5초 카운트다운 / 폭발 상태 처리
    if (!isExploded) {
      if (isPlaying && chaos >= 100) {
        overheatSec += animDt;
        const pctOver = Math.min(100, (overheatSec / OVERHEAT_LIMIT) * 100);
        elVisWrap.classList.add("overheating");
        elVisWrap.style.setProperty("--overheat", `${pctOver.toFixed(1)}%`);
        const remain = Math.max(0, OVERHEAT_LIMIT - overheatSec);
        elHudStatus.textContent = `OVERHEAT · ${remain.toFixed(1)}s!!`;

        const warnStep = Math.floor(overheatSec);
        if (warnStep > lastWarnStep && warnStep >= 1 && warnStep < OVERHEAT_LIMIT) {
          lastWarnStep = warnStep;
          playOverheatBeep(warnStep);
        }
        if (overheatSec >= OVERHEAT_LIMIT) {
          triggerExplosion();
        }
      } else if (overheatSec > 0) {
        overheatSec = Math.max(0, overheatSec - animDt * 1.8);
        const pctOver = Math.min(100, (overheatSec / OVERHEAT_LIMIT) * 100);
        elVisWrap.style.setProperty("--overheat", `${pctOver.toFixed(1)}%`);
        if (overheatSec <= 0) {
          lastWarnStep = -1;
          elVisWrap.classList.remove("overheating");
          elHudStatus.textContent = `${isPlaying ? "PLAYING" : "IDLE"} · ${getEffectiveRate().toFixed(2)}x${fx.reverse ? " · REV" : ""}`;
        } else {
          elHudStatus.textContent = `COOLING · ${pctOver.toFixed(0)}%`;
        }
      }
    }

    if (isExploded) {
      ctx2d.fillStyle = "rgba(18, 6, 10, 0.35)";
      ctx2d.fillRect(0, 0, w, h);

      // 치지직 정적 노이즈
      const noiseCount = C.prefersReducedMotion() ? 18 : 65;
      for (let i = 0; i < noiseCount; i++) {
        const nx = Math.random() * w;
        const ny = Math.random() * h;
        const nw = 2 + Math.random() * 14;
        ctx2d.fillStyle = Math.random() > 0.85
          ? "rgba(255, 42, 133, 0.35)"
          : "rgba(220, 210, 240, 0.14)";
        ctx2d.fillRect(nx, ny, nw, 2);
      }

      // 픽셀 불꽃 / 연기 파티클
      for (let i = explosionParticles.length - 1; i >= 0; i--) {
        const p = explosionParticles[i];
        p.age += animDt;
        if (p.age >= p.life) {
          explosionParticles.splice(i, 1);
          continue;
        }
        p.x += p.vx * animDt;
        p.y += p.vy * animDt;
        p.vy += (p.smoke ? -25 : 220) * animDt;
        const alpha = 1 - p.age / p.life;
        ctx2d.save();
        ctx2d.globalAlpha = Math.max(0, alpha);
        ctx2d.fillStyle = p.color;
        ctx2d.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
        ctx2d.restore();
      }

      // 폭발 순간 플래시
      if (explodeFlashAlpha > 0.01) {
        ctx2d.fillStyle = `rgba(255, 220, 150, ${explodeFlashAlpha.toFixed(3)})`;
        ctx2d.fillRect(0, 0, w, h);
        explodeFlashAlpha *= Math.pow(0.06, animDt);
      }
      return;
    }

    ctx2d.fillStyle = chaos >= 75 ? "rgba(22, 5, 18, 0.38)" : "rgba(8, 6, 18, 0.45)";
    ctx2d.fillRect(0, 0, w, h);

    // 미세 그리드
    ctx2d.strokeStyle = "rgba(155, 140, 255, 0.12)";
    ctx2d.lineWidth = 1;
    ctx2d.beginPath();
    ctx2d.moveTo(0, h / 2);
    ctx2d.lineTo(w, h / 2);
    ctx2d.stroke();

    if (nodes && isPlaying) {
      const binCount = nodes.analyserNode.frequencyBinCount;
      const nyquist = audioCtx.sampleRate / 2;
      const fBuf = freqData.length === binCount ? freqData : new Uint8Array(binCount);
      nodes.analyserNode.getByteFrequencyData(fBuf);
      nodes.analyserNode.getByteTimeDomainData(waveData);

      // 35 Hz ~ 14,500 Hz 로그(옥타브) 스케일 매핑 + 초저역 선형 보간
      const minFreq = 35;
      const maxFreq = Math.min(14500, nyquist);
      const logRatio = Math.log(maxFreq / minFreq);

      for (let i = 0; i < BAR_COUNT; i++) {
        const t0 = i / BAR_COUNT;
        const t1 = (i + 1) / BAR_COUNT;
        const f0 = minFreq * Math.exp(logRatio * t0);
        const f1 = minFreq * Math.exp(logRatio * t1);
        const fb0 = (f0 / nyquist) * binCount;
        const fb1 = (f1 / nyquist) * binCount;

        let val;
        if (fb1 - fb0 < 1.2) {
          const mid = (fb0 + fb1) * 0.5;
          const idx = Math.max(0, Math.min(binCount - 2, Math.floor(mid)));
          const frac = mid - idx;
          val = fBuf[idx] * (1 - frac) + fBuf[idx + 1] * frac;
        } else {
          const b0 = Math.max(1, Math.min(binCount - 1, Math.floor(fb0)));
          const b1 = Math.max(b0 + 1, Math.min(binCount, Math.ceil(fb1)));
          let maxVal = 0;
          let sumVal = 0;
          for (let b = b0; b < b1; b++) {
            const v = fBuf[b];
            if (v > maxVal) maxVal = v;
            sumVal += v;
          }
          val = maxVal * 0.65 + (sumVal / (b1 - b0)) * 0.35;
        }

        const rawNorm = (val / 255) * (1 + 0.35 * t0);
        const target = Math.min(1, Math.pow(Math.max(0, rawNorm), 1.1));
        const lerpRate = target > smoothedBars[i] ? 0.6 : 0.2;
        const alpha = 1 - Math.pow(1 - lerpRate, animDt * 60);
        smoothedBars[i] += (target - smoothedBars[i]) * alpha;
      }
    } else {
      const idleAlpha = 1 - Math.pow(1 - 0.15, animDt * 60);
      for (let i = 0; i < BAR_COUNT; i++) {
        const idle = (6 + (Math.sin(nowMs * 0.002 + i * 0.16) * 0.5 + 0.5) * 8) / 255;
        smoothedBars[i] += (idle - smoothedBars[i]) * idleAlpha;
      }
    }

    // 스펙트럼 막대 (예전 가로 색조 + 날렵한 직사각형 96개)
    const barW = w / BAR_COUNT;
    for (let i = 0; i < BAR_COUNT; i++) {
      const t = i / BAR_COUNT;
      const barH = Math.max(2, smoothedBars[i] * (h * 0.85));
      const hue = chaos >= 60 ? (320 + t * 180 + nowMs * 0.08) % 360 : 165 + t * 135;
      ctx2d.fillStyle = `hsla(${hue}, 95%, 60%, 0.74)`;
      ctx2d.fillRect(i * barW + 1, h - barH, Math.max(1, barW - 2), barH);
    }

    // 오실로스코프 파형선 (예전 선명한 시안/마젠타 스타일 복원)
    ctx2d.lineWidth = chaos >= 70 ? 2.8 : 2;
    ctx2d.strokeStyle = chaos >= 70 ? "#ff2a85" : "#00f5d4";
    ctx2d.beginPath();
    const waveLen = isPlaying && nodes ? waveData.length : 128;
    const stepDraw = Math.max(1, Math.floor(waveLen / 256));
    let started = false;
    for (let i = 0; i < waveLen; i += stepDraw) {
      const x = (i / (waveLen - 1)) * w;
      const sample = isPlaying && nodes
        ? waveData[i] / 255
        : 0.5 + Math.sin(nowMs * 0.003 + i * 0.15) * (3 / 255);
      const y = sample * h;
      if (!started) {
        ctx2d.moveTo(x, y);
        started = true;
      } else {
        ctx2d.lineTo(x, y);
      }
    }
    ctx2d.stroke();
  }

  // 초기 트랙 (?track=0|1 지원)
  const params = new URLSearchParams(window.location.search);
  const startIdx = params.get("track") === "1" ? 1 : 0;
  updateReadouts();
  updateTransportUI();
  loadBuiltinTrack(startIdx, false);
  requestAnimationFrame(renderFrame);
})();
