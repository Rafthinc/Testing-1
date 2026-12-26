(() => {
  'use strict';

  const W = 1080;
  const H = 1920;
  const DURATION = 22.0; // secunde

  const canvas = document.getElementById('reelCanvas');
  const ctx = canvas.getContext('2d');
  const playPauseBtn = document.getElementById('playPauseBtn');
  const restartBtn = document.getElementById('restartBtn');
  const exportPanel = document.getElementById('exportPanel');
  const exportBtn = document.getElementById('exportBtn');
  const scrubSlider = document.getElementById('scrubSlider');
  const timeLabel = document.getElementById('timeLabel');
  const statusNote = document.getElementById('statusNote');

  // Panoul de export studio este ascuns pentru vizitatori (vizibil cu ?export=1 sau tasta E)
  const params = new URLSearchParams(window.location.search);
  if (params.get('export') === '1' && exportPanel) {
    exportPanel.hidden = false;
  }
  window.addEventListener('keydown', (e) => {
    if (e.key === 'e' || e.key === 'E') {
      if (exportPanel) exportPanel.hidden = !exportPanel.hidden;
    }
  });

  // Fulgi de zăpadă procedurali (fundal calm de iarnă)
  const snow = Array.from({ length: 58 }, (_, i) => ({
    x: ((i * 197) % W),
    y: ((i * 311) % H),
    r: 2 + (i % 5) * 1.1,
    speed: 24 + (i % 7) * 9,
    drift: 12 + (i % 4) * 8,
    phase: i * 0.7,
    alpha: 0.25 + (i % 4) * 0.14,
  }));

  let playing = true;
  let elapsed = 0;
  let lastTs = performance.now();
  let isRecording = false;
  let recorder = null;
  let recordedChunks = [];

  // Helpers math & easing
  const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (edge0, edge1, x) => {
    const t = clamp((x - edge0) / (edge1 - edge0));
    return t * t * (3 - 2 * t);
  };
  const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);

  function lerpColor(rgbA, rgbB, t) {
    const r = Math.round(lerp(rgbA[0], rgbB[0], t));
    const g = Math.round(lerp(rgbA[1], rgbB[1], t));
    const b = Math.round(lerp(rgbA[2], rgbB[2], t));
    return `rgb(${r}, ${g}, ${b})`;
  }

  function wrapLines(text, maxWidth) {
    const words = text.split(' ');
    const lines = [];
    let current = '';
    words.forEach((word) => {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    });
    if (current) lines.push(current);
    return lines;
  }

  function drawRoundedRect(x, y, w, h, r) {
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

  function drawWrappedText(text, cx, startY, maxWidth, lineHeight, color, alpha, align = 'center') {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = clamp(alpha);
    ctx.fillStyle = color;
    ctx.textAlign = align;
    const lines = wrapLines(text, maxWidth);
    lines.forEach((line, idx) => {
      ctx.fillText(line, cx, startY + idx * lineHeight);
    });
    ctx.restore();
  }

  // Randarea unui cadru complet la timpul t (0..22s)
  function renderFrame(t) {
    // 0 = rece/irațional, 1 = cald/rațional
    const warmth = smoothstep(10.2, 12.2, t);
    const introFade = smoothstep(0.0, 0.7, t);

    // Fundal gradient: albastru-teracotă noapte -> verde-salvie auriu cald
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, lerpColor([18, 22, 34], [24, 52, 48], warmth));
    bg.addColorStop(0.55, lerpColor([38, 26, 32], [44, 78, 66], warmth));
    bg.addColorStop(1, lerpColor([20, 18, 26], [30, 50, 44], warmth));
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Halou subtil sus
    const halo = ctx.createRadialGradient(W / 2, 460, 40, W / 2, 460, 620);
    halo.addColorStop(0, warmth < 0.5 ? `rgba(218, 98, 86, ${lerp(0.24, 0.08, warmth)})` : `rgba(240, 206, 128, ${lerp(0.08, 0.24, warmth)})`);
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, W, H);

    // Zăpadă lină
    snow.forEach((f) => {
      const sy = (f.y + t * f.speed) % H;
      const sx = f.x + Math.sin(t * 0.9 + f.phase) * f.drift;
      ctx.beginPath();
      ctx.arc(sx, sy, f.r, 0, Math.PI * 2);
      ctx.fillStyle = warmth > 0.5
        ? `rgba(255, 246, 220, ${f.alpha * 0.9})`
        : `rgba(214, 224, 240, ${f.alpha})`;
      ctx.fill();
    });

    // Fereastră mică stilizată + siluetă calmă jos (ancoră vizuală de sărbători)
    const winAlpha = lerp(0.85, 1, introFade);
    ctx.save();
    ctx.globalAlpha = winAlpha;
    const wx = W / 2 - 140;
    const wy = 190;
    const ww = 280;
    const wh = 210;
    drawRoundedRect(wx, wy, ww, wh, 28);
    ctx.fillStyle = lerpColor([28, 38, 58], [244, 225, 178], warmth);
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = lerpColor([118, 124, 142], [186, 212, 198], warmth);
    ctx.stroke();

    // Cruce fereastră
    ctx.beginPath();
    ctx.moveTo(W / 2, wy);
    ctx.lineTo(W / 2, wy + wh);
    ctx.moveTo(wx, wy + wh / 2 + 12);
    ctx.lineTo(wx + ww, wy + wh / 2 + 12);
    ctx.stroke();

    // Brad minimalist în geam
    ctx.fillStyle = lerpColor([42, 62, 66], [66, 118, 86], warmth);
    ctx.beginPath();
    ctx.moveTo(W / 2 - 58, wy + 78);
    ctx.lineTo(W / 2 - 96, wy + 186);
    ctx.lineTo(W / 2 - 20, wy + 186);
    ctx.closePath();
    ctx.fill();

    // Lună / soare discret
    ctx.beginPath();
    ctx.arc(W / 2 + 66, wy + 60, 26, 0, Math.PI * 2);
    ctx.fillStyle = lerpColor([210, 220, 238], [255, 245, 210], warmth);
    ctx.fill();
    ctx.restore();

    // Barometru emoțional (Tristețe / Presiune) — vizibil între cadrele 1 și 2
    const gaugeAlpha = smoothstep(2.9, 3.6, t) * (1 - smoothstep(17.4, 18.2, t));
    if (gaugeAlpha > 0.01) {
      const pressureUp = smoothstep(3.4, 6.0, t);
      const pressureDown = smoothstep(11.0, 14.2, t);
      const level = lerp(lerp(0.28, 0.9, pressureUp), 0.22, pressureDown);

      ctx.save();
      ctx.globalAlpha = gaugeAlpha;
      const gx = 160;
      const gy = 1490;
      const gw = W - 320;
      const gh = 26;

      ctx.font = '700 32px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = warmth < 0.5 ? '#f0b2aa' : '#bde4cf';
      ctx.fillText(warmth < 0.5 ? 'PRESIUNE / TRISTEȚE' : 'LINIȘTE / ACCEPTARE', gx, gy - 22);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(`${Math.round(level * 100)}%`, gx + gw, gy - 22);

      // Bară fundal
      drawRoundedRect(gx, gy, gw, gh, 13);
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fill();

      // Bară activă
      drawRoundedRect(gx, gy, Math.max(26, gw * level), gh, 13);
      ctx.fillStyle = lerpColor([224, 98, 86], [112, 198, 152], warmth);
      ctx.fill();
      ctx.restore();
    }

    // ---------------------------------------------------------------------
    // CADRUL 0: HOOK (0.0s – 3.1s)
    // ---------------------------------------------------------------------
    const c0Alpha = smoothstep(0.1, 0.9, t) * (1 - smoothstep(2.6, 3.2, t));
    if (c0Alpha > 0.01) {
      const yShift = (1 - easeOutCubic(t / 1.0)) * 28;
      ctx.font = '700 34px "Segoe UI", system-ui, sans-serif';
      drawWrappedText('PSIHOLOGIE DE SĂRBĂTORI', W / 2, 590 + yShift, 860, 44, '#e6c47a', c0Alpha);

      ctx.font = '800 76px Georgia, "Times New Roman", serif';
      drawWrappedText('De ce ne întristează sărbătorile?', W / 2, 740 + yShift, 860, 96, '#ffffff', c0Alpha);

      ctx.font = '500 44px "Segoe UI", system-ui, sans-serif';
      drawWrappedText(
        'Adesea, din regulile rigide pe care ni le impunem singuri.',
        W / 2,
        1030 + yShift,
        820,
        62,
        '#d7e0ea',
        c0Alpha * smoothstep(0.7, 1.5, t)
      );
    }

    // ---------------------------------------------------------------------
    // CADRUL 1: VARIANTA IRAȚIONALĂ (3.1s – 10.6s)
    // ---------------------------------------------------------------------
    const c1Alpha = smoothstep(3.1, 3.8, t) * (1 - smoothstep(10.0, 10.7, t));
    if (c1Alpha > 0.01) {
      // Card roșu-teracotă discret
      ctx.save();
      ctx.globalAlpha = c1Alpha;
      drawRoundedRect(90, 500, W - 180, 860, 44);
      ctx.fillStyle = 'rgba(138, 46, 40, 0.32)';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(232, 128, 114, 0.5)';
      ctx.stroke();

      // Badge sus
      drawRoundedRect(W / 2 - 280, 560, 560, 68, 34);
      ctx.fillStyle = 'rgba(224, 98, 86, 0.28)';
      ctx.fill();
      ctx.font = '800 30px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = '#ffccc4';
      ctx.textAlign = 'center';
      ctx.fillText('GÂNDUL IRAȚIONAL • „TREBUIA”', W / 2, 605);
      ctx.restore();

      const line1Alpha = c1Alpha * smoothstep(3.6, 4.3, t);
      ctx.font = '700 58px Georgia, "Times New Roman", serif';
      drawWrappedText(
        '„Până acum trebuia să fi realizat tot ce mi-am propus.”',
        W / 2,
        780,
        780,
        78,
        '#ffffff',
        line1Alpha
      );

      const line2Alpha = c1Alpha * smoothstep(5.4, 6.3, t);
      ctx.font = '500 44px "Segoe UI", system-ui, sans-serif';
      drawWrappedText(
        '„Dacă nu am reușit, înseamnă că sunt un eșec — și nu pot suporta asta.”',
        W / 2,
        1060,
        760,
        62,
        '#ffd9d3',
        line2Alpha
      );

      const tagAlpha = c1Alpha * smoothstep(7.2, 8.0, t);
      ctx.font = '700 32px "Segoe UI", system-ui, sans-serif';
      drawWrappedText(
        'Rigiditate  •  Catastrofare  •  Autodepreciere',
        W / 2,
        1280,
        820,
        42,
        '#f2a69c',
        tagAlpha
      );
    }

    // ---------------------------------------------------------------------
    // CADRUL 2: VARIANTA RAȚIONALĂ (10.7s – 18.0s)
    // ---------------------------------------------------------------------
    const c2Alpha = smoothstep(10.7, 11.4, t) * (1 - smoothstep(17.4, 18.1, t));
    if (c2Alpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = c2Alpha;
      drawRoundedRect(90, 500, W - 180, 860, 44);
      ctx.fillStyle = 'rgba(54, 112, 86, 0.34)';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(134, 212, 172, 0.5)';
      ctx.stroke();

      drawRoundedRect(W / 2 - 290, 560, 580, 68, 34);
      ctx.fillStyle = 'rgba(112, 198, 152, 0.28)';
      ctx.fill();
      ctx.font = '800 30px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = '#d4f5e2';
      ctx.textAlign = 'center';
      ctx.fillText('GÂNDUL RAȚIONAL • FLEXIBIL', W / 2, 605);
      ctx.restore();

      const r1Alpha = c2Alpha * smoothstep(11.1, 11.9, t);
      ctx.font = '700 56px Georgia, "Times New Roman", serif';
      drawWrappedText(
        '„Mi-ar fi plăcut să îmi îndeplinesc toate scopurile până acum.”',
        W / 2,
        770,
        780,
        76,
        '#ffffff',
        r1Alpha
      );

      const r2Alpha = c2Alpha * smoothstep(13.0, 14.0, t);
      ctx.font = '500 44px "Segoe UI", system-ui, sans-serif';
      drawWrappedText(
        '„E neplăcut că nu s-a întâmplat, dar pot tolera asta. Un an mai greu nu mă definește ca om.”',
        W / 2,
        1060,
        780,
        62,
        '#dcf5e6',
        r2Alpha
      );

      const rTagAlpha = c2Alpha * smoothstep(14.8, 15.6, t);
      ctx.font = '700 32px "Segoe UI", system-ui, sans-serif';
      drawWrappedText(
        'Preferință  •  Toleranță la frustrare  •  Acceptare de sine',
        W / 2,
        1280,
        820,
        42,
        '#9de0ba',
        rTagAlpha
      );
    }

    // ---------------------------------------------------------------------
    // CADRUL 3: INSIGHT FINAL (18.0s – 22.0s)
    // ---------------------------------------------------------------------
    const c3Alpha = smoothstep(18.0, 18.8, t);
    if (c3Alpha > 0.01) {
      ctx.font = '500 50px Georgia, "Times New Roman", serif';
      drawWrappedText(
        'Nu lucrurile neîmplinite dor cel mai tare,',
        W / 2,
        760,
        840,
        72,
        '#dceee3',
        c3Alpha
      );

      ctx.font = '800 66px Georgia, "Times New Roman", serif';
      drawWrappedText(
        'ci „trebuia”-ul rigid pe care îl punem peste ele.',
        W / 2,
        960,
        840,
        86,
        '#f7d787',
        c3Alpha * smoothstep(18.7, 19.5, t)
      );

      ctx.font = '600 36px "Segoe UI", system-ui, sans-serif';
      drawWrappedText(
        'Îți doresc sărbători mai blânde cu tine.',
        W / 2,
        1280,
        800,
        52,
        '#c7e8d5',
        c3Alpha * smoothstep(19.6, 20.4, t)
      );
    }

    // Semnătură discretă jos (mereu prezentă)
    ctx.save();
    ctx.globalAlpha = 0.84;
    ctx.textAlign = 'center';
    ctx.font = '700 32px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#f2f5f7';
    ctx.fillText('Adrian-Francois Roșu', W / 2, 1740);
    ctx.font = '500 26px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = warmth > 0.5 ? '#b9dbc8' : '#b7bec9';
    ctx.fillText('Psihoterapeut cognitiv-comportamental · psihoterapie-nutritie.ro', W / 2, 1790);
    ctx.restore();
  }

  function updateUI() {
    timeLabel.textContent = `${elapsed.toFixed(1)}s / ${DURATION.toFixed(1)}s`;
    scrubSlider.value = elapsed.toFixed(2);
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
        elapsed = 0; // loop lin
      }
    }

    renderFrame(elapsed);
    updateUI();
    requestAnimationFrame(loop);
  }

  // Export direct WebM din browser (zero OBS!)
  function startExport() {
    if (typeof MediaRecorder === 'undefined' || !canvas.captureStream) {
      statusNote.textContent = 'Browserul tău nu suportă export WebM direct. Încearcă Chrome sau Edge.';
      return;
    }

    const mimeTypes = [
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm',
    ];
    const mimeType = mimeTypes.find((m) => MediaRecorder.isTypeSupported(m)) || '';

    const stream = canvas.captureStream(30);
    recordedChunks = [];
    recorder = mimeType ? new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 6000000 }) : new MediaRecorder(stream);

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) recordedChunks.push(e.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(recordedChunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'sarbatori-trebuie.webm';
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
      statusNote.textContent = 'Gata! Fișierul sarbatori-trebuie.webm s-a descărcat. Îl poți urca direct pe Facebook Reels.';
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
    statusNote.textContent = 'Se înregistrează automat cei 22 de secunde (1080×1920). Nu închide fila.';

    recorder.start();
  }

  function stopExport() {
    if (recorder && recorder.state !== 'inactive') {
      recorder.stop();
    }
  }

  // Controale
  playPauseBtn.addEventListener('click', () => {
    playing = !playing;
    playPauseBtn.textContent = playing ? '⏸ Pauză' : '▶ Redă';
  });

  restartBtn.addEventListener('click', () => {
    elapsed = 0;
    playing = true;
    playPauseBtn.textContent = '⏸ Pauză';
  });

  scrubSlider.addEventListener('input', () => {
    elapsed = Number(scrubSlider.value);
    renderFrame(elapsed);
    updateUI();
  });

  exportBtn.addEventListener('click', startExport);

  // Init
  renderFrame(0);
  updateUI();
  requestAnimationFrame(loop);
})();
