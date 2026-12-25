(() => {
  'use strict';

  // =========================================================================
  // CONSTANTE & BIOMURI
  // =========================================================================
  const BEST_KEY = 'pn_peisaj_hex_best_v1';
  const HEX_R = 54;
  const HEX_DEPTH = 9;
  const SQRT3 = Math.sqrt(3);

  // Direcții flat-top: 0=SE, 1=S, 2=SW, 3=NW, 4=N, 5=NE
  const DIRS = [
    { q: 1, r: 0 },
    { q: 0, r: 1 },
    { q: -1, r: 1 },
    { q: -1, r: 0 },
    { q: 0, r: -1 },
    { q: 1, r: -1 },
  ];

  const BIOMES = {
    meadow:  { name: 'Pajiște', color: '#9ac472', dark: '#7aa554', rim: '#6c8f4b', icon: '🌼' },
    forest:  { name: 'Pădure',  color: '#4e8a57', dark: '#386a40', rim: '#2d5734', icon: '🌲' },
    village: { name: 'Sat',     color: '#d9a46c', dark: '#bf854c', rim: '#9e6a3a', icon: '🏠' },
    field:   { name: 'Grâu',    color: '#e8c45c', dark: '#cea63e', rim: '#ad892e', icon: '🌾' },
    water:   { name: 'Râu',     color: '#5da9cc', dark: '#428ab0', rim: '#337091', icon: '💧' },
  };
  const BIOME_KEYS = Object.keys(BIOMES);

  // =========================================================================
  // DOM
  // =========================================================================
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const currentCanvas = document.getElementById('currentCanvas');
  const curCtx = currentCanvas.getContext('2d');
  const nextCanvas = document.getElementById('nextCanvas');
  const nextCtx = nextCanvas.getContext('2d');

  const scoreVal = document.getElementById('scoreVal');
  const bestVal = document.getElementById('bestVal');
  const tilesLeftBadge = document.getElementById('tilesLeftBadge');
  const questPill = document.getElementById('questPill');
  const questIcon = document.getElementById('questIcon');
  const questText = document.getElementById('questText');
  const toastEl = document.getElementById('toast');

  const rotateBtn = document.getElementById('rotateBtn');
  const placeBtn = document.getElementById('placeBtn');
  const sfxBtn = document.getElementById('sfxBtn');
  const musicBtn = document.getElementById('musicBtn');
  const centerBtn = document.getElementById('centerBtn');
  const installBtn = document.getElementById('installBtn');
  const currentPreviewWrap = document.querySelector('.current-preview-wrap');

  const endModal = document.getElementById('endModal');
  const finalScore = document.getElementById('finalScore');
  const finalBest = document.getElementById('finalBest');
  const finalPerfects = document.getElementById('finalPerfects');
  const finalQuests = document.getElementById('finalQuests');
  const replayBtn = document.getElementById('replayBtn');

  // =========================================================================
  // AUDIO (Web Audio SFX + muzică calmă opțională partajată)
  // =========================================================================
  let sfxEnabled = true;
  let audioCtx = null;
  let musicAudio = null;
  let musicPlaying = false;

  function ensureAudioCtx() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      const AC = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
  }

  function playTone(freq, duration = 0.14, volume = 0.08, type = 'triangle', delay = 0) {
    if (!sfxEnabled) return;
    ensureAudioCtx();
    if (!audioCtx) return;
    const now = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function sfxRotate() {
    playTone(420, 0.06, 0.035, 'sine');
  }

  function sfxPlace(matches, isPerfect) {
    // Soft wooden thock
    playTone(170, 0.09, 0.07, 'triangle');
    const scale = [392, 440, 494, 523, 587, 659];
    for (let i = 0; i < Math.min(matches, 6); i += 1) {
      playTone(scale[i], 0.22, 0.045, 'sine', 0.03 + i * 0.04);
    }
    if (isPerfect) {
      playTone(784, 0.42, 0.065, 'sine', 0.16);
      playTone(988, 0.48, 0.055, 'triangle', 0.24);
    }
  }

  function sfxQuest() {
    [523, 659, 784, 1046].forEach((f, idx) => {
      playTone(f, 0.35, 0.06, 'sine', idx * 0.08);
    });
  }

  function toggleMusic() {
    if (!musicAudio) {
      musicAudio = new Audio('../prezentari/panica-puls/audio/calm.mp3');
      musicAudio.loop = true;
      musicAudio.preload = 'none';
      musicAudio.volume = 0.28;
    }
    if (musicPlaying) {
      musicAudio.pause();
      musicPlaying = false;
      musicBtn.setAttribute('aria-pressed', 'false');
      musicBtn.textContent = '🎵';
    } else {
      musicAudio.play().then(() => {
        musicPlaying = true;
        musicBtn.setAttribute('aria-pressed', 'true');
        musicBtn.textContent = '🎶';
      }).catch(() => {});
    }
  }

  // =========================================================================
  // STARE JOC
  // =========================================================================
  const board = new Map(); // "q,r" -> { q, r, edges: [6 biomes], seed, placedAt }
  let currentTile = null;
  let nextTile = null;
  let previewAngle = 0; // animație lină pentru rotire
  let targetAngle = 0;
  let tilesLeft = 20;
  let score = 0;
  let bestScore = loadBest();
  let perfects = 0;
  let questsDone = 0;
  let activeQuest = null; // { biome, target, current }
  let gameOver = false;

  // Cameră & input
  let camX = 0;
  let camY = 0;
  let zoom = 1;
  let targetZoom = 1;
  let isDragging = false;
  let dragMoved = false;
  let pointerDownX = 0;
  let pointerDownY = 0;
  let lastPointerX = 0;
  let lastPointerY = 0;
  let hoverSlot = null; // { q, r } (desktop hover / mobile selected)
  let selectedSlot = null; // folosit pe touch ca să prevină plasări accidentale
  let isTouchDevice = false;

  // Efecte vizuale (particule / inele aurii)
  let particles = [];
  let floatingTexts = [];
  let toastTimer = null;
  let deferredInstallPrompt = null;

  // =========================================================================
  // HEX MATH
  // =========================================================================
  function keyOf(q, r) {
    return `${q},${r}`;
  }

  function hexToWorld(q, r) {
    return {
      x: HEX_R * 1.5 * q,
      y: HEX_R * SQRT3 * (r + q / 2),
    };
  }

  function worldToHex(wx, wy) {
    const qf = ((2 / 3) * wx) / HEX_R;
    const rf = ((-1 / 3) * wx + (SQRT3 / 3) * wy) / HEX_R;
    const sf = -qf - rf;
    let rq = Math.round(qf);
    let rr = Math.round(rf);
    const rs = Math.round(sf);
    const qDiff = Math.abs(rq - qf);
    const rDiff = Math.abs(rr - rf);
    const sDiff = Math.abs(rs - sf);
    if (qDiff > rDiff && qDiff > sDiff) rq = -rr - rs;
    else if (rDiff > sDiff) rr = -rq - rs;
    return { q: rq, r: rr };
  }

  function screenToWorld(sx, sy) {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    return {
      x: (sx - w / 2) / zoom + camX,
      y: (sy - h / 2) / zoom + camY,
    };
  }

  function getValidSlots() {
    const slots = new Map();
    board.forEach((tile) => {
      DIRS.forEach((d) => {
        const nq = tile.q + d.q;
        const nr = tile.r + d.r;
        const k = keyOf(nq, nr);
        if (!board.has(k)) slots.set(k, { q: nq, r: nr });
      });
    });
    return slots;
  }

  // =========================================================================
  // GENERATOR DE PIESE
  // =========================================================================
  function randBiome() {
    const r = Math.random();
    if (r < 0.25) return 'meadow';
    if (r < 0.48) return 'forest';
    if (r < 0.67) return 'field';
    if (r < 0.85) return 'village';
    return 'water';
  }

  function generateTile() {
    const roll = Math.random();
    const edges = new Array(6);

    if (roll < 0.26) {
      // Piesă pură (un singur biom)
      const b = randBiome();
      edges.fill(b);
    } else if (roll < 0.68) {
      // Două biomuri în arce continue (foarte frumoase și ușor de legat!)
      const b1 = randBiome();
      let b2 = randBiome();
      while (b2 === b1) b2 = randBiome();
      const split = Math.floor(Math.random() * 6);
      const len1 = 2 + Math.floor(Math.random() * 3); // 2, 3 sau 4 laturi
      for (let i = 0; i < 6; i += 1) {
        edges[(split + i) % 6] = i < len1 ? b1 : b2;
      }
    } else {
      // Trei biomuri (de obicei pajiște + râu/sat/pădure)
      const b1 = 'meadow';
      let b2 = randBiome();
      if (b2 === b1) b2 = 'forest';
      let b3 = randBiome();
      while (b3 === b1 || b3 === b2) b3 = randBiome();
      const split = Math.floor(Math.random() * 6);
      const pattern = [b1, b1, b2, b2, b3, b3];
      for (let i = 0; i < 6; i += 1) {
        edges[(split + i) % 6] = pattern[i];
      }
    }

    return {
      edges,
      seed: Math.floor(Math.random() * 100000),
    };
  }

  // Numără cel mai mare grup conectat de laturi pentru un biom dat
  function largestBiomeEdgeCount(biome) {
    let best = 0;
    const visited = new Set();

    board.forEach((tile) => {
      for (let i = 0; i < 6; i += 1) {
        if (tile.edges[i] !== biome) continue;
        const startId = `${tile.q},${tile.r},${i}`;
        if (visited.has(startId)) continue;

        let countTiles = new Set();
        const queue = [{ q: tile.q, r: tile.r, edge: i }];
        visited.add(startId);

        while (queue.length > 0) {
          const cur = queue.shift();
          const tKey = keyOf(cur.q, cur.r);
          const t = board.get(tKey);
          if (!t) continue;
          countTiles.add(tKey);

          // Alte laturi ale aceleiași piese cu același biom (conectate pe piesă)
          for (let j = 0; j < 6; j += 1) {
            if (t.edges[j] === biome) {
              const id = `${cur.q},${cur.r},${j}`;
              if (!visited.has(id)) {
                visited.add(id);
                queue.push({ q: cur.q, r: cur.r, edge: j });
              }
            }
          }

          // Vecinul de peste latura cur.edge
          const d = DIRS[cur.edge];
          const nq = cur.q + d.q;
          const nr = cur.r + d.r;
          const nt = board.get(keyOf(nq, nr));
          if (nt) {
            const opp = (cur.edge + 3) % 6;
            if (nt.edges[opp] === biome) {
              const nid = `${nq},${nr},${opp}`;
              if (!visited.has(nid)) {
                visited.add(nid);
                queue.push({ q: nq, r: nr, edge: opp });
              }
            }
          }
        }

        if (countTiles.size > best) best = countTiles.size;
      }
    });

    return best;
  }

  function spawnQuest() {
    const candidates = ['forest', 'village', 'field', 'water'];
    const biome = candidates[Math.floor(Math.random() * candidates.length)];
    const current = largestBiomeEdgeCount(biome);
    const needed = 3 + Math.min(4, Math.floor(questsDone / 2));
    activeQuest = {
      biome,
      target: Math.max(current + 2, current + Math.min(needed, 4)),
      current,
    };
    updateQuestUI();
  }

  function updateQuestUI() {
    if (!activeQuest) {
      questPill.hidden = true;
      return;
    }
    const b = BIOMES[activeQuest.biome];
    questIcon.textContent = b.icon;
    questText.textContent = `${b.name}: ${activeQuest.current} / ${activeQuest.target}`;
    questPill.hidden = false;
  }

  // =========================================================================
  // LOGICA DE PLASARE & SCOR
  // =========================================================================
  function evaluatePlacement(q, r, tile) {
    let neighbors = 0;
    let matches = 0;
    const matchedEdges = [];

    for (let i = 0; i < 6; i += 1) {
      const d = DIRS[i];
      const nt = board.get(keyOf(q + d.q, r + d.r));
      if (!nt) continue;
      neighbors += 1;
      const opp = (i + 3) % 6;
      if (nt.edges[opp] === tile.edges[i]) {
        matches += 1;
        matchedEdges.push(i);
      }
    }

    const isPerfect = neighbors >= 2 && matches === neighbors;
    return { neighbors, matches, matchedEdges, isPerfect };
  }

  function rotateCurrentTile() {
    if (gameOver || !currentTile) return;
    const e = currentTile.edges;
    currentTile.edges = [e[5], e[0], e[1], e[2], e[3], e[4]];
    targetAngle += Math.PI / 3;
    sfxRotate();
    drawPreviews();
  }

  function placeTileAt(q, r) {
    if (gameOver || !currentTile) return;
    const k = keyOf(q, r);
    if (board.has(k)) return;
    const valid = getValidSlots();
    if (!valid.has(k)) return;

    const result = evaluatePlacement(q, r, currentTile);
    board.set(k, {
      q,
      r,
      edges: [...currentTile.edges],
      seed: currentTile.seed,
      placedAt: performance.now(),
    });

    const wp = hexToWorld(q, r);
    let gained = 10 + result.matches * 15;
    if (result.isPerfect) {
      gained += 80;
      tilesLeft += 1;
      perfects += 1;
      spawnBurst(wp.x, wp.y, '#f5c75d', 20);
      addFloatingText(wp.x, wp.y - 24, `Perfect! +${gained}  (+1 piesă)`, '#a76f0b');
    } else if (result.matches > 0) {
      spawnBurst(wp.x, wp.y, '#7ac992', 8 + result.matches * 2);
      addFloatingText(wp.x, wp.y - 20, `+${gained}`, '#2d5c45');
    } else {
      addFloatingText(wp.x, wp.y - 18, `+${gained}`, '#556e64');
    }

    score += gained;
    tilesLeft -= 1;
    sfxPlace(result.matches, result.isPerfect);

    // Verifică obiectivul activ
    if (activeQuest) {
      activeQuest.current = largestBiomeEdgeCount(activeQuest.biome);
      if (activeQuest.current >= activeQuest.target) {
        questsDone += 1;
        tilesLeft += 5;
        score += 120;
        sfxQuest();
        showToast(`${BIOMES[activeQuest.biome].icon} Obiectiv îndeplinit! +5 piese, +120 pct`);
        spawnBurst(wp.x, wp.y, '#ffdf7e', 26);
        spawnQuest();
      } else {
        updateQuestUI();
      }
    }

    if (score > bestScore) {
      bestScore = score;
      saveBest(bestScore);
    }

    // Avansează stiva
    currentTile = nextTile;
    nextTile = generateTile();
    previewAngle = 0;
    targetAngle = 0;
    selectedSlot = null;
    placeBtn.disabled = true;

    updateHUD();
    drawPreviews();

    if (tilesLeft <= 0) {
      triggerGameOver();
    }
  }

  function triggerGameOver() {
    gameOver = true;
    finalScore.textContent = String(score);
    finalBest.textContent = String(bestScore);
    finalPerfects.textContent = String(perfects);
    finalQuests.textContent = String(questsDone);
    endModal.hidden = false;
  }

  function resetGame() {
    board.clear();
    particles = [];
    floatingTexts = [];
    score = 0;
    tilesLeft = 20;
    perfects = 0;
    questsDone = 0;
    gameOver = false;
    camX = 0;
    camY = 0;
    zoom = 1;
    targetZoom = 1;
    hoverSlot = null;
    selectedSlot = null;
    placeBtn.disabled = true;
    endModal.hidden = true;

    // Piesa de start (sat primitor în centru)
    board.set(keyOf(0, 0), {
      q: 0,
      r: 0,
      edges: ['meadow', 'field', 'meadow', 'forest', 'meadow', 'village'],
      seed: 42,
      placedAt: performance.now(),
    });

    currentTile = generateTile();
    nextTile = generateTile();
    spawnQuest();
    updateHUD();
    drawPreviews();
  }

  function updateHUD() {
    scoreVal.textContent = String(score);
    bestVal.textContent = String(bestScore);
    tilesLeftBadge.textContent = String(tilesLeft);
  }

  function loadBest() {
    try {
      return Number(localStorage.getItem(BEST_KEY) || 0) || 0;
    } catch {
      return 0;
    }
  }

  function saveBest(val) {
    try {
      localStorage.setItem(BEST_KEY, String(val));
    } catch {
      // ignora
    }
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  }

  // =========================================================================
  // PARTICULE & TEXT PLUTITOR
  // =========================================================================
  function spawnBurst(wx, wy, color, count) {
    for (let i = 0; i < count; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const spd = 28 + Math.random() * 68;
      particles.push({
        x: wx,
        y: wy,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 14,
        life: 0.6 + Math.random() * 0.45,
        maxLife: 1.05,
        r: 2.5 + Math.random() * 3.5,
        color,
      });
    }
  }

  function addFloatingText(wx, wy, text, color) {
    floatingTexts.push({ x: wx, y: wy, text, color, life: 1.25, maxLife: 1.25 });
  }

  // =========================================================================
  // RANDARE HEX & DETALII COZY
  // =========================================================================
  function seeded(seed, offset) {
    const x = Math.sin(seed * 12.9898 + offset * 78.233) * 43758.5453;
    return x - Math.floor(x);
  }

  function hexPath(c, cx, cy, r) {
    c.beginPath();
    for (let i = 0; i < 6; i += 1) {
      const a = (Math.PI / 3) * i;
      const vx = cx + Math.cos(a) * r;
      const vy = cy + Math.sin(a) * r;
      if (i === 0) c.moveTo(vx, vy);
      else c.lineTo(vx, vy);
    }
    c.closePath();
  }

  function drawBiomeDetail(c, biome, cx, cy, r, edgeIndex, seed) {
    const midA = (Math.PI / 3) * (edgeIndex + 0.5);
    const dist = r * 0.56;
    const dx = cx + Math.cos(midA) * dist;
    const dy = cy + Math.sin(midA) * dist;

    if (biome === 'forest') {
      // 2 brazi mici stratificați
      for (let t = 0; t < 2; t += 1) {
        const ox = (seeded(seed, edgeIndex * 5 + t) - 0.5) * r * 0.28;
        const oy = (seeded(seed, edgeIndex * 5 + t + 11) - 0.5) * r * 0.22;
        const tx = dx + ox;
        const ty = dy + oy;
        const s = r * (0.14 + seeded(seed, edgeIndex + t * 7) * 0.05);
        // umbră
        c.fillStyle = 'rgba(20, 44, 24, 0.25)';
        c.beginPath();
        c.ellipse(tx + 2, ty + s * 0.55, s * 0.65, s * 0.3, 0, 0, Math.PI * 2);
        c.fill();
        // coroană
        c.fillStyle = t === 0 ? '#2f6b3a' : '#3d7d47';
        c.beginPath();
        c.moveTo(tx, ty - s * 1.15);
        c.lineTo(tx - s * 0.72, ty + s * 0.45);
        c.lineTo(tx + s * 0.72, ty + s * 0.45);
        c.closePath();
        c.fill();
        c.fillStyle = '#5da363';
        c.beginPath();
        c.moveTo(tx, ty - s * 1.15);
        c.lineTo(tx - s * 0.42, ty - s * 0.2);
        c.lineTo(tx + s * 0.42, ty - s * 0.2);
        c.closePath();
        c.fill();
      }
    } else if (biome === 'village') {
      // Căsuță simpatică cu acoperiș roșu/teracotă
      const hs = r * 0.17;
      c.fillStyle = 'rgba(40, 26, 14, 0.22)';
      c.fillRect(dx - hs * 0.6 + 2, dy - hs * 0.1 + 3, hs * 1.2, hs * 0.8);
      c.fillStyle = '#f8f0e0';
      c.fillRect(dx - hs * 0.6, dy - hs * 0.2, hs * 1.2, hs * 0.85);
      c.fillStyle = seeded(seed, edgeIndex) > 0.4 ? '#c45b47' : '#b24b3a';
      c.beginPath();
      c.moveTo(dx - hs * 0.82, dy - hs * 0.16);
      c.lineTo(dx, dy - hs * 0.92);
      c.lineTo(dx + hs * 0.82, dy - hs * 0.16);
      c.closePath();
      c.fill();
      c.fillStyle = '#6c4d35';
      c.fillRect(dx - hs * 0.16, dy + hs * 0.2, hs * 0.32, hs * 0.45);
    } else if (biome === 'field') {
      // Brazde aurii de grâu
      c.strokeStyle = 'rgba(173, 129, 32, 0.55)';
      c.lineWidth = Math.max(1.2, r * 0.032);
      for (let l = -1; l <= 1; l += 1) {
        const px = dx + Math.cos(midA + Math.PI / 2) * (l * r * 0.09);
        const py = dy + Math.sin(midA + Math.PI / 2) * (l * r * 0.09);
        c.beginPath();
        c.moveTo(px - Math.cos(midA) * r * 0.14, py - Math.sin(midA) * r * 0.14);
        c.lineTo(px + Math.cos(midA) * r * 0.14, py + Math.sin(midA) * r * 0.14);
        c.stroke();
      }
    } else if (biome === 'water') {
      // Valuri luminoase pe râu
      c.strokeStyle = 'rgba(235, 249, 255, 0.68)';
      c.lineWidth = Math.max(1.3, r * 0.03);
      c.lineCap = 'round';
      const wLen = r * 0.16;
      c.beginPath();
      c.moveTo(dx - wLen * 0.6, dy - 2);
      c.quadraticCurveTo(dx, dy - 6, dx + wLen * 0.6, dy - 2);
      c.stroke();
      c.beginPath();
      c.moveTo(dx - wLen * 0.4, dy + 4);
      c.quadraticCurveTo(dx + 2, dy + 1, dx + wLen * 0.5, dy + 4);
      c.stroke();
    } else if (biome === 'meadow') {
      // Floricele discrete
      const fx = dx + (seeded(seed, edgeIndex + 2) - 0.5) * r * 0.2;
      const fy = dy + (seeded(seed, edgeIndex + 9) - 0.5) * r * 0.2;
      c.fillStyle = seeded(seed, edgeIndex + 4) > 0.5 ? '#fff8da' : '#f7d1d8';
      c.beginPath();
      c.arc(fx, fy, Math.max(1.5, r * 0.036), 0, Math.PI * 2);
      c.fill();
    }
  }

  function drawTile(c, cx, cy, r, tile, opts = {}) {
    const { alpha = 1, angle = 0, depth = HEX_DEPTH, scale = 1 } = opts;
    const drawR = r * scale;

    c.save();
    c.globalAlpha = alpha;
    c.translate(cx, cy);
    if (angle) c.rotate(angle);

    // 3D rim/bază (sub hexagon)
    if (depth > 0) {
      c.fillStyle = 'rgba(30, 52, 42, 0.16)';
      hexPath(c, 0, depth * scale + 3, drawR * 0.99);
      c.fill();

      c.fillStyle = '#9aa899';
      hexPath(c, 0, depth * scale, drawR);
      c.fill();
    }

    // Clip pe fața hexagonului
    c.save();
    hexPath(c, 0, 0, drawR);
    c.clip();

    // 6 triunghiuri / sectoare către centru (fiecare corespunde laturii i)
    for (let i = 0; i < 6; i += 1) {
      const a1 = (Math.PI / 3) * i;
      const a2 = (Math.PI / 3) * (i + 1);
      const b = BIOMES[tile.edges[i]];
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(Math.cos(a1) * (drawR + 1.5), Math.sin(a1) * (drawR + 1.5));
      c.lineTo(Math.cos(a2) * (drawR + 1.5), Math.sin(a2) * (drawR + 1.5));
      c.closePath();
      c.fillStyle = b.color;
      c.fill();
    }

    // Mic blend central cald
    const counts = {};
    tile.edges.forEach((e) => {
      counts[e] = (counts[e] || 0) + 1;
    });
    const dominant = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0];
    c.fillStyle = BIOMES[dominant].color;
    c.beginPath();
    c.arc(0, 0, drawR * 0.28, 0, Math.PI * 2);
    c.fill();

    // Detalii ilustrate pe fiecare latură
    for (let i = 0; i < 6; i += 1) {
      drawBiomeDetail(c, tile.edges[i], 0, 0, drawR, i, tile.seed);
    }

    c.restore();

    // Contur subtil luminos
    hexPath(c, 0, 0, drawR);
    c.strokeStyle = 'rgba(255, 253, 245, 0.75)';
    c.lineWidth = Math.max(1.2, drawR * 0.032);
    c.stroke();

    c.restore();
  }

  function drawPreviews() {
    curCtx.clearRect(0, 0, currentCanvas.width, currentCanvas.height);
    nextCtx.clearRect(0, 0, nextCanvas.width, nextCanvas.height);
    if (currentTile) {
      drawTile(curCtx, currentCanvas.width / 2, currentCanvas.height / 2 - 2, 44, currentTile, {
        depth: 6,
      });
    }
    if (nextTile) {
      drawTile(nextCtx, nextCanvas.width / 2, nextCanvas.height / 2 - 1, 27, nextTile, {
        depth: 4,
        alpha: 0.9,
      });
    }
  }

  // =========================================================================
  // BUCLA PRINCIPALĂ DE RANDARE
  // =========================================================================
  let lastFrame = performance.now();

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(canvas.clientWidth * dpr);
    canvas.height = Math.floor(canvas.clientHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function render(now) {
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;

    // Interpolare lină zoom & rotație
    zoom += (targetZoom - zoom) * Math.min(1, dt * 10);
    previewAngle += (targetAngle - previewAngle) * Math.min(1, dt * 14);

    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    ctx.clearRect(0, 0, w, h);

    // Transformare cameră
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale(zoom, zoom);
    ctx.translate(-camX, -camY);

    const validSlots = getValidSlots();

    // 1. Sloturi valide goale (contur discret)
    validSlots.forEach((slot) => {
      const wp = hexToWorld(slot.q, slot.r);
      const isActive =
        (selectedSlot && selectedSlot.q === slot.q && selectedSlot.r === slot.r) ||
        (!isTouchDevice && hoverSlot && hoverSlot.q === slot.q && hoverSlot.r === slot.r);
      hexPath(ctx, wp.x, wp.y, HEX_R * 0.92);
      ctx.fillStyle = isActive ? 'rgba(63, 115, 89, 0.14)' : 'rgba(255, 253, 248, 0.34)';
      ctx.fill();
      ctx.setLineDash(isActive ? [] : [5, 5]);
      ctx.strokeStyle = isActive ? 'rgba(63, 115, 89, 0.72)' : 'rgba(63, 115, 89, 0.28)';
      ctx.lineWidth = isActive ? 2.4 : 1.4;
      ctx.stroke();
      ctx.setLineDash([]);
    });

    // 2. Piesele așezate (sortate după Y pentru suprapunerea 3D corectă)
    const sortedTiles = Array.from(board.values()).sort((a, b) => {
      return hexToWorld(a.q, a.r).y - hexToWorld(b.q, b.r).y;
    });

    sortedTiles.forEach((tile) => {
      const wp = hexToWorld(tile.q, tile.r);
      const age = (now - tile.placedAt) / 1000;
      const pop = age < 0.25 ? 0.85 + 0.15 * Math.sin((age / 0.25) * (Math.PI / 2)) : 1;
      drawTile(ctx, wp.x, wp.y, HEX_R, tile, { scale: pop });
    });

    // 3. Preview piesă curentă pe slotul activ
    const previewTarget = isTouchDevice ? selectedSlot : hoverSlot;
    if (!gameOver && currentTile && previewTarget && validSlots.has(keyOf(previewTarget.q, previewTarget.r))) {
      const wp = hexToWorld(previewTarget.q, previewTarget.r);
      const evalRes = evaluatePlacement(previewTarget.q, previewTarget.r, currentTile);

      drawTile(ctx, wp.x, wp.y, HEX_R, currentTile, {
        alpha: 0.78,
        angle: previewAngle - targetAngle,
        depth: 5,
      });

      // Puncte verzi/aurii pe laturile care se potrivesc!
      evalRes.matchedEdges.forEach((edgeIdx) => {
        const a = (Math.PI / 3) * (edgeIdx + 0.5);
        const mx = wp.x + Math.cos(a) * (HEX_R * 0.86);
        const my = wp.y + Math.sin(a) * (HEX_R * 0.86);
        ctx.beginPath();
        ctx.arc(mx, my, evalRes.isPerfect ? 7 : 5.5, 0, Math.PI * 2);
        ctx.fillStyle = evalRes.isPerfect ? '#f7ca59' : '#65c982';
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
      });

      if (evalRes.isPerfect) {
        hexPath(ctx, wp.x, wp.y, HEX_R * 1.03);
        ctx.strokeStyle = 'rgba(247, 202, 89, 0.88)';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
    }

    // 4. Particule
    particles = particles.filter((p) => {
      p.life -= dt;
      if (p.life <= 0) return false;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 45 * dt;
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      return true;
    });

    // 5. Texte plutitoare (+scor / Perfect!)
    floatingTexts = floatingTexts.filter((ft) => {
      ft.life -= dt;
      if (ft.life <= 0) return false;
      ft.y -= 28 * dt;
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.font = '800 15px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(255,253,248,0.92)';
      ctx.lineWidth = 4;
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.globalAlpha = 1;
      return true;
    });

    ctx.restore();
    requestAnimationFrame(render);
  }

  // =========================================================================
  // CONTROALE INPUT
  // =========================================================================
  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') isTouchDevice = true;
    if (e.button === 2) {
      rotateCurrentTile();
      return;
    }
    isDragging = true;
    dragMoved = false;
    pointerDownX = e.clientX;
    pointerDownY = e.clientY;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    canvas.classList.add('is-dragging');
  });

  window.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    if (isDragging) {
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      if (Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY) > 6) {
        dragMoved = true;
      }
      if (dragMoved) {
        camX -= dx / zoom;
        camY -= dy / zoom;
      }
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
    } else if (e.pointerType === 'mouse') {
      const wp = screenToWorld(e.clientX - rect.left, e.clientY - rect.top);
      const hex = worldToHex(wp.x, wp.y);
      const valid = getValidSlots();
      hoverSlot = valid.has(keyOf(hex.q, hex.r)) ? hex : null;
    }
  });

  window.addEventListener('pointerup', (e) => {
    if (!isDragging) return;
    isDragging = false;
    canvas.classList.remove('is-dragging');

    if (!dragMoved && e.button === 0 && !gameOver) {
      const rect = canvas.getBoundingClientRect();
      const wp = screenToWorld(e.clientX - rect.left, e.clientY - rect.top);
      const hex = worldToHex(wp.x, wp.y);
      const k = keyOf(hex.q, hex.r);
      const valid = getValidSlots();

      if (valid.has(k)) {
        if (isTouchDevice) {
          if (selectedSlot && selectedSlot.q === hex.q && selectedSlot.r === hex.r) {
            placeTileAt(hex.q, hex.r);
          } else {
            selectedSlot = hex;
            placeBtn.disabled = false;
          }
        } else {
          placeTileAt(hex.q, hex.r);
        }
      }
    }
  });

  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      const factor = e.deltaY > 0 ? 0.9 : 1.1;
      targetZoom = Math.max(0.55, Math.min(1.65, targetZoom * factor));
    },
    { passive: false }
  );

  window.addEventListener('keydown', (e) => {
    if (e.key === 'r' || e.key === 'R' || e.key === ' ') {
      e.preventDefault();
      rotateCurrentTile();
    } else if (e.key === 'c' || e.key === 'C') {
      camX = 0;
      camY = 0;
      targetZoom = 1;
    }
  });

  rotateBtn.addEventListener('click', rotateCurrentTile);
  currentPreviewWrap.addEventListener('click', rotateCurrentTile);

  placeBtn.addEventListener('click', () => {
    if (selectedSlot) placeTileAt(selectedSlot.q, selectedSlot.r);
  });

  sfxBtn.addEventListener('click', () => {
    sfxEnabled = !sfxEnabled;
    sfxBtn.setAttribute('aria-pressed', sfxEnabled ? 'true' : 'false');
    sfxBtn.textContent = sfxEnabled ? '🔊' : '🔇';
  });

  musicBtn.addEventListener('click', toggleMusic);

  centerBtn.addEventListener('click', () => {
    camX = 0;
    camY = 0;
    targetZoom = 1;
  });

  replayBtn.addEventListener('click', resetGame);

  // PWA Install
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    installBtn.hidden = false;
  });

  installBtn.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    installBtn.hidden = true;
  });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  window.addEventListener('resize', resize);

  // Init
  resize();
  resetGame();
  requestAnimationFrame(render);
})();
