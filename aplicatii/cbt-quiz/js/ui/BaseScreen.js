/**
 * @fileoverview Clasă de bază abstractă pentru ecranele aplicației.
 * Echivalent C#: `public abstract class BaseScreen`
 */

export class BaseScreen {
  /** @type {HTMLElement} */
  #rootElement;

  /**
   * @param {string} elementId ID-ul containerului DOM asociat ecranului
   */
  constructor(elementId) {
    if (new.target === BaseScreen) {
      throw new TypeError('BaseScreen este o clasă abstractă și nu poate fi instanțiată direct.');
    }

    const element = document.getElementById(elementId);
    if (!element) {
      throw new Error(`BaseScreen: elementul DOM "#${elementId}" nu a fost găsit.`);
    }

    this.#rootElement = element;
  }

  /** @returns {HTMLElement} */
  get root() {
    return this.#rootElement;
  }

  /** @returns {boolean} */
  get isVisible() {
    return this.#rootElement.classList.contains('active');
  }

  /**
   * Afișează ecranul și apelează hook-ul virtual `onShow()`.
   */
  show() {
    this.#rootElement.classList.add('active');
    this.#rootElement.removeAttribute('aria-hidden');
    this.onShow();
  }

  /**
   * Ascunde ecranul și apelează hook-ul virtual `onHide()`.
   */
  hide() {
    this.#rootElement.classList.remove('active');
    this.#rootElement.setAttribute('aria-hidden', 'true');
    this.onHide();
  }

  /**
   * Metodă virtuală (suprascrisă opțional de subclase).
   */
  onShow() {}

  /**
   * Metodă virtuală (suprascrisă opțional de subclase).
   */
  onHide() {}

  /**
   * Metodă abstractă — subclasele sunt obligate să o implementeze.
   * @param {any} _viewModel
   */
  render(_viewModel) {
    throw new Error(`${this.constructor.name} trebuie să implementeze metoda render().`);
  }

  /**
   * Helper pentru interogarea sigură a elementelor copil.
   * @template {HTMLElement} T
   * @param {string} selector
   * @returns {T}
   */
  query(selector) {
    const el = this.#rootElement.querySelector(selector);
    if (!el) {
      throw new Error(`${this.constructor.name}: selectorul "${selector}" nu a fost găsit.`);
    }
    return /** @type {T} */ (el);
  }

  /**
   * Formatează secunde în format `MM:SS`.
   * @param {number} totalSeconds
   * @returns {string}
   */
  formatDuration(totalSeconds) {
    const safe = Math.max(0, Math.floor(totalSeconds));
    const minutes = Math.floor(safe / 60);
    const seconds = safe % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
}
