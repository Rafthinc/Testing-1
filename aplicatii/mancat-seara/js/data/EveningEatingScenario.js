/**
 * @fileoverview Repository narativ-clinic pentru „Protocolul Mâncatului de Seară (CBT + Nutriție)”.
 * Inspiră principii din Beck (gânduri de permisiune & restructurare), Ellis (reguli rigide vs. flexibile),
 * Fairburn (CBT-E: diferențierea foamei fizice, oprirea ciclului restricție–derapaj) și Urge Surfing.
 */

import { BackdropMood, EndingType, SpeakerType } from '../enums/SimulatorEnums.js';
import { StoryNode } from '../models/StoryNode.js';

/**
 * Pașii protocolului clinic deblocabili pe parcursul simulării.
 * @type {Readonly<Record<string, { id: string, title: string, description: string }>>}
 */
export const PROTOCOL_STEPS = Object.freeze({
  PAUSE_HALT: Object.freeze({
    id: 'PAUSE_HALT',
    title: 'Pauza de 90s & Verificarea HALT',
    description:
      'Întrerupe pilotul automat cu un pahar de apă și întreabă-te: mi-e foame fizic sau sunt obosit(ă), tensionat(ă), singur(ă)?',
  }),
  RESTRUCTURE_PERMISSION: Object.freeze({
    id: 'RESTRUCTURE_PERMISSION',
    title: 'Restructurarea Gândului de Permisiune',
    description:
      'Verifică dovezile pentru „Merit ceva bun acum”: mâncarea pe fugă nu reduce stresul, ci adaugă adesea vinovăție și somn agitat.',
  }),
  FLEXIBLE_RULES: Object.freeze({
    id: 'FLEXIBLE_RULES',
    title: 'Înlocuirea Regulilor Rigide (REBT)',
    description:
      'Regulile absolutiste („Nu am voie nimic după 19:00”) amplifică frustrarea. Înlocuiește-le cu decizii conștiente și flexibile.',
  }),
  NUTRITIONAL_ANCHOR: Object.freeze({
    id: 'NUTRITIONAL_ANCHOR',
    title: 'Ancora Nutrițională Fără Vinovăție',
    description:
      'Când foamea este reală, alege o gustare proteică ușoară, mâncată așezat la masă, și ajustează aportul de proteine/fibre de peste zi.',
  }),
  URGE_SURFING: Object.freeze({
    id: 'URGE_SURFING',
    title: 'Navigarea Impulsului (Regula celor 10 minute)',
    description:
      'Pofta emoțională este ca un val: atinge vârful în ~10–15 minute și scade natural dacă schimbi camera și oferi creierului o decompresie reală.',
  }),
  STOP_ALL_OR_NOTHING: Object.freeze({
    id: 'STOP_ALL_OR_NOTHING',
    title: 'Oprirea Efectului „Oricum am stricat tot”',
    description:
      'Un mic derapaj nu anulează progresul. Oprirea la timp cu auto-compasiune previne episodul de mâncat compulsiv.',
  }),
});

