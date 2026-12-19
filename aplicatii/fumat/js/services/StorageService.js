/**
 * @fileoverview Serviciu de persistență locală privată (`localStorage`) pentru „Fără Țigări”.
 * Nu trimite nicio dată către servere externe.
 */

const STORAGE_KEY = 'pn_fara_tigari_state_v1';

const DEFAULT_STATE = Object.freeze({
  goal: 'reduce', // 'quit' | 'reduce' | 'explore'
  cigarettesPerDay: 15,
  pricePerPack: 28,
  cigarettesPerPack: 20,
  quitStartIso: null,
  selectedValues: ['Sănătate & respirație liberă', 'Libertate (fără dependență)'],
  cravingsSurvived: 0,
  lapsesLearned: 0,
  ada: {
    smokePros: ['Pauză rapidă de la muncă'],
    smokeCons: ['Cost lunar mare (bani irosiți)', 'Miros pe haine, păr și în casă'],
    quitPros: ['Economisesc bani concreți în fiecare lună', 'Respir mai ușor și am mai multă energie'],
    quitCons: ['Disconfort și iritabilitate în primele zile'],
  },
  thoughtCards: [], // { id, date, original, reframe, category }
  chainHistory: [], // { id, date, trigger, thought, urge, choice, outcome }
});

export class SmokingStorageService {
  /** @returns {typeof DEFAULT_STATE} */
  load() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        ...structuredClone(DEFAULT_STATE),
        ...parsed,
        ada: {
          ...structuredClone(DEFAULT_STATE.ada),
          ...(parsed.ada ?? {}),
        },
        selectedValues: Array.isArray(parsed.selectedValues)
          ? parsed.selectedValues
          : DEFAULT_STATE.selectedValues,
        thoughtCards: Array.isArray(parsed.thoughtCards) ? parsed.thoughtCards : [],
        chainHistory: Array.isArray(parsed.chainHistory) ? parsed.chainHistory : [],
      };
    } catch {
      return structuredClone(DEFAULT_STATE);
    }
  }

  /** @param {any} state */
  save(state) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Silențios în modul privat restrictiv
    }
  }

  /** @returns {number} Bani economisiți pe lună la reducerea sau oprirea completă */
  calculateMonthlySavings(cigarettesPerDay, pricePerPack, cigarettesPerPack = 20) {
    const costPerCig = pricePerPack / Math.max(1, cigarettesPerPack);
    return Math.round(cigarettesPerDay * costPerCig * 30);
  }

  /** @returns {{ days: number, cigarettesAvoided: number, moneySaved: number }} */
  calculateStreakStats(state) {
    if (!state.quitStartIso) {
      return { days: 0, cigarettesAvoided: 0, moneySaved: 0 };
    }
    const elapsedMs = Math.max(0, Date.now() - new Date(state.quitStartIso).getTime());
    const daysFloat = elapsedMs / 86400000;
    const days = Math.floor(daysFloat);
    const cigarettesAvoided = Math.floor(daysFloat * state.cigarettesPerDay);
    const costPerCig = state.pricePerPack / Math.max(1, state.cigarettesPerPack);
    const moneySaved = Math.round(cigarettesAvoided * costPerCig);
    return { days, cigarettesAvoided, moneySaved };
  }
}
