(() => {
  'use strict';

  const W = 1080;
  const H = 1920;
  const DURATION = 23.0;

  const canvas = document.getElementById('reelCanvas');
  const ctx = canvas.getContext('2d');
  const playPauseBtn = document.getElementById('playPauseBtn');
  const restartBtn = document.getElementById('restartBtn');
  const exportPanel = document.getElementById('exportPanel');
  const exportBtn = document.getElementById('exportBtn');
  const scrubSlider = document.getElementById('scrubSlider');
  const timeLabel = document.getElementById('timeLabel');
  const statusNote = document.getElementById('statusNote');

  // Panou export ascuns pentru vizitatori (vizibil cu ?export=1 sau tasta E)
  const params = new URLSearchParams(window.location.search);
  if (params.get('export') === '1' && exportPanel) {
    exportPanel.hidden = false;
  }
  window.addEventListener('keydown', (e) => {
    if (e.key === 'e' || e.key === 'E') {
      if (exportPanel) exportPanel.hidden = !exportPanel.hidden;
    }
  });

  const THOUGHTS = [
    '„Sărbătoresc, am slăbit 5 kg!”',
    '„Am nevoie de energie, sunt obosit.”',
    '„O mănânc pentru că e gratuită.”',
    '„Păcat să se risipească...”',
    '„Nimeni nu se uită.”',
  ];

  // Particule subtile de fundal
  const motes = Array.from({ length: 42 }, (_, i) => ({
    x: (i * 211) % W,
    y: (i * 337) % H,
    r: 2 + (i % 4) * 1.3,
    speed: 18 + (i % 5) * 7,
    phase: i * 0.9,
    alpha: 0.14 + (i % 4) * 0.08,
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
  const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);

  function lerpColor(a, b, t) {
    const r = Math.round(lerp(a[0], b[0], t));
    const g = Math.round(lerp(a[1], b[1], t));
    const bl = Math.round(lerp(a[2], b[2], t));
    return `rgb(${r}, ${g}, ${bl})`;
  }

  function wrapLines(text, maxWidth) {
    const words = text.split(' ');
    const lines = [];
    let cur = '';
    words.forEach((word) => {
      const test = cur ? `${cur} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && cur) {
        lines.push(cur);
        cur = word;
      } else {
        cur = test;
      }
    });
    if (cur) lines.push(cur);
    return lines;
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

  function drawWrapped(text, cx, y, maxW, lh, color, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = clamp(alpha);
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    wrapLines(text, maxW).forEach((line, i) => {
      ctx.fillText(line, cx, y + i * lh);
    });
    ctx.restore();
  }

  // Desenează o siluetă umană stilizată, calmă și respectuoasă
  // bodyWidth: 1.0 = supraponderală stilizată, 0.0 = normoponderală energică
  function drawSilhouette(cx, baseY, scale, bodyFactor, color, glowAlpha = 0, bob = 0) {
    const s = scale;
    const w = lerp(34, 62, bodyFactor) * s; // lățime talie/trunchi
    const sh = lerp(38, 48, bodyFactor) * s; // umeri
    const legGap = lerp(16, 20, bodyFactor) * s;
    const headR = lerp(24, 26, bodyFactor) * s;
    const torsoTop = baseY - 196 * s + bob;
    const torsoBot = baseY - 82 * s + bob;
    const headY = torsoTop - headR - 10 * s;

    ctx.save();
    if (glowAlpha > 0.01) {
      const gr = ctx.createRadialGradient(cx, torsoTop + 50 * s, 10, cx, torsoTop + 50 * s, 115 * s);
      gr.addColorStop(0, `rgba(140, 224, 180, ${glowAlpha})`);
      gr.addColorStop(1, 'rgba(140, 224, 180, 0)');
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.arc(cx, torsoTop + 50 * s, 115 * s, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = color;

    // Picioare
    roundRect(cx - legGap - 11 * s, torsoBot - 8 * s, 22 * s, 88 * s, 11 * s);
    ctx.fill();
    roundRect(cx + legGap - 11 * s, torsoBot - 8 * s, 22 * s, 88 * s, 11 * s);
    ctx.fill();

    // Trunchi rotunjit și blând
    ctx.beginPath();
    ctx.moveTo(cx - sh, torsoTop + 18 * s);
    ctx.quadraticCurveTo(cx, torsoTop - 10 * s, cx + sh, torsoTop + 18 * s);
    ctx.bezierCurveTo(
      cx + w + 18 * s,
      torsoTop + 44 * s,
      cx + w + 14 * s,
      torsoBot - 14 * s,
      cx + sh * 0.78,
      torsoBot + 10 * s
    );
    ctx.quadraticCurveTo(cx, torsoBot + 24 * s, cx - sh * 0.78, torsoBot + 10 * s);
    ctx.bezierCurveTo(
      cx - w - 14 * s,
      torsoBot - 14 * s,
      cx - w - 18 * s,
      torsoTop + 44 * s,
      cx - sh,
      torsoTop + 18 * s
    );
    ctx.closePath();
    ctx.fill();

    // Brațe
    const armOffset = lerp(4, 12, bodyFactor) * s;
    const armLift = lerp(-12, 6, bodyFactor) * s;
    ctx.lineCap = 'round';
    ctx.lineWidth = lerp(16, 20, bodyFactor) * s;
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx - sh + 4 * s, torsoTop + 26 * s);
    ctx.quadraticCurveTo(cx - w - armOffset - 16 * s, torsoTop + 66 * s, cx - w - armOffset - 8 * s, torsoBot - 16 * s + armLift);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx + sh - 4 * s, torsoTop + 26 * s);
    ctx.quadraticCurveTo(cx + w + armOffset + 16 * s, torsoTop + 66 * s, cx + w + armOffset + 8 * s, torsoBot - 16 * s + armLift);
    ctx.stroke();

    // Cap
    ctx.beginPath();
    ctx.arc(cx, headY, headR, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function renderFrame(t) {
    const calm = smoothstep(16.8, 18.2, t);

    // Gradient fundal: tensiune cald-închisă -> claritate verde-salvie
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, lerpColor([20, 24, 34], [20, 50, 48], calm));
    bg.addColorStop(0.55, lerpColor([42, 26, 28], [34, 72, 62], calm));
    bg.addColorStop(1, lerpColor([18, 18, 26], [20, 40, 38], calm));
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Halou sus
    const halo = ctx.createRadialGradient(W / 2, 420, 40, W / 2, 420, 560);
    halo.addColorStop(
      0,
      calm < 0.5 ? `rgba(222, 108, 86, ${lerp(0.24, 0.06, calm)})` : `rgba(122, 212, 166, ${lerp(0.06, 0.24, calm)})`
    );
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, W, H);

    // Particule lente
    motes.forEach((m) => {
      const my = (m.y - t * m.speed + H * 10) % H;
      const mx = m.x + Math.sin(t * 0.8 + m.phase) * 18;
      ctx.beginPath();
      ctx.arc(mx, my, m.r, 0, Math.PI * 2);
      ctx.fillStyle = calm > 0.5 ? `rgba(196, 244, 218, ${m.alpha})` : `rgba(244, 210, 178, ${m.alpha})`;
      ctx.fill();
    });

    // Scenă siluete animate sus (în Hook & Final — comparativ stânga vs dreapta / morph lin)
    const pairAlpha = smoothstep(0.0, 0.7, t) * (1 - smoothstep(3.1, 3.6, t));
    if (pairAlpha > 0.01) {
      const bob1 = Math.sin(t * 2.0) * 5;
      const bob2 = Math.sin(t * 2.4 + 1.2) * 5;
      ctx.save();
      ctx.globalAlpha = pairAlpha;

      // Linie sol discretă
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(150, 420);
      ctx.lineTo(W - 150, 420);
      ctx.stroke();

      // Siluetă stânga (supraponderală stilizată)
      drawSilhouette(320, 420, 0.92, 0.95, 'rgba(232, 134, 118, 0.88)', 0, bob1);
      // Siluetă dreapta (normoponderală energică)
      drawSilhouette(760, 420, 0.92, 0.05, 'rgba(134, 216, 174, 0.94)', 0.24, bob2);

      // Săgeată discretă între cele două
      ctx.strokeStyle = 'rgba(231, 198, 126, 0.82)';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(475, 290);
      ctx.lineTo(605, 290);
      ctx.lineTo(582, 270);
      ctx.moveTo(605, 290);
      ctx.lineTo(582, 310);
      ctx.stroke();

      ctx.font = '700 24px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = '#e7c67e';
      ctx.textAlign = 'center';
      ctx.fillText('ADERENȚĂ', 540, 250);
      ctx.restore();
    }

    // Siluetă unică care se transformă lin în cadrul final (morph 1.0 -> 0.0)
    const morphAlpha = smoothstep(16.9, 17.6, t);
    if (morphAlpha > 0.01) {
      const morphProgress = smoothstep(17.2, 19.6, t);
      const bob = Math.sin(t * 2.5) * 4;
      ctx.save();
      ctx.globalAlpha = morphAlpha;
      drawSilhouette(
        W / 2,
        490,
        1.05,
        1 - morphProgress,
        lerpColor([232, 134, 118], [134, 216, 174], morphProgress),
        morphProgress * 0.3,
        bob
      );
      ctx.restore();
    }

    // Barometru de aderență / poftă între cadrele 1 și 2
    const gaugeAlpha = smoothstep(3.3, 4.0, t) * (1 - smoothstep(16.6, 17.3, t));
    if (gaugeAlpha > 0.01) {
      const level = lerp(0.25, 0.92, smoothstep(4.2, 15.2, t));
      ctx.save();
      ctx.globalAlpha = gaugeAlpha;
      const gx = 150;
      const gy = 1520;
      const gw = W - 300;
      const gh = 26;
      ctx.font = '700 30px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#f5b7ab';
      ctx.fillText('POFTĂ / PRESIUNEA ABȚINERII', gx, gy - 20);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(`${Math.round(level * 100)}%`, gx + gw, gy - 20);

      roundRect(gx, gy, gw, gh, 13);
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fill();

      roundRect(gx, gy, Math.max(26, gw * level), gh, 13);
      ctx.fillStyle = lerpColor([230, 186, 102], [224, 96, 82], smoothstep(7, 14, t));
      ctx.fill();
      ctx.restore();
    }

    // CADRUL 0: HOOK (0.0 – 3.5s)
    const c0 = smoothstep(0.1, 0.8, t) * (1 - smoothstep(3.0, 3.6, t));
    if (c0 > 0.01) {
      const shift = (1 - easeOutCubic(t / 0.9)) * 28;
      ctx.font = '700 34px "Segoe UI", system-ui, sans-serif';
      drawWrapped('PSIHO-NUTRIȚIE', W / 2, 540 + shift, 840, 44, '#e7c67e', c0);

      ctx.font = '800 72px Georgia, "Times New Roman", serif';
      drawWrapped('Cel mai mare dușman al slăbitului?', W / 2, 700 + shift, 860, 92, '#ffffff', c0);

      ctx.font = '700 54px Georgia, "Times New Roman", serif';
      drawWrapped('Nu e dieta. E lipsa aderenței.', W / 2, 1020 + shift, 840, 72, '#f4a99d', c0 * smoothstep(0.9, 1.6, t));
    }

    // CADRUL 1: SCENARIUL DE 2–6 SĂPTĂMÂNI (3.5 – 10.2s)
    const c1 = smoothstep(3.5, 4.2, t) * (1 - smoothstep(9.6, 10.3, t));
    if (c1 > 0.01) {
      ctx.save();
      ctx.globalAlpha = c1;
      roundRect(92, 430, W - 184, 940, 42);
      ctx.fillStyle = 'rgba(138, 52, 44, 0.28)';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(232, 128, 114, 0.45)';
      ctx.stroke();

      roundRect(W / 2 - 260, 495, 520, 66, 33);
      ctx.fillStyle = 'rgba(232, 128, 114, 0.24)';
      ctx.fill();
      ctx.font = '800 28px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = '#ffd0c7';
      ctx.textAlign = 'center';
      ctx.fillText('CAPCANA ABȚINERII', W / 2, 538);
      ctx.restore();

      ctx.font = '700 56px Georgia, "Times New Roman", serif';
      drawWrapped('Ții dieta 2–6 săptămâni. Slăbești 2–4 kg.', W / 2, 700, 780, 76, '#ffffff', c1 * smoothstep(4.0, 4.8, t));

      ctx.font = '500 44px "Segoe UI", system-ui, sans-serif';
      drawWrapped(
        'Dar în fiecare weekend te gândești la pizza, bere și cartofi prăjiți.',
        W / 2,
        960,
        760,
        62,
        '#ffe0d9',
        c1 * smoothstep(5.4, 6.3, t)
      );

      ctx.font = '700 42px Georgia, "Times New Roman", serif';
      drawWrapped(
        'Cât timp crezi că te vei abține?',
        W / 2,
        1220,
        780,
        58,
        '#e7c67e',
        c1 * smoothstep(7.1, 7.9, t)
      );
    }

    // CADRUL 2: GÂNDURILE PERMISIVE (10.2 – 17.0s)
    const c2 = smoothstep(10.2, 10.9, t) * (1 - smoothstep(16.4, 17.1, t));
    if (c2 > 0.01) {
      ctx.font = '800 34px "Segoe UI", system-ui, sans-serif';
      drawWrapped('GÂNDURILE CARE TE ÎNTORC LA VECHILE OBICEIURI', W / 2, 410, 860, 46, '#e7c67e', c2);

      THOUGHTS.forEach((phrase, idx) => {
        const appear = smoothstep(10.7 + idx * 0.95, 11.2 + idx * 0.95, t);
        if (appear <= 0.01) return;
        const y = 550 + idx * 172;
        const slideX = (1 - easeOutCubic(appear)) * 50;
        ctx.save();
        ctx.globalAlpha = c2 * appear;
        roundRect(96 + slideX, y, W - 192, 130, 28);
        ctx.fillStyle = 'rgba(156, 56, 48, 0.36)';
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = 'rgba(232, 134, 118, 0.52)';
        ctx.stroke();

        ctx.font = '600 40px Georgia, "Times New Roman", serif';
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText(phrase, W / 2 + slideX, y + 78);
        ctx.restore();
      });
    }

    // CADRUL 3: INSIGHT FINAL (17.0 – 23.0s)
    const c3 = smoothstep(17.0, 17.8, t);
    if (c3 > 0.01) {
      ctx.font = '500 50px Georgia, "Times New Roman", serif';
      drawWrapped('Dieta schimbă doar meniul.', W / 2, 690, 840, 72, '#d5ebe0', c3);

      ctx.font = '800 68px Georgia, "Times New Roman", serif';
      drawWrapped(
        'Psihologia schimbă obiceiul.',
        W / 2,
        860,
        840,
        88,
        '#f4d68c',
        c3 * smoothstep(17.8, 18.6, t)
      );

      ctx.font = '500 40px "Segoe UI", system-ui, sans-serif';
      drawWrapped(
        'De câte ori ai abandonat o dietă — sau ai amânat-o de frica eșecului?',
        W / 2,
        1120,
        800,
        58,
        '#dceee4',
        c3 * smoothstep(18.8, 19.7, t)
      );

      // Call-to-action clar către site cu răspunsurile la cele 9 gânduri permisive
      const ctaAlpha = c3 * smoothstep(19.6, 20.5, t);
      if (ctaAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = ctaAlpha;
        roundRect(110, 1340, W - 220, 170, 32);
        ctx.fillStyle = 'rgba(112, 198, 152, 0.24)';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(157, 226, 190, 0.72)';
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.font = '700 32px "Segoe UI", system-ui, sans-serif';
        ctx.fillStyle = '#e7f8ef';
        ctx.fillText('Vezi răspunsurile la cele 9 gânduri permisive:', W / 2, 1408);

        ctx.font = '800 34px "Segoe UI", system-ui, sans-serif';
        ctx.fillStyle = '#f4d68c';
        ctx.fillText('psihoterapie-nutritie.ro/animatii/aderenta-dieta', W / 2, 1468);
        ctx.restore();
      }
    }

    // Semnătură discretă jos
    ctx.save();
    ctx.globalAlpha = 0.85;
    ctx.textAlign = 'center';
    ctx.font = '700 32px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#f2f5f7';
    ctx.fillText('Adrian-Francois Roșu', W / 2, 1740);
    ctx.font = '500 26px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = calm > 0.5 ? '#b9dbc8' : '#c9bcc0';
    ctx.fillText('Psihoterapeut & Nutriționist · psihoterapie-nutritie.ro', W / 2, 1790);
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
      a.download = 'aderenta-dieta.webm';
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
      statusNote.textContent = 'Gata! Fișierul aderenta-dieta.webm s-a descărcat.';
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
    statusNote.textContent = 'Se înregistrează automat cei 23 de secunde (1080×1920). Nu închide fila.';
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
