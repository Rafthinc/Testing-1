/**
 * @fileoverview Date clinice pentru aplicația „Fără Țigări — Ghid Interactiv”.
 * Inspirat din: Bruce S. Liese & Aaron T. Beck — „Cognitive-Behavioral Therapy of Addictive Disorders” (2022).
 * Limbaj non-stigmatizant, cald și practic (conform Cap. 4, pp. 63–64).
 */

export const THOUGHT_CATEGORIES = Object.freeze({
  ANTICIPATORY: { label: 'Gând anticipator', hint: 'Promite relaxare, energie sau plăcere imediată' },
  RELIEF: { label: 'Orientat spre ușurare', hint: 'Sugerează că disconfortul e insuportabil' },
  PERMISSIVE: { label: 'Gând de permisiune', hint: 'Caută o excepție („doar una”, „azi e special”)' },
  INSTRUMENTAL: { label: 'Gând instrumental', hint: 'Planifică cum să obții țigara' },
});

/**
 * Gânduri automate frecvente legate de fumat (Form 2.1, Table 10.1, Ch. 6 & Ch. 13)
 * cu dialog socratic ghidat și variante realiste de autocontrol.
 */
export const SMOKING_THOUGHTS = Object.freeze([
  {
    id: 'calms-me',
    text: '„Țigara mă calmează când sunt stresat(ă).”',
    category: 'ANTICIPATORY',
    shortcutTip: 'Întreabă-te: problema sau stresul dispar după ce sting țigara?',
    socraticQuestions: [
      'Ce anume te liniștește de fapt: nicotina sau pauza de 5 minute în care ieși și respiri adânc?',
      'Peste 30 de minute, stresul inițial s-a rezolvat sau a revenit cu un nou impuls de nicotină?',
      'Ce altceva te-a ajutat măcar o dată să te calmezi fără să aprinzi o țigară?',
    ],
    reframeSuggestions: [
      'Mă calmează pauza și respirația adâncă — nu fumul. Pot lua 3 minute de respiro fără țigară.',
      'Nicotina crește ritmul cardiac; stresul real rămâne nerezolvat și după ce fumez.',
    ],
  },
  {
    id: 'just-one',
    text: '„Doar o țigară acum, de mâine mă las sigur.”',
    category: 'PERMISSIVE',
    shortcutTip: 'Truc clinic (Liese & Beck, p. 105): taie cuvântul „doar” și citește din nou!',
    strippedVersion: '„Vreau să fumez o țigară acum.”',
    socraticQuestions: [
      'De câte ori în trecut „doar una” a rămas într-adevăr doar una?',
      'Cum sună gândul dacă scoți cuvântul „doar” — devine mai clar ce se întâmplă?',
      'Mâine va fi mai ușor sau mai greu să reîncepi dacă fumezi acum?',
    ],
    reframeSuggestions: [
      'Nu există „doar una” — una reaprinde rapid tot automatismul. Adevărata libertate e să nu testez limita.',
      'Cel mai bun moment să mă protejez de pofta de mâine este să nu aprind țigara azi.',
    ],
  },
  {
    id: 'cant-stand-urge',
    text: '„Nu suport pofta asta, o să înnebunesc dacă nu fumez.”',
    category: 'RELIEF',
    shortcutTip: 'Pofta e ca un val: atinge vârful în 5–10 minute și scade singură.',
    socraticQuestions: [
      'Ai mai avut vreodată o poftă puternică care a trecut până la urmă fără să fumezi?',
      'Cât durează cu adevărat vârful unei pofte fizice — toată ziua sau câteva minute?',
      'Pofta este un pericol real sau un disconfort temporar care arată că organismul se curăță?',
    ],
    reframeSuggestions: [
      'Disconfortul acesta este temporar — înseamnă că fac o schimbare reală pentru sănătatea mea.',
      'Pot traversa 5 minute de poftă fără să mă lupt cu ea, ca un val care urcă și coboară.',
    ],
  },
  {
    id: 'weight-gain',
    text: '„Dacă mă las de fumat, o să mănânc mai mult și mă îngraș.”',
    category: 'ANTICIPATORY',
    shortcutTip: 'Temă frecventă în cabinet (Fig. 7.1, Julie) — soluția e psiho-nutriția, nu fumatul.',
    socraticQuestions: [
      'Este oare țigara o metodă sănătoasă și singura metodă de a-mi gestiona greutatea?',
      'Ce obiceiuri simple (apă, proteine, gustări crocante) mă pot ajuta să evit ronțăitul?',
      'Cu ce mă simt mai câștigat(ă): un risc cardiovascular major sau 2–3 kg gestionabile temporar?',
    ],
    reframeSuggestions: [
      'Pot să îmi protejez și greutatea, și plămânii — cu mese regulate și mișcare, nu cu nicotină.',
      'Dacă apare nevoia să țin ceva în gură sau în mâini, aleg apă, ceai, legume crocante sau gumă fără zahăr.',
    ],
  },
  {
    id: 'social-offer',
    text: '„Toți prietenii fumează — ar fi ciudat să stau pe margine și să refuz.”',
    category: 'PERMISSIVE',
    shortcutTip: 'Abilitatea de refuz (Role Playing, Ch. 7, p. 132) îți dă siguranță.',
    socraticQuestions: [
      'Adevărații prieteni mă apreciază pentru țigară sau pentru cine sunt eu?',
      'Chiar se gândesc ceilalți la asta mai mult de 10 secunde după ce spun „Nu, mulțumesc, am luat o pauză”?',
      'Ce pot ține în mână în acel moment (apă, cafea, telefon) ca să mă simt confortabil(ă)?',
    ],
    reframeSuggestions: [
      'Pot rămâne în conversație și să mă bucur de prieteni fără să fumez.',
      'Un simplu „Nu, mulțumesc, îmi e mai bine fără” este suficient și demn.',
    ],
  },
  {
    id: 'already-slipped',
    text: '„Am fumat deja una — oricum am stricat tot, iau tot pachetul.”',
    category: 'PERMISSIVE',
    shortcutTip: 'Efectul de încălcare a abstinenței (AVE, Marlatt & Gordon, p. 267).',
    socraticQuestions: [
      'O singură scăpare anulează cu adevărat tot efortul făcut până acum?',
      'Ce i-ai spune unui prieten care a fumat o țigară după câteva zile bune?',
      'Ce câștigi dacă te oprești la una față de dacă cumperi un pachet întreg?',
    ],
    reframeSuggestions: [
      'O scăpare nu este o recădere totală. Mă opresc exact aici și păstrez ce am învățat.',
      'Nu trebuie să fiu perfect(ă) — fiecare țigară nefumată contează.',
    ],
  },
]);

