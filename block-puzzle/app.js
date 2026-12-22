(() => {
  'use strict';

  const SIZE = 8;
  const BEST_KEY = 'pn_block_puzzle_best_v1';
  const TIMER_SECONDS = 180; // 3 minute studiate pentru reducerea poftei

  const COLORS = [
    '#78d6c6', // teal
    '#f6a77d', // coral-warm
    '#5ad19f', // emerald
    '#7aa7f6', // sky
    '#e9c46a', // amber
    '#c792ea', // lavender
  ];

  // Forme echilibrate (distractive & fair)
  const SHAPES = [
    [[1]],
    [[1, 1]],
    [[1], [1]],
    [[1, 1, 1]],
    [[1], [1], [1]],
    [[1, 1, 1, 1]],
    [[1], [1], [1], [1]],
    [[1, 1, 1, 1, 1]],
    [[1], [1], [1], [1], [1]],
    [[1, 1], [1, 1]],
    [[1, 1, 1], [1, 1, 1], [1, 1, 1]],
    [[1, 0], [1, 1]],
    [[0, 1], [1, 1]],
    [[1, 1], [1, 0]],
    [[1, 1], [0, 1]],
    [[1, 0, 0], [1, 1, 1]],
    [[0, 0, 1], [1, 1, 1]],
    [[1, 1, 1], [1, 0, 0]],
    [[1, 1, 1], [0, 0, 1]],
    [[1, 1, 1], [0, 1, 0]],
    [[0, 1, 0], [1, 1, 1]],
    [[1, 1, 0], [0, 1, 1]],
    [[0, 1, 1], [1, 1, 0]],
    [[1, 1, 1], [1, 1, 1]],
    [[1, 1], [1, 1], [1, 1]],
  ];

  const state = {
    grid: [],
    tray: [null, null, null],
    score: 0,
    best: Number(localStorage.getItem(BEST_KEY) || 0),
    linesCleared: 0,
    combo: 0,
    maxCombo: 1,
    soundOn: true,
    selectedSlot: null,
    draggingSlot: null,
    hoverPos: null,
    timerLeft: TIMER_SECONDS,
    timerRunning: false,
    timerId: null,
    deferredInstall: null,
  };

  const el = {
    board: document.getElementById('board'),
    tray: document.getElementById('tray'),
    scoreVal: document.getElementById('scoreVal'),
    bestVal: document.getElementById('bestVal'),
    comboHint: document.getElementById('comboHint'),
    floatLayer: document.getElementById('floatLayer'),
    dragGhost: document.getElementById('dragGhost'),
    soundBtn: document.getElementById('soundBtn'),
    musicBtn: document.getElementById('musicBtn'),
    newGameBtn: document.getElementById('newGameBtn'),
    installBtn: document.getElementById('installBtn'),
    timerToggleBtn: document.getElementById('timerToggleBtn'),
    timerLabel: document.getElementById('timerLabel'),
    timerDoneBanner: document.getElementById('timerDoneBanner'),
    closeTimerBanner: document.getElementById('closeTimerBanner'),
    gameOverModal: document.getElementById('gameOverModal'),
    overScore: document.getElementById('overScore'),
    overBest: document.getElementById('overBest'),
    overLines: document.getElementById('overLines'),
    overCombo: document.getElementById('overCombo'),
    overSubtitle: document.getElementById('overSubtitle'),
    rematchBtn: document.getElementById('rematchBtn'),
    toast: document.getElementById('toast'),
  };

  let cells = [];
  let audioCtx = null;

  function playTone(freq, duration = 0.08, type = 'sine', vol = 0.08) {
    if (!state.soundOn) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(vol, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch {
      // silent
    }
  }

  function playClearSound(count) {
    const base = 360 + Math.min(state.combo, 6) * 55;
    playTone(base, 0.14, 'triangle', 0.09);
    setTimeout(() => playTone(base * 1.25, 0.18, 'sine', 0.08), 55);
    if (count >= 2) {
      setTimeout(() => playTone(base * 1.5, 0.24, 'sine', 0.09), 110);
    }
  }

  let toastTimer = null;
  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.toast.hidden = true; }, 2800);
  }

  function spawnFloatText(text) {
    const node = document.createElement('div');
    node.className = 'float-pop';
    node.textContent = text;
    el.floatLayer.appendChild(node);
    setTimeout(() => node.remove(), 920);
  }

  function buildBoardDom() {
    el.board.textContent = '';
    cells = [];
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const div = document.createElement('div');
        div.className = 'cell';
        div.dataset.r = String(r);
        div.dataset.c = String(c);
        div.addEventListener('click', () => handleCellTap(r, c));
        el.board.appendChild(div);
        cells.push(div);
      }
    }
  }

  function randomPiece() {
    const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    return { shape, color };
  }

  function refillTray() {
    state.tray = [randomPiece(), randomPiece(), randomPiece()];
    state.selectedSlot = null;
  }

  function canPlace(piece, row, col) {
    if (!piece) return false;
    const { shape } = piece;
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (!shape[r][c]) continue;
        const nr = row + r;
        const nc = col + c;
        if (nr < 0 || nr >= SIZE || nc < 0 || nc >= SIZE) return false;
        if (state.grid[nr][nc]) return false;
      }
    }
    return true;
  }

  function canPieceFitAnywhere(piece) {
    if (!piece) return false;
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (canPlace(piece, r, c)) return true;
      }
    }
    return false;
  }

  function getClearingLinesIfPlaced(piece, row, col) {
    const sim = state.grid.map((line) => line.slice());
    for (let r = 0; r < piece.shape.length; r++) {
      for (let c = 0; c < piece.shape[r].length; c++) {
        if (piece.shape[r][c]) sim[row + r][col + c] = piece.color;
      }
    }
    const rows = [];
    const cols = [];
    for (let r = 0; r < SIZE; r++) {
      if (sim[r].every(Boolean)) rows.push(r);
    }
    for (let c = 0; c < SIZE; c++) {
      let full = true;
      for (let r = 0; r < SIZE; r++) {
        if (!sim[r][c]) { full = false; break; }
      }
      if (full) cols.push(c);
    }
    return { rows, cols };
  }

  function renderBoard(preview = null) {
    const previewSet = new Set();
    const clearRowSet = new Set();
    const clearColSet = new Set();
    let previewColor = '';

    if (preview && canPlace(preview.piece, preview.row, preview.col)) {
      previewColor = preview.piece.color;
      const { shape } = preview.piece;
      for (let r = 0; r < shape.length; r++) {
        for (let c = 0; c < shape[r].length; c++) {
          if (shape[r][c]) previewSet.add(`${preview.row + r},${preview.col + c}`);
        }
      }
      const clears = getClearingLinesIfPlaced(preview.piece, preview.row, preview.col);
      clears.rows.forEach((r) => clearRowSet.add(r));
      clears.cols.forEach((c) => clearColSet.add(c));
    }

    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const idx = r * SIZE + c;
        const cell = cells[idx];
        const color = state.grid[r][c];
        cell.classList.remove('filled', 'preview-ok', 'preview-clear');

        const key = `${r},${c}`;
        const isWillClear = clearRowSet.has(r) || clearColSet.has(c);

        if (color) {
          cell.classList.add('filled');
          cell.style.backgroundColor = color;
          if (isWillClear) cell.classList.add('preview-clear');
        } else if (previewSet.has(key)) {
          cell.style.backgroundColor = previewColor;
          cell.classList.add(isWillClear ? 'preview-clear' : 'preview-ok');
        } else {
          cell.style.backgroundColor = '';
        }
      }
    }
  }

  function renderTray() {
    el.tray.textContent = '';
    state.tray.forEach((piece, slotIndex) => {
      const slot = document.createElement('div');
      slot.className = 'tray-slot';
      if (state.selectedSlot === slotIndex) slot.classList.add('is-selected');
      if (state.draggingSlot === slotIndex) slot.classList.add('is-dragging');
      if (!piece) {
        el.tray.appendChild(slot);
        return;
      }

      if (!canPieceFitAnywhere(piece)) slot.classList.add('is-unplayable');

      const mini = document.createElement('div');
      mini.className = 'mini-piece';
      const maxDim = Math.max(piece.shape.length, piece.shape[0].length);
      const cellPx = maxDim >= 5 ? 12 : maxDim === 4 ? 13 : 15;
      mini.style.gridTemplateColumns = `repeat(${piece.shape[0].length}, ${cellPx}px)`;
      for (let r = 0; r < piece.shape.length; r++) {
        for (let c = 0; c < piece.shape[r].length; c++) {
          const box = document.createElement('div');
          box.className = 'mini-cell';
          box.style.width = `${cellPx}px`;
          box.style.height = `${cellPx}px`;
          if (piece.shape[r][c]) {
            box.classList.add('on');
            box.style.backgroundColor = piece.color;
          }
          mini.appendChild(box);
        }
      }
      slot.appendChild(mini);

      slot.addEventListener('pointerdown', (e) => startDrag(e, slotIndex));
      el.tray.appendChild(slot);
    });
  }

  function updateScores() {
    el.scoreVal.textContent = String(state.score);
    if (state.score > state.best) {
      state.best = state.score;
      localStorage.setItem(BEST_KEY, String(state.best));
    }
    el.bestVal.textContent = String(state.best);
  }

  function placePiece(slotIndex, row, col) {
    const piece = state.tray[slotIndex];
    if (!canPlace(piece, row, col)) return false;

    let cellsPlaced = 0;
    for (let r = 0; r < piece.shape.length; r++) {
      for (let c = 0; c < piece.shape[r].length; c++) {
        if (piece.shape[r][c]) {
          state.grid[row + r][col + c] = piece.color;
          cellsPlaced++;
        }
      }
    }

    state.tray[slotIndex] = null;
    state.selectedSlot = null;
    state.score += cellsPlaced;
    playTone(260 + cellsPlaced * 20, 0.06, 'sine', 0.07);

    // Check clears
    const fullRows = [];
    const fullCols = [];
    for (let r = 0; r < SIZE; r++) {
      if (state.grid[r].every(Boolean)) fullRows.push(r);
    }
    for (let c = 0; c < SIZE; c++) {
      let ok = true;
      for (let r = 0; r < SIZE; r++) if (!state.grid[r][c]) { ok = false; break; }
      if (ok) fullCols.push(c);
    }

    const totalLines = fullRows.length + fullCols.length;
    if (totalLines > 0) {
      state.combo += 1;
      state.maxCombo = Math.max(state.maxCombo, state.combo);
      state.linesCleared += totalLines;
      const bonus = totalLines * 10 * totalLines + (state.combo > 1 ? state.combo * 12 : 0);
      state.score += bonus;
      playClearSound(totalLines);

      const label = state.combo > 1
        ? `+${bonus} · COMBO ×${state.combo}!`
        : totalLines > 1
          ? `+${bonus} · ${totalLines} LINII!`
          : `+${bonus}`;
      spawnFloatText(label);
      el.comboHint.textContent = state.combo > 1 ? `Combo ×${state.combo} activ!` : 'Frumos! Continuă!';

      // Mark clearing animation
      const toClear = new Set();
      fullRows.forEach((r) => { for (let c = 0; c < SIZE; c++) toClear.add(`${r},${c}`); });
      fullCols.forEach((c) => { for (let r = 0; r < SIZE; r++) toClear.add(`${r},${c}`); });
      toClear.forEach((key) => {
        const [r, c] = key.split(',').map(Number);
        cells[r * SIZE + c].classList.add('clearing');
      });

      setTimeout(() => {
        toClear.forEach((key) => {
          const [r, c] = key.split(',').map(Number);
          state.grid[r][c] = null;
          cells[r * SIZE + c].classList.remove('clearing');
        });
        renderBoard();
        finishTurn();
      }, 210);
    } else {
      state.combo = 0;
      el.comboHint.textContent = 'Trage o piesă pe tablă';
      renderBoard();
      finishTurn();
    }

    updateScores();
    renderTray();
    return true;
  }

  function finishTurn() {
    if (state.tray.every((p) => !p)) {
      refillTray();
      renderTray();
    }
    const anyFits = state.tray.some((p) => p && canPieceFitAnywhere(p));
    if (!anyFits) {
      openGameOver();
    }
  }

  function openGameOver() {
    el.overScore.textContent = String(state.score);
    el.overBest.textContent = String(state.best);
    el.overLines.textContent = String(state.linesCleared);
    el.overCombo.textContent = `×${state.maxCombo}`;
    el.overSubtitle.textContent =
      state.score === state.best && state.score > 0
        ? 'Nou record personal! Excelent!'
        : 'Nu mai încape nicio piesă pe tablă.';
    el.gameOverModal.hidden = false;
  }

  function handleCellTap(r, c) {
    if (state.selectedSlot === null) return;
    const piece = state.tray[state.selectedSlot];
    if (!piece) return;
    const targetR = r - Math.floor(piece.shape.length / 2);
    const targetC = c - Math.floor(piece.shape[0].length / 2);
    if (!placePiece(state.selectedSlot, targetR, targetC)) {
      placePiece(state.selectedSlot, r, c);
    }
  }

  // Pointer Drag & Drop
  let dragStartX = 0;
  let dragStartY = 0;
  let moved = false;

  function buildDragGhost(piece) {
    const boardRect = el.board.getBoundingClientRect();
    const cellSize = (boardRect.width - 16 - 4 * (SIZE - 1)) / SIZE;
    el.dragGhost.textContent = '';
    el.dragGhost.style.gridTemplateColumns = `repeat(${piece.shape[0].length}, ${cellSize}px)`;
    el.dragGhost.style.gridTemplateRows = `repeat(${piece.shape.length}, ${cellSize}px)`;

    for (let r = 0; r < piece.shape.length; r++) {
      for (let c = 0; c < piece.shape[r].length; c++) {
        const div = document.createElement('div');
        div.className = 'ghost-cell';
        if (piece.shape[r][c]) {
          div.classList.add('on');
          div.style.backgroundColor = piece.color;
        }
        el.dragGhost.appendChild(div);
      }
    }
    el.dragGhost.hidden = false;
  }

  function getDropCoords(clientX, clientY, piece, liftPx) {
    const boardRect = el.board.getBoundingClientRect();
    const pad = 8;
    const gap = 4;
    const cellSize = (boardRect.width - pad * 2 - gap * (SIZE - 1)) / SIZE;
    const step = cellSize + gap;
    const centerX = clientX;
    const centerY = clientY - liftPx;
    const pieceW = piece.shape[0].length * cellSize + (piece.shape[0].length - 1) * gap;
    const pieceH = piece.shape.length * cellSize + (piece.shape.length - 1) * gap;
    const topLeftX = centerX - pieceW / 2;
    const topLeftY = centerY - pieceH / 2;
    const col = Math.round((topLeftX - (boardRect.left + pad)) / step);
    const row = Math.round((topLeftY - (boardRect.top + pad)) / step);
    return { row, col };
  }

  function startDrag(e, slotIndex) {
    const piece = state.tray[slotIndex];
    if (!piece) return;
    e.preventDefault();
    state.draggingSlot = slotIndex;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    moved = false;
    const liftPx = e.pointerType === 'touch' ? 68 : 10;

    buildDragGhost(piece);
    el.dragGhost.style.left = `${e.clientX}px`;
    el.dragGhost.style.top = `${e.clientY - liftPx}px`;
    renderTray();

    const onMove = (ev) => {
      if (Math.hypot(ev.clientX - dragStartX, ev.clientY - dragStartY) > 6) moved = true;
      el.dragGhost.style.left = `${ev.clientX}px`;
      el.dragGhost.style.top = `${ev.clientY - liftPx}px`;
      const { row, col } = getDropCoords(ev.clientX, ev.clientY, piece, liftPx);
      state.hoverPos = { row, col };
      renderBoard({ piece, row, col });
    };

    const onUp = (ev) => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      el.dragGhost.hidden = true;

      const slot = state.draggingSlot;
      state.draggingSlot = null;

      if (!moved) {
        state.selectedSlot = state.selectedSlot === slot ? null : slot;
        renderBoard();
        renderTray();
        return;
      }

      const { row, col } = getDropCoords(ev.clientX, ev.clientY, piece, liftPx);
      if (!placePiece(slot, row, col)) {
        renderBoard();
        renderTray();
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  }

  // 3-minute anti-craving timer
  function renderTimer() {
    const m = Math.floor(state.timerLeft / 60);
    const s = state.timerLeft % 60;
    el.timerLabel.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    el.timerToggleBtn.classList.toggle('is-running', state.timerRunning);
  }

  function toggleTimer() {
    if (state.timerRunning) {
      clearInterval(state.timerId);
      state.timerRunning = false;
      renderTimer();
      return;
    }
    if (state.timerLeft <= 0) state.timerLeft = TIMER_SECONDS;
    el.timerDoneBanner.hidden = true;
    state.timerRunning = true;
    renderTimer();
    state.timerId = setInterval(() => {
      state.timerLeft = Math.max(0, state.timerLeft - 1);
      renderTimer();
      if (state.timerLeft === 0) {
        clearInterval(state.timerId);
        state.timerRunning = false;
        renderTimer();
        playTone(520, 0.25, 'sine', 0.1);
        setTimeout(() => playTone(660, 0.35, 'sine', 0.1), 160);
        el.timerDoneBanner.hidden = false;
      }
    }, 1000);
  }

  function newGame() {
    state.grid = Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
    state.score = 0;
    state.linesCleared = 0;
    state.combo = 0;
    state.maxCombo = 1;
    state.selectedSlot = null;
    el.gameOverModal.hidden = true;
    el.comboHint.textContent = 'Trage o piesă pe tablă';
    refillTray();
    updateScores();
    renderBoard();
    renderTray();
  }

  // Controls & PWA
  let musicAudio = null;
  let musicOn = false;
  let musicFadeId = null;

  function fadeMusic(audio, target, onDone) {
    if (musicFadeId) clearInterval(musicFadeId);
    const step = 0.04;
    musicFadeId = setInterval(() => {
      const diff = target - audio.volume;
      if (Math.abs(diff) <= step) {
        audio.volume = target;
        clearInterval(musicFadeId);
        musicFadeId = null;
        if (onDone) onDone();
        return;
      }
      audio.volume = Math.max(0, Math.min(1, audio.volume + Math.sign(diff) * step));
    }, 60);
  }

  el.musicBtn.addEventListener('click', () => {
    if (!musicAudio) {
      musicAudio = new Audio('../prezentari/panica-puls/audio/calm.mp3');
      musicAudio.loop = true;
      musicAudio.preload = 'none';
      musicAudio.volume = 0;
    }
    if (!musicOn) {
      musicOn = true;
      el.musicBtn.classList.add('is-ready');
      el.musicBtn.setAttribute('aria-pressed', 'true');
      el.musicBtn.textContent = '🎶';
      musicAudio.play().then(() => {
        fadeMusic(musicAudio, 0.36);
      }).catch(() => {
        musicOn = false;
        el.musicBtn.classList.remove('is-ready');
        el.musicBtn.setAttribute('aria-pressed', 'false');
        el.musicBtn.textContent = '🎵';
        showToast('Nu am putut porni melodia. Încearcă din nou.');
      });
    } else {
      musicOn = false;
      el.musicBtn.classList.remove('is-ready');
      el.musicBtn.setAttribute('aria-pressed', 'false');
      el.musicBtn.textContent = '🎵';
      fadeMusic(musicAudio, 0, () => {
        if (!musicOn) musicAudio.pause();
      });
    }
  });

  el.soundBtn.addEventListener('click', () => {
    state.soundOn = !state.soundOn;
    el.soundBtn.textContent = state.soundOn ? '🔊' : '🔇';
  });
  el.newGameBtn.addEventListener('click', newGame);
  el.rematchBtn.addEventListener('click', newGame);
  el.timerToggleBtn.addEventListener('click', toggleTimer);
  el.closeTimerBanner.addEventListener('click', () => { el.timerDoneBanner.hidden = true; });

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    state.deferredInstall = e;
    el.installBtn.classList.add('is-ready');
  });

  el.installBtn.addEventListener('click', async () => {
    if (state.deferredInstall) {
      state.deferredInstall.prompt();
      await state.deferredInstall.userChoice;
      state.deferredInstall = null;
      el.installBtn.classList.remove('is-ready');
      return;
    }
    showToast('Pe telefon: deschide meniul browserului → „Adaugă pe ecranul principal”.');
  });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  buildBoardDom();
  newGame();
  renderTimer();
})();
