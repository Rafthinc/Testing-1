/**
 * Catalog complet al emoțiilor (Specificitatea Cognitivă a lui Aaron Beck)
 * + Întrebări ghidate inspirate direct din fișele clinice ale lui Adrian-Francois Roșu
 * + Exemplele ilustrate de conștientizare + Date demo („Cazul lui Victor”).
 */

import { EmotionId, ThoughtForm } from '../enums/AppEnums.js';
import { IAwarenessExample, IEmotionDefinition, IThoughtEntryDTO } from '../interfaces/AppTypes.js';

export const EMOTIONS: readonly IEmotionDefinition[] = Object.freeze([
  {
    id: EmotionId.ANXIETY,
    label: 'Anxietate / Frică',
    shortLabel: 'Anxietate',
    group: 'primary',
    beckTheme: 'Viitor & Pericol perceput',
    color: '#d97706',
    softBg: '#fef3c7',
    isPositive: false,
    guidedQuestions: [
      'Ce mă tem că s-ar putea întâmpla?',
      'Care este cel mai rău lucru care cred că se poate întâmpla (fără a evalua probabilitatea)?',
      'Este ceva specific la această situație sau la senzațiile din corp care mă alarmează?',
      'Ce mă tem că vor gândi ceilalți despre mine?',
    ],
    bodySensations: ['Puls rapid', 'Nod în gât', 'Tensiune musculară', 'Respirație scurtă', 'Agitat(ă)'],
    quickBehaviors: ['Am evitat situația', 'Am verificat repetat', 'Am tăcut și m-am retras', 'Am căutat asigurări'],
  },
  {
    id: EmotionId.SADNESS,
    label: 'Tristețe / Depresie',
    shortLabel: 'Tristețe',
    group: 'primary',
    beckTheme: 'Pierdere & Autocritică',
    color: '#2563eb',
    softBg: '#dbeafe',
    isPositive: false,
    guidedQuestions: [
      'Ce simt că am pierdut sau că nu mai pot recupera?',
      'Ce spune această situație despre mine, despre viața mea sau despre viitorul meu?',
      'Ce gând de tip „nu sunt suficient de bun(ă)” sau „nimic nu merge” mi-a trecut prin minte?',
    ],
    bodySensations: ['Lipsă de energie', 'Greutate în piept', 'Oboseală', 'Lacrimi', 'Lentoare'],
    quickBehaviors: ['M-am izolat', 'Am amânat activitățile', 'Am stat în pat / pe telefon', 'Am mâncat pe fond emoțional'],
  },
  {
    id: EmotionId.ANGER,
    label: 'Furie / Iritare',
    shortLabel: 'Furie',
    group: 'primary',
    beckTheme: 'Nedreptate & Încălcarea regulilor',
    color: '#dc2626',
    softBg: '#fee2e2',
    isPositive: false,
    guidedQuestions: [
      'Ce regulă, limită sau drept personal simt că mi-a fost încălcat?',
      'Ce spune asta despre cealaltă persoană sau despre oameni în general?',
      'Ce cred că a făcut intenționat sau pe nedrept celălalt?',
    ],
    bodySensations: ['Căldură / roșeață', 'Maxilar încleștat', 'Puls crescut', 'Tensiune în umeri'],
    quickBehaviors: ['Am ridicat tonul / am ripostat', 'Am criticat', 'Am ținut în mine tensionat(ă)', 'Am plecat brusc'],
  },
  {
    id: EmotionId.GUILT,
    label: 'Vinovăție',
    shortLabel: 'Vinovăție',
    group: 'social',
    beckTheme: 'Încălcarea unei reguli proprii / Regret',
    color: '#7c3aed',
    softBg: '#ede9fe',
    isPositive: false,
    guidedQuestions: [
      'Am încălcat o regulă personală, am rănit pe cineva sau nu am făcut ceva ce „trebuia”?',
      'Ce cred despre mine ca urmare a ceea ce am făcut sau am gândit?',
      'Îmi asum responsabilitate pentru lucruri care nu țin în totalitate de mine?',
    ],
    bodySensations: ['Apăsare în stomac', 'Neliniște', 'Gânduri repetitive'],
    quickBehaviors: ['Mi-am cerut scuze excesiv', 'M-am auto-criticat', 'Am încercat să compensez', 'Am evitat persoana'],
  },
  {
    id: EmotionId.SHAME,
    label: 'Rușine',
    shortLabel: 'Rușine',
    group: 'social',
    beckTheme: 'Imagine de sine & Teama de judecată',
    color: '#be185d',
    softBg: '#fce7f3',
    isPositive: false,
    guidedQuestions: [
      'Ce spune asta despre cum ar putea gândi și simți altă persoană legat de mine?',
      'Ce etichetă dură mi-am pus mie însumi/însămi în acel moment?',
      'Ce „defect” mă tem că a devenit vizibil pentru ceilalți?',
    ],
    bodySensations: ['Îmbujorare', 'Dorința de a dispărea', 'Privire în jos', 'Încordare'],
    quickBehaviors: ['Am evitat contactul vizual', 'M-am retras din discuție', 'Am ascuns ce s-a întâmplat'],
  },
  {
    id: EmotionId.JEALOUSY,
    label: 'Gelozie',
    shortLabel: 'Gelozie',
    group: 'social',
    beckTheme: 'Teama de pierdere a unei relații / afecțiuni',
    color: '#c2410c',
    softBg: '#ffedd5',
    isPositive: false,
    guidedQuestions: [
      'Ce mă tem că voi pierde în relația mea sau ce amenințare percep?',
      'Ce scenariu sau imagine rulează în mintea mea despre partener / a treia persoană?',
      'Ce concluzie trag despre valoarea mea în această comparație?',
    ],
    bodySensations: ['Strângere în stomac', 'Agitație', 'Alertă intensă'],
    quickBehaviors: ['Am verificat mesaje / rețele sociale', 'Am pus întrebări acuzatoare', 'M-am retras rece'],
  },
  {
    id: EmotionId.ENVY,
    label: 'Invidie',
    shortLabel: 'Invidie',
    group: 'social',
    beckTheme: 'Comparație socială & Lipsă percepută',
    color: '#4d7c0f',
    softBg: '#ecfccb',
    isPositive: false,
    guidedQuestions: [
      'Ce are celălalt și simt că îmi lipsește sau că mi se cuvine?',
      'Ce spune această comparație despre valoarea sau șansele mele de viitor?',
      'Ce gând de tip „nu este corect ca el/ea să aibă, iar eu nu” a apărut?',
    ],
    bodySensations: ['Disconfort interior', 'Încordare', 'Amărăciune'],
    quickBehaviors: ['Am dat scroll comparându-mă', 'Am minimalizat reușita celuilalt', 'M-am descurajat'],
  },
  {
    id: EmotionId.JOY,
    label: 'Bucurie',
    shortLabel: 'Bucurie',
    group: 'resource',
    beckTheme: 'Câștig, Reușită & Conexiune',
    color: '#059669',
    softBg: '#d1fae5',
    isPositive: true,
    guidedQuestions: [
      'Ce am câștigat, reușit sau primit valoros în acest moment?',
      'Ce spune această experiență despre resursele mele sau despre cei din jur?',
      'Ce amintire frumoasă sau recunoștință mi-a activat această situație?',
    ],
    bodySensations: ['Energie plăcută', 'Zâmbet', 'Ușurare în piept', 'Relaxare'],
    quickBehaviors: ['Am împărtășit cu cineva drag', 'M-am implicat activ', 'Am savurat momentul'],
  },
  {
    id: EmotionId.CALM,
    label: 'Liniște / Calm',
    shortLabel: 'Liniște',
    group: 'resource',
    beckTheme: 'Siguranță & Echilibru în prezent',
    color: '#0f766e',
    softBg: '#ccfbf1',
    isPositive: true,
    guidedQuestions: [
      'Ce gând echilibrat sau activitate a contribuit la această stare de liniște?',
      'Ce mă face să mă simt în siguranță și prezent(ă) chiar acum?',
      'Cum îmi amintesc acest moment data viitoare când simt că „totul e greu mereu”?',
    ],
    bodySensations: ['Respirație liniștită', 'Corp relaxat', 'Minte limpede'],
    quickBehaviors: ['Am luat o pauză conștientă', 'Am făcut o plimbare / ceai', 'Am lucrat în ritm calm'],
  },
]);