/**
 * Sugestii rapide pentru Balanța Avantaje–Dezavantaje 2×2 (Form 7.1, Julie Fig. 7.1).
 */
export const ADA_PRESETS = Object.freeze({
  smokePros: [
    'Pauză rapidă de la muncă',
    'Socializare cu colegii',
    'Îmi distrage atenția de la stres',
    'Mă ajută să nu ronțăi',
  ],
  smokeCons: [
    'Cost lunar mare (bani irosiți)',
    'Tuse și oboseală la urcat scări',
    'Miros pe haine, păr și în casă',
    'Risc de boli pulmonare & cardiace',
    'Sentiment de dependență / vinovăție',
  ],
  quitPros: [
    'Economisesc bani concreți în fiecare lună',
    'Respir mai ușor și am mai multă energie',
    'Exemplu bun pentru copii / cei dragi',
    'Control și respect de sine',
    'Gust și miros mai bune',
  ],
  quitCons: [
    'Disconfort și iritabilitate în primele zile',
    'Pofte puternice la cafea sau stres',
    'Teama de a lua în greutate',
    'Lipsa unui ritual de pauză familiar',
  ],
});

/**
 * Activități concrete „Amână și Distrage” (Delay & Distract, Ch. 7, pp. 114–116).
 */
export const DELAY_DISTRACT_IDEAS = Object.freeze([
  { id: 'water', label: 'Bea un pahar mare cu apă rece (încet)', tag: 'Corp' },
  { id: 'walk', label: 'Ieși la o plimbare rapidă de 5 minute', tag: 'Mișcare' },
  { id: 'teeth', label: 'Spală-te pe dinți sau ia o gumă mentolată', tag: 'Senzorial' },
  { id: 'hands', label: 'Ține un pix, minge anti-stres sau cană caldă', tag: 'Mâini' },
  { id: 'call', label: 'Trimite un mesaj sau sună un prieten nefumător', tag: 'Sprijin' },
  { id: 'pushups', label: 'Fă 10 genuflexiuni sau întinde-ți umerii', tag: 'Energie' },
  { id: 'values', label: 'Reamintește-ți de ce vrei să fii liber(ă)', tag: 'Valori' },
]);

/**
 * Declanșatori frecvenți pentru Harta Funcțională / Lanțul Comportamental (Fig. 6.2 & 13.1).
 */
export const CHAIN_TRIGGERS = Object.freeze([
  'Cafeaua de dimineață',
  'Stres / presiune la muncă',
  'Pauză cu colegii fumători',
  'Conducere / trafic',
  'După masă',
  'Seara — oboseală / plictiseală',
  'Conflict / enervare',
  'Ieșire în oraș / alcool',
]);

/**
 * Ierarhia Valorilor (Hierarchy of Values — SMART Recovery / Liese & Beck p. 119).
 */
export const VALUE_OPTIONS = Object.freeze([
  'Sănătate & respirație liberă',
  'Familia / copiii mei',
  'Libertate (fără dependență)',
  'Economii & siguranță financiară',
  'Energie & sport',
  'Respect de sine',
  'Timp câștigat pentru lucruri bune',
  'Liniște mentală',
]);

/**
 * Scutul pentru „Refuz asertiv” (Role Playing, p. 132) — replici scurte gata de folosit.
 */
export const REFUSAL_SCRIPTS = Object.freeze([
  '„Nu, mulțumesc, chiar mă simt mai bine fără.”',
  '„Mersi, dar am luat o pauză — stau la cafea/apă cu voi.”',
  '„Apreciez, dar nu fumez azi.”',
]);
