/**
 * @fileoverview Repository Pattern pentru întrebările de Terapie Cognitiv-Comportamentală (CBT).
 * Echivalent C#: `public class CbtQuestionRepository : IQuestionRepository`
 */

import { CbtCategory, DifficultyLevel } from '../enums/QuizEnums.js';
import { Question } from '../models/Question.js';

/**
 * Datele brute ale băncii de întrebări CBT (validate și mapate în instanțe `Question`).
 * @type {import('../models/Question.js').QuestionDTO[]}
 */
const RAW_CBT_QUESTIONS = [
  // ========================
  // 1. DISTORSIUNI COGNITIVE
  // ========================
  {
    id: 'cbt-dist-01',
    category: CbtCategory.COGNITIVE_DISTORTIONS,
    difficulty: DifficultyLevel.BEGINNER,
    prompt:
      'Un client spune: „Dacă nu obțin nota maximă la această prezentare, înseamnă că sunt un eșec total.” Ce distorsiune cognitivă exemplifică acest gând?',
    options: [
      'Gândire dihotomică (totul sau nimic)',
      'Citirea gândurilor',
      'Personalizare',
      'Raționament emoțional',
    ],
    correctIndex: 0,
    explanation:
      'Gândirea dihotomică (polarizată sau „totul sau nimic”) presupune evaluarea situațiilor în categorii extreme, alb-negru, fără a lua în calcul nuanțele intermediare.',
    reference: 'Judith S. Beck — Cognitive Behavior Therapy: Basics and Beyond',
  },
  {
    id: 'cbt-dist-02',
    category: CbtCategory.COGNITIVE_DISTORTIONS,
    difficulty: DifficultyLevel.BEGINNER,
    prompt:
      'După o evaluare anuală cu 9 aprecieri pozitive și o singură recomandare de îmbunătățire, Maria se gândește obsesiv doar la acea critică și conchide că nu se descurcă bine. Ce distorsiune apare aici?',
    options: [
      'Catastrofare',
      'Filtru mental (abstracție selectivă)',
      'Imperative categorice („trebuie”)',
      'Etichetare',
    ],
    correctIndex: 1,
    explanation:
      'Filtrul mental (abstracția selectivă) constă în focalizarea exclusivă pe un singur detaliu negativ, ignorând întregul context pozitiv.',
    reference: 'Aaron T. Beck — Cognitive Therapy of Depression',
  },
  {
    id: 'cbt-dist-03',
    category: CbtCategory.COGNITIVE_DISTORTIONS,
    difficulty: DifficultyLevel.BEGINNER,
    prompt:
      '„Mă simt extrem de vinovat pentru ce s-a întâmplat, deci cu siguranță am făcut ceva îngrozitor.” Această concluzie ilustrează:',
    options: [
      'Suprageneralizare',
      'Descalificarea pozitivului',
      'Raționament emoțional',
      'Ghicirea viitorului',
    ],
    correctIndex: 2,
    explanation:
      'Raționamentul emoțional apare atunci când tratăm o emoție intensă ca dovadă obiectivă a realității („Simt X, prin urmare X este adevărat”).',
    reference: 'David D. Burns — Feeling Good',
  },
  {
    id: 'cbt-dist-04',
    category: CbtCategory.COGNITIVE_DISTORTIONS,
    difficulty: DifficultyLevel.INTERMEDIATE,
    prompt:
      'Un coleg trece pe hol fără să salute, iar clientul conchide imediat: „Sigur este supărat pe mine pentru că i s-a părut slab raportul meu.” Ce distorsiune este predominantă?',
    options: [
      'Citirea gândurilor (Mind Reading)',
      'Amplificare și minimizare',
      'Suprageneralizare',
      'Gândire „ar trebui”',
    ],
    correctIndex: 0,
    explanation:
      'Citirea gândurilor (o formă de „sărit la concluzii”) presupune asumarea cu certitudine a intențiilor sau opiniilor negative ale celorlalți, fără dovezi obiective.',
    reference: 'Judith S. Beck — Cognitive Behavior Therapy',
  },
  {
    id: 'cbt-dist-05',
    category: CbtCategory.COGNITIVE_DISTORTIONS,
    difficulty: DifficultyLevel.INTERMEDIATE,
    prompt:
      'Un părinte al cărui copil adolescent ia o notă mică la matematică gândește: „Este doar vina mea, nu am fost în stare să-l educ cum trebuie.” Cum se numește această distorsiune?',
    options: [
      'Catastrofare',
      'Personalizare',
      'Descalificarea pozitivului',
      'Ghicirea viitorului',
    ],
    correctIndex: 1,
    explanation:
      'Personalizarea implică asumarea unei responsabilități excesive sau exclusive pentru evenimente externe aflate în mare parte în afara controlului propriu.',
    reference: 'Aaron T. Beck — Cognitive Therapy',
  },

  // ================================
  // 2. MODELUL COGNITIV (BECK & ABC)
  // ================================
  {
    id: 'cbt-mod-01',
    category: CbtCategory.COGNITIVE_MODEL,
    difficulty: DifficultyLevel.BEGINNER,
    prompt:
      'În modelul ABC dezvoltat de Albert Ellis (REBT), ce reprezintă litera „B”?',
    options: [
      'Behavior (Comportamentul observabil)',
      'Beliefs (Convingerile / interpretările cognitive)',
      'Baseline (Nivelul de bază al simptomelor)',
      'Biology (Predispoziția biologică)',
    ],
    correctIndex: 1,
    explanation:
      'În modelul ABC: A = Activating Event (evenimentul activator), B = Beliefs (convingerile și interpretările), C = Consequences (consecințele emoționale și comportamentale).',
    reference: 'Albert Ellis — Rational Emotive Behavior Therapy (REBT)',
  },
  {
    id: 'cbt-mod-02',
    category: CbtCategory.COGNITIVE_MODEL,
    difficulty: DifficultyLevel.BEGINNER,
    prompt:
      'Care sunt cele trei componente ale „Triadei Cognitive a Depresiei” formulate de Aaron T. Beck?',
    options: [
      'Gânduri, emoții și senzații corporale',
      'Viziune negativă despre sine, despre lume/experiențe și despre viitor',
      'Trecut, prezent și viitor',
      'Id, Ego și Superego',
    ],
    correctIndex: 1,
    explanation:
      'Triada cognitivă a lui Beck descrie tiparul negativ persistent al persoanei depresive față de sine („sunt incapabil”), lume („nimeni nu mă înțelege”) și viitor („nimic nu se va schimba”).',
    reference: 'Aaron T. Beck (1967) — Depression: Clinical, Experimental, and Theoretical Aspects',
  },
  {
    id: 'cbt-mod-03',
    category: CbtCategory.COGNITIVE_MODEL,
    difficulty: DifficultyLevel.INTERMEDIATE,
    prompt:
      'În ierarhia cognitivă a lui Beck, afirmația „Dacă nu îi mulțumesc pe toți, voi fi respins” aparține nivelului de:',
    options: [
      'Gând automat (Automatic Thought)',
      'Convingere intermediară (regulă / asumpție condițională)',
      'Convingere centrală (Core Belief / Schemă)',
      'Compulsie mentală',
    ],
    correctIndex: 1,
    explanation:
      'Convingerile intermediare iau frecvent forma regulilor, atitudinilor sau asumpțiilor condiționale de tip „Dacă..., atunci...”, făcând legătura între convingerile centrale și gândurile automate.',
    reference: 'Judith S. Beck — Conceptualizarea Cognitivă',
  },
  {
    id: 'cbt-mod-04',
    category: CbtCategory.COGNITIVE_MODEL,
    difficulty: DifficultyLevel.ADVANCED,
    prompt:
      'Care dintre următoarele afirmații descrie cel mai corect o „Convingere Centrală” (Core Belief) în modelul CBT?',
    options: [
      'Un gând spontan, specific unei situații punctuale, ușor de observat imediat',
      'O credință globală, rigidă, absolutistă și adesea formată timpuriu (ex. „Sunt nevrednic de iubire”)',
      'O strategie comportamentală de evitare a disconfortului',
      'O emoție secundară declanșată de anxietate',
    ],
    correctIndex: 1,
    explanation:
      'Convingerile centrale (schemele) sunt cele mai profunde structuri cognitive: globale, rigide și generalizate (de obicei grupate în teme de neajutorare, lipsă de valoare sau a fi neiubit).',
    reference: 'Judith S. Beck — Cognitive Behavior Therapy: Basics and Beyond',
  },
  {
    id: 'cbt-mod-05',
    category: CbtCategory.COGNITIVE_MODEL,
    difficulty: DifficultyLevel.INTERMEDIATE,
    prompt:
      'Care este premisa fundamentală a modelului cognitiv în raport cu emoțiile?',
    options: [
      'Evenimentele externe determină direct și mecanic emoțiile noastre',
      'Nu situația în sine, ci modul în care o interpretăm influențează reacțiile emoționale și comportamentale',
      'Emoțiile pot fi eliminate complet prin suprimarea gândurilor negative',
      'Comportamentul nu influențează deloc gândirea sau dispoziția',
    ],
    correctIndex: 1,
    explanation:
      'Principiul central CBT afirmă că interpretarea cognitivă a unei situații mediază răspunsul emoțional, fiziologic și comportamental — toate componentele interacționând reciproc.',
    reference: 'Aaron T. Beck — Principiile terapiei cognitive',
  },

  // ================================
  // 3. TEHNICI ȘI INTERVENȚII CBT
  // ================================
  {
    id: 'cbt-tech-01',
    category: CbtCategory.TECHNIQUES,
    difficulty: DifficultyLevel.BEGINNER,
    prompt:
      'Care este scopul principal al „Întrebărilor Socratice” (descoperirea ghidată) în ședințele CBT?',
    options: [
      'A-l convinge pe client prin argumente autoritare că greșește',
      'A ghida clientul să examineze dovezile și să formuleze singur perspective mai realiste și echilibrate',
      'A înlocui gândurile negative cu afirmații pur pozitive, indiferent de realitate',
      'A explora exclusiv visele din copilărie',
    ],
    correctIndex: 1,
    explanation:
      'Dialogul socratic încurajează empirismul colaborativ: terapeutul pune întrebări deschise prin care clientul evaluează validitatea și utilitatea propriilor gânduri.',
    reference: 'Christine Padesky — Socratic Questioning: Changing Minds or Guiding Discovery?',
  },
  {
    id: 'cbt-tech-02',
    category: CbtCategory.TECHNIQUES,
    difficulty: DifficultyLevel.INTERMEDIATE,
    prompt:
      'În „Tehnica Săgeții Descendente” (Downward Arrow), ce întrebare repetă terapeutul cu blândețe pornind de la un gând automat?',
    options: [
      '„De ce crezi că ai făcut această greșeală?”',
      '„Dacă acest gând ar fi adevărat, ce ar însemna asta despre tine / ce ar fi cel mai rău lucru?”',
      '„Cum poți să te gândești la ceva mai frumos acum?”',
      '„Cine este vinovat pentru această situație?”',
    ],
    correctIndex: 1,
    explanation:
      'Tehnica săgeții descendente coboară treptat de la gândul automat de suprafață către asumpțiile intermediare și convingerile centrale subiacente.',
    reference: 'Burns (1980) / Judith S. Beck',
  },
  {
    id: 'cbt-tech-03',
    category: CbtCategory.TECHNIQUES,
    difficulty: DifficultyLevel.INTERMEDIATE,
    prompt:
      'Ce presupune „Experimentul Comportamental” în CBT?',
    options: [
      'Un exercițiu de relaxare musculară progresivă înainte de culcare',
      'Testarea în viața reală a unei predicții sau convingeri ale clientului, colectând dovezi empirice directe',
      'Repetarea mentală a unei afirmații pozitive de 50 de ori pe zi',
      'Evitarea stimulilor anxiogeni până când anxietatea dispare de la sine',
    ],
    correctIndex: 1,
    explanation:
      'Experimentele comportamentale transformă gândul negativ într-o ipoteză testabilă în realitate, producând adesea o schimbare cognitivă mai profundă decât dezbaterea exclusiv verbală.',
    reference: 'Bennett-Levy et al. — Oxford Guide to Behavioural Experiments in Cognitive Therapy',
  },
  {
    id: 'cbt-tech-04',
    category: CbtCategory.TECHNIQUES,
    difficulty: DifficultyLevel.BEGINNER,
    prompt:
      'Care este obiectivul principal al „Activării Comportamentale” (Behavioral Activation) în depresie?',
    options: [
      'Să aștepte până când apare motivația intrinsecă, abia apoi să inițieze activități',
      'Să crească treptat implicarea în activități cu sens, plăcere și sentiment de competență (mastery) pentru a rupe ciclul retragerii',
      'Să analizeze în detaliu fiecare gând automat înainte de orice acțiune',
      'Să elimine programul de somn și rutinele zilnice',
    ],
    correctIndex: 1,
    explanation:
      'Activarea comportamentală se bazează pe principiul „acțiunea precede motivația”: reluarea graduală a activităților valoroase oferă recompense naturale și ameliorează dispoziția depresivă.',
    reference: 'Martell, Dimidjian & Herman-Dunn — Behavioral Activation for Depression',
  },
  {
    id: 'cbt-tech-05',
    category: CbtCategory.TECHNIQUES,
    difficulty: DifficultyLevel.ADVANCED,
    prompt:
      'În „Jurnalul Gândurilor” (Thought Record cu 7 coloane), ce element este esențial după formularea gândului alternativ echilibrat?',
    options: [
      'Ștergerea completă a gândului automat inițial din jurnal',
      'Re-evaluarea intensității emoției inițiale și a gradului de credință în gândul automat',
      'Identificarea vinovatului extern pentru situația activatoare',
      'Întocmirea unei liste de comportamente de siguranță',
    ],
    correctIndex: 1,
    explanation:
      'Re-evaluarea intensității emoționale (ex. de la 85% la 40%) oferă feedback concret clientului despre impactul restructurării cognitive și măsoară eficiența intervenției.',
    reference: 'Greenberger & Padesky — Mind Over Mood',
  },

  // ================================
  // 4. APLICARE CLINICĂ
  // ================================
  {
    id: 'cbt-clin-01',
    category: CbtCategory.CLINICAL_APPLICATION,
    difficulty: DifficultyLevel.BEGINNER,
    prompt:
      'De ce menține și amplifică „evitarea” tulburările de anxietate pe termen lung, conform modelului CBT?',
    options: [
      'Pentru că scade anxietatea pe termen scurt (întărire negativă), dar împiedică învățarea că pericolul anticipat nu se produce sau este gestionabil',
      'Pentru că epuizează resursele fizice de somn ale creierului',
      'Pentru că elimină definitiv gândurile automate',
      'Pentru că duce la habituare rapidă față de stimul',
    ],
    correctIndex: 0,
    explanation:
      'Evitarea oferă ușurare imediată (întărire negativă), consolidând comportamentul de fugă și blocând disconfirmarea predicțiilor catastrofice.',
    reference: 'Clark & Beck — Cognitive Therapy of Anxiety Disorders',
  },
  {
    id: 'cbt-clin-02',
    category: CbtCategory.CLINICAL_APPLICATION,
    difficulty: DifficultyLevel.INTERMEDIATE,
    prompt:
      'Conform modelului cognitiv al atacului de panică (David M. Clark), factorul declanșator central al escaladării panicii este:',
    options: [
      'Lipsa completă de activitate fizică',
      'Interpretarea catastrofică a unor senzații corporale benigne (ex. palpitații = „fac infarct”)',
      'Un conflict inconștient nerezolvat',
      'Nivelul scăzut de inteligență emoțională',
    ],
    correctIndex: 1,
    explanation:
      'Modelul Clark arată un cerc vicios: senzație corporală normală -> interpretare catastrofică -> creșterea anxietății -> intensificarea simptomelor fizice -> atac de panică.',
    reference: 'David M. Clark (1986) — A Cognitive Approach to Panic',
  },
  {
    id: 'cbt-clin-03',
    category: CbtCategory.CLINICAL_APPLICATION,
    difficulty: DifficultyLevel.ADVANCED,
    prompt:
      'Care este intervenția CBT de primă linie cu cea mai solidă susținere empirică pentru Tulburarea Obsesiv-Compulsivă (TOC)?',
    options: [
      'Analiza conținutului obsesiilor pentru a demonstra că nu sunt reale',
      'Expunere și Prevenirea Răspunsului (ERP)',
      'Tehnici de suprimare activă a gândurilor intruzive',
      'Asigurarea verbală repetată oferită de terapeut',
    ],
    correctIndex: 1,
    explanation:
      'ERP (Exposure and Response Prevention) expune treptat persoana la declanșatorii obsesiilor, împiedicând efectuarea compulsiilor sau a ritualurilor de neutralizare, favorizând învățarea inhibitorie.',
    reference: 'Foa, Yadin & Lichner — Exposure and Response (Ritual) Prevention for OCD',
  },
  {
    id: 'cbt-clin-04',
    category: CbtCategory.CLINICAL_APPLICATION,
    difficulty: DifficultyLevel.ADVANCED,
    prompt:
      'În terapia anxietății sociale, ce rol au „comportamentele de siguranță” (ex. memorarea fiecărei propoziții, evitarea contactului vizual, strângerea paharului)?',
    options: [
      'Sunt strategii adaptative recomandate pe termen lung',
      'Mențin anxietatea deoarece clientul atribuie reușita comportamentului de siguranță („am reușit doar pentru că am memorat tot”), nu capacității sale',
      'Elimină complet monitorizarea excesivă a sinelui',
      'Reduc vigilența față de semnalele interne',
    ],
    correctIndex: 1,
    explanation:
      'Comportamentele de siguranță previn infirmarea convingerilor negative („dacă nu aș fi făcut X, ar fi fost un dezastru”) și adesea cresc atenția centrată pe sine.',
    reference: 'Clark & Wells (1995) — Cognitive Model of Social Phobia',
  },
  {
    id: 'cbt-clin-05',
    category: CbtCategory.CLINICAL_APPLICATION,
    difficulty: DifficultyLevel.INTERMEDIATE,
    prompt:
      'Ce caracterizează relația terapeutică în CBT sub conceptul de „Empirism Colaborativ”?',
    options: [
      'Terapeutul este expertul autoritar care dictează ce trebuie să gândească clientul',
      'Terapeutul și clientul lucrează ca o echipă de cercetători pentru a testa ipoteze și a găsi strategii eficiente',
      'Terapeutul rămâne complet neutru și pasiv, fără structură de ședință',
      'Clientul își stabilește singur diagnosticul fără ghidaj clinic',
    ],
    correctIndex: 1,
    explanation:
      'Empirismul colaborativ combină expertiza clinică a terapeutului cu expertiza clientului asupra propriei vieți, testând împreună gândurile și comportamentele pe baza dovezilor reale.',
    reference: 'Aaron T. Beck — Cognitive Therapy',
  },
];

