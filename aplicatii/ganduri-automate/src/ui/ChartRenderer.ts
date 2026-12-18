/**
 * Randare grafice SVG native (fără biblioteci externe, 100% offline):
 * 1. Grafic de evoluție a intensității în timp (puncte colorate după emoție)
 * 2. Grafic cu bare orizontale pentru frecvența și intensitatea medie pe emoții
 */

import { EMOTION_MAP } from '../data/ClinicalCatalog.js';
import { IEmotionFrequencyStat, IThoughtEntryDTO } from '../interfaces/AppTypes.js';

export class ChartRenderer {
  /**
   * Construiește graficul SVG de evoluție cronologică (ultimele 12 înregistrări).
   */
  public renderTimelineChart(container: HTMLElement, entries: readonly IThoughtEntryDTO[]): void {
    container.replaceChildren();

    if (entries.length === 0) {
      const p = document.createElement('p');
      p.className = 'chart-empty';
      p.textContent = 'Nu există încă suficiente date pentru graficul de evoluție.';
      container.appendChild(p);
      return;
    }

    const slice = entries.slice(-12);
    const width = 360;
    const height = 175;
    const padLeft = 28;
    const padRight = 16;
    const padTop = 16;
    const padBottom = 30;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;

    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    svg.setAttribute('class', 'timeline-svg');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Grafic evoluție intensitate emoții în timp');

    // Linii orizontale de ghidaj (2, 5, 8, 10)
    for (const level of [2, 5, 8, 10]) {
      const y = padTop + plotH - ((level - 1) / 9) * plotH;

      const line = document.createElementNS(ns, 'line');
      line.setAttribute('x1', String(padLeft));
      line.setAttribute('x2', String(width - padRight));
      line.setAttribute('y1', y.toFixed(1));
      line.setAttribute('y2', y.toFixed(1));
      line.setAttribute('stroke', '#e2e8f0');
      line.setAttribute('stroke-dasharray', level === 10 ? '' : '3 3');
      svg.appendChild(line);

      const label = document.createElementNS(ns, 'text');
      label.setAttribute('x', '4');
      label.setAttribute('y', (y + 3).toFixed(1));
      label.setAttribute('font-size', '9');
      label.setAttribute('fill', '#64748b');
      label.textContent = String(level);
      svg.appendChild(label);
    }

    const points = slice.map((entry, idx) => {
      const x =
        slice.length === 1
          ? padLeft + plotW / 2
          : padLeft + (idx / (slice.length - 1)) * plotW;
      const y = padTop + plotH - ((entry.intensity - 1) / 9) * plotH;
      const def = EMOTION_MAP.get(entry.emotionId);
      return { x, y, entry, color: def?.color ?? '#0f766e', label: def?.shortLabel ?? '' };
    });

    // Linie conectoare
    if (points.length >= 2) {
      const poly = document.createElementNS(ns, 'polyline');
      poly.setAttribute(
        'points',
        points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')
      );
      poly.setAttribute('fill', 'none');
      poly.setAttribute('stroke', '#94a3b8');
      poly.setAttribute('stroke-width', '2');
      poly.setAttribute('stroke-linejoin', 'round');
      svg.appendChild(poly);
    }

    const shortDate = new Intl.DateTimeFormat('ro-RO', { day: '2-digit', month: '2-digit' });

    // Puncte colorate per emoție + etichete jos
    points.forEach((p, idx) => {
      const circle = document.createElementNS(ns, 'circle');
      circle.setAttribute('cx', p.x.toFixed(1));
      circle.setAttribute('cy', p.y.toFixed(1));
      circle.setAttribute('r', '6');
      circle.setAttribute('fill', p.color);
      circle.setAttribute('stroke', '#ffffff');
      circle.setAttribute('stroke-width', '2');

      const title = document.createElementNS(ns, 'title');
      title.textContent = `${p.label}: ${p.entry.intensity}/10 — ${p.entry.situation}`;
      circle.appendChild(title);
      svg.appendChild(circle);

      // Etichetă dată (afișăm toate dacă sunt <= 6, altfel din 2 în 2)
      if (points.length <= 6 || idx === 0 || idx === points.length - 1 || idx % 2 === 0) {
        const dText = document.createElementNS(ns, 'text');
        dText.setAttribute('x', p.x.toFixed(1));
        dText.setAttribute('y', String(height - 8));
        dText.setAttribute('text-anchor', 'middle');
        dText.setAttribute('font-size', '9');
        dText.setAttribute('fill', '#64748b');
        dText.textContent = shortDate.format(new Date(p.entry.createdAt));
        svg.appendChild(dText);
      }
    });

    container.appendChild(svg);
  }

  /**
   * Construiește graficul de frecvență și intensitate medie pe emoții.
   */
  public renderFrequencyChart(
    container: HTMLElement,
    stats: readonly IEmotionFrequencyStat[]
  ): void {
    container.replaceChildren();

    if (stats.length === 0) {
      const p = document.createElement('p');
      p.className = 'chart-empty';
      p.textContent = 'După prima înregistrare vei vedea aici distribuția emoțiilor.';
      container.appendChild(p);
      return;
    }

    for (const stat of stats) {
      const row = document.createElement('div');
      row.className = 'freq-row';

      const head = document.createElement('div');
      head.className = 'freq-head';

      const name = document.createElement('span');
      name.className = 'freq-name';
      const dot = document.createElement('span');
      dot.className = 'freq-dot';
      dot.style.backgroundColor = stat.color;
      name.append(dot, document.createTextNode(stat.label));

      const meta = document.createElement('span');
      meta.className = 'freq-meta';
      const times = stat.count === 1 ? '1 dată' : `${stat.count} ori`;
      meta.textContent = `${times} • medie ${stat.averageIntensity}/10`;

      head.append(name, meta);

      const track = document.createElement('div');
      track.className = 'freq-track';
      const fill = document.createElement('div');
      fill.className = 'freq-fill';
      fill.style.width = `${Math.max(8, stat.percentageOfTotal)}%`;
      fill.style.backgroundColor = stat.color;
      track.appendChild(fill);

      row.append(head, track);
      container.appendChild(row);
    }
  }
}
