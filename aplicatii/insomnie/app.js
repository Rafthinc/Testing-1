(() => {
  'use strict';

  const TOTAL_SLIDES = 7;
  const PARK_KEY = 'pn_insomnie_parked_v1';

  const THOUGHTS = [
    {
      fear: '„Dacă nu adorm acum, mâine sunt terminat(ă).”',
      calm: 'O noapte mai slabă e obositoare, nu o catastrofă. Am mai trecut prin zile cu somn puțin și m-am descurcat.',
    },
    {
      fear: '„Iar o să fiu treaz(ă) toată noaptea.”',
      calm: 'Nu pot ști cum va fi restul nopții. Deocamdată îmi las corpul să se odihnească.',
    },
    {
      fear: '„Trebuie neapărat să adorm ACUM!”',
      calm: 'Somnul nu se forțează. Chiar și odihna liniștită cu ochii închiși îmi reface o parte din energie.',
    },
    {
      fear: '„Ceva nu e în regulă cu mine dacă nu pot dormi.”',
      calm: 'Aproape toți oamenii trec prin perioade cu insomnie în stres sau schimbări. Nu sunt singur(ă) în asta.',
    },
  ];

  const BODY_ZONES = [
    { id: 'brow', label: 'Frunte & ochi', cue: 'Dezleagă sprâncenele' },
    { id: 'jaw', label: 'Maxilar', cue: 'Descleștează dinții' },
    { id: 'shoulders', label: 'Umeri & gât', cue: 'Lasă-i să cadă jos' },
    { id: 'hands', label: 'Mâini & abdomen', cue: 'Relaxează palmele' },
  ];

  const RHYTHMS = [
    {
      name: '4-2-6',
      phases: [
        { key: 'inhale', label: 'INSPIRĂ', seconds: 4, hint: 'Încet, pe nas' },
        { key: 'hold', label: 'MENȚINE', seconds: 2, hint: 'Fără efort' },
        { key: 'exhale', label: 'EXPIRĂ', seconds: 6, hint: 'Lung, pe gură' },
      ],
    },
    {
      name: '4-7-8',
      phases: [
        { key: 'inhale', label: 'INSPIRĂ', seconds: 4, hint: 'Ușor, pe nas' },
        { key: 'hold', label: 'MENȚINE', seconds: 7, hint: 'Calm, relaxat' },
        { key: 'exhale', label: 'EXPIRĂ', seconds: 8, hint: 'Foarte lent' },
      ],
    },
  ];

  let slideIndex = 0;
  let rhythmIdx = 0;
  let breathRunning = false;
  let breathTimerId = null;
  let breathPhaseIdx = 0;
  let breathSec = 4;

  let musicAudio = null;
  let musicOn = false;
  let fadeTimerId = null;
  let deferredInstall = null;

  const el = {
    dots: document.getElementById('progressDots'),
    musicBtn: document.getElementById('musicBtn'),
    musicIcon: document.getElementById('musicIcon'),
    musicLabel: document.getElementById('musicLabel'),
    thoughtCards: document.getElementById('thoughtCards'),
    breathCircle: document.getElementById('breathCircle'),
    breathCount: document.getElementById('breathCount'),
    breathLabel: document.getElementById('breathLabel'),
    breathHint: document.getElementById('breathHint'),
    breathBtn: document.getElementById('breathBtn'),
    rhythmBtn: document.getElementById('rhythmBtn'),
    bodyZones: document.getElementById('bodyZones'),
    parkInput: document.getElementById('parkInput'),
    parkSaveBtn: document.getElementById('parkSaveBtn'),
    parkClearBtn: document.getElementById('parkClearBtn'),
    parkStatus: document.getElementById('parkStatus'),
    installBtn: document.getElementById('installBtn'),
    prevBtn: document.getElementById('prevBtn'),
    nextBtn: document.getElementById('nextBtn'),
    stepLabel: document.getElementById('stepLabel'),
    toast: document.getElementById('toast'),
  };

  let toastTimer = null;
  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.toast.hidden = true; }, 3200);
  }

  // Progress dots
  const dotEls = [];
  for (let i = 0; i < TOTAL_SLIDES; i++) {
    const d = document.createElement('span');
    d.className = 'progress-dot';
    el.dots.appendChild(d);
    dotEls.push(d);
  }

  function renderSlide() {
    document.querySelectorAll('.slide').forEach((sec) => {
      const idx = Number(sec.getAttribute('data-slide'));
      const active = idx === slideIndex;
      sec.hidden = !active;
      sec.classList.toggle('is-active', active);
    });
    dotEls.forEach((d, idx) => d.classList.toggle('is-active', idx <= slideIndex));
    el.stepLabel.textContent = `${slideIndex + 1} / ${TOTAL_SLIDES}`;
    el.prevBtn.disabled = slideIndex === 0;
    el.nextBtn.textContent = slideIndex === TOTAL_SLIDES - 1 ? 'Înapoi la început' : 'Continuă →';
    if (slideIndex !== 3 && breathRunning) stopBreathing();
  }

  function nextSlide() {
    slideIndex = slideIndex < TOTAL_SLIDES - 1 ? slideIndex + 1 : 0;
    renderSlide();
  }

  function prevSlide() {
    slideIndex = Math.max(0, slideIndex - 1);
    renderSlide();
  }

  // Shared ambient music (lazy-loaded)
  function fadeVolume(audio, target, onDone) {
    if (fadeTimerId) clearInterval(fadeTimerId);
    const step = 0.035;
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
    }, 65);
  }

  el.musicBtn.addEventListener('click', () => {
    if (!musicAudio) {
      musicAudio = new Audio('../../prezentari/panica-puls/audio/calm.mp3');
      musicAudio.loop = true;
      musicAudio.preload = 'none';
      musicAudio.volume = 0;
    }

    if (!musicOn) {
      musicOn = true;
      el.musicBtn.classList.add('is-on');
      el.musicBtn.setAttribute('aria-pressed', 'true');
      el.musicIcon.textContent = '🔊';
      el.musicLabel.textContent = 'Muzică ON';
      musicAudio.play().then(() => {
        fadeVolume(musicAudio, 0.38);
      }).catch(() => {
        musicOn = false;
        el.musicBtn.classList.remove('is-on');
        el.musicBtn.setAttribute('aria-pressed', 'false');
        el.musicIcon.textContent = '🎵';
        el.musicLabel.textContent = 'Muzică calmă';
        showToast('Nu am putut porni melodia. Încearcă din nou.');
      });
    } else {
      musicOn = false;
      el.musicBtn.classList.remove('is-on');
      el.musicBtn.setAttribute('aria-pressed', 'false');
      el.musicIcon.textContent = '🎵';
      el.musicLabel.textContent = 'Muzică calmă';
      fadeVolume(musicAudio, 0, () => {
        if (!musicOn) musicAudio.pause();
      });
    }
  });

  // Tap-to-reframe thought cards (no tables!)
  function buildThoughts() {
    el.thoughtCards.textContent = '';
    THOUGHTS.forEach((t) => {
      let reframed = false;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'thought-card';

      const tag = document.createElement('small');
      tag.textContent = 'Gând de noapte · atinge pentru reformulare';

      const txt = document.createElement('span');
      txt.textContent = t.fear;

      btn.append(tag, txt);
      btn.addEventListener('click', () => {
        reframed = !reframed;
        btn.classList.toggle('is-reframed', reframed);
        tag.textContent = reframed ? 'Perspectivă calmă ✓' : 'Gând de noapte · atinge pentru reformulare';
        txt.textContent = reframed ? t.calm : t.fear;
      });
      el.thoughtCards.appendChild(btn);
    });
  }

  // Body relaxation zones
  function buildBodyZones() {
    el.bodyZones.textContent = '';
    BODY_ZONES.forEach((z) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'zone-btn';

      const title = document.createElement('strong');
      title.style.display = 'block';
      title.textContent = z.label;

      const cue = document.createElement('span');
      cue.textContent = z.cue;

      btn.append(title, cue);
      btn.addEventListener('click', () => {
        btn.classList.toggle('is-done');
        cue.textContent = btn.classList.contains('is-done') ? 'Relaxat ✓' : z.cue;
      });
      el.bodyZones.appendChild(btn);
    });
  }

  // Breathing circle
  function renderBreath() {
    const phase = RHYTHMS[rhythmIdx].phases[breathPhaseIdx];
    el.breathCircle.classList.remove('is-inhale', 'is-hold', 'is-exhale');
    el.breathCircle.classList.add(`is-${phase.key}`);
    el.breathCount.textContent = String(breathSec);
    el.breathLabel.textContent = phase.label;
    el.breathHint.textContent = phase.hint;
  }

  function startBreathing() {
    breathRunning = true;
    breathPhaseIdx = 0;
    breathSec = RHYTHMS[rhythmIdx].phases[0].seconds;
    el.breathBtn.textContent = 'Oprește respirația';
    renderBreath();
    clearInterval(breathTimerId);
    breathTimerId = setInterval(() => {
      breathSec -= 1;
      if (breathSec <= 0) {
        const phases = RHYTHMS[rhythmIdx].phases;
        breathPhaseIdx = (breathPhaseIdx + 1) % phases.length;
        breathSec = phases[breathPhaseIdx].seconds;
      }
      renderBreath();
    }, 1000);
  }

  function stopBreathing() {
    breathRunning = false;
    clearInterval(breathTimerId);
    el.breathCircle.classList.remove('is-inhale', 'is-hold', 'is-exhale');
    el.breathCount.textContent = RHYTHMS[rhythmIdx].name;
    el.breathLabel.textContent = 'RESPIRĂ';
    el.breathHint.textContent = 'Lent, fără efort';
    el.breathBtn.textContent = 'Pornește respirația';
  }

  el.breathBtn.addEventListener('click', () => {
    if (breathRunning) stopBreathing();
    else startBreathing();
  });

  el.rhythmBtn.addEventListener('click', () => {
    rhythmIdx = (rhythmIdx + 1) % RHYTHMS.length;
    el.rhythmBtn.textContent = `Ritm: ${RHYTHMS[rhythmIdx].name}`;
    if (breathRunning) startBreathing();
    else el.breathCount.textContent = RHYTHMS[rhythmIdx].name;
  });

  // Optional 1-line "park thought"
  try {
    const saved = localStorage.getItem(PARK_KEY);
    if (saved) {
      el.parkInput.value = saved;
      el.parkStatus.textContent = 'Gândul este păstrat local pentru mâine dimineață.';
      el.parkStatus.hidden = false;
    }
  } catch {
    // ignore
  }

  el.parkSaveBtn.addEventListener('click', () => {
    const val = el.parkInput.value.trim();
    if (!val) {
      showToast('Nu e obligatoriu să scrii ceva — poți trece mai departe.');
      return;
    }
    try { localStorage.setItem(PARK_KEY, val); } catch { /* ignore */ }
    el.parkStatus.textContent = 'Parcat pentru mâine ✓. Acum poți lăsa mintea liberă.';
    el.parkStatus.hidden = false;
  });

  el.parkClearBtn.addEventListener('click', () => {
    el.parkInput.value = '';
    el.parkStatus.hidden = true;
    try { localStorage.removeItem(PARK_KEY); } catch { /* ignore */ }
  });

  // Navigation
  document.querySelectorAll('.js-next').forEach((btn) => btn.addEventListener('click', nextSlide));
  el.prevBtn.addEventListener('click', prevSlide);
  el.nextBtn.addEventListener('click', nextSlide);

  // PWA install
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstall = e;
  });

  el.installBtn.addEventListener('click', async () => {
    if (deferredInstall) {
      deferredInstall.prompt();
      await deferredInstall.userChoice;
      deferredInstall = null;
      return;
    }
    showToast('Pe telefon: meniul browserului → „Adaugă pe ecranul principal”.');
  });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  buildThoughts();
  buildBodyZones();
  renderSlide();
})();
