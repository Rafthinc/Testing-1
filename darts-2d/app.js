(() => {
  'use strict';

  // Standard tournament dartboard sector order (clockwise from top, 20 centered at 12 o'clock)
  const SECTORS = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];

  // Official-ish relative radii (normalized to outer double wire = 1.0)
  const R = {
    BULL_INNER: 0.048,
    BULL_OUTER: 0.115,
    TRIPLE_INNER: 0.57,
    TRIPLE_OUTER: 0.64,
    DOUBLE_INNER: 0.92,
    DOUBLE_OUTER: 1.0,
    BOARD_EDGE: 1.24,
    NUMBER_RING: 1.12,
  };

  const COLORS = {
    black: '#161616',
    cream: '#efe3c6',
    red: '#d13636',
    green: '#1e8a56',
    wire: '#b8bec2',
    gold: '#e0ae4d',
  };

  // Checkout table for common finishes (<= 170)
  const CHECKOUTS = {
    170: 'T20 · T20 · BULL', 167: 'T20 · T19 · BULL', 164: 'T20 · T18 · BULL',
    161: 'T20 · T17 · BULL', 160: 'T20 · T20 · D20', 158: 'T20 · T20 · D19',
    157: 'T20 · T19 · D20', 156: 'T20 · T20 · D18', 155: 'T20 · T19 · D19',
    154: 'T20 · T18 · D20', 153: 'T20 · T19 · D18', 152: 'T20 · T20 · D16',
    151: 'T20 · T17 · D20', 150: 'T20 · T18 · D18', 149: 'T20 · T19 · D16',
    148: 'T20 · T16 · D20', 147: 'T20 · T17 · D18', 146: 'T20 · T18 · D16',
    145: 'T20 · T15 · D20', 144: 'T20 · T20 · D12', 143: 'T20 · T17 · D16',
    142: 'T20 · T14 · D20', 141: 'T20 · T19 · D12', 140: 'T20 · T20 · D10',
    139: 'T19 · T14 · D20', 138: 'T20 · T18 · D12', 137: 'T19 · T16 · D16',
    136: 'T20 · T20 · D8',  135: 'BULL · T15 · D20', 134: 'T20 · T14 · D16',
    133: 'T20 · T19 · D8',  132: 'BULL · BULL · D16', 131: 'T20 · T13 · D16',
    130: 'T20 · T20 · D5',  129: 'T19 · T16 · D12', 128: 'T18 · T14 · D16',
    127: 'T20 · T17 · D8',  126: 'T19 · T19 · D6',  125: '25 · T20 · D20',
    124: 'T20 · T16 · D8',  123: 'T19 · T16 · D9',  122: 'T18 · T20 · D4',
    121: 'T20 · T11 · D14', 120: 'T20 · 20 · D20',  119: 'T19 · T12 · D13',
    118: 'T20 · 18 · D20',  117: 'T20 · 17 · D20',  116: 'T20 · 16 · D20',
    115: 'T20 · 15 · D20',  114: 'T20 · 14 · D20',  113: 'T20 · 13 · D20',
    112: 'T20 · 12 · D20',  111: 'T20 · 19 · D16',  110: 'T20 · 18 · D16',
    109: 'T20 · 17 · D16',  108: 'T20 · 16 · D16',  107: 'T19 · 18 · D16',
    106: 'T20 · 14 · D16',  105: 'T20 · 13 · D16',  104: 'T18 · 18 · D16',
    103: 'T20 · 11 · D16',  102: 'T20 · 10 · D16',  101: 'T17 · 10 · D20',
    100: 'T20 · D20',       99: 'T19 · 10 · D16',   98: 'T20 · D19',
    97: 'T19 · D20',        96: 'T20 · D18',        95: 'T19 · D19',
    94: 'T18 · D20',        93: 'T19 · D18',        92: 'T20 · D16',
    91: 'T17 · D20',        90: 'T20 · D15',        89: 'T19 · D16',
    88: 'T20 · D14',        87: 'T17 · D18',        86: 'T18 · D16',
    85: 'T15 · D20',        84: 'T20 · D12',        83: 'T17 · D16',
    82: 'BULL · D16',       81: 'T19 · D12',        80: 'T20 · D10',
    79: 'T19 · D11',        78: 'T18 · D12',        77: 'T19 · D10',
    76: 'T20 · D8',         75: 'T17 · D12',        74: 'T14 · D16',
    73: 'T19 · D8',         72: 'T16 · D12',        71: 'T13 · D16',
    70: 'T18 · D8',         69: 'T19 · D6',         68: 'T20 · D4',
    67: 'T17 · D8',         66: 'T10 · D18',        65: '25 · D20',
    64: 'T16 · D8',         63: 'T13 · D12',        62: 'T10 · D16',
    61: '25 · D18',         60: '20 · D20',         59: '19 · D20',
    58: '18 · D20',         57: '17 · D20',         56: '16 · D20',
    55: '15 · D20',         54: '14 · D20',         53: '13 · D20',
    52: '20 · D16',         51: '19 · D16',         50: 'BULL',
    49: '17 · D16',         48: '16 · D16',         47: '15 · D16',
    46: '14 · D16',         45: '13 · D16',         44: '12 · D16',
    43: '11 · D16',         42: '10 · D16',         41: '9 · D16',
    40: 'D20', 38: 'D19', 36: 'D18', 34: 'D17', 32: 'D16',
    30: 'D15', 28: 'D14', 26: 'D13', 24: 'D12', 22: 'D11',
    20: 'D10', 18: 'D9',  16: 'D8',  14: 'D7',  12: 'D6',
    10: 'D5',  8: 'D4',   6: 'D3',   4: 'D2',   2: 'D1',
  };

  // DOM references
  const canvas = document.getElementById('dartboardCanvas');
  const ctx = canvas.getContext('2d');
  const canvasWrap = document.getElementById('canvasWrap');
  const hintBanner = document.getElementById('hintBanner');
  const playersGrid = document.getElementById('playersGrid');
  const roundTotalEl = document.getElementById('roundTotal');
  const dartSlotsEl = document.getElementById('dartSlots');
  const checkoutHintEl = document.getElementById('checkoutHint');
  const historyListEl = document.getElementById('historyList');
  const roundCounterEl = document.getElementById('roundCounter');
  const turnBadgeEl = document.getElementById('turnBadge');
  const statAvgEl = document.getElementById('statAvg');
  const statBestEl = document.getElementById('statBest');
  const statDartsEl = document.getElementById('statDarts');
  const statDTEl = document.getElementById('statDT');
  const modeButtons = Array.from(document.querySelectorAll('.seg-btn'));
  const opponentSelect = document.getElementById('opponentSelect');
  const doubleOutBtn = document.getElementById('doubleOutBtn');
  const doubleOutLabel = document.getElementById('doubleOutLabel');
  const soundBtn = document.getElementById('soundBtn');
  const newGameBtn = document.getElementById('newGameBtn');
  const winModal = document.getElementById('winModal');
  const winTitle = document.getElementById('winTitle');
  const winSubtitle = document.getElementById('winSubtitle');
  const winStats = document.getElementById('winStats');
  const rematchBtn = document.getElementById('rematchBtn');

  // Audio synthesizer (Web Audio API)
  class SoundFX {
    constructor() {
      this.ctx = null;
      this.enabled = true;
    }

    ensure() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    thwack(intensity = 1) {
      const ac = this.ensure();
      if (!ac) return;
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(160 * intensity, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.09);
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    }

    whoosh() {
      const ac = this.ensure();
      if (!ac) return;
      const now = ac.currentTime;
      const bufferSize = ac.sampleRate * 0.12;
      const buffer = ac.createBuffer(1, bufferSize, ac.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
      }
      const noise = ac.createBufferSource();
      noise.buffer = buffer;
      const filter = ac.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(900, now);
      filter.frequency.exponentialRampToValueAtTime(300, now + 0.12);
      const gain = ac.createGain();
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ac.destination);
      noise.start(now);
    }

    chime(freq = 587, duration = 0.25) {
      const ac = this.ensure();
      if (!ac) return;
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.12, now + duration);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    bust() {
      const ac = this.ensure();
      if (!ac) return;
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.linearRampToValueAtTime(105, now + 0.3);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.34);
    }

    fanfare() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, idx) => {
        setTimeout(() => this.chime(f, 0.32), idx * 105);
      });
    }
  }

  const sfx = new SoundFX();

  // Game configuration & state
  const state = {
    mode: '501', // '501' | '301' | 'practice'
    opponent: 'bot-medium', // 'bot-easy' | 'bot-medium' | 'bot-hard' | 'pvp' | 'solo'
    doubleOut: true,
    players: [],
    currentPlayerIdx: 0,
    roundNumber: 1,
    roundStartScore: 501,
    roundThrows: [], // [{label, points, mult, sector, x, y}]
    dartsOnBoard: [], // [{x, y, color, flightColor, stuckAt}]
    flyingDart: null,
    popups: [], // [{x, y, text, color, life, maxLife}]
    particles: [],
    history: [],
    locked: false, // true during animation / turn switch / bot turn / game over
    gameOver: false,
    botTimer: null,
    turnSwitchTimer: null,
    shake: 0,
    // Aiming & power state
    pointerActive: false,
    aimX: 0, // normalized board coords
    aimY: -0.605,
    swayTime: 0,
    charging: false,
    chargeStart: 0,
    chargePower: 0.5, // oscillates 0..1, sweet spot around 0.5
    chargeDir: 1,
    lastChargeFrame: 0,
    hasThrownOnce: false,
  };

  // Board geometry cache (updated on resize)
  const geom = {
    width: 640,
    height: 640,
    cx: 320,
    cy: 320,
    radius: 235, // outer double wire radius in CSS pixels
  };

  function createPlayer(name, isBot, color, flightColor, startScore) {
    return {
      name,
      isBot,
      color,
      flightColor,
      score: startScore,
      dartsThrown: 0,
      totalPoints: 0,
      bestRound: 0,
      doubles: 0,
      triples: 0,
      bulls: 0,
      oneEighties: 0,
    };
  }

  function clearTimers() {
    if (state.botTimer) {
      clearTimeout(state.botTimer);
      state.botTimer = null;
    }
    if (state.turnSwitchTimer) {
      clearTimeout(state.turnSwitchTimer);
      state.turnSwitchTimer = null;
    }
  }

  function resetGame() {
    clearTimers();
    winModal.hidden = true;

    const startScore = state.mode === 'practice' ? 0 : Number(state.mode);
    const players = [createPlayer('Jucător 1', false, '#e0ae4d', '#e54848', startScore)];

    if (state.opponent === 'pvp') {
      players.push(createPlayer('Jucător 2', false, '#4cc9f0', '#2ea8e6', startScore));
    } else if (state.opponent.startsWith('bot-')) {
      const label = state.opponent === 'bot-easy'
        ? 'Bot (Ușor)'
        : state.opponent === 'bot-hard'
          ? 'Bot (Greu)'
          : 'Bot (Mediu)';
      players.push(createPlayer(label, true, '#52d193', '#23b574', startScore));
    }

    state.players = players;
    state.currentPlayerIdx = 0;
    state.roundNumber = 1;
    state.roundStartScore = startScore;
    state.roundThrows = [];
    state.dartsOnBoard = [];
    state.flyingDart = null;
    state.popups = [];
    state.particles = [];
    state.history = [];
    state.locked = false;
    state.gameOver = false;
    state.charging = false;
    state.chargePower = 0.5;
    state.shake = 0;

    updateDoubleOutVisibility();
    renderUI();
  }

  function updateDoubleOutVisibility() {
    doubleOutBtn.style.display = state.mode === 'practice' ? 'none' : '';
    doubleOutBtn.classList.toggle('active', state.doubleOut);
    doubleOutLabel.textContent = state.doubleOut ? 'DA' : 'NU';
  }

  // Convert normalized board coordinates (x, y where outer double = 1.0) to hit result
  function evaluateHit(nx, ny) {
    const dist = Math.hypot(nx, ny);
    if (dist <= R.BULL_INNER) {
      return { sector: 25, mult: 2, points: 50, label: 'BULL', ring: 'bull' };
    }
    if (dist <= R.BULL_OUTER) {
      return { sector: 25, mult: 1, points: 25, label: '25', ring: 'bull' };
    }
    if (dist > R.DOUBLE_OUTER) {
      return { sector: 0, mult: 0, points: 0, label: 'MISS', ring: 'miss' };
    }

    // Angle from 12 o'clock clockwise in [0, 2*PI)
    let angle = Math.atan2(ny, nx) + Math.PI / 2;
    if (angle < 0) angle += Math.PI * 2;
    const sectorSpan = (Math.PI * 2) / 20;
    const sectorIdx = Math.floor((angle + sectorSpan / 2) / sectorSpan) % 20;
    const sector = SECTORS[sectorIdx];

    if (dist >= R.TRIPLE_INNER && dist <= R.TRIPLE_OUTER) {
      return { sector, mult: 3, points: sector * 3, label: `T${sector}`, ring: 'triple' };
    }
    if (dist >= R.DOUBLE_INNER && dist <= R.DOUBLE_OUTER) {
      return { sector, mult: 2, points: sector * 2, label: `D${sector}`, ring: 'double' };
    }
    return { sector, mult: 1, points: sector, label: `${sector}`, ring: 'single' };
  }

  // Inverse: board center coordinate for a given sector & multiplier
  function targetPointFor(sector, mult) {
    if (sector === 25) return { x: 0, y: 0 };
    const idx = SECTORS.indexOf(sector);
    if (idx === -1) return { x: 0, y: 0 };
    const angle = -Math.PI / 2 + idx * ((Math.PI * 2) / 20);
    let r = (R.BULL_OUTER + R.TRIPLE_INNER) / 2;
    if (mult === 3) r = (R.TRIPLE_INNER + R.TRIPLE_OUTER) / 2;
    else if (mult === 2) r = (R.DOUBLE_INNER + R.DOUBLE_OUTER) / 2;
    else if (mult === 1) r = 0.77; // larger outer single area
    return { x: Math.cos(angle) * r, y: Math.sin(angle) * r };
  }

  function currentPlayer() {
    return state.players[state.currentPlayerIdx];
  }

  function addPopup(nx, ny, text, color) {
    state.popups.push({
      x: nx,
      y: ny,
      text,
      color,
      life: 0,
      maxLife: 1.05,
    });
  }

  function spawnParticles(nx, ny, color, count = 10) {
    const px = geom.cx + nx * geom.radius;
    const py = geom.cy + ny * geom.radius;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 110;
      state.particles.push({
        x: px,
        y: py,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        r: 1.8 + Math.random() * 2.5,
        color,
        life: 0,
        maxLife: 0.35 + Math.random() * 0.25,
      });
    }
  }

  function gaussianRandom() {
    let u = 0;
    let v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  }

  // Launch a dart towards (targetX, targetY) in normalized board coordinates
  function launchDart(targetX, targetY) {
    const player = currentPlayer();
    if (!player || state.gameOver) return;

    state.locked = true;
    state.hasThrownOnce = true;
    hintBanner.style.opacity = '0';
    sfx.whoosh();

    // Start flight from lower right/center slightly outside board
    const startX = player.isBot ? -0.25 : 0.08;
    const startY = 1.48;

    state.flyingDart = {
      startX,
      startY,
      targetX,
      targetY,
      elapsed: 0,
      duration: 0.24,
      color: player.color,
      flightColor: player.flightColor,
    };
  }

  function completeDartLanding(tx, ty) {
    const player = currentPlayer();
    const hit = evaluateHit(tx, ty);

    state.dartsOnBoard.push({
      x: tx,
      y: ty,
      color: player.color,
      flightColor: player.flightColor,
    });

    // Impact feedback
    state.shake = hit.mult === 3 || hit.points === 50 ? 6 : hit.points > 0 ? 3.5 : 1.5;
    sfx.thwack(hit.points === 50 ? 1.25 : hit.mult === 3 ? 1.15 : 1);

    let popColor = '#f3f1e8';
    let popText = hit.label;
    if (hit.ring === 'bull' && hit.points === 50) {
      popColor = '#ffd97d';
      popText = 'BULL! 50';
      spawnParticles(tx, ty, '#ffd97d', 18);
      sfx.chime(660, 0.22);
    } else if (hit.ring === 'bull') {
      popColor = '#ffd97d';
      popText = '25';
      spawnParticles(tx, ty, '#ffd97d', 10);
    } else if (hit.ring === 'triple') {
      popColor = '#6df0b0';
      popText = `${hit.label} • ${hit.points}`;
      spawnParticles(tx, ty, '#6df0b0', 14);
      if (hit.sector === 20) sfx.chime(587, 0.16);
    } else if (hit.ring === 'double') {
      popColor = '#ff9c9c';
      popText = `${hit.label} • ${hit.points}`;
      spawnParticles(tx, ty, '#ff9c9c', 12);
    } else if (hit.ring === 'miss') {
      popColor = '#9aa79f';
      popText = 'MISS';
    } else {
      spawnParticles(tx, ty, '#ebe0c2', 6);
    }
    addPopup(tx, ty, popText, popColor);

    // Update stats & score
    player.dartsThrown += 1;
    if (hit.mult === 2 && hit.sector !== 25) player.doubles += 1;
    if (hit.mult === 3) player.triples += 1;
    if (hit.sector === 25) player.bulls += 1;

    state.roundThrows.push({ ...hit, x: tx, y: ty });

    let isBust = false;
    let isWin = false;

    if (state.mode === 'practice') {
      player.score += hit.points;
      player.totalPoints += hit.points;
    } else {
      const tentative = player.score - hit.points;
      if (tentative < 0) {
        isBust = true;
      } else if (tentative === 1 && state.doubleOut) {
        isBust = true;
      } else if (tentative === 0) {
        if (!state.doubleOut || hit.mult === 2) {
          player.score = 0;
          player.totalPoints += hit.points;
          isWin = true;
        } else {
          isBust = true;
        }
      } else {
        player.score = tentative;
        player.totalPoints += hit.points;
      }
    }

    if (isBust) {
      // Revert score to start of round
      const pointsLost = state.roundStartScore - (player.score);
      player.totalPoints = Math.max(0, player.totalPoints - pointsLost);
      player.score = state.roundStartScore;
      sfx.bust();
      addPopup(0, 0, 'BUST!', '#ff6b6b');
      pushHistory(player, state.roundThrows, 0, true);
      renderUI();
      scheduleNextTurn(1050);
      return;
    }

    if (isWin) {
      const roundPts = state.roundThrows.reduce((s, d) => s + d.points, 0);
      if (roundPts > player.bestRound) player.bestRound = roundPts;
      if (roundPts === 180) player.oneEighties += 1;
      pushHistory(player, state.roundThrows, roundPts, false);
      state.gameOver = true;
      sfx.fanfare();
      renderUI();
      setTimeout(() => showWinModal(player), 650);
      return;
    }

    // Normal throw
    if (state.roundThrows.length === 3) {
      const roundPts = state.roundThrows.reduce((s, d) => s + d.points, 0);
      if (roundPts > player.bestRound) player.bestRound = roundPts;
      if (roundPts === 180) {
        player.oneEighties += 1;
        addPopup(0, -0.25, '180! 🔥', '#ffd97d');
        sfx.fanfare();
      }
      pushHistory(player, state.roundThrows, roundPts, false);
      renderUI();
      scheduleNextTurn(820);
    } else {
      renderUI();
      if (player.isBot) {
        state.botTimer = setTimeout(doBotThrow, 650);
      } else {
        state.locked = false;
      }
    }
  }

  function pushHistory(player, throws, total, bust) {
    state.history.unshift({
      round: state.roundNumber,
      name: player.name,
      color: player.color,
      throws: throws.map((t) => t.label).join(' · '),
      total,
      bust,
    });
    if (state.history.length > 24) state.history.pop();
  }

  function scheduleNextTurn(delayMs) {
    state.turnSwitchTimer = setTimeout(() => {
      if (state.gameOver) return;
      state.dartsOnBoard = [];
      state.roundThrows = [];
      state.currentPlayerIdx = (state.currentPlayerIdx + 1) % state.players.length;
      if (state.currentPlayerIdx === 0) {
        state.roundNumber += 1;
      }
      state.roundStartScore = currentPlayer().score;
      renderUI();

      if (currentPlayer().isBot) {
        state.locked = true;
        state.botTimer = setTimeout(doBotThrow, 680);
      } else {
        state.locked = false;
      }
    }, delayMs);
  }

  function chooseBotTarget() {
    const bot = currentPlayer();
    const score = bot.score;
    if (state.mode === 'practice') {
      return targetPointFor(20, 3);
    }

    // Simple checkout logic when possible
    if (state.doubleOut && score <= 40 && score % 2 === 0 && score >= 2) {
      return targetPointFor(score / 2, 2);
    }
    if (state.doubleOut && score === 50) {
      return targetPointFor(25, 2);
    }
    if (score <= 170 && CHECKOUTS[score]) {
      const first = CHECKOUTS[score].split(' · ')[0];
      if (first === 'BULL') return targetPointFor(25, 2);
      if (first === '25') return targetPointFor(25, 1);
      if (first.startsWith('T')) return targetPointFor(Number(first.slice(1)), 3);
      if (first.startsWith('D')) return targetPointFor(Number(first.slice(1)), 2);
      const n = Number(first);
      if (!Number.isNaN(n)) return targetPointFor(n, 1);
    }
    if (!state.doubleOut && score <= 20) {
      return targetPointFor(score, 1);
    }
    // Otherwise aim for T20 (or T19 occasionally for variety)
    return Math.random() < 0.8 ? targetPointFor(20, 3) : targetPointFor(19, 3);
  }

  function doBotThrow() {
    if (state.gameOver || !currentPlayer().isBot) return;
    const base = chooseBotTarget();
    const spread = state.opponent === 'bot-easy'
      ? 0.24
      : state.opponent === 'bot-hard'
        ? 0.065
        : 0.135;

    const tx = base.x + gaussianRandom() * spread;
    const ty = base.y + gaussianRandom() * spread;
    launchDart(tx, ty);
  }

  function showWinModal(winner) {
    winTitle.textContent = `${winner.name} a câștigat!`;
    winSubtitle.textContent = `Partidă terminată în runda ${state.roundNumber}.`;

    const avg = winner.dartsThrown > 0
      ? ((winner.totalPoints / winner.dartsThrown) * 3).toFixed(1)
      : '0.0';

    winStats.innerHTML = `
      <div class="modal-stat"><span>Media / 3 săgeți</span><strong>${avg}</strong></div>
      <div class="modal-stat"><span>Cea mai bună rundă</span><strong>${winner.bestRound}</strong></div>
      <div class="modal-stat"><span>Săgeți aruncate</span><strong>${winner.dartsThrown}</strong></div>
      <div class="modal-stat"><span>Duble / Triple / Bull</span><strong>${winner.doubles} / ${winner.triples} / ${winner.bulls}</strong></div>
    `;
    winModal.hidden = false;
  }

  // UI rendering
  function renderUI() {
    const active = currentPlayer();
    canvas.classList.toggle('disabled-cursor', state.locked || (active && active.isBot) || state.gameOver);

    // Player cards
    playersGrid.innerHTML = state.players.map((p, idx) => {
      const avg = p.dartsThrown > 0 ? ((p.totalPoints / p.dartsThrown) * 3).toFixed(1) : '0.0';
      return `
        <div class="player-card ${idx === state.currentPlayerIdx ? 'active' : ''}">
          <div class="player-top">
            <span><span class="player-dot" style="background:${p.color}"></span>${p.name}</span>
            <span>${idx === state.currentPlayerIdx ? '●' : ''}</span>
          </div>
          <div class="player-score">${p.score}</div>
          <div class="player-sub">
            <span>Medie: ${avg}</span>
            <span>Best: ${p.bestRound}</span>
          </div>
        </div>
      `;
    }).join('');

    // Round slots
    const roundPts = state.roundThrows.reduce((sum, t) => sum + t.points, 0);
    roundTotalEl.textContent = String(roundPts);
    const slots = dartSlotsEl.querySelectorAll('.dart-slot');
    slots.forEach((slot, i) => {
      const t = state.roundThrows[i];
      slot.className = 'dart-slot';
      if (t) {
        slot.classList.add('filled');
        if (t.ring === 'triple') slot.classList.add('triple');
        else if (t.ring === 'double') slot.classList.add('double');
        else if (t.ring === 'bull') slot.classList.add('bull');
        slot.innerHTML = `${t.label}<span class="sub">${t.points} pct</span>`;
      } else {
        slot.textContent = '—';
      }
    });

    // Checkout hint
    if (state.mode !== 'practice' && !active.isBot && active.score >= 2 && active.score <= 170) {
      const suggestion = CHECKOUTS[active.score];
      if (suggestion) {
        checkoutHintEl.hidden = false;
        checkoutHintEl.textContent = `Finisaj sugerat: ${suggestion}`;
      } else {
        checkoutHintEl.hidden = true;
      }
    } else {
      checkoutHintEl.hidden = true;
    }

    // Active player quick stats
    const avg = active.dartsThrown > 0 ? ((active.totalPoints / active.dartsThrown) * 3).toFixed(1) : '0.0';
    statAvgEl.textContent = avg;
    statBestEl.textContent = String(active.bestRound);
    statDartsEl.textContent = String(active.dartsThrown);
    statDTEl.textContent = `${active.doubles} / ${active.triples}`;
    turnBadgeEl.textContent = state.gameOver
      ? 'Final'
      : active.isBot
        ? 'Botul aruncă...'
        : `Rândul: ${active.name}`;

    // History
    roundCounterEl.textContent = `Runda ${state.roundNumber}`;
    if (state.history.length === 0) {
      historyListEl.innerHTML = '<li class="history-empty">Aruncă prima săgeată!</li>';
    } else {
      historyListEl.innerHTML = state.history.map((h) => `
        <li>
          <span class="h-name" style="color:${h.color}">R${h.round} · ${h.name}</span>
          <span class="h-throws">${h.throws}</span>
          <span class="h-total ${h.bust ? 'bust' : ''}">${h.bust ? 'BUST' : h.total}</span>
        </li>
      `).join('');
    }
  }

  // Canvas resizing (high-DPI crispness)
  function resizeCanvas() {
    const rect = canvasWrap.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = Math.max(240, Math.floor(rect.width));
    canvas.width = Math.floor(size * dpr);
    canvas.height = Math.floor(size * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    geom.width = size;
    geom.height = size;
    geom.cx = size / 2;
    geom.cy = size / 2;
    geom.radius = size * 0.365;
  }

  // Pointer helpers
  function pointerToBoardNorm(e) {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    return {
      nx: (x - geom.cx) / geom.radius,
      ny: (y - geom.cy) / geom.radius,
    };
  }

  function currentSwayOffset() {
    if (state.locked || currentPlayer()?.isBot || state.gameOver) return { x: 0, y: 0 };
    // Gentle figure-8 natural hand tremor
    const amp = state.charging ? 0.014 : 0.022;
    return {
      x: Math.sin(state.swayTime * 2.1) * amp + Math.sin(state.swayTime * 4.7) * (amp * 0.3),
      y: Math.cos(state.swayTime * 1.7) * amp + Math.cos(state.swayTime * 3.9) * (amp * 0.3),
    };
  }

  canvas.addEventListener('pointermove', (e) => {
    const { nx, ny } = pointerToBoardNorm(e);
    if (!state.charging) {
      state.aimX = Math.max(-1.25, Math.min(1.25, nx));
      state.aimY = Math.max(-1.25, Math.min(1.25, ny));
    }
    state.pointerActive = true;
  });

  canvas.addEventListener('pointerleave', () => {
    if (!state.charging) {
      state.pointerActive = false;
    }
  });

  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (state.locked || state.gameOver || currentPlayer()?.isBot) return;
    sfx.ensure();
    const { nx, ny } = pointerToBoardNorm(e);
    state.aimX = Math.max(-1.25, Math.min(1.25, nx));
    state.aimY = Math.max(-1.25, Math.min(1.25, ny));
    state.pointerActive = true;
    state.charging = true;
    state.chargeStart = performance.now();
    state.lastChargeFrame = state.chargeStart;
    state.chargePower = 0.5;
    state.chargeDir = 1;
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener('pointerup', (e) => {
    if (!state.charging) return;
    state.charging = false;
    if (canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }

    const holdMs = performance.now() - state.chargeStart;
    const sway = currentSwayOffset();
    let targetX = state.aimX + sway.x;
    let targetY = state.aimY + sway.y;

    if (holdMs < 170) {
      // Quick tap throw: mild natural dispersion
      targetX += gaussianRandom() * 0.026;
      targetY += gaussianRandom() * 0.026;
    } else {
      // Power-meter throw: 0.5 is dead-on center
      const powerErr = state.chargePower - 0.5; // negative = too weak (drops down), positive = too strong (goes up)
      targetY -= powerErr * 0.34;
      targetX += gaussianRandom() * (0.012 + Math.abs(powerErr) * 0.06);
    }

    launchDart(targetX, targetY);
  });

  canvas.addEventListener('pointercancel', () => {
    state.charging = false;
  });

  // Controls listeners
  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      modeButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.mode = btn.dataset.mode;
      resetGame();
    });
  });

  opponentSelect.addEventListener('change', () => {
    state.opponent = opponentSelect.value;
    resetGame();
  });

  doubleOutBtn.addEventListener('click', () => {
    state.doubleOut = !state.doubleOut;
    updateDoubleOutVisibility();
    renderUI();
  });

  soundBtn.addEventListener('click', () => {
    sfx.enabled = !sfx.enabled;
    soundBtn.textContent = sfx.enabled ? '🔊' : '🔇';
  });

  newGameBtn.addEventListener('click', resetGame);
  rematchBtn.addEventListener('click', resetGame);

  // Drawing functions
  function drawBoard() {
    const { cx, cy, radius } = geom;

    // Outer ambient shadow under dartboard
    const outerR = radius * R.BOARD_EDGE;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
    ctx.shadowColor = 'rgba(0,0,0,0.68)';
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = '#0e0e0e';
    ctx.fill();
    ctx.restore();

    // Rim bevel
    const rimGrad = ctx.createRadialGradient(cx, cy, radius * 0.96, cx, cy, outerR);
    rimGrad.addColorStop(0, '#181818');
    rimGrad.addColorStop(0.85, '#111111');
    rimGrad.addColorStop(1, '#2a2a2a');
    ctx.beginPath();
    ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
    ctx.fillStyle = rimGrad;
    ctx.fill();

    // Outer brass/wire accent ring
    ctx.beginPath();
    ctx.arc(cx, cy, outerR - 2, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(217, 164, 65, 0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 20 sectors
    const sectorSpan = (Math.PI * 2) / 20;
    for (let i = 0; i < 20; i++) {
      const a0 = -Math.PI / 2 - sectorSpan / 2 + i * sectorSpan;
      const a1 = a0 + sectorSpan;
      const isEven = i % 2 === 0;

      // Double ring
      drawAnnulusSegment(cx, cy, radius * R.DOUBLE_INNER, radius * R.DOUBLE_OUTER, a0, a1, isEven ? COLORS.red : COLORS.green);
      // Outer single
      drawAnnulusSegment(cx, cy, radius * R.TRIPLE_OUTER, radius * R.DOUBLE_INNER, a0, a1, isEven ? COLORS.black : COLORS.cream);
      // Triple ring
      drawAnnulusSegment(cx, cy, radius * R.TRIPLE_INNER, radius * R.TRIPLE_OUTER, a0, a1, isEven ? COLORS.red : COLORS.green);
      // Inner single
      drawAnnulusSegment(cx, cy, radius * R.BULL_OUTER, radius * R.TRIPLE_INNER, a0, a1, isEven ? COLORS.black : COLORS.cream);
    }

    // Bullseye
    ctx.beginPath();
    ctx.arc(cx, cy, radius * R.BULL_OUTER, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.green;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, radius * R.BULL_INNER, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.red;
    ctx.fill();

    // Spider wires
    ctx.strokeStyle = COLORS.wire;
    ctx.lineWidth = 1.3;
    for (let i = 0; i < 20; i++) {
      const a = -Math.PI / 2 - sectorSpan / 2 + i * sectorSpan;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * radius * R.BULL_OUTER, cy + Math.sin(a) * radius * R.BULL_OUTER);
      ctx.lineTo(cx + Math.cos(a) * radius * R.DOUBLE_OUTER, cy + Math.sin(a) * radius * R.DOUBLE_OUTER);
      ctx.stroke();
    }

    [R.BULL_INNER, R.BULL_OUTER, R.TRIPLE_INNER, R.TRIPLE_OUTER, R.DOUBLE_INNER, R.DOUBLE_OUTER].forEach((r) => {
      ctx.beginPath();
      ctx.arc(cx, cy, radius * r, 0, Math.PI * 2);
      ctx.strokeStyle = COLORS.wire;
      ctx.lineWidth = r === R.DOUBLE_OUTER ? 1.8 : 1.25;
      ctx.stroke();
    });

    // Subtle overhead spotlight gloss on sisal board
    const spot = ctx.createRadialGradient(
      cx - radius * 0.18,
      cy - radius * 0.25,
      radius * 0.05,
      cx,
      cy,
      radius * 1.15
    );
    spot.addColorStop(0, 'rgba(255, 248, 220, 0.12)');
    spot.addColorStop(0.55, 'rgba(255, 248, 220, 0.02)');
    spot.addColorStop(1, 'rgba(0, 0, 0, 0.26)');
    ctx.beginPath();
    ctx.arc(cx, cy, radius * R.DOUBLE_OUTER, 0, Math.PI * 2);
    ctx.fillStyle = spot;
    ctx.fill();

    // Sector numbers
    ctx.fillStyle = '#f0eadb';
    ctx.font = `700 ${Math.round(radius * 0.105)}px "Segoe UI", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < 20; i++) {
      const a = -Math.PI / 2 + i * sectorSpan;
      const nx = cx + Math.cos(a) * radius * R.NUMBER_RING;
      const ny = cy + Math.sin(a) * radius * R.NUMBER_RING;
      ctx.fillText(String(SECTORS[i]), nx, ny);
    }
  }

  function drawAnnulusSegment(cx, cy, rIn, rOut, a0, a1, color) {
    ctx.beginPath();
    ctx.arc(cx, cy, rOut, a0, a1);
    ctx.arc(cx, cy, rIn, a1, a0, true);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  // Draw a stuck dart at normalized coordinates (nx, ny)
  function drawStuckDart(nx, ny, flightColor) {
    const px = geom.cx + nx * geom.radius;
    const py = geom.cy + ny * geom.radius;
    const scale = geom.radius / 235;

    ctx.save();
    ctx.translate(px, py);

    // Cast shadow onto board
    ctx.save();
    ctx.translate(4 * scale, 6 * scale);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.lineWidth = 4 * scale;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(18 * scale, -18 * scale);
    ctx.stroke();
    ctx.restore();

    // Slight angled view (darts stick out up-right)
    ctx.rotate(-Math.PI / 4.2);

    // Steel tip pin
    ctx.fillStyle = '#0d0d0d';
    ctx.beginPath();
    ctx.arc(0, 0, 2.5 * scale, 0, Math.PI * 2);
    ctx.fill();

    // Barrel
    ctx.strokeStyle = '#c8ced4';
    ctx.lineWidth = 4.2 * scale;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(2 * scale, 0);
    ctx.lineTo(13 * scale, 0);
    ctx.stroke();

    // Shaft
    ctx.strokeStyle = '#25292e';
    ctx.lineWidth = 2.6 * scale;
    ctx.beginPath();
    ctx.moveTo(13 * scale, 0);
    ctx.lineTo(28 * scale, 0);
    ctx.stroke();

    // Flight feathers (cross shape seen from rear-side)
    ctx.fillStyle = flightColor;
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 1 * scale;
    ctx.beginPath();
    ctx.moveTo(22 * scale, 0);
    ctx.lineTo(35 * scale, -9 * scale);
    ctx.lineTo(41 * scale, -5 * scale);
    ctx.lineTo(36 * scale, 0);
    ctx.lineTo(41 * scale, 5 * scale);
    ctx.lineTo(35 * scale, 9 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Flight center ridge
    ctx.strokeStyle = 'rgba(0,0,0,0.28)';
    ctx.lineWidth = 1.4 * scale;
    ctx.beginPath();
    ctx.moveTo(23 * scale, 0);
    ctx.lineTo(36 * scale, 0);
    ctx.stroke();

    ctx.restore();
  }

  function drawFlyingDart(d) {
    const t = Math.min(1, d.elapsed / d.duration);
    const ease = 1 - Math.pow(1 - t, 3);
    const arcLift = Math.sin(t * Math.PI) * 0.16;

    const nx = d.startX + (d.targetX - d.startX) * ease;
    const ny = d.startY + (d.targetY - d.startY) * ease - arcLift;
    const px = geom.cx + nx * geom.radius;
    const py = geom.cy + ny * geom.radius;
    const scale = (geom.radius / 235) * (2.35 - 1.35 * ease);

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-Math.PI / 4.2 + (1 - ease) * 0.3);

    // Shadow offset decreases as dart nears board
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(20 * (1 - ease) * scale, 30 * (1 - ease) * scale, 6 * scale, 12 * scale, 0.3, 0, Math.PI * 2);
    ctx.fill();

    // Body
    ctx.strokeStyle = '#d4dae0';
    ctx.lineWidth = 4 * scale;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-2 * scale, 0);
    ctx.lineTo(18 * scale, 0);
    ctx.stroke();

    // Flight
    ctx.fillStyle = d.flightColor;
    ctx.beginPath();
    ctx.moveTo(18 * scale, 0);
    ctx.lineTo(34 * scale, -10 * scale);
    ctx.lineTo(39 * scale, 0);
    ctx.lineTo(34 * scale, 10 * scale);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  function drawReticle() {
    if (state.locked || state.gameOver || currentPlayer()?.isBot) return;
    if (!state.pointerActive && !state.charging) return;

    const sway = currentSwayOffset();
    const rx = geom.cx + (state.aimX + sway.x) * geom.radius;
    const ry = geom.cy + (state.aimY + sway.y) * geom.radius;

    ctx.save();
    // Subtle outer crosshair
    ctx.strokeStyle = state.charging ? '#ffd97d' : 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = state.charging ? 2.2 : 1.6;
    const r = state.charging ? 11 : 13;
    ctx.beginPath();
    ctx.arc(rx, ry, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(rx - r - 6, ry);
    ctx.lineTo(rx - 4, ry);
    ctx.moveTo(rx + 4, ry);
    ctx.lineTo(rx + r + 6, ry);
    ctx.moveTo(rx, ry - r - 6);
    ctx.lineTo(rx, ry - 4);
    ctx.moveTo(rx, ry + 4);
    ctx.lineTo(rx, ry + r + 6);
    ctx.stroke();

    ctx.fillStyle = state.charging ? '#ffd97d' : '#ffffff';
    ctx.beginPath();
    ctx.arc(rx, ry, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Vertical power bar next to reticle when charging
    if (state.charging) {
      const barW = 10;
      const barH = 104;
      const bx = rx + 26 > geom.width - 22 ? rx - 36 : rx + 24;
      const by = Math.max(16, Math.min(geom.height - barH - 16, ry - barH / 2));

      ctx.fillStyle = 'rgba(10, 14, 11, 0.86)';
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 1.5;
      roundRect(ctx, bx, by, barW, barH, 5);
      ctx.fill();
      ctx.stroke();

      // Sweet-spot green zone in middle
      const sweetH = barH * 0.22;
      ctx.fillStyle = 'rgba(47, 163, 107, 0.72)';
      ctx.fillRect(bx + 1.5, by + (barH - sweetH) / 2, barW - 3, sweetH);

      // Moving indicator
      const py = by + barH - state.chargePower * barH;
      const dist = Math.abs(state.chargePower - 0.5);
      ctx.fillStyle = dist < 0.11 ? '#6df0b0' : dist < 0.24 ? '#ffd97d' : '#ff6b6b';
      ctx.fillRect(bx - 3, py - 3, barW + 6, 6);
    }

    ctx.restore();
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  function drawPopupsAndParticles(dt) {
    // Particles
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        state.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
      const alpha = 1 - p.life / p.maxLife;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * alpha, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Score popups
    for (let i = state.popups.length - 1; i >= 0; i--) {
      const pop = state.popups[i];
      pop.life += dt;
      if (pop.life >= pop.maxLife) {
        state.popups.splice(i, 1);
        continue;
      }
      const progress = pop.life / pop.maxLife;
      const px = geom.cx + pop.x * geom.radius;
      const py = geom.cy + pop.y * geom.radius - progress * 44;
      const alpha = progress < 0.7 ? 1 : 1 - (progress - 0.7) / 0.3;

      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.font = '800 18px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(0,0,0,0.82)';
      ctx.strokeText(pop.text, px, py);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, px, py);
      ctx.restore();
    }
  }

  // Main animation loop
  let lastTime = performance.now();
  function tick(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    state.swayTime += dt;

    if (state.charging) {
      const speed = 1.65;
      state.chargePower += state.chargeDir * speed * dt;
      if (state.chargePower >= 1) {
        state.chargePower = 1;
        state.chargeDir = -1;
      } else if (state.chargePower <= 0) {
        state.chargePower = 0;
        state.chargeDir = 1;
      }
    }

    if (state.flyingDart) {
      state.flyingDart.elapsed += dt;
      if (state.flyingDart.elapsed >= state.flyingDart.duration) {
        const finished = state.flyingDart;
        state.flyingDart = null;
        completeDartLanding(finished.targetX, finished.targetY);
      }
    }

    if (state.shake > 0) {
      state.shake = Math.max(0, state.shake - dt * 26);
    }

    ctx.clearRect(0, 0, geom.width, geom.height);

    ctx.save();
    if (state.shake > 0.1) {
      ctx.translate(
        (Math.random() - 0.5) * state.shake,
        (Math.random() - 0.5) * state.shake
      );
    }

    drawBoard();
    state.dartsOnBoard.forEach((d) => drawStuckDart(d.x, d.y, d.flightColor));
    if (state.flyingDart) drawFlyingDart(state.flyingDart);
    drawReticle();
    drawPopupsAndParticles(dt);

    ctx.restore();

    requestAnimationFrame(tick);
  }

  // Init
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();
  resetGame();
  requestAnimationFrame(tick);
})();
