// Compiled from src/ui/TypewriterEffect.ts
export class TypewriterEffect {
  element;
  charsPerSecond;
  rafId = null;
  fullText = '';
  typing = false;
  onCompleteCallback = null;

  constructor(element, charsPerSecond = 80) {
    this.element = element;
    this.charsPerSecond = charsPerSecond;
  }

  get isTyping() {
    return this.typing;
  }

  play(text, onComplete) {
    this.stop();
    this.fullText = text;
    this.onCompleteCallback = onComplete ?? null;

    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      this.finishNow();
      return;
    }

    this.typing = true;
    this.element.textContent = '';
    const startedAt = performance.now();

    const frame = (now) => {
      const elapsed = (now - startedAt) / 1000;
      const count = Math.min(this.fullText.length, Math.floor(elapsed * this.charsPerSecond));
      this.element.textContent = this.fullText.slice(0, count);

      if (count >= this.fullText.length) {
        this.typing = false;
        this.rafId = null;
        const cb = this.onCompleteCallback;
        this.onCompleteCallback = null;
        cb?.();
      } else {
        this.rafId = window.requestAnimationFrame(frame);
      }
    };

    this.rafId = window.requestAnimationFrame(frame);
  }

  finishNow() {
    this.stop();
    this.element.textContent = this.fullText;
    this.typing = false;
    const cb = this.onCompleteCallback;
    this.onCompleteCallback = null;
    cb?.();
  }

  stop() {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.typing = false;
  }
}
