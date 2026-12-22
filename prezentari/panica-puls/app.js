(() => {
  'use strict';

  const TOTAL_SLIDES = 7;

  const VOICE_SCRIPTS = [
    '„Îți bate inima tare și imediat te sperii? Notează mai întâi cât de speriat ești acum, de la 0 la 10, apoi hai să parcurgem împreună pașii.”',
    '„Pasul 1: oprește verificarea pulsului. Atenția concentrată pe inimă va menține sau va accentua palpitațiile — așa se închide cercul vicios al atacului de panică.”',
    '„Pasul 2: relativizează. Inima poate bate mai repede fiindcă ești speriat, obosit, ai băut energizante sau alcool, ori din cauza unui deficit de magneziu, potasiu sau tiroidă.”',
    '„Pasul 3: calmează corpul. Urmează cercul de respirație abdominală — sau încearcă încordarea musculară scurtă cu ținerea aerului 5 secunde, dacă nu ai contraindicații cardiace.”',
    '„Pasul 4: câteva adevăruri clare — mulți oameni au atacuri de panică, nu a omorât pe nimeni, iar în frica reală apar exact aceleași senzații, doar că atenția e pe exterior.”',
    '„Pasul 5: un mini-quiz rapid. Toate aceste situații pot declanșa palpitații normale — inima își adaptează natural ritmul în fiecare zi.”',
    '„Notează din nou cât de speriat ești acum. Sunt Adrian-Francois Roșu, psihoterapeut și nutriționist. Poți salva această aplicație local pe telefon ca să o ai la îndemână oricând.”',
  ];

  const QUIZ_ITEMS = [
    { id: 'stress', label: 'Stres sau emoție puternică' },
    { id: 'sleep', label: 'Lipsă de somn / oboseală' },
    { id: 'coffee', label: 'Cafea, energizante sau alcool' },
    { id: 'sport', label: 'Efort fizic / urcat scări' },
    { id: 'mineral', label: 'Deficit magneziu / potasiu' },
    { id: 'thyroid', label: 'Dezechilibre tiroidiene' },
  ];

  const BREATH_PHASES = [
    { key: 'inhale', label: 'INSPIRĂ', seconds: 4, hint: 'Umflă ușor abdomenul', freq: 262 },
    { key: 'hold', label: 'MENȚINE', seconds: 2, hint: 'Umerii relaxați', freq: 330 },
    { key: 'exhale', label: 'EXPIRĂ', seconds: 6, hint: 'Lent, pe gură', freq: 220 },
  ];

  let slideIndex = 0;
  let pointerOn = false;
  let deferredInstall = null;

  // Ambient music (lazy-loaded on click, loop, fade-in/out)
  let musicAudio = null;
  let musicOn = false;
  let fadeTimerId = null;

  // Breathing state
  let breathRunning = false;
  let breathTimerId = null;
  let breathPhaseIdx = 0;
  let breathSec = BREATH_PHASES[0].seconds;

  // Fear sliders
  let fearBefore = 7;
  let fearAfter = 4;

  // Quiz state
  const pickedQuiz = new Set();

  const el = {
    stage: document.getElementById('stage'),
    spotlight: document.getElementById('spotlight'),
    dots: document.getElementById('progressDots'),
    musicToggleBtn: document.getElementById('musicToggleBtn'),
    musicPillIcon: document.getElementById('musicPillIcon'),
    musicPillLabel: document.getElementById('musicPillLabel'),
    fearBeforeRange: document.getElementById('fearBeforeRange'),
    fearBeforeVal: document.getElementById('fearBeforeVal'),
    fearAfterRange: document.getElementById('fearAfterRange'),
    fearAfterVal: document.getElementById('fearAfterVal'),
    fearDeltaText: document.getElementById('fearDeltaText'),
    breakCycleBtn: document.getElementById('breakCycleBtn'),
    cycleWrap: document.getElementById('cycleWrap'),
    cycleNote: document.getElementById('cycleNote'),
    scriptText: document.getElementById('scriptText'),
    stepCounter: document.getElementById('stepCounter'),
    stageStepLabel: document.getElementById('stageStepLabel'),
    prevBtn: document.getElementById('prevBtn'),
    nextBtn: document.getElementById('nextBtn'),
    stagePrevBtn: document.getElementById('stagePrevBtn'),
    stageNextBtn: document.getElementById('stageNextBtn'),
    pointerBtn: document.getElementById('pointerBtn'),
    resetBtn: document.getElementById('resetBtn'),
    hideUiBtn: document.getElementById('hideUiBtn'),
    controlsPanel: document.getElementById('controlsPanel'),
    breathCircle: document.getElementById('breathCircle'),
    breathCount: document.getElementById('breathCount'),
    breathLabel: document.getElementById('breathLabel'),
    breathHint: document.getElementById('breathHint'),
    breathToggleBtn: document.getElementById('breathToggleBtn'),
    hold5Btn: document.getElementById('hold5Btn'),
    quizOptions: document.getElementById('quizOptions'),
    checkQuizBtn: document.getElementById('checkQuizBtn'),
    quizFeedback: document.getElementById('quizFeedback'),
    installAppBtn: document.getElementById('installAppBtn'),
    toast: document.getElementById('toast'),
  };

  let toastTimer = null;
  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.toast.hidden = true; }, 3400);
  }

  function fadeVolume(audio, target, onDone) {
    if (fadeTimerId) clearInterval(fadeTimerId);
    const step = 0.04;
    fadeTimerId = setInterval(() => {
      const diff = target - audio.volume;
      if (Math.abs(diff) <= step) {
        audio.volume = target;
        clearInterval(fadeTimerId);
        fadeTimerId = null;
        if (onDone) onDone();
        return;
      }
      audio.volume = Math.max(0, Math.min(1, audio.volume + Math.sign(diff) * step));
    }, 60);
  }

  function toggleMusic() {
    if (!musicAudio) {
      musicAudio = new Audio('./audio/calm.mp3');
      musicAudio.loop = true;
      musicAudio.preload = 'none';
      musicAudio.volume = 0;
    }

    if (!musicOn) {
      musicOn = true;
      el.musicToggleBtn.classList.add('is-on');
      el.musicToggleBtn.setAttribute('aria-pressed', 'true');
      el.musicPillIcon.textContent = '🔊';
      el.musicPillLabel.textContent = 'Muzică ON';
      musicAudio.play().then(() => {
        fadeVolume(musicAudio, 0.42);
      }).catch(() => {
        musicOn = false;
        el.musicToggleBtn.classList.remove('is-on');
        el.musicToggleBtn.setAttribute('aria-pressed', 'false');
        el.musicPillIcon.textContent = '🎵';
        el.musicPillLabel.textContent = 'Muzică';
        showToast('Nu am putut porni melodia. Încearcă din nou.');
      });
    } else {
      musicOn = false;
      el.musicToggleBtn.classList.remove('is-on');
      el.musicToggleBtn.setAttribute('aria-pressed', 'false');
      el.musicPillIcon.textContent = '🎵';
      el.musicPillLabel.textContent = 'Muzică';
      fadeVolume(musicAudio, 0, () => {
        if (!musicOn) musicAudio.pause();
      });
    }
  }

  el.musicToggleBtn.addEventListener('click', toggleMusic);

  // Build progress dots
  const dotEls = [];
  for (let i = 0; i < TOTAL_SLIDES; i++) {
    const d = document.createElement('span');
    d.className = 'progress-dot';
    el.dots.appendChild(d);
    dotEls.push(d);
  }

  // Fear sliders comparison
  function updateFearDelta() {
    el.fearBeforeVal.textContent = `${fearBefore}/10`;
    el.fearAfterVal.textContent = `${fearAfter}/10`;
    const diff = fearBefore - fearAfter;
    if (diff > 0) {
      el.fearDeltaText.textContent = `La început era ${fearBefore}/10 → acum ${fearAfter}/10 (scădere cu ${diff} ${diff === 1 ? 'punct' : 'puncte'}!).`;
    } else if (diff === 0) {
      el.fearDeltaText.textContent = `La început era ${fearBefore}/10 → acum ${fearAfter}/10. Poți repeta respirația încă 1 minut.`;
    } else {
      el.fearDeltaText.textContent = `La început era ${fearBefore}/10 → acum ${fearAfter}/10. E în regulă — revino calm la Pasul 3.`;
    }
  }

  el.fearBeforeRange.addEventListener('input', () => {
    fearBefore = Number(el.fearBeforeRange.value);
    updateFearDelta();
  });

  el.fearAfterRange.addEventListener('input', () => {
    fearAfter = Number(el.fearAfterRange.value);
    updateFearDelta();
  });

  // Cycle break animation
  let cycleBroken = false;
  el.breakCycleBtn.addEventListener('click', () => {
    cycleBroken = !cycleBroken;
    el.cycleWrap.classList.toggle('is-broken', cycleBroken);
    el.breakCycleBtn.textContent = cycleBroken ? 'Arată cercul complet' : 'Unde rupi cercul?';
    el.cycleNote.textContent = cycleBroken
      ? 'Exact aici rupi cercul: oprești verificarea pulsului și eticheta catastrofică — adrenalina scade singură.'
      : 'Apasă pe butonul verde „Unde rupi cercul?” ca să vezi ce oprește reacția.';
  });

  function renderSlide() {
    document.querySelectorAll('.slide').forEach((sec) => {
      const idx = Number(sec.getAttribute('data-slide'));
      const active = idx === slideIndex;
      sec.hidden = !active;
      sec.classList.toggle('is-active', active);
    });
    dotEls.forEach((d, idx) => d.classList.toggle('is-active', idx <= slideIndex));
    el.scriptText.textContent = VOICE_SCRIPTS[slideIndex];
    el.stepCounter.textContent = `Slide ${slideIndex + 1} / ${TOTAL_SLIDES}`;
    el.stageStepLabel.textContent = `${slideIndex + 1} / ${TOTAL_SLIDES}`;
    el.prevBtn.disabled = slideIndex === 0;
    el.stagePrevBtn.disabled = slideIndex === 0;
    el.stageNextBtn.textContent = slideIndex === TOTAL_SLIDES - 1 ? 'Reia ↺' : 'Continuă →';
    el.nextBtn.textContent = slideIndex === TOTAL_SLIDES - 1 ? '↺ Reia (Space)' : 'Următorul (Space) →';

    if (slideIndex !== 3 && breathRunning) stopBreathing();
    if (slideIndex !== 3) stopHold5();
  }

  function nextSlide() {
    slideIndex = slideIndex < TOTAL_SLIDES - 1 ? slideIndex + 1 : 0;
    renderSlide();
  }

  function prevSlide() {
    slideIndex = Math.max(0, slideIndex - 1);
    renderSlide();
  }

  // Breathing timer + gentle chime
  function renderBreath() {
    const p = BREATH_PHASES[breathPhaseIdx];
    el.breathCircle.classList.remove('is-inhale', 'is-hold', 'is-exhale');
    el.breathCircle.classList.add(`is-${p.key}`);
    el.breathCount.textContent = String(breathSec);
    el.breathLabel.textContent = p.label;
    el.breathHint.textContent = p.hint;
  }

  function startBreathing() {
    breathRunning = true;
    breathPhaseIdx = 0;
    breathSec = BREATH_PHASES[0].seconds;
    el.breathToggleBtn.textContent = 'Oprește respirația';
    renderBreath();
    clearInterval(breathTimerId);
    breathTimerId = setInterval(() => {
      breathSec -= 1;
      if (breathSec <= 0) {
        breathPhaseIdx = (breathPhaseIdx + 1) % BREATH_PHASES.length;
        breathSec = BREATH_PHASES[breathPhaseIdx].seconds;
      }
      renderBreath();
    }, 1000);
  }

  function stopBreathing() {
    breathRunning = false;
    clearInterval(breathTimerId);
    el.breathCircle.classList.remove('is-inhale', 'is-hold', 'is-exhale');
    el.breathCount.textContent = '4-2-6';
    el.breathLabel.textContent = 'RESPIRĂ';
    el.breathHint.textContent = 'Abdominal';
    el.breathToggleBtn.textContent = 'Pornește respirația abdominală';
  }

  el.breathToggleBtn.addEventListener('click', () => {
    if (breathRunning) stopBreathing();
    else startBreathing();
  });

  // Mini-timer 5s (încordare musculară + ținerea respirației)
  let hold5Id = null;
  function stopHold5() {
    if (hold5Id) {
      clearInterval(hold5Id);
      hold5Id = null;
    }
    el.hold5Btn.classList.remove('is-running');
    el.hold5Btn.textContent = 'Pornește cronometrul de 5s';
  }

  el.hold5Btn.addEventListener('click', () => {
    if (hold5Id) {
      stopHold5();
      return;
    }
    let left = 5;
    el.hold5Btn.classList.add('is-running');
    el.hold5Btn.textContent = `Încordează & ține aerul: ${left}s`;
    hold5Id = setInterval(() => {
      left -= 1;
      if (left <= 0) {
        clearInterval(hold5Id);
        hold5Id = null;
        el.hold5Btn.textContent = 'Relaxează brusc & expiră lent ✓';
        setTimeout(() => {
          if (!hold5Id) stopHold5();
        }, 3200);
        return;
      }
      el.hold5Btn.textContent = `Încordează & ține aerul: ${left}s`;
    }, 1000);
  });

  // Quiz
  function buildQuiz() {
    el.quizOptions.textContent = '';
    for (const item of QUIZ_ITEMS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-opt';
      btn.dataset.id = item.id;
      btn.textContent = item.label;
      btn.addEventListener('click', () => {
        if (pickedQuiz.has(item.id)) {
          pickedQuiz.delete(item.id);
          btn.classList.remove('is-picked');
        } else {
          pickedQuiz.add(item.id);
          btn.classList.add('is-picked');
        }
      });
      el.quizOptions.appendChild(btn);
    }
  }

  el.checkQuizBtn.addEventListener('click', () => {
    el.quizOptions.querySelectorAll('.quiz-opt').forEach((btn) => {
      btn.classList.add('is-correct');
    });
    const count = pickedQuiz.size;
    el.quizFeedback.textContent =
      `Ai bifat ${count} din ${QUIZ_ITEMS.length} — răspunsul corect este: TOATE 6 pot declanșa palpitații normale! ` +
      'Inima este făcută să își schimbe ritmul în funcție de stres, odihnă, substanțe sau efort.';
    el.quizFeedback.hidden = false;
  });

  // Pointer spotlight
  function togglePointer() {
    pointerOn = !pointerOn;
    el.pointerBtn.innerHTML = `🔦 Pointer luminos (P): <strong>${pointerOn ? 'PORNIT' : 'OPRIT'}</strong>`;
    if (!pointerOn) el.spotlight.hidden = true;
  }

  function toggleUi() {
    el.controlsPanel.hidden = !el.controlsPanel.hidden;
  }

  el.stage.addEventListener('pointermove', (e) => {
    if (!pointerOn) return;
    const rect = el.stage.getBoundingClientRect();
    el.spotlight.style.left = `${e.clientX - rect.left}px`;
    el.spotlight.style.top = `${e.clientY - rect.top}px`;
    el.spotlight.hidden = false;
  });

  el.stage.addEventListener('pointerleave', () => {
    el.spotlight.hidden = true;
  });

  // Navigation buttons
  document.querySelectorAll('.js-next-slide').forEach((btn) => {
    btn.addEventListener('click', nextSlide);
  });
  el.prevBtn.addEventListener('click', prevSlide);
  el.nextBtn.addEventListener('click', nextSlide);
  el.stagePrevBtn.addEventListener('click', prevSlide);
  el.stageNextBtn.addEventListener('click', nextSlide);
  el.pointerBtn.addEventListener('click', togglePointer);
  el.resetBtn.addEventListener('click', () => {
    slideIndex = 0;
    renderSlide();
  });
  el.hideUiBtn.addEventListener('click', toggleUi);

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'ArrowRight') {
      e.preventDefault();
      nextSlide();
    } else if (e.code === 'ArrowLeft') {
      e.preventDefault();
      prevSlide();
    } else if (e.key === 'p' || e.key === 'P') {
      togglePointer();
    } else if (e.key === 'r' || e.key === 'R') {
      slideIndex = 0;
      renderSlide();
    } else if (e.key === 'h' || e.key === 'H') {
      toggleUi();
    }
  });

  // PWA Install + Service Worker
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstall = e;
  });

  el.installAppBtn.addEventListener('click', async () => {
    if (deferredInstall) {
      deferredInstall.prompt();
      await deferredInstall.userChoice;
      deferredInstall = null;
      return;
    }
    showToast('Pe telefon: deschide meniul browserului → „Adaugă pe ecranul principal”.');
  });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  // Panoul de filmare este ascuns pentru utilizatori; apare doar cu ?filmare=1 (sau tasta H)
  if (new URLSearchParams(window.location.search).get('filmare') === '1') {
    el.controlsPanel.hidden = false;
  }

  buildQuiz();
  updateFearDelta();
  renderSlide();
})();
