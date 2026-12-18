// Compiled from src/ui/AppController.ts
import { AppConfig } from '../config/AppConfig.js';
import {
  AWARENESS_EXAMPLES,
  DEMO_VICTOR_ENTRIES,
  EMOTION_MAP,
  EMOTIONS,
} from '../data/ClinicalCatalog.js';
import { AppViewId, EmotionId, ThoughtForm } from '../enums/AppEnums.js';
import { ThoughtEntry } from '../models/ThoughtEntry.js';

export class AppController {
  storage;
  analytics;
  charts;
  pwa;
  exampleIndex = -1;
  exampleAnswered = false;
  recordStep = 1;
  draft;
  useDemoData = false;
  lastSavedEntry = null;

  constructor(storage, analytics, charts, pwa) {
    this.storage = storage;
    this.analytics = analytics;
    this.charts = charts;
    this.pwa = pwa;
    this.draft = this.createEmptyDraft();
  }

  async initialize() {
    this.bindGlobalNavigation();
    this.bindExamplesEvents();
    this.bindRecordWizardEvents();
    this.bindJournalEvents();
    this.renderEmotionPicker();
    this.updateHomeJournalBadge();
    this.showView(AppViewId.HOME);

    const installBtn = document.getElementById('pwa-install-btn');
    await this.pwa.init(
      () => {
        if (installBtn) installBtn.hidden = false;
      },
      () => {
        if (installBtn) installBtn.hidden = true;
      }
    );

    installBtn?.addEventListener('click', () => {
      void this.pwa.promptInstall();
    });
  }

  showView(viewId) {
    const views = [AppViewId.HOME, AppViewId.EXAMPLES, AppViewId.RECORD, AppViewId.JOURNAL];
    for (const id of views) {
      const el = document.getElementById(id);
      if (!el) continue;
      const isTarget = id === viewId;
      el.classList.toggle('active', isTarget);
      if (isTarget) {
        el.removeAttribute('aria-hidden');
        el.scrollTop = 0;
      } else {
        el.setAttribute('aria-hidden', 'true');
      }
    }
  }

  updateHomeJournalBadge() {
    const entries = this.storage.getAll();
    const countEl = document.getElementById('home-journal-count');
    if (countEl) {
      countEl.textContent =
        entries.length === 0
          ? 'Grafice & Exemplu demo'
          : `${entries.length} ${entries.length === 1 ? 'înregistrare' : 'înregistrări'} salvate`;
    }
  }