export const EMOTION_MAP: ReadonlyMap<EmotionId, IEmotionDefinition> = new Map(
  EMOTIONS.map((e) => [e.id, e])
);

export const AWARENESS_EXAMPLES: readonly IAwarenessExample[] = Object.freeze([
  {
    id: 'ex-anxiety-dog',
    emotionId: EmotionId.ANXIETY,
    title: 'Exemplul 1 • Anxietate (Viitor & Pericol)',
    imageSrc: './assets/examples/ex-dog-anxiety.jpg',
    imageAlt: 'Un tânăr înghețat de teamă pe un drum de țară în fața unui cățel',
    situation:
      'Doi prieteni merg pe un drum de țară și văd un cățel de talie medie care aleargă spre ei.',
    characterReaction:
      'Prima persoană simte un fior în piept, înțepenește, pulsul îi crește brusc și simte panică intensă.',
    beckThemeLabel: 'Tema în anxietate: Pericol / Amenințare viitoare',
    questionPrompt: 'Care gând automat (sau imagine mentală) explică această reacție de panică?',
    options: [
      {
        text: '„O să mă muște! E periculos și nu am unde să fug!” (+ imaginea mentală a unei mușcături)',
        isCorrect: true,
        feedback:
          'Exact! În anxietate, mintea scanează după pericol și anticipează un scenariu catastrofic. Nu cățelul în sine, ci interpretarea „pericol iminent” declanșează panica.',
      },
      {
        text: '„Ce nedrept că proprietarul nu l-a ținut în lesă — oamenii nu respectă nicio regulă!”',
        isCorrect: false,
        feedback:
          'Acest gând are tema nedreptății și încălcării regulilor — ar declanșa mai degrabă furie, nu panică și blocaj.',
      },
      {
        text: '„Nimic nu îmi iese bine în viața asta, mereu am ghinion.”',
        isCorrect: false,
        feedback:
          'Acesta este un gând de pierdere și descurajare generală (specific tristeții/depresiei), nu alarmei de pericol fizic.',
      },
    ],
    takeaway:
      'Specificitatea cognitivă (Beck): Anxietatea apare când interpretăm situația prin lentila pericolului și a incertitudinii.',
  },
  {
    id: 'ex-joy-dog',
    emotionId: EmotionId.JOY,
    title: 'Exemplul 2 • Bucurie (Câștig & Amintire pozitivă)',
    imageSrc: './assets/examples/ex-dog-joy.jpg',
    imageAlt: 'Al doilea prieten zâmbind și jucându-se fericit cu același cățel',
    situation:
      'EXACT aceeași situație: același drum de țară, același cățel care aleargă spre cei doi prieteni.',
    characterReaction:
      'Al doilea prieten zâmbește larg, cheamă cățelul și începe să se joace cu el cu entuziasm și bucurie.',
    beckThemeLabel: 'Tema în bucurie: Câștig, Siguranță & Conexiune',
    questionPrompt: 'Ce gând automat sau amintire a declanșat bucuria în aceeași situație?',
    options: [
      {
        text: '„Ce cățel prietenos! Îmi amintește de puiul meu — vrea doar să ne jucăm!”',
        isCorrect: true,
        feedback:
          'Corect! Aceeași situație externă a produs două emoții opuse (panică vs. bucurie) exclusiv datorită interpretării și amintirilor activate automat.',
      },
      {
        text: '„Trebuie să par curajos ca să nu râdă prietenul meu de mine.”',
        isCorrect: false,
        feedback:
          'Un gând centrat pe „trebuie” și teama de judecată produce tensiune sau rușine, nu bucurie autentică.',
      },
      {
        text: '„Sper să nu mă murdărească pe haine, ar fi un dezastru.”',
        isCorrect: false,
        feedback:
          'Anticiparea unui disconfort („ar fi un dezastru”) ar genera iritare sau anxietate, nu entuziasm.',
      },
    ],
    takeaway:
      'Principiul fundamental: Nu evenimentul în sine creează emoția, ci modul automat în care îl interpretează mintea noastră.',
  },
  {
    id: 'ex-anger-class',
    emotionId: EmotionId.ANGER,
    title: 'Exemplul 3 • Furie (Nedreptate & Control)',
    imageSrc: './assets/examples/ex-classroom-anger.jpg',
    imageAlt: 'Studentă iritată în timpul unui curs după o remarcă neutră a profesorului',
    situation:
      'În timpul unui curs, profesorul spune pe un ton neutru către doi studenți care vorbeau: „Dacă aveți ceva de spus, spuneți cu voce tare, altfel vă rog să faceți liniște.”',
    characterReaction:
      'Studenta A răspunde imediat pe un ton iritat și pe tot parcursul seminarului îl provoacă și îl critică pe profesor.',
    beckThemeLabel: 'Tema în furie: Nedreptate, Umilire & Încălcarea regulilor',
    questionPrompt: 'Ce gând automat explică furia și reacția defensivă a studentei A?',
    options: [
      {
        text: '„Încearcă să mă controleze și mă tratează ca pe un copil! Nu trebuia să vorbească așa cu mine!”',
        isCorrect: true,
        feedback:
          'Exact! Furia apare când interpretăm comportamentul celuilalt ca intenționat nedrept, umilitor sau ca o încălcare a unei reguli rigide („nu trebuia”).',
      },
      {
        text: '„M-a prins făcând ceva greșit, acum va avea o părere proastă despre mine și îmi va da note mici.”',
        isCorrect: false,
        feedback:
          'Interesant: acesta este exact gândul Studentului B din aceeași sală — care nu s-a înfuriat, ci a simțit anxietate și a rămas tăcut!',
      },
      {
        text: '„Sunt un student slab, nu sunt bun de nimic.”',
        isCorrect: false,
        feedback:
          'Auto-etichetarea globală orientată spre sine produce tristețe sau rușine, nu furie orientată spre profesor.',
      },
    ],
    takeaway:
      'În furie, atenția se blochează pe intenția percepută a celuilalt și pe reguli rigide de tip „trebuie / nu trebuia”.',
  },
  {
    id: 'ex-sadness-work',
    emotionId: EmotionId.SADNESS,
    title: 'Exemplul 4 • Tristețe (Pierdere & Autocritică)',
    imageSrc: './assets/examples/ex-work-sadness.jpg',
    imageAlt: 'Femeie tristă la biroul de acasă după restructurarea companiei',
    situation:
      'Două colege își pierd locul de muncă din cauza restructurării companiei. Colega B e dezamăgită câteva zile, apoi începe un curs și caută oportunități noi.',
    characterReaction:
      'Colega A devine însă profund tristă, își pierde plăcerea pentru orice activitate și se retrage complet din viața socială.',
    beckThemeLabel: 'Tema în tristețe/depresie: Pierdere definitivă & Eșec personal',
    questionPrompt: 'Care șir de gânduri automate a transformat dezamăgirea în tristețe profundă?',
    options: [
      {
        text: '„Este doar vina mea. Sunt un eșec total și nimic nu va mai funcționa bine pentru mine vreodată.”',
        isCorrect: true,
        feedback:
          'Exact! În tristețe profundă/depresie apar personalizarea („e doar vina mea”), etichetarea globală („sunt un eșec”) și viziunea neagră asupra viitorului („niciodată”).',
      },
      {
        text: '„E un moment greu, dar restructurarea nu ține doar de mine; îmi iau câteva zile și fac un plan.”',
        isCorrect: false,
        feedback:
          'Această interpretare echilibrată produce dezamăgire sănătoasă și mobilizare (ca în cazul Colegei B), nu blocaj depresiv.',
      },
      {
        text: '„Șeful m-a concediat intenționat ca să se răzbune pe mine!”',
        isCorrect: false,
        feedback:
          'Focalizarea pe intenția ostilă a altcuiva alimentează în principal furia, nu retragerea și autocritica depresivă.',
      },
    ],
    takeaway:
      'Tristețea intensă nu vine doar din pierdere, ci din concluzia automată că pierderea este permanentă și dovedește lipsa noastră de valoare.',
  },
]);

