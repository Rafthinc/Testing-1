(() => {
  'use strict';

  const PERMISSIVE_REPLY = 'Da, așa voi face, fiindcă m-a ajutat și în trecut această abordare!';

  const CARDS = [
    {
      id: 1,
      title: 'Capcana Sărbătorii',
      category: 'Capcană socială',
      img: './img/card-1-portii.jpg',
      alt: 'Farfurie cu 2 sarmale, salată proaspătă și apă cu lămâie lângă un platou festiv abundent',
      caption: 'Porție potrivită: 2 sarmale + salată proaspătă + apă cu lămâie (în loc de platou plin).',
      permissive:
        '«E Crăciunul! O dată pe an e sărbătoare, merit să mănânc și să beau tot ce vreau, nu contează astăzi.»',
      rational:
        '«Corpul meu nu știe că e Crăciunul, iar caloriile se procesează exact la fel ca într-o zi de marți. Pot sărbători și mă pot simți excelent cu porții moderate. Refuz să schimb o oră de plăcere pe zile întregi de vinovăție.»',
      oopsText:
        'De fapt, tocmai „azi nu contează” a adus și în trecut balonare, oboseală și regret a doua zi.',
      winText:
        'Exact! O sărbătoare reușită înseamnă prezență și bucurie, nu să-ți pui corpul pe pauză.',
      tip: 'Alege din timp ce merită cu adevărat să guști și păstrează porții moderate.',
      rationalFirst: false,
    },
    {
      id: 2,
      title: 'Capcana „Gazdei Insistente”',
      category: 'Capcană socială',
      img: './img/card-2-gazda.jpg',
      alt: 'Gazdă caldă oferind sarmale și cozonac, refuzat politicos cu zâmbet și o ceașcă de ceai',
      caption: 'Alternativă asertivă: mulțumești cu zâmbetul pe buze și păstrezi o cană de ceai cald.',
      permissive:
        '«Mama / bunica s-a străduit atât de mult cu pregătirile. S-ar supăra teribil dacă nu mănânc a doua porție de sarmale și o felie mare de cozonac.»',
      rational:
        '«Sănătatea și obiectivele mele sunt mai importante decât dezamăgirea lor de moment (care va dura doar câteva minute). O pot refuza politicos, dar ferm. Nu este responsabilitatea mea să o fac fericită făcând excese care îmi fac mie rău.»',
      oopsText:
        'A mânca din vinovăție nu îi protejează pe ceilalți — te încarcă pe tine cu disconfort și resentiment.',
      winText:
        'Bine ales! Poți aprecia din suflet munca gazdei fără să îți ignori limitele corpului.',
      tip: 'Asertivitate caldă: „A fost delicios, mulțumesc! M-am săturat și vreau să mă simt bine.”',
      rationalFirst: true,
    },
    {
      id: 3,
      title: 'Capcana „Oricum am stricat totul”',
      category: 'Capcană emoțională',
      img: './img/card-3-reset.jpg',
      alt: 'Cină ușoară cu supă limpede de legume, salată verde cu piept de pui și apă cu lămâie',
      caption: 'Resetare simplă la următoarea masă: supă ușoară, salată cu proteină și apă cu lămâie.',
      permissive:
        '«Am mâncat deja prea mult la prânz. Am stricat complet ziua de azi, așa că pot să beau și să mănânc necontrolat diseară. Reîncep abia în ianuarie.»',
      rational:
        '«O masă copioasă este doar o greșeală punctuală, nu o sentință. E ca și cum aș trece pe roșu la un semafor și aș decide să ignor toate semafoarele din drum. Mă opresc chiar acum și revin la moderație. Următoarea decizie este cea care contează.»',
      oopsText:
        'Gândirea „totul sau nimic” transformă o singură masă bogată într-o săptămână întreagă de excese.',
      winText:
        'Excelent! Următoarea masă sau următorul pahar sunt mereu o ocazie curată de resetare.',
      tip: 'Regula semaforului: dacă ai greșit o dată, oprește-te la următorul — nu accelera.',
      rationalFirst: false,
    },
    {
      id: 4,
      title: 'Capcana Alcoolului pentru Relaxare',
      category: 'Capcană emoțională',
      img: './img/card-4-vin.jpg',
      alt: 'Un singur pahar de vin roșu lângă apă minerală cu lămâie și ceai cald de mușețel',
      caption: 'Ritm inteligent: 1 singur pahar de vin, alternat cu apă minerală cu lămâie și ceai.',
      permissive:
        '«Sunt obosit și stresat după atâtea pregătiri și cumpărături. Am nevoie de 3–4 pahare de vin ca să mă pot relaxa și să fiu sociabil la masă.»',
      rational:
        '«Alcoolul în exces îmi scade inhibițiile, mă face să mănânc necontrolat și adaugă calorii goale. Nu am nevoie de alcool pentru a mă relaxa. Mă pot bucura de conversație savurând un singur pahar, băut încet, pe parcursul serii.»',
      oopsText:
        'Alcoolul pare că te relaxează pe moment, dar scade controlul alimentar și strică somnul din noaptea aia.',
      winText:
        'Așa e! Un ritm lent și un pahar de apă între timp schimbă complet felul în care te simți dimineața.',
      tip: 'Alternează cu apă minerală sau ceai cald și păstrează paharul plin de conversație, nu de alcool.',
      rationalFirst: true,
    },
    {
      id: 5,
      title: 'Capcana Iluziei „Doar o mică bucată”',
      category: 'Capcană de mediu',
      img: './img/card-5-portie.jpg',
      alt: 'O singură felie mică de cozonac pe farfurie de desert, restul acoperit sub un clopot de sticlă',
      caption: 'Porție unică intenționată: o felie mică pe farfurie, restul acoperit și pus deoparte.',
      permissive:
        '«E doar o bucățică mică de friptură sau un capăt de tort în plus. O cantitate atât de mică nu o să conteze deloc la greutatea mea.»',
      rational:
        '«Fiecare înghițitură contează psihologic, nu doar caloric. De fiecare dată când cedez unui gând neplanificat, îmi întăresc „mușchiul cedării”. Aleg să îmi antrenez „mușchiul rezistenței” spunând NU chiar și la cantități mici. Excepțiile creează regula.»',
      oopsText:
        'Zece „mici bucățele” luate în trecere adună adesea cât o masă întreagă — și antrenează cedarea automată.',
      winText:
        'Exact! Nu e vorba de zgârcenie la calorii, ci de respectul față de decizia pe care ai luat-o.',
      tip: 'Stabilește o porție unică pe farfurie și evită ciugulitul în picioare.',
      rationalFirst: false,
    },
    {
      id: 6,
      title: 'Capcana Evitării Risipirii Mâncării',
      category: 'Capcană de mediu',
      img: './img/card-6-caserola.jpg',
      alt: 'Caserole de sticlă cu porții de mâncare festive pregătite pentru congelator sau oferit la pachet',
      caption: 'Soluție practică: porționează în caserole pentru congelator sau oferă-le la pachet.',
      permissive:
        '«A rămas atâta mâncare scumpă și bună pe masă. E păcat să o aruncăm — trebuie să o mănânc eu ca să nu se risipească.»',
      rational:
        '«Banii și resursele au fost deja cheltuite. Mâncarea va fi risipită oricum — fie aruncată la gunoi, fie transformată în exces de grăsime în corpul meu. Mai bine o congelez, o ofer cuiva la pachet sau o arunc.»',
      oopsText:
        'Corpul tău nu este un coș de gunoi de rezervă. Dacă nu îți este foame, a mânca resturile tot risipă rămâne.',
      winText:
        'Foarte clar! Congelatorul sau o caserolă dată cuiva drag sunt soluții mult mai bune decât stomacul supraîncărcat.',
      tip: 'Pune resturile în caserole imediat după masă și mută-le din raza vizuală.',
      rationalFirst: true,
    },
    {
      id: 7,
      title: 'Capcana „Nu îmi pasă acum”',
      category: 'Capcană emoțională',
      img: './img/card-7-pauza.jpg',
      alt: 'O persoană calmă la fereastră cu un pahar de apă cu lămâie, departe de masa festivă',
      caption: 'Pauza de 10 minute: te retragi puțin de la masă, bei un pahar de apă și respiri.',
      permissive:
        '«Miroase prea bine și chiar îmi doresc asta acum. Sunt frustrat — pur și simplu nu îmi mai pasă de nicio regulă în momentul ăsta! Vreau să mănânc!»',
      rational:
        '«Este adevărat că s-ar putea să simt că nu îmi pasă chiar în această secundă. Dar știu sigur că îmi va păsa extrem de mult peste o oră și mâine dimineață. Nu las o secundă de impuls să îmi anuleze obiectivele pe termen lung.»',
      oopsText:
        '„Nu-mi pasă” este doar emoția fierbinte din secundele astea. Peste 10 minute, pofta scade singură.',
      winText:
        'Bravo! Exact așa îți protejezi liniștea de mâine dimineață în fața unui impuls de câteva secunde.',
      tip: 'Amână decizia cu 10 minute și ieși puțin din cameră cu un pahar de apă.',
      rationalFirst: false,
    },
  ];

  // State
  let currentIndex = 0;
  // answers[i] = 'rational' | 'permissive' | undefined
  let answers = [];
  let deferredInstallPrompt = null;
  let toastTimer = null;
  let animRunId = 0;
  let activeTimers = [];
  let skipFinishFn = null;
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // DOM
  const screenIntro = document.getElementById('screenIntro');
  const screenQuiz = document.getElementById('screenQuiz');
  const screenEnd = document.getElementById('screenEnd');
  const startBtn = document.getElementById('startBtn');
  const trapCard = document.querySelector('.trap-card');
  const stepLabel = document.getElementById('stepLabel');
  const scoreBadge = document.getElementById('scoreBadge');
  const progressFill = document.getElementById('progressFill');
  const categoryChip = document.getElementById('categoryChip');
  const trapTitle = document.getElementById('trapTitle');
  const cardFigure = document.querySelector('.card-figure');
  const sceneImg = document.getElementById('sceneImg');
  const sceneCaption = document.getElementById('sceneCaption');
  const thoughtBox = document.querySelector('.thought-bubble-box');
  const permissiveQuote = document.getElementById('permissiveQuote');
  const choicePrompt = document.querySelector('.choice-prompt');
  const choicesWrap = document.getElementById('choicesWrap');
  const feedbackBox = document.getElementById('feedbackBox');
  const feedbackTitle = document.getElementById('feedbackTitle');
  const feedbackText = document.getElementById('feedbackText');
  const rationalReveal = document.getElementById('rationalReveal');
  const rationalRevealText = document.getElementById('rationalRevealText');
  const tipText = document.getElementById('tipText');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const finalScoreChip = document.getElementById('finalScoreChip');
  const restartBtn = document.getElementById('restartBtn');
  const shareBtn = document.getElementById('shareBtn');
  const installBtn = document.getElementById('installBtn');
  const toastEl = document.getElementById('toast');

  function clearAnimTimers() {
    animRunId += 1;
    activeTimers.forEach((id) => clearTimeout(id));
    activeTimers = [];
    skipFinishFn = null;
    document.querySelectorAll('.typing-cursor').forEach((el) => el.classList.remove('typing-cursor'));
  }

  function schedule(fn, delay, runId) {
    const id = setTimeout(() => {
      if (runId !== animRunId) return;
      fn();
    }, delay);
    activeTimers.push(id);
  }

  function typeText(el, fullText, msPerChar, runId, onDone) {
    el.textContent = '';
    el.classList.add('typing-cursor');
    let i = 0;

    function step() {
      if (runId !== animRunId) return;
      if (i < fullText.length) {
        // Câte 1 caracter (sau 2 dacă textul e lung pentru ritm alert)
        const chunk = fullText.length > 150 ? 2 : 1;
        i = Math.min(fullText.length, i + chunk);
        el.textContent = fullText.slice(0, i);
        schedule(step, msPerChar, runId);
      } else {
        el.classList.remove('typing-cursor');
        if (onDone) onDone();
      }
    }

    step();
  }

  function getScore() {
    return answers.filter((a) => a === 'rational').length;
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
  }

  function renderCard(optionsConfig = {}) {
    clearAnimTimers();
    const shouldAnimate = Boolean(optionsConfig.animate) && !prefersReducedMotion;

    const card = CARDS[currentIndex];
    const picked = answers[currentIndex];
    const score = getScore();

    stepLabel.textContent = `Card ${currentIndex + 1} din ${CARDS.length}`;
    scoreBadge.textContent = `Rezistență: ${score} / ${CARDS.length}`;
    progressFill.style.width = `${((currentIndex + 1) / CARDS.length) * 100}%`;

    categoryChip.textContent = card.category;
    trapTitle.textContent = card.title;
    sceneImg.src = card.img;
    sceneImg.alt = card.alt;
    sceneCaption.textContent = card.caption;

    const options = card.rationalFirst
      ? [
          { type: 'rational', text: card.rational },
          { type: 'permissive', text: PERMISSIVE_REPLY },
        ]
      : [
          { type: 'permissive', text: PERMISSIVE_REPLY },
          { type: 'rational', text: card.rational },
        ];

    choicesWrap.innerHTML = '';
    const choiceBtns = [];
    const choiceTextEls = [];

    options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn';
      const letter = document.createElement('span');
      letter.className = 'choice-letter';
      letter.textContent = idx === 0 ? 'A' : 'B';
      const spanText = document.createElement('span');
      spanText.textContent = shouldAnimate && !picked ? '' : opt.text;
      btn.appendChild(letter);
      btn.appendChild(spanText);

      if (picked) {
        btn.disabled = true;
        if (opt.type === picked) {
          btn.classList.add(picked === 'rational' ? 'is-correct' : 'is-wrong');
        } else if (opt.type === 'rational') {
          btn.classList.add('is-correct');
        } else {
          btn.classList.add('is-dimmed');
        }
      } else {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (skipFinishFn) {
            skipFinishFn();
            return;
          }
          handleChoice(opt.type);
        });
      }

      choicesWrap.appendChild(btn);
      choiceBtns.push(btn);
      choiceTextEls.push(spanText);
    });

    // Feedback
    if (picked) {
      feedbackBox.hidden = false;
      feedbackBox.classList.remove('is-win', 'is-oops');
      if (picked === 'rational') {
        feedbackBox.classList.add('is-win');
        feedbackTitle.textContent = '✓ Ți-ai antrenat „mușchiul rezistenței”!';
        feedbackText.textContent = card.winText;
        rationalReveal.hidden = true;
      } else {
        feedbackBox.classList.add('is-oops');
        feedbackTitle.textContent = '↻ Asta e capcana veche...';
        feedbackText.textContent = card.oopsText;
        rationalReveal.hidden = false;
        rationalRevealText.textContent = card.rational;
      }
      tipText.textContent = card.tip;
      nextBtn.hidden = false;
      nextBtn.textContent =
        currentIndex === CARDS.length - 1 ? 'Vezi dimineața de după →' : 'Următoarea capcană →';
    } else {
      feedbackBox.hidden = true;
      nextBtn.hidden = true;
    }

    prevBtn.disabled = currentIndex === 0;

    // Afișare instantă dacă e deja răspuns sau nu animăm
    if (!shouldAnimate || picked) {
      [cardFigure, thoughtBox, choicePrompt, ...choiceBtns].forEach((el) => {
        el.classList.remove('reveal-item');
        el.classList.add('is-visible');
      });
      permissiveQuote.textContent = card.permissive;
      choiceTextEls.forEach((el, idx) => {
        el.textContent = options[idx].text;
      });
      return;
    }

    // Secvența dinamică: Imagine -> Gând permisiv -> Întrebare -> Varianta A -> Varianta B
    const runId = animRunId;
    [cardFigure, thoughtBox, choicePrompt, ...choiceBtns].forEach((el) => {
      el.classList.remove('is-visible');
      el.classList.add('reveal-item');
    });
    permissiveQuote.textContent = '';

    skipFinishFn = () => {
      clearAnimTimers();
      [cardFigure, thoughtBox, choicePrompt, ...choiceBtns].forEach((el) => {
        el.classList.add('is-visible');
      });
      permissiveQuote.textContent = card.permissive;
      choiceTextEls.forEach((el, idx) => {
        el.textContent = options[idx].text;
      });
    };

    // 1. Imaginea apare prima (cu fade + zoom lin)
    requestAnimationFrame(() => {
      if (runId !== animRunId) return;
      cardFigure.classList.add('is-visible');
    });

    // 2. Gândul permisiv scris literă cu literă
    schedule(() => {
      thoughtBox.classList.add('is-visible');
      typeText(permissiveQuote, card.permissive, 20, runId, () => {
        // 3. Întrebarea „Cum alegi să îi răspunzi?”
        schedule(() => {
          choicePrompt.classList.add('is-visible');
          // 4. Varianta A scrisă literă cu literă
          schedule(() => {
            choiceBtns[0].classList.add('is-visible');
            typeText(choiceTextEls[0], options[0].text, 16, runId, () => {
              // 5. Varianta B scrisă literă cu literă
              schedule(() => {
                choiceBtns[1].classList.add('is-visible');
                typeText(choiceTextEls[1], options[1].text, 16, runId, () => {
                  skipFinishFn = null;
                });
              }, 220, runId);
            });
          }, 300, runId);
        }, 200, runId);
      });
    }, 450, runId);
  }

  function handleChoice(choiceType) {
    answers[currentIndex] = choiceType;
    renderCard({ animate: false });
  }

  function showIntro() {
    clearAnimTimers();
    screenIntro.hidden = false;
    screenQuiz.hidden = true;
    screenEnd.hidden = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function startQuiz() {
    currentIndex = 0;
    answers = [];
    screenIntro.hidden = true;
    screenEnd.hidden = true;
    screenQuiz.hidden = false;
    renderCard({ animate: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function showEnd() {
    clearAnimTimers();
    const score = getScore();
    finalScoreChip.textContent = `Mușchiul rezistenței: ${score} / ${CARDS.length}`;
    screenQuiz.hidden = true;
    screenEnd.hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Click oriunde pe card în timpul animației -> afișare instantă
  trapCard.addEventListener('click', (e) => {
    if (e.target.closest('button')) return;
    if (skipFinishFn) {
      skipFinishFn();
    }
  });

  startBtn.addEventListener('click', startQuiz);
  restartBtn.addEventListener('click', startQuiz);

  prevBtn.addEventListener('click', () => {
    if (currentIndex > 0) {
      currentIndex -= 1;
      renderCard({ animate: false });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });

  nextBtn.addEventListener('click', () => {
    if (currentIndex < CARDS.length - 1) {
      currentIndex += 1;
      renderCard({ animate: !answers[currentIndex] });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      showEnd();
    }
  });

  shareBtn.addEventListener('click', async () => {
    const url = 'https://psihoterapie-nutritie.ro/aplicatii/sarbatori/';
    try {
      await navigator.clipboard.writeText(url);
      showToast('Link copiat! Îl poți trimite cuiva drag.');
    } catch {
      showToast(url);
    }
  });

  // PWA install
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    installBtn.hidden = false;
  });

  installBtn.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    installBtn.hidden = true;
  });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  showIntro();
})();