/**
 * Repository responsabil exclusiv de accesul, filtrarea și livrarea întrebărilor CBT.
 */
export class CbtQuestionRepository {
  /** @type {readonly Question[]} */
  #questions;

  /**
   * @param {import('../models/Question.js').QuestionDTO[]} [rawData]
   */
  constructor(rawData = RAW_CBT_QUESTIONS) {
    this.#questions = Object.freeze(rawData.map((dto) => new Question(dto)));
  }

  /**
   * Returnează toate întrebările disponibile.
   * @returns {Question[]}
   */
  getAll() {
    return [...this.#questions];
  }

  /**
   * Interogare filtrată după categorie și nivel de dificultate (similar cu LINQ `.Where()`).
   * @param {Object} criteria
   * @param {string} [criteria.category=CbtCategory.ALL]
   * @param {string} [criteria.difficulty=DifficultyLevel.ALL]
   * @returns {Question[]}
   */
  findByCriteria({ category = CbtCategory.ALL, difficulty = DifficultyLevel.ALL } = {}) {
    return this.#questions.filter((q) => {
      const matchesCategory = category === CbtCategory.ALL || q.category === category;
      const matchesDifficulty = difficulty === DifficultyLevel.ALL || q.difficulty === difficulty;
      return matchesCategory && matchesDifficulty;
    });
  }

  /**
   * Numărul total de întrebări ce satisfac criteriile date.
   * @param {Object} criteria
   * @returns {number}
   */
  countByCriteria(criteria) {
    return this.findByCriteria(criteria).length;
  }

  /**
   * Returnează numărul de întrebări pe fiecare categorie.
   * @returns {Record<string, number>}
   */
  getCategoryCounts() {
    /** @type {Record<string, number>} */
    const counts = { [CbtCategory.ALL]: this.#questions.length };
    for (const q of this.#questions) {
      counts[q.category] = (counts[q.category] ?? 0) + 1;
    }
    return counts;
  }
}
