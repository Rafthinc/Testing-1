/**
 * @fileoverview Controller principal OOP pentru aplicația „Fără Țigări — Ghid Interactiv”.
 * Bazat pe principiile din Bruce S. Liese & Aaron T. Beck (2022).
 * Folosește exclusiv textContent / DOM API pentru siguranță XSS.
 */

import {
  THOUGHT_CATEGORIES,
  SMOKING_THOUGHTS,
  ADA_PRESETS,
  DELAY_DISTRACT_IDEAS,
  CHAIN_TRIGGERS,
  VALUE_OPTIONS,
  REFUSAL_SCRIPTS,
} from '../data/SmokingCatalog.js';

const SHARE_URL = 'https://psihoterapie-nutritie.ro/aplicatii/fumat/';

const DEFAULT_SOCRATIC_QUESTIONS = Object.freeze([
  'Ce dovadă reală ai că acest gând este 100% adevărat?',
  'Cum te vei simți peste 30 de minute dacă acționezi după el vs. dacă aștepți 5 minute?',
  'Ce i-ai spune unui prieten drag care ar avea exact acest gând acum?',
]);

const BREATH_PHASES = Object.freeze([
  { key: 'inhale', label: 'INSPIRĂ', seconds: 4, hint: 'Încet, pe nas' },
  { key: 'hold', label: 'MENȚINE', seconds: 4, hint: 'Relaxează umerii' },
  { key: 'exhale', label: 'EXPIRĂ', seconds: 6, hint: 'Lent, pe gură' },
]);

const URGE_DURATION_SECONDS = 300; // 5 minute

export class AppController {
  /**
   * @param {import('../services/StorageService.js').SmokingStorageService} storageService
   */
  constructor(storageService) {
    this.storage = storageService;
    this.state = this.storage.load();

    this.activeView = 'view-home';
    this.selectedThoughtId = SMOKING_THOUGHTS[1].id; // „Doar o țigară...” implicit
    this.customThoughtMode = false;
    this.activeAdaTab = 'quitPros';
    this.selectedTrigger = CHAIN_TRIGGERS[0];

    // Timere SOS (respirație + val poftă)
    this.breathRunning = false;
    this.breathTimerId = null;
    this.breathPhaseIndex = 0;
    this.breathRemaining = BREATH_PHASES[0].seconds;

    this.urgeRunning = false;
    this.urgeTimerId = null;
    this.urgeRemaining = URGE_DURATION_SECONDS;

    // PWA install prompt
    this.deferredInstallPrompt = null;
    this.toastTimerId = null;

    // Ambient music (shared single MP3, lazy-loaded)
    this.musicAudio = null;
    this.musicOn = false;
    this.fadeTimerId = null;

    this.el = {};
  }

  init() {
    this.cacheElements();
    this.bindNavigation();
    this.bindMusic();
    this.bindInstallAndShare();
    this.bindSos();
    this.bindSocratic();
    this.bindAda();
    this.bindChain();
    this.bindProgress();

    this.renderHomeStats();
    this.renderSosStatic();
    this.renderSocraticPicker();
    this.renderSocraticDetail();
    this.renderAda();
    this.renderChain();
    this.renderProgress();

    this.showView(this.getInitialViewFromUrl());
    this.registerServiceWorker();
  }

  getInitialViewFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const thoughtParam = params.get('thought');
    if (thoughtParam && SMOKING_THOUGHTS.some((t) => t.id === thoughtParam)) {
      this.customThoughtMode = false;
      this.selectedThoughtId = thoughtParam;
      this.renderSocraticPicker();
      this.renderSocraticDetail();
    }

