(() => {
  'use strict';

  const STORAGE_KEY = 'pn_emotii_jurnal_v1';

  // Cele 8 emoții universale / de bază (Paul Ekman și Richard Lazarus)
  const EMOTIONS = [
    { id: 'bucurie',  label: 'Bucurie',  emoji: '😊', color: '#f5b942', rgb: '245, 185, 66' },
    { id: 'tristete', label: 'Tristețe', emoji: '😢', color: '#5ea2e6', rgb: '94, 162, 230' },
    { id: 'furie',    label: 'Furie',    emoji: '😠', color: '#ef6461', rgb: '239, 100, 97' },
    { id: 'frica',    label: 'Frică',    emoji: '😨', color: '#a478e8', rgb: '164, 120, 232' },
    { id: 'surpriza', label: 'Surpriză', emoji: '😲', color: '#f2954d', rgb: '242, 149, 77' },
    { id: 'dezgust',  label: 'Dezgust',  emoji: '🤢', color: '#5fb878', rgb: '95, 184, 120' },
    { id: 'dispret',  label: 'Dispreț',  emoji: '😒', color: '#8ea0b5', rgb: '142, 160, 181' },
    { id: 'rusine',   label: 'Rușine',   emoji: '😳', color: '#df7ba7', rgb: '223, 123, 167' },
  ];

  const EMOTION_MAP = Object.fromEntries(EMOTIONS.map((e) => [e.id, e]));
  const DAY_SHORT = ['Du', 'Lu', 'Ma', 'Mi', 'Jo', 'Vi', 'Sâ'];
  const DAY_FULL = ['duminică', 'luni', 'marți', 'miercuri', 'joi', 'vineri', 'sâmbătă'];
  const MONTH_SHORT = ['ian', 'feb', 'mar', 'apr', 'mai', 'iun', 'iul', 'aug', 'sep', 'oct', 'nov', 'dec'];

  // State
  let entries = loadEntries(); // { "YYYY-MM-DD": { emotionId: number(0..10) } }
  let selectedEmotionId = EMOTIONS[0].id;
  let weekOffset = 0; // 0 = săptămâna curentă (Luni -> Duminică)
  let filterEmotionId = null; // null = arată toate
  let selectedDayKey = toDateKey(new Date());
  let toastTimer = null;
  let deferredInstallPrompt = null;

  // DOM
  const screenHome = document.getElementById('screenHome');
  const screenChart = document.getElementById('screenChart');
  const emotionGrid = document.getElementById('emotionGrid');
  const backBtn = document.getElementById('backBtn');
  const selectedEmoji = document.getElementById('selectedEmoji');
  const selectedName = document.getElementById('selectedName');
  const dayPicker = document.getElementById('dayPicker');
  const intensityTitle = document.getElementById('intensityTitle');
  const intensitySlider = document.getElementById('intensitySlider');
  const intensityValue = document.getElementById('intensityValue');
  const saveBtn = document.getElementById('saveBtn');
  const savedHint = document.getElementById('savedHint');
  const weekRangeLabel = document.getElementById('weekRangeLabel');
  const prevWeekBtn = document.getElementById('prevWeekBtn');
  const nextWeekBtn = document.getElementById('nextWeekBtn');
  const weekChart = document.getElementById('weekChart');
  const emptyHint = document.getElementById('emptyHint');
  const emotionLegend = document.getElementById('emotionLegend');
  const dayDetails = document.getElementById('dayDetails');
  const dayDetailsTitle = document.getElementById('dayDetailsTitle');
  const dayDetailsList = document.getElementById('dayDetailsList');
  const clearDataBtn = document.getElementById('clearDataBtn');
  const toastEl = document.getElementById('toast');
  const installBtn = document.getElementById('installBtn');

  // Helpers date
  function toDateKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function parseDateKey(dateKey) {
    const [y, m, d] = dateKey.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  function addDays(date, delta) {
    const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    copy.setDate(copy.getDate() + delta);
    return copy;
  }

  // Săptămână calendaristică: Luni -> Duminică
  function getWeekDates(offset) {
    const today = new Date();
    const dayOfWeek = today.getDay(); // 0 = Du, 1 = Lu, ..., 6 = Sâ
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = addDays(today, diffToMonday + offset * 7);
    const dates = [];
    for (let i = 0; i < 7; i += 1) {
      dates.push(addDays(monday, i));
    }
    return dates;
  }

  function isFutureDay(dateKey) {
    return dateKey > toDateKey(new Date());
  }

  function formatShortDate(date) {
    return `${date.getDate()} ${MONTH_SHORT[date.getMonth()]}`;
  }

  function formatLongDate(dateKey) {
    const date = parseDateKey(dateKey);
    const isToday = dateKey === toDateKey(new Date());
    return `${DAY_SHORT[date.getDay()]}, ${date.getDate()} ${MONTH_SHORT[date.getMonth()]}${isToday ? ' (azi)' : ''}`;
  }

  function formatDayForPrompt(dateKey) {
    const date = parseDateKey(dateKey);
    return `${DAY_FULL[date.getDay()]} (${date.getDate()} ${MONTH_SHORT[date.getMonth()]})`;
  }

  // Storage
  function loadEntries() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }

  function persistEntries() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // ignora daca storage este blocat
    }
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
  }

  // Theme emotion accent
  function applyAccent(emotion) {
    document.documentElement.style.setProperty('--accent', emotion.color);
    document.documentElement.style.setProperty('--accent-rgb', emotion.rgb);
  }

  function updateSliderFill() {
    const val = Number(intensitySlider.value);
    intensityValue.textContent = String(val);
    intensitySlider.style.setProperty('--pct', `${val * 10}%`);
  }

  function syncSliderForSelectedDay() {
    const todayKey = toDateKey(new Date());
    const emotion = EMOTION_MAP[selectedEmotionId];
    const isToday = selectedDayKey === todayKey;
    const existing = entries[selectedDayKey] && entries[selectedDayKey][selectedEmotionId];

    if (isToday) {
      intensityTitle.textContent = `Cât de intensă este „${emotion.label}” acum?`;
      saveBtn.textContent = typeof existing === 'number' ? 'Actualizează pentru azi' : 'Salvează pentru azi';
    } else {
      const date = parseDateKey(selectedDayKey);
      const shortLbl = `${DAY_SHORT[date.getDay()]}, ${date.getDate()} ${MONTH_SHORT[date.getMonth()]}`;
      intensityTitle.textContent = `Cât de intensă a fost „${emotion.label}” ${formatDayForPrompt(selectedDayKey)}?`;
      saveBtn.textContent = typeof existing === 'number'
        ? `Actualizează pentru ${shortLbl}`
        : `Salvează pentru ${shortLbl}`;
    }

    intensitySlider.value = typeof existing === 'number' ? String(existing) : '5';
    updateSliderFill();
    updateSavedHint();
  }

  function updateSavedHint() {
    const todayKey = toDateKey(new Date());
    const emotion = EMOTION_MAP[selectedEmotionId];
    const existing = entries[selectedDayKey] && entries[selectedDayKey][selectedEmotionId];
    if (typeof existing === 'number') {
      const when = selectedDayKey === todayKey ? 'Azi' : formatLongDate(selectedDayKey);
      savedHint.textContent = `${when} ai salvat ${emotion.label}: ${existing}/10. Poți modifica oricând.`;
    } else {
      savedHint.textContent = '';
    }
  }

  function selectDay(dayKey) {
    if (isFutureDay(dayKey)) return;
    selectedDayKey = dayKey;
    syncSliderForSelectedDay();
    renderChartScreen();
  }

  function renderDayPicker(dates, dateKeys) {
    const todayKey = toDateKey(new Date());
    dayPicker.innerHTML = '';

    dates.forEach((date, idx) => {
      const key = dateKeys[idx];
      const future = isFutureDay(key);
      const isSelected = key === selectedDayKey;
      const isToday = key === todayKey;
      const hasEntry = Boolean(entries[key] && typeof entries[key][selectedEmotionId] === 'number');

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'day-pill';
      if (isSelected) btn.classList.add('is-selected');
      if (isToday) btn.classList.add('is-today');
      if (hasEntry) btn.classList.add('has-entry');
      btn.disabled = future;
      btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
      btn.setAttribute('aria-label', `${formatLongDate(key)}${future ? ' (zi viitoare)' : ''}`);
      btn.innerHTML = `
        <span class="day-pill-name">${DAY_SHORT[date.getDay()]}</span>
        <span class="day-pill-num">${date.getDate()}</span>
      `;
      if (!future) {
        btn.addEventListener('click', () => selectDay(key));
      }
      dayPicker.appendChild(btn);
    });
  }

  // Render Screen 1
  function renderEmotionGrid() {
    const todayKey = toDateKey(new Date());
    const todayEntries = entries[todayKey] || {};
    emotionGrid.innerHTML = '';

    EMOTIONS.forEach((emotion) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'emotion-btn';
      btn.style.setProperty('--emo-rgb', emotion.rgb);
      btn.setAttribute('aria-label', `${emotion.label} — deschide intensitatea și graficul`);

      const savedScore = todayEntries[emotion.id];
      const badgeHtml =
        typeof savedScore === 'number'
          ? `<span class="emotion-today-badge">Azi: ${savedScore}/10</span>`
          : '';

      btn.innerHTML = `
        <span class="emotion-dot" aria-hidden="true"></span>
        <span class="emotion-emoji" aria-hidden="true">${emotion.emoji}</span>
        <span class="emotion-label">${emotion.label}</span>
        ${badgeHtml}
      `;

      btn.addEventListener('click', () => openEmotion(emotion.id));
      emotionGrid.appendChild(btn);
    });
  }

  // Switch screens
  function openEmotion(emotionId) {
    selectedEmotionId = emotionId;
    filterEmotionId = null;
    weekOffset = 0;
    selectedDayKey = toDateKey(new Date());

    const emotion = EMOTION_MAP[emotionId];
    applyAccent(emotion);

    selectedEmoji.textContent = emotion.emoji;
    selectedName.textContent = emotion.label;
    syncSliderForSelectedDay();

    screenHome.hidden = true;
    screenChart.hidden = false;
    renderChartScreen();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function backToHome() {
    renderEmotionGrid();
    screenChart.hidden = true;
    screenHome.hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Save current slider intensity for selected day
  function saveCurrentIntensity() {
    if (isFutureDay(selectedDayKey)) return;
    const val = Number(intensitySlider.value);
    const emotion = EMOTION_MAP[selectedEmotionId];

    if (!entries[selectedDayKey]) entries[selectedDayKey] = {};
    entries[selectedDayKey][selectedEmotionId] = val;
    persistEntries();

    updateSavedHint();
    syncSliderForSelectedDay();
    renderChartScreen();
    const when = selectedDayKey === toDateKey(new Date()) ? 'azi' : formatLongDate(selectedDayKey);
    showToast(`Salvat: ${emotion.emoji} ${emotion.label} ${val}/10 (${when})`);
  }

  // Delete one entry from a specific day
  function deleteEntry(dateKey, emotionId) {
    if (!entries[dateKey]) return;
    delete entries[dateKey][emotionId];
    if (Object.keys(entries[dateKey]).length === 0) {
      delete entries[dateKey];
    }
    persistEntries();
    syncSliderForSelectedDay();
    renderChartScreen();
  }

  // Render weekly SVG chart + legend + day details
  function renderChartScreen() {
    const dates = getWeekDates(weekOffset);
    const dateKeys = dates.map(toDateKey);
    const todayKey = toDateKey(new Date());

    weekRangeLabel.textContent = `${formatShortDate(dates[0])} – ${formatShortDate(dates[6])}`;
    nextWeekBtn.disabled = weekOffset >= 0;
    renderDayPicker(dates, dateKeys);

    // SVG dimensions
    const W = 360;
    const H = 220;
    const padL = 28;
    const padR = 16;
    const padT = 16;
    const padB = 38;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const xFor = (idx) => padL + (plotW * idx) / 6;
    const yFor = (val) => padT + plotH - (plotH * val) / 10;

    const parts = [];

    // Highlight selected day column
    const selectedIdx = dateKeys.indexOf(selectedDayKey);
    if (selectedIdx !== -1) {
      const sx = xFor(selectedIdx);
      parts.push(
        `<rect x="${sx - 18}" y="${padT - 4}" width="36" height="${plotH + 8}" rx="10" fill="rgba(255,255,255,0.06)" />`
      );
    }

    // Horizontal gridlines 0..10 (step 2)
    for (let v = 0; v <= 10; v += 2) {
      const y = yFor(v);
      const dash = v === 0 ? '' : 'stroke-dasharray="3 4"';
      parts.push(
        `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="rgba(154,198,214,${v === 0 ? 0.25 : 0.14})" stroke-width="1" ${dash} />`,
        `<text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="10" fill="#7c98a7">${v}</text>`
      );
    }

    // Count total entries in current week
    let totalInWeek = 0;
    const presentEmotions = new Set();

    EMOTIONS.forEach((emotion) => {
      const isHidden = filterEmotionId && filterEmotionId !== emotion.id;
      const points = [];
      dates.forEach((date, idx) => {
        const key = dateKeys[idx];
        const dayData = entries[key];
        if (dayData && typeof dayData[emotion.id] === 'number') {
          totalInWeek += 1;
          presentEmotions.add(emotion.id);
          points.push({ idx, key, val: dayData[emotion.id] });
        }
      });

      if (points.length === 0) return;

      const opacity = isHidden ? 0.12 : 1;

      if (points.length >= 2) {
        const dPath = points
          .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xFor(p.idx).toFixed(1)} ${yFor(p.val).toFixed(1)}`)
          .join(' ');
        parts.push(
          `<path d="${dPath}" fill="none" stroke="${emotion.color}" stroke-width="${filterEmotionId === emotion.id ? 3.2 : 2.3}" stroke-linecap="round" stroke-linejoin="round" opacity="${opacity}" />`
        );
      }

      points.forEach((p) => {
        const cx = xFor(p.idx).toFixed(1);
        const cy = yFor(p.val).toFixed(1);
        const isSelectedDay = p.key === selectedDayKey;
        parts.push(
          `<circle cx="${cx}" cy="${cy}" r="${isSelectedDay && !isHidden ? 6 : 4.6}" fill="${emotion.color}" stroke="#07131b" stroke-width="1.8" opacity="${opacity}" />`
        );
      });
    });

    // Live preview halo dot on selected day for the currently dragged slider value
    if (selectedIdx !== -1 && !isFutureDay(selectedDayKey)) {
      const curEmotion = EMOTION_MAP[selectedEmotionId];
      const curVal = Number(intensitySlider.value);
      const px = xFor(selectedIdx).toFixed(1);
      const py = yFor(curVal).toFixed(1);
      parts.push(
        `<circle cx="${px}" cy="${py}" r="9.5" fill="none" stroke="${curEmotion.color}" stroke-width="1.8" stroke-dasharray="3 2" opacity="0.92" />`,
        `<circle cx="${px}" cy="${py}" r="3.4" fill="${curEmotion.color}" opacity="0.85" />`
      );
    }

    // X-axis labels + clickable invisible hit zones per day
    dates.forEach((date, idx) => {
      const key = dateKeys[idx];
      const x = xFor(idx);
      const isToday = key === todayKey;
      const isSel = key === selectedDayKey;
      const future = isFutureDay(key);
      const dayLabel = DAY_SHORT[date.getDay()];
      const dayNum = date.getDate();

      parts.push(
        `<text x="${x}" y="${H - 18}" text-anchor="middle" font-size="10.5" font-weight="${isToday || isSel ? '700' : '500'}" fill="${future ? '#49616f' : isSel ? '#ffffff' : isToday ? '#6fd3c4' : '#8ea8b5'}">${dayLabel}</text>`,
        `<text x="${x}" y="${H - 5}" text-anchor="middle" font-size="9.5" fill="${future ? '#3d5360' : isSel ? '#f3f7fa' : '#6c8795'}">${dayNum}</text>`,
        future
          ? ''
          : `<rect class="day-hit" data-day="${key}" x="${x - 20}" y="${padT - 6}" width="40" height="${H - padT + 6}" fill="transparent" style="cursor:pointer;" />`
      );
    });

    weekChart.innerHTML = parts.join('');
    emptyHint.hidden = totalInWeek > 0;

    // Bind click on day hit zones
    weekChart.querySelectorAll('.day-hit').forEach((rect) => {
      rect.addEventListener('click', () => {
        selectDay(rect.getAttribute('data-day'));
      });
    });

    // Legend (show emotions present in this week + currently selected emotion)
    const legendIds = new Set(presentEmotions);
    legendIds.add(selectedEmotionId);
    emotionLegend.innerHTML = '';

    EMOTIONS.forEach((emotion) => {
      if (!legendIds.has(emotion.id)) return;
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'legend-pill';
      pill.style.setProperty('--pill-rgb', emotion.rgb);

      const isActive = filterEmotionId === emotion.id;
      const isDimmed = filterEmotionId && !isActive;
      if (isActive) pill.classList.add('is-active');
      if (isDimmed) pill.classList.add('is-dimmed');

      pill.innerHTML = `<span class="legend-swatch" aria-hidden="true"></span>${emotion.emoji} ${emotion.label}`;
      pill.addEventListener('click', () => {
        filterEmotionId = filterEmotionId === emotion.id ? null : emotion.id;
        renderChartScreen();
      });
      emotionLegend.appendChild(pill);
    });

    // Day details card
    renderDayDetails(selectedDayKey, dateKeys);
  }

  function renderDayDetails(dayKey, visibleDateKeys) {
    if (!dayKey || !visibleDateKeys.includes(dayKey)) {
      dayDetails.hidden = true;
      return;
    }

    const dayData = entries[dayKey];
    const items = dayData
      ? EMOTIONS.filter((e) => typeof dayData[e.id] === 'number')
      : [];

    if (items.length === 0) {
      dayDetails.hidden = true;
      return;
    }

    dayDetailsTitle.textContent = formatLongDate(dayKey);
    dayDetailsList.innerHTML = '';

    items.forEach((emotion) => {
      const score = dayData[emotion.id];
      const li = document.createElement('li');
      li.className = 'day-details-item';
      li.innerHTML = `
        <span class="day-item-left">
          <span class="day-item-dot" style="background:${emotion.color};"></span>
          <span>${emotion.emoji} ${emotion.label}</span>
        </span>
        <span class="day-item-right">
          <span class="day-item-score">${score} / 10</span>
          <button class="day-del-btn" type="button" aria-label="Șterge ${emotion.label} din ${dayKey}">×</button>
        </span>
      `;
      li.querySelector('.day-del-btn').addEventListener('click', () => {
        deleteEntry(dayKey, emotion.id);
      });
      dayDetailsList.appendChild(li);
    });

    dayDetails.hidden = false;
  }

  // Event listeners
  intensitySlider.addEventListener('input', () => {
    updateSliderFill();
    if (!screenChart.hidden) {
      renderChartScreen();
    }
  });

  saveBtn.addEventListener('click', saveCurrentIntensity);
  backBtn.addEventListener('click', backToHome);

  prevWeekBtn.addEventListener('click', () => {
    weekOffset -= 1;
    const dates = getWeekDates(weekOffset);
    selectedDayKey = toDateKey(dates[0]);
    syncSliderForSelectedDay();
    renderChartScreen();
  });

  nextWeekBtn.addEventListener('click', () => {
    if (weekOffset >= 0) return;
    weekOffset += 1;
    const dates = getWeekDates(weekOffset);
    selectedDayKey = weekOffset === 0 ? toDateKey(new Date()) : toDateKey(dates[0]);
    syncSliderForSelectedDay();
    renderChartScreen();
  });

  clearDataBtn.addEventListener('click', () => {
    if (Object.keys(entries).length === 0) {
      showToast('Nu există date de șters.');
      return;
    }
    const ok = window.confirm('Ștergi tot istoricul emoțiilor salvat pe acest dispozitiv?');
    if (!ok) return;
    entries = {};
    persistEntries();
    updateSavedHint();
    renderChartScreen();
    showToast('Istoricul a fost șters.');
  });

  // PWA install prompt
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

  // Service worker
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  // Init
  renderEmotionGrid();
  updateSliderFill();
})();
