// Compiled from src/ui/EndingOverlayView.ts
import { AppConfig } from '../config/AppConfig.js';

export class EndingOverlayView {
  root;
  badgeEl;
  endingsCountEl;
  titleEl;
  summaryEl;
  takeawayEl;
  cravingEl;
  clarityEl;
  calmEl;
  reframeListEl;
  copyBtn;
  replayBtn;
  lastReport = null;
  onReplayCallback = null;

  constructor(elementId) {
    const el = document.getElementById(elementId);
    if (!el) throw new Error(`EndingOverlayView: "#${elementId}" lipsește din DOM.`);
    this.root = el;

    this.badgeEl = this.require('#end-badge');
    this.endingsCountEl = this.require('#end-discovered');
    this.titleEl = this.require('#end-title');
    this.summaryEl = this.require('#end-summary');
    this.takeawayEl = this.require('#end-takeaway');

    this.cravingEl = this.require('#end-craving');
    this.clarityEl = this.require('#end-clarity');
    this.calmEl = this.require('#end-calm');

    this.reframeListEl = this.require('#end-reframe-list');
    this.copyBtn = this.require('#end-copy-btn');
    this.replayBtn = this.require('#end-replay-btn');

    this.populateSpecialistCard();
    this.bindEvents();
  }

  bindReplay(callback) {
    this.onReplayCallback = callback;
  }

  show() {
    this.root.classList.add('active');
    this.root.removeAttribute('aria-hidden');
    this.root.scrollTop = 0;
  }

  hide() {
    this.root.classList.remove('active');
    this.root.setAttribute('aria-hidden', 'true');
  }

  render(report, discoveredCount, totalEndings) {
    this.lastReport = report;

    this.badgeEl.textContent = report.ending.badge;
    this.badgeEl.dataset.tone = report.ending.tone;
    this.endingsCountEl.textContent = `${discoveredCount} / ${totalEndings} finaluri`;
    this.titleEl.textContent = report.ending.title;
    this.summaryEl.textContent = report.ending.summary;
    this.takeawayEl.textContent = report.ending.takeaway;

    this.cravingEl.textContent = `${report.metrics.craving}%`;
    this.clarityEl.textContent = `${report.metrics.clarity}%`;
    this.calmEl.textContent = `${report.metrics.calm}%`;

    this.reframeListEl.replaceChildren();
    if (report.reframes.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'reframe-empty';
      empty.textContent =
        'În această rundă nu ai restructurat încă gândul automat. Reia povestea și testează „Pauza de 60s” sau „Dialogul Socratic”!';
      this.reframeListEl.appendChild(empty);
      return;
    }

    for (const item of report.reframes) {
      const card = document.createElement('div');
      card.className = 'reframe-card';

      const autoP = document.createElement('p');
      autoP.className = 'reframe-auto';
      autoP.textContent = `Gând automat: „${item.automaticThought}”`;

      const dist = document.createElement('span');
      dist.className = 'reframe-distortion';
      dist.textContent = `Tipar: ${item.distortion}`;

      const balP = document.createElement('p');
      balP.className = 'reframe-balanced';
      balP.textContent = `Gând echilibrat: „${item.balancedThought}”`;

      card.append(autoP, dist, balP);
      this.reframeListEl.appendChild(card);
    }
  }

  populateSpecialistCard() {
    const s = AppConfig.specialist;
    this.require('#cta-title').textContent = s.ctaTitle;
    this.require('#cta-body').textContent = s.ctaBody;
    this.require('#cta-name').textContent = s.name;
    this.require('#cta-creds').textContent = s.credentials;

    const book = this.require('#cta-book-link');
    book.textContent = s.bookingLabel;
    book.href = s.bookingUrl;

    const video = this.require('#cta-video-link');
    if (s.videoUrl) {
      video.textContent = s.videoLabel;
      video.href = s.videoUrl;
      video.hidden = false;
    } else {
      video.hidden = true;
    }
  }

  bindEvents() {
    this.replayBtn.addEventListener('click', () => this.onReplayCallback?.());

    this.copyBtn.addEventListener('click', async () => {
      if (!this.lastReport) return;
      const lines = [
        'JURNAL CBT — POFTA DE DULCE DUPĂ MUNCĂ (18:15)',
        `Rezultat: ${this.lastReport.ending.title}`,
        `Principiu cheie: ${this.lastReport.ending.takeaway}`,
        '',
        ...this.lastReport.reframes.map(
          (r, i) =>
            `${i + 1}. Gând automat: "${r.automaticThought}" -> Alternativă: "${r.balancedThought}"`
        ),
      ];
      try {
        await navigator.clipboard.writeText(lines.join('\n'));
        this.copyBtn.textContent = 'Copiat ✓';
        window.setTimeout(() => {
          this.copyBtn.textContent = 'Copiază jurnalul CBT';
        }, 1800);
      } catch {
        this.copyBtn.textContent = 'Copiere indisponibilă';
      }
    });
  }

  require(selector) {
    const el = this.root.querySelector(selector);
    if (!el) throw new Error(`EndingOverlayView: selector "${selector}" negăsit.`);
    return el;
  }
}