    const viewMap = {
      home: 'view-home',
      sos: 'view-sos',
      socratic: 'view-socratic',
      ada: 'view-ada',
      chain: 'view-chain',
      progress: 'view-progress',
    };
    const requested = (params.get('view') || '').toLowerCase();
    return viewMap[requested] || 'view-home';
  }

  cacheElements() {
    const ids = [
      'toast',
      'btn-install',
      'btn-music',
      'btn-music-icon',
      'btn-music-label',
      'btn-top-back',
      'top-bar-title',
      'home-stat-days',
      'home-stat-saved',
      'home-stat-waves',
      'btn-home-sos',
      // SOS
      'breath-circle',
      'breath-phase-label',
      'breath-phase-count',
      'breath-phase-hint',
      'btn-breath-toggle',
      'urge-timer-display',
      'urge-progress-fill',
      'btn-urge-toggle',
      'btn-urge-reset',
      'sos-checklist',
      'sos-values-list',
      'btn-sos-survived',
      // Socratic
      'thought-picker',
      'custom-thought-wrap',
      'custom-thought-input',
      'socratic-category-badge',
      'socratic-category-hint',
      'socratic-active-text',
      'socratic-tip-box',
      'socratic-strip-box',
      'socratic-strip-result',
      'socratic-questions-list',
      'reframe-suggestions',
      'reframe-input',
      'btn-save-thought-card',
      // ADA
      'ada-summary-text',
      'ada-tabs',
      'ada-panel-title',
      'ada-panel-list',
      'ada-preset-chips',
      'ada-custom-input',
      'btn-ada-add',
      // Chain
      'chain-triggers',
      'chain-custom-trigger',
      'chain-thought-input',
      'chain-urge-range',
      'chain-urge-value',
      'chain-flow-trigger',
      'chain-flow-thought',
      'chain-flow-urge',
      'chain-alt-input',
      'btn-chain-save-delayed',
      'btn-chain-save-smoked',
      'chain-history-list',
      // Progress
      'goal-selector',
      'input-cigs-day',
      'input-pack-price',
      'btn-start-streak',
      'btn-reset-streak',
      'stat-monthly-cost',
      'stat-yearly-cost',
      'stat-streak-days',
      'stat-cigs-avoided',
      'stat-money-saved',
      'stat-waves-count',
      'stat-lapses-count',
      'values-picker',
      'btn-open-ave',
      'ave-panel',
      'ave-note-input',
      'btn-confirm-ave',
      'btn-cancel-ave',
      'refusal-scripts-list',
      'saved-thought-cards',
      'btn-copy-summary',
      'btn-share-app',
    ];
    for (const id of ids) {
      this.el[id] = document.getElementById(id);
    }
  }

  // ------------------------------------------------------------------
  // Navigation & Shared UI
  // ------------------------------------------------------------------

  bindNavigation() {
    document.querySelectorAll('[data-view-target]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-view-target');
        if (target) this.showView(target);
      });
    });

    this.el['btn-top-back']?.addEventListener('click', (e) => {
      if (this.activeView !== 'view-home') {
        e.preventDefault();
        this.showView('view-home');
      }
    });

    this.el['btn-home-sos']?.addEventListener('click', () => {
      this.showView('view-sos');
      if (!this.breathRunning) this.startBreathing();
      if (!this.urgeRunning) this.startUrgeTimer();
    });
  }

  showView(viewId) {
    this.activeView = viewId;
    document.querySelectorAll('.app-view').forEach((section) => {
      const isActive = section.id === viewId;
      section.hidden = !isActive;
      section.classList.toggle('is-active', isActive);
    });

    document.querySelectorAll('.bottom-nav-btn').forEach((btn) => {
      const isCurrent = btn.getAttribute('data-view-target') === viewId;
      btn.classList.toggle('is-active', isCurrent);
      btn.setAttribute('aria-current', isCurrent ? 'page' : 'false');
    });

    const titles = {
      'view-home': 'psihoterapie-nutritie.ro',
      'view-sos': 'SOS Poftă (5 min)',
      'view-socratic': 'Auto-dialog Socratic',
      'view-ada': 'Balanța Avantaje–Dezavantaje',
      'view-chain': 'Lanțul Poftei',
      'view-progress': 'Progres & Scăpări',
    };

    if (this.el['top-bar-title']) {
      this.el['top-bar-title'].textContent = titles[viewId] || 'Fără Țigări';
    }
    if (this.el['btn-top-back']) {
      if (viewId === 'view-home') {
        this.el['btn-top-back'].setAttribute('href', '../../#aplicatii');
        this.el['btn-top-back'].textContent = '← psihoterapie-nutritie.ro';
      } else {
        this.el['btn-top-back'].setAttribute('href', '#acasa');
        this.el['btn-top-back'].textContent = '← Acasă';
      }
    }

    if (viewId !== 'view-sos' && this.breathRunning) {
      this.stopBreathing();
    }

    if (viewId === 'view-home') this.renderHomeStats();
    if (viewId === 'view-sos') this.renderSosValues();
    if (viewId === 'view-progress') this.renderProgress();

    const scrollEl = document.querySelector('.phone-scroll');
    if (scrollEl) scrollEl.scrollTop = 0;
  }

  persist() {
    this.storage.save(this.state);
  }

  showToast(message) {
    const toast = this.el.toast;
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    toast.classList.add('is-visible');
    if (this.toastTimerId) clearTimeout(this.toastTimerId);
    this.toastTimerId = setTimeout(() => {
      toast.classList.remove('is-visible');
      setTimeout(() => {
        toast.hidden = true;
      }, 220);
    }, 2600);
  }

  bindMusic() {
    const btn = this.el['btn-music'];
    const icon = this.el['btn-music-icon'];
    const label = this.el['btn-music-label'];
    if (!btn) return;

    const fadeVolume = (audio, target, onDone) => {
      if (this.fadeTimerId) clearInterval(this.fadeTimerId);
      const step = 0.04;
      this.fadeTimerId = setInterval(() => {
        const diff = target - audio.volume;
        if (Math.abs(diff) <= step) {
          audio.volume = target;
          clearInterval(this.fadeTimerId);
          this.fadeTimerId = null;
          if (onDone) onDone();
          return;
        }
        audio.volume = Math.max(0, Math.min(1, audio.volume + Math.sign(diff) * step));
      }, 60);
    };

    btn.addEventListener('click', () => {
      if (!this.musicAudio) {
        this.musicAudio = new Audio('../../prezentari/panica-puls/audio/calm.mp3');
        this.musicAudio.loop = true;
        this.musicAudio.preload = 'none';
        this.musicAudio.volume = 0;
      }

      if (!this.musicOn) {
        this.musicOn = true;
        btn.classList.add('is-on');
        btn.setAttribute('aria-pressed', 'true');
        if (icon) icon.textContent = '🔊';
        if (label) label.textContent = 'ON';
        this.musicAudio.play().then(() => {
          fadeVolume(this.musicAudio, 0.4);
        }).catch(() => {
          this.musicOn = false;
          btn.classList.remove('is-on');
          btn.setAttribute('aria-pressed', 'false');
          if (icon) icon.textContent = '🎵';
          if (label) label.textContent = 'Muzică';
          this.showToast('Nu am putut porni melodia. Încearcă din nou.');
        });
      } else {
        this.musicOn = false;
        btn.classList.remove('is-on');
        btn.setAttribute('aria-pressed', 'false');
        if (icon) icon.textContent = '🎵';
        if (label) label.textContent = 'Muzică';
        fadeVolume(this.musicAudio, 0, () => {
          if (!this.musicOn) this.musicAudio.pause();
        });
      }
    });
  }

  bindInstallAndShare() {
    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      this.deferredInstallPrompt = event;
      if (this.el['btn-install']) this.el['btn-install'].hidden = false;
    });

    this.el['btn-install']?.addEventListener('click', async () => {
      if (!this.deferredInstallPrompt) return;
      this.deferredInstallPrompt.prompt();
      await this.deferredInstallPrompt.userChoice;
      this.deferredInstallPrompt = null;
      this.el['btn-install'].hidden = true;
    });

    this.el['btn-share-app']?.addEventListener('click', async () => {
      const shareData = {
        title: 'Fără Țigări — Ghid Interactiv',
        text: 'Aplicație gratuită pentru gestionarea poftei de fumat (respirație ghidată, auto-dialog socratic, balanța 2×2).',
        url: SHARE_URL,
      };
      try {
        if (navigator.share) {
          await navigator.share(shareData);
          return;
        }
      } catch {
        // Fallback clipboard
      }
      await this.copyText(SHARE_URL, 'Linkul aplicației a fost copiat.');
    });
  }

  async copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      this.showToast(successMsg);
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand('copy');
        this.showToast(successMsg);
      } catch {
        this.showToast('Nu am putut copia automat.');
      }
      area.remove();
    }
  }

  registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  // ------------------------------------------------------------------
  // HOME
  // ------------------------------------------------------------------

  renderHomeStats() {
    const streak = this.storage.calculateStreakStats(this.state);
    const monthly = this.storage.calculateMonthlySavings(
      this.state.cigarettesPerDay,
      this.state.pricePerPack,
      this.state.cigarettesPerPack
    );

    if (this.el['home-stat-days']) {
      this.el['home-stat-days'].textContent = this.state.quitStartIso
        ? `${streak.days} ${streak.days === 1 ? 'zi' : 'zile'}`
        : '—';
    }
    if (this.el['home-stat-saved']) {
      this.el['home-stat-saved'].textContent = `${monthly} lei/lună`;
    }
    if (this.el['home-stat-waves']) {
      this.el['home-stat-waves'].textContent = String(this.state.cravingsSurvived);
    }
  }

  // ------------------------------------------------------------------
  // SOS POFTĂ (Controlled Breathing + Urge Surfing + Delay & Distract)
  // ------------------------------------------------------------------

  bindSos() {
    this.el['btn-breath-toggle']?.addEventListener('click', () => {
      if (this.breathRunning) {
        this.stopBreathing();
      } else {
        this.startBreathing();
      }
    });

    this.el['btn-urge-toggle']?.addEventListener('click', () => {
      if (this.urgeRunning) {
        this.stopUrgeTimer();
      } else {
        this.startUrgeTimer();
      }
    });

    this.el['btn-urge-reset']?.addEventListener('click', () => {
      this.stopUrgeTimer();
      this.urgeRemaining = URGE_DURATION_SECONDS;
      this.renderUrgeDisplay();
    });

    this.el['btn-sos-survived']?.addEventListener('click', () => {
      this.state.cravingsSurvived += 1;
      this.persist();
      this.renderHomeStats();
      this.renderProgress();
      this.showToast(`Bravo! Ai depășit valul poftei (${this.state.cravingsSurvived} în total).`);
    });
  }

  renderSosStatic() {
    const checklist = this.el['sos-checklist'];
    if (checklist) {
      checklist.textContent = '';
      for (const item of DELAY_DISTRACT_IDEAS) {
        const label = document.createElement('label');
        label.className = 'dd-item';

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.value = item.id;

        const textSpan = document.createElement('span');
        textSpan.className = 'dd-text';
        textSpan.textContent = item.label;

        const tagSpan = document.createElement('span');
        tagSpan.className = 'dd-tag';
        tagSpan.textContent = item.tag;

        label.append(checkbox, textSpan, tagSpan);
        checklist.appendChild(label);
      }
    }
    this.renderSosValues();
    this.renderBreathDisplay();
    this.renderUrgeDisplay();
  }

  renderSosValues() {
    const wrap = this.el['sos-values-list'];
    if (!wrap) return;
    wrap.textContent = '';
    const values = this.state.selectedValues.length
      ? this.state.selectedValues
      : ['Sănătate & respirație liberă'];

    for (const val of values) {
      const chip = document.createElement('span');
      chip.className = 'value-chip is-static';
      chip.textContent = val;
      wrap.appendChild(chip);
    }
  }

  startBreathing() {
    this.breathRunning = true;
    this.breathPhaseIndex = 0;
    this.breathRemaining = BREATH_PHASES[0].seconds;
    this.renderBreathDisplay();
    if (this.el['btn-breath-toggle']) {
      this.el['btn-breath-toggle'].textContent = 'Oprește respirația';
    }
    if (this.breathTimerId) clearInterval(this.breathTimerId);
    this.breathTimerId = setInterval(() => {
      this.breathRemaining -= 1;
      if (this.breathRemaining <= 0) {
        this.breathPhaseIndex = (this.breathPhaseIndex + 1) % BREATH_PHASES.length;
        this.breathRemaining = BREATH_PHASES[this.breathPhaseIndex].seconds;
      }
      this.renderBreathDisplay();
    }, 1000);
  }

  stopBreathing() {
    this.breathRunning = false;
    if (this.breathTimerId) {
      clearInterval(this.breathTimerId);
      this.breathTimerId = null;
    }
    this.el['breath-circle']?.classList.remove('is-inhale', 'is-hold', 'is-exhale');
    if (this.el['btn-breath-toggle']) {
      this.el['btn-breath-toggle'].textContent = 'Pornește respirația 4-4-6';
    }
    if (this.el['breath-phase-label']) this.el['breath-phase-label'].textContent = 'RESPIRĂ';
    if (this.el['breath-phase-count']) this.el['breath-phase-count'].textContent = '4-4-6';
    if (this.el['breath-phase-hint']) this.el['breath-phase-hint'].textContent = 'Apasă pentru a începe';
  }

  renderBreathDisplay() {
    if (!this.breathRunning) return;
    const phase = BREATH_PHASES[this.breathPhaseIndex];
    const circle = this.el['breath-circle'];
    if (circle) {
      circle.classList.remove('is-inhale', 'is-hold', 'is-exhale');
      circle.classList.add(`is-${phase.key}`);
    }
    if (this.el['breath-phase-label']) this.el['breath-phase-label'].textContent = phase.label;
    if (this.el['breath-phase-count']) this.el['breath-phase-count'].textContent = String(this.breathRemaining);
    if (this.el['breath-phase-hint']) this.el['breath-phase-hint'].textContent = phase.hint;
  }

  startUrgeTimer() {
    if (this.urgeRemaining <= 0) this.urgeRemaining = URGE_DURATION_SECONDS;
    this.urgeRunning = true;
    if (this.el['btn-urge-toggle']) this.el['btn-urge-toggle'].textContent = 'Pauză';
    if (this.urgeTimerId) clearInterval(this.urgeTimerId);
    this.urgeTimerId = setInterval(() => {
      this.urgeRemaining = Math.max(0, this.urgeRemaining - 1);
      this.renderUrgeDisplay();
      if (this.urgeRemaining === 0) {
        this.stopUrgeTimer();
        this.showToast('Cele 5 minute au trecut! Observă cât s-a micșorat pofta.');
      }
    }, 1000);
  }

  stopUrgeTimer() {
    this.urgeRunning = false;
    if (this.urgeTimerId) {
      clearInterval(this.urgeTimerId);
      this.urgeTimerId = null;
    }
    if (this.el['btn-urge-toggle']) {
      this.el['btn-urge-toggle'].textContent = this.urgeRemaining === 0 ? 'Reia 5 min' : 'Pornește 5 min';
    }
  }

  renderUrgeDisplay() {
    const mins = Math.floor(this.urgeRemaining / 60);
    const secs = this.urgeRemaining % 60;
    if (this.el['urge-timer-display']) {
      this.el['urge-timer-display'].textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    const pct = ((URGE_DURATION_SECONDS - this.urgeRemaining) / URGE_DURATION_SECONDS) * 100;
    if (this.el['urge-progress-fill']) {
      this.el['urge-progress-fill'].style.width = `${Math.min(100, Math.max(0, pct))}%`;
    }
  }

  // ------------------------------------------------------------------
  // AUTO-DIALOG SOCRATIC (Form 2.1 + Minimizing-Word Strip Trick)
  // ------------------------------------------------------------------

  bindSocratic() {
    this.el['custom-thought-input']?.addEventListener('input', () => {
      if (this.customThoughtMode) this.renderSocraticDetail();
    });

    this.el['btn-save-thought-card']?.addEventListener('click', () => {
      const original = this.getActiveThoughtText();
      const reframe = (this.el['reframe-input']?.value || '').trim();
      if (!original) {
        this.showToast('Scrie sau alege mai întâi un gând automat.');
        return;
      }
      if (!reframe) {
        this.showToast('Notează răspunsul realist sau alege una dintre sugestii.');
        return;
      }
      const thoughtObj = this.customThoughtMode
        ? null
        : SMOKING_THOUGHTS.find((t) => t.id === this.selectedThoughtId);
      const category = thoughtObj ? THOUGHT_CATEGORIES[thoughtObj.category].label : 'Gând personal';

      this.state.thoughtCards.unshift({
        id: `tc-${Date.now()}`,
        date: new Date().toLocaleDateString('ro-RO'),
        original,
        reframe,
        category,
      });
      this.persist();
      if (this.el['reframe-input']) this.el['reframe-input'].value = '';
      this.renderProgress();
      this.showToast('Cardul de gând (Form 2.1) a fost salvat în Progres.');
    });
  }

  getActiveThoughtText() {
    if (this.customThoughtMode) {
      return (this.el['custom-thought-input']?.value || '').trim();
    }
    const found = SMOKING_THOUGHTS.find((t) => t.id === this.selectedThoughtId);
    return found ? found.text : '';
  }

  stripMinimizingWords(text) {
    const regex = /\b(doar|numai|macar|măcar|puțin|putin)\b\s*/gi;
    if (!regex.test(text)) return null;
    const cleaned = text.replace(/\b(doar|numai|macar|măcar|puțin|putin)\b\s*/gi, '').replace(/\s{2,}/g, ' ').trim();
    return cleaned.replace(/^([„"])\s+/, '$1');
  }

  renderSocraticPicker() {
    const wrap = this.el['thought-picker'];
    if (!wrap) return;
    wrap.textContent = '';

    for (const item of SMOKING_THOUGHTS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'thought-pill';
      if (!this.customThoughtMode && this.selectedThoughtId === item.id) {
        btn.classList.add('is-active');
      }
      btn.textContent = item.text;
      btn.addEventListener('click', () => {
        this.customThoughtMode = false;
        this.selectedThoughtId = item.id;
        this.renderSocraticPicker();
        this.renderSocraticDetail();
      });
      wrap.appendChild(btn);
    }

    const customBtn = document.createElement('button');
    customBtn.type = 'button';
    customBtn.className = 'thought-pill is-custom';
    if (this.customThoughtMode) customBtn.classList.add('is-active');
    customBtn.textContent = '+ Alt gând al meu';
    customBtn.addEventListener('click', () => {
      this.customThoughtMode = true;
      this.renderSocraticPicker();
      this.renderSocraticDetail();
      this.el['custom-thought-input']?.focus();
    });
    wrap.appendChild(customBtn);
  }

  renderSocraticDetail() {
    if (this.el['custom-thought-wrap']) {
      this.el['custom-thought-wrap'].hidden = !this.customThoughtMode;
    }

    const thoughtObj = this.customThoughtMode
      ? null
      : SMOKING_THOUGHTS.find((t) => t.id === this.selectedThoughtId);
    const activeText = this.getActiveThoughtText();

    if (thoughtObj) {
      const cat = THOUGHT_CATEGORIES[thoughtObj.category];
      if (this.el['socratic-category-badge']) this.el['socratic-category-badge'].textContent = cat.label;
      if (this.el['socratic-category-hint']) this.el['socratic-category-hint'].textContent = cat.hint;
      if (this.el['socratic-active-text']) this.el['socratic-active-text'].textContent = thoughtObj.text;
      if (this.el['socratic-tip-box']) {
        this.el['socratic-tip-box'].textContent = thoughtObj.shortcutTip;
        this.el['socratic-tip-box'].hidden = false;
      }
    } else {
      if (this.el['socratic-category-badge']) this.el['socratic-category-badge'].textContent = 'Gândul tău (Sistem 1)';
      if (this.el['socratic-category-hint']) this.el['socratic-category-hint'].textContent = 'Analizează-l calm, fără autocritică.';
      if (this.el['socratic-active-text']) {
        this.el['socratic-active-text'].textContent = activeText || 'Scrie gândul care ți-a trecut prin minte…';
      }
      if (this.el['socratic-tip-box']) {
        this.el['socratic-tip-box'].textContent = 'Observă cuvintele de tip „doar”, „nu pot”, „trebuie” sau „totul sau nimic”.';
        this.el['socratic-tip-box'].hidden = false;
      }
    }

    // Truc Liese & Beck p. 105: elimină cuvintele care minimalizează
    const stripped = thoughtObj?.strippedVersion || (activeText ? this.stripMinimizingWords(activeText) : null);
    if (this.el['socratic-strip-box'] && this.el['socratic-strip-result']) {
      if (stripped) {
        this.el['socratic-strip-box'].hidden = false;
        this.el['socratic-strip-result'].textContent = stripped;
      } else {
        this.el['socratic-strip-box'].hidden = true;
      }
    }

    // Întrebări socratice
    const qList = this.el['socratic-questions-list'];
    if (qList) {
      qList.textContent = '';
      const questions = thoughtObj ? thoughtObj.socraticQuestions : DEFAULT_SOCRATIC_QUESTIONS;
      questions.forEach((q, idx) => {
        const block = document.createElement('div');
        block.className = 'socratic-q-item';

        const label = document.createElement('p');
        label.className = 'socratic-q-text';
        label.textContent = `${idx + 1}. ${q}`;

        const area = document.createElement('textarea');
        area.rows = 2;
        area.className = 'app-textarea';
        area.placeholder = 'Răspunsul tău scurt (opțional)...';

        block.append(label, area);
        qList.appendChild(block);
      });
    }

    // Sugestii de reformulare (Sistem 2)
    const refWrap = this.el['reframe-suggestions'];
    if (refWrap) {
      refWrap.textContent = '';
      const suggestions = thoughtObj
        ? thoughtObj.reframeSuggestions
        : [
            'Pot amâna decizia cu 5 minute — impulsul trece și fără să aprind o țigară.',
            'Nu trebuie să rezolv tot azi; aleg ce este mai bine pentru mine acum.',
          ];
      for (const s of suggestions) {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'suggestion-chip';
        chip.textContent = s;
        chip.addEventListener('click', () => {
          if (this.el['reframe-input']) this.el['reframe-input'].value = s;
        });
        refWrap.appendChild(chip);
      }
    }
  }

  // ------------------------------------------------------------------
  // BALANȚA 2×2 (Advantages–Disadvantages Analysis, Form 7.1)
  // ------------------------------------------------------------------

  bindAda() {
    this.el['ada-tabs']?.querySelectorAll('[data-ada-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.getAttribute('data-ada-tab');
        if (!tab) return;
        this.activeAdaTab = tab;
        this.renderAda();
      });
    });

    const addCustom = () => {
      const value = (this.el['ada-custom-input']?.value || '').trim();
      if (!value) return;
      const list = this.state.ada[this.activeAdaTab];
      if (!list.includes(value)) {
        list.push(value);
        this.persist();
      }
      if (this.el['ada-custom-input']) this.el['ada-custom-input'].value = '';
      this.renderAda();
    };

    this.el['btn-ada-add']?.addEventListener('click', addCustom);
    this.el['ada-custom-input']?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addCustom();
      }
    });
  }

  renderAda() {
    const labels = {
      smokePros: 'Avantaje percepute dacă fumez',
      smokeCons: 'Dezavantaje dacă continui să fumez',
      quitPros: 'Avantaje dacă mă las / reduc',
      quitCons: 'Dezavantaje / temeri dacă mă las',
    };

    this.el['ada-tabs']?.querySelectorAll('[data-ada-tab]').forEach((btn) => {
      const key = btn.getAttribute('data-ada-tab');
      const isCurrent = key === this.activeAdaTab;
      btn.classList.toggle('is-active', isCurrent);
      const countEl = btn.querySelector('.ada-count');
      if (countEl && key) countEl.textContent = String(this.state.ada[key]?.length ?? 0);
    });

    if (this.el['ada-panel-title']) {
      this.el['ada-panel-title'].textContent = labels[this.activeAdaTab];
    }

    const listEl = this.el['ada-panel-list'];
    if (listEl) {
      listEl.textContent = '';
      const items = this.state.ada[this.activeAdaTab] || [];
      if (items.length === 0) {
        const empty = document.createElement('p');
        empty.className = 'muted-empty';
        empty.textContent = 'Nu ai adăugat încă niciun motiv în această căsuță.';
        listEl.appendChild(empty);
      } else {
        items.forEach((text, index) => {
          const row = document.createElement('div');
          row.className = 'ada-row';

          const span = document.createElement('span');
          span.textContent = text;

          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.className = 'icon-del-btn';
          delBtn.setAttribute('aria-label', 'Șterge');
          delBtn.textContent = '×';
          delBtn.addEventListener('click', () => {
            this.state.ada[this.activeAdaTab].splice(index, 1);
            this.persist();
            this.renderAda();
          });

          row.append(span, delBtn);
          listEl.appendChild(row);
        });
      }
    }

    // Preset chips
    const presetWrap = this.el['ada-preset-chips'];
    if (presetWrap) {
      presetWrap.textContent = '';
      const presets = ADA_PRESETS[this.activeAdaTab] || [];
      const existing = new Set(this.state.ada[this.activeAdaTab] || []);
      for (const p of presets) {
        if (existing.has(p)) continue;
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'preset-chip';
        chip.textContent = `+ ${p}`;
        chip.addEventListener('click', () => {
          this.state.ada[this.activeAdaTab].push(p);
          this.persist();
          this.renderAda();
        });
        presetWrap.appendChild(chip);
      }
    }

    // Balanța generală
    const forChange = this.state.ada.smokeCons.length + this.state.ada.quitPros.length;
    const forSmoke = this.state.ada.smokePros.length + this.state.ada.quitCons.length;
    if (this.el['ada-summary-text']) {
      this.el['ada-summary-text'].textContent =
        forChange > forSmoke
          ? `Pentru schimbare: ${forChange} motive · Pentru fumat / amânare: ${forSmoke} motive. Balanța înclină clar în favoarea sănătății tale.`
          : `Pentru schimbare: ${forChange} motive · Pentru fumat / amânare: ${forSmoke} motive. Adaugă și dezavantajele pe termen lung ca să vezi imaginea completă.`;
    }
  }

  // ------------------------------------------------------------------
  // LANȚUL POFTEI (Functional / Chain Analysis, Fig. 6.2 & 13.1)
  // ------------------------------------------------------------------

  bindChain() {
    this.el['chain-custom-trigger']?.addEventListener('input', () => this.updateChainPreview());
    this.el['chain-thought-input']?.addEventListener('input', () => this.updateChainPreview());
    this.el['chain-urge-range']?.addEventListener('input', () => {
      if (this.el['chain-urge-value']) {
        this.el['chain-urge-value'].textContent = `${this.el['chain-urge-range'].value}/10`;
      }
      this.updateChainPreview();
    });

    this.el['btn-chain-save-delayed']?.addEventListener('click', () => this.saveChainEntry('amânat'));
    this.el['btn-chain-save-smoked']?.addEventListener('click', () => this.saveChainEntry('fumat'));
  }

  saveChainEntry(outcome) {
    const customTrig = (this.el['chain-custom-trigger']?.value || '').trim();
    const trigger = customTrig || this.selectedTrigger;
    const thought = (this.el['chain-thought-input']?.value || '').trim() || '„Doar una, ca să mă liniștesc”';
    const urge = Number(this.el['chain-urge-range']?.value || 7);
    const alternative = (this.el['chain-alt-input']?.value || '').trim() || 'Respirație 4-4-6 & apă rece';

    this.state.chainHistory.unshift({
      id: `ch-${Date.now()}`,
      date: new Date().toLocaleDateString('ro-RO'),
      trigger,
      thought,
      urge,
      choice: alternative,
      outcome,
    });
    if (outcome === 'amânat') this.state.cravingsSurvived += 1;
    this.persist();
    this.renderChain();
    this.renderHomeStats();
    this.renderProgress();
    this.showToast(
      outcome === 'amânat'
        ? 'Excelent! Ai întrerupt lanțul în punctul de alegere.'
        : 'Lanțul a fost salvat fără judecată — acum vezi mai clar declanșatorul.'
    );
  }

  updateChainPreview() {
    const customTrig = (this.el['chain-custom-trigger']?.value || '').trim();
    const trigger = customTrig || this.selectedTrigger;
    const thought = (this.el['chain-thought-input']?.value || '').trim() || '„Doar una acum…”';
    const urge = this.el['chain-urge-range']?.value || '7';

    if (this.el['chain-flow-trigger']) this.el['chain-flow-trigger'].textContent = trigger;
    if (this.el['chain-flow-thought']) this.el['chain-flow-thought'].textContent = thought;
    if (this.el['chain-flow-urge']) this.el['chain-flow-urge'].textContent = `Poftă ${urge}/10`;
  }

  renderChain() {
    const wrap = this.el['chain-triggers'];
    if (wrap) {
      wrap.textContent = '';
      for (const trig of CHAIN_TRIGGERS) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'value-chip';
        if (this.selectedTrigger === trig) btn.classList.add('is-active');
        btn.textContent = trig;
        btn.addEventListener('click', () => {
          this.selectedTrigger = trig;
          if (this.el['chain-custom-trigger']) this.el['chain-custom-trigger'].value = '';
          this.renderChain();
        });
        wrap.appendChild(btn);
      }
    }

    this.updateChainPreview();

    const listEl = this.el['chain-history-list'];
    if (!listEl) return;
    listEl.textContent = '';
    const recent = this.state.chainHistory.slice(0, 5);
    if (recent.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'muted-empty';
      empty.textContent = 'Hărțile tale salvate vor apărea aici ca să observi tiparele recurente.';
      listEl.appendChild(empty);
      return;
    }

    for (const item of recent) {
      const card = document.createElement('div');
      card.className = 'history-card';

      const head = document.createElement('div');
      head.className = 'history-head';
      const title = document.createElement('strong');
      title.textContent = item.trigger;
      const badge = document.createElement('span');
      badge.className = item.outcome === 'amânat' ? 'mini-badge is-good' : 'mini-badge is-warm';
      badge.textContent = item.outcome === 'amânat' ? 'Amânat ✓' : 'Observat';
      head.append(title, badge);

      const meta = document.createElement('p');
      meta.className = 'history-meta';
      meta.textContent = `${item.date} · Poftă ${item.urge}/10 · ${item.thought}`;

      const alt = document.createElement('p');
      alt.className = 'history-alt';
      alt.textContent = `Alternativă: ${item.choice}`;

      card.append(head, meta, alt);
      listEl.appendChild(card);
    }
  }

  // ------------------------------------------------------------------
  // PROGRES, VALORI, AVE & SALVĂRI (Harm Reduction + CM)
  // ------------------------------------------------------------------

  bindProgress() {
    this.el['goal-selector']?.querySelectorAll('[data-goal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const goal = btn.getAttribute('data-goal');
        if (!goal) return;
        this.state.goal = goal;
        this.persist();
        this.renderProgress();
      });
    });

    this.el['input-cigs-day']?.addEventListener('change', () => {
      const val = Math.max(1, Math.min(100, Number(this.el['input-cigs-day'].value) || 15));
      this.state.cigarettesPerDay = val;
      this.persist();
      this.renderProgress();
      this.renderHomeStats();
    });

    this.el['input-pack-price']?.addEventListener('change', () => {
      const val = Math.max(1, Math.min(200, Number(this.el['input-pack-price'].value) || 28));
      this.state.pricePerPack = val;
      this.persist();
      this.renderProgress();
      this.renderHomeStats();
    });

    this.el['btn-start-streak']?.addEventListener('click', () => {
      this.state.quitStartIso = new Date().toISOString();
      this.persist();
      this.renderProgress();
      this.renderHomeStats();
      this.showToast('Contorul a pornit! Fiecare oră fără țigară contează.');
    });

    this.el['btn-reset-streak']?.addEventListener('click', () => {
      this.state.quitStartIso = null;
      this.persist();
      this.renderProgress();
      this.renderHomeStats();
      this.showToast('Contorul a fost oprit. Poți reîncepe oricând ești pregătit(ă).');
    });

    // Panou AVE (scăpare fără autocritică)
    this.el['btn-open-ave']?.addEventListener('click', () => {
      if (this.el['ave-panel']) this.el['ave-panel'].hidden = false;
    });
    this.el['btn-cancel-ave']?.addEventListener('click', () => {
      if (this.el['ave-panel']) this.el['ave-panel'].hidden = true;
    });
    this.el['btn-confirm-ave']?.addEventListener('click', () => {
      this.state.lapsesLearned += 1;
      const note = (this.el['ave-note-input']?.value || '').trim();
      if (note) {
        this.state.chainHistory.unshift({
          id: `ave-${Date.now()}`,
          date: new Date().toLocaleDateString('ro-RO'),
          trigger: 'Scăpare analizată',
          thought: note,
          urge: 8,
          choice: 'O scăpare nu e o recădere totală',
          outcome: 'fumat',
        });
      }
      this.persist();
      if (this.el['ave-note-input']) this.el['ave-note-input'].value = '';
      if (this.el['ave-panel']) this.el['ave-panel'].hidden = true;
      this.renderProgress();
      this.renderChain();
      this.showToast('Bine că te-ai oprit aici. O scăpare e informație, nu un eșec.');
    });

    this.el['btn-copy-summary']?.addEventListener('click', () => {
      const monthly = this.storage.calculateMonthlySavings(
        this.state.cigarettesPerDay,
        this.state.pricePerPack,
        this.state.cigarettesPerPack
      );
      const streak = this.storage.calculateStreakStats(this.state);
      const lines = [
        'Rezumat personal — Fără Țigări (psihoterapie-nutritie.ro)',
        `Obiectiv: ${this.state.goal === 'quit' ? 'Oprire completă' : this.state.goal === 'reduce' ? 'Reducere treptată' : 'Explorare'}`,
        `Consum anterior/actual: ${this.state.cigarettesPerDay} țigări/zi · ${this.state.pricePerPack} lei/pachet (${monthly} lei/lună)`,
        `Zile contorizate: ${streak.days} · Valuri depășite: ${this.state.cravingsSurvived} · Scăpări analizate: ${this.state.lapsesLearned}`,
        `Valori: ${this.state.selectedValues.join(', ') || 'nealese'}`,
        `Carduri de gând salvate: ${this.state.thoughtCards.length}`,
        `Lanțuri salvate: ${this.state.chainHistory.length}`,
      ];
      this.copyText(lines.join('\n'), 'Rezumatul pentru ședință a fost copiat.');
    });
  }

  renderProgress() {
    this.el['goal-selector']?.querySelectorAll('[data-goal]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-goal') === this.state.goal);
    });

    if (this.el['input-cigs-day']) this.el['input-cigs-day'].value = String(this.state.cigarettesPerDay);
    if (this.el['input-pack-price']) this.el['input-pack-price'].value = String(this.state.pricePerPack);

    const monthly = this.storage.calculateMonthlySavings(
      this.state.cigarettesPerDay,
      this.state.pricePerPack,
      this.state.cigarettesPerPack
    );
    const streak = this.storage.calculateStreakStats(this.state);

    if (this.el['stat-monthly-cost']) this.el['stat-monthly-cost'].textContent = `${monthly} lei`;
    if (this.el['stat-yearly-cost']) this.el['stat-yearly-cost'].textContent = `${monthly * 12} lei`;
    if (this.el['stat-streak-days']) this.el['stat-streak-days'].textContent = String(streak.days);
    if (this.el['stat-cigs-avoided']) this.el['stat-cigs-avoided'].textContent = String(streak.cigarettesAvoided);
    if (this.el['stat-money-saved']) this.el['stat-money-saved'].textContent = `${streak.moneySaved} lei`;
    if (this.el['stat-waves-count']) this.el['stat-waves-count'].textContent = String(this.state.cravingsSurvived);
    if (this.el['stat-lapses-count']) this.el['stat-lapses-count'].textContent = String(this.state.lapsesLearned);

    if (this.el['btn-start-streak']) {
      this.el['btn-start-streak'].hidden = Boolean(this.state.quitStartIso);
    }
    if (this.el['btn-reset-streak']) {
      this.el['btn-reset-streak'].hidden = !this.state.quitStartIso;
    }

    // Valori (max 4)
    const valWrap = this.el['values-picker'];
    if (valWrap) {
      valWrap.textContent = '';
      for (const val of VALUE_OPTIONS) {
        const active = this.state.selectedValues.includes(val);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'value-chip';
        if (active) btn.classList.add('is-active');
        btn.textContent = val;
        btn.addEventListener('click', () => {
          if (active) {
            this.state.selectedValues = this.state.selectedValues.filter((v) => v !== val);
          } else if (this.state.selectedValues.length < 4) {
            this.state.selectedValues.push(val);
          } else {
            this.showToast('Poți alege maximum 4 valori principale.');
            return;
          }
          this.persist();
          this.renderProgress();
          this.renderSosValues();
        });
        valWrap.appendChild(btn);
      }
    }

    // Replici de refuz asertiv
    const refList = this.el['refusal-scripts-list'];
    if (refList) {
      refList.textContent = '';
      for (const script of REFUSAL_SCRIPTS) {
        const row = document.createElement('div');
        row.className = 'script-row';
        const txt = document.createElement('span');
        txt.textContent = script;
        const copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'mini-copy-btn';
        copyBtn.textContent = 'Copiază';
        copyBtn.addEventListener('click', () => this.copyText(script, 'Replica a fost copiată.'));
        row.append(txt, copyBtn);
        refList.appendChild(row);
      }
    }

    // Carduri de gând salvate (Form 2.1)
    const tcWrap = this.el['saved-thought-cards'];
    if (tcWrap) {
      tcWrap.textContent = '';
      if (this.state.thoughtCards.length === 0) {
        const empty = document.createElement('p');
        empty.className = 'muted-empty';
        empty.textContent = 'Salvează primul card în secțiunea „Auto-dialog Socratic”.';
        tcWrap.appendChild(empty);
      } else {
        this.state.thoughtCards.forEach((card, idx) => {
          const box = document.createElement('div');
          box.className = 'history-card';

          const head = document.createElement('div');
          head.className = 'history-head';
          const cat = document.createElement('span');
          cat.className = 'mini-badge is-good';
          cat.textContent = `${card.category} · ${card.date}`;
          const del = document.createElement('button');
          del.type = 'button';
          del.className = 'icon-del-btn';
          del.setAttribute('aria-label', 'Șterge cardul');
          del.textContent = '×';
          del.addEventListener('click', () => {
            this.state.thoughtCards.splice(idx, 1);
            this.persist();
            this.renderProgress();
          });
          head.append(cat, del);

          const orig = document.createElement('p');
          orig.className = 'history-meta';
          orig.textContent = `Gând: ${card.original}`;

          const ref = document.createElement('p');
          ref.className = 'history-alt';
          ref.textContent = `Reformulare: ${card.reframe}`;

          box.append(head, orig, ref);
          tcWrap.appendChild(box);
        });
      }
    }
  }
}
