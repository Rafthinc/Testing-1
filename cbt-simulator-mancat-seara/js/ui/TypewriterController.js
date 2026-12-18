/**
 * @fileoverview Controller pentru efectul de tip Visual Novel (typewriter) în caseta de dialog.
 * Respectă `prefers-reduced-motion` și permite dezvăluirea instant la click/tap.
 */

export class TypewriterController {
  /** @type {HTMLElement} */
  #targetElement;
  /** @type {number} */
  #charsPerSecond;
  /** @type {number | null} */
  #rafId = null;
  /** @type {string} */
  #fullText = '';
  /** @type {boolean} */
  #isTyping = false;
  /** @type {(() => void) | null} */
  #onComplete = null;

  /**
   * @param {HTMLElement} targetElement
   * @param {number} [charsPerSecond=75]
   */
  constructor(targetElement, charsPerSecond = 75) {
    this.#targetElement = targetElement;
    this.#charsPerSecond = charsPerSecond;
  }

  /** @returns {boolean} */
  get isTyping() {
    return this.#isTyping;
  }

  /**
   * Pornește redarea textului caracter cu caracter.
   * @param {string} text
   * @param {() => void} [onComplete]
   */
  play(text, onComplete) {
    this.stop();
    this.#fullText = text;
    this.#onComplete = onComplete ?? null;

    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      this.finishImmediately();
      return;
    }

    this.#isTyping = true;
    this.#targetElement.textContent = '';
    const startTime = performance.now();

    const tick = (now) => {
      const elapsedSeconds = (now - startTime) / 1000;
      const charCount = Math.min(
        this.#fullText.length,
        Math.floor(elapsedSeconds * this.#charsPerSecond)
      );

      this.#targetElement.textContent = this.#fullText.slice(0, charCount);

      if (charCount >= this.#fullText.length) {
        this.#isTyping = false;
        this.#rafId = null;
        this.#onComplete?.();
      } else {
        this.#rafId = window.requestAnimationFrame(tick);
      }
    };

    this.#rafId = window.requestAnimationFrame(tick);
  }

  /**
   * Afișează instant întregul text (la click pe caseta de dialog).
   */
  finishImmediately() {
    this.stop();
    this.#targetElement.textContent = this.#fullText;
    this.#isTyping = false;
    const cb = this.#onComplete;
    this.#onComplete = null;
    cb?.();
  }

  stop() {
    if (this.#rafId !== null) {
      window.cancelAnimationFrame(this.#rafId);
      this.#rafId = null;
    }
    this.#isTyping = false;
  }
}