/** @type {import('../models/StoryNode.js').StoryNodeDTO[]} */
const SCENARIO_NODES = [
  {
    id: 'start',
    actLabel: 'Actul I • Declanșatorul (A)',
    timeLabel: '22:15',
    speaker: SpeakerType.NARRATOR,
    mood: BackdropMood.KITCHEN_NIGHT,
    dialogue:
      'Este 22:15. În casă s-a făcut în sfârșit liniște după o zi lungă, plină de sarcini și presiune. Treci pe lângă bucătărie și simți un impuls brusc, aproape magnetic, să deschizi frigiderul sau dulapul cu gustări.',
    clinicalNote:
      'În modelul ABC (Ellis/Beck), ora 22:15 + oboseala + liniștea de după o zi solicitantă reprezintă Evenimentul Activator (A).',
    choices: [
      {
        id: 'c-start-pause',
        label: 'Mă opresc 90 de secunde, beau un pahar cu apă și verific: este foame fizică sau oboseală/stres?',
        nextNodeId: 'hunger-check',
        delta: { craving: -15, clarity: +20, balance: +15 },
        cbtTag: 'Pauză conștientă • HALT',
        unlockStepId: 'PAUSE_HALT',
      },
      {
        id: 'c-start-permission',
        label: '„Am muncit toată ziua și n-am avut niciun moment pentru mine — merit măcar acum ceva bun!”',
        nextNodeId: 'permission-thought',
        delta: { craving: +10, clarity: -5, balance: -5 },
        cbtTag: 'Gând automat de permisiune',
      },
      {
        id: 'c-start-rigid',
        label: '„Nu am voie să mănânc nimic după ora 19:00! Dacă ating ceva acum, înseamnă că nu am deloc voință.”',
        nextNodeId: 'rigid-rule',
        delta: { craving: +8, clarity: -10, balance: -12 },
        cbtTag: 'Regulă rigidă • Totul sau nimic',
      },
    ],
  },

  {
    id: 'permission-thought',
    actLabel: 'Actul II • Stop-Cadru Cognitiv (B)',
    timeLabel: '22:16',
    speaker: SpeakerType.THERAPIST,
    mood: BackdropMood.COGNITIVE_FREEZE,
    dialogue:
      'Punem un scurt „stop-cadru” aici. Tocmai a apărut un gând clasic din protocolul Judith Beck — „Gândul de Permisiune”: „Merit ceva bun după ziua asta”. Gândul pare prietenos pe moment, dar confundă nevoia reală de odihnă cu mâncarea rapidă.',
    clinicalNote:
      'Gândurile de permisiune reduc temporar disconfortul emoțional, dar antrenează creierul să folosească mâncarea ca unic mecanism de recompensă seara.',
    choices: [
      {
        id: 'c-perm-socratic',
        label: 'Îmi pun o întrebare socratică: „Chiar mă relaxează mâncatul la 22:15 sau peste 20 de minute o să mă simt mai greu și vinovat(ă)?”',
        nextNodeId: 'socratic-reframe',
        delta: { craving: -20, clarity: +25, balance: +18 },
        cbtTag: 'Dialog socratic CBT',
        unlockStepId: 'RESTRUCTURE_PERMISSION',
      },
      {
        id: 'c-perm-bite',
        label: '„Iau doar o bucățică mică de ciocolată/biscuiți, nu se întâmplă nimic…”',
        nextNodeId: 'slip-moment',
        delta: { craving: +12, clarity: -8, balance: -10 },
        cbtTag: 'Testarea limitei în stare de oboseală',
      },
    ],
  },

  {
    id: 'rigid-rule',
    actLabel: 'Actul II • Capcana Regulii Rigide (REBT)',
    timeLabel: '22:17',
    speaker: SpeakerType.THERAPIST,
    mood: BackdropMood.COGNITIVE_FREEZE,
    dialogue:
      'Observă ce face regula rigidă „Nu am voie deloc după 19:00”: crește presiunea psihologică și transformă foamea sau pofta într-un test de valoare personală („n-am voință”). În CBT-E, restricția rigidă este unul dintre principalii combustibili ai mâncatului compulsiv.',
    clinicalNote:
      'Albert Ellis numea aceste cerințe „imperative categorice” (trebuie / nu am voie absolut). Ele produc fie tensiune ridicată, fie vinovăție intensă la prima abatere.',
    choices: [
      {
        id: 'c-rigid-flex',
        label: 'Schimb regula într-una flexibilă: „Nu e o catastrofă dacă mănânc seara, dar vreau să verific întâi ce nevoie am cu adevărat.”',
        nextNodeId: 'hunger-check',
        delta: { craving: -18, clarity: +22, balance: +20 },
        cbtTag: 'Flexibilizare cognitivă (REBT)',
        unlockStepId: 'FLEXIBLE_RULES',
      },
      {
        id: 'c-rigid-force',
        label: 'Încerc să rezist strict prin voință pură, stând cu gândul doar la dulapul din bucătărie.',
        nextNodeId: 'slip-moment',
        delta: { craving: +15, clarity: -10, balance: -15 },
        cbtTag: 'Suprimare cognitivă (efect de rebound)',
      },
    ],
  },

  {
    id: 'hunger-check',
    actLabel: 'Actul II • Evaluare Fizică vs. Emoțională',
    timeLabel: '22:17',
    speaker: SpeakerType.THERAPIST,
    mood: BackdropMood.PAUSE_REFLECT,
    dialogue:
      'Excelent — ai creat spațiu între impuls și acțiune. Acum facem diferențierea clinică esențială (CBT + Nutriție): când ai mâncat ultima masă consistentă și ce simți fizic în stomac pe o scară de la 1 la 10?',
    clinicalNote:
      'Foarte frecvent, „mâncatul emoțional de seară” are și o componentă nutrițională ascunsă: prânz luat pe fugă, prea puține proteine sau fibre pe parcursul zilei.',
    choices: [
      {
        id: 'c-check-physical',
        label: '„Sincer, la 18:00 am mâncat doar o salată mică — chiar simt gol în stomac (foame fizică 7/10).”',
        nextNodeId: 'nutritional-choice',
        delta: { craving: -10, clarity: +18, balance: +15 },
        cbtTag: 'Identificare foame fiziologică',
        unlockStepId: 'PAUSE_HALT',
      },
      {
        id: 'c-check-emotional',
        label: '„Am cinat bine, stomacul nu e gol — de fapt sunt epuizat(ă), tensionat(ă) și vreau o decompresie rapidă.”',
        nextNodeId: 'urge-surfing',
        delta: { craving: -15, clarity: +22, balance: +15 },
        cbtTag: 'Identificare foame emoțională',
        unlockStepId: 'PAUSE_HALT',
      },
    ],
  },

  {
    id: 'socratic-reframe',
    actLabel: 'Actul III • Restructurare Cognitivă',
    timeLabel: '22:18',
    speaker: SpeakerType.INNER_VOICE,
    mood: BackdropMood.PAUSE_REFLECT,
    dialogue:
      '„E adevărat… ultimele dăți când am ronțăit seara târziu nu m-am simțit mai odihnit(ă), ci mai balonat(ă) și supărat(ă) pe mine dimineața. Chiar merit o pauză după o zi grea, dar recompensa reală nu este să mănânc pe pilot automat.”',
    clinicalNote:
      'Acesta este un gând alternativ realist (nu „pozitivism forțat”): validează nevoia de odihnă și separă recompensa de mâncare.',
    choices: [
      {
        id: 'c-reframe-surf',
        label: 'Aplic „Regula celor 10 minute” (Urge Surfing) și ies din bucătărie pentru o activitate scurtă de relaxare.',
        nextNodeId: 'urge-surfing',
        delta: { craving: -22, clarity: +15, balance: +20 },
        cbtTag: 'Experiment comportamental • 10 min',
        unlockStepId: 'URGE_SURFING',
      },
      {
        id: 'c-reframe-nutri',
        label: 'Verific totuși dacă nu cumva am mâncat prea puțin azi și am nevoie de o gustare ușoară, structurată.',
        nextNodeId: 'nutritional-choice',
        delta: { craving: -15, clarity: +12, balance: +18 },
        cbtTag: 'Verificare nutrițională',
      },
    ],
  },

  {
    id: 'nutritional-choice',
    actLabel: 'Actul III • Intervenție Nutrițională Conștientă',
    timeLabel: '22:19',
    speaker: SpeakerType.THERAPIST,
    mood: BackdropMood.NUTRITION_CARE,
    dialogue:
      'Dacă foamea fizică este reală, a te forța să mergi flămând(ă) la culcare îți sabotează somnul și crește riscul unui episod compulsiv mâine. Soluția CBT–nutrițională: o gustare planificată, bogată în proteine și ușor de digerat, mâncată așezat la masă — și o notă pentru mâine să crești proteinele la prânz și cină.',
    clinicalNote:
      'Nutriție + CBT: structura meselor de peste zi previne 50%+ din episoadele de poftă intensă de seară.',
    choices: [
      {
        id: 'c-nutri-balanced',
        label: 'Pregătesc un bol mic cu iaurt grecesc și câteva nuci/fructe (sau brânză slabă + legume), mănânc așezat(ă), fără ecran și fără vinovăție.',
        nextNodeId: 'ending-nutritional',
        delta: { craving: -40, clarity: +15, balance: +28 },
        cbtTag: 'Ancoră nutrițională conștientă',
        unlockStepId: 'NUTRITIONAL_ANCHOR',
      },
      {
        id: 'c-nutri-starve',
        label: '„Nu, mai bine ignor foamea fizică și mă culc flămând(ă), ca să compensez.”',
        nextNodeId: 'slip-moment',
        delta: { craving: +18, clarity: -10, balance: -15 },
        cbtTag: 'Restricție fiziologică (risc rebound)',
      },
    ],
  },

  {
    id: 'urge-surfing',
    actLabel: 'Actul III • Navigarea Impulsului (Urge Surfing)',
    timeLabel: '22:20',
    speaker: SpeakerType.THERAPIST,
    mood: BackdropMood.CALM_EVENING,
    dialogue:
      'Ai recunoscut corect că impulsul vine din oboseală și stres, nu din stomac. În CBT lucrăm cu „Regula celor 10 minute”: nu îți interzici nimic pe viață, doar amâni decizia cu 10 minute în afara bucătăriei, oferind sistemului nervos o alternativă reală de liniștire.',
    clinicalNote:
      'Valul de craving scade natural în 10–15 minute dacă nu este alimentat vizual (statul în bucătărie cu dulapul deschis).',
    choices: [
      {
        id: 'c-surf-calm',
        label: 'Fac un ceai cald de mușețel/tei, merg în cameră, notez 2 gânduri din ziua de azi și fac un duș cald sau citesc 10 minute.',
        nextNodeId: 'ending-mastery',
        delta: { craving: -45, clarity: +20, balance: +30 },
        cbtTag: 'Urge Surfing + Reglare emoțională',
        unlockStepId: 'URGE_SURFING',
      },
      {
        id: 'c-surf-wait-kitchen',
        label: 'Rămân tot în bucătărie pe telefon, așteptând să treacă cele 10 minute lângă dulapul cu dulciuri.',
        nextNodeId: 'slip-moment',
        delta: { craving: +14, clarity: -6, balance: -8 },
        cbtTag: 'Control al stimulilor insuficient',
      },
    ],
  },

  {
    id: 'slip-moment',
    actLabel: 'Actul III • Momentul Critic (Efectul „Totul sau Nimic”)',
    timeLabel: '22:35',
    speaker: SpeakerType.INNER_VOICE,
    mood: BackdropMood.CYCLE_WARNING,
    dialogue:
      'Ai ajuns totuși la dulap și ai mâncat deja 3–4 biscuiți în picioare, pe grabă. Dintr-o dată apare gândul cel mai periculos al serii: „Gata, am stricat și ziua de azi! Nu sunt în stare să mă țin de nimic. Dacă tot am greșit, mai bine mănânc tot pachetul și reîncep de luni.”',
    clinicalNote:
      'În psihologie se numește „Abstinence Violation Effect” (gândire dihotomică). Aici se decide diferența dintre o gustare mică și un episod complet de mâncat compulsiv.',
    choices: [
      {
        id: 'c-slip-stop',
        label: 'Opresc gândirea „totul sau nimic”: „3 biscuiți sunt doar ~180 kcal, nu o catastrofă. Închid pachetul acum, beau apă și mă opresc cu blândețe.”',
        nextNodeId: 'ending-recovery',
        delta: { craving: -30, clarity: +30, balance: +25 },
        cbtTag: 'Prevenirea recăderii • Auto-compasiune',
        unlockStepId: 'STOP_ALL_OR_NOTHING',
      },
      {
        id: 'c-slip-binge',
        label: '„Oricum am stricat seara…” — continui să mănânc tot pachetul în timp ce mă uit pe telefon.',
        nextNodeId: 'ending-cycle',
        delta: { craving: +10, clarity: -15, balance: -30 },
        cbtTag: 'Ciclul Totul-sau-Nimic',
      },
    ],
  },

  // ========================
  // FINALURI (4 VARIANTE)
  // ========================
  {
    id: 'ending-mastery',
    actLabel: 'Final • Intervenție Reușită',
    timeLabel: '22:35',
    speaker: SpeakerType.THERAPIST,
    mood: BackdropMood.CALM_EVENING,
    dialogue:
      'După 12 minute de liniște cu un ceai cald, observi surprins(ă) că impulsul a scăzut de la 8/10 la 2/10. Nu te-ai „luptat cu voința” — ai decodat nevoia reală (oboseală și decompresie) și i-ai oferit creierului exact ce avea nevoie.',
    clinicalNote:
      'De fiecare dată când traversezi un val de poftă emoțională fără să îl hrănești, slăbești automatismul neuronal al mâncatului de seară.',
    ending: {
      type: EndingType.MASTERY,
      badge: 'Final 1 / 4 • Reglare CBT',
      title: 'Ai decodat pofta emoțională și ai rupt pilotul automat',
      summary:
        'Ai aplicat secvența completă CBT: pauză conștientă, diferențierea foamei emoționale de cea fizică, restructurarea gândului de permisiune și Regula celor 10 minute (Urge Surfing).',
      keyTakeaway:
        'Seara, creierul obosit cere decompresie rapidă, nu calorii. O pauză de 10 minute în afara bucătăriei dezamorsează majoritatea impulsurilor.',
      tone: 'positive',
    },
  },

  {
    id: 'ending-nutritional',
    actLabel: 'Final • Echilibru Nutrițional',
    timeLabel: '22:30',
    speaker: SpeakerType.THERAPIST,
    mood: BackdropMood.NUTRITION_CARE,
    dialogue:
      'Ai mâncat gustarea ușoară, proteică, așezat(ă) la masă și te simți satisfăcut(ă), fără greutate și fără vinovăție. În plus, ai identificat cauza reală: cina prea ușoară. Mâine vei adăuga o sursă clară de proteine și fibre la masa de seară.',
    clinicalNote:
      'În psihonutriție, eliminarea vinovăției și corectarea structurii meselor de peste zi produc schimbări mult mai durabile decât interdicțiile.',
    ending: {
      type: EndingType.NUTRITIONAL,
      badge: 'Final 2 / 4 • Psihonutriție',
      title: 'Ai răspuns conștient unei nevoi fiziologice reale',
      summary:
        'Ai evitat capcana restricției rigide și ai ales o gustare echilibrată, fără să declanșezi ciclul foame–frustrare–compulsie.',
      keyTakeaway:
        'Mâncatul de seară se previne cel mai eficient ziua: mese regulate cu suficiente proteine și fibre reduc dramatic impulsurile nocturne.',
      tone: 'positive',
    },
  },

  {
    id: 'ending-recovery',
    actLabel: 'Final • Abilitate Clinică de Top',
    timeLabel: '22:40',
    speaker: SpeakerType.THERAPIST,
    mood: BackdropMood.PAUSE_REFLECT,
    dialogue:
      'Acesta este unul dintre cele mai valoroase momente din toată terapia CBT! Nu perfecțiunea aduce rezultate, ci capacitatea de a opri un derapaj mic înainte să devină un episod complet. Ai demontat gândirea „totul sau nimic” exact în punctul cel mai greu.',
    clinicalNote:
      'În practica clinică, abilitatea de „a închide pachetul după 3 biscuiți” fără auto-critică prezice succesul pe termen lung mai bine decât dietele perfecte.',
    ending: {
      type: EndingType.RECOVERY,
      badge: 'Final 3 / 4 • Prevenirea Recăderii',
      title: 'Ai oprit efectul „Oricum am stricat tot”',
      summary:
        'Chiar dacă impulsul te-a dus spre dulap, ai recunoscut distorsiunea dihotomică la timp și ai ales oprirea cu auto-compasiune în locul vinovăției.',
      keyTakeaway:
        'O abatere mică nu anulează o zi întreagă. Dacă renunți la gândirea „de luni reîncep”, recapeți controlul imediat.',
      tone: 'growth',
    },
  },

  {
    id: 'ending-cycle',
    actLabel: 'Final • Conștientizarea Ciclului',
    timeLabel: '22:55',
    speaker: SpeakerType.THERAPIST,
    mood: BackdropMood.CYCLE_WARNING,
    dialogue:
      'Pachetul s-a terminat repede, iar în loc de liniște au apărut disconfortul fizic și gândul critic „Iar nu m-am putut controla”. Este foarte important să știi: nu este un defect de caracter, ci un cerc vicios bine cunoscut în CBT (Oboseală / Restricție → Impuls → Gând „totul sau nimic” → Vinovăție).',
    clinicalNote:
      'Fiecare episod înțeles fără rușine devine o hartă utilă pentru data viitoare. Încearcă să reiei simularea și testează ce se schimbă la pasul „Stop-Cadru” sau la „Pauza HALT”!',
    ending: {
      type: EndingType.CYCLE,
      badge: 'Final 4 / 4 • Harta Ciclului',
      title: 'Ai observat mecanismul ciclului Impuls → Vinovăție',
      summary:
        'Ai văzut pe viu cum gândurile de permisiune, regulile rigide sau gândirea „totul sau nimic” întrețin mâncatul compulsiv de seară.',
      keyTakeaway:
        'Voința pură cedează seara când ești obosit(ă). Schimbarea vine din protocoale concrete (structură nutrițională + restructurare cognitivă), nu din auto-critică.',
      tone: 'insight',
    },
  },
];

