/**
 * Repository-ul poveștii Visual Novel:
 * „18:15 — Întoarcerea acasă & Gândurile automate despre dulce” (CBT + Nutriție).
 * Combină cadre lineare (tap-to-continue ca în Ren'Py) cu puncte de decizie CBT.
 */

import { EndingId, SceneId, SpeakerId } from '../enums/StoryEnums.js';
import { IStoryBeatDTO } from '../interfaces/StoryTypes.js';
import { StoryBeat } from '../models/StoryBeat.js';

const RAW_BEATS: readonly IStoryBeatDTO[] = [
  // ========================
  // ACTUL 1 — SOSIREA ACASĂ
  // ========================
  {
    id: 'arrival-1',
    chapter: 'Sosirea acasă',
    time: '18:15',
    scene: SceneId.HOME_ARRIVAL,
    speaker: SpeakerId.ELENA,
    text: 'Uf… în sfârșit am intrat pe ușă. Parcă ziua de azi la birou nu se mai termina: ședințe una după alta, mailuri urgente și abia am apucat să mănânc ceva pe fugă la prânz.',
    nextBeatId: 'arrival-2',
  },
  {
    id: 'arrival-2',
    chapter: 'Gândul Automat (B)',
    time: '18:16',
    scene: SceneId.HOME_ARRIVAL,
    speaker: SpeakerId.AUTO_THOUGHT,
    thoughtBubble: 'Impuls automat • 0.5 secunde după intrarea în casă',
    text: '„Am nevoie de ceva dulce ACUM! O ciocolată, niște biscuiți… am muncit toată ziua, merit o recompensă imediată, altfel nu mă pot liniști deloc.”',
    nextBeatId: 'arrival-choice',
  },
  {
    id: 'arrival-choice',
    chapter: 'Punct de decizie #1',
    time: '18:16',
    scene: SceneId.HOME_ARRIVAL,
    speaker: SpeakerId.CBT_GUIDE,
    thoughtBubble: 'Declanșator clasic: tranziția Muncă → Casă',
    text: 'Observă cât de rapid a apărut gândul automat, înainte măcar să te descalți. Creierul obosit asociază ușa de la intrare cu nevoia urgentă de zahăr. Ce alegi să faci în următoarele 30 de secunde?',
    choices: [
      {
        id: 'ch-go-kitchen',
        text: 'Merg direct la dulapul din bucătărie: „Iau rapid ceva dulce ca să îmi revin.”',
        nextBeatId: 'kitchen-1',
        cbtLabel: 'Pilot automat • Gând de permisiune',
        delta: { craving: +8, clarity: -5, calm: -5 },
      },
      {
        id: 'ch-sofa-pause',
        text: 'Pun geanta jos, mă așez 60 de secunde pe canapea cu un pahar de apă și observ gândul fără să acționez imediat.',
        nextBeatId: 'pause-1',
        cbtLabel: 'Distanțare cognitivă • Pauză 60s',
        delta: { craving: -18, clarity: +25, calm: +18 },
        thoughtRecordEntry: {
          automaticThought: 'Am nevoie de ceva dulce ACUM, altfel nu mă pot liniști.',
          distortion: 'Urgență emoțională / Catastrofare a disconfortului',
          balancedThought: 'Este doar un gând automat de după o zi obositoare. Pot să iau o pauză de 1 minut înainte să decid.',
        },
      },
      {
        id: 'ch-rigid-ban',
        text: 'Mă cert imediat: „Iar mă gândesc la dulce! N-am pic de voință, de azi îmi interzic complet zahărul!”',
        nextBeatId: 'rigid-1',
        cbtLabel: 'Auto-critică • Regulă rigidă',
        delta: { craving: +10, clarity: -8, calm: -15 },
      },
    ],
  },

  // ==============================
  // RAMURA A — DIRECT ÎN BUCĂTĂRIE
  // ==============================
  {
    id: 'kitchen-1',
    chapter: 'În bucătărie',
    time: '18:18',
    scene: SceneId.KITCHEN_TEMPTATION,
    speaker: SpeakerId.ELENA,
    text: 'Nici nu mi-am dat jos geaca bine și sunt deja în fața blatului cu biscuiți cu ciocolată. Inima îmi bate ușor mai repede și mâna se întinde singură…',
    nextBeatId: 'kitchen-cbt',
  },
  {
    id: 'kitchen-cbt',
    chapter: 'Stop-Cadru CBT',
    time: '18:18',
    scene: SceneId.KITCHEN_TEMPTATION,
    speaker: SpeakerId.CBT_GUIDE,
    thoughtBubble: 'Gând de Permisiune (Judith Beck)',
    text: 'Oprim cadrul o secundă! Gândul „Merit ceva dulce după ziua asta” pare blând, dar ascunde o capcană: confundă nevoia reală de odihnă (sau o masă adevărată) cu zahărul rapid pe stomacul gol.',
    choices: [
      {
        id: 'ch-kitchen-socratic',
        text: 'Îmi pun o întrebare socratică: „Peste 30 de minute, dulciurile pe stomacul gol îmi dau energie reală sau doar oboseală și vinovăție?”',
        nextBeatId: 'reframe-1',
        cbtLabel: 'Dialog Socratic CBT',
        delta: { craving: -22, clarity: +28, calm: +20 },
        thoughtRecordEntry: {
          automaticThought: 'Am muncit toată ziua, merit să mănânc ciocolată acum.',
          distortion: 'Gând de permisiune + Raționament emoțional',
          balancedThought: 'Chiar merit să mă relaxez, dar zahărul pe fugă nu îmi rezolvă oboseala — îmi dă doar un vârf glicemic urmat de vinovăție.',
        },
      },
      {
        id: 'ch-kitchen-eat-fast',
        text: '„Nu mai stau să analizez… iau rapid 3–4 biscuiți în picioare.”',
        nextBeatId: 'lapse-1',
        cbtLabel: 'Acțiune pe pilot automat',
        delta: { craving: +10, clarity: -10, calm: -12 },
      },
    ],
  },

  // ============================
  // RAMURA B — REGULĂ RIGIDĂ
  // ============================
  {
    id: 'rigid-1',
    chapter: 'Capcana Restricției',
    time: '18:18',
    scene: SceneId.KITCHEN_TEMPTATION,
    speaker: SpeakerId.CBT_GUIDE,
    thoughtBubble: 'Imperative categorice (Albert Ellis — REBT)',
    text: 'Observă efectul paradoxal: cu cât îți spui mai agresiv „Nu am voie deloc, sunt slabă”, cu atât crește tensiunea internă și pofta de dulce devine mai zgomotoasă. Creierul stresat caută și mai tare dopamină rapidă.',
    choices: [
      {
        id: 'ch-rigid-soften',
        text: 'Renunț la auto-critică: „Nu e un defect să am poftă la 18:15. Mă așez 1 minut pe canapea și verific ce îmi lipsește cu adevărat.”',
        nextBeatId: 'pause-1',
        cbtLabel: 'Flexibilizare cognitivă (REBT)',
        delta: { craving: -20, clarity: +25, calm: +22 },
        thoughtRecordEntry: {
          automaticThought: 'Nu am voie deloc dulce, dacă am poftă înseamnă că nu am voință.',
          distortion: 'Etichetare + Gândire absolutistă („trebuie / interzis”)',
          balancedThought: 'Pofta de dulce după muncă este un semnal fiziologic sau de oboseală, nu o dovadă de lipsă de caracter.',
        },
      },
      {
        id: 'ch-rigid-push',
        text: 'Rămân încordată în bucătărie, încercând să rezist doar prin voință pură.',
        nextBeatId: 'lapse-1',
        cbtLabel: 'Efectul de rebound al restricției',
        delta: { craving: +14, clarity: -8, calm: -14 },
      },
    ],
  },

  // ============================
  // RAMURA C — PAUZA & HALT
  // ============================
  {
    id: 'pause-1',
    chapter: 'Pauza pe canapea',
    time: '18:19',
    scene: SceneId.SOFA_PAUSE,
    speaker: SpeakerId.ELENA,
    text: 'Beau câteva înghițituri de apă și expir lung. Doar faptul că m-am oprit din mers și nu sunt cu mâna pe dulap face impulsul puțin mai puțin urgent…',
    nextBeatId: 'pause-check',
  },
  {
    id: 'pause-check',
    chapter: 'Verificare CBT + Nutriție',
    time: '18:20',
    scene: SceneId.SOFA_PAUSE,
    speaker: SpeakerId.CBT_GUIDE,
    thoughtBubble: 'Cele 2 rădăcini ale poftei de la 18:15',
    text: 'Acum verificăm rapid cauza reală: pofta bruscă de dulce la sosirea acasă vine fie din **scăderea glicemiei** (prânz mic / 5 ore fără masă), fie din **nevoia de decompresie mentală** după stres. Ce observi în corpul tău acum?',
    choices: [
      {
        id: 'ch-body-hungry',
        text: '„Chiar am gol în stomac — am mâncat puțin la 13:00! Îmi pregătesc o gustare proteică cu fructe/iaurt și apoi cina, nu biscuiți pe stomacul gol.”',
        nextBeatId: 'ending-nutrition',
        cbtLabel: 'Intervenție nutrițională echilibrată',
        delta: { craving: -50, clarity: +20, calm: +30 },
        thoughtRecordEntry: {
          automaticThought: 'Trebuie să mănânc zahăr rapid ca să îmi revin.',
          distortion: 'Confundarea foamei fizice cu nevoia de dulciuri',
          balancedThought: 'Corpul meu are nevoie de nutrienți și proteine, nu de un vârf brusc de zahăr. O gustare echilibrată mă satură real.',
        },
      },
      {
        id: 'ch-body-stressed',
        text: '„Nu mi-e foame fizic, sunt doar epuizată psihic. Schimb hainele de birou, fac un ceai cald și iau 10 minute de liniște (Urge Surfing).”',
        nextBeatId: 'ending-cbt',
        cbtLabel: 'Ritual de decompresie • 10 min',
        delta: { craving: -55, clarity: +22, calm: +35 },
        thoughtRecordEntry: {
          automaticThought: 'Doar ceva dulce mă poate relaxa după birou.',
          distortion: 'Gândire tip tunel (o singură strategie de coping)',
          balancedThought: 'Am nevoie de un ritual de tranziție între muncă și casă (haine comode, ceai, 10 minute de respiro), nu de zahăr.',
        },
      },
    ],
  },

  // ============================
  // RESTRUCTURARE DIN BUCĂTĂRIE
  // ============================
  {
    id: 'reframe-1',
    chapter: 'Restructurare Cognitivă',
    time: '18:20',
    scene: SceneId.SOFA_PAUSE,
    speaker: SpeakerId.ELENA,
    text: '„E adevărat… de fiecare dată când mănânc dulciuri imediat ce intru în casă, peste jumătate de oră mă simt și mai moleșită, nu am poftă de cină adevărată și mă enervez pe mine. Hai să aleg ce chiar mă ajută.”',
    nextBeatId: 'pause-check',
  },

  // ============================
  // DERAPAJ & TOTUL SAU NIMIC
  // ============================
  {
    id: 'lapse-1',
    chapter: 'Momentul critic',
    time: '18:24',
    scene: SceneId.KITCHEN_TEMPTATION,
    speaker: SpeakerId.AUTO_THOUGHT,
    thoughtBubble: 'Distorsiune: Gândire dihotomică („Totul sau nimic”)',
    text: '„Am mâncat deja 4 biscuiți în picioare… Gata, am stricat iar tot! Nu sunt în stare să mă abțin. Dacă tot am greșit, mai bine termin pachetul și reîncep de mâine.”',
    choices: [
      {
        id: 'ch-lapse-stop',
        text: 'Opresc gândirea „totul sau nimic”: „4 biscuiți sunt doar o gustare mică, nu un eșec. Închid pachetul acum, beau apă și mă așez să respir.”',
        nextBeatId: 'ending-recovery',
        cbtLabel: 'Oprirea derapajului • Auto-compasiune',
        delta: { craving: -35, clarity: +35, calm: +28 },
        thoughtRecordEntry: {
          automaticThought: 'Am mâncat 4 biscuiți, deci am stricat toată ziua — mai bine mănânc tot.',
          distortion: 'Gândire dihotomică („totul sau nimic”)',
          balancedThought: 'O mică abatere nu anulează restul zilei. Mă pot opri exact aici, fără vinovăție, și pot continua normal.',
        },
      },
      {
        id: 'ch-lapse-continue',
        text: '„Oricum am stricat ziua…” — iau pachetul pe canapea și îl termin în timp ce dau scroll.',
        nextBeatId: 'ending-cycle',
        cbtLabel: 'Efectul „Oricum am stricat tot”',
        delta: { craving: +5, clarity: -15, calm: -25 },
      },
    ],
  },

  // ========================
  // CELE 4 FINALURI
  // ========================
  {
    id: 'ending-cbt',
    chapter: 'Final • Decompresie CBT',
    time: '18:35',
    scene: SceneId.CALM_TEA,
    speaker: SpeakerId.ELENA,
    text: 'După 10 minute cu un ceai cald și în haine comode, impulsul de dulce aproape a dispărut. Mi-am dat seama că nu aveam nevoie de ciocolată — aveam nevoie de o graniță clară între stresul de la muncă și liniștea de acasă.',
    ending: {
      id: EndingId.CBT_DECOMPRESSION,
      badge: 'Final 1 / 4 • Ritual CBT',
      title: 'Ai înlocuit zahărul cu un ritual real de decompresie',
      summary:
        'Ai prins gândul automat exact în pragul ușii, ai creat o pauză conștientă și ai oferit creierului tranziția reală muncă → casă (schimbat haine, apă/ceai, 10 minute de respiro).',
      takeaway:
        'Un ritual fix de 10 minute imediat ce intri în casă (fără să intri direct în bucătărie) dezactivează automatismul poftei de dulce după muncă.',
      tone: 'positive',
    },
  },
  {
    id: 'ending-nutrition',
    chapter: 'Final • Echilibru Nutrițional',
    time: '18:35',
    scene: SceneId.CALM_TEA,
    speaker: SpeakerId.ELENA,
    text: 'Un bol mic cu iaurt grecesc, fructe de pădure și un ceai cald mi-au tăiat complet pofta de dulce — fără balonare și fără vinovăție. Mâine o să îmi pun și o gustare proteică la ora 16:00 la birou ca să nu mai ajung lihnită acasă!',
    ending: {
      id: EndingId.NUTRITIONAL_RESET,
      badge: 'Final 2 / 4 • Psihonutriție',
      title: 'Ai rezolvat cauza nutrițională a poftei de la 18:15',
      summary:
        'Ai recunoscut că pofta de dulce ascundea de fapt foame fiziologică reală după 5 ore fără masă și ai ales o gustare care stabilizează glicemia.',
      takeaway:
        'Când ajungi acasă flămând(ă), creierul cere instinctiv zahăr rapid. Proteinele la prânz și o gustare mică la 16:00 reduc dramatic pofta de la 18:15.',
      tone: 'positive',
    },
  },
  {
    id: 'ending-recovery',
    chapter: 'Final • Oprire conștientă',
    time: '18:35',
    scene: SceneId.CALM_TEA,
    speaker: SpeakerId.CBT_GUIDE,
    text: 'Bravo! Ai reușit cel mai valoros exercițiu din practica CBT: să te oprești la mijlocul unui impuls, fără să cazi în capcana „oricum am stricat tot”. Această flexibilitate construiește control real pe termen lung.',
    ending: {
      id: EndingId.STOPPED_LAPSE,
      badge: 'Final 3 / 4 • Prevenirea Recăderii',
      title: 'Ai demontat gândirea „totul sau nimic” la timp',
      summary:
        'Chiar dacă impulsul te-a dus spre biscuiți, ai observat distorsiunea cognitivă, ai închis pachetul și ai ales auto-compasiunea în locul vinovăției.',
      takeaway:
        'Nu perfecțiunea schimbă obiceiurile alimentare, ci capacitatea de a opri o mică abatere fără a o transforma într-un episod compulsiv.',
      tone: 'growth',
    },
  },
  {
    id: 'ending-cycle',
    chapter: 'Final • Harta Ciclului',
    time: '18:45',
    scene: SceneId.KITCHEN_TEMPTATION,
    speaker: SpeakerId.CBT_GUIDE,
    text: 'Pachetul s-a golit în 5 minute, iar în loc de relaxare au apărut greutatea în stomac și auto-critica. Nu te judeca: tocmai ai văzut pe viu cum funcționează cercul vicios (Stres → Gând de permisiune → „Totul sau nimic” → Vinovăție). Poți folosi „Reîncepe” ca să testezi ieșirea CBT!',
    ending: {
      id: EndingId.SUGAR_CYCLE,
      badge: 'Final 4 / 4 • Conștientizare',
      title: 'Ai observat mecanismul automat al poftei de dulce',
      summary:
        'Ai experimentat exact cum funcționează gândurile automate netestate și efectul „oricum am stricat ziua”. Înțelegerea mecanismului este primul pas spre schimbare.',
      takeaway:
        'Pofta de dulce la întoarcerea acasă nu se rezolvă prin auto-critică, ci prin pauza de 60 de secunde, structură nutrițională și restructurarea gândurilor automate.',
      tone: 'insight',
    },
  },
];