  bindGlobalNavigation() {
    document.getElementById('btn-open-examples')?.addEventListener('click', () => {
      this.exampleIndex = -1;
      this.exampleAnswered = false;
      this.renderExampleScreen();
      this.showView(AppViewId.EXAMPLES);
    });

    document.getElementById('btn-open-record')?.addEventListener('click', () => {
      this.startNewRecord();
    });

    document.getElementById('btn-open-journal')?.addEventListener('click', () => {
      this.openJournalView();
    });

    document.querySelectorAll('.js-go-home').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.updateHomeJournalBadge();
        this.showView(AppViewId.HOME);
      });
    });
  }

  bindExamplesEvents() {
    document.getElementById('ex-next-btn')?.addEventListener('click', () => {
      if (this.exampleIndex < AWARENESS_EXAMPLES.length - 1) {
        this.exampleIndex += 1;
        this.exampleAnswered = false;
        this.renderExampleScreen();
      } else {
        this.startNewRecord();
      }
    });

    document.getElementById('ex-start-record-btn')?.addEventListener('click', () => {
      this.startNewRecord();
    });
  }

  renderExampleScreen() {
    const introCard = document.getElementById('ex-intro-card');
    const caseCard = document.getElementById('ex-case-card');
    const progressText = document.getElementById('ex-progress');
    const nextBtn = document.getElementById('ex-next-btn');
    if (!introCard || !caseCard || !progressText || !nextBtn) return;

    if (this.exampleIndex === -1) {
      introCard.hidden = false;
      caseCard.hidden = true;
      progressText.textContent = 'Introducere';
      nextBtn.textContent = 'Vezi cele 4 exemple ilustrative →';
      nextBtn.hidden = false;
      return;
    }

    introCard.hidden = true;
    caseCard.hidden = false;
    const ex = AWARENESS_EXAMPLES[this.exampleIndex];
    const emotion = EMOTION_MAP.get(ex.emotionId);

    progressText.textContent = `Exemplul ${this.exampleIndex + 1} / ${AWARENESS_EXAMPLES.length}`;

    const img = document.getElementById('ex-img');
    if (img) {
      img.src = ex.imageSrc;
      img.alt = ex.imageAlt;
    }

    const badge = document.getElementById('ex-emotion-badge');
    if (badge && emotion) {
      badge.textContent = emotion.label;
      badge.style.backgroundColor = emotion.softBg;
      badge.style.color = emotion.color;
    }

    this.setText('ex-title', ex.title);
    this.setText('ex-situation', ex.situation);
    this.setText('ex-reaction', ex.characterReaction);
    this.setText('ex-beck-theme', ex.beckThemeLabel);
    this.setText('ex-question', ex.questionPrompt);

    const feedbackBox = document.getElementById('ex-feedback');
    if (feedbackBox) {
      feedbackBox.hidden = true;
      feedbackBox.className = 'feedback-box';
    }

    const optionsHost = document.getElementById('ex-options');
    if (optionsHost) {
      optionsHost.replaceChildren();
      ex.options.forEach((opt) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'quiz-opt-btn';
        btn.textContent = opt.text;
        btn.addEventListener('click', () => {
          if (this.exampleAnswered) return;
          this.exampleAnswered = true;

          optionsHost.querySelectorAll('.quiz-opt-btn').forEach((b, idx) => {
            b.disabled = true;
            if (ex.options[idx].isCorrect) b.classList.add('is-correct');
            else if (b === btn) b.classList.add('is-wrong');
          });

          if (feedbackBox) {
            feedbackBox.hidden = false;
            feedbackBox.classList.add(opt.isCorrect ? 'is-correct' : 'is-info');
            this.setText('ex-feedback-text', opt.feedback);
            this.setText('ex-takeaway-text', ex.takeaway);
          }

          nextBtn.hidden = false;
          nextBtn.textContent =
            this.exampleIndex < AWARENESS_EXAMPLES.length - 1
              ? 'Următorul exemplu →'
              : 'Acum înregistrează un gând de-al tău →';
        });
        optionsHost.appendChild(btn);
      });
    }

    nextBtn.hidden = true;
  }

  createEmptyDraft() {
    const defaultEmotion = EMOTION_MAP.get(EmotionId.ANXIETY);
    return {
      emotionId: EmotionId.ANXIETY,
      intensity: 6,
      bodySensations: new Set(),
      situation: '',
      thoughtForm: ThoughtForm.WORDS,
      selectedQuestion: defaultEmotion.guidedQuestions[0],
      automaticThought: '',
      selectedBehaviors: new Set(),
      customBehavior: '',
    };
  }

  startNewRecord() {
    this.draft = this.createEmptyDraft();
    this.recordStep = 1;
    this.lastSavedEntry = null;

    const sitInput = document.getElementById('rec-situation');
    const thInput = document.getElementById('rec-thought');
    const behInput = document.getElementById('rec-behavior-custom');
    const slider = document.getElementById('rec-intensity');
    if (sitInput) sitInput.value = '';
    if (thInput) thInput.value = '';
    if (behInput) behInput.value = '';
    if (slider) slider.value = '6';

    this.renderRecordStep();
    this.showView(AppViewId.RECORD);
  }

  renderEmotionPicker() {
    const primaryHost = document.getElementById('emotions-primary');
    const socialHost = document.getElementById('emotions-social');
    const resourceHost = document.getElementById('emotions-resource');
    if (!primaryHost || !socialHost || !resourceHost) return;

    primaryHost.replaceChildren();
    socialHost.replaceChildren();
    resourceHost.replaceChildren();

    for (const emotion of EMOTIONS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'emotion-chip';
      btn.dataset.emotionId = emotion.id;
      btn.style.setProperty('--em-color', emotion.color);
      btn.style.setProperty('--em-bg', emotion.softBg);

      const title = document.createElement('strong');
      title.textContent = emotion.shortLabel;

      const theme = document.createElement('span');
      theme.textContent = emotion.beckTheme;

      btn.append(title, theme);
      btn.addEventListener('click', () => {
        this.draft.emotionId = emotion.id;
        this.draft.bodySensations.clear();
        this.draft.selectedBehaviors.clear();
        this.draft.selectedQuestion = emotion.guidedQuestions[0];
        this.syncEmotionSelectionUI();
      });

      if (emotion.group === 'primary') primaryHost.appendChild(btn);
      else if (emotion.group === 'social') socialHost.appendChild(btn);
      else resourceHost.appendChild(btn);
    }
  }

  syncEmotionSelectionUI() {
    const emotion = EMOTION_MAP.get(this.draft.emotionId);
    document.querySelectorAll('.emotion-chip').forEach((el) => {
      el.classList.toggle('is-selected', el.dataset.emotionId === this.draft.emotionId);
    });

    this.setText('rec-intensity-val', `${this.draft.intensity} / 10`);

    const sensHost = document.getElementById('rec-sensations');
    if (sensHost) {
      sensHost.replaceChildren();
      for (const s of emotion.bodySensations) {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = `mini-chip ${this.draft.bodySensations.has(s) ? 'is-selected' : ''}`;
        chip.textContent = s;
        chip.addEventListener('click', () => {
          if (this.draft.bodySensations.has(s)) this.draft.bodySensations.delete(s);
          else this.draft.bodySensations.add(s);
          chip.classList.toggle('is-selected');
        });
        sensHost.appendChild(chip);
      }
    }
  }

  renderRecordStep() {
    const emotion = EMOTION_MAP.get(this.draft.emotionId);
    const progressFill = document.getElementById('rec-progress-fill');
    const stepLabel = document.getElementById('rec-step-label');
    const prevBtn = document.getElementById('rec-prev-btn');
    const nextBtn = document.getElementById('rec-next-btn');
    const navBar = document.getElementById('rec-nav-bar');

    for (let s = 1; s <= 5; s += 1) {
      const panel = document.getElementById(`rec-step-${s}`);
      if (panel) panel.hidden = s !== this.recordStep;
    }

    if (progressFill) progressFill.style.width = `${Math.min(100, (this.recordStep / 4) * 100)}%`;
    if (stepLabel) {
      stepLabel.textContent =
        this.recordStep <= 4 ? `Pasul ${this.recordStep} din 4` : 'Înregistrare salvată ✓';
    }

    if (navBar) navBar.hidden = this.recordStep === 5;
    if (prevBtn) prevBtn.disabled = this.recordStep <= 1;

    if (this.recordStep === 1) {
      this.syncEmotionSelectionUI();
      if (nextBtn) nextBtn.textContent = 'Continuă la situație →';
    } else if (this.recordStep === 2) {
      this.setText('rec-step2-emotion', `${emotion.label} (${this.draft.intensity}/10)`);
      if (nextBtn) nextBtn.textContent = 'Identifică gândul automat →';
    } else if (this.recordStep === 3) {
      this.setText('rec-step3-theme', `${emotion.label} • Tema: ${emotion.beckTheme}`);
      this.renderGuidedQuestions(emotion.guidedQuestions);
      if (nextBtn) nextBtn.textContent = 'Continuă la comportament →';
    } else if (this.recordStep === 4) {
      this.renderBehaviorChips(emotion.quickBehaviors);
      if (nextBtn) nextBtn.textContent = 'Salvează în jurnal ✓';
    } else if (this.recordStep === 5 && this.lastSavedEntry) {
      this.renderSavedAbcCard(this.lastSavedEntry);
    }
  }

  renderGuidedQuestions(questions) {
    const host = document.getElementById('rec-guided-questions');
    if (!host) return;
    host.replaceChildren();

    for (const q of questions) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `question-pill ${this.draft.selectedQuestion === q ? 'is-selected' : ''}`;
      btn.textContent = q;
      btn.addEventListener('click', () => {
        this.draft.selectedQuestion = q;
        host.querySelectorAll('.question-pill').forEach((el) => el.classList.remove('is-selected'));
        btn.classList.add('is-selected');
        document.getElementById('rec-thought')?.focus();
      });
      host.appendChild(btn);
    }
  }

  renderBehaviorChips(behaviors) {
    const host = document.getElementById('rec-behavior-chips');
    if (!host) return;
    host.replaceChildren();

    for (const b of behaviors) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `mini-chip ${this.draft.selectedBehaviors.has(b) ? 'is-selected' : ''}`;
      btn.textContent = b;
      btn.addEventListener('click', () => {
        if (this.draft.selectedBehaviors.has(b)) this.draft.selectedBehaviors.delete(b);
        else this.draft.selectedBehaviors.add(b);
        btn.classList.toggle('is-selected');
      });
      host.appendChild(btn);
    }
  }

  renderSavedAbcCard(entry) {
    const emotion = EMOTION_MAP.get(entry.emotionId);
    const badge = document.getElementById('abc-emotion-pill');
    if (badge) {
      badge.textContent = `${emotion.label} • ${entry.intensity}/10`;
      badge.style.backgroundColor = emotion.softBg;
      badge.style.color = emotion.color;
    }
    this.setText('abc-theme', `Tema cognitivă: ${emotion.beckTheme}`);
    this.setText('abc-situation', entry.situation);
    this.setText('abc-thought', `„${entry.automaticThought}”`);
    this.setText('abc-behavior', entry.behavior || 'Nespecificat');
  }

  bindRecordWizardEvents() {
    const slider = document.getElementById('rec-intensity');
    slider?.addEventListener('input', () => {
      this.draft.intensity = Number(slider.value);
      this.setText('rec-intensity-val', `${this.draft.intensity} / 10`);
    });

    document.querySelectorAll('.js-situation-hint').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sitInput = document.getElementById('rec-situation');
        const prefix = btn.getAttribute('data-prefix') ?? '';
        if (sitInput && !sitInput.value.startsWith(prefix)) {
          sitInput.value = `${prefix}${sitInput.value}`;
          sitInput.focus();
        }
      });
    });

    document.querySelectorAll('.js-thought-form').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.draft.thoughtForm = btn.getAttribute('data-form');
        document.querySelectorAll('.js-thought-form').forEach((b) => b.classList.remove('is-selected'));
        btn.classList.add('is-selected');
      });
    });

    document.getElementById('rec-prev-btn')?.addEventListener('click', () => {
      if (this.recordStep > 1) {
        this.recordStep -= 1;
        this.renderRecordStep();
      }
    });

    document.getElementById('rec-next-btn')?.addEventListener('click', () => {
      if (this.recordStep === 2) {
        const sitInput = document.getElementById('rec-situation');
        this.draft.situation = sitInput?.value.trim() ?? '';
        if (!this.draft.situation) {
          this.showToast('Notează în 1 propoziție situația concretă.');
          sitInput?.focus();
          return;
        }
      }

      if (this.recordStep === 3) {
        const thInput = document.getElementById('rec-thought');
        this.draft.automaticThought = thInput?.value.trim() ?? '';
        if (!this.draft.automaticThought) {
          this.showToast('Scrie gândul, imaginea sau amintirea care a apărut.');
          thInput?.focus();
          return;
        }
      }

      if (this.recordStep === 4) {
        const customBeh = document.getElementById('rec-behavior-custom')?.value.trim() ?? '';
        const behaviors = [...this.draft.selectedBehaviors];
        if (customBeh) behaviors.push(customBeh);

        const entry = new ThoughtEntry({
          id: '',
          createdAt: new Date().toISOString(),
          emotionId: this.draft.emotionId,
          intensity: this.draft.intensity,
          bodySensations: Array.from(this.draft.bodySensations),
          situation: this.draft.situation,
          thoughtForm: this.draft.thoughtForm,
          selectedQuestion: this.draft.selectedQuestion,
          automaticThought: this.draft.automaticThought,
          behavior: behaviors.join(', ') || 'Am observat emoția fără să reacționez impulsiv',
        });

        this.storage.add(entry);
        this.lastSavedEntry = entry;
        this.useDemoData = false;
        this.recordStep = 5;
        this.renderRecordStep();
        this.updateHomeJournalBadge();
        this.showToast('Înregistrare salvată privat pe dispozitivul tău ✓');
        return;
      }

      this.recordStep += 1;
      this.renderRecordStep();
    });

    document.getElementById('abc-go-journal')?.addEventListener('click', () => {
      this.openJournalView();
    });

    document.getElementById('abc-new-entry')?.addEventListener('click', () => {
      this.startNewRecord();
    });

    document.getElementById('abc-copy-btn')?.addEventListener('click', async () => {
      if (!this.lastSavedEntry) return;
      const text = this.storage.formatSessionReport([this.lastSavedEntry]);
      await this.copyToClipboard(text, 'Cardul A→B→C a fost copiat pentru ședință ✓');
    });
  }

  openJournalView() {
    const saved = this.storage.getAll();
    if (saved.length === 0) this.useDemoData = true;
    this.renderJournalView();
    this.showView(AppViewId.JOURNAL);
  }

  renderJournalView() {
    const saved = this.storage.getAll();
    const isDemo = this.useDemoData && saved.length === 0;
    const source = isDemo ? DEMO_VICTOR_ENTRIES : saved;

    const demoBanner = document.getElementById('journal-demo-banner');
    if (demoBanner) demoBanner.hidden = !isDemo;

    const stats = this.analytics.compute(source);

    this.setText('stat-total', String(stats.totalEntries));
    this.setText('stat-range', stats.totalEntries > 0 ? `${stats.minIntensity}–${stats.maxIntensity}/10` : '—');
    this.setText('stat-positive', String(stats.positiveMomentsCount));
    this.setText('journal-insight-text', stats.clinicalInsight);

    const timelineHost = document.getElementById('chart-timeline');
    const freqHost = document.getElementById('chart-frequency');
    if (timelineHost) this.charts.renderTimelineChart(timelineHost, source);
    if (freqHost) this.charts.renderFrequencyChart(freqHost, stats.frequencyStats);

    this.renderEntriesList(source, isDemo);
  }

  renderEntriesList(entries, isDemo) {
    const listHost = document.getElementById('journal-entries-list');
    if (!listHost) return;
    listHost.replaceChildren();

    const dateFmt = new Intl.DateTimeFormat('ro-RO', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });

    [...entries].reverse().forEach((entry) => {
      const emotion = EMOTION_MAP.get(entry.emotionId);
      const card = document.createElement('article');
      card.className = 'entry-card';
      card.style.borderLeftColor = emotion?.color ?? '#0f766e';

      const head = document.createElement('div');
      head.className = 'entry-head';

      const pill = document.createElement('span');
      pill.className = 'entry-emotion-pill';
      pill.style.backgroundColor = emotion?.softBg ?? '#e8f7f3';
      pill.style.color = emotion?.color ?? '#0f766e';
      pill.textContent = `${emotion?.shortLabel ?? entry.emotionId} • ${entry.intensity}/10`;

      const date = document.createElement('span');
      date.className = 'entry-date';
      date.textContent = isDemo ? 'Exemplu (Victor)' : dateFmt.format(new Date(entry.createdAt));

      head.append(pill, date);

      const sit = document.createElement('p');
      sit.className = 'entry-sit';
      sit.textContent = `Situație: ${entry.situation}`;

      const th = document.createElement('p');
      th.className = 'entry-thought';
      th.textContent = `„${entry.automaticThought}”`;

      const beh = document.createElement('p');
      beh.className = 'entry-beh';
      beh.textContent = `Reacție: ${entry.behavior}`;

      card.append(head, sit, th, beh);

      if (!isDemo) {
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'entry-delete-btn';
        delBtn.textContent = 'Șterge';
        delBtn.addEventListener('click', () => {
          this.storage.remove(entry.id);
          this.updateHomeJournalBadge();
          this.renderJournalView();
        });
        card.appendChild(delBtn);
      }

      listHost.appendChild(card);
    });
  }

  bindJournalEvents() {
    document.getElementById('journal-add-btn')?.addEventListener('click', () => {
      this.startNewRecord();
    });

    document.getElementById('journal-copy-all')?.addEventListener('click', async () => {
      const saved = this.storage.getAll();
      if (saved.length === 0) {
        this.showToast('Adaugă mai întâi o înregistrare reală pentru a copia raportul.');
        return;
      }
      await this.copyToClipboard(
        this.storage.formatSessionReport(saved),
        'Raportul jurnalului a fost copiat pentru ședință ✓'
      );
    });

    document.getElementById('journal-share-app')?.addEventListener('click', async () => {
      await this.copyToClipboard(AppConfig.shareUrl, 'Link-ul aplicației a fost copiat ✓');
    });
  }

  setText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  async copyToClipboard(text, successMessage) {
    try {
      await navigator.clipboard.writeText(text);
      this.showToast(successMessage);
    } catch {
      window.prompt('Copiază textul:', text);
    }
  }

  showToast(message) {
    const toast = document.getElementById('app-toast');
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    window.setTimeout(() => {
      toast.hidden = true;
    }, 2600);
  }
}