/**
 * Repository al scenariului CBT–Nutrițional.
 */
export class EveningEatingScenario {
  /** @type {Map<string, StoryNode>} */
  #nodeMap;
  /** @type {string} */
  #startNodeId = 'start';

  constructor() {
    this.#nodeMap = new Map();
    for (const dto of SCENARIO_NODES) {
      const node = new StoryNode(dto);
      this.#nodeMap.set(node.id, node);
    }
    this.#validateGraph();
  }

  /** @returns {string} */
  get startNodeId() {
    return this.#startNodeId;
  }

  /** @returns {number} */
  get totalEndingsCount() {
    let count = 0;
    for (const node of this.#nodeMap.values()) {
      if (node.isEnding) count += 1;
    }
    return count;
  }

  /**
   * @param {string} nodeId
   * @returns {StoryNode}
   */
  getNodeById(nodeId) {
    const node = this.#nodeMap.get(nodeId);
    if (!node) {
      throw new Error(`EveningEatingScenario: nodul "${nodeId}" nu există.`);
    }
    return node;
  }

  /**
   * @param {string} stepId
   * @returns {{ id: string, title: string, description: string } | null}
   */
  getProtocolStep(stepId) {
    return PROTOCOL_STEPS[stepId] ?? null;
  }

  /** @returns {{ id: string, title: string, description: string }[]} */
  getAllProtocolSteps() {
    return Object.values(PROTOCOL_STEPS);
  }

  /**
   * Validare de integritate graf (asigură că toate `nextNodeId` există).
   */
  #validateGraph() {
    if (!this.#nodeMap.has(this.#startNodeId)) {
      throw new Error('Scenariul nu conține nodul de start.');
    }
    for (const node of this.#nodeMap.values()) {
      for (const choice of node.choices) {
        if (!this.#nodeMap.has(choice.nextNodeId)) {
          throw new Error(
            `Nodul "${node.id}" referă un nextNodeId inexistent: "${choice.nextNodeId}".`
          );
        }
      }
    }
  }
}