/**
 * Date demonstrative inspirate din „Cazul lui Victor” (foaia 1 a lui Adrian):
 * Demonstrează vizual că emoțiile NU sunt constante la 10/10 tot timpul — există și momente de liniște.
 */
export const DEMO_VICTOR_ENTRIES: readonly IThoughtEntryDTO[] = Object.freeze([
  {
    id: 'demo-1',
    createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
    emotionId: EmotionId.SADNESS,
    intensity: 8,
    bodySensations: ['Lipsă de energie', 'Greutate în piept'],
    situation: 'Luni dimineață, am văzut lista lungă de sarcini restante la birou.',
    thoughtForm: ThoughtForm.WORDS,
    selectedQuestion: 'Ce spune această situație despre mine, despre viața mea sau despre viitorul meu?',
    automaticThought: 'Nu o să fac față niciodată, sunt mereu în urmă cu tot.',
    behavior: 'Am amânat activitățile',
  },
  {
    id: 'demo-2',
    createdAt: new Date(Date.now() - 4 * 86400000).toISOString(),
    emotionId: EmotionId.CALM,
    intensity: 6,
    bodySensations: ['Respirație liniștită', 'Corp relaxat'],
    situation: 'Marți seara, plimbare scurtă de 20 de minute în parc fără telefon.',
    thoughtForm: ThoughtForm.WORDS,
    selectedQuestion: 'Ce gând echilibrat sau activitate a contribuit la această stare de liniște?',
    automaticThought: 'În momentul ăsta nu trebuie să rezolv tot, e bine doar să respir.',
    behavior: 'Am făcut o plimbare / ceai',
  },
  {
    id: 'demo-3',
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    emotionId: EmotionId.ANXIETY,
    intensity: 7,
    bodySensations: ['Puls rapid', 'Nod în gât'],
    situation: 'Miercuri la prânz, un mesaj scurt de la manager: „Putem vorbi 5 minute?”',
    thoughtForm: ThoughtForm.WORDS,
    selectedQuestion: 'Ce mă tem că s-ar putea întâmpla?',
    automaticThought: 'Sigur am greșit ceva grav și o să mă critice.',
    behavior: 'Am verificat repetat',
  },
  {
    id: 'demo-4',
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    emotionId: EmotionId.JOY,
    intensity: 7,
    bodySensations: ['Ușurare în piept', 'Zâmbet'],
    situation: 'Joi după-amiază, un coleg mi-a mulțumit sincer că l-am ajutat cu un raport.',
    thoughtForm: ThoughtForm.WORDS,
    selectedQuestion: 'Ce am câștigat, reușit sau primit valoros în acest moment?',
    automaticThought: 'Chiar contează munca mea și sunt un sprijin bun.',
    behavior: 'Am savurat momentul',
  },
  {
    id: 'demo-5',
    createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
    emotionId: EmotionId.SADNESS,
    intensity: 4,
    bodySensations: ['Oboseală'],
    situation: 'Vineri seara, prietenii au anulat ieșirea din cauza ploii.',
    thoughtForm: ThoughtForm.WORDS,
    selectedQuestion: 'Ce simt că am pierdut sau că nu mai pot recupera?',
    automaticThought: 'Păcat, mă bazam pe seara asta, dar pot să citesc ceva liniștit.',
    behavior: 'Am luat o pauză conștientă',
  },
]);