export class ArrivingHomeSweetsStory {
  private readonly beats: Map<string, StoryBeat>;
  public readonly startBeatId = 'arrival-1';

  public constructor() {
    this.beats = new Map<string, StoryBeat>();
    for (const dto of RAW_BEATS) {
      const beat = new StoryBeat(dto);
      this.beats.set(beat.id, beat);
    }
    this.validateGraph();
  }

  public get totalEndingsCount(): number {
    let count = 0;
    for (const beat of this.beats.values()) {
      if (beat.isEnding) count += 1;
    }
    return count;
  }

  public getBeatById(id: string): StoryBeat {
    const beat = this.beats.get(id);
    if (!beat) {
      throw new Error(`ArrivingHomeSweetsStory: beat "${id}" inexistent.`);
    }
    return beat;
  }

  private validateGraph(): void {
    if (!this.beats.has(this.startBeatId)) {
      throw new Error('Start beat lipsește din scenariu.');
    }
    for (const beat of this.beats.values()) {
      if (beat.nextBeatId && !this.beats.has(beat.nextBeatId)) {
        throw new Error(`Beat "${beat.id}" are nextBeatId invalid: "${beat.nextBeatId}".`);
      }
      if (beat.choices) {
        for (const ch of beat.choices) {
          if (!this.beats.has(ch.nextBeatId)) {
            throw new Error(`Choice "${ch.id}" are nextBeatId invalid: "${ch.nextBeatId}".`);
          }
        }
      }
    }
  }
}
