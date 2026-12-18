/**
 * @fileoverview Ecranul de rezumat final + Protocol copiabil + Card de contact pentru cabinet.
 */

import { AppConfig } from '../config/AppConfig.js';

export class SummaryView {
  /** @type {HTMLElement} */
  #root;
  /** @type {HTMLElement} */
  #endingBadge;
  /** @type {HTMLElement} */
  #endingTitle;
  /** @type {HTMLElement} */
  #endingSummary;
  /** @type {HTMLElement} */
  #endingTakeaway;
  /** @type {HTMLElement} */
  #endingsCounter;
  /** @type {HTMLElement} */
  #finalCraving;
  /** @type {HTMLElement} */
  #finalClarity;
  /** @type {HTMLElement} */
  #finalBalance;
  /** @type {HTMLElement} */
  #protocolList;
  /** @type {HTMLElement} */
  #decisionList;
  /** @type {HTMLButtonElement} */
  #copyBtn;
  /** @type {HTMLButtonElement} */
  #replayBtn;

  /** @type {import('../models/SimulationSummary.js').SimulationSummary | null} */
  #lastSummary = null;
  /** @type {(() => void) | null} */
  #onReplay = null;

  /**
   * @param {string} elementId
   */
  constructor(elementId) {
    const el = document.getElementById(elementId);
    if (!el) throw new Error(`SummaryView: "#${elementId}" lipsește din DOM.`);
    this.#root = el;

    this.#endingBadge = /** @type {HTMLElement} */ (el.querySelector('#summary-ending-badge'));
    this.#endingTitle = /** @type {HTMLElement} */ (el.querySelector('#summary-title'));
    this.#endingSummary = /** @type {HTMLElement} */ (el.querySelector('#summary-text'));
    this.#endingTakeaway = /** @type {HTMLElement} */ (el.querySelector('#summary-takeaway'));
    this.#endingsCounter = /** @type {HTMLElement} */ (el.querySelector('#summary-endings-counter'));
    this.#finalCraving = /** @type {HTMLElement} */ (el.querySelector('#summary-craving'));
    this.#finalClarity = /** @type {HTMLElement} */ (el.querySelector('#summary-clarity'));
    this.#finalBalance = /** @type {HTMLElement} */ (el.querySelector('#summary-balance'));
    this.#protocolList = /** @type {HTMLElement} */ (el.querySelector('#summary-protocol-list'));
    this.#decisionList = /** @type {HTMLElement} */ (el.querySelector('#summary-decision-list'));
    this.#copyBtn = /** @type {HTMLButtonElement} */ (el.querySelector('#copy-protocol-btn'));
    this.#replayBtn = /** @type {HTMLButtonElement} */ (el.querySelector('#replay-sim-btn'));

    this.#populateCabinetCta();
    this.#bindEvents();
  }

  show() {
    this.#root.classList.add('active');
    this.#root.removeAttribute('aria-hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  hide() {
    this.#root.classList.remove('active');
    this.#root.setAttribute('aria-hidden', 'true');
  }

  /**
   * @param {() => void} onReplay
   */
  bindReplay(onReplay) {
    this.#onReplay = onReplay;
  }

  /**
   * @param {import('../models/SimulationSummary.js').SimulationSummary} summary
   * @param {number} discoveredCount
   * @param {number} totalEndings
   */
  render(summary, discoveredCount, totalEndings) {
    this.#lastSummary = summary;
    const ending = summary.endingNode.ending;
    if (!ending) return;

    this.#endingBadge.textContent = ending.badge;
    this.#endingBadge.dataset.tone = ending.tone;
    this.#endingTitle.textContent = ending.title;
    this.#endingSummary.textContent = ending.summary;
    this.#endingTakeaway.textContent = ending.keyTakeaway;
    this.#endingsCounter.textContent = `Finaluri explorate: ${discoveredCount} / ${totalEndings}`;

    this.#finalCraving.textContent = `${summary.finalMeters.craving}%`;
    this.#finalClarity.textContent = `${summary.finalMeters.clarity}%`;
    this.#finalBalance.textContent = `${summary.finalMeters.balance}%`;

    // Pașii protocolului
    this.#protocolList.replaceChildren();
    if (summary.unlockedSteps.length === 0) {
      const li = document.createElement('li');
      li.className = 'protocol-step-item is-empty';
      li.textContent =
        'În această rundă ai observat ciclul automat. Reia scenariul și încearcă „Pauza de 90s (HALT)” sau „Dialogul Socratic” pentru a debloca pașii protocolului.';
      this.#protocolList.appendChild(li);
    } else {
      for (const step of summary.unlockedSteps) {
        const li = document.createElement('li');
        li.className = 'protocol-step-item';

        const title = document.createElement('strong');
        title.textContent = step.title;

        const desc = document.createElement('p');
        desc.textContent = step.description;

        li.append(title, desc);
        this.#protocolList.appendChild(li);
      }
    }

    // Traseul deciziilor
    this.#decisionList.replaceChildren();
    summary.decisionPath.forEach((entry, idx) => {
      const li = document.createElement('li');
      li.className = 'decision-item';

      const head = document.createElement('div');
      head.className = 'decision-head';
      head.textContent = `${idx + 1}. ${entry.actLabel}`;

      const body = document.createElement('p');
      body.textContent = entry.choiceLabel;

      li.append(head, body);

      if (entry.cbtTag) {
        const tag = document.createElement('span');
        tag.className = 'choice-tag';
        tag.textContent = entry.cbtTag;
        li.appendChild(tag);
      }

      this.#decisionList.appendChild(li);
    });
  }

  #populateCabinetCta() {
    const s = AppConfig.specialist;
    const headline = this.#root.querySelector('#cta-headline');
    const desc = this.#root.querySelector('#cta-description');
    const specialistName = this.#root.querySelector('#cta-specialist-name');
    const credentials = this.#root.querySelector('#cta-credentials');
    const bookingLink = /** @type {HTMLAnchorElement | null} */ (this.#root.querySelector('#cta-booking-link'));
    const videoLink = /** @type {HTMLAnchorElement | null} */ (this.#root.querySelector('#cta-video-link'));

    if (headline) headline.textContent = s.ctaHeadline;
    if (desc) desc.textContent = s.ctaDescription;
    if (specialistName) specialistName.textContent = s.name;
    if (credentials) credentials.textContent = s.credentials;

    if (bookingLink) {
      bookingLink.textContent = s.bookingLabel;
      bookingLink.href = s.bookingUrl;
    }

    if (videoLink) {
      if (s.videoUrl) {
        videoLink.textContent = s.videoLabel;
        videoLink.href = s.videoUrl;
        videoLink.hidden = false;
      } else {
        videoLink.hidden = true;
      }
    }
  }

  #bindEvents() {
    this.#replayBtn.addEventListener('click', () => this.#onReplay?.());

    this.#copyBtn.addEventListener('click', async () => {
      if (!this.#lastSummary) return;
      try {
        await navigator.clipboard.writeText(this.#lastSummary.toPlainTextProtocol());
        const original = this.#copyBtn.textContent;
        this.#copyBtn.textContent = 'Protocol copiat ✓';
        window.setTimeout(() => {
          this.#copyBtn.textContent = original;
        }, 2000);
      } catch {
        this.#copyBtn.textContent = 'Copiere indisponibilă';
      }
    });
  }
}
