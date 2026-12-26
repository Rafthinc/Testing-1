(() => {
  'use strict';

  const W = 1080;
  const H = 1920;
  const DURATION = 30.5;

  const canvas = document.getElementById('reelCanvas');
  const ctx = canvas.getContext('2d');
  const playPauseBtn = document.getElementById('playPauseBtn');
  const restartBtn = document.getElementById('restartBtn');
  const exportPanel = document.getElementById('exportPanel');
  const exportBtn = document.getElementById('exportBtn');
  const scrubSlider = document.getElementById('scrubSlider');
  const timeLabel = document.getElementById('timeLabel');
  const statusNote = document.getElementById('statusNote');

  // Panou export studio ascuns pentru vizitatori (?export=1 sau tasta E)
  const params = new URLSearchParams(window.location.search);
  if (params.get('export') === '1' && exportPanel) {
    exportPanel.hidden = false;
  }
  window.addEventListener('keydown', (e) => {
    if (e.key === 'e' || e.key === 'E') {
      if (exportPanel) exportPanel.hidden = !exportPanel.hidden;
    }
  });

  // Scenele emoționale (Burns / Beck — Cognitive Specificity)
  const SCENES = [
    {
      start: 4.0,
      end: 8.5,
      emotion: 'FURIE',
      thought: '„Mă tratează nedrept! Profită de mine!”',
      sub: 'Așa apare enervarea sau furia.',
      mood: 'angry',
      bgTop: [54, 22, 24],
      bgBot: [28, 16, 20],
      accent: [239, 100, 97],
      accentHex: '#ef6461',
      shirt: '#c95652',
    },
    {
      start: 8.5,
      end: 13.0,
      emotion: 'TRISTEȚE',
      thought: '„Am pierdut ceva foarte important pentru mine.”',
      sub: 'Așa apare tristețea sau depresia.',
      mood: 'sad',
      bgTop: [22, 38, 60],
      bgBot: [14, 22, 34],
      accent: [94, 162, 230],
      accentHex: '#5ea2e6',
      shirt: '#4b82bd',
    },
    {
      start: 13.0,
      end: 17.5,
      emotion: 'RUȘINE / VINOVĂȚIE',
      thought: '„Am greșit… am încălcat propriile mele valori.”',
      sub: 'Așa apare rușinea sau vinovăția.',
      mood: 'shame',
      bgTop: [46, 26, 42],
      bgBot: [24, 16, 26],
      accent: [223, 123, 167],
      accentHex: '#df7ba7',
      shirt: '#b55d86',
    },
    {
      start: 17.5,
      end: 22.0,
      emotion: 'ANXIETATE / FRICĂ',
      thought: '„Dacă se întâmplă ceva rău? Nu pot controla!”',
      sub: '„Gândesc, deci mă tem.”',
      mood: 'anxious',
      bgTop: [36, 28, 56],
      bgBot: [20, 16, 32],
      accent: [164, 120, 232],
      accentHex: '#a478e8',
      shirt: '#7f5ab8',
    },
    {
      start: 22.0,
      end: 26.5,
      emotion: 'CURIOZITATE & SPERANȚĂ',
      thought: '„Pare interesant… are sens. Poate chiar mă ajută!”',
      sub: 'Aceeași situație. Emoție complet diferită.',
      mood: 'hopeful',
      bgTop: [24, 58, 48],
      bgBot: [16, 34, 30],
      accent: [120, 214, 166],
      accentHex: '#78d6a6',
      shirt: '#3f8a66',
    },
  ];

  const sparkles = Array.from({ length: 28 }, (_, i) => ({
    x: (i * 227) % W,
    y: (i * 389) % H,
    r: 2 + (i % 4) * 1.4,
    speed: 14 + (i % 5) * 6,
    phase: i * 0.8,
  }));

  let playing = true;
  let elapsed = 0;
  let lastTs = performance.now();
  let isRecording = false;
  let recorder = null;
  let recordedChunks = [];

  const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0));
    return t * t * (3 - 2 * t);
  };

  function lerpColor(a, b, t) {
    return `rgb(${Math.round(lerp(a[0], b[0], t))}, ${Math.round(lerp(a[1], b[1], t))}, ${Math.round(lerp(a[2], b[2], t))})`;
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function wrapLines(text, maxW) {
    const words = text.split(' ');
    const lines = [];
    let cur = '';
    words.forEach((w) => {
      const test = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(test).width > maxW && cur) {
        lines.push(cur);
        cur = w;
      } else cur = test;
    });
    if (cur) lines.push(cur);
    return lines;
  }

  function drawWrapped(text, cx, y, maxW, lh, color, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = clamp(alpha);
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    wrapLines(text, maxW).forEach((line, i) => ctx.fillText(line, cx, y + i * lh));
    ctx.restore();
  }

  // =========================================================================
  // PERSONAJ MARE CU EXPRESII FACIALE ANIMATE
  // mood: 'calm' | 'angry' | 'sad' | 'shame' | 'anxious' | 'hopeful'
  // =========================================================================
  function drawCharacter(cx, cy, mood, t, shirtColor, accentHex) {
    const breathe = Math.sin(t * 2.2) * 8;
    const tremble = mood === 'anxious' ? Math.sin(t * 32) * 4.5 : 0;
    const postureDrop = mood === 'sad' || mood === 'shame' ? 24 : 0;
    const x = cx + tremble;
    const y = cy + breathe + postureDrop;
    const blink = Math.sin(t * 1.45) > 0.965 && mood !== 'anxious';

    ctx.save();

    // Halou mare în spatele personajului
    const glow = ctx.createRadialGradient(x, y - 40, 40, x, y - 40, 340);
    glow.addColorStop(0, `${accentHex}55`);
    glow.addColorStop(1, `${accentHex}00`);
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y - 40, 340, 0, Math.PI * 2);
    ctx.fill();

    // Corp / Umeri mari
    ctx.fillStyle = shirtColor;
    ctx.beginPath();
    ctx.moveTo(x - 195, y + 360);
    ctx.quadraticCurveTo(x - 205, y + 140, x - 90, y + 108);
    ctx.lineTo(x + 90, y + 108);
    ctx.quadraticCurveTo(x + 205, y + 140, x + 195, y + 360);
    ctx.closePath();
    ctx.fill();

    // Gât
    ctx.fillStyle = '#efc3a4';
    roundRect(x - 38, y + 54, 76, 86, 28);
    ctx.fill();

    // Cap mare și expresiv
    const headR = 148;
    const headY = y - 64;

    // Păr spate
    ctx.fillStyle = '#3b2b26';
    ctx.beginPath();
    ctx.arc(x, headY - 12, headR + 12, Math.PI * 0.92, Math.PI * 2.08);
    ctx.fill();

    // Urechi
    ctx.fillStyle = '#e7b593';
    ctx.beginPath();
    ctx.arc(x - headR + 4, headY + 10, 26, 0, Math.PI * 2);
    ctx.arc(x + headR - 4, headY + 10, 26, 0, Math.PI * 2);
    ctx.fill();

    // Față
    ctx.fillStyle = '#f6cfb2';
    ctx.beginPath();
    ctx.arc(x, headY, headR, 0, Math.PI * 2);
    ctx.fill();

    // Păr față (breton cald)
    ctx.fillStyle = '#3b2b26';
    ctx.beginPath();
    ctx.arc(x, headY - 16, headR + 2, Math.PI * 1.05, Math.PI * 1.95);
    ctx.quadraticCurveTo(x + 40, headY - 90, x - 28, headY - 82);
    ctx.quadraticCurveTo(x - 95, headY - 86, x - headR + 4, headY - 26);
    ctx.closePath();
    ctx.fill();

    // Obraji / roșeață
    if (mood === 'angry' || mood === 'shame' || mood === 'hopeful' || mood === 'calm') {
      ctx.fillStyle =
        mood === 'angry'
          ? 'rgba(224, 78, 72, 0.34)'
          : mood === 'shame'
          ? 'rgba(224, 108, 152, 0.36)'
          : 'rgba(232, 134, 118, 0.2)';
      ctx.beginPath();
      ctx.ellipse(x - 74, headY + 34, 28, 16, 0, 0, Math.PI * 2);
      ctx.ellipse(x + 74, headY + 34, 28, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // OCHI
    const eyeY = headY - 4;
    const eyeOffsetX = 56;
    const lookY = mood === 'shame' ? 8 : mood === 'hopeful' ? -3 : 0;
    const lookX = mood === 'shame' ? -6 : 0;

    [-1, 1].forEach((side) => {
      const ex = x + side * eyeOffsetX;
      if (blink) {
        ctx.strokeStyle = '#2c2220';
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ex - 20, eyeY);
        ctx.lineTo(ex + 20, eyeY);
        ctx.stroke();
      } else {
        const erX = mood === 'anxious' ? 23 : 19;
        const erY = mood === 'anxious' ? 27 : mood === 'sad' || mood === 'shame' ? 16 : 21;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(ex, eyeY, erX, erY, 0, 0, Math.PI * 2);
        ctx.fill();

        const pr = mood === 'anxious' ? 7 : 10.5;
        ctx.fillStyle = '#261d1c';
        ctx.beginPath();
        ctx.arc(ex + lookX, eyeY + lookY, pr, 0, Math.PI * 2);
        ctx.fill();

        // Sclipire în ochi
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex + lookX - 3, eyeY + lookY - 4, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // SPRÂNCENE (cheia expresiei faciale!)
    ctx.strokeStyle = '#3b2b26';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    [-1, 1].forEach((side) => {
      const bx = x + side * eyeOffsetX;
      let yInner = eyeY - 38;
      let yOuter = eyeY - 38;
      if (mood === 'angry') {
        yInner = eyeY - 22;
        yOuter = eyeY - 50;
      } else if (mood === 'sad' || mood === 'shame') {
        yInner = eyeY - 50;
        yOuter = eyeY - 26;
      } else if (mood === 'anxious') {
        yInner = eyeY - 56;
        yOuter = eyeY - 36;
      } else if (mood === 'hopeful' || mood === 'calm') {
        yInner = eyeY - 46;
        yOuter = eyeY - 42;
      }
      ctx.beginPath();
      ctx.moveTo(bx - side * 26, yInner);
      ctx.lineTo(bx + side * 26, yOuter);
      ctx.stroke();
    });

    // GURĂ
    const mouthY = headY + 66;
    ctx.strokeStyle = '#6a3934';
    ctx.lineWidth = 8.5;
    ctx.lineCap = 'round';

    if (mood === 'angry') {
      ctx.beginPath();
      ctx.moveTo(x - 36, mouthY + 12);
      ctx.quadraticCurveTo(x, mouthY - 16, x + 36, mouthY + 12);
      ctx.stroke();
      // Mic abur/furie deasupra capului
      ctx.strokeStyle = '#ff9d98';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(x + 110, headY - 110);
      ctx.lineTo(x + 124, headY - 94);
      ctx.moveTo(x + 132, headY - 114);
      ctx.lineTo(x + 124, headY - 94);
      ctx.moveTo(x + 124, headY - 94);
      ctx.lineTo(x + 136, headY - 78);
      ctx.stroke();
    } else if (mood === 'sad') {
      ctx.beginPath();
      ctx.moveTo(x - 36, mouthY + 16);
      ctx.quadraticCurveTo(x, mouthY - 18, x + 36, mouthY + 16);
      ctx.stroke();
      // Lacrimă animată
      const drop = (t * 46) % 58;
      ctx.fillStyle = `rgba(116, 186, 245, ${1 - drop / 58})`;
      ctx.beginPath();
      ctx.ellipse(x + eyeOffsetX + 8, eyeY + 24 + drop, 7, 11, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (mood === 'shame') {
      ctx.beginPath();
      ctx.moveTo(x - 24, mouthY + 6);
      ctx.quadraticCurveTo(x, mouthY - 4, x + 24, mouthY + 8);
      ctx.stroke();
    } else if (mood === 'anxious') {
      ctx.fillStyle = '#5c3438';
      ctx.beginPath();
      ctx.ellipse(x, mouthY + 6, 22, 17, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (mood === 'hopeful') {
      ctx.beginPath();
      ctx.moveTo(x - 42, mouthY - 6);
      ctx.quadraticCurveTo(x, mouthY + 34, x + 42, mouthY - 6);
      ctx.stroke();
      // Mici steluțe de curiozitate
      ctx.fillStyle = '#f8df8c';
      [[-145, -90], [148, -80], [0, -195]].forEach(([sx, sy], i) => {
        const pulse = 1 + 0.25 * Math.sin(t * 4 + i);
        ctx.beginPath();
        ctx.arc(x + sx, headY + sy, 9 * pulse, 0, Math.PI * 2);
        ctx.fill();
      });
    } else {
      // calm
      ctx.beginPath();
      ctx.moveTo(x - 32, mouthY - 2);
      ctx.quadraticCurveTo(x, mouthY + 22, x + 32, mouthY - 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  function renderFrame(t) {
    // Determină paleta curentă
    let bgTop = [22, 34, 48];
    let bgBot = [12, 20, 30];
    let accentHex = '#78d6a6';
    let shirtColor = '#3f7e67';
    let mood = 'calm';

    const activeScene = SCENES.find((s) => t >= s.start && t < s.end);
    if (activeScene) {
      bgTop = activeScene.bgTop;
      bgBot = activeScene.bgBot;
      accentHex = activeScene.accentHex;
      shirtColor = activeScene.shirt;
      mood = activeScene.mood;
    } else if (t >= 26.5) {
      bgTop = [22, 54, 46];
      bgBot = [14, 30, 28];
      accentHex = '#8edcb5';
      shirtColor = '#3f8a66';
      mood = 'hopeful';
    }

    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, lerpColor(bgTop, bgTop, 1));
    bg.addColorStop(1, lerpColor(bgBot, bgBot, 1));
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Particule discrete
    sparkles.forEach((p) => {
      const sy = (p.y - t * p.speed + H * 10) % H;
      const sx = p.x + Math.sin(t + p.phase) * 16;
      ctx.beginPath();
      ctx.arc(sx, sy, p.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fill();
    });

    // Personaj MARE în centru-jos (protagonistul video-ului!)
    drawCharacter(W / 2, 1180, mood, t, shirtColor, accentHex);

    // ---------------------------------------------------------------------
    // HOOK (0.0 – 4.0s)
    // ---------------------------------------------------------------------
    const c0 = smoothstep(0.05, 0.65, t) * (1 - smoothstep(3.5, 4.05, t));
    if (c0 > 0.01) {
      ctx.font = '700 32px "Segoe UI", system-ui, sans-serif';
      drawWrapped('MODELUL COGNITIV • BECK & BURNS', W / 2, 220, 900, 44, '#e7c67e', c0);

      ctx.font = '800 76px Georgia, "Times New Roman", serif';
      drawWrapped('Te simți așa cum gândești.', W / 2, 340, 880, 94, '#ffffff', c0);

      ctx.font = '500 44px "Segoe UI", system-ui, sans-serif';
      drawWrapped(
        'Aceeași situație. Emoții complet diferite.',
        W / 2,
        590,
        820,
        60,
        '#cfe4db',
        c0 * smoothstep(0.8, 1.5, t)
      );
    }

    // ---------------------------------------------------------------------
    // SCENELE CU GÂND -> EMOȚIE (4.0 – 26.5s)
    // ---------------------------------------------------------------------
    if (activeScene) {
      const localAlpha =
        smoothstep(activeScene.start, activeScene.start + 0.45, t) *
        (1 - smoothstep(activeScene.end - 0.45, activeScene.end, t));

      // Balon de gând mare sus
      ctx.save();
      ctx.globalAlpha = localAlpha;
      roundRect(84, 210, W - 168, 300, 44);
      ctx.fillStyle = 'rgba(255, 253, 248, 0.96)';
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = activeScene.accentHex;
      ctx.stroke();

      // Bule mici care leagă balonul de capul personajului
      ctx.fillStyle = 'rgba(255, 253, 248, 0.95)';
      ctx.beginPath();
      ctx.arc(W / 2 - 20, 560, 22, 0, Math.PI * 2);
      ctx.arc(W / 2 + 12, 622, 13, 0, Math.PI * 2);
      ctx.fill();

      // Etichetă "GÂND"
      ctx.font = '800 28px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = '#5a4e46';
      ctx.textAlign = 'center';
      ctx.fillText('GÂND AUTOMAT', W / 2, 272);
      ctx.restore();

      ctx.font = '700 50px Georgia, "Times New Roman", serif';
      drawWrapped(activeScene.thought, W / 2, 355, 800, 68, '#1c242b', localAlpha);

      // Badge EMOȚIE jos (sub umeri)
      ctx.save();
      ctx.globalAlpha = localAlpha;
      roundRect(170, 1520, W - 340, 108, 54);
      ctx.fillStyle = activeScene.accentHex;
      ctx.fill();

      ctx.font = '800 44px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = '#0e161d';
      ctx.textAlign = 'center';
      ctx.fillText(activeScene.emotion, W / 2, 1590);
      ctx.restore();

      ctx.font = '600 34px "Segoe UI", system-ui, sans-serif';
      drawWrapped(activeScene.sub, W / 2, 1682, 860, 44, '#e7eef4', localAlpha);
    }

    // ---------------------------------------------------------------------
    // FINAL (26.5 – 30.5s)
    // ---------------------------------------------------------------------
    const cEnd = smoothstep(26.5, 27.15, t);
    if (cEnd > 0.01) {
      ctx.font = '800 66px Georgia, "Times New Roman", serif';
      drawWrapped('Când schimbi felul în care gândești,', W / 2, 310, 880, 84, '#ffffff', cEnd);
      ctx.font = '800 68px Georgia, "Times New Roman", serif';
      drawWrapped('schimbi felul în care te simți.', W / 2, 510, 880, 86, '#f4d68c', cEnd * smoothstep(27.0, 27.7, t));

      ctx.save();
      ctx.globalAlpha = cEnd * smoothstep(27.4, 28.0, t);
      roundRect(120, 1520, W - 240, 148, 30);
      ctx.fillStyle = 'rgba(120, 214, 166, 0.22)';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(142, 220, 181, 0.75)';
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.font = '700 30px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = '#e7f8ef';
      ctx.fillText('Descoperă ghidul complet pe:', W / 2, 1580);
      ctx.font = '800 34px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = '#f4d68c';
      ctx.fillText('psihoterapie-nutritie.ro/animatii/modelul-cognitiv', W / 2, 1634);
      ctx.restore();
    }

    // Semnătură discretă jos
    ctx.save();
    ctx.globalAlpha = 0.85;
    ctx.textAlign = 'center';
    ctx.font = '700 30px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#f0f5f7';
    ctx.fillText('Adrian-Francois Roșu · psihoterapie-nutritie.ro', W / 2, 1820);
    ctx.restore();
  }

  function updateUI() {
    if (timeLabel) timeLabel.textContent = `${elapsed.toFixed(1)}s / ${DURATION.toFixed(1)}s`;
    if (scrubSlider) scrubSlider.value = elapsed.toFixed(2);
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;

    if (playing) {
      elapsed += dt;
      if (elapsed >= DURATION) {
        if (isRecording) {
          elapsed = DURATION;
          renderFrame(elapsed);
          updateUI();
          stopExport();
          requestAnimationFrame(loop);
          return;
        }
        elapsed = 0;
      }
    }

    renderFrame(elapsed);
    updateUI();
    requestAnimationFrame(loop);
  }

  function startExport() {
    if (typeof MediaRecorder === 'undefined' || !canvas.captureStream) {
      statusNote.textContent = 'Browserul tău nu suportă export WebM direct. Încearcă Chrome sau Edge.';
      return;
    }

    const mimeType = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find((m) =>
      MediaRecorder.isTypeSupported(m)
    ) || '';

    const stream = canvas.captureStream(30);
    recordedChunks = [];
    recorder = mimeType
      ? new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 6000000 })
      : new MediaRecorder(stream);

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) recordedChunks.push(e.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(recordedChunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'modelul-cognitiv.webm';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);

      isRecording = false;
      exportBtn.disabled = false;
      playPauseBtn.disabled = false;
      restartBtn.disabled = false;
      scrubSlider.disabled = false;
      exportBtn.textContent = '⬇ Exportă video (.webm)';
      statusNote.textContent = 'Gata! Fișierul modelul-cognitiv.webm s-a descărcat.';
      elapsed = 0;
    };

    isRecording = true;
    elapsed = 0;
    playing = true;
    playPauseBtn.textContent = '⏸ Pauză';
    exportBtn.disabled = true;
    playPauseBtn.disabled = true;
    restartBtn.disabled = true;
    scrubSlider.disabled = true;
    exportBtn.textContent = '● Se înregistrează...';
    statusNote.textContent = 'Se înregistrează automat cei 30.5s (1080×1920). Nu închide fila.';
    recorder.start();
  }

  function stopExport() {
    if (recorder && recorder.state !== 'inactive') {
      recorder.stop();
    }
  }

  playPauseBtn.addEventListener('click', () => {
    playing = !playing;
    playPauseBtn.textContent = playing ? '⏸ Pauză' : '▶ Redă';
  });

  restartBtn.addEventListener('click', () => {
    elapsed = 0;
    playing = true;
    playPauseBtn.textContent = '⏸ Pauză';
  });

  if (scrubSlider) {
    scrubSlider.addEventListener('input', () => {
      elapsed = Number(scrubSlider.value);
      renderFrame(elapsed);
      updateUI();
    });
  }

  if (exportBtn) {
    exportBtn.addEventListener('click', startExport);
  }

  renderFrame(0);
  updateUI();
  requestAnimationFrame(loop);
})();
