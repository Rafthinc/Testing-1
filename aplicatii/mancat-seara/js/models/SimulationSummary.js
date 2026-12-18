/**
 * @fileoverview Agregat final al unei runde de simulare CBT–Nutriție.
 * Reunește finalul atins, indicatorii, traseul deciziilor și pașii protocolului exersați.
 */

export class SimulationSummary {
  /** @type {import('./StoryNode.js').StoryNode} */
  #endingNode;
  /** @type {import('./MeterState.js').MeterState} */
  #finalMeters;
  /** @type {readonly { actLabel: string, choiceLabel: string, cbtTag: string }[]} */
  #decisionPath;
  /** @type {readonly { id: string, title: string, description: string }[]} */
  #unlockedSteps;

  /**
   * @param {Object} params
   * @param {import('./StoryNode.js').StoryNode} params.endingNode
   * @param {import('./MeterState.js').MeterState} params.finalMeters
   * @param {{ actLabel: string, choiceLabel: string, cbtTag: string }[]} params.decisionPath
   * @param {{ id: string, title: string, description: string }[]} params.unlockedSteps
   */
  constructor({ endingNode, finalMeters, decisionPath, unlockedSteps }) {
    this.#endingNode = endingNode;
    this.#finalMeters = finalMeters;
    this.#decisionPath = Object.freeze(decisionPath.map((d) => Object.freeze({ ...d })));
    this.#unlockedSteps = Object.freeze(unlockedSteps.map((s) => Object.freeze({ ...s })));
    Object.freeze(this);
  }

  /** @returns {import('./StoryNode.js').StoryNode} */
  get endingNode() {
    return this.#endingNode;
  }

  /** @returns {import('./MeterState.js').MeterState} */
  get finalMeters() {
    return this.#finalMeters;
  }

  /** @returns {readonly { actLabel: string, choiceLabel: string, cbtTag: string }[]} */
  get decisionPath() {
    return this.#decisionPath;
  }

  /** @returns {readonly { id: string, title: string, description: string }[]} */
  get unlockedSteps() {
    return this.#unlockedSteps;
  }

  /**
   * Generează un rezumat text curat pe care utilizatorul îl poate copia în notițele sale.
   * @returns {string}
   */
  toPlainTextProtocol() {
    const lines = [
      'PROTOCOL CBT & NUTRIȚIE — MÂNCATUL DE SEARĂ',
      `Rezultat explorat: ${this.#endingNode.ending?.title ?? ''}`,
      `Mesaj cheie: ${this.#endingNode.ending?.keyTakeaway ?? ''}`,
      '',
      'Pașii protocolului aplicați în simulare:',
    ];

    if (this.#unlockedSteps.length === 0) {
      lines.push('- Încă nu ai deblocat pașii activi — reia scenariul pentru a exersa Pauza HALT și Restructurarea CBT.');
    } else {
      this.#unlockedSteps.forEach((step, idx) => {
        lines.push(`${idx + 1}. ${step.title}: ${step.description}`);
      });
    }

    lines.push('', 'Traseul deciziilor tale:');
    this.#decisionPath.forEach((d, idx) => {
      lines.push(`${idx + 1}. [${d.actLabel}] ${d.choiceLabel}`);
    });

    return lines.join('\n');
  }
}
