/**
 * Efect de scriere Visual Novel (typewriter) în TypeScript.
 */

export class TypewriterEffect {
  private readonly element: HTMLElement;
  private readonly charsPerSecond: number;
  private rafId: number | null = null;
  private fullText = '';
  private typing = false;
  private onCompleteCallback: (() => void) | null = null;

  public constructor(element: HTMLElement, charsPerSecond = 80) {
    this.element = element;
    this.charsPerSecond = charsPerSecond;
  }

  public get isTyping(): boolean {
    return this.typing;
  }

  public play(text: string, onComplete?: () => void): void {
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

    const frame = (now: number): void => {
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

  public finishNow(): void {
    this.stop();
    this.element.textContent = this.fullText;
    this.typing = false;
    const cb = this.onCompleteCallback;
    this.onCompleteCallback = null;
    cb?.();
  }

  public stop(): void {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.typing = false;
  }
}
